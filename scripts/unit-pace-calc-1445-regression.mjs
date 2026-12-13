// Regression test for /unit-converter & /pace-calculator (Item #1445).
// Run: node scripts/unit-pace-calc-1445-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.001, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. All-in-One Unit Converter logic checks ────────────────────────────────
const uc = load("src/lib/generators/unitConverter.ts");

// Must have all 6 required categories and exact required unit IDs
assert.deepEqual(
  uc.UNIT_CATEGORIES.map((c) => c.id),
  ["length", "weight", "temperature", "volume", "area", "speed"],
  "Must have all 6 required unit categories",
);

const expectedUnitCounts = {
  length: ["mm", "cm", "m", "km", "in", "ft", "yd", "mi"],
  weight: ["mg", "g", "kg", "oz", "lb", "stone"],
  temperature: ["f", "c", "k"],
  volume: ["ml", "l", "tsp", "tbsp", "fl-oz", "cup", "pint", "quart", "gal"],
  area: ["sq-ft", "sq-m", "acre", "hectare", "sq-mi", "sq-km"],
  speed: ["mph", "kmh", "ms", "knots"],
};
for (const [catId, unitIds] of Object.entries(expectedUnitCounts)) {
  assert.deepEqual(
    uc.UNIT_CATEGORY_MAP[catId].units.map((u) => u.id),
    unitIds,
    `Category ${catId} unit list mismatch`,
  );
}

// Exact nonlinear Temperature conversions (-40, freezing, boiling, body, absolute zero)
approxEqual(uc.convertUnitValue("temperature", "f", "c", -40), -40, 1e-9, "-40°F = -40°C");
approxEqual(uc.convertUnitValue("temperature", "c", "f", -40), -40, 1e-9, "-40°C = -40°F");
approxEqual(uc.convertUnitValue("temperature", "f", "c", 32), 0, 1e-9, "32°F = 0°C");
approxEqual(uc.convertUnitValue("temperature", "c", "f", 0), 32, 1e-9, "0°C = 32°F");
approxEqual(uc.convertUnitValue("temperature", "f", "c", 212), 100, 1e-9, "212°F = 100°C");
approxEqual(uc.convertUnitValue("temperature", "c", "f", 100), 212, 1e-9, "100°C = 212°F");
approxEqual(uc.convertUnitValue("temperature", "c", "k", 0), 273.15, 1e-9, "0°C = 273.15 K");
approxEqual(uc.convertUnitValue("temperature", "f", "k", 212), 373.15, 1e-9, "212°F = 373.15 K");
approxEqual(uc.convertUnitValue("temperature", "k", "c", 0), -273.15, 1e-9, "0 K = -273.15°C");
approxEqual(uc.convertUnitValue("temperature", "k", "f", 0), -459.67, 1e-6, "0 K = -459.67°F");
approxEqual(uc.convertUnitValue("temperature", "f", "c", 98.6), 37, 1e-9, "98.6°F = 37°C");
assert.equal(uc.convertUnitValue("temperature", "f", "f", 72), 72, "Same unit identity");

// Length precision
approxEqual(uc.convertUnitValue("length", "in", "cm", 1), 2.54, 1e-9, "1 in = 2.54 cm");
approxEqual(uc.convertUnitValue("length", "ft", "m", 1), 0.3048, 1e-9, "1 ft = 0.3048 m");
approxEqual(uc.convertUnitValue("length", "yd", "m", 1), 0.9144, 1e-9, "1 yd = 0.9144 m");
approxEqual(uc.convertUnitValue("length", "mi", "km", 1), 1.609344, 1e-9, "1 mi = 1.609344 km");
approxEqual(uc.convertUnitValue("length", "cm", "in", 100), 39.3700787, 1e-4, "100 cm -> in");
approxEqual(uc.convertUnitValue("length", "km", "mm", 1), 1_000_000, 1e-6, "1 km = 1,000,000 mm");

// Weight precision
approxEqual(uc.convertUnitValue("weight", "lb", "kg", 1), 0.45359237, 1e-8, "1 lb = 0.45359237 kg");
approxEqual(uc.convertUnitValue("weight", "kg", "lb", 70), 154.323584, 1e-4, "70 kg -> lb");
approxEqual(uc.convertUnitValue("weight", "stone", "lb", 1), 14, 1e-9, "1 stone = 14 lb");
approxEqual(uc.convertUnitValue("weight", "lb", "oz", 1), 16, 1e-9, "1 lb = 16 oz");
approxEqual(uc.convertUnitValue("weight", "g", "mg", 1), 1000, 1e-9, "1 g = 1000 mg");

// Volume precision (US Customary liquid)
approxEqual(uc.convertUnitValue("volume", "gal", "l", 1), 3.785411784, 1e-9, "1 US gal = 3.785411784 L");
approxEqual(uc.convertUnitValue("volume", "gal", "quart", 1), 4, 1e-9, "1 gal = 4 qt");
approxEqual(uc.convertUnitValue("volume", "quart", "pint", 1), 2, 1e-9, "1 qt = 2 pt");
approxEqual(uc.convertUnitValue("volume", "pint", "cup", 1), 2, 1e-9, "1 pt = 2 cups");
approxEqual(uc.convertUnitValue("volume", "cup", "fl-oz", 1), 8, 1e-9, "1 cup = 8 fl oz");
approxEqual(uc.convertUnitValue("volume", "cup", "ml", 1), 236.5882365, 1e-5, "1 cup = 236.588 mL");
approxEqual(uc.convertUnitValue("volume", "tbsp", "tsp", 1), 3, 1e-9, "1 tbsp = 3 tsp");

// Area precision
approxEqual(uc.convertUnitValue("area", "acre", "sq-ft", 1), 43560, 1e-6, "1 acre = 43560 sq ft");
approxEqual(uc.convertUnitValue("area", "sq-mi", "acre", 1), 640, 1e-6, "1 sq mi = 640 acres");
approxEqual(uc.convertUnitValue("area", "hectare", "sq-m", 1), 10000, 1e-9, "1 ha = 10000 sq m");
approxEqual(uc.convertUnitValue("area", "sq-km", "hectare", 1), 100, 1e-9, "1 sq km = 100 ha");
approxEqual(uc.convertUnitValue("area", "sq-ft", "sq-m", 1000), 92.90304, 1e-5, "1000 sq ft = 92.90304 sq m");

// Speed precision
approxEqual(uc.convertUnitValue("speed", "mph", "kmh", 60), 96.56064, 1e-5, "60 mph = 96.56064 km/h");
approxEqual(uc.convertUnitValue("speed", "mph", "ms", 1), 0.44704, 1e-9, "1 mph = 0.44704 m/s");
approxEqual(uc.convertUnitValue("speed", "knots", "kmh", 1), 1.852, 1e-9, "1 knot = 1.852 km/h");
approxEqual(uc.convertUnitValue("speed", "ms", "kmh", 10), 36, 1e-9, "10 m/s = 36 km/h");

// Formula & quick chips & summary checks
assert.equal(uc.QUICK_CONVERSION_CHIPS.length, 6, "Must have 6 US <-> Metric quick chips");
{
  const fLbKg = uc.getConversionFormula("weight", "lb", "kg", 10);
  assert.ok(fLbKg.baseFormula.includes("1 lb = 0.453592 kg"), `Unexpected lb->kg formula: ${fLbKg.baseFormula}`);
  const fTemp = uc.getConversionFormula("temperature", "f", "c", 212);
  assert.ok(fTemp.baseFormula.includes("(°F − 32) × 5/9 = °C"), `Unexpected F->C formula: ${fTemp.baseFormula}`);
  assert.ok(fTemp.workedFormula.includes("100 °C"), `Unexpected worked temp formula: ${fTemp.workedFormula}`);

  const allLen = uc.convertToAllUnits("length", "m", "ft", 10);
  assert.equal(allLen.length, 8);
  assert.equal(allLen.find((i) => i.unit.id === "cm").formatted, "1,000");

  const summary = uc.formatUnitSummary("temperature", "f", "c", 212, 100);
  assert.ok(summary.includes("212 °F = 100 °C"));
  assert.ok(summary.includes("https://randomtopics.app/unit-converter"));
}

console.log("PASS unit-converter logic: 6 categories, nonlinear temp (-40/32/212/0K), exact formulas & quick chips");

// ── 2. Running Pace & Race Split Calculator logic checks ─────────────────────
const pc = load("src/lib/generators/paceCalculator.ts");

// Rounding carry-over safety (no :60 ever)
assert.equal(pc.formatDurationSeconds(59.7), "1:00", "59.7s must round cleanly to 1:00, not 0:60");
assert.equal(pc.formatDurationSeconds(3599.6), "1:00:00", "3599.6s must round cleanly to 1:00:00");
assert.equal(pc.formatPaceSeconds(479.8), "8:00", "479.8s/mi must round cleanly to 8:00, not 7:60");

// Mode 1: Calculate Pace — Marathon (42.195 km) in 3:30:00
{
  const r = pc.calculatePaceResult({
    mode: "pace",
    distance: 42.195,
    distanceUnit: "km",
    timeHours: 3,
    timeMinutes: 30,
    timeSeconds: 0,
    paceMinutes: 8,
    paceSeconds: 0,
    paceUnit: "mi",
  });
  assert.equal(r.valid, true);
  approxEqual(r.distanceMi, 26.2187576, 1e-4, "Marathon miles");
  assert.equal(r.finishTimeFormatted, "3:30:00");
  // 12600 / 26.2187576 = 480.572s -> 8:01/mi; 12600 / 42.195 = 298.613s -> 4:59/km
  assert.equal(r.pacePerMiFormatted, "8:01");
  assert.equal(r.pacePerKmFormatted, "4:59");
  approxEqual(r.speedMph, 7.491, 0.01, "Marathon 3:30 speed mph");
  approxEqual(r.speedKmh, 12.0557, 0.01, "Marathon 3:30 speed km/h");
  // Per-mile splits: Mile 1..Mile 26 + Finish (26.22 mi) = 27 rows
  assert.equal(r.splitsMi.length, 27, "Marathon per-mile splits must have 27 rows (26 whole miles + 26.22 finish)");
  assert.equal(r.splitsMi[r.splitsMi.length - 1].isFinish, true);
  assert.equal(r.splitsMi[r.splitsMi.length - 1].cumulativeFormatted, "3:30:00");
  // Per-km splits: KM 1..KM 42 + Finish (42.2 km) = 43 rows
  assert.equal(r.splitsKm.length, 43, "Marathon per-km splits must have 43 rows (42 whole km + 42.2 finish)");
  assert.equal(r.splitsKm[r.splitsKm.length - 1].cumulativeFormatted, "3:30:00");
}

// Mode 2: Calculate Finish Time — 5K at 5:00/km = exact 25:00
{
  const r = pc.calculatePaceResult({
    mode: "time",
    distance: 5,
    distanceUnit: "km",
    timeHours: 0,
    timeMinutes: 0,
    timeSeconds: 0,
    paceMinutes: 5,
    paceSeconds: 0,
    paceUnit: "km",
  });
  assert.equal(r.valid, true);
  assert.equal(r.totalSeconds, 1500);
  assert.equal(r.finishTimeFormatted, "25:00");
  assert.equal(r.pacePerKmFormatted, "5:00");
  assert.equal(r.pacePerMiFormatted, "8:03");
  approxEqual(r.speedKmh, 12.0, 1e-6);
  // 5K exact whole km splits -> 5 rows (KM 1..KM 5 (Finish))
  assert.equal(r.splitsKm.length, 5);
  assert.equal(r.splitsKm[4].markerLabel, "KM 5 (Finish)");
  assert.equal(r.splitsKm[4].cumulativeFormatted, "25:00");
  // 5K in miles (3.11 mi) -> Mile 1, 2, 3, + 3.11 mi (Finish) = 4 rows
  assert.equal(r.splitsMi.length, 4);
  assert.equal(r.splitsMi[3].cumulativeFormatted, "25:00");
}

// Mode 3: Calculate Distance — 1:00:00 at 8:00/mi = exact 7.50 miles
{
  const r = pc.calculatePaceResult({
    mode: "distance",
    distance: 0,
    distanceUnit: "mi",
    timeHours: 1,
    timeMinutes: 0,
    timeSeconds: 0,
    paceMinutes: 8,
    paceSeconds: 0,
    paceUnit: "mi",
  });
  assert.equal(r.valid, true);
  approxEqual(r.distanceMi, 7.5, 1e-9, "60 min at 8:00/mi = 7.50 mi");
  approxEqual(r.distanceKm, 7.5 * 1.609344, 1e-6);
  approxEqual(r.speedMph, 7.5, 1e-9);
  assert.equal(r.splitsMi.length, 8, "7.5 mi -> Mile 1..7 + 7.5 mi Finish = 8 rows");
  assert.equal(r.splitsMi[7].cumulativeFormatted, "1:00:00");
}

// Boundary & invalid input guards + ultra-distance split step capping
{
  const zeroDist = pc.calculatePaceResult({
    mode: "pace",
    distance: 0,
    distanceUnit: "mi",
    timeHours: 1,
    timeMinutes: 0,
    timeSeconds: 0,
    paceMinutes: 8,
    paceSeconds: 0,
    paceUnit: "mi",
  });
  assert.equal(zeroDist.valid, false);

  const zeroPace = pc.calculatePaceResult({
    mode: "time",
    distance: 10,
    distanceUnit: "km",
    timeHours: 0,
    timeMinutes: 0,
    timeSeconds: 0,
    paceMinutes: 0,
    paceSeconds: 0,
    paceUnit: "km",
  });
  assert.equal(zeroPace.valid, false);

  const ultra = pc.calculatePaceResult({
    mode: "time",
    distance: 100,
    distanceUnit: "mi",
    timeHours: 0,
    timeMinutes: 0,
    timeSeconds: 0,
    paceMinutes: 10,
    paceSeconds: 0,
    paceUnit: "mi",
  });
  assert.equal(ultra.valid, true);
  assert.ok(ultra.splitsMi.length <= 25, "Ultra 100mi splits must step sensibly to avoid DOM bloat");
  assert.equal(ultra.splitsMi[ultra.splitsMi.length - 1].cumulativeFormatted, "16:40:00");
}

// Race presets, reference chart & Copy Race Plan summary
assert.equal(pc.RACE_PRESETS.length, 6, "Must have 6 race distance presets (5K, 10K, Half, Marathon, 1 Mile, Custom)");
assert.ok(pc.PACE_REFERENCE_CHART.length >= 10, "Pace reference chart must have >= 10 rows");
{
  const mar = pc.calculatePaceResult({
    mode: "pace",
    distance: 42.195,
    distanceUnit: "km",
    timeHours: 3,
    timeMinutes: 30,
    timeSeconds: 0,
    paceMinutes: 8,
    paceSeconds: 0,
    paceUnit: "mi",
  });
  const plan = pc.formatRacePlanSummary(mar, "mi", "Marathon");
  assert.ok(plan.includes("Marathon"));
  assert.ok(plan.includes("8:01 /mi"));
  assert.ok(plan.includes("4:59 /km"));
  assert.ok(plan.includes("3:30:00"));
  assert.ok(plan.includes("https://randomtopics.app/pace-calculator"));
}

console.log("PASS pace-calculator logic: 3-way solver (Pace/Finish Time/Distance), 5K–Marathon splits & rounding boundaries");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/unit-converter",
    file: "src/app/unit-converter/page.tsx",
    component: "src/components/generators/UnitConverterApp.tsx",
    tableAttr: "data-unit-reference-table",
  },
  {
    route: "/pace-calculator",
    file: "src/app/pace-calculator/page.tsx",
    component: "src/components/generators/PaceCalculatorApp.tsx",
    tableAttr: "data-pace-chart-table",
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
const calSrc = read("src/app/calorie-calculator/page.tsx");
const bmiSrc = read("src/app/bmi-calculator/page.tsx");
const timeSrc = read("src/app/time-duration-calculator/page.tsx");
const swSrc = read("src/app/stopwatch/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");

for (const route of ["/unit-converter", "/pace-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(calSrc.includes(`"${route}"`), `calorie-calculator missing link to ${route}`);
  assert.ok(bmiSrc.includes(`"${route}"`), `bmi-calculator missing link to ${route}`);
  assert.ok(timeSrc.includes(`"${route}"`), `time-duration-calculator missing link to ${route}`);
  assert.ok(swSrc.includes(`"${route}"`), `stopwatch missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
}

const unitPageSrc = read("src/app/unit-converter/page.tsx");
const pacePageSrc = read("src/app/pace-calculator/page.tsx");
const requiredTargets = [
  "/",
  "/calorie-calculator",
  "/bmi-calculator",
  "/time-duration-calculator",
  "/stopwatch",
  "/percentage-calculator",
];
for (const target of requiredTargets) {
  assert.ok(unitPageSrc.includes(`href="${target}"`), `/unit-converter missing link to ${target}`);
  assert.ok(pacePageSrc.includes(`href="${target}"`), `/pace-calculator missing link to ${target}`);
}
assert.ok(unitPageSrc.includes('href="/pace-calculator"'), "/unit-converter missing link to /pace-calculator");
assert.ok(pacePageSrc.includes('href="/unit-converter"'), "/pace-calculator missing link to /unit-converter");

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /unit-converter & /pace-calculator");
