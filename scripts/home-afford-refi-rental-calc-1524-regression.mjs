// Regression test for /home-affordability-calculator, /refinance-calculator & /rental-property-calculator (Item #1524).
// Run: node scripts/home-afford-refi-rental-calc-1524-regression.mjs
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

// ── 1. Home Affordability Calculator pure math checks ────────────────────────
const ha = load("src/lib/generators/homeAffordabilityCalculator.ts");

assert.deepEqual(
  ha.HOME_AFFORDABILITY_PRESETS.map((p) => p.id),
  ["first-time-95k", "dual-income-150k", "high-earner-240k"],
  "Home Affordability Calculator must include exact 3 presets",
);

{
  // Low existing debt -> Front-end 28% DTI is binding for Comfortable ($120k/yr = $10k/mo -> $2,800/mo max PITI)
  const lowDebt = ha.calculateHomeAffordability({
    annualIncome: 120000,
    monthlyDebts: 400,
    downPaymentCash: 100000,
    interestRateApr: 6.5,
    loanTermYears: 30,
    propertyTaxRatePercent: 1.15,
    annualInsurance: 1800,
    monthlyHoa: 0,
  });
  assert.equal(lowDebt.valid, true);
  assert.equal(lowDebt.monthlyGrossIncome, 10000);
  assert.equal(lowDebt.tiers.comfortable.limitingFactor, "front-end");
  approxEqual(lowDebt.tiers.comfortable.maxMonthlyHousingBudget, 2800, 0.01);
  assert.ok(
    lowDebt.tiers.conservative.maxHomePrice < lowDebt.tiers.comfortable.maxHomePrice,
    "Conservative price must be strictly less than Comfortable",
  );
  assert.ok(
    lowDebt.tiers.comfortable.maxHomePrice < lowDebt.tiers.stretch.maxHomePrice,
    "Comfortable price must be strictly less than Stretch",
  );
  for (const tier of lowDebt.orderedTiers) {
    assert.ok(
      tier.totalMonthlyPiti <= tier.maxMonthlyHousingBudget + 0.05,
      `${tier.id}: PITI must not exceed tier DTI cap`,
    );
    const sumPiti =
      tier.monthlyPI +
      tier.monthlyTax +
      tier.monthlyInsurance +
      tier.monthlyPmi +
      tier.monthlyHoa;
    approxEqual(tier.totalMonthlyPiti, sumPiti, 0.01, `${tier.id}: PITI sum check`);
  }
  // With $100k down on ~$445k home (>20% down), PMI must be $0
  assert.equal(lowDebt.tiers.comfortable.requiresPmi, false);
  assert.equal(lowDebt.tiers.comfortable.monthlyPmi, 0);

  // High existing debt -> Back-end 36% DTI is binding ($10k * 36% - $1,500 = $2,100 < $2,800)
  const highDebt = ha.calculateHomeAffordability({
    annualIncome: 120000,
    monthlyDebts: 1500,
    downPaymentCash: 30000,
    interestRateApr: 6.5,
    loanTermYears: 30,
    propertyTaxRatePercent: 1.15,
    annualInsurance: 1800,
    monthlyHoa: 0,
  });
  assert.equal(highDebt.valid, true);
  assert.equal(highDebt.tiers.comfortable.limitingFactor, "back-end");
  approxEqual(highDebt.tiers.comfortable.maxMonthlyHousingBudget, 2100, 0.01);
  assert.ok(
    highDebt.tiers.comfortable.maxHomePrice < lowDebt.tiers.comfortable.maxHomePrice,
    "Higher debts + lower down cash must reduce affordable home price",
  );
  assert.equal(highDebt.tiers.comfortable.requiresPmi, true, "<20% down must enable PMI");
  assert.ok(highDebt.tiers.comfortable.monthlyPmi > 0);

  // Invalid guards
  assert.equal(
    ha.calculateHomeAffordability({
      ...ha.DEFAULT_HOME_AFFORDABILITY_INPUT,
      annualIncome: 0,
    }).valid,
    false,
  );
  assert.equal(
    ha.calculateHomeAffordability({
      ...ha.DEFAULT_HOME_AFFORDABILITY_INPUT,
      interestRateApr: 30,
    }).valid,
    false,
  );
}

for (const preset of ha.HOME_AFFORDABILITY_PRESETS) {
  const res = ha.calculateHomeAffordability(preset.input);
  assert.equal(res.valid, true, `Home Affordability preset ${preset.id} must be valid`);
  const summary = ha.formatHomeAffordabilitySummary(res, "comfortable");
  assert.ok(summary.includes("US Home Affordability Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/home-affordability-calculator"));
}
assert.ok(ha.HOME_AFFORDABILITY_REFERENCE_TABLE.length >= 6);
console.log(
  "PASS home-affordability-calculator logic: 28/36 DTI front/back limits, 3 tiers, PITI+PMI & 3 presets",
);

// ── 2. Mortgage Refinance Calculator pure math checks ────────────────────────
const refi = load("src/lib/generators/refinanceCalculator.ts");

assert.deepEqual(
  refi.REFINANCE_PRESETS.map((p) => p.id),
  ["rate-drop-1pct", "shorten-15yr", "jumbo-refi"],
  "Refinance Calculator must include exact 3 presets",
);

{
  // Standard 1% rate drop: $360k @ 7.25% (27 yrs) -> 6.25% (30 yrs), $4,500 closing upfront
  const base = refi.calculateRefinance({
    currentBalance: 360000,
    currentRatePercent: 7.25,
    remainingYears: 27,
    newRatePercent: 6.25,
    newTermYears: 30,
    closingCosts: 4500,
    rollClosingCostsIntoLoan: false,
  });
  assert.equal(base.valid, true);
  assert.ok(base.monthlySavings > 250 && base.monthlySavings < 400);
  assert.equal(
    base.breakEvenMonths,
    Math.ceil(4500 / base.monthlySavings),
    "Break-even months must equal ceil(closingCosts / monthlySavings)",
  );
  approxEqual(
    base.netLifetimeSavings,
    base.currentTotalRemainingPayments - base.newTotalCostWithClosing,
    0.05,
  );
  approxEqual(
    base.netLifetimeSavings,
    base.grossInterestSaved - 4500,
    0.05,
    "Upfront closing: netLifetimeSavings must equal grossInterestSaved - closingCosts",
  );
  assert.ok(base.rateSensitivityRows.length >= 4);

  // Rolling closing costs into new loan
  const rolled = refi.calculateRefinance({
    currentBalance: 360000,
    currentRatePercent: 7.25,
    remainingYears: 27,
    newRatePercent: 6.25,
    newTermYears: 30,
    closingCosts: 4500,
    rollClosingCostsIntoLoan: true,
  });
  assert.equal(rolled.valid, true);
  assert.equal(rolled.newLoanBalance, 364500);
  assert.equal(rolled.upfrontClosingCosts, 0);
  assert.ok(
    rolled.newMonthlyPI > base.newMonthlyPI,
    "Rolling closing costs into loan must increase new monthly P&I",
  );
  assert.ok(
    rolled.netLifetimeSavings < base.netLifetimeSavings,
    "Rolling closing costs incurs extra interest over paying upfront",
  );

  // Shortening to 15-year fixed: monthly payment rises (no monthly break-even), huge lifetime savings
  const refi15 = refi.calculateRefinance(refi.REFINANCE_PRESETS[1].input);
  assert.equal(refi15.valid, true);
  assert.ok(refi15.monthlySavings < 0, "15-yr refi raises monthly payment");
  assert.equal(refi15.breakEvenMonths, null, "No monthly break-even when payment rises");
  assert.ok(
    refi15.netLifetimeSavings > 100000,
    "Shortening 25y -> 15y with -1% rate must save >$100k lifetime net",
  );

  // Zero closing costs -> immediate break-even (0 months)
  const zeroClose = refi.calculateRefinance({
    ...refi.DEFAULT_REFINANCE_INPUT,
    closingCosts: 0,
  });
  assert.equal(zeroClose.breakEvenMonths, 0);

  // Invalid guards
  assert.equal(
    refi.calculateRefinance({
      ...refi.DEFAULT_REFINANCE_INPUT,
      currentBalance: 0,
    }).valid,
    false,
  );
  assert.equal(
    refi.calculateRefinance({
      ...refi.DEFAULT_REFINANCE_INPUT,
      remainingYears: 0,
    }).valid,
    false,
  );
}

for (const preset of refi.REFINANCE_PRESETS) {
  const res = refi.calculateRefinance(preset.input);
  assert.equal(res.valid, true, `Refinance preset ${preset.id} must be valid`);
  const summary = refi.formatRefinanceSummary(res);
  assert.ok(summary.includes("US Mortgage Refinance Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/refinance-calculator"));
}
assert.ok(refi.REFINANCE_REFERENCE_TABLE.length >= 5);
console.log(
  "PASS refinance-calculator logic: monthly savings, break-even months, upfront vs rolled closing, 15-yr & 3 presets",
);

// ── 3. Rental Property Calculator pure math checks ───────────────────────────
const rp = load("src/lib/generators/rentalPropertyCalculator.ts");

assert.deepEqual(
  rp.RENTAL_PROPERTY_PRESETS.map((p) => p.id),
  ["single-family", "duplex", "condo"],
  "Rental Property Calculator must include exact 3 presets (Single-Family, Duplex, Condo)",
);

{
  // Hand-verifiable rental math:
  // $300,000 price, 20% down ($60,000), $10,000 closing -> $70,000 total cash invested, $240,000 loan @ 6% 30-yr ($1,438.92/mo)
  // $3,000/mo rent, 5% vacancy -> $150 vacancy, $2,850 effective monthly income
  // Tax $3,600/yr ($300/mo), Ins $1,200/yr ($100/mo), HOA $0, Maint $200/mo, Mgmt 10% of $2,850 = $285/mo
  // Monthly OpEx = 300 + 100 + 0 + 200 + 285 = $885/mo
  // Monthly NOI = 2,850 - 885 = $1,965/mo -> Annual NOI = $23,580
  // Cap Rate = 23,580 / 300,000 = 7.86%
  // Monthly Cash Flow = 1,965 - 1,438.92 = $526.08 -> Annual CF = $6,312.94
  // CoC = 6,312.94 / 70,000 = 9.0185%
  const exact = rp.calculateRentalProperty({
    purchasePrice: 300000,
    downPaymentPercent: 20,
    closingAndRehabCosts: 10000,
    interestRatePercent: 6,
    loanTermYears: 30,
    monthlyRent: 3000,
    vacancyRatePercent: 5,
    annualPropertyTax: 3600,
    annualInsurance: 1200,
    monthlyHoa: 0,
    monthlyMaintenance: 200,
    managementFeePercent: 10,
  });
  assert.equal(exact.valid, true);
  assert.equal(exact.downPaymentAmount, 60000);
  assert.equal(exact.totalCashInvested, 70000);
  assert.equal(exact.loanAmount, 240000);
  approxEqual(exact.monthlyVacancyLoss, 150, 0.01);
  approxEqual(exact.effectiveMonthlyIncome, 2850, 0.01);
  approxEqual(exact.monthlyManagement, 285, 0.01);
  approxEqual(exact.monthlyOperatingExpenses, 885, 0.01);
  approxEqual(exact.monthlyNoi, 1965, 0.01);
  approxEqual(exact.annualNoi, 23580, 0.05);
  approxEqual(exact.capRatePercent, 7.86, 0.01);
  approxEqual(exact.monthlyMortgagePI, 1438.92, 0.05);
  approxEqual(exact.monthlyCashFlow, 526.08, 0.05);
  approxEqual(exact.cashOnCashReturnPercent, 9.02, 0.02);
  approxEqual(exact.onePercentRuleRatio, 1.0, 0.01);
  approxEqual(exact.dscr, 23580 / (1438.92 * 12), 0.02);
  assert.equal(exact.rentSensitivityRows.length, 5);

  // All-cash purchase (100% down): $0 mortgage, cash flow === NOI
  const allCash = rp.calculateRentalProperty({
    ...rp.DEFAULT_RENTAL_PROPERTY_INPUT,
    downPaymentPercent: 100,
  });
  assert.equal(allCash.valid, true);
  assert.equal(allCash.loanAmount, 0);
  assert.equal(allCash.monthlyMortgagePI, 0);
  approxEqual(allCash.monthlyCashFlow, allCash.monthlyNoi, 0.01);

  // Invalid guards
  assert.equal(
    rp.calculateRentalProperty({
      ...rp.DEFAULT_RENTAL_PROPERTY_INPUT,
      purchasePrice: 0,
    }).valid,
    false,
  );
  assert.equal(
    rp.calculateRentalProperty({
      ...rp.DEFAULT_RENTAL_PROPERTY_INPUT,
      monthlyRent: 0,
    }).valid,
    false,
  );
}

for (const preset of rp.RENTAL_PROPERTY_PRESETS) {
  const res = rp.calculateRentalProperty(preset.input);
  assert.equal(res.valid, true, `Rental preset ${preset.id} must be valid`);
  const summary = rp.formatRentalPropertySummary(res);
  assert.ok(summary.includes("US Rental Property Investment Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/rental-property-calculator"));
}
assert.equal(rp.RENTAL_PROPERTY_REFERENCE_TABLE.length, 3);
console.log(
  "PASS rental-property-calculator logic: Monthly Cash Flow, Annual NOI, Cap Rate %, CoC %, DSCR & 3 presets",
);

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/home-affordability-calculator",
    file: "src/app/home-affordability-calculator/page.tsx",
    appFile: "src/components/generators/HomeAffordabilityCalculatorApp.tsx",
  },
  {
    path: "/refinance-calculator",
    file: "src/app/refinance-calculator/page.tsx",
    appFile: "src/components/generators/RefinanceCalculatorApp.tsx",
  },
  {
    path: "/rental-property-calculator",
    file: "src/app/rental-property-calculator/page.tsx",
    appFile: "src/components/generators/RentalPropertyCalculatorApp.tsx",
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
    "/mortgage-calculator",
    "/rent-vs-buy-calculator",
    "/down-payment-calculator",
    "/heloc-calculator",
    "/roi-calculator",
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
    file: "src/app/mortgage-calculator/page.tsx",
    title: 'const TITLE = "Mortgage Calculator — Monthly PITI, PMI & Amortization";',
  },
  {
    file: "src/app/rent-vs-buy-calculator/page.tsx",
    title: 'const TITLE = "Rent vs Buy Calculator — US Break-Even & Net Worth";',
  },
  {
    file: "src/app/down-payment-calculator/page.tsx",
    title: 'const TITLE = "Down Payment Calculator — Home Cash, Closing Costs & PMI";',
  },
  {
    file: "src/app/heloc-calculator/page.tsx",
    title: 'const TITLE = "HELOC Calculator — Home Equity Line, Draw & Repayment";',
  },
  {
    file: "src/app/roi-calculator/page.tsx",
    title: 'const TITLE = "ROI Calculator — Total Return, Net Gain & Annualized ROI";',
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
  "PASS Item #1524 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.",
);
