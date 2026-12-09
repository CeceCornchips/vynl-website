import { SITE_URL } from "@/lib/seo";
import { LIVE_TRAINING, LIVE_TRAINING_URL } from "@/data/live-training";

/** The welcome email sent when someone signs up at /gel-x-retention. */

export const GELX_COURSE_PATH = "/gel-x-retention";

/** Link in the email: opens the page with the videos already unlocked. */
export const GELX_ACCESS_URL = `${SITE_URL}${GELX_COURSE_PATH}?access=gelx#course`;

export const GELX_EMAIL_SUBJECT = "You’re in! Here’s your free Gel-X course";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const p = (html: string, extra = "") => `<p style="color:#333;margin:0 0 16px;${extra}">${html}</p>`;

export function buildGelXEmail(firstName: string): string {
  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:24px;">
  <span style="display:none;max-height:0;overflow:hidden;">2 short videos: why Gel-X lifts, and a full set start to finish.</span>
  <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;margin:0 0 20px;">Vynl Academy · Free mini-course</p>
  <h1 style="margin:0 0 20px;font-size:24px;font-weight:600;">Hi ${escapeHtml(firstName)}, you’re in.</h1>
  ${p("Welcome to Vynl Academy, and welcome to the Vynl family.")}
  ${p("I own Vynl, a Gel-X studio in Cranebrook, Western Sydney. Because you joined, I wanted to gift you a little freebie: how I get my Gel-X retention to last 4 to 8 weeks.")}
  <p style="margin:24px 0 28px;">
    <a href="${GELX_ACCESS_URL}" style="display:inline-block;background:#0A0A0B;color:#FFFFFF;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:15px;">Watch the free course</a>
  </p>
  ${p("It’s two short videos:", "margin-bottom:6px;")}
  <ol style="color:#333;margin:0 0 16px;padding-left:22px;">
    <li>Why your Gel-X lifts, doesn’t last or pops off (2½ minutes)</li>
    <li>Watch me do a full set from start to finish (12 minutes)</li>
  </ol>
  ${p("One thing to try on your very next set: after you buff, tilt the nail under your light. If you can see any shine at all, keep buffing until it’s completely matte.")}
  ${LIVE_TRAINING.published ? p(`Save the date: I’m running a free live training, <b>${LIVE_TRAINING.title}</b>, on ${LIVE_TRAINING.dayLabel} at ${LIVE_TRAINING.timeLabel}. <a href="${LIVE_TRAINING_URL}" style="color:#B9677F;">Save your free seat here</a> and I’ll send you the join link, plus a reminder before we start.`) : ""}
  ${p("And hit reply and tell me: how long have you been doing nails, and what’s your biggest struggle right now? I read every reply.")}
  ${p("Talk soon,<br />Vynl Academy", "color:#111;")}
  ${p("P.S. Watch video 1 first. It only takes two minutes, and it’ll probably explain exactly why your last set lifted.", "color:#555;")}
  <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
  <p style="font-size:11px;color:#999;">
    You’re getting this because you signed up for the free Gel-X Retention Mini-Course at vynl.com.au.
    Don’t want emails from us? Reply “unsubscribe” and we’ll take you off the list.
  </p>
</body>
</html>`.trim();
}
