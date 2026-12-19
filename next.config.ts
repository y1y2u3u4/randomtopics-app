import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Force All Ads Secure (Mediavine launch requirement): upgrades any
        // http:// subresource request to https:// without restricting
        // Mediavine/Grow, GA4, Umami, fonts or static assets.
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: "upgrade-insecure-requests" }],
      },
      {
        source: "/:path*\\.(webmanifest|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|otf)",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        // Public speech pages send only the origin. `no-referrer` here kept
        // Google's CMP loader from identifying the site, so it stayed inactive
        // and no ads were requested (scripts/referrer-policy-regression.mjs).
        source: "/speech/:path*",
        headers: [{ key: "Referrer-Policy", value: "strict-origin" }],
      },
      {
        // Only private practice routes must be excluded. The public speech
        // hub and curated topic pages have their own indexable metadata.
        // Later rules override the Referrer-Policy above.
        source: "/speech/account/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/speech/practice/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/api/speech/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/classroom/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/account",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }],
      },
      {
        source: "/classroom/present",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/es/:path*",
        headers: [{ key: "Content-Language", value: "es" }],
      },
      {
        source: "/tr/:path*",
        headers: [{ key: "Content-Language", value: "tr" }],
      },
      {
        source: "/pt/:path*",
        headers: [{ key: "Content-Language", value: "pt" }],
      },
      {
        source: "/fr/:path*",
        headers: [{ key: "Content-Language", value: "fr" }],
      },
      {
        source: "/de/:path*",
        headers: [{ key: "Content-Language", value: "de" }],
      },
      {
        source: "/ja/:path*",
        headers: [{ key: "Content-Language", value: "ja" }],
      },
      {
        // Reinforce the HTML robots directive for this browser-local utility
        // page. It must remain crawlable so Google can see noindex and remove
        // any stale search result, but it must never become a landing page.
        source: "/saved-topics",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/es/saved-topics",
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      },
      {
        source: "/internal/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
      {
        source: "/api/internal/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Mediavine managed ads.txt (HTTP 301 permanent redirect; public/ads.txt removed
      // so no static file shadows this redirect).
      {
        source: "/ads.txt",
        destination: "https://adstxt.mediavine.com/sites/51520d4c-eae4-4841-abd8-a6bdbba1f11d/ads.txt",
        statusCode: 301,
      },
      // Canonicalize www host to apex domain (G-05): recover split low-RPM
      // traffic and consolidate SEO signals while preserving path and query.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.randomtopics.app" }],
        destination: "https://randomtopics.app/:path*",
        permanent: true,
      },
      {
        source: "/my-9-games",
        destination: "/games-that-shaped-me",
        statusCode: 301,
      },
      // Legacy internal links pointed at /article/<slug>; canonical route is /topics/<slug>
      {
        source: "/article/:slug",
        destination: "/topics/:slug",
        permanent: true,
      },
      // /topic-generator overlaps the homepage for the same head intent.
      // Consolidate canonical and internal signals into the primary tool at /.
      {
        source: "/topic-generator",
        destination: "/",
        permanent: true,
      },
      {
        source: "/es/topic-generator",
        destination: "/es",
        permanent: true,
      },
      // "my 9 albums template" is covered by /my-9-albums; one page per intent.
      {
        source: "/remove-ai-metadata",
        destination: "/ai-metadata-remover",
        permanent: true,
      },
      {
        source: "/my-9-albums-template",
        destination: "/my-9-albums",
        permanent: true,
      },
      // Single-hop 301 from /icebreakers (preserving query/UTM) to /icebreaker-questions
      {
        source: "/icebreakers",
        destination: "/icebreaker-questions",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
