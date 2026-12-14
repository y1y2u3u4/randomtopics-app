// Regression test for /rent-vs-buy-calculator, /cd-calculator & /inflation-calculator (Item #1499).
// Run: node scripts/rent-buy-cd-inflation-calc-1499-regression.mjs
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

// ── 1. Rent vs Buy Calculator pure math checks ───────────────────────────────
const rvb = load("src/lib/generators/rentVsBuyCalculator.ts");

assert.deepEqual(
  rvb.RENT_VS_BUY_PRESETS.map((p) => p.id),
  ["starter-home", "high-cost-metro", "five-year-stay"],
  "Must include exact 3 US housing presets",
);

{
  const def = rvb.calculateRentVsBuy(rvb.DEFAULT_RENT_VS_BUY_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.holdingYears, 10);
  assert.equal(def.yearlyRows.length, 10);
  assert.equal(def.downPaymentAmount, 84000);
  assert.equal(def.loanAmount, 336000);
  assert.equal(def.initialMonthlyPmi, 0, "20% down must have $0 PMI");
  assert.ok(def.buyerTotalNetWorth > 0);
  assert.ok(def.renterTotalNetWorth > 0);
  assert.ok(def.totalBuyCashOut > def.upfrontBuyCash);
  assert.ok(def.totalRentCashOut > 2400 * 12 * 10, "3% rent growth increases cumulative rent above flat baseline");
  approxEqual(
    def.netWorthDifference,
    def.buyerTotalNetWorth - def.renterTotalNetWorth,
    0.05,
    "Net worth difference = buy - rent",
  );
}

// Higher rent favors buying (higher netWorthDifference), lower rent favors renting
{
  const lowRent = rvb.calculateRentVsBuy({ ...rvb.DEFAULT_RENT_VS_BUY_INPUT, monthlyRent: 1500 });
  const highRent = rvb.calculateRentVsBuy({ ...rvb.DEFAULT_RENT_VS_BUY_INPUT, monthlyRent: 3200 });
  assert.equal(lowRent.valid, true);
  assert.equal(highRent.valid, true);
  assert.equal(lowRent.winner, "rent");
  assert.equal(highRent.winner, "buy");
  assert.ok(highRent.netWorthDifference > lowRent.netWorthDifference);
  assert.ok(highRent.breakEvenYear !== null && highRent.breakEvenYear <= 6);
}

// Starter Home (<20% down triggers PMI) + High-Cost Metro + 5-Year Stay presets
for (const preset of rvb.RENT_VS_BUY_PRESETS) {
  const res = rvb.calculateRentVsBuy(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  if (preset.id === "starter-home") {
    assert.ok(res.initialMonthlyPmi > 0, "10% down Starter Home must include PMI");
  }
  const csv = rvb.buildRentVsBuyCsv(res).trim().split("\n");
  assert.equal(csv.length, res.holdingYears + 1);
  assert.ok(csv[0].startsWith("Year,Home Value ($)"));
  const summary = rvb.formatRentVsBuySummary(res);
  assert.ok(summary.includes("Break-Even Year:"));
  assert.ok(summary.includes("https://randomtopics.app/rent-vs-buy-calculator"));
}

// Boundary validation
{
  assert.equal(rvb.calculateRentVsBuy({ ...rvb.DEFAULT_RENT_VS_BUY_INPUT, homePrice: 0 }).valid, false);
  assert.equal(rvb.calculateRentVsBuy({ ...rvb.DEFAULT_RENT_VS_BUY_INPUT, holdingYears: 0 }).valid, false);
  assert.equal(rvb.calculateRentVsBuy({ ...rvb.DEFAULT_RENT_VS_BUY_INPUT, holdingYears: 31 }).valid, false);
  assert.ok(rvb.RENT_VS_BUY_REFERENCE_TABLE.length >= 4);
}
console.log("PASS rent-vs-buy-calculator logic: break-even, net worth, PMI, 3 presets, CSV & summary");

// ── 2. CD Calculator pure math checks ────────────────────────────────────────
const cd = load("src/lib/generators/cdCalculator.ts");

assert.deepEqual(
  cd.CD_PRESETS.map((p) => p.id),
  ["6-mo-4-5", "1-yr-4-75", "5-yr-ladder"],
  "Must include exact 3 US CD presets",
);

// Compounding ordering: Daily > Monthly > Quarterly > Annually
{
  const base = { principal: 25000, apyPercent: 4.75, termMonths: 60 };
  const daily = cd.calculateCd({ ...base, compounding: "daily" });
  const monthly = cd.calculateCd({ ...base, compounding: "monthly" });
  const quarterly = cd.calculateCd({ ...base, compounding: "quarterly" });
  const annually = cd.calculateCd({ ...base, compounding: "annually" });
  assert.equal(daily.valid, true);
  assert.ok(daily.maturityValue > monthly.maturityValue, "Daily > Monthly");
  assert.ok(monthly.maturityValue > quarterly.maturityValue, "Monthly > Quarterly");
  assert.ok(quarterly.maturityValue > annually.maturityValue, "Quarterly > Annually");
  approxEqual(
    annually.maturityValue,
    25000 * Math.pow(1.0475, 5),
    0.05,
    "5-yr annual CD formula",
  );
  assert.equal(daily.schedule.length, 5, "5-yr CD produces 5 yearly rows");
  assert.equal(daily.ladderPreview.length, 5, "5-yr ladder has 5 rungs");
}

// Short term (6 months) produces 6 monthly rows; 0% APY earns $0
{
  const sixMo = cd.calculateCd(cd.CD_PRESETS[0].input);
  assert.equal(sixMo.valid, true);
  assert.equal(sixMo.schedule.length, 6);
  approxEqual(
    sixMo.maturityValue,
    10000 * Math.pow(1 + 0.045 / 365, 365 * 0.5),
    0.05,
    "6-Mo 4.5% daily compounding",
  );
  const zero = cd.calculateCd({ principal: 10000, apyPercent: 0, termMonths: 12, compounding: "daily" });
  assert.equal(zero.valid, true);
  assert.equal(zero.totalInterest, 0);
  assert.equal(zero.maturityValue, 10000);
}

// Term boundaries: 3 months to 10 years (120 months)
{
  assert.equal(cd.calculateCd({ principal: 10000, apyPercent: 4.5, termMonths: 2, compounding: "daily" }).valid, false);
  assert.equal(cd.calculateCd({ principal: 10000, apyPercent: 4.5, termMonths: 3, compounding: "daily" }).valid, true);
  assert.equal(cd.calculateCd({ principal: 10000, apyPercent: 4.5, termMonths: 120, compounding: "daily" }).valid, true);
  assert.equal(cd.calculateCd({ principal: 10000, apyPercent: 4.5, termMonths: 121, compounding: "daily" }).valid, false);
}

for (const preset of cd.CD_PRESETS) {
  const res = cd.calculateCd(preset.input);
  assert.equal(res.valid, true, `Preset ${preset.id} must be valid`);
  const csv = cd.buildCdCsv(res).trim().split("\n");
  assert.equal(csv.length, res.schedule.length + 1);
  const summary = cd.formatCdSummary(res);
  assert.ok(summary.includes("Maturity Value:"));
  assert.ok(summary.includes("https://randomtopics.app/cd-calculator"));
}
assert.ok(cd.CD_REFERENCE_TABLE.length >= 7);
console.log("PASS cd-calculator logic: compounding order, 3m–10y bounds, 3 presets, ladder, CSV & summary");

// ── 3. Inflation Calculator pure math checks ─────────────────────────────────
const inf = load("src/lib/generators/inflationCalculator.ts");

// Complete 1913–2026 US CPI-U coverage (114 years)
for (let y = 1913; y <= 2026; y++) {
  assert.ok(
    typeof inf.US_CPI_U_BY_YEAR[y] === "number" && inf.US_CPI_U_BY_YEAR[y] > 0,
    `Missing US CPI-U data for year ${y}`,
  );
}
assert.equal(Object.keys(inf.US_CPI_U_BY_YEAR).length, 114);

// Historical calculation (2000 -> 2026)
{
  const r = inf.calculateInflation({ mode: "historical", amount: 100, startYear: 2000, endYear: 2026 });
  assert.equal(r.valid, true);
  const expectedMult = inf.US_CPI_U_BY_YEAR[2026] / inf.US_CPI_U_BY_YEAR[2000];
  approxEqual(r.equivalentAmount, 100 * expectedMult, 0.05, "$100 from 2000 to 2026");
  approxEqual(r.cumulativeInflationPercent, (expectedMult - 1) * 100, 0.05);
  approxEqual(r.purchasingPowerLossPercent, (1 - 1 / expectedMult) * 100, 0.05);
  assert.equal(r.timeline.length, 27);
}

// Historical backward comparison (2026 -> 1970)
{
  const rev = inf.calculateInflation({ mode: "historical", amount: 100, startYear: 2026, endYear: 1970 });
  assert.equal(rev.valid, true);
  assert.ok(rev.equivalentAmount < 15 && rev.equivalentAmount > 10, "$100 in 2026 was ~$11.76 in 1970");
  assert.ok(rev.cumulativeInflationPercent < 0);
}

// Future forecast mode (10 years @ 3%)
{
  const f = inf.calculateInflation({
    mode: "forecast",
    amount: 1000,
    annualInflationPercent: 3.0,
    years: 10,
    baseYear: 2026,
  });
  assert.equal(f.valid, true);
  approxEqual(f.equivalentAmount, 1000 * Math.pow(1.03, 10), 0.05, "10-yr 3% forecast equivalent");
  approxEqual(f.purchasingPowerRemaining, 1000 / Math.pow(1.03, 10), 0.05, "10-yr 3% forecast cash value");
  approxEqual(f.purchasingPowerLossPercent, (1 - 1 / Math.pow(1.03, 10)) * 100, 0.05);
  assert.equal(f.timeline.length, 11);
  const summary = inf.formatInflationSummary(f);
  assert.ok(summary.includes("Future Forecast"));
  assert.ok(summary.includes("https://randomtopics.app/inflation-calculator"));
}

assert.ok(inf.INFLATION_DECADE_REFERENCE_TABLE.length >= 10);
console.log("PASS inflation-calculator logic: 1913–2026 CPI-U (114 yrs), forward/backward, future forecast & summary");

// ── 4. Mediavine 3-piece (PR #410), SEO metadata & full-site registration ────
const NEW_ROUTES = [
  {
    path: "/rent-vs-buy-calculator",
    file: "src/app/rent-vs-buy-calculator/page.tsx",
    appFile: "src/components/generators/RentVsBuyCalculatorApp.tsx",
  },
  {
    path: "/cd-calculator",
    file: "src/app/cd-calculator/page.tsx",
    appFile: "src/components/generators/CdCalculatorApp.tsx",
  },
  {
    path: "/inflation-calculator",
    file: "src/app/inflation-calculator/page.tsx",
    appFile: "src/components/generators/InflationCalculatorApp.tsx",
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
    "/mortgage-calculator",
    "/savings-calculator",
    "/investment-calculator",
    "/retirement-calculator",
    "/student-loan-calculator",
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
  "src/app/mortgage-calculator/page.tsx",
  "src/app/savings-calculator/page.tsx",
  "src/app/investment-calculator/page.tsx",
  "src/app/retirement-calculator/page.tsx",
  "src/app/student-loan-calculator/page.tsx",
];
for (const file of SIBLING_FILES) {
  const src = read(file);
  for (const { path } of NEW_ROUTES) {
    assert.ok(src.includes(path), `${file}: missing backlink to ${path}`);
  }
}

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

console.log("PASS Item #1499 Mediavine 3-piece, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
