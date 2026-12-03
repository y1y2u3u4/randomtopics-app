// 2026-12-03 G-34 EN Tier-1 CTR metadata regression:
// 4 high-impression English pages tightened to
// title <= 58 chars (absolute, no template suffix) and description 135–152 chars:
//   - /topics/science-discussion-topics
//   - /dragon-name-generator
//   - /xbox-username-generator
//   - /categories
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const seoSrc = read("src/data/seoContent.ts");
const sciBlock = seoSrc.match(
  /slug:\s*"science-discussion-topics"[\s\S]*?metaTitle:\s*"([^"]+)"[\s\S]*?metaDescription:\s*\n\s*"([^"]+)"/,
);
assert.ok(sciBlock, "/topics/science-discussion-topics: missing metaTitle or metaDescription");
const [, sciTitle, sciDesc] = sciBlock;

const nameGenSrc = read("src/components/NameGeneratorPage.tsx");
assert.match(nameGenSrc, /title:\s*\{\s*absolute:\s*page\.title\s*\}/, "/dragon-name-generator: must use title.absolute");
const dragonBlock = nameGenSrc.match(
  /dragon:\s*\{\s*\n\s*name:\s*"Dragon Name Generator"[\s\S]*?title:\s*"([^"]+)"[\s\S]*?description:\s*"([^"]+)"/,
);
assert.ok(dragonBlock, "/dragon-name-generator: missing title or description");
const [, dragonTitle, dragonDesc] = dragonBlock;

const xboxSrc = read("src/app/xbox-username-generator/page.tsx");
assert.match(xboxSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/xbox-username-generator: must use title.absolute");
const xboxTitle = xboxSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const xboxDesc = xboxSrc.match(/const DESCRIPTION =\s*\n\s*"([^"]+)";/)?.[1];
assert.ok(xboxTitle && xboxDesc, "/xbox-username-generator: missing TITLE or DESCRIPTION");

const catSrc = read("src/app/categories/page.tsx");
const catTitle = catSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const catDesc = catSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(catTitle && catDesc, "/categories: missing title.absolute or description");

const pages = [
  {
    path: "/topics/science-discussion-topics",
    title: sciTitle,
    description: sciDesc,
    expectedTitle: "40 Science Discussion Topics for Classrooms & Debates",
    expectedDesc:
      "Explore 40 science discussion topics on space, biology, AI & climate — ideal for classrooms, science clubs & debates. Free list with instant picker.",
    sitemapToken: null,
  },
  {
    path: "/dragon-name-generator",
    title: dragonTitle,
    description: dragonDesc,
    expectedTitle: "Dragon Name Generator — 144 Free Names, Elements & Titles",
    expectedDesc:
      "Free dragon name generator with 144 names across Ember, Tide, Gale & Stone styles, pronunciation guides & optional titles. Save your shortlist online.",
    sitemapToken: "dragon-name-generator",
  },
  {
    path: "/xbox-username-generator",
    title: xboxTitle,
    description: xboxDesc,
    expectedTitle: "Xbox Username Generator — 1,266+ Gamertags (12-Char Rule)",
    expectedDesc:
      "Free Xbox username & gamertag generator: 1,266+ ideas built for the 12-character rule. Filter sweaty, funny, OG or chill with live character counts.",
    sitemapToken: "xbox-username-generator",
  },
  {
    path: "/categories",
    title: catTitle,
    description: catDesc,
    expectedTitle: "Browse Random Topics by 16 Categories — Free Directory",
    expectedDesc:
      "Browse free random topics across 16 categories: science, philosophy, psychology, history, tech & more. Pick any category for instant conversation ideas.",
    sitemapToken: "/categories",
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

console.log("PASS G-34 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc 135-152 verified)");
