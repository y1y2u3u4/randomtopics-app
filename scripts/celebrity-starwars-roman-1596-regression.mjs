// Regression test for Item #1596:
//   - /random-celebrity-generator (160 curated public figures across Actors/Musicians/Athletes/Icons/Historical)
//   - /star-wars-name-generator (unofficial fan-inspired original sci-fi syllable engine, 0 copyrighted canon names)
//   - /roman-name-generator (historically researched Tria Nomina across Male/Female/Senator/Gladiator/Imperial)
// Verifies data invariants, copyright guardrail, meta limits (Title <= 60, Description <= 155),
// SoftwareApplication + FAQPage JSON-LD, PR #410 Mediavine 3-piece, PR #419 CLS 0.0000 guardrail,
// PR #431 above-the-fold CTA placement, full site registration, bidirectional SSR links & 0 AI/Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 1596) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. Random Celebrity Generator Data & Logic ───────────────────────────────
const celebs = load("src/data/celebrities.ts");
assert.ok(
  celebs.CELEBRITIES.length >= 150,
  `Expected >= 150 curated celebrities, got ${celebs.CELEBRITIES.length}`,
);
assert.equal(
  new Set(celebs.CELEBRITIES.map((c) => c.id)).size,
  celebs.CELEBRITIES.length,
  "Celebrity IDs must be unique",
);
assert.equal(
  new Set(celebs.CELEBRITIES.map((c) => c.name.toLowerCase())).size,
  celebs.CELEBRITIES.length,
  "Celebrity names must have zero duplicates",
);
assert.deepEqual([...celebs.CELEBRITY_CATEGORIES], [
  "Actors",
  "Musicians",
  "Athletes",
  "Icons",
  "Historical",
]);
for (const cat of celebs.CELEBRITY_CATEGORIES) {
  const pool = celebs.filterCelebrities(cat);
  assert.ok(pool.length >= 30, `Category ${cat} must have >= 30 celebrities, got ${pool.length}`);
}
for (const c of celebs.CELEBRITIES) {
  assert.ok(c.era.length >= 4, `${c.name}: missing era`);
  assert.ok(c.field.length >= 4, `${c.name}: missing field`);
  assert.ok(c.bio.length >= 25, `${c.name}: bio too short`);
  assert.ok(c.partyTip.length >= 15, `${c.name}: partyTip too short`);
}
{
  const rng = makeSeededRng(101);
  const actors = celebs.filterCelebrities("Actors");
  const d1 = celebs.drawCelebrities(actors, 10, [], true, rng);
  assert.equal(d1.drawn.length, 10);
  assert.equal(new Set(d1.drawn.map((x) => x.id)).size, 10);
  const d2 = celebs.drawCelebrities(actors, 10, d1.nextUsed, true, rng);
  const seen1 = new Set(d1.drawn.map((x) => x.id));
  for (const item of d2.drawn) {
    assert.ok(!seen1.has(item.id), `No-repeat draw repeated ${item.name}`);
  }
  const copyText = celebs.formatCelebritiesCopyText(d1.drawn);
  assert.ok(copyText.includes(d1.drawn[0].name), "Celebrity copy text must include name");
  assert.ok(copyText.includes(d1.drawn[0].bio), "Celebrity copy text must include bio");
}

// ── 2. Star Wars Name Generator (Original Sci-Fi + Zero Canon Names) ─────────
const sw = load("src/data/starWarsNames.ts");
assert.deepEqual([...sw.STAR_WARS_STYLES], [
  "Jedi-inspired",
  "Smuggler",
  "Droid",
  "Bounty Hunter",
  "Alien Species",
]);
const swTotal = sw.getStarWarsPoolSize("all");
assert.ok(swTotal >= 50000, `Expected >= 50,000 original sci-fi combinations, got ${swTotal}`);
for (const style of sw.STAR_WARS_STYLES) {
  const size = sw.getStarWarsPoolSize(style);
  assert.ok(size >= 5000, `Style ${style} must have >= 5,000 combos, got ${size}`);
}
// Blocklist catches copyrighted franchise character names
for (const forbidden of [
  "Luke Skywalker",
  "Darth Vader",
  "Obi-Wan Kenobi",
  "Yoda",
  "Han Solo",
  "Leia Organa",
  "Boba Fett",
  "Ahsoka Tano",
  "Grogu",
  "R2-D2",
  "C-3PO",
  "BB-8",
  "Kylo Ren",
  "Mace Windu",
]) {
  assert.ok(
    sw.isBlockedCanonName(forbidden),
    `Blocklist must catch copyrighted character name: ${forbidden}`,
  );
}
{
  const rng = makeSeededRng(202);
  for (const style of sw.STAR_WARS_STYLES) {
    const { drawn } = sw.generateStarWarsNames(style, 10, [], true, rng);
    assert.equal(drawn.length, 10);
    for (const item of drawn) {
      assert.equal(item.style, style);
      assert.ok(!sw.isBlockedCanonName(item.name), `Generated blocked canon name: ${item.name}`);
      assert.ok(item.homeworld.length >= 4, `${item.name}: missing original homeworld`);
      assert.ok(item.backstory.length >= 35, `${item.name}: backstory too short`);
    }
  }
  // Stress-test 500 draws across all styles for zero copyrighted names
  for (let i = 0; i < 50; i++) {
    const { drawn } = sw.generateStarWarsNames("all", 10, [], false, rng);
    for (const item of drawn) {
      assert.ok(!sw.isBlockedCanonName(item.name), `Stress test hit blocked name: ${item.name}`);
    }
  }
  const sample = sw.generateStarWarsNames("all", 4, [], true, rng).drawn;
  const copyText = sw.formatStarWarsCopyText(sample);
  assert.ok(copyText.includes(sample[0].name), "Star Wars copy text must include name");
  assert.ok(copyText.includes(sample[0].backstory), "Star Wars copy text must include backstory");
}

// Verify Star Wars page & component carry unofficial disclaimer and zero copyrighted character names
const swPageSrc = read("src/app/star-wars-name-generator/page.tsx");
const swCompSrc = read("src/components/generators/StarWarsNameGenerator.tsx");
assert.match(swPageSrc, /unofficial fan-inspired/i, "Star Wars page must state unofficial fan-inspired disclaimer");
assert.match(swCompSrc, /unofficial fan-inspired/i, "Star Wars component must display unofficial fan-inspired disclaimer");
const BANNED_CANON_COPY = /\b(skywalker|vader|kenobi|yoda|han solo|organa|palpatine|boba fett|ahsoka|grogu|chewbacca|r2-d2|c-3po|bb-8|kylo ren|anakin|darth maul)\b/i;
assert.doesNotMatch(swPageSrc, BANNED_CANON_COPY, "Star Wars page copy must not reproduce copyrighted character names");
assert.doesNotMatch(swCompSrc, BANNED_CANON_COPY, "Star Wars component must not reproduce copyrighted character names");

// ── 3. Roman Name Generator (Historically Researched Tria Nomina) ────────────
const roman = load("src/data/romanNames.ts");
assert.deepEqual([...roman.ROMAN_STYLES], [
  "Male",
  "Female",
  "Senator",
  "Gladiator",
  "Imperial",
]);
assert.ok(roman.ROMAN_PRAENOMINA.length >= 16, "Expected >= 16 classical praenomina");
assert.ok(roman.ROMAN_NOMINA.length >= 30, "Expected >= 30 classical nomina");
assert.ok(roman.ROMAN_COGNOMINA.length >= 30, "Expected >= 30 classical cognomina");
assert.ok(roman.ROMAN_GLADIATORS.length >= 24, "Expected >= 24 classical gladiators");
assert.ok(roman.getRomanPoolSize("all") >= 10000, "Expected >= 10,000 Roman combinations");
{
  const rng = makeSeededRng(303);
  for (const style of roman.ROMAN_STYLES) {
    const { drawn } = roman.generateRomanNames(style, 6, [], true, rng);
    assert.equal(drawn.length, 6);
    for (const item of drawn) {
      assert.equal(item.style, style);
      assert.ok(item.latinSummary.length >= 10, `${item.fullName}: missing Latin summary`);
      assert.ok(item.historicalNote.length >= 30, `${item.fullName}: missing historical note`);
      if (style === "Male" || style === "Senator" || style === "Imperial") {
        assert.equal(item.parts.length, 3, `${style} must have 3 Tria Nomina parts`);
        assert.ok(item.abbreviation, `${style} must include epigraphic abbreviation`);
      } else if (style === "Female") {
        assert.equal(item.parts.length, 2, "Female Roman name must have Nomen + Cognomen");
      } else if (style === "Gladiator") {
        assert.equal(item.parts.length, 2, "Gladiator must have Arena Name + Fighting Class");
      }
    }
  }
  const sample = roman.generateRomanNames("Senator", 3, [], true, rng).drawn;
  const copyText = roman.formatRomanCopyText(sample);
  assert.ok(copyText.includes(sample[0].fullName), "Roman copy text must include fullName");
  assert.ok(copyText.includes(sample[0].latinSummary), "Roman copy text must include Latin meaning");
}

// ── 4. Routes, Meta, SoftwareApplication + FAQPage, PR #410/#419/#431 & Links ─
const ROUTES = [
  {
    path: "/random-celebrity-generator",
    file: "src/app/random-celebrity-generator/page.tsx",
    component: "src/components/generators/RandomCelebrityGenerator.tsx",
    filterMarker: "CELEBRITY_CATEGORIES.map",
    expectedNext: [
      "/charades-generator",
      "/pictionary-word-generator",
      "/random-marvel-character-generator",
    ],
  },
  {
    path: "/star-wars-name-generator",
    file: "src/app/star-wars-name-generator/page.tsx",
    component: "src/components/generators/StarWarsNameGenerator.tsx",
    filterMarker: "STAR_WARS_STYLES.map",
    expectedNext: [
      "/planet-name-generator",
      "/cyberpunk-name-generator",
      "/character-name-generator",
    ],
  },
  {
    path: "/roman-name-generator",
    file: "src/app/roman-name-generator/page.tsx",
    component: "src/components/generators/RomanNameGenerator.tsx",
    filterMarker: "ROMAN_STYLES.map",
    expectedNext: [
      "/viking-name-generator",
      "/surname-generator",
      "/character-name-generator",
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

// PR #419 & PR #431 shell guardrails intact
assert.ok(
  shellSrc.includes("xl:max-w-[calc(100%-332px)]"),
  "GeneratorPageShell must preserve PR #419 300px sidebar reservation",
);
assert.match(
  shellSrc,
  /<header\s+className=/,
  "GeneratorPageShell must preserve PR #431 <header> hero coupling",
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
  assert.ok(src.includes('schemaType="SoftwareApplication"'), `${r.path}: must emit SoftwareApplication JSON-LD`);
  assert.ok(src.includes("compactHeroOnMobile"), `${r.path}: must enable compactHeroOnMobile for ATF CTA`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQPage JSON-LD wiring`);
  assert.ok(!src.includes("next/link"), `${r.path}: cross-tool links must use native <a href>, not next/link`);
  assert.ok(!src.includes("</script>"), `${r.path}: must not contain raw </script>`);

  // PR #431: primary Generate CTA (btn-generate) must appear in order-1 BEFORE filter pills
  const jsxPart = compSrc.slice(compSrc.indexOf('id="tool"'));
  assert.ok(jsxPart.includes("order-1"), `${r.component}: missing order-1 primary CTA container`);
  assert.ok(jsxPart.includes("btn-generate"), `${r.component}: missing btn-generate primary CTA`);
  assert.ok(
    jsxPart.indexOf("btn-generate") < jsxPart.indexOf(r.filterMarker),
    `${r.component}: primary Generate CTA must precede filter pills for ATF adhesion clearance`,
  );

  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);
  assert.ok(compSrc.includes('track("copy_result"'), `${r.component}: must emit copy_result`);
  assert.ok(compSrc.includes("localStorage"), `${r.component}: must persist favorites locally`);

  assert.doesNotMatch(src, BANNED_AD_OR_AI, `${r.file}: forbidden ad/popup/AI pattern`);
  assert.doesNotMatch(compSrc, BANNED_AD_OR_AI, `${r.component}: forbidden ad/popup/AI pattern`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // Verify 300px ToolSidebar renders native <a href> links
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

// ── 5. Bidirectional SSR Internal Links from Sibling Pages ───────────────────
for (const [file, target] of [
  ["src/app/charades-generator/page.tsx", "/random-celebrity-generator"],
  ["src/app/pictionary-word-generator/page.tsx", "/random-celebrity-generator"],
  ["src/app/random-character-generator/page.tsx", "/random-celebrity-generator"],
  ["src/app/random-marvel-character-generator/page.tsx", "/random-celebrity-generator"],
  ["src/app/random-movie-generator/page.tsx", "/random-celebrity-generator"],
  ["src/app/planet-name-generator/page.tsx", "/star-wars-name-generator"],
  ["src/app/cyberpunk-name-generator/page.tsx", "/star-wars-name-generator"],
  ["src/app/superhero-name-generator/page.tsx", "/star-wars-name-generator"],
  ["src/app/character-name-generator/page.tsx", "/star-wars-name-generator"],
  ["src/app/viking-name-generator/page.tsx", "/roman-name-generator"],
  ["src/app/god-name-generator/page.tsx", "/roman-name-generator"],
  ["src/app/french-name-generator/page.tsx", "/roman-name-generator"],
  ["src/app/german-name-generator/page.tsx", "/roman-name-generator"],
  ["src/app/surname-generator/page.tsx", "/roman-name-generator"],
  ["src/app/character-name-generator/page.tsx", "/roman-name-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: Item #1596 verified — Celebrities (${celebs.CELEBRITIES.length} across 5 categories), Star Wars (${swTotal.toLocaleString("en-US")}+ original sci-fi combos, 0 canon names), Roman (${roman.getRomanPoolSize("all").toLocaleString("en-US")} Tria Nomina combos), SoftwareApplication + FAQPage JSON-LD, Mediavine PR #410 + CLS PR #419 + ATF CTA PR #431, full registration & bidirectional SSR links.`,
);
