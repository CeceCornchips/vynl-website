import { put } from "@vercel/blob";
import { requireInboxSession } from "@/lib/concierge/inbox-auth";
import { blobPathForUpload, uploadedPhotoSrc } from "@/lib/site-photos";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The editor shrinks photos to 1800 px JPEGs in the browser first, so real
// uploads are well under this (and under Vercel's 4.5 MB request limit).
const MAX_BYTES = 4 * 1024 * 1024;

/** Stores one photo from /edit-photos. It only shows on the site once the list is saved. */
export async function POST(req: Request) {
  const denied = await requireInboxSession();
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "No photo was sent." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_BYTES) {
    return Response.json({ ok: false, error: "That photo is too big. Try a smaller one." }, { status: 413 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!isJpeg) {
    return Response.json({ ok: false, error: "That file isn’t a photo the site can use." }, { status: 415 });
  }

  const name = `${crypto.randomUUID()}.jpg`;
  try {
    await put(blobPathForUpload(name), Buffer.from(bytes), {
      access: "private",
      contentType: "image/jpeg",
      addRandomSuffix: false,
    });
  } catch (err) {
    console.error("[site photos] upload failed:", err instanceof Error ? err.message : err);
    return Response.json({ ok: false, error: "The photo couldn’t be uploaded. Please try again." }, { status: 502 });
  }
  return Response.json({ ok: true, src: uploadedPhotoSrc(name) });
}
