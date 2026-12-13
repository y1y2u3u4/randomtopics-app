// Regression test for /random-bible-verse-generator:
// Verifies route, 7 categories, >= 180 unique public-domain KJV verses, deterministic Verse of the Day,
// 1/3 batch draws, meta lengths (Title <= 58, Description <= 148), GEO/JSON-LD shell,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links (/, /question-of-the-day, /christmas-name-generator), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 7 categories, >= 180 unique non-duplicate KJV verses
const {
  BIBLE_VERSE_CATEGORIES,
  BIBLE_VERSES,
  verseOfTheDayIndexForDate,
  getVerseOfTheDay,
  formatVerseCitation,
  formatVerseCopy,
} = load("src/data/bibleVerses.ts");

const expectedCategories = [
  "peace-anxiety",
  "hope-encouragement",
  "strength-courage",
  "love-family",
  "christmas-nativity",
  "wisdom-guidance",
  "gratitude-joy",
];
assert.deepEqual(
  BIBLE_VERSE_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Bible verse categories mismatch",
);
assert.ok(BIBLE_VERSES.length >= 180, `Expected >= 180 KJV verses, got ${BIBLE_VERSES.length}`);
assert.equal(new Set(BIBLE_VERSES.map((v) => v.id)).size, BIBLE_VERSES.length, "Verse IDs must be unique");
assert.equal(
  new Set(BIBLE_VERSES.map((v) => v.reference.trim().toLowerCase())).size,
  BIBLE_VERSES.length,
  "Verse references must have zero duplicates",
);
assert.equal(
  new Set(BIBLE_VERSES.map((v) => v.text.trim().toLowerCase())).size,
  BIBLE_VERSES.length,
  "Verse texts must have zero duplicates",
);
assert.ok(
  BIBLE_VERSES.every((v) => v.translation === "KJV"),
  "All verses must be strictly Public Domain KJV",
);
for (const cat of expectedCategories) {
  const count = BIBLE_VERSES.filter((v) => v.category === cat).length;
  assert.ok(count >= 25, `Category ${cat} must have >= 25 verses, got ${count}`);
}

// 2. Deterministic Verse of the Day & citation formatting
const d1 = new Date(2026, 11, 13);
const d2 = new Date(2026, 11, 13);
const d3 = new Date(2026, 11, 25);
assert.equal(verseOfTheDayIndexForDate(d1), verseOfTheDayIndexForDate(d2), "Verse of the Day must be deterministic for same date");
assert.notEqual(verseOfTheDayIndexForDate(d1), verseOfTheDayIndexForDate(d3), "Verse of the Day should vary across dates");
const daily = getVerseOfTheDay(d1);
assert.ok(formatVerseCitation(daily).endsWith("(KJV)"), "Citation must include (KJV)");
assert.ok(formatVerseCopy(daily).includes(daily.text) && formatVerseCopy(daily).includes("(KJV)"), "Copy format must include verse text and KJV citation");

// 3. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/random-bible-verse-generator";
const PAGE_FILE = "src/app/random-bible-verse-generator/page.tsx";
const COMP_FILE = "src/components/generators/RandomBibleVerseGenerator.tsx";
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
assert.ok(pageSrc.includes("data-bible-verse-category-table"), `${PATH}: missing topic quick-reference table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);
assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(
  compSrc.includes("BATCH_OPTIONS: readonly BatchSize[] = [1, 3]"),
  `${COMP_FILE}: must support 1 and 3 batch draws`,
);
assert.ok(compSrc.includes("data-verse-of-the-day"), `${COMP_FILE}: must render Verse of the Day`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(
  semantic.bodyClasses.includes("random-bible-verse-generator"),
  `${PATH}: missing random-bible-verse-generator body class`,
);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/question-of-the-day", "/icebreaker-questions", "/christmas-name-generator"],
  `${PATH}: NextGenerator targets mismatch`,
);

for (const target of [
  "/question-of-the-day",
  "/icebreaker-questions",
  "/christmas-name-generator",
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
  "src/app/question-of-the-day/page.tsx",
  "src/app/christmas-name-generator/page.tsx",
]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${BIBLE_VERSES.length} KJV verses, ${BIBLE_VERSE_CATEGORIES.length} topics, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
