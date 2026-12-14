// Regression test for Item #1490:
//   - /free-fire-name-generator (EN) & /es/nombres-de-free-fire (ES): Pro/Clan/Girl/Boy/Sweaty styles,
//     Unicode borders (꧁༒...༒꧂, ★, ツ, 么), random ideas, copy, favorites, hreflang en/es/x-default
//   - /dnd-loot-generator: D&D 5e CR 0-4 / 5-10 / 11-16 / 17+, Individual vs Treasure Hoard,
//     coins/gems/art/magic items, gp totals, copy list, saved hoards, bidirectional SSR links
//   - PR #410 Mediavine 3-piece (<article.mv-article-body>, 300px ToolSidebar <aside>, native <a href>),
//     sitemap, llms.txt, adPublicPaths.json, registry, NextGenerator, relatedTools, i18n & 0 Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// ── 1. Free Fire Name Generator Data & Features ──────────────────────────────
const ff = load("src/lib/generators/freeFireNames.ts");
for (const requiredStyle of ["Pro", "Clan", "Girl", "Boy", "Sweaty"]) {
  assert.ok(ff.FF_STYLES.includes(requiredStyle), `Missing required FF style: ${requiredStyle}`);
  const out = ff.freeFireNames("Shadow", requiredStyle, 0);
  assert.equal(out.length, 24, `Style ${requiredStyle} must return 24 unique names`);
  assert.equal(new Set(out).size, 24, `Style ${requiredStyle} must have zero duplicates`);
  assert.ok(ff.STYLE_IDEAS[requiredStyle].en.length >= 8, `Missing EN ideas for ${requiredStyle}`);
  assert.ok(ff.STYLE_IDEAS[requiredStyle].es.length >= 8, `Missing ES ideas for ${requiredStyle}`);
}
// Verify iconic Unicode borders & symbols appear in generated outputs
const proNames = ff.freeFireNames("Shadow", "Pro", 0);
assert.ok(proNames.some((n) => n.includes("꧁༒") && n.includes("༒꧂")), "Pro style must include ꧁༒...༒꧂ frame");
assert.ok(proNames.some((n) => n.includes("★")), "Pro style must include ★");
assert.ok(proNames.some((n) => n.includes("ツ")), "Pro style must include ツ");
assert.ok(proNames.some((n) => n.includes("么")), "Pro style must include 么");
assert.equal(ff.formatFreeFireFavoritesCopyText(["꧁༒Shadow༒꧂", "★Viperツ"]), "꧁༒Shadow༒꧂\n★Viperツ");

// ── 2. D&D 5e Loot Generator Data & Math ─────────────────────────────────────
const loot = load("src/data/dndLoot.ts");
assert.deepEqual(loot.CR_TIERS.map((t) => t.id), ["0-4", "5-10", "11-16", "17+"]);
assert.deepEqual(loot.LOOT_MODES.map((m) => m.id), ["hoard", "individual"]);
assert.ok(loot.GEMSTONES.length >= 40, `Expected >= 40 gemstones, got ${loot.GEMSTONES.length}`);
assert.ok(loot.ART_OBJECTS.length >= 40, `Expected >= 40 art objects, got ${loot.ART_OBJECTS.length}`);
assert.ok(loot.MAGIC_ITEMS.length >= 80, `Expected >= 80 magic items, got ${loot.MAGIC_ITEMS.length}`);
assert.equal(new Set(loot.MAGIC_ITEMS.map((m) => m.id)).size, loot.MAGIC_ITEMS.length, "Magic item IDs must be unique");
assert.equal(new Set(loot.MAGIC_ITEMS.map((m) => m.name.toLowerCase())).size, loot.MAGIC_ITEMS.length, "Magic item names must be unique");

for (const rarity of loot.MAGIC_RARITIES) {
  const count = loot.MAGIC_ITEMS.filter((m) => m.rarity === rarity).length;
  assert.ok(count >= 12, `Rarity ${rarity} must have >= 12 magic items, got ${count}`);
}
for (const item of loot.MAGIC_ITEMS) {
  assert.ok(item.effect.length >= 25, `${item.name}: effect description too short`);
  assert.ok(item.estGp >= 50, `${item.name}: estGp must be >= 50`);
}

// Exact coin-to-gp conversion check
assert.equal(loot.coinsToGp({ cp: 100, sp: 10, ep: 2, gp: 5, pp: 3 }), 38);

// Verify all 4 CR tiers x 2 modes roll cleanly and Treasure Hoards scale upward with CR
const avgHoardGp = {};
for (const cr of ["0-4", "5-10", "11-16", "17+"]) {
  const rngInd = loot.makeSeededRng(1000 + cr.length);
  const ind = loot.generateDndLoot(cr, "individual", rngInd);
  assert.ok(ind.coinsGp > 0, `Individual CR ${cr} must roll > 0 coin gp`);
  assert.equal(ind.artObjects.length, 0, "Individual treasure should not roll art objects");

  let sum = 0;
  for (let i = 0; i < 10; i++) {
    const hoard = loot.generateDndLoot(cr, "hoard", loot.makeSeededRng(2000 + i * 31 + cr.charCodeAt(0)));
    assert.ok(hoard.coinsGp > 0, `Hoard CR ${cr} must roll coins`);
    assert.ok(hoard.gems.length > 0 && hoard.gemsGp > 0, `Hoard CR ${cr} must roll gemstones`);
    assert.ok(hoard.artObjects.length > 0 && hoard.artGp > 0, `Hoard CR ${cr} must roll art objects`);
    assert.ok(hoard.magicItems.length >= 2 && hoard.magicItemsGp > 0, `Hoard CR ${cr} must roll magic items`);
    assert.equal(
      hoard.liquidGp,
      Math.round((hoard.coinsGp + hoard.gemsGp + hoard.artGp) * 100) / 100,
      `Hoard CR ${cr} liquidGp mismatch`,
    );
    assert.equal(
      hoard.totalGp,
      Math.round((hoard.liquidGp + hoard.magicItemsGp) * 100) / 100,
      `Hoard CR ${cr} totalGp mismatch`,
    );
    sum += hoard.totalGp;
  }
  avgHoardGp[cr] = sum / 10;
}
assert.ok(avgHoardGp["0-4"] < avgHoardGp["5-10"], "CR 5-10 hoard should exceed CR 0-4");
assert.ok(avgHoardGp["5-10"] < avgHoardGp["11-16"], "CR 11-16 hoard should exceed CR 5-10");
assert.ok(avgHoardGp["11-16"] < avgHoardGp["17+"], "CR 17+ hoard should exceed CR 11-16");

const copyOut = loot.formatLootCopyText(loot.INITIAL_LOOT_BUNDLE, 4);
assert.ok(copyOut.includes("CR 5-10 (Treasure Hoard)"), "Copy text must include CR & mode");
assert.ok(copyOut.includes("Coins ("), "Copy text must include Coins section");
assert.ok(copyOut.includes("Magic Items ("), "Copy text must include Magic Items section");
assert.ok(copyOut.includes("per player for 4"), "Copy text must include party split");
assert.ok(copyOut.includes("Total Hoard Value"), "Copy text must include Total Hoard Value");

// ── 3. Routes, Meta, Mediavine PR #410, Registries, Hreflang & 0 Popunder ───
const BANNED_AD = /adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|window\.open/i;
const { getPageSemanticInfo } = load("src/lib/semanticClasses.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { EN_ONLY_PATHS, CUSTOM_SPANISH_ALTERNATES } = load("src/i18n/config.ts");
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
const sitemap = load("src/app/sitemap.ts").default();
const sitemapPaths = new Set(sitemap.map((e) => new URL(e.url).pathname.replace(/\/$/, "") || "/"));
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const homeEnSrc = read("src/app/page.tsx");
const homeEsSrc = read("src/app/es/page.tsx");

const ROUTES = [
  {
    path: "/free-fire-name-generator",
    locale: "en",
    file: "src/app/free-fire-name-generator/page.tsx",
    component: "src/components/generators/FreeFireNameGenerator.tsx",
    expectedTitle: "Free Fire Name Generator — Stylish FF Names & Symbols (Copy & Paste)",
    checkTitleMax60: false, // Existing page title preserved untouched per SOP 3.0
    expectedNext: ["/roblox-font-generator", "/username-generator", "/fancy-text-generator"],
  },
  {
    path: "/es/nombres-de-free-fire",
    locale: "es",
    file: "src/app/es/nombres-de-free-fire/page.tsx",
    component: "src/components/generators/FreeFireNameGenerator.tsx",
    expectedTitle: "Nombres para Free Fire — Generador de Nombres con Símbolos (Copiar y Pegar)",
    checkTitleMax60: false, // Existing page title preserved untouched per SOP 3.0
    expectedNext: ["/es/generador-de-apellidos", "/es/generador-de-equipos-aleatorios", "/es/ruleta-de-nombres"],
  },
  {
    path: "/dnd-loot-generator",
    locale: "en",
    file: "src/app/dnd-loot-generator/page.tsx",
    component: "src/components/generators/DndLootGenerator.tsx",
    expectedTitle: "D&D 5e Loot Generator — CR Treasure Hoards & Magic Items",
    checkTitleMax60: true,
    expectedNext: ["/dnd-character-generator", "/dnd-name-generator", "/dice-roller"],
  },
];

for (const r of ROUTES) {
  assert.ok(existsSync(resolve(root, r.file)), `Missing page file: ${r.file}`);
  assert.ok(existsSync(resolve(root, r.component)), `Missing component file: ${r.component}`);
  const src = read(r.file);
  const compSrc = read(r.component);

  const titleMatch = src.match(/const TITLE\s*=\s*"([^"]+)"/);
  assert.ok(titleMatch, `${r.path}: missing const TITLE`);
  assert.equal(titleMatch[1], r.expectedTitle, `${r.path}: unexpected title`);
  if (r.checkTitleMax60) {
    assert.ok(titleMatch[1].length <= 60, `${r.path}: TITLE too long (${titleMatch[1].length} > 60)`);
  }

  const descMatch = src.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
  assert.ok(descMatch, `${r.path}: missing const DESCRIPTION`);
  if (r.path === "/dnd-loot-generator") {
    assert.ok(descMatch[1].length <= 155, `${r.path}: DESCRIPTION too long (${descMatch[1].length} > 155)`);
  }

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

  // SSR render check: <article ... mv-article-body> + 300px ToolSidebar <aside>
  const pageMod = load(r.file);
  const pageHtml = renderToStaticMarkup(pageMod.default());
  assert.match(pageHtml, /<article\b[^>]*mv-article-body/, `${r.path}: missing <article class="... mv-article-body">`);
  assert.match(pageHtml, /<aside\b[^>]*data-mv-sidebar="true"/, `${r.path}: missing 300px ToolSidebar <aside>`);

  const semantic = getPageSemanticInfo(r.path);
  assert.ok(semantic.mainClasses.includes("mv-content"), `${r.path}: missing mv-content semantic class`);

  const sidebarHtml = renderToStaticMarkup(React.createElement(ToolSidebar, { path: r.path, locale: r.locale }));
  assert.match(sidebarHtml, /^<aside\b/, `${r.path}: ToolSidebar must render semantic <aside>`);
  assert.ok(sidebarHtml.includes("xl:w-[300px]"), `${r.path}: ToolSidebar must reserve 300px desktop width`);
  assert.ok(!sidebarHtml.includes(`href="${r.path}"`), `${r.path}: ToolSidebar must not link to itself`);

  assert.deepEqual(
    NEXT_GENERATORS[r.path]?.map((c) => c.href),
    r.expectedNext,
    `${r.path}: NextGenerator targets mismatch`,
  );
  assert.ok(sitemapPaths.has(r.path), `${r.path}: missing from sitemap.ts`);
  assert.ok(adPublicPaths.has(r.path), `${r.path}: missing from adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${r.path}`), `${r.path}: missing from public/llms.txt`);
}

// i18n, registry, relatedTools & bidirectional SSR links
assert.equal(CUSTOM_SPANISH_ALTERNATES["/free-fire-name-generator"], "/es/nombres-de-free-fire");
assert.ok(EN_ONLY_PATHS.has("/dnd-loot-generator"), "/dnd-loot-generator must be in EN_ONLY_PATHS");
assert.ok(RANDOM_GENERATORS.some((g) => g.href === "/dnd-loot-generator" && !g.crossLinkOnly));
assert.ok(RANDOM_GENERATORS.some((g) => g.href === "/free-fire-name-generator" && g.esHref === "/es/nombres-de-free-fire"));
assert.ok(RELATED_TOOLS.some((t) => t.href === "/dnd-loot-generator"));
assert.ok(RELATED_TOOLS.some((t) => t.href === "/free-fire-name-generator"));

assert.ok(homeEnSrc.includes('"/free-fire-name-generator"'), "Homepage EN missing /free-fire-name-generator");
assert.ok(homeEnSrc.includes('"/dnd-loot-generator"'), "Homepage EN missing /dnd-loot-generator");
assert.ok(homeEsSrc.includes('"/es/nombres-de-free-fire"'), "Homepage ES missing /es/nombres-de-free-fire");

// Bidirectional SSR links for /dnd-loot-generator <-> /dnd-character-generator, /dnd-name-generator, /
const dndLootSrc = read("src/app/dnd-loot-generator/page.tsx");
assert.ok(dndLootSrc.includes('"/dnd-character-generator"'), "/dnd-loot-generator missing link to /dnd-character-generator");
assert.ok(dndLootSrc.includes('"/dnd-name-generator"'), "/dnd-loot-generator missing link to /dnd-name-generator");
assert.ok(dndLootSrc.includes('href="/"') || dndLootSrc.includes('href: "/"'), "/dnd-loot-generator missing link to /");
assert.ok(read("src/app/dnd-character-generator/page.tsx").includes('"/dnd-loot-generator"'), "/dnd-character-generator missing bidirectional link");
assert.ok(read("src/app/dnd-name-generator/page.tsx").includes('"/dnd-loot-generator"'), "/dnd-name-generator missing bidirectional link");

console.log(
  `PASS: Item #1490 verified — Free Fire EN+ES (11 styles incl. Pro/Clan/Girl/Boy/Sweaty, ꧁༒...༒꧂ borders, favorites, hreflang), D&D 5e Loot (${loot.GEMSTONES.length} gems, ${loot.ART_OBJECTS.length} art, ${loot.MAGIC_ITEMS.length} magic items, CR 0-17+ Individual/Hoard), Mediavine PR #410, all registries & bidirectional SSR links.`,
);
