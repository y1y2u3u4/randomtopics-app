// 2026-12-03 G-17 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /charades
//   - /topics/ethical-dilemma-questions
//   - /elf-name-generator
//   - /creepy-text-generator
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");
const charadesData = load("src/data/charades.ts");
const charadesCount = charadesData.CHARADES_WORDS.length;
const charadesCats = charadesData.CHARADES_CATEGORIES.length;

const charadesSrc = read("src/app/charades/page.tsx");
assert.match(charadesSrc, /title:\s*\{\s*absolute:\s*`[^`]+`\s*\}/, "/charades: must use title.absolute");
const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

const topicsSlugSrc = read("src/app/topics/[slug]/page.tsx");
assert.match(topicsSlugSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");
const seoContentSrc = read("src/data/seoContent.ts");
const ethicsBlock = seoContentSrc.slice(
  seoContentSrc.indexOf('slug: "ethical-dilemma-questions"'),
  seoContentSrc.indexOf('slug: "ethical-dilemma-questions"') + 600,
);
const ethicsTitle = ethicsBlock.match(/metaTitle:\s*"([^"]+)"/)?.[1];
const ethicsDesc = ethicsBlock.match(/metaDescription:\s*\n?\s*"([^"]+)"/)?.[1];

const elfData = load("src/lib/generators/elf.ts");
const elfFirstCount = elfData.ELF_FIRST.length;
const elfHouseCount = elfData.ELF_HOUSES.length;
const elfSrc = read("src/app/elf-name-generator/page.tsx");
assert.match(elfSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/elf-name-generator: must use title.absolute");
const elfTitle = (elfSrc.match(/const TITLE =\s*["`]([^"`]+)["`];/)?.[1] ?? "")
  .replaceAll("${ELF_FIRST.length}", String(elfFirstCount))
  .replaceAll("${ELF_HOUSES.length}", String(elfHouseCount));
const elfDesc = (elfSrc.match(/const DESCRIPTION =\s*\n?\s*["`]([^"`]+)["`];/)?.[1] ?? "")
  .replaceAll("${ELF_FIRST.length}", String(elfFirstCount))
  .replaceAll("${ELF_HOUSES.length}", String(elfHouseCount));

const creepyPageSrc = read("src/app/creepy-text-generator/page.tsx");
assert.match(creepyPageSrc, /title:\s*\{\s*absolute:\s*P\.title\s*\}/, "/creepy-text-generator: must use title.absolute");
const textToolsSrc = read("src/data/textToolPages.tsx");
const creepyBlock = textToolsSrc.slice(
  textToolsSrc.indexOf("creepy: {"),
  textToolsSrc.indexOf("creepy: {") + 700,
);
const creepyTitle = creepyBlock.match(/title:\s*"([^"]+)"/)?.[1];
const creepyDesc = creepyBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const pages = [
  {
    path: "/charades",
    title: charadesTitle,
    description: charadesDesc,
    expectedTitle: `Charades Generator: ${charadesCount} Free Words, Timer & Printable, No Sign-Up`,
    expectedDesc: `Instant free charades generator: ${charadesCount} actable words in ${charadesCats} categories (kids & adults) with hide-word timer, team scores & printable cards. No login.`,
    sitemapToken: "charades",
  },
  {
    path: "/topics/ethical-dilemma-questions",
    title: ethicsTitle,
    description: ethicsDesc,
    expectedTitle: "Ethical Dilemma Questions: 66 Moral Dilemmas to Discuss",
    expectedDesc:
      "Explore 66 ethical dilemma questions and moral scenarios on AI, work, medicine & life. Great for classrooms, debates & parties. Free, no signup.",
    sitemapToken: "SEO_ARTICLES",
  },
  {
    path: "/elf-name-generator",
    title: elfTitle,
    description: elfDesc,
    expectedTitle: `Elf Name Generator: ${elfFirstCount} High, Dark & Wood Elf (1-Click)`,
    expectedDesc: `Free 1-click elf name generator: ${elfFirstCount} fantasy elf names & ${elfHouseCount} houses (high, dark/drow, wood & sea elf) with meanings & instant copy. No login.`,
    sitemapToken: "elf-name-generator",
  },
  {
    path: "/creepy-text-generator",
    title: creepyTitle,
    description: creepyDesc,
    expectedTitle: "Creepy Text Generator: Copy & Paste Scary Fonts (Free)",
    expectedDesc:
      "Generate creepy, Zalgo & glitch fonts in one click. Copy and paste scary text styles for social bios, usernames & horror posts. Free, no signup.",
    sitemapToken: "creepy-text-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(titleLength(p.title) > 0 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-17 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
