// Regression test for /charades-generator and /random-nfl-team-generator:
// Verifies 2 routes, all 32 NFL teams (AFC/NFC x 16, 8 divisions x 4), Charades categories & unique words,
// meta lengths (Title <= 58, Description <= 148), GEO/JSON-LD shell, NextGenerator, sitemap, llms.txt,
// adPublicPaths.json, Mediavine semantic classes, bidirectional SSR links, and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. NFL data integrity (32 teams, AFC 16 / NFC 16, 8 divisions x 4)
const { ALL_NFL_TEAMS, NFL_CONFERENCES, NFL_DIVISIONS } = load("src/data/nflTeams.ts");
assert.equal(ALL_NFL_TEAMS.length, 32, `Expected 32 NFL teams, got ${ALL_NFL_TEAMS.length}`);
assert.equal(new Set(ALL_NFL_TEAMS.map((t) => t.id)).size, 32, "NFL team IDs must be unique");
assert.equal(new Set(ALL_NFL_TEAMS.map((t) => t.abbr)).size, 32, "NFL team abbrs must be unique");
assert.equal(new Set(ALL_NFL_TEAMS.map((t) => t.name)).size, 32, "NFL team names must be unique");
assert.deepEqual(NFL_CONFERENCES, ["AFC", "NFC"]);
assert.equal(ALL_NFL_TEAMS.filter((t) => t.conference === "AFC").length, 16, "AFC must have 16 teams");
assert.equal(ALL_NFL_TEAMS.filter((t) => t.conference === "NFC").length, 16, "NFC must have 16 teams");
assert.equal(NFL_DIVISIONS.length, 8, "NFL must have 8 divisions");
for (const d of NFL_DIVISIONS) {
  const count = ALL_NFL_TEAMS.filter((t) => t.division === d.division).length;
  assert.equal(count, 4, `NFL ${d.division} must have 4 teams, got ${count}`);
}

// 2. Charades Generator data integrity (6 categories, >= 250 unique words, all 3 difficulties)
const { CHARADES_GEN_CATEGORIES, CHARADES_GEN_WORDS } = load("src/data/charadesGenerator.ts");
const expectedCategories = ["christmas", "movies", "actions", "animals", "kids", "hard"];
assert.deepEqual(
  CHARADES_GEN_CATEGORIES.map((c) => c.id),
  expectedCategories,
  "Charades categories mismatch",
);
assert.ok(CHARADES_GEN_WORDS.length >= 250, `Expected >= 250 charades words, got ${CHARADES_GEN_WORDS.length}`);
assert.equal(
  new Set(CHARADES_GEN_WORDS.map((w) => w.id)).size,
  CHARADES_GEN_WORDS.length,
  "Charades word IDs must be unique",
);
assert.equal(
  new Set(CHARADES_GEN_WORDS.map((w) => w.word.toLowerCase())).size,
  CHARADES_GEN_WORDS.length,
  "Charades words must have zero duplicates",
);
for (const cat of expectedCategories) {
  const count = CHARADES_GEN_WORDS.filter((w) => w.category === cat).length;
  assert.ok(count >= 40, `Charades category ${cat} must have >= 40 words, got ${count}`);
}
for (const diff of ["easy", "medium", "hard"]) {
  const count = CHARADES_GEN_WORDS.filter((w) => w.difficulty === diff).length;
  assert.ok(count >= 30, `Charades difficulty ${diff} must have >= 30 words, got ${count}`);
}

// 3. Route checks, meta lengths, GEO/Mediavine shell, NextGenerator, sitemap, llms.txt, 0 Popunder
const ROUTES = [
  {
    path: "/charades-generator",
    file: "src/app/charades-generator/page.tsx",
    component: "src/components/generators/CharadesPartyGenerator.tsx",
    expectedNext: ["/pictionary-word-generator", "/family-feud-game-maker", "/scattergories-list-generator"],
  },
  {
    path: "/random-nfl-team-generator",
    file: "src/app/random-nfl-team-generator/page.tsx",
    component: "src/components/generators/RandomNflTeamGenerator.tsx",
    expectedNext: ["/random-nba-team-generator", "/random-mlb-team-generator", "/super-bowl-squares"],
  },
];

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(titleMatch[1].length <= 58, `${r.path}: TITLE too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`);

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(descMatch[1].length <= 148, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 148): ${descMatch[1]}`);

  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);

  assert.doesNotMatch(src, BANNED_AD, `${r.file}: forbidden ad/popup code`);
  assert.doesNotMatch(compSrc, BANNED_AD, `${r.component}: forbidden ad/popup code`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(
    RANDOM_GENERATORS.some((g) => g.href === r.path && !g.crossLinkOnly),
    `${r.path}: must be listed in RANDOM_GENERATORS for homepage SSR links`,
  );
}

// 4. Bidirectional SSR cross-links from sibling pages
for (const [file, target] of [
  ["src/app/pictionary-word-generator/page.tsx", "/charades-generator"],
  ["src/app/family-feud-game-maker/page.tsx", "/charades-generator"],
  ["src/app/scattergories-list-generator/page.tsx", "/charades-generator"],
  ["src/app/random-nba-team-generator/page.tsx", "/random-nfl-team-generator"],
  ["src/app/random-mlb-team-generator/page.tsx", "/random-nfl-team-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: /charades-generator (${CHARADES_GEN_WORDS.length} words, 6 categories) & /random-nfl-team-generator (32 NFL teams, 8 divisions) verified — meta limits, Mediavine containers, NextGenerator, sitemap, llms.txt, bidirectional links & 0 Popunder.`,
);
