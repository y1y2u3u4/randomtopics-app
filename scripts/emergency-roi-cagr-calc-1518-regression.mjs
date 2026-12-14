// Regression test for /emergency-fund-calculator, /roi-calculator & /cagr-calculator (Item #1518).
// Run: node scripts/emergency-roi-cagr-calc-1518-regression.mjs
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

// ── 1. Emergency Fund Calculator pure math checks ────────────────────────────
const ef = load("src/lib/generators/emergencyFundCalculator.ts");

assert.deepEqual(
  ef.EMERGENCY_FUND_PRESETS.map((p) => p.id),
  ["single-renter", "family-of-four", "freelancer-solo"],
  "Emergency Fund must include exact 3 US household presets",
);

{
  const refDec2026 = { year: 2026, monthIndex: 11 }; // Dec 2026

  // Default preset: $3,450/mo bills -> 3/6/9/12 targets = $10,350 / $20,700 / $31,050 / $41,400
  const def = ef.calculateEmergencyFund(ef.DEFAULT_EMERGENCY_FUND_INPUT, refDec2026);
  assert.equal(def.valid, true);
  assert.equal(def.monthlyEssentialExpenses, 3450);
  assert.equal(def.annualEssentialExpenses, 41400);
  assert.deepEqual(
    def.tiers.map((t) => t.months),
    [3, 6, 9, 12],
  );
  assert.deepEqual(
    def.tiers.map((t) => t.targetAmount),
    [10350, 20700, 31050, 41400],
  );
  assert.equal(def.activeTier.months, 6);
  assert.equal(def.activeTier.remainingGap, 15700);
  assert.ok(def.activeTier.monthsToGoal > 0 && def.activeTier.monthsToGoal < 27);

  // Exact 0% APY linear timeline check
  const linear = ef.calculateEmergencyFund(
    {
      expenses: {
        housing: 2000,
        groceries: 600,
        utilities: 200,
        healthInsurance: 300,
        transportation: 400,
        debtPayments: 500,
      },
      targetMonths: 6,
      currentSavings: 6000,
      monthlyContribution: 1000,
      apyPercent: 0,
    },
    refDec2026,
  );
  assert.equal(linear.valid, true);
  assert.equal(linear.monthlyEssentialExpenses, 4000);
  assert.equal(linear.activeTier.targetAmount, 24000);
  assert.equal(linear.activeTier.remainingGap, 18000);
  assert.equal(linear.activeTier.monthsToGoal, 18, "($24k - $6k) / $1k = 18 months");
  assert.equal(linear.activeTier.targetDateLabel, "Jun 2028");

  // Already funded tier check
  const funded = ef.calculateEmergencyFund(
    {
      expenses: {
        housing: 1500,
        groceries: 500,
        utilities: 150,
        healthInsurance: 200,
        transportation: 150,
        debtPayments: 0,
      },
      targetMonths: 3,
      currentSavings: 10000,
      monthlyContribution: 500,
      apyPercent: 4,
    },
    refDec2026,
  );
  assert.equal(funded.valid, true);
  assert.equal(funded.activeTier.targetAmount, 7500);
  assert.equal(funded.activeTier.isFunded, true);
  assert.equal(funded.activeTier.monthsToGoal, 0);
  assert.equal(funded.activeTier.targetDateLabel, "Funded Now");

  // Zero expenses guard
  const zeroExp = ef.calculateEmergencyFund(
    {
      expenses: {
        housing: 0,
        groceries: 0,
        utilities: 0,
        healthInsurance: 0,
        transportation: 0,
        debtPayments: 0,
      },
      targetMonths: 6,
      currentSavings: 1000,
      monthlyContribution: 500,
      apyPercent: 0,
    },
    refDec2026,
  );
  assert.equal(zeroExp.valid, false, "Zero total monthly expenses must fail cleanly");

  // Zero contribution & zero APY with gap -> null monthsToGoal
  const stalled = ef.calculateEmergencyFund(
    {
      expenses: {
        housing: 1000,
        groceries: 0,
        utilities: 0,
        healthInsurance: 0,
        transportation: 0,
        debtPayments: 0,
      },
      targetMonths: 3,
      currentSavings: 500,
      monthlyContribution: 0,
      apyPercent: 0,
    },
    refDec2026,
  );
  assert.equal(stalled.valid, true);
  assert.equal(stalled.activeTier.monthsToGoal, null);
}

for (const preset of ef.EMERGENCY_FUND_PRESETS) {
  const res = ef.calculateEmergencyFund(preset.input, { year: 2026, monthIndex: 11 });
  assert.equal(res.valid, true, `Emergency Fund preset ${preset.id} must be valid`);
  const summary = ef.formatEmergencyFundSummary(res);
  assert.ok(summary.includes("Emergency Fund Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/emergency-fund-calculator"));
}
assert.ok(ef.EMERGENCY_FUND_BENCHMARK_TABLE.length >= 5);
console.log("PASS emergency-fund-calculator logic: 6 expense buckets, 3/6/9/12 tiers, HYSA/0% timeline, target date & 3 presets");

// ── 2. ROI Calculator pure math checks ───────────────────────────────────────
const roi = load("src/lib/generators/roiCalculator.ts");

assert.deepEqual(
  roi.ROI_PRESETS.map((p) => p.id),
  ["stocks-sp500", "real-estate", "paid-ads"],
  "ROI Calculator must include exact 3 presets (Stocks, Real Estate, Paid Ads)",
);

{
  // Stocks default: $25,000 -> $42,500 over 5 years
  const def = roi.calculateRoi(roi.DEFAULT_ROI_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.netGain, 17500);
  approxEqual(def.totalRoiPercent, 70, 0.01, "17500 / 25000 = 70% total ROI");
  approxEqual(def.annualizedRoiPercent, (Math.pow(42500 / 25000, 1 / 5) - 1) * 100, 0.02);
  approxEqual(def.investmentMultiple, 1.7, 0.001);
  assert.equal(def.isLoss, false);
  assert.ok(def.horizonTable.length >= 6);

  // Net Gain input mode + months holding period: $10,000 + $2,100 gain over 24 months (2 years) -> 21% total, 10% annualized
  const netMode = roi.calculateRoi({
    mode: "net-gain",
    initialInvestment: 10000,
    finalValue: 0,
    netGain: 2100,
    duration: 24,
    durationUnit: "months",
  });
  assert.equal(netMode.valid, true);
  assert.equal(netMode.finalValue, 12100);
  assert.equal(netMode.holdingYears, 2);
  approxEqual(netMode.totalRoiPercent, 21, 0.01);
  approxEqual(netMode.annualizedRoiPercent, 10, 0.02, "1.21^(1/2) - 1 = 10% annualized");

  // Loss scenario
  const loss = roi.calculateRoi({
    mode: "final-value",
    initialInvestment: 10000,
    finalValue: 7500,
    netGain: 0,
    duration: 2,
    durationUnit: "years",
  });
  assert.equal(loss.valid, true);
  assert.equal(loss.isLoss, true);
  assert.equal(loss.netGain, -2500);
  approxEqual(loss.totalRoiPercent, -25, 0.01);
  approxEqual(loss.annualizedRoiPercent, -13.397, 0.02);

  // Zero initial investment guard
  assert.equal(
    roi.calculateRoi({
      mode: "final-value",
      initialInvestment: 0,
      finalValue: 5000,
      netGain: 0,
      duration: 1,
      durationUnit: "years",
    }).valid,
    false,
  );
  // Zero holding period guard
  assert.equal(
    roi.calculateRoi({
      mode: "final-value",
      initialInvestment: 5000,
      finalValue: 6000,
      netGain: 0,
      duration: 0,
      durationUnit: "months",
    }).valid,
    false,
  );
}

for (const preset of roi.ROI_PRESETS) {
  const res = roi.calculateRoi(preset.input);
  assert.equal(res.valid, true, `ROI preset ${preset.id} must be valid`);
  const summary = roi.formatRoiSummary(res);
  assert.ok(summary.includes("ROI Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/roi-calculator"));
}
assert.ok(roi.ROI_BENCHMARK_TABLE.length >= 5);
console.log("PASS roi-calculator logic: final-value/net-gain dual mode, years/months, annualized ROI, loss guard & 3 presets");

// ── 3. CAGR Calculator pure math checks ──────────────────────────────────────
const cagr = load("src/lib/generators/cagrCalculator.ts");

assert.deepEqual(
  cagr.CAGR_PRESETS.map((p) => p.id),
  ["sp500-decade", "saas-arr", "forecast-20yr"],
  "CAGR Calculator must include exact 3 presets",
);

{
  // Mode 1: Solve CAGR ($10,000 -> $25,937.42 over 10 yrs => 10.00% CAGR)
  const solve = cagr.calculateCagr(cagr.DEFAULT_CAGR_INPUT);
  assert.equal(solve.valid, true);
  assert.equal(solve.mode, "solve-cagr");
  approxEqual(solve.cagrPercent, 10, 0.01, "$10k -> $25,937.42 in 10 yrs = 10% CAGR");
  approxEqual(solve.totalGain, 15937.42, 0.05);
  approxEqual(solve.totalGrowthPercent, 159.37, 0.05);
  approxEqual(solve.growthMultiple, 2.5937, 0.01);
  approxEqual(solve.doublingYears, Math.log(2) / Math.log(1.1), 0.05);
  assert.equal(solve.schedule.length, 10);
  approxEqual(solve.schedule[9].endValue, 25937.42, 0.1);

  // Mode 2: Project Ending Value ($50,000 at 8% CAGR over 20 yrs -> $233,047.86)
  const proj = cagr.calculateCagr(cagr.CAGR_PRESETS[2].input);
  assert.equal(proj.valid, true);
  assert.equal(proj.mode, "project-ending");
  approxEqual(proj.endingValue, 50000 * Math.pow(1.08, 20), 0.1);
  assert.equal(proj.schedule.length, 20);
  approxEqual(proj.schedule[19].endValue, proj.endingValue, 0.1);

  // Fractional years schedule check (3.5 years -> 4 rows: Year 1, 2, 3, Year 3.5)
  const frac = cagr.calculateCagr({
    mode: "project-ending",
    beginningValue: 1000,
    endingValue: 0,
    cagrPercent: 10,
    years: 3.5,
  });
  assert.equal(frac.valid, true);
  assert.equal(frac.schedule.length, 4);
  assert.equal(frac.schedule[3].label, "Year 3.5");
  approxEqual(frac.endingValue, 1000 * Math.pow(1.1, 3.5), 0.05);

  // Negative CAGR check
  const neg = cagr.calculateCagr({
    mode: "solve-cagr",
    beginningValue: 10000,
    endingValue: 6400,
    cagrPercent: 0,
    years: 2,
  });
  assert.equal(neg.valid, true);
  assert.equal(neg.isDecline, true);
  approxEqual(neg.cagrPercent, -20, 0.01, "0.8^2 = 0.64 -> -20% CAGR");
  assert.equal(neg.doublingYears, null);

  // Guards: zero beginning, zero ending in solve mode, zero years
  assert.equal(
    cagr.calculateCagr({
      mode: "solve-cagr",
      beginningValue: 0,
      endingValue: 1000,
      cagrPercent: 0,
      years: 5,
    }).valid,
    false,
  );
  assert.equal(
    cagr.calculateCagr({
      mode: "solve-cagr",
      beginningValue: 1000,
      endingValue: 0,
      cagrPercent: 0,
      years: 5,
    }).valid,
    false,
  );
  assert.equal(
    cagr.calculateCagr({
      mode: "project-ending",
      beginningValue: 1000,
      endingValue: 0,
      cagrPercent: 10,
      years: 0,
    }).valid,
    false,
  );
}

for (const preset of cagr.CAGR_PRESETS) {
  const res = cagr.calculateCagr(preset.input);
  assert.equal(res.valid, true, `CAGR preset ${preset.id} must be valid`);
  const summary = cagr.formatCagrSummary(res);
  assert.ok(summary.includes("CAGR Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/cagr-calculator"));
}
assert.ok(cagr.CAGR_MULTIPLIER_TABLE.length >= 6);
console.log("PASS cagr-calculator logic: dual solve/forecast mode, yearly compounding table, fractional/negative guards & 3 presets");

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/emergency-fund-calculator",
    file: "src/app/emergency-fund-calculator/page.tsx",
    appFile: "src/components/generators/EmergencyFundCalculatorApp.tsx",
  },
  {
    path: "/roi-calculator",
    file: "src/app/roi-calculator/page.tsx",
    appFile: "src/components/generators/RoiCalculatorApp.tsx",
  },
  {
    path: "/cagr-calculator",
    file: "src/app/cagr-calculator/page.tsx",
    appFile: "src/components/generators/CagrCalculatorApp.tsx",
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
    "/savings-calculator",
    "/investment-calculator",
    "/profit-margin-calculator",
    "/break-even-calculator",
    "/budget-calculator",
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

// Verify bidirectional SSR cross-links from required sibling pages & homepage,
// and verify zero existing page TITLE modifications.
const SIBLING_FILES = [
  { file: "src/app/page.tsx", title: null },
  {
    file: "src/app/savings-calculator/page.tsx",
    title: 'const TITLE = "Savings Calculator — High-Yield APY & Goal Growth";',
  },
  {
    file: "src/app/investment-calculator/page.tsx",
    title: 'const TITLE = "Investment Calculator — Index Fund Return & 3 Scenarios";',
  },
  {
    file: "src/app/profit-margin-calculator/page.tsx",
    title: 'const TITLE = "Profit Margin Calculator — Gross Margin, Profit & Price";',
  },
  {
    file: "src/app/break-even-calculator/page.tsx",
    title: 'const TITLE = "Break-Even Calculator — Units, Revenue & Target Profit";',
  },
  {
    file: "src/app/budget-calculator/page.tsx",
    title: 'const TITLE = "50/30/20 Budget Calculator — Monthly Income & Expense Plan";',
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
  "PASS Item #1518 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.",
);
