// Regression suite for /ascii-art-generator (Item #2358, 2026-12-28):
//  1. 8 built-in FIGlet / Unicode banner fonts: uniform glyph height & width across A-Z0-9,
//     non-empty ink, borders, spacing, wrapping, and edge-case handling.
//  2. Local Canvas Image-to-ASCII RGBA engine: 6 density ramps, luminance ordering,
//     width bounds (24..160), aspect ratio scaling, invert symmetry, contrast & alpha handling.
//  3. PNG export layout & 5 themes (including Transparent).
//  4. SEO/GEO, Mediavine brand safety (0 Adsterra/SocialBar/Popunder/AI/YMYL/AggregateRating/My 9 Games),
//     bidirectional uncooled SSR hub links, sitemap, llms.txt, adPublicPaths & 0 cooldown diffs.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const fontsMod = load("src/lib/generators/asciiFonts.ts");
const imageMod = load("src/lib/generators/asciiImage.ts");
const pngMod = load("src/lib/generators/asciiPngExport.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const { NEXT_STEPS, EXTRA_CATEGORY_FAMILIES } = load("src/data/nextCards.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. 8 Built-in FIGlet / Unicode Fonts & Framing
// =========================================================================
assert.ok(fontsMod.ASCII_FONTS.length >= 8, `Expected >=8 built-in fonts, got ${fontsMod.ASCII_FONTS.length}`);
const alnum = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789");

for (const font of fontsMod.ASCII_FONTS) {
  for (const ch of alnum) {
    const glyph = fontsMod.getGlyphForFont(font.id, ch);
    assert.equal(glyph.length, font.height, `${font.id} glyph '${ch}' row count mismatch`);
    const widths = new Set(glyph.map((row) => [...row].length));
    assert.equal(widths.size, 1, `${font.id} glyph '${ch}' has uneven row widths: ${[...widths]}`);
    const hasInk = glyph.some((row) => row.replace(/[\s\u2800]/g, "").length > 0);
    assert.ok(hasInk, `${font.id} glyph '${ch}' has no visible ink`);
  }

  const rendered = fontsMod.renderTextAscii("ASCII 2027!", {
    font: font.id,
    letterSpacing: 1,
    frame: "none",
    maxLineChars: 0,
  });
  assert.ok(rendered.art.length > 0, `${font.id}: rendered empty art`);
  assert.ok(rendered.lines >= 2 && rendered.lines <= font.height, `${font.id}: unexpected line count ${rendered.lines}`);
  assert.ok(rendered.width >= 10, `${font.id}: unexpected width ${rendered.width}`);
}

// Framing checks
for (const frame of ["single", "double", "comment", "hash"]) {
  const res = fontsMod.renderTextAscii("HI", { font: "block", frame, letterSpacing: 1 });
  const lines = res.art.split("\n");
  assert.equal(lines.length, 6, `frame=${frame}: expected 4 content rows + 2 border rows`);
  const topW = [...lines[0]].length;
  for (const line of lines) {
    assert.equal([...line].length, topW, `frame=${frame}: uneven framed width`);
  }
}

// Empty input & multi-line wrapping
assert.equal(fontsMod.renderTextAscii("   ", { font: "standard" }).art, "");
const wrapped = fontsMod.renderTextAscii("HELLO WORLD ASCII", { font: "mini", maxLineChars: 8 });
assert.ok(wrapped.lines >= 7, `Expected wrapped multi-line output, got ${wrapped.lines} rows`);

console.log(`PASS 1/4: ${fontsMod.ASCII_FONTS.length} built-in FIGlet/Unicode fonts, 36 glyphs each, frames & wrapping verified`);

// =========================================================================
// 2. Local Canvas Image-to-ASCII Engine (RGBA Math)
// =========================================================================
assert.ok(imageMod.ASCII_DENSITY_SETS.length >= 6, `Expected >=6 density sets, got ${imageMod.ASCII_DENSITY_SETS.length}`);
assert.equal(imageMod.clampAsciiWidth(10), imageMod.MIN_ASCII_WIDTH);
assert.equal(imageMod.clampAsciiWidth(500), imageMod.MAX_ASCII_WIDTH);
assert.equal(imageMod.clampAsciiWidth(80), 80);

const dims = imageMod.computeTargetDimensions(400, 200, 80, 0.5);
assert.deepEqual(dims, { columns: 80, rows: 20 });

// Build a 4x2 test RGBA gradient: pixel 0 black, pixel 1 dark gray, pixel 2 light gray, pixel 3 white
// Row 2: transparent white (alpha=0 -> composites to black), red, green, blue
const rgba = new Uint8ClampedArray([
  0, 0, 0, 255,
  85, 85, 85, 255,
  170, 170, 170, 255,
  255, 255, 255, 255,
  255, 255, 255, 0,
  255, 0, 0, 255,
  0, 255, 0, 255,
  0, 0, 255, 255,
]);

for (const d of imageMod.ASCII_DENSITY_SETS) {
  const ramp = Array.from(d.ramp);
  const normal = imageMod.rgbaGridToAscii(rgba, 4, 2, { density: d.id, invert: false, contrast: 1.0 });
  const inverted = imageMod.rgbaGridToAscii(rgba, 4, 2, { density: d.id, invert: true, contrast: 1.0 });
  const nLines = normal.art.split("\n");
  const iLines = inverted.art.split("\n");
  assert.equal(nLines.length, 2);
  assert.equal([...nLines[0]][0], ramp[0], `${d.id}: black should map to ramp[0]`);
  assert.equal([...nLines[0]][3], ramp[ramp.length - 1], `${d.id}: white should map to ramp[last]`);
  assert.equal([...nLines[1]][0], ramp[0], `${d.id}: transparent pixel should map to dark backdrop`);
  // Invert symmetry for black/white extremes
  assert.equal([...iLines[0]][0], ramp[ramp.length - 1], `${d.id}: inverted black should map to ramp[last]`);
  assert.equal([...iLines[0]][3], ramp[0], `${d.id}: inverted white should map to ramp[0]`);
}

console.log(`PASS 2/4: ${imageMod.ASCII_DENSITY_SETS.length} image density sets, luminance, invert symmetry & alpha compositing verified`);

// =========================================================================
// 3. PNG Export Layout & Themes
// =========================================================================
assert.ok(pngMod.ASCII_THEMES.length >= 5, "Expected >=5 PNG themes");
assert.ok(pngMod.ASCII_THEMES.some((t) => t.bg === null), "Expected transparent PNG theme");
const smallLayout = pngMod.computeAsciiPngLayout("HELLO\nWORLD");
assert.ok(smallLayout.width >= 320 && smallLayout.width <= 2400);
assert.ok(smallLayout.height >= 180 && smallLayout.height <= 2400);
const wideArt = Array.from({ length: 60 }, () => "@".repeat(160)).join("\n");
const wideLayout = pngMod.computeAsciiPngLayout(wideArt);
assert.ok(wideLayout.width <= 2400 && wideLayout.height <= 2400, "PNG canvas dimensions must stay clamped <=2400px");

console.log("PASS 3/4: PNG export layout bounds & 5 themes verified");

// =========================================================================
// 4. SEO/GEO, Mediavine Guardrails, Uncooled SSR Inlinks & Cooldown Audit
// =========================================================================
const pageSrc = read("src/app/ascii-art-generator/page.tsx");
const toolSrc = read("src/components/generators/AsciiArtGeneratorTool.tsx");
const fontsSrc = read("src/lib/generators/asciiFonts.ts");
const imageSrc = read("src/lib/generators/asciiImage.ts");
const pngSrc = read("src/lib/generators/asciiPngExport.ts");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
const descMatch = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/);
assert.ok(titleMatch && descMatch, "Missing TITLE or DESCRIPTION");
const TITLE = titleMatch[1];
const DESCRIPTION = descMatch[1];

assert.ok(TITLE.length >= 45 && TITLE.length <= 58, `TITLE length ${TITLE.length}c outside 45-58c: ${TITLE}`);
assert.ok(DESCRIPTION.length >= 140 && DESCRIPTION.length <= 155, `DESCRIPTION length ${DESCRIPTION.length}c outside 140-155c: ${DESCRIPTION}`);
assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must include In Short direct answer");
assert.ok(
  pageSrc.includes('const UPDATED = "2026-12-28"') || pageSrc.includes('updated="2026-12-28"'),
  "Updated date must be 2026-12-28",
);

const FORBIDDEN = /AggregateRating|adsterra|socialbar|popunder|adsbygoogle|openai|anthropic|openrouter|\/api\/ai|my\s*9\s*games|my-9-games|investment advice|medical advice|tax advice/i;
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["AsciiArtGeneratorTool.tsx", toolSrc],
  ["asciiFonts.ts", fontsSrc],
  ["asciiImage.ts", imageSrc],
  ["asciiPngExport.ts", pngSrc],
]) {
  assert.doesNotMatch(src, FORBIDDEN, `${label}: forbidden token detected`);
}

// Mediavine tag intact & public/ads.txt absent
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

// Sitemap, EN_ONLY_PATHS, adPublicPaths, llms.txt
assertSitemap(sitemap);
assert.ok(EN_ONLY_PATHS.has("/ascii-art-generator"), "EN_ONLY_PATHS missing /ascii-art-generator");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/ascii-art-generator"), "sitemap missing /ascii-art-generator");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap contains localhost");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/ascii-art-generator"), "adPublicPaths.json missing /ascii-art-generator");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/ascii-art-generator"), "llms.txt missing /ascii-art-generator");

// Uncooled bidirectional SSR hub links
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/ascii-art-generator" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must expose /ascii-art-generator on Homepage, /categories & Footer",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/ascii-art-generator"), "RELATED_TOOLS missing /ascii-art-generator");
assert.equal(NEXT_GENERATORS["/ascii-art-generator"]?.length, 3, "NEXT_GENERATORS missing 3 cards");
assert.ok(NEXT_STEPS["/ascii-art-generator"]?.next?.href, "NEXT_STEPS missing /ascii-art-generator");
assert.ok(
  EXTRA_CATEGORY_FAMILIES.some((fam) => fam.some((item) => item.href === "/ascii-art-generator")),
  "EXTRA_CATEGORY_FAMILIES missing /ascii-art-generator",
);
for (const hubFile of [
  "src/components/generators/TextToolPage.tsx",
  "src/app/pixel-font-generator/page.tsx",
  "src/app/case-converter/page.tsx",
  "src/app/character-counter/page.tsx",
]) {
  assert.ok(read(hubFile).includes('"/ascii-art-generator"'), `${hubFile} missing SSR inbound link to /ascii-art-generator`);
}
for (const outHref of [
  "/pixel-font-generator",
  "/fancy-text-generator",
  "/glitch-text-generator",
  "/small-caps-generator",
  "/case-converter",
  "/character-counter",
]) {
  assert.ok(pageSrc.includes(`href="${outHref}"`), `/ascii-art-generator missing reciprocal outbound link ${outHref}`);
}

// Cooldown protection vs origin/main (Wave-45/46/47 PR #531/#532/#533/#534 + #272/#273/#274 + /my-9-games)
const cooldownPageDirs = [
  // PR #534 Wave-47
  "src/app/username-generator/",
  "src/app/japanese-name-generator/",
  "src/app/decision-maker/",
  "src/app/god-name-generator/",
  "src/app/random-4-digit-number-generator/",
  "src/app/roast-me-in-one-sentence/",
  // PR #533
  "src/app/catchphrase-generator/",
  "src/app/es/nombres-de-free-fire/",
  "src/app/es/page.tsx",
  "src/app/pt/page.tsx",
  "src/app/random-food-generator/",
  "src/app/tr/page.tsx",
  // PR #532
  "src/app/spin-the-bottle/",
  // PR #531
  "src/app/es/question-generator/",
  "src/app/fantasy-world-generator/",
  "src/app/fantasy-map-maker/",
  "src/app/friends-wrapped/",
  "src/app/journal-prompts/",
  "src/app/trivia-questions/",
  "src/app/would-you-rather/",
  "src/app/writing/",
  "src/app/2027-bingo-card/",
  // Wave-45/46 + #272/#273/#274 + /my-9-games
  "src/app/yo-mama-randomizer/",
  "src/app/wheel-of-names/",
  "src/app/speech/",
  "src/app/coin-flip/",
  "src/app/wu-tang-name-generator/",
  "src/app/charades/",
  "src/app/nickname-generator/",
  "src/app/question-of-the-day/",
  "src/app/last-name-generator/",
  "src/app/es/conversation/",
  "src/app/random-country-generator/",
  "src/app/random-word-generator/",
  "src/app/headcanon-generator/",
  "src/app/german-name-generator/",
  "src/app/number-randomizer/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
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

console.log(`PASS 4/4: SEO/GEO (title=${TITLE.length}c, desc=${DESCRIPTION.length}c), Mediavine, sitemap=${sitemap.length}, uncooled SSR hubs & 0 cooldown diffs verified`);
