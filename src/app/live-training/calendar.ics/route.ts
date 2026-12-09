import { LIVE_TRAINING, liveTrainingIcs } from "@/data/live-training";

/** The live training as a calendar file, for Apple Calendar and Outlook. */

export const dynamic = "force-static";

export function GET() {
  if (!LIVE_TRAINING.published) return new Response("Not found", { status: 404 });
  return new Response(liveTrainingIcs(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vynl-live-training.ics"',
    },
  });
}
