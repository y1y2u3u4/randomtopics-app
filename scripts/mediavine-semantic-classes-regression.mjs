// Mediavine / Journey launch readiness regression:
// Verifies exact Mediavine semantic body classes (pure URL slug, translated
// parity across all locales) + `<main class="... mv-content ...">` across every
// route template, SSR wiring (proxy.ts + layout.tsx + BodySemanticClassSync),
// and optional live HTTP HTML verification via SEMANTIC_BASE_URL.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const {
  getPageSemanticInfo,
  getBodySemanticClassName,
  getMainSemanticClassName,
  normalizePathname,
} = load("src/lib/semanticClasses.ts");

const i18nConfig = load("src/i18n/config.ts");

const VALID_CLASS_TOKEN = /^[a-z0-9][a-z0-9-]*$/;

// 1. Normalization edge cases
assert.equal(normalizePathname("/"), "/");
assert.equal(normalizePathname("/speech/"), "/speech");
assert.equal(normalizePathname("/Spin-The-Wheel?foo=1#bar"), "/spin-the-wheel");
assert.equal(normalizePathname("this-or-that///kids/"), "/this-or-that/kids");

// 2. Mediavine Launch Specialist exact required route -> semantic class mappings
const REQUIRED_CASES = [
  // Homepage (English + all localized homepages identical -> `home`)
  { path: "/", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/es", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/pt", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/fr", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/de", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/ja", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },
  { path: "/tr", exactBody: ["home"], mustHaveMain: ["mv-content", "mv-content-home"] },

  // Speech pages
  { path: "/speech", exactBody: ["speech"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/es/speech", exactBody: ["speech"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/pt/temas-para-apresentacao", exactBody: ["speech"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/fr/sujets-de-discours", exactBody: ["speech"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/tr/konusma-konulari", exactBody: ["speech"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/speech/informative", exactBody: ["speech", "speech-informative"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/speech/persuasive", exactBody: ["speech", "speech-persuasive"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/1-minute-speech-topics", exactBody: ["speech", "1-minute-speech-topics"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/5-minute-speech-topics", exactBody: ["speech", "5-minute-speech-topics"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/impromptu-speech-topics", exactBody: ["speech", "impromptu-speech-topics"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/impromptu-speech-topics/1-minute", exactBody: ["speech", "impromptu-speech-topics", "impromptu-speech-topics-1-minute"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/tr/1-dakika-konusma-konulari", exactBody: ["speech", "impromptu-speech-topics", "impromptu-speech-topics-1-minute"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/table-topics-generator", exactBody: ["speech", "table-topics-generator"], mustHaveMain: ["mv-content", "mv-content-speech"] },
  { path: "/speech/science", exactBody: ["speech", "topic"], mustHaveMain: ["mv-content", "mv-content-speech"] },

  // This or That pages (English + translated identical)
  { path: "/this-or-that", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/es/this-or-that", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/pt/isso-ou-aquilo", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/de/dies-oder-das-fragen", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/fr/plutot-ceci-ou-cela", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/tr/bu-mu-su-mu", exactBody: ["this-or-that"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/this-or-that/kids", exactBody: ["this-or-that", "this-or-that-kids"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },
  { path: "/es/this-or-that/kids", exactBody: ["this-or-that", "this-or-that-kids"], mustHaveMain: ["mv-content", "mv-content-this-or-that"] },

  // Spin the Wheel pages (English + translated identical, including Mediavine's exact /es/spin-the-wheel example)
  { path: "/spin-the-wheel", exactBody: ["spin-the-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/es/spin-the-wheel", exactBody: ["spin-the-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/pt/roleta-de-temas", exactBody: ["spin-the-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/fr/roue-des-sujets", exactBody: ["spin-the-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/tr/rastgele-konu-carki", exactBody: ["spin-the-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/wheel-of-names", exactBody: ["spin-the-wheel", "wheel-of-names"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/es/ruleta-de-nombres", exactBody: ["spin-the-wheel", "wheel-of-names"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/yes-or-no-wheel", exactBody: ["spin-the-wheel", "yes-or-no-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },
  { path: "/es/ruleta-si-o-no", exactBody: ["spin-the-wheel", "yes-or-no-wheel"], mustHaveMain: ["mv-content", "mv-content-spin-the-wheel"] },

  // Topic pages (all topic & translated topic pages -> `topic`)
  { path: "/topics", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/es/topics", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/topics/ethical-dilemma-questions", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/topics/workplace-ethical-dilemmas", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/es/topics/controversial-topics-to-discuss", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/pt/dilemas-eticos", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/tr/etik-ikilemler", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/fr/dilemmes-ethiques", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/categories", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/categories/science", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/conversation/science", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },
  { path: "/topic-of-the-day", exactBody: ["topic"], mustHaveMain: ["mv-content", "mv-content-topic"] },

  // Pure URL-slug tool pages (no extra `page-` prefix, including Mediavine's exact /would-you-rather example)
  { path: "/would-you-rather", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/es/would-you-rather", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/pt/voce-prefere", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/fr/tu-preferes", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/de/wuerdest-du-eher-fragen", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/ja/kyukyoku-no-nitaku", exactBody: ["would-you-rather"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/would-you-rather/kids", exactBody: ["would-you-rather", "would-you-rather-kids"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/es/would-you-rather/kids", exactBody: ["would-you-rather", "would-you-rather-kids"], mustHaveMain: ["mv-content", "mv-content-would-you-rather"] },
  { path: "/bingo-card-generator", exactBody: ["bingo-card-generator"], mustHaveMain: ["mv-content", "mv-content-bingo-card-generator"] },
  { path: "/pictionary-words", exactBody: ["pictionary-words"], mustHaveMain: ["mv-content", "mv-content-pictionary-words"] },
  { path: "/charades", exactBody: ["charades"], mustHaveMain: ["mv-content", "mv-content-charades"] },
  { path: "/es/charades", exactBody: ["charades"], mustHaveMain: ["mv-content", "mv-content-charades"] },
  { path: "/ja/gesture-game-odai", exactBody: ["charades"], mustHaveMain: ["mv-content", "mv-content-charades"] },
  { path: "/charades/christmas", exactBody: ["charades", "charades-christmas"], mustHaveMain: ["mv-content", "mv-content-charades"] },
  { path: "/catchphrase-generator", exactBody: ["catchphrase-generator"], mustHaveMain: ["mv-content", "mv-content-catchphrase-generator"] },
  { path: "/cursed-text-generator", exactBody: ["cursed-text-generator"], mustHaveMain: ["mv-content", "mv-content-cursed-text-generator"] },
  { path: "/random-name-picker", exactBody: ["random-name-picker"], mustHaveMain: ["mv-content", "mv-content-random-name-picker"] },
  { path: "/debate", exactBody: ["debate"], mustHaveMain: ["mv-content", "mv-content-debate"] },
  { path: "/debate/high-school", exactBody: ["debate", "debate-high-school"], mustHaveMain: ["mv-content", "mv-content-debate"] },
  { path: "/question-of-the-day", exactBody: ["question-of-the-day"], mustHaveMain: ["mv-content", "mv-content-question-of-the-day"] },
  { path: "/writing", exactBody: ["writing"], mustHaveMain: ["mv-content", "mv-content-writing"] },
  { path: "/about", exactBody: ["about"], mustHaveMain: ["mv-content", "mv-content-about"] },
  { path: "/privacy", exactBody: ["privacy"], mustHaveMain: ["mv-content", "mv-content-privacy"] },
  { path: "/embed", exactBody: ["embed"], mustHaveMain: ["mv-content", "mv-content-embed"] },
];

for (const c of REQUIRED_CASES) {
  const info = getPageSemanticInfo(c.path);
  assert.deepEqual(
    info.bodyClasses,
    c.exactBody,
    `${c.path}: expected exact bodyClasses ${JSON.stringify(c.exactBody)}, got ${JSON.stringify(info.bodyClasses)}`,
  );
  for (const cls of c.mustHaveMain) {
    assert.ok(info.mainClasses.includes(cls), `${c.path}: mainClasses missing "${cls}" (got: ${info.mainClasses.join(" ")})`);
  }
  assert.equal(getBodySemanticClassName(c.path), info.bodyClasses.join(" "));
  assert.equal(getMainSemanticClassName(c.path), info.mainClasses.join(" "));
}

// 3. Exhaustive translation parity: EVERY alternate in src/i18n/config.ts must
//    emit the EXACT SAME bodyClasses as its English version!
const ALL_ALTERNATE_TABLES = [
  i18nConfig.CUSTOM_SPANISH_ALTERNATES,
  i18nConfig.PORTUGUESE_ALTERNATES,
  i18nConfig.TURKISH_ALTERNATES,
  i18nConfig.FRENCH_ALTERNATES,
  i18nConfig.GERMAN_ALTERNATES,
  i18nConfig.JAPANESE_ALTERNATES,
];
let checkedAlternates = 0;
for (const table of ALL_ALTERNATE_TABLES) {
  for (const [enPath, localizedPath] of Object.entries(table)) {
    const enClasses = getPageSemanticInfo(enPath).bodyClasses;
    const locClasses = getPageSemanticInfo(localizedPath).bodyClasses;
    assert.deepEqual(
      locClasses,
      enClasses,
      `Translation parity mismatch: ${localizedPath} (${JSON.stringify(locClasses)}) !== ${enPath} (${JSON.stringify(enClasses)})`,
    );
    checkedAlternates++;
  }
}

// 4. Exhaustive check across ALL src/app/**/page.tsx files
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const pageFiles = walk("src/app").filter((f) => f.endsWith("/page.tsx") || f === "src/app/page.tsx");
assert.ok(pageFiles.length >= 300, `Expected >=300 pages, found ${pageFiles.length}`);

for (const file of pageFiles) {
  const route = "/" + file.replace(/^src\/app\//, "").replace(/\/?page\.tsx$/, "");
  const sample = route
    .replace("[mode]", "conversation")
    .replace("[category]", "science")
    .replace("[slug]", "ethical-dilemma-questions")
    .replace("[id]", "sample123");
  const info = getPageSemanticInfo(sample);
  assert.ok(info.bodyClasses.length >= 1, `${file}: must produce at least 1 body class`);
  assert.equal(new Set(info.bodyClasses).size, info.bodyClasses.length, `${file}: duplicate body classes`);
  for (const cls of info.bodyClasses) {
    assert.match(cls, VALID_CLASS_TOKEN, `${file}: invalid body class token "${cls}"`);
    assert.ok(!cls.startsWith("page-"), `${file}: body class must use pure URL slug without page- prefix (got "${cls}")`);
    assert.ok(!cls.startsWith("locale-"), `${file}: translated pages must not add locale- prefix class (got "${cls}")`);
  }
  for (const cls of info.mainClasses) {
    assert.match(cls, VALID_CLASS_TOKEN, `${file}: invalid main class token "${cls}"`);
  }
  assert.ok(info.mainClasses.includes("mv-content"), `${file}: mainClasses must include mv-content`);

  // Any direct <main> in a page file must include mv-content (either literal or via getMainSemanticClassName)
  const src = readFileSync(file, "utf8");
  const mainTags = [...src.matchAll(/<main\b[^>]*>/g)].map((m) => m[0]);
  for (const tag of mainTags) {
    assert.ok(
      tag.includes("mv-content") || tag.includes("getMainSemanticClassName"),
      `${file}: <main> tag missing mv-content semantic class: ${tag}`,
    );
  }
}

// 5. All shared document page shells must include mv-content on their <main>
const SHARED_SHELLS = [
  "src/components/ClassroomPresenter.tsx",
  "src/components/DeckListPage.tsx",
  "src/components/LocaleToolPage.tsx",
  "src/components/NameGeneratorPage.tsx",
  "src/components/PremiumCollectionPage.tsx",
  "src/components/PrivacyPolicy.tsx",
  "src/components/PurposeGeneratorPage.tsx",
  "src/components/RandomPickerPage.tsx",
  "src/components/SharedTopicView.tsx",
  "src/components/SpanishMostLikelyCollectionPage.tsx",
  "src/components/TurkishToolPage.tsx",
  "src/components/collections/ImpromptuCollectionPage.tsx",
  "src/components/collections/ThisOrThatCollectionPage.tsx",
  "src/components/collections/WouldYouRatherCollectionPage.tsx",
  "src/components/generators/GeneratorPageShell.tsx",
];
for (const shell of SHARED_SHELLS) {
  const src = readFileSync(shell, "utf8");
  const mainTags = [...src.matchAll(/<main\b[^>]*>/g)].map((m) => m[0]);
  assert.ok(mainTags.length >= 1, `${shell}: expected at least one <main>`);
  for (const tag of mainTags) {
    assert.ok(
      tag.includes("mv-content") || tag.includes("getMainSemanticClassName"),
      `${shell}: <main> missing mv-content: ${tag}`,
    );
  }
}

// 6. Verify SSR wiring (proxy.ts + layout.tsx + BodySemanticClassSync.tsx)
const proxySrc = readFileSync("src/proxy.ts", "utf8");
assert.match(proxySrc, /export function proxy\(/);
assert.match(proxySrc, /x-pathname/);
assert.match(proxySrc, /Vercel-CDN-Cache-Control/);
assert.match(proxySrc, /export const config\s*=/);

const layoutSrc = readFileSync("src/app/layout.tsx", "utf8");
assert.match(layoutSrc, /import \{ headers \} from "next\/headers"/);
assert.match(layoutSrc, /x-pathname/);
assert.match(layoutSrc, /getPageSemanticInfo/);
assert.match(layoutSrc, /<BodySemanticClassSync/);
assert.match(layoutSrc, /scripts\.mediavine\.com\/tags\/51520d4c-eae4-4841-abd8-a6bdbba1f11d\.js/);

const syncSrc = readFileSync("src/components/BodySemanticClassSync.tsx", "utf8");
assert.match(syncSrc, /document\.body\.classList\.remove/);
assert.match(syncSrc, /document\.body\.classList\.add/);
assert.doesNotMatch(syncSrc, /document\.body\.className\s*=/, "BodySemanticClassSync must never clobber document.body.className");

console.log(`PASS: Mediavine semantic classes verified across ${REQUIRED_CASES.length} exact cases, ${checkedAlternates} translated alternates, all ${pageFiles.length} pages, ${SHARED_SHELLS.length} shared shells, and SSR/SPA wiring.`);

// 7. Optional live HTTP HTML check when SEMANTIC_BASE_URL is provided
const baseUrl = process.env.SEMANTIC_BASE_URL?.replace(/\/$/, "");
if (baseUrl) {
  const LIVE_CHECKS = [
    { path: "/", bodyClasses: ["home"], mainClasses: ["mv-content", "mv-content-home"] },
    { path: "/es", bodyClasses: ["home"], mainClasses: ["mv-content", "mv-content-home"] },
    { path: "/speech", bodyClasses: ["speech"], mainClasses: ["mv-content", "mv-content-speech"] },
    { path: "/impromptu-speech-topics", bodyClasses: ["speech", "impromptu-speech-topics"], mainClasses: ["mv-content", "mv-content-speech"] },
    { path: "/this-or-that", bodyClasses: ["this-or-that"], mainClasses: ["mv-content", "mv-content-this-or-that"] },
    { path: "/spin-the-wheel", bodyClasses: ["spin-the-wheel"], mainClasses: ["mv-content", "mv-content-spin-the-wheel"] },
    { path: "/es/spin-the-wheel", bodyClasses: ["spin-the-wheel"], mainClasses: ["mv-content", "mv-content-spin-the-wheel"] },
    { path: "/topics/ethical-dilemma-questions", bodyClasses: ["topic"], mainClasses: ["mv-content", "mv-content-topic"] },
    { path: "/es/topics/controversial-topics-to-discuss", bodyClasses: ["topic"], mainClasses: ["mv-content", "mv-content-topic"] },
    { path: "/would-you-rather", bodyClasses: ["would-you-rather"], mainClasses: ["mv-content", "mv-content-would-you-rather"] },
    { path: "/bingo-card-generator", bodyClasses: ["bingo-card-generator"], mainClasses: ["mv-content", "mv-content-bingo-card-generator"] },
    { path: "/cursed-text-generator", bodyClasses: ["cursed-text-generator"], mainClasses: ["mv-content", "mv-content-cursed-text-generator"] },
    { path: "/catchphrase-generator", bodyClasses: ["catchphrase-generator"], mainClasses: ["mv-content", "mv-content-catchphrase-generator"] },
  ];

  for (const check of LIVE_CHECKS) {
    const res = await fetch(`${baseUrl}${check.path}`);
    assert.equal(res.status, 200, `${check.path}: expected HTTP 200, got ${res.status}`);
    const html = await res.text();
    const bodyMatch = html.match(/<body\b[^>]*class="([^"]+)"[^>]*>/i);
    assert.ok(bodyMatch, `${check.path}: missing <body class="..."> in initial SSR HTML`);
    const bodyTokens = new Set(bodyMatch[1].split(/\s+/));
    for (const cls of check.bodyClasses) {
      assert.ok(bodyTokens.has(cls), `${check.path}: SSR <body> missing "${cls}" (got: ${bodyMatch[1]})`);
    }

    const mainMatches = [...html.matchAll(/<main\b[^>]*class="([^"]+)"[^>]*>/gi)];
    assert.equal(mainMatches.length, 1, `${check.path}: expected exactly 1 <main>, found ${mainMatches.length}`);
    const mainTokens = new Set(mainMatches[0][1].split(/\s+/));
    for (const cls of check.mainClasses) {
      assert.ok(mainTokens.has(cls), `${check.path}: SSR <main> missing "${cls}" (got: ${mainMatches[0][1]})`);
    }
  }
  console.log(`PASS: Live SSR HTML semantic classes verified on ${LIVE_CHECKS.length} routes at ${baseUrl}.`);
}
