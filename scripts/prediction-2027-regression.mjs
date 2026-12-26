// Focused regression tests for /2027-prediction-generator:
// 1. 180 unique hand-crafted non-YMYL predictions across 5 categories + Mixed
// 2. Single (1) & list (3/5/10) drawing with no repeats and balanced Mixed distribution
// 3. Single-slot replacement never duplicates existing items
// 4. Capsule share-link encode/decode round-trip + malformed/oversized guards
// 5. Plain-text copy formatter includes randomtopics.app/2027-prediction-generator attribution
// 6. SEO metadata, SoftwareApplication + FAQPage JSON-LD (0 AggregateRating),
//    sitemap, adPublicPaths, i18n EN_ONLY, llms.txt, safe SSR bidirectional links,
//    and untouched cooldown/locked pages.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");

const pred = load("src/data/predictions2027.ts");

// 1. Category coverage, uniqueness, and strict non-YMYL content check
const expectedCats = ["personal", "career", "fun", "friends", "travel"];
assert.deepEqual(
  pred.PREDICTION_CATEGORIES.map((c) => c.id),
  expectedCats,
  "must have all 5 prediction categories in order",
);
assert.deepEqual(
  pred.CATEGORY_FILTERS,
  ["mixed", ...expectedCats],
  "CATEGORY_FILTERS must include mixed + 5 categories",
);
for (const cat of pred.PREDICTION_CATEGORIES) {
  assert.ok(cat.predictions.length >= 30, `${cat.id} should have >=30 predictions, got ${cat.predictions.length}`);
}
assert.ok(pred.ALL_PREDICTIONS.length >= 180, `expected >=180 predictions, got ${pred.ALL_PREDICTIONS.length}`);
assert.equal(
  new Set(pred.ALL_PREDICTIONS.map((p) => norm(p.text))).size,
  pred.ALL_PREDICTIONS.length,
  "all predictions must be unique",
);

const YMYL_FORBIDDEN = /\b(crypto|bitcoin|stock market|stocks|invest|recession|mortgage|diagnosis|prescrip|cancer|election|president|senate|congress|warfare|popunder)\b/i;
for (const item of pred.ALL_PREDICTIONS) {
  assert.ok(!YMYL_FORBIDDEN.test(item.text), `YMYL term found in prediction "${item.text}"`);
}
assert.equal(pred.CARD_THEME_LIST.length, 3, "must define 3 high-contrast card themes");
console.log(`PASS bank (${pred.ALL_PREDICTIONS.length} unique non-YMYL predictions across 5 categories + Mixed)`);

// 2. Drawing 1, 3, 5, 10 without duplicates & balanced Mixed coverage
for (const count of [1, 3, 5, 10]) {
  const mixed = pred.drawPredictions("mixed", count, [], pred.createSeededRng(2027 + count));
  assert.equal(mixed.length, count, `mixed draw should return ${count} items`);
  assert.equal(new Set(mixed.map((x) => norm(x.text))).size, count, `mixed ${count} must have no duplicates`);
  if (count === 5) {
    assert.equal(new Set(mixed.map((x) => x.category)).size, 5, "mixed 5 must cover all 5 categories");
  }
  for (const cat of expectedCats) {
    const singleCat = pred.drawPredictions(cat, count, [], pred.createSeededRng(900 + count));
    assert.equal(singleCat.length, count);
    assert.ok(singleCat.every((x) => x.category === cat), `category filter ${cat} must only return ${cat}`);
  }
}

// 3. Single-slot replacement avoids existing texts
const drawn5 = pred.drawPredictions("travel", 5, [], pred.createSeededRng(77));
const replacement = pred.pickReplacementPrediction(drawn5.map((x) => x.text), "travel", pred.createSeededRng(78));
assert.ok(!drawn5.some((x) => norm(x.text) === norm(replacement.text)), "replacement must not duplicate existing list");
console.log("PASS 1/3/5/10 draws, balanced Mixed mode & single-slot replacement");

// 4. Capsule share-link encode/decode round-trip & safety guards
const code = pred.encodePredictionCapsule({
  title: "NYE Crew 2027",
  owner: "Sam",
  category: "mixed",
  theme: "neon-arcade",
  sealedAt: "2026-12-27T00:00:00.000Z",
  items: drawn5,
});
assert.match(code, /^[A-Za-z0-9_-]+$/, "capsule code must be URL-safe base64url");
const decoded = pred.decodePredictionCapsule(code);
assert.ok(decoded, "decoded capsule should be valid");
assert.equal(decoded.t, "NYE Crew 2027");
assert.equal(decoded.o, "Sam");
assert.equal(decoded.c, "mixed");
assert.equal(decoded.th, "neon-arcade");
assert.equal(decoded.s, "2026-12-27T00:00:00.000Z");
assert.equal(decoded.p.length, 5);
assert.equal(decoded.p[0].text, drawn5[0].text);
assert.equal(pred.decodePredictionCapsule("not-valid!!!"), null, "corrupt capsule must return null");
assert.equal(pred.decodePredictionCapsule("a".repeat(8000)), null, "oversized capsule must return null");

// 5. Copy formatter & countdown
const copyText = pred.formatPredictionsCopyText({
  title: "My 2027 Predictions",
  owner: "Alex",
  items: drawn5.map((x) => x.text),
  sealedAt: "2026-12-27T00:00:00.000Z",
});
assert.ok(copyText.includes("https://randomtopics.app/2027-prediction-generator"), "copy text must include site URL");
assert.ok(copyText.includes("1. "), "copy text must number items");
assert.ok(pred.daysUntilEndOf2027(new Date("2026-12-27T00:00:00Z")) > 365, "days countdown should be > 365 in Dec 2026");
console.log("PASS capsule encode/decode, copy attribution & countdown");

// 6. Page metadata, JSON-LD, Canvas watermark, sitemap, llms.txt & bidirectional SSR links
const pageSrc = read("src/app/2027-prediction-generator/page.tsx");
const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /2027-prediction-generator/page.tsx");
const title = titleMatch[1];
assert.ok(title.length <= 60, `title too long (${title.length}): ${title}`);
assert.ok(title.toLowerCase().includes("2027 prediction generator"), `title must lead with primary keyword: ${title}`);
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "must emit FAQPage JSON-LD");
assert.ok(!pageSrc.includes("AggregateRating"), "must not emit AggregateRating");
assert.ok(pageSrc.includes('href="/2027-bingo-card"') || pageSrc.includes('href: "/2027-bingo-card"'), "must link to /2027-bingo-card");
assert.ok(pageSrc.includes('href="/new-years-resolution-generator"') || pageSrc.includes('href: "/new-years-resolution-generator"'), "must link to /new-years-resolution-generator");

const compSrc = read("src/components/generators/Prediction2027Generator.tsx");
assert.ok(compSrc.includes("randomtopics.app/2027-prediction-generator"), "Canvas PNG card must carry randomtopics.app watermark");
assert.ok(compSrc.includes("toDataURL(\"image/png\")"), "must export local Canvas PNG");

assert.ok(read("src/app/sitemap.ts").includes('"/2027-prediction-generator"'), "sitemap missing /2027-prediction-generator");
assert.ok(read("src/i18n/config.ts").includes('"/2027-prediction-generator"'), "i18n EN_ONLY missing /2027-prediction-generator");
assert.ok(read("src/data/adPublicPaths.json").includes('"/2027-prediction-generator"'), "adPublicPaths.json missing /2027-prediction-generator");
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/2027-prediction-generator"), "llms.txt missing /2027-prediction-generator");

// Reciprocal safe SSR links & untouched titles
const resGenSrc = read("src/app/new-years-resolution-generator/page.tsx");
assert.ok(resGenSrc.includes('"/2027-prediction-generator"'), "/new-years-resolution-generator missing link to /2027-prediction-generator");
assert.ok(
  resGenSrc.includes('const TITLE = "New Year\'s Resolution Generator: Random Ideas for 2027 (+ Funny)";'),
  "/new-years-resolution-generator TITLE must stay untouched",
);

const nyTriviaSrc = read("src/app/trivia-questions/new-year/page.tsx");
assert.ok(nyTriviaSrc.includes('"/2027-prediction-generator"'), "/trivia-questions/new-year missing link to /2027-prediction-generator");
assert.ok(
  nyTriviaSrc.includes('const TITLE = "New Year\'s Eve Trivia Questions & Answers (2026–2027)";'),
  "/trivia-questions/new-year TITLE must stay untouched",
);

assert.ok(read("src/app/page.tsx").includes('"/2027-prediction-generator"'), "homepage missing link to /2027-prediction-generator");
assert.ok(read("src/data/seasonalQotd.ts").includes('"/2027-prediction-generator"'), "/question-of-the-day/new-year missing link");
assert.ok(read("src/data/wouldYouRatherCollections.ts").includes('"/2027-prediction-generator"'), "/would-you-rather/new-year missing link");

console.log(`PASS /2027-prediction-generator metadata (${title.length}c), Canvas PNG, sitemap, llms.txt & safe SSR links`);
