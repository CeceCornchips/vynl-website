import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { Resend } from "resend";
import { sql } from "@/lib/db";
import { EMAIL_FROM, SUPPORT_EMAIL } from "@/lib/email-config";
import { addWaitlistContact } from "@/lib/waitlist-contacts";
import { buildGelXEmail, GELX_EMAIL_SUBJECT } from "@/lib/gelx-email";
import { countSignups, sendSignupAlert } from "@/lib/signup-alert";
import { describeSource, ensureSourceColumns, sourceTally } from "@/lib/signup-source";
import { looksLikeBotEmail } from "@/lib/spam-guard";

/**
 * Sign-up for the free Gel-X Retention Mini-Course on /gel-x-retention.
 *
 * Saves the person as a lead (database backup + Resend contact in the
 * "Academy waitlist" segment, labelled gelx_course + came_from) and emails them a link
 * that opens the course. The page unlocks the videos once this succeeds.
 */

export const runtime = "nodejs";

// A light brake on abuse (this endpoint sends email to whatever address it's
// given). Per warm serverless instance only; Resend's own limits back it up.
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

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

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

  const { firstName, lastName, email, company, source } = body as Record<string, unknown>;

  // Honeypot: bots fill every field. Pretend it worked and do nothing.
  if (typeof company === "string" && company.trim()) {
    return NextResponse.json({ ok: true, emailed: true }, { status: 201 });
  }
  // Gmail addresses stuffed with dots are a known bot pattern; same quiet reply.
  if (typeof email === "string" && looksLikeBotEmail(email)) {
    console.info("[gel-x-course] ignored a bot sign-up (dotted-gmail)");
    return NextResponse.json({ ok: true, emailed: true }, { status: 201 });
  }

  const first = clean(firstName, 60);
  const last = clean(lastName, 60);
  if (!first || !last) {
    return NextResponse.json({ error: "Please enter your first and last name." }, { status: 400 });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const cleanEmail = email.trim().toLowerCase().slice(0, 320);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const resend = new Resend(apiKey);
  const from = describeSource(source);

  // Database backup of the lead. A repeat sign-up is fine: they still get in,
  // but only a first sign-up alerts the studio. If the database is down we
  // can't tell, so we alert anyway.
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
      VALUES (${`${first} ${last}`}, ${cleanEmail}, 'gelx', ${from?.channel ?? null}, ${from?.detail ?? null})
      ON CONFLICT (email, type) DO NOTHING
      RETURNING id
    `;
    isNew = inserted.length > 0;
    saved = true;
  } catch (err) {
    console.error("[gel-x-course] DB insert error:", err);
    Sentry.captureException(err, { tags: { gelxCourse: "db" } });
  }

  // The list she works from in Resend: the Academy waitlist, labelled with
  // the freebie and where they came from.
  try {
    await addWaitlistContact(
      resend,
      { email: cleanEmail, name: first, lastName: last, type: "academy", freebie: "gelx", source: from },
      (err) => {
        console.error("[gel-x-course] Resend label error:", err);
        Sentry.captureException(err, { tags: { gelxCourse: "resend-labels" } });
      }
    );
    saved = true;
  } catch (err) {
    console.error("[gel-x-course] Resend contact error:", err);
    Sentry.captureException(err, { tags: { gelxCourse: "resend-academy" } });
  }

  if (!saved) {
    return NextResponse.json(
      { error: "We couldn't sign you up just now. Please try again in a moment." },
      { status: 502 }
    );
  }

  let sendError: { message: string } | null = null;
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: cleanEmail,
      replyTo: SUPPORT_EMAIL,
      subject: GELX_EMAIL_SUBJECT,
      html: buildGelXEmail(first),
    });
    sendError = error;
  } catch (err) {
    sendError = { message: err instanceof Error ? err.message : String(err) };
  }

  if (sendError) {
    // They're saved, so let them in; the page just won't promise an email.
    console.error("[gel-x-course] email send error:", sendError);
    Sentry.captureException(new Error(`Gel-X course email failed: ${sendError.message}`), {
      tags: { gelxCourse: "email" },
    });
  }

  // Let the studio know someone new grabbed the freebie.
  if (isNew) {
    await sendSignupAlert(resend, {
      freebie: "gelx",
      firstName: first,
      lastName: last,
      email: cleanEmail,
      welcomeSent: !sendError,
      count: await countSignups("gelx"),
      source: from,
      tally: await sourceTally(),
    });
  }

  return NextResponse.json({ ok: true, emailed: !sendError }, { status: 201 });
}
