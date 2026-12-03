// 2026-12-04 G-35 EN Tier-1 CTR metadata regression:
// 4 high-impression English pages tightened to
// title <= 58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /weird-text-generator
//   - /wizard-name-generator
//   - /topics/this-or-that-questions
//   - /random-noun-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const textToolsSrc = read("src/data/textToolPages.tsx");
const weirdPageSrc = read("src/app/weird-text-generator/page.tsx");
assert.match(weirdPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/weird-text-generator: must use title.absolute");
const weirdBlock = textToolsSrc.match(
  /weird:\s*\{[\s\S]*?title:\s*"([^"]+)"[\s\S]*?description:\s*\n\s*"([^"]+)"/,
);
assert.ok(weirdBlock, "/weird-text-generator: missing title or description");
const [, weirdTitle, weirdDesc] = weirdBlock;

const wizardPageSrc = read("src/app/wizard-name-generator/page.tsx");
assert.match(wizardPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wizard-name-generator: must use title.absolute");
const wizardTitleRaw = wizardPageSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const wizardDescRaw = wizardPageSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(wizardTitleRaw && wizardDescRaw, "/wizard-name-generator: missing TITLE or DESCRIPTION");
const wizardTitle = wizardTitleRaw.replace("${WIZARD_NAMES.length}", "800");
const wizardDesc = wizardDescRaw
  .replace("${WIZARD_NAMES.length}", "800")
  .replace("${WIZARD_EPITHETS.length}", "50");

const seoSrc = read("src/data/seoContent.ts");
const totOverrideBlock = seoSrc.match(
  /a\.metaTitle\s*=\s*`([^`]+)`;[\s\S]*?a\.metaDescription\s*=\s*`([^`]+)`;/,
);
assert.ok(totOverrideBlock, "/topics/this-or-that-questions: missing dynamic metaTitle or metaDescription");
const totTitle = totOverrideBlock[1].replace("${total}", "207");
const totDesc = totOverrideBlock[2]
  .replace("${total}", "207")
  .replace("${a.sections.length}", "13");

const nounPageSrc = read("src/app/random-noun-generator/page.tsx");
assert.match(nounPageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-noun-generator: must use title.absolute");
const nounTitle = nounPageSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const nounDesc = nounPageSrc.match(/const DESCRIPTION =\s*\n\s*"([^"]+)";/)?.[1];
assert.ok(nounTitle && nounDesc, "/random-noun-generator: missing TITLE or DESCRIPTION");

const pages = [
  {
    path: "/weird-text-generator",
    title: weirdTitle,
    description: weirdDesc,
    expectedTitle: "Weird Text Generator — 15 Strange Fonts to Copy & Paste",
    expectedDesc:
      "Free weird text generator with 15 strange styles: runes, currency, upside down, backwards & aLtErNaTiNg caps. Preview all at once and tap to copy.",
    sitemapToken: "weird-text-generator",
  },
  {
    path: "/wizard-name-generator",
    title: wizardTitle,
    description: wizardDesc,
    expectedTitle: "Wizard Name Generator — 800 Free Mage Names & Meanings",
    expectedDesc:
      "Free wizard name generator with 800 mage, witch & sorcerer names, meanings & 50 epithets. Filter by 5 magic schools and gender — copy instantly.",
    sitemapToken: "wizard-name-generator",
  },
  {
    path: "/topics/this-or-that-questions",
    title: totTitle,
    description: totDesc,
    expectedTitle: "207 This or That Questions: Funny, Hard & For Couples",
    expectedDesc:
      "Explore 207 this or that questions across 13 categories: funny, hard, couples, kids, food & work. Browse the full list, draw at random, or print free.",
    sitemapToken: null,
  },
  {
    path: "/random-noun-generator",
    title: nounTitle,
    description: nounDesc,
    expectedTitle: "Random Noun Generator — 789 Free Nouns by Letter & Level",
    expectedDesc:
      "Free random noun generator with 789 common English nouns. Filter by level, word length, category or starting letter — draw 1–20 at once & copy fast.",
    sitemapToken: "random-noun-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(
    !p.title.includes("| RandomTopics") &&
      !p.title.includes("| Random Topics") &&
      !p.title.includes("| Random Topic Generator"),
    `${p.path}: title must not contain brand suffix`,
  );
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length >= 135 && p.description.length <= 152, `${p.path}: desc ${p.description.length} not in 135–152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  if (p.sitemapToken) {
    assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  }
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-35 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
