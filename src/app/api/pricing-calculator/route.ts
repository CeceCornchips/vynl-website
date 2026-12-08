import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { Resend } from "resend";
import { sql } from "@/lib/db";
import { EMAIL_FROM, SUPPORT_EMAIL } from "@/lib/email-config";
import { addWaitlistContact } from "@/lib/waitlist-contacts";
import { buildPricingEmail } from "@/lib/pricing-email";
import { calculatePricing, formatAUD, sanitizeInputs } from "@/lib/pricing-calculator";
import { countSignups, sendSignupAlert } from "@/lib/signup-alert";
import { describeSource, ensureSourceColumns, sourceTally } from "@/lib/signup-source";
import { looksLikeBotEmail } from "@/lib/spam-guard";

/**
 * "Email me my numbers" on /pricing-calculator.
 *
 * Saves the person as a lead (database backup + Resend contact in the
 * "Academy waitlist" segment, labelled pricing_calculator + came_from) and emails them their
 * price and breakdown. The numbers are recalculated here from the inputs, so
 * the email never trusts figures sent by the browser.
 */

export const runtime = "nodejs";

// A light brake on abuse (this endpoint sends email to whatever address it's
// given). Per warm serverless instance only, which is enough to stop a script
// hammering one instance; Resend's own limits back it up.
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(key: string): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > MAX_PER_WINDOW;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Email service not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { name, email, company, inputs, source } = body as Record<string, unknown>;

  // Honeypot: bots fill every field. Pretend it worked and do nothing.
  if (typeof company === "string" && company.trim()) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }
  // Gmail addresses stuffed with dots are a known bot pattern; same quiet reply.
  if (typeof email === "string" && looksLikeBotEmail(email)) {
    console.info("[pricing-calculator] ignored a bot sign-up (dotted-gmail)");
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const cleanName = typeof name === "string" && name.trim() ? name.trim().slice(0, 100) : null;
  const cleanEmail = email.trim().toLowerCase().slice(0, 320);
  const cleanInputs = sanitizeInputs(
    inputs && typeof inputs === "object" ? (inputs as Record<string, unknown>) : {}
  );

  const resend = new Resend(apiKey);

  const price = formatAUD(calculatePricing(cleanInputs).price);
  const from = describeSource(source);

  // Database backup of the lead. A repeat visitor is fine: they still get
  // their new numbers, but only a first sign-up alerts the studio. If the
  // database is down we can't tell, so we alert anyway.
  let saved = false;
  let isNew = true;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS waitlist (
        id          SERIAL PRIMARY KEY,
        name        TEXT,
        email       TEXT NOT NULL,
        type        TEXT NOT NULL,
        notified    BOOLEAN DEFAULT FALSE,
        notified_at TIMESTAMPTZ,
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(email, type)
      )
    `;
    await ensureSourceColumns();
    const inserted = await sql`
      INSERT INTO waitlist (name, email, type, source, source_detail)
      VALUES (${cleanName}, ${cleanEmail}, 'pricing', ${from?.channel ?? null}, ${from?.detail ?? null})
      ON CONFLICT (email, type) DO NOTHING
      RETURNING id
    `;
    isNew = inserted.length > 0;
    saved = true;
  } catch (err) {
    console.error("[pricing-calculator] DB insert error:", err);
    Sentry.captureException(err, { tags: { pricingCalculator: "db" } });
  }

  // The list she works from in Resend: the Academy waitlist, labelled with
  // the freebie and where they came from.
  try {
    await addWaitlistContact(
      resend,
      { email: cleanEmail, name: cleanName, type: "academy", freebie: "pricing", source: from },
      (err) => {
        console.error("[pricing-calculator] Resend label error:", err);
        Sentry.captureException(err, { tags: { pricingCalculator: "resend-labels" } });
      }
    );
    saved = true;
  } catch (err) {
    console.error("[pricing-calculator] Resend contact error:", err);
    Sentry.captureException(err, { tags: { pricingCalculator: "resend-academy" } });
  }

  let sendError: { message: string } | null = null;
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: cleanEmail,
      replyTo: SUPPORT_EMAIL,
      subject: `Your nail pricing: charge at least ${price} a set`,
      html: buildPricingEmail(cleanName, cleanInputs),
    });
    sendError = error;
  } catch (err) {
    sendError = { message: err instanceof Error ? err.message : String(err) };
  }

  if (sendError) {
    // Until a sending domain is verified in Resend, Resend refuses every email
    // that isn't to the account owner. The lead is still worth keeping, so
    // report success with emailed: false and let the page tell them.
    console.error("[pricing-calculator] email send error:", sendError);
    Sentry.captureException(new Error(`Pricing calculator email failed: ${sendError.message}`), {
      tags: { pricingCalculator: "email" },
    });
    if (!saved) {
      return NextResponse.json(
        { error: "We couldn't save or send that just now. Please try again in a moment." },
        { status: 502 }
      );
    }
  }

  // Let the studio know someone new grabbed the freebie.
  if (isNew) {
    await sendSignupAlert(resend, {
      freebie: "pricing",
      firstName: cleanName,
      email: cleanEmail,
      welcomeSent: !sendError,
      count: await countSignups("pricing"),
      details: [{ label: "Their price", value: `${price} a set` }],
      source: from,
      tally: await sourceTally(),
    });
  }

  return NextResponse.json({ ok: true, emailed: !sendError }, { status: 201 });
}
