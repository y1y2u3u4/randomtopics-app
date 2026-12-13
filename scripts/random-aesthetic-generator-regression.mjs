// Regression test for /random-aesthetic-generator:
// Verifies route, 6 categories, >= 60 unique aesthetics, 5 valid #RRGGBB HEX colors per aesthetic,
// outfit/room/OC keywords, meta lengths (Title <= 58, Description <= 148), GEO/JSON-LD shell,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links (/, /instagram-font-generator, /freaky-font-generator), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 6 categories, >= 60 unique aesthetics, valid 5-color HEX palettes & keywords
const {
  AESTHETIC_CATEGORIES,
  AESTHETIC_STYLES,
  formatAestheticCard,
  formatPaletteHexes,
  isLightHex,
} = load("src/data/aesthetics.ts");

const expectedCategories = [
  "cozy-nature",
  "vintage-academia",
  "futuristic-cyber",
  "soft-dreamy",
  "dark-moody",
  "street-pop",
];
assert.deepEqual(
  AESTHETIC_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Aesthetic categories mismatch",
);
assert.ok(
  AESTHETIC_STYLES.length >= 60,
  `Expected >= 60 aesthetics, got ${AESTHETIC_STYLES.length}`,
);
assert.equal(
  new Set(AESTHETIC_STYLES.map((s) => s.id)).size,
  AESTHETIC_STYLES.length,
  "Aesthetic IDs must be unique",
);
assert.equal(
  new Set(AESTHETIC_STYLES.map((s) => s.name.trim().toLowerCase())).size,
  AESTHETIC_STYLES.length,
  "Aesthetic names must have zero duplicates",
);

const HEX_RE = /^#[0-9A-F]{6}$/;
for (const style of AESTHETIC_STYLES) {
  assert.ok(style.vibe.trim().length >= 30, `${style.id}: vibe description too short`);
  assert.equal(style.palette.length, 5, `${style.id}: palette must have exactly 5 colors`);
  assert.equal(
    new Set(style.palette.map((c) => c.hex)).size,
    5,
    `${style.id}: palette must have 5 distinct HEX codes`,
  );
  for (const color of style.palette) {
    assert.match(color.hex, HEX_RE, `${style.id}: invalid HEX code ${color.hex}`);
    assert.ok(color.name.trim().length >= 2, `${style.id}: missing color name for ${color.hex}`);
  }
  assert.ok(style.outfitKeywords.length >= 3, `${style.id}: need >= 3 outfitKeywords`);
  assert.ok(style.roomKeywords.length >= 3, `${style.id}: need >= 3 roomKeywords`);
  assert.ok(style.ocPromptKeywords.length >= 3, `${style.id}: need >= 3 ocPromptKeywords`);
}

for (const cat of expectedCategories) {
  const count = AESTHETIC_STYLES.filter((s) => s.category === cat).length;
  assert.ok(count >= 10, `Category ${cat} must have >= 10 aesthetics, got ${count}`);
}

// 2. Formatting & contrast helpers
const sample = AESTHETIC_STYLES[0];
const formatted = formatAestheticCard(sample);
assert.ok(formatted.includes(sample.name), "Formatted card must include aesthetic name");
assert.ok(formatted.includes(sample.palette[0].hex), "Formatted card must include HEX codes");
assert.ok(formatted.includes("https://randomtopics.app/random-aesthetic-generator"), "Formatted card must include source URL");
assert.equal(formatPaletteHexes(sample).split(", ").length, 5, "formatPaletteHexes must return 5 comma-separated HEX codes");
assert.equal(isLightHex("#FFFFFF"), true, "White must be detected as light");
assert.equal(isLightHex("#0B0B0D"), false, "Near-black must be detected as dark");

// 3. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/random-aesthetic-generator";
const PAGE_FILE = "src/app/random-aesthetic-generator/page.tsx";
const COMP_FILE = "src/components/generators/RandomAestheticGenerator.tsx";
assert.ok(existsSync(resolve(root, PAGE_FILE)), `Missing ${PAGE_FILE}`);
assert.ok(existsSync(resolve(root, COMP_FILE)), `Missing ${COMP_FILE}`);

const pageSrc = read(PAGE_FILE);
const compSrc = read(COMP_FILE);

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, `${PATH}: missing const TITLE`);
assert.ok(
  titleMatch[1].length <= 58,
  `${PATH}: TITLE too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);

const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, `${PATH}: missing const DESCRIPTION`);
assert.ok(
  descMatch[1].length <= 148,
  `${PATH}: DESCRIPTION too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

assert.ok(pageSrc.includes("<GeneratorPageShell"), `${PATH}: must use GeneratorPageShell`);
assert.ok(pageSrc.includes("inShort="), `${PATH}: missing GEO inShort direct answer`);
assert.ok(pageSrc.includes("data-aesthetic-category-table"), `${PATH}: missing category quick-reference table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);
assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(compSrc.includes("data-hex-swatch="), `${COMP_FILE}: must render click-to-copy HEX swatches`);
assert.ok(compSrc.includes("data-copy-card-btn"), `${COMP_FILE}: must render copy full card button`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(
  semantic.bodyClasses.includes("random-aesthetic-generator"),
  `${PATH}: missing random-aesthetic-generator body class`,
);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/instagram-font-generator", "/freaky-font-generator", "/witch-name-generator"],
  `${PATH}: NextGenerator targets mismatch`,
);

for (const target of [
  "/instagram-font-generator",
  "/freaky-font-generator",
  "/witch-name-generator",
  "/team-name-generator",
  "/",
]) {
  assert.ok(pageSrc.includes(`"${target}"`), `${PAGE_FILE}: missing link to ${target}`);
}

const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
assert.ok(sitemapPaths.has(PATH), `${PATH}: missing from sitemap.ts`);

const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
assert.ok(adPublicPaths.has(PATH), `${PATH}: missing from adPublicPaths.json`);

const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes(`https://randomtopics.app${PATH}`), `${PATH}: missing from public/llms.txt`);

const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === PATH && !g.crossLinkOnly),
  `${PATH}: must be listed in RANDOM_GENERATORS for homepage SSR links`,
);

// 5. Bidirectional SSR links from sibling pages
for (const file of [
  "src/app/instagram-font-generator/page.tsx",
  "src/app/freaky-font-generator/page.tsx",
]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${AESTHETIC_STYLES.length} aesthetics, ${AESTHETIC_CATEGORIES.length} categories, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — HEX palettes, Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
