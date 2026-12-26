// Focused regression tests for /new-year-trivia-generator:
// 1. 120 unique original non-YMYL questions across 4 categories (Traditions, History, World, Fun Facts)
//    and 3 difficulty levels (Easy, Medium, Hard), distinct from src/data/trivia/new-year.json
// 2. 1/5/10 draws with zero repeats within a deck cycle, clean recycle, and balanced Mixed draws
// 3. Deterministic 4-choice shuffling (answer + 3 unique distractors)
// 4. Plain-text copy formatter with randomtopics.app/new-year-trivia-generator attribution
// 5. SEO metadata (Title <= 58c, Meta 140-155c), SoftwareApplication + FAQPage JSON-LD (0 AggregateRating),
//    sitemap, adPublicPaths, i18n EN_ONLY, llms.txt, safe SSR bidirectional links, and untouched cooldown pages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");

const trivia = load("src/data/newYearTrivia.ts");
const existingNewYearDeck = JSON.parse(read("src/data/trivia/new-year.json"));

// 1. Bank integrity, category/difficulty balance, zero duplicates, zero YMYL, distinct from /trivia-questions/new-year
const expectedCats = ["traditions", "history", "world", "fun-facts"];
assert.deepEqual(
  trivia.NEW_YEAR_TRIVIA_CATEGORIES.map((c) => c.id),
  expectedCats,
  "must have all 4 categories in order",
);
assert.deepEqual(
  trivia.NEW_YEAR_TRIVIA_CATEGORY_FILTERS,
  ["mixed", ...expectedCats],
  "category filters must include mixed + 4 categories",
);
assert.ok(
  trivia.NEW_YEAR_TRIVIA_QUESTIONS.length >= 120,
  `expected >=120 questions, got ${trivia.NEW_YEAR_TRIVIA_QUESTIONS.length}`,
);

const seenQuestions = new Set();
const seenIds = new Set();
const existingStems = new Set(existingNewYearDeck.map((q) => norm(q.question)));
const YMYL_FORBIDDEN =
  /\b(crypto|bitcoin|stock market|mortgage|tax refund|invest|recession|diagnosis|prescrip|cancer|popunder)\b/i;

for (const q of trivia.NEW_YEAR_TRIVIA_QUESTIONS) {
  assert.ok(!seenIds.has(q.id), `duplicate question id: ${q.id}`);
  seenIds.add(q.id);
  const qNorm = norm(q.question);
  assert.ok(!seenQuestions.has(qNorm), `duplicate question text: ${q.question}`);
  seenQuestions.add(qNorm);
  assert.ok(!existingStems.has(qNorm), `question duplicates existing new-year.json: ${q.question}`);

  assert.equal(q.distractors.length, 3, `${q.id} must have 3 distractors`);
  const allOpts = [q.answer, ...q.distractors].map(norm);
  assert.equal(new Set(allOpts).size, 4, `${q.id} options must be 4 distinct strings`);
  assert.ok(q.explanation.length >= 20, `${q.id} missing concise explanation`);

  const blob = `${q.question} ${q.answer} ${q.explanation}`;
  assert.ok(!YMYL_FORBIDDEN.test(blob), `YMYL term found in ${q.id}: ${blob}`);
}

for (const cat of expectedCats) {
  const inCat = trivia.NEW_YEAR_TRIVIA_QUESTIONS.filter((q) => q.category === cat);
  assert.equal(inCat.length, 30, `category ${cat} should have 30 questions, got ${inCat.length}`);
  for (const diff of ["easy", "medium", "hard"]) {
    const inDiff = inCat.filter((q) => q.difficulty === diff);
    assert.equal(inDiff.length, 10, `${cat}/${diff} should have 10 questions, got ${inDiff.length}`);
  }
}
console.log(
  `PASS bank (${trivia.NEW_YEAR_TRIVIA_QUESTIONS.length} unique original non-YMYL questions across 4 categories × 3 difficulties)`,
);

// 2. Drawing 1, 5, 10 without duplicates, full-cycle non-repetition, balanced Mixed mode
for (const count of [1, 5, 10]) {
  const mixed = trivia.drawNewYearTrivia({
    category: "mixed",
    difficulty: "all",
    count,
    seenIds: [],
    rng: trivia.createSeededRng(2027 + count),
  });
  assert.equal(mixed.questions.length, count);
  assert.equal(new Set(mixed.questions.map((q) => q.id)).size, count, `mixed ${count} must have no duplicates`);
  if (count >= 5) {
    assert.equal(
      new Set(mixed.questions.map((q) => q.category)).size,
      4,
      `mixed ${count} must cover all 4 categories`,
    );
  }
  for (const cat of expectedCats) {
    const filtered = trivia.drawNewYearTrivia({
      category: cat,
      difficulty: "medium",
      count,
      seenIds: [],
      rng: trivia.createSeededRng(300 + count),
    });
    assert.equal(filtered.questions.length, count);
    assert.ok(filtered.questions.every((q) => q.category === cat && q.difficulty === "medium"));
  }
}

// Exhaust a 10-question filtered pool in two draws of 5 with 0 overlap, then verify clean recycle on draw 3
const rng = trivia.createSeededRng(4242);
const d1 = trivia.drawNewYearTrivia({ category: "traditions", difficulty: "easy", count: 5, seenIds: [], rng });
assert.equal(d1.recycled, false);
assert.equal(d1.remainingAfter, 5);
const d2 = trivia.drawNewYearTrivia({ category: "traditions", difficulty: "easy", count: 5, seenIds: d1.nextSeenIds, rng });
assert.equal(d2.recycled, false);
assert.equal(d2.remainingAfter, 0);
const combinedIds = new Set([...d1.questions.map((q) => q.id), ...d2.questions.map((q) => q.id)]);
assert.equal(combinedIds.size, 10, "two 5-question draws across 10-item pool must cover all 10 with 0 repeats");
const d3 = trivia.drawNewYearTrivia({ category: "traditions", difficulty: "easy", count: 5, seenIds: d2.nextSeenIds, rng });
assert.equal(d3.recycled, true, "draw after exhausting pool must recycle");
assert.equal(new Set(d3.questions.map((q) => q.id)).size, 5, "recycled draw must still have 0 internal duplicates");
console.log("PASS 1/5/10 draws, balanced Mixed mode, zero-repeat deck cycle & clean recycle");

// 3. Shuffled choices & copy formatter
const sampleQ = trivia.NEW_YEAR_TRIVIA_QUESTIONS[0];
const choices = trivia.getShuffledChoices(sampleQ, 0);
assert.equal(choices.length, 4);
assert.ok(choices.includes(sampleQ.answer), "shuffled choices must include correct answer");

const copyWithAnswers = trivia.formatTriviaCopyText({
  questions: d1.questions,
  includeAnswers: true,
});
assert.ok(copyWithAnswers.includes("https://randomtopics.app/new-year-trivia-generator"), "copy text must include site URL");
assert.ok(copyWithAnswers.includes("--- ANSWER KEY ---"), "copy with answers must include Answer Key section");

const copyNoAnswers = trivia.formatTriviaCopyText({
  questions: d1.questions,
  includeAnswers: false,
});
assert.ok(!copyNoAnswers.includes("--- ANSWER KEY ---"), "copy without answers must omit Answer Key");
console.log("PASS shuffled choices & plain-text copy formatters");

// 4. Page metadata, JSON-LD, print sheet hooks, sitemap, adPublicPaths, i18n, llms.txt, safe SSR links
const pageSrc = read("src/app/new-year-trivia-generator/page.tsx");
const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /new-year-trivia-generator/page.tsx");
const title = titleMatch[1];
assert.ok(title.length <= 58, `title too long (${title.length} > 58): ${title}`);
assert.ok(title.toLowerCase().includes("new year trivia generator"), `title must include primary keyword: ${title}`);

const descMatch = pageSrc.match(/const DESCRIPTION =\s*"([^"]+)";/);
assert.ok(descMatch, "missing DESCRIPTION in /new-year-trivia-generator/page.tsx");
const desc = descMatch[1];
assert.ok(desc.length >= 140 && desc.length <= 155, `description length ${desc.length} outside 140-155: ${desc}`);

assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD");
assert.ok(!pageSrc.includes("AggregateRating"), "must not emit AggregateRating");
assert.ok(pageSrc.includes('href: "/2027-prediction-generator"'), "must link to /2027-prediction-generator");
assert.ok(pageSrc.includes('href: "/2027-bingo-card"'), "must link to /2027-bingo-card");
assert.ok(pageSrc.includes('href: "/new-years-resolution-generator"'), "must link to /new-years-resolution-generator");

const compSrc = read("src/components/generators/NewYearTriviaGenerator.tsx");
assert.ok(compSrc.includes("data-trivia-print-sheet"), "must include dedicated print sheet");
assert.ok(compSrc.includes("data-trivia-print-answers"), "must isolate print Answer Key on separate page");
assert.ok(compSrc.includes("Team A"), "Party Host mode must include Team A vs Team B scoreboard");

assert.ok(read("src/app/sitemap.ts").includes('"/new-year-trivia-generator"'), "sitemap missing /new-year-trivia-generator");
assert.ok(read("src/i18n/config.ts").includes('"/new-year-trivia-generator"'), "i18n EN_ONLY missing /new-year-trivia-generator");
assert.ok(read("src/data/adPublicPaths.json").includes('"/new-year-trivia-generator"'), "adPublicPaths.json missing /new-year-trivia-generator");
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/new-year-trivia-generator"), "llms.txt missing /new-year-trivia-generator");

// Safe inbound SSR links & untouched existing page titles
const resGenSrc = read("src/app/new-years-resolution-generator/page.tsx");
assert.ok(resGenSrc.includes('"/new-year-trivia-generator"'), "/new-years-resolution-generator missing related link");
assert.ok(
  resGenSrc.includes('const TITLE = "New Year\'s Resolution Generator: Random Ideas for 2027 (+ Funny)";'),
  "/new-years-resolution-generator TITLE must stay untouched",
);

const nyTriviaSrc = read("src/app/trivia-questions/new-year/page.tsx");
assert.ok(nyTriviaSrc.includes('"/new-year-trivia-generator"'), "/trivia-questions/new-year missing related link");
assert.ok(
  nyTriviaSrc.includes('const TITLE = "New Year\'s Eve Trivia Questions & Answers (2026–2027)";'),
  "/trivia-questions/new-year TITLE must stay untouched",
);

const allTriviaSrc = read("src/app/trivia-questions/page.tsx");
assert.ok(allTriviaSrc.includes('"/new-year-trivia-generator"'), "/trivia-questions missing related link");

assert.ok(read("src/app/page.tsx").includes('"/new-year-trivia-generator"'), "homepage missing link to /new-year-trivia-generator");
assert.ok(read("src/data/seasonalQotd.ts").includes('"/new-year-trivia-generator"'), "/question-of-the-day/new-year missing link");
assert.ok(read("src/data/wouldYouRatherCollections.ts").includes('"/new-year-trivia-generator"'), "/would-you-rather/new-year missing link");

console.log(
  `PASS /new-year-trivia-generator metadata (title=${title.length}c, desc=${desc.length}c), print sheet, sitemap, llms.txt & safe SSR links`,
);
