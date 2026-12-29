// Positive regression suite for /ambigram-generator (Item #2431, 2026-12-29):
//  1. 100% zero-AI pure SVG 180° rotational engine: exact involution across 676 A-Z pairs,
//     3 distinct styles (Modern Geometric / Gothic Ink / Clean Brush), 4 brand-safe presets,
//     honest symmetry scoring & sanitization.
//  2. WCAG AA >= 4.5:1 contrast ratio verified across all 5 studio themes & UI controls.
//  3. Strict watermark-free SVG/PNG/1080x1350 card export helpers & filenames.
//  4. Positive SEO/GEO guardrails: Title, Description, non-noindex, 0 AggregateRating,
//     Mediavine intact, 0 Adsterra, Play Next 3-card bar, sitemap, llms.txt, adPublicPaths,
//     EN_ONLY_PATHS, SSR hub links & 0 cooldown diffs vs origin/main.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const amb = load("src/lib/generators/ambigram.ts");
const exporter = load("src/lib/generators/ambigramExport.ts");
const pageMod = load("src/app/ambigram-generator/page.tsx");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Rotational Engine Invariants, 3 Visual Styles & 4 Brand-Safe Presets
// =========================================================================
assert.equal(amb.AMBIGRAM_STYLES.length, 3, "Expected exactly 3 visual styles");
assert.deepEqual(
  amb.AMBIGRAM_STYLES.map((s) => s.id),
  ["geometric", "gothic", "brush"],
);

assert.equal(amb.AMBIGRAM_PRESETS.length, 4, "Expected exactly 4 instant-try presets");
const unsafePattern = /\b(weapon|gun|gore|blood|kill|murder|drug|alcohol|beer|wine|vodka|nsfw|gambl|casino|sex|devil|evil|hell)\b/i;
for (const preset of amb.AMBIGRAM_PRESETS) {
  const combined = `${preset.label} ${preset.top} ${preset.bottom} ${preset.note}`;
  assert.doesNotMatch(combined, unsafePattern, `Brand-unsafe preset copy: ${preset.id}`);
  const layout = amb.layoutAmbigram(preset.top, preset.mode === "dual" ? preset.bottom : preset.top);
  assert.ok(layout.symmetryScore >= 85, `Preset ${preset.id} symmetry score too low: ${layout.symmetryScore}`);
}

// Verify exact rotational involution on all 26x26 pairs + unequal dual words
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (const a of alphabet) {
  for (const b of alphabet) {
    const l = amb.layoutAmbigram(a + b);
    const rot = amb.rotateLayout(l.cells);
    assert.deepEqual(rot.map((c) => c.id), l.cells.map((c) => c.id), `Single-word rotational symmetry failed for ${a + b}`);
    assert.deepEqual(amb.rotateLayout(rot), l.cells);
  }
}

for (const [top, bottom] of [
  ["SWIMS", "SWIMS"],
  ["WOW", "MOM"],
  ["SUNS", "SUNS"],
  ["EMMA", "EMMA"],
  ["LOVE", "LIFE"],
  ["DREAM", "SHINE"],
  ["NOON", "STARS"],
]) {
  const l = amb.layoutAmbigram(top, bottom);
  const rot = amb.rotateLayout(l.cells);
  assert.equal(l.cells.map((c) => c.front).join(""), top);
  assert.equal(rot.map((c) => c.front).join(""), bottom);
  assert.deepEqual(amb.rotateLayout(rot), l.cells);

  const svgs = new Set();
  for (const style of ["geometric", "gothic", "brush"]) {
    const out = amb.renderAmbigramSvg({ top, bottom, style, shadowStyle: "neon" });
    assert.ok(out.width > 80 && out.height === 160, `Invalid SVG dimensions for ${top}/${bottom}/${style}`);
    assert.match(out.svg, /^<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.match(out.svg, /<path\b/);
    assert.doesNotMatch(out.svg, /undefined|NaN|Infinity|<text\b|<image\b/i);
    svgs.add(out.svg);
  }
  assert.equal(svgs.size, 3, `All 3 styles must render distinct SVG markup for ${top}/${bottom}`);
}

// Honest symmetry scoring differentiates natural pairs vs challenging pairs
const swimsScore = amb.layoutAmbigram("SWIMS").symmetryScore;
const wowMomScore = amb.layoutAmbigram("WOW", "MOM").symmetryScore;
const trickyScore = amb.layoutAmbigram("KJQF").symmetryScore;
assert.equal(swimsScore, 100, "SWIMS must score 100% natural symmetry");
assert.equal(wowMomScore, 100, "WOW <-> MOM must score 100% natural symmetry");
assert.ok(trickyScore < 75, `Tricky KJQF score should honestly be <75%, got ${trickyScore}`);

// Sanitization strips non-alpha safely & caps at 12 letters
assert.equal(amb.sanitizeAmbigramWord("  123hello!world999  "), "HELLOWORLD");
assert.equal(amb.sanitizeAmbigramWord("<svg>abcdefghijklmnop"), "SVGABCDEFGHI");

console.log("PASS 1/4: 676 A-Z rotational pairs, 3 distinct SVG styles, 4 presets & honest symmetry scoring verified");

// =========================================================================
// 2. WCAG AA >= 4.5:1 Contrast Verification
// =========================================================================
assert.ok(amb.AMBIGRAM_THEMES.length >= 5, "Expected at least 5 studio color themes");
for (const theme of amb.AMBIGRAM_THEMES) {
  for (const [label, fg, bg] of [
    ["ink/stageBg", theme.ink, theme.stageBg],
    ["ink/bg", theme.ink, theme.bg],
    ["labelInk/bg", theme.labelInk, theme.bg],
    ["labelInk/stageBg", theme.labelInk, theme.stageBg],
  ]) {
    const ratio = amb.contrastRatio(fg, bg);
    assert.ok(
      ratio >= 4.5,
      `Theme ${theme.id} ${label} (${fg} on ${bg}) failed WCAG AA: ${ratio.toFixed(2)}:1`,
    );
  }
}

for (const [label, bg, fg] of [
  ["Primary Flip CTA", "#00e5ff", "#08080f"],
  ["Secondary Button", "#161a2e", "#f1f5ff"],
  ["Active Pill", "#0d2c38", "#e0fbff"],
  ["Helper Copy", "#0e101c", "#b8c3de"],
  ["Input Field", "#121629", "#f1f5ff"],
]) {
  const ratio = amb.contrastRatio(bg, fg);
  assert.ok(ratio >= 4.5, `${label} contrast ${ratio.toFixed(2)}:1 < 4.5:1`);
}

console.log("PASS 2/4: All 5 themes & studio UI controls >= 4.5:1 WCAG AA");

// =========================================================================
// 3. Watermark-Free Exporters & Filenames
// =========================================================================
const exportSrc = read("src/lib/generators/ambigramExport.ts");
assert.ok(!/randomtopics\.app/i.test(exportSrc), "ambigramExport.ts must be strictly watermark-free");
assert.equal(exporter.SHARE_CARD_WIDTH, 1080);
assert.equal(exporter.SHARE_CARD_HEIGHT, 1350);
assert.equal(
  exporter.buildAmbigramFilename("SWIMS", "SWIMS", "geometric", "transparent", "png"),
  "ambigram-swims-geometric-transparent.png",
);
assert.equal(
  exporter.buildAmbigramFilename("WOW", "MOM", "brush", "1080x1350-card", "png"),
  "ambigram-wow-mom-brush-1080x1350-card.png",
);

console.log("PASS 3/4: Watermark-free SVG/PNG/1080x1350 card exporters & filenames verified");

// =========================================================================
// 4. Positive SEO/GEO, Mediavine, Play Next, SSR HTML & Cooldown Audit
// =========================================================================
const pageSrc = read("src/app/ambigram-generator/page.tsx");
const toolSrc = read("src/components/generators/AmbigramGeneratorTool.tsx");
const libSrc = read("src/lib/generators/ambigram.ts");

const TITLE = pageMod.metadata?.title?.absolute;
const DESCRIPTION = pageMod.metadata?.description;
assert.equal(typeof TITLE, "string", "metadata.title.absolute missing");
assert.equal(typeof DESCRIPTION, "string", "metadata.description missing");
assert.ok(TITLE.includes("Ambigram Generator"), `TITLE must include Ambigram Generator: ${TITLE}`);
assert.ok(TITLE.length >= 50 && TITLE.length <= 62, `TITLE length ${TITLE.length}c outside 50-62c: ${TITLE}`);
assert.ok(DESCRIPTION.length >= 135 && DESCRIPTION.length <= 160, `DESCRIPTION length ${DESCRIPTION.length}c outside 135-160c`);

assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.match(pageSrc, /robots:\s*\{\s*index:\s*true,\s*follow:\s*true\s*\}/, "Must explicitly set index: true, follow: true");
assert.ok(!/noindex/i.test(pageSrc), "Page must NOT contain noindex");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must include In Short direct answer");

// SSR render check
const ssrHtml = renderToStaticMarkup(pageMod.default());
assert.ok(ssrHtml.includes("data-ambigram-studio"), "SSR HTML missing studio root");
assert.ok(ssrHtml.includes("data-ambigram-stage"), "SSR HTML missing live stage");
assert.ok(ssrHtml.includes("data-ambigram-flip-btn"), "SSR HTML missing Flip 180° button");
assert.ok(ssrHtml.includes('data-toy-play-next="/ambigram-generator"'), "SSR HTML missing Play Next bar");
assert.ok(ssrHtml.includes('data-toy-sfx-toggle="ambigram_generator"'), "SSR HTML missing Web Audio SFX toggle");
assert.doesNotMatch(ssrHtml, /noindex|AggregateRating/i, "SSR HTML must not contain noindex or AggregateRating");

// Brand safety & zero AI / zero Adsterra / zero AggregateRating / zero modal dialogs / zero my-9-games
const FORBIDDEN = /AggregateRating|adsterra|socialbar|popunder|adsbygoogle|bauval|highperformanceformat|profitableratecpm|openai|anthropic|openrouter|\/api\/ai|my\s*9\s*games|my-9-games/i;
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["AmbigramGeneratorTool.tsx", toolSrc],
  ["ambigram.ts", libSrc],
  ["ambigramExport.ts", exportSrc],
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
assert.ok(EN_ONLY_PATHS.has("/ambigram-generator"), "EN_ONLY_PATHS missing /ambigram-generator");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/ambigram-generator"), "sitemap missing /ambigram-generator");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap contains localhost");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/ambigram-generator"), "adPublicPaths.json missing /ambigram-generator");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/ambigram-generator"), "llms.txt missing /ambigram-generator");

// Play Next 3-card bar & registry wiring
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/ambigram-generator" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must expose /ambigram-generator",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/ambigram-generator"), "RELATED_TOOLS missing /ambigram-generator");
const playNext = TOY_PLAY_NEXT["/ambigram-generator"];
assert.equal(playNext?.length, 3, "TOY_PLAY_NEXT must define 3 Play Next cards");
assert.equal(new Set(playNext.map((p) => p.href)).size, 3, "Play Next cards must be unique");
for (const item of playNext) {
  assert.notEqual(item.href, "/ambigram-generator", "Play Next cannot self-link");
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing: ${item.href}`);
}

// Verify uncooled hub SSR links
for (const hubPath of [
  "src/components/generators/TextToolPage.tsx",
  "src/app/pixel-font-generator/page.tsx",
  "src/app/case-converter/page.tsx",
  "src/app/character-counter/page.tsx",
]) {
  assert.ok(read(hubPath).includes("/ambigram-generator"), `Uncooled hub missing SSR link: ${hubPath}`);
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
  "src/app/raffle-ticket-maker/",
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
