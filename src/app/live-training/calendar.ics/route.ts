import { liveTrainingIcs } from "@/data/live-training";

/** The live training as a calendar file, for Apple Calendar and Outlook. */

export const dynamic = "force-static";

export function GET() {
  return new Response(liveTrainingIcs(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="vynl-live-training.ics"',
    },
  });
}
