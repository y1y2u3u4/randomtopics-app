// Regression checks for Item #1990:
//   1. /random-flower-generator (120 real flowers, 6 categories, 7 colors, 4 seasons, symbolism/care, copy, favorites)
//   2. /bakery-name-generator (No-AI templates, 10 themes, 3 lengths, optional keyword, tagline, exact unique combo count)
// Also checks: meta lengths, SoftwareApplication + FAQPage schema via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional SSR links (/random-name-generator, /wheel-of-names), and 0 Popunder/Adsterra.
// Run: node scripts/flower-bakery-1990-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 1990) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Random Flower Generator data & filters
const flowers = load("src/data/randomFlowers.ts");
assert.equal(
  flowers.getRandomFlowerTotalCount(),
  120,
  `Expected 120 flowers, got ${flowers.getRandomFlowerTotalCount()}`,
);
assert.equal(flowers.FLOWER_CATEGORIES.length, 6, "Expected 6 flower categories");
assert.equal(flowers.FLOWER_COLORS.length, 7, "Expected 7 flower colors");
assert.equal(flowers.FLOWER_SEASONS.length, 4, "Expected 4 bloom seasons");

const flowerNames = new Set();
const flowerIds = new Set();
for (const f of flowers.FLOWER_SPECIES) {
  assert.ok(!flowerIds.has(f.id), `Duplicate flower id: ${f.id}`);
  assert.ok(!flowerNames.has(f.name), `Duplicate flower name: ${f.name}`);
  flowerIds.add(f.id);
  flowerNames.add(f.name);
  assert.ok(f.scientificName.includes(" "), `${f.name}: missing binomial scientificName`);
  assert.ok(f.symbolism.length > 10, `${f.name}: symbolism too short`);
  assert.ok(f.careHint.length > 15, `${f.name}: careHint too short`);
}

for (const category of flowers.FLOWER_CATEGORIES) {
  const batch = flowers.generateRandomFlowerBatch(
    { category, color: "all", season: "all" },
    6,
    [],
    true,
    makeRng(1990),
  );
  assert.equal(batch.drawn.length, 6, `Flower batch failed for ${category}`);
  assert.equal(new Set(batch.drawn.map((x) => x.id)).size, 6, `Expected 6 unique flowers for ${category}`);
  for (const item of batch.drawn) {
    assert.equal(item.category, category);
  }
}

for (const color of flowers.FLOWER_COLORS) {
  const pool = flowers.getMatchingFlowers({ category: "all", color, season: "all" });
  assert.ok(pool.length >= 4, `Expected >=4 flowers for color ${color}, got ${pool.length}`);
}

for (const season of flowers.FLOWER_SEASONS) {
  const pool = flowers.getMatchingFlowers({ category: "all", color: "all", season });
  assert.ok(pool.length >= 10, `Expected >=10 flowers for season ${season}, got ${pool.length}`);
}

const flowerCopy = flowers.formatRandomFlowerCopyText(flowers.INITIAL_RANDOM_FLOWERS.slice(0, 2));
assert.ok(flowerCopy.includes("Meaning:") && flowerCopy.includes("Care:"), "Flower copy format incomplete");

// 2. Bakery Name Generator data, exact combo count & filters
const bakery = load("src/data/bakeryNames.ts");
const exactCombos = bakery.getBakeryNameComboCount();
assert.ok(exactCombos >= 10000, `Expected >=10,000 exact bakery combos, got ${exactCombos}`);
assert.equal(bakery.BAKERY_STYLES.length, 10, "Expected 10 bakery styles");
assert.equal(bakery.BAKERY_LENGTHS.length, 3, "Expected 3 bakery lengths");
assert.equal(bakery.getBakeryTemplateCount(), 20, "Expected 20 bakery templates");

for (const style of bakery.BAKERY_STYLES) {
  const batch = bakery.generateBakeryNameBatch(
    { style, length: "all", includeTagline: true },
    6,
    [],
    true,
    makeRng(1991),
  );
  assert.equal(batch.drawn.length, 6, `Bakery batch failed for ${style}`);
  assert.equal(new Set(batch.drawn.map((x) => x.name)).size, 6, `Expected 6 unique bakery names for ${style}`);
  for (const item of batch.drawn) {
    assert.equal(item.style, style);
    assert.ok(item.tagline.length > 10, "Tagline missing");
    assert.ok(item.fullText.includes(item.tagline), "includeTagline=true must include tagline");
  }
}

for (const length of bakery.BAKERY_LENGTHS) {
  const batch = bakery.generateBakeryNameBatch(
    { style: "all", length, includeTagline: false },
    6,
    [],
    true,
    makeRng(1992),
  );
  assert.equal(batch.drawn.length, 6, `Bakery batch failed for length ${length}`);
  for (const item of batch.drawn) {
    assert.equal(item.length, length);
    assert.equal(item.fullText, item.name, "includeTagline=false must output name only");
  }
}

const kwBatch = bakery.generateBakeryNameBatch(
  { style: "Cottage Bakery", length: "Medium", includeTagline: true, keyword: "maple" },
  4,
  [],
  true,
  makeRng(1993),
);
assert.equal(kwBatch.drawn.length, 4);
for (const item of kwBatch.drawn) {
  assert.ok(item.name.includes("Maple"), `Expected custom keyword 'Maple' in '${item.name}'`);
}

// 3. Wiring, SEO limits, JSON-LD, bidirectional SSR links, and guardrails
const routes = [
  {
    path: "/random-flower-generator",
    page: "src/app/random-flower-generator/page.tsx",
    peers: ["src/app/random-name-generator/page.tsx", "src/app/wheel-of-names/page.tsx"],
    mustLinkTo: ["/random-name-generator", "/wheel-of-names"],
  },
  {
    path: "/bakery-name-generator",
    page: "src/app/bakery-name-generator/page.tsx",
    peers: ["src/app/random-name-generator/page.tsx", "src/app/wheel-of-names/page.tsx"],
    mustLinkTo: ["/random-name-generator", "/wheel-of-names"],
  },
];

const sitemap = read("src/app/sitemap.ts");
const llms = read("public/llms.txt");
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const registry = read("src/data/generators/registry.ts");
const nextGen = read("src/data/nextGenerator.ts");
const relatedTools = read("src/data/relatedTools.ts");
const i18nConfig = read("src/i18n/config.ts");
const home = read("src/app/page.tsx");

for (const r of routes) {
  const src = read(r.page);
  const title = src.match(/const TITLE =\s*"([^"]+)"/)?.[1];
  const desc = src.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1];
  assert.ok(title && title.length <= 65, `${r.path}: title missing or >65 chars (${title?.length})`);
  assert.ok(desc && desc.length <= 160, `${r.path}: description missing or >160 chars (${desc?.length})`);
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${r.path}: missing SoftwareApplication schema`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQPage wiring`);
  assert.ok(!/popunder|adsterra/i.test(src), `${r.path}: forbidden ad string found`);
  assert.ok(!/my 9 games|my9games/i.test(src), `${r.path}: forbidden string found`);
  assert.ok(!/\/api\/|openai|anthropic|fetch\(/i.test(src), `${r.path}: unexpected server AI/fetch reference`);

  assert.ok(sitemap.includes(`"${r.path}"`), `${r.path}: missing from sitemap.ts`);
  assert.ok(llms.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(registry.includes(`"${r.path}"`), `${r.path}: missing from generators/registry.ts`);
  assert.ok(nextGen.includes(`"${r.path}"`), `${r.path}: missing from nextGenerator.ts`);
  assert.ok(relatedTools.includes(`"${r.path}"`), `${r.path}: missing from relatedTools.ts`);
  assert.ok(i18nConfig.includes(`"${r.path}"`), `${r.path}: missing from i18n/config.ts`);
  assert.ok(home.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link`);

  for (const target of r.mustLinkTo) {
    assert.ok(src.includes(`"${target}"`), `${r.path}: missing outbound link to ${target}`);
  }
  for (const peer of r.peers) {
    assert.ok(read(peer).includes(`"${r.path}"`), `${peer}: missing bidirectional link to ${r.path}`);
  }
}

// Verify quoted bakery combo count matches actual computed count
const bakeryPageSrc = read("src/app/bakery-name-generator/page.tsx");
assert.ok(
  bakeryPageSrc.includes("getBakeryNameComboCount()"),
  "bakery-name-generator page must derive combo count from getBakeryNameComboCount()",
);
assert.ok(
  llms.includes(exactCombos.toLocaleString("en-US")),
  `public/llms.txt must quote exact bakery combo count (${exactCombos.toLocaleString("en-US")})`,
);

console.log(
  `PASS: Item #1990 verified — Random Flowers (${flowers.getRandomFlowerTotalCount()} species / ${flowers.FLOWER_CATEGORIES.length} categories / ${flowers.FLOWER_COLORS.length} colors / ${flowers.FLOWER_SEASONS.length} seasons), Bakery Names (${exactCombos.toLocaleString("en-US")} exact unique no-AI combos / ${bakery.BAKERY_STYLES.length} themes / ${bakery.getBakeryTemplateCount()} templates), meta limits, SoftwareApplication + FAQPage, sitemap, llms.txt, adPublicPaths, registry, nextGenerator, relatedTools, i18n, bidirectional SSR links & 0 AI/Popunder.`,
);
