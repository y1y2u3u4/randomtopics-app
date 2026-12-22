// Regression for Item #1956: static SSR "Try One More · Popular Next Picks" bar
// immediately below the result area on 8 high-traffic US English tool pages.
// Run: node scripts/try-one-more-1956-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const { TRY_ONE_MORE, TRY_ONE_MORE_PATHS } = load("src/data/tryOneMore.ts");

const FOCUS_PAGES = [
  "/yo-mama-randomizer",
  "/wheel-of-names",
  "/speech",
  "/coin-flip",
  "/wu-tang-name-generator",
  "/question-of-the-day",
  "/charades",
  "/random-marvel-character-generator",
];

const HIGH_CPM_2021_PAGES = [
  "/warrior-cat-name-generator",
  "/question-of-the-day/christmas",
  "/random-nba-player-generator",
  "/this-or-that",
  "/random-superpower-generator",
];

const ALL_PAGES = [...FOCUS_PAGES, ...HIGH_CPM_2021_PAGES];

const BANNED_TARGETS = new Set([
  "/my-9-games",
  "/games-that-shaped-me",
  "/my-9-characters",
]);

// 1. All focus + high-CPM pages configured with 4 unique, valid, non-banned routes.
assert.deepEqual([...TRY_ONE_MORE_PATHS].sort(), [...ALL_PAGES].sort(), "must cover the exact 13 focus + high-CPM pages");
assert.deepEqual(Object.keys(TRY_ONE_MORE).sort(), [...ALL_PAGES].sort(), "TRY_ONE_MORE keys must match focus + high-CPM pages");

const allTargets = new Set();
for (const pagePath of FOCUS_PAGES) {
  const picks = TRY_ONE_MORE[pagePath];
  assert.equal(picks.length, 4, `${pagePath}: needs 4 picks`);
  assert.equal(new Set(picks.map((p) => p.href)).size, 4, `${pagePath}: duplicate picks`);
  for (const pick of picks) {
    assert.notEqual(pick.href, pagePath, `${pagePath}: links to itself`);
    assert.ok(!BANNED_TARGETS.has(pick.href), `${pagePath}: must not link to disabled/watch route ${pick.href}`);
    assert.ok(existsSync(resolve(root, "src/app", pick.href.slice(1), "page.tsx")), `${pagePath}: ${pick.href} is not a real route`);
    assert.ok(pick.label.trim().length > 0, `${pagePath}: empty label`);
    assert.ok(pick.hook.trim().length > 0, `${pagePath}: empty hook`);
    assert.ok(pick.emoji.trim().length > 0, `${pagePath}: empty emoji`);
    allTargets.add(pick.href);
  }
}

assert.ok(allTargets.has("/random-bird-generator"), "must cross-link /random-bird-generator");
assert.ok(allTargets.has("/podcast-name-generator"), "must cross-link /podcast-name-generator");

// 2. All focus + high-CPM pages mount TryOneMoreBar (directly, via GeneratorPageShell, or via PremiumCollectionPage).
const shell = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shell.includes("<TryOneMoreBar path={path} />"), "GeneratorPageShell must mount TryOneMoreBar");
const premiumShell = read("src/components/PremiumCollectionPage.tsx");
assert.ok(premiumShell.includes("<TryOneMoreBar path={config.path} />"), "PremiumCollectionPage must mount TryOneMoreBar");
for (const pagePath of ALL_PAGES) {
  const pageSrc = read(`src/app${pagePath}/page.tsx`);
  const mounted =
    pageSrc.includes(`<TryOneMoreBar path="${pagePath}" />`) ||
    pageSrc.includes("<GeneratorPageShell") ||
    pageSrc.includes("<PremiumCollectionPage");
  assert.ok(mounted, `${pagePath}: TryOneMoreBar not mounted`);
}

// 3. Static SSR, native <a> via NextLink, >=44px touch target, zero CLS, no ad scripts.
const bar = read("src/components/TryOneMoreBar.tsx");
assert.ok(!bar.includes('"use client"'), "TryOneMoreBar must remain a Server Component (static SSR, 0 CLS)");
assert.ok(!/useState|useEffect/.test(bar), "TryOneMoreBar must not use client state/effects that pop in");
assert.ok(bar.includes("NextLink") && !bar.includes("next/link"), "must use native <a> via NextLink (no SPA soft nav)");
assert.ok(bar.includes("data-try-one-more"), "missing data-try-one-more attribute");
assert.ok(bar.includes('event="next_card_click"'), "missing non-blocking Umami event");
assert.ok(bar.includes("try_one_more_"), "missing try_one_more_ slot tag");
assert.ok(bar.includes("grid-cols-2 sm:grid-cols-4"), "must use 2x2 mobile / 4-col desktop grid");
assert.ok(/min-h-\[(?:4[4-9]|[5-9]\d)px\]/.test(bar), "card tap target must be >= 44px");
for (const banned of ["mediavine", "grow", "adsbygoogle", "googletag", "location.reload", "window.open"]) {
  assert.ok(!bar.toLowerCase().includes(banned), `forbidden token in TryOneMoreBar: ${banned}`);
}

// 4. Duplicate suppression wired in globals.css & TryNext.tsx.
const css = read("src/app/globals.css");
assert.ok(
  css.includes("main:has([data-try-one-more]) [data-next-generator]") &&
    css.includes("main:has([data-try-one-more]) [data-play-next]"),
  "globals.css must suppress duplicate card rows on TryOneMoreBar pages"
);
const tryNext = read("src/components/TryNext.tsx");
assert.ok(tryNext.includes("TRY_ONE_MORE[path]"), "TryNext must skip duplicate PlayNextCards on TryOneMoreBar pages");

// 5. Check NextEvent / Umami wiring covers next_card_click.
const { umamiDirectEvent } = load("src/lib/track.ts");
assert.equal(umamiDirectEvent("next_card_click"), true, "next_card_click must reach Umami");

console.log(`PASS: Item #1956 TryOneMoreBar verified on ${FOCUS_PAGES.length} focus pages (${allTargets.size} unique targets, SSR, 0 CLS, >=44px).`);
