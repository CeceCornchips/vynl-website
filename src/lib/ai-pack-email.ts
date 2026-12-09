import { SITE_URL } from "@/lib/seo";
import { LIVE_TRAINING, LIVE_TRAINING_URL } from "@/data/live-training";

/** The welcome email sent when someone signs up at /ai-starter-pack. */

export const AI_PACK_PATH = "/ai-starter-pack";

/** Link in the email: opens the page with the prompts already unlocked. */
export const AI_PACK_ACCESS_URL = `${SITE_URL}${AI_PACK_PATH}?access=ai#pack`;

/** The PDF itself, streamed from private Blob storage. */
export const AI_PACK_PDF_PATH = "/api/media/ai-starter-pack";
export const AI_PACK_PDF_URL = `${SITE_URL}${AI_PACK_PDF_PATH}`;

export const AI_PACK_EMAIL_SUBJECT = "You’re in! Here’s your free AI Starter Pack";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const p = (html: string, extra = "") => `<p style="color:#333;margin:0 0 16px;${extra}">${html}</p>`;

export function buildAIPackEmail(firstName: string): string {
  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:24px;">
  <span style="display:none;max-height:0;overflow:hidden;">10 copy-and-paste prompts for your captions, DMs and admin.</span>
  <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;margin:0 0 20px;">Vynl Academy · Free AI Starter Pack</p>
  <h1 style="margin:0 0 20px;font-size:24px;font-weight:600;">Hi ${escapeHtml(firstName)}, you’re in.</h1>
  ${p("Welcome to Vynl Academy, and welcome to the Vynl family.")}
  ${p("I own Vynl, a Gel-X studio in Cranebrook, Western Sydney. Here’s your AI Starter Pack: the 10 prompts I use to run the admin side of my studio, from captions and DM replies to my weekly numbers.")}
  <p style="margin:24px 0 12px;">
    <a href="${AI_PACK_ACCESS_URL}" style="display:inline-block;background:#0A0A0B;color:#FFFFFF;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:15px;">Open your AI Starter Pack</a>
  </p>
  <p style="margin:0 0 28px;font-size:14px;color:#555;">
    Or <a href="${AI_PACK_PDF_URL}" style="color:#B9677F;">download the PDF</a> to keep on your phone.
  </p>
  ${p("How to start:", "margin-bottom:6px;")}
  <ol style="color:#333;margin:0 0 16px;padding-left:22px;">
    <li>Make a free account at claude.ai, or download the Claude app.</li>
    <li>Start a new chat and paste in prompt 1 with your own details.</li>
    <li>Use that same chat for every other prompt, so every answer sounds like you.</li>
  </ol>
  ${p("One rule from me: read every answer before it goes to a client. AI is your assistant. You’re still the boss.")}
  ${LIVE_TRAINING.published ? p(`Save the date: I’m running a free live training, <b>${LIVE_TRAINING.title}</b>, on ${LIVE_TRAINING.dayLabel} at ${LIVE_TRAINING.timeLabel}. <a href="${LIVE_TRAINING_URL}" style="color:#B9677F;">Save your free seat here</a> and I’ll send you the join link, plus a reminder before we start.`) : ""}
  ${p("And hit reply and tell me: how long have you been doing nails, and which admin job would you most love to hand over? I read every reply.")}
  ${p("Talk soon,<br />Vynl Academy", "color:#111;")}
  ${p("P.S. Short videos for each part of the pack are on the way, where I use the prompts on my own business. I’ll email you when they’re up.", "color:#555;")}
  <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
  <p style="font-size:11px;color:#999;">
    You’re getting this because you signed up for the free AI Starter Pack at vynl.com.au.
    Don’t want emails from us? Reply “unsubscribe” and we’ll take you off the list.
  </p>
</body>
</html>`.trim();
}
