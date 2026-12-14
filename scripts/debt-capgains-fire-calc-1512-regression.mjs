// Regression test for /debt-snowball-calculator, /capital-gains-tax-calculator & /fire-calculator (Item #1512).
// Run: node scripts/debt-capgains-fire-calc-1512-regression.mjs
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

// ── 1. Debt Snowball vs Avalanche pure math checks ───────────────────────────
const debt = load("src/lib/generators/debtSnowballCalculator.ts");

assert.deepEqual(
  debt.DEBT_SNOWBALL_PRESETS.map((p) => p.id),
  ["us-household-mix", "three-card-stack", "recent-grad-paydown"],
  "Debt Snowball must include exact 3 US presets",
);

{
  const def = debt.calculateDebtSnowball(debt.DEFAULT_DEBT_SNOWBALL_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.debtCount, 4);
  assert.equal(def.totalDebt, 41100);
  assert.equal(def.totalMinimumPayment, 805);
  assert.equal(def.totalMonthlyBudget, 1105);
  assert.ok(
    def.avalanche.totalInterest <= def.snowball.totalInterest,
    "Avalanche must never cost more interest than Snowball",
  );
  assert.ok(
    def.avalancheInterestSavingsVsSnowball > 0,
    "US Household Mix should show positive Avalanche interest savings vs Snowball",
  );
  assert.equal(
    def.snowball.milestones[0].id,
    "d4",
    "Snowball must pay smallest balance ($2,400 Store Card) first",
  );
  assert.equal(
    def.avalanche.milestones[0].id,
    "d1",
    "Avalanche must target highest APR (22.99% Visa Card) first",
  );
  assert.ok(
    def.avalancheInterestSavingsVsMin > 1000 && def.avalancheMonthsSavedVsMin > 10,
    "Extra $300/mo budget must beat minimums-only substantially",
  );
}

// 0% APR edge case & negative amortization stall detection
{
  const zeroApr = debt.calculateDebtSnowball({
    extraMonthlyBudget: 100,
    debts: [
      { id: "z1", name: "Promo Card", category: "credit-card", balance: 1200, aprPercent: 0, minPayment: 100 },
      { id: "z2", name: "Zero Loan", category: "personal-loan", balance: 2400, aprPercent: 0, minPayment: 100 },
    ],
  });
  assert.equal(zeroApr.valid, true);
  assert.equal(zeroApr.snowball.totalInterest, 0);
  assert.equal(zeroApr.avalanche.totalInterest, 0);
  assert.equal(zeroApr.snowball.months, 12, "$3,600 / $300 = 12 months at 0% APR");
  assert.equal(zeroApr.avalanche.months, 12);

  const stalled = debt.calculateDebtSnowball({
    extraMonthlyBudget: 0,
    debts: [
      { id: "s1", name: "High APR", category: "credit-card", balance: 10000, aprPercent: 30, minPayment: 100 },
    ],
  });
  assert.equal(stalled.valid, false, "Payment below monthly interest must flag stalled/invalid");
}

for (const preset of debt.DEBT_SNOWBALL_PRESETS) {
  const res = debt.calculateDebtSnowball(preset.input);
  assert.equal(res.valid, true, `Debt preset ${preset.id} must be valid`);
  assert.ok(res.avalanche.totalInterest <= res.snowball.totalInterest);
  const csv = debt.buildDebtPayoffCsv(res).trim().split("\n");
  assert.equal(csv.length, 1 + res.debtCount * 2, "CSV has header + Snowball & Avalanche rows");
  const summary = debt.formatDebtSnowballSummary(res);
  assert.ok(summary.includes("Debt Snowball"));
  assert.ok(summary.includes("Debt Avalanche"));
  assert.ok(summary.includes("https://randomtopics.app/debt-snowball-calculator"));
}
assert.ok(debt.DEBT_SNOWBALL_BENCHMARK_TABLE.length >= 5);
console.log("PASS debt-snowball-calculator logic: Snowball vs Avalanche ordering, interest savings, 0% APR, stall guard, CSV & 3 presets");

// ── 2. Capital Gains Tax Calculator (2026 Federal) pure math checks ──────────
const cg = load("src/lib/generators/capitalGainsTaxCalculator.ts");

assert.deepEqual(
  cg.CAPITAL_GAINS_PRESETS.map((p) => p.id),
  ["etf-long-term", "short-term-swing", "mfj-large-sale"],
  "Capital Gains must include exact 3 US presets",
);

// Default preset: Single, $25k -> $45k ($20k LTCG), $85k income => entirely inside 15% LTCG ($49,450 - $545,500)
{
  const def = cg.calculateCapitalGainsTax(cg.DEFAULT_CAPITAL_GAINS_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.capitalGain, 20000);
  approxEqual(def.longTerm.baseFederalTax, 3000, 0.01, "$20k * 15% = $3,000");
  approxEqual(def.longTerm.effectiveTaxRatePercent, 15, 0.01);
  approxEqual(def.longTerm.netProfitAfterTax, 17000, 0.01);
  assert.ok(def.shortTerm.totalFederalTax > def.longTerm.totalFederalTax, "Short-term must exceed long-term tax");
  assert.ok(def.longTermTaxSavings > 1000);
}

// 0% LTCG bracket, cross-bracket stacking, 3.8% NIIT, and capital loss edge cases
{
  const zeroPct = cg.calculateCapitalGainsTax({
    buyPrice: 10000,
    sellPrice: 30000,
    holdingPeriod: "long-term",
    filingStatus: "single",
    taxableAnnualIncome: 25000,
    includeNiit: false,
  });
  assert.equal(zeroPct.longTerm.totalFederalTax, 0, "$25k + $20k = $45k <= $49,450 Single 0% LTCG cap");

  // Stacking across 0% -> 15% Single threshold ($49,450)
  const straddle = cg.calculateCapitalGainsTax({
    buyPrice: 10000,
    sellPrice: 30000,
    holdingPeriod: "long-term",
    filingStatus: "single",
    taxableAnnualIncome: 40000,
    includeNiit: false,
  });
  // $9,450 @ 0% + $10,550 @ 15% = $1,582.50
  approxEqual(straddle.longTerm.baseFederalTax, 1582.5, 0.01, "Straddling 0%/15% LTCG bracket");
  assert.equal(straddle.longTerm.slices.length, 2);

  // NIIT 3.8% surtax for MFJ above $250k threshold
  const mfjNiit = cg.calculateCapitalGainsTax({
    buyPrice: 120000,
    sellPrice: 240000,
    holdingPeriod: "long-term",
    filingStatus: "married-joint",
    taxableAnnualIncome: 180000,
    includeNiit: true,
  });
  // Total = $300k; excess over $250k = $50k; NIIT = $50k * 3.8% = $1,900
  approxEqual(mfjNiit.longTerm.niitTax, 1900, 0.01, "MFJ NIIT = $50k * 3.8% = $1,900");
  approxEqual(mfjNiit.longTerm.baseFederalTax, 18000, 0.01, "$120k * 15% = $18,000");
  approxEqual(mfjNiit.longTerm.totalFederalTax, 19900, 0.01);

  // Head of Household 0% bracket ($66,200)
  const hohZero = cg.calculateCapitalGainsTax({
    buyPrice: 5000,
    sellPrice: 15000,
    holdingPeriod: "long-term",
    filingStatus: "head-of-household",
    taxableAnnualIncome: 55000,
    includeNiit: false,
  });
  assert.equal(hohZero.longTerm.totalFederalTax, 0, "$55k + $10k = $65k <= $66,200 HOH 0% LTCG cap");

  // Capital loss
  const loss = cg.calculateCapitalGainsTax({
    buyPrice: 20000,
    sellPrice: 14000,
    holdingPeriod: "short-term",
    filingStatus: "single",
    taxableAnnualIncome: 100000,
    includeNiit: true,
  });
  assert.equal(loss.isLoss, true);
  assert.equal(loss.capitalGain, -6000);
  assert.equal(loss.selected.totalFederalTax, 0);
}

for (const preset of cg.CAPITAL_GAINS_PRESETS) {
  const res = cg.calculateCapitalGainsTax(preset.input);
  assert.equal(res.valid, true, `Capital Gains preset ${preset.id} must be valid`);
  const summary = cg.formatCapitalGainsSummary(res);
  assert.ok(summary.includes("2026 US Federal Capital Gains Tax Estimate"));
  assert.ok(summary.includes("For informational estimates only"));
  assert.ok(summary.includes("https://randomtopics.app/capital-gains-tax-calculator"));
}
assert.ok(cg.FEDERAL_2026_LTCG_REFERENCE_TABLE.length >= 4);
console.log("PASS capital-gains-tax-calculator logic: 2026 Single/MFJ/HOH brackets, stacking, 3.8% NIIT, loss handling & 3 presets");

// ── 3. FIRE Calculator pure math checks ──────────────────────────────────────
const fire = load("src/lib/generators/fireCalculator.ts");

assert.deepEqual(
  fire.FIRE_PRESETS.map((p) => p.id),
  ["regular-fire", "lean-fire-sprinter", "fat-fire-household"],
  "FIRE Calculator must include exact 3 US presets",
);

{
  const def = fire.calculateFire(fire.DEFAULT_FIRE_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.spendingMultiplier, 25);
  assert.equal(def.regular.targetNumber, 55000 * 25, "4% rule Regular FIRE = 25x spending");
  assert.equal(def.lean.targetNumber, 55000 * 0.75 * 25, "Lean FIRE = 0.75x Regular");
  assert.equal(def.fat.targetNumber, 55000 * 1.5 * 25, "Fat FIRE = 1.5x Regular");
  assert.ok(
    def.lean.yearsRemaining < def.regular.yearsRemaining &&
      def.regular.yearsRemaining < def.fat.yearsRemaining,
    "Years remaining must order strictly: Lean < Regular < Fat",
  );
  assert.ok(def.schedule.length >= 15);
}

// Already reached FIRE, 0% return linear math, and unreachable guard
{
  const reached = fire.calculateFire({
    currentAge: 45,
    annualSpending: 50000,
    annualSavings: 20000,
    currentInvestedAssets: 2000000,
    expectedReturnPercent: 7,
    withdrawalRatePercent: 4,
  });
  assert.equal(reached.lean.alreadyReached, true);
  assert.equal(reached.regular.alreadyReached, true);
  assert.equal(reached.fat.alreadyReached, true);
  assert.equal(reached.regular.yearsRemaining, 0);

  const zeroRet = fire.calculateFire({
    currentAge: 30,
    annualSpending: 40000, // Regular FIRE = $1,000,000
    annualSavings: 50000,
    currentInvestedAssets: 0,
    expectedReturnPercent: 0,
    withdrawalRatePercent: 4,
  });
  approxEqual(zeroRet.regular.yearsRemaining, 20, 0.01, "$1M / $50k at 0% = exactly 20 yrs");
  approxEqual(zeroRet.lean.yearsRemaining, 15, 0.01, "$750k / $50k at 0% = exactly 15 yrs");
  approxEqual(zeroRet.fat.yearsRemaining, 30, 0.01, "$1.5M / $50k at 0% = exactly 30 yrs");

  const unreachable = fire.calculateFire({
    currentAge: 30,
    annualSpending: 60000,
    annualSavings: 0,
    currentInvestedAssets: 0,
    expectedReturnPercent: 0,
    withdrawalRatePercent: 4,
  });
  assert.equal(unreachable.valid, true);
  assert.equal(unreachable.regular.reachable, false);
  assert.equal(unreachable.regular.yearsRemaining, null);
}

for (const preset of fire.FIRE_PRESETS) {
  const res = fire.calculateFire(preset.input);
  assert.equal(res.valid, true, `FIRE preset ${preset.id} must be valid`);
  const csv = fire.buildFireCsv(res).trim().split("\n");
  assert.equal(csv.length, res.schedule.length + 1);
  const summary = fire.formatFireSummary(res);
  assert.ok(summary.includes("Lean FIRE"));
  assert.ok(summary.includes("Regular FIRE"));
  assert.ok(summary.includes("Fat FIRE"));
  assert.ok(summary.includes("https://randomtopics.app/fire-calculator"));
}
assert.equal(
  fire.calculateFire({ ...fire.DEFAULT_FIRE_INPUT, annualSpending: 0 }).valid,
  false,
);
assert.ok(fire.FIRE_REFERENCE_TABLE.length >= 5);
console.log("PASS fire-calculator logic: Lean/Regular/Fat targets, 4% rule, 0% return, reached/unreachable guards, CSV & 3 presets");

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/debt-snowball-calculator",
    file: "src/app/debt-snowball-calculator/page.tsx",
    appFile: "src/components/generators/DebtSnowballCalculatorApp.tsx",
  },
  {
    path: "/capital-gains-tax-calculator",
    file: "src/app/capital-gains-tax-calculator/page.tsx",
    appFile: "src/components/generators/CapitalGainsTaxCalculatorApp.tsx",
  },
  {
    path: "/fire-calculator",
    file: "src/app/fire-calculator/page.tsx",
    appFile: "src/components/generators/FireCalculatorApp.tsx",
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
  for (const target of [
    "/credit-card-payoff-calculator",
    "/401k-calculator",
    "/roth-ira-calculator",
    "/net-worth-calculator",
    "/retirement-calculator",
    "/",
  ]) {
    assert.ok(src.includes(`href="${target}"`), `${path}: must native-link ${target}`);
  }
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
  "src/app/credit-card-payoff-calculator/page.tsx",
  "src/app/401k-calculator/page.tsx",
  "src/app/roth-ira-calculator/page.tsx",
  "src/app/net-worth-calculator/page.tsx",
  "src/app/retirement-calculator/page.tsx",
];
for (const file of SIBLING_FILES) {
  const src = read(file);
  for (const { path } of NEW_ROUTES) {
    assert.ok(src.includes(path), `${file}: missing backlink to ${path}`);
  }
}

// Verify GeneratorPageShell reserves 300px ToolSidebar column (PR #419 CLS 0 guard)
assert.ok(
  read("src/components/generators/GeneratorPageShell.tsx").includes("xl:max-w-[calc(100%-332px)]"),
  "GeneratorPageShell must preserve PR #419 300px ToolSidebar reservation",
);

// Verify ToolSidebar renders cleanly with >= 4 native <a href> links for all 3 new paths
const ToolSidebar = load("src/components/ToolSidebar.tsx").default;
for (const { path } of NEW_ROUTES) {
  const html = renderToStaticMarkup(React.createElement(ToolSidebar, { path, locale: "en" }));
  assert.match(html, /^<aside\b/, `${path}: ToolSidebar must render <aside>`);
  assert.ok(html.includes('data-mv-sidebar="true"'), `${path}: ToolSidebar missing data-mv-sidebar`);
  assert.ok(html.includes("xl:w-[300px]"), `${path}: ToolSidebar must be 300px on xl`);
  const hrefs = [...html.matchAll(/href="(\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.length >= 4 && !hrefs.includes(path), `${path}: ToolSidebar must render >=4 other tool links`);
}

console.log("PASS Item #1512 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
