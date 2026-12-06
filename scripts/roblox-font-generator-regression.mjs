import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { assertGeneratorPage } from "./lib/assert-generator-page.mjs";

const R = load("src/lib/generators/robloxFont.ts");
const F = load("src/lib/generators/adoptMeFont.ts");
const valid = (text) => R.checkUsername(text).every(({ pass }) => pass);
assert.ok(valid("Obby_King99"));
assert.ok(valid("a".repeat(20)));
for (const text of ["", "ab", "a".repeat(21), "a__b", "_abc", "abc_", "a b", "ab𝐜", "abc\n"]) assert.ok(!valid(text), text);
assert.equal(R.ROBLOX_STYLES.length, 20);
assert.equal(new Set(R.ROBLOX_STYLES.map(({ id }) => id)).size, 20);
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
for (const { id, tier } of R.ROBLOX_STYLES) {
  assert.ok(tier);
  const out = F.convert(letters, id, letters.length);
  assert.equal(F.convert(letters, id, letters.length), out);
  assert.equal(F.toPlainGlyphs(out).replaceAll("♡", "").toLowerCase(), letters.toLowerCase(), id);
  const framed = F.decorate(F.convert("Obby_King99", id), "stars");
  const safe = R.usernameSuggestion(framed);
  assert.ok(valid(safe), id);
  assert.equal(safe.toLowerCase(), "obby_king99", id);
}
assert.equal(R.usernameSuggestion("__Obby___King_99__"), "ObbyKing_99");
assert.equal(R.usernameSuggestion("a".repeat(19) + "_xx"), "a".repeat(19));
assert.equal(R.usernameSuggestion("🐾"), "");
assert.ok(valid(R.usernameSuggestion("a")));
await assertGeneratorPage("roblox-font-generator", "RobloxFontGenerator");
console.log("PASS Roblox fonts: 20 deterministic conversions and reverse maps, username rules and wiring");
