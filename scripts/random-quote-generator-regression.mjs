// Regression test for /random-quote-generator:
// Verifies route, 6 categories, >= 200 unique accurately-attributed quotes, deterministic Quote of the Day,
// 1/5 batch draws, meta lengths (Title <= 58, Description <= 148), GEO/JSON-LD shell,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links (/, /random-bible-verse-generator, /question-of-the-day), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 6 categories, >= 200 unique non-duplicate quotes with authors
const {
  QUOTE_CATEGORIES,
  QUOTES,
  quoteOfTheDayIndexForDate,
  getQuoteOfTheDay,
  formatQuoteAttribution,
  formatQuoteCopy,
} = load("src/data/quotes.ts");

const expectedCategories = [
  "motivation-success",
  "stoic-philosophy",
  "creativity-art",
  "leadership-wisdom",
  "love-friendship",
  "classic-literature",
];
assert.deepEqual(
  QUOTE_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Quote categories mismatch",
);
assert.ok(QUOTES.length >= 200, `Expected >= 200 quotes, got ${QUOTES.length}`);
assert.equal(new Set(QUOTES.map((q) => q.id)).size, QUOTES.length, "Quote IDs must be unique");
assert.equal(
  new Set(QUOTES.map((q) => q.text.trim().toLowerCase())).size,
  QUOTES.length,
  "Quote texts must have zero duplicates",
);
assert.ok(
  QUOTES.every((q) => typeof q.author === "string" && q.author.trim().length >= 2),
  "Every quote must have a valid author attribution",
);
for (const cat of expectedCategories) {
  const count = QUOTES.filter((q) => q.category === cat).length;
  assert.ok(count >= 30, `Category ${cat} must have >= 30 quotes, got ${count}`);
}

// 2. Deterministic Quote of the Day & attribution formatting
const d1 = new Date(2026, 11, 13);
const d2 = new Date(2026, 11, 13);
const d3 = new Date(2026, 11, 25);
assert.equal(
  quoteOfTheDayIndexForDate(d1),
  quoteOfTheDayIndexForDate(d2),
  "Quote of the Day must be deterministic for same date",
);
assert.notEqual(
  quoteOfTheDayIndexForDate(d1),
  quoteOfTheDayIndexForDate(d3),
  "Quote of the Day should vary across dates",
);
const daily = getQuoteOfTheDay(d1);
assert.ok(formatQuoteAttribution(daily).includes(daily.author), "Attribution must include author");
assert.ok(
  formatQuoteCopy(daily).includes(daily.text) && formatQuoteCopy(daily).includes(daily.author),
  "Copy format must include quote text and author",
);

// 3. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/random-quote-generator";
const PAGE_FILE = "src/app/random-quote-generator/page.tsx";
const COMP_FILE = "src/components/generators/RandomQuoteGenerator.tsx";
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
assert.ok(pageSrc.includes("data-quote-category-table"), `${PATH}: missing category quick-reference table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);
assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(
  compSrc.includes("BATCH_OPTIONS: readonly BatchSize[] = [1, 5]"),
  `${COMP_FILE}: must support 1 and 5 batch draws`,
);
assert.ok(compSrc.includes("data-quote-of-the-day"), `${COMP_FILE}: must render Quote of the Day`);
assert.ok(compSrc.includes("localStorage"), `${COMP_FILE}: must persist favorites in localStorage`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(
  semantic.bodyClasses.includes("random-quote-generator"),
  `${PATH}: missing random-quote-generator body class`,
);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/random-bible-verse-generator", "/question-of-the-day", "/icebreaker-questions"],
  `${PATH}: NextGenerator targets mismatch`,
);

for (const target of [
  "/random-bible-verse-generator",
  "/question-of-the-day",
  "/icebreaker-questions",
  "/random-aesthetic-generator",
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
  "src/app/random-bible-verse-generator/page.tsx",
]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${QUOTES.length} quotes, ${QUOTE_CATEGORIES.length} categories, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
