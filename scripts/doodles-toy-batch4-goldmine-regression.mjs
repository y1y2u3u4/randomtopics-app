// Positive regression for 2026-12-29 doodles.toys Batch 4 + CTR upgrade on 5 uncooled goldmine pages (Item #2442):
//   1. /number-randomizer
//   2. /last-name-generator
//   3. /oc-name-generator
//   4. /random-number-generator
//   5. /woman-name-generator
// Run: node scripts/doodles-toy-batch4-goldmine-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Sitemap integrity: 0 new URLs, 0 localhost, all 5 target routes present.
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const sitemapUrls = new Set(sitemap.map((entry) => entry.url));

// 2. Positive SEO/CTR checks across all 5 Batch 4 goldmine pages.
const PAGES = [
  {
    path: "/number-randomizer",
    file: "src/app/number-randomizer/page.tsx",
    expectedTitle: "Number Randomizer: 1–100, No Repeats — Free, No Sign-Up",
    titleMust: ["Number Randomizer", "1–100", "No Repeats", "Free", "No Sign-Up"],
    descMust: ["number randomizer", "no repeats", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/random-number-generator",
    file: "src/app/random-number-generator/page.tsx",
    expectedTitle: "Random Number Generator: Free 1-100 & Dice (No Sign-Up)",
    titleMust: ["Random Number Generator", "1-100", "Dice", "Free", "No Sign-Up"],
    descMust: ["random number generator", "dice", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/last-name-generator",
    file: "src/app/last-name-generator/page.tsx",
    expectedTitle: "Last Name Generator: 485 Real Surnames (Free, No Sign-Up)",
    titleMust: ["Last Name Generator", "485 Real Surnames", "Free", "No Sign-Up"],
    descMust: ["485 real surnames", "22 origins", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/oc-name-generator",
    file: "src/app/oc-name-generator/page.tsx",
    expectedTitle: "OC Name Generator: Free OC Names & Quirks (No Sign-Up)",
    titleMust: ["OC Name Generator", "Quirks", "Free", "No Sign-Up"],
    descMust: ["oc name generator", "quirks", "shortlist", "1080×1350 png", "no sign-up"],
  },
  {
    path: "/woman-name-generator",
    file: "src/app/woman-name-generator/page.tsx",
    expectedTitle: "Woman Name Generator: 237 Girl Names — Free, No Sign-Up",
    titleMust: ["Woman Name Generator", "237", "Girl Names", "Free", "No Sign-Up"],
    descMust: ["237 real female names", "15 cultures", "shortlist", "1080×1350 png", "no sign-up"],
  },
];

const FORBIDDEN = /AggregateRating|adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;
const seenTitles = new Set();

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;

  assert.equal(title, p.expectedTitle, `${p.path}: exact CTR title mismatch: ${title}`);
  assert.equal(typeof desc, "string", `${p.path}: metadata.description missing`);
  assert.ok(title.length >= 50 && title.length <= 58, `${p.path}: title length ${title.length} outside 50-58: ${title}`);
  assert.ok(desc.length >= 130 && desc.length <= 155, `${p.path}: desc length ${desc.length} outside 130-155: ${desc}`);
  assert.ok(!title.includes("| Random Topics") && !title.includes("| RandomTopics"), `${p.path}: brand suffix not allowed`);
  assert.ok(!seenTitles.has(title.toLowerCase()), `Duplicate title: ${title}`);
  seenTitles.add(title.toLowerCase());

  if (mod.metadata?.robots && typeof mod.metadata.robots === "object") {
    assert.notEqual(mod.metadata.robots.index, false, `${p.path}: must not be noindex`);
  }
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);

  for (const kw of p.titleMust) {
    assert.ok(title.toLowerCase().includes(kw.toLowerCase()), `${p.path}: title missing "${kw}": ${title}`);
  }
  for (const kw of p.descMust) {
    assert.ok(desc.toLowerCase().includes(kw.toLowerCase()), `${p.path}: desc missing "${kw}": ${desc}`);
  }

  const src = read(p.file);
  assert.doesNotMatch(src, FORBIDDEN, `${p.path}: forbidden token in page source`);

  const html = renderToStaticMarkup(mod.default());
  assert.doesNotMatch(html, /noindex/i, `${p.path}: SSR HTML must not contain noindex`);
  assert.doesNotMatch(html, /AggregateRating/i, `${p.path}: SSR HTML must not contain AggregateRating`);
  assert.ok(html.includes('aria-label="Play Next"'), `${p.path}: SSR HTML missing Play Next nav`);
  assert.ok(html.includes(`data-toy-play-next="${p.path}"`), `${p.path}: SSR HTML missing data-toy-play-next`);
  assert.ok(html.includes("Play Next"), `${p.path}: SSR HTML missing Play Next heading`);
  console.log(`PASS ${p.path}: title=${title.length}c desc=${desc.length}c (Play Next SSR + non-noindex + 0 AggregateRating)`);
}

// 3. Web Audio SFX stays < 2KB gzipped, default muted, zero external audio assets.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
assert.equal(load("src/lib/toy/sfx.ts").isToySfxEnabled(), false, "SFX must default to muted");

// 4. All 4 clean watermark-free 1080x1350 PNG card renderers exist in shareCard.ts.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
for (const fn of [
  "renderNumberDrawCardBlob",
  "renderLastNameCardBlob",
  "renderOcCardBlob",
  "renderWomanNameCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

// 5. Play Next 3-card bars for all 5 pages: unique, valid, uncooled, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED_OR_COOLED = new Set([
  "/my-9-games",
  "/games-that-shaped-me",
  "/spin-the-bottle",
  "/ascii-art-generator",
  "/morse-code-generator",
  "/end-of-year-questions",
  "/phone-down-challenge",
  "/wheel-of-names",
  "/random-marvel-character-generator",
  "/question-of-the-day",
  "/random-movie-generator",
  "/random-country-generator",
  "/aesthetic-bio-maker",
  "/would-you-rather",
  "/yo-mama-randomizer",
  "/speech",
  "/es/conversation",
  "/wu-tang-name-generator",
  "/es/ruleta-de-letras",
  "/tier-list-maker",
  "/raffle-ticket-maker",
  "/ambigram-generator",
  "/time-zone-converter",
  "/hours-from-now-calculator",
  "/inches-calculator",
  "/es/ruleta-de-preguntas",
]);

for (const p of PAGES) {
  const items = TOY_PLAY_NEXT[p.path];
  assert.ok(Array.isArray(items), `${p.path}: missing TOY_PLAY_NEXT entry`);
  assert.equal(items.length, 3, `${p.path}: Play Next must have 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${p.path}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, p.path, `${p.path}: Play Next cannot self-link`);
    assert.ok(!BANNED_OR_COOLED.has(item.href), `${p.path}: Play Next links banned/cooled route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${p.path}: missing route ${item.href}`);
  }
}

// 6. All upgraded tool components wire rAF, reduced motion, SFX, confetti, 1080x1350 card, Play Next, and zero dialogs.
for (const [file, markers] of [
  [
    "src/components/generators/NumberRandomizer.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderNumberDrawCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-number-history",
      "data-exclude-drawn",
      "data-copy-history",
    ],
  ],
  [
    "src/components/generators/ToyNameStudio.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderLastNameCardBlob",
      "renderOcCardBlob",
      "renderWomanNameCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "data-toy-shortlist",
      "data-copy-shortlist",
      "data-shortlist-toggle",
    ],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN, `${file}: forbidden token`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal/dialog overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 7. Mediavine + ads.txt + strict cooldown guardrails (PR #531-#554 & root / & /my-9-games untouched).
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync(resolve(root, "public/ads.txt")), "public/ads.txt must stay absent");

const PROTECTED_COOLDOWN = [
  "src/app/page.tsx",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/morse-code-generator/",
  "src/app/end-of-year-questions/",
  "src/app/phone-down-challenge/",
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
  "src/app/tier-list-maker/",
  "src/app/raffle-ticket-maker/",
  "src/app/ambigram-generator/",
  "src/app/time-zone-converter/",
  "src/app/hours-from-now-calculator/",
  "src/app/inches-calculator/",
  "src/app/es/ruleta-de-preguntas/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
];

// Steward-ordered edits to a cooldown page. Each entry names the queue item; title/H1/meta must stay
// unchanged (the page's own regression test asserts that).
const COOLDOWN_EXCEPTIONS = new Map([
  ["src/app/es/ruleta-de-preguntas/page.tsx", "queue #504: question-wheel hint only (es-conocer-alguien-504-regression)"],
]);

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean)
    .filter((df) => !COOLDOWN_EXCEPTIONS.has(df));
  for (const df of diffFiles) {
    for (const cp of PROTECTED_COOLDOWN) {
      assert.ok(!df.startsWith(cp), `Protected/cooldown file modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

console.log(`PASS Batch 4 goldmine upgrade: 5/5 pages verified (sfx=${sfxGzBytes}B gz, 4x 1080x1350 watermark-free PNG cards, 5x3 SSR Play Next, 0 cooldown diffs).`);
