// Regression test for /heloc-calculator, /down-payment-calculator & /apr-calculator (Item #1506).
// Run: node scripts/heloc-downpayment-apr-calc-1506-regression.mjs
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

// ── 1. HELOC Calculator pure math checks ─────────────────────────────────────
const heloc = load("src/lib/generators/helocCalculator.ts");

assert.deepEqual(
  heloc.HELOC_PRESETS.map((p) => p.id),
  ["home-remodel", "conservative-80", "max-equity-90"],
  "HELOC must include exact 3 US presets",
);

{
  const def = heloc.calculateHeloc(heloc.DEFAULT_HELOC_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.maxCreditLine, 128000, "$480k * 85% - $280k = $128,000");
  assert.equal(def.borrowedAmount, 128000);
  approxEqual(def.drawMonthlyPayment, 880.0, 0.02, "128k @ 8.25% interest-only = $880/mo");
  approxEqual(def.repaymentMonthlyPayment, 1090.64, 0.05, "128k @ 8.25% over 20y P&I");
  assert.ok(def.monthlyPaymentJump > 200, "Repayment jump must be positive");
  assert.equal(def.schedule.length, 30, "10-yr draw + 20-yr repay = 30 yearly rows");
  assert.equal(def.schedule[9].phase, "draw");
  assert.equal(def.schedule[9].endingBalance, 128000);
  assert.equal(def.schedule[10].phase, "repayment");
  assert.equal(def.schedule[29].endingBalance, 0);
  approxEqual(
    def.totalInterest,
    def.drawTotalInterest + def.repaymentTotalInterest,
    0.05,
    "totalInterest = draw + repayment interest",
  );
}

// LTV ordering 80% < 85% < 90%, zero-equity clamp, custom draw clamp, 0% APR edge case
{
  const l80 = heloc.calculateHeloc({ ...heloc.DEFAULT_HELOC_INPUT, maxLtvPercent: 80 });
  const l85 = heloc.calculateHeloc({ ...heloc.DEFAULT_HELOC_INPUT, maxLtvPercent: 85 });
  const l90 = heloc.calculateHeloc({ ...heloc.DEFAULT_HELOC_INPUT, maxLtvPercent: 90 });
  assert.ok(l80.maxCreditLine < l85.maxCreditLine && l85.maxCreditLine < l90.maxCreditLine);

  const underwater = heloc.calculateHeloc({
    ...heloc.DEFAULT_HELOC_INPUT,
    homeValue: 400000,
    mortgageBalance: 380000,
    maxLtvPercent: 85,
  });
  assert.equal(underwater.valid, true);
  assert.equal(underwater.maxCreditLine, 0, "Zero credit line when current LTV >= max LTV");
  assert.equal(underwater.drawMonthlyPayment, 0);
  assert.equal(underwater.repaymentMonthlyPayment, 0);

  const customDraw = heloc.calculateHeloc({
    ...heloc.DEFAULT_HELOC_INPUT,
    customDrawAmount: 60000,
  });
  assert.equal(customDraw.borrowedAmount, 60000);
  approxEqual(customDraw.drawMonthlyPayment, 412.5, 0.02);

  const zeroApr = heloc.calculateHeloc({
    ...heloc.DEFAULT_HELOC_INPUT,
    aprPercent: 0,
  });
  assert.equal(zeroApr.valid, true);
  assert.equal(zeroApr.drawMonthlyPayment, 0);
  assert.equal(zeroApr.totalInterest, 0);
  approxEqual(zeroApr.repaymentMonthlyPayment, 128000 / 240, 0.02);
}

for (const preset of heloc.HELOC_PRESETS) {
  const res = heloc.calculateHeloc(preset.input);
  assert.equal(res.valid, true, `HELOC preset ${preset.id} must be valid`);
  const csv = heloc.buildHelocCsv(res).trim().split("\n");
  assert.equal(csv.length, res.totalTermYears + 1);
  const summary = heloc.formatHelocSummary(res);
  assert.ok(summary.includes("Max Available HELOC Line:"));
  assert.ok(summary.includes("https://randomtopics.app/heloc-calculator"));
}
assert.equal(heloc.calculateHeloc({ ...heloc.DEFAULT_HELOC_INPUT, homeValue: 0 }).valid, false);
assert.ok(heloc.HELOC_REFERENCE_TABLE.length >= 4);
console.log("PASS heloc-calculator logic: 80/85/90 LTV, draw/repay jump, 0% APR, 3 presets, CSV & summary");

// ── 2. Down Payment Calculator pure math checks ──────────────────────────────
const dp = load("src/lib/generators/downPaymentCalculator.ts");

assert.deepEqual(
  dp.DOWN_PAYMENT_PRESETS.map((p) => p.id),
  ["first-time-3pct", "no-pmi-20pct", "reverse-cash-65k"],
  "Down Payment must include exact 3 US presets",
);

// Forward mode (By Home Price) — 10% triggers PMI, 20% avoids PMI
{
  const fwd10 = dp.calculateDownPayment(dp.DEFAULT_DOWN_PAYMENT_INPUT);
  assert.equal(fwd10.valid, true);
  assert.equal(fwd10.mode, "from-price");
  assert.equal(fwd10.downPaymentAmount, 42000);
  assert.equal(fwd10.closingCostsAmount, 12600);
  assert.equal(fwd10.totalCashNeeded, 54600);
  assert.equal(fwd10.loanAmount, 378000);
  assert.equal(fwd10.requiresPmi, true);
  assert.ok(fwd10.monthlyPmi > 0);
  assert.ok(fwd10.monthsToRemovePmi > 0);
  assert.equal(fwd10.comparisonRows.length, 4);

  const fwd20 = dp.calculateDownPayment({
    ...dp.DEFAULT_DOWN_PAYMENT_INPUT,
    downPaymentPercent: 20,
  });
  assert.equal(fwd20.valid, true);
  assert.equal(fwd20.requiresPmi, false, "20% down must NOT trigger PMI");
  assert.equal(fwd20.monthlyPmi, 0);
  assert.equal(fwd20.monthsToRemovePmi, 0);
}

// Reverse mode (By Available Cash): $65,000 / (10% + 3%) = $500,000 exact home price
{
  const rev = dp.calculateDownPayment({
    mode: "from-cash",
    homePrice: 0,
    availableCash: 65000,
    downPaymentPercent: 10,
    closingCostsPercent: 3,
    mortgageRatePercent: 6.5,
    loanTermYears: 30,
  });
  assert.equal(rev.valid, true);
  assert.equal(rev.mode, "from-cash");
  approxEqual(rev.homePrice, 500000, 0.05, "$65k / 13% = $500,000 max home");
  approxEqual(rev.downPaymentAmount, 50000, 0.05);
  approxEqual(rev.closingCostsAmount, 15000, 0.05);
  approxEqual(rev.totalCashNeeded, 65000, 0.05);
  assert.equal(rev.requiresPmi, true);
  assert.equal(rev.comparisonRows.length, 4);
  assert.ok(
    rev.comparisonRows[0].homePrice > rev.comparisonRows[3].homePrice,
    "3% down stretches same cash to higher home price than 20% down",
  );
}

for (const preset of dp.DOWN_PAYMENT_PRESETS) {
  const res = dp.calculateDownPayment(preset.input);
  assert.equal(res.valid, true, `Down payment preset ${preset.id} must be valid`);
  const summary = dp.formatDownPaymentSummary(res);
  assert.ok(summary.includes("Total Cash Needed:"));
  assert.ok(summary.includes("https://randomtopics.app/down-payment-calculator"));
}
assert.equal(
  dp.calculateDownPayment({ ...dp.DEFAULT_DOWN_PAYMENT_INPUT, homePrice: 0 }).valid,
  false,
);
assert.equal(
  dp.calculateDownPayment({ ...dp.DEFAULT_DOWN_PAYMENT_INPUT, mode: "from-cash", availableCash: 0 }).valid,
  false,
);
assert.ok(dp.DOWN_PAYMENT_REFERENCE_TABLE.length >= 5);
console.log("PASS down-payment-calculator logic: dual mode (price & cash reverse), PMI, closing costs, 3 presets & summary");

// ── 3. True APR Calculator pure math checks (Newton-Raphson) ─────────────────
const apr = load("src/lib/generators/aprCalculator.ts");

assert.deepEqual(
  apr.APR_PRESETS.map((p) => p.id),
  ["mortgage-30yr-1pt", "refi-15yr", "personal-loan-5yr"],
  "APR must include exact 3 US presets",
);

function verifyPresentValue(res, label) {
  const r = res.trueAprPercent / 100 / 12;
  const n = res.termMonths;
  const pv =
    r === 0
      ? res.monthlyPayment * n
      : (res.monthlyPayment * (1 - Math.pow(1 + r, -n))) / r;
  approxEqual(pv, res.netAmountFinanced, 0.01, `${label}: PV(trueAPR) must equal netAmountFinanced`);
}

// Zero-fee identity: True APR === Nominal Rate
{
  const noFee = apr.calculateApr({
    loanAmount: 300000,
    nominalRatePercent: 6.25,
    loanTermYears: 30,
    originationFee: 0,
    discountPointsPercent: 0,
    otherFees: 0,
    feeHandling: "upfront",
  });
  assert.equal(noFee.valid, true);
  approxEqual(noFee.trueAprPercent, 6.25, 1e-6, "Zero fees => True APR equals nominal rate");
  assert.equal(noFee.aprSpreadBps, 0);
}

// All 3 presets + rolled-in fees + 0% nominal rate with upfront fee
for (const preset of apr.APR_PRESETS) {
  const res = apr.calculateApr(preset.input);
  assert.equal(res.valid, true, `APR preset ${preset.id} must be valid`);
  assert.ok(
    res.trueAprPercent > res.nominalRatePercent,
    `${preset.id}: upfront fees must lift True APR above nominal`,
  );
  verifyPresentValue(res, preset.id);
  const summary = apr.formatAprSummary(res);
  assert.ok(summary.includes("True APR:"));
  assert.ok(summary.includes("https://randomtopics.app/apr-calculator"));
}

{
  const financed = apr.calculateApr({
    ...apr.DEFAULT_APR_INPUT,
    feeHandling: "financed",
  });
  assert.equal(financed.valid, true);
  assert.equal(financed.netAmountFinanced, financed.loanAmount);
  assert.equal(financed.financedPrincipal, financed.loanAmount + financed.totalUpfrontFees);
  verifyPresentValue(financed, "financed-fees");

  const zeroNominalWithFee = apr.calculateApr({
    loanAmount: 20000,
    nominalRatePercent: 0,
    loanTermYears: 5,
    originationFee: 1000,
    discountPointsPercent: 0,
    otherFees: 0,
    feeHandling: "upfront",
  });
  assert.equal(zeroNominalWithFee.valid, true);
  assert.ok(zeroNominalWithFee.trueAprPercent > 1.8 && zeroNominalWithFee.trueAprPercent < 2.3);
  verifyPresentValue(zeroNominalWithFee, "zero-nominal-with-fee");

  // Shorter term lifts APR spread more than longer term for identical fees
  const apr5 = apr.calculateApr({ ...apr.DEFAULT_APR_INPUT, loanTermYears: 5 });
  const apr15 = apr.calculateApr({ ...apr.DEFAULT_APR_INPUT, loanTermYears: 15 });
  const apr30 = apr.calculateApr({ ...apr.DEFAULT_APR_INPUT, loanTermYears: 30 });
  assert.ok(apr5.aprSpreadPercent > apr15.aprSpreadPercent && apr15.aprSpreadPercent > apr30.aprSpreadPercent);

  // Fees >= loanAmount must be invalid
  assert.equal(
    apr.calculateApr({ ...apr.DEFAULT_APR_INPUT, originationFee: 400000 }).valid,
    false,
  );
}
assert.ok(apr.APR_REFERENCE_TABLE.length >= 5);
console.log("PASS apr-calculator logic: Newton-Raphson PV accuracy (<$0.01), zero-fee identity, 0% nominal, financed fees, 3 presets & summary");

// ── 4. Mediavine 3-piece (PR #410), SEO metadata & full-site registration ────
const NEW_ROUTES = [
  {
    path: "/heloc-calculator",
    file: "src/app/heloc-calculator/page.tsx",
    appFile: "src/components/generators/HelocCalculatorApp.tsx",
  },
  {
    path: "/down-payment-calculator",
    file: "src/app/down-payment-calculator/page.tsx",
    appFile: "src/components/generators/DownPaymentCalculatorApp.tsx",
  },
  {
    path: "/apr-calculator",
    file: "src/app/apr-calculator/page.tsx",
    appFile: "src/components/generators/AprCalculatorApp.tsx",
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
    "/rent-vs-buy-calculator",
    "/auto-loan-calculator",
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
  "src/app/rent-vs-buy-calculator/page.tsx",
  "src/app/auto-loan-calculator/page.tsx",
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

console.log("PASS Item #1506 Mediavine 3-piece, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
