// Regression & compliance tests for /march-madness-bracket-generator (Item #2289):
// 1. Structural & compliance guardrails:
//    - 64 teams (4 regions x 16 seeds), 63 tournament games (32+16+8+4+2+1)
//    - Exact honest 2027 Seed Bracket declaration (Selection Sunday March 14, 2027)
//    - Zero NCAA trademark logo assets, zero AggregateRating, zero YMYL/gambling/odds terms
//    - Zero "My 9 Games" / "/my-9-games" references
// 2. Pure simulation, probability, manual override & codec tests:
//    - Chalk vs Historical vs Cinderella vs Coin Flip probability ordering & 0-100 Chaos slider
//    - Round-by-round step fill, full 63-game fill, downstream cascade clear on manual override
//    - Custom 64-team list parser (flat & region-headed)
//    - URL hash encode/decode round-trip & friend comparison math
// 3. SEO, Mediavine, Print/PDF, 1080x1350 PNG Canvas, sitemap, llms.txt, NextGenerator & untouched hub titles.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const mm = load("src/data/marchMadnessBracket.ts");

// 1. Structure: 4 regions, 64 teams, 63 games (32, 16, 8, 4, 2, 1)
assert.equal(mm.REGIONS.length, 4, "must have 4 regions");
assert.equal(mm.BRACKET_GAMES.length, 63, "must have exact 63 tournament games");
const roundCounts = [0, 0, 0, 0, 0, 0];
for (const g of mm.BRACKET_GAMES) roundCounts[g.round]++;
assert.deepEqual(roundCounts, [32, 16, 8, 4, 2, 1], "round game counts must be 32/16/8/4/2/1");

const seedTeams = mm.getTemplateTeams("seeds");
const mascotTeams = mm.getTemplateTeams("mascots");
assert.equal(Object.keys(seedTeams).length, 64, "seeds template must have 64 teams");
assert.equal(Object.keys(mascotTeams).length, 64, "mascots template must have 64 teams");
assert.equal(new Set(Object.values(mascotTeams)).size, 64, "fictional mascot names must be unique");

// Historical R64 seed stats integrity (1v16..8v9, 164 games each)
assert.equal(mm.HISTORICAL_R64_SEED_STATS.length, 8, "must include all 8 first-round seed pairings");
for (const row of mm.HISTORICAL_R64_SEED_STATS) {
  assert.equal(row.highSeed + row.lowSeed, 17, `seed pair must sum to 17: ${row.highSeed}v${row.lowSeed}`);
  assert.equal(row.highWins + row.lowWins, 164, `1985-2026 record must sum to 164: ${row.highSeed}v${row.lowSeed}`);
}

// 2. Probability curve ordering across Strategy Modes & Chaos Slider
const pChalk5v12 = mm.computeTeamAWinProbability(5, 12, 0, "chalk", 15);
const pHist5v12 = mm.computeTeamAWinProbability(5, 12, 0, "historical", 40);
const pCind5v12 = mm.computeTeamAWinProbability(5, 12, 0, "cinderella", 72);
const pCoin5v12 = mm.computeTeamAWinProbability(5, 12, 0, "coinflip", 100);
assert.ok(pChalk5v12 > pHist5v12, `Chalk (${pChalk5v12}) should favor #5 more than Historical (${pHist5v12})`);
assert.ok(pHist5v12 > pCind5v12, `Historical (${pHist5v12}) should favor #5 more than Cinderella (${pCind5v12})`);
assert.equal(pCoin5v12, 0.5, "Pure Coin Flip must be exact 0.50");

const pChalk1v16 = mm.computeTeamAWinProbability(1, 16, 0, "chalk", 0);
assert.ok(pChalk1v16 >= 0.99, `0% chaos 1v16 should be >=0.99, got ${pChalk1v16}`);
assert.equal(mm.computeTeamAWinProbability(1, 16, 0, "historical", 100), 0.5, "100% chaos must be 0.50");

// 3. Round-by-round step fill, full fill, stats & manual override cascade clear
let st = mm.createInitialBracketState("seeds", "historical");
const rng = mm.createSeededRng(20270314);
st = mm.fillRound(st, 0, rng, true);
assert.equal(mm.computeBracketStats(st).pickedCount, 32, "Round 0 fill must decide 32 games");
st = mm.fillRound(st, 1, rng, true);
assert.equal(mm.computeBracketStats(st).pickedCount, 48, "Round 0+1 fill must decide 48 games");

const full = mm.fillFullBracket(mm.createInitialBracketState("seeds", "cinderella"), mm.createSeededRng(42));
const fullStats = mm.computeBracketStats(full);
assert.equal(fullStats.pickedCount, 63, "full fill must decide all 63 games");
assert.equal(fullStats.isComplete, true);
assert.ok(fullStats.champion !== null, "full fill must crown a champion");
assert.ok(fullStats.upsetScore >= 0 && fullStats.upsetScore <= 100, "upsetScore must stay in 0..100");
for (const r of mm.REGIONS) {
  assert.ok(fullStats.finalFour[r.id] !== null, `Final Four missing ${r.id}`);
}

// Manual override cascade test: flip East R64 Game 0 winner and verify downstream dependent picks clear
const eastG0Before = full.picks["east-r64-0"];
const flippedSide = eastG0Before === "A" ? "B" : "A";
const afterFlip = mm.pickGameWinner(full, "east-r64-0", flippedSide);
assert.equal(afterFlip.picks["east-r64-0"], flippedSide, "manual pick must update target game");
const resBefore = mm.resolveBracket(full);
if (resBefore["east-r32-0"].winner?.id === resBefore["east-r64-0"].winner?.id) {
  assert.equal(afterFlip.picks["east-r32-0"], undefined, "downstream dependent pick must cascade-clear");
}

// 4. Custom 64-team paste parser
const samplePaste = [
  "East:",
  "1. Alpha University",
  "2. Beta Tech",
  "West:",
  "#1 Gamma State",
  "#2 Delta College",
].join("\n");
const parsed = mm.parseCustomTeamList(samplePaste, seedTeams);
assert.equal(parsed.updatedCount, 4);
assert.equal(parsed.teams["east-1"], "Alpha University");
assert.equal(parsed.teams["east-2"], "Beta Tech");
assert.equal(parsed.teams["west-1"], "Gamma State");
assert.equal(parsed.teams["west-2"], "Delta College");

// 5. URL hash encode/decode round-trip + friend comparison
const customBracket = mm.fillFullBracket(
  {
    ...mm.createInitialBracketState("seeds", "historical"),
    title: "Office Madness 2027",
    template: "custom",
    teams: parsed.teams,
  },
  mm.createSeededRng(777),
);
const token = mm.encodeBracketHash(customBracket);
const decoded = mm.decodeBracketHash(`#b=${token}`);
assert.ok(decoded, "encoded bracket hash must decode");
assert.equal(decoded.title, "Office Madness 2027");
assert.equal(decoded.teams["east-1"], "Alpha University");
assert.equal(decoded.teams["west-2"], "Delta College");
assert.equal(mm.computeBracketStats(decoded).pickedCount, 63);
assert.equal(
  mm.computeBracketStats(decoded).champion?.id,
  mm.computeBracketStats(customBracket).champion?.id,
);
assert.equal(mm.decodeBracketHash("#b=not_valid_base64!!!"), null, "corrupt hash must safely return null");

const selfCmp = mm.compareBrackets(customBracket, decoded);
assert.equal(selfCmp.sharedGames, 63);
assert.equal(selfCmp.matchPct, 100);
assert.equal(selfCmp.sameChampion, true);

// Plain text summary check
const plain = mm.formatBracketPlainText(customBracket);
assert.ok(plain.includes(mm.BRACKET_STATUS_NOTICE));
assert.ok(plain.includes("https://randomtopics.app/march-madness-bracket-generator"));
assert.ok(plain.includes("Not affiliated with"));
console.log("PASS 64-team bracket math, strategy probabilities, cascade override, custom paste & URL hash codec");

// 6. Page metadata, compliance, trademark & wiring checks
const pageSrc = read("src/app/march-madness-bracket-generator/page.tsx");
const compSrc = read("src/components/generators/MarchMadnessBracketTool.tsx");
const dataSrc = read("src/data/marchMadnessBracket.ts");
const cssSrc = read("src/app/globals.css");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /march-madness-bracket-generator/page.tsx");
const title = titleMatch[1];
assert.ok(title.length <= 58, `title too long (${title.length} > 58): ${title}`);
assert.ok(title.toLowerCase().includes("march madness bracket generator"), `title missing primary kw: ${title}`);

const descMatch = pageSrc.match(/const DESCRIPTION =\s*"([^"]+)";/);
assert.ok(descMatch, "missing DESCRIPTION in /march-madness-bracket-generator/page.tsx");
const desc = descMatch[1];
assert.ok(desc.length >= 140 && desc.length <= 155, `description length ${desc.length} outside 140-155: ${desc}`);

const YMYL_FORBIDDEN =
  /\b(betting|sportsbook|wager|wagering|gambling|betting odds|point spread|parlay|popunder|adsterra|my 9 games|\/my-9-games)\b/i;

assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD");
assert.ok(!/AggregateRating/i.test(pageSrc + compSrc + dataSrc), "must NEVER emit AggregateRating");
assert.ok(!YMYL_FORBIDDEN.test(pageSrc + compSrc + dataSrc), "must contain ZERO YMYL/gambling/My 9 Games terms");
assert.ok(
  dataSrc.includes(
    "2027 64-Team Seed Bracket (1–16 Seeds across 4 Regions · Selection Sunday March 14, 2027; edit any team name or load custom schools)",
  ),
  "must contain exact 2027 honest bracket declaration",
);
assert.ok(
  !/ncaa-logo|march-madness-logo|official-ncaa/i.test(pageSrc + compSrc + dataSrc),
  "must NOT reference any official NCAA trademark logo",
);
assert.ok(compSrc.includes("CourtBracketEmblem"), "must use original geometric SVG emblem");
assert.ok(compSrc.includes("const W = 1080;") && compSrc.includes("const H = 1350;"), "must export 1080x1350 PNG");
assert.ok(compSrc.includes("data-mm-bracket-print"), "must include dedicated print sheet");
assert.ok(cssSrc.includes("[data-mm-bracket-print]"), "globals.css must style [data-mm-bracket-print]");

// Sitemap, i18n, Mediavine adPublicPaths, llms.txt, registry, relatedTools, nextCards, nextGenerator
assert.ok(read("src/app/sitemap.ts").includes('"/march-madness-bracket-generator"'), "sitemap.ts missing route");
assert.ok(read("src/i18n/config.ts").includes('"/march-madness-bracket-generator"'), "i18n missing route");
assert.ok(read("src/data/adPublicPaths.json").includes('"/march-madness-bracket-generator"'), "adPublicPaths missing route");
assert.ok(
  read("public/llms.txt").includes("https://randomtopics.app/march-madness-bracket-generator"),
  "llms.txt missing route",
);
assert.ok(read("src/data/generators/registry.ts").includes('"/march-madness-bracket-generator"'), "registry missing route");
assert.ok(read("src/data/relatedTools.ts").includes('"/march-madness-bracket-generator"'), "relatedTools missing route");
assert.ok(read("src/data/nextCards.ts").includes('"/march-madness-bracket-generator"'), "nextCards missing route");
assert.ok(read("src/data/nextGenerator.ts").includes('"/march-madness-bracket-generator"'), "nextGenerator missing route");

// Safe inbound SSR links on 5 uncooled hub pages + homepage with untouched Titles
const hubChecks = [
  ["src/app/page.tsx", 'const HOME_TITLE = "Random Topic Generator: Topic Randomizer (Pick a Topic)";'],
  ["src/app/bracket-maker/page.tsx", 'const TITLE = "Bracket Maker: Free Printable & Random Bracket Generator";'],
  ["src/app/super-bowl-squares/page.tsx", 'const TITLE = "Super Bowl Squares Pool — Free Board Maker, No Sign-Up";'],
  ["src/app/random-team-generator/page.tsx", 'const TITLE = "Random Team & Group Generator — Balanced Teams in 1 Click";'],
  ["src/app/random-nba-team-generator/page.tsx", 'const TITLE = "Random NBA Team Generator — All 30 Teams & 2K Matchups";'],
  ["src/app/random-nfl-team-generator/page.tsx", 'const TITLE = "Random NFL Team Generator — All 32 Teams & Madden 1v1";'],
];
for (const [file, untouchedTitle] of hubChecks) {
  const src = read(file);
  assert.ok(src.includes('"/march-madness-bracket-generator"'), `${file} missing inbound link`);
  assert.ok(src.includes(untouchedTitle), `${file} TITLE must stay untouched`);
}

console.log(
  `PASS /march-madness-bracket-generator compliance, metadata (title=${title.length}c, desc=${desc.length}c), 1080x1350 PNG, print PDF, sitemap, llms.txt & 6 untouched hub links`,
);
