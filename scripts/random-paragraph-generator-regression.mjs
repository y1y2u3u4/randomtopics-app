// Regression test for /random-paragraph-generator (Item #1352):
// Verifies route, 6 categories, >= 180 unique original paragraphs (3–5 sentences, 50–85 words each),
// 1/3/5 batch draws, live word/sentence/char stats, Plain Text & HTML <p> export, localStorage favorites,
// meta lengths (Title <= 58, Description <= 148), GEO inShort + Lorem Ipsum comparison table + FAQPage/WebApplication,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links (/, /random-quote-generator, /icebreaker-questions, /random-sentence-generator), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 6 categories, >= 180 unique non-duplicate paragraphs, 3–5 sentences & 50–85 words each
const {
  PARAGRAPH_CATEGORIES,
  PARAGRAPHS,
  countWords,
  countSentences,
  countCharacters,
  computeParagraphStats,
  formatParagraphsPlainText,
  formatParagraphsHtml,
} = load("src/data/paragraphs.ts");

const expectedCategories = [
  "creative-fiction",
  "nature-science",
  "everyday-life",
  "history-culture",
  "writing-warmup",
  "design-layout",
];

assert.deepEqual(
  PARAGRAPH_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Paragraph categories mismatch",
);
assert.ok(
  PARAGRAPHS.length >= 180,
  `Expected >= 180 original paragraphs, got ${PARAGRAPHS.length}`,
);
assert.equal(
  new Set(PARAGRAPHS.map((p) => p.id)).size,
  PARAGRAPHS.length,
  "Paragraph IDs must be unique",
);
assert.equal(
  new Set(PARAGRAPHS.map((p) => p.title.trim().toLowerCase())).size,
  PARAGRAPHS.length,
  "Paragraph titles must be unique",
);
assert.equal(
  new Set(PARAGRAPHS.map((p) => p.text.trim().toLowerCase())).size,
  PARAGRAPHS.length,
  "Paragraph texts must have zero duplicates",
);

for (const cat of expectedCategories) {
  const count = PARAGRAPHS.filter((p) => p.category === cat).length;
  assert.ok(count >= 30, `Category ${cat} must have >= 30 paragraphs, got ${count}`);
}

for (const p of PARAGRAPHS) {
  const w = countWords(p.text);
  const s = countSentences(p.text);
  assert.ok(
    w >= 50 && w <= 85,
    `Paragraph ${p.id} word count ${w} out of 50–85 range`,
  );
  assert.ok(
    s >= 3 && s <= 5,
    `Paragraph ${p.id} sentence count ${s} out of 3–5 range`,
  );
}

// 2. Stats and Plain Text / HTML <p> formatting
const sampleBatch = PARAGRAPHS.slice(0, 3);
const stats = computeParagraphStats(sampleBatch);
assert.equal(stats.paragraphs, 3);
assert.equal(
  stats.words,
  sampleBatch.reduce((acc, p) => acc + countWords(p.text), 0),
);
assert.equal(
  stats.sentences,
  sampleBatch.reduce((acc, p) => acc + countSentences(p.text), 0),
);
assert.equal(
  stats.characters,
  sampleBatch.reduce((acc, p) => acc + countCharacters(p.text), 0),
);

const plain = formatParagraphsPlainText(sampleBatch);
assert.equal(plain.split("\n\n").length, 3, "Plain text format should separate paragraphs with blank lines");
const html = formatParagraphsHtml(sampleBatch);
assert.equal((html.match(/<p>/g) ?? []).length, 3, "HTML format should wrap every paragraph in <p>");
assert.equal((html.match(/<\/p>/g) ?? []).length, 3, "HTML format should close every </p>");

// 3. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/random-paragraph-generator";
const PAGE_FILE = "src/app/random-paragraph-generator/page.tsx";
const COMP_FILE = "src/components/generators/RandomParagraphGenerator.tsx";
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
assert.ok(
  pageSrc.includes("data-paragraph-comparison-table"),
  `${PATH}: missing Lorem Ipsum comparison table`,
);
assert.ok(
  pageSrc.includes("data-paragraph-category-table"),
  `${PATH}: missing category quick-reference table`,
);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);

assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(
  compSrc.includes("BATCH_OPTIONS: readonly BatchSize[] = [1, 3, 5]"),
  `${COMP_FILE}: must support 1, 3, and 5 batch draws`,
);
assert.ok(compSrc.includes("data-paragraph-stats"), `${COMP_FILE}: must render live word/sentence/char stats`);
assert.ok(compSrc.includes("data-copy-plain"), `${COMP_FILE}: must offer Copy Plain Text`);
assert.ok(compSrc.includes("data-copy-html"), `${COMP_FILE}: must offer Copy HTML <p>`);
assert.ok(compSrc.includes("localStorage"), `${COMP_FILE}: must persist favorites in localStorage`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(
  semantic.bodyClasses.includes("random-paragraph-generator"),
  `${PATH}: missing random-paragraph-generator body class`,
);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/random-quote-generator", "/random-sentence-generator", "/writing"],
  `${PATH}: NextGenerator targets mismatch`,
);

for (const target of [
  "/random-quote-generator",
  "/random-sentence-generator",
  "/writing-topic-generator",
  "/icebreaker-questions",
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

// 5. Bidirectional SSR links from homepage & sibling pages
for (const file of [
  "src/app/page.tsx",
  "src/app/random-quote-generator/page.tsx",
  "src/app/icebreaker-questions/page.tsx",
  "src/app/random-sentence-generator/page.tsx",
]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${PARAGRAPHS.length} paragraphs, ${PARAGRAPH_CATEGORIES.length} categories, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
