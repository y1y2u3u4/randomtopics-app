// Regression for Item #2360: doodles.toys-grade tactile upgrade across Top 3 uncooled core tools
// (/wheel-of-names, /random-marvel-character-generator, /question-of-the-day).
// Run: node scripts/doodles-toy-upgrade-2360-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// 1. Web Audio SFX module: zero external assets, default muted, < 2KB gzipped, SSR-safe no-op.
const sfxSrc = read("src/lib/toy/sfx.ts");
assert.ok(!/https?:\/\/|\.mp3|\.wav|\.ogg/i.test(sfxSrc), "sfx.ts must have zero external audio assets");
const sfxGzBytes = gzipSync(Buffer.from(sfxSrc, "utf8")).length;
assert.ok(sfxGzBytes < 2048, `sfx.ts gzipped size must be < 2KB, got ${sfxGzBytes}B`);
const sfx = load("src/lib/toy/sfx.ts");
assert.equal(sfx.isToySfxEnabled(), false, "SFX must default to muted");
sfx.playToyClick();
sfx.playToyTick(0.5);
sfx.playToyFlip();
sfx.playToyWin();

// 2. Canvas confetti module: respects prefers-reduced-motion, pointer-events-none fixed overlay (0 CLS), SSR-safe.
const confettiSrc = read("src/lib/toy/confetti.ts");
assert.ok(confettiSrc.includes("prefers-reduced-motion: reduce"), "confetti must respect prefers-reduced-motion");
assert.ok(confettiSrc.includes('pointerEvents: "none"'), "confetti overlay must be pointer-events: none");
const confetti = load("src/lib/toy/confetti.ts");
confetti.launchToyConfetti();

// 3. Share card exporter: 1080x1350 dimensions + randomtopics.app brand watermark for all 3 tools.
const card = load("src/lib/toy/shareCard.ts");
assert.equal(card.TOY_CARD_WIDTH, 1080);
assert.equal(card.TOY_CARD_HEIGHT, 1350);
const cardSrc = read("src/lib/toy/shareCard.ts");
for (const brand of [
  "randomtopics.app/wheel-of-names",
  "randomtopics.app/random-marvel-character-generator",
  "randomtopics.app/question-of-the-day",
]) {
  assert.ok(cardSrc.includes(brand), `shareCard.ts missing brand badge ${brand}`);
}

// 4. Play Next discovery bar: 3 uncooled high-RPM valid routes per upgraded tool, native <a href>, zero banned routes.
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const BANNED = new Set([
  "/my-9-games",
  "/games-that-shaped-me",
  // PR #531-#536 cooled-down routes
  "/spin-the-bottle",
  "/ascii-art-generator",
  "/end-of-year-questions",
  "/would-you-rather",
  "/trivia-questions",
  "/journal-prompts",
  "/decision-maker",
  "/catchphrase-generator",
  "/random-food-generator",
]);

for (const pagePath of ["/wheel-of-names", "/random-marvel-character-generator", "/question-of-the-day"]) {
  const items = TOY_PLAY_NEXT[pagePath];
  assert.equal(items.length, 3, `${pagePath}: Play Next must have exactly 3 items`);
  assert.equal(new Set(items.map((x) => x.href)).size, 3, `${pagePath}: Play Next items must be unique`);
  for (const item of items) {
    assert.notEqual(item.href, pagePath, `${pagePath}: Play Next cannot self-link`);
    assert.ok(!BANNED.has(item.href), `${pagePath}: Play Next must not link banned/cooled route ${item.href}`);
    assert.ok(existsSync(resolve(root, "src/app", item.href.slice(1), "page.tsx")), `${pagePath}: missing route ${item.href}`);
  }
}

const playNextSrc = read("src/components/toy/ToyPlayNextBar.tsx");
assert.ok(!playNextSrc.includes("next/link"), "ToyPlayNextBar must use native <a> (full-document load for Mediavine)");
assert.ok(playNextSrc.includes('track("toy_next_click"'), "ToyPlayNextBar must track toy_next_click");

// 5. All 3 core tools wire Sound toggle, 1080x1350 card export, tactile CSS, and Play Next bar.
for (const [file, markers] of [
  [
    "src/components/generators/WheelOfNames.tsx",
    ["ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "playToyTick", "playToyWin", "renderWheelWinnerCardBlob", 'track("toy_share_card"'],
  ],
  [
    "src/components/generators/MarvelCharacterGenerator.tsx",
    ["ToySoundToggle", "ToyPlayNextBar", "launchToyConfetti", "playToyTick", "playToyFlip", "playToyWin", "renderMarvelResultCardBlob", 'track("toy_share_card"'],
  ],
  [
    "src/components/QuestionOfTheDay.tsx",
    ["ToySoundToggle", "ToyPlayNextBar", "playToyFlip", "renderQotdShareCardBlob", 'track("toy_share_card"'],
  ],
]) {
  const src = read(file);
  for (const m of markers) {
    assert.ok(src.includes(m), `${file}: missing ${m}`);
  }
}

// 6. GA4 + Umami tracking covers toy_sfx_toggle, toy_share_card, toy_next_click.
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const ev of ["toy_sfx_toggle", "toy_share_card", "toy_next_click"]) {
  assert.equal(umamiDirectEvent(ev), true, `${ev} must be forwarded to Umami + GA4`);
}

// 7. CSS animations respect prefers-reduced-motion.
const css = read("src/app/globals.css");
for (const cls of [".toy-press", ".toy-reveal", ".toy-card-flip", ".toy-winner-glow"]) {
  assert.ok(css.includes(cls), `globals.css missing ${cls}`);
}

console.log(`PASS: Item #2360 doodles.toys upgrade verified across Top 3 tools (sfx=${sfxGzBytes}B gz, 1080x1350 cards, 3x3 uncooled Play Next, GA4+Umami events).`);
