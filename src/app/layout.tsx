import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import AdDocumentBoundary from "@/components/AdDocumentBoundary";
import AdAutoBootstrap from "@/components/AdAutoBootstrap";
import AdCoverageBeacon from "@/components/AdCoverageBeacon";
import BodySemanticClassSync from "@/components/BodySemanticClassSync";
import { adConfiguration } from "@/lib/adsense";
import { initialHistoryGuardScript } from "@/lib/initialHistoryGuard";
import { getPageSemanticInfo } from "@/lib/semanticClasses";
import AnalyticsPageView from "@/components/AnalyticsPageView";
import ClarityReplay from "@/components/ClarityReplay";
import AnalyticsDiagnostics from "@/components/AnalyticsDiagnostics";
import ClsBeacon from "@/components/ClsBeacon";
import EmbedBreakoutBanner from "@/components/EmbedBreakoutBanner";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Free Random Topic Generator — Get a Topic Instantly (500+ Ideas)",
    template: "%s | Random Topic Generator",
  },
  description:
    "Free random topic generator with 500+ curated topics. Get instant conversation starters, writing prompts, debate topics & icebreakers across 16 categories. No signup needed — just click and go!",
  keywords: [
    "random topic generator",
    "topic generator",
    "random topics",
    "conversation starters",
    "writing prompts",
    "debate topics",
    "icebreaker questions",
    "funny topic generator",
    "random discussion topics",
    "speech topics",
  ],
  openGraph: {
    title: "Free Random Topic Generator — Get a Topic Instantly (500+ Ideas)",
    description:
      "Free random topic generator with 500+ curated topics. Instant conversation starters, writing prompts, debate topics & icebreakers. No signup needed!",
    url: "https://randomtopics.app",
    siteName: "Random Topics",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Random Topic Generator",
    description:
      "Generate random topics for conversations, writing, debates & more. Free & instant.",
  },
  metadataBase: new URL("https://randomtopics.app"),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  other: {
    "google-adsense-account": "ca-pub-1513206179290827",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsEnabled = Boolean(adConfiguration(process.env.NEXT_PUBLIC_ADSENSE_ROLLOUT, process.env.NEXT_PUBLIC_ADSENSE_ARTICLE_SLOT));
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname") ?? "/";
  const semantic = getPageSemanticInfo(pathname);
  const bodyClassName = `antialiased min-h-screen flex flex-col ${semantic.bodyClasses.join(" ")}`;
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${outfit.variable} ${jakarta.variable}`}
    >
      <head>
        {/* Must run before deferred framework scripts: Back can precede hydration. */}
        <script id="initial-history-guard" dangerouslySetInnerHTML={{ __html: initialHistoryGuardScript }} />
        {/* Root layouts cannot vary the html lang attribute by pathname without
            making every route dynamic. Set it before hydration; /es also sends
            Content-Language: es and inherits lang="es" from its nested layout. */}
        <Script id="document-language" strategy="beforeInteractive">
          {`var s = location.pathname.split('/')[1]; document.documentElement.lang = s === 'es' || s === 'tr' || s === 'pt' || s === 'fr' || s === 'de' || s === 'ja' ? s : 'en';`}
        </Script>
        <Script id="gtag-init" strategy="beforeInteractive">
          {`
            if (['randomtopics.app','www.randomtopics.app'].includes(location.hostname) && !location.pathname.startsWith('/internal')) {
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', 'G-C23RTYX4QS', { send_page_view: false });
            // gtag() calls queue in dataLayer immediately; the libraries are
            // fetched at the first idle moment, at most 1.5 s after the page
            // starts. Waiting for load (#97) lost about a third of GA sessions
            // from visitors who left before it fired; ads stay deferred (#96).
            window.__rtUmamiBeforeSend = function (type, payload) {
              if (type !== 'event' || !payload || payload.name || typeof payload.url !== 'string') return payload;
              var path = payload.url.split(/[?#]/)[0];
              if (path === window.__rtUmamiPath) return false;
              window.__rtUmamiPath = path; return payload;
            };
            var loadAnalytics = function () {
              if (window.__rtAnalyticsLoaded) return; window.__rtAnalyticsLoaded = true;
              var ga = document.createElement('script'); ga.async = true;
              ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-C23RTYX4QS'; document.head.appendChild(ga);
              var usage = document.createElement('script'); usage.async = true;
              usage.src = 'https://analytics.flashcardmaker.me/script.js'; usage.setAttribute('data-website-id','15509cd4-881c-4ed8-8dd6-bb64822993ee');
              // One page view per path: generator share state (replaceState ?r=…),
              // #selected-topic and #google_vignette used to add ~10% extra views.
              usage.setAttribute('data-before-send','__rtUmamiBeforeSend'); document.head.appendChild(usage);
            };
            if (window.requestIdleCallback) window.requestIdleCallback(loadAnalytics, { timeout: 1500 });
            setTimeout(loadAnalytics, 1500);
            ['pointerdown', 'keydown', 'touchstart'].forEach(function (name) { window.addEventListener(name, loadAnalytics, { once: true, passive: true }); });
            }
          `}
        </Script>
        <script
          type="text/javascript"
          async
          data-noptimize="1"
          data-cfasync="false"
          src="//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"
        />
      </head>
      <body className={bodyClassName} data-mv-template={semantic.template}>
        <BodySemanticClassSync initialClasses={semantic.bodyClasses} />
        <AdDocumentBoundary enabled={adsEnabled}>
        <AnalyticsPageView />
        <AnalyticsDiagnostics />
        <ClsBeacon />
        <ClarityReplay />
        {/* Structured data — Organization + WebSite + WebApplication.
            Bing reads these for rich results and entity understanding. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "https://randomtopics.app/#organization",
                  name: "Random Topics",
                  url: "https://randomtopics.app",
                  logo: "https://randomtopics.app/icon-512.png",
                  sameAs: [],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://randomtopics.app/#website",
                  name: "Random Topics",
                  alternateName: "Random Topic Generator",
                  url: "https://randomtopics.app",
                  publisher: { "@id": "https://randomtopics.app/#organization" },
                  inLanguage: ["en", "es"],
                },
                {
                  "@type": "WebApplication",
                  "@id": "https://randomtopics.app/#webapp",
                  name: "Random Topic Generator",
                  url: "https://randomtopics.app",
                  applicationCategory: "EducationApplication",
                  operatingSystem: "Any (web-based)",
                  browserRequirements: "Requires JavaScript. Runs in any modern browser.",
                  description:
                    "Free random topic generator with 500+ curated topics across 16 categories. Generate conversation starters, writing prompts, debate topics, speech ideas and icebreaker questions instantly.",
                  featureList: [
                    "500+ curated random topics",
                    "16 categories",
                    "5 modes: conversation, writing, debate, speech, icebreaker",
                    "Built-in speech practice timer",
                    "Instant curated topic selection",
                    "No signup required",
                  ],
                  isAccessibleForFree: true,
                  inLanguage: ["en", "es"],
                  offers: {
                    "@type": "Offer",
                    price: "0",
                    priceCurrency: "USD",
                  },
                  publisher: { "@id": "https://randomtopics.app/#organization" },
                },
              ],
            }),
          }}
        />
        {/* Animated gradient orbs */}
        <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="orb orb-pink" />
          <div className="orb orb-blue" />
          <div className="orb orb-purple" />
        </div>
        <div className="relative z-[1] flex-1 flex flex-col">
          <EmbedBreakoutBanner />
          {children}
        </div>
        {adsEnabled && <AdAutoBootstrap />}
        {adsEnabled && <AdCoverageBeacon />}
        </AdDocumentBoundary>
      </body>
    </html>
  );
}
