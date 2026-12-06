import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { checkWiring, source } from "./lib/five-new-tools.mjs";

const { MAPS, STYLE_SETS, HAS_STRENGTH, TEXT_TOOLS, smallCapsWarning } = load("src/lib/unicodeText.ts");
const styles = new Map(STYLE_SETS.smallcaps.map((s) => [s.id, s.transform]));
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
  assert.ok(Object.hasOwn(MAPS.smallCaps, letter));
  assert.equal([...styles.get("lower-small-caps")(letter)].length, 1);
  if (letter !== "x") assert.notEqual(styles.get("lower-small-caps")(letter), letter);
}
assert.equal(styles.get("small-caps")("aBC"), "ᴀBC");
assert.equal(styles.get("title-small-caps")("quIEt xYlophone"), "Qᴜɪᴇᴛ Xʏʟᴏᴘʜᴏɴᴇ");
assert.equal(styles.get("lower-small-caps")("ABC QX"), "ᴀʙᴄ ǫx");
assert.equal(styles.get("bold-small-caps")("Ab"), "𝗔ʙ");
assert.equal(styles.get("serif-small-caps")("Ab"), "𝐀ʙ");
assert.equal(styles.get("spaced-small-caps")("AB"), "ᴀ ʙ");
for (const letter of "qQxX") assert.match(smallCapsWarning(letter), /Q\/X fallback/);
assert.equal(smallCapsWarning("Abc"), "");
assert.equal(HAS_STRENGTH.smallcaps, false);
assert.equal(TEXT_TOOLS[TEXT_TOOLS.findIndex((tool) => tool.variant === "fancy") + 1].variant, "smallcaps");
assert.match(source("src/data/textToolPages.tsx"), /href="\/small-caps-generator"/);
await checkWiring("small-caps-generator");
console.log("PASS Small caps: 26 lowercase mappings, 7 styles, Q/X warnings and Fancy link.");
