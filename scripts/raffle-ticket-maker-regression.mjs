// Positive regression suite for /raffle-ticket-maker (Item #2421, 2026-12-29):
//  1. 4 Mediavine brand-safe event presets (School Fundraiser, Holiday Gala, Bake Sale, Community Fair),
//     sequential numbering normalization (1..500 cap, zero padding, prefix), layout pagination & sheet grid math.
//  2. WCAG AA >= 4.5:1 contrast ratio verified across all 4 preset ticket palettes & studio UI controls.
//  3. Pure-JS multi-page PDF 1.4 binary builder & strict zero-watermark assertion.
//  4. Positive SEO/GEO guardrails: <title> includes "Free Raffle Ticket Maker — Printable, No Sign-Up, No Watermark",
//     non-noindex, 0 AggregateRating, Mediavine intact, 0 Adsterra, Play Next 3-card bar,
//     sitemap, llms.txt, adPublicPaths, EN_ONLY_PATHS, and 0 cooldown diffs.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const rt = load("src/lib/generators/raffleTicket.ts");
const exporter = load("src/lib/generators/raffleTicketExport.ts");
const pageMod = load("src/app/raffle-ticket-maker/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Presets, Sequential Numbering, Pagination & Sheet Grid Geometry
// =========================================================================
assert.equal(rt.RAFFLE_PRESETS.length, 4, "Expected exactly 4 brand-safe event presets");
assert.deepEqual(
  rt.RAFFLE_PRESETS.map((p) => p.id),
  ["school-fundraiser", "holiday-gala", "bake-sale", "community-fair"],
);

const unsafePresetPattern = /\b(weapon|gun|gore|blood|kill|murder|drug|alcohol|beer|wine|vodka|nsfw|gambl|casino|sex)\b/i;
for (const preset of rt.RAFFLE_PRESETS) {
  const combined = Object.values(preset.defaults).join(" ");
  assert.doesNotMatch(combined, unsafePresetPattern, `Brand-unsafe preset copy in ${preset.id}`);
}

const clamped = rt.normalizeTicketRange(1, 900);
assert.equal(clamped.start, 1);
assert.equal(clamped.end, 500, "Range must cap at 500 tickets per batch");
assert.equal(clamped.count, 500);
assert.equal(clamped.clamped, true);

const serials = rt.buildTicketNumbers({ prefix: "RT-", startNumber: 1, endNumber: 100 });
assert.equal(serials.length, 100);
assert.equal(serials[0], "RT-001");
assert.equal(serials[99], "RT-100");

const slice = rt.getPageSlice(serials, 1, 6);
assert.equal(slice.totalPages, 17);
assert.equal(slice.items[0], "RT-007");
assert.equal(slice.items.length, 6);

for (const paper of ["letter", "a4"]) {
  for (const perPage of [2, 4, 6, 8]) {
    const grid = rt.computeSheetGrid(paper, perPage);
    assert.equal(grid.cells.length, perPage, `Expected ${perPage} cells on ${paper}`);
    for (const cell of grid.cells) {
      assert.ok(cell.x >= 0 && cell.y >= 0, "Cell origin must stay inside page");
      assert.ok(cell.x + cell.w <= grid.pageW, "Cell right edge overflows page");
      assert.ok(cell.y + cell.h <= grid.pageH, "Cell bottom edge overflows page");
      assert.equal(cell.stubW + cell.bodyW, cell.w);
    }
  }
}

assert.equal(
  rt.buildRaffleFilename(
    { prefix: "PTA-", startNumber: 1, endNumber: 100, eventTitle: "Annual School Fundraiser" },
    "pdf",
  ),
  "annual-school-fundraiser-001-100.pdf",
);

console.log("PASS 1/4: 4 brand-safe presets, numbering cap (500), pagination & Letter/A4 grid geometry verified");

// =========================================================================
// 2. WCAG AA >= 4.5:1 Contrast Verification
// =========================================================================
for (const preset of rt.RAFFLE_PRESETS) {
  const pairs = [
    ["onPrimary/primary", preset.onPrimary, preset.primary],
    ["onAccent/accent", preset.onAccent, preset.accent],
    ["ink/paper", preset.ink, preset.paper],
    ["mutedInk/paper", preset.mutedInk, preset.paper],
    ["mutedInk/stubBg", preset.mutedInk, preset.stubBg],
    ["primary/paper", preset.primary, preset.paper],
  ];
  for (const [label, fg, bg] of pairs) {
    const ratio = rt.contrastRatio(fg, bg);
    assert.ok(
      ratio >= 4.5,
      `Preset ${preset.id} pair ${label} (${fg} on ${bg}) failed WCAG AA: ${ratio.toFixed(2)}:1`,
    );
  }
}

for (const [label, bg, fg] of [
  ["Primary CTA (Cyan)", "#00e5ff", "#08080f"],
  ["Secondary Button", "#161a2e", "#f1f5ff"],
  ["Active Preset Pill", "#0d2c38", "#e0fbff"],
  ["Helper Copy", "#0e101c", "#b4bed8"],
  ["Input Field", "#0e1222", "#f1f5ff"],
]) {
  const ratio = rt.contrastRatio(bg, fg);
  assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1 < 4.5:1`);
}

console.log("PASS 2/4: All 4 preset ticket palettes & studio UI controls >= 4.5:1 WCAG AA");

// =========================================================================
// 3. Dependency-Free PDF 1.4 Writer & Strict Zero-Watermark Check
// =========================================================================
const exportSrc = read("src/lib/generators/raffleTicketExport.ts");
assert.ok(!/randomtopics\.app/i.test(exportSrc), "raffleTicketExport.ts must be strictly watermark-free");

const dummyJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0xff, 0xd9]);
const pdfBytes = exporter.buildMultiPagePdfBytes([
  { bytes: dummyJpeg, pixelWidth: 100, pixelHeight: 140, pageWidthPt: 612, pageHeightPt: 792 },
  { bytes: dummyJpeg, pixelWidth: 100, pixelHeight: 140, pageWidthPt: 612, pageHeightPt: 792 },
]);
const pdfText = new TextDecoder("latin1").decode(pdfBytes);
assert.ok(pdfText.startsWith("%PDF-1.4\n"), "PDF must start with %PDF-1.4 header");
assert.ok(pdfText.includes("/Count 2"), "PDF catalog must report 2 pages");
assert.ok(pdfText.includes("/MediaBox [0 0 612.00 792.00]"), "PDF must use exact US Letter MediaBox");
assert.ok(pdfText.trimEnd().endsWith("%%EOF"), "PDF must end with %%EOF trailer");

console.log(`PASS 3/4: Pure-JS multi-page PDF 1.4 builder (${pdfBytes.byteLength} bytes) & zero-watermark verified`);

// =========================================================================
// 4. Positive Title/SEO/GEO, Mediavine, Play Next, SSR HTML & Cooldown Audit
// =========================================================================
const pageSrc = read("src/app/raffle-ticket-maker/page.tsx");
const toolSrc = read("src/components/generators/RaffleTicketMakerTool.tsx");
const libSrc = read("src/lib/generators/raffleTicket.ts");

const TITLE = pageMod.metadata?.title?.absolute;
const DESCRIPTION = pageMod.metadata?.description;
assert.equal(typeof TITLE, "string", "metadata.title.absolute missing");
assert.equal(typeof DESCRIPTION, "string", "metadata.description missing");

assert.ok(
  TITLE.includes("Free Raffle Ticket Maker — Printable, No Sign-Up, No Watermark"),
  `TITLE must include required keyword phrase: ${TITLE}`,
);
assert.ok(TITLE.length >= 50 && TITLE.length <= 65, `TITLE length ${TITLE.length}c outside 50-65c: ${TITLE}`);
assert.ok(DESCRIPTION.length >= 135 && DESCRIPTION.length <= 160, `DESCRIPTION length ${DESCRIPTION.length}c outside 135-160c`);

assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.match(pageSrc, /robots:\s*\{\s*index:\s*true,\s*follow:\s*true\s*\}/, "Must explicitly set index: true, follow: true");
assert.ok(!/noindex/i.test(pageSrc), "Page must NOT contain noindex");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must include In Short direct answer");

// SSR render check
const ssrHtml = renderToStaticMarkup(pageMod.default());
assert.ok(ssrHtml.includes("data-raffle-ticket-studio"), "SSR HTML missing studio root");
assert.ok(ssrHtml.includes("data-raffle-preview"), "SSR HTML missing live sheet preview");
assert.ok(ssrHtml.includes('data-toy-play-next="/raffle-ticket-maker"'), "SSR HTML missing Play Next bar");
assert.ok(ssrHtml.includes('data-toy-sfx-toggle="raffle_ticket_maker"'), "SSR HTML missing Web Audio SFX toggle");
assert.doesNotMatch(ssrHtml, /noindex|AggregateRating/i, "SSR HTML must not contain noindex or AggregateRating");

// Brand safety & zero AI / zero Adsterra / zero AggregateRating / zero modal dialogs / zero my-9-games
const FORBIDDEN = /AggregateRating|adsterra|socialbar|popunder|adsbygoogle|bauval|highperformanceformat|profitableratecpm|openai|anthropic|openrouter|\/api\/ai|my\s*9\s*games|my-9-games/i;
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["RaffleTicketMakerTool.tsx", toolSrc],
  ["raffleTicket.ts", libSrc],
  ["raffleTicketExport.ts", exportSrc],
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
assert.ok(EN_ONLY_PATHS.has("/raffle-ticket-maker"), "EN_ONLY_PATHS missing /raffle-ticket-maker");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/raffle-ticket-maker"), "sitemap missing /raffle-ticket-maker");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap contains localhost");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/raffle-ticket-maker"), "adPublicPaths.json missing /raffle-ticket-maker");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/raffle-ticket-maker"), "llms.txt missing /raffle-ticket-maker");

// Play Next 3-card bar & registry wiring
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/raffle-ticket-maker" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must expose /raffle-ticket-maker",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/raffle-ticket-maker"), "RELATED_TOOLS missing /raffle-ticket-maker");
const playNext = TOY_PLAY_NEXT["/raffle-ticket-maker"];
assert.equal(playNext?.length, 3, "TOY_PLAY_NEXT must define 3 Play Next cards");
assert.equal(new Set(playNext.map((p) => p.href)).size, 3, "Play Next cards must be unique");
for (const item of playNext) {
  assert.notEqual(item.href, "/raffle-ticket-maker", "Play Next cannot self-link");
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing: ${item.href}`);
}

// Cooldown protection vs origin/main
const cooldownPageDirs = [
  "src/app/page.tsx",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/end-of-year-questions/",
  "src/app/phone-down-challenge/",
  "src/app/morse-code-generator/",
  "src/app/tier-list-maker/",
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
