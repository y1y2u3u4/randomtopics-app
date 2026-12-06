import assert from "node:assert/strict";
import sharp from "sharp";
import { load } from "./lib/load-typescript.mjs";
import { checkWiring, source } from "./lib/five-new-tools.mjs";

const { PALETTES, PIXEL_FONTS, drawPixelText, pixelGlyph, pixelLayout } = load("src/lib/generators/pixelFont.ts");
const { STYLE_SETS } = load("src/lib/unicodeText.ts");
for (const [font, { glyphs, box, width, height }] of Object.entries(PIXEL_FONTS)) {
  for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?:;-_+()[]#") assert.ok(Object.hasOwn(glyphs, c), c);
  for (const rows of [...Object.values(glyphs), box]) {
    assert.equal(rows.length, height);
    for (const row of rows) assert.match(row, new RegExp(`^[01]{${width}}$`));
  }
  assert.deepEqual(pixelGlyph(font, "🌙"), box);
  assert.notDeepEqual(glyphs.q, glyphs.g);
  const options = { ...PALETTES[0], font, scale: 4, spacing: 2, transparent: true, outline: false, shadow: false, frame: false };
  const bounds = pixelLayout("Aa🌙", options);
  assert.equal(bounds.width, (width * 3 + 4) * 4);
  assert.equal(bounds.height, height * 4);
  const context = { fillRect(x, y, w, h) { assert.ok(x >= 0 && y >= 0 && x + w <= canvas.width && y + h <= canvas.height); } };
  const canvas = { getContext: () => context };
  drawPixelText(canvas, "Aa🌙", options);
  assert.deepEqual([canvas.width, canvas.height, context.imageSmoothingEnabled], [bounds.width, bounds.height, false]);
  const png = await sharp({ create: { width: canvas.width, height: canvas.height, channels: 4, background: "#00000000" } }).png().toBuffer();
  const { width: pngWidth, height: pngHeight } = await sharp(png).metadata();
  assert.deepEqual([pngWidth, pngHeight], [bounds.width, bounds.height]);
  for (const effects of [{ outline: true }, { shadow: true }, { outline: true, shadow: true, frame: true }]) {
    drawPixelText(canvas, "A\nB🌙", { ...options, ...effects });
  }
}
for (const { fg, bg } of PALETTES) for (const color of [fg, bg]) assert.match(color, /^#[0-9a-f]{6}$/i);
assert.deepEqual(STYLE_SETS.pixel.map((s) => s.id), ["fullwidth", "squared", "negative-squared", "monospace", "block", "box"]);
const component = source("src/components/generators/PixelFontGenerator.tsx");
for (const tab of component.matchAll(/role="tab"[^\n]*/g)) assert.doesNotMatch(tab[0], /aria-pressed/);
assert.match(component, /onKeyDown=\{navigateTabs\}/);
await checkWiring("pixel-font-generator");
console.log("PASS Pixel font: 2 complete glyph sets, fallback, effect bounds, export dimensions and 6 Unicode styles.");
