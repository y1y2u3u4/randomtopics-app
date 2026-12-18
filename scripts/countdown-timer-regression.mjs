// Regression test for /countdown-timer (Item #1384):
// Verifies drift-free Date.now() / performance.now() calibration, 8 duration presets,
// custom HH:MM:SS clamping, Multi-Timer queue (max 4 simultaneous timers),
// Event Date Countdown (New Year / Christmas / Next Monday + D:H:M:S breakdown),
// live browser tab title formatting & restore, 4 Web Audio alarm sounds,
// scenario table (Pomodoro / HIIT / Cooking / Classroom / Speaking),
// meta lengths (Title <= 58, Description <= 148), GEO inShort + WebApplication/FAQPage,
// NextGenerator, sitemap, llms.txt, adPublicPaths.json, bidirectional SSR links, and 0 Popunder.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const {
  ALARM_SOUND_OPTIONS,
  DURATION_PRESETS,
  MAX_LABEL_LENGTH,
  MAX_MULTI_TIMERS,
  TIMER_SCENARIO_TABLE,
  adjustTimerSlotMs,
  calibrateRemainingMs,
  canAddMultiTimer,
  clampHms,
  computeEventCountdown,
  computeEventPresetTarget,
  computeProgressRatio,
  computeRemainingMs,
  createTimerSlot,
  formatDurationClock,
  formatTabTitle,
  parseDateTimeLocalInput,
  pauseTimerSlot,
  resetTimerSlot,
  sanitizeTimerLabel,
  selectTabTitleTimer,
  setTimerSlotDuration,
  startTimerSlot,
  tickTimerSlot,
} = load("src/lib/generators/countdownTimer.ts");

// 1. 8 one-click duration presets
assert.equal(DURATION_PRESETS.length, 8);
assert.deepEqual(
  DURATION_PRESETS.map((p) => p.label),
  ["1m", "3m", "5m", "10m", "15m", "25m Pomodoro", "30m", "60m"],
);
assert.deepEqual(
  DURATION_PRESETS.map((p) => p.seconds),
  [60, 180, 300, 600, 900, 1500, 1800, 3600],
);

// 2. Custom HH:MM:SS clamping & clock formatting
assert.deepEqual(clampHms(1, 30, 45), {
  hours: 1,
  minutes: 30,
  seconds: 45,
  totalMs: (3600 + 1800 + 45) * 1000,
});
assert.deepEqual(clampHms(150, 90, -5), {
  hours: 99,
  minutes: 59,
  seconds: 0,
  totalMs: (99 * 3600 + 59 * 60) * 1000,
});
assert.equal(formatDurationClock(300_000), "05:00");
assert.equal(formatDurationClock(299_001), "05:00");
assert.equal(formatDurationClock(299_000), "04:59");
assert.equal(formatDurationClock(3_661_000), "01:01:01");
assert.equal(formatDurationClock(0), "00:00");

// 3. Drift-free Date.now() + performance.now() calibration
{
  const target = 1_700_000_060_000;
  // Normal active tab: monotonic clock & epoch agree within 1.5s -> monotonic precision
  const activeRem = calibrateRemainingMs({
    targetEpochMs: target,
    nowEpochMs: 1_700_000_010_200, // 49,800ms by epoch
    monoStartMs: 1000,
    monoNowMs: 11_000, // 10,000ms elapsed -> 50,000ms by monotonic
    startRemainingMs: 60_000,
  });
  assert.equal(activeRem, 50_000, "Uses monotonic precision when clocks agree");

  // Device sleep / heavy tab suspension: monotonic paused while wall clock moved 45s -> trust Date.now()
  const sleptRem = calibrateRemainingMs({
    targetEpochMs: target,
    nowEpochMs: 1_700_000_045_000, // 15,000ms left by wall clock
    monoStartMs: 1000,
    monoNowMs: 2000, // monotonic only saw 1s
    startRemainingMs: 60_000,
  });
  assert.equal(sleptRem, 15_000, "Falls back to Date.now() after device sleep");
  assert.equal(computeRemainingMs(target, target + 5000), 0);
}

// 4. Multi-Timer lifecycle, simultaneous slots & cap of 4
assert.equal(MAX_MULTI_TIMERS, 4);
{
  let slot = createTimerSlot({ id: "t1", label: "  Pasta  ", durationMs: 60_000 });
  assert.equal(slot.label, "Pasta");
  assert.equal(computeProgressRatio(slot.remainingMs, slot.durationMs), 1);

  slot = startTimerSlot(slot, 10_000, 100);
  assert.equal(slot.running, true);
  assert.equal(slot.targetEpochMs, 70_000);

  let ticked = tickTimerSlot(slot, 25_000, 15_100);
  assert.equal(ticked.justFinished, false);
  assert.equal(ticked.slot.remainingMs, 45_000);

  // Pause & resume preserves exact remaining time
  let paused = pauseTimerSlot(ticked.slot, 30_000, 20_100);
  assert.equal(paused.running, false);
  assert.equal(paused.remainingMs, 40_000);

  // +1m adjustment while paused
  paused = adjustTimerSlotMs(paused, 60_000, 35_000, 25_100);
  assert.equal(paused.remainingMs, 100_000);
  assert.equal(paused.durationMs, 100_000);

  // Complete countdown triggers justFinished once
  let resumed = startTimerSlot(paused, 50_000, 30_000);
  ticked = tickTimerSlot(resumed, 150_500, 130_500);
  assert.equal(ticked.justFinished, true);
  assert.equal(ticked.slot.running, false);
  assert.equal(ticked.slot.finished, true);
  assert.equal(ticked.slot.remainingMs, 0);

  // Reset restores full duration
  const reset = resetTimerSlot(ticked.slot);
  assert.equal(reset.remainingMs, reset.durationMs);
  assert.equal(reset.finished, false);

  // Duration update & label sanitization
  const changed = setTimerSlotDuration(reset, 1500_000, "X".repeat(60));
  assert.equal(changed.durationMs, 1500_000);
  assert.equal(changed.label.length, MAX_LABEL_LENGTH);
  assert.equal(sanitizeTimerLabel("   ", "Fallback"), "Fallback");

  // Cap of 4 simultaneous timers
  const four = [1, 2, 3, 4].map((n) => createTimerSlot({ id: `t${n}`, durationMs: n * 60_000 }));
  assert.equal(canAddMultiTimer(four.slice(0, 3)), true);
  assert.equal(canAddMultiTimer(four), false);

  // Tab title timer selector picks focused running timer or soonest running timer
  const s1 = createTimerSlot({ id: "a", label: "Focus Timer", durationMs: 300_000 });
  const s2 = startTimerSlot(createTimerSlot({ id: "b", label: "Pasta", durationMs: 120_000 }), 1000, 10);
  const s3 = startTimerSlot(createTimerSlot({ id: "c", label: "Tea", durationMs: 60_000 }), 1000, 10);
  assert.equal(selectTabTitleTimer([s1, s2, s3], "a")?.id, "c", "When focused is paused, pick soonest running");
  assert.equal(selectTabTitleTimer([s1, s2, s3], "b")?.id, "b", "When focused is running, prefer focused");
  assert.equal(selectTabTitleTimer([s1], "a"), null);
}

// 5. Event Date Countdown presets & D:H:M:S math
{
  const dec13 = new Date(2026, 11, 13, 18, 0, 0); // Sun Dec 13, 2026 18:00
  const ny = computeEventPresetTarget("new-year", dec13);
  assert.equal(ny.targetDate.getFullYear(), 2027);
  assert.equal(ny.targetDate.getMonth(), 0);
  assert.equal(ny.targetDate.getDate(), 1);
  assert.ok(ny.targetDate.getTime() > dec13.getTime());

  const xmas = computeEventPresetTarget("christmas", dec13);
  assert.equal(xmas.targetDate.getFullYear(), 2026);
  assert.equal(xmas.targetDate.getMonth(), 11);
  assert.equal(xmas.targetDate.getDate(), 25);

  // After Christmas (Dec 26), Christmas preset must target next year
  const dec26 = new Date(2026, 11, 26, 12, 0, 0);
  const nextXmas = computeEventPresetTarget("christmas", dec26);
  assert.equal(nextXmas.targetDate.getFullYear(), 2027);

  // Next Monday from Sunday Dec 13 18:00 -> Monday Dec 14 09:00
  const nextMon = computeEventPresetTarget("next-monday", dec13);
  assert.equal(nextMon.targetDate.getDay(), 1);
  assert.equal(nextMon.targetDate.getDate(), 14);
  assert.equal(nextMon.targetDate.getHours(), 9);
  assert.ok(nextMon.targetDate.getTime() > dec13.getTime());

  // Next Monday from Monday 10:00 AM -> next week's Monday
  const monLate = new Date(2026, 11, 14, 10, 0, 0);
  const followingMon = computeEventPresetTarget("next-monday", monLate);
  assert.equal(followingMon.targetDate.getDate(), 21);

  // parseDateTimeLocalInput roundtrip
  const parsed = parseDateTimeLocalInput(ny.isoLocal);
  assert.ok(parsed && parsed.getFullYear() === 2027 && parsed.getMonth() === 0 && parsed.getDate() === 1);

  // Breakdown calculation
  const bd = computeEventCountdown(1_000_000 + (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000, 1_000_000);
  assert.deepEqual(
    { days: bd.days, hours: bd.hours, minutes: bd.minutes, seconds: bd.seconds, isPast: bd.isPast },
    { days: 2, hours: 3, minutes: 4, seconds: 5, isPast: false },
  );
  const past = computeEventCountdown(1_000_000, 2_000_000);
  assert.equal(past.isPast, true);
  assert.equal(past.totalMs, 0);
}

// 6. Browser Tab title formatting & automatic restore
{
  const baseTitle = "Online Countdown Timer — Free Fullscreen & Multi-Timer";
  const runningGeneric = startTimerSlot(
    createTimerSlot({ id: "t1", label: "Focus Timer", durationMs: 299_000 }),
    1000,
    10,
  );
  assert.equal(
    formatTabTitle({
      mode: "duration",
      baseTitle,
      runningSlot: runningGeneric,
      eventActive: false,
      eventLabel: "",
      eventBreakdown: null,
    }),
    "04:59 — Countdown Timer",
  );

  const runningNamed = startTimerSlot(
    createTimerSlot({ id: "t2", label: "Presentation", durationMs: 120_000 }),
    1000,
    10,
  );
  assert.equal(
    formatTabTitle({
      mode: "duration",
      baseTitle,
      runningSlot: runningNamed,
      eventActive: false,
      eventLabel: "",
      eventBreakdown: null,
    }),
    "02:00 — Presentation | Countdown Timer",
  );

  // Paused/null slot restores base title
  assert.equal(
    formatTabTitle({
      mode: "duration",
      baseTitle,
      runningSlot: null,
      eventActive: false,
      eventLabel: "",
      eventBreakdown: null,
    }),
    baseTitle,
  );
}

// 7. 4 Web Audio alarms & 5 scenario comparison rows
assert.deepEqual(
  ALARM_SOUND_OPTIONS.map((a) => a.label),
  ["Soft Bell", "Digital Beep", "Warm Chime", "Gentle Gong"],
);
assert.equal(TIMER_SCENARIO_TABLE.length, 5);
for (const keyword of ["Pomodoro", "HIIT", "Cooking", "Classroom", "Speaking"]) {
  assert.ok(
    TIMER_SCENARIO_TABLE.some((r) => r.scenario.includes(keyword)),
    `Scenario table missing ${keyword}`,
  );
}

// 8. Static source, SEO, GEO, registration & safety checks
const engineSrc = read("src/lib/generators/countdownTimer.ts");
const componentSrc = read("src/components/generators/CountdownTimerApp.tsx");
const pageSrc = read("src/app/countdown-timer/page.tsx");

assert.ok(componentSrc.includes("AudioContext"), "CountdownTimerApp must synthesize Web Audio alarms");
assert.ok(componentSrc.includes("Date.now()") && componentSrc.includes("performance.now"), "CountdownTimerApp must calibrate with Date.now() and performance.now()");
assert.ok(componentSrc.includes("document.title"), "CountdownTimerApp must sync browser tab title");
assert.ok(componentSrc.includes("requestFullscreen"), "CountdownTimerApp must support Classroom/TV Fullscreen mode");
assert.ok(componentSrc.includes('track("generate_success"'), "CountdownTimerApp must fire generate_success for NextGenerator");

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, "Missing TITLE constant in /countdown-timer/page.tsx");
assert.ok(
  titleMatch[1].length <= 58,
  `Title too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);
const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, "Missing DESCRIPTION constant in /countdown-timer/page.tsx");
assert.ok(
  descMatch[1].length <= 148,
  `Description too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

assert.ok(pageSrc.includes("<GeneratorPageShell"), "Page must use GeneratorPageShell (WebApplication + FAQPage + mv-content)");
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(pageSrc.includes("data-timer-scenarios-table"), "Page must render scenario comparison table");

// Registration checks
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const registrySrc = read("src/data/generators/registry.ts");
const relatedToolsSrc = read("src/data/relatedTools.ts");
const homeSrc = read("src/app/page.tsx");

assert.ok(sitemapSrc.includes('"/countdown-timer"'), "sitemap.ts missing /countdown-timer");
assert.ok(llmsSrc.includes("https://randomtopics.app/countdown-timer"), "llms.txt missing /countdown-timer");
assert.ok(adPublicPaths.includes("/countdown-timer"), "adPublicPaths.json missing /countdown-timer");
assert.ok(i18nSrc.includes('"/countdown-timer"'), "i18n/config.ts EN_ONLY_PATHS missing /countdown-timer");
assert.ok(nextGenSrc.includes('"/countdown-timer"'), "nextGenerator.ts missing /countdown-timer");
assert.ok(registrySrc.includes('"/countdown-timer"'), "registry.ts missing /countdown-timer");
assert.ok(relatedToolsSrc.includes('"/countdown-timer"'), "relatedTools.ts missing /countdown-timer");
assert.ok(homeSrc.includes('"/countdown-timer"'), "homepage missing /countdown-timer link");

// Bidirectional SSR links & preservation of existing peer page titles
for (const peer of [
  "src/app/coin-flip/page.tsx",
  "src/app/dice-roller/page.tsx",
  "src/app/classroom-timer/page.tsx",
]) {
  assert.ok(existsSync(resolve(root, peer)), `Missing peer route ${peer}`);
  assert.ok(read(peer).includes('"/countdown-timer"'), `${peer} missing SSR link to /countdown-timer`);
}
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
  `PASS: /countdown-timer regression verified (Title ${titleMatch[1].length}ch, Desc ${descMatch[1].length}ch, drift-free Date.now()+performance.now(), 8 presets, max 4 multi-timers, Event Date presets, 4 Web Audio alarms, live tab title, full registration & bidirectional SSR links).`,
);
