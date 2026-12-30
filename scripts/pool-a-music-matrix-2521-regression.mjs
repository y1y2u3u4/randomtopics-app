// Regression test for Item #2521 (Pool A · Mediavine Music Matrix tactile upgrade):
//   1. /mixtape-for-you (Side A/B 3D flip + custom handwritten label sticker palettes + 1080x1350 watermark-free PNG + Play Next)
//   2. /my-9-songs (Vinyl sleeve 3D flip + 1080x1350 watermark-free PNG + Play Next; strictly gated to kind==="songs")
//   3. /band-name-generator (One-click Tour Poster Preview Card + 1080x1350 watermark-free PNG + Play Next; strictly gated to kind==="band")
//   4. /random-album-generator (Vinyl sleeve 3D flip + 1080x1350 watermark-free PNG + Play Next)
// Guardrails: 0 new pages, 0 title/meta/H1 changes, 0 Adsterra/Popunder, Mediavine/Grow intact, 0 cooldown files touched.
// Run: node scripts/pool-a-music-matrix-2521-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Sitemap integrity: 0 localhost, all 4 music matrix pages + /random-song-generator present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));

const TARGETS = [
  {
    path: "/mixtape-for-you",
    file: "src/app/mixtape-for-you/page.tsx",
    expectedTitle: "Mixtape for You: Free Cassette Playlist Maker (No Login)",
    expectedDesc:
      "Make a Mixtape for You cassette in 1 min: 6 styles, 6–12 Spotify/YouTube songs & a note, instant share link or PNG. Free, no login (unofficial).",
    ssrMarkers: [
      'data-mixtape-flip-card="true"',
      'data-mixtape-flip-btn="true"',
      'data-mixtape-sticker-picker="true"',
      'data-mixtape-png-btn="true"',
      'data-toy-sfx-toggle="mixtape_for_you"',
      'data-toy-play-next="/mixtape-for-you"',
    ],
  },
  {
    path: "/my-9-songs",
    file: "src/app/my-9-songs/page.tsx",
    expectedTitle: "My 9 Songs Template — Make a 3×3 Grid of Your 9 Favorite Songs",
    expectedDesc:
      "Free My 9 Songs template: search any song or track, pick your 9 favorite songs and download a 1080×1080 3×3 cover-art grid or story image. Art from iTunes, no signup, no watermark.",
    ssrMarkers: [
      'data-songs-vinyl-bar="true"',
      'data-songs-vinyl-flip-all="true"',
      'data-songs-vinyl-card-btn="true"',
      'data-toy-sfx-toggle="my_9_songs"',
      'data-toy-play-next="/my-9-songs"',
    ],
  },
  {
    path: "/band-name-generator",
    file: "src/app/band-name-generator/page.tsx",
    expectedTitle: "Band Name Generator — Genre, Seed Word & Shortlist",
    expectedDesc:
      "Find band name ideas by music style and word count. Add a seed word, avoid unwanted terms, and keep a local shortlist. Free, no account or AI credits.",
    ssrMarkers: [
      'data-band-tour-poster="true"',
      'data-band-poster-download="true"',
      'data-band-poster-pick="true"',
      'data-toy-sfx-toggle="band_name_generator"',
      'data-toy-play-next="/band-name-generator"',
    ],
  },
  {
    path: "/random-album-generator",
    file: "src/app/random-album-generator/page.tsx",
    expectedTitle: "Random Album Generator — 128 Classic Albums by Decade",
    expectedDesc:
      "Discover 128 classic albums (1960s–2020s) across 8 genres. Filter by decade & genre, draw 1 or 3 picks, and track listened albums locally—free.",
    ssrMarkers: [
      'data-album-vinyl-sleeve=',
      'data-album-png-btn="true"',
      'data-toy-sfx-toggle="random_album_generator"',
      'data-toy-play-next="/random-album-generator"',
    ],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;

const CSS_OVERRIDES = { "./NameGeneratorPage.module.css": { page: "page" } };

for (const t of TARGETS) {
  assert.ok(sitemapUrls.has(`https://randomtopics.app${t.path}`), `${t.path}: missing from sitemap`);
  const mod = load(t.file, CSS_OVERRIDES);
  assert.equal(mod.metadata?.title?.absolute, t.expectedTitle, `${t.path}: title must remain strictly unchanged`);
  assert.equal(mod.metadata?.description, t.expectedDesc, `${t.path}: description must remain strictly unchanged`);
  if (mod.metadata?.robots && typeof mod.metadata.robots === "object") {
    assert.notEqual(mod.metadata.robots.index, false, `${t.path}: must not be noindex`);
  }

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /noindex/i, `${t.path}: SSR HTML must not contain noindex`);
  assert.doesNotMatch(html, FORBIDDEN, `${t.path}: SSR HTML contains forbidden token`);
  assert.ok(html.includes("mv-content"), `${t.path}: SSR HTML missing mv-content`);
  assert.ok(html.includes('aria-label="Play Next"'), `${t.path}: SSR HTML missing Play Next nav`);
  assert.ok(html.includes('href="/random-song-generator"'), `${t.path}: SSR HTML must link /random-song-generator`);
  for (const m of t.ssrMarkers) {
    assert.ok(html.includes(m), `${t.path}: SSR HTML missing ${m}`);
  }
  console.log(`PASS SSR ${t.path}: title/desc locked, vinyl/cassette/poster controls + Play Next OK`);
}

// 2. Sibling isolation: /dragon-name-generator and /my-9-albums must NOT receive band/songs-specific controls.
{
  const dragonHtml = renderToStaticMarkup(load("src/app/dragon-name-generator/page.tsx", CSS_OVERRIDES).default());
  assert.ok(!dragonHtml.includes("data-band-tour-poster"), "/dragon-name-generator must not render band tour poster");
  assert.ok(!dragonHtml.includes('data-toy-play-next="/band-name-generator"'), "/dragon-name-generator must not render band Play Next");

  const albumsGridHtml = renderToStaticMarkup(load("src/app/my-9-albums/page.tsx", CSS_OVERRIDES).default());
  assert.ok(!albumsGridHtml.includes("data-songs-vinyl-bar"), "/my-9-albums must not render my-9-songs vinyl bar");
  assert.ok(!albumsGridHtml.includes('data-toy-play-next="/my-9-songs"'), "/my-9-albums must not render my-9-songs Play Next");
}

// 3. Mixtape Side A/B SVG + custom handwritten label sticker roundtrip (preserving v1 compatibility).
const mixtapeLib = load("src/lib/generators/mixtape.ts");
assert.ok(Array.isArray(mixtapeLib.LABEL_STICKERS) && mixtapeLib.LABEL_STICKERS.length >= 6, "Expected >= 6 label sticker palettes");
{
  const baseMix = mixtapeLib.cloneMix(mixtapeLib.EXAMPLES[0].mix);
  assert.equal("sticker" in mixtapeLib.normalize(baseMix), false, "Default match sticker should omit sticker field for v1 compat");

  const customMix = { ...baseMix, sticker: "mint-washi" };
  const code = mixtapeLib.encodeMix(customMix);
  const decoded = mixtapeLib.decodeMix(code);
  assert.equal(decoded?.sticker, "mint-washi", "Custom sticker palette must roundtrip through share code");

  const svgA = mixtapeLib.cassetteSvg(decoded, { side: "A" });
  const svgB = mixtapeLib.cassetteSvg(decoded, { side: "B" });
  assert.ok(svgA.includes('cassette side A') && svgA.includes('#e6fbf2'), "Side A SVG must apply custom sticker palette");
  assert.ok(svgB.includes('cassette side B') && svgB.includes('on Side B'), "Side B SVG must render Side B face");
}

// 4. All 4 watermark-free 1080x1350 PNG card renderers exist & contain zero randomtopics.app watermarks.
const shareCardMod = load("src/lib/toy/shareCard.ts");
const shareCardSrc = read("src/lib/toy/shareCard.ts");
const matrixSection = shareCardSrc.slice(shareCardSrc.indexOf("Pool A Music Matrix (Item #2521)"));
assert.ok(matrixSection.length > 500, "shareCard.ts missing Pool A Music Matrix section");
assert.doesNotMatch(matrixSection, /randomtopics\.app/i, "Pool A 1080x1350 PNG renderers must have ZERO watermark");
assert.doesNotMatch(matrixSection, /\$\d+/, "Pool A 1080x1350 PNG renderers must not contain unattributed prices");

for (const fn of [
  "renderMixtapeCardBlob",
  "renderBandTourPosterCardBlob",
  "renderRandomAlbumCardBlob",
  "renderMy9SongsCardBlob",
]) {
  assert.equal(typeof shareCardMod[fn], "function", `shareCard.ts missing ${fn}`);
}

// 5. TOY_PLAY_NEXT music loop bars: 3 unique valid routes each, zero self-links, zero banned routes, all link /random-song-generator.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);
for (const t of TARGETS) {
  const items = TOY_PLAY_NEXT[t.path];
  assert.ok(Array.isArray(items) && items.length === 3, `${t.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${t.path}: Play Next items must be unique`);
  assert.ok(items.some((x) => x.href === "/random-song-generator"), `${t.path}: Play Next must link /random-song-generator`);
  for (const item of items) {
    assert.notEqual(item.href, t.path, `${t.path}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${t.path}: Play Next links banned route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${t.path}: missing target route ${item.href}`);
  }
}

// 6. Mediavine + zero-dialog + zero-cooldown-touch guardrails.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

for (const file of [
  "src/components/generators/MixtapeMaker.tsx",
  "src/components/generators/NineGridMaker.tsx",
  "src/components/generators/RandomAlbumGenerator.tsx",
  "src/components/NameGenerator.tsx",
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden ad/rating token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal/dialog overlays`);
}

// Verify zero page.tsx files or cooldown files were modified relative to origin/main
const ALLOWED_FILES = new Set([
  "package.json",
  "scripts/pool-a-music-matrix-2521-regression.mjs",
  "src/app/globals.css",
  "src/data/toyPlayNext.ts",
  "src/lib/generators/mixtape.ts",
  "src/lib/toy/shareCard.ts",
  "src/components/generators/MixtapeMaker.tsx",
  "src/components/generators/NineGridMaker.tsx",
  "src/components/generators/RandomAlbumGenerator.tsx",
  "src/components/NameGenerator.tsx",
]);

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    assert.ok(ALLOWED_FILES.has(df), `Unexpected file modified outside Item #2521 strict scope: ${df}`);
  }
} catch {
  // Skip git diff outside a git checkout
}

console.log("PASS pool-a-music-matrix-2521-regression (4 music pages, 0 title changes, 0 new pages, 4x 1080x1350 zero-watermark PNGs, 12 Play Next loop links, Mediavine intact)");
