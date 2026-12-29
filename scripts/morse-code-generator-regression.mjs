// Positive regression suite for /morse-code-generator (2026-12-29):
//  1. International Morse Code (ITU-R M.1677-1) bidirectional encode/decode, normalization,
//     PARIS WPM timeline math, and Brass Telegraph Key tap classifier.
//  2. Local 16-bit PCM mono WAV binary synthesis (RIFF/WAVE headers, >44 bytes, non-zero audio).
//  3. 1080x1350 Vintage Telegraph PNG share card layout bounds.
//  4. Positive SEO/GEO assertions: <title> MUST contain "Free", "Morse Code", "No Sign-Up",
//     length <= 60, non-noindex, zero AggregateRating, Mediavine intact, 0 Adsterra,
//     sitemap/llms.txt/adPublicPaths/Play Next 3-card bar & 0 cooldown diffs.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");

const morse = load("src/lib/generators/morseCode.ts");
const wav = load("src/lib/generators/morseWav.ts");
const card = load("src/lib/generators/morseCard.ts");
const { RANDOM_GENERATORS } = load("src/data/generators/registry.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const { TOY_PLAY_NEXT } = load("src/data/toyPlayNext.ts");
const { EN_ONLY_PATHS } = load("src/i18n/config.ts");
const sitemap = load("src/app/sitemap.ts").default();

// =========================================================================
// 1. Bidirectional Morse Code Engine, PARIS Timeline & Tap Classifier
// =========================================================================
assert.equal(morse.textToMorse("SOS").morse, "... --- ...");
assert.equal(
  morse.textToMorse("HELLO WORLD").morse,
  ".... . .-.. .-.. --- / .-- --- .-. .-.. -..",
);
assert.equal(
  morse.morseToText(".... . .-.. .-.. --- / .-- --- .-. .-.. -..").text,
  "HELLO WORLD",
);
// Unicode dot/dash normalization + compact prosign SOS
assert.equal(morse.morseToText("··· ——— ···").text, "SOS");
assert.equal(morse.morseToText("...---...").text, "SOS");

// Full A-Z, 0-9 & punctuation round-trip
const allChars = morse.MORSE_REFERENCE_TABLE.map((item) => item.char);
assert.ok(allChars.length >= 54, `Expected >=54 Morse symbols, got ${allChars.length}`);
for (const item of morse.MORSE_REFERENCE_TABLE) {
  // Skip "/" punctuation from word-separator round-trip test (checked directly in lookup table)
  if (item.char === "/") {
    assert.equal(morse.CHAR_TO_MORSE["/"], "-..-.");
    assert.equal(morse.MORSE_TO_CHAR["-..-."], "/");
    continue;
  }
  const enc = morse.textToMorse(item.char);
  assert.equal(enc.morse, item.code, `Encode mismatch for ${item.char}`);
  const dec = morse.morseToText(enc.morse);
  assert.equal(dec.text, item.char, `Decode round-trip mismatch for ${item.char}`);
}

// PARIS WPM timing & clamping (5..35 WPM, 400..900 Hz)
assert.equal(morse.clampWpm(1), 5);
assert.equal(morse.clampWpm(99), 35);
assert.equal(morse.clampFrequency(100), 400);
assert.equal(morse.clampFrequency(2000), 900);
assert.equal(morse.dotUnitMs(20), 60);

const tl = morse.buildMorseTimeline("E T", 20);
// E (1u ON) + Word gap (7u OFF) + T (3u ON) = 11 units * 60ms = 660ms
assert.equal(tl.totalDurationMs, 660, `Expected 660ms for "E T" at 20 WPM, got ${tl.totalDurationMs}`);
assert.equal(morse.classifyTapDuration(80, 15), ".");
assert.equal(morse.classifyTapDuration(340, 15), "-");

console.log(`PASS 1/4: Bidirectional Morse engine (${allChars.length} chars), PARIS timeline & tap classifier verified`);

// =========================================================================
// 2. Local 16-bit PCM Mono WAV Synthesizer
// =========================================================================
const wavBytes = wav.encodeMorseToWavBytes("SOS", { wpm: 15, frequency: 650 });
assert.ok(wavBytes.byteLength > 44, `WAV byte length must exceed 44-byte header, got ${wavBytes.byteLength}`);
const ascii = (start, len) => Buffer.from(wavBytes.slice(start, start + len)).toString("ascii");
assert.equal(ascii(0, 4), "RIFF", "WAV must start with RIFF");
assert.equal(ascii(8, 4), "WAVE", "WAV must contain WAVE header");
assert.equal(ascii(12, 4), "fmt ", "WAV must contain fmt chunk");
assert.equal(ascii(36, 4), "data", "WAV must contain data chunk");

// Ensure non-silent audio waveform exists in PCM payload
const view = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
let peak = 0;
for (let off = 44; off < wavBytes.byteLength - 1; off += 2) {
  const sample = Math.abs(view.getInt16(off, true));
  if (sample > peak) peak = sample;
}
assert.ok(peak > 5000, `Expected audible WAV PCM peak >5000, got ${peak}`);
assert.equal(wav.encodeMorseToWavBytes("   ").byteLength, 0, "Blank input should return 0 WAV bytes");

console.log(`PASS 2/4: Clean 16-bit PCM WAV synthesis verified (${wavBytes.byteLength} bytes, peak=${peak})`);

// =========================================================================
// 3. 1080x1350 Vintage Telegraph PNG Card Layout
// =========================================================================
assert.equal(card.MORSE_CARD_WIDTH, 1080);
assert.equal(card.MORSE_CARD_HEIGHT, 1350);
const layout = card.computeMorseCardLayout({
  text: "Hello World",
  wpm: 18,
  frequency: 700,
});
assert.equal(layout.width, 1080);
assert.equal(layout.height, 1350);
assert.equal(layout.displayText, "HELLO WORLD");
assert.equal(layout.displayMorse, ".... . .-.. .-.. --- / .-- --- .-. .-.. -..");
assert.equal(layout.wpm, 18);
assert.equal(layout.frequency, 700);
assert.ok(layout.symbolCount > 20);

console.log("PASS 3/4: 1080x1350 Vintage Telegraph PNG card layout verified");

// =========================================================================
// 4. Positive Title/SEO/GEO, Mediavine Guardrails, Play Next & Cooldown Audit
// =========================================================================
const pageSrc = read("src/app/morse-code-generator/page.tsx");
const toolSrc = read("src/components/generators/MorseCodeGeneratorTool.tsx");
const wavSrc = read("src/lib/generators/morseWav.ts");
const cardSrc = read("src/lib/generators/morseCard.ts");

const titleMatch = pageSrc.match(/const TITLE = "([^"]+)";/);
const descMatch = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/);
assert.ok(titleMatch && descMatch, "Missing TITLE or DESCRIPTION");
const TITLE = titleMatch[1];
const DESCRIPTION = descMatch[1];

// Positive ChatGPT hard-filter assertions for /morse-code-generator <title>
assert.ok(TITLE.includes("Free"), `TITLE must include "Free": ${TITLE}`);
assert.ok(TITLE.includes("Morse Code"), `TITLE must include "Morse Code": ${TITLE}`);
assert.ok(TITLE.includes("Translator"), `TITLE must include "Translator": ${TITLE}`);
assert.ok(TITLE.includes("Audio"), `TITLE must include "Audio": ${TITLE}`);
assert.ok(TITLE.includes("No Sign-Up"), `TITLE must include "No Sign-Up": ${TITLE}`);
assert.ok(TITLE.length <= 60, `TITLE length ${TITLE.length}c exceeds 60c: ${TITLE}`);
assert.ok(DESCRIPTION.length >= 135 && DESCRIPTION.length <= 155, `DESCRIPTION length ${DESCRIPTION.length}c outside 135-155c`);

assert.match(pageSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "Must use title.absolute");
assert.match(pageSrc, /robots:\s*\{\s*index:\s*true,\s*follow:\s*true\s*\}/, "Must explicitly set index: true, follow: true");
assert.ok(!/noindex/i.test(pageSrc), "Page must NOT contain noindex");
assert.ok(pageSrc.includes('schemaType="SoftwareApplication"'), "Must emit SoftwareApplication JSON-LD");
assert.ok(pageSrc.includes("faq={FAQ}"), "Must emit FAQPage JSON-LD");
assert.ok(pageSrc.includes("inShort={"), "Must include In Short direct answer");
assert.ok(pageSrc.includes('const UPDATED = "2026-12-29"'), "Updated date must be 2026-12-29");

// Brand safety & zero AI / zero Adsterra / zero AggregateRating
const FORBIDDEN = /AggregateRating|adsterra|socialbar|popunder|adsbygoogle|openai|anthropic|openrouter|\/api\/ai|my\s*9\s*games|my-9-games/i;
for (const [label, src] of [
  ["page.tsx", pageSrc],
  ["MorseCodeGeneratorTool.tsx", toolSrc],
  ["morseWav.ts", wavSrc],
  ["morseCard.ts", cardSrc],
]) {
  assert.doesNotMatch(src, FORBIDDEN, `${label}: forbidden token detected`);
}
assert.doesNotMatch(toolSrc, /<dialog\b|createPortal\(|aria-modal=/i, "Tool must not use modal/dialog overlays");

// Mediavine tag intact & public/ads.txt absent
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

// Sitemap, EN_ONLY_PATHS, adPublicPaths, llms.txt
assertSitemap(sitemap);
assert.ok(EN_ONLY_PATHS.has("/morse-code-generator"), "EN_ONLY_PATHS missing /morse-code-generator");
assert.ok(sitemap.some((e) => e.url === "https://randomtopics.app/morse-code-generator"), "sitemap missing /morse-code-generator");
assert.ok(sitemap.every((e) => !/localhost/i.test(e.url)), "sitemap contains localhost");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/morse-code-generator"), "adPublicPaths.json missing /morse-code-generator");
const llmsTxt = read("public/llms.txt");
assert.ok(llmsTxt.includes("https://randomtopics.app/morse-code-generator"), "llms.txt missing /morse-code-generator");
assert.ok(llmsTxt.includes("2026-12-29"), "llms.txt missing 2026-12-29 date");

// Play Next 3-card bar & uncooled SSR hub wiring
assert.ok(
  RANDOM_GENERATORS.some((g) => g.href === "/morse-code-generator" && !g.crossLinkOnly),
  "RANDOM_GENERATORS must expose /morse-code-generator on Homepage, /categories & Footer",
);
assert.ok(RELATED_TOOLS.some((t) => t.href === "/morse-code-generator"), "RELATED_TOOLS missing /morse-code-generator");
const playNext = TOY_PLAY_NEXT["/morse-code-generator"];
assert.equal(playNext?.length, 3, "TOY_PLAY_NEXT must define 3 Play Next cards");
assert.equal(new Set(playNext.map((p) => p.href)).size, 3, "Play Next cards must be unique");
for (const item of playNext) {
  assert.notEqual(item.href, "/morse-code-generator", "Play Next cannot self-link");
  assert.ok(existsSync(`src/app${item.href}/page.tsx`), `Play Next target missing: ${item.href}`);
}
for (const hubFile of [
  "src/components/generators/TextToolPage.tsx",
  "src/app/pixel-font-generator/page.tsx",
  "src/app/case-converter/page.tsx",
  "src/app/character-counter/page.tsx",
]) {
  assert.ok(read(hubFile).includes('"/morse-code-generator"'), `${hubFile} missing SSR inbound link`);
}

// Cooldown protection vs origin/main (PR #531-#540 + protected pages)
const cooldownPageDirs = [
  "src/app/page.tsx",
  "src/app/username-generator/",
  "src/app/japanese-name-generator/",
  "src/app/decision-maker/",
  "src/app/god-name-generator/",
  "src/app/random-4-digit-number-generator/",
  "src/app/roast-me-in-one-sentence/",
  "src/app/catchphrase-generator/",
  "src/app/es/nombres-de-free-fire/",
  "src/app/es/page.tsx",
  "src/app/pt/page.tsx",
  "src/app/random-food-generator/",
  "src/app/tr/page.tsx",
  "src/app/spin-the-bottle/",
  "src/app/ascii-art-generator/",
  "src/app/end-of-year-questions/",
  "src/app/es/question-generator/",
  "src/app/fantasy-world-generator/",
  "src/app/fantasy-map-maker/",
  "src/app/friends-wrapped/",
  "src/app/journal-prompts/",
  "src/app/trivia-questions/",
  "src/app/would-you-rather/",
  "src/app/writing/",
  "src/app/2027-bingo-card/",
  "src/app/wheel-of-names/",
  "src/app/random-marvel-character-generator/",
  "src/app/question-of-the-day/",
  "src/app/random-movie-generator/",
  "src/app/random-country-generator/",
  "src/app/aesthetic-bio-maker/",
  "src/app/wingding-translator/",
  "src/app/hieroglyphics-translator/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
];

try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  for (const df of diffFiles) {
    for (const cp of cooldownPageDirs) {
      assert.ok(!df.startsWith(cp), `Cooldown/protected page modified: ${df} (rule: ${cp})`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}

console.log(`PASS 4/4: Positive title (${TITLE.length}c), non-noindex, zero AggregateRating, Mediavine, Play Next (3 cards), sitemap=${sitemap.length} & 0 cooldown diffs verified`);
