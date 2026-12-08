import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/seo";

/**
 * The join link in every live training email. Forwards to the live room
 * (Zoom or similar) set in the LIVE_TRAINING_URL environment variable. Until
 * that's set, it opens the "how to join" part of /live-training instead, so
 * reminders can be scheduled before the room exists.
 */

export const dynamic = "force-dynamic";

export function GET() {
  const room = process.env.LIVE_TRAINING_URL?.trim();
  if (room && /^https:\/\//i.test(room)) {
    return NextResponse.redirect(room, 307);
  }
  return NextResponse.redirect(`${SITE_URL}/live-training#join`, 307);
}
