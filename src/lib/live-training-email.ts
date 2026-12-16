import {
  LIVE_TRAINING,
  LIVE_TRAINING_ICS_URL,
  LIVE_TRAINING_JOIN_URL,
  googleCalendarUrl,
} from "@/data/live-training";

/**
 * Emails for the free live training on /live-training: the "you're registered"
 * email sent straight away, and three reminders scheduled in Resend for the
 * day before, an hour before and ten minutes before.
 *
 * Every join button points at /live-training/join, which forwards to the live
 * room once LIVE_TRAINING_URL is set, so these can be scheduled now.
 */

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const p = (html: string, extra = "") => `<p style="color:#333;margin:0 0 16px;${extra}">${html}</p>`;

const button = (label: string, href: string) => `
  <p style="margin:24px 0 12px;">
    <a href="${href}" style="display:inline-block;background:#0A0A0B;color:#FFFFFF;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:15px;">${label}</a>
  </p>`;

const calendarLinks = () => `
  <p style="margin:0 0 28px;font-size:14px;color:#555;">
    Add it to your calendar:
    <a href="${googleCalendarUrl()}" style="color:#B9677F;">Google</a> ·
    <a href="${LIVE_TRAINING_ICS_URL}" style="color:#B9677F;">Apple or Outlook</a>
  </p>`;

function shell(opts: { preheader: string; label: string; heading: string; body: string }): string {
  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:24px;">
  <span style="display:none;max-height:0;overflow:hidden;">${opts.preheader}</span>
  <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;margin:0 0 20px;">Vynl Academy · ${opts.label}</p>
  <h1 style="margin:0 0 20px;font-size:24px;font-weight:600;">${opts.heading}</h1>
  ${opts.body}
  <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
  <p style="font-size:11px;color:#999;">
    You’re getting this because you registered for the free live training at vynl.com.au.
    Don’t want emails from us? Reply “unsubscribe” and we’ll take you off the list.
  </p>
</body>
</html>`.trim();
}

const when = `<b>${LIVE_TRAINING.dayLabel}, ${LIVE_TRAINING.timeLabel}</b>`;
const bring = p(
  "Bring a pen, your current price list and a rough idea of how many sets you do a week. We’ll work on your real numbers."
);

export const LIVE_TRAINING_CONFIRM_SUBJECT = `You’re registered: ${LIVE_TRAINING.title}`;

export function buildLiveTrainingConfirmEmail(firstName: string): string {
  const name = escapeHtml(firstName);
  return shell({
    preheader: `${LIVE_TRAINING.dayLabel}, ${LIVE_TRAINING.timeLabel}. Here’s how to join.`,
    label: "Free live training",
    heading: `You’re in, ${name}.`,
    body: `
  ${p(`Your seat is saved for <b>${escapeHtml(LIVE_TRAINING.title)}</b>, ${when}. It runs for about an hour, online, and it’s free.`)}
  ${p("I’ll cover three things: pricing for profit, Gel-X that lasts 4 to 8 weeks, and getting booked without living on your phone.")}
  ${button("Your link to join", LIVE_TRAINING_JOIN_URL)}
  ${calendarLinks()}
  ${p("Keep this email: the link above is how you get in on the night. I’ll also remind you the day before, an hour before and ten minutes before.")}
  ${bring}
  ${p("And hit reply and tell me: what’s the one thing holding your nail business back right now? I’ll answer as many as I can on the night.")}
  ${p("See you there,<br />Vynl Academy", "color:#111;")}`,
  });
}

export interface LiveTrainingReminder {
  key: "day-before" | "hour-before" | "starting";
  /** Minutes before the start that this one goes out. */
  minutesBefore: number;
  subject: string;
  build: (firstName: string) => string;
}

export const LIVE_TRAINING_REMINDERS: LiveTrainingReminder[] = [
  {
    key: "day-before",
    minutesBefore: 24 * 60,
    subject: `Tomorrow at 7 pm: ${LIVE_TRAINING.title}`,
    build: (firstName) =>
      shell({
        preheader: "Your seat is saved. Here’s your link for tomorrow night.",
        label: "Tomorrow night",
        heading: `See you tomorrow, ${escapeHtml(firstName)}.`,
        body: `
  ${p(`Quick reminder: <b>${escapeHtml(LIVE_TRAINING.title)}</b> is tomorrow, ${when}.`)}
  ${button("Your link to join", LIVE_TRAINING_JOIN_URL)}
  ${calendarLinks()}
  ${bring}
  ${p("Stay to the end: I’ll show you what’s coming when Vynl Academy opens.")}
  ${p("See you there,<br />Vynl Academy", "color:#111;")}`,
      }),
  },
  {
    key: "hour-before",
    minutesBefore: 60,
    subject: "Starting in 1 hour: your free live training",
    build: (firstName) =>
      shell({
        preheader: "We start at 7 pm. Here’s your link.",
        label: "In one hour",
        heading: `One hour to go, ${escapeHtml(firstName)}.`,
        body: `
  ${p(`We start at 7 pm Sydney time. Grab a drink, a pen and your price list, and join a couple of minutes early.`)}
  ${button("Join the live training", LIVE_TRAINING_JOIN_URL)}
  ${p("See you soon,<br />Vynl Academy", "color:#111;")}`,
      }),
  },
  {
    key: "starting",
    minutesBefore: 10,
    subject: "We’re starting in 10 minutes",
    build: (firstName) =>
      shell({
        preheader: "Tap to join now.",
        label: "Starting now",
        heading: `Doors are open, ${escapeHtml(firstName)}.`,
        body: `
  ${p("The room is open and we start in 10 minutes. Tap below to join.")}
  ${button("Join now", LIVE_TRAINING_JOIN_URL)}
  ${p("See you in there,<br />Vynl Academy", "color:#111;")}`,
      }),
  },
];

/** When a reminder goes out, as an ISO string; null if that moment has passed (or is under 2 minutes away). */
export function reminderTime(r: LiveTrainingReminder, now = Date.now()): string | null {
  const at = new Date(LIVE_TRAINING.startsAt).getTime() - r.minutesBefore * 60_000;
  return at - now > 2 * 60_000 ? new Date(at).toISOString() : null;
}
