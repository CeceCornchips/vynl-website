import { head } from "@vercel/blob";

/**
 * Streams the free Gel-X Retention Mini-Course videos from private Blob
 * storage, the same way /api/media/salon-video does. Range requests are passed
 * through so the player can seek without downloading the whole file.
 */

const BLOB_BASE = "https://hwo7y8ihegdsnror.private.blob.vercel-storage.com/academy/gelx";

const VIDEOS: Record<string, string> = {
  intro: `${BLOB_BASE}/gelx-intro.mp4`,
  tutorial: `${BLOB_BASE}/gelx-tutorial.mp4`,
};

export async function GET(request: Request, { params }: { params: Promise<{ video: string }> }) {
  const { video } = await params;
  const blobUrl = VIDEOS[video];
  if (!blobUrl) {
    return new Response("Not found.", { status: 404 });
  }

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return new Response("Blob token not configured.", { status: 503 });
  }

  const range = request.headers.get("range");

  try {
    const metadata = await head(blobUrl, { token });

    const upstreamHeaders: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (range) upstreamHeaders["Range"] = range;

    const upstream = await fetch(blobUrl, { headers: upstreamHeaders });
    if (!upstream.ok && upstream.status !== 206) {
      return new Response("Failed to fetch video from storage.", { status: upstream.status });
    }

    const responseHeaders: Record<string, string> = {
      "Content-Type": "video/mp4",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Accept-Ranges": "bytes",
    };
    const upstreamContentRange = upstream.headers.get("content-range");
    const upstreamContentLength = upstream.headers.get("content-length");
    if (upstreamContentRange) responseHeaders["Content-Range"] = upstreamContentRange;
    responseHeaders["Content-Length"] = upstreamContentLength ?? String(metadata.size);

    return new Response(upstream.body, {
      status: range && upstream.status === 206 ? 206 : 200,
      headers: responseHeaders,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Error streaming video: ${message}`, { status: 500 });
  }
}
