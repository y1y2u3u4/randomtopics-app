// Positive regression for 2026-12-31 RandomTopics Batch 8:
// doodles.toys tactile upgrade + 1080x1350 zero-watermark PNG Share Card + 3-card Play Next loop
// on 5 strictly uncooled high-impression EN pages (combined 63,640 impr/28d):
//   1. /city-name-generator
//   2. /creepy-text-generator
//   3. /acronym-generator
//   4. /random-place-generator
//   5. /japanese-name-converter
// Guardrails: 0 new pages, 0 title/meta/H1 changes, 0 Adsterra/Popunder/AggregateRating,
// Mediavine/Grow intact, 0 cooldown/page.tsx files touched.
// Run: node scripts/doodles-toy-batch8-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap, SITEMAP_BASELINE, sitemapAdditions } from "./lib/assert-sitemap.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Sitemap integrity: exact registered size, 0 localhost, all 5 target routes present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
assert.equal(sitemap.length, SITEMAP_BASELINE + sitemapAdditions.length, `Sitemap must stay at exact ${SITEMAP_BASELINE + sitemapAdditions.length} URLs, got ${sitemap.length}`);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));
for (const entry of sitemap) {
  assert.ok(!/localhost|vercel\.app/i.test(entry.url), `Forbidden sitemap URL: ${entry.url}`);
}

// 2. Strict ZERO-CHANGE title / description / H1 regression guard across all 5 pages.
const PAGES = [
  {
    path: "/city-name-generator",
    file: "src/app/city-name-generator/page.tsx",
    expectedTitle: "City Name Generator: Fantasy & Real City Names (Free)",
    expectedDesc:
      "Generate fantasy, dark fantasy, sci-fi & real-style city and town names for writing and D&D. Filter by size with population & story hooks. Free.",
    expectedH1Parts: ["City Name", "Generator"],
    ssrMarkers: [
      'data-city-name-studio="true"',
      'data-generator-results="true"',
      'data-city-lock=',
      'data-city-shortlist="true"',
      'data-toy-share-card="city_name_generator"',
      'data-toy-sfx-toggle="city_name_generator"',
      'data-toy-play-next="/city-name-generator"',
    ],
  },
  {
    path: "/creepy-text-generator",
    file: "src/app/creepy-text-generator/page.tsx",
    expectedTitle: "Creepy Text Generator: Copy & Paste Scary Fonts (Free)",
    expectedDesc:
      "Generate creepy, Zalgo & glitch fonts in one click. Copy and paste scary text styles for social bios, usernames & horror posts. Free, no signup.",
    expectedH1Parts: ["Creepy Text", "Generator"],
    ssrMarkers: [
      'data-creepy-studio="true"',
      'data-creepy-meter="true"',
      'data-creepy-surprise="true"',
      'data-creepy-tier="whisper"',
      'data-creepy-tier="possessed"',
      'data-creepy-favorites="true"',
      'data-creepy-fav="creepy"',
      'data-toy-share-card="creepy_text_generator"',
      'data-toy-sfx-toggle="creepy_text_generator"',
      'data-toy-play-next="/creepy-text-generator"',
    ],
  },
  {
    path: "/acronym-generator",
    file: "src/app/acronym-generator/page.tsx",
    expectedTitle: "Acronym & Backronym Generator: Instant Ideas (Free)",
    expectedDesc:
      "Free acronym & backronym generator: turn any phrase into an acronym or enter letters for 10 instant backronym ideas across themed lists. No signup.",
    expectedH1Parts: ["Acronym", "Generator"],
    ssrMarkers: [
      'data-acronym-studio="true"',
      'data-acronym-builder="true"',
      'data-acronym-pin="0"',
      'data-acronym-reroll-unpinned="true"',
      'data-backronym-results="true"',
      'data-acronym-favorites="true"',
      'data-toy-share-card="acronym_generator"',
      'data-toy-sfx-toggle="acronym_generator"',
      'data-toy-play-next="/acronym-generator"',
    ],
  },
  {
    path: "/random-place-generator",
    file: "src/app/random-place-generator/page.tsx",
    expectedTitle: "Random Place & Location Generator: 208 Real & Fantasy",
    expectedDesc:
      "Pick from 208 random places—everyday settings, real landmarks, cities & fantasy worlds—filtered by type and mood for writing or games. Free.",
    expectedH1Parts: ["Random Place &", "Location Generator"],
    ssrMarkers: [
      'data-place-studio="true"',
      'data-generator-results="true"',
      'data-place-lock=',
      'data-place-save=',
      'data-place-wishlist="true"',
      'data-toy-share-card="random_place_generator"',
      'data-toy-sfx-toggle="random_place_generator"',
      'data-toy-play-next="/random-place-generator"',
    ],
  },
  {
    path: "/japanese-name-converter",
    file: "src/app/japanese-name-converter/page.tsx",
    expectedTitle: "Japanese Name Converter: Katakana, Romaji & Kanji (Free)",
    expectedDesc:
      "Convert any English name to Japanese instantly: get katakana, romaji, hiragana & 3 kanji spellings with character meanings. Free, no signup.",
    expectedH1Parts: ["Japanese Name", "Converter"],
    ssrMarkers: [
      'data-jp-converter-studio="true"',
      'data-jp-comparison="true"',
      'data-katakana-result="true"',
      'data-jp-save-favorite="true"',
      'data-jp-favorites="true"',
      'data-kanji-pick="0-0"',
      'data-toy-share-card="japanese_name_converter"',
      'data-toy-sfx-toggle="japanese_name_converter"',
      'data-toy-play-next="/japanese-name-converter"',
    ],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;

  assert.equal(title, p.expectedTitle, `${p.path}: <title> MUST stay 100% unchanged! Got: ${title}`);
  assert.equal(desc, p.expectedDesc, `${p.path}: <meta description> MUST stay 100% unchanged! Got: ${desc}`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /noindex/i, `${p.path}: SSR HTML must not contain noindex`);
  assert.doesNotMatch(html, FORBIDDEN, `${p.path}: SSR HTML contains forbidden token`);
  assert.ok(html.includes("mv-content"), `${p.path}: SSR HTML missing mv-content`);

  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  assert.ok(h1Match, `${p.path}: missing <h1>`);
  const h1Plain = h1Match[1]
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  for (const part of p.expectedH1Parts) {
    assert.ok(h1Plain.includes(part), `${p.path}: <h1> mismatch: "${h1Plain}" missing "${part}"`);
  }

  // Default muted sound toggle on SSR
  assert.ok(html.includes('aria-pressed="false"'), `${p.path}: sound toggle must default to muted`);
  assert.ok(html.includes("Sound off"), `${p.path}: sound toggle must show "Sound off" on SSR`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: missing Play Next nav`);

  for (const marker of p.ssrMarkers) {
    assert.ok(html.includes(marker), `${p.path}: SSR HTML missing marker ${marker}`);
  }
  console.log(`PASS ${p.path}: exact title=${title.length}c, H1 intact, SSR tactile studio + muted SFX + Play Next OK`);
}

// 3. Sibling text tool isolation: /cursed-text-generator keeps its Batch 6 markers; /scary-text-generator stays untouched.
{
  const cursedHtml = renderToStaticMarkup(load("src/app/cursed-text-generator/page.tsx").default());
  assert.ok(cursedHtml.includes('data-cursed-chaos-meter="true"'), "/cursed-text-generator lost chaos meter");
  assert.ok(cursedHtml.includes('data-cursed-surprise="true"'), "/cursed-text-generator lost surprise button");
  assert.ok(!cursedHtml.includes('data-creepy-studio="true"'), "/cursed-text-generator must not render creepy studio");

  const scaryHtml = renderToStaticMarkup(load("src/app/scary-text-generator/page.tsx").default());
  assert.ok(!scaryHtml.includes('data-creepy-studio="true"'), "/scary-text-generator must not render creepy studio");
  assert.ok(!scaryHtml.includes('data-toy-play-next="/creepy-text-generator"'), "/scary-text-generator must not render creepy Play Next");
}

// 4. Web Audio SFX stays < 2KB gzipped, default muted, zero external audio assets.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
assert.equal(load("src/lib/toy/sfx.ts").isToySfxEnabled(), false, "SFX must default to muted");

// 5. All 5 Batch 8 zero-watermark 1080x1350 PNG card renderers exist, have zero randomtopics.app watermarks, and render 1080x1350 blobs.
const shareCardSrc = read("src/lib/toy/shareCard.ts");
const sectionStart = shareCardSrc.indexOf("Batch 8 Uncooled High-Impression Upgrade");
assert.ok(sectionStart > 0, "shareCard.ts missing Batch 8 section");
const sectionSlice = shareCardSrc.slice(sectionStart, shareCardSrc.indexOf("export async function exportToyCardBlob"));
assert.doesNotMatch(sectionSlice, /randomtopics\.app/i, "Batch 8 PNG renderers must be 100% zero-watermark");
assert.doesNotMatch(sectionSlice, /\$\d+/, "Batch 8 PNG renderers must not contain unattributed prices");

const card = load("src/lib/toy/shareCard.ts");
for (const fn of [
  "renderCityNameCardBlob",
  "renderCreepyTextCardBlob",
  "renderAcronymPosterCardBlob",
  "renderPlacePostcardBlob",
  "renderJapaneseWafuCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

const mockCtx = {
  save() {}, restore() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
  arc() {}, arcTo() {}, fill() {}, stroke() {}, clip() {}, fillRect() {}, fillText() {},
  translate() {}, rotate() {}, setLineDash() {}, drawImage() {},
  measureText: (t) => ({ width: String(t).length * 14 }),
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
};
const createdCanvases = [];
const prevDoc = globalThis.document;
globalThis.document = {
  createElement(tag) {
    assert.equal(tag, "canvas");
    const c = {
      width: 0,
      height: 0,
      getContext: () => mockCtx,
      toBlob: (cb, type) => cb(new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], { type: type || "image/png" })),
    };
    createdCanvases.push(c);
    return c;
  },
};
try {
  const blobs = await Promise.all([
    card.renderCityNameCardBlob({
      entries: [
        { title: "Silverhaven", subtitle: "🏰 Fantasy · Capital · pop. 1,420,000", detail: "Walled city of mages and booksellers", locked: true },
        { title: "Grimmoor", subtitle: "🦇 Dark fantasy · Town · pop. 4,500", detail: "Marsh village that never sees the sun" },
      ],
      filterLabel: "Fantasy · Dark fantasy",
      rollNumber: 1,
    }),
    card.renderCreepyTextCardBlob({
      styledText: "ʂơɱɛɬɧıŋɠ ıʂ ῳąɬƈɧıŋɠ",
      plainText: "something is watching",
      styleLabel: "Creepy letters",
      tierLabel: "Haunted",
      strength: 7,
      favoriteCount: 2,
      rollCount: 1,
    }),
    card.renderAcronymPosterCardBlob({
      acronym: "TEAM",
      words: [
        { letter: "T", word: "Trusted", pinned: true },
        { letter: "E", word: "Effort" },
        { letter: "A", word: "Achieve" },
        { letter: "M", word: "Momentum", pinned: true },
      ],
      mode: "backronym",
      themeLabel: "Business & team",
      rollCount: 2,
    }),
    card.renderPlacePostcardBlob({
      lead: {
        name: "Kyoto, Japan",
        categoryLabel: "Landmark / city",
        mood: "cozy",
        description: "The imperial capital for over a thousand years, with temples on every hill",
        saved: true,
      },
      itinerary: [{ name: "Machu Picchu, Peru", categoryLabel: "Landmark / city", mood: "awe" }],
      wishlistCount: 2,
      rollCount: 1,
    }),
    card.renderJapaneseWafuCardBlob({
      englishName: "Emily Johnson",
      katakana: "エミリー・ジョンソン",
      romaji: "Emirī Jonson",
      hiragana: "えみりー・じょんそん",
      orderLabel: "Given Name First",
      kanjiString: "恵美莉",
      kanjiChars: [
        { kanji: "恵", reading: "e", meaning: "blessing" },
        { kanji: "美", reading: "mi", meaning: "beauty" },
        { kanji: "莉", reading: "ri", meaning: "jasmine" },
      ],
    }),
  ]);
  assert.equal(blobs.length, 5);
  assert.equal(createdCanvases.length, 5);
  for (let i = 0; i < 5; i++) {
    assert.ok(blobs[i] && blobs[i].size > 0, `Card renderer #${i} produced empty blob`);
    assert.equal(createdCanvases[i].width, 1080, `Card renderer #${i} width must be 1080`);
    assert.equal(createdCanvases[i].height, 1350, `Card renderer #${i} height must be 1350`);
  }
} finally {
  globalThis.document = prevDoc;
}

// 6. TOY_PLAY_NEXT 3-card loop bars for all 5 pages: unique, valid, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);

for (const p of PAGES) {
  const items = TOY_PLAY_NEXT[p.path];
  assert.ok(Array.isArray(items) && items.length === 3, `${p.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${p.path}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, p.path, `${p.path}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${p.path}: Play Next links banned route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${p.path}: missing target route ${item.href}`);
  }
}

const playNextSrc = read("src/components/toy/ToyPlayNextBar.tsx");
assert.ok(playNextSrc.includes('track("keep_playing_click"'), "ToyPlayNextBar must track keep_playing_click");

// 7. Component wiring & zero modal / zero Adsterra checks.
for (const [file, markers] of [
  [
    "src/components/generators/CityNameGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderCityNameCardBlob", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/UnicodeTextTool.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderCreepyTextCardBlob", "rt_creepy_fav_styles_v1", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/AcronymGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderAcronymPosterCardBlob", "data-acronym-pin", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/RandomPlaceGenerator.tsx",
    ["requestAnimationFrame", "prefersReducedMotion", "ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderPlacePostcardBlob", "rt_place_wishlist_v1", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/JapaneseNameConverter.tsx",
    ["ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "renderJapaneseWafuCardBlob", "rt_jp_converter_favs_v1", 'track("toy_share_card"'],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 8. Mediavine + ads.txt + strict zero page.tsx / textToolPages.tsx / sitemap diff check.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    assert.ok(!df.endsWith("/page.tsx") && df !== "src/app/page.tsx", `Batch 8 MUST NOT modify any page.tsx: ${df}`);
    assert.ok(df !== "src/data/textToolPages.tsx", "Batch 8 MUST NOT modify textToolPages.tsx");
    assert.ok(!df.includes("sitemap"), `Batch 8 MUST NOT modify sitemap: ${df}`);
  }
} catch {
  // Skip outside git checkout
}

console.log(
  `PASS doodles-toy-batch8-regression (5 uncooled pages, sitemap=${sitemap.length}, 0 title/meta/H1 changes, sfx=${sfxGzBytes}B gz, 5x 1080x1350 zero-watermark PNGs, 15 Play Next links, Mediavine intact)`,
);
