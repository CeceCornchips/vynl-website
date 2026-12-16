import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl } from "@/lib/seo";
import { galleryItems } from "@/data";
import { getSitePhotos } from "@/lib/site-photos";
import { LIVE_TRAINING } from "@/data/live-training";

/**
 * Public, indexable routes only.
 *
 * Deliberately excluded: /api (private), /booking/manage (tokenised,
 * per-customer), /book/success (post-transaction), and /book — the in-app
 * booking flow is unlinked from the site and duplicates /contact's intent, so
 * listing it would split the "book an appointment" signal. Admin is currently
 * disabled (see src/app/_admin/README.md) and must stay out of here if it
 * comes back.
 *
 * `updated` is the date the page's content last meaningfully changed. Bump it
 * by hand when you edit a page. Stamping every URL with the build time makes
 * Google stop trusting lastmod across the whole sitemap.
 */
// Filled in with her current photos (edited at /edit-photos) when the sitemap is built.
const WORK_PHOTOS = "work-photos";

const routes: Array<{
  path: string;
  updated: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
  images?: string[];
}> = [
  {
    path: "/",
    updated: "2026-10-10",
    changeFrequency: "weekly",
    priority: 1,
    images: [absoluteUrl("/hero-poster.jpg"), ...galleryItems.slice(0, 12).map((i) => i.media!.src)],
  },
  {
    path: "/nails",
    updated: "2026-12-16",
    changeFrequency: "weekly",
    priority: 0.9,
    // The photos the Nails page shows: its gallery is the newest work.
    images: [WORK_PHOTOS],
  },
  {
    path: "/academy",
    updated: "2026-12-16",
    changeFrequency: "weekly",
    priority: 0.8,
    images: [
      "/images/academy/academia-hero.jpg",
      "/images/academy/academy-banner.jpg",
      WORK_PHOTOS,
    ],
  },
  { path: "/contact", updated: "2026-10-10", changeFrequency: "monthly", priority: 0.8 },
  { path: "/supply", updated: "2026-10-10", changeFrequency: "monthly", priority: 0.5 },
  { path: "/pricing-calculator", updated: "2026-12-01", changeFrequency: "monthly", priority: 0.6 },
  { path: "/gel-x-retention", updated: "2026-12-07", changeFrequency: "monthly", priority: 0.6 },
  { path: "/ai-starter-pack", updated: "2026-12-08", changeFrequency: "monthly", priority: 0.6 },
  { path: "/free", updated: "2026-12-15", changeFrequency: "monthly", priority: 0.6 },
  ...(LIVE_TRAINING.published
    ? [{ path: "/live-training", updated: "2026-12-08", changeFrequency: "weekly" as const, priority: 0.6 }]
    : []),
  { path: "/privacy-policy", updated: "2026-10-10", changeFrequency: "yearly", priority: 0.2 },
  { path: "/data-deletion", updated: "2026-11-26", changeFrequency: "yearly", priority: 0.1 },
  { path: "/terms", updated: "2026-10-10", changeFrequency: "yearly", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const workPhotoSrcs = (await getSitePhotos()).map((p) => p.src);
  return routes.map(({ path, updated, changeFrequency, priority, images }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(`${updated}T00:00:00+11:00`),
    changeFrequency,
    priority,
    ...(images ? { images: images.flatMap((i) => (i === WORK_PHOTOS ? workPhotoSrcs : [i])).map(absoluteUrl) } : {}),
  }));
}
