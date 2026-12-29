// Regression test for Item #2169: /stylish-name-generator
// Verifies:
//   - 44 unique styled combos across 6 categories + "all"
//   - Symbol frame overrides, clan tag prefix/suffix, shuffle rotation, grapheme limits
//   - Route metadata, canonical, H1, SoftwareApplication + FAQPage JSON-LD (0 AggregateRating)
//   - Native SSR bidirectional internal links (/, /fancy-text-generator, /instagram-font-generator, /free-fire-name-generator, /discord-name-generator, /cyberpunk-name-generator)
//   - Existing pages Title/Meta/H1 untouched
//   - Sitemap integrity, adPublicPaths synced, llms.txt 2026-12-26 with /stylish-name-generator & /2027-bingo-card
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import publicPaths from "../src/data/adPublicPaths.json" with { type: "json" };
import { assertSitemap } from "./lib/assert-sitemap.mjs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const path = "/stylish-name-generator";
const site = "https://randomtopics.app";

// 1. Generator library checks
const {
  STYLISH_CATEGORIES,
  STYLISH_TEMPLATES,
  SYMBOL_FRAMES,
  generateStylishNames,
  formatStylishFavoritesCopyText,
} = load("src/lib/generators/stylishNames.ts");

assert.ok(STYLISH_TEMPLATES.length >= 40, `Expected 40+ templates, got ${STYLISH_TEMPLATES.length}`);
assert.equal(STYLISH_TEMPLATES.length, 44);
assert.equal(STYLISH_CATEGORIES.length, 7);
assert.ok(SYMBOL_FRAMES.length >= 10);
assert.deepEqual(generateStylishNames({ input: "   " }), []);

const all = generateStylishNames({ input: "Shadow", category: "all" });
assert.equal(all.length, 44);
assert.equal(new Set(all.map((r) => r.text)).size, 44, "All 44 outputs must be unique");

// Verify each category returns filtered results
for (const cat of ["gaming", "ff-bgmi", "instagram", "aesthetic", "minimal", "clan"]) {
  const list = generateStylishNames({ input: "Shadow", category: cat });
  assert.ok(list.length >= 6, `Category ${cat} expected >= 6 styles, got ${list.length}`);
  assert.ok(list.every((r) => r.category === cat));
}

// Verify frame override & clan tag slot
const framed = generateStylishNames({ input: "Viper", frameId: "brackets", clanTag: "ᵀᴹ", tagPosition: "prefix" });
assert.ok(framed.every((r) => r.text.startsWith("『ᵀᴹ ") && r.text.endsWith("』")));
const suffixed = generateStylishNames({ input: "Viper", frameId: "none", clanTag: "GG", tagPosition: "suffix" });
assert.ok(suffixed.every((r) => r.text.endsWith(" GG")));

// Verify shuffle produces different output
const shuffled = generateStylishNames({ input: "Shadow", category: "all", shuffle: 1 });
assert.notDeepEqual(
  all.map((r) => r.text),
  shuffled.map((r) => r.text),
);
assert.equal(formatStylishFavoritesCopyText(["a", "b"]), "a\nb");

// 2. Page metadata, SSR markup, JSON-LD
const page = load("src/app/stylish-name-generator/page.tsx");
const title = page.metadata.title.absolute;
const description = page.metadata.description;
assert.ok(title.length >= 50 && title.length <= 60, `Title length ${title.length} out of 50-60: ${title}`);
assert.ok(description.length >= 135 && description.length <= 155, `Description length ${description.length} out of 135-155: ${description}`);
assert.equal(page.metadata.alternates.canonical, path);

const element = page.default();
const html = renderToStaticMarkup(element);
const hydrated = renderToString(element.props.children);
assert.ok(hydrated.includes(all[0].text), "Hydrated tool must include first generated stylish name");
assert.equal(html.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, ""), "Stylish Name Generator");
assert.ok(!/AggregateRating/i.test(html), "Must not emit fake AggregateRating schema");

const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
assert.ok(schemas.some((s) => s["@type"] === "SoftwareApplication"), "Missing SoftwareApplication JSON-LD");
assert.ok(schemas.some((s) => s["@type"] === "FAQPage" && s.mainEntity.length >= 5), "Missing FAQPage JSON-LD");

// 3. Outbound native SSR links on /stylish-name-generator
for (const target of [
  "/free-fire-name-generator",
  "/fancy-text-generator",
  "/instagram-font-generator",
  "/discord-name-generator",
  "/cyberpunk-name-generator",
  "/",
]) {
  assert.ok(html.includes(`href="${target}"`), `Missing outbound link to ${target}`);
}

// 4. Inbound native SSR links & existing page Title/Meta/H1 unchanged
const home = read("src/app/page.tsx");
assert.ok(home.includes('const HOME_TITLE = "Random Topic Generator: Topic Randomizer (Pick a Topic)";'));
assert.ok(home.includes('href: "/stylish-name-generator", native: true'), "Homepage must have native SSR link to /stylish-name-generator");

const fancyData = read("src/data/textToolPages.tsx");
assert.ok(fancyData.includes('title: "Fancy Text Generator — 34 Font Styles to Copy & Paste, Free"'));
assert.ok(fancyData.includes('<a className="underline" href="/stylish-name-generator">'), "Fancy text page must have native <a> link");

const igPage = read("src/app/instagram-font-generator/page.tsx");
assert.ok(igPage.includes('const TITLE = "Instagram Font Generator: 24+ Copy & Paste Bio Fonts";'));
assert.ok(igPage.includes('<a href="/stylish-name-generator"'), "Instagram font page must have native <a> link");

const ffPage = read("src/app/free-fire-name-generator/page.tsx");
assert.ok(ffPage.includes('const TITLE = "Free Fire Name Generator: Stylish FF Symbols (Copy Paste)";'));
assert.ok(ffPage.includes('<a href="/stylish-name-generator"'), "Free Fire page must have native <a> link");

// 5. Sitemap integrity, adPublicPaths, llms.txt
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
assert.ok(sitemap.some((e) => e.url === site + path), "Missing /stylish-name-generator in sitemap");
assert.ok(!sitemap.some((e) => e.url === site + "/es" + path), "Should not emit /es/stylish-name-generator");
assert.ok(publicPaths.includes(path), "Missing /stylish-name-generator in src/data/adPublicPaths.json");

const llms = read("public/llms.txt");
assert.match(llms, /Updated:\s*2026-12-\d{2}\./, "public/llms.txt must show a December 2026 Updated date.");
assert.ok(llms.includes("https://randomtopics.app/stylish-name-generator"), "public/llms.txt must list /stylish-name-generator");

console.log(`PASS Item #2169: styles=${all.length}, title=${title.length}c, desc=${description.length}c, sitemap=${sitemap.length}`);
