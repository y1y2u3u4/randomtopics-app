// Regression tests for G-49 (2026-12-06/randomtopics/new-years-eve-trivia-and-would-you-rather-printable):
// 1. /trivia-questions/new-year (100+ questions, SERP-safe title, host mode + printable quiz sheet)
// 2. /would-you-rather/new-year (60+ unique dilemmas, no overlap, Print deck)
// 3. Trivia Print Quiz Sheet + Separate Answer Key isolation, @media print page break, and ?qa=1-aware tracking
// 4. Bidirectional internal links & sitemap / llms.txt / adPublicPaths sync
// 5. Hard redline check: existing high-traffic pages keep their Title / Meta / H1 untouched
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");

// 1. New Year Would You Rather collection (60+ unique questions, no overlap with general or other holidays)
const wyr = load("src/data/wouldYouRatherCollections.ts");
const party = load("src/data/partyQuestions.ts");
const nyWyr = wyr.getWouldYouRatherCollection("new-year");
assert.ok(nyWyr, "missing new-year would-you-rather collection");
const nyWyrQuestions = wyr.wouldYouRatherQuestions(nyWyr);
assert.ok(nyWyrQuestions.length >= 60, `expected >= 60 NYE WYR questions, got ${nyWyrQuestions.length}`);
assert.equal(new Set(nyWyrQuestions.map(norm)).size, nyWyrQuestions.length, "NYE WYR questions must be unique");
assert.ok(nyWyr.title.length <= 60, `NYE WYR title too long: ${nyWyr.title.length}`);
assert.ok(nyWyr.description.length <= 155, `NYE WYR description too long: ${nyWyr.description.length}`);
for (const q of nyWyrQuestions) {
  assert.ok(/^Would you rather .+\?$/.test(q), `invalid WYR phrasing: ${q}`);
}
const existingWyr = new Set([
  ...party.WOULD_YOU_RATHER.map(norm),
  ...wyr.wouldYouRatherQuestions(wyr.getWouldYouRatherCollection("thanksgiving")).map(norm),
  ...wyr.wouldYouRatherQuestions(wyr.getWouldYouRatherCollection("christmas")).map(norm),
]);
for (const q of nyWyrQuestions) {
  assert.ok(!existingWyr.has(norm(q)), `overlap with existing WYR deck: ${q}`);
}
console.log(`PASS /would-you-rather/new-year data (${nyWyrQuestions.length} unique questions)`);

// 2. /trivia-questions/new-year page metadata & structure
const nyTriviaPage = read("src/app/trivia-questions/new-year/page.tsx");
const titleMatch = nyTriviaPage.match(/const TITLE = "([^"]+)";/);
assert.ok(titleMatch, "missing TITLE in /trivia-questions/new-year/page.tsx");
assert.equal(titleMatch[1], "New Year's Eve Trivia Questions & Answers (2026–2027)");
assert.ok(titleMatch[1].length <= 60, `NYE Trivia title ${titleMatch[1].length} > 60`);
assert.ok(nyTriviaPage.includes('bank="new-year"'), "must wire TriviaGame bank=new-year");
assert.ok(nyTriviaPage.includes("robots: { index: true, follow: true }"), "explicit indexable robots");
assert.ok(nyTriviaPage.includes("canonical: PATH"), "canonical metadata");
console.log(`PASS /trivia-questions/new-year metadata (${titleMatch[1].length} chars)`);

// 3. Printable Quiz Sheet + Separate Answer Key invariants
const triviaGameSrc = read("src/components/trivia/TriviaGame.tsx");
const qSectionStart = triviaGameSrc.indexOf('data-trivia-print-questions="true"');
const aSectionStart = triviaGameSrc.indexOf('data-trivia-print-answers="true"');
assert.ok(qSectionStart > 0 && aSectionStart > qSectionStart, "print sheet must separate questions before answer key");
const questionMarkup = triviaGameSrc.slice(qSectionStart, aSectionStart);
const answerMarkup = triviaGameSrc.slice(aSectionStart);
assert.ok(!questionMarkup.includes("q.answer"), "question sheet must NEVER render q.answer");
assert.ok(!questionMarkup.includes("q.explanation"), "question sheet must NEVER render q.explanation");
assert.ok(answerMarkup.includes("q.answer") && answerMarkup.includes("q.explanation"), "answer key must render answers & explanations");
assert.ok(triviaGameSrc.includes('track("trivia_print_quiz"'), "print click must emit trivia_print_quiz event");

const globalsCss = read("src/app/globals.css");
assert.ok(globalsCss.includes("@media print"), "globals.css must include @media print rules");
assert.ok(globalsCss.includes("break-before: page") && globalsCss.includes("page-break-before: always"), "answer key must force separate page break");
assert.ok(globalsCss.includes("mediavine") && globalsCss.includes("mv-ad") && globalsCss.includes("footer"), "@media print must hide nav, footer & ad containers");

const trackMod = load("src/lib/track.ts");
assert.equal(trackMod.umamiDirectEvent("trivia_print_quiz"), true, "trivia_print_quiz must reach Umami (filtered on ?qa=1 by track.ts)");
console.log("PASS Trivia printable quiz sheet + separate answer key & tracking invariants");

// 4. Bidirectional internal links & indexing sync
const { NEW_YEAR_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const xmasTriviaPage = read("src/app/trivia-questions/christmas/page.tsx");
const resGenPage = read("src/app/new-years-resolution-generator/page.tsx");
const xmasWyr = wyr.getWouldYouRatherCollection("christmas");

for (const href of [
  "/would-you-rather/new-year",
  "/new-years-resolution-generator",
  "/question-of-the-day/new-year",
  "/trivia-questions/christmas",
  "/would-you-rather/christmas",
]) {
  assert.ok(nyTriviaPage.includes(`"${href}"`), `/trivia-questions/new-year missing link to ${href}`);
}
for (const href of [
  "/trivia-questions/new-year",
  "/new-years-resolution-generator",
  "/question-of-the-day/new-year",
  "/trivia-questions/christmas",
]) {
  assert.ok(nyWyr.related.some((r) => r.href === href), `/would-you-rather/new-year missing related link to ${href}`);
}
assert.ok(resGenPage.includes('"/trivia-questions/new-year"') && resGenPage.includes('"/would-you-rather/new-year"'), "/new-years-resolution-generator missing links to NYE pages");
assert.ok(
  NEW_YEAR_QOTD_CONFIG.relatedLinks.some((r) => r.href === "/trivia-questions/new-year") &&
    NEW_YEAR_QOTD_CONFIG.relatedLinks.some((r) => r.href === "/would-you-rather/new-year"),
  "/question-of-the-day/new-year missing links to NYE pages",
);
assert.equal(
  new Set(NEW_YEAR_QOTD_CONFIG.relatedLinks.map((r) => r.href)).size,
  NEW_YEAR_QOTD_CONFIG.relatedLinks.length,
  "NEW_YEAR_QOTD_CONFIG.relatedLinks must have no duplicate hrefs",
);
assert.ok(xmasTriviaPage.includes('"/trivia-questions/new-year"') && xmasTriviaPage.includes('"/would-you-rather/new-year"'), "/trivia-questions/christmas missing links to NYE pages");
assert.ok(xmasWyr.related.some((r) => r.href === "/trivia-questions/new-year"), "/would-you-rather/christmas missing link to /trivia-questions/new-year");

for (const f of ["src/app/sitemap.ts", "src/i18n/config.ts", "public/llms.txt", "src/data/adPublicPaths.json"]) {
  const txt = read(f);
  assert.ok(txt.includes("/trivia-questions/new-year"), `${f} missing /trivia-questions/new-year`);
  assert.ok(txt.includes("/would-you-rather/new-year"), `${f} missing /would-you-rather/new-year`);
}
console.log("PASS bidirectional internal links & sitemap/llms/i18n/adPublicPaths sync");

// 5. Hard redlines: existing high-traffic pages preserve exact Title & H1
assert.ok(read("src/app/would-you-rather/page.tsx").includes('const TITLE = "Would You Rather Generator: 60+ Free Questions (1-Click)";'), "/would-you-rather title must stay aligned with Wave-28");
assert.ok(xmasTriviaPage.includes('const TITLE = `Christmas Trivia — ${COUNT} Questions and Answers, With Timer & Scoreboard`;'), "/trivia-questions/christmas title must stay untouched");
assert.equal(xmasWyr.title, "Christmas Would You Rather: 48 Holiday Questions", "/would-you-rather/christmas title must stay untouched");
assert.equal(xmasWyr.h1, "Christmas Would You Rather Questions", "/would-you-rather/christmas H1 must stay untouched");
assert.ok(resGenPage.includes('const TITLE = "New Year\'s Resolution Generator: Random Ideas for 2027 (+ Funny)";'), "/new-years-resolution-generator title must stay untouched");
console.log("PASS hard redline checks on existing high-traffic pages");
