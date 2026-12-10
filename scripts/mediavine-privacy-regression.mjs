import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const { privacyPolicy, MEDIAVINE_PRIVACY_VER_1_1_HTML } = load("src/data/privacyPolicy.ts");

function flattenText(paragraphs) {
  return paragraphs
    .map((p) =>
      typeof p === "string"
        ? p
        : p.map((part) => (typeof part === "string" ? part : part.label)).join(""),
    )
    .join(" ");
}

function collectLinks(paragraphs) {
  const links = [];
  for (const p of paragraphs) {
    if (typeof p === "string") continue;
    for (const part of p) {
      if (typeof part !== "string") links.push(part.href);
    }
  }
  return links;
}

const EXPECTED_EN_VERBATIM_LINKS = [
  '<a href="https://www.allaboutcookies.org/manage-cookies/" target="_blank" rel="noreferrer noopener nofollow">All About Cookies</a>',
  '<a href="https://thenai.org/opt-out/" target="_blank" rel="noreferrer noopener nofollow">National Advertising Initiative opt out page</a>',
  '<a href="http://optout.aboutads.info/#/" target="_blank" rel="noreferrer noopener nofollow">Digital Advertising Alliance website</a>',
  '<a href="http://optout.networkadvertising.org/#" target="_blank" rel="noreferrer noopener nofollow">Network Advertising Initiative website</a>',
  '<a href="https://youradchoices.com/appchoices" target="_blank" rel="noreferrer noopener nofollow">Digital Advertising Alliance’s AppChoices app</a>',
  '<a href="https://www.mediavine.com/ad-partners/" target="_blank" rel="noreferrer noopener nofollow">Mediavine Partners</a>',
];

const EXPECTED_EN_LIST_HTML =
  "<ul><li>IP Address</li><li>Operating System type</li><li>Operating System version</li><li>Device Type</li><li>Language of the website</li><li>Web browser type</li><li>Email (in hashed form)</li></ul>";

const ES_REQUIRED_LINKS = [
  "https://www.mediavine.com/ad-partners/",
  "https://optout.networkadvertising.org/",
  "https://optout.aboutads.info/",
  "https://www.youronlinechoices.eu/",
];

assert.equal(privacyPolicy.en.updated, "Last updated: December 9, 2026");
assert.equal(privacyPolicy.es.updated, "Última actualización: 9 de diciembre de 2026");

// EN: strict character-for-character verbatim Mediavine Ver 1.1 disclosure
const enAdsSection = privacyPolicy.en.sections.find((s) => s.id === "ads");
assert.ok(enAdsSection, "en: existing ads section must remain intact");

const enMvSection = privacyPolicy.en.sections.find((s) => s.id === "mediavine");
assert.ok(enMvSection, "en: mediavine section must exist");
assert.equal(enMvSection.title, "Mediavine Programmatic Advertising (Ver 1.1)");
assert.equal(
  enMvSection.verbatimHtml,
  MEDIAVINE_PRIVACY_VER_1_1_HTML,
  "en: mediavine section must use MEDIAVINE_PRIVACY_VER_1_1_HTML verbatim",
);

const html = enMvSection.verbatimHtml;
assert.ok(
  html.startsWith("<h3>Mediavine Programmatic Advertising (Ver 1.1)</h3>\n"),
  "en: verbatim HTML must begin with exact <h3>Mediavine Programmatic Advertising (Ver 1.1)</h3>",
);
assert.ok(html.includes(EXPECTED_EN_LIST_HTML), "en: verbatim HTML must include exact 7-item <ul>");
for (const token of ['“device”', '“Tags”', "browser’s", '"help"', "visitor’s", "Alliance’s"]) {
  assert.ok(html.includes(token), `en: verbatim HTML must preserve exact punctuation ${token}`);
}
for (const exactLink of EXPECTED_EN_VERBATIM_LINKS) {
  assert.ok(html.includes(exactLink), `en: verbatim HTML must include exact link ${exactLink}`);
}
const linkCount = (html.match(/<a\s+href=/g) || []).length;
assert.equal(linkCount, 6, "en: verbatim HTML must contain exactly 6 links");

// ES: Mediavine section stays intact
const esAdsSection = privacyPolicy.es.sections.find((s) => s.id === "ads");
assert.ok(esAdsSection, "es: existing ads section must remain intact");
const esMvSection = privacyPolicy.es.sections.find((s) => s.id === "mediavine");
assert.ok(esMvSection, "es: mediavine section must exist");
assert.equal(esMvSection.title, "Publicidad programática de Mediavine");
const esText = flattenText(esMvSection.paragraphs);
const esLinks = collectLinks(esMvSection.paragraphs);
for (const requiredUrl of ES_REQUIRED_LINKS) {
  assert.ok(esLinks.includes(requiredUrl), `es: mediavine section must link to ${requiredUrl}`);
}
assert.match(esText, /basada en intereses/i);
assert.match(esText, /programática/i);
assert.match(esText, /cookies/i);
assert.match(esText, /píxeles/i);

// Component rendering & semantic classes
const componentSource = readFileSync("src/components/PrivacyPolicy.tsx", "utf8");
assert.ok(
  componentSource.includes("dangerouslySetInnerHTML={{ __html: section.verbatimHtml }}"),
  "PrivacyPolicy must render verbatimHtml directly without altering tags or punctuation",
);
assert.ok(
  componentSource.includes("mv-content mv-content-privacy"),
  "PrivacyPolicy must preserve Mediavine semantic main classes",
);

// Homepage direct link to /privacy
const footerSource = readFileSync("src/components/Footer.tsx", "utf8");
assert.ok(
  footerSource.includes('localizePath("/privacy", locale)'),
  "Footer must link directly to /privacy",
);
const homeSource = readFileSync("src/app/page.tsx", "utf8");
assert.ok(homeSource.includes("<Footer />"), "Homepage / must render Footer with direct /privacy link");

// Mediavine wrapper, /ads.txt 301 redirect & global upgrade-insecure-requests guard
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must be removed so /ads.txt 301 redirect takes effect");
const nextConfig = load("next.config.ts").default;
const redirects = await nextConfig.redirects();
const adsTxtRedirect = redirects.find((rule) => rule.source === "/ads.txt");
assert.ok(adsTxtRedirect, "next.config.ts must redirect /ads.txt to Mediavine");
assert.equal(adsTxtRedirect.statusCode, 301, "/ads.txt redirect must be HTTP 301");
assert.equal(
  adsTxtRedirect.destination,
  "https://adstxt.mediavine.com/sites/51520d4c-eae4-4841-abd8-a6bdbba1f11d/ads.txt",
  "/ads.txt redirect destination must match Mediavine managed URL",
);
const headers = await nextConfig.headers();
const hasUpgradeCsp = headers.some(
  (rule) =>
    rule.source === "/:path*" &&
    rule.headers.some((h) => h.key.toLowerCase() === "content-security-policy" && h.value.includes("upgrade-insecure-requests")),
);
assert.ok(hasUpgradeCsp, "next.config.ts must include global Content-Security-Policy: upgrade-insecure-requests");

const layoutSource = readFileSync("src/app/layout.tsx", "utf8");
assert.ok(
  layoutSource.includes("51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine Script Wrapper must remain intact in src/app/layout.tsx",
);

const sha256 = createHash("sha256").update(html, "utf8").digest("hex").slice(0, 12);
console.log(
  `PASS: Mediavine Ver 1.1 verbatim disclosure (sha256:${sha256}, 7 list items, 6 exact links), homepage /privacy link, ES disclosure, semantic classes, wrapper, /ads.txt 301 redirect and global CSP verified.`,
);
