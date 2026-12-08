/**
 * Browser side of sign-up source tracking: remembers where a visitor came
 * from when they land on the site, so the sign-up forms can send it along.
 *
 * Stored in localStorage (no cookie, nothing sent anywhere until they sign
 * up). A tagged link (?src=ig-dm, utm_*, ad click ids) always wins and
 * replaces what was stored; an untagged visit only fills an empty or
 * expired record, so "came from Instagram, came back later by typing the
 * address" still counts as Instagram.
 *
 * The server turns this raw record into a label (src/lib/signup-source.ts).
 */

const KEY = "vynl_visit_source";
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

export interface VisitSource {
  src?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  /** Ad click ids present on the landing URL: "fbclid", "gclid", "ttclid". */
  clickId?: string;
  /** Host of the external page that linked here, e.g. "l.instagram.com". */
  referrer?: string;
  /** In-app browser the visitor was using: "instagram", "tiktok", "facebook". */
  app?: string;
  /** First page they landed on, e.g. "/gel-x-retention". */
  landing?: string;
  /** When this record was made (ms since epoch). */
  at?: number;
}

const short = (v: string | null | undefined, max = 80) =>
  v ? v.trim().slice(0, max) || undefined : undefined;

function detectApp(ua: string): string | undefined {
  if (/Instagram/i.test(ua)) return "instagram";
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return "tiktok";
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return "facebook";
  return undefined;
}

function detect(): VisitSource {
  const url = new URL(window.location.href);
  const p = url.searchParams;

  let referrer: string | undefined;
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    if (host && host !== url.hostname && !host.endsWith("vynl.com.au")) referrer = host;
  } catch {
    /* unreadable referrer */
  }

  const clickId = ["fbclid", "gclid", "ttclid"].find((k) => p.has(k));

  return {
    src: short(p.get("src") ?? p.get("ref")),
    utmSource: short(p.get("utm_source")),
    utmMedium: short(p.get("utm_medium")),
    utmCampaign: short(p.get("utm_campaign")),
    clickId,
    referrer: short(referrer, 120),
    app: detectApp(navigator.userAgent),
    landing: short(url.pathname, 120),
    at: Date.now(),
  };
}

function read(): VisitSource | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as VisitSource;
    if (!v || typeof v !== "object") return null;
    if (typeof v.at === "number" && Date.now() - v.at > MAX_AGE_MS) return null;
    return v;
  } catch {
    return null;
  }
}

/** Call once per page load (VisitSourceTracker in the root layout does). */
export function rememberVisitSource(): void {
  if (typeof window === "undefined") return;
  const now = detect();
  const tagged = Boolean(now.src || now.utmSource || now.clickId);
  const stored = read();
  if (stored && !tagged) return;
  // An untagged visit with nothing to go on doesn't overwrite anything, but it
  // still starts a record so a later sign-up shows "direct".
  try {
    window.localStorage.setItem(KEY, JSON.stringify(now));
  } catch {
    /* storage blocked (private mode): getVisitSource() falls back to this visit */
  }
}

/** What the sign-up forms send as `source`. */
export function getVisitSource(): VisitSource | null {
  if (typeof window === "undefined") return null;
  return read() ?? detect();
}
