// Regression test for D1 Names & Social Fonts Cluster:
// /town-name-generator, /village-name-generator, /witch-name-generator,
// /freaky-font-generator, /instagram-font-generator
// Verifies routes, meta lengths (Title <= 58, Desc <= 148), core generator & Unicode
// conversion logic, Mediavine semantic containers, NextGenerator, sitemap, llms.txt,
// adPublicPaths.json, homepage links & 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Core generator logic: Town names
const { TOWN_STYLES, generateTownNames, townPoolSize } = load("src/lib/generators/townNames.ts");
assert.equal(TOWN_STYLES.length, 6, "Expected 6 town styles");
assert.ok(townPoolSize([]) >= 2500, `Expected town pool >= 2500, got ${townPoolSize([])}`);
for (const count of [1, 5, 10]) {
  const batch = generateTownNames([], count, 101 + count);
  assert.equal(batch.length, count, `Town batch size mismatch for ${count}`);
  assert.equal(new Set(batch.map((b) => b.name)).size, count, "Town batch must have unique names");
}
const coastalTowns = generateTownNames(["coastal"], 5, 777);
assert.ok(coastalTowns.every((t) => t.styleId === "coastal"), "Town style filter failed");

// 2. Core generator logic: Village names
const { VILLAGE_STYLES, generateVillageNames, villagePoolSize } = load("src/lib/generators/villageNames.ts");
assert.equal(VILLAGE_STYLES.length, 6, "Expected 6 village styles");
assert.ok(villagePoolSize([]) >= 2500, `Expected village pool >= 2500, got ${villagePoolSize([])}`);
for (const count of [1, 5, 10]) {
  const batch = generateVillageNames([], count, 202 + count);
  assert.equal(batch.length, count, `Village batch size mismatch for ${count}`);
  assert.equal(new Set(batch.map((b) => b.name)).size, count, "Village batch must have unique names");
}
const alpineVillages = generateVillageNames(["mountain"], 5, 888);
assert.ok(alpineVillages.every((v) => v.styleId === "mountain"), "Village style filter failed");

// 3. Core generator logic: Witch names
const { WITCH_STYLES, generateWitchNames, witchPoolSize } = load("src/lib/generators/witchNames.ts");
assert.equal(WITCH_STYLES.length, 6, "Expected 6 witch coven styles");
assert.ok(witchPoolSize([], "any") >= 1800, `Expected witch pool >= 1800, got ${witchPoolSize([], "any")}`);
for (const count of [1, 5, 10]) {
  const batch = generateWitchNames([], "any", count, 303 + count);
  assert.equal(batch.length, count, `Witch batch size mismatch for ${count}`);
  assert.equal(new Set(batch.map((b) => b.name)).size, count, "Witch batch must have unique names");
}
const gothicWitches = generateWitchNames(["gothic"], "feminine", 5, 999);
assert.equal(gothicWitches.length, 5, "Gothic feminine witch roll failed");
assert.ok(gothicWitches.every((w) => w.styleId === "gothic"), "Witch style filter failed");

// 4. Core Unicode conversion logic: Social fonts (Freaky + Instagram)
const {
  SOCIAL_FONT_STYLES,
  SOCIAL_FONT_CATEGORIES,
  convertSocialFont,
  convertAllSocialFonts,
} = load("src/lib/generators/socialFonts.ts");
assert.ok(SOCIAL_FONT_STYLES.length >= 20, `Expected >= 20 Unicode styles, got ${SOCIAL_FONT_STYLES.length}`);
assert.deepEqual(
  SOCIAL_FONT_CATEGORIES.map((c) => c.id),
  ["all", "bio", "username", "captions"],
  "Social font categories must be all/bio/username/captions",
);
const freakyAll = convertAllSocialFonts("Freaky Mode", "freaky", "all", "none");
assert.equal(freakyAll.length, SOCIAL_FONT_STYLES.length, "Freaky all styles count mismatch");
assert.notEqual(convertSocialFont("Freaky", "freaky-cursive"), "Freaky", "Freaky cursive must transform ASCII");
assert.notEqual(convertSocialFont("Gothic", "gothic"), "Gothic", "Gothic style must transform ASCII");
assert.notEqual(convertSocialFont("Bio", "small-caps"), "Bio", "Small caps must transform ASCII");
for (const cat of ["bio", "username", "captions"]) {
  const subset = convertAllSocialFonts("Instagram Bio", "instagram", cat, "sparkle");
  assert.ok(subset.length >= 6, `Category ${cat} should have >= 6 styles, got ${subset.length}`);
  assert.ok(subset.every((row) => row.output.includes("₊˚⊹♡")), `Decoration missing for ${cat}`);
}

// 5. Route files, meta lengths, GEO, Mediavine semantic classes, NextGenerator, sitemap, llms, 0 Popunder
const ROUTES = [
  {
    path: "/town-name-generator",
    file: "src/app/town-name-generator/page.tsx",
    component: "src/components/generators/NameClusterGenerator.tsx",
    expectedNext: ["/village-name-generator", "/city-name-generator", "/witch-name-generator"],
  },
  {
    path: "/village-name-generator",
    file: "src/app/village-name-generator/page.tsx",
    component: "src/components/generators/NameClusterGenerator.tsx",
    expectedNext: ["/town-name-generator", "/city-name-generator", "/witch-name-generator"],
  },
  {
    path: "/witch-name-generator",
    file: "src/app/witch-name-generator/page.tsx",
    component: "src/components/generators/NameClusterGenerator.tsx",
    expectedNext: ["/wizard-name-generator", "/village-name-generator", "/town-name-generator"],
  },
  {
    path: "/freaky-font-generator",
    file: "src/app/freaky-font-generator/page.tsx",
    component: "src/components/generators/SocialFontGenerator.tsx",
    expectedNext: ["/instagram-font-generator", "/fancy-text-generator", "/roblox-font-generator"],
  },
  {
    path: "/instagram-font-generator",
    file: "src/app/instagram-font-generator/page.tsx",
    component: "src/components/generators/SocialFontGenerator.tsx",
    expectedNext: ["/freaky-font-generator", "/fancy-text-generator", "/roblox-font-generator"],
  },
];

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const homeSrc = read("src/app/page.tsx");

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  // Meta length checks
  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(titleMatch[1].length <= 58, `${r.path}: TITLE too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`);

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(descMatch[1].length <= 148, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 148): ${descMatch[1]}`);

  // GeneratorPageShell (WebApplication + FAQPage JSON-LD + mv-content + NextGenerator)
  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);

  // Zero Popunder / Adsterra
  assert.doesNotMatch(src, BANNED_AD, `${r.file}: forbidden ad/popup code`);
  assert.doesNotMatch(compSrc, BANNED_AD, `${r.component}: forbidden ad/popup code`);

  // Mediavine semantic classes
  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // NextGenerator wiring
  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  // Sitemap, adPublicPaths, llms.txt, homepage SSR link
  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(homeSrc.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link in src/app/page.tsx`);
}

console.log(
  `PASS: D1 Names & Social Fonts cluster verified — 5 routes, ${SOCIAL_FONT_STYLES.length} Unicode styles, meta limits (Title<=58/Desc<=148), Mediavine containers, NextGenerator, sitemap, llms.txt, homepage links & 0 Popunder.`,
);
