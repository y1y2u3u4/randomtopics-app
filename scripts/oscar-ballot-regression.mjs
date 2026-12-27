// Focused regression & compliance tests for /oscar-ballot (2027 / 99th Academy Awards season):
// 1. Absolute honesty & copyright guardrails:
//    - Explicit "2027 nominations pending — official nominees announced January 21, 2027" notice
//    - Explicit AMPAS non-affiliation disclaimer
//    - Blank template has 0 pre-filled nominee names
//    - Fictional Sample Demo clearly marked isFictionalDemo=true with invented titles/names
//    - Zero official Oscar statuette/Academy trademark image assets, zero AggregateRating, zero YMYL
// 2. Pure logic tests:
//    - 24 unique categories (including Best Casting), valid weighted (42 max) & equal (24 max) scoring
//    - Live leaderboard ranking, accuracy %, tiebreaker delta, competition tie ranks (1, 1, 3)
//    - URL hash encode/decode round-trip (custom nominees, players, picks, winners, demo mode)
//    - Plain-text copy formatter attribution & honesty wording
// 3. SEO, Mediavine, Print/PDF, 1080x1350 PNG Canvas, sitemap, llms.txt & untouched hub titles.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const ballot = load("src/data/oscarBallot.ts");

// 1. Category catalog & point totals
assert.equal(ballot.BALLOT_CATEGORIES.length, 24, "must include all 24 ceremony categories");
const catIds = new Set(ballot.BALLOT_CATEGORIES.map((c) => c.id));
assert.equal(catIds.size, 24, "category IDs must be unique");
assert.ok(catIds.has("best-picture"), "must include Best Picture");
assert.ok(catIds.has("best-casting"), "must include Best Casting");
assert.equal(ballot.getMaxPossiblePoints("weighted"), 42, "weighted max must be 42 pts");
assert.equal(ballot.getMaxPossiblePoints("equal"), 24, "equal max must be 24 pts");

// 2. Honesty guardrail: blank template has ZERO pre-filled nominees
const blank = ballot.createBlankBallotState();
assert.equal(blank.isFictionalDemo, false, "blank template must not be demo mode");
for (const cat of ballot.BALLOT_CATEGORIES) {
  const slots = blank.nominees[cat.id];
  assert.ok(Array.isArray(slots) && slots.length === cat.defaultSlots, `${cat.id} slot count mismatch`);
  assert.ok(
    slots.every((s) => s === ""),
    `blank template must NOT pre-fill nominees in ${cat.id}`,
  );
}
assert.equal(Object.keys(blank.winners).length, 0, "blank template must have 0 pre-filled winners");

// 3. Fictional Sample Demo integrity & zero real-nominee impersonation
const demo = ballot.createFictionalDemoState();
assert.equal(demo.isFictionalDemo, true, "demo state must set isFictionalDemo=true");
assert.ok(demo.partyTitle.toLowerCase().includes("demo"), "demo title must explicitly indicate demo");
assert.ok(demo.players.length >= 3, "demo should include at least 3 friends for scoreboard preview");
const YMYL_FORBIDDEN =
  /\b(crypto|bitcoin|gambling|betting odds|sportsbook|wager|mortgage|tax refund|diagnosis|popunder)\b/i;

for (const cat of ballot.BALLOT_CATEGORIES) {
  const list = demo.nominees[cat.id];
  assert.ok(Array.isArray(list) && list.length >= 5, `demo ${cat.id} must have >=5 fictional slots`);
  assert.equal(new Set(list).size, list.length, `demo ${cat.id} nominees must be unique`);
  for (const item of list) {
    assert.ok(!YMYL_FORBIDDEN.test(item), `YMYL term found in demo ${cat.id}: ${item}`);
  }
}

// 4. Scoring engine, tiebreaker, and tie ranks
const customState = ballot.createBlankBallotState();
customState.scoringMode = "weighted";
customState.actualRuntimeMinutes = "210";
customState.winners = {
  "best-picture": "Film Alpha", // 3 pts
  "best-director": "Director One", // 3 pts
  "best-cinematography": "Film Beta", // 1 pt
};
customState.players = [
  {
    id: "a",
    name: "Alice",
    color: "#f5c451",
    picks: { "best-picture": "Film Alpha", "best-director": "Director One", "best-cinematography": "Film Beta" },
    tiebreakerMinutes: "205",
  },
  {
    id: "b",
    name: "Bob",
    color: "#00e5ff",
    picks: { "best-picture": "Film Alpha", "best-director": "Other" },
    tiebreakerMinutes: "212", // delta = 2
  },
  {
    id: "c",
    name: "Cara",
    color: "#ff4d8d",
    picks: { "best-picture": "Film Alpha", "best-director": "Other" },
    tiebreakerMinutes: "208", // delta = 2 (exact tie with Bob!)
  },
  {
    id: "d",
    name: "Dan",
    color: "#34d399",
    picks: { "best-picture": "Film Alpha" },
    tiebreakerMinutes: "230", // delta = 20 (loses tiebreaker to Bob & Cara)
  },
];

const board = ballot.computeLeaderboard(customState);
assert.equal(board[0].name, "Alice");
assert.equal(board[0].points, 7);
assert.equal(board[0].correctCount, 3);
assert.equal(board[0].accuracyPct, 100);
assert.equal(board[0].rank, 1);

assert.equal(board[1].name, "Bob");
assert.equal(board[1].points, 3);
assert.equal(board[1].rank, 2);
assert.equal(board[2].name, "Cara");
assert.equal(board[2].points, 3);
assert.equal(board[2].rank, 2, "tied points + correct + tiebreaker delta must share rank 2");
assert.equal(board[3].name, "Dan");
assert.equal(board[3].rank, 4, "player behind 2-way tie for #2 must be rank #4");

// Equal mode check
customState.scoringMode = "equal";
const equalBoard = ballot.computeLeaderboard(customState);
assert.equal(equalBoard[0].points, 3, "equal mode should score 1 pt per correct winner");
assert.equal(equalBoard[1].points, 1);
console.log("PASS 24 categories, blank honesty, fictional demo & weighted/equal leaderboard scoring");

// 5. URL hash encode/decode round-trip (both custom & demo)
customState.scoringMode = "weighted";
customState.nominees["best-picture"] = ["Film Alpha", "Film Beta", "", "", "", "", "", "", "", ""];
const hashCustom = ballot.encodeBallotPoolHash(customState);
const decodedCustom = ballot.decodeBallotPoolHash(`#pool=${hashCustom}`);
assert.ok(decodedCustom, "custom hash must decode cleanly");
assert.equal(decodedCustom.isFictionalDemo, false);
assert.equal(decodedCustom.nominees["best-picture"][0], "Film Alpha");
assert.equal(decodedCustom.winners["best-picture"], "Film Alpha");
assert.equal(decodedCustom.players.length, 4);
assert.equal(decodedCustom.players[0].picks["best-picture"], "Film Alpha");
assert.equal(decodedCustom.actualRuntimeMinutes, "210");

const hashDemo = ballot.encodeBallotPoolHash(demo);
const decodedDemo = ballot.decodeBallotPoolHash(`#pool=${hashDemo}`);
assert.ok(decodedDemo && decodedDemo.isFictionalDemo === true, "demo hash must preserve isFictionalDemo=true");
assert.equal(decodedDemo.players.length, demo.players.length);
assert.equal(ballot.decodeBallotPoolHash("#pool=corrupt!!!"), null, "corrupt hash must safely return null");

// 6. Plain-text formatter
const plain = ballot.formatBallotPlainText(blank, "p1");
assert.ok(plain.includes("2027 nominations pending — official nominees announced January 21, 2027"));
assert.ok(plain.includes("https://randomtopics.app/oscar-ballot"));
assert.ok(plain.includes("Not affiliated with"));
console.log("PASS URL hash codec round-trip & plain-text formatter");

// 7. Page metadata, compliance, trademark & wiring checks
const pageSrc = read("src/app/oscar-ballot/page.tsx");
const compSrc = read("src/components/generators/OscarBallotTool.tsx");
const dataSrc = read("src/data/oscarBallot.ts");
const cssSrc = read("src/app/globals.css");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /oscar-ballot/page.tsx");
const title = titleMatch[1];
assert.ok(title.length <= 58, `title too long (${title.length} > 58): ${title}`);
assert.ok(title.toLowerCase().includes("oscar ballot"), `title must include primary keyword: ${title}`);

const descMatch = pageSrc.match(/const DESCRIPTION =\s*"([^"]+)";/);
assert.ok(descMatch, "missing DESCRIPTION in /oscar-ballot/page.tsx");
const desc = descMatch[1];
assert.ok(desc.length >= 140 && desc.length <= 155, `description length ${desc.length} outside 140-155: ${desc}`);

assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD");
assert.ok(!/AggregateRating/i.test(pageSrc + compSrc + dataSrc), "must NEVER emit AggregateRating");
assert.ok(!YMYL_FORBIDDEN.test(pageSrc + compSrc), "must contain ZERO YMYL/betting/popunder terms");
assert.ok(
  dataSrc.includes("2027 nominations pending — official nominees announced January 21, 2027"),
  "must contain exact nomination pending notice",
);
assert.ok(
  dataSrc.includes("Academy of Motion Picture Arts and Sciences (AMPAS)"),
  "must contain AMPAS non-affiliation disclaimer",
);
assert.ok(
  !/oscar-statuette|academy-logo|ampas-logo/i.test(pageSrc + compSrc),
  "must NOT reference any official Oscar statuette or Academy trademark logo",
);
assert.ok(compSrc.includes("StarburstFilmEmblem"), "must use original geometric starburst/filmstrip SVG emblem");
assert.ok(compSrc.includes("const W = 1080;") && compSrc.includes("const H = 1350;"), "must export 1080x1350 Canvas PNG");
assert.ok(compSrc.includes("data-oscar-ballot-print"), "must include dedicated print sheet");
assert.ok(cssSrc.includes("[data-oscar-ballot-print]"), "globals.css must style [data-oscar-ballot-print]");

// Sitemap, i18n, Mediavine adPublicPaths, llms.txt, registry, relatedTools, nextCards
assert.ok(read("src/app/sitemap.ts").includes('"/oscar-ballot"'), "sitemap.ts missing /oscar-ballot");
assert.ok(read("src/i18n/config.ts").includes('"/oscar-ballot"'), "i18n EN_ONLY_PATHS missing /oscar-ballot");
assert.ok(read("src/data/adPublicPaths.json").includes('"/oscar-ballot"'), "adPublicPaths.json missing /oscar-ballot");
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/oscar-ballot"), "llms.txt missing /oscar-ballot");
assert.ok(read("src/data/generators/registry.ts").includes('"/oscar-ballot"'), "registry.ts missing /oscar-ballot");
assert.ok(read("src/data/relatedTools.ts").includes('"/oscar-ballot"'), "relatedTools.ts missing /oscar-ballot");
assert.ok(read("src/data/nextCards.ts").includes('"/oscar-ballot"'), "nextCards.ts missing /oscar-ballot");

// Safe inbound SSR links on uncooled hubs & untouched existing titles
assert.ok(read("src/app/page.tsx").includes('"/oscar-ballot"'), "homepage missing link to /oscar-ballot");
assert.ok(
  read("src/app/page.tsx").includes('const HOME_TITLE = "Random Topic Generator: Topic Randomizer (Pick a Topic)";'),
  "homepage TITLE must stay untouched",
);
assert.ok(read("src/app/bracket-maker/page.tsx").includes('"/oscar-ballot"'), "/bracket-maker missing link");
assert.ok(
  read("src/app/bracket-maker/page.tsx").includes('const TITLE = "Bracket Maker: Free Printable & Random Bracket Generator";'),
  "/bracket-maker TITLE must stay untouched",
);
assert.ok(
  read("src/app/random-celebrity-generator/page.tsx").includes('"/oscar-ballot"'),
  "/random-celebrity-generator missing link",
);
assert.ok(
  read("src/app/random-celebrity-generator/page.tsx").includes(
    'const TITLE = "Random Celebrity Generator: Free 160+ Famous People Picker";',
  ),
  "/random-celebrity-generator TITLE must stay untouched",
);
assert.ok(read("src/app/friends-wrapped/page.tsx").includes('"/oscar-ballot"'), "/friends-wrapped missing link");
assert.ok(
  read("src/app/friends-wrapped/page.tsx").includes(
    'const TITLE = "Friends Wrapped Ideas: Awards, Categories & Questions to Ask";',
  ),
  "/friends-wrapped TITLE must stay untouched",
);
assert.ok(read("src/app/my-9-shows/page.tsx").includes('"/oscar-ballot"'), "/my-9-shows missing link");
assert.ok(
  read("src/app/my-9-shows/page.tsx").includes(
    'const TITLE = "My 9 Shows Template — Make a 3×3 Grid of Your 9 Favorite TV Shows";',
  ),
  "/my-9-shows TITLE must stay untouched",
);

console.log(
  `PASS /oscar-ballot compliance, metadata (title=${title.length}c, desc=${desc.length}c), print PDF, 1080x1350 PNG, sitemap, llms.txt & safe SSR links`,
);
