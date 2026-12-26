import * as Sentry from "@sentry/nextjs";
import { initBotId } from "botid/client/core";
import { PROTECTED_FORMS } from "@/lib/protected-forms";
import { sentryOptions } from "./sentry.shared";

Sentry.init(sentryOptions);

// BotID's script is served by Vercel, so on a local production build it would
// 404 and stop the forms from sending. (It already turns itself off in dev.)
if (!["localhost", "127.0.0.1"].includes(window.location.hostname)) {
  initBotId({ protect: PROTECTED_FORMS.map((path) => ({ path, method: "POST" })) });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
