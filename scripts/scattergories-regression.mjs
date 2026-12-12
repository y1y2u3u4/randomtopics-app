// Regression test for /scattergories-list-generator (G-52, Item #1015).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const data = load("src/data/scattergories.ts");
const lib = load("src/lib/scattergories.ts");

// 1. 20-sided classic die integrity
assert.equal(data.CLASSIC_20_DIE_LETTERS.length, 20, "Classic die must have exactly 20 letters");
assert.equal(data.FULL_26_LETTERS.length, 26, "Full alphabet must have 26 letters");
for (const excluded of ["Q", "U", "V", "X", "Y", "Z"]) {
  assert.ok(!data.CLASSIC_20_DIE_LETTERS.includes(excluded), `Classic 20-die must exclude ${excluded}`);
}

// 2. Deck integrity: 7 decks, >= 36 categories each, no duplicates within a deck
assert.equal(data.SCATTERGORIES_DECKS.length, 7, "Expected 7 themed decks");
for (const deck of data.SCATTERGORIES_DECKS) {
  assert.ok(deck.categories.length >= 36, `Deck ${deck.id} should have >= 36 categories, got ${deck.categories.length}`);
  const unique = new Set(deck.categories.map((c) => c.trim().toLowerCase()));
  assert.equal(unique.size, deck.categories.length, `Duplicate category in deck ${deck.id}`);
}
assert.ok(data.TOTAL_SCATTERGORIES_CATEGORIES >= 250, `Expected >= 250 total categories, got ${data.TOTAL_SCATTERGORIES_CATEGORIES}`);

// 3. Deterministic seeded drawCategories
const a = lib.drawCategories("classic", 12, 123456);
const b = lib.drawCategories("classic", 12, 123456);
assert.deepEqual(a, b, "Same seed must produce identical list");
assert.equal(a.length, 12);
assert.equal(new Set(a).size, 12, "Drawn categories must be unique");

const holiday18 = lib.drawCategories("holiday", 18, 99999);
assert.equal(holiday18.length, 18);
assert.equal(new Set(holiday18).size, 18);

const allMix = lib.drawCategories("all", 12, 77777);
assert.equal(allMix.length, 12);
assert.equal(new Set(allMix).size, 12);

// 4. No-repeat 20-sided die roller exhausts all 20 before resetting
let used = [];
const seen = new Set();
for (let i = 0; i < 20; i++) {
  const res = lib.rollDieLetter("20", used);
  assert.equal(res.bagReset, false, `Should not reset before 20th roll (step ${i})`);
  assert.ok(!seen.has(res.letter), `Duplicate letter ${res.letter} before bag exhaustion`);
  seen.add(res.letter);
  used = res.usedLetters;
}
assert.equal(seen.size, 20, "All 20 die letters must appear once before reset");
const resetRoll = lib.rollDieLetter("20", used);
assert.equal(resetRoll.bagReset, true, "21st roll should reset the bag");
assert.equal(resetRoll.usedLetters.length, 1);

// 5. Replacement category avoids duplicates
const replacement = lib.pickReplacementCategory("classic", a);
assert.ok(!a.includes(replacement), "Replacement category must not duplicate current card");

// 6. Share query & plain text formatting
const qs = lib.buildShareQuery({ deck: "holiday", count: 12, die: "20", letter: "M", seed: 424242 });
assert.ok(qs.includes("deck=holiday") && qs.includes("letter=M") && qs.includes("seed=424242"));
assert.equal(lib.formatTimer(180), "3:00");
assert.equal(lib.formatTimer(65), "1:05");
assert.equal(lib.formatTimer(0), "0:00");
const txt = lib.formatPlainTextList({ deckLabel: "Holiday", letter: "M", categories: a.slice(0, 6), timerSeconds: 180 });
assert.ok(txt.includes("Letter: M") && txt.includes("1. ") && txt.includes("6. "));

// 7. Page, sitemap, llms.txt, adPublicPaths & bidirectional links wiring
const pageSrc = readFileSync("src/app/scattergories-list-generator/page.tsx", "utf8");
assert.ok(pageSrc.includes("GeneratorPageShell"), "Page must use GeneratorPageShell for Mediavine mv-content & mv-article-body");
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(pageSrc.includes("faq={FAQ}"), "Page must wire FAQPage JSON-LD");
assert.ok(!/adsterra|popunder/i.test(pageSrc), "Page must never include Adsterra or Popunder");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)"/);
assert.ok(titleMatch && titleMatch[1].length <= 60, `Title should be <= 60 chars, got ${titleMatch?.[1]?.length}`);

const llms = readFileSync("public/llms.txt", "utf8");
assert.ok(llms.includes("https://randomtopics.app/scattergories-list-generator"), "llms.txt must list /scattergories-list-generator");

for (const backlinkFile of [
  "src/app/random-category-generator/page.tsx",
  "src/app/random-letter-generator/page.tsx",
  "src/app/random-word-generator/page.tsx",
  "src/app/pictionary-word-generator/page.tsx",
]) {
  const src = readFileSync(backlinkFile, "utf8");
  assert.ok(src.includes("/scattergories-list-generator"), `${backlinkFile} must link to /scattergories-list-generator`);
}

console.log(`PASS: scattergories regression (${data.TOTAL_SCATTERGORIES_CATEGORIES} prompts, ${data.SCATTERGORIES_DECKS.length} decks, 20-die, wiring)`);
