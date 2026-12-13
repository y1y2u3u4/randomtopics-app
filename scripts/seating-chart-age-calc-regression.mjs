// Regression test for /seating-chart-generator and /age-calculator (Item #1402).
// Run: node scripts/seating-chart-age-calc-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ── 1. Seating Chart Generator pure logic checks ─────────────────────────────
const sc = load("src/lib/generators/seatingChart.ts");

assert.equal(sc.SEATING_PRESETS.length, 3, "Must provide 3 1-click presets");
assert.equal(sc.SEATING_PRESETS[0].names.length, 24, "Classroom preset must have 24 students");
assert.equal(sc.SEATING_PRESETS[1].names.length, 32, "Wedding preset must have 32 guests");
assert.equal(sc.SEATING_PRESETS[2].names.length, 12, "Dinner Party preset must have 12 guests");

// Name parsing (multi-line & single-line CSV)
assert.deepEqual(sc.parseGuestNames("Alice\nBob\n\n  Charlie  "), ["Alice", "Bob", "Charlie"]);
assert.deepEqual(sc.parseGuestNames("Alice, Bob, Charlie"), ["Alice", "Bob", "Charlie"]);

// Keep-Apart rules parsing (comma, plus, pipe, chain)
const parsedRules = sc.parseKeepApartRules("Alex, Jordan\nLiam + Noah\nA, B, C");
assert.equal(parsedRules.length, 5, "Should parse 2 pairs + 3-way chain (3 pairs)");

// Classroom Grid assignment respects Keep-Apart rules
{
  const preset = sc.SEATING_PRESETS[0];
  const rules = sc.parseKeepApartRules(preset.keepApartText);
  const res = sc.generateSeatingAssignment(
    preset.names,
    { layout: "classroom", rows: 4, cols: 6, seatsPerTable: 8 },
    rules,
    seededRng(42),
  );
  assert.equal(res.seats.length, 24);
  assert.equal(res.unseated.length, 0);
  assert.equal(res.conflicts.length, 0, "Classroom solver must resolve keep-apart rules");
}

// Wedding Round Tables assignment keeps apart pairs at different tables & balances tables
{
  const preset = sc.SEATING_PRESETS[1];
  const rules = sc.parseKeepApartRules(preset.keepApartText);
  const res = sc.generateSeatingAssignment(
    preset.names,
    { layout: "round", rows: 4, cols: 8, seatsPerTable: 8 },
    rules,
    seededRng(99),
  );
  assert.equal(res.tableCount, 4);
  assert.equal(res.seats.length, 32);
  assert.equal(res.conflicts.length, 0, "Round table solver must place keep-apart pairs at separate tables");

  // Even balancing test: 30 guests across 4 tables of 8 -> 8, 8, 7, 7
  const balanced = sc.generateSeatingAssignment(
    preset.names.slice(0, 30),
    { layout: "round", rows: 4, cols: 8, seatsPerTable: 8 },
    [],
    seededRng(7),
  );
  const counts = [0, 1, 2, 3].map((t) =>
    balanced.seats.slice(t * 8, (t + 1) * 8).filter(Boolean).length,
  );
  assert.deepEqual(counts, [8, 8, 7, 7], "Round tables should balance headcount evenly");
}

// Banquet Long Tables assignment separates keep-apart pairs (not side-by-side or directly facing)
{
  const preset = sc.SEATING_PRESETS[2];
  const rules = sc.parseKeepApartRules(preset.keepApartText);
  const res = sc.generateSeatingAssignment(
    preset.names,
    { layout: "banquet", rows: 2, cols: 6, seatsPerTable: 12 },
    rules,
    seededRng(123),
  );
  assert.equal(res.tableCount, 1);
  assert.equal(res.seats.length, 12);
  assert.equal(res.conflicts.length, 0, "Banquet solver must separate keep-apart pairs");
}

// Swap seats + real-time conflict detection
{
  const swapped = sc.swapSeats(["Alex", "Maya", "Jordan", "Liam"], 1, 2);
  assert.deepEqual(swapped, ["Alex", "Jordan", "Maya", "Liam"]);
  const conflicts = sc.findKeepApartConflicts(
    swapped,
    { layout: "classroom", rows: 2, cols: 2, seatsPerTable: 8 },
    [{ a: "Alex", b: "Jordan" }],
  );
  assert.equal(conflicts.length, 1, "Manual swap placing keep-apart pair side-by-side must trigger conflict");
}

// RFC 4180 CSV export
{
  const csv = sc.seatingToCsv(
    ["Alex, Jr.", "Jordan \"J\" Brooks", null, "Maya"],
    { layout: "classroom", rows: 2, cols: 2, seatsPerTable: 8 },
  );
  const lines = csv.split("\r\n");
  assert.equal(lines.length, 5, "Header + 4 seat rows");
  assert.ok(lines[0].includes("Guest Name"), "CSV header must include Guest Name");
  assert.ok(lines[1].includes('"Alex, Jr."'), "CSV must quote names containing commas");
  assert.ok(lines[2].includes('"Jordan ""J"" Brooks"'), "CSV must double-escape quotes");
  assert.ok(lines[3].includes("(Empty Seat)"), "CSV must label empty seats clearly");
}

console.log("PASS seating-chart-generator logic: presets, 3 layouts, keep-apart solver, manual swap, CSV export");

// ── 2. Exact Age Calculator pure logic checks ────────────────────────────────
const age = load("src/lib/generators/ageCalculator.ts");

assert.equal(age.AGE_PRESETS.length, 3, "Age calculator must provide 3 1-click example dates");
assert.equal(age.isLeapYear(2000), true);
assert.equal(age.isLeapYear(1900), false);
assert.equal(age.isLeapYear(2024), true);
assert.equal(age.isLeapYear(2026), false);

// Standard chronological age: 1995-06-15 -> 2026-12-13
{
  const r = age.calculateAgeFromIso("1995-06-15", "2026-12-13");
  assert.equal(r.valid, true);
  assert.equal(r.years, 31);
  assert.equal(r.months, 5);
  assert.equal(r.days, 28);
  assert.equal(r.totalMonths, 377);
  assert.equal(r.totalDays, 11504);
  assert.equal(r.totalWeeks, 1643);
  assert.equal(r.remainingDaysAfterWeeks, 3);
  assert.equal(r.totalHours, 11504 * 24);
  assert.equal(r.totalMinutes, 11504 * 24 * 60);
  assert.equal(r.birthWeekday, "Thursday");
  assert.equal(r.westernZodiac.name, "Gemini");
  assert.equal(r.chineseZodiac.animal, "Pig");
  assert.equal(r.nextBirthday.turningAge, 32);
  assert.equal(r.nextBirthday.nextDateIso, "2027-06-15");
  assert.equal(r.nextBirthday.nextWeekday, "Tuesday");
  assert.equal(r.nextBirthday.monthsUntil, 6);
  assert.equal(r.nextBirthday.daysUntil, 2);
  assert.equal(r.nextBirthday.totalDaysUntil, 184);

  const m10k = r.milestones.find((m) => m.id === "10k-days");
  const m20k = r.milestones.find((m) => m.id === "20k-days");
  assert.ok(m10k && m10k.dateIso === "2022-10-31" && m10k.status === "passed");
  assert.ok(m20k && m20k.dateIso === "2050-03-18" && m20k.status === "upcoming");

  const summary = age.formatAgeSummary(r);
  assert.ok(summary.includes("31 years, 5 months, 28 days"));
  assert.ok(summary.includes("Gemini"));
  assert.ok(summary.includes("https://randomtopics.app/age-calculator"));
}

// Leap Day birthday edge case: 2000-02-29 -> 2026-02-28 and 2026-03-01
{
  const feb28 = age.calculateAgeFromIso("2000-02-29", "2026-02-28");
  assert.equal(feb28.valid, true);
  assert.equal(feb28.isLeapDayBorn, true);
  assert.equal(feb28.years, 26);
  assert.equal(feb28.months, 0);
  assert.equal(feb28.days, 0);
  assert.equal(feb28.nextBirthday.isToday, true);
  assert.equal(feb28.chineseZodiac.animal, "Dragon");

  const mar1 = age.calculateAgeFromIso("2000-02-29", "2026-03-01");
  assert.equal(mar1.valid, true);
  assert.equal(mar1.years, 26);
  assert.equal(mar1.months, 0);
  assert.equal(mar1.days, 1);
  assert.equal(mar1.nextBirthday.isToday, false);
}

// Month-end edge case: Jan 31 -> Mar 1 (both non-leap 2023 and leap 2024)
{
  const nonLeap = age.calculateAgeFromIso("2023-01-31", "2023-03-01");
  assert.equal(nonLeap.valid, true);
  assert.equal(nonLeap.years, 0);
  assert.equal(nonLeap.months, 1);
  assert.equal(nonLeap.days, 1);

  const leap = age.calculateAgeFromIso("2024-01-31", "2024-03-01");
  assert.equal(leap.valid, true);
  assert.equal(leap.years, 0);
  assert.equal(leap.months, 1);
  assert.equal(leap.days, 1);
}

// Validation guard: target before birth
{
  const err = age.calculateAgeFromIso("2026-12-13", "2025-01-01");
  assert.equal(err.valid, false);
  assert.ok(err.error.includes("on or after"));
}

console.log("PASS age-calculator logic: exact YMD, leap years, month-end borrowing, zodiac, next birthday & milestones");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/seating-chart-generator",
    file: "src/app/seating-chart-generator/page.tsx",
    component: "src/components/generators/SeatingChartApp.tsx",
    tableAttr: "data-seating-layout-table",
  },
  {
    route: "/age-calculator",
    file: "src/app/age-calculator/page.tsx",
    component: "src/components/generators/AgeCalculatorApp.tsx",
    tableAttr: "data-age-milestones-table",
  },
];

for (const pg of PAGES) {
  assert.ok(existsSync(resolve(root, pg.file)), `Missing page: ${pg.file}`);
  assert.ok(existsSync(resolve(root, pg.component)), `Missing component: ${pg.component}`);

  const src = read(pg.file);
  const titleMatch = src.match(/const TITLE = "([^"]+)"/);
  assert.ok(titleMatch, `${pg.route}: missing TITLE constant`);
  assert.ok(
    titleMatch[1].length <= 58,
    `${pg.route}: TITLE must be <= 58 chars (got ${titleMatch[1].length}: ${titleMatch[1]})`,
  );

  const descMatch = src.match(/const DESCRIPTION =\s*"([^"]+)"/);
  assert.ok(descMatch, `${pg.route}: missing DESCRIPTION constant`);
  assert.ok(
    descMatch[1].length <= 148,
    `${pg.route}: DESCRIPTION must be <= 148 chars (got ${descMatch[1].length}: ${descMatch[1]})`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${pg.route}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${pg.route}: must include GEO inShort block`);
  assert.ok(src.includes(pg.tableAttr), `${pg.route}: must include reference table ${pg.tableAttr}`);

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Print CSS check for Seating Chart
assert.ok(read("src/app/globals.css").includes("[data-seating-print]"), "globals.css missing @media print rules for [data-seating-print]");

// ── 4. Site-wide registration & bidirectional SSR links ──────────────────────
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const homeSrc = read("src/app/page.tsx");
const groupSrc = read("src/app/random-group-generator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const timerSrc = read("src/app/countdown-timer/page.tsx");

for (const route of ["/seating-chart-generator", "/age-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(timerSrc.includes(`"${route}"`), `countdown-timer missing link to ${route}`);
}
assert.ok(groupSrc.includes('"/seating-chart-generator"'), "random-group-generator missing link to /seating-chart-generator");

console.log("PASS SEO/GEO, registrations, print CSS & bidirectional cross-links for /seating-chart-generator & /age-calculator");
