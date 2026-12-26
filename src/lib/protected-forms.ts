/**
 * Public sign-up endpoints guarded by Vercel BotID (invisible, no puzzles).
 *
 * The browser (src/instrumentation-client.ts) attaches proof-of-human headers
 * to requests to these paths, and the routes verify them with `failsBotId`
 * (src/lib/bot-id.ts). Both halves are needed: a route that calls `failsBotId`
 * but is missing from this list would turn every real person away.
 */
export const PROTECTED_FORMS = [
  "/api/waitlist",
  "/api/starter-kit",
  "/api/live-training",
  "/api/gel-x-course",
  "/api/ai-starter-pack",
  "/api/pricing-calculator",
  "/api/bookings/waitlist",
] as const;

export type ProtectedForm = (typeof PROTECTED_FORMS)[number];
