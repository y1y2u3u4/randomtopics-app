// Regression test for /dividend-calculator, /personal-loan-calculator & /car-lease-calculator (Item #1527).
// Run: node scripts/dividend-loan-lease-calc-1527-regression.mjs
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

// ── 1. DRIP Dividend Calculator pure math checks ─────────────────────────────
const div = load("src/lib/generators/dividendCalculator.ts");

assert.deepEqual(
  div.DIVIDEND_PRESETS.map((p) => p.id),
  ["blue-chip", "high-yield", "dividend-growth"],
  "Dividend Calculator must include exact 3 presets (Blue-Chip 3.5%, High-Yield 6%, Dividend Growth)",
);

{
  // Closed-form verification: $10,000 start ($50/sh = 200 shares), 4% yield, 0% div growth, 0% price growth, $0/mo, 10 yrs, quarterly
  // DRIP OFF -> annual dividend = $400/yr, 10 yrs cash = $4,000, stock value = $10,000, total wealth = $14,000
  const flatOff = div.calculateDividendDrip({
    inputMode: "amount",
    initialAmount: 10000,
    initialShares: 200,
    sharePrice: 50,
    dividendYieldPercent: 4.0,
    dividendGrowthPercent: 0,
    sharePriceGrowthPercent: 0,
    monthlyContribution: 0,
    years: 10,
    payoutFrequency: "quarterly",
    reinvestDividends: false,
  });
  assert.equal(flatOff.valid, true);
  approxEqual(flatOff.startingShares, 200, 0.0001);
  approxEqual(flatOff.endingPortfolioValue, 10000, 0.01);
  approxEqual(flatOff.cashDividendsHeld, 4000, 0.01);
  approxEqual(flatOff.totalWealthWithCash, 14000, 0.01);
  approxEqual(flatOff.finalAnnualDividendIncome, 400, 0.01);

  // DRIP ON -> exact quarterly compounding 10000 * (1 + 0.04/4)^40 = 14888.6373
  const flatOn = div.calculateDividendDrip({
    inputMode: "shares",
    initialAmount: 0,
    initialShares: 200,
    sharePrice: 50,
    dividendYieldPercent: 4.0,
    dividendGrowthPercent: 0,
    sharePriceGrowthPercent: 0,
    monthlyContribution: 0,
    years: 10,
    payoutFrequency: "quarterly",
    reinvestDividends: true,
  });
  assert.equal(flatOn.valid, true);
  approxEqual(flatOn.startingInvestment, 10000, 0.01);
  approxEqual(flatOn.endingPortfolioValue, 10000 * Math.pow(1.01, 40), 0.1, "Exact quarterly DRIP compounding");
  assert.equal(flatOn.cashDividendsHeld, 0);
  assert.ok(
    flatOn.endingPortfolioValue > flatOff.totalWealthWithCash,
    "DRIP ON ending portfolio must beat DRIP OFF stock + cash wealth",
  );
  assert.ok(
    flatOn.finalAnnualDividendIncome > flatOff.finalAnnualDividendIncome,
    "DRIP ON final annual dividend must exceed DRIP OFF",
  );
  assert.equal(flatOn.schedule.length, 10);

  // Default preset with growth + monthly contributions
  const def = div.calculateDividendDrip(div.DEFAULT_DIVIDEND_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.schedule.length, 20);
  assert.ok(def.endingPortfolioValue > def.totalContributions);
  assert.ok(def.dripComparison.dripTotalWealthAdvantage > 0);
  assert.ok(def.dripComparison.dripIncomeAdvantage > 0);
  const csv = div.buildDividendCsv(def);
  assert.equal(csv.split("\n").length, 21, "20 years + 1 header row in CSV");

  // Invalid guards
  assert.equal(
    div.calculateDividendDrip({ ...div.DEFAULT_DIVIDEND_INPUT, sharePrice: 0 }).valid,
    false,
  );
  assert.equal(
    div.calculateDividendDrip({
      ...div.DEFAULT_DIVIDEND_INPUT,
      initialAmount: 0,
      monthlyContribution: 0,
    }).valid,
    false,
  );
  assert.equal(
    div.calculateDividendDrip({ ...div.DEFAULT_DIVIDEND_INPUT, years: 0 }).valid,
    false,
  );
}

for (const preset of div.DIVIDEND_PRESETS) {
  const res = div.calculateDividendDrip(preset.input);
  assert.equal(res.valid, true, `Dividend preset ${preset.id} must be valid`);
  const summary = div.formatDividendSummary(res);
  assert.ok(summary.includes("DRIP Dividend Reinvestment Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/dividend-calculator"));
}
assert.ok(div.DIVIDEND_REFERENCE_TABLE.length >= 6);
console.log(
  "PASS dividend-calculator logic: DRIP ON/OFF, dollar/shares modes, quarterly compounding, CSV & 3 presets",
);

// ── 2. Personal Loan Calculator pure math checks ─────────────────────────────
const pl = load("src/lib/generators/personalLoanCalculator.ts");

assert.deepEqual(
  pl.PERSONAL_LOAN_PRESETS.map((p) => p.id),
  ["debt-consolidation", "home-improvement", "emergency"],
  "Personal Loan Calculator must include exact 3 presets",
);

{
  // Hand-verifiable $15,000 @ 10.99% APR, 36 months, 3% origination fee (deducted)
  const base = pl.calculatePersonalLoan({
    loanAmount: 15000,
    aprPercent: 10.99,
    termMonths: 36,
    originationFeePercent: 3.0,
    feeHandling: "deducted",
  });
  assert.equal(base.valid, true);
  assert.equal(base.originationFeeAmount, 450);
  assert.equal(base.netProceeds, 14550);
  assert.equal(base.principalFinanced, 15000);
  approxEqual(base.monthlyPayment, 491.01, 0.05, "36m $15k @ 10.99% monthly payment");
  approxEqual(
    base.totalBorrowingCost,
    base.totalInterest + base.originationFeeAmount,
    0.05,
    "True borrowing cost === totalInterest + originationFee",
  );
  approxEqual(
    base.totalPayments - base.netProceeds,
    base.totalBorrowingCost,
    0.05,
    "totalPayments - netProceeds === totalBorrowingCost",
  );
  assert.ok(
    base.effectiveAprPercent > 12.5 && base.effectiveAprPercent < 13.8,
    `3% fee on 36m loan must raise effective APR above stated 10.99% (got ${base.effectiveAprPercent}%)`,
  );
  assert.equal(base.monthlySchedule.length, 36);
  assert.equal(base.monthlySchedule[35].remainingBalance, 0);
  assert.equal(base.yearlySchedule.length, 3);
  assert.equal(base.termComparisons.length, 7);

  // Financed origination fee mode
  const financed = pl.calculatePersonalLoan({
    loanAmount: 15000,
    aprPercent: 10.99,
    termMonths: 36,
    originationFeePercent: 3.0,
    feeHandling: "financed",
  });
  assert.equal(financed.valid, true);
  assert.equal(financed.netProceeds, 15000);
  assert.equal(financed.principalFinanced, 15450);
  assert.ok(financed.monthlyPayment > base.monthlyPayment);
  approxEqual(
    financed.totalPayments - financed.netProceeds,
    financed.totalBorrowingCost,
    0.05,
    "Financed mode algebraic identity",
  );

  // Zero origination fee & 0% APR edge cases
  const zeroFee = pl.calculatePersonalLoan({
    loanAmount: 12000,
    aprPercent: 10.0,
    termMonths: 24,
    originationFeePercent: 0,
  });
  assert.equal(zeroFee.effectiveAprPercent, 10.0);
  assert.equal(zeroFee.netProceeds, 12000);

  const zeroApr = pl.calculatePersonalLoan({
    loanAmount: 12000,
    aprPercent: 0,
    termMonths: 24,
    originationFeePercent: 0,
  });
  assert.equal(zeroApr.monthlyPayment, 500);
  assert.equal(zeroApr.totalInterest, 0);

  const csv = pl.buildPersonalLoanCsv(base);
  assert.equal(csv.split("\n").length, 37, "36 monthly rows + 1 header in CSV");

  // Invalid guards
  assert.equal(
    pl.calculatePersonalLoan({ ...pl.DEFAULT_PERSONAL_LOAN_INPUT, termMonths: 6 }).valid,
    false,
  );
  assert.equal(
    pl.calculatePersonalLoan({ ...pl.DEFAULT_PERSONAL_LOAN_INPUT, termMonths: 96 }).valid,
    false,
  );
  assert.equal(
    pl.calculatePersonalLoan({ ...pl.DEFAULT_PERSONAL_LOAN_INPUT, loanAmount: 0 }).valid,
    false,
  );
}

for (const preset of pl.PERSONAL_LOAN_PRESETS) {
  const res = pl.calculatePersonalLoan(preset.input);
  assert.equal(res.valid, true, `Personal Loan preset ${preset.id} must be valid`);
  const summary = pl.formatPersonalLoanSummary(res);
  assert.ok(summary.includes("US Personal Loan Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/personal-loan-calculator"));
}
assert.ok(pl.PERSONAL_LOAN_REFERENCE_TABLE.length >= 5);
console.log(
  "PASS personal-loan-calculator logic: monthly payment, net proceeds, origination fee, True APR, CSV & 3 presets",
);

// ── 3. Car Lease Calculator pure math checks ─────────────────────────────────
const cl = load("src/lib/generators/carLeaseCalculator.ts");

assert.deepEqual(
  cl.CAR_LEASE_PRESETS.map((p) => p.id),
  ["compact-suv", "ev-lease", "luxury-sedan"],
  "Car Lease Calculator must include exact 3 presets",
);

{
  // Bidirectional Money Factor <-> APR conversion
  approxEqual(cl.moneyFactorToApr(0.0025), 6.0, 0.001);
  approxEqual(cl.aprToMoneyFactor(6.0), 0.0025, 0.00001);

  // Hand-verifiable US Lease math:
  // MSRP $40,000, Negotiated $38,000, Down $2,000, Trade-In $0, Residual 60% ($24,000), MF 0.0025 (6.0% APR), 36m, 7.0% tax
  // Adjusted Cap Cost = $38,000 - $2,000 = $36,000
  // Monthly Depreciation = ($36,000 - $24,000) / 36 = $333.3333
  // Monthly Finance Fee = ($36,000 + $24,000) * 0.0025 = $150.00
  // Pre-tax Monthly = $483.3333
  // Monthly Sales Tax = $483.3333 * 0.07 = $33.8333
  // Monthly Lease Payment = $517.1667
  const exact = cl.calculateCarLease({
    msrp: 40000,
    negotiatedPrice: 38000,
    downPayment: 2000,
    tradeInCredit: 0,
    acquisitionFee: 0,
    residualPercent: 60,
    moneyFactor: 0.0025,
    termMonths: 36,
    salesTaxPercent: 7.0,
  });
  assert.equal(exact.valid, true);
  assert.equal(exact.adjustedCapCost, 36000);
  assert.equal(exact.residualValue, 24000);
  approxEqual(exact.monthlyDepreciation, 333.33, 0.02);
  approxEqual(exact.monthlyFinanceFee, 150.0, 0.01);
  approxEqual(exact.preTaxMonthlyLease, 483.33, 0.02);
  approxEqual(exact.monthlySalesTax, 33.83, 0.02);
  approxEqual(exact.monthlyLeasePayment, 517.17, 0.02);
  assert.equal(exact.equivalentAprPercent, 6.0);
  approxEqual(exact.dueAtSigning, 2000 + 517.17, 0.05);
  approxEqual(exact.totalLeaseCost, 2000 + exact.totalMonthlyPayments, 0.05);
  assert.equal(exact.buyoutPriceAtLeaseEnd, 24000);
  assert.equal(exact.termComparisons.length, 3);

  // Invalid guards
  assert.equal(
    cl.calculateCarLease({ ...cl.DEFAULT_CAR_LEASE_INPUT, msrp: 0 }).valid,
    false,
  );
  assert.equal(
    cl.calculateCarLease({ ...cl.DEFAULT_CAR_LEASE_INPUT, residualPercent: 95 }).valid,
    false,
  );
}

for (const preset of cl.CAR_LEASE_PRESETS) {
  const res = cl.calculateCarLease(preset.input);
  assert.equal(res.valid, true, `Car Lease preset ${preset.id} must be valid`);
  const summary = cl.formatCarLeaseSummary(res);
  assert.ok(summary.includes("US Car Lease Payment Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/car-lease-calculator"));
}
assert.ok(cl.CAR_LEASE_REFERENCE_TABLE.length >= 6);
console.log(
  "PASS car-lease-calculator logic: Depreciation + MF Finance Fee + Sales Tax, MF↔APR sync, buyout & 3 presets",
);

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/dividend-calculator",
    file: "src/app/dividend-calculator/page.tsx",
    appFile: "src/components/generators/DividendCalculatorApp.tsx",
  },
  {
    path: "/personal-loan-calculator",
    file: "src/app/personal-loan-calculator/page.tsx",
    appFile: "src/components/generators/PersonalLoanCalculatorApp.tsx",
  },
  {
    path: "/car-lease-calculator",
    file: "src/app/car-lease-calculator/page.tsx",
    appFile: "src/components/generators/CarLeaseCalculatorApp.tsx",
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
  assert.ok(
    title && title.length <= 60,
    `${path}: title must be <=60 chars (got ${title?.length}: ${title})`,
  );
  assert.ok(
    desc && desc.length <= 160,
    `${path}: description must be <=160 chars (got ${desc?.length})`,
  );

  assert.ok(
    src.includes("<GeneratorPageShell"),
    `${path}: must use GeneratorPageShell (mv-article-body + ToolSidebar)`,
  );
  assert.ok(
    !src.includes("next/link"),
    `${path}: cross-tool links must use native <a href>, not next/link`,
  );
  for (const target of [
    "/auto-loan-calculator",
    "/investment-calculator",
    "/apr-calculator",
    "/debt-snowball-calculator",
    "/compound-interest-calculator",
    "/",
  ]) {
    assert.ok(src.includes(`href="${target}"`), `${path}: must native-link ${target}`);
  }
  assert.doesNotMatch(src, BANNED_AD_OR_AI, `${file}: banned ad or AI call detected`);
  assert.doesNotMatch(appSrc, BANNED_AD_OR_AI, `${appFile}: banned ad or AI call detected`);

  // Registration checks
  assert.ok(read("src/app/sitemap.ts").includes(`"${path}"`), `sitemap.ts missing ${path}`);
  assert.ok(
    read("public/llms.txt").includes(`https://randomtopics.app${path}`),
    `llms.txt missing ${path}`,
  );
  assert.ok(
    read("src/data/adPublicPaths.json").includes(`"${path}"`),
    `adPublicPaths.json missing ${path}`,
  );
  assert.ok(
    read("src/data/generators/registry.ts").includes(`"${path}"`),
    `registry.ts missing ${path}`,
  );
  assert.ok(
    read("src/data/nextGenerator.ts").includes(`"${path}"`),
    `nextGenerator.ts missing ${path}`,
  );
  assert.ok(
    read("src/data/relatedTools.ts").includes(`"${path}"`),
    `relatedTools.ts missing ${path}`,
  );
  assert.ok(
    read("src/i18n/config.ts").includes(`"${path}"`),
    `i18n/config.ts missing ${path}`,
  );
}

// Verify bidirectional SSR cross-links from required sibling pages & homepage,
// and verify zero existing page TITLE modifications.
const SIBLING_FILES = [
  { file: "src/app/page.tsx", title: null },
  {
    file: "src/app/auto-loan-calculator/page.tsx",
    title: 'const TITLE = "Auto Loan Calculator — Car Payment, Trade-In & Tax";',
  },
  {
    file: "src/app/investment-calculator/page.tsx",
    title: 'const TITLE = "Investment Calculator — Index Fund Return & 3 Scenarios";',
  },
  {
    file: "src/app/apr-calculator/page.tsx",
    title: 'const TITLE = "APR Calculator — True Annual Percentage Rate & Loan Fees";',
  },
  {
    file: "src/app/debt-snowball-calculator/page.tsx",
    title: 'const TITLE = "Debt Snowball Calculator — Snowball vs Avalanche Payoff";',
  },
  {
    file: "src/app/compound-interest-calculator/page.tsx",
    title: 'const TITLE = "Compound Interest Calculator — Growth, Investing & CSV";',
  },
];
for (const { file, title } of SIBLING_FILES) {
  const src = read(file);
  if (title) {
    assert.ok(src.includes(title), `${file}: existing TITLE must remain untouched`);
  }
  for (const { path } of NEW_ROUTES) {
    assert.ok(src.includes(path), `${file}: missing backlink to ${path}`);
  }
}

// Verify GeneratorPageShell reserves 300px ToolSidebar column (PR #419 CLS 0 guard)
assert.ok(
  read("src/components/generators/GeneratorPageShell.tsx").includes(
    "xl:max-w-[calc(100%-332px)]",
  ),
  "GeneratorPageShell must preserve PR #419 300px ToolSidebar reservation",
);

// Verify ToolSidebar renders cleanly with >= 4 native <a href> links for all 3 new paths
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
for (const { path } of NEW_ROUTES) {
  const html = renderToStaticMarkup(
    React.createElement(ToolSidebar, { path, locale: "en" }),
  );
  assert.match(html, /^<aside\b/, `${path}: ToolSidebar must render <aside>`);
  assert.ok(
    html.includes('data-mv-sidebar="true"'),
    `${path}: ToolSidebar missing data-mv-sidebar`,
  );
  assert.ok(
    html.includes("xl:w-[300px]"),
    `${path}: ToolSidebar must be 300px on xl`,
  );
  const hrefs = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(
    hrefs.length >= 4 && !hrefs.includes(path),
    `${path}: ToolSidebar must render >=4 other tool links`,
  );
}

console.log(
  "PASS Item #1527 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.",
);
