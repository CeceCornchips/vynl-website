import { sql } from "@/lib/db";

/**
 * Server side of sign-up source tracking. The forms send the raw record kept
 * by src/lib/visit-source.ts; this turns it into a plain label ("Instagram")
 * plus a detail line ("DM · first page /gel-x-retention"), saved with the
 * sign-up and shown in the studio's alert email.
 *
 * Tag links with ?src=<channel>-<detail>, e.g. ?src=ig-dm, ?src=tiktok-bio,
 * ?src=fb-group. The first word picks the channel, the rest is the detail.
 */

export interface SignupSource {
  channel: string;
  detail: string | null;
}

const CHANNEL_WORDS: Record<string, string> = {
  ig: "Instagram",
  insta: "Instagram",
  instagram: "Instagram",
  manychat: "Instagram",
  tt: "TikTok",
  tiktok: "TikTok",
  fb: "Facebook",
  facebook: "Facebook",
  meta: "Facebook",
  yt: "YouTube",
  youtube: "YouTube",
  pin: "Pinterest",
  pinterest: "Pinterest",
  google: "Google",
  email: "Email",
  newsletter: "Email",
  resend: "Email",
  linktree: "Linktree",
  academy: "Vynl Academy",
  academia: "Vynl Academy",
  sms: "Text message",
  whatsapp: "WhatsApp",
  qr: "QR code",
};

const DETAIL_WORDS: Record<string, string> = {
  dm: "DM",
  dms: "DM",
  bio: "bio link",
  story: "story",
  stories: "story",
  reel: "reel",
  reels: "reel",
  post: "post",
  group: "group post",
  ad: "ad",
  ads: "ad",
  paid: "ad",
  cpc: "ad",
  live: "live",
  manychat: "ManyChat DM",
  social: "",
};

// Checked in order: the first match wins.
const REFERRERS: [RegExp, string, string | null][] = [
  [/instagram\./, "Instagram", null],
  [/tiktok\./, "TikTok", null],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook", null],
  [/(chatgpt\.com|openai\.com)$/, "AI chat", "ChatGPT"],
  [/perplexity\.ai$/, "AI chat", "Perplexity"],
  [/claude\.ai$/, "AI chat", "Claude"],
  [/gemini\.google\.com$/, "AI chat", "Gemini"],
  [/copilot\.microsoft\.com$/, "AI chat", "Copilot"],
  [/(^|\.)mail\.google\.com$|outlook\.|mail\./, "Email", null],
  [/(^|\.)google\./, "Google", "search"],
  [/(^|\.)bing\.com$/, "Bing", "search"],
  [/duckduckgo\.com$/, "DuckDuckGo", "search"],
  [/yahoo\./, "Yahoo", "search"],
  [/pinterest\./, "Pinterest", null],
  [/youtube\.com$|youtu\.be$/, "YouTube", null],
  [/linktr\.ee$/, "Linktree", null],
  [/myacademia\.app$/, "Vynl Academy", null],
];

// Friendly names for the pages people land on.
const PAGES: Record<string, string> = {
  "/": "the home page",
  "/gel-x-retention": "the Gel-X course page",
  "/pricing-calculator": "the pricing calculator",
  "/ai-starter-pack": "the AI Starter Pack page",
  "/live-training": "the live training page",
  "/academy": "the Academy page",
  "/book": "the booking page",
  "/booking": "the booking page",
  "/nails": "the nails gallery",
  "/contact": "the contact page",
  "/supply": "the Supply page",
};

const APPS: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", facebook: "Facebook" };

const str = (v: unknown, max: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, max) : "";

const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

function words(s: string): string[] {
  return s.toLowerCase().split(/[\s._+\-/|]+/).filter(Boolean);
}

function describeWords(ws: string[]): string {
  return ws
    .map((w) => (w in DETAIL_WORDS ? DETAIL_WORDS[w] : w))
    .filter(Boolean)
    .join(" ");
}

/** Turns whatever the form sent as `source` into a label. Never throws. */
export function describeSource(raw: unknown): SignupSource | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const src = str(r.src, 80);
  const utmSource = str(r.utmSource, 80);
  const utmMedium = str(r.utmMedium, 80);
  const utmCampaign = str(r.utmCampaign, 80);
  const clickId = str(r.clickId, 10);
  const referrer = str(r.referrer, 120).toLowerCase().replace(/^www\./, "");
  const app = str(r.app, 20).toLowerCase();
  const landing = /^\/[\w\-./]*$/.test(str(r.landing, 120)) ? str(r.landing, 120) : "";

  let channel = "";
  const detail: string[] = [];

  if (src) {
    const [first, ...rest] = words(src);
    channel = CHANNEL_WORDS[first] ?? titleCase(first ?? src);
    if (rest.length) detail.push(describeWords(rest));
  } else if (utmSource) {
    const [first, ...rest] = words(utmSource);
    channel = CHANNEL_WORDS[first] ?? titleCase(utmSource);
    const medium = describeWords(words(utmMedium));
    if (rest.length) detail.push(describeWords(rest));
    if (medium && medium.toLowerCase() !== channel.toLowerCase()) detail.push(medium);
    if (utmCampaign) detail.push(`“${utmCampaign}”`);
  } else if (referrer) {
    const hit = REFERRERS.find(([re]) => re.test(referrer));
    channel = hit ? hit[1] : referrer;
    if (hit?.[2]) detail.push(hit[2]);
  } else if (APPS[app]) {
    channel = APPS[app];
    detail.push(`opened in the ${APPS[app]} app`);
  } else if (clickId === "gclid") {
    channel = "Google";
    detail.push("ad");
  } else if (clickId === "ttclid") {
    channel = "TikTok";
    detail.push("ad");
  } else if (clickId === "fbclid") {
    channel = "Instagram or Facebook";
  } else {
    channel = "Direct or unknown";
  }

  if (landing) detail.push(`landed on ${PAGES[landing.replace(/\/+$/, "") || "/"] ?? landing}`);

  const cleanDetail = detail.map((d) => d.trim()).filter(Boolean).join(" · ").slice(0, 200);
  return { channel: channel.slice(0, 60), detail: cleanDetail ? cleanDetail.charAt(0).toUpperCase() + cleanDetail.slice(1) : null };
}

let columnsReady: Promise<void> | null = null;

/** Adds the source columns to the waitlist table (once per server instance). */
export function ensureSourceColumns(): Promise<void> {
  columnsReady ??= Promise.resolve(
    sql`ALTER TABLE waitlist ADD COLUMN IF NOT EXISTS source TEXT, ADD COLUMN IF NOT EXISTS source_detail TEXT`
  ).then(
    () => undefined,
    (err) => {
      columnsReady = null;
      throw err;
    }
  );
  return columnsReady;
}

export interface SourceTally {
  channel: string;
  /** Different people (emails) who came from this channel. */
  n: number;
}

/** People per channel since tracking began, biggest first (null if the database is down). */
export async function sourceTally(limit = 6): Promise<SourceTally[] | null> {
  try {
    const rows = (await sql`
      SELECT source AS channel, COUNT(DISTINCT email)::int AS n
      FROM waitlist
      WHERE source IS NOT NULL
      GROUP BY source
      ORDER BY n DESC, source
      LIMIT ${limit}
    `) as SourceTally[];
    return rows;
  } catch {
    return null;
  }
}
