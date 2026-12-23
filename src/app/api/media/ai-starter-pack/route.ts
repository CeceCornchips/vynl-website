/**
 * Streams the free AI Starter Pack PDF from Cloudflare R2, where the course
 * videos live too. Opens in the browser by default; ?download=1 saves it
 * instead.
 *
 * To update the PDF, upload the new file over academy/ai/ai-starter-pack.pdf
 * in the R2 bucket. Edge caches hold it for up to an hour.
 */

const PDF_URL =
  "https://pub-151c05ae818f49db8ab6faa898e4aa67.r2.dev/academy/ai/ai-starter-pack.pdf";

const FILENAME = "Vynl AI Starter Pack.pdf";

export async function GET(request: Request) {
  const download = new URL(request.url).searchParams.get("download") === "1";

  try {
    const upstream = await fetch(PDF_URL);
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
