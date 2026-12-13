// Regression test for /compound-interest-calculator and /loan-calculator (Item #1415).
// Run: node scripts/finance-calculators-1415-regression.mjs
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

// ── 1. Compound Interest Calculator pure math checks ─────────────────────────
const ci = load("src/lib/generators/compoundInterestCalculator.ts");

// Classic lump sum: $10,000 @ 8% monthly for 10 years = $22,196.40
{
  const r = ci.calculateCompoundInterest({
    initialInvestment: 10000,
    monthlyContribution: 0,
    annualRatePercent: 8,
    years: 10,
    compounding: "monthly",
  });
  assert.equal(r.valid, true);
  approxEqual(r.endingBalance, 22196.4, 0.05, "$10k @ 8% monthly 10y");
  assert.equal(r.totalContributions, 10000);
  approxEqual(r.totalInterest, 12196.4, 0.05);
  assert.equal(r.ruleOf72Years, 9);
  assert.equal(r.schedule.length, 10);
}

// Default with monthly contributions: $10,000 + $500/mo @ 7% monthly for 20 years
{
  const r = ci.calculateCompoundInterest(ci.DEFAULT_COMPOUND_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.totalContributions, 130000);
  approxEqual(r.endingBalance, 300850.72, 0.1, "$10k + $500/mo @ 7% monthly 20y");
  approxEqual(r.totalInterest, 170850.72, 0.1);
  approxEqual(r.ruleOf72Years, 10.29, 0.02, "Rule of 72 at 7%");
  assert.ok(r.interestSharePercent > 55 && r.interestSharePercent < 58);

  // Schedule invariants
  assert.equal(r.schedule.length, 20);
  for (let i = 0; i < r.schedule.length; i += 1) {
    const row = r.schedule[i];
    assert.equal(row.year, i + 1);
    approxEqual(
      row.totalContributions + row.totalInterest,
      row.endingBalance,
      0.05,
      `Year ${row.year} balance identity`,
    );
    if (i > 0) {
      assert.ok(row.endingBalance > r.schedule[i - 1].endingBalance);
    }
  }
}

// Compounding frequency ordering: Daily > Monthly > Quarterly > Annually
{
  const base = {
    initialInvestment: 25000,
    monthlyContribution: 250,
    annualRatePercent: 6,
    years: 15,
  };
  const daily = ci.calculateCompoundInterest({ ...base, compounding: "daily" });
  const monthly = ci.calculateCompoundInterest({ ...base, compounding: "monthly" });
  const quarterly = ci.calculateCompoundInterest({ ...base, compounding: "quarterly" });
  const annually = ci.calculateCompoundInterest({ ...base, compounding: "annually" });
  assert.ok(daily.endingBalance > monthly.endingBalance, "Daily > Monthly");
  assert.ok(monthly.endingBalance > quarterly.endingBalance, "Monthly > Quarterly");
  assert.ok(quarterly.endingBalance > annually.endingBalance, "Quarterly > Annually");
}

// 0% interest boundary case
{
  const zero = ci.calculateCompoundInterest({
    initialInvestment: 10000,
    monthlyContribution: 500,
    annualRatePercent: 0,
    years: 10,
    compounding: "monthly",
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.totalContributions, 70000);
  assert.equal(zero.totalInterest, 0);
  assert.equal(zero.endingBalance, 70000);
  assert.equal(zero.ruleOf72Years, null);
  assert.equal(zero.exactDoublingYears, null);
  assert.equal(zero.effectiveAnnualRatePercent, 0);
}

// Zero principal + positive monthly contribution is valid; both zero is invalid
{
  const monthlyOnly = ci.calculateCompoundInterest({
    initialInvestment: 0,
    monthlyContribution: 250,
    annualRatePercent: 5,
    years: 5,
    compounding: "monthly",
  });
  assert.equal(monthlyOnly.valid, true);
  assert.equal(monthlyOnly.totalContributions, 15000);
  assert.ok(monthlyOnly.totalInterest > 1500);

  const empty = ci.calculateCompoundInterest({
    initialInvestment: 0,
    monthlyContribution: 0,
    annualRatePercent: 7,
    years: 10,
    compounding: "monthly",
  });
  assert.equal(empty.valid, false);
  assert.equal(empty.endingBalance, 0);
}

// 3 Scenario presets + CSV & Summary
assert.deepEqual(
  ci.COMPOUND_PRESETS.map((p) => p.id),
  ["401k-30y", "hysa-5y", "college-18y"],
  "Must include exact 3 compound presets",
);
for (const preset of ci.COMPOUND_PRESETS) {
  const res = ci.calculateCompoundInterest(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.endingBalance > res.totalContributions);
  const csv = ci.buildCompoundInterestCsv(res);
  const lines = csv.trim().split("\n");
  assert.equal(lines.length, preset.input.years + 1, `CSV row count for ${preset.id}`);
  assert.ok(lines[0].startsWith("Year,"));
}
{
  const summary = ci.formatCompoundInterestSummary(
    ci.calculateCompoundInterest(ci.DEFAULT_COMPOUND_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial advice."));
  assert.ok(summary.includes("https://randomtopics.app/compound-interest-calculator"));
  assert.ok(ci.RULE_OF_72_TABLE.length >= 8);
}
console.log("PASS compound-interest logic: lump sum, DCA, frequency ordering, 0% edge case, 3 presets, CSV & summary");

// ── 2. Loan Calculator pure math checks ──────────────────────────────────────
const loan = load("src/lib/generators/loanCalculator.ts");

// Classic 30-year mortgage: $300,000 @ 6.5% for 30 years
{
  const r = loan.calculateLoan(loan.DEFAULT_LOAN_INPUT);
  assert.equal(r.valid, true);
  approxEqual(r.monthlyPayment, 1896.2, 0.02, "$300k @ 6.5% 30y monthly payment");
  approxEqual(r.totalInterestPaid, 382633.47, 1.5, "$300k @ 6.5% 30y total interest");
  approxEqual(r.totalCost, 682633.47, 1.5, "$300k @ 6.5% 30y total cost");
  assert.equal(r.monthsToPayoff, 360);
  assert.equal(r.monthlySchedule.length, 360);
  assert.equal(r.yearlySchedule.length, 30);
  assert.equal(r.monthlySchedule[r.monthlySchedule.length - 1].endingBalance, 0);
  assert.equal(r.interestSaved, 0);
  assert.equal(r.monthsSaved, 0);
}

// Extra monthly payment acceleration: +$200/mo on $300k @ 6.5% 30y
{
  const r = loan.calculateLoan({
    loanAmount: 300000,
    annualRatePercent: 6.5,
    termValue: 30,
    termUnit: "years",
    extraMonthlyPayment: 200,
  });
  assert.equal(r.valid, true);
  approxEqual(r.monthlyPayment, 1896.2, 0.02);
  // Closed-form exact months: ceil(-ln(1 - P*i / (M+200)) / ln(1+i)) = ceil(276.30) = 277
  assert.equal(r.monthsToPayoff, 277, "+$200/mo should pay off in 277 months");
  assert.equal(r.monthsSaved, 83, "+$200/mo should shave off 83 months");
  approxEqual(r.interestSaved, 103448.8, 2.0, "+$200/mo interest saved");
  assert.equal(r.monthlySchedule[r.monthlySchedule.length - 1].endingBalance, 0);
}

// 0% APR boundary case (with and without extra payment)
{
  const zero = loan.calculateLoan({
    loanAmount: 12000,
    annualRatePercent: 0,
    termValue: 12,
    termUnit: "months",
    extraMonthlyPayment: 0,
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.monthlyPayment, 1000);
  assert.equal(zero.totalInterestPaid, 0);
  assert.equal(zero.totalCost, 12000);
  assert.equal(zero.monthsToPayoff, 12);
  assert.equal(zero.principalSharePercent, 100);
  assert.equal(zero.interestSharePercent, 0);

  const zeroExtra = loan.calculateLoan({
    loanAmount: 12000,
    annualRatePercent: 0,
    termValue: 12,
    termUnit: "months",
    extraMonthlyPayment: 500,
  });
  assert.equal(zeroExtra.valid, true);
  assert.equal(zeroExtra.monthsToPayoff, 8);
  assert.equal(zeroExtra.monthsSaved, 4);
  assert.equal(zeroExtra.interestSaved, 0);
  assert.equal(zeroExtra.totalCost, 12000);
  assert.equal(zeroExtra.monthlySchedule[zeroExtra.monthlySchedule.length - 1].endingBalance, 0);
}

// Years vs Months term equivalence
{
  const byYears = loan.calculateLoan({
    loanAmount: 28000,
    annualRatePercent: 6.2,
    termValue: 3,
    termUnit: "years",
    extraMonthlyPayment: 0,
  });
  const byMonths = loan.calculateLoan({
    loanAmount: 28000,
    annualRatePercent: 6.2,
    termValue: 36,
    termUnit: "months",
    extraMonthlyPayment: 0,
  });
  assert.equal(byYears.monthlyPayment, byMonths.monthlyPayment);
  assert.equal(byYears.totalInterestPaid, byMonths.totalInterestPaid);
  assert.equal(byYears.monthsToPayoff, 36);
}

// 4 Loan presets + CSV & Summary
assert.deepEqual(
  loan.LOAN_PRESETS.map((p) => p.id),
  ["3yr-auto", "5yr-personal", "15yr-mortgage", "30yr-mortgage"],
  "Must include exact 4 loan presets",
);
for (const preset of loan.LOAN_PRESETS) {
  const res = loan.calculateLoan({
    loanAmount: preset.loanAmount,
    annualRatePercent: preset.annualRatePercent,
    termValue: preset.termValue,
    termUnit: preset.termUnit,
    extraMonthlyPayment: 0,
  });
  assert.equal(res.valid, true);
  assert.ok(res.monthlyPayment > 0);
  const yearlyCsv = loan.buildLoanAmortizationCsv(res, "yearly").trim().split("\n");
  const monthlyCsv = loan.buildLoanAmortizationCsv(res, "monthly").trim().split("\n");
  assert.equal(yearlyCsv.length, res.yearlySchedule.length + 1);
  assert.equal(monthlyCsv.length, res.monthlySchedule.length + 1);
}
{
  const summary = loan.formatLoanSummary(
    loan.calculateLoan({ ...loan.DEFAULT_LOAN_INPUT, extraMonthlyPayment: 250 }),
  );
  assert.ok(summary.includes("Interest Saved:"));
  assert.ok(summary.includes("For informational estimates only — not financial advice."));
  assert.ok(summary.includes("https://randomtopics.app/loan-calculator"));
  assert.ok(loan.LOAN_RATE_REFERENCE_TABLE.length >= 7);
}
console.log("PASS loan-calculator logic: 30y mortgage, extra payment savings, 0% APR, years/months equivalence, 4 presets, CSV & summary");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/compound-interest-calculator",
    file: "src/app/compound-interest-calculator/page.tsx",
    component: "src/components/generators/CompoundInterestCalculatorApp.tsx",
    tableAttr: "data-rule-of-72-table",
    svgAttr: "data-compound-svg-chart",
  },
  {
    route: "/loan-calculator",
    file: "src/app/loan-calculator/page.tsx",
    component: "src/components/generators/LoanCalculatorApp.tsx",
    tableAttr: "data-loan-rate-table",
    svgAttr: "data-loan-svg-bar",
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
    src.includes("For informational estimates only — not financial advice"),
    `${pg.route}: page must include financial disclaimer`,
  );

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  assert.ok(compSrc.includes(pg.svgAttr), `${pg.route}: must include pure SVG visualization ${pg.svgAttr}`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Mutual cross-links between the two new financial calculators
assert.ok(
  read("src/app/compound-interest-calculator/page.tsx").includes('href="/loan-calculator"'),
  "Compound Interest Calculator must link to /loan-calculator",
);
assert.ok(
  read("src/app/loan-calculator/page.tsx").includes('href="/compound-interest-calculator"'),
  "Loan Calculator must link to /compound-interest-calculator",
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
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const tipSrc = read("src/app/tip-calculator/page.tsx");
const ageSrc = read("src/app/age-calculator/page.tsx");
const bmiSrc = read("src/app/bmi-calculator/page.tsx");

for (const route of ["/compound-interest-calculator", "/loan-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(tipSrc.includes(`"${route}"`), `tip-calculator missing link to ${route}`);
  assert.ok(ageSrc.includes(`"${route}"`), `age-calculator missing link to ${route}`);
  assert.ok(bmiSrc.includes(`"${route}"`), `bmi-calculator missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /compound-interest-calculator & /loan-calculator");
