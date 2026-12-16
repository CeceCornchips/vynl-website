import { requireInboxSession } from "@/lib/concierge/inbox-auth";
import { cleanPhotos, MAX_PHOTOS, readSitePhotos, saveSitePhotos } from "@/lib/site-photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The current photo list, for the editor at /edit-photos. */
export async function GET() {
  const denied = await requireInboxSession();
  if (denied) return denied;
  return Response.json({ ok: true, photos: await readSitePhotos() }, { headers: { "Cache-Control": "no-store" } });
}

/** Saves the photo list and refreshes the Nails and Academy pages. */
export async function PUT(req: Request) {
  const denied = await requireInboxSession();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { photos?: unknown } | null;
  const photos = cleanPhotos(body?.photos);
  if (!photos) {
    return Response.json(
      { ok: false, error: `Keep between 1 and ${MAX_PHOTOS} photos, then try saving again.` },
      { status: 400 },
    );
  }
  try {
    await saveSitePhotos(photos);
  } catch (err) {
    console.error("[site photos] save failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false, error: "Your changes couldn’t be saved. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true, photos });
}
