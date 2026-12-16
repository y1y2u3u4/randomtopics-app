// 2026-12-03 G-15 EN Tier-1 CTR metadata regression:
// 4 untouched high-impression, low-CTR English pages tightened to
// title <=58 chars (absolute, no template suffix) and description <=152 chars:
//   - /name-wheel
//   - /topics/random-questions-to-ask-friends
//   - /acronym-generator
//   - /fantasy-name-generator
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { WHEEL_TEMPLATES } = load("src/data/wheelTemplates.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? m[3];
};

const wheelPage = read("src/components/generators/WheelTemplatePage.tsx");
assert.match(wheelPage, /title:\s*\{\s*absolute:\s*t\.title\s*\}/, "/name-wheel: WheelTemplatePage must use title.absolute");

const topicPage = read("src/app/topics/[slug]/page.tsx");
assert.match(topicPage, /title:\s*\{\s*absolute:\s*seoTitle\(article\.metaTitle\)\s*\}/, "/topics/[slug]: must use title.absolute");

const nameWheel = WHEEL_TEMPLATES.find((w) => w.slug === "name-wheel");
assert.ok(nameWheel, "Missing name-wheel in WHEEL_TEMPLATES");

const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");

const acronymSrc = read("src/app/acronym-generator/page.tsx");
assert.match(acronymSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/acronym-generator: must use title.absolute");

const fantasySrc = read("src/app/fantasy-name-generator/page.tsx");
assert.match(fantasySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/fantasy-name-generator: must use title.absolute");

const pages = [
  {
    path: "/name-wheel",
    title: nameWheel.title,
    description: nameWheel.description,
    expectedTitle: "Name Wheel: Free Random Name Spinner (CSV & Share)",
    expectedDesc:
      "Spin a free name wheel to pick random names from any list. Import CSV, remove winners for no-repeat draws & share by link. Free, no signup.",
    inSitemap: "name-wheel",
  },
  {
    path: "/topics/random-questions-to-ask-friends",
    title: seoTitle(friendsArticle.metaTitle),
    description: friendsArticle.metaDescription,
    expectedTitle: "Random Questions to Ask Your Friends: 70 Funny + Picker",
    expectedDesc:
      "70 random questions to ask your friends — funny, deep, weird & this-or-that prompts with a 1-click picker & printable PDF for hangouts & texting. Free!",
    inSitemap: "SEO_ARTICLES",
  },
  {
    path: "/acronym-generator",
    title: extractConst(acronymSrc, "TITLE"),
    description: extractConst(acronymSrc, "DESCRIPTION"),
    expectedTitle: "Acronym & Backronym Generator: Instant Ideas (Free)",
    expectedDesc:
      "Free acronym & backronym generator: turn any phrase into an acronym or enter letters for 10 instant backronym ideas across themed lists. No signup.",
    inSitemap: "acronym-generator",
  },
  {
    path: "/fantasy-name-generator",
    title: extractConst(fantasySrc, "TITLE"),
    description: extractConst(fantasySrc, "DESCRIPTION"),
    expectedTitle: "Fantasy Name Generator: 1,000+ Elf, Dwarf & Orc Names",
    expectedDesc:
      "Generate 1,000+ fantasy names with surnames & meanings for elves, dwarves, orcs & more. Built for D&D characters and fantasy writing. Free, no signup.",
    inSitemap: "fantasy-name-generator",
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
  assert.ok(sitemap.includes(p.inSitemap), `${p.path}: missing ${p.inSitemap} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-15 EN CTR metadata regression (4 Tier-1 pages: title <=58, desc <=152 verified)");
