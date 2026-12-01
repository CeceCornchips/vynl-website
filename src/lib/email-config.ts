/**
 * Where the studio's email lives. Every inbound notification (waitlist
 * signups, inspo photos, booking alerts) is delivered to SUPPORT_EMAIL, and
 * every customer-facing email sets it as the reply-to, so replies land in the
 * same inbox.
 */
export const SUPPORT_EMAIL = "hello@vynlacademy.com";

/**
 * Sender for everything sent through Resend.
 *
 * Resend only sends from a domain verified in the account the API key belongs
 * to. Production's RESEND_API_KEY is the "vynlacademy" Resend account, where
 * vynlacademy.com is verified (Tokyo region; its DKIM and send records are in
 * Cloudflare), and EMAIL_FROM in Vercel is set to a vynlacademy.com sender.
 *
 * Careful: the RESEND_API_KEY in a local .env.local can belong to a different
 * Resend account, so a local key can't prove what production can send.
 */
export const EMAIL_FROM = process.env.EMAIL_FROM ?? "Vynl <hello@vynlacademy.com>";
