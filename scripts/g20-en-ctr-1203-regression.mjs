// 2026-12-03 G-20 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, truncated English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /incorrect-quote-generator
//   - /random-food-generator
//   - /funny
//   - /topics/funny-conversation-topics
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { QUOTES } = load("src/lib/generators/incorrectQuotes.ts");
const { FOODS, CUISINES } = load("src/lib/generators/foods.ts");
const { topics } = load("src/data/topics.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");

const quotesCount = String(QUOTES.length);
const foodsCount = String(FOODS.length);
const cuisinesCount = String(Object.keys(CUISINES).length);
const funnyCount = String(topics.filter((t) => t.category === "weird-fun").length);

const iqSrc = read("src/app/incorrect-quote-generator/page.tsx");
assert.match(iqSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/incorrect-quote-generator: must use title.absolute");
const iqTitle = iqSrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1]?.replace("${QUOTES.length}", quotesCount);
const iqDesc = iqSrc.match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]?.replace("${QUOTES.length}", quotesCount);

const foodSrc = read("src/app/random-food-generator/page.tsx");
assert.match(foodSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-food-generator: must use title.absolute");
const foodTitle = (foodSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1] ?? foodSrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1])?.replace("${FOODS.length}", foodsCount);
const foodDesc = foodSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${FOODS.length}", foodsCount)
  ?.replace("${Object.keys(CUISINES).length}", cuisinesCount);

const funnySrc = read("src/app/funny/page.tsx");
assert.match(funnySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/funny: must use title.absolute");
const funnyTitle = funnySrc.match(/const TITLE =\s*`([^`]+)`;/)?.[1]?.replace("${FUNNY_TOPICS.length}", funnyCount);
const funnyDesc = funnySrc.match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]?.replace("${FUNNY_TOPICS.length}", funnyCount);

const topicPageSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(
  topicPageSrc,
  /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/,
  "/topics/[slug]: must use title.absolute",
);
const funnyArticle = SEO_ARTICLES.find((a) => a.slug === "funny-conversation-topics");
assert.ok(funnyArticle, "/topics/funny-conversation-topics: missing in SEO_ARTICLES");

const pages = [
  {
    path: "/incorrect-quote-generator",
    title: iqTitle,
    description: iqDesc,
    expectedTitle: `Incorrect Quote Generator: ${quotesCount} Funny Quotes (Free)`,
    expectedDesc: `Generate funny incorrect quotes for 1–6 character names from ${quotesCount} original templates in chaotic, wholesome & sarcastic moods. Copy or reroll. Free.`,
    sitemapToken: "incorrect-quote-generator",
  },
  {
    path: "/random-food-generator",
    title: foodTitle,
    description: foodDesc,
    expectedTitle: `What Should I Eat? Random Food Generator: ${foodsCount} Dinner Ideas`,
    expectedDesc: `What should I eat tonight? 1-click random food generator picks dinner, lunch & meals from ${foodsCount} dishes (${cuisinesCount} cuisines) + diet filters. Free, no login.`,
    sitemapToken: "random-food-generator",
  },
  {
    path: "/funny",
    title: funnyTitle,
    description: funnyDesc,
    expectedTitle: `Funny Topic Generator: ${funnyCount} Hilarious Questions (Free)`,
    expectedDesc: `One click for a funny, weird or bizarre random topic that makes everyone laugh. All ${funnyCount} hilarious questions to copy or print for parties & groups. Free.`,
    sitemapToken: '"/funny"',
  },
  {
    path: "/topics/funny-conversation-topics",
    title: seoTitle(funnyArticle.metaTitle),
    description: funnyArticle.metaDescription,
    expectedTitle: "65 Funny Conversation Topics for Parties & Friends (Free)",
    expectedDesc:
      "65 funny conversation topics for parties, dates & friend groups. Absurd hypotheticals, relatable humor & icebreakers to spark instant laughs. Free.",
    sitemapToken: "SEO_ARTICLES",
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

console.log("PASS G-20 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
