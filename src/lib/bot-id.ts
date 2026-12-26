import * as Sentry from "@sentry/nextjs";
import { checkBotId } from "botid/server";
import { SUPPORT_EMAIL } from "@/lib/email-config";
import type { ProtectedForm } from "@/lib/protected-forms";

/**
 * Unlike the quiet "you're in" reply for obvious bots (src/lib/spam-guard.ts),
 * this is said out loud: BotID can be wrong about a real person, and they must
 * know they aren't on the list yet.
 */
export const BOT_ID_MESSAGE = `We couldn't confirm that sign-up. Please refresh the page and try again, or email ${SUPPORT_EMAIL}.`;

/**
 * True when Vercel BotID says this request came from a bot. `form` is typed so
 * a route can't be guarded without also being in PROTECTED_FORMS.
 *
 * If the check itself breaks, the sign-up is let through (and reported to
 * Sentry): the other checks still apply, and an outage shouldn't lose people.
 * The same goes for a local production build, where BotID isn't available.
 */
export async function failsBotId(form: ProtectedForm): Promise<boolean> {
  try {
    const { isBot } = await checkBotId();
    if (isBot) console.warn(`[bot-id] blocked a sign-up to ${form}`);
    return isBot;
  } catch (err) {
    console.error(`[bot-id] check failed for ${form}, letting it through:`, err);
    Sentry.captureException(err, { tags: { botId: form } });
    return false;
  }
}
