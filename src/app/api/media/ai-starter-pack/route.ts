import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Serves the free AI Starter Pack PDF, which ships with the site so that it
 * doesn't depend on outside storage. Opens in the browser by default;
 * ?download=1 saves it instead.
 *
 * To update the PDF, replace src/assets/ai-starter-pack.pdf and deploy.
 * next.config.ts (outputFileTracingIncludes) bundles it with this route. Edge
 * caches hold it for up to an hour.
 */

export const runtime = "nodejs";

const PDF_PATH = path.join(process.cwd(), "src/assets/ai-starter-pack.pdf");

const FILENAME = "Vynl AI Starter Pack.pdf";

export async function GET(request: Request) {
  const download = new URL(request.url).searchParams.get("download") === "1";

  try {
    const pdf = await readFile(PDF_PATH);
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdf.byteLength),
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${FILENAME}"`,
        "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (err) {
    console.error("[ai-starter-pack] couldn't read the PDF:", err);
    return new Response("Sorry, the PDF isn't available right now.", { status: 500 });
  }
}
