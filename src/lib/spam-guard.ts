/**
 * Cheap bot checks for the public sign-up forms. A caught bot gets a normal
 * "you're in" reply (so it doesn't learn to adapt) but nothing is saved and no
 * email is sent. Smarter bots are caught by Vercel BotID (src/lib/bot-id.ts).
 *
 * Seen in the wild (Oct–Nov 2026): bots joining the Academy waitlist with
 * random-letter names and Gmail addresses stuffed with dots, e.g.
 * "f.o.st.e.r…@gmail.com". Gmail ignores dots, so those reach a real person's
 * inbox who never signed up. Real addresses rarely have more than two dots.
 */

const GMAIL = /^(gmail|googlemail)\.com$/i;

/** Something@domain.tld, with no spaces. */
export function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** A Gmail address with 4+ dots before the @. */
export function looksLikeBotEmail(email: string): boolean {
  const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
  if (!GMAIL.test(domain)) return false;
  return (local.match(/\./g) ?? []).length >= 4;
}

/** Why this sign-up looks like a bot, or null if it looks human. */
export function botReason(input: { company?: unknown; elapsedMs?: unknown; email: string }): string | null {
  // Honeypot: a hidden field people never see or fill.
  if (typeof input.company === "string" && input.company.trim()) return "honeypot";
  // Filled and sent faster than a person can type.
  if (typeof input.elapsedMs === "number" && input.elapsedMs >= 0 && input.elapsedMs < 1500) return "too-fast";
  if (looksLikeBotEmail(input.email)) return "dotted-gmail";
  return null;
}

// A light brake per warm serverless instance; Resend's own limits back it up.
const recent = new Map<string, number[]>();

export function rateLimited(key: string, max = 5, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.push(now);
  recent.set(key, hits);
  return hits.length > max;
}
