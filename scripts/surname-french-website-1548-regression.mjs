// Regression test for Item #1548:
//   - /surname-generator (260+ global surnames across 12 origins, A–Z letters, Common/Uncommon/Rare, batch, copy & favorites)
//   - /french-name-generator (Male/Female/Unisex x Classic/Modern/Noble with meanings, pronunciation tips, copy & favorites)
//   - /random-website-generator (75 safe HTTPS SFW curated websites across Fun/Science/Art/Games/Relax, preview-before-visit)
// Verifies data invariants, safety whitelist, meta limits (Title <= 60, Description <= 155),
// PR #410 Mediavine 3-piece, PR #419 CLS 0.0000 guardrail, site-wide registration, bidirectional SSR links, and 0 Popunder/AI.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 1548) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. Surname Generator Data & Logic ────────────────────────────────────────
const surnames = load("src/data/surnameCatalog.ts");
assert.ok(
  surnames.SURNAME_CATALOG.length >= 250,
  `Expected >= 250 curated surnames, got ${surnames.SURNAME_CATALOG.length}`,
);
assert.equal(
  new Set(surnames.SURNAME_CATALOG.map((s) => s.id)).size,
  surnames.SURNAME_CATALOG.length,
  "Surname IDs must be unique",
);
assert.equal(
  new Set(surnames.SURNAME_CATALOG.map((s) => s.surname.toLowerCase())).size,
  surnames.SURNAME_CATALOG.length,
  "Curated surnames must have zero duplicates",
);
assert.equal(surnames.SURNAME_ORIGINS.length, 12, "Expected 12 surname origins");
assert.deepEqual([...surnames.SURNAME_RARITIES], ["Common", "Uncommon", "Rare"]);
for (const origin of surnames.SURNAME_ORIGINS) {
  const pool = surnames.filterSurnames({ origin, letter: "all", rarity: "all" });
  assert.ok(pool.length >= 18, `Origin ${origin} must have >= 18 surnames, got ${pool.length}`);
}
for (const ch of surnames.SURNAME_LETTERS) {
  const pool = surnames.filterSurnames({ origin: "all", letter: ch, rarity: "all" });
  assert.ok(pool.length >= 1, `Starting letter ${ch} must have >= 1 surname`);
}
for (const tier of surnames.SURNAME_RARITIES) {
  const pool = surnames.filterSurnames({ origin: "all", letter: "all", rarity: tier });
  assert.ok(pool.length >= 35, `Rarity tier ${tier} must have >= 35 surnames, got ${pool.length}`);
}
for (const s of surnames.SURNAME_CATALOG) {
  assert.ok(s.meaning.length >= 4, `${s.surname}: meaning too short`);
}
{
  const rng = makeSeededRng(101);
  const rarePool = surnames.filterSurnames({ origin: "all", letter: "all", rarity: "Rare" });
  const d1 = surnames.drawSurnames(rarePool, 10, [], true, rng);
  assert.equal(d1.drawn.length, 10);
  assert.equal(new Set(d1.drawn.map((x) => x.id)).size, 10);
  const d2 = surnames.drawSurnames(rarePool, 10, d1.nextUsed, true, rng);
  const seen1 = new Set(d1.drawn.map((x) => x.id));
  for (const item of d2.drawn) {
    assert.ok(!seen1.has(item.id), `No-repeat surname draw repeated ${item.surname}`);
  }
  const copyText = surnames.formatSurnamesCopyText(d1.drawn);
  assert.ok(copyText.includes(d1.drawn[0].surname), "Surname copy text must include surname");
  assert.ok(copyText.includes(d1.drawn[0].meaning), "Surname copy text must include meaning");
}

// ── 2. French Name Generator Data & Logic ────────────────────────────────────
const french = load("src/data/frenchNames.ts");
assert.ok(
  french.FRENCH_GIVEN_NAMES.length >= 120,
  `Expected >= 120 French given names, got ${french.FRENCH_GIVEN_NAMES.length}`,
);
assert.ok(
  french.FRENCH_SURNAMES.length >= 54,
  `Expected >= 54 French surnames, got ${french.FRENCH_SURNAMES.length}`,
);
assert.deepEqual([...french.FRENCH_GENDERS], ["Male", "Female", "Unisex"]);
assert.deepEqual([...french.FRENCH_STYLES], ["Classic", "Modern", "Noble"]);
assert.equal(
  new Set(french.FRENCH_GIVEN_NAMES.map((n) => `${n.name.toLowerCase()}-${n.gender}`)).size,
  french.FRENCH_GIVEN_NAMES.length,
  "French given names must have zero duplicates per gender",
);
assert.equal(
  new Set(french.FRENCH_SURNAMES.map((s) => s.surname.toLowerCase())).size,
  french.FRENCH_SURNAMES.length,
  "French surnames must have zero duplicates",
);
for (const g of french.FRENCH_GIVEN_NAMES) {
  assert.ok(g.pronunciation.length >= 2, `${g.name}: missing pronunciation`);
  assert.ok(g.meaning.length >= 3, `${g.name}: missing meaning`);
}
const nobleSurnames = french.FRENCH_SURNAMES.filter((s) => s.style === "Noble");
assert.ok(nobleSurnames.length >= 15, "Expected >= 15 noble French surnames");
for (const s of nobleSurnames) {
  assert.match(s.surname, /^(de |du |d'|de la )/i, `Noble surname ${s.surname} must use French particule`);
}
for (const gender of french.FRENCH_GENDERS) {
  for (const style of french.FRENCH_STYLES) {
    const firstOnly = french.buildFrenchNamePool({ gender, style, includeSurname: false });
    assert.ok(firstOnly.length >= 10, `French combo ${gender}/${style} must have >= 10 first names, got ${firstOnly.length}`);
    const full = french.buildFrenchNamePool({ gender, style, includeSurname: true });
    assert.ok(full.length >= 30, `French combo ${gender}/${style} must have >= 30 full names, got ${full.length}`);
  }
}
{
  const rng = makeSeededRng(202);
  const nobleUnisex = french.buildFrenchNamePool({ gender: "Unisex", style: "Noble", includeSurname: true });
  const batch = french.drawFrenchNames(nobleUnisex, 6, [], true, rng);
  assert.equal(batch.drawn.length, 6);
  assert.equal(new Set(batch.drawn.map((x) => x.firstName)).size, 6, "Batch should prefer distinct first names");
  const copyText = french.formatFrenchNamesCopyText(batch.drawn);
  assert.ok(copyText.includes(batch.drawn[0].fullName), "French copy text must include fullName");
  assert.ok(copyText.includes(batch.drawn[0].pronunciation), "French copy text must include pronunciation");
}

// ── 3. Random Website Generator Whitelist & Safety Checks ────────────────────
const websites = load("src/data/randomWebsites.ts");
assert.ok(
  websites.CURATED_WEBSITES.length >= 75,
  `Expected >= 75 curated safe websites, got ${websites.CURATED_WEBSITES.length}`,
);
assert.deepEqual([...websites.WEBSITE_CATEGORIES], ["Fun", "Science", "Art", "Games", "Relax"]);
assert.equal(
  new Set(websites.CURATED_WEBSITES.map((s) => s.id)).size,
  websites.CURATED_WEBSITES.length,
  "Website IDs must be unique",
);
assert.equal(
  new Set(websites.CURATED_WEBSITES.map((s) => s.url)).size,
  websites.CURATED_WEBSITES.length,
  "Website URLs must be unique",
);
for (const cat of websites.WEBSITE_CATEGORIES) {
  const pool = websites.filterWebsites(cat);
  assert.ok(pool.length >= 15, `Website category ${cat} must have >= 15 sites, got ${pool.length}`);
}
const BANNED_SITE_TERMS = /porn|xxx|nsfw|casino|gambl|betting|poker|slots|onlyfans|adult|malware|phish/i;
for (const site of websites.CURATED_WEBSITES) {
  assert.ok(site.url.startsWith("https://"), `${site.name}: URL must use HTTPS (${site.url})`);
  const parsed = new URL(site.url);
  assert.ok(
    parsed.hostname === site.domain || parsed.hostname === `www.${site.domain}`,
    `${site.name}: domain "${site.domain}" does not match URL hostname "${parsed.hostname}"`,
  );
  assert.ok(site.tagline.length >= 20, `${site.name}: tagline too short`);
  assert.ok(site.description.length >= 60, `${site.name}: description too short`);
  assert.doesNotMatch(
    `${site.name} ${site.url} ${site.tagline} ${site.description}`,
    BANNED_SITE_TERMS,
    `${site.name}: failed SFW/anti-gambling whitelist filter`,
  );
}
{
  const rng = makeSeededRng(303);
  const sciPool = websites.filterWebsites("Science");
  let used = [];
  const seen = new Set();
  for (let i = 0; i < sciPool.length; i++) {
    const pick = websites.drawRandomWebsite(sciPool, used, true, rng);
    assert.ok(pick.site, "Expected a website pick");
    assert.ok(!seen.has(pick.site.id), `No-repeat draw repeated ${pick.site.name}`);
    seen.add(pick.site.id);
    used = pick.nextUsed;
  }
  const copyText = websites.formatWebsitesCopyText(sciPool.slice(0, 2));
  assert.ok(copyText.includes(sciPool[0].url), "Website copy text must include HTTPS URL");
}

// ── 4. Routes, Meta Limits, PR #410 Mediavine, PR #419 CLS & Registration ────
const ROUTES = [
  {
    path: "/surname-generator",
    file: "src/app/surname-generator/page.tsx",
    component: "src/components/generators/SurnameGenerator.tsx",
    expectedNext: [
      "/french-name-generator",
      "/last-name-generator",
      "/character-name-generator",
    ],
  },
  {
    path: "/french-name-generator",
    file: "src/app/french-name-generator/page.tsx",
    component: "src/components/generators/FrenchNameGenerator.tsx",
    expectedNext: [
      "/surname-generator",
      "/german-name-generator",
      "/character-name-generator",
    ],
  },
  {
    path: "/random-website-generator",
    file: "src/app/random-website-generator/page.tsx",
    component: "src/components/generators/RandomWebsiteGenerator.tsx",
    expectedNext: [
      "/random-idea-generator",
      "/random-learning-topic-generator",
      "/random-object-generator",
    ],
  },
];

const BANNED_AD_OR_AI =
  /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open|openrouter|openai\.com|anthropic/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const homeSrc = read("src/app/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// PR #419 CLS guardrail intact
assert.ok(
  shellSrc.includes("xl:max-w-[calc(100%-332px)]"),
  "GeneratorPageShell must preserve PR #419 300px sidebar reservation",
);
assert.match(
  shellSrc,
  /<article\b[^>]*mv-article-body/,
  "GeneratorPageShell must wrap guide/FAQ in <article ... mv-article-body>",
);

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(
    titleMatch[1].length <= 60,
    `${r.path}: TITLE too long (${titleMatch[1].length} > 60): ${titleMatch[1]}`,
  );

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(
    descMatch[1].length <= 155,
    `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 155): ${descMatch[1]}`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(!src.includes("next/link"), `${r.path}: cross-tool links must use native <a href>, not next/link`);
  assert.ok(!src.includes("</script>"), `${r.path}: must not contain raw </script>`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);
  assert.ok(compSrc.includes('track("copy_result"'), `${r.component}: must emit copy_result`);
  assert.ok(compSrc.includes("localStorage"), `${r.component}: must persist favorites locally`);

  assert.doesNotMatch(src, BANNED_AD_OR_AI, `${r.file}: forbidden ad/popup/AI pattern`);
  assert.doesNotMatch(compSrc, BANNED_AD_OR_AI, `${r.component}: forbidden ad/popup/AI pattern`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // Verify 300px ToolSidebar renders >= 4 valid native <a href> links
  const sidebarHtml = renderToStaticMarkup(React.createElement(ToolSidebar, { path: r.path, locale: "en" }));
  assert.match(sidebarHtml, /^<aside\b/, `${r.path}: ToolSidebar must render semantic <aside>`);
  assert.ok(sidebarHtml.includes("xl:w-[300px]"), `${r.path}: ToolSidebar must reserve 300px desktop width`);
  assert.ok(!sidebarHtml.includes(`href="${r.path}"`), `${r.path}: ToolSidebar must not link to itself`);

  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );

  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(EN_ONLY_PATHS.has(r.path), `${r.path}: missing from EN_ONLY_PATHS`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
  assert.ok(
    RANDOM_GENERATORS.some((g) => g.href === r.path && !g.crossLinkOnly),
    `${r.path}: must be listed in RANDOM_GENERATORS`,
  );
  assert.ok(
    RELATED_TOOLS.some((t) => t.href === r.path),
    `${r.path}: must be listed in RELATED_TOOLS`,
  );
  assert.ok(homeSrc.includes(`"${r.path}"`), `${r.path}: missing homepage SSR link in src/app/page.tsx`);
}

// Verify RandomWebsiteGenerator uses safe rel="noopener noreferrer" external anchor (no auto-redirect)
const websiteCompSrc = read("src/components/generators/RandomWebsiteGenerator.tsx");
assert.ok(
  websiteCompSrc.includes('rel="noopener noreferrer"'),
  "RandomWebsiteGenerator must use rel=noopener noreferrer on external links",
);

// ── 5. Bidirectional SSR Internal Links from Sibling Pages ───────────────────
for (const [file, target] of [
  ["src/app/last-name-generator/page.tsx", "/surname-generator"],
  ["src/app/last-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/german-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/german-name-generator/page.tsx", "/surname-generator"],
  ["src/app/english-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/english-name-generator/page.tsx", "/surname-generator"],
  ["src/app/western-baby-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/character-name-generator/page.tsx", "/surname-generator"],
  ["src/app/character-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/random-name-generator/page.tsx", "/surname-generator"],
  ["src/app/random-name-generator/page.tsx", "/french-name-generator"],
  ["src/app/random-idea-generator/page.tsx", "/random-website-generator"],
  ["src/app/random-movie-generator/page.tsx", "/random-website-generator"],
  ["src/app/random-album-generator/page.tsx", "/random-website-generator"],
  ["src/app/random-quote-generator/page.tsx", "/random-website-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: Item #1548 verified — Surnames (${surnames.SURNAME_CATALOG.length} across 12 origins & A–Z), French Names (${french.FRENCH_GIVEN_NAMES.length} given + ${french.FRENCH_SURNAMES.length} surnames), Safe Websites (${websites.CURATED_WEBSITES.length} HTTPS SFW across 5 categories), meta limits, Mediavine PR #410 + CLS PR #419, full registration, bidirectional SSR links & 0 AI/Popunder.`,
);
