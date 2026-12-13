// Regression test for /mortgage-calculator and /salary-calculator (Item #1419).
// Run: node scripts/finance-calculators-1419-regression.mjs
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

// ── 1. Mortgage (PITI) Calculator pure math & PMI boundary checks ────────────
const mortgage = load("src/lib/generators/mortgageCalculator.ts");

// Median US Home default: $450,000, 20% down ($90k -> $360k loan), 30y @ 6.5%, 1.15% tax, $1,600 ins, $0 HOA
{
  const r = mortgage.calculateMortgage(mortgage.DEFAULT_MORTGAGE_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.loanAmount, 360000);
  assert.equal(r.downPaymentPercent, 20);
  assert.equal(r.ltvPercent, 80);
  assert.equal(r.pmiRequired, false, "Exactly 20% down must not trigger PMI");
  assert.equal(r.monthlyPmi, 0);
  assert.equal(r.pmiDropMonth80Ltv, null);
  approxEqual(r.monthlyPrincipalAndInterest, 2275.44, 0.02, "$360k @ 6.5% 30y P&I");
  approxEqual(r.monthlyPropertyTax, 431.25, 0.01, "1.15% of $450k / 12");
  approxEqual(r.monthlyHomeInsurance, 133.33, 0.01, "$1,600 / 12");
  assert.equal(r.monthlyHoa, 0);
  approxEqual(r.totalMonthlyPayment, 2840.02, 0.03, "Total monthly PITI");
  assert.equal(r.yearlySchedule.length, 30);
  assert.equal(r.monthlySchedule.length, 360);
  assert.equal(r.monthlySchedule[r.monthlySchedule.length - 1].endingBalance, 0);
  approxEqual(
    r.piSharePercent + r.taxSharePercent + r.insuranceSharePercent + r.hoaPmiSharePercent,
    100,
    0.05,
    "PITI shares sum to 100%",
  );
}

// PMI boundary: 19.9% down triggers PMI; 20.0% down disables PMI
{
  const under20 = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    downPaymentDollar: 450000 * 0.199,
  });
  assert.equal(under20.pmiRequired, true, "19.9% down must trigger PMI");
  assert.ok(under20.monthlyPmi > 0, "monthlyPmi must be positive when down < 20%");
  assert.ok(under20.pmiDropMonth80Ltv !== null && under20.pmiDropMonth80Ltv >= 1);

  const exact20 = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    downPaymentDollar: 90000,
  });
  assert.equal(exact20.pmiRequired, false);
  assert.equal(exact20.monthlyPmi, 0);
}

// Starter Home $350k (10% down -> $315k loan, PMI = 315000 * 0.008 / 12 = $210/mo, HOA $75)
{
  const starter = mortgage.MORTGAGE_PRESETS.find((p) => p.id === "starter-350k");
  assert.ok(starter);
  const r = mortgage.calculateMortgage({
    homePrice: starter.homePrice,
    downPaymentDollar: (starter.homePrice * starter.downPaymentPercent) / 100,
    loanTermYears: starter.loanTermYears,
    interestRatePercent: starter.interestRatePercent,
    propertyTaxValue: starter.propertyTaxValue,
    propertyTaxMode: starter.propertyTaxMode,
    annualHomeInsurance: starter.annualHomeInsurance,
    monthlyHoa: starter.monthlyHoa,
  });
  assert.equal(r.loanAmount, 315000);
  assert.equal(r.pmiRequired, true);
  approxEqual(r.monthlyPmi, 210, 0.01, "Starter home PMI = 0.8%/yr of $315k");
  approxEqual(r.monthlyHoaAndPmi, 285, 0.01, "HOA $75 + PMI $210");
  assert.ok(r.pmiDropMonth80Ltv > 60 && r.pmiDropMonth80Ltv < 150);
}

// Property tax $ vs % equivalence
{
  const byPct = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    propertyTaxValue: 1.15,
    propertyTaxMode: "percent",
  });
  const byDollar = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    propertyTaxValue: 5175,
    propertyTaxMode: "dollar",
  });
  assert.equal(byPct.monthlyPropertyTax, byDollar.monthlyPropertyTax);
  assert.equal(byPct.totalMonthlyPayment, byDollar.totalMonthlyPayment);
}

// 0% APR and 100% down payment boundary cases
{
  const zeroApr = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    interestRatePercent: 0,
  });
  assert.equal(zeroApr.monthlyPrincipalAndInterest, 1000);
  assert.equal(zeroApr.totalInterestPaid, 0);

  const allCash = mortgage.calculateMortgage({
    ...mortgage.DEFAULT_MORTGAGE_INPUT,
    downPaymentDollar: 450000,
    monthlyHoa: 100,
  });
  assert.equal(allCash.loanAmount, 0);
  assert.equal(allCash.pmiRequired, false);
  assert.equal(allCash.monthlyPrincipalAndInterest, 0);
  approxEqual(
    allCash.totalMonthlyPayment,
    allCash.monthlyPropertyTax + allCash.monthlyHomeInsurance + 100,
    0.02,
  );
}

// 3 Presets, CSV export, Copy Summary & 15-Yr vs 30-Yr table
assert.deepEqual(
  mortgage.MORTGAGE_PRESETS.map((p) => p.id),
  ["starter-350k", "median-450k", "refi-15yr-400k"],
  "Must include exact 3 mortgage presets",
);
for (const preset of mortgage.MORTGAGE_PRESETS) {
  const res = mortgage.calculateMortgage({
    homePrice: preset.homePrice,
    downPaymentDollar: (preset.homePrice * preset.downPaymentPercent) / 100,
    loanTermYears: preset.loanTermYears,
    interestRatePercent: preset.interestRatePercent,
    propertyTaxValue: preset.propertyTaxValue,
    propertyTaxMode: preset.propertyTaxMode,
    annualHomeInsurance: preset.annualHomeInsurance,
    monthlyHoa: preset.monthlyHoa,
  });
  assert.equal(res.valid, true);
  assert.equal(res.yearlySchedule.length, preset.loanTermYears);
  const csvY = mortgage.buildMortgageAmortizationCsv(res, "yearly").trim().split("\n");
  const csvM = mortgage.buildMortgageAmortizationCsv(res, "monthly").trim().split("\n");
  assert.equal(csvY.length, preset.loanTermYears + 1);
  assert.equal(csvM.length, preset.loanTermYears * 12 + 1);
  assert.ok(csvY[0].startsWith("Year,"));
}
{
  const summary = mortgage.formatMortgageSummary(
    mortgage.calculateMortgage(mortgage.DEFAULT_MORTGAGE_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial or tax advice."));
  assert.ok(summary.includes("https://randomtopics.app/mortgage-calculator"));
  assert.ok(mortgage.MORTGAGE_TERM_COMPARISON_TABLE.length >= 5);
}
console.log("PASS mortgage-calculator logic: PITI breakdown, PMI <20% boundary, $/% tax sync, 0% APR, 3 presets, CSV & summary");

// ── 2. Salary Calculator pure math & 2,080h precision checks ─────────────────
const salary = load("src/lib/generators/salaryCalculator.ts");

// Exact 2,080-hour math: $25/hr -> $200/day, $1,000/wk, $2,000/bi-wk, $2,166.67/semi-mo, $4,333.33/mo, $52,000/yr
{
  const r = salary.calculateSalary({
    amount: 25,
    period: "hourly",
    hoursPerWeek: 40,
    daysPerWeek: 5,
    holidaysPerYear: 0,
    vacationDaysPerYear: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.standardWorkHoursPerYear, 2080);
  assert.equal(r.standardWorkDaysPerYear, 260);
  assert.equal(r.unadjusted.hourly, 25);
  assert.equal(r.unadjusted.daily, 200);
  assert.equal(r.unadjusted.weekly, 1000);
  assert.equal(r.unadjusted.biweekly, 2000);
  approxEqual(r.unadjusted.semimonthly, 2166.67, 0.01);
  approxEqual(r.unadjusted.monthly, 4333.33, 0.01);
  assert.equal(r.unadjusted.annual, 52000);
  assert.deepEqual(r.adjusted, r.unadjusted, "0 time off must keep adjusted === unadjusted");
  assert.equal(r.overtimeRate15x, 37.5);
  assert.equal(r.doubleTimeRate2x, 50);
  assert.equal(r.rows.length, 7);
}

// All 7 input periods produce identical annual $104,000 ($50/hr @ 2,080 hrs)
{
  const cases = [
    ["hourly", 50],
    ["daily", 400],
    ["weekly", 2000],
    ["biweekly", 4000],
    ["semimonthly", 104000 / 24],
    ["monthly", 104000 / 12],
    ["annual", 104000],
  ];
  for (const [period, amount] of cases) {
    const r = salary.calculateSalary({
      amount,
      period,
      hoursPerWeek: 40,
      daysPerWeek: 5,
      holidaysPerYear: 0,
      vacationDaysPerYear: 0,
    });
    approxEqual(r.unadjusted.annual, 104000, 0.02, `period ${period} -> annual`);
    approxEqual(r.unadjusted.hourly, 50, 0.01, `period ${period} -> hourly`);
    approxEqual(r.unadjusted.biweekly, 4000, 0.02, `period ${period} -> biweekly`);
    approxEqual(r.unadjusted.semimonthly, 4333.33, 0.02, `period ${period} -> semimonthly`);
  }
}

// Holiday & Vacation Adjusted: Unpaid vs Paid PTO modes
{
  // Unpaid: $50/hr with 10 holidays + 15 vacation (25 days off -> 235/260 days = 1,880 hrs) -> $94,000/yr
  const unpaid = salary.calculateSalary({
    amount: 50,
    period: "hourly",
    hoursPerWeek: 40,
    daysPerWeek: 5,
    holidaysPerYear: 10,
    vacationDaysPerYear: 15,
    timeOffMode: "unpaid",
  });
  assert.equal(unpaid.totalTimeOffDays, 25);
  assert.equal(unpaid.adjustedWorkDaysPerYear, 235);
  assert.equal(unpaid.adjustedWorkHoursPerYear, 1880);
  approxEqual(unpaid.adjusted.annual, 94000, 0.05, "$50/hr × 1,880 worked hrs = $94,000");
  approxEqual(unpaid.adjusted.monthly, 7833.33, 0.02);
  approxEqual(unpaid.adjusted.biweekly, 3615.38, 0.02);

  // Paid PTO: $75,000/yr with 25 days off -> annual stays $75,000, effective worked hourly rises to $75,000/1880 = $39.89/hr
  const paid = salary.calculateSalary({
    amount: 75000,
    period: "annual",
    hoursPerWeek: 40,
    daysPerWeek: 5,
    holidaysPerYear: 10,
    vacationDaysPerYear: 15,
    timeOffMode: "paid",
  });
  assert.equal(paid.adjusted.annual, 75000);
  approxEqual(paid.unadjusted.hourly, 36.06, 0.01);
  approxEqual(paid.adjusted.hourly, 39.89, 0.01, "Paid PTO raises effective hourly rate");
}

// Custom schedule & Overtime +5 hrs/wk
{
  const ot = salary.calculateSalary({
    amount: 40,
    period: "hourly",
    hoursPerWeek: 40,
    daysPerWeek: 5,
    holidaysPerYear: 0,
    vacationDaysPerYear: 0,
    overtimeHoursPerWeek: 5,
  });
  assert.equal(ot.overtimeRate15x, 60);
  assert.equal(ot.weeklyOvertimePay, 300);
  assert.equal(ot.annualOvertimePay, 15600);
  assert.equal(ot.annualTotalWithOvertime, 98800);
}

// 4 Presets, Breakdown Summary & $15-$100 reference table
assert.deepEqual(
  salary.SALARY_PRESETS.map((p) => p.id),
  ["hourly-25", "hourly-50", "annual-75k", "annual-120k"],
  "Must include exact 4 salary presets",
);
{
  const summary = salary.formatSalaryBreakdownSummary(
    salary.calculateSalary(salary.DEFAULT_SALARY_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial or tax advice."));
  assert.ok(summary.includes("https://randomtopics.app/salary-calculator"));
  assert.ok(summary.includes("Overtime Rate (1.5x FLSA):"));

  const tbl = salary.HOURLY_TO_ANNUAL_REFERENCE_TABLE;
  assert.ok(tbl.length >= 10);
  assert.equal(tbl[0].hourly, "$15.00/hr");
  assert.equal(tbl[0].annual, "$31,200");
  assert.equal(tbl[tbl.length - 1].hourly, "$100.00/hr");
  assert.equal(tbl[tbl.length - 1].annual, "$208,000");
}
console.log("PASS salary-calculator logic: 2,080h precision, 7-period round-trip, unpaid/paid PTO, 1.5x OT, 4 presets & $15-$100 table");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/mortgage-calculator",
    file: "src/app/mortgage-calculator/page.tsx",
    component: "src/components/generators/MortgageCalculatorApp.tsx",
    tableAttr: "data-mortgage-comparison-table",
    svgAttr: "data-mortgage-svg-bar",
  },
  {
    route: "/salary-calculator",
    file: "src/app/salary-calculator/page.tsx",
    component: "src/components/generators/SalaryCalculatorApp.tsx",
    tableAttr: "data-salary-reference-table",
    svgAttr: "data-salary-svg-bar",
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
  assert.ok(
    src.includes("For informational estimates only — not financial or tax advice"),
    `${pg.route}: page must include financial & tax disclaimer`,
  );

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  assert.ok(compSrc.includes(pg.svgAttr), `${pg.route}: must include pure SVG visualization ${pg.svgAttr}`);
  assert.ok(
    compSrc.includes("MORTGAGE_DISCLAIMER") || compSrc.includes("SALARY_DISCLAIMER"),
    `${pg.route}: component must display disclaimer`,
  );
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Mutual cross-links & preservation of existing finance page titles
assert.ok(read("src/app/mortgage-calculator/page.tsx").includes('href="/salary-calculator"'));
assert.ok(read("src/app/salary-calculator/page.tsx").includes('href="/mortgage-calculator"'));
assert.ok(
  read("src/app/loan-calculator/page.tsx").includes(
    'const TITLE = "Loan Calculator — Payment, Extra Payoff & Amortization";',
  ),
  "Existing /loan-calculator TITLE must stay untouched",
);
assert.ok(
  read("src/app/compound-interest-calculator/page.tsx").includes(
    'const TITLE = "Compound Interest Calculator — Growth, Investing & CSV";',
  ),
  "Existing /compound-interest-calculator TITLE must stay untouched",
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
const loanSrc = read("src/app/loan-calculator/page.tsx");
const ciSrc = read("src/app/compound-interest-calculator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const tipSrc = read("src/app/tip-calculator/page.tsx");

for (const route of ["/mortgage-calculator", "/salary-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(loanSrc.includes(`"${route}"`), `loan-calculator missing link to ${route}`);
  assert.ok(ciSrc.includes(`"${route}"`), `compound-interest-calculator missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(tipSrc.includes(`"${route}"`), `tip-calculator missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /mortgage-calculator & /salary-calculator");
