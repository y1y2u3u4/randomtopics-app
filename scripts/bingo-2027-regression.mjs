// Focused regression tests for /2027-bingo-card (Item #2217):
// 1. >=150 unique hand-crafted goals across all 7 categories
// 2. 3x3 / 4x4 / 5x5 grid building & customizable center FREE SPACE
// 3. Bingo line detection (rows, columns, diagonals, blackout)
// 4. Share-link encode/decode round-trip (strictly read-only, no editKey)
// 5. Blank template generation & shared goals comparison
// 6. SEO metadata, SoftwareApplication + FAQPage JSON-LD (zero AggregateRating),
//    sitemap, llms.txt, internal links, and untouched existing page titles/H1s.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");

const bingo = load("src/data/bingo2027.ts");

// 1. >=150 unique hand-crafted goals across 7 required categories
const expectedCats = [
  "health",
  "money",
  "travel",
  "reading",
  "relationships",
  "fun",
  "little-joys",
];
assert.deepEqual(
  bingo.GOAL_CATEGORIES.map((c) => c.id),
  expectedCats,
  "must have all 7 goal categories in order",
);
for (const cat of bingo.GOAL_CATEGORIES) {
  assert.ok(cat.goals.length >= 20, `${cat.id} should have >=20 goals, got ${cat.goals.length}`);
}
assert.ok(bingo.ALL_GOALS.length >= 150, `expected >=150 goals, got ${bingo.ALL_GOALS.length}`);
assert.equal(
  new Set(bingo.ALL_GOALS.map(norm)).size,
  bingo.ALL_GOALS.length,
  "all goals must be unique",
);
assert.ok(bingo.THEME_LIST.length === 4, "must define 4 aesthetic themes");
console.log(`PASS goals (${bingo.ALL_GOALS.length} unique across 7 categories) & 4 themes`);

// 2. 3x3 / 4x4 / 5x5 card building & customizable FREE SPACE
for (const size of [3, 4, 5]) {
  const rng = bingo.createSeededRng(12345 + size);
  const cells = bingo.buildBingoCells(size, "all", rng, "MY FREE SPOT");
  assert.equal(cells.length, size * size, `${size}x${size} must have ${size * size} cells`);
  const center = bingo.getCenterIndex(size);
  if (size === 3 || size === 5) {
    assert.equal(center, Math.floor((size * size) / 2));
    assert.equal(cells[center], "MY FREE SPOT", `${size}x${size} center free space must be customizable`);
  } else {
    assert.equal(center, -1, "4x4 has no center free space");
  }
  const blank = bingo.buildBlankCells(size, "FREE");
  assert.equal(blank.length, size * size);
  const nonFree = blank.filter((_, i) => i !== center);
  assert.ok(nonFree.every((x) => x === ""), "blank template non-free squares must be empty");
}
// Single-cell replacement returns a fresh goal not already on the card
const sample = bingo.buildBingoCells(5, "health", bingo.createSeededRng(99));
const replacement = bingo.pickReplacementGoal(sample, "health", bingo.createSeededRng(100));
assert.ok(!sample.includes(replacement), "reroll must pick a goal not already on the card");
console.log("PASS 3x3 / 4x4 / 5x5 card building, blank template & single-cell reroll");

// 3. Bingo line detection
assert.equal(bingo.detectBingoLines(5, new Set([0, 1, 2, 3, 4])).winningLines.length, 1, "5x5 top row");
assert.equal(bingo.detectBingoLines(5, new Set([0, 5, 10, 15, 20])).winningLines.length, 1, "5x5 first column");
assert.equal(bingo.detectBingoLines(5, new Set([0, 6, 12, 18, 24])).winningLines.length, 1, "5x5 main diagonal");
assert.equal(bingo.detectBingoLines(5, new Set([4, 8, 12, 16, 20])).winningLines.length, 1, "5x5 anti-diagonal");
assert.equal(bingo.detectBingoLines(3, new Set([0, 1, 2, 3, 4, 5, 6, 7, 8])).isBlackout, true, "3x3 blackout");
assert.equal(bingo.detectBingoLines(4, new Set([0, 5, 10, 15])).winningLines.length, 1, "4x4 diagonal");
assert.equal(bingo.detectBingoLines(5, new Set([0, 1, 2, 3])).winningLines.length, 0, "incomplete row not bingo");
console.log("PASS bingo line & blackout detection");

// 4. Share-link encode/decode (strictly read-only, no editKey)
const encoded = bingo.encodeSharedCard({
  title: "Alex's 2027 Bingo",
  owner: "Alex",
  size: 5,
  theme: "pastel-scrapbook",
  cells: sample,
  checked: [0, 6, 12, 18, 24],
  editKey: "SECRET_SHOULD_NOT_SERIALIZE",
});
assert.ok(!encoded.includes("SECRET"), "share payload must never leak editKey");
const decoded = bingo.decodeSharedCard(encoded);
assert.ok(decoded, "decoded snapshot should be valid");
assert.equal(decoded.t, "Alex's 2027 Bingo");
assert.equal(decoded.o, "Alex");
assert.equal(decoded.s, 5);
assert.equal(decoded.th, "pastel-scrapbook");
assert.deepEqual(decoded.k, [0, 6, 12, 18, 24]);
assert.equal("editKey" in decoded, false, "decoded snapshot must never include editKey");
assert.equal(bingo.decodeSharedCard("not-valid-base64!!!"), null, "corrupt share link safely returns null");
assert.equal(bingo.decodeSharedCard("a".repeat(20000)), null, "oversized share link safely returns null");

// 4b. Short share codes: goals travel as 3-char content hashes, only custom text travels as text.
assert.equal(new Set(bingo.ALL_GOALS.map(bingo.goalCode)).size, bingo.ALL_GOALS.length, "goal codes must be unique (reword the new goal if this fails)");
const fullCard = bingo.buildBingoCells(5, "all", bingo.createSeededRng(7));
const shortCode = bingo.encodeSharedCard({ title: "My 2027 Bingo", owner: "Alex", size: 5, theme: "cozy-paper", cells: fullCard, checked: [1, 24] });
assert.ok(shortCode.length <= 200, `share code should be <=200 chars, got ${shortCode.length}`);
assert.match(shortCode, /^[A-Za-z0-9_-]+$/, "share code must survive the #card= matcher");
assert.deepEqual(bingo.decodeSharedCard(shortCode).c, fullCard);
assert.deepEqual(bingo.decodeSharedCard(shortCode).k, [1, 24]);
const customCard = [...fullCard];
customCard[3] = "Visit \u5317\u4eac \ud83c\udf89 with \"Sam\"";
customCard[4] = "";
customCard[12] = "MY SPOT";
assert.deepEqual(
  bingo.decodeSharedCard(bingo.encodeSharedCard({ title: "T", size: 5, theme: "cozy-paper", cells: customCard, checked: [] })).c,
  customCard,
  "custom, empty and renamed free squares must round-trip",
);
// Links copied before the short format (v1, full text) must keep opening.
const v1 = Buffer.from(JSON.stringify({ v: 1, t: "Old link", s: 3, th: "cozy-paper", c: ["a", "b", "c", "d", "FREE SPACE", "f", "g", "h", "i"], k: [4] })).toString("base64url");
assert.deepEqual(bingo.decodeSharedCard(v1).c, ["a", "b", "c", "d", "FREE SPACE", "f", "g", "h", "i"]);
// A link already in the wild must decode forever, whatever order the goal list is in later.
const FROZEN = "eyJ2IjoyLCJ0IjoiTXkgMjAyNyBCaW5nbyIsIm8iOiJBbGV4IiwicyI6NSwidGgiOjAsImciOiJybXM4M293Nm1uZGwyd29xN28zaDl5NzhpbGx4NXp4Z24xOTBfX180MWM3Y3hsczA4MmxkNG53N2R1ZXJuajVyOGJyOHlkcG5rdW8iLCJrIjpbMTJdfQ";
assert.ok(bingo.decodeSharedCard(FROZEN)?.c.every((x) => x.length > 0), "published short links must keep resolving every goal");
const compSrc = read("src/components/generators/Bingo2027Card.tsx");
for (const e of ["bingo2027_friend_open", "bingo2027_friend_start"]) assert.ok(compSrc.includes(e), `missing ${e} event`);
assert.ok(compSrc.includes("Send my card back"), "compare view must offer sending your own card back");
assert.ok(compSrc.includes("before:pt-[100%]") && !compSrc.includes("group relative aspect-square"), "squares must grow with long goals instead of clipping them");
console.log(`PASS short share codes (${shortCode.length} chars), old links still open, friend funnel events`);

// Shared goal matching for side-by-side compare
const overlap = bingo.findSharedGoals(sample, [sample[0], sample[1], "Unique goal", "FREE SPACE"]);
assert.equal(overlap.length, 2, "should match 2 non-free shared goals");
console.log("PASS share-link read-only encode/decode & side-by-side goal overlap");

// 5. Page SEO metadata & JSON-LD checks
const pageSrc = read("src/app/2027-bingo-card/page.tsx");
const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /2027-bingo-card/page.tsx");
const title = titleMatch[1];
assert.ok(title.length <= 62, `title too long (${title.length}): ${title}`);
for (const term of ["2027 bingo card", "template", "new year", "goals", "ideas"]) {
  assert.ok(title.toLowerCase().includes(term), `title missing term "${term}": ${title}`);
}
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(!pageSrc.includes("AggregateRating"), "must not emit fake AggregateRating");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD via GeneratorPageShell");
console.log(`PASS /2027-bingo-card metadata (${title.length} chars: "${title}")`);

// 6. Sitemap, llms.txt, internal links & untouched existing titles
assert.ok(read("src/app/sitemap.ts").includes('"/2027-bingo-card"'), "sitemap missing /2027-bingo-card");
assert.ok(read("src/i18n/config.ts").includes('"/2027-bingo-card"'), "i18n EN_ONLY missing /2027-bingo-card");
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/2027-bingo-card"), "llms.txt missing /2027-bingo-card");

const bingoGenSrc = read("src/app/bingo-card-generator/page.tsx");
assert.ok(bingoGenSrc.includes('"/2027-bingo-card"'), "/bingo-card-generator missing link to /2027-bingo-card");
assert.ok(
  bingoGenSrc.includes('const TITLE = "Bingo Card Generator — Free Bingo Maker, Printable Cards & Caller";'),
  "/bingo-card-generator TITLE must stay untouched",
);

const resGenSrc = read("src/app/new-years-resolution-generator/page.tsx");
assert.ok(resGenSrc.includes('"/2027-bingo-card"'), "/new-years-resolution-generator missing link to /2027-bingo-card");
assert.ok(
  resGenSrc.includes('const TITLE = "New Year\'s Resolution Generator: Random Ideas for 2027 (+ Funny)";'),
  "/new-years-resolution-generator TITLE must stay untouched",
);

const nyTriviaSrc = read("src/app/trivia-questions/new-year/page.tsx");
assert.ok(nyTriviaSrc.includes('"/2027-bingo-card"'), "/trivia-questions/new-year missing link to /2027-bingo-card");
assert.ok(
  nyTriviaSrc.includes('const TITLE = "New Year\'s Eve Trivia Questions & Answers (2026–2027)";'),
  "/trivia-questions/new-year TITLE must stay untouched",
);

assert.ok(
  read("src/data/seasonalQotd.ts").includes('href: "/2027-bingo-card"'),
  "/question-of-the-day/new-year missing link to /2027-bingo-card",
);
assert.ok(
  read("src/data/wouldYouRatherCollections.ts").includes('href: "/2027-bingo-card"'),
  "/would-you-rather/new-year missing link to /2027-bingo-card",
);

console.log("PASS sitemap, llms.txt, internal links & existing page titles untouched");
