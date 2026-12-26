import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Private, authenticated, or browser-local routes that must never be cached
 * at the shared CDN edge.
 */
const NO_CDN_CACHE_PREFIXES = [
  "/will-you-be-my-valentine/r",
  "/will-you-be-my-valentine/v",
  "/internal",
  "/account",
  "/speech/account",
  "/speech/practice",
  "/saved-topics",
  "/es/saved-topics",
  "/share",
  "/classroom/present",
];

function isPublicCacheableHtmlRoute(request: NextRequest): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  // Server Actions or explicit bypass requests should not be CDN-cached.
  if (request.headers.has("next-action")) return false;
  const pathname = request.nextUrl.pathname.toLowerCase();
  return !NO_CDN_CACHE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Inject `x-pathname` into request headers so `src/app/layout.tsx` renders
 * template-specific Mediavine semantic classes on `<body>` directly in the
 * initial SSR HTML (no client-JS delay for Mediavine's crawler or ad loader).
 *
 * Public HTML routes receive `Vercel-CDN-Cache-Control` so Vercel's Edge
 * Network continues serving cached HTML (`x-vercel-cache: HIT`) without
 * multiplying serverless invocations.
 */
export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (/^\/will-you-be-my-valentine\/[rv]\//i.test(request.nextUrl.pathname)) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  if (isPublicCacheableHtmlRoute(request)) {
    response.headers.set(
      "Vercel-CDN-Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
  }

  return response;
}

export const config = {
  matcher: [
    // Match page routes only; exclude /api, Next.js static/image internals,
    // and any asset/file with an extension (ads.txt, sitemap.xml, robots.txt,
    // icons, images, fonts, webmanifest).
    "/((?!api(?:/|$)|_next/static|_next/image|.*\\..*).*)",
  ],
};
