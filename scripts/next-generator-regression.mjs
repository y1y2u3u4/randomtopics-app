// Regression for the 2026-11-29 post-result "Play another generator" row.
// Run: node scripts/next-generator-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");

assert.deepEqual(Object.keys(NEXT_GENERATORS).sort(), [
  "/conversation",
  "/debate",
  "/random-marvel-character-generator",
  "/random-superpower-generator",
  "/random-theme-generator",
  "/speech",
  "/spin-the-wheel",
  "/this-or-that",
]);
for (const [path, cards] of Object.entries(NEXT_GENERATORS)) {
  assert.equal(cards.length, 3, `${path}: needs 3 cards`);
  assert.equal(new Set(cards.map((c) => c.href)).size, 3, `${path}: duplicate card`);
  for (const c of cards) {
    assert.notEqual(c.href, path, `${path}: links to itself`);
    assert.ok(existsSync(resolve(root, "src/app", c.href.slice(1), "page.tsx")), `${path}: ${c.href} is not a real route`);
  }
  const page = read(`src/app${path}/page.tsx`);
  assert.ok(page.includes(`<NextGenerator path="${path}" />`), `${path}: row not mounted`);
}
console.log(`PASS cards: ${Object.keys(NEXT_GENERATORS).length} pages, 3 real targets each, mounted`);

const component = read("src/components/NextGenerator.tsx");
assert.ok(component.includes('track("next_generator_click"'), "click event missing");
assert.ok(component.includes('["rt:generate", NEXT_GENERATOR_RESULT_EVENT]'), "row must wait for a result");
// The wheel reports spin_success, not generate_success, so it signals the row itself.
assert.ok(read("src/components/WheelGenerator.tsx").includes("if (picked) window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));"), "wheel never reveals the row");
assert.ok(read("src/components/generators/MarvelCharacterGenerator.tsx").includes("window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT))"), "marvel wheel/daily never reveals the row");
assert.ok(/<a key=\{c\.href\} href=\{c\.href\}/.test(component) && !component.includes("next/link"), "must be a full page load, not client navigation");
for (const banned of ["adsbygoogle", "setInterval", "setTimeout", "location.reload", "location.replace", "googletag", "window.open"]) {
  assert.ok(!component.includes(banned), `ad refresh / popup code not allowed: ${banned}`);
}
console.log("PASS behaviour: full navigation, one event, no ad refresh or popup code");

assert.ok(read("src/app/globals.css").includes("main:has([data-next-generator]) [data-play-next] { display: none; }"), "two card rows would show at once");
console.log("PASS layout: static Play next cards step aside");
