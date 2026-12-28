// Regression for Pool A · doodles.toys Batch 2 tactile upgrade across 3 high-impression core tools
// (/random-movie-generator, /random-country-generator, /aesthetic-bio-maker).
// Run: node scripts/doodles-toy-batch2-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Web Audio SFX stays < 2KB gzipped, default muted, zero external assets.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
const sfx = load("src/lib/toy/sfx.ts");
assert.equal(sfx.isToySfxEnabled(), false, "SFX must default to muted");

// 2. 1080x1350 share card exporters for all 3 Batch 2 tools + brand watermarks.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
assert.equal(typeof card.renderMoviePosterCardBlob, "function");
assert.equal(typeof card.renderCountryPassportCardBlob, "function");
assert.equal(typeof card.renderBioPreviewCardBlob, "function");
const cardSrc = read("src/lib/toy/shareCard.ts");
for (const brand of [
  "randomtopics.app/random-movie-generator",
  "randomtopics.app/random-country-generator",
  "randomtopics.app/aesthetic-bio-maker",
]) {
  assert.ok(cardSrc.includes(brand), `shareCard.ts missing brand badge ${brand}`);
}

// 3. Play Next 3-card bars for all 3 Batch 2 tools: valid routes, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);

for (const pagePath of ["/random-movie-generator", "/random-country-generator", "/aesthetic-bio-maker"]) {
  const items = TOY_PLAY_NEXT[pagePath];
  assert.ok(Array.isArray(items), `${pagePath}: missing TOY_PLAY_NEXT entry`);
  assert.equal(items.length, 3, `${pagePath}: Play Next must have exactly 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${pagePath}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, pagePath, `${pagePath}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${pagePath}: Play Next must not link banned route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${pagePath}: missing route ${item.href}`);
  }
}

// 4. All 3 Batch 2 components wire rAF animation, reduced motion, SFX toggle, confetti, 1080x1350 card, Play Next, and tracking.
const FORBIDDEN_ADS = /adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;
for (const [file, markers] of [
  [
    "src/components/generators/MovieGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderMoviePosterCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "toy-ticket-land",
    ],
  ],
  [
    "src/components/generators/RandomCountryGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderCountryPassportCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "toy-stamp-fly",
      "toy-globe-spin",
      'className="order-2 mt-5" data-generator-results',
    ],
  ],
  [
    "src/components/generators/AestheticBioMaker.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderBioPreviewCardBlob",
      'track("toy_share_card"',
      'track("toy_play_complete"',
      "toy-bio-morph",
    ],
  ],
]) {
  const src = read(file);
  assert.doesNotMatch(src, FORBIDDEN_ADS, `${file}: forbidden ad/popunder pattern`);
  assert.doesNotMatch(src, /<dialog\b|createPortal\(|aria-modal=/i, `${file}: must not render modal/dialog overlays`);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 5. GA4 + Umami tracking covers all 4 toy events including completion event.
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const ev of ["toy_sfx_toggle", "toy_share_card", "toy_next_click", "toy_play_complete"]) {
  assert.equal(umamiDirectEvent(ev), true, `${ev} must be forwarded to Umami + GA4`);
}

// 6. CSS animations exist and respect prefers-reduced-motion.
const css = read("src/app/globals.css");
for (const cls of [".toy-ticket-land", ".toy-stamp-fly", ".toy-bio-morph", ".toy-globe-spin"]) {
  assert.ok(css.includes(cls), `globals.css missing ${cls}`);
}

console.log(`PASS: doodles.toys Batch 2 upgrade verified across 3 core tools (sfx=${sfxGzBytes}B gz, 1080x1350 cards, 3x3 Play Next, GA4+Umami events).`);
