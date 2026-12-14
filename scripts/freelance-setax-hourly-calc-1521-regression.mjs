// Regression test for /freelance-rate-calculator, /self-employment-tax-calculator & /hourly-to-salary-calculator (Item #1521).
// Run: node scripts/freelance-setax-hourly-calc-1521-regression.mjs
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

// ── 1. Freelance Rate Calculator pure math checks ────────────────────────────
const fr = load("src/lib/generators/freelanceRateCalculator.ts");

assert.deepEqual(
  fr.FREELANCE_RATE_PRESETS.map((p) => p.id),
  ["designer", "developer", "consultant"],
  "Freelance Rate Calculator must include exact 3 presets (Designer, Developer, Consultant)",
);

{
  // Exact Schedule C accounting test: $80k net, $10k expenses, 20% tax, 2 wks PTO, 25 billable hrs/wk
  // Pre-tax profit = 80000 / 0.8 = 100000; Taxes = 20000; Gross = 110000
  // Working weeks = 50; Billable hrs = 1250; Min hourly = 110000 / 1250 = $88.00/hr; Day 8h = $704; Weekly = $2200
  const exact = fr.calculateFreelanceRate({
    targetNetAnnual: 80000,
    annualExpenses: 10000,
    combinedTaxRatePercent: 20,
    ptoWeeks: 2,
    billableHoursPerWeek: 25,
  });
  assert.equal(exact.valid, true);
  assert.equal(exact.workingWeeks, 50);
  assert.equal(exact.annualBillableHours, 1250);
  approxEqual(exact.requiredPreTaxProfit, 100000, 0.01);
  approxEqual(exact.estimatedAnnualTaxes, 20000, 0.01);
  approxEqual(exact.requiredGrossRevenue, 110000, 0.01);
  approxEqual(exact.minimumHourlyRate, 88, 0.01);
  approxEqual(exact.dayRateFullDay, 704, 0.01);
  approxEqual(exact.weeklyRevenue, 2200, 0.01);
  approxEqual(exact.monthlyGrossRevenue, 110000 / 12, 0.05);
  assert.equal(exact.projectQuotes.length, 5);
  const sprint40 = exact.projectQuotes.find((q) => q.hours === 40);
  approxEqual(sprint40.baseQuote, 3520, 0.01);
  approxEqual(sprint40.bufferedQuote, 4048, 0.01);
  assert.equal(exact.billableSensitivity.length, 5);

  // Invalid guards
  assert.equal(
    fr.calculateFreelanceRate({
      targetNetAnnual: 0,
      annualExpenses: 5000,
      combinedTaxRatePercent: 25,
      ptoWeeks: 4,
      billableHoursPerWeek: 25,
    }).valid,
    false,
  );
  assert.equal(
    fr.calculateFreelanceRate({
      targetNetAnnual: 80000,
      annualExpenses: 5000,
      combinedTaxRatePercent: 95,
      ptoWeeks: 4,
      billableHoursPerWeek: 25,
    }).valid,
    false,
  );
  assert.equal(
    fr.calculateFreelanceRate({
      targetNetAnnual: 80000,
      annualExpenses: 5000,
      combinedTaxRatePercent: 25,
      ptoWeeks: 52,
      billableHoursPerWeek: 25,
    }).valid,
    false,
  );
  assert.equal(
    fr.calculateFreelanceRate({
      targetNetAnnual: 80000,
      annualExpenses: 5000,
      combinedTaxRatePercent: 25,
      ptoWeeks: 4,
      billableHoursPerWeek: 0,
    }).valid,
    false,
  );
}

for (const preset of fr.FREELANCE_RATE_PRESETS) {
  const res = fr.calculateFreelanceRate(preset.input);
  assert.equal(res.valid, true, `Freelance preset ${preset.id} must be valid`);
  const summary = fr.formatFreelanceRateSummary(res);
  assert.ok(summary.includes("Freelance Rate Calculator Summary"));
  assert.ok(summary.includes("not CPA, legal, or financial advice"));
  assert.ok(summary.includes("https://randomtopics.app/freelance-rate-calculator"));
}
assert.ok(fr.FREELANCE_RATE_BENCHMARK_TABLE.length >= 5);
console.log(
  "PASS freelance-rate-calculator logic: Schedule C gross-up, hourly/day/weekly/project quotes, sensitivity & 3 presets",
);

// ── 2. Self-Employment Tax Calculator pure math checks ───────────────────────
const se = load("src/lib/generators/selfEmploymentTaxCalculator.ts");

assert.deepEqual(
  se.SE_TAX_PRESETS.map((p) => p.id),
  ["side-hustle-35k", "freelancer-95k", "consultant-240k"],
  "Self-Employment Tax Calculator must include exact 3 presets",
);

{
  // Standard full-time 1099 below SS cap & Additional Medicare ($100,000 net, Single, $0 W-2)
  // SE Base = 92,350; SS (12.4%) = 11,451.40; Medicare (2.9%) = 2,678.15; Total SE = 14,129.55
  // 50% deduction = 7,064.78; Quarterly SE = 3,532.39
  const mid = se.calculateSelfEmploymentTax({
    netSeIncome: 100000,
    filingStatus: "single",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 0,
  });
  assert.equal(mid.valid, true);
  assert.equal(mid.belowThreshold, false);
  approxEqual(mid.seTaxableBase, 92350, 0.01);
  approxEqual(mid.socialSecurityTax, 11451.4, 0.02);
  approxEqual(mid.regularMedicareTax, 2678.15, 0.02);
  assert.equal(mid.additionalMedicareTax, 0);
  approxEqual(mid.totalSeTax, 14129.55, 0.02);
  approxEqual(mid.seTaxDeduction50Percent, 7064.78, 0.02);
  approxEqual(mid.quarterlySeTaxOnly, 3532.39, 0.02);
  assert.equal(mid.ssCapReached, false);
  assert.equal(mid.quarterlySchedule.length, 4);

  // High-earner triggering BOTH 2026 SS cap ($184,500) AND 0.9% Additional Medicare ($200k Single)
  // Net SE = $240,000 -> SE Base = 221,640
  // SS capped at 184,500 * 12.4% = 22,878.00
  // Regular Medicare = 221,640 * 2.9% = 6,427.56
  // Base SE = 29,305.56 -> 50% deduction = 14,652.78 (MUST exclude 0.9% Addl Medicare!)
  // Addl Medicare = (221,640 - 200,000) * 0.9% = 21,640 * 0.009 = 194.76
  // Total SE = 29,500.32
  const high = se.calculateSelfEmploymentTax({
    netSeIncome: 240000,
    filingStatus: "single",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 20,
  });
  assert.equal(high.valid, true);
  assert.equal(high.ssCapReached, true);
  assert.equal(high.additionalMedicareTriggered, true);
  approxEqual(high.seTaxableBase, 221640, 0.02);
  approxEqual(high.socialSecurityTax, 22878, 0.02);
  approxEqual(high.regularMedicareTax, 6427.56, 0.02);
  approxEqual(high.additionalMedicareTax, 194.76, 0.02);
  approxEqual(high.totalSeTax, 29500.32, 0.02);
  approxEqual(
    high.seTaxDeduction50Percent,
    14652.78,
    0.02,
    "50% SE deduction must exclude 0.9% Additional Medicare Tax",
  );
  assert.ok(high.quarterlyTotalEstimatedTax > high.quarterlySeTaxOnly);

  // MFJ threshold ($250k) vs MFS threshold ($125k)
  const mfj = se.calculateSelfEmploymentTax({
    netSeIncome: 240000,
    filingStatus: "mfj",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 0,
  });
  assert.equal(mfj.additionalMedicareTax, 0, "221,640 SE base is below $250k MFJ threshold");

  const mfs = se.calculateSelfEmploymentTax({
    netSeIncome: 150000,
    filingStatus: "mfs",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 0,
  });
  // SE Base = 138,525 > 125,000 -> excess = 13,525 * 0.009 = 121.725 -> 121.73
  approxEqual(mfs.additionalMedicareTax, 121.73, 0.02);

  // W-2 wages already exhaust SS cap
  const w2Capped = se.calculateSelfEmploymentTax({
    netSeIncome: 50000,
    filingStatus: "single",
    w2Wages: 190000,
    estimatedIncomeTaxRatePercent: 0,
  });
  assert.equal(w2Capped.socialSecurityTax, 0, "W-2 wages over $184,500 exhaust SS cap");
  assert.ok(w2Capped.regularMedicareTax > 0);
  assert.ok(w2Capped.additionalMedicareTax > 0, "Combined W-2 + SE base exceeds $200k");

  // Under $400 IRS Schedule SE filing threshold
  const tiny = se.calculateSelfEmploymentTax({
    netSeIncome: 350,
    filingStatus: "single",
    w2Wages: 0,
    estimatedIncomeTaxRatePercent: 0,
  });
  assert.equal(tiny.valid, true);
  assert.equal(tiny.belowThreshold, true);
  assert.equal(tiny.totalSeTax, 0);
}

for (const preset of se.SE_TAX_PRESETS) {
  const res = se.calculateSelfEmploymentTax(preset.input);
  assert.equal(res.valid, true, `SE Tax preset ${preset.id} must be valid`);
  const summary = se.formatSelfEmploymentTaxSummary(res);
  assert.ok(summary.includes("2026 US 1099 Self-Employment Tax Summary"));
  assert.ok(summary.includes("not tax, CPA, or legal advice"));
  assert.ok(summary.includes("https://randomtopics.app/self-employment-tax-calculator"));
}
assert.ok(se.SE_TAX_REFERENCE_TABLE.length >= 6);
console.log(
  "PASS self-employment-tax-calculator logic: 92.35% base, $184.5k SS cap, W-2 coord, 2.9%+0.9% Medicare, 50% deduct & 1040-ES",
);

// ── 3. Hourly to Salary Calculator pure math checks ──────────────────────────
const hts = load("src/lib/generators/hourlyToSalaryCalculator.ts");

assert.deepEqual(
  hts.HOURLY_TO_SALARY_PRESETS.map((p) => p.id),
  ["hourly-20", "hourly-35", "hourly-65"],
  "Hourly to Salary Calculator must include exact 3 presets ($20/hr, $35/hr, $65/hr)",
);

{
  // Preset exact checks: $20 -> $41,600, $35 -> $72,800, $65 -> $135,200
  const p20 = hts.calculateHourlyToSalary(hts.HOURLY_TO_SALARY_PRESETS[0].input);
  const p35 = hts.calculateHourlyToSalary(hts.HOURLY_TO_SALARY_PRESETS[1].input);
  const p65 = hts.calculateHourlyToSalary(hts.HOURLY_TO_SALARY_PRESETS[2].input);
  assert.equal(p20.annual.gross, 41600);
  assert.equal(p35.annual.gross, 72800);
  assert.equal(p65.annual.gross, 135200);
  approxEqual(p35.monthly.gross, 72800 / 12, 0.02);
  approxEqual(p35.biweekly.gross, 72800 / 26, 0.02);
  assert.equal(p35.weekly.gross, 1400);
  assert.equal(p35.daily.gross, 280);
  approxEqual(p35.annual.net, 72800 * 0.78, 0.02);

  // 1.5x overtime & unpaid weeks check: $40/hr × 40h × 50 wks + 5h/wk OT @ $60/hr × 50 wks
  // Regular = 80,000; OT = 15,000; Total = 95,000; Net @ 20% = 76,000
  const withOt = hts.calculateHourlyToSalary({
    hourlyWage: 40,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    overtimeHoursPerWeek: 5,
    effectiveTaxRatePercent: 20,
  });
  assert.equal(withOt.valid, true);
  assert.equal(withOt.overtimeHourlyRate15x, 60);
  assert.equal(withOt.unpaidWeeksOff, 2);
  assert.equal(withOt.regularAnnualGross, 80000);
  assert.equal(withOt.overtimeAnnualGross, 15000);
  assert.equal(withOt.annual.gross, 95000);
  assert.equal(withOt.annual.net, 76000);
  assert.equal(withOt.weekly.gross, 1900);
  assert.equal(withOt.daily.gross, 380);
  approxEqual(withOt.blendedHourlyGross, 95000 / 2250, 0.02);

  // Invalid guards
  assert.equal(
    hts.calculateHourlyToSalary({
      hourlyWage: 0,
      hoursPerWeek: 40,
      weeksPerYear: 52,
      overtimeHoursPerWeek: 0,
      effectiveTaxRatePercent: 20,
    }).valid,
    false,
  );
  assert.equal(
    hts.calculateHourlyToSalary({
      hourlyWage: 30,
      hoursPerWeek: 40,
      weeksPerYear: 60,
      overtimeHoursPerWeek: 0,
      effectiveTaxRatePercent: 20,
    }).valid,
    false,
  );
}

for (const preset of hts.HOURLY_TO_SALARY_PRESETS) {
  const res = hts.calculateHourlyToSalary(preset.input);
  assert.equal(res.valid, true, `Hourly preset ${preset.id} must be valid`);
  const summary = hts.formatHourlyToSalarySummary(res);
  assert.ok(summary.includes("Hourly to Salary Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/hourly-to-salary-calculator"));
}
assert.ok(hts.HOURLY_TO_SALARY_REFERENCE_TABLE.length >= 8);
console.log(
  "PASS hourly-to-salary-calculator logic: $20/$35/$65 presets, 5-period gross & net, 1.5x OT & unpaid weeks",
);

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/freelance-rate-calculator",
    file: "src/app/freelance-rate-calculator/page.tsx",
    appFile: "src/components/generators/FreelanceRateCalculatorApp.tsx",
  },
  {
    path: "/self-employment-tax-calculator",
    file: "src/app/self-employment-tax-calculator/page.tsx",
    appFile: "src/components/generators/SelfEmploymentTaxCalculatorApp.tsx",
  },
  {
    path: "/hourly-to-salary-calculator",
    file: "src/app/hourly-to-salary-calculator/page.tsx",
    appFile: "src/components/generators/HourlyToSalaryCalculatorApp.tsx",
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
    "/salary-to-hourly-calculator",
    "/paycheck-calculator",
    "/capital-gains-tax-calculator",
    "/profit-margin-calculator",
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
    file: "src/app/salary-to-hourly-calculator/page.tsx",
    title: 'const TITLE = "Salary to Hourly Calculator — Annual ↔ Hourly Wage Table";',
  },
  {
    file: "src/app/paycheck-calculator/page.tsx",
    title: 'const TITLE = "US Paycheck Calculator — Net Take-Home Pay & Tax Estimator";',
  },
  {
    file: "src/app/capital-gains-tax-calculator/page.tsx",
    title: 'const TITLE = "Capital Gains Tax Calculator — 2026 US Short & Long Term";',
  },
  {
    file: "src/app/profit-margin-calculator/page.tsx",
    title: 'const TITLE = "Profit Margin Calculator — Gross Margin, Profit & Price";',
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
  "PASS Item #1521 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.",
);
