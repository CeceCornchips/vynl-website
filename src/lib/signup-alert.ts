import * as Sentry from "@sentry/nextjs";
import type { Resend } from "resend";
import { sql } from "@/lib/db";
import { EMAIL_FROM, SUPPORT_EMAIL } from "@/lib/email-config";
import type { SignupSource, SourceTally } from "@/lib/signup-source";

/**
 * The "someone just grabbed a freebie" email sent to the studio inbox
 * (SUPPORT_EMAIL) for every new freebie sign-up. Reply-to is the person who
 * signed up, so hitting reply writes straight to them.
 */

export type Freebie = "gelx" | "pricing" | "ai" | "training" | "kit";

// `link` is what to send them by hand if their welcome email didn't go out.
const FREEBIES: Record<Freebie, { name: string; short: string; link: string }> = {
  gelx: {
    name: "free Gel-X Retention Mini-Course",
    short: "Gel-X course",
    link: "https://www.vynl.com.au/gel-x-retention?access=gelx",
  },
  pricing: {
    name: "free Pricing Calculator",
    short: "Pricing calculator",
    link: "https://www.vynl.com.au/pricing-calculator",
  },
  ai: {
    name: "free AI Starter Pack",
    short: "AI Starter Pack",
    link: "https://www.vynl.com.au/ai-starter-pack?access=ai",
  },
  kit: {
    name: "free Starter Kit (all three freebies)",
    short: "Starter kit",
    link: "https://www.vynl.com.au/free?access=kit",
  },
  training: {
    name: "free live training (Wed 30 Dec, 7 pm)",
    short: "Live training",
    link: "https://www.vynl.com.au/live-training/join",
  },
};

export interface SignupAlert {
  freebie: Freebie;
  firstName: string | null;
  lastName?: string | null;
  email: string;
  /** Whether their welcome email went out. */
  welcomeSent: boolean;
  /** Sign-ups for this freebie so far, including this one. */
  count?: number | null;
  /** Extra rows, e.g. the price the calculator gave them. */
  details?: { label: string; value: string }[];
  /** Where they came from (src/lib/signup-source.ts); null if not recorded. */
  source?: SignupSource | null;
  /** People per channel so far, for the "where sign-ups come from" box. */
  tally?: SourceTally[] | null;
  at?: Date;
}

const BLACK = "#0A0A0B";
const PETAL = "#F8DCE3";
const SMOKE = "#FCF1F3";
const GOLD = "#C9A96E";
const GOLD_TEXT = "#A8873F";
const GREY = "#6A6660";
const DISPLAY_FONT = "Didot,'Bodoni 72','Bodoni MT',Georgia,serif";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  return `${n}${{ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;
}

export function buildSignupAlertEmail(a: SignupAlert): { subject: string; html: string } {
  const freebie = FREEBIES[a.freebie];
  const fullName = [a.firstName, a.lastName].filter(Boolean).join(" ").trim();
  const who = fullName || a.email;
  const first = escapeHtml(a.firstName?.trim().split(/\s+/)[0] ?? "");

  const when = (a.at ?? new Date()).toLocaleString("en-AU", {
    timeZone: "Australia/Sydney",
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
  });

  const welcome = a.welcomeSent
    ? "Sent"
    : `Didn&rsquo;t go through. Hit reply and send ${first || "them"} this link: ${escapeHtml(freebie.link)}`;

  const rows: { label: string; value: string }[] = [
    { label: "Name", value: fullName ? escapeHtml(fullName) : "Not given" },
    {
      label: "Email",
      value: `<a href="mailto:${escapeHtml(a.email)}" style="color:${BLACK};">${escapeHtml(a.email)}</a>`,
    },
    { label: "Freebie", value: escapeHtml(freebie.short) },
    {
      label: "Came from",
      value: a.source
        ? `<b>${escapeHtml(a.source.channel)}</b>${
            a.source.detail
              ? `<br /><span style="font-size:13px;color:${GREY};">${escapeHtml(a.source.detail)}</span>`
              : ""
          }`
        : "Not recorded",
    },
    ...(a.details ?? []).map((d) => ({ label: escapeHtml(d.label), value: escapeHtml(d.value) })),
    { label: "Signed up", value: `${escapeHtml(when)} (Sydney time)` },
    { label: "Welcome email", value: welcome },
  ];

  const rowHtml = rows
    .map(
      (r, i) => `
      <tr>
        <td style="padding:10px 0;${i < rows.length - 1 ? "border-bottom:1px solid #F0E4E1;" : ""}font-size:13px;color:${GREY};width:118px;vertical-align:top;">${r.label}</td>
        <td style="padding:10px 0;${i < rows.length - 1 ? "border-bottom:1px solid #F0E4E1;" : ""}font-size:15px;color:${BLACK};">${r.value}</td>
      </tr>`
    )
    .join("");

  const countLine =
    a.count && a.count > 0
      ? `That&rsquo;s your <b>${ordinal(a.count)}</b> sign-up for this freebie.`
      : "";

  const tally = (a.tally ?? []).filter((t) => t.n > 0);
  const top = Math.max(1, ...tally.map((t) => t.n));
  const tallyHtml = tally.length
    ? `
      <div style="margin:22px 0 4px;padding:16px 18px 12px;background:${SMOKE};border-radius:14px;">
        <p style="margin:0 0 10px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:${GOLD_TEXT};">Where your sign-ups come from</p>
        <table role="presentation" style="border-collapse:collapse;width:100%;">${tally
          .map(
            (t) => `
          <tr>
            <td style="padding:4px 10px 4px 0;font-size:14px;color:${BLACK};white-space:nowrap;">${escapeHtml(t.channel)}</td>
            <td style="padding:4px 0;width:100%;"><div style="height:8px;border-radius:4px;background:${GOLD};width:${Math.max(4, Math.round((t.n / top) * 100))}%;"></div></td>
            <td style="padding:4px 0 4px 10px;font-size:14px;font-weight:600;color:${BLACK};text-align:right;">${t.n}</td>
          </tr>`
          )
          .join("")}
        </table>
        <p style="margin:8px 0 0;font-size:12px;color:${GREY};">People who signed up since tracking began, across your freebies and waitlist.</p>
      </div>`
    : "";

  const subject = `New sign-up: ${who} (${freebie.short})`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background:${SMOKE};font-family:system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.55;color:${BLACK};">
  <span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(who)} just signed up for your ${escapeHtml(freebie.name)}.</span>
  <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border-radius:18px;overflow:hidden;border:1px solid #F0E4E1;">
    <div style="background:${BLACK};padding:22px 26px 24px;">
      <p style="margin:0;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:${GOLD};">Vynl Academy &middot; New freebie sign-up</p>
      <p style="margin:10px 0 0;font-family:${DISPLAY_FONT};font-size:28px;line-height:1.15;color:#FFFFFF;">${escapeHtml(who)}</p>
    </div>
    <div style="padding:24px 26px 8px;">
      <p style="margin:0 0 6px;font-size:16px;">${first || "Someone"} just signed up for your ${escapeHtml(freebie.name)}.</p>
      ${countLine ? `<p style="margin:0 0 18px;font-size:14px;color:${GREY};">${countLine}</p>` : `<div style="height:12px;"></div>`}
      <table role="presentation" style="border-collapse:collapse;width:100%;">${rowHtml}
      </table>${tallyHtml}
      <p style="margin:24px 0 6px;">
        <a href="mailto:${escapeHtml(a.email)}" style="display:inline-block;background:${PETAL};color:${BLACK};text-decoration:none;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;">Email ${first || "them"}</a>
      </p>
      <p style="margin:0 0 22px;font-size:13px;color:${GREY};">Or just hit reply: it goes straight to ${first || "them"}.</p>
    </div>
    <div style="background:${SMOKE};padding:16px 26px;font-size:12px;color:${GREY};">
      ${first ? `${first}&rsquo;s` : "They&rsquo;re"} also on your <b style="color:${GOLD_TEXT};">Academy waitlist</b>, so they&rsquo;ll get your launch emails. Everyone who signs up is in Resend under Audience &rarr; Contacts, labelled with their freebie and where they came from.
    </div>
  </div>
</body>
</html>`.trim();

  return { subject, html };
}

/** How many people have signed up for this freebie (null if the database is down). */
export async function countSignups(freebie: Freebie): Promise<number | null> {
  try {
    const rows = (await sql`SELECT COUNT(*)::int AS n FROM waitlist WHERE type = ${freebie}`) as { n: number }[];
    return rows[0]?.n ?? null;
  } catch {
    return null;
  }
}

/** Emails the studio about a new sign-up. Never throws: a failed alert must not affect the visitor. */
export async function sendSignupAlert(resend: Resend, alert: SignupAlert): Promise<void> {
  const { subject, html } = buildSignupAlertEmail(alert);
  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: SUPPORT_EMAIL,
      replyTo: alert.email,
      subject,
      html,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error(`[signup-alert] ${alert.freebie} alert failed:`, err);
    Sentry.captureException(err, { tags: { signupAlert: alert.freebie } });
  }
}
