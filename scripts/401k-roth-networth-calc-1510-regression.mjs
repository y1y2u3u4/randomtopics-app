// Regression test for /401k-calculator, /roth-ira-calculator & /net-worth-calculator (Item #1510).
// Run: node scripts/401k-roth-networth-calc-1510-regression.mjs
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

// ── 1. 401(k) Calculator pure math checks ────────────────────────────────────
const k401 = load("src/lib/generators/fourOhOneKCalculator.ts");

assert.deepEqual(
  k401.FOUR_OH_ONE_K_PRESETS.map((p) => p.id),
  ["early-starter", "mid-career-match", "catch-up-50"],
  "401(k) must include exact 3 US presets",
);

{
  const def = k401.calculate401k(k401.DEFAULT_401K_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.yearsToRetirement, 33);
  assert.equal(def.year1EmployeeContribution, 9000, "$90k * 10% = $9,000");
  assert.equal(def.year1EmployerMatch, 2700, "50% match up to 6% of $90k = $2,700");
  assert.equal(def.matchLeftOnTableYear1, 0, "10% deferral captures full 6% match");
  assert.equal(def.isCappedInYear1, false);
  assert.equal(def.schedule.length, 33);
  approxEqual(
    def.totalPersonalWithStart + def.totalEmployerMatch + def.totalInvestmentGrowth,
    def.finalBalance,
    0.05,
    "401(k) buckets must sum to finalBalance",
  );
  assert.ok(def.totalInvestmentGrowth > def.totalPersonalWithStart, "33-yr compounding must dominate");
}

// Partial employer match leaves money on table; IRS cap enforces $24,500 under 50 and $32,500 age 50+
{
  const underMatch = k401.calculate401k({
    ...k401.DEFAULT_401K_INPUT,
    personalContributionPercent: 4,
  });
  assert.equal(underMatch.year1EmployerMatch, 1800, "50% of 4% on $90k = $1,800");
  assert.equal(underMatch.matchLeftOnTableYear1, 900, "Missing $900/yr employer match");

  const cappedUnder50 = k401.calculate401k({
    ...k401.DEFAULT_401K_INPUT,
    currentAge: 35,
    annualSalary: 200000,
    personalContributionPercent: 20,
    enforceIrsLimit: true,
  });
  assert.equal(cappedUnder50.year1EmployeeContribution, 24500, "2026 IRS under-50 cap is $24,500");
  assert.equal(cappedUnder50.isCappedInYear1, true);

  const cappedAge50 = k401.calculate401k({
    ...k401.DEFAULT_401K_INPUT,
    currentAge: 50,
    retirementAge: 65,
    annualSalary: 200000,
    personalContributionPercent: 25,
    enforceIrsLimit: true,
  });
  assert.equal(cappedAge50.year1EmployeeContribution, 32500, "2026 IRS age 50+ cap is $32,500");
  assert.equal(cappedAge50.schedule[10].irsLimit, 35750, "Ages 60-63 super catch-up is $35,750");

  const zeroReturn = k401.calculate401k({
    ...k401.DEFAULT_401K_INPUT,
    annualReturnPercent: 0,
    annualSalaryGrowthPercent: 0,
  });
  assert.equal(zeroReturn.valid, true);
  assert.equal(zeroReturn.totalInvestmentGrowth, 0);
  approxEqual(
    zeroReturn.finalBalance,
    35000 + 33 * (9000 + 2700),
    0.05,
    "0% return equals start + exact annual contributions",
  );
}

for (const preset of k401.FOUR_OH_ONE_K_PRESETS) {
  const res = k401.calculate401k(preset.input);
  assert.equal(res.valid, true, `401(k) preset ${preset.id} must be valid`);
  const csv = k401.build401kCsv(res).trim().split("\n");
  assert.equal(csv.length, res.yearsToRetirement + 1);
  const summary = k401.format401kSummary(res);
  assert.ok(summary.includes("Projected Balance at Age"));
  assert.ok(summary.includes("https://randomtopics.app/401k-calculator"));
}
assert.equal(
  k401.calculate401k({ ...k401.DEFAULT_401K_INPUT, retirementAge: 32 }).valid,
  false,
);
assert.ok(k401.FOUR_OH_ONE_K_REFERENCE_TABLE.length >= 4);
console.log("PASS 401k-calculator logic: employer match, IRS under-50/50+/60-63 caps, 0% return, 3 presets, CSV & summary");

// ── 2. Roth IRA Calculator pure math checks ──────────────────────────────────
const roth = load("src/lib/generators/rothIraCalculator.ts");

assert.deepEqual(
  roth.ROTH_IRA_PRESETS.map((p) => p.id),
  ["young-maxer", "mid-career-roth", "catch-up-50"],
  "Roth IRA must include exact 3 US presets",
);

{
  const def = roth.calculateRothIra(roth.DEFAULT_ROTH_IRA_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.yearsToRetirement, 35);
  assert.equal(def.totalContributions, 15000 + 35 * 7000);
  approxEqual(def.taxableEffectiveReturnPercent, 7.5 * 0.78, 0.01);
  assert.ok(def.rothAfterTaxBalance > def.taxableAfterTaxBalance, "Roth IRA must beat taxable account");
  approxEqual(
    def.rothTaxAdvantage,
    def.rothAfterTaxBalance - def.taxableAfterTaxBalance,
    0.05,
  );
  assert.equal(def.schedule.length, 35);
}

// Monotonic tax-rate ordering (0% identity < 12% < 22% < 32%) & 0% return identity
{
  const t0 = roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, retirementMarginalTaxRatePercent: 0 });
  const t12 = roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, retirementMarginalTaxRatePercent: 12 });
  const t22 = roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, retirementMarginalTaxRatePercent: 22 });
  const t32 = roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, retirementMarginalTaxRatePercent: 32 });
  assert.equal(t0.rothTaxAdvantage, 0, "0% tax rate => zero Roth vs Taxable difference");
  assert.equal(t0.rothAfterTaxBalance, t0.taxableAfterTaxBalance);
  assert.ok(t12.rothTaxAdvantage > 0 && t12.rothTaxAdvantage < t22.rothTaxAdvantage && t22.rothTaxAdvantage < t32.rothTaxAdvantage);

  const zeroRet = roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, annualReturnPercent: 0 });
  assert.equal(zeroRet.rothAfterTaxBalance, zeroRet.totalContributions);
  assert.equal(zeroRet.taxableAfterTaxBalance, zeroRet.totalContributions);
  assert.equal(zeroRet.rothTaxAdvantage, 0);
}

for (const preset of roth.ROTH_IRA_PRESETS) {
  const res = roth.calculateRothIra(preset.input);
  assert.equal(res.valid, true, `Roth IRA preset ${preset.id} must be valid`);
  const csv = roth.buildRothIraCsv(res).trim().split("\n");
  assert.equal(csv.length, res.yearsToRetirement + 1);
  const summary = roth.formatRothIraSummary(res);
  assert.ok(summary.includes("Roth IRA Tax-Free Balance:"));
  assert.ok(summary.includes("https://randomtopics.app/roth-ira-calculator"));
}
assert.equal(
  roth.calculateRothIra({ ...roth.DEFAULT_ROTH_IRA_INPUT, retirementAge: 30 }).valid,
  false,
);
assert.ok(roth.ROTH_IRA_REFERENCE_TABLE.length >= 5);
console.log("PASS roth-ira-calculator logic: tax-free vs taxable gap, monotonic tax brackets, 0% identities, 3 presets & summary");

// ── 3. Net Worth Calculator pure math checks ─────────────────────────────────
const nw = load("src/lib/generators/netWorthCalculator.ts");

assert.deepEqual(
  nw.NET_WORTH_PRESETS.map((p) => p.id),
  ["young-professional", "middle-class-family", "pre-retiree-household"],
  "Net Worth must include exact 3 US household presets",
);

{
  const def = nw.calculateNetWorth(nw.DEFAULT_NET_WORTH_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.totalAssets, 786000);
  assert.equal(def.totalLiabilities, 355500);
  assert.equal(def.netWorth, 430500);
  approxEqual(def.debtToAssetRatioPercent, (355500 / 786000) * 100, 0.05);
  assert.equal(def.assetItems.length, 5);
  assert.equal(def.liabilityItems.length, 4);
  const assetShareSum = def.assetItems.reduce((s, i) => s + i.sharePercent, 0);
  const liabShareSum = def.liabilityItems.reduce((s, i) => s + i.sharePercent, 0);
  approxEqual(assetShareSum, 100, 0.2, "Asset shares sum to ~100%");
  approxEqual(liabShareSum, 100, 0.2, "Liability shares sum to ~100%");
}

// Negative net worth & all-zero edge cases
{
  const neg = nw.calculateNetWorth({
    cash: 5000,
    investments: 0,
    retirement: 10000,
    realEstate: 0,
    vehicles: 8000,
    mortgage: 0,
    autoLoans: 15000,
    studentLoans: 45000,
    creditCards: 6000,
  });
  assert.equal(neg.valid, true);
  assert.equal(neg.netWorth, -43000);
  assert.equal(neg.healthTone, "rose");
  assert.ok(neg.debtToAssetRatioPercent > 100);

  const blank = nw.calculateNetWorth({
    cash: 0,
    investments: 0,
    retirement: 0,
    realEstate: 0,
    vehicles: 0,
    mortgage: 0,
    autoLoans: 0,
    studentLoans: 0,
    creditCards: 0,
  });
  assert.equal(blank.valid, true);
  assert.equal(blank.netWorth, 0);
  assert.equal(blank.debtToAssetRatioPercent, 0);
}

for (const preset of nw.NET_WORTH_PRESETS) {
  const res = nw.calculateNetWorth(preset.input);
  assert.equal(res.valid, true, `Net Worth preset ${preset.id} must be valid`);
  const csvLines = nw.buildNetWorthCsv(res).trim().split("\n");
  assert.equal(csvLines.length, 13, "Header + 5 assets + 4 liabilities + 3 summary rows = 13 lines");
  const summary = nw.formatNetWorthSummary(res);
  assert.ok(summary.includes("Net Worth:"));
  assert.ok(summary.includes("https://randomtopics.app/net-worth-calculator"));
}
assert.equal(
  nw.calculateNetWorth({ ...nw.DEFAULT_NET_WORTH_INPUT, cash: -100 }).valid,
  false,
);
assert.ok(nw.NET_WORTH_BENCHMARK_TABLE.length >= 6);
console.log("PASS net-worth-calculator logic: assets/liabilities totals, debt ratio, negative/blank edge cases, CSV & 3 presets");

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/401k-calculator",
    file: "src/app/401k-calculator/page.tsx",
    appFile: "src/components/generators/FourOhOneKCalculatorApp.tsx",
  },
  {
    path: "/roth-ira-calculator",
    file: "src/app/roth-ira-calculator/page.tsx",
    appFile: "src/components/generators/RothIraCalculatorApp.tsx",
  },
  {
    path: "/net-worth-calculator",
    file: "src/app/net-worth-calculator/page.tsx",
    appFile: "src/components/generators/NetWorthCalculatorApp.tsx",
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
    "/retirement-calculator",
    "/investment-calculator",
    "/savings-calculator",
    "/budget-calculator",
    "/inflation-calculator",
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
  "src/app/retirement-calculator/page.tsx",
  "src/app/investment-calculator/page.tsx",
  "src/app/savings-calculator/page.tsx",
  "src/app/budget-calculator/page.tsx",
  "src/app/inflation-calculator/page.tsx",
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

console.log("PASS Item #1510 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
