// 2026-12-03 G-25 EN Tier-1 CTR metadata regression:
// 4 zero-overlap high-impression English pages tightened to
// title 50–58 chars (absolute, no template suffix) and description <=152 chars:
//   - /random-name-generator
//   - /random-animal-generator
//   - /random-letter-generator
//   - /random-wheel
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = read("src/app/sitemap.ts");

const { WHEEL_TEMPLATES } = load("src/data/wheelTemplates.ts");
const { ANIMALS } = load("src/lib/generators/animals.ts");

assert.ok(ANIMALS.length >= 380, `ANIMALS.length=${ANIMALS.length} must support "380+" claim`);

const nameSrc = read("src/app/random-name-generator/page.tsx");
assert.match(nameSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-name-generator: must use title.absolute");
const nameTitle = nameSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const nameDesc = nameSrc.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];

const animalSrc = read("src/app/random-animal-generator/page.tsx");
assert.match(animalSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-animal-generator: must use title.absolute");
const animalTitle = animalSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const animalDesc = animalSrc.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];

const letterSrc = read("src/app/random-letter-generator/page.tsx");
assert.match(letterSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-letter-generator: must use title.absolute");
const letterTitle = letterSrc.match(/const TITLE =\s*"([^"]+)";/)?.[1];
const letterDesc = letterSrc.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];

const wheelTplPageSrc = read("src/components/generators/WheelTemplatePage.tsx");
assert.match(wheelTplPageSrc, /title:\s*\{\s*absolute:\s*t\.title\s*\}/, "/random-wheel: WheelTemplatePage must use title.absolute");
const randomWheel = WHEEL_TEMPLATES.find((t) => t.slug === "random-wheel");
assert.ok(randomWheel, "missing random-wheel in WHEEL_TEMPLATES");

const pages = [
  {
    path: "/random-name-generator",
    title: nameTitle,
    description: nameDesc,
    expectedTitle: "Random Name Generator — Free First & Last Names by Country",
    expectedDesc:
      "Generate 1–20 realistic first & last names in 1 click (24 countries). Filter by gender, origin or last name only + surname meanings. Free, no signup.",
    sitemapToken: "random-name-generator",
  },
  {
    path: "/random-animal-generator",
    title: animalTitle,
    description: animalDesc,
    expectedTitle: "Random Animal Generator: 380+ Free Pictures & Fun Facts",
    expectedDesc:
      "Free random animal generator online: draw 1–12 of 380+ real animals with pictures & fun facts in 1 click. Filter habitat, type or kids—zero signup.",
    sitemapToken: "random-animal-generator",
  },
  {
    path: "/random-letter-generator",
    title: letterTitle,
    description: letterDesc,
    expectedTitle: "Random Letter Generator: A–Z, Vowels & Multi-Draw (Free)",
    expectedDesc:
      "Free random letter generator (A–Z): draw 1–26 letters with no repeats. Filter vowels, consonants or no hard letters for Scattergories & classrooms.",
    sitemapToken: "random-letter-generator",
  },
  {
    path: "/random-wheel",
    title: randomWheel.title,
    description: randomWheel.description,
    expectedTitle: "Random Wheel Spinner Free — Custom Names, Instant Spin, No Sign-Up",
    expectedDesc:
      "Spin a free random wheel online with custom names, numbers or choices. No signup needed—add your list, spin in one click, remove winners & share link.",
    sitemapToken: "random-wheel",
  },
];

const seenTitles = new Set();

for (const p of pages) {
  assert.equal(p.title, p.expectedTitle, `${p.path}: title mismatch`);
  assert.equal(p.description, p.expectedDesc, `${p.path}: description mismatch`);
  assert.ok(titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)} not in 50–58: ${p.title}`);
  assert.ok(p.description.length > 0 && p.description.length <= 152, `${p.path}: desc ${p.description.length}/152: ${p.description}`);

  const key = p.title.toLowerCase();
  assert.ok(!seenTitles.has(key), `${p.path}: duplicate title "${p.title}"`);
  seenTitles.add(key);

  assert.ok(sitemap.includes(p.sitemapToken), `${p.path}: missing ${p.sitemapToken} in src/app/sitemap.ts`);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.description.length}/152`);
}

console.log("PASS G-25 EN CTR metadata regression (4 Tier-1 pages: title 50-58, desc <=152 verified)");
