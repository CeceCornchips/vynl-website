import { NextRequest, NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { Resend } from "resend";
import { sql } from "@/lib/db";
import { EMAIL_FROM, SUPPORT_EMAIL } from "@/lib/email-config";
import { addWaitlistContact } from "@/lib/waitlist-contacts";
import { countSignups, sendSignupAlert } from "@/lib/signup-alert";
import { describeSource, ensureSourceColumns, sourceTally } from "@/lib/signup-source";
import { failsBotId, BOT_ID_MESSAGE } from "@/lib/bot-id";
import { botReason, isEmail, rateLimited } from "@/lib/spam-guard";
import { LIVE_TRAINING } from "@/data/live-training";
import {
  LIVE_TRAINING_CONFIRM_SUBJECT,
  LIVE_TRAINING_REMINDERS,
  buildLiveTrainingConfirmEmail,
  reminderTime,
} from "@/lib/live-training-email";

/**
 * Registration for the free live training on /live-training.
 *
 * Saves the person (waitlist type 'training', with their answer to "what's
 * your biggest struggle?"), adds them to the Academy waitlist in Resend with
 * the live_training label, sends the "you're registered" email, and schedules
 * three reminders in Resend (a day, an hour and ten minutes before). Reminders
 * are only scheduled on the first registration, so signing up twice doesn't
 * double them; their Resend ids are kept in waitlist.reminder_ids so they can
 * be cancelled if the training moves.
 */

export const runtime = "nodejs";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

type EmailPayload = Parameters<Resend["emails"]["send"]>[0];

/**
 * One sign-up makes up to eight Resend calls in a row (contact, labels,
 * confirmation, three reminders, alert), which can trip Resend's per-second
 * limit. If it says "slow down", wait and try again, up to twice.
 */
async function sendEmail(resend: Resend, payload: EmailPayload) {
  for (let attempt = 0; ; attempt++) {
    const result = await resend.emails.send(payload);
    if (result.error?.name !== "rate_limit_exceeded" || attempt >= 2) return result;
    await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
  }
}

let columnsReady: Promise<void> | null = null;
function ensureTrainingColumns(): Promise<void> {
  columnsReady ??= Promise.resolve(
    sql`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS answer TEXT, ADD COLUMN IF NOT EXISTS reminder_ids TEXT`
  ).then(
    () => undefined,
    (err) => {
      columnsReady = null;
      throw err;
    }
  );
  return columnsReady;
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

  const { firstName, lastName, email, struggle, company, elapsedMs, source } = body as Record<string, unknown>;

  if (!LIVE_TRAINING.published) {
    return NextResponse.json({ error: "Sign-ups for this live training aren't open yet." }, { status: 404 });
  }
  if (Date.now() > new Date(LIVE_TRAINING.endsAt).getTime()) {
    return NextResponse.json({ error: "This live training has finished." }, { status: 410 });
  }

  // Bots get the normal reply so they don't adapt, but nothing is saved or sent.
  const bot = botReason({ company, elapsedMs, email: typeof email === "string" ? email : "" });
  if (bot) {
    console.info(`[live-training] ignored a bot sign-up (${bot})`);
    return NextResponse.json({ ok: true, emailed: true }, { status: 201 });
  }

  const first = clean(firstName, 60);
  const last = clean(lastName, 60);
  if (!first || !last) {
    return NextResponse.json({ error: "Please enter your first and last name." }, { status: 400 });
  }
  if (!isEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  const cleanEmail = email.trim().toLowerCase().slice(0, 320);
  const answer = clean(struggle, 500) || null;

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(`live-training:${ip}`)) {
    return NextResponse.json({ error: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  if (await failsBotId("/api/live-training")) {
    return NextResponse.json({ error: BOT_ID_MESSAGE }, { status: 403 });
  }

  const resend = new Resend(apiKey);
  const from = describeSource(source);

  // Database record. A repeat registration is fine: they get the email again,
  // but no new reminders and no studio alert. If the database is down we
  // can't tell, so we treat it as new.
  let saved = false;
  let rowId: number | null = null;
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
    await ensureTrainingColumns();
    const inserted = (await sql`
      INSERT INTO waitlist (name, email, type, source, source_detail, answer)
      VALUES (${`${first} ${last}`}, ${cleanEmail}, 'training', ${from?.channel ?? null}, ${from?.detail ?? null}, ${answer})
      ON CONFLICT (email, type) DO NOTHING
      RETURNING id
    `) as { id: number }[];
    rowId = inserted[0]?.id ?? null;
    saved = true;
  } catch (err) {
    console.error("[live-training] DB insert error:", err);
    Sentry.captureException(err, { tags: { liveTraining: "db" } });
  }
  const isNew = !saved || rowId !== null;

  // The list she works from in Resend: the Academy waitlist, labelled with
  // live_training and where they came from.
  try {
    await addWaitlistContact(
      resend,
      { email: cleanEmail, name: first, lastName: last, type: "academy", freebie: "training", source: from },
      (err) => {
        console.error("[live-training] Resend label error:", err);
        Sentry.captureException(err, { tags: { liveTraining: "resend-labels" } });
      }
    );
    saved = true;
  } catch (err) {
    console.error("[live-training] Resend contact error:", err);
    Sentry.captureException(err, { tags: { liveTraining: "resend-academy" } });
  }

  if (!saved) {
    return NextResponse.json(
      { error: "We couldn't save your seat just now. Please try again in a moment." },
      { status: 502 }
    );
  }

  let sendError: { message: string } | null = null;
  try {
    const { error } = await sendEmail(resend, {
      from: EMAIL_FROM,
      to: cleanEmail,
      replyTo: SUPPORT_EMAIL,
      subject: LIVE_TRAINING_CONFIRM_SUBJECT,
      html: buildLiveTrainingConfirmEmail(first),
    });
    sendError = error;
  } catch (err) {
    sendError = { message: err instanceof Error ? err.message : String(err) };
  }
  if (sendError) {
    console.error("[live-training] confirmation email error:", sendError);
    Sentry.captureException(new Error(`Live training confirmation failed: ${sendError.message}`), {
      tags: { liveTraining: "email" },
    });
  }

  if (isNew) {
    // Reminders, scheduled in Resend (up to 30 days ahead). One failing
    // doesn't stop the others.
    const reminderIds: string[] = [];
    for (const reminder of LIVE_TRAINING_REMINDERS) {
      const scheduledAt = reminderTime(reminder);
      if (!scheduledAt) continue;
      try {
        const { data, error } = await sendEmail(resend, {
          from: EMAIL_FROM,
          to: cleanEmail,
          replyTo: SUPPORT_EMAIL,
          subject: reminder.subject,
          html: reminder.build(first),
          scheduledAt,
        });
        if (error) throw new Error(error.message);
        if (data?.id) reminderIds.push(`${reminder.key}:${data.id}`);
      } catch (err) {
        console.error(`[live-training] reminder (${reminder.key}) error:`, err);
        Sentry.captureException(err, { tags: { liveTraining: `reminder-${reminder.key}` } });
      }
    }
    if (rowId !== null && reminderIds.length) {
      try {
        await sql`UPDATE waitlist SET reminder_ids = ${reminderIds.join(",")} WHERE id = ${rowId}`;
      } catch (err) {
        console.error("[live-training] saving reminder ids failed:", err);
      }
    }

    await sendSignupAlert(resend, {
      freebie: "training",
      firstName: first,
      lastName: last,
      email: cleanEmail,
      welcomeSent: !sendError,
      count: await countSignups("training"),
      details: answer ? [{ label: "Biggest struggle", value: answer }] : [],
      source: from,
      tally: await sourceTally(),
    });
  }

  return NextResponse.json({ ok: true, emailed: !sendError }, { status: 201 });
}
