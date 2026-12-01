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
 * Resend only sends from a domain verified in the account. The verified domain
 * is mail.vynlacademy.com (verified 1 Dec 2026, records in Cloudflare), not the
 * bare vynlacademy.com: that one carries Academia's own Resend records for the
 * academy's student emails, and replacing them would break those.
 *
 * Replies go to SUPPORT_EMAIL through replyTo, since mail.vynlacademy.com has
 * no inbox. This is deliberately not read from an environment variable: the
 * old EMAIL_FROM in Vercel pointed at an unverified sender and is now unused.
 */
export const EMAIL_FROM = "Vynl <hello@mail.vynlacademy.com>";
