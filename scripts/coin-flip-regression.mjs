// Regression test for /coin-flip (Item #1375):
// Verifies strict Web Crypto 50/50 unbiased randomness (zero Math.random),
// Single Flip, Best of 3/5/7 series scoring, Multi-Flip (10/50/100) batch stats,
// Custom Decision labels & presets, live stats & 50-flip history cap,
// streak probability table (2-10), meta lengths (Title <= 58, Description <= 148),
// GEO inShort + WebApplication/FAQPage via GeneratorPageShell, NextGenerator,
// sitemap, llms.txt, adPublicPaths.json, bidirectional SSR links, and 0 Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const {
  BATCH_SIZES,
  COIN_STYLE_OPTIONS,
  DECISION_PRESETS,
  DEFAULT_COIN_LABELS,
  MAX_HISTORY_DOTS,
  MAX_LABEL_LENGTH,
  SERIES_LENGTHS,
  STREAK_PROBABILITY_TABLE,
  advanceSeriesScore,
  computeCoinStats,
  createEmptySeries,
  flipBatchCoins,
  flipSingleCoin,
  formatCoinResultCopy,
  isCustomLabelsActive,
  resolveLabels,
  winsNeededForSeries,
} = load("src/lib/generators/coinFlip.ts");

// 1. Strict Web Crypto requirement & exact least-significant-bit mapping
{
  const originalCrypto = globalThis.crypto;
  let seq = 0;
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: {
      getRandomValues(buf) {
        for (let i = 0; i < buf.length; i++) {
          buf[i] = seq++;
        }
        return buf;
      },
    },
  });
  try {
    assert.equal(flipSingleCoin(), "heads", "even uint32 (bit 0 = 0) must map to heads");
    assert.equal(flipSingleCoin(), "tails", "odd uint32 (bit 0 = 1) must map to tails");
    const detBatch = flipBatchCoins(10);
    assert.equal(detBatch.flips.length, 10);
    assert.equal(detBatch.heads, 5);
    assert.equal(detBatch.tails, 5);
    assert.equal(detBatch.headsPct, 50);
    assert.equal(detBatch.tailsPct, 50);

    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: undefined,
    });
    assert.throws(
      () => flipSingleCoin(),
      /Web Crypto API/,
      "flipSingleCoin must throw when Web Crypto API is unavailable",
    );
    assert.throws(
      () => flipBatchCoins(10),
      /Web Crypto API/,
      "flipBatchCoins must throw when Web Crypto API is unavailable",
    );
  } finally {
    Object.defineProperty(globalThis, "crypto", {
      configurable: true,
      value: originalCrypto,
    });
  }
}

// 2. Unbiased 50/50 statistical uniformity across 10,000 flips (chi-squared check)
{
  let heads = 0;
  const draws = 10_000;
  for (let i = 0; i < draws; i++) {
    if (flipSingleCoin() === "heads") heads++;
  }
  const tails = draws - heads;
  const expected = draws / 2;
  const chiSq = ((heads - expected) ** 2 + (tails - expected) ** 2) / expected;
  assert.ok(chiSq < 25, `50/50 chi-squared too high (${chiSq.toFixed(2)}, heads=${heads})`);
}

// 3. Batch flips (10, 50, 100) & bounds validation
assert.deepEqual([...BATCH_SIZES], [10, 50, 100]);
for (const size of BATCH_SIZES) {
  const res = flipBatchCoins(size);
  assert.equal(res.flips.length, size);
  assert.equal(res.heads + res.tails, size);
  assert.ok(Math.abs(res.headsPct + res.tailsPct - 100) < 0.01);
}
assert.throws(() => flipBatchCoins(0), /between 1 and 1000/);
assert.throws(() => flipBatchCoins(1001), /between 1 and 1000/);

// 4. Best of 3 / 5 / 7 series scoring & auto-reset
assert.deepEqual([...SERIES_LENGTHS], [3, 5, 7]);
assert.equal(winsNeededForSeries(3), 2);
assert.equal(winsNeededForSeries(5), 3);
assert.equal(winsNeededForSeries(7), 4);
{
  let s = createEmptySeries();
  s = advanceSeriesScore(s, 3, "heads");
  assert.equal(s.heads, 1);
  assert.equal(s.tails, 0);
  assert.equal(s.winner, null);
  s = advanceSeriesScore(s, 3, "tails");
  assert.equal(s.heads, 1);
  assert.equal(s.tails, 1);
  assert.equal(s.winner, null);
  s = advanceSeriesScore(s, 3, "heads");
  assert.equal(s.heads, 2);
  assert.equal(s.winner, "heads");
  // Next flip starts a fresh series automatically
  s = advanceSeriesScore(s, 3, "tails");
  assert.equal(s.heads, 0);
  assert.equal(s.tails, 1);
  assert.equal(s.rounds.length, 1);
  assert.equal(s.winner, null);
}

// 5. Live stats, streaks, and 50-dot recent history cap
{
  const sample = [
    ...Array(60).fill("heads"),
    "tails",
    "tails",
    "tails",
    "heads",
    "tails",
    "tails",
  ];
  const stats = computeCoinStats(sample);
  assert.equal(stats.total, 66);
  assert.equal(stats.heads, 61);
  assert.equal(stats.tails, 5);
  assert.equal(stats.currentStreak, 2);
  assert.equal(stats.currentStreakSide, "tails");
  assert.equal(stats.longestStreak, 60);
  assert.equal(stats.longestStreakSide, "heads");
  assert.equal(stats.recentHistory.length, MAX_HISTORY_DOTS);
  assert.equal(MAX_HISTORY_DOTS, 50);
}

// 6. Custom decision labels, presets & copy formatting
assert.equal(COIN_STYLE_OPTIONS.length, 3);
assert.ok(DECISION_PRESETS.some((p) => p.heads === "Order Pizza" && p.tails === "Cook at Home"));
{
  const blank = resolveLabels({ heads: "   ", tails: "" });
  assert.deepEqual(blank, DEFAULT_COIN_LABELS);
  assert.equal(isCustomLabelsActive(DEFAULT_COIN_LABELS), false);

  const custom = { heads: "Order Pizza", tails: "Cook at Home" };
  assert.equal(isCustomLabelsActive(custom), true);
  assert.equal(
    resolveLabels({ heads: "X".repeat(50), tails: "Y" }).heads.length,
    MAX_LABEL_LENGTH,
  );

  const copySingle = formatCoinResultCopy({
    mode: "single",
    lastSide: "heads",
    labels: custom,
    seriesLength: 3,
    seriesScore: createEmptySeries(),
    lastBatch: null,
    stats: computeCoinStats(["heads"]),
  });
  assert.ok(copySingle.includes("Order Pizza"), "Single copy text must use custom label");

  const copyBatch = formatCoinResultCopy({
    mode: "batch",
    lastSide: "heads",
    labels: custom,
    seriesLength: 3,
    seriesScore: createEmptySeries(),
    lastBatch: { flips: Array(10).fill("heads"), heads: 10, tails: 0, headsPct: 100, tailsPct: 0 },
    stats: computeCoinStats(Array(10).fill("heads")),
  });
  assert.ok(copyBatch.includes("Order Pizza") && copyBatch.includes("Cook at Home"));
}

// 7. Streak probability table (2..10 consecutive heads)
assert.deepEqual(
  STREAK_PROBABILITY_TABLE.map((r) => r.consecutive),
  [2, 3, 4, 5, 6, 7, 8, 9, 10],
);
assert.equal(STREAK_PROBABILITY_TABLE[0].fraction, "1 / 4");
assert.equal(STREAK_PROBABILITY_TABLE[8].fraction, "1 / 1,024");

// 8. Static source, SEO, GEO, registration & safety checks
const engineSrc = read("src/lib/generators/coinFlip.ts");
const componentSrc = read("src/components/generators/CoinFlip3D.tsx");
const pageSrc = read("src/app/coin-flip/page.tsx");

assert.ok(!engineSrc.includes("Math.random"), "coinFlip.ts must not use Math.random");
assert.ok(!componentSrc.includes("Math.random"), "CoinFlip3D.tsx must not use Math.random");
assert.ok(engineSrc.includes("getRandomValues"), "coinFlip.ts must use crypto.getRandomValues");
assert.ok(componentSrc.includes("rotateY") && componentSrc.includes("rotateX"), "3D coin must use rotateY and rotateX");
assert.ok(componentSrc.includes("AudioContext"), "CoinFlip3D must synthesize Web Audio clink");
assert.ok(componentSrc.includes('track("generate_success"'), "CoinFlip3D must fire generate_success for NextGenerator");

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, "Missing TITLE constant in /coin-flip/page.tsx");
assert.ok(
  titleMatch[1].length <= 58,
  `Title too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);
const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, "Missing DESCRIPTION constant in /coin-flip/page.tsx");
assert.ok(
  descMatch[1].length <= 148,
  `Description too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

assert.ok(pageSrc.includes("<GeneratorPageShell"), "Page must use GeneratorPageShell (WebApplication + FAQPage + mv-content)");
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(pageSrc.includes("data-coin-streak-table"), "Page must render consecutive streak probability table");

// Registration checks
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const registrySrc = read("src/data/generators/registry.ts");
const relatedToolsSrc = read("src/data/relatedTools.ts");
const homeSrc = read("src/app/page.tsx");

assert.ok(sitemapSrc.includes('"/coin-flip"'), "sitemap.ts missing /coin-flip");
assert.ok(llmsSrc.includes("https://randomtopics.app/coin-flip"), "llms.txt missing /coin-flip");
assert.ok(adPublicPaths.includes("/coin-flip"), "adPublicPaths.json missing /coin-flip");
assert.ok(i18nSrc.includes('"/coin-flip"'), "i18n/config.ts EN_ONLY_PATHS missing /coin-flip");
assert.ok(nextGenSrc.includes('"/coin-flip"'), "nextGenerator.ts missing /coin-flip");
assert.ok(registrySrc.includes('"/coin-flip"'), "registry.ts missing /coin-flip");
assert.ok(relatedToolsSrc.includes('"/coin-flip"'), "relatedTools.ts missing /coin-flip");
assert.ok(homeSrc.includes('"/coin-flip"'), "homepage missing /coin-flip link");

// Bidirectional SSR links & preservation of existing /flip-a-coin title
for (const peer of [
  "src/app/dice-roller/page.tsx",
  "src/app/flip-a-coin/page.tsx",
  "src/app/heads-or-tails/page.tsx",
  "src/app/decision-maker/page.tsx",
]) {
  assert.ok(existsSync(resolve(root, peer)), `Missing peer route ${peer}`);
  assert.ok(read(peer).includes('"/coin-flip"'), `${peer} missing SSR link to /coin-flip`);
}
assert.ok(
  read("src/app/flip-a-coin/page.tsx").includes(
    'const TITLE = "Flip a Coin — Heads or Tails, Flip 1 to 10 Coins Online";',
  ),
  "Existing /flip-a-coin title must not be modified",
);

// Zero popunder / adsterra guard
for (const src of [engineSrc, componentSrc, pageSrc]) {
  for (const banned of ["popunder", "adsterra", "window.open"]) {
    assert.ok(!src.toLowerCase().includes(banned), `Forbidden token "${banned}" found`);
  }
}

console.log(
  `PASS: /coin-flip regression verified (Title ${titleMatch[1].length}ch, Desc ${descMatch[1].length}ch, strict Web Crypto 50/50, 3 modes, custom labels, 50-flip history, streak table, full registration & bidirectional SSR links).`,
);
