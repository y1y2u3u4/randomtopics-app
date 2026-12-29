// Positive regression suite for /tier-list-maker (Item #2410, 2026-12-29):
//  1. 4 Mediavine brand-safe presets (Snacks, Movies, Gaming Genres, Pizza Toppings) + state CRUD
//     (add/rename/recolor/reorder/delete rows, drag/drop/reorder cards, text & image card add, URL hash codec).
//  2. WCAG AA >= 4.5:1 contrast ratio verified across all 12 tier swatches & primary controls.
//  3. Local HTML5 Canvas 1600px HD PNG layout math & strict zero-watermark assertion.
//  4. Positive SEO/GEO guardrails: <title> MUST include "Free Tier List Maker — No Sign-Up, No Watermark"
//     within 50-60 chars, non-noindex, 0 AggregateRating, Mediavine intact, 0 Adsterra,
//     Play Next 3-card bar, sitemap, llms.txt, adPublicPaths, EN_ONLY_PATHS, SSR hubs & 0 cooldown diffs.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const tl = load("src/lib/generators/tierList.ts");
const exporter = load("src/lib/generators/tierListExport.ts");
const pageMod = load("src/app/tier-list-maker/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Presets, Row CRUD, Card Drag/Reorder & Share Hash Round-Trip
// =========================================================================
assert.equal(tl.TIER_LIST_PRESETS.length, 4, "Expected exactly 4 brand-safe presets");
const presetIds = tl.TIER_LIST_PRESETS.map((p) => p.id);
assert.deepEqual(presetIds, ["snacks", "movies", "gaming-genres", "pizza-toppings"]);

const unsafePresetPattern = /\b(weapon|gun|gore|blood|kill|murder|drug|alcohol|beer|wine|vodka|nsfw|gambl|casino|sex)\b/i;
for (const preset of tl.TIER_LIST_PRESETS) {
  assert.equal(preset.items.length, 12, `Preset ${preset.id} must have 12 items`);
  assert.equal(new Set(preset.items.map((i) => i.slug)).size, 12, `Duplicate slug in ${preset.id}`);
  for (const item of preset.items) {
    assert.doesNotMatch(item.label, unsafePresetPattern, `Brand-unsafe preset item: ${item.label}`);
  }
}

// Initial snacks board has 3 starter placements (S/A/B) + 9 unranked = 12 total
let state = tl.createPresetState("snacks", { includeStarterPlacements: true });
assert.equal(state.tiers.length, 6);
assert.deepEqual(state.tiers.map((t) => t.label), ["S", "A", "B", "C", "D", "F"]);
assert.equal(tl.countRankedItems(state), 3);
assert.equal(tl.countTotalItems(state), 12);
assert.equal(state.pool.length, 9);

// Move an unranked item into S tier before the first S-tier item
const movingId = state.pool[0].id;
const firstSId = state.placements["tier-s"][0].id;
state = tl.moveTierItem(state, movingId, "tier-s", firstSId);
assert.equal(state.placements["tier-s"][0].id, movingId, "Card should insert before target item");
assert.equal(state.placements["tier-s"][1].id, firstSId);
assert.equal(tl.countRankedItems(state), 4);

// Add row, rename, recolor, move up/down, delete row (rescues items back to pool)
state = tl.addTierRow(state, "GOAT", "#20c997");
assert.equal(state.tiers.length, 7);
const addedRow = state.tiers[6];
assert.equal(addedRow.label, "GOAT");
state = tl.moveTierItem(state, movingId, addedRow.id);
state = tl.moveTierRow(state, addedRow.id, "up");
assert.equal(state.tiers[5].id, addedRow.id, "Added row should move up one slot");
state = tl.updateTierRow(state, addedRow.id, { label: "S++", color: "#ff4757" });
assert.equal(state.tiers[5].label, "S++");
assert.equal(state.tiers[5].color, "#ff4757");
state = tl.removeTierRow(state, addedRow.id);
assert.equal(state.tiers.length, 6);
assert.ok(state.pool.some((i) => i.id === movingId), "Deleting a row must rescue its items to pool");

// Add text cards & local image cards
const textAdded = tl.addTextCards(state, "Ramen, Tacos\nSushi", { emoji: "🍜", accent: "#ffd43b" });
assert.equal(textAdded.addedCount, 3);
assert.equal(tl.countTotalItems(textAdded.state), 15);
const imgAdded = tl.addImageCards(textAdded.state, [{ label: "My Photo", imageUrl: "blob:local-demo" }]);
assert.equal(imgAdded.addedCount, 1);
assert.equal(tl.countTotalItems(imgAdded.state), 16);

// URL hash share codec round-trip
const encoded = tl.encodeTierListHash(textAdded.state);
const decoded = tl.decodeTierListHash(encoded);
assert.ok(decoded, "Decoded share hash must succeed");
assert.equal(decoded.title, textAdded.state.title);
assert.equal(decoded.tiers.length, textAdded.state.tiers.length);
assert.equal(tl.countTotalItems(decoded), tl.countTotalItems(textAdded.state));

// Unrank all & clear board
const unranked = tl.unrankAllItems(textAdded.state);
assert.equal(tl.countRankedItems(unranked), 0);
assert.equal(unranked.pool.length, 15);
const cleared = tl.clearBoardItems(unranked);
assert.equal(tl.countTotalItems(cleared), 0);

console.log("PASS 1/4: 4 brand-safe presets, row CRUD, card drag/reorder & share hash verified");

// =========================================================================
// 2. WCAG AA >= 4.5:1 Contrast Verification
// =========================================================================
for (const swatch of tl.TIER_COLOR_SWATCHES) {
  const ink = tl.getReadableInk(swatch.hex);
  const ratio = tl.contrastRatio(swatch.hex, ink);
  assert.ok(
    ratio >= 4.5,
    `Swatch ${swatch.name} (${swatch.hex}) with ${ink} failed WCAG AA: ${ratio.toFixed(2)}:1`,
  );
}
for (const [label, bg, fg] of [
  ["Primary CTA (Cyan)", "#00e5ff", "#08080f"],
  ["Secondary Button", "#161a2e", "#f1f5ff"],
  ["Active Preset Pill", "#0d2c38", "#e0fbff"],
  ["Delete Row Button", "#3b1520", "#ffd6de"],
  ["Helper Copy", "#0e0e1a", "#b4bed8"],
]) {
  const ratio = tl.contrastRatio(bg, fg);
  assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1 < 4.5:1`);
}

console.log(`PASS 2/4: All ${tl.TIER_COLOR_SWATCHES.length} tier swatches & UI button palettes >= 4.5:1 WCAG AA`);

// =========================================================================
// 3. Local 1600px HD PNG Export Layout & Strict Zero-Watermark Check
// =========================================================================
const exportSrc = read("src/lib/generators/tierListExport.ts");
assert.equal(exporter.TIER_EXPORT_WIDTH, 1600);
assert.ok(!/randomtopics\.app/i.test(exportSrc), "tierListExport.ts must be strictly watermark-free (no domain text)");
const layout = exporter.computeTierListExportLayout(state);
assert.equal(layout.width, 1600);
assert.ok(layout.height >= 420, `Expected export height >= 420, got ${layout.height}`);
assert.equal(layout.rows.length, state.tiers.length);
assert.equal(exporter.buildTierListFilename("Best Snacks Tier List"), "best-snacks-tier-list.png");

console.log(`PASS 3/4: 1600px HD watermark-free PNG exporter layout verified (height=${layout.height}px)`);

// =========================================================================
// 4. Positive Title/SEO/GEO, Mediavine, Play Next, SSR HTML & Cooldown Audit
// =========================================================================
const pageSrc = read("src/app/tier-list-maker/page.tsx");
const toolSrc = read("src/components/generators/TierListMakerTool.tsx");
const libSrc = read("src/lib/generators/tierList.ts");

const TITLE = pageMod.metadata?.title?.absolute;
const DESCRIPTION = pageMod.metadata?.description;
assert.equal(typeof TITLE, "string", "metadata.title.absolute missing");
assert.equal(typeof DESCRIPTION, "string", "metadata.description missing");

// Positive ChatGPT hard-filter assertions for /tier-list-maker <title>
assert.ok(
  TITLE.includes("Free Tier List Maker — No Sign-Up, No Watermark"),
  `TITLE must include "Free Tier List Maker — No Sign-Up, No Watermark": ${TITLE}`,
);
assert.ok(TITLE.length >= 50 && TITLE.length <= 60, `TITLE length ${TITLE.length}c outside 50-60c: ${TITLE}`);
assert.ok(DESCRIPTION.length >= 135 && DESCRIPTION.length <= 155, `DESCRIPTION length ${DESCRIPTION.length}c outside 135-155c`);

assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.match(pageSrc, /robots:\s*\{\s*index:\s*true,\s*follow:\s*true\s*\}/, "Must explicitly set index: true, follow: true");
assert.ok(!/noindex/i.test(pageSrc), "Page must NOT contain noindex");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must include In Short direct answer");
assert.ok(pageSrc.includes('const UPDATED = "2026-12-29"'), "Updated date must be 2026-12-29");

// SSR render check: Play Next 3-card bar, board, sound toggle, zero noindex/AggregateRating
const ssrHtml = renderToStaticMarkup(pageMod.default());
assert.ok(ssrHtml.includes("data-tier-board"), "SSR HTML missing tier board");
assert.ok(ssrHtml.includes('data-toy-play-next="/tier-list-maker"'), "SSR HTML missing Play Next bar");
assert.ok(ssrHtml.includes('data-toy-sfx-toggle="tier_list_maker"'), "SSR HTML missing Web Audio SFX toggle");
assert.doesNotMatch(ssrHtml, /noindex|AggregateRating/i, "SSR HTML must not contain noindex or AggregateRating");

// Brand safety & zero AI / zero Adsterra / zero AggregateRating / zero modal dialogs
const FORBIDDEN = /AggregateRating|adsterra|socialbar|popunder|adsbygoogle|bauval|highperformanceformat|profitableratecpm|openai|anthropic|openrouter|\/api\/ai|my\s*9\s*games|my-9-games/i;
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["TierListMakerTool.tsx", toolSrc],
  ["tierList.ts", libSrc],
  ["tierListExport.ts", exportSrc],
]) {
  assert.doesNotMatch(src, FORBIDDEN, `${label}: forbidden token detected`);
}
assert.doesNotMatch(toolSrc, /<dialog\b|createPortal\(|aria-modal=/i, "Tool must not use modal/dialog overlays");

// Mediavine tag intact & public/ads.txt absent
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

// Sitemap, EN_ONLY_PATHS, adPublicPaths, llms.txt
assertSitemap(sitemap);
assert.ok(EN_ONLY_PATHS.has("/tier-list-maker"), "EN_ONLY_PATHS missing /tier-list-maker");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/tier-list-maker"), "sitemap missing /tier-list-maker");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap contains localhost");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/tier-list-maker"), "adPublicPaths.json missing /tier-list-maker");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/tier-list-maker"), "llms.txt missing /tier-list-maker");

// Play Next 3-card bar & uncooled SSR hub wiring
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/tier-list-maker" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must expose /tier-list-maker on Homepage, /categories & Footer",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/tier-list-maker"), "RELATED_TOOLS missing /tier-list-maker");
const playNext = TOY_PLAY_NEXT["/tier-list-maker"];
assert.equal(playNext?.length, 3, "TOY_PLAY_NEXT must define 3 Play Next cards");
assert.equal(new Set(playNext.map((p) => p.href)).size, 3, "Play Next cards must be unique");
for (const item of playNext) {
  assert.notEqual(item.href, "/tier-list-maker", "Play Next cannot self-link");
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing: ${item.href}`);
}
for (const hubFile of [
  "src/app/ship-tier-list/page.tsx",
  "src/app/ship-dynamic-template/page.tsx",
  "src/app/my-9-albums/page.tsx",
  "src/app/my-9-books/page.tsx",
]) {
  assert.ok(read(hubFile).includes('"/tier-list-maker"'), `${hubFile} missing SSR inbound link`);
}

// Cooldown protection vs origin/main (PR #531-#544 + protected pages + Wave-45/46)
const cooldownPageDirs = [
  "src/app/page.tsx",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/end-of-year-questions/",
  "src/app/phone-down-challenge/",
  "src/app/morse-code-generator/",
  "src/app/wheel-of-names/",
  "src/app/random-marvel-character-generator/",
  "src/app/question-of-the-day/",
  "src/app/random-movie-generator/",
  "src/app/random-country-generator/",
  "src/app/aesthetic-bio-maker/",
  "src/app/yo-mama-randomizer/",
  "src/app/speech/",
  "src/app/es/conversation/",
  "src/app/wu-tang-name-generator/",
  "src/app/es/ruleta-de-letras/",
  "src/app/2027-bingo-card/",
  "src/app/username-generator/",
  "src/app/japanese-name-generator/",
  "src/app/decision-maker/",
  "src/app/god-name-generator/",
  "src/app/random-4-digit-number-generator/",
  "src/app/roast-me-in-one-sentence/",
  "src/app/catchphrase-generator/",
  "src/app/es/nombres-de-free-fire/",
  "src/app/es/page.tsx",
  "src/app/pt/page.tsx",
  "src/app/tr/page.tsx",
  "src/app/random-food-generator/",
  "src/app/charades/",
  "src/app/would-you-rather/",
  "src/app/truth-or-dare/",
  "src/app/this-or-that/",
  "src/app/trivia-questions/",
  "src/app/writing/",
  "src/app/journal-prompts/",
  "src/app/friends-wrapped/",
  "src/app/fantasy-world-generator/",
  "src/app/fantasy-map-maker/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPageDirs) {
      assert.ok(!df.startsWith(cp), `Cooldown/protected page modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

console.log(`PASS 4/4: Positive title (${TITLE.length}c), non-noindex, 0 AggregateRating, Mediavine, Play Next (3 cards), sitemap=${sitemap.length} & 0 cooldown diffs verified`);
