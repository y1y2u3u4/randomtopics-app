// Regression test for /auto-loan-calculator and /savings-calculator (Item #1448).
// Run: node scripts/auto-loan-savings-calc-1448-regression.mjs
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

// ── 1. Auto Loan Calculator pure math checks ─────────────────────────────────
const autoLoan = load("src/lib/generators/autoLoanCalculator.ts");

// Default New SUV: $38,000, $5,000 down, $0 trade-in, 7% tax financed, 60m @ 6.49% APR
{
  const r = autoLoan.calculateAutoLoan(autoLoan.DEFAULT_AUTO_LOAN_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.taxableAmount, 38000);
  assert.equal(r.salesTaxAmount, 2660);
  assert.equal(r.tradeInTaxSavings, 0);
  assert.equal(r.totalLoanAmount, 35660);
  assert.equal(r.upfrontCashDue, 5000);
  // Closed-form: P=35660, i=0.0649/12, n=60 -> $697.57/mo
  approxEqual(r.monthlyPayment, 697.57, 0.05, "New SUV 60m monthly payment");
  approxEqual(r.totalInterestPaid, 6194.2, 1.0, "New SUV 60m total interest");
  approxEqual(
    r.totalCostOfCar,
    r.vehiclePrice + r.salesTaxAmount + r.totalInterestPaid,
    0.05,
    "Total cost of car identity",
  );
  assert.equal(r.yearlySchedule.length, 5);
  assert.equal(r.yearlySchedule[r.yearlySchedule.length - 1].endingBalance, 0);

  // 48/60/72-month comparison ordering
  assert.deepEqual(
    r.termComparison.map((row) => row.termMonths),
    [48, 60, 72],
  );
  const [c48, c60, c72] = r.termComparison;
  assert.ok(c48.monthlyPayment > c60.monthlyPayment && c60.monthlyPayment > c72.monthlyPayment);
  assert.ok(c48.totalInterestPaid < c60.totalInterestPaid && c60.totalInterestPaid < c72.totalInterestPaid);
  assert.equal(c48.interestVs48Months, 0);
  assert.ok(c72.interestVs48Months > c60.interestVs48Months);
}

// Trade-in sales tax credit & Roll-into-loan vs Pay-upfront comparison
{
  const financed = autoLoan.calculateAutoLoan({
    vehiclePrice: 45000,
    downPayment: 4000,
    tradeInValue: 8000,
    salesTaxRatePercent: 6.5,
    financeSalesTax: true,
    termMonths: 60,
    aprPercent: 5.49,
  });
  assert.equal(financed.valid, true);
  // Standard US trade-in credit: taxable = $45,000 - $8,000 = $37,000
  assert.equal(financed.taxableAmount, 37000);
  assert.equal(financed.salesTaxAmount, 2405);
  assert.equal(financed.tradeInTaxSavings, 520);
  assert.equal(financed.totalLoanAmount, 35405);
  assert.equal(financed.upfrontCashDue, 4000);

  const upfront = autoLoan.calculateAutoLoan({
    vehiclePrice: 45000,
    downPayment: 4000,
    tradeInValue: 8000,
    salesTaxRatePercent: 6.5,
    financeSalesTax: false,
    termMonths: 60,
    aprPercent: 5.49,
  });
  assert.equal(upfront.valid, true);
  assert.equal(upfront.salesTaxAmount, 2405);
  assert.equal(upfront.totalLoanAmount, 33000);
  assert.equal(upfront.upfrontCashDue, 6405);
  assert.ok(upfront.monthlyPayment < financed.monthlyPayment, "Paying tax upfront reduces monthly payment");
  assert.ok(upfront.totalInterestPaid < financed.totalInterestPaid, "Paying tax upfront reduces total interest");
  assert.ok(upfront.totalCostOfCar < financed.totalCostOfCar, "Paying tax upfront reduces total cost of car");
}

// 0% APR boundary case
{
  const zeroApr = autoLoan.calculateAutoLoan({
    vehiclePrice: 30000,
    downPayment: 6000,
    tradeInValue: 0,
    salesTaxRatePercent: 0,
    financeSalesTax: true,
    termMonths: 60,
    aprPercent: 0,
  });
  assert.equal(zeroApr.valid, true);
  assert.equal(zeroApr.totalLoanAmount, 24000);
  assert.equal(zeroApr.monthlyPayment, 400);
  assert.equal(zeroApr.totalInterestPaid, 0);
  assert.equal(zeroApr.totalCostOfCar, 30000);
  assert.equal(zeroApr.principalSharePercent, 100);
  assert.equal(zeroApr.interestSharePercent, 0);
  assert.equal(zeroApr.yearlySchedule.length, 5);
  assert.equal(zeroApr.yearlySchedule[4].endingBalance, 0);
  for (const cmp of zeroApr.termComparison) {
    assert.equal(cmp.totalInterestPaid, 0);
  }
}

// Trade-in exceeds vehicle price (taxableAmount floors at 0; loan floors at 0)
{
  const covered = autoLoan.calculateAutoLoan({
    vehiclePrice: 20000,
    downPayment: 5000,
    tradeInValue: 22000,
    salesTaxRatePercent: 8,
    financeSalesTax: true,
    termMonths: 48,
    aprPercent: 6,
  });
  assert.equal(covered.valid, true);
  assert.equal(covered.taxableAmount, 0);
  assert.equal(covered.salesTaxAmount, 0);
  assert.equal(covered.totalLoanAmount, 0);
  assert.equal(covered.monthlyPayment, 0);
  assert.equal(covered.totalInterestPaid, 0);
}

// 3 Quick Presets + CSV + Summary + Reference table
assert.deepEqual(
  autoLoan.AUTO_LOAN_PRESETS.map((p) => p.id),
  ["new-suv", "used-sedan", "ev-trade-in"],
  "Must include exact 3 auto loan presets",
);
for (const preset of autoLoan.AUTO_LOAN_PRESETS) {
  const res = autoLoan.calculateAutoLoan(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.monthlyPayment > 0);
  const csv = autoLoan.buildAutoLoanCsv(res).trim().split("\n");
  assert.equal(csv.length, res.yearlySchedule.length + 1);
  assert.ok(csv[0].startsWith("Year,"));
}
{
  const summary = autoLoan.formatAutoLoanSummary(
    autoLoan.calculateAutoLoan(autoLoan.DEFAULT_AUTO_LOAN_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial or tax advice."));
  assert.ok(summary.includes("https://randomtopics.app/auto-loan-calculator"));
  assert.ok(autoLoan.AUTO_LOAN_REFERENCE_TABLE.length >= 7);
}
console.log("PASS auto-loan logic: trade-in tax credit, roll-in vs upfront tax, 0% APR, 48/60/72 comparison, 3 presets, CSV & summary");

// ── 2. Savings Calculator pure math checks ───────────────────────────────────
const savings = load("src/lib/generators/savingsCalculator.ts");

// Exact closed-form formula across all 4 compounding frequencies: $10,000 @ 5% for 10 years, $0 monthly
{
  const base = {
    initialDeposit: 10000,
    monthlyContribution: 0,
    annualRatePercent: 5,
    years: 10,
  };
  const daily = savings.calculateSavings({ ...base, compounding: "daily" });
  const monthly = savings.calculateSavings({ ...base, compounding: "monthly" });
  const quarterly = savings.calculateSavings({ ...base, compounding: "quarterly" });
  const annually = savings.calculateSavings({ ...base, compounding: "annually" });

  // Exact analytical values: P * (1 + r/n)^(n*t)
  approxEqual(daily.finalBalance, 10000 * Math.pow(1 + 0.05 / 365, 3650), 0.05, "Daily compounding exact");
  approxEqual(monthly.finalBalance, 10000 * Math.pow(1 + 0.05 / 12, 120), 0.05, "Monthly compounding exact");
  approxEqual(quarterly.finalBalance, 10000 * Math.pow(1 + 0.05 / 4, 40), 0.05, "Quarterly compounding exact");
  approxEqual(annually.finalBalance, 10000 * Math.pow(1 + 0.05, 10), 0.05, "Annual compounding exact");

  assert.ok(daily.finalBalance > monthly.finalBalance, "Daily > Monthly");
  assert.ok(monthly.finalBalance > quarterly.finalBalance, "Monthly > Quarterly");
  assert.ok(quarterly.finalBalance > annually.finalBalance, "Quarterly > Annually");
  assert.ok(daily.effectiveApyPercent >= monthly.effectiveApyPercent);
  assert.ok(monthly.effectiveApyPercent > quarterly.effectiveApyPercent);
  assert.ok(quarterly.effectiveApyPercent > annually.effectiveApyPercent);
}

// Monthly deposits + compounding ordering & schedule invariants
{
  const base = {
    initialDeposit: 10000,
    monthlyContribution: 500,
    annualRatePercent: 4.5,
    years: 10,
  };
  const daily = savings.calculateSavings({ ...base, compounding: "daily" });
  const monthly = savings.calculateSavings({ ...base, compounding: "monthly" });
  const quarterly = savings.calculateSavings({ ...base, compounding: "quarterly" });
  const annually = savings.calculateSavings({ ...base, compounding: "annually" });

  assert.ok(daily.finalBalance > monthly.finalBalance);
  assert.ok(monthly.finalBalance > quarterly.finalBalance);
  assert.ok(quarterly.finalBalance > annually.finalBalance);
  assert.equal(monthly.totalPrincipal, 70000);
  assert.equal(monthly.schedule.length, 10);

  for (let i = 0; i < monthly.schedule.length; i += 1) {
    const row = monthly.schedule[i];
    assert.equal(row.year, i + 1);
    approxEqual(
      row.totalPrincipal + row.totalInterest,
      row.endingBalance,
      0.05,
      `Year ${row.year} savings identity`,
    );
    if (i > 0) {
      assert.ok(row.endingBalance > monthly.schedule[i - 1].endingBalance);
    }
  }
}

// 0% APY boundary case & 1–40 year clamp
{
  const zero = savings.calculateSavings({
    initialDeposit: 5000,
    monthlyContribution: 250,
    annualRatePercent: 0,
    years: 8,
    compounding: "monthly",
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.totalPrincipal, 29000);
  assert.equal(zero.totalInterestEarned, 0);
  assert.equal(zero.finalBalance, 29000);
  assert.equal(zero.effectiveApyPercent, 0);

  const clamped = savings.calculateSavings({
    initialDeposit: 1000,
    monthlyContribution: 100,
    annualRatePercent: 4,
    years: 99,
    compounding: "monthly",
  });
  assert.equal(clamped.years, 40, "Time period must clamp at 40 years");
  assert.equal(clamped.schedule.length, 40);
}

// 3 Quick Presets + CSV + Summary + Reference table
assert.deepEqual(
  savings.SAVINGS_PRESETS.map((p) => p.id),
  ["emergency-fund", "house-down-payment", "college-long-term"],
  "Must include exact 3 savings presets",
);
for (const preset of savings.SAVINGS_PRESETS) {
  const res = savings.calculateSavings(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.finalBalance > res.totalPrincipal);
  const csv = savings.buildSavingsCsv(res).trim().split("\n");
  assert.equal(csv.length, preset.input.years + 1);
  assert.ok(csv[0].startsWith("Year,"));
}
{
  const summary = savings.formatSavingsSummary(
    savings.calculateSavings(savings.DEFAULT_SAVINGS_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial advice."));
  assert.ok(summary.includes("https://randomtopics.app/savings-calculator"));
  assert.ok(savings.SAVINGS_APY_REFERENCE_TABLE.length >= 6);
}
console.log("PASS savings-calculator logic: all 4 compounding frequencies exact, 0% APY, 40y clamp, 3 presets, CSV & summary");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/auto-loan-calculator",
    file: "src/app/auto-loan-calculator/page.tsx",
    component: "src/components/generators/AutoLoanCalculatorApp.tsx",
    tableAttr: "data-auto-loan-reference-table",
    svgAttr: "data-auto-loan-svg-bar",
  },
  {
    route: "/savings-calculator",
    file: "src/app/savings-calculator/page.tsx",
    component: "src/components/generators/SavingsCalculatorApp.tsx",
    tableAttr: "data-savings-apy-table",
    svgAttr: "data-savings-svg-chart",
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
  assert.ok(
    src.includes("For informational estimates only — not financial"),
    `${pg.route}: page must include non-financial advice disclaimer`,
  );

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  assert.ok(compSrc.includes(pg.svgAttr), `${pg.route}: must include pure SVG visualization ${pg.svgAttr}`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Mutual cross-links between the two new calculators
assert.ok(
  read("src/app/auto-loan-calculator/page.tsx").includes('href="/savings-calculator"'),
  "Auto Loan Calculator must link to /savings-calculator",
);
assert.ok(
  read("src/app/savings-calculator/page.tsx").includes('href="/auto-loan-calculator"'),
  "Savings Calculator must link to /auto-loan-calculator",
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
const mortgageSrc = read("src/app/mortgage-calculator/page.tsx");
const compoundSrc = read("src/app/compound-interest-calculator/page.tsx");
const salarySrc = read("src/app/salary-calculator/page.tsx");
const salesTaxSrc = read("src/app/sales-tax-calculator/page.tsx");

for (const route of ["/auto-loan-calculator", "/savings-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(loanSrc.includes(`"${route}"`), `loan-calculator missing link to ${route}`);
  assert.ok(mortgageSrc.includes(`"${route}"`), `mortgage-calculator missing link to ${route}`);
  assert.ok(compoundSrc.includes(`"${route}"`), `compound-interest-calculator missing link to ${route}`);
  assert.ok(salarySrc.includes(`"${route}"`), `salary-calculator missing link to ${route}`);
  assert.ok(salesTaxSrc.includes(`"${route}"`), `sales-tax-calculator missing link to ${route}`);
}

// Verify outbound links from both new pages back to all 6 required finance/hub pages
const requiredTargets = [
  "/",
  "/loan-calculator",
  "/mortgage-calculator",
  "/compound-interest-calculator",
  "/salary-calculator",
  "/sales-tax-calculator",
];
for (const pg of PAGES) {
  const src = read(pg.file);
  for (const target of requiredTargets) {
    assert.ok(src.includes(`href="${target}"`), `${pg.route} missing outbound SSR link to ${target}`);
  }
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /auto-loan-calculator & /savings-calculator");
