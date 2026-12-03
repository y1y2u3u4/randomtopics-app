// 2026-12-03 G-28 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description <=152 chars:
//   - /topics/deep-philosophical-questions
//   - /character-name-generator
//   - /random-character-generator
//   - /topics/debate-topics-for-students
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { CHAR_FIRST, CHAR_LAST } = load("src/lib/generators/characters.ts");

const phil = SEO_ARTICLES.find((a) => a.slug === "deep-philosophical-questions");
assert.ok(phil, "missing deep-philosophical-questions in SEO_ARTICLES");
const philCount = phil.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(philCount, 50, `deep-philosophical-questions items=${philCount} must match 50`);

const debateStudents = SEO_ARTICLES.find((a) => a.slug === "debate-topics-for-students");
assert.ok(debateStudents, "missing debate-topics-for-students in SEO_ARTICLES");
const debateStudentsCount = debateStudents.sections.reduce((sum, s) => sum + s.items.length, 0);
assert.equal(debateStudentsCount, 75, `debate-topics-for-students items=${debateStudentsCount} must match 75`);

const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(topicsPageSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");

const charNameSrc = read("src/app/character-name-generator/page.tsx");
assert.match(charNameSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/character-name-generator: must use title.absolute");
const charNameTitleRaw = charNameSrc.match(/const TITLE = `([^`]+)`;/)?.[1];
const charNameDescRaw = charNameSrc.match(/const DESCRIPTION = `([^`]+)`;/)?.[1];
assert.ok(charNameTitleRaw && charNameDescRaw, "/character-name-generator: missing TITLE/DESCRIPTION template");
const charNameTitle = charNameTitleRaw.replace("${CHAR_FIRST.length}", String(CHAR_FIRST.length));
const charNameDesc = charNameDescRaw
  .replace("${CHAR_FIRST.length}", String(CHAR_FIRST.length))
  .replace("${CHAR_LAST.length}", String(CHAR_LAST.length));

const randCharSrc = read("src/app/random-character-generator/page.tsx");
assert.match(randCharSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-character-generator: must use title.absolute");
const randCharTitle = randCharSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const randCharDesc = randCharSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];

const pages = [
  {
    path: "/topics/deep-philosophical-questions",
    title: phil.metaTitle,
    description: phil.metaDescription,
    expectedTitle: "50 Deep Philosophical Questions to Make You Think (Free)",
    expectedDesc:
      "50 deep philosophical questions on consciousness, morality, free will, existence & meaning of life. Great for late-night talks, classes & journaling.",
    sitemapToken: "SEO_ARTICLES",
  },
  {
    path: "/character-name-generator",
    title: charNameTitle,
    description: charNameDesc,
    expectedTitle: `Character Name Generator: ${CHAR_FIRST.length}+ Names by Genre (Free)`,
    expectedDesc: `Free character name generator: ${CHAR_FIRST.length}+ first names & ${CHAR_LAST.length}+ surnames with meanings for fantasy, sci-fi, modern & historical stories. Filter by gender.`,
    sitemapToken: "character-name-generator",
  },
  {
    path: "/random-character-generator",
    title: randCharTitle,
    description: randCharDesc,
    expectedTitle: "Random Character Generator: Name, Traits & Secrets (Free)",
    expectedDesc:
      "Create a random character in one click: name, job, personality, look, motivation, secret, quirk & flaw for stories, OCs & D&D. 4 genres, free.",
    sitemapToken: "random-character-generator",
  },
  {
    path: "/topics/debate-topics-for-students",
    title: debateStudents.metaTitle,
    description: debateStudents.metaDescription,
    expectedTitle: "75 Best Debate Topics for Students in 2026 (Free List)",
    expectedDesc:
      "75 engaging debate topics for students across tech, politics, education & ethics. Balanced pro/con ideas for classroom debates & speech competitions.",
    sitemapToken: "SEO_ARTICLES",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(!p.title.includes("| RandomTopics"), `${p.path}: title must not contain "| RandomTopics"`);
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length} not in 50–58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-28 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc <=152 verified)");
