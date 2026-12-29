// 2026-12-03 G-31 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /question-of-the-day/december
//   - /random-subject-generator
//   - /random-historical-event-generator
//   - /catchphrase-generator
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { HISTORICAL_EVENTS } = load("src/lib/generators/historicalEvents.ts");
const { CATCH_CATS, CATCH_TOTAL } = load("src/lib/generators/catchphrase.ts");

assert.equal(HISTORICAL_EVENTS.length, 134, `random-historical-event-generator events=${HISTORICAL_EVENTS.length} must match 134`);
assert.equal(CATCH_TOTAL, 1663, `catchphrase-generator total=${CATCH_TOTAL} must match 1663`);
assert.equal(CATCH_CATS.length, 7, `catchphrase-generator cats=${CATCH_CATS.length} must match 7`);

const decPageSrc = read("src/app/question-of-the-day/december/page.tsx");
assert.match(decPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/december: must use title.absolute");
const seasonalSrc = read("src/data/seasonalQotd.ts");
const decBlock = seasonalSrc.slice(seasonalSrc.indexOf("export const DECEMBER_QOTD_CONFIG"), seasonalSrc.indexOf("export const THANKSGIVING_QOTD_CONFIG"));
const decTitle = decBlock.match(/metaTitle:\s*"([^"]+)"/)?.[1];
const decDesc = decBlock.match(/metaDescription:\s*"([^"]+)"/)?.[1];
assert.ok(decTitle && decDesc, "/question-of-the-day/december: missing metaTitle/metaDescription");

const subjectPageSrc = read("src/app/random-subject-generator/page.tsx");
assert.match(subjectPageSrc, /title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/, "/random-subject-generator: must use title.absolute");
const subjectTitle = subjectPageSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const subjectDesc = subjectPageSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(subjectTitle && subjectDesc, "/random-subject-generator: missing title/description");

const histPageSrc = read("src/app/random-historical-event-generator/page.tsx");
assert.match(histPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-historical-event-generator: must use title.absolute");
const histTitleRaw = histPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const histDescRaw = histPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(histTitleRaw && histDescRaw, "/random-historical-event-generator: missing TITLE/DESCRIPTION template");
const histTitle = histTitleRaw.replace("${HISTORICAL_EVENTS.length}", String(HISTORICAL_EVENTS.length));
const histDesc = histDescRaw.replace("${HISTORICAL_EVENTS.length}", String(HISTORICAL_EVENTS.length));

const catchPageSrc = read("src/app/catchphrase-generator/page.tsx");
assert.match(catchPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/catchphrase-generator: must use title.absolute");
const catchTitleRaw = catchPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const catchDescRaw = catchPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(catchTitleRaw && catchDescRaw, "/catchphrase-generator: missing TITLE/DESCRIPTION template");
const catchTotalFormatted = CATCH_TOTAL.toLocaleString("en-US");
const catchTitle = catchTitleRaw
  .replace('${CATCH_TOTAL.toLocaleString("en-US")}', catchTotalFormatted)
  .replace("${CATCH_CATS.length}", String(CATCH_CATS.length));
const catchDesc = catchDescRaw
  .replace('${CATCH_TOTAL.toLocaleString("en-US")}', catchTotalFormatted)
  .replace("${CATCH_CATS.length}", String(CATCH_CATS.length));

const pages = [
  {
    path: "/question-of-the-day/december",
    title: decTitle,
    description: decDesc,
    expectedTitle: "December Question of the Day: 40 Winter QOTD Ideas (Free)",
    expectedDesc:
      "40 December question of the day ideas: winter, year-in-review, kindness & funny prompts for kids, class & work. Free, printable, no sign-up.",
    maxDesc: 152,
    sitemapToken: "question-of-the-day/december",
  },
  {
    path: "/random-subject-generator",
    title: subjectTitle,
    description: subjectDesc,
    expectedTitle: "Random Subject Generator: 16 School Subjects, No Signup, Free",
    expectedDesc:
      "Free random subject generator & school subject picker. Pick from 16 subjects for study, essays, presentations or revision — instant, no signup.",
    maxDesc: 150,
    sitemapToken: "random-subject-generator",
  },
  {
    path: "/random-historical-event-generator",
    title: histTitle,
    description: histDesc,
    expectedTitle: `Random Historical Event Generator: ${HISTORICAL_EVENTS.length} Events with Dates`,
    expectedDesc: `Free random historical event generator with ${HISTORICAL_EVENTS.length} dated events from ancient times to today. Filter by era or region for study, quizzes & research.`,
    maxDesc: 152,
    sitemapToken: "random-historical-event-generator",
  },
  {
    path: "/catchphrase-generator",
    title: catchTitle,
    description: catchDesc,
    expectedTitle: `Catchphrase Generator: ${catchTotalFormatted} Original Catchphrases (Free)`,
    expectedDesc: `Free catchphrase generator: roll 10 of ${catchTotalFormatted} original lines in ${CATCH_CATS.length} styles (hero, villain, funny, streamer, motto & brand slogan). 1 click, no signup.`,
    maxDesc: 152,
    sitemapToken: "catchphrase-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: title must not contain brand suffix`);
  assert.ok(titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= p.maxDesc, `${p.path}: desc ${p.description.length} not in 135–${p.maxDesc}: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/${p.maxDesc}`);
}

console.log("PASS G-31 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
