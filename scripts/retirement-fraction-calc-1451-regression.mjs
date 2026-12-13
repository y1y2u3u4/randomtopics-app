// Regression test for /retirement-calculator and /fraction-calculator (Item #1451).
// Run: node scripts/retirement-fraction-calc-1451-regression.mjs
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

// ── 1. Retirement Calculator pure math checks ────────────────────────────────
const retirement = load("src/lib/generators/retirementCalculator.ts");

// Closed-form verification: Age 30 -> 65 (35 yrs), $35,000 start, $750/mo, 7% return, 2.5% inflation, 4% SWR
{
  const r = retirement.calculateRetirement(retirement.DEFAULT_RETIREMENT_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.alreadyAtRetirement, false);
  assert.equal(r.yearsToRetirement, 35);
  assert.equal(r.schedule.length, 35);

  const months = 35 * 12;
  const rm = 0.07 / 12;
  const expectedNominal =
    35000 * Math.pow(1 + rm, months) +
    750 * ((Math.pow(1 + rm, months) - 1) / rm);
  const expectedReal = expectedNominal / Math.pow(1.025, 35);

  approxEqual(r.projectedNestEgg, expectedNominal, 1.0, "Default nominal nest egg");
  approxEqual(r.inflationAdjustedNestEgg, expectedReal, 1.0, "Default today's dollars nest egg");
  assert.equal(r.totalPrincipal, 35000 + 750 * months);
  approxEqual(r.totalPrincipal + r.totalGrowth, r.projectedNestEgg, 0.05, "Principal + growth identity");

  // 4% Rule checks
  approxEqual(r.annualIncomeNominal, r.projectedNestEgg * 0.04, 0.05, "4% nominal annual income");
  approxEqual(r.monthlyIncomeNominal, (r.projectedNestEgg * 0.04) / 12, 0.05, "4% nominal monthly income");
  approxEqual(r.annualIncomeReal, r.inflationAdjustedNestEgg * 0.04, 0.05, "4% real annual income");
  approxEqual(r.monthlyIncomeReal, (r.inflationAdjustedNestEgg * 0.04) / 12, 0.05, "4% real monthly income");
  assert.ok(r.inflationAdjustedNestEgg < r.projectedNestEgg, "Positive inflation reduces real nest egg");
  assert.ok(r.monthlyIncomeReal < r.monthlyIncomeNominal, "Positive inflation reduces real monthly income");

  // Exact Fisher real return: (1.07 / 1.025) - 1 = 4.3902%
  approxEqual(r.realAnnualReturnPercent, 4.39, 0.02, "Fisher real annual return");

  // Schedule monotonic growth & identities
  for (let i = 0; i < r.schedule.length; i += 1) {
    const row = r.schedule[i];
    assert.equal(row.year, i + 1);
    assert.equal(row.age, 30 + i + 1);
    approxEqual(
      row.totalPrincipal + row.totalGrowth,
      row.nominalBalance,
      0.05,
      `Age ${row.age} balance identity`,
    );
    if (i > 0) {
      assert.ok(row.nominalBalance > r.schedule[i - 1].nominalBalance);
    }
  }
}

// 0% return & 0% inflation boundary case
{
  const zero = retirement.calculateRetirement({
    currentAge: 40,
    retirementAge: 50,
    currentSavings: 50000,
    monthlyContribution: 1000,
    expectedReturnPercent: 0,
    inflationRatePercent: 0,
    withdrawalRatePercent: 4,
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.projectedNestEgg, 170000);
  assert.equal(zero.inflationAdjustedNestEgg, 170000);
  assert.equal(zero.totalPrincipal, 170000);
  assert.equal(zero.totalGrowth, 0);
  assert.equal(zero.annualIncomeNominal, 6800);
  approxEqual(zero.monthlyIncomeNominal, 566.67, 0.02, "0% return 4% rule monthly");
  assert.equal(zero.monthlyIncomeReal, zero.monthlyIncomeNominal);
}

// Already at or past retirement age boundary case (retirementAge <= currentAge)
{
  const now = retirement.calculateRetirement({
    currentAge: 65,
    retirementAge: 62,
    currentSavings: 1200000,
    monthlyContribution: 0,
    expectedReturnPercent: 7,
    inflationRatePercent: 2.5,
    withdrawalRatePercent: 4,
  });
  assert.equal(now.valid, true);
  assert.equal(now.alreadyAtRetirement, true);
  assert.equal(now.yearsToRetirement, 0);
  assert.equal(now.projectedNestEgg, 1200000);
  assert.equal(now.inflationAdjustedNestEgg, 1200000);
  assert.equal(now.annualIncomeNominal, 48000);
  assert.equal(now.monthlyIncomeNominal, 4000);
  assert.equal(now.monthlyIncomeReal, 4000);
  assert.equal(now.schedule.length, 1);
}

// 3 Required Presets + CSV + Summary + Reference table
assert.deepEqual(
  retirement.RETIREMENT_PRESETS.map((p) => p.id),
  ["starter-30", "catch-up-45", "fire-50"],
  "Must include exact 3 retirement presets",
);
for (const preset of retirement.RETIREMENT_PRESETS) {
  const res = retirement.calculateRetirement(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.projectedNestEgg > res.totalPrincipal);
  assert.ok(res.monthlyIncomeReal > 0);
  const csv = retirement.buildRetirementCsv(res).trim().split("\n");
  assert.equal(csv.length, res.schedule.length + 1);
  assert.ok(csv[0].startsWith("Year,Age,"));
}
{
  const summary = retirement.formatRetirementSummary(
    retirement.calculateRetirement(retirement.DEFAULT_RETIREMENT_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial, tax, or retirement planning advice."));
  assert.ok(summary.includes("https://randomtopics.app/retirement-calculator"));
  assert.ok(retirement.RETIREMENT_AGE_REFERENCE_TABLE.length >= 6);
}
console.log("PASS retirement-calculator logic: compounding + inflation discount, 4% rule nominal/real, 0% & age<=current edge cases, 3 presets, CSV & summary");

// ── 2. Fraction Calculator pure math checks ──────────────────────────────────
const fraction = load("src/lib/generators/fractionCalculator.ts");

// Mixed number addition: 2 1/3 + 1 3/4 = 7/3 + 7/4 = 49/12 = 4 1/12
{
  const r = fraction.calculateFraction(fraction.DEFAULT_FRACTION_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.error, null);
  assert.equal(r.leftImproper.label, "7/3");
  assert.equal(r.rightImproper.label, "7/4");
  assert.equal(r.simplified.label, "49/12");
  assert.equal(r.mixed.label, "4 1/12");
  assert.equal(r.gcd, 1);
  approxEqual(r.decimalValue, 49 / 12, 1e-6, "49/12 decimal");
  assert.equal(r.isExactDecimal, false);
  assert.equal(r.percentageLabel, "408.33%");
  assert.ok(r.steps.length >= 4, "Mixed addition must include conversion, LCD, add, simplify & mixed steps");
}

// Unlike subtraction with GCD reduction: 5/6 - 1/4 = 7/12; 7/8 - 3/8 = 4/8 = 1/2
{
  const sub1 = fraction.calculateFraction({
    left: { whole: 0, numerator: 5, denominator: 6 },
    operator: "subtract",
    right: { whole: 0, numerator: 1, denominator: 4 },
  });
  assert.equal(sub1.valid, true);
  assert.equal(sub1.simplified.label, "7/12");
  assert.equal(sub1.mixed.label, "7/12");

  const sub2 = fraction.calculateFraction({
    left: { whole: 0, numerator: 7, denominator: 8 },
    operator: "subtract",
    right: { whole: 0, numerator: 3, denominator: 8 },
  });
  assert.equal(sub2.valid, true);
  assert.equal(sub2.unsimplified.label, "4/8");
  assert.equal(sub2.gcd, 4);
  assert.equal(sub2.simplified.label, "1/2");
  assert.equal(sub2.decimalLabel, "0.5");
  assert.equal(sub2.isExactDecimal, true);
  assert.equal(sub2.percentageLabel, "50%");
}

// Multiplication with GCD reduction: 4/9 × 3/8 = 12/72 = 1/6 (GCD=12)
{
  const mul = fraction.calculateFraction({
    left: { whole: 0, numerator: 4, denominator: 9 },
    operator: "multiply",
    right: { whole: 0, numerator: 3, denominator: 8 },
  });
  assert.equal(mul.valid, true);
  assert.equal(mul.unsimplified.label, "12/72");
  assert.equal(mul.gcd, 12);
  assert.equal(mul.simplified.label, "1/6");
}

// Mixed number division to exact integer: 3 1/2 ÷ 1 1/6 = 7/2 × 6/7 = 42/14 = 3
{
  const div = fraction.calculateFraction({
    left: { whole: 3, numerator: 1, denominator: 2 },
    operator: "divide",
    right: { whole: 1, numerator: 1, denominator: 6 },
  });
  assert.equal(div.valid, true);
  assert.equal(div.simplified.label, "3");
  assert.equal(div.simplified.fractionLabel, "3/1");
  assert.equal(div.mixed.label, "3");
  assert.equal(div.decimalLabel, "3");
  assert.equal(div.isExactDecimal, true);
  assert.equal(div.percentageLabel, "300%");
}

// Negative fractions & negative mixed numbers & sign normalization
{
  // -2 1/3 + 1/3 = -7/3 + 1/3 = -6/3 = -2
  const negMixed = fraction.calculateFraction({
    left: { whole: -2, numerator: 1, denominator: 3 },
    operator: "add",
    right: { whole: 0, numerator: 1, denominator: 3 },
  });
  assert.equal(negMixed.valid, true);
  assert.equal(negMixed.leftImproper.label, "-7/3");
  assert.equal(negMixed.simplified.label, "-2");
  assert.equal(negMixed.mixed.label, "-2");

  // 1/4 - 3/4 = -1/2
  const negProper = fraction.calculateFraction({
    left: { whole: 0, numerator: 1, denominator: 4 },
    operator: "subtract",
    right: { whole: 0, numerator: 3, denominator: 4 },
  });
  assert.equal(negProper.valid, true);
  assert.equal(negProper.simplified.label, "-1/2");
  assert.equal(negProper.decimalLabel, "-0.5");
  assert.equal(negProper.percentageLabel, "-50%");

  // Negative improper mixed formatting: -5/2 = -2 1/2
  const negMixedOut = fraction.calculateFraction({
    left: { whole: 0, numerator: -5, denominator: 2 },
    operator: "multiply",
    right: { whole: 0, numerator: 1, denominator: 1 },
  });
  assert.equal(negMixedOut.valid, true);
  assert.equal(negMixedOut.simplified.label, "-5/2");
  assert.equal(negMixedOut.mixed.label, "-2 1/2");

  // Negative denominator normalization: 3/-4 + 1/4 = -1/2
  const negDen = fraction.calculateFraction({
    left: { whole: 0, numerator: 3, denominator: -4 },
    operator: "add",
    right: { whole: 0, numerator: 1, denominator: 4 },
  });
  assert.equal(negDen.valid, true);
  assert.equal(negDen.simplified.label, "-1/2");
}

// Zero numerator result: 2/3 - 2/3 = 0
{
  const zeroRes = fraction.calculateFraction({
    left: { whole: 0, numerator: 2, denominator: 3 },
    operator: "subtract",
    right: { whole: 0, numerator: 2, denominator: 3 },
  });
  assert.equal(zeroRes.valid, true);
  assert.equal(zeroRes.simplified.label, "0");
  assert.equal(zeroRes.mixed.label, "0");
  assert.equal(zeroRes.decimalLabel, "0");
  assert.equal(zeroRes.percentageLabel, "0%");
}

// Zero denominator & divide-by-zero guards
{
  const badLeftDen = fraction.calculateFraction({
    left: { whole: 0, numerator: 1, denominator: 0 },
    operator: "add",
    right: { whole: 0, numerator: 1, denominator: 2 },
  });
  assert.equal(badLeftDen.valid, false);
  assert.ok(badLeftDen.error && badLeftDen.error.toLowerCase().includes("denominator"));

  const badRightDen = fraction.calculateFraction({
    left: { whole: 0, numerator: 1, denominator: 2 },
    operator: "multiply",
    right: { whole: 0, numerator: 3, denominator: 0 },
  });
  assert.equal(badRightDen.valid, false);
  assert.ok(badRightDen.error && badRightDen.error.toLowerCase().includes("denominator"));

  const divByZero = fraction.calculateFraction({
    left: { whole: 0, numerator: 3, denominator: 4 },
    operator: "divide",
    right: { whole: 0, numerator: 0, denominator: 5 },
  });
  assert.equal(divByZero.valid, false);
  assert.ok(divByZero.error && divByZero.error.toLowerCase().includes("divide by zero"));
}

// 4 Quick Examples + Summary + Reference table
assert.equal(fraction.FRACTION_EXAMPLES.length, 4, "Must include 4 quick fraction examples");
for (const ex of fraction.FRACTION_EXAMPLES) {
  const res = fraction.calculateFraction(ex.input);
  assert.equal(res.valid, true, `Example ${ex.id} must be valid`);
  assert.ok(res.steps.length >= 3, `Example ${ex.id} must emit step-by-step work`);
}
{
  const summary = fraction.formatFractionSummary(
    fraction.calculateFraction(fraction.DEFAULT_FRACTION_INPUT),
  );
  assert.ok(summary.includes("Step-by-Step Solution:"));
  assert.ok(summary.includes("https://randomtopics.app/fraction-calculator"));
  assert.ok(fraction.FRACTION_REFERENCE_TABLE.length >= 10);
}
console.log("PASS fraction-calculator logic: +/−/×/÷, mixed numbers, GCD simplification, negatives, zero & divide-by-zero guards, 4 examples & steps");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/retirement-calculator",
    file: "src/app/retirement-calculator/page.tsx",
    component: "src/components/generators/RetirementCalculatorApp.tsx",
    tableAttr: "data-retirement-reference-table",
    svgAttr: "data-retirement-svg-chart",
    requireDisclaimer: true,
  },
  {
    route: "/fraction-calculator",
    file: "src/app/fraction-calculator/page.tsx",
    component: "src/components/generators/FractionCalculatorApp.tsx",
    tableAttr: "data-fraction-reference-table",
    svgAttr: "data-fraction-svg-visual",
    requireDisclaimer: false,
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
  if (pg.requireDisclaimer) {
    assert.ok(
      src.includes("For informational estimates only — not financial"),
      `${pg.route}: page must include non-financial advice disclaimer`,
    );
  }

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  assert.ok(compSrc.includes(pg.svgAttr), `${pg.route}: must include pure SVG visualization ${pg.svgAttr}`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Mutual cross-links between the two new calculators
assert.ok(
  read("src/app/retirement-calculator/page.tsx").includes('href="/fraction-calculator"'),
  "Retirement Calculator must link to /fraction-calculator",
);
assert.ok(
  read("src/app/fraction-calculator/page.tsx").includes('href="/retirement-calculator"'),
  "Fraction Calculator must link to /retirement-calculator",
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
const savingsSrc = read("src/app/savings-calculator/page.tsx");
const compoundSrc = read("src/app/compound-interest-calculator/page.tsx");
const autoLoanSrc = read("src/app/auto-loan-calculator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const gpaSrc = read("src/app/gpa-calculator/page.tsx");

for (const route of ["/retirement-calculator", "/fraction-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(savingsSrc.includes(`"${route}"`), `savings-calculator missing link to ${route}`);
  assert.ok(compoundSrc.includes(`"${route}"`), `compound-interest-calculator missing link to ${route}`);
  assert.ok(autoLoanSrc.includes(`"${route}"`), `auto-loan-calculator missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(gpaSrc.includes(`"${route}"`), `gpa-calculator missing link to ${route}`);
}

const requiredTargets = [
  "/",
  "/savings-calculator",
  "/compound-interest-calculator",
  "/auto-loan-calculator",
  "/percentage-calculator",
  "/gpa-calculator",
];
for (const pg of PAGES) {
  const src = read(pg.file);
  for (const target of requiredTargets) {
    assert.ok(src.includes(`href="${target}"`), `${pg.route} missing outbound SSR link to ${target}`);
  }
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /retirement-calculator & /fraction-calculator");
