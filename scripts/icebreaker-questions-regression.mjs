// Regression test for /icebreaker-questions:
// Verifies route, 6 categories, >= 240 unique non-duplicate questions, single-hop 301 redirect
// from /icebreakers -> /icebreaker-questions, meta lengths (Title <= 58, Description <= 148),
// GEO/JSON-LD shell, NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic
// container, bidirectional SSR links (/, /question-of-the-day, /charades-generator), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 6 categories, >= 240 unique non-duplicate questions
const { ICEBREAKER_CATEGORIES, ICEBREAKER_QUESTIONS } = load("src/data/icebreakerQuestions.ts");
const expectedCategories = [
  "work-zoom",
  "christmas-holiday",
  "funny-light",
  "deep-meaningful",
  "students-classroom",
  "quick-1-minute",
];
assert.deepEqual(
  ICEBREAKER_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Icebreaker categories mismatch",
);
assert.ok(
  ICEBREAKER_QUESTIONS.length >= 240,
  `Expected >= 240 icebreaker questions, got ${ICEBREAKER_QUESTIONS.length}`,
);
assert.equal(
  new Set(ICEBREAKER_QUESTIONS.map((q) => q.id)).size,
  ICEBREAKER_QUESTIONS.length,
  "Icebreaker question IDs must be unique",
);
assert.equal(
  new Set(ICEBREAKER_QUESTIONS.map((q) => q.question.trim().toLowerCase())).size,
  ICEBREAKER_QUESTIONS.length,
  "Icebreaker questions must have zero duplicates",
);
for (const cat of expectedCategories) {
  const count = ICEBREAKER_QUESTIONS.filter((q) => q.category === cat).length;
  assert.ok(count >= 40, `Category ${cat} must have >= 40 questions, got ${count}`);
}

// 2. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/icebreaker-questions";
const PAGE_FILE = "src/app/icebreaker-questions/page.tsx";
const COMP_FILE = "src/components/generators/IcebreakerQuestionsGenerator.tsx";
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
assert.ok(pageSrc.includes("data-icebreaker-scenario-table"), `${PATH}: missing scenario quick-reference table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);
assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(compSrc.includes("BATCH_OPTIONS: readonly BatchSize[] = [1, 5, 10]"), `${COMP_FILE}: must support 1/5/10 batch draws`);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 3. Single-hop 301 redirect /icebreakers -> /icebreaker-questions
const nextConfig = load("next.config.ts").default;
const redirects = await nextConfig.redirects();
const iceRedirect = redirects.find(
  (r) => r.source === "/icebreakers" && r.destination === "/icebreaker-questions" && r.statusCode === 301,
);
assert.ok(iceRedirect, "next.config.ts must define a 301 redirect from /icebreakers to /icebreaker-questions");
const vercelCfg = JSON.parse(read("vercel.json"));
for (const src of ["/icebreakers", "/icebreakers/"]) {
  assert.ok(
    vercelCfg.redirects?.some((r) => r.source === src && r.destination === "/icebreaker-questions" && r.statusCode === 301),
    `vercel.json must define a single-hop 301 redirect from ${src} to /icebreaker-questions`,
  );
}

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(semantic.bodyClasses.includes("icebreaker-questions"), `${PATH}: missing icebreaker-questions body class`);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/question-of-the-day", "/would-you-rather", "/charades-generator"],
  `${PATH}: NextGenerator targets mismatch`,
);

// Also verify all 4 requested cross-links are present on /icebreaker-questions
for (const target of ["/question-of-the-day", "/would-you-rather", "/charades-generator", "/truth-or-dare", "/"]) {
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
for (const file of ["src/app/question-of-the-day/page.tsx", "src/app/charades-generator/page.tsx"]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${ICEBREAKER_QUESTIONS.length} questions, ${ICEBREAKER_CATEGORIES.length} categories, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — 301, Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
