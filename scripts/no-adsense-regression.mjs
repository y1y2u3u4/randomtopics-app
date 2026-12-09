import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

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

// Guard untouched 154-line ads.txt
const adsTxtLines = readFileSync(join(root, "public/ads.txt"), "utf8").trimEnd().split("\n").length;
assert.equal(adsTxtLines, 154, `public/ads.txt must retain exact 154 lines, got ${adsTxtLines}`);

console.log(
  `PASS: 0 AdSense scripts/slots/placeholders across ${scanned} src files; Mediavine wrapper, semantic classes, 154-line ads.txt, GA4, Umami, ClsBeacon and EmbedBreakoutBanner intact.`,
);
