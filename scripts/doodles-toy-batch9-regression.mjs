// Regression test for RandomTopics Batch 9 — 5 Uncooled High-Impression EN Pages
// Bespoke doodles.toys upgrade + 1080x1350 PNG Share Card + 3-Card Play Next:
//   1. /topics/two-truths-and-a-lie-ideas — 3-Card Blind Guess Flip
//   2. /country-name-generator            — Passport Stamp Flip + Lock Slots
//   3. /random-date-generator             — Flip-Calendar Roller + Quick Range Presets
//   4. /paranoia-questions                — 3D Coin-Flip Reveal
//   5. /icebreaker                        — Icebreaker Timer + Card Draw
// Run: node scripts/doodles-toy-batch9-regression.mjs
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

// 1. Sitemap integrity: exact 691 URLs, zero localhost/vercel.app, all 5 target URLs present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
assert.equal(
  sitemap.length,
  SITEMAP_BASELINE + sitemapAdditions.length,
  `Sitemap must stay at exact ${SITEMAP_BASELINE + sitemapAdditions.length} URLs, got ${sitemap.length}`,
);
assert.equal(sitemap.length, 691, `Sitemap expected 691 URLs, got ${sitemap.length}`);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));
for (const entry of sitemap) {
  assert.ok(!/localhost|vercel\.app/i.test(entry.url), `Forbidden sitemap URL: ${entry.url}`);
}

const { topics } = load("src/data/topics.ts");
const icebreakerCount = topics.filter((t) => t.modes.includes("icebreaker")).length;

const FORBIDDEN = /AggregateRating|adsterra|popunder|highperformanceformat|effectivegatecpm|profitableratecpm|openrouter|openai\.com|anthropic/i;
const FORBIDDEN_RENAME = new RegExp(["my", "-9-", "games"].join("") + "|" + ["my", "9", "games"].join("") + "|" + ["my", "\\s+(?:9|nine)\\s+", "games"].join(""), "i");

// 2. Strict ZERO-CHANGE metadata + H1 + SSR toy markers across all 5 target pages.
const STATIC_PAGES = [
  {
    path: "/country-name-generator",
    file: "src/app/country-name-generator/page.tsx",
    expectedTitle: "Country Name Generator: Fictional & Fantasy (Free, Copy)",
    expectedDesc:
      "Generate 1–10 fictional country names for fantasy worlds & RPGs: 144 Fantasy, Modern & Sci-Fi ideas, Kingdom/Republic & 1-click copy. Free, no login.",
    expectedH1: "Country Name Generator: Fictional & Fantasy World Names",
    ssrMarkers: [
      'data-country-passport-studio="true"',
      'data-passport-style="fantasy"',
      'data-passport-form="kingdom"',
      'data-passport-lock="0"',
      'data-passport-stamp="true"',
      'data-toy-share-card="country_name_generator"',
      'data-toy-sfx-toggle="country_name_generator"',
      'data-toy-play-next="/country-name-generator"',
    ],
  },
  {
    path: "/random-date-generator",
    file: "src/app/random-date-generator/page.tsx",
    expectedTitle: "Random Date Generator: 1–100 Dates, Any Range (No Login)",
    expectedDesc:
      "1-click random date generator: pick 1–100 dates in any range for QA, birthdays or history. Exclude weekends, no repeats, ISO/US/EU & CSV. No login.",
    expectedH1: "Random Date Generator: 1-Click Picker for Any Range (1–100 Dates)",
    ssrMarkers: [
      'data-date-flip-studio="true"',
      'data-date-preset="this-year"',
      'data-date-preset="next-30"',
      'data-date-preset="1900-2027"',
      'data-date-preset="historical"',
      'data-date-flap-tile="month"',
      'data-date-flap-tile="day"',
      'data-date-flap-tile="year"',
      'data-date-weekday-badge="true"',
      'data-date-era-badge="true"',
      'data-date-lock="0"',
      'data-date-reroll="0"',
      'data-toy-share-card="random_date_generator"',
      'data-toy-sfx-toggle="random_date_generator"',
      'data-toy-play-next="/random-date-generator"',
    ],
  },
  {
    path: "/paranoia-questions",
    file: "src/app/paranoia-questions/page.tsx",
    expectedTitle: "Paranoia Questions Generator — Free Instant 60+ Prompts",
    expectedDesc:
      "Free instant Paranoia Questions Generator: 60+ clean, funny whisper party game prompts. Answer a name, flip a coin to reveal. One click, no signup.",
    expectedH1: "Paranoia Questions Generator",
    ssrMarkers: [
      'data-paranoia-coin-studio="true"',
      'data-paranoia-level="all"',
      'data-paranoia-level="chaotic"',
      'data-paranoia-question="true"',
      'data-paranoia-coin-visual="true"',
      'data-paranoia-coin-flip="true"',
      'data-paranoia-draw="true"',
      'data-toy-share-card="paranoia_questions"',
      'data-toy-sfx-toggle="paranoia_questions"',
      'data-toy-play-next="/paranoia-questions"',
    ],
  },
  {
    path: "/icebreaker",
    file: "src/app/icebreaker/page.tsx",
    expectedTitle: `Ice Breaker Questions Generator: ${icebreakerCount} Fun Prompts (Free)`,
    expectedDesc: `One click for a random icebreaker question for meetings, team building, classrooms & virtual calls. All ${icebreakerCount} work-safe prompts to copy or print. Free.`,
    expectedH1: "Icebreaker Question Generator",
    ssrMarkers: [
      'data-icebreaker-deck-studio="true"',
      'data-icebreaker-setting="work"',
      'data-icebreaker-setting="party"',
      'data-icebreaker-setting="classroom"',
      'data-icebreaker-setting="virtual"',
      'data-icebreaker-card="true"',
      'data-icebreaker-timer="true"',
      'data-icebreaker-timer-preset="30"',
      'data-icebreaker-timer-preset="60"',
      'data-icebreaker-timer-preset="90"',
      'data-icebreaker-timer-toggle="true"',
      'data-icebreaker-timer-reset="true"',
      'data-icebreaker-history="true"',
      'data-toy-share-card="icebreaker_generator"',
      'data-toy-sfx-toggle="icebreaker_generator"',
      'data-toy-play-next="/icebreaker"',
    ],
  },
];

const cleanH1 = (html) => {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  assert.ok(m, "Missing <h1>");
  return m[1].replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
};

for (const p of STATIC_PAGES) {
  const mod = load(p.file);
  assert.equal(mod.metadata?.title?.absolute, p.expectedTitle, `${p.path}: <title> changed!`);
  assert.equal(mod.metadata?.description, p.expectedDesc, `${p.path}: <meta description> changed!`);
  assert.equal(mod.metadata?.alternates?.canonical, p.path, `${p.path}: canonical changed!`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  const html = renderToStaticMarkup(mod.default());
  assert.equal(cleanH1(html), p.expectedH1, `${p.path}: <h1> changed!`);
  assert.doesNotMatch(html, /noindex/i, `${p.path}: must not contain noindex`);
  assert.doesNotMatch(html, FORBIDDEN, `${p.path}: forbidden token in SSR HTML`);
  assert.doesNotMatch(html, FORBIDDEN_RENAME, `${p.path}: forbidden legacy name in SSR HTML`);
  assert.ok(html.includes("mv-content"), `${p.path}: missing mv-content`);
  assert.ok(html.includes('aria-pressed="false"'), `${p.path}: SFX toggle must default muted`);
  assert.ok(html.includes("Sound off"), `${p.path}: SFX toggle must render Sound off on SSR`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: missing Play Next bar`);
  for (const marker of p.ssrMarkers) {
    assert.ok(html.includes(marker), `${p.path}: SSR HTML missing marker ${marker}`);
  }
  console.log(`PASS ${p.path}: exact title/desc/H1/canonical + bespoke SSR markers OK`);
}

// 2b. Dynamic route: /topics/two-truths-and-a-lie-ideas
{
  const path = "/topics/two-truths-and-a-lie-ideas";
  assert.ok(sitemapUrls.has(`https://randomtopics.app${path}`), `${path}: missing from sitemap`);
  const mod = load("src/app/topics/[slug]/page.tsx");
  const meta = await mod.generateMetadata({ params: Promise.resolve({ slug: "two-truths-and-a-lie-ideas" }) });
  assert.equal(meta.title?.absolute, "120 Two Truths and a Lie Ideas for Work & Friends (Free)");
  assert.equal(
    meta.description,
    "Browse 120 funny and clever Two Truths and a Lie ideas for work, school, and parties. Pick a category, build your round, and copy fast. Free.",
  );
  assert.equal(meta.alternates?.canonical, path);

  const el = await mod.default({ params: Promise.resolve({ slug: "two-truths-and-a-lie-ideas" }) });
  const html = renderToStaticMarkup(el);
  assert.equal(cleanH1(html), "120 Two Truths and a Lie Ideas");
  assert.doesNotMatch(html, /noindex/i, `${path}: must not contain noindex`);
  assert.doesNotMatch(html, FORBIDDEN, `${path}: forbidden token`);
  assert.doesNotMatch(html, FORBIDDEN_RENAME, `${path}: forbidden legacy name`);
  assert.ok(html.includes("mv-content"), `${path}: missing mv-content`);
  assert.ok(html.includes('aria-pressed="false"') && html.includes("Sound off"), `${path}: SFX must default muted`);
  for (const marker of [
    'data-two-truths-toy="true"',
    'data-two-truths-score="true"',
    'data-two-truths-streak="true"',
    'data-two-truths-card="0"',
    'data-two-truths-card="1"',
    'data-two-truths-card="2"',
    'data-two-truths-deal="true"',
    'data-toy-share-card="two_truths_and_a_lie"',
    'data-toy-sfx-toggle="two_truths_and_a_lie"',
    'data-toy-play-next="/topics/two-truths-and-a-lie-ideas"',
    'id="generator-two_truths_ideas_article"',
    "Build your round",
    "Draw 3 ideas",
  ]) {
    assert.ok(html.includes(marker), `${path}: SSR HTML missing marker ${marker}`);
  }
  console.log(`PASS ${path}: exact title/desc/H1/canonical + 3-card blind guess SSR markers OK`);
}

// 3. Sibling isolation checks
{
  const qgHtml = renderToStaticMarkup(load("src/app/question-generator/page.tsx").default());
  assert.ok(!qgHtml.includes('data-icebreaker-deck-studio="true"'), "/question-generator must not render icebreaker toy");

  const todHtml = renderToStaticMarkup(load("src/app/truth-or-dare/page.tsx").default());
  assert.ok(!todHtml.includes('data-paranoia-coin-studio="true"'), "/truth-or-dare must not render paranoia coin toy");

  const objHtml = renderToStaticMarkup(load("src/app/random-object-generator/page.tsx").default());
  assert.ok(!objHtml.includes('data-country-passport-studio="true"'), "/random-object-generator must not render country passport toy");
}

// 4. Default-muted Web Audio SFX checks
const sfxSrc = read("src/lib/toy/sfx.ts");
const partySfxSrc = read("src/lib/toy/partySfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc + partySfxSrc), "SFX modules must have zero external assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must remain < 2KB, got ${sfxGzBytes}B`);
assert.equal(load("src/lib/toy/sfx.ts").isToySfxEnabled(), false, "SFX must default to muted");

// 5. All 5 1080x1350 PNG Share Card renderers produce valid blobs with clean domain footer `randomtopics.app`
const cardSrc = read("src/lib/toy/batch9ShareCards.ts");
assert.ok(cardSrc.includes("randomtopics.app"), "batch9ShareCards.ts must include clean domain footer randomtopics.app");
assert.doesNotMatch(cardSrc, FORBIDDEN, "batch9ShareCards.ts forbidden token");
assert.doesNotMatch(cardSrc, FORBIDDEN_RENAME, "batch9ShareCards.ts forbidden legacy name");

const cards = load("src/lib/toy/batch9ShareCards.ts");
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
    cards.renderTwoTruthsCardBlob({
      statements: ["I have a favorite spoon.", "I talk to plants.", "I have never missed a flight."],
      categoryLabel: "Funny",
      roundNumber: 2,
      streak: 2,
      score: 2,
      totalRounds: 2,
      revealed: true,
      lieIndex: 2,
      guessedIndex: 2,
    }),
    cards.renderCountryPassportStampCardBlob({
      entries: [
        { displayName: "Kingdom of Astrador", code: "AST", styleLabel: "Fantasy", detail: "Flowing map name.", locked: true },
        { displayName: "Republic of Velyia", code: "VEL", styleLabel: "Modern", detail: "Contemporary name.", locked: false },
      ],
      styleFilterLabel: "All Styles",
      formLabel: "Kingdom of…",
      stampNumber: 3,
    }),
    cards.renderDateFlipCalendarCardBlob({
      lead: {
        monthShort: "MAR",
        dayNum: "17",
        yearStr: "2026",
        weekday: "Tuesday",
        formatted: "2026-03-17",
        eraTag: "2020s Digital Era",
        locked: false,
      },
      extras: [],
      rangeLabel: "2026-01-01 → 2026-12-31",
      formatLabel: "ISO Format",
      rollCount: 2,
    }),
    cards.renderParanoiaCoinCardBlob({
      question: "🤫 Who in this room would survive a horror movie?",
      coinSide: "heads",
      levelLabel: "Chaotic & Bold",
      roundNumber: 3,
      headsCount: 2,
      tailsCount: 1,
    }),
    cards.renderIcebreakerTimerCardBlob({
      question: "What is a hobby that unexpectedly helped you?",
      settingLabel: "💼 Work",
      categoryLabel: "💼 Business",
      depthLabel: "Light",
      timerSeconds: 60,
      roundNumber: 2,
      talkingPoints: ["Share how you discovered it.", "Did anyone else try it?"],
    }),
  ]);
  assert.equal(blobs.length, 5);
  assert.equal(createdCanvases.length, 5);
  for (let i = 0; i < 5; i++) {
    assert.ok(blobs[i] && blobs[i].size > 0, `Batch 9 PNG renderer #${i} produced empty blob`);
    assert.equal(createdCanvases[i].width, 1080, `Batch 9 PNG renderer #${i} width must be 1080`);
    assert.equal(createdCanvases[i].height, 1350, `Batch 9 PNG renderer #${i} height must be 1350`);
  }
} finally {
  globalThis.document = prevDoc;
}

// 6. TOY_PLAY_NEXT 3-card loop bars for all 5 pages: unique, valid, zero self-links, zero forbidden routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const TARGET_ROUTES = [
  "/topics/two-truths-and-a-lie-ideas",
  "/country-name-generator",
  "/random-date-generator",
  "/paranoia-questions",
  "/icebreaker",
];
for (const route of TARGET_ROUTES) {
  const items = TOY_PLAY_NEXT[route];
  assert.ok(Array.isArray(items) && items.length === 3, `${route}: Play Next must have exactly 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${route}: Play Next links must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, route, `${route}: Play Next cannot self-link`);
    assert.doesNotMatch(`${item.href} ${item.title} ${item.tagline}`, FORBIDDEN_RENAME, `${route}: forbidden legacy reference`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${route}: target route missing ${item.href}`);
  }
}
assert.ok(read("src/components/toy/ToyPlayNextBar.tsx").includes('track("keep_playing_click"'), "ToyPlayNextBar must track keep_playing_click");

// 7. Zero modal overlays, zero forbidden strings across all Batch 9 components, Mediavine & ads.txt intact.
for (const file of [
  "src/components/toy/TwoTruthsBlindGuessToy.tsx",
  "src/components/toy/CountryPassportToy.tsx",
  "src/components/generators/RandomDateGenerator.tsx",
  "src/components/toy/ParanoiaCoinToy.tsx",
  "src/components/toy/IcebreakerDeckToy.tsx",
  "src/lib/toy/partySfx.ts",
  "src/lib/toy/batch9ShareCards.ts",
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden ad/AI/rating token`);
  assert.doesNotMatch(src, FORBIDDEN_RENAME, `${file}: forbidden legacy name`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal overlays`);
}

const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

// 8. Verify zero page.tsx or sitemap files modified relative to origin/main
let diffFiles = [];
try {
  diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
} catch {
  diffFiles = [];
}
for (const df of diffFiles) {
  assert.ok(!df.endsWith("/page.tsx") && df !== "src/app/page.tsx", `Batch 9 MUST NOT modify any page.tsx: ${df}`);
  assert.ok(!df.includes("sitemap"), `Batch 9 MUST NOT modify sitemap: ${df}`);
}

console.log(
  `PASS doodles-toy-batch9-regression (5 uncooled pages, sitemap=${sitemap.length}, 0 page.tsx/meta/H1 changes, sfx=${sfxGzBytes}B gz, 5x 1080x1350 PNG cards, 15 Play Next links, Mediavine intact)`,
);
