// Regression for Item #2021: expand static SSR TryOneMoreBar (PR #493) to the
// 5 additional high-CPM US English pages without duplicates or Title/Meta changes.
// Run: node scripts/try-one-more-2021-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const { TRY_ONE_MORE, TRY_ONE_MORE_PATHS } = load("src/data/tryOneMore.ts");

const PR_493_PAGES = [
  "/yo-mama-randomizer",
  "/wheel-of-names",
  "/speech",
  "/coin-flip",
  "/wu-tang-name-generator",
  "/question-of-the-day",
  "/charades",
  "/random-marvel-character-generator",
];

const NEW_HIGH_CPM_PAGES = [
  "/warrior-cat-name-generator",
  "/question-of-the-day/christmas",
  "/random-nba-player-generator",
  "/this-or-that",
  "/random-superpower-generator",
];

const ALLOWED_TARGETS = new Set([...PR_493_PAGES, ...NEW_HIGH_CPM_PAGES]);
const BANNED_TARGETS = new Set([
  "/",
  "/my-9-games",
  "/games-that-shaped-me",
  "/my-9-characters",
]);

// 1. No duplicate paths in TRY_ONE_MORE_PATHS (especially /random-marvel-character-generator).
assert.equal(
  new Set(TRY_ONE_MORE_PATHS).size,
  TRY_ONE_MORE_PATHS.length,
  "TRY_ONE_MORE_PATHS must not contain duplicates"
);
assert.equal(
  TRY_ONE_MORE_PATHS.filter((p) => p === "/random-marvel-character-generator").length,
  1,
  "/random-marvel-character-generator must appear exactly once"
);

// 2. All 5 new high-CPM pages configured with 4 unique, valid, US-EN high-CPM picks.
for (const pagePath of NEW_HIGH_CPM_PAGES) {
  assert.ok(TRY_ONE_MORE_PATHS.includes(pagePath), `${pagePath} missing from TRY_ONE_MORE_PATHS`);
  const picks = TRY_ONE_MORE[pagePath];
  assert.ok(Array.isArray(picks) && picks.length === 4, `${pagePath}: needs exactly 4 picks`);
  assert.equal(new Set(picks.map((p) => p.href)).size, 4, `${pagePath}: duplicate picks`);
  for (const pick of picks) {
    assert.notEqual(pick.href, pagePath, `${pagePath}: links to itself`);
    assert.ok(!BANNED_TARGETS.has(pick.href), `${pagePath}: forbidden target ${pick.href}`);
    assert.ok(!/^\/(es|pt|fr|de|ja|zh)(\/|$)/.test(pick.href), `${pagePath}: non-EN target ${pick.href}`);
    assert.ok(ALLOWED_TARGETS.has(pick.href), `${pagePath}: target ${pick.href} must be in high-CPM/focus pool`);
    assert.ok(existsSync(resolve(root, "src/app", pick.href.slice(1), "page.tsx")), `${pagePath}: ${pick.href} route missing`);
    assert.ok(pick.label.trim() && pick.hook.trim() && pick.emoji.trim(), `${pagePath}: empty pick metadata`);
  }
}

// 3. All 5 new pages are cross-linked at least once from another new page.
const inboundFromNew = new Set();
for (const pagePath of NEW_HIGH_CPM_PAGES) {
  for (const pick of TRY_ONE_MORE[pagePath]) inboundFromNew.add(pick.href);
}
for (const pagePath of NEW_HIGH_CPM_PAGES) {
  assert.ok(inboundFromNew.has(pagePath), `${pagePath} must be cross-linked from the new high-CPM set`);
}

// 4. Mount wiring & zero-CLS duplicate suppression.
const shell = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shell.includes("<TryOneMoreBar path={path} />"), "GeneratorPageShell must mount TryOneMoreBar");
const premium = read("src/components/PremiumCollectionPage.tsx");
assert.ok(premium.includes("<TryOneMoreBar path={config.path} />"), "PremiumCollectionPage must mount TryOneMoreBar");
for (const pagePath of NEW_HIGH_CPM_PAGES) {
  const src = read(`src/app${pagePath}/page.tsx`);
  const mounted =
    src.includes(`<TryOneMoreBar path="${pagePath}" />`) ||
    src.includes("<GeneratorPageShell") ||
    src.includes("<PremiumCollectionPage");
  assert.ok(mounted, `${pagePath}: TryOneMoreBar not mounted`);
}

const css = read("src/app/globals.css");
assert.ok(
  css.includes("main:has([data-try-one-more]) [data-next-generator]") &&
    css.includes("main:has([data-try-one-more]) [data-play-next]"),
  "globals.css must suppress duplicate card rows on TryOneMoreBar pages"
);

console.log(
  `PASS: Item #2021 TryOneMoreBar verified on ${NEW_HIGH_CPM_PAGES.length} new high-CPM pages (total ${TRY_ONE_MORE_PATHS.length} pages, 0 duplicates, SSR, 0 CLS).`
);
