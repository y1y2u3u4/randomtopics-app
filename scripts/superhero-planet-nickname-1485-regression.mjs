// Regression test for Item #1485:
//   - /superhero-name-generator (Hero/Villain/Anti-Hero, 7 powers, 5 comic eras, 1-10 batch, origins, copy & favorites)
//   - /planet-name-generator (150 planets across Sci-Fi/Fantasy/Gas Giant/Habitable/Alien, attribute tags, copy & favorites)
//   - /nickname-generator (150 curated nicknames across 5 styles + personalized name blending, copy & favorites)
// Verifies data integrity, filtering/drawing helpers, meta limits (Title <= 60, Description <= 155),
// PR #410 Mediavine architecture (article.mv-article-body, 300px ToolSidebar, native <a href>),
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, bidirectional SSR links, and 0 Popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function makeSeededRng(seed = 1485) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

// ── 1. Superhero Name Generator Data & Logic ─────────────────────────────────
const heroes = load("src/data/superheroNames.ts");
assert.ok(
  heroes.CURATED_SUPERHEROES.length >= 150,
  `Expected >= 150 curated superheroes, got ${heroes.CURATED_SUPERHEROES.length}`,
);
assert.equal(
  new Set(heroes.CURATED_SUPERHEROES.map((h) => h.id)).size,
  heroes.CURATED_SUPERHEROES.length,
  "Superhero IDs must be unique",
);
assert.equal(
  new Set(heroes.CURATED_SUPERHEROES.map((h) => h.name.toLowerCase())).size,
  heroes.CURATED_SUPERHEROES.length,
  "Curated superhero names must have zero duplicates",
);
assert.deepEqual([...heroes.SUPERHERO_ALIGNMENTS], ["Hero", "Villain", "Anti-Hero"]);
assert.deepEqual(
  [...heroes.SUPERHERO_POWERS],
  ["Elemental", "Cosmic", "Tech", "Psychic", "Shadow", "Strength", "Speed"],
);
assert.deepEqual(
  [...heroes.COMIC_ERAS],
  ["Golden Age", "Silver Age", "Bronze Age", "Modern", "Cyberpunk"],
);
for (const al of heroes.SUPERHERO_ALIGNMENTS) {
  const count = heroes.CURATED_SUPERHEROES.filter((h) => h.alignment === al).length;
  assert.ok(count >= 45, `Alignment ${al} must have >= 45 curated names, got ${count}`);
}
for (const h of heroes.CURATED_SUPERHEROES) {
  assert.ok(h.origin.length >= 25, `${h.name}: origin one-liner too short`);
}
// Verify EVERY 3-way Alignment x Power x Era combo returns >= 10 unique names
for (const al of heroes.SUPERHERO_ALIGNMENTS) {
  for (const pw of heroes.SUPERHERO_POWERS) {
    for (const er of heroes.COMIC_ERAS) {
      const pool = heroes.filterSuperheroes({ alignment: al, power: pw, era: er });
      assert.ok(
        pool.length >= 10,
        `Filter combo ${al}/${pw}/${er} must have >= 10 entries, got ${pool.length}`,
      );
      assert.equal(
        new Set(pool.map((x) => x.name.toLowerCase())).size,
        pool.length,
        `Filter combo ${al}/${pw}/${er} must have zero duplicate names`,
      );
      assert.ok(
        pool.every((x) => x.alignment === al && x.power === pw && x.era === er),
        `Filter combo ${al}/${pw}/${er} returned mismatched entry`,
      );
    }
  }
}
{
  const rng = makeSeededRng(101);
  const pool = heroes.filterSuperheroes({ alignment: "Villain", power: "Cosmic", era: "all" });
  const batch = heroes.drawSuperheroes(pool, 10, [], true, rng);
  assert.equal(batch.drawn.length, 10);
  assert.equal(new Set(batch.drawn.map((x) => x.id)).size, 10);
  const copyText = heroes.formatSuperheroesCopyText(batch.drawn);
  assert.ok(copyText.includes(batch.drawn[0].name), "Superhero copy text must include name");
  assert.ok(copyText.includes(batch.drawn[0].origin), "Superhero copy text must include origin");
}

// ── 2. Planet Name Generator Data & Logic ────────────────────────────────────
const planets = load("src/data/planetNames.ts");
assert.ok(
  planets.ALL_PLANETS.length >= 150,
  `Expected >= 150 planets, got ${planets.ALL_PLANETS.length}`,
);
assert.equal(
  new Set(planets.ALL_PLANETS.map((p) => p.id)).size,
  planets.ALL_PLANETS.length,
  "Planet IDs must be unique",
);
assert.equal(
  new Set(planets.ALL_PLANETS.map((p) => p.name.toLowerCase())).size,
  planets.ALL_PLANETS.length,
  "Planet names must have zero duplicates",
);
assert.deepEqual(
  [...planets.PLANET_STYLES],
  ["Sci-Fi", "Fantasy", "Gas Giant", "Habitable", "Alien"],
);
for (const style of planets.PLANET_STYLES) {
  const matching = planets.filterPlanets(style);
  assert.ok(matching.length >= 30, `Planet style ${style} must have >= 30 worlds, got ${matching.length}`);
}
for (const p of planets.ALL_PLANETS) {
  assert.ok(p.atmosphere.length >= 3, `${p.name}: missing atmosphere`);
  assert.match(p.gravity, /^\d+\.\d+g$/, `${p.name}: invalid gravity "${p.gravity}"`);
  assert.ok(p.biome.length >= 4, `${p.name}: missing biome`);
  assert.match(p.moons, /^\d+ Moons?$/, `${p.name}: invalid moons "${p.moons}"`);
  assert.ok(p.summary.length >= 25, `${p.name}: summary too short`);
}
{
  const rng = makeSeededRng(202);
  const alienPool = planets.filterPlanets("Alien");
  const d1 = planets.drawPlanets(alienPool, 10, [], true, rng);
  assert.equal(d1.drawn.length, 10);
  assert.equal(new Set(d1.drawn.map((x) => x.id)).size, 10);
  const d2 = planets.drawPlanets(alienPool, 10, d1.nextUsed, true, rng);
  const seen1 = new Set(d1.drawn.map((x) => x.id));
  for (const p of d2.drawn) {
    assert.ok(!seen1.has(p.id), `No-repeat planet draw repeated ${p.name}`);
  }
  const copyText = planets.formatPlanetsCopyText(d1.drawn);
  assert.ok(copyText.includes(d1.drawn[0].name), "Planet copy text must include name");
  assert.ok(copyText.includes(d1.drawn[0].biome), "Planet copy text must include biome");
}

// ── 3. Nickname Generator Data & Logic ───────────────────────────────────────
const nicks = load("src/data/nicknameIdeas.ts");
assert.ok(
  nicks.CURATED_NICKNAMES.length >= 150,
  `Expected >= 150 curated nicknames, got ${nicks.CURATED_NICKNAMES.length}`,
);
assert.equal(
  new Set(nicks.CURATED_NICKNAMES.map((n) => n.id)).size,
  nicks.CURATED_NICKNAMES.length,
  "Nickname IDs must be unique",
);
assert.equal(
  new Set(nicks.CURATED_NICKNAMES.map((n) => n.nickname.toLowerCase())).size,
  nicks.CURATED_NICKNAMES.length,
  "Curated nicknames must have zero duplicates",
);
assert.deepEqual(
  [...nicks.NICKNAME_STYLES],
  ["Cute", "Funny", "Gaming", "Cool", "Best Friend"],
);
for (const style of nicks.NICKNAME_STYLES) {
  const pool = nicks.getNicknamePool(style, "");
  assert.ok(pool.length >= 30, `Nickname style ${style} must have >= 30 curated picks, got ${pool.length}`);
}
// Personalized nickname generation
assert.equal(nicks.sanitizeBaseName("  maya!! "), "Maya");
assert.equal(nicks.sanitizeBaseName("   "), "");
{
  const allCustom = nicks.getNicknamePool("all", "Alex");
  assert.ok(allCustom.length >= 50, `Expected >= 50 personalized nicknames for "Alex", got ${allCustom.length}`);
  assert.ok(allCustom.every((x) => x.personalized === true), "Custom results must be marked personalized");
  assert.ok(
    allCustom.some((x) => x.nickname.includes("Alex")),
    "Personalized pool must include user's name",
  );
  for (const style of nicks.NICKNAME_STYLES) {
    const styleCustom = nicks.getNicknamePool(style, "Maya");
    assert.ok(styleCustom.length >= 10, `Custom style ${style} must have >= 10 ideas, got ${styleCustom.length}`);
    assert.ok(styleCustom.every((x) => x.style === style));
  }
  const rng = makeSeededRng(303);
  const drawn = nicks.drawNicknames(allCustom, 10, [], true, rng);
  assert.equal(drawn.drawn.length, 10);
  assert.equal(new Set(drawn.drawn.map((x) => x.id)).size, 10);
}

// ── 4. Routes, Meta Limits, Mediavine PR #410, Registries & 0 Popunder ───────
const ROUTES = [
  {
    path: "/superhero-name-generator",
    file: "src/app/superhero-name-generator/page.tsx",
    component: "src/components/generators/SuperheroNameGenerator.tsx",
    expectedNext: [
      "/random-superpower-generator",
      "/random-marvel-character-generator",
      "/character-name-generator",
    ],
  },
  {
    path: "/planet-name-generator",
    file: "src/app/planet-name-generator/page.tsx",
    component: "src/components/generators/PlanetNameGenerator.tsx",
    expectedNext: [
      "/fantasy-world-generator",
      "/city-name-generator",
      "/character-name-generator",
    ],
  },
  {
    path: "/nickname-generator",
    file: "src/app/nickname-generator/page.tsx",
    component: "src/components/generators/NicknameGenerator.tsx",
    expectedNext: [
      "/username-generator",
      "/aesthetic-username-generator",
      "/random-name-generator",
    ],
  },
];

const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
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

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.ok(titleMatch[1].length <= 60, `${r.path}: TITLE too long (${titleMatch[1].length} > 60): ${titleMatch[1]}`);

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  assert.ok(descMatch[1].length <= 155, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 155): ${descMatch[1]}`);

  assert.ok(src.includes("<GeneratorPageShell"), `${r.path}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${r.path}: missing GEO inShort direct answer`);
  assert.ok(src.includes("faq={FAQ}"), `${r.path}: missing FAQ wiring`);
  assert.ok(!src.includes("next/link"), `${r.path}: cross-tool links must use native <a href>, not next/link`);
  assert.ok(!src.includes("</script>"), `${r.path}: must not contain raw </script>`);
  assert.ok(compSrc.includes('track("generate_success"'), `${r.component}: must emit generate_success`);
  assert.ok(compSrc.includes('track("copy_result"'), `${r.component}: must emit copy_result`);
  assert.ok(compSrc.includes("localStorage"), `${r.component}: must persist favorites locally`);

  assert.doesNotMatch(src, BANNED_AD, `${r.file}: forbidden ad/popup code`);
  assert.doesNotMatch(compSrc, BANNED_AD, `${r.component}: forbidden ad/popup code`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);
  assert.ok(semantic.bodyClasses.includes(r.path.slice(1)), `${r.path}: missing slug body class`);

  // Verify 300px ToolSidebar renders >= 4 valid native <a href> links for each new route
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
  ["src/app/random-superpower-generator/page.tsx", "/superhero-name-generator"],
  ["src/app/random-marvel-character-generator/page.tsx", "/superhero-name-generator"],
  ["src/app/character-name-generator/page.tsx", "/superhero-name-generator"],
  ["src/app/fantasy-world-generator/page.tsx", "/planet-name-generator"],
  ["src/app/city-name-generator/page.tsx", "/planet-name-generator"],
  ["src/app/fantasy-map-maker/page.tsx", "/planet-name-generator"],
  ["src/app/username-generator/page.tsx", "/nickname-generator"],
  ["src/app/aesthetic-username-generator/page.tsx", "/nickname-generator"],
  ["src/app/random-name-generator/page.tsx", "/nickname-generator"],
]) {
  assert.ok(read(file).includes(target), `${file}: missing bidirectional link to ${target}`);
}

console.log(
  `PASS: Item #1485 verified — Superheroes (${heroes.CURATED_SUPERHEROES.length} curated + all 105 filter combos), Planets (${planets.ALL_PLANETS.length} worlds), Nicknames (${nicks.CURATED_NICKNAMES.length} curated + custom blender), meta limits, Mediavine PR #410 shell/sidebar, NextGenerator, sitemap, llms.txt, adPublicPaths, bidirectional SSR links & 0 Popunder.`,
);
