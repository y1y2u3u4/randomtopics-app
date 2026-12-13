// Regression test for Item #1244:
// /family-feud-game-maker, /random-nba-team-generator, /random-mlb-team-generator
// Verifies routes, 30 NBA / 30 MLB data integrity, meta lengths (Title <= 58, Desc <= 148),
// GEO/JSON-LD shell wiring, NextGenerator, sitemap, llms.txt, Mediavine semantic classes & 0 Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Data integrity: NBA (30 teams, 2 conferences x 15, 6 divisions x 5)
const { ALL_NBA_TEAMS, NBA_DIVISIONS } = load("src/data/nbaTeams.ts");
assert.equal(ALL_NBA_TEAMS.length, 30, `Expected 30 NBA teams, got ${ALL_NBA_TEAMS.length}`);
assert.equal(new Set(ALL_NBA_TEAMS.map((t) => t.id)).size, 30, "NBA team IDs must be unique");
assert.equal(new Set(ALL_NBA_TEAMS.map((t) => t.abbr)).size, 30, "NBA team abbrs must be unique");
assert.equal(ALL_NBA_TEAMS.filter((t) => t.conference === "Eastern").length, 15, "Eastern must have 15 teams");
assert.equal(ALL_NBA_TEAMS.filter((t) => t.conference === "Western").length, 15, "Western must have 15 teams");
assert.equal(NBA_DIVISIONS.length, 6, "NBA must have 6 divisions");
for (const d of NBA_DIVISIONS) {
  const count = ALL_NBA_TEAMS.filter((t) => t.division === d.division).length;
  assert.equal(count, 5, `NBA ${d.division} must have 5 teams, got ${count}`);
}

// 2. Data integrity: MLB (30 teams, 2 leagues x 15, 6 divisions x 5)
const { ALL_MLB_TEAMS, MLB_DIVISIONS } = load("src/data/mlbTeams.ts");
assert.equal(ALL_MLB_TEAMS.length, 30, `Expected 30 MLB teams, got ${ALL_MLB_TEAMS.length}`);
assert.equal(new Set(ALL_MLB_TEAMS.map((t) => t.id)).size, 30, "MLB team IDs must be unique");
assert.equal(new Set(ALL_MLB_TEAMS.map((t) => t.abbr)).size, 30, "MLB team abbrs must be unique");
assert.equal(ALL_MLB_TEAMS.filter((t) => t.league === "AL").length, 15, "AL must have 15 teams");
assert.equal(ALL_MLB_TEAMS.filter((t) => t.league === "NL").length, 15, "NL must have 15 teams");
assert.equal(MLB_DIVISIONS.length, 6, "MLB must have 6 divisions");
for (const d of MLB_DIVISIONS) {
  const count = ALL_MLB_TEAMS.filter((t) => t.division === d.division).length;
  assert.equal(count, 5, `MLB ${d.division} must have 5 teams, got ${count}`);
}

// 3. Data integrity: Family Feud decks
const { FEUD_CATEGORIES, FEUD_ROUNDS } = load("src/data/familyFeud.ts");
assert.ok(FEUD_CATEGORIES.length >= 4, "Family Feud must have at least 4 categories");
assert.ok(FEUD_ROUNDS.length >= 20, `Family Feud must have >= 20 rounds, got ${FEUD_ROUNDS.length}`);
assert.equal(new Set(FEUD_ROUNDS.map((r) => r.id)).size, FEUD_ROUNDS.length, "Family Feud round IDs must be unique");
for (const r of FEUD_ROUNDS) {
  assert.ok(r.prompt.length > 10, `Round ${r.id} missing prompt`);
  assert.ok(r.answers.length >= 5, `Round ${r.id} needs >= 5 answers`);
  for (const a of r.answers) {
    assert.ok(a.text.length > 0 && a.points > 0, `Round ${r.id} has invalid answer`);
  }
}

// 4. Route files, meta lengths (Title <= 58, Description <= 148), GEO & Mediavine shell, 0 Popunder
const ROUTES = [
  {
    path: "/family-feud-game-maker",
    file: "src/app/family-feud-game-maker/page.tsx",
    component: "src/components/generators/FamilyFeudGameMaker.tsx",
    expectedNext: ["/scattergories-list-generator", "/question-of-the-day", "/wheel-of-names"],
  },
  {
    path: "/random-nba-team-generator",
    file: "src/app/random-nba-team-generator/page.tsx",
    component: "src/components/generators/RandomNbaTeamGenerator.tsx",
    expectedNext: ["/random-mlb-team-generator", "/random-nba-player-generator", "/wheel-of-names"],
  },
  {
    path: "/random-mlb-team-generator",
    file: "src/app/random-mlb-team-generator/page.tsx",
    component: "src/components/generators/RandomMlbTeamGenerator.tsx",
    expectedNext: ["/random-nba-team-generator", "/random-team-generator", "/wheel-of-names"],
  },
];

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  // Meta length checks
  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(titleMatch[1].length <= 58, `${r.path}: TITLE too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`);

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(descMatch[1].length <= 148, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 148): ${descMatch[1]}`);

  // GeneratorPageShell (includes WebApplication + FAQPage JSON-LD + mv-content)
  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success to reveal NextGenerator`);

  // Zero Popunder / Adsterra
  assert.doesNotMatch(src, BANNED_AD, `${r.file}: forbidden ad/popup code`);
  assert.doesNotMatch(compSrc, BANNED_AD, `${r.component}: forbidden ad/popup code`);

  // Mediavine semantic classes
  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // NextGenerator wiring
  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  // Sitemap, adPublicPaths, llms.txt
  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
}

console.log(
  `PASS: Item #1244 verified — 3 routes, 30 NBA teams, 30 MLB teams, ${FEUD_ROUNDS.length} Family Feud rounds, meta limits, Mediavine containers, NextGenerator, sitemap, llms.txt & 0 Popunder.`,
);
