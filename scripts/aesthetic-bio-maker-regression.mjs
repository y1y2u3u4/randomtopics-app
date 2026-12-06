import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { assertGeneratorPage } from "./lib/assert-generator-page.mjs";

const B = load("src/lib/generators/aestheticBio.ts");
const F = load("src/lib/generators/adoptMeFont.ts");
const { PUBLIC_STATE_PARAMS } = load("src/lib/adsense.ts");
assert.ok(B.BIOS.length >= 120);
assert.equal(new Set(B.BIOS.map(({ id }) => id)).size, B.BIOS.length);
assert.equal(new Set(B.BIOS.map(({ main }) => main)).size, B.BIOS.length);
assert.equal(B.BIO_FONTS.length, 8);
assert.equal(B.countBioCharacters("🌸"), 1);
const longName = "🌸".repeat(100);
for (const vibe of B.BIO_VIBES) {
  const bank = B.BIOS.filter((bio) => bio.vibe === vibe.id);
  assert.ok(bank.length >= 12);
  for (const platform of B.BIO_PLATFORMS) {
    for (const name of ["", "Ava", longName, "$&"]) {
      for (const bio of bank) assert.ok(B.countBioCharacters(B.formatBio(bio, platform.limit, name)) <= platform.limit, bio.id);
      for (const seed of [1, 1204, 0xFFFFFFFF]) {
        const draw = B.generateBios(vibe.id, platform.limit, name, [], seed);
        assert.equal(draw.results.length, 6);
        assert.equal(new Set(draw.results.map((bio) => bio.id)).size, 6);
        assert.ok(draw.results.every(({ id, text }) => id.startsWith(vibe.id + "-") && B.countBioCharacters(text) <= platform.limit));
      }
    }
  }
}
const optional = { main: "Hi", extra: "{name} · second line" };
assert.equal(B.formatBio(optional, 2, longName), "Hi");
assert.equal(B.formatBio(optional, 80, "$&"), "Hi\n$& · second line");
assert.equal(B.formatBio(optional, 80), "Hi\nsecond line");
assert.notEqual(B.generateBios("soft", 80, "", [], 1).results[0].id, B.generateBios("soft", 80, "", [], 1204).results[0].id);
assert.equal(B.countBioCharacters(F.convert("a".repeat(190), "bubble", 500)), 190);
assert.equal(B.countBioCharacters(F.convert("a".repeat(190), "bubble")), 60);
const settings = B.readBioShare("?vibe=y2k&type=tiktok&mode=decorate&style=bow&seed=1204");
assert.deepEqual(B.readBioShare(B.bioShareSearch(settings)), settings);
for (const key of new URLSearchParams(B.bioShareSearch(settings)).keys()) assert.ok(PUBLIC_STATE_PARAMS.has(key));
assert.deepEqual(B.readBioShare("?vibe=unknown&type=bad&mode=nope&style=bad&seed=4294967296"), B.readBioShare(""));
await assertGeneratorPage("aesthetic-bio-maker", "AestheticBioMaker");
console.log(`PASS aesthetic bio: ${B.BIOS.length} unique bios, 8 vibes, 5 limits, 8 fonts, share settings and wiring`);
