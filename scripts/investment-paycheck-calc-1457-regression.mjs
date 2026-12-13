// Regression test for /investment-calculator and /paycheck-calculator (Item #1457).
// Run: node scripts/investment-paycheck-calc-1457-regression.mjs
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

// ── 1. Investment & Index Fund Return Calculator pure math checks ────────────
const inv = load("src/lib/generators/investmentCalculator.ts");

// Default: $10,000 + $500/mo @ 8% for 20 yrs (Monthly compounding)
{
  const r = inv.calculateInvestment(inv.DEFAULT_INVESTMENT_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.years, 20);
  assert.equal(r.schedule.length, 20);
  assert.equal(r.totalContributions, 130000);
  assert.equal(r.totalAdditions, 120000);

  // Exact closed-form check: P*(1+r/12)^240 + PMT*((1+r/12)^240 - 1)/(r/12)
  const rm = 0.08 / 12;
  const n = 240;
  const expectedFV =
    10000 * Math.pow(1 + rm, n) + 500 * ((Math.pow(1 + rm, n) - 1) / rm);
  approxEqual(r.endingBalance, expectedFV, 0.05, "Default 20-yr monthly DCA ending balance");
  approxEqual(r.totalReturnEarned, r.endingBalance - r.totalContributions, 0.02, "Total return = ending - contributions");
  approxEqual(r.roiPercent, (r.totalReturnEarned / r.totalContributions) * 100, 0.05, "ROI % formula");
  approxEqual(r.contributionsSharePercent + r.returnSharePercent, 100, 0.1, "Share percents sum to 100");

  // 3-Scenario Comparison (-2% Conservative / Base / +2% Optimistic)
  assert.equal(r.scenarios.length, 3);
  const [cons, base, opt] = r.scenarios;
  assert.deepEqual(
    r.scenarios.map((s) => s.id),
    ["conservative", "base", "optimistic"],
  );
  assert.equal(cons.ratePercent, 6);
  assert.equal(base.ratePercent, 8);
  assert.equal(opt.ratePercent, 10);
  assert.equal(base.endingBalance, r.endingBalance);
  assert.equal(base.deltaVsBase, 0);
  assert.ok(cons.endingBalance < base.endingBalance, "Conservative must be < Base");
  assert.ok(cons.deltaVsBase < 0, "Conservative deltaVsBase must be negative");
  assert.ok(opt.endingBalance > base.endingBalance, "Optimistic must be > Base");
  assert.ok(opt.deltaVsBase > 0, "Optimistic deltaVsBase must be positive");
  assert.ok(opt.roiPercent > base.roiPercent && base.roiPercent > cons.roiPercent);
}

// 0% return boundary case + Conservative rate clamp at 0%
{
  const zero = inv.calculateInvestment({
    startingAmount: 10000,
    additionalContribution: 500,
    contributionFrequency: "monthly",
    expectedReturnPercent: 0,
    years: 10,
    compoundFrequency: "monthly",
  });
  assert.equal(zero.valid, true);
  assert.equal(zero.totalContributions, 70000);
  assert.equal(zero.endingBalance, 70000);
  assert.equal(zero.totalReturnEarned, 0);
  assert.equal(zero.roiPercent, 0);
  assert.equal(zero.effectiveAnnualRatePercent, 0);
  assert.equal(zero.scenarios[0].ratePercent, 0, "Conservative clamps to 0%");
  assert.equal(zero.scenarios[0].endingBalance, 70000);
  assert.equal(zero.scenarios[2].ratePercent, 2, "Optimistic is +2%");
  assert.ok(zero.scenarios[2].endingBalance > 70000);

  // 1% base -> Conservative clamps cleanly to 0% (not -1%)
  const lowRate = inv.calculateInvestment({
    startingAmount: 5000,
    additionalContribution: 100,
    contributionFrequency: "monthly",
    expectedReturnPercent: 1,
    years: 5,
    compoundFrequency: "annually",
  });
  assert.equal(lowRate.scenarios[0].ratePercent, 0);
  assert.equal(lowRate.scenarios[1].ratePercent, 1);
  assert.equal(lowRate.scenarios[2].ratePercent, 3);
}

// Contribution frequencies (Monthly / Biweekly / Quarterly / Annually) & Compound frequencies
{
  const biweekly = inv.calculateInvestment({
    startingAmount: 10000,
    additionalContribution: 250,
    contributionFrequency: "biweekly",
    expectedReturnPercent: 8,
    years: 10,
    compoundFrequency: "monthly",
  });
  assert.equal(biweekly.contributionPeriodsPerYear, 26);
  assert.equal(biweekly.annualContribution, 6500);
  assert.equal(biweekly.totalContributions, 10000 + 6500 * 10);
  assert.ok(biweekly.endingBalance > biweekly.totalContributions);

  const quarterly = inv.calculateInvestment({
    startingAmount: 10000,
    additionalContribution: 1500,
    contributionFrequency: "quarterly",
    expectedReturnPercent: 8,
    years: 10,
    compoundFrequency: "quarterly",
  });
  assert.equal(quarterly.annualContribution, 6000);
  assert.equal(quarterly.totalContributions, 70000);

  const monthlyComp = inv.calculateInvestment({
    startingAmount: 20000,
    additionalContribution: 0,
    contributionFrequency: "annually",
    expectedReturnPercent: 8,
    years: 15,
    compoundFrequency: "monthly",
  });
  const quarterlyComp = inv.calculateInvestment({
    startingAmount: 20000,
    additionalContribution: 0,
    contributionFrequency: "annually",
    expectedReturnPercent: 8,
    years: 15,
    compoundFrequency: "quarterly",
  });
  const annualComp = inv.calculateInvestment({
    startingAmount: 20000,
    additionalContribution: 0,
    contributionFrequency: "annually",
    expectedReturnPercent: 8,
    years: 15,
    compoundFrequency: "annually",
  });
  assert.ok(
    monthlyComp.endingBalance > quarterlyComp.endingBalance &&
      quarterlyComp.endingBalance > annualComp.endingBalance,
    "Monthly > Quarterly > Annual compounding for same nominal rate",
  );
}

// 3 Presets + CSV + Summary + Reference Table
assert.deepEqual(
  inv.INVESTMENT_PRESETS.map((p) => p.id),
  ["sp500-20yr-dca", "lump-sum-10yr", "high-growth-30yr"],
  "Must include exact 3 investment presets",
);
for (const preset of inv.INVESTMENT_PRESETS) {
  const res = inv.calculateInvestment(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  const csvLines = inv.buildInvestmentCsv(res).trim().split("\n");
  assert.equal(csvLines.length, res.years + 1);
  assert.ok(csvLines[0].startsWith("Year,Yearly Contribution ($),"));
}
{
  const summary = inv.formatInvestmentSummary(
    inv.calculateInvestment(inv.DEFAULT_INVESTMENT_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not financial"));
  assert.ok(summary.includes("https://randomtopics.app/investment-calculator"));
  assert.ok(summary.includes("Conservative"));
  assert.ok(summary.includes("Optimistic"));
  assert.ok(inv.INVESTMENT_SCENARIO_REFERENCE_TABLE.length >= 6);
}
console.log("PASS investment-calculator logic: 0% return, 3 scenarios (-2%/Base/+2%), DCA/compounding frequencies, 3 presets, CSV & summary");

// ── 2. US Paycheck & Take-Home Pay Estimator pure math checks ────────────────
const pay = load("src/lib/generators/paycheckCalculator.ts");

// Default: $75,000 Biweekly Single, 5% 401(k), $120 Health/FSA, 5% State
{
  const r = pay.calculatePaycheck(pay.DEFAULT_PAYCHECK_INPUT);
  assert.equal(r.valid, true);
  assert.equal(r.periodsPerYear, 26);
  approxEqual(r.grossPerPaycheck, 75000 / 26, 0.01, "Biweekly gross");
  approxEqual(r.annual401k, 3750, 0.01, "Annual 5% 401k on $75k");
  approxEqual(r.annualHealthFsa, 120 * 26, 0.01, "Annual Health/FSA ($120 × 26 = $3,120)");

  // Federal taxable income = 75000 - 3750 - 3120 - 15000 = 53130
  approxEqual(r.annualFederalTaxableIncome, 53130, 0.01, "Federal taxable income");
  // Progressive federal tax on $53,130 (Single 2025/2026 brackets):
  // 10% on 11,925 = 1,192.50
  // 12% on (48,475 - 11,925 = 36,550) = 4,386.00
  // 22% on (53,130 - 48,475 = 4,655) = 1,024.10
  // Total = 6,602.60
  approxEqual(r.annualFederalTax, 6602.6, 0.05, "Exact progressive federal tax");
  assert.equal(r.marginalFederalBracketPercent, 22);

  // FICA wages = 75000 - 3120 = 71880 (401k subject to FICA, Health/FSA exempt)
  approxEqual(r.annualSocialSecurity, 71880 * 0.062, 0.05, "Social Security 6.2%");
  approxEqual(r.annualMedicare, 71880 * 0.0145, 0.05, "Medicare 1.45%");
  assert.equal(r.socialSecurityCapped, false);

  // State tax = (75000 - 3750 - 3120) * 5% = 68130 * 0.05 = 3406.50
  approxEqual(r.annualStateTax, 3406.5, 0.05, "State tax 5%");

  // Net + PreTax + TotalTax = Gross
  approxEqual(
    r.netPayPerPaycheck + r.totalPreTaxPerPaycheck + r.totalTaxPerPaycheck,
    r.grossPerPaycheck,
    0.05,
    "Paycheck components sum to Gross",
  );
  const segSum = r.segments.reduce((sum, s) => sum + s.sharePercent, 0);
  approxEqual(segSum, 100, 0.25, "SVG segments sum to ~100%");
}

// Pre-tax 401(k) tax shield verification: lowers Federal & State tax, leaves FICA intact
{
  const no401k = pay.calculatePaycheck({
    ...pay.DEFAULT_PAYCHECK_INPUT,
    preTax401kPercent: 0,
    preTaxHealthFsaPerPaycheck: 0,
  });
  const with10k401k = pay.calculatePaycheck({
    ...pay.DEFAULT_PAYCHECK_INPUT,
    preTax401kPercent: 10,
    preTaxHealthFsaPerPaycheck: 0,
  });
  assert.ok(
    with10k401k.annualFederalTax < no401k.annualFederalTax,
    "Pre-tax 401(k) must reduce Federal income tax",
  );
  assert.ok(
    with10k401k.annualStateTax < no401k.annualStateTax,
    "Pre-tax 401(k) must reduce State income tax",
  );
  assert.equal(
    with10k401k.annualSocialSecurity,
    no401k.annualSocialSecurity,
    "Traditional 401(k) stays subject to Social Security",
  );
  assert.equal(
    with10k401k.annualMedicare,
    no401k.annualMedicare,
    "Traditional 401(k) stays subject to Medicare",
  );
}

// Social Security annual wage cap ($176,100) boundary case
{
  const highEarner = pay.calculatePaycheck({
    payType: "salary",
    annualSalary: 250000,
    hourlyWage: 0,
    hoursPerWeek: 40,
    payFrequency: "semimonthly",
    filingStatus: "single",
    preTax401kPercent: 0,
    preTaxHealthFsaPerPaycheck: 0,
    stateTaxRatePercent: 0,
  });
  assert.equal(highEarner.socialSecurityCapped, true);
  approxEqual(
    highEarner.annualSocialSecurity,
    pay.US_SOCIAL_SECURITY_WAGE_CAP * 0.062,
    0.02,
    "Social Security capped at 6.2% of wage base",
  );
  approxEqual(
    highEarner.annualMedicare,
    250000 * 0.0145,
    0.02,
    "Medicare uncapped at 1.45%",
  );
  assert.equal(highEarner.annualStateTax, 0, "0% No-Tax State yields $0 state tax");
}

// Pay frequency conversions (Weekly 52 / Biweekly 26 / Semimonthly 24 / Monthly 12)
{
  const freqs = [
    { id: "weekly", periods: 52 },
    { id: "biweekly", periods: 26 },
    { id: "semimonthly", periods: 24 },
    { id: "monthly", periods: 12 },
  ];
  const results = freqs.map((f) =>
    pay.calculatePaycheck({
      payType: "salary",
      annualSalary: 96000,
      hourlyWage: 0,
      hoursPerWeek: 40,
      payFrequency: f.id,
      filingStatus: "single",
      preTax401kPercent: 5,
      preTaxHealthFsaPerPaycheck: 0,
      stateTaxRatePercent: 5,
    }),
  );
  for (let i = 0; i < freqs.length; i += 1) {
    assert.equal(results[i].periodsPerYear, freqs[i].periods);
    approxEqual(results[i].grossPerPaycheck, 96000 / freqs[i].periods, 0.01);
    approxEqual(results[i].annualNetPay, results[0].annualNetPay, 0.5, "Annual net consistent across frequencies");
  }
  assert.ok(
    results[3].netPayPerPaycheck > results[2].netPayPerPaycheck &&
      results[2].netPayPerPaycheck > results[1].netPayPerPaycheck &&
      results[1].netPayPerPaycheck > results[0].netPayPerPaycheck,
    "Monthly > Semimonthly > Biweekly > Weekly per-paycheck net",
  );
}

// Hourly Wage mode & Married Filing Jointly comparison
{
  const hourly = pay.calculatePaycheck({
    payType: "hourly",
    annualSalary: 0,
    hourlyWage: 28,
    hoursPerWeek: 40,
    payFrequency: "weekly",
    filingStatus: "single",
    preTax401kPercent: 4,
    preTaxHealthFsaPerPaycheck: 60,
    stateTaxRatePercent: 5,
  });
  assert.equal(hourly.annualGross, 58240);
  assert.equal(hourly.grossPerPaycheck, 1120);
  assert.equal(hourly.valid, true);

  const single120 = pay.calculatePaycheck({
    ...pay.PAYCHECK_PRESETS[1].input,
    filingStatus: "single",
  });
  const married120 = pay.calculatePaycheck(pay.PAYCHECK_PRESETS[1].input);
  assert.ok(
    married120.annualFederalTax < single120.annualFederalTax,
    "Married Filing Jointly must pay less Federal tax than Single at $120k",
  );
  assert.ok(
    married120.netPayPerPaycheck > single120.netPayPerPaycheck,
    "Married Filing Jointly must have higher net pay than Single at $120k",
  );
}

// 3 Presets + State Chips + Summary + Reference Table
assert.deepEqual(
  pay.PAYCHECK_PRESETS.map((p) => p.id),
  ["single-75k-biweekly", "married-120k-401k", "hourly-28-weekly"],
  "Must include exact 3 paycheck presets",
);
assert.equal(pay.STATE_TAX_CHIPS.length, 4);
for (const preset of pay.PAYCHECK_PRESETS) {
  const res = pay.calculatePaycheck(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  assert.ok(res.netPayPerPaycheck > 0);
}
{
  const summary = pay.formatPaycheckSummary(
    pay.calculatePaycheck(pay.DEFAULT_PAYCHECK_INPUT),
  );
  assert.ok(summary.includes("For informational estimates only — not tax, legal, or financial advice."));
  assert.ok(summary.includes("https://randomtopics.app/paycheck-calculator"));
  assert.ok(pay.PAYCHECK_SALARY_REFERENCE_TABLE.length >= 6);
}
console.log("PASS paycheck-calculator logic: 2025/2026 progressive federal tax, FICA cap, 401(k) tax shield, hourly & frequency conversions, 3 presets & summary");

// ── 3. Page SEO / GEO / Compliance checks ──────────────────────────────────
const PAGES = [
  {
    route: "/investment-calculator",
    file: "src/app/investment-calculator/page.tsx",
    component: "src/components/generators/InvestmentCalculatorApp.tsx",
    tableAttr: "data-investment-reference-table",
    svgAttr: "data-investment-svg-chart",
    disclaimerSnippet: "For informational estimates only — not financial",
  },
  {
    route: "/paycheck-calculator",
    file: "src/app/paycheck-calculator/page.tsx",
    component: "src/components/generators/PaycheckCalculatorApp.tsx",
    tableAttr: "data-paycheck-reference-table",
    svgAttr: "data-paycheck-svg-chart",
    disclaimerSnippet: "For informational estimates only — not tax, legal, or financial advice",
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
    src.includes(pg.disclaimerSnippet),
    `${pg.route}: page must include disclaimer snippet`,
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
  read("src/app/investment-calculator/page.tsx").includes('href="/paycheck-calculator"'),
  "Investment Calculator must link to /paycheck-calculator",
);
assert.ok(
  read("src/app/paycheck-calculator/page.tsx").includes('href="/investment-calculator"'),
  "Paycheck Calculator must link to /investment-calculator",
);

// ── 4. Site-wide registration & bidirectional SSR links ────────────────────
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const homeSrc = read("src/app/page.tsx");
const salarySrc = read("src/app/salary-calculator/page.tsx");
const retirementSrc = read("src/app/retirement-calculator/page.tsx");
const savingsSrc = read("src/app/savings-calculator/page.tsx");
const compoundSrc = read("src/app/compound-interest-calculator/page.tsx");
const budgetSrc = read("src/app/budget-calculator/page.tsx");

for (const route of ["/investment-calculator", "/paycheck-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(salarySrc.includes(`"${route}"`), `salary-calculator missing link to ${route}`);
  assert.ok(retirementSrc.includes(`"${route}"`), `retirement-calculator missing link to ${route}`);
  assert.ok(savingsSrc.includes(`"${route}"`), `savings-calculator missing link to ${route}`);
  assert.ok(compoundSrc.includes(`"${route}"`), `compound-interest-calculator missing link to ${route}`);
  assert.ok(budgetSrc.includes(`"${route}"`), `budget-calculator missing link to ${route}`);
}

const requiredTargets = [
  "/",
  "/salary-calculator",
  "/retirement-calculator",
  "/savings-calculator",
  "/compound-interest-calculator",
  "/budget-calculator",
];
for (const pg of PAGES) {
  const src = read(pg.file);
  for (const target of requiredTargets) {
    assert.ok(src.includes(`href="${target}"`), `${pg.route} missing outbound SSR link to ${target}`);
  }
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /investment-calculator & /paycheck-calculator");
