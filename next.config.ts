import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// CSP is only enforced in production — in development Clerk/Stripe scripts
// load from dynamic subdomains that are impossible to enumerate at build time.
const isProd = process.env.NODE_ENV === "production";

const cspHeader = isProd
  ? `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline'
    https://js.stripe.com
    https://*.clerk.com
    https://*.clerk.accounts.dev
    https://touched-finch-50.clerk.accounts.dev
    https://challenges.cloudflare.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  style-src-elem 'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com;
  img-src 'self' blob: data: https://*.stripe.com https://*.clerk.com https://*.clerk.accounts.dev https://*.public.blob.vercel-storage.com;
  connect-src 'self'
    https://api.stripe.com https://*.stripe.com
    https://*.clerk.com https://*.clerk.accounts.dev
    https://touched-finch-50.clerk.accounts.dev;
  frame-src 'self'
    https://js.stripe.com https://hooks.stripe.com
    https://*.clerk.com https://*.clerk.accounts.dev
    https://touched-finch-50.clerk.accounts.dev
    https://challenges.cloudflare.com;
  worker-src blob:;
  media-src 'self' https://pub-151c05ae818f49db8ab6faa898e4aa67.r2.dev;
`
  : `default-src * 'unsafe-inline' 'unsafe-eval' data: blob:;`;

const csp = cspHeader.replace(/\n/g, " ").replace(/\s+/g, " ").trim();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "*.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "behold.pictures",
      },
      {
        protocol: "https",
        hostname: "cdn2.behold.pictures",
      },
      {
        // Vercel Blob storage for inspo image uploads
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },

  // The 25-page Gel-X guide was retired on 7 Dec 2026: the free Gel-X
  // Retention Mini-Course (videos) at /gel-x-retention replaces it, so old
  // guide links land there instead of a 404.
  async redirects() {
    return [
      { source: "/gel-x-guide", destination: "/gel-x-retention", permanent: false },
      { source: "/api/download-guide", destination: "/gel-x-retention", permanent: false },
      // Tidy bio links (the owner's ask, 16 Dec 2026). They open the free starter
      // kit with the same ?src tag the long links used, so sign-ups still record
      // where they came from.
      { source: "/ig", destination: "/free?src=ig-bio", permanent: false },
      { source: "/tiktok", destination: "/free?src=tiktok-bio", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        // Apply to every route.
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: csp,
          },
        ],
      },
    ];
  },
};

// Sentry: errors are sent to /monitoring on our own domain and forwarded from
// there, so CSP needs no Sentry host and ad-blockers don't drop reports.
// Source maps upload only when SENTRY_AUTH_TOKEN, SENTRY_ORG and
// SENTRY_PROJECT are set in Vercel; without them the build still succeeds and
// stack traces are just minified.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  tunnelRoute: "/monitoring",
  widenClientFileUpload: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
});
