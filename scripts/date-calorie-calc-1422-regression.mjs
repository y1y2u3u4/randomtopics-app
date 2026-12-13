// Regression test for /date-calculator & /calorie-calculator (Item #1422).
// Run: node scripts/date-calorie-calc-1422-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.05, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. Date Calculator pure logic & leap-year business-day checks ────────────
const dc = load("src/lib/generators/dateCalculator.ts");

// Leap year rules (2000 leap, 1900 non-leap, 2024 leap, 2026 non-leap, 2028 leap)
assert.equal(dc.isLeapYear(2000), true);
assert.equal(dc.isLeapYear(1900), false);
assert.equal(dc.isLeapYear(2024), true);
assert.equal(dc.isLeapYear(2026), false);
assert.equal(dc.isLeapYear(2028), true);
assert.equal(dc.parseIsoDate("2024-02-29") !== null, true);
assert.equal(dc.parseIsoDate("2025-02-29"), null);

// Tab 1: Leap-year February 2024 span across Feb 29 (Thu)
{
  // 2024-02-28 (Wed) -> 2024-03-01 (Fri)
  const excl = dc.calculateDateBetween({
    startIso: "2024-02-28",
    endIso: "2024-03-01",
    includeEndDate: false,
  });
  assert.equal(excl.valid, true);
  assert.equal(excl.totalDays, 2, "2024-02-28 to 2024-03-01 exclusive = 2 days (leap year)");
  assert.equal(excl.businessDays, 2, "Wed Feb 28 & Thu Feb 29 are both business days");
  assert.equal(excl.weekendDays, 0);
  assert.equal(excl.leapDaysInSpan, 1);

  const incl = dc.calculateDateBetween({
    startIso: "2024-02-28",
    endIso: "2024-03-01",
    includeEndDate: true,
  });
  assert.equal(incl.valid, true);
  assert.equal(incl.totalDays, 3, "2024-02-28 to 2024-03-01 inclusive = 3 days");
  assert.equal(incl.businessDays, 3, "Wed Feb 28, Thu Feb 29, Fri Mar 1 = 3 business days");
  assert.equal(incl.weekendDays, 0);
  assert.equal(incl.businessDays + incl.weekendDays, incl.totalDays);
}

// Full leap year 2024 inclusive (Jan 1 Mon to Dec 31 Tue)
{
  const full2024 = dc.calculateDateBetween({
    startIso: "2024-01-01",
    endIso: "2024-12-31",
    includeEndDate: true,
  });
  assert.equal(full2024.valid, true);
  assert.equal(full2024.totalDays, 366, "2024 full year inclusive = 366 days");
  assert.equal(full2024.businessDays, 262, "2024 starts Mon & ends Tue -> 52*5 + 2 = 262 business days");
  assert.equal(full2024.weekendDays, 104, "2024 has 104 weekend days");
  assert.equal(full2024.weeks, 52);
  assert.equal(full2024.remainingDays, 2);
  assert.equal(full2024.years, 1);
  assert.equal(full2024.months, 0);
  assert.equal(full2024.days, 0);
  assert.equal(full2024.leapDaysInSpan, 1);
}

// Full non-leap year 2025 inclusive (Jan 1 Wed to Dec 31 Wed)
{
  const full2025 = dc.calculateDateBetween({
    startIso: "2025-01-01",
    endIso: "2025-12-31",
    includeEndDate: true,
  });
  assert.equal(full2025.valid, true);
  assert.equal(full2025.totalDays, 365);
  assert.equal(full2025.businessDays, 261, "2025 starts Wed -> 52*5 + 1 = 261 business days");
  assert.equal(full2025.weekendDays, 104);
  assert.equal(full2025.years, 1);
  assert.equal(full2025.months, 0);
  assert.equal(full2025.days, 0);
}

// Reversed dates guard & same-day toggle
{
  const rev = dc.calculateDateBetween({
    startIso: "2026-12-31",
    endIso: "2026-12-01",
    includeEndDate: false,
  });
  assert.equal(rev.valid, true);
  assert.equal(rev.isReversed, true);
  assert.equal(rev.totalDays, 30);
  assert.equal(rev.businessDays + rev.weekendDays, 30);

  const sameExcl = dc.calculateDateBetween({
    startIso: "2026-12-13", // Sunday
    endIso: "2026-12-13",
    includeEndDate: false,
  });
  assert.equal(sameExcl.totalDays, 0);
  assert.equal(sameExcl.businessDays, 0);
  assert.equal(sameExcl.weekendDays, 0);

  const sameIncl = dc.calculateDateBetween({
    startIso: "2026-12-13", // Sunday
    endIso: "2026-12-13",
    includeEndDate: true,
  });
  assert.equal(sameIncl.totalDays, 1);
  assert.equal(sameIncl.businessDays, 0);
  assert.equal(sameIncl.weekendDays, 1);
}

// Tab 2: Add / Subtract Business Days across leap day (Feb 29, 2024) & weekends
{
  // Wed 2024-02-28 + 5 business days -> Thu 29, Fri 1, (skip Sat 2/Sun 3), Mon 4, Tue 5, Wed 6
  const addBiz = dc.calculateDateShift({
    baseIso: "2024-02-28",
    operation: "add",
    amount: 5,
    unit: "business-days",
  });
  assert.equal(addBiz.valid, true);
  assert.equal(addBiz.targetIso, "2024-03-06");
  assert.equal(addBiz.targetWeekday, "Wednesday");
  assert.equal(addBiz.weekendDaysSkipped, 2);
  assert.equal(addBiz.calendarDaysDelta, 7);

  // Mon 2024-03-04 - 3 business days -> Fri Mar 1, Thu Feb 29, Wed Feb 28
  const subBiz = dc.calculateDateShift({
    baseIso: "2024-03-04",
    operation: "subtract",
    amount: 3,
    unit: "business-days",
  });
  assert.equal(subBiz.valid, true);
  assert.equal(subBiz.targetIso, "2024-02-28");
  assert.equal(subBiz.targetWeekday, "Wednesday");
  assert.equal(subBiz.weekendDaysSkipped, 2);

  // Starting on Saturday 2024-03-02 + 1 business day -> Monday 2024-03-04
  const satPlus1 = dc.calculateDateShift({
    baseIso: "2024-03-02",
    operation: "add",
    amount: 1,
    unit: "business-days",
  });
  assert.equal(satPlus1.valid, true);
  assert.equal(satPlus1.targetIso, "2024-03-04");
  assert.equal(satPlus1.targetWeekday, "Monday");

  // Starting on Saturday 2024-03-02 + 6 business days -> Monday 2024-03-11
  const satPlus6 = dc.calculateDateShift({
    baseIso: "2024-03-02",
    operation: "add",
    amount: 6,
    unit: "business-days",
  });
  assert.equal(satPlus6.valid, true);
  assert.equal(satPlus6.targetIso, "2024-03-11");
  assert.equal(satPlus6.targetWeekday, "Monday");

  // Month clamping: Jan 31, 2024 + 1 month -> Feb 29, 2024 (leap); Jan 31, 2025 + 1 month -> Feb 28, 2025
  const janLeap = dc.calculateDateShift({
    baseIso: "2024-01-31",
    operation: "add",
    amount: 1,
    unit: "months",
  });
  assert.equal(janLeap.targetIso, "2024-02-29");

  const janNonLeap = dc.calculateDateShift({
    baseIso: "2025-01-31",
    operation: "add",
    amount: 1,
    unit: "months",
  });
  assert.equal(janNonLeap.targetIso, "2025-02-28");

  // Year clamping: Feb 29, 2024 + 1 year -> Feb 28, 2025; + 4 years -> Feb 29, 2028
  const yr1 = dc.calculateDateShift({
    baseIso: "2024-02-29",
    operation: "add",
    amount: 1,
    unit: "years",
  });
  assert.equal(yr1.targetIso, "2025-02-28");

  const yr4 = dc.calculateDateShift({
    baseIso: "2024-02-29",
    operation: "add",
    amount: 4,
    unit: "years",
  });
  assert.equal(yr4.targetIso, "2028-02-29");

  // Weeks & Days shift
  const wk = dc.calculateDateShift({
    baseIso: "2026-12-13",
    operation: "add",
    amount: 2,
    unit: "weeks",
  });
  assert.equal(wk.targetIso, "2026-12-27");
  assert.equal(wk.targetWeekday, "Sunday");

  // Summary formatters
  const sumBetween = dc.formatDateBetweenSummary(
    dc.calculateDateBetween({ startIso: "2026-12-13", endIso: "2027-01-01" }),
  );
  assert.ok(sumBetween.includes("Business Days (Mon–Fri):"));
  assert.ok(sumBetween.includes("https://randomtopics.app/date-calculator"));

  const sumShift = dc.formatDateShiftSummary(addBiz);
  assert.ok(sumShift.includes("2024-03-06"));
  assert.ok(sumShift.includes("Wednesday"));
}

assert.ok(dc.WORKDAY_REFERENCE_TABLE.length >= 6, "Workday reference table must have >= 6 rows");
console.log("PASS date-calculator logic: UTC arithmetic, leap-year business days, Include End Date, month/year clamping");

// ── 2. Calorie & TDEE Calculator Mifflin-St Jeor precision checks ────────────
const cal = load("src/lib/generators/calorieCalculator.ts");

// Textbook Male Metric case: 30 yrs, 180 cm, 80 kg, Moderate (1.55)
// BMR = 10*80 + 6.25*180 - 5*30 + 5 = 800 + 1125 - 150 + 5 = 1780
// TDEE = 1780 * 1.55 = 2759
{
  const r = cal.calculateCalories({
    unit: "metric",
    age: 30,
    sex: "male",
    heightCm: 180,
    weightKg: 80,
    activityId: "moderate",
    goalId: "maintain",
    macroId: "balanced",
  });
  assert.equal(r.valid, true);
  assert.equal(r.bmr, 1780, "Male 30y 180cm 80kg BMR must equal 1780");
  assert.equal(r.tdee, 2759, "TDEE at 1.55 Moderate must equal 2759");

  const goalsById = Object.fromEntries(r.goals.map((g) => [g.id, g.calories]));
  assert.equal(goalsById["maintain"], 2759);
  assert.equal(goalsById["mild-loss"], 2509, "Mild Weight Loss = TDEE - 250");
  assert.equal(goalsById["weight-loss"], 2259, "Weight Loss = TDEE - 500");
  assert.equal(goalsById["lean-gain"], 3059, "Lean Weight Gain = TDEE + 300");

  // Balanced (30P / 40C / 30F) on 2759 kcal:
  // Protein: 2759 * 0.30 / 4 = 206.925 -> 207g
  // Carbs:   2759 * 0.40 / 4 = 275.9   -> 276g
  // Fat:     2759 * 0.30 / 9 = 91.967  -> 92g
  assert.equal(r.macrosByPreset.balanced.proteinGrams, 207);
  assert.equal(r.macrosByPreset.balanced.carbsGrams, 276);
  assert.equal(r.macrosByPreset.balanced.fatGrams, 92);

  // High-Protein (40P / 35C / 25F):
  // P: 2759*0.40/4 = 276g, C: 2759*0.35/4 = 241g, F: 2759*0.25/9 = 77g
  assert.equal(r.macrosByPreset["high-protein"].proteinGrams, 276);
  assert.equal(r.macrosByPreset["high-protein"].carbsGrams, 241);
  assert.equal(r.macrosByPreset["high-protein"].fatGrams, 77);

  // Low-Carb (35P / 20C / 45F):
  // P: 2759*0.35/4 = 241g, C: 2759*0.20/4 = 138g, F: 2759*0.45/9 = 138g
  assert.equal(r.macrosByPreset["low-carb"].proteinGrams, 241);
  assert.equal(r.macrosByPreset["low-carb"].carbsGrams, 138);
  assert.equal(r.macrosByPreset["low-carb"].fatGrams, 138);
}

// Textbook Female Metric case: 28 yrs, 165 cm, 60 kg, Light (1.375)
// BMR = 10*60 + 6.25*165 - 5*28 - 161 = 600 + 1031.25 - 140 - 161 = 1330.25 -> 1330
// TDEE = 1330.25 * 1.375 = 1829.09375 -> 1829
{
  const r = cal.calculateCalories({
    unit: "metric",
    age: 28,
    sex: "female",
    heightCm: 165,
    weightKg: 60,
    activityId: "light",
    goalId: "weight-loss",
    macroId: "high-protein",
  });
  assert.equal(r.valid, true);
  assert.equal(r.bmr, 1330, "Female 28y 165cm 60kg BMR must equal 1330");
  assert.equal(r.tdee, 1829, "TDEE at 1.375 Light must equal 1829");
  assert.equal(r.selectedGoal.id, "weight-loss");
  assert.equal(r.selectedGoal.calories, 1329, "Weight Loss = 1829 - 500");
  assert.equal(r.activeMacro.id, "high-protein");
  assert.equal(r.activeMacro.proteinGrams, Math.round((1329 * 0.4) / 4));
}

// US Imperial default (30y Male, 5'9", 165 lbs) <-> Metric conversion fidelity
{
  const imp = cal.calculateCalories({
    unit: "imperial",
    age: 30,
    sex: "male",
    feet: 5,
    inches: 9,
    weightLbs: 165,
    activityId: "moderate",
  });
  assert.equal(imp.valid, true);
  // 5'9" = 69 in = 175.26 cm; 165 lbs = 74.84274 kg
  // BMR = 748.4274 + 1095.375 - 150 + 5 = 1698.80 -> 1699
  assert.equal(imp.bmr, 1699);
  assert.equal(imp.tdee, 2633);

  const m = cal.imperialBodyToMetric({ feet: 5, inches: 9, weightLbs: 165 });
  approxEqual(m.heightCm, 175.3, 0.1);
  approxEqual(m.weightKg, 74.8, 0.1);

  const fromMetric = cal.calculateCalories({
    unit: "metric",
    age: 30,
    sex: "male",
    heightCm: m.heightCm,
    weightKg: m.weightKg,
    activityId: "moderate",
  });
  approxEqual(fromMetric.bmr, imp.bmr, 2, "Imperial->Metric BMR stays within rounding");

  const sixFoot = cal.metricBodyToImperial({ heightCm: 182.88, weightKg: 80 });
  assert.equal(sixFoot.feet, 6);
  assert.equal(sixFoot.inches, 0);
}

// All 5 activity levels exact multipliers
assert.deepEqual(
  cal.ACTIVITY_LEVELS.map((a) => [a.id, a.multiplier]),
  [
    ["sedentary", 1.2],
    ["light", 1.375],
    ["moderate", 1.55],
    ["active", 1.725],
    ["very-active", 1.9],
  ],
);

// All 3 macro presets exact ratios (sum to 100%)
assert.deepEqual(
  cal.MACRO_PRESETS.map((m) => [m.id, m.proteinPct, m.carbsPct, m.fatPct]),
  [
    ["balanced", 30, 40, 30],
    ["high-protein", 40, 35, 25],
    ["low-carb", 35, 20, 45],
  ],
);

// Copy Plan includes disclaimer & URL
{
  const r = cal.calculateCalories({
    unit: "imperial",
    age: 30,
    sex: "male",
    feet: 5,
    inches: 9,
    weightLbs: 165,
    activityId: "moderate",
  });
  const plan = cal.formatCaloriePlanSummary(r);
  assert.ok(plan.includes("Mifflin-St Jeor"));
  assert.ok(plan.includes("Maintain Weight"));
  assert.ok(plan.includes("Mild Weight Loss"));
  assert.ok(plan.includes("Weight Loss"));
  assert.ok(plan.includes("Lean Weight Gain"));
  assert.ok(plan.includes("not medical or nutritional diagnosis"));
  assert.ok(plan.includes("https://randomtopics.app/calorie-calculator"));
}

// Invalid guard
assert.equal(
  cal.calculateCalories({
    unit: "metric",
    age: 5,
    sex: "male",
    heightCm: 170,
    weightKg: 70,
    activityId: "moderate",
  }).valid,
  false,
);

console.log("PASS calorie-calculator logic: Mifflin-St Jeor Male/Female precision, Imperial<->Metric, 5 activities, 4 goals, 3 macro splits");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/date-calculator",
    file: "src/app/date-calculator/page.tsx",
    component: "src/components/generators/DateCalculatorApp.tsx",
    tableAttr: "data-workday-reference-table",
  },
  {
    route: "/calorie-calculator",
    file: "src/app/calorie-calculator/page.tsx",
    component: "src/components/generators/CalorieCalculatorApp.tsx",
    tableAttr: "data-tdee-activity-table",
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

assert.ok(
  read("src/components/generators/CalorieCalculatorApp.tsx").includes(
    "Informational estimate only — not medical or nutritional diagnosis",
  ),
  "Calorie Calculator must clearly display non-medical / nutritional disclaimer",
);

// ── 4. Site-wide registration & bidirectional SSR links ──────────────────────
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const homeSrc = read("src/app/page.tsx");
const ageSrc = read("src/app/age-calculator/page.tsx");
const bmiSrc = read("src/app/bmi-calculator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const timerSrc = read("src/app/countdown-timer/page.tsx");

for (const route of ["/date-calculator", "/calorie-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(ageSrc.includes(`"${route}"`), `age-calculator missing link to ${route}`);
  assert.ok(bmiSrc.includes(`"${route}"`), `bmi-calculator missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(timerSrc.includes(`"${route}"`), `countdown-timer missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /date-calculator & /calorie-calculator");
