// Regression test for /time-duration-calculator & /gpa-calculator (Item #1440).
// Run: node scripts/time-duration-gpa-calc-1440-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.005, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. Time Duration & Work Hours Calculator logic checks ────────────────────
const td = load("src/lib/generators/timeDurationCalculator.ts");

// 12h <-> 24h conversion boundary checks (midnight 12 AM = 0, noon 12 PM = 12)
assert.deepEqual(td.to12Hour(0), { hour12: 12, meridiem: "AM" });
assert.deepEqual(td.to12Hour(12), { hour12: 12, meridiem: "PM" });
assert.deepEqual(td.to12Hour(23), { hour12: 11, meridiem: "PM" });
assert.equal(td.to24Hour(12, "AM"), 0);
assert.equal(td.to24Hour(12, "PM"), 12);
assert.equal(td.to24Hour(11, "PM"), 23);
assert.equal(td.to24Hour(7, "AM"), 7);

// Mode 1A: 9-to-5 Work Shift with 30m lunch break deduction
{
  const r = td.calculateTimeDuration({
    start: { hours24: 9, minutes: 0, seconds: 0 },
    end: { hours24: 17, minutes: 0, seconds: 0 },
    breakMinutes: 30,
  });
  assert.equal(r.valid, true);
  assert.equal(r.autoOvernight, false);
  assert.equal(r.crossedMidnight, false);
  assert.equal(r.rawHMS, "08:00:00");
  assert.equal(r.netHMS, "07:30:00");
  assert.equal(r.decimalHoursFormatted, "7.50");
  assert.equal(r.totalMinutes, 450);
  assert.equal(r.totalSeconds, 27000);
  assert.equal(r.breakExceedsDuration, false);
}

// Mode 1B: Overnight Nurse Shift (11:00 PM -> 7:30 AM) crosses midnight automatically
{
  const r = td.calculateTimeDuration({
    start: { hours24: 23, minutes: 0, seconds: 0 },
    end: { hours24: 7, minutes: 30, seconds: 0 },
    breakMinutes: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.autoOvernight, true);
  assert.equal(r.crossedMidnight, true);
  assert.equal(r.rawHMS, "08:30:00");
  assert.equal(r.netHMS, "08:30:00");
  assert.equal(r.decimalHoursFormatted, "8.50");
  assert.equal(r.totalMinutes, 510);
  assert.equal(r.totalSeconds, 30600);
}

// Mode 1C: Overnight shift with 30m break deduction + forceNextDay should not double-add 24h
{
  const r = td.calculateTimeDuration({
    start: { hours24: 23, minutes: 0, seconds: 0 },
    end: { hours24: 7, minutes: 30, seconds: 0 },
    breakMinutes: 30,
    forceNextDay: true,
  });
  assert.equal(r.valid, true);
  assert.equal(r.crossedMidnight, true);
  assert.equal(r.netHMS, "08:00:00");
  assert.equal(r.decimalHoursFormatted, "8.00");
  assert.equal(r.totalMinutes, 480);
}

// Mode 1D: Same start & end with forceNextDay = true -> exact 24.00 hrs
{
  const r = td.calculateTimeDuration({
    start: { hours24: 8, minutes: 0, seconds: 0 },
    end: { hours24: 8, minutes: 0, seconds: 0 },
    breakMinutes: 0,
    forceNextDay: true,
  });
  assert.equal(r.valid, true);
  assert.equal(r.crossedMidnight, true);
  assert.equal(r.netHMS, "24:00:00");
  assert.equal(r.decimalHoursFormatted, "24.00");
}

// Mode 1E: Break exceeds shift duration -> clamps safely to 00:00:00 and sets warning flag
{
  const r = td.calculateTimeDuration({
    start: { hours24: 10, minutes: 0, seconds: 0 },
    end: { hours24: 10, minutes: 30, seconds: 0 },
    breakMinutes: 60,
  });
  assert.equal(r.valid, true);
  assert.equal(r.breakExceedsDuration, true);
  assert.equal(r.netHMS, "00:00:00");
  assert.equal(r.decimalHoursFormatted, "0.00");
  assert.equal(r.totalSeconds, 0);
}

// Mode 1F: Seconds precision (e.g., 14:15:30 -> 17:50:45 = 3h 35m 15s)
{
  const r = td.calculateTimeDuration({
    start: { hours24: 14, minutes: 15, seconds: 30 },
    end: { hours24: 17, minutes: 50, seconds: 45 },
    breakMinutes: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.netHMS, "03:35:15");
  assert.equal(r.totalSeconds, 3 * 3600 + 35 * 60 + 15);
  approxEqual(r.decimalHours, (3 * 3600 + 35 * 60 + 15) / 3600, 0.001);
}

// Mode 2A: Add Time crossing midnight (+1 day)
{
  const r = td.calculateTimeAddSubtract({
    base: { hours24: 22, minutes: 30, seconds: 0 },
    operation: "add",
    hours: 3,
    minutes: 45,
    seconds: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.dayOffset, 1);
  assert.equal(r.dayOffsetLabel, "+1 day");
  assert.equal(r.target12h, "2:15 AM");
  assert.equal(r.target24h, "02:15");
}

// Mode 2B: Subtract Time crossing midnight backward (-1 day)
{
  const r = td.calculateTimeAddSubtract({
    base: { hours24: 1, minutes: 0, seconds: 0 },
    operation: "subtract",
    hours: 2,
    minutes: 30,
    seconds: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.dayOffset, -1);
  assert.equal(r.dayOffsetLabel, "-1 day");
  assert.equal(r.target12h, "10:30 PM");
  assert.equal(r.target24h, "22:30");
}

// Mode 2C: Multi-day addition (+2 days) with seconds
{
  const r = td.calculateTimeAddSubtract({
    base: { hours24: 12, minutes: 0, seconds: 30 },
    operation: "add",
    hours: 50,
    minutes: 15,
    seconds: 45,
  });
  assert.equal(r.valid, true);
  assert.equal(r.dayOffset, 2);
  assert.equal(r.dayOffsetLabel, "+2 days");
  assert.equal(r.target24h, "14:16:15");
  assert.equal(r.target12h, "2:16:15 PM");
}

// Presets & Reference table & Copy Summary checks
assert.equal(td.TIME_DURATION_PRESETS.length, 4, "Must have 4 quick time duration presets");
assert.ok(td.DECIMAL_HOURS_REFERENCE_TABLE.length >= 12, "Decimal hours table must have >= 12 rows");
{
  const nurse = td.calculateTimeDuration(td.TIME_DURATION_PRESETS[1]);
  const summary = td.formatTimeDurationSummary(nurse, "12h");
  assert.ok(summary.includes("8.50 hrs"));
  assert.ok(summary.includes("08:30:00"));
  assert.ok(summary.includes("https://randomtopics.app/time-duration-calculator"));

  const addRes = td.calculateTimeAddSubtract({
    base: { hours24: 22, minutes: 30, seconds: 0 },
    operation: "add",
    hours: 3,
    minutes: 45,
    seconds: 0,
  });
  const addSummary = td.formatTimeAddSubtractSummary(addRes, "12h");
  assert.ok(addSummary.includes("2:15 AM"));
  assert.ok(addSummary.includes("+1 day"));
}

console.log("PASS time-duration-calculator logic: overnight shifts, break deductions, decimal hours, 12h/24h, add/subtract rollover");

// ── 2. College & High School GPA Calculator logic checks ─────────────────────
const gpa = load("src/lib/generators/gpaCalculator.ts");

// Standard 4.0 unweighted scale verification
assert.equal(gpa.getGradePoints("A+", "regular", false), 4.0);
assert.equal(gpa.getGradePoints("A", "regular", false), 4.0);
assert.equal(gpa.getGradePoints("A-", "regular", false), 3.7);
assert.equal(gpa.getGradePoints("B+", "regular", false), 3.3);
assert.equal(gpa.getGradePoints("B", "regular", false), 3.0);
assert.equal(gpa.getGradePoints("B-", "regular", false), 2.7);
assert.equal(gpa.getGradePoints("C+", "regular", false), 2.3);
assert.equal(gpa.getGradePoints("C", "regular", false), 2.0);
assert.equal(gpa.getGradePoints("C-", "regular", false), 1.7);
assert.equal(gpa.getGradePoints("D+", "regular", false), 1.3);
assert.equal(gpa.getGradePoints("D", "regular", false), 1.0);
assert.equal(gpa.getGradePoints("F", "regular", false), 0.0);

// Weighted High School scale verification (+0.5 Honors, +1.0 AP/IB, F stays 0.0)
assert.equal(gpa.getGradePoints("A", "honors", true), 4.5);
assert.equal(gpa.getGradePoints("A-", "honors", true), 4.2);
assert.equal(gpa.getGradePoints("A", "ap-ib", true), 5.0);
assert.equal(gpa.getGradePoints("B+", "ap-ib", true), 4.3);
assert.equal(gpa.getGradePoints("F", "honors", true), 0.0, "Failing grade F gets zero Honors weight bonus");
assert.equal(gpa.getGradePoints("F", "ap-ib", true), 0.0, "Failing grade F gets zero AP/IB weight bonus");

// College 15-Credit Semester + Cumulative GPA calculation
{
  const preset = gpa.GPA_PRESETS[0];
  const r = gpa.calculateGpa({
    courses: preset.courses.map((c, idx) => ({ id: `c-${idx}`, ...c })),
    weightedMode: false,
    previousGpa: 3.45,
    previousCredits: 45,
  });
  assert.equal(r.valid, true);
  assert.equal(r.totalCredits, 15);
  // (3.7 + 4.0 + 3.3 + 4.0 + 3.3) * 3 = 18.3 * 3 = 54.90
  approxEqual(r.qualityPoints, 54.9, 0.001);
  approxEqual(r.semesterGpa, 3.66, 0.001);
  assert.equal(r.honors.tier, "deans");
  assert.equal(r.cumulative.enabled, true);
  assert.equal(r.cumulative.valid, true);
  // (3.45 * 45 + 54.90) / 60 = (155.25 + 54.90) / 60 = 210.15 / 60 = 3.5025
  assert.equal(r.cumulative.totalCumulativeCredits, 60);
  approxEqual(r.cumulative.newCumulativeGpa, 3.5025, 0.001);
  assert.equal(r.cumulative.deltaFormatted, "+0.05");
}

// Negative Cumulative GPA delta check
{
  const r = gpa.calculateGpa({
    courses: [
      { id: "c1", name: "Course 1", credits: 3, grade: "C", weight: "regular" },
      { id: "c2", name: "Course 2", credits: 3, grade: "C", weight: "regular" },
    ],
    weightedMode: false,
    previousGpa: 3.8,
    previousCredits: 30,
  });
  assert.equal(r.valid, true);
  // (3.8 * 30 + 12) / 36 = 126 / 36 = 3.50 -> delta = -0.30
  approxEqual(r.cumulative.newCumulativeGpa, 3.5, 0.001);
  assert.equal(r.cumulative.deltaFormatted, "-0.30");
}

// High School AP Weighted Preset check (weighted vs unweighted parity)
{
  const hs = gpa.GPA_PRESETS[2];
  const r = gpa.calculateGpa({
    courses: hs.courses.map((c, idx) => ({ id: `hs-${idx}`, ...c })),
    weightedMode: true,
    previousGpa: null,
    previousCredits: null,
  });
  assert.equal(r.valid, true);
  assert.equal(r.maxScale, 5.0);
  assert.equal(r.totalCredits, 6);
  // Weighted: 5.0 + 4.7 + 5.0 + 4.5 + 4.2 + 3.3 = 26.70 -> 26.70 / 6 = 4.45
  approxEqual(r.qualityPoints, 26.7, 0.001);
  approxEqual(r.semesterGpa, 4.45, 0.001);
  // Unweighted: 4.0 + 3.7 + 4.0 + 4.0 + 3.7 + 3.3 = 22.70 -> 22.70 / 6 = 3.7833
  approxEqual(r.unweightedQualityPoints, 22.7, 0.001);
  approxEqual(r.unweightedGpa, 3.7833, 0.001);
  assert.equal(r.honors.tier, "magna");
  assert.equal(r.cumulative.enabled, false);
}

// Invalid / zero-credit boundary guards
{
  const zero = gpa.calculateGpa({
    courses: [{ id: "z1", name: "Empty", credits: 0, grade: "A", weight: "regular" }],
    weightedMode: false,
  });
  assert.equal(zero.valid, false);

  const badCum = gpa.calculateGpa({
    courses: [{ id: "ok1", name: "Bio", credits: 3, grade: "A", weight: "regular" }],
    weightedMode: false,
    previousGpa: 4.5, // exceeds 4.0 unweighted scale
    previousCredits: 30,
  });
  assert.equal(badCum.valid, true);
  assert.equal(badCum.cumulative.enabled, true);
  assert.equal(badCum.cumulative.valid, false);
}

// Presets, Scale table & Summary check
assert.equal(gpa.GPA_PRESETS.length, 3, "Must have 3 finals-week GPA presets");
assert.equal(gpa.GPA_GRADE_SCALE.length, 12, "4.0 GPA scale must have all 12 letter grades A+..F");
{
  const preset = gpa.GPA_PRESETS[0];
  const r = gpa.calculateGpa({
    courses: preset.courses.map((c, idx) => ({ id: `c-${idx}`, ...c })),
    weightedMode: false,
    previousGpa: 3.45,
    previousCredits: 45,
  });
  const summary = gpa.formatGpaSummary(r);
  assert.ok(summary.includes("3.66"));
  assert.ok(summary.includes("3.50"));
  assert.ok(summary.includes("+0.05"));
  assert.ok(summary.includes("https://randomtopics.app/gpa-calculator"));
}

console.log("PASS gpa-calculator logic: 4.0 scale, weighted Honors/AP (+0.5/+1.0, F=0), cumulative GPA delta, honors benchmarks");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/time-duration-calculator",
    file: "src/app/time-duration-calculator/page.tsx",
    component: "src/components/generators/TimeDurationCalculatorApp.tsx",
    tableAttr: "data-decimal-hours-table",
  },
  {
    route: "/gpa-calculator",
    file: "src/app/gpa-calculator/page.tsx",
    component: "src/components/generators/GpaCalculatorApp.tsx",
    tableAttr: "data-gpa-scale-table",
  },
];

for (const pg of PAGES) {
  assert.ok(existsSync(resolve(root, pg.file)), `Missing page: ${pg.file}`);
  assert.ok(existsSync(resolve(root, pg.component)), `Missing component: ${pg.component}`);

  const src = read(pg.file);
  const titleMatch = src.match(/const TITLE = "([^"]+)"/);
  assert.ok(titleMatch, `${pg.route}: missing TITLE constant`);
  assert.ok(
    titleMatch[1].length <= 60,
    `${pg.route}: TITLE must be <= 60 chars (got ${titleMatch[1].length}: ${titleMatch[1]})`,
  );

  const descMatch = src.match(/const DESCRIPTION =\s*"([^"]+)"/);
  assert.ok(descMatch, `${pg.route}: missing DESCRIPTION constant`);
  assert.ok(
    descMatch[1].length <= 155,
    `${pg.route}: DESCRIPTION must be <= 155 chars (got ${descMatch[1].length}: ${descMatch[1]})`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${pg.route}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${pg.route}: must include GEO inShort block`);
  assert.ok(src.includes(pg.tableAttr), `${pg.route}: must include reference table ${pg.tableAttr}`);
  assert.ok(!src.includes("</script>"), `${pg.route}: must not contain raw </script>`);

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// ── 4. Site-wide registration & bidirectional SSR links ──────────────────────
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const homeSrc = read("src/app/page.tsx");
const dateSrc = read("src/app/date-calculator/page.tsx");
const ageSrc = read("src/app/age-calculator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const salSrc = read("src/app/salary-calculator/page.tsx");
const timerSrc = read("src/app/countdown-timer/page.tsx");

for (const route of ["/time-duration-calculator", "/gpa-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(dateSrc.includes(`"${route}"`), `date-calculator missing link to ${route}`);
  assert.ok(ageSrc.includes(`"${route}"`), `age-calculator missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(salSrc.includes(`"${route}"`), `salary-calculator missing link to ${route}`);
  assert.ok(timerSrc.includes(`"${route}"`), `countdown-timer missing link to ${route}`);
}

// Verify each new page links back to all required hub/sibling pages
const timePageSrc = read("src/app/time-duration-calculator/page.tsx");
const gpaPageSrc = read("src/app/gpa-calculator/page.tsx");
const requiredTargets = [
  "/",
  "/date-calculator",
  "/age-calculator",
  "/percentage-calculator",
  "/salary-calculator",
  "/countdown-timer",
];
for (const target of requiredTargets) {
  assert.ok(timePageSrc.includes(`href="${target}"`), `/time-duration-calculator missing link to ${target}`);
  assert.ok(gpaPageSrc.includes(`href="${target}"`), `/gpa-calculator missing link to ${target}`);
}
assert.ok(timePageSrc.includes('href="/gpa-calculator"'), "/time-duration-calculator missing link to /gpa-calculator");
assert.ok(gpaPageSrc.includes('href="/time-duration-calculator"'), "/gpa-calculator missing link to /time-duration-calculator");

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /time-duration-calculator & /gpa-calculator");
