// 2026-12-03 G-24 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /random-date-generator
//   - /topics/debate-topics-for-beginners
//   - /topics/conversation-topics-for-teens
//   - /charades/kids
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { KIDS_CHARADES_WORDS, KIDS_CHARADES_CATEGORIES } = load("src/data/charadesKids.ts");

const kidsWordCount = String(KIDS_CHARADES_WORDS.length);
const kidsCatCount = String(KIDS_CHARADES_CATEGORIES.length);

const dateSrc = read("src/app/random-date-generator/page.tsx");
assert.match(dateSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-date-generator: must use title.absolute");
const dateTitle = dateSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const dateDesc = dateSrc.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];

const topicPageSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(topicPageSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");

const debateBeg = SEO_ARTICLES.find((a) => a.slug === "debate-topics-for-beginners");
assert.ok(debateBeg, "missing debate-topics-for-beginners in SEO_ARTICLES");
assert.ok(!debateBeg.metaTitle.includes("| RandomTopics"), "/topics/debate-topics-for-beginners: must remove | RandomTopics suffix");

const teensConv = SEO_ARTICLES.find((a) => a.slug === "conversation-topics-for-teens");
assert.ok(teensConv, "missing conversation-topics-for-teens in SEO_ARTICLES");
assert.ok(!teensConv.metaTitle.includes("| RandomTopics"), "/topics/conversation-topics-for-teens: must remove | RandomTopics suffix");

const kidsSrc = read("src/app/charades/kids/page.tsx");
assert.match(kidsSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/charades/kids: must use title.absolute");
const kidsTitle = kidsSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", kidsWordCount);
const kidsDesc = kidsSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${COUNT}", kidsWordCount)
  ?.replace("${KIDS_CHARADES_CATEGORIES.length}", kidsCatCount);

const pages = [
  {
    path: "/random-date-generator",
    title: dateTitle,
    description: dateDesc,
    expectedTitle: "Random Date Generator: Pick 1–100 Dates, Any Range (Free)",
    expectedDesc:
      "Free random date generator: pick 1–100 dates between any two dates (birthdays, QA, history). Skip weekends, no repeats, ISO/US/EU & CSV. No signup.",
    sitemapToken: "random-date-generator",
  },
  {
    path: "/topics/debate-topics-for-beginners",
    title: seoTitle(debateBeg.metaTitle),
    description: debateBeg.metaDescription,
    expectedTitle: "40 Easy Debate Topics for Beginners: Pros & Cons (Free)",
    expectedDesc:
      "40 easy debate topics for beginners with clear pros & cons. Great for new debaters, ESL students & classroom practice. Free printable list, no login.",
    sitemapToken: "SEO_ARTICLES",
  },
  {
    path: "/topics/conversation-topics-for-teens",
    title: seoTitle(teensConv.metaTitle),
    description: teensConv.metaDescription,
    expectedTitle: "50 Fun Conversation Topics for Teens: Class & Friends",
    expectedDesc:
      "50 fun conversation topics for teens: social media, friendships, future goals & hypotheticals. Ready for class, youth groups & friends. Free, no login.",
    sitemapToken: "SEO_ARTICLES",
  },
  {
    path: "/charades/kids",
    title: kidsTitle,
    description: kidsDesc,
    expectedTitle: `Kids Charades Generator: ${kidsWordCount} Easy Words by Age (Free)`,
    expectedDesc: `Free kids charades generator: ${kidsWordCount} kid-safe words in ${kidsCatCount} categories for ages 3–5, 6–8 & 9–12. Includes timer, team scores & printable cards. No login.`,
    sitemapToken: "charades/kids",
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

console.log("PASS G-24 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
