// Regression test for /team-name-generator:
// Verifies route, 6 categories, >= 240 unique curated names, custom keyword blending,
// 1/5/10 batch draws, meta lengths (Title <= 58, Description <= 148), GEO/JSON-LD shell,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, Mediavine semantic container,
// bidirectional SSR links (/, /icebreaker-questions, /random-nfl-team-generator), and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: 6 categories, >= 240 unique non-duplicate curated names
const {
  TEAM_NAME_CATEGORIES,
  TEAM_NAMES,
  buildKeywordTeamNames,
  normalizeTeamKeyword,
} = load("src/data/teamNames.ts");

const expectedCategories = [
  "work-office",
  "trivia-quiz",
  "sports-fantasy",
  "gaming-esports",
  "funny-puns",
  "holiday-party",
];
assert.deepEqual(
  TEAM_NAME_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Team name categories mismatch",
);
assert.ok(TEAM_NAMES.length >= 240, `Expected >= 240 team names, got ${TEAM_NAMES.length}`);
assert.equal(new Set(TEAM_NAMES.map((t) => t.id)).size, TEAM_NAMES.length, "Team name IDs must be unique");
assert.equal(
  new Set(TEAM_NAMES.map((t) => t.name.trim().toLowerCase())).size,
  TEAM_NAMES.length,
  "Curated team names must have zero duplicates",
);
for (const cat of expectedCategories) {
  const count = TEAM_NAMES.filter((t) => t.category === cat).length;
  assert.ok(count >= 40, `Category ${cat} must have >= 40 names, got ${count}`);
}

// 2. Custom keyword blending across all 6 categories + single category
assert.equal(normalizeTeamKeyword("  austin!! "), "Austin");
assert.equal(normalizeTeamKeyword("NYC"), "NYC");
assert.equal(normalizeTeamKeyword("   "), "");

const allBlended = buildKeywordTeamNames("austin", "all");
assert.ok(allBlended.length >= 90, `Expected >= 90 custom blended names across all 6 categories, got ${allBlended.length}`);
assert.ok(
  allBlended.every((item) => item.name.includes("Austin") && item.isCustom === true),
  "Every custom blended name must contain the normalized keyword",
);
assert.equal(
  new Set(allBlended.map((item) => item.name.toLowerCase())).size,
  allBlended.length,
  "Custom blended names must be deduplicated",
);
for (const cat of expectedCategories) {
  const catBlended = buildKeywordTeamNames("Stripe", cat);
  assert.ok(catBlended.length >= 15, `Expected >= 15 blended names for ${cat}, got ${catBlended.length}`);
  assert.ok(
    catBlended.every((item) => item.category === cat && item.name.includes("Stripe")),
    `All blended names for ${cat} must match category and include keyword`,
  );
}
assert.deepEqual(buildKeywordTeamNames("   ", "all"), [], "Blank keyword must return empty blended list");

// 3. Route, component, meta lengths, GEO, JSON-LD, Mediavine container, 0 Popunder
const PATH = "/team-name-generator";
const PAGE_FILE = "src/app/team-name-generator/page.tsx";
const COMP_FILE = "src/components/generators/TeamNameGenerator.tsx";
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
assert.ok(pageSrc.includes("data-team-name-category-table"), `${PATH}: missing category comparison table`);
assert.ok(pageSrc.includes("faq={FAQ}"), `${PATH}: missing FAQPage wiring`);
assert.ok(compSrc.includes('track("generate_success"'), `${COMP_FILE}: must emit generate_success`);
assert.ok(
  compSrc.includes("BATCH_OPTIONS: readonly BatchSize[] = [1, 5, 10]"),
  `${COMP_FILE}: must support 1/5/10 batch draws`,
);

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
assert.doesNotMatch(pageSrc, BANNED_AD, `${PAGE_FILE}: forbidden ad/popup code`);
assert.doesNotMatch(compSrc, BANNED_AD, `${COMP_FILE}: forbidden ad/popup code`);

// 4. Mediavine semantic classes, NextGenerator, sitemap, llms.txt, adPublicPaths.json
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const semantic = getPageSemanticInfo(PATH);
assert.ok(semantic.mainClasses.includes("mv-content"), `${PATH}: missing mv-content semantic class`);
assert.ok(semantic.bodyClasses.includes("team-name-generator"), `${PATH}: missing team-name-generator body class`);

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
assert.deepEqual(
  NEXT_GENERATORS[PATH]?.map((c) => c.href),
  ["/icebreaker-questions", "/family-feud-game-maker", "/random-nfl-team-generator"],
  `${PATH}: NextGenerator targets mismatch`,
);

// Verify all 4 requested cross-links + home are present on /team-name-generator
for (const target of [
  "/icebreaker-questions",
  "/family-feud-game-maker",
  "/random-nfl-team-generator",
  "/random-nba-team-generator",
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
for (const file of ["src/app/icebreaker-questions/page.tsx", "src/app/random-nfl-team-generator/page.tsx"]) {
  assert.ok(read(file).includes(PATH), `${file}: missing bidirectional link to ${PATH}`);
}

console.log(
  `PASS: ${PATH} (${TEAM_NAMES.length} curated names, ${allBlended.length} keyword templates, ${TEAM_NAME_CATEGORIES.length} categories, Title ${titleMatch[1].length}c, Desc ${descMatch[1].length}c) — Mediavine, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder verified.`,
);
