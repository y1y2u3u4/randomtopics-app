// Regression test for /stopwatch (Item #1388):
// Verifies drift-free performance.now() + Date.now() elapsed calibration,
// centisecond (.00) & millisecond (.000) HH:MM:SS.ms formatting,
// start/pause/resume/reset lifecycle, lap & split math, optional lap notes,
// Fastest/Slowest/Average stats from 2+ laps (plus tied edge case),
// live browser tab title sync & automatic restore, RFC 4180 CSV escaping & export,
// plain-text Copy Laps formatting, comparison & scenario tables,
// meta lengths (Title <= 58, Description <= 148), GEO inShort + WebApplication/FAQPage,
// NextGenerator (/countdown-timer, /coin-flip, /dice-roller), sitemap, llms.txt,
// adPublicPaths.json, bidirectional SSR links, existing peer title preservation, and 0 Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const {
  MAX_LAP_NOTE_LENGTH,
  STOPWATCH_SCENARIO_TABLE,
  STOPWATCH_VS_TIMER_TABLE,
  computeElapsedMs,
  computeLapStats,
  createInitialStopwatchState,
  escapeCsvField,
  formatLapsCsv,
  formatLapsPlainText,
  formatStopwatchDisplay,
  formatStopwatchParts,
  formatStopwatchTabTitle,
  formatTabClock,
  pauseStopwatch,
  recordLap,
  resetStopwatch,
  sanitizeLapNote,
  startStopwatch,
  tickStopwatch,
  updateLapNote,
} = load("src/lib/generators/stopwatch.ts");

// 1. Formatting: HH:MM:SS.00 (centiseconds) & HH:MM:SS.000 (milliseconds)
assert.equal(formatStopwatchDisplay(0, "centiseconds"), "00:00:00.00");
assert.equal(formatStopwatchDisplay(0, "milliseconds"), "00:00:00.000");
assert.equal(formatStopwatchDisplay(83_456, "centiseconds"), "00:01:23.45");
assert.equal(formatStopwatchDisplay(83_456, "milliseconds"), "00:01:23.456");
assert.equal(formatStopwatchDisplay(3_661_009, "centiseconds"), "01:01:01.00");
assert.equal(formatStopwatchDisplay(3_661_009, "milliseconds"), "01:01:01.009");
assert.deepEqual(formatStopwatchParts(12_349, "milliseconds"), {
  hours: "00",
  minutes: "00",
  seconds: "12",
  fraction: "349",
});

// 2. Drift-free performance.now() + Date.now() elapsed calculation & lifecycle
{
  const init = createInitialStopwatchState();
  assert.equal(init.running, false);
  assert.equal(init.elapsedMs, 0);

  const started = startStopwatch(init, 1000.25, 1_700_000_000_000);
  assert.equal(started.running, true);

  // Normal execution: monotonic clock & epoch agree within 1.5s -> monotonic sub-ms precision
  const ticked = tickStopwatch(started, 2543.75, 1_700_000_001_600);
  assert.equal(ticked.elapsedMs, 1543.5, "Prefers monotonic performance.now() when clocks agree");

  // Device sleep / heavy tab suspension: monotonic paused while wall clock jumped 60s -> Date.now() fallback
  const sleptMs = computeElapsedMs({
    running: true,
    accumulatedMs: 5000,
    startedMonoMs: 1000,
    startedEpochMs: 1_700_000_000_000,
    nowMonoMs: 1500,
    nowEpochMs: 1_700_000_060_000,
  });
  assert.equal(sleptMs, 65_000, "Falls back to Date.now() across device sleep");

  // Pause preserves exact accumulated elapsed ms
  const paused = pauseStopwatch(ticked, 3000.25, 1_700_000_002_000);
  assert.equal(paused.running, false);
  assert.equal(paused.accumulatedMs, 2000);
  assert.equal(paused.elapsedMs, 2000);

  // Resume accumulates on top of paused value without drift
  const resumed = startStopwatch(paused, 10_000, 1_700_000_010_000);
  const resumedTick = tickStopwatch(resumed, 10_750, 1_700_000_010_750);
  assert.equal(resumedTick.elapsedMs, 2750);

  // Reset clears everything cleanly
  const reset = resetStopwatch();
  assert.equal(reset.running, false);
  assert.equal(reset.accumulatedMs, 0);
  assert.equal(reset.elapsedMs, 0);
}

// 3. Laps, Splits, Editable Notes & Fastest / Slowest / Average stats
{
  let laps = [];
  laps = recordLap(laps, 12_400, "lap-1", "  Warmup  ");
  assert.equal(laps.length, 1);
  assert.equal(laps[0].lapNumber, 1);
  assert.equal(laps[0].lapMs, 12_400);
  assert.equal(laps[0].splitMs, 12_400);
  assert.equal(laps[0].note, "Warmup");

  // Single lap should NOT assign fastest/slowest highlights yet
  const stats1 = computeLapStats(laps);
  assert.equal(stats1.count, 1);
  assert.equal(stats1.fastestLapId, null);
  assert.equal(stats1.slowestLapId, null);

  // Add Lap 2 (faster: 9,800ms -> split 22,200ms) and Lap 3 (slowest: 15,600ms -> split 37,800ms)
  laps = recordLap(laps, 22_200, "lap-2", "Sprint");
  laps = recordLap(laps, 37_800, "lap-3", 'Quote "Kick", final');
  assert.equal(laps[1].lapMs, 9_800);
  assert.equal(laps[1].splitMs, 22_200);
  assert.equal(laps[2].lapMs, 15_600);
  assert.equal(laps[2].splitMs, 37_800);

  const stats3 = computeLapStats(laps);
  assert.equal(stats3.count, 3);
  assert.equal(stats3.fastestLapId, "lap-2");
  assert.equal(stats3.slowestLapId, "lap-3");
  assert.equal(stats3.fastestMs, 9_800);
  assert.equal(stats3.slowestMs, 15_600);
  assert.equal(stats3.averageMs, 12_600);
  assert.equal(stats3.totalLapMs, 37_800);

  // Note editing clamps to MAX_LAP_NOTE_LENGTH and strips newlines
  const edited = updateLapNote(laps, "lap-1", "Line1\nLine2 " + "X".repeat(80));
  assert.equal(edited[0].note.length, MAX_LAP_NOTE_LENGTH);
  assert.ok(!edited[0].note.includes("\n"));
  assert.equal(sanitizeLapNote("  A\t\nB  "), "A B");

  // Equal laps edge case: never marks same row both fastest and slowest
  const tied = recordLap(recordLap([], 1000, "a"), 2000, "b");
  const tiedStats = computeLapStats(tied);
  assert.equal(tiedStats.fastestLapId, null);
  assert.equal(tiedStats.slowestLapId, null);
  assert.equal(tiedStats.averageMs, 1000);

  // 4. RFC 4180 CSV escaping & export
  assert.equal(escapeCsvField("Warmup"), "Warmup");
  assert.equal(escapeCsvField('Quote "Kick", final'), '"Quote ""Kick"", final"');

  const csv = formatLapsCsv(laps, "milliseconds");
  assert.ok(csv.includes("\r\n"), "RFC 4180 CSV must use CRLF line endings");
  const lines = csv.trim().split("\r\n");
  assert.equal(lines.length, 4, "Header + 3 lap rows");
  assert.equal(lines[0], "Lap,Note,Lap Time,Split Time,Lap (ms),Split (ms),Status");
  assert.equal(lines[1], "1,Warmup,00:00:12.400,00:00:12.400,12400,12400,");
  assert.equal(lines[2], "2,Sprint,00:00:09.800,00:00:22.200,9800,22200,Fastest");
  assert.equal(
    lines[3],
    '3,"Quote ""Kick"", final",00:00:15.600,00:00:37.800,15600,37800,Slowest',
  );

  // Plain-text copy summary
  const plain = formatLapsPlainText(laps, "centiseconds", 37_800);
  assert.ok(plain.includes("Online Stopwatch Laps — Total: 00:00:37.80"));
  assert.ok(plain.includes("[Fastest]"));
  assert.ok(plain.includes("[Slowest]"));
  assert.ok(plain.includes("Average: 00:00:12.60"));
}

// 5. Live browser tab title formatting & restore
{
  const baseTitle = "Online Stopwatch — Free Millisecond Timer with Laps & CSV";
  assert.equal(formatTabClock(83_450), "01:23.4");
  assert.equal(formatTabClock(3_661_900), "01:01:01.9");
  assert.equal(
    formatStopwatchTabTitle({ running: true, elapsedMs: 83_450, baseTitle }),
    "01:23.4 — Stopwatch",
  );
  assert.equal(
    formatStopwatchTabTitle({ running: false, elapsedMs: 83_450, baseTitle }),
    baseTitle,
  );
}

// 6. Comparison table & scenario use-case table
assert.ok(STOPWATCH_VS_TIMER_TABLE.length >= 5);
assert.ok(STOPWATCH_SCENARIO_TABLE.length >= 5);
for (const keyword of ["Track", "Lab", "Speech", "Classroom"]) {
  assert.ok(
    STOPWATCH_SCENARIO_TABLE.some((r) => r.scenario.includes(keyword)),
    `Scenario table missing ${keyword}`,
  );
}

// 7. Static source, SEO, GEO, registration & safety checks
const engineSrc = read("src/lib/generators/stopwatch.ts");
const componentSrc = read("src/components/generators/StopwatchApp.tsx");
const pageSrc = read("src/app/stopwatch/page.tsx");

assert.ok(componentSrc.includes("performance.now"), "StopwatchApp must use performance.now()");
assert.ok(componentSrc.includes("requestAnimationFrame"), "StopwatchApp must use requestAnimationFrame");
assert.ok(componentSrc.includes("AudioContext"), "StopwatchApp must synthesize Web Audio cues");
assert.ok(componentSrc.includes("document.title"), "StopwatchApp must sync browser tab title");
assert.ok(componentSrc.includes("requestFullscreen"), "StopwatchApp must support Fullscreen mode");
assert.ok(componentSrc.includes('track("generate_success"'), "StopwatchApp must fire generate_success for NextGenerator");
assert.ok(componentSrc.includes("text/csv"), "StopwatchApp must export CSV");

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, "Missing TITLE constant in /stopwatch/page.tsx");
assert.ok(
  titleMatch[1].length <= 58,
  `Title too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);
const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, "Missing DESCRIPTION constant in /stopwatch/page.tsx");
assert.ok(
  descMatch[1].length <= 148,
  `Description too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

assert.ok(pageSrc.includes("<GeneratorPageShell"), "Page must use GeneratorPageShell (WebApplication + FAQPage + mv-content)");
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(pageSrc.includes("data-stopwatch-vs-timer-table"), "Page must render Stopwatch vs Countdown Timer table");
assert.ok(pageSrc.includes("data-stopwatch-scenarios-table"), "Page must render lap timing scenario table");

// Sitewide registration checks
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const registrySrc = read("src/data/generators/registry.ts");
const relatedToolsSrc = read("src/data/relatedTools.ts");
const homeSrc = read("src/app/page.tsx");

assert.ok(sitemapSrc.includes('"/stopwatch"'), "sitemap.ts missing /stopwatch");
assert.ok(llmsSrc.includes("https://randomtopics.app/stopwatch"), "llms.txt missing /stopwatch");
assert.ok(adPublicPaths.includes("/stopwatch"), "adPublicPaths.json missing /stopwatch");
assert.ok(i18nSrc.includes('"/stopwatch"'), "i18n/config.ts EN_ONLY_PATHS missing /stopwatch");
assert.ok(nextGenSrc.includes('"/stopwatch": [COUNTDOWN_TIMER, COIN_FLIP, DICE_ROLLER]'), "nextGenerator.ts missing /stopwatch cross-links");
assert.ok(registrySrc.includes('"/stopwatch"'), "registry.ts missing /stopwatch");
assert.ok(relatedToolsSrc.includes('"/stopwatch"'), "relatedTools.ts missing /stopwatch");
assert.ok(homeSrc.includes('"/stopwatch"'), "homepage missing /stopwatch link");

// Bidirectional SSR links & preservation of existing peer page titles
for (const peer of [
  "src/app/countdown-timer/page.tsx",
  "src/app/coin-flip/page.tsx",
  "src/app/dice-roller/page.tsx",
  "src/app/classroom-timer/page.tsx",
]) {
  assert.ok(existsSync(resolve(root, peer)), `Missing peer route ${peer}`);
  assert.ok(read(peer).includes('"/stopwatch"'), `${peer} missing SSR link to /stopwatch`);
}
assert.ok(
  read("src/app/countdown-timer/page.tsx").includes(
    'const TITLE = "Online Countdown Timer — Free Fullscreen & Multi-Timer";',
  ),
  "Existing /countdown-timer title must not be modified",
);
assert.ok(
  read("src/app/coin-flip/page.tsx").includes(
    'const TITLE = "Heads or Tails Coin Flip — Instant 50/50 Virtual Coin Toss";',
  ),
  "Existing /coin-flip title must match Item #1754 Wave-22 CTR-optimized title",
);
assert.ok(
  read("src/app/classroom-timer/page.tsx").includes(
    'const TITLE = "Classroom Timer — Free Full-Screen Countdown with Routines";',
  ),
  "Existing /classroom-timer title must not be modified",
);

// Zero popunder / adsterra / window.open guard
for (const src of [engineSrc, componentSrc, pageSrc]) {
  for (const banned of ["popunder", "adsterra", "window.open"]) {
    assert.ok(!src.toLowerCase().includes(banned), `Forbidden token "${banned}" found`);
  }
}

console.log(
  `PASS: /stopwatch regression verified (Title ${titleMatch[1].length}ch, Desc ${descMatch[1].length}ch, drift-free performance.now()+rAF, .00/.000 precision, Fastest/Slowest/Average stats, RFC 4180 CSV, live tab title, NextGenerator, full registration & bidirectional SSR links).`,
);
