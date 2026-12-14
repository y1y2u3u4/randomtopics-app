// Regression test for /student-loan-calculator & /salary-to-hourly-calculator (Item #1497).
// Run: node scripts/student-loan-salary-calc-1497-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.05, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. Student Loan Calculator pure math checks ──────────────────────────────
const sl = load("src/lib/generators/studentLoanCalculator.ts");

// Default: Undergrad $37,000 @ 6.53% APR, 10 years, $0 extra
{
  const r = sl.calculateStudentLoan(sl.DEFAULT_STUDENT_LOAN_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.standardMonths, 120);
  assert.equal(r.actualMonths, 120);
  assert.equal(r.monthsSaved, 0);
  assert.equal(r.interestSaved, 0);

  const rm = 0.0653 / 12;
  const expectedPmt =
    (37000 * (rm * Math.pow(1 + rm, 120))) / (Math.pow(1 + rm, 120) - 1);
  approxEqual(r.monthlyPayment, expectedPmt, 0.02, "Default Undergrad $37k monthly payment");
  approxEqual(r.totalPaid, r.loanAmount + r.totalInterest, 0.25, "Total paid = principal + interest");
  assert.equal(r.yearlySchedule.length, 10);
  assert.equal(r.monthlySchedule.length, 120);
  assert.equal(r.monthlySchedule[119].endingBalance, 0, "Final month balance must reach $0");
  assert.equal(r.balanceCurve.length, 11, "Balance curve Year 0..10");
  assert.equal(r.balanceCurve[0].balance, 37000);
  assert.equal(r.balanceCurve[10].balance, 0);
  assert.equal(r.balanceCurve[10].cumulativePrincipal, 37000);
}

// Extra monthly payment (+$100/mo on $37k @ 6.53% 10 yr)
{
  const r = sl.calculateStudentLoan({
    loanAmount: 37000,
    annualRatePercent: 6.53,
    termYears: 10,
    extraMonthlyPayment: 100,
  });
  assert.equal(r.valid, true);
  assert.ok(r.actualMonths < 100, `Expected <100 mos with +$100/mo, got ${r.actualMonths}`);
  assert.ok(r.monthsSaved >= 24, `Expected >=24 months saved, got ${r.monthsSaved}`);
  assert.ok(r.interestSaved >= 3000, `Expected >=$3,000 interest saved, got ${r.interestSaved}`);
  assert.ok(r.totalInterest < r.standardTotalInterest);
  assert.equal(r.monthlySchedule[r.monthlySchedule.length - 1].endingBalance, 0);
}

// 0% APR edge case
{
  const zero = sl.calculateStudentLoan({
    loanAmount: 24000,
    annualRatePercent: 0,
    termYears: 10,
    extraMonthlyPayment: 0,
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.monthlyPayment, 200);
  assert.equal(zero.totalInterest, 0);
  assert.equal(zero.totalPaid, 24000);
  assert.equal(zero.actualMonths, 120);
}

// Boundary validation (term < 5, term > 30, loan <= 0)
{
  assert.equal(
    sl.calculateStudentLoan({ loanAmount: 0, annualRatePercent: 5, termYears: 10, extraMonthlyPayment: 0 }).valid,
    false,
  );
  assert.equal(
    sl.calculateStudentLoan({ loanAmount: 10000, annualRatePercent: 5, termYears: 4, extraMonthlyPayment: 0 }).valid,
    false,
  );
  assert.equal(
    sl.calculateStudentLoan({ loanAmount: 10000, annualRatePercent: 5, termYears: 31, extraMonthlyPayment: 0 }).valid,
    false,
  );
  assert.equal(
    sl.calculateStudentLoan({ loanAmount: 10000, annualRatePercent: 5, termYears: 5, extraMonthlyPayment: 0 }).valid,
    true,
  );
  assert.equal(
    sl.calculateStudentLoan({ loanAmount: 10000, annualRatePercent: 5, termYears: 30, extraMonthlyPayment: 0 }).valid,
    true,
  );
}

// 3 US Presets + CSV (Yearly & Monthly) + Summary + Reference Table
assert.deepEqual(
  sl.STUDENT_LOAN_PRESETS.map((p) => p.id),
  ["undergrad-37k", "grad-school-75k", "refinance-4-8"],
  "Must include exact 3 US student loan presets",
);
for (const preset of sl.STUDENT_LOAN_PRESETS) {
  const res = sl.calculateStudentLoan(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  const yearlyCsv = sl.buildStudentLoanCsv(res, "yearly").trim().split("\n");
  assert.equal(yearlyCsv.length, res.yearlySchedule.length + 1);
  assert.ok(yearlyCsv[0].startsWith("Year,Yearly Payment ($)"));
  const monthlyCsv = sl.buildStudentLoanCsv(res, "monthly").trim().split("\n");
  assert.equal(monthlyCsv.length, res.monthlySchedule.length + 1);
  assert.ok(monthlyCsv[0].startsWith("Month,Year,Total Payment ($)"));
}
{
  const summary = sl.formatStudentLoanSummary(
    sl.calculateStudentLoan(sl.STUDENT_LOAN_PRESETS[1].input),
  );
  assert.ok(summary.includes("Interest Saved:"));
  assert.ok(summary.includes("For informational estimates only"));
  assert.ok(summary.includes("https://randomtopics.app/student-loan-calculator"));
  assert.ok(sl.STUDENT_LOAN_REFERENCE_TABLE.length >= 6);
}
console.log("PASS student-loan-calculator logic: amortization, extra payoff savings, 0% APR, 5–30y bounds, 3 presets, CSV & summary");

// ── 2. Salary to Hourly Calculator pure math checks ──────────────────────────
const sth = load("src/lib/generators/salaryToHourlyCalculator.ts");

// Default: $85,000/yr at 40h/wk x 52 wks (2,080 hrs)
{
  const r = sth.calculateSalaryToHourly(sth.DEFAULT_SALARY_TO_HOURLY_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.totalWorkingHoursPerYear, 2080);
  assert.equal(r.unpaidWeeksOff, 0);
  approxEqual(r.base.hourly, 40.87, 0.01, "$85k hourly");
  approxEqual(r.base.daily, 326.92, 0.02, "$85k daily");
  approxEqual(r.base.weekly, 1634.62, 0.02, "$85k weekly");
  approxEqual(r.base.biweekly, 3269.23, 0.02, "$85k biweekly");
  approxEqual(r.base.semiMonthly, 3541.67, 0.02, "$85k semi-monthly");
  approxEqual(r.base.monthly, 7083.33, 0.02, "$85k monthly");
  assert.equal(r.base.annual, 85000);
  approxEqual(r.overtimeRate15x, 61.3, 0.02, "$85k 1.5x OT rate");
  approxEqual(r.doubleTimeRate20x, 81.73, 0.02, "$85k 2.0x DT rate");
}

// Reverse direction: Hourly -> Annual + Unpaid Vacation Weeks Deduction
{
  const full = sth.calculateSalaryToHourly({
    direction: "hourly-to-annual",
    annualSalary: 0,
    hourlyWage: 40,
    hoursPerWeek: 40,
    weeksPerYear: 52,
    daysPerWeek: 5,
    includeOvertime: false,
    overtimeHoursPerWeek: 0,
  });
  assert.equal(full.valid, true);
  assert.equal(full.base.annual, 83200);
  assert.equal(full.base.weekly, 1600);
  assert.equal(full.base.daily, 320);

  const unpaid = sth.calculateSalaryToHourly({
    direction: "hourly-to-annual",
    annualSalary: 0,
    hourlyWage: 40,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    includeOvertime: false,
    overtimeHoursPerWeek: 0,
  });
  assert.equal(unpaid.valid, true);
  assert.equal(unpaid.unpaidWeeksOff, 2);
  assert.equal(unpaid.totalWorkingHoursPerYear, 2000);
  assert.equal(unpaid.base.annual, 80000);
  assert.equal(unpaid.unpaidWeeksAnnualDelta, -3200);
}

// Annual-to-hourly with unpaid weeks off raises effective hourly rate
{
  const eff = sth.calculateSalaryToHourly({
    direction: "annual-to-hourly",
    annualSalary: 85000,
    hourlyWage: 0,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    includeOvertime: false,
    overtimeHoursPerWeek: 0,
  });
  assert.equal(eff.valid, true);
  assert.equal(eff.base.hourly, 42.5);
  assert.ok(eff.base.hourly > eff.fullYear52Weeks.hourly);
}

// Optional 1.5x Overtime estimation
{
  const ot = sth.calculateSalaryToHourly({
    direction: "hourly-to-annual",
    annualSalary: 0,
    hourlyWage: 40,
    hoursPerWeek: 40,
    weeksPerYear: 52,
    daysPerWeek: 5,
    includeOvertime: true,
    overtimeHoursPerWeek: 10,
  });
  assert.equal(ot.valid, true);
  assert.equal(ot.overtimeRate15x, 60);
  assert.equal(ot.weeklyOvertimePay, 600);
  assert.equal(ot.annualOvertimePay, 31200);
  assert.equal(ot.totalAnnualWithOvertime, 114400);
  approxEqual(ot.baseSharePercent + ot.overtimeSharePercent, 100, 0.1);
}

// 3 US Presets ($50k / $85k / $120k) + Summary + Reference Table
assert.deepEqual(
  sth.SALARY_TO_HOURLY_PRESETS.map((p) => p.id),
  ["us-50k", "us-85k", "us-120k"],
  "Must include exact 3 US salary presets",
);
const expectedPresetHourly = { "us-50k": 24.04, "us-85k": 40.87, "us-120k": 57.69 };
for (const preset of sth.SALARY_TO_HOURLY_PRESETS) {
  const res = sth.calculateSalaryToHourly({
    ...sth.DEFAULT_SALARY_TO_HOURLY_INPUT,
    direction: "annual-to-hourly",
    annualSalary: preset.annualSalary,
  });
  assert.equal(res.valid, true);
  approxEqual(res.base.hourly, expectedPresetHourly[preset.id], 0.01, `Preset ${preset.id} hourly`);
}
{
  const summary = sth.formatSalaryToHourlySummary(
    sth.calculateSalaryToHourly(sth.DEFAULT_SALARY_TO_HOURLY_INPUT),
  );
  for (const label of ["Hourly:", "Daily", "Weekly:", "Biweekly", "Semi-Monthly", "Monthly", "Annual:", "1.5x Overtime Rate:"]) {
    assert.ok(summary.includes(label), `Summary missing ${label}`);
  }
  assert.ok(summary.includes("https://randomtopics.app/salary-to-hourly-calculator"));
  assert.ok(sth.SALARY_TO_HOURLY_REFERENCE_TABLE.length >= 8);
}
console.log("PASS salary-to-hourly-calculator logic: bidirectional sync, 7 pay periods, unpaid weeks, 1.5x OT, 3 presets & summary");

// ── 3. Mediavine 3-piece (PR #410), SEO metadata & full-site registration ────
const NEW_ROUTES = [
  {
    path: "/student-loan-calculator",
    file: "src/app/student-loan-calculator/page.tsx",
    appFile: "src/components/generators/StudentLoanCalculatorApp.tsx",
  },
  {
    path: "/salary-to-hourly-calculator",
    file: "src/app/salary-to-hourly-calculator/page.tsx",
    appFile: "src/components/generators/SalaryToHourlyCalculatorApp.tsx",
  },
];

const BANNED_AD_OR_AI =
  /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication|openai|anthropic|openrouter/i;

for (const { path, file, appFile } of NEW_ROUTES) {
  assert.ok(existsSync(resolve(root, file)), `${file} must exist`);
  assert.ok(existsSync(resolve(root, appFile)), `${appFile} must exist`);
  const src = read(file);
  const appSrc = read(appFile);

  const title = src.match(/const TITLE = "([^"]+)"/)?.[1];
  const desc = src.match(/const DESCRIPTION =\s*"([^"]+)"/)?.[1];
  assert.ok(title && title.length <= 60, `${path}: title must be <=60 chars (got ${title?.length}: ${title})`);
  assert.ok(desc && desc.length <= 160, `${path}: description must be <=160 chars (got ${desc?.length})`);

  assert.ok(src.includes("<GeneratorPageShell"), `${path}: must use GeneratorPageShell (mv-article-body + ToolSidebar)`);
  assert.ok(!src.includes("next/link"), `${path}: cross-tool links must use native <a href>, not next/link`);
  assert.match(src, /<a href="\/paycheck-calculator"/, `${path}: must native-link /paycheck-calculator`);
  assert.match(src, /<a href="\/auto-loan-calculator"/, `${path}: must native-link /auto-loan-calculator`);
  assert.match(src, /<a href="\/credit-card-payoff-calculator"/, `${path}: must native-link /credit-card-payoff-calculator`);
  assert.match(src, /<a href="\/mortgage-calculator"/, `${path}: must native-link /mortgage-calculator`);
  assert.match(src, /<a href="\/budget-calculator"/, `${path}: must native-link /budget-calculator`);
  assert.match(src, /<a href="\/"/, `${path}: must native-link homepage /`);
  assert.doesNotMatch(src, BANNED_AD_OR_AI, `${file}: banned ad or AI call detected`);
  assert.doesNotMatch(appSrc, BANNED_AD_OR_AI, `${appFile}: banned ad or AI call detected`);

  // Registration checks
  assert.ok(read("src/app/sitemap.ts").includes(`"${path}"`), `sitemap.ts missing ${path}`);
  assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${path}`), `llms.txt missing ${path}`);
  assert.ok(read("src/data/adPublicPaths.json").includes(`"${path}"`), `adPublicPaths.json missing ${path}`);
  assert.ok(read("src/data/generators/registry.ts").includes(`"${path}"`), `registry.ts missing ${path}`);
  assert.ok(read("src/data/nextGenerator.ts").includes(`"${path}"`), `nextGenerator.ts missing ${path}`);
  assert.ok(read("src/data/relatedTools.ts").includes(`"${path}"`), `relatedTools.ts missing ${path}`);
  assert.ok(read("src/i18n/config.ts").includes(`"${path}"`), `i18n/config.ts missing ${path}`);
}

// Verify bidirectional SSR cross-links from required sibling pages & homepage
const SIBLING_FILES = [
  "src/app/page.tsx",
  "src/app/paycheck-calculator/page.tsx",
  "src/app/auto-loan-calculator/page.tsx",
  "src/app/credit-card-payoff-calculator/page.tsx",
  "src/app/mortgage-calculator/page.tsx",
  "src/app/budget-calculator/page.tsx",
];
for (const file of SIBLING_FILES) {
  const src = read(file);
  assert.ok(src.includes("/student-loan-calculator"), `${file}: missing backlink to /student-loan-calculator`);
  assert.ok(src.includes("/salary-to-hourly-calculator"), `${file}: missing backlink to /salary-to-hourly-calculator`);
}

// Verify ToolSidebar renders cleanly with >= 4 native <a href> links for both new paths
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
for (const { path } of NEW_ROUTES) {
  const html = renderToStaticMarkup(React.createElement(ToolSidebar, { path, locale: "en" }));
  assert.match(html, /^<aside\b/, `${path}: ToolSidebar must render <aside>`);
  assert.ok(html.includes('data-mv-sidebar="true"'), `${path}: ToolSidebar missing data-mv-sidebar`);
  assert.ok(html.includes("xl:w-[300px]"), `${path}: ToolSidebar must be 300px on xl`);
  const hrefs = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4 && !hrefs.includes(path), `${path}: ToolSidebar must render >=4 other tool links`);
}

console.log("PASS Item #1497 Mediavine 3-piece, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
