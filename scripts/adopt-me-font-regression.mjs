import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";

const {
  MAX_INPUT_LENGTH, FONT_STYLES, DECORATIONS, convert, decorate, convertAll, shareUrl, readShareParams,
} = load("src/lib/generators/adoptMeFont.ts");

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
};

test("styles are ordered, unique and deterministic", () => {
  const ids = FONT_STYLES.map(({ id }) => id);
  assert.deepEqual(ids, [
    "preppy", "bubble", "bubble-dark", "small-caps", "tiny", "bold", "bold-serif", "bold-italic",
    "script", "cursive", "double", "gothic", "typewriter", "wide", "squares", "squares-dark", "hearts",
  ]);
  assert.equal(new Set(ids).size, ids.length);
  const input = "Adopt Me 2026!";
  for (const id of ids) {
    const output = convert(input, id);
    assert.notEqual(output, input, id);
    assert.equal(convert(input, id), output, id);
  }
  assert.equal(convert(input.repeat(10), "unknown"), input.repeat(10));
});

test("every ASCII letter has exactly one glyph outside Hearts", () => {
  const unchanged = new Map([["preppy", "gqz"], ["tiny", "q"], ["small-caps", "x"]]);
  for (const { id } of FONT_STYLES) {
    if (id === "hearts") continue;
    for (const letter of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ") {
      const output = convert(letter, id);
      const context = id + " " + letter;
      assert.equal(Array.from(output).length, 1, context);
      assert.doesNotMatch(output, /undefined|\uFFFD/, context);
      if (unchanged.get(id)?.includes(letter)) {
        assert.equal(output, letter, context);
      } else {
        assert.notEqual(output, letter, context);
      }
    }
  }
  assert.equal(convert("GQZ", "preppy"), "gqz");
  assert.equal(convert("Q", "tiny"), "q");
  assert.equal(convert("X", "small-caps"), "x");
});

test("known glyphs, punctuation and legacy mathematical characters", () => {
  assert.equal(convert("adopt me", "preppy"), "α∂σρт мє");
  assert.equal(convert("Abc", "bubble"), "Ⓐⓑⓒ");
  assert.equal(convert("Hi", "double"), "ℍ𝕚");
  assert.equal(convert("hey", "cursive"), "𝒽ℯ𝓎");
  assert.equal(convert("BEFHILMRego", "cursive"), "ℬℰℱℋℐℒℳℛℯℊℴ");
  assert.equal(convert("CHNPQRZ", "double"), "ℂℍℕℙℚℝℤ");
  assert.equal(convert("A b", "wide"), "Ａ　ｂ");
  assert.equal(convert("!?.,-_", "wide"), "！？．，-_");
});

test("digits use their style's matching glyphs where available", () => {
  const digits = "0123456789";
  const expected = new Map([
    ["bubble", "⓪①②③④⑤⑥⑦⑧⑨"],
    ["bubble-dark", "⓿➊➋➌➍➎➏➐➑➒"],
    ["tiny", "⁰¹²³⁴⁵⁶⁷⁸⁹"],
    ["bold", "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵"],
    ["bold-serif", "𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗"],
    ["bold-italic", "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵"],
    ["double", "𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡"],
    ["typewriter", "𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿"],
    ["wide", "０１２３４５６７８９"],
    ["hearts", "0♡1♡2♡3♡4♡5♡6♡7♡8♡9"],
  ]);
  for (const { id } of FONT_STYLES) assert.equal(convert(digits, id), expected.get(id) ?? digits, id);
});

test("Hearts joins letters and digits within each word", () => {
  assert.equal(convert("ab cd", "hearts"), "a♡b c♡d");
  assert.equal(convert(" a1  bc! 🐶 ", "hearts"), " a♡1  b♡c! 🐶 ");
});

test("emoji, accents and non-Latin characters pass through", () => {
  assert.equal(convert("🐶 Él", "bold"), "🐶 É𝗹");
  for (const { id } of FONT_STYLES) {
    const input = "👩‍👧🐶ÉKİ中文";
    assert.equal(convert(input, id), input, id);
  }
});

test("conversion caps input by code point without splitting surrogates", () => {
  assert.equal(MAX_INPUT_LENGTH, 60);
  assert.equal(Array.from(convert("x".repeat(200), "bold")).length, 60);
  const input = "a".repeat(59) + "🐶Z";
  const output = convert(input, "bold");
  assert.equal(output, "𝗮".repeat(59) + "🐶");
  assert.doesNotMatch(output, /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/);
});

test("decorations wrap text and handle blank and unknown inputs", () => {
  assert.equal(decorate("Pet", "bow"), "ʚ Pet ɞ");
  assert.equal(decorate(" Pet ", "none"), " Pet ");
  assert.equal(decorate("Pet", "unknown"), "Pet");
  assert.equal(decorate("", "bow"), "");
  assert.equal(decorate(" \t\n", "unknown"), "");
  assert.deepEqual(DECORATIONS.map(({ id }) => id), [
    "none", "bow", "sparkle", "stars", "cloud", "paws", "flower", "heart", "rainbow", "crown",
  ]);
});

test("convertAll applies a decoration to every style in order", () => {
  assert.deepEqual(convertAll("Pet", "bow"), FONT_STYLES.map((style) => ({
    style,
    output: "ʚ " + convert("Pet", style.id) + " ɞ",
  })));
  assert.equal(convertAll("Pet").at(-1).output, "P♡e♡t");
  assert.ok(convertAll(" ", "bow").every(({ output }) => output === ""));
});

test("share links round-trip text and decoration with the canonical path", () => {
  const origin = "https://randomtopics.app";
  const url = shareUrl(origin, "Cute Pet ♡", "sparkle");
  assert.equal(url, origin + "/adopt-me-font-generator/?text=Cute%20Pet%20%E2%99%A1&deco=sparkle");
  assert.deepEqual(readShareParams(new URL(url).search), { text: "Cute Pet ♡", decorationId: "sparkle" });
  assert.equal(shareUrl(origin, "A&B", "none"), origin + "/adopt-me-font-generator/?text=A%26B");
});

test("share params trim and cap text and default missing or unknown values", () => {
  assert.deepEqual(readShareParams("?text=%20Pet%20&deco=bad"), { text: "Pet", decorationId: "none" });
  assert.deepEqual(readShareParams("?deco=bow"), { text: "", decorationId: "none" });
  assert.deepEqual(readShareParams(""), { text: "", decorationId: "none" });
  const text = "🐶".repeat(60);
  const search = "?text=" + encodeURIComponent(" " + text + "Z ");
  assert.deepEqual(readShareParams(search), { text, decorationId: "none" });
});

console.log(`✓ ${passed} adopt-me-font tests`);
