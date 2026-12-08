/**
 * Streams the free AI Starter Pack PDF from private Blob storage, the same way
 * /api/media/gelx/[video] streams the Gel-X course videos. Opens in the
 * browser by default; ?download=1 saves it instead.
 *
 * To update the PDF, upload the new file over academy/ai/ai-starter-pack.pdf
 * in the "vynlnails" Blob store. Edge caches hold it for up to an hour.
 */

const BLOB_URL =
  "https://hwo7y8ihegdsnror.private.blob.vercel-storage.com/academy/ai/ai-starter-pack.pdf";

const FILENAME = "Vynl AI Starter Pack.pdf";

export async function GET(request: Request) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return new Response("Blob token not configured.", { status: 503 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";

  try {
    const upstream = await fetch(BLOB_URL, { headers: { Authorization: `Bearer ${token}` } });
    if (!upstream.ok) {
      return new Response("Failed to fetch the PDF from storage.", { status: upstream.status });
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${FILENAME}"`,
      "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex",
    };
    const length = upstream.headers.get("content-length");
    if (length) headers["Content-Length"] = length;

    return new Response(upstream.body, { status: 200, headers });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Error streaming the PDF: ${message}`, { status: 500 });
  }
}
