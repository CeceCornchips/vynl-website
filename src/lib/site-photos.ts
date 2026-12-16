import { get, put } from "@vercel/blob";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { workPhotos } from "@/data";
import type { GalleryGridItem, MediaItem } from "@/types";

/**
 * The owner's "newest work" photos: the gallery on /nails, "Sets that speak
 * for themselves" on /academy, the photo beside "The Gel-X difference" and
 * the tilted photos by the Nails booking button.
 *
 * She edits them herself at /edit-photos (signed in like the DM inbox). The
 * list is a JSON file in the private "vynlnails" Blob store, uploaded photos
 * sit beside it and are served by /work-photos/[name]. Until she
 * first saves, the 12 photos built into the site (workPhotos in src/data,
 * copied from her Academia gallery) are used.
 */

export type PhotoShape = "portrait" | "landscape" | "square";

export interface SitePhoto {
  src: string;
  alt: string;
  shape: PhotoShape;
  /** The big photo beside "The Gel-X difference" on the Nails page. */
  main?: boolean;
}

/** Blob folder. SITE_PHOTOS_PREFIX lets a local test run use its own folder. */
const PREFIX = (process.env.SITE_PHOTOS_PREFIX?.trim() || "site/photos/").replace(/^\/+/, "");
const LIST_PATH = `${PREFIX}list.json`;
const TAG = "site-photos";

export const MAX_PHOTOS = 40;
export const MAX_ALT = 200;
export const DEFAULT_ALT = "Gel-X nails by Vynl";

const BUILT_IN_SRC = /^\/images\/academy\/work\/work-\d{2}\.jpg$/;
const UPLOADED_NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$/;
// Outside /api so Google may crawl the photos (robots.txt blocks /api/).
const UPLOADED_SRC_PREFIX = "/work-photos/";

export function isUploadedName(name: string): boolean {
  return UPLOADED_NAME.test(name);
}

export function uploadedPhotoSrc(name: string): string {
  return `${UPLOADED_SRC_PREFIX}${name}`;
}

export function blobPathForUpload(name: string): string {
  return `${PREFIX}${name}`;
}

function srcAllowed(src: string): boolean {
  if (BUILT_IN_SRC.test(src)) return true;
  return src.startsWith(UPLOADED_SRC_PREFIX) && isUploadedName(src.slice(UPLOADED_SRC_PREFIX.length));
}

export function defaultSitePhotos(): SitePhoto[] {
  return workPhotos.map((p) => ({
    src: p.media!.src,
    alt: p.alt,
    shape: p.aspect ?? "portrait",
    ...(p.id === "work-03" ? { main: true } : {}),
  }));
}

/** Checks and tidies a list sent from the editor. Null when it can't be used. */
export function cleanPhotos(input: unknown): SitePhoto[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_PHOTOS) return null;
  const seen = new Set<string>();
  const photos: SitePhoto[] = [];
  let hasMain = false;
  for (const raw of input) {
    if (!raw || typeof raw !== "object") return null;
    const { src, alt, shape, main } = raw as Record<string, unknown>;
    if (typeof src !== "string" || !srcAllowed(src) || seen.has(src)) return null;
    if (shape !== "portrait" && shape !== "landscape" && shape !== "square") return null;
    seen.add(src);
    const text = typeof alt === "string" ? alt.replace(/\s+/g, " ").trim().slice(0, MAX_ALT) : "";
    const isMain: boolean = main === true && !hasMain;
    hasMain ||= isMain;
    photos.push({ src, alt: text || DEFAULT_ALT, shape, ...(isMain ? { main: true } : {}) });
  }
  return photos;
}

/** Reads the saved list straight from storage (no caching). */
export async function readSitePhotos(): Promise<SitePhoto[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return defaultSitePhotos();
  try {
    const res = await get(LIST_PATH, { access: "private", useCache: false });
    if (!res || res.statusCode !== 200) return defaultSitePhotos();
    const json = (await new Response(res.stream).json()) as { photos?: unknown };
    return cleanPhotos(json?.photos) ?? defaultSitePhotos();
  } catch {
    // Nothing saved yet, or storage is unreachable: show the built-in photos.
    return defaultSitePhotos();
  }
}

/** The list the public pages use. Refreshed the moment she saves, and hourly. */
export const getSitePhotos = unstable_cache(readSitePhotos, ["site-photos-v1"], {
  tags: [TAG],
  revalidate: 3600,
});

export async function saveSitePhotos(photos: SitePhoto[]): Promise<void> {
  await put(LIST_PATH, JSON.stringify({ photos, savedAt: new Date().toISOString() }, null, 2), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  revalidateTag(TAG);
  revalidatePath("/nails");
  revalidatePath("/academy");
  revalidatePath("/sitemap.xml");
}

// ── Helpers for the pages ──────────────────────────────────────────────────

export function toGalleryItems(photos: SitePhoto[]): GalleryGridItem[] {
  return photos.map((p, i) => ({ id: `photo-${i}`, alt: p.alt, aspect: p.shape, media: { src: p.src, alt: p.alt } }));
}

function media(p: SitePhoto): MediaItem {
  return { src: p.src, alt: p.alt };
}

/** The starred photo, else the first portrait one. */
export function mainPhoto(photos: SitePhoto[]): MediaItem {
  const pick = photos.find((p) => p.main) ?? photos.find((p) => p.shape === "portrait") ?? photos[0];
  return media(pick);
}

/** Two photos for the tilted cards by the Nails booking button: portrait ones first, never the starred one. */
export function sidePhotos(photos: SitePhoto[]): MediaItem[] {
  const main = mainPhoto(photos).src;
  const rest = photos.filter((p) => p.src !== main);
  const ordered = [...rest.filter((p) => p.shape === "portrait"), ...rest.filter((p) => p.shape !== "portrait")];
  return ordered.slice(0, 2).map(media);
}
