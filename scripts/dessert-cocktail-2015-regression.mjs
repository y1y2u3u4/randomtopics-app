// Regression checks for Item #2015:
//   1. /random-dessert-generator (120 real desserts, 6 categories, 6 flavors, 3 efforts, 4 diet tags, copy, history, favorites)
//   2. /random-cocktail-generator (120 curated drinks & mocktails, 6 categories, 8 bases, 6 flavors, 3 methods, copy, history, favorites)
// Also checks: meta lengths, SoftwareApplication + FAQPage via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools, i18n,
// homepage + bidirectional SSR links (/random-food-generator, /food-wheel, /date-ideas-generator),
// and zero Popunder/Adsterra.
// Run: node scripts/dessert-cocktail-2015-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 2015) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Random Dessert Generator data & filters
const desserts = load("src/data/randomDesserts.ts");
assert.equal(desserts.getRandomDessertTotalCount(), 120, "Expected 120 desserts");
assert.equal(desserts.DESSERT_CATEGORIES.length, 6, "Expected 6 dessert categories");
assert.equal(desserts.DESSERT_FLAVORS.length, 6, "Expected 6 dessert flavors");
assert.equal(desserts.DESSERT_EFFORTS.length, 3, "Expected 3 dessert effort levels");
assert.equal(desserts.DESSERT_DIETS.length, 4, "Expected 4 dessert diet tags");

const dessertIds = new Set();
const dessertNames = new Set();
for (const d of desserts.DESSERT_ENTRIES) {
  assert.ok(!dessertIds.has(d.id), `Duplicate dessert id: ${d.id}`);
  assert.ok(!dessertNames.has(d.name), `Duplicate dessert name: ${d.name}`);
  dessertIds.add(d.id);
  dessertNames.add(d.name);
  assert.ok(d.description.length > 15, `${d.name}: description too short`);
  assert.ok(d.pairWith.length > 5, `${d.name}: pairWith too short`);
}

for (const category of desserts.DESSERT_CATEGORIES) {
  const batch = desserts.generateRandomDessertBatch(
    { category, flavor: "all", effort: "all", diet: "all" },
    6,
    [],
    true,
    makeRng(2015),
  );
  assert.equal(batch.drawn.length, 6, `Dessert batch failed for ${category}`);
  assert.equal(new Set(batch.drawn.map((x) => x.id)).size, 6, `Expected 6 unique desserts for ${category}`);
  for (const item of batch.drawn) {
    assert.equal(item.category, category);
  }
}

for (const diet of desserts.DESSERT_DIETS) {
  const pool = desserts.getMatchingDesserts({ category: "all", flavor: "all", effort: "all", diet });
  assert.ok(pool.length >= 10, `Expected >=10 desserts for diet ${diet}, got ${pool.length}`);
}

const dessertCopy = desserts.formatRandomDessertCopyText(desserts.INITIAL_RANDOM_DESSERTS.slice(0, 2));
assert.ok(dessertCopy.includes("Pair with:"), "Dessert copy format incomplete");

// 2. Random Cocktail Generator data & filters
const cocktails = load("src/data/randomCocktails.ts");
assert.equal(cocktails.getRandomCocktailTotalCount(), 120, "Expected 120 cocktails & mocktails");
assert.equal(cocktails.COCKTAIL_CATEGORIES.length, 6, "Expected 6 cocktail categories");
assert.equal(cocktails.COCKTAIL_BASES.length, 8, "Expected 8 cocktail bases");
assert.equal(cocktails.COCKTAIL_FLAVORS.length, 6, "Expected 6 cocktail flavors");
assert.equal(cocktails.COCKTAIL_METHODS.length, 3, "Expected 3 cocktail methods");

const cocktailIds = new Set();
const cocktailNames = new Set();
for (const c of cocktails.COCKTAIL_ENTRIES) {
  assert.ok(!cocktailIds.has(c.id), `Duplicate cocktail id: ${c.id}`);
  assert.ok(!cocktailNames.has(c.name), `Duplicate cocktail name: ${c.name}`);
  cocktailIds.add(c.id);
  cocktailNames.add(c.name);
  assert.ok(c.keyIngredients.length > 8, `${c.name}: keyIngredients too short`);
  assert.ok(c.note.length > 15, `${c.name}: note too short`);
}

for (const category of cocktails.COCKTAIL_CATEGORIES) {
  const batch = cocktails.generateRandomCocktailBatch(
    { category, base: "all", flavor: "all", method: "all" },
    6,
    [],
    true,
    makeRng(2016),
  );
  assert.equal(batch.drawn.length, 6, `Cocktail batch failed for ${category}`);
  assert.equal(new Set(batch.drawn.map((x) => x.id)).size, 6, `Expected 6 unique cocktails for ${category}`);
  for (const item of batch.drawn) {
    assert.equal(item.category, category);
  }
}

const mocktailPool = cocktails.getMatchingCocktails({
  category: "all",
  base: "Zero-Proof",
  flavor: "all",
  method: "all",
});
assert.equal(mocktailPool.length, 20, `Expected 20 zero-proof mocktails, got ${mocktailPool.length}`);

const cocktailCopy = cocktails.formatRandomCocktailCopyText(cocktails.INITIAL_RANDOM_COCKTAILS.slice(0, 2));
assert.ok(cocktailCopy.includes("Ingredients:") && cocktailCopy.includes("Garnish:"), "Cocktail copy format incomplete");

// 3. SEO & metadata checks
for (const [pagePath, label] of [
  ["src/app/random-dessert-generator/page.tsx", "Dessert"],
  ["src/app/random-cocktail-generator/page.tsx", "Cocktail"],
]) {
  const src = read(pagePath);
  const titleMatch = src.match(/const TITLE = "([^"]+)"/);
  const descMatch = src.match(/const DESCRIPTION =\s*"([^"]+)"/);
  assert.ok(titleMatch, `${label}: TITLE constant missing`);
  assert.ok(descMatch, `${label}: DESCRIPTION constant missing`);
  assert.ok(titleMatch[1].length <= 60, `${label}: TITLE too long (${titleMatch[1].length})`);
  assert.ok(descMatch[1].length >= 120 && descMatch[1].length <= 160, `${label}: DESCRIPTION length ${descMatch[1].length}`);
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${label}: missing SoftwareApplication schema`);
  assert.ok(src.includes("faq={FAQ}"), `${label}: missing FAQPage wiring`);
  assert.ok(!/popunder|adsterra/i.test(src), `${label}: forbidden ad network mention`);
}

// 4. Registration & bidirectional SSR links
const sitemap = read("src/app/sitemap.ts");
const llms = read("public/llms.txt");
const adPaths = read("src/data/adPublicPaths.json");
const registry = read("src/data/generators/registry.ts");
const nextGen = read("src/data/nextGenerator.ts");
const relatedTools = read("src/data/relatedTools.ts");
const i18nConfig = read("src/i18n/config.ts");
const home = read("src/app/page.tsx");
const foodGenPage = read("src/app/random-food-generator/page.tsx");
const wheelTemplates = read("src/data/wheelTemplates.ts");
const dateIdeasPage = read("src/app/date-ideas-generator/page.tsx");

for (const slug of ["/random-dessert-generator", "/random-cocktail-generator"]) {
  assert.ok(sitemap.includes(`"${slug}"`), `sitemap.ts missing ${slug}`);
  assert.ok(llms.includes(`https://randomtopics.app${slug}`), `llms.txt missing ${slug}`);
  assert.ok(adPaths.includes(`"${slug}"`), `adPublicPaths.json missing ${slug}`);
  assert.ok(registry.includes(`"${slug}"`), `registry.ts missing ${slug}`);
  assert.ok(nextGen.includes(`"${slug}"`), `nextGenerator.ts missing ${slug}`);
  assert.ok(relatedTools.includes(`"${slug}"`), `relatedTools.ts missing ${slug}`);
  assert.ok(i18nConfig.includes(`"${slug}"`), `i18n/config.ts missing ${slug}`);
  assert.ok(home.includes(`"${slug}"`), `homepage missing ${slug}`);
  assert.ok(foodGenPage.includes(`"${slug}"`), `random-food-generator missing ${slug}`);
  assert.ok(wheelTemplates.includes(`"${slug}"`), `wheelTemplates.ts missing ${slug}`);
  assert.ok(dateIdeasPage.includes(`"${slug}"`), `date-ideas-generator missing ${slug}`);
}

console.log("PASS dessert-cocktail-2015-regression (120 desserts, 120 cocktails & mocktails, SEO, links, registries)");
