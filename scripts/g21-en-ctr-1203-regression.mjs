// 2026-12-03 G-21 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, truncated English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /random-category-generator
//   - /pictionary-words
//   - /funny-question-of-the-day
//   - /dragonborn-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { CATEGORY_GROUPS, CATEGORY_ITEMS } = load("src/data/decks/categories.ts");
const { PICTIONARY_WORDS } = load("src/data/pictionary.ts");
const { FUNNY_QOTD_CONFIG } = load("src/data/premiumFunnyQotd.ts");
const { DRAGONBORN_CLANS, DRAGONBORN_NAMES } = load("src/lib/generators/dragonborn.ts");

const categoryCount = String(CATEGORY_ITEMS.length);
const groupCount = String(CATEGORY_GROUPS.length);
const pictionaryCount = String(PICTIONARY_WORDS.length);
const dragonbornNameCount = String(DRAGONBORN_NAMES.length);
const dragonbornClanCount = String(DRAGONBORN_CLANS.length);

const catSrc = read("src/app/random-category-generator/page.tsx");
assert.match(catSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/random-category-generator: must use title.absolute");
const catTitle = catSrc
  .match(/const title =\s*`([^`]+)`;/)?.[1]
  ?.replace("${CATEGORY_ITEMS.length}", categoryCount);
const catDesc = catSrc
  .match(/const description =\s*`([^`]+)`;/)?.[1]
  ?.replace("${CATEGORY_ITEMS.length}", categoryCount)
  ?.replace("${CATEGORY_GROUPS.length}", groupCount);

const picSrc = read("src/app/pictionary-words/page.tsx");
assert.match(picSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/pictionary-words: must use title.absolute");
const picTitle = picSrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1]?.replace("${TOTAL}", pictionaryCount);
const picDesc = picSrc.match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]?.replace("${TOTAL}", pictionaryCount);

const funnyQotdSrc = read("src/app/funny-question-of-the-day/page.tsx");
assert.match(
  funnyQotdSrc,
  /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/,
  "/funny-question-of-the-day: must use title.absolute",
);

const dbSrc = read("src/app/dragonborn-name-generator/page.tsx");
assert.match(dbSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/dragonborn-name-generator: must use title.absolute");
const dbTitle = dbSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${DRAGONBORN_NAMES.length}", dragonbornNameCount);
const dbDesc = dbSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${DRAGONBORN_NAMES.length}", dragonbornNameCount)
  ?.replace("${DRAGONBORN_CLANS.length}", dragonbornClanCount);

const pages = [
  {
    path: "/random-category-generator",
    title: catTitle,
    description: catDesc,
    expectedTitle: `Random Category Generator: ${categoryCount} Ideas + Letter (Free)`,
    expectedDesc: `Free random category generator with ${categoryCount} Scattergories categories in ${groupCount} groups & a letter roll. No repeats, kid-friendly & printable list.`,
    sitemapToken: "random-category-generator",
  },
  {
    path: "/pictionary-words",
    title: picTitle,
    description: picDesc,
    expectedTitle: `Pictionary Words: ${pictionaryCount} Easy to Hard + Picker (No Login)`,
    expectedDesc: `${pictionaryCount} free Pictionary words (easy, medium & hard) for kids & adults: animals, objects, actions & movies. 1-click picker, copy all or print PDF. No login.`,
    sitemapToken: "pictionary-words",
  },
  {
    path: "/funny-question-of-the-day",
    title: FUNNY_QOTD_CONFIG.metaTitle,
    description: FUNNY_QOTD_CONFIG.metaDescription,
    expectedTitle: "Funny Question of the Day: 100 Free Prompts + Generator",
    expectedDesc:
      "Need a funny question of the day? 100 clean daily funny prompts for work, kids, students & parties—1-click picker, copy & weekly plan. No login.",
    sitemapToken: "funny-question-of-the-day",
  },
  {
    path: "/dragonborn-name-generator",
    title: dbTitle,
    description: dbDesc,
    expectedTitle: `Dragonborn Name Generator: ${dragonbornNameCount} 5e Names & Clans (Free)`,
    expectedDesc: `Free D&D 5e dragonborn name generator: ${dragonbornNameCount} male, female & neutral names + ${dragonbornClanCount} clans with meanings. Filter chromatic, metallic or gem ancestry.`,
    sitemapToken: "dragonborn-name-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(p.title.length > 0 && p.title.length <= 58, `${p.path}: title ${p.title.length}/58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-21 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
