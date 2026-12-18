// 2026-12-03 G-11 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /number-randomizer
//   - /random-city-generator
//   - /topics/two-truths-and-a-lie-ideas
//   - /woman-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const extractTopicArticleMeta = (slug) => {
  const pageSrc = read("src/app/topics/[slug]/page.tsx");
  assert.match(pageSrc, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug] must use title.absolute");
  const content = read("src/data/seoContent.ts");
  const idx = content.indexOf(`slug: "${slug}"`);
  assert.ok(idx !== -1, `Missing slug "${slug}" in src/data/seoContent.ts`);
  const slice = content.slice(idx, idx + 800);
  const title = slice.match(/metaTitle:\s*"([^"]+)"/)?.[1];
  const description = slice.match(/metaDescription:\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title, `Missing metaTitle for ${slug}`);
  assert.ok(description, `Missing metaDescription for ${slug}`);
  return { title, description };
};

const pages = [
  {
    path: "/number-randomizer",
    pageFile: "src/app/number-randomizer/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "META_DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "Pick a Number 1–10 or Any Range — Free RNG (No Signup)",
    expectedDesc:
      "Pick a number instantly in one click! Free online number randomizer for 1–10, 1–100, dice, or any custom range with no repeats. Try now—no signup.",
    inSitemap: "number-randomizer",
  },
  {
    path: "/random-city-generator",
    pageFile: "src/app/random-city-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "Random City Generator: Real Cities in 176 Countries",
    expectedDesc:
      "Generate a random real city from 176 countries. Filter by continent, country, or capitals only, and draw up to 20 at once. Free, no signup.",
    inSitemap: "random-city-generator",
  },
  {
    path: "/topics/two-truths-and-a-lie-ideas",
    pageFile: "src/app/topics/[slug]/page.tsx",
    getMeta: () => extractTopicArticleMeta("two-truths-and-a-lie-ideas"),
    absoluteRe: /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/,
    expectedTitle: "120 Two Truths and a Lie Ideas for Work & Friends (Free)",
    expectedDesc:
      "Browse 120 funny and clever Two Truths and a Lie ideas for work, school, and parties. Pick a category, build your round, and copy fast. Free.",
    inSitemap: "SEO_ARTICLES",
  },
  {
    path: "/woman-name-generator",
    pageFile: "src/app/woman-name-generator/page.tsx",
    getMeta: (src) => ({
      title: extractConst(src, "TITLE"),
      description: extractConst(src, "DESCRIPTION"),
    }),
    absoluteRe: /title:\s*\{\s*absolute:\s*TITLE\s*\}/,
    expectedTitle: "Random Girl Name Generator: 237 Woman Names (Free 1-Click)",
    expectedDesc:
      "Free random girl name generator: draw 1–20 from 237 real female & woman names across 15 cultures with meanings, surnames & 1-click copy. No login.",
    inSitemap: "woman-name-generator",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  const src = read(p.pageFile);
  assert.match(src, p.absoluteRe, `${p.path}: must use title.absolute to avoid root template truncation`);
  const { title, description } = p.getMeta(src);
  assert.equal(title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(title.length > 0 && title.length <= 58, `${p.path}: title ${title.length}/58: ${title}`);
  assert.ok(description.length > 0 && description.length <= 152, `${p.path}: desc ${description.length}/152: ${description}`);
  const key = title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${title}"`);
  seenTitles.add(key);
  assert.ok(sitemap.includes(p.inSitemap), `${p.path}: missing from src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${title.length}/58 desc=${description.length}/152`);
}

console.log("PASS G-11 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
