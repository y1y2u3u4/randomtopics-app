// Functional regression for Pool A · doodles.toys tactile upgrade (Item #2469)
// across 3 uncooled high-traffic tools:
//   - /random-nba-player-generator
//   - /random-theme-generator
//   - /warrior-cat-name-generator
// Pure functional & guardrail checks only (zero title assertions).
// Run: node scripts/doodles-toy-batch5-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Web Audio SFX stays < 2KB gzipped, default muted, zero external audio assets.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
assert.equal(load("src/lib/toy/sfx.ts").isToySfxEnabled(), false, "SFX must default to muted");

// 2. 1080x1350 watermark-free share card exporters exist in shareCard.ts.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
for (const fn of [
  "renderNbaDraftCardBlob",
  "renderThemeMoodboardCardBlob",
  "renderWarriorCatCardBlob",
]) {
  assert.equal(typeof card[fn], "function", `shareCard.ts missing ${fn}`);
}

// 3. Play Next 3-card bars for all 3 tools: unique, valid routes, zero self-links, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set(["/my-9-games", "/games-that-shaped-me"]);

for (const pagePath of [
  "/random-nba-player-generator",
  "/random-theme-generator",
  "/warrior-cat-name-generator",
]) {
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

// 4. All 3 upgraded components wire rAF, reduced motion, SFX toggle, confetti, 1080x1350 PNG card, Play Next, and tracking.
const FORBIDDEN_ADS = /adsterra|popunder|bauval|highperformanceformat|profitableratecpm/i;
for (const [file, markers] of [
  [
    "src/components/generators/NbaPlayerGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderNbaDraftCardBlob",
      "data-nba-daily-slot",
      "data-nba-share-card",
      'track("toy_share_card"',
      'track("toy_play_complete"',
    ],
  ],
  [
    "src/components/generators/ThemeGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderThemeMoodboardCardBlob",
      "data-theme-share-card",
      "data-toy-shortlist",
      'track("toy_share_card"',
      'track("toy_play_complete"',
    ],
  ],
  [
    "src/components/generators/WarriorCatNameGenerator.tsx",
    [
      "requestAnimationFrame",
      "prefersReducedMotion",
      "ToySoundToggle",
      "ToyPlayNextBar",
      "launchToyConfetti",
      "playToyTick",
      "playToyWin",
      "renderWarriorCatCardBlob",
      "data-warrior-share-card",
      "data-rank-ceremony",
      "data-toy-shortlist",
      'track("toy_share_card"',
      'track("toy_play_complete"',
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

// 5. GA4 + Umami tracking covers all 4 toy events.
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const ev of ["toy_sfx_toggle", "toy_share_card", "toy_next_click", "toy_play_complete"]) {
  assert.equal(umamiDirectEvent(ev), true, `${ev} must be forwarded to Umami + GA4`);
}

console.log(`doodles.toys batch 5 (Item #2469): PASS (SFX ${sfxGzBytes}B gz, 3x1080x1350 PNG cards, 3xPlayNext, rAF+confetti+tracking)`);
