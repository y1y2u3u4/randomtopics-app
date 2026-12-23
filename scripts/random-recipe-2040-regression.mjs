// Regression checks for Item #2040:
//   /random-recipe-generator (120 distinct recipes, 6 meal types, 8 cuisines,
//   4 prep time buckets, 4 dietary tags, 3 difficulties, ingredient keyword search,
//   copy, share, save favorites, spin again, history)
// Also checks: meta lengths, SoftwareApplication + FAQPage via GeneratorPageShell,
// sitemap, llms.txt, adPublicPaths.json, registry, nextGenerator, relatedTools,
// i18n, homepage directory, wheelTemplates, zero AI calls, zero Popunder/Adsterra.
// Run: node scripts/random-recipe-2040-regression.mjs

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeRng(seed = 2040) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// 1. Dataset integrity & richness
const recipes = load("src/data/randomRecipes.ts");
assert.equal(recipes.getRandomRecipeTotalCount(), 120, "Expected 120 curated recipes");
assert.equal(recipes.RECIPE_MEAL_TYPES.length, 6, "Expected 6 meal types");
assert.equal(recipes.RECIPE_CUISINES.length, 8, "Expected 8 cuisines");
assert.equal(recipes.RECIPE_PREP_TIMES.length, 4, "Expected 4 prep time buckets");
assert.equal(recipes.RECIPE_DIETARY_TAGS.length, 4, "Expected 4 dietary tags");
assert.equal(recipes.RECIPE_DIFFICULTIES.length, 3, "Expected 3 difficulty levels");

const ids = new Set();
const names = new Set();
const mealCounts = new Map();
const cuisineCounts = new Map();
const prepCounts = new Map();

for (const r of recipes.RECIPE_ENTRIES) {
  assert.ok(!ids.has(r.id), `Duplicate recipe id: ${r.id}`);
  assert.ok(!names.has(r.name), `Duplicate recipe name: ${r.name}`);
  ids.add(r.id);
  names.add(r.name);
  assert.ok(r.ingredients.length >= 3, `${r.name}: expected >=3 key ingredients`);
  assert.ok(r.cookingIdea.length >= 25, `${r.name}: cookingIdea too short`);
  assert.ok(recipes.RECIPE_MEAL_TYPES.includes(r.mealType), `${r.name}: invalid mealType ${r.mealType}`);
  assert.ok(recipes.RECIPE_CUISINES.includes(r.cuisine), `${r.name}: invalid cuisine ${r.cuisine}`);
  assert.ok(recipes.RECIPE_PREP_TIMES.includes(r.prepTime), `${r.name}: invalid prepTime ${r.prepTime}`);
  assert.ok(recipes.RECIPE_DIFFICULTIES.includes(r.difficulty), `${r.name}: invalid difficulty ${r.difficulty}`);
  for (const tag of r.dietaryTags) {
    assert.ok(recipes.RECIPE_DIETARY_TAGS.includes(tag), `${r.name}: invalid dietary tag ${tag}`);
  }
  mealCounts.set(r.mealType, (mealCounts.get(r.mealType) ?? 0) + 1);
  cuisineCounts.set(r.cuisine, (cuisineCounts.get(r.cuisine) ?? 0) + 1);
  prepCounts.set(r.prepTime, (prepCounts.get(r.prepTime) ?? 0) + 1);
}

for (const mealType of recipes.RECIPE_MEAL_TYPES) {
  assert.equal(mealCounts.get(mealType), 20, `Expected 20 recipes for ${mealType}`);
  const batch = recipes.generateRandomRecipeBatch(
    { query: "", mealType, cuisine: "all", dietary: "all", prepTime: "all" },
    6,
    [],
    true,
    makeRng(2040),
  );
  assert.equal(batch.drawn.length, 6, `Batch failed for ${mealType}`);
  assert.equal(batch.usedFallback, false, `Unexpected fallback for ${mealType}`);
  assert.equal(new Set(batch.drawn.map((x) => x.id)).size, 6, `Expected 6 unique recipes for ${mealType}`);
  for (const item of batch.drawn) {
    assert.equal(item.mealType, mealType);
  }
}

for (const cuisine of recipes.RECIPE_CUISINES) {
  assert.ok((cuisineCounts.get(cuisine) ?? 0) >= 10, `Expected >=10 recipes for cuisine ${cuisine}`);
}

for (const prep of recipes.RECIPE_PREP_TIMES) {
  assert.ok((prepCounts.get(prep) ?? 0) >= 10, `Expected >=10 recipes for prepTime ${prep}`);
}

for (const dietary of recipes.RECIPE_DIETARY_TAGS) {
  const pool = recipes.getMatchingRecipes({ query: "", mealType: "all", cuisine: "all", dietary, prepTime: "all" });
  assert.ok(pool.length >= 20, `Expected >=20 recipes for dietary ${dietary}, got ${pool.length}`);
}

// 2. Ingredient keyword search & fallback
const chickpeaPool = recipes.getMatchingRecipes({
  query: "chickpea",
  mealType: "all",
  cuisine: "all",
  dietary: "all",
  prepTime: "all",
});
assert.ok(chickpeaPool.length >= 4, `Expected >=4 chickpea recipes, got ${chickpeaPool.length}`);

const fallbackBatch = recipes.generateRandomRecipeBatch(
  { query: "zzzz-no-such-ingredient", mealType: "all", cuisine: "all", dietary: "all", prepTime: "all" },
  3,
  [],
  true,
  makeRng(2040),
);
assert.equal(fallbackBatch.usedFallback, true, "Expected fallback flag when query has 0 matches");
assert.equal(fallbackBatch.drawn.length, 3, "Expected 3 fallback recipes");

const copyText = recipes.formatRandomRecipeCopyText(recipes.INITIAL_RANDOM_RECIPES.slice(0, 2));
assert.ok(
  copyText.includes("Key ingredients:") && copyText.includes("Idea:"),
  "Recipe copy format incomplete",
);

// 3. SEO, schema, zero AI, zero forbidden ads
const pageSrc = read("src/app/random-recipe-generator/page.tsx");
const componentSrc = read("src/components/generators/RandomRecipeGenerator.tsx");
const titleMatch = pageSrc.match(/const TITLE = "([^"]+)"/);
const descMatch = pageSrc.match(/const DESCRIPTION =\s*"([^"]+)"/);
assert.ok(titleMatch, "TITLE constant missing");
assert.ok(descMatch, "DESCRIPTION constant missing");
assert.ok(titleMatch[1].length <= 60, `TITLE too long (${titleMatch[1].length})`);
assert.ok(
  descMatch[1].length >= 120 && descMatch[1].length <= 160,
  `DESCRIPTION length out of range (${descMatch[1].length})`,
);
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Missing SoftwareApplication schema");
assert.ok(pageSrc.includes("faq={FAQ}"), "Missing FAQPage wiring");
assert.ok(!/popunder|adsterra/i.test(pageSrc + componentSrc), "Forbidden ad network mention");
assert.ok(!/fetch\(|openai|anthropic|gemini|openrouter/i.test(componentSrc), "Zero-AI client-side rule violated");
assert.ok(componentSrc.includes("navigator.share"), "Missing share action");
assert.ok(componentSrc.includes("navigator.clipboard.writeText"), "Missing copy action");
assert.ok(componentSrc.includes("useSyncExternalStore"), "Missing localStorage favorites sync");

// 4. Site registrations & internal links
const slug = "/random-recipe-generator";
const sitemap = read("src/app/sitemap.ts");
const llms = read("public/llms.txt");
const adPaths = read("src/data/adPublicPaths.json");
const registry = read("src/data/generators/registry.ts");
const nextGen = read("src/data/nextGenerator.ts");
const relatedTools = read("src/data/relatedTools.ts");
const i18nConfig = read("src/i18n/config.ts");
const home = read("src/app/page.tsx");
const wheelTemplates = read("src/data/wheelTemplates.ts");

assert.ok(sitemap.includes(`"${slug}"`), `sitemap.ts missing ${slug}`);
assert.ok(llms.includes(`https://randomtopics.app${slug}`), `llms.txt missing ${slug}`);
assert.ok(adPaths.includes(`"${slug}"`), `adPublicPaths.json missing ${slug}`);
assert.ok(registry.includes(`"${slug}"`), `registry.ts missing ${slug}`);
assert.ok(nextGen.includes(`"${slug}"`), `nextGenerator.ts missing ${slug}`);
assert.ok(relatedTools.includes(`"${slug}"`), `relatedTools.ts missing ${slug}`);
assert.ok(i18nConfig.includes(`"${slug}"`), `i18n/config.ts missing ${slug}`);
assert.ok(home.includes(`"${slug}"`), `homepage missing ${slug}`);
assert.ok(wheelTemplates.includes(`"${slug}"`), `wheelTemplates.ts missing ${slug}`);

console.log("PASS random-recipe-2040-regression (120 recipes, 6 meal types, 8 cuisines, 4 prep buckets, 4 diet tags, search, SEO, registries)");
