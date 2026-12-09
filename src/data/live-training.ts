import { SITE_URL } from "@/lib/seo";

/**
 * The free live training before Vynl Academy opens: one place for its title,
 * time and links, used by /live-training, its sign-up API, the emails and the
 * calendar file.
 */

export const LIVE_TRAINING = {
  /**
   * The on/off switch. While false the training is a draft: /live-training,
   * its join link and calendar file show "not found", sign-ups are refused,
   * the "save your free seat" cards on the freebie pages are hidden, the
   * "save the date" line is left out of the freebie welcome emails, and it's
   * out of the menu, the footer and the sitemap. Check the date below, then set to true to go live.
   */
  published: false as boolean,
  title: "Your first $10K month in 2027",
  /** Sydney time (AEDT, +11:00). */
  startsAt: "2026-12-30T19:00:00+11:00",
  endsAt: "2026-12-30T20:00:00+11:00",
  dayLabel: "Wednesday 30 December",
  timeLabel: "7 pm Sydney time",
  length: "60 minutes",
  path: "/live-training",
  /**
   * The link in every reminder. It forwards to the live room once
   * LIVE_TRAINING_URL is set in Vercel, so the room (Zoom or anything else)
   * can be picked or changed after people have registered.
   */
  joinPath: "/live-training/join",
  calendarPath: "/live-training/calendar.ics",
} as const;

export const LIVE_TRAINING_URL = `${SITE_URL}${LIVE_TRAINING.path}`;
export const LIVE_TRAINING_JOIN_URL = `${SITE_URL}${LIVE_TRAINING.joinPath}`;
export const LIVE_TRAINING_ICS_URL = `${SITE_URL}${LIVE_TRAINING.calendarPath}`;

/** What they'll learn, in the order it's taught. */
export const LIVE_TRAINING_LESSONS = [
  {
    title: "Price for profit",
    body: "Work out what a set really costs you, and the price that gets you to $10K a month without working every night.",
  },
  {
    title: "Gel-X that lasts",
    body: "The prep and application habits that keep sets on for 4 to 8 weeks, so clients rebook instead of complaining.",
  },
  {
    title: "Get booked out",
    body: "Simple content and AI shortcuts that fill your book while you're at the desk, not glued to your phone.",
  },
] as const;

const utc = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** "Add to Google Calendar" link. */
export function googleCalendarUrl(): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Free live training: ${LIVE_TRAINING.title}`,
    dates: `${utc(LIVE_TRAINING.startsAt)}/${utc(LIVE_TRAINING.endsAt)}`,
    details: `Free live training for nail techs with Vynl Academy. Join here: ${LIVE_TRAINING_JOIN_URL}`,
    location: LIVE_TRAINING_JOIN_URL,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** The .ics file for Apple Calendar and Outlook. */
export function liveTrainingIcs(): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Vynl Academy//Live training//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:live-training-2026-12-30@vynl.com.au",
    `DTSTAMP:${utc("2026-12-08T00:00:00Z")}`,
    `DTSTART:${utc(LIVE_TRAINING.startsAt)}`,
    `DTEND:${utc(LIVE_TRAINING.endsAt)}`,
    `SUMMARY:Free live training: ${LIVE_TRAINING.title}`,
    `DESCRIPTION:Free live training for nail techs with Vynl Academy. Join here: ${LIVE_TRAINING_JOIN_URL}`,
    `LOCATION:${LIVE_TRAINING_JOIN_URL}`,
    `URL:${LIVE_TRAINING_JOIN_URL}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Vynl live training starts in 15 minutes",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}
