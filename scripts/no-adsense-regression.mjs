import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const forbiddenRuntime =
  /pagead2\.googlesyndication\.com|googlesyndication|adsbygoogle|fundingchoicesmessages\.google\.com|google-adsense-account|PublicAdPlacement|ArticleAdvertisement|AdAutoBootstrap|AdCoverageBeacon|\brt-article-ad\b/i;
const forbiddenImports = /from\s+["'](?:@\/lib\/adsense(?:Client)?|\.\/adsense(?:Client)?)["']/;

const removedFiles = [
  "src/components/PublicAdPlacement.tsx",
  "src/components/ArticleAdvertisement.tsx",
  "src/components/AdAutoBootstrap.tsx",
  "src/components/AdCoverageBeacon.tsx",
  "src/lib/adsenseClient.ts",
];

for (const rel of removedFiles) {
  assert.ok(!existsSync(join(root, rel)), `Legacy AdSense file must be removed: ${rel}`);
}

const textFile = /\.(?:[cm]?[jt]sx?|json|html?|css|scss|svg|m?ya?ml|toml|txt|xml|mdx?)$/i;
let scanned = 0;

function scan(directory) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const rel = join(directory, entry.name);
    if (entry.isDirectory()) {
      scan(rel);
      continue;
    }
    if (!textFile.test(entry.name)) continue;
    const content = readFileSync(join(root, rel), "utf8");
    scanned++;
    assert.doesNotMatch(content, forbiddenRuntime, `Forbidden AdSense runtime/slot marker in ${rel}`);
    if (rel.startsWith("src/app/") || rel.startsWith("src/components/")) {
      assert.doesNotMatch(content, forbiddenImports, `Forbidden AdSense library import in ${rel}`);
    }
  }
}

scan("src");
assert.doesNotMatch(readFileSync(join(root, "next.config.ts"), "utf8"), forbiddenRuntime, "Forbidden AdSense marker in next.config.ts");

// Guard required Mediavine + analytics + breakout invariants in layout.tsx
const layout = readFileSync(join(root, "src/app/layout.tsx"), "utf8");
for (const required of [
  "//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js",
  "BodySemanticClassSync",
  "G-C23RTYX4QS",
  "analytics.flashcardmaker.me/script.js",
  "ClsBeacon",
  "EmbedBreakoutBanner",
]) {
  assert.ok(layout.includes(required), `Required layout integration missing: ${required}`);
}

// Guard Mediavine managed ads.txt 301 redirect (no static public/ads.txt shadowing it)
// and global Force All Ads Secure CSP header.
const MEDIAVINE_ADS_TXT = "https://adstxt.mediavine.com/sites/51520d4c-eae4-4841-abd8-a6bdbba1f11d/ads.txt";
assert.ok(!existsSync(join(root, "public/ads.txt")), "public/ads.txt must be removed so /ads.txt 301 redirect is not shadowed");
const nextConfig = load("next.config.ts").default;
const redirects = await nextConfig.redirects();
const adsTxtRedirect = redirects.find((rule) => rule.source === "/ads.txt");
assert.ok(adsTxtRedirect, "next.config.ts must define a redirect for /ads.txt");
assert.equal(adsTxtRedirect.destination, MEDIAVINE_ADS_TXT, "/ads.txt redirect must target Mediavine managed ads.txt");
assert.equal(adsTxtRedirect.statusCode, 301, "/ads.txt redirect must return HTTP 301");

const headerRules = await nextConfig.headers();
const globalCsp = headerRules.find(
  (rule) =>
    rule.source === "/:path*" &&
    rule.headers.some((h) => h.key.toLowerCase() === "content-security-policy" && h.value.includes("upgrade-insecure-requests")),
);
assert.ok(globalCsp, "next.config.ts must set global Content-Security-Policy: upgrade-insecure-requests");

console.log(
  `PASS: 0 AdSense scripts/slots/placeholders across ${scanned} src files; Mediavine wrapper, semantic classes, /ads.txt 301 redirect, global CSP upgrade-insecure-requests, GA4, Umami, ClsBeacon and EmbedBreakoutBanner intact.`,
);
