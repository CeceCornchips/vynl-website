import { get } from "@vercel/blob";
import { blobPathForUpload, isUploadedName } from "@/lib/site-photos";

/**
 * Serves a photo the owner uploaded at /edit-photos from the private Blob
 * store. Names are random and never reused, so browsers and the CDN may keep
 * them for a year.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!isUploadedName(name)) return new Response("Not found.", { status: 404 });
  try {
    const res = await get(blobPathForUpload(name), { access: "private" });
    if (!res || res.statusCode !== 200) return new Response("Not found.", { status: 404 });
    return new Response(res.stream, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(res.blob.size ? { "Content-Length": String(res.blob.size) } : {}),
      },
    });
  } catch {
    return new Response("Not found.", { status: 404 });
  }
}
