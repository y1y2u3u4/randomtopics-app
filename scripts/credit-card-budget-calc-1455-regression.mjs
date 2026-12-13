// Regression test for /credit-card-payoff-calculator and /budget-calculator (Item #1455).
// Run: node scripts/credit-card-budget-calc-1455-regression.mjs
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

// ── 1. Credit Card Payoff Calculator pure math checks ────────────────────────
const cc = load("src/lib/generators/creditCardPayoffCalculator.ts");

// Default: $5,000 @ 22.99% APR @ $200/mo
{
  const r = cc.calculateCreditCardPayoff(cc.DEFAULT_CREDIT_CARD_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.paymentTooLow, false);
  assert.equal(r.error, null);
  approxEqual(r.firstMonthInterest, 95.79, 0.01, "First month interest on $5k @ 22.99%");
  assert.ok(r.monthsToPayoff >= 34 && r.monthsToPayoff <= 36, `Expected ~35 months, got ${r.monthsToPayoff}`);
  assert.equal(r.schedule.length, r.monthsToPayoff);
  assert.equal(r.schedule[r.schedule.length - 1].remainingBalance, 0);
  approxEqual(r.balance + r.totalInterest, r.totalPaid, 0.05, "Balance + interest = total paid");
  approxEqual(r.principalSharePercent + r.interestSharePercent, 100, 0.1, "Share percents sum to 100");

  // Extra +$50 / +$100 instant interest savings
  assert.equal(r.extraComparisons.length, 2);
  const [extra50, extra100] = r.extraComparisons;
  assert.equal(extra50.extraAmount, 50);
  assert.equal(extra100.extraAmount, 100);
  assert.equal(extra50.newMonthlyPayment, 250);
  assert.equal(extra100.newMonthlyPayment, 300);
  assert.ok(extra50.interestSaved > 400, `Expected +$50 to save >$400, got ${extra50.interestSaved}`);
  assert.ok(extra50.monthsSaved >= 8, `Expected +$50 to save >=8 months, got ${extra50.monthsSaved}`);
  assert.ok(extra100.interestSaved > extra50.interestSaved, "+$100 must save strictly more interest than +$50");
  assert.ok(extra100.monthsSaved > extra50.monthsSaved, "+$100 must save strictly more months than +$50");
}

// Monthly payment <= first month interest safety warning
{
  const tooLow = cc.calculateCreditCardPayoff({
    mode: "payment",
    balance: 5000,
    aprPercent: 22.99,
    monthlyPayment: 80,
    targetMonths: 24,
  });
  assert.equal(tooLow.valid, false);
  assert.equal(tooLow.paymentTooLow, true);
  assert.equal(
    tooLow.error,
    "Payment must exceed monthly interest $95.79 to pay off balance",
  );
  assert.equal(tooLow.schedule.length, 0);

  const exactInterest = cc.calculateCreditCardPayoff({
    mode: "payment",
    balance: 5000,
    aprPercent: 22.99,
    monthlyPayment: 95.79,
    targetMonths: 24,
  });
  assert.equal(exactInterest.valid, false);
  assert.equal(exactInterest.paymentTooLow, true);
  assert.ok(
    exactInterest.error &&
      exactInterest.error.includes("Payment must exceed monthly interest $95.79"),
  );

  const zeroPmt = cc.calculateCreditCardPayoff({
    mode: "payment",
    balance: 5000,
    aprPercent: 22.99,
    monthlyPayment: 0,
    targetMonths: 24,
  });
  assert.equal(zeroPmt.valid, false);
  assert.equal(zeroPmt.paymentTooLow, true);
}

// 0% APR boundary case (both modes)
{
  const zeroPaymentMode = cc.calculateCreditCardPayoff({
    mode: "payment",
    balance: 2400,
    aprPercent: 0,
    monthlyPayment: 200,
    targetMonths: 12,
  });
  assert.equal(zeroPaymentMode.valid, true);
  assert.equal(zeroPaymentMode.firstMonthInterest, 0);
  assert.equal(zeroPaymentMode.monthsToPayoff, 12);
  assert.equal(zeroPaymentMode.totalInterest, 0);
  assert.equal(zeroPaymentMode.totalPaid, 2400);
  assert.equal(zeroPaymentMode.principalSharePercent, 100);
  assert.equal(zeroPaymentMode.interestSharePercent, 0);
  assert.equal(zeroPaymentMode.schedule[11].remainingBalance, 0);

  const zeroTargetMode = cc.calculateCreditCardPayoff({
    mode: "target_months",
    balance: 3000,
    aprPercent: 0,
    monthlyPayment: 100,
    targetMonths: 15,
  });
  assert.equal(zeroTargetMode.valid, true);
  assert.equal(zeroTargetMode.monthlyPayment, 200);
  assert.equal(zeroTargetMode.monthsToPayoff, 15);
  assert.equal(zeroTargetMode.totalInterest, 0);
  assert.equal(zeroTargetMode.totalPaid, 3000);
}

// By Target Payoff Months reverse solver (12, 24, 36 months)
{
  for (const target of [12, 24, 36]) {
    const r = cc.calculateCreditCardPayoff({
      mode: "target_months",
      balance: 6000,
      aprPercent: 21.99,
      monthlyPayment: 100,
      targetMonths: target,
    });
    assert.equal(r.valid, true, `Target ${target}m must be valid`);
    assert.equal(r.monthsToPayoff, target, `Target ${target}m must finish in exact ${target} months`);
    assert.equal(r.schedule[r.schedule.length - 1].remainingBalance, 0);

    const rm = 0.2199 / 12;
    const expectedPmt = (6000 * (rm * Math.pow(1 + rm, target))) / (Math.pow(1 + rm, target) - 1);
    approxEqual(r.monthlyPayment, expectedPmt, 0.02, `Target ${target}m exact PMT`);
    approxEqual(r.balance + r.totalInterest, r.totalPaid, 0.05, `Target ${target}m balance+interest=paid`);
  }
}

// 3 Presets + CSV + Summary + Benchmark table
assert.deepEqual(
  cc.CREDIT_CARD_PRESETS.map((p) => p.id),
  ["card-5000", "holiday-12000", "student-2500"],
  "Must include exact 3 credit card presets",
);
for (const preset of cc.CREDIT_CARD_PRESETS) {
  const res = cc.calculateCreditCardPayoff(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  const csv = cc.buildCreditCardPayoffCsv(res).trim().split("\n");
  assert.equal(csv.length, res.schedule.length + 1);
  assert.ok(csv[0].startsWith("Month,Date,Payment ($),"));
}
{
  const summary = cc.formatCreditCardPayoffSummary(
    cc.calculateCreditCardPayoff(cc.DEFAULT_CREDIT_CARD_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial"));
  assert.ok(summary.includes("https://randomtopics.app/credit-card-payoff-calculator"));
  assert.ok(summary.includes("+$50/mo"));
  assert.ok(summary.includes("+$100/mo"));
  assert.ok(cc.CREDIT_CARD_BENCHMARK_TABLE.length >= 6);
}
console.log("PASS credit-card-payoff-calculator logic: dual mode, low-payment warning, 0% APR, target-month solver, +$50/+$100 savings, CSV & summary");

// ── 2. 50/30/20 Monthly Budget Calculator pure math checks ───────────────────
const budget = load("src/lib/generators/budgetCalculator.ts");

// Monthly / Biweekly / Annual income conversions
{
  assert.equal(budget.convertIncomeToMonthly(4500, "monthly"), 4500);
  // Biweekly: $2,000 × 26 / 12 = $4,333.33
  approxEqual(budget.convertIncomeToMonthly(2000, "biweekly"), 4333.33, 0.01, "Biweekly conversion");
  // Annual: $60,000 / 12 = $5,000
  assert.equal(budget.convertIncomeToMonthly(60000, "annual"), 5000);

  const biweeklyRes = budget.calculateBudget({
    ...budget.DEFAULT_BUDGET_INPUT,
    incomeAmount: 2000,
    frequency: "biweekly",
    ruleId: "50-30-20",
  });
  assert.equal(biweeklyRes.valid, true);
  approxEqual(biweeklyRes.monthlyIncome, 4333.33, 0.01, "Biweekly monthlyIncome");
  assert.equal(biweeklyRes.annualIncome, 52000);
  approxEqual(biweeklyRes.categories[0].recommendedMonthly, 2166.67, 0.02, "Biweekly Needs 50%");
  approxEqual(biweeklyRes.categories[1].recommendedMonthly, 1300.0, 0.02, "Biweekly Wants 30%");
  approxEqual(biweeklyRes.categories[2].recommendedMonthly, 866.67, 0.02, "Biweekly Savings 20%");
}

// Rule templates: 50/30/20, 70/20/10, 60/20/20
{
  const rules = [
    { id: "50-30-20", expected: [2500, 1500, 1000] },
    { id: "70-20-10", expected: [3500, 1000, 500] },
    { id: "60-20-20", expected: [3000, 1000, 1000] },
  ];
  for (const rCase of rules) {
    const res = budget.calculateBudget({
      ...budget.DEFAULT_BUDGET_INPUT,
      incomeAmount: 5000,
      frequency: "monthly",
      ruleId: rCase.id,
    });
    assert.equal(res.valid, true);
    assert.equal(res.splitSum, 100);
    assert.equal(res.isSplitValid, true);
    assert.deepEqual(
      res.categories.map((c) => c.recommendedMonthly),
      rCase.expected,
      `Rule ${rCase.id} exact split on $5,000`,
    );
  }
}

// Custom slider auto-balancing strictly sums to 100%
{
  let split = { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 };
  split = budget.adjustBudgetSplit(split, "needsPercent", 65);
  assert.equal(split.needsPercent, 65);
  assert.equal(split.needsPercent + split.wantsPercent + split.savingsPercent, 100);

  split = budget.adjustBudgetSplit(split, "savingsPercent", 100);
  assert.deepEqual(split, { needsPercent: 0, wantsPercent: 0, savingsPercent: 100 });

  split = budget.adjustBudgetSplit(split, "wantsPercent", 40);
  assert.equal(split.wantsPercent, 40);
  assert.equal(split.needsPercent + split.wantsPercent + split.savingsPercent, 100);

  // Invalid manual split detection
  const badSplit = budget.calculateBudget({
    ...budget.DEFAULT_BUDGET_INPUT,
    ruleId: "custom",
    customSplit: { needsPercent: 50, wantsPercent: 30, savingsPercent: 10 },
  });
  assert.equal(badSplit.splitSum, 90);
  assert.equal(badSplit.isSplitValid, false);
  assert.equal(badSplit.valid, false);
}

// Recommended vs. Your Actual: surplus vs. overspending alerts
{
  // Needs target = 2250, actual = 2500 -> over ($250 over budget)
  // Wants target = 1350, actual = 1000 -> surplus (+$350 under target)
  // Savings target = 900, actual = 1200 -> surplus (+$300 ahead of goal)
  // Total actual = 4700 > 4500 income -> overall deficit ($200/mo Over Income)
  const res = budget.calculateBudget({
    incomeAmount: 4500,
    frequency: "monthly",
    ruleId: "50-30-20",
    customSplit: { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 },
    actualExpenses: {
      rentMortgage: 1700,
      groceries: 400,
      utilities: 200,
      transport: 200,
      diningFun: 1000,
      emergency401k: 1200,
    },
  });
  assert.equal(res.categories[0].actualMonthly, 2500);
  assert.equal(res.categories[0].status, "over");
  assert.equal(res.categories[1].actualMonthly, 1000);
  assert.equal(res.categories[1].status, "surplus");
  assert.equal(res.categories[2].actualMonthly, 1200);
  assert.equal(res.categories[2].status, "surplus");
  assert.equal(res.totalActualMonthly, 4700);
  assert.equal(res.unallocatedMonthly, -200);
  assert.equal(res.overallStatus, "deficit");
}

// 3 US Income Presets + Summary + Reference Table
assert.deepEqual(
  budget.BUDGET_PRESETS.map((p) => p.id),
  ["single-4500", "household-8000", "new-grad-3200"],
  "Must include exact 3 US income presets",
);
for (const preset of budget.BUDGET_PRESETS) {
  const res = budget.calculateBudget({
    incomeAmount: preset.incomeAmount,
    frequency: preset.frequency,
    ruleId: preset.ruleId,
    customSplit: { needsPercent: 50, wantsPercent: 30, savingsPercent: 20 },
    actualExpenses: preset.sampleActuals,
  });
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.monthlyIncome > 0);
}
{
  const summary = budget.formatBudgetSummary(
    budget.calculateBudget(budget.DEFAULT_BUDGET_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial"));
  assert.ok(summary.includes("https://randomtopics.app/budget-calculator"));
  assert.ok(budget.BUDGET_INCOME_REFERENCE_TABLE.length >= 6);
}
console.log("PASS budget-calculator logic: 50/30/20 + 70/20/10 + 60/20/20, biweekly/annual conversion, custom 100% sliders, actual surplus/deficit & 3 presets");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/credit-card-payoff-calculator",
    file: "src/app/credit-card-payoff-calculator/page.tsx",
    component: "src/components/generators/CreditCardPayoffCalculatorApp.tsx",
    tableAttr: "data-cc-reference-table",
    svgAttr: "data-cc-svg-chart",
  },
  {
    route: "/budget-calculator",
    file: "src/app/budget-calculator/page.tsx",
    component: "src/components/generators/BudgetCalculatorApp.tsx",
    tableAttr: "data-budget-reference-table",
    svgAttr: "data-budget-svg-chart",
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
  read("src/app/credit-card-payoff-calculator/page.tsx").includes('href="/budget-calculator"'),
  "Credit Card Payoff Calculator must link to /budget-calculator",
);
assert.ok(
  read("src/app/budget-calculator/page.tsx").includes('href="/credit-card-payoff-calculator"'),
  "Budget Calculator must link to /credit-card-payoff-calculator",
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
const savingsSrc = read("src/app/savings-calculator/page.tsx");
const retirementSrc = read("src/app/retirement-calculator/page.tsx");
const salarySrc = read("src/app/salary-calculator/page.tsx");
const autoLoanSrc = read("src/app/auto-loan-calculator/page.tsx");

for (const route of ["/credit-card-payoff-calculator", "/budget-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(loanSrc.includes(`"${route}"`), `loan-calculator missing link to ${route}`);
  assert.ok(savingsSrc.includes(`"${route}"`), `savings-calculator missing link to ${route}`);
  assert.ok(retirementSrc.includes(`"${route}"`), `retirement-calculator missing link to ${route}`);
  assert.ok(salarySrc.includes(`"${route}"`), `salary-calculator missing link to ${route}`);
  assert.ok(autoLoanSrc.includes(`"${route}"`), `auto-loan-calculator missing link to ${route}`);
}

const requiredTargets = [
  "/",
  "/loan-calculator",
  "/savings-calculator",
  "/retirement-calculator",
  "/salary-calculator",
  "/auto-loan-calculator",
];
for (const pg of PAGES) {
  const src = read(pg.file);
  for (const target of requiredTargets) {
    assert.ok(src.includes(`href="${target}"`), `${pg.route} missing outbound SSR link to ${target}`);
  }
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /credit-card-payoff-calculator & /budget-calculator");
