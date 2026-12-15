import { SITE_URL } from "@/lib/seo";
import { GELX_ACCESS_URL } from "@/lib/gelx-email";
import { AI_PACK_ACCESS_URL, AI_PACK_PDF_URL } from "@/lib/ai-pack-email";

/**
 * The welcome email sent when someone signs up at /free (the Instagram bio
 * link): all three freebies in one email.
 */

export const STARTER_KIT_PATH = "/free";

/** Link in the email: reopens the kit page with everything unlocked. */
export const STARTER_KIT_ACCESS_URL = `${SITE_URL}${STARTER_KIT_PATH}?access=kit`;

export const PRICING_CALCULATOR_URL = `${SITE_URL}/pricing-calculator`;

export const STARTER_KIT_EMAIL_SUBJECT = "You’re in! Here’s your free nail tech starter kit";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const p = (html: string, extra = "") => `<p style="color:#333;margin:0 0 16px;${extra}">${html}</p>`;

const tool = (number: string, title: string, line: string, href: string, button: string, extra = "") => `
  <div style="border:1px solid #EFE4E1;border-radius:16px;padding:18px 20px;margin:0 0 14px;">
    <p style="margin:0 0 2px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;">${number}</p>
    <p style="margin:0 0 6px;font-size:17px;font-weight:600;color:#111;">${title}</p>
    <p style="margin:0 0 14px;color:#444;font-size:15px;">${line}</p>
    <a href="${href}" style="display:inline-block;background:#0A0A0B;color:#FFFFFF;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:14px;">${button}</a>
    ${extra}
  </div>`;

export function buildStarterKitEmail(firstName: string): string {
  return `
<!DOCTYPE html>
<html>
<body style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#111;max-width:560px;margin:0 auto;padding:24px;">
  <span style="display:none;max-height:0;overflow:hidden;">Your pricing calculator, Gel-X mini-course and AI Starter Pack, all in one place.</span>
  <p style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#A8873F;margin:0 0 20px;">Vynl Academy · Free Starter Kit</p>
  <h1 style="margin:0 0 20px;font-size:24px;font-weight:600;">Hi ${escapeHtml(firstName)}, you’re in.</h1>
  ${p("Welcome to Vynl Academy, and welcome to the Vynl family.")}
  ${p("I own Vynl, a Gel-X studio in Cranebrook, Western Sydney. Here are your three free tools. Start with whichever one you need most right now.")}
  <div style="margin:24px 0 12px;">
    ${tool(
      "01",
      "Pricing calculator",
      "Work out what to charge for a Gel-X set in five minutes, and see what you really earn an hour.",
      PRICING_CALCULATOR_URL,
      "Price your sets"
    )}
    ${tool(
      "02",
      "Gel-X retention mini-course",
      "Two short videos on how I get my Gel-X sets to last 4 to 8 weeks.",
      GELX_ACCESS_URL,
      "Watch the course"
    )}
    ${tool(
      "03",
      "AI Starter Pack",
      "10 copy-and-paste prompts for your captions, DM replies, booking policy and weekly numbers.",
      AI_PACK_ACCESS_URL,
      "Open the prompts",
      `<p style="margin:10px 0 0;font-size:13px;color:#555;">Or <a href="${AI_PACK_PDF_URL}" style="color:#B9677F;">download the PDF</a> to keep on your phone.</p>`
    )}
  </div>
  ${p(`Lost this email? <a href="${STARTER_KIT_ACCESS_URL}" style="color:#B9677F;">This link</a> opens all three again on any device.`, "font-size:14px;color:#555;")}
  ${p("And hit reply and tell me: how long have you been doing nails, and what’s your biggest struggle right now? I read every reply.")}
  ${p("Talk soon,<br />Vynl Academy", "color:#111;")}
  ${p("P.S. If your sets keep lifting, start with video 1 of the Gel-X course. It only takes two minutes.", "color:#555;")}
  <hr style="border:none;border-top:1px solid #eee;margin:32px 0;" />
  <p style="font-size:11px;color:#999;">
    You’re getting this because you signed up for the free Starter Kit at vynl.com.au.
    Don’t want emails from us? Reply “unsubscribe” and we’ll take you off the list.
  </p>
</body>
</html>`.trim();
}
