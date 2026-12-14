// Regression test for /profit-margin-calculator, /markup-calculator & /break-even-calculator (Item #1516).
// Run: node scripts/margin-markup-breakeven-calc-1516-regression.mjs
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

// ── 1. Profit Margin Calculator pure math checks ─────────────────────────────
const pm = load("src/lib/generators/profitMarginCalculator.ts");

assert.deepEqual(
  pm.PROFIT_MARGIN_PRESETS.map((p) => p.id),
  ["ecommerce-dtc", "b2b-saas", "retail-keystone"],
  "Profit Margin must include exact 3 business presets (E-Commerce, SaaS, Retail)",
);

{
  // Mode 1: Cost + Selling Price -> Gross Margin / Profit / Markup
  const def = pm.calculateProfitMargin(pm.DEFAULT_PROFIT_MARGIN_INPUT);
  assert.equal(def.valid, true);
  assert.equal(def.mode, "cost-price");
  approxEqual(def.grossProfit, 43, 0.01, "$65 - $22 = $43 gross profit");
  approxEqual(def.grossMarginPercent, 66.1538, 0.01, "43 / 65 = 66.15% margin");
  approxEqual(def.markupPercent, 195.4545, 0.01, "43 / 22 = 195.45% markup");
  approxEqual(def.priceMultiplier, 65 / 22, 0.01);
  assert.equal(def.isLoss, false);
  assert.equal(def.ladder.length, pm.PROFIT_MARGIN_LADDER_TIERS.length);

  // Mode 2: Cost + Target Margin % -> Suggested Selling Price
  const rev50 = pm.calculateProfitMargin({
    mode: "cost-margin",
    cost: 40,
    sellingPrice: 0,
    targetMarginPercent: 50,
  });
  assert.equal(rev50.valid, true);
  approxEqual(rev50.sellingPrice, 80, 0.01, "$40 / (1 - 0.50) = $80");
  approxEqual(rev50.grossProfit, 40, 0.01);
  approxEqual(rev50.markupPercent, 100, 0.01, "50% margin = 100% markup");
  approxEqual(rev50.priceMultiplier, 2, 0.01);

  const rev75 = pm.calculateProfitMargin({
    mode: "cost-margin",
    cost: 25,
    sellingPrice: 0,
    targetMarginPercent: 75,
  });
  assert.equal(rev75.valid, true);
  approxEqual(rev75.sellingPrice, 100, 0.01, "$25 / (1 - 0.75) = $100");
  approxEqual(rev75.markupPercent, 300, 0.01, "75% margin = 300% markup");

  // Selling at a loss
  const loss = pm.calculateProfitMargin({
    mode: "cost-price",
    cost: 80,
    sellingPrice: 60,
    targetMarginPercent: 0,
  });
  assert.equal(loss.valid, true);
  assert.equal(loss.isLoss, true);
  approxEqual(loss.grossProfit, -20, 0.01);
  approxEqual(loss.grossMarginPercent, -33.3333, 0.02);

  // Zero cost edge case in cost-price mode
  const zeroCost = pm.calculateProfitMargin({
    mode: "cost-price",
    cost: 0,
    sellingPrice: 50,
    targetMarginPercent: 0,
  });
  assert.equal(zeroCost.valid, true);
  assert.equal(zeroCost.grossMarginPercent, 100);
  assert.equal(zeroCost.markupPercent, null);

  // Unreachable 100% margin guard in cost-margin mode
  const bad100 = pm.calculateProfitMargin({
    mode: "cost-margin",
    cost: 20,
    sellingPrice: 0,
    targetMarginPercent: 100,
  });
  assert.equal(bad100.valid, false, "100% target margin with positive cost must be invalid");
}

for (const preset of pm.PROFIT_MARGIN_PRESETS) {
  const res = pm.calculateProfitMargin(preset.input);
  assert.equal(res.valid, true, `Profit Margin preset ${preset.id} must be valid`);
  const summary = pm.formatProfitMarginSummary(res);
  assert.ok(summary.includes("Profit Margin Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/profit-margin-calculator"));
}
assert.ok(pm.PROFIT_MARGIN_INDUSTRY_TABLE.length >= 5);
console.log("PASS profit-margin-calculator logic: dual mode, margin ladder, loss/zero/100% guards & 3 presets");

// ── 2. Markup Calculator pure math checks ────────────────────────────────────
const mk = load("src/lib/generators/markupCalculator.ts");

assert.deepEqual(
  mk.MARKUP_PRESETS.map((p) => p.id),
  ["keystone-retail", "wholesale-distribution", "dtc-apparel"],
  "Markup Calculator must include exact 3 presets",
);

{
  // Keystone default: $35 cost + 100% markup => $70 price, $35 profit, 50% margin
  const def = mk.calculateMarkup(mk.DEFAULT_MARKUP_INPUT);
  assert.equal(def.valid, true);
  approxEqual(def.sellingPrice, 70, 0.01);
  approxEqual(def.unitProfit, 35, 0.01);
  approxEqual(def.grossMarginPercent, 50, 0.01, "100% markup = 50% gross margin");
  approxEqual(def.priceMultiplier, 2, 0.01);
  assert.equal(def.comparisonRows.length, mk.MARKUP_COMPARISON_TIERS.length);

  // Classic trap: 50% markup = 33.33% gross margin (not 50%)
  const m50 = mk.calculateMarkup({ cost: 100, markupPercent: 50, quantity: 1 });
  assert.equal(m50.valid, true);
  approxEqual(m50.sellingPrice, 150, 0.01);
  approxEqual(m50.unitProfit, 50, 0.01);
  approxEqual(m50.grossMarginPercent, 33.3333, 0.02, "50% markup = 33.33% gross margin");

  // Batch quantity calculation
  const batch = mk.calculateMarkup({ cost: 80, markupPercent: 35, quantity: 10 });
  assert.equal(batch.valid, true);
  approxEqual(batch.sellingPrice, 108, 0.01);
  approxEqual(batch.totalCost, 800, 0.01);
  approxEqual(batch.totalRevenue, 1080, 0.01);
  approxEqual(batch.totalProfit, 280, 0.01);

  // 0% markup edge case
  const zeroMarkup = mk.calculateMarkup({ cost: 40, markupPercent: 0, quantity: 1 });
  assert.equal(zeroMarkup.valid, true);
  assert.equal(zeroMarkup.sellingPrice, 40);
  assert.equal(zeroMarkup.unitProfit, 0);
  assert.equal(zeroMarkup.grossMarginPercent, 0);

  // Zero cost guard
  assert.equal(mk.calculateMarkup({ cost: 0, markupPercent: 50 }).valid, false);
}

for (const preset of mk.MARKUP_PRESETS) {
  const res = mk.calculateMarkup(preset.input);
  assert.equal(res.valid, true, `Markup preset ${preset.id} must be valid`);
  const summary = mk.formatMarkupSummary(res);
  assert.ok(summary.includes("Markup Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/markup-calculator"));
}
assert.ok(mk.MARKUP_VS_MARGIN_REFERENCE_TABLE.length >= 8);
console.log("PASS markup-calculator logic: keystone/50% conversion, batch totals, cheat sheet & 3 presets");

// ── 3. Break-Even Calculator pure math checks ────────────────────────────────
const be = load("src/lib/generators/breakEvenCalculator.ts");

assert.deepEqual(
  be.BREAK_EVEN_PRESETS.map((p) => p.id),
  ["coffee-shop", "ecommerce-store", "b2b-saas"],
  "Break-Even Calculator must include exact 3 business presets (Coffee Shop, E-Commerce, SaaS)",
);

{
  // Coffee shop preset: $12,000 fixed, $6.50 price, $1.80 variable -> CM = $4.70
  const def = be.calculateBreakEven(be.DEFAULT_BREAK_EVEN_INPUT);
  assert.equal(def.valid, true);
  approxEqual(def.contributionMargin, 4.7, 0.001, "$6.50 - $1.80 = $4.70 CM");
  approxEqual(def.contributionMarginRatioPercent, (4.7 / 6.5) * 100, 0.05);
  approxEqual(def.breakEvenUnitsExact, 12000 / 4.7, 0.05);
  assert.equal(def.breakEvenUnits, Math.ceil(12000 / 4.7)); // 2554 cups
  approxEqual(def.breakEvenRevenue, (12000 / 4.7) * 6.5, 0.5);
  approxEqual(def.targetProfitUnitsExact, 18000 / 4.7, 0.05);
  assert.equal(def.targetProfitUnits, Math.ceil(18000 / 4.7)); // 3830 cups
  assert.ok(def.sensitivityRows.length >= 6);
  const bepRow = def.sensitivityRows.find((r) => r.isBreakEven);
  assert.ok(bepRow && bepRow.netProfit >= 0 && bepRow.netProfit < def.contributionMargin);

  // Exact integer math check: Fixed $10,000, Price $50, Var $30 => CM $20, BEP = 500 units, $25,000 rev
  const exact = be.calculateBreakEven({
    fixedCosts: 10000,
    sellingPrice: 50,
    variableCost: 30,
    targetProfit: 4000,
  });
  assert.equal(exact.valid, true);
  assert.equal(exact.contributionMargin, 20);
  assert.equal(exact.contributionMarginRatioPercent, 40);
  assert.equal(exact.breakEvenUnits, 500);
  assert.equal(exact.breakEvenRevenue, 25000);
  assert.equal(exact.targetProfitUnits, 700);
  assert.equal(exact.targetProfitRevenue, 35000);

  // Price <= Variable cost guard (negative/zero contribution margin)
  const negCm = be.calculateBreakEven({
    fixedCosts: 5000,
    sellingPrice: 20,
    variableCost: 25,
    targetProfit: 1000,
  });
  assert.equal(negCm.valid, false, "Selling price <= variable cost must fail cleanly");

  const zeroCm = be.calculateBreakEven({
    fixedCosts: 5000,
    sellingPrice: 20,
    variableCost: 20,
    targetProfit: 0,
  });
  assert.equal(zeroCm.valid, false, "Zero contribution margin must fail cleanly");
}

for (const preset of be.BREAK_EVEN_PRESETS) {
  const res = be.calculateBreakEven(preset.input);
  assert.equal(res.valid, true, `Break-Even preset ${preset.id} must be valid`);
  const summary = be.formatBreakEvenSummary(res, preset.unitLabel);
  assert.ok(summary.includes("Break-Even Point Calculator Summary"));
  assert.ok(summary.includes("https://randomtopics.app/break-even-calculator"));
}
assert.ok(be.BREAK_EVEN_BENCHMARK_TABLE.length >= 5);
console.log("PASS break-even-calculator logic: contribution margin, BEP units/revenue, target profit, CM guard & 3 presets");

// ── 4. Mediavine 3-piece (PR #410 + PR #419), SEO & full-site registration ──
const NEW_ROUTES = [
  {
    path: "/profit-margin-calculator",
    file: "src/app/profit-margin-calculator/page.tsx",
    appFile: "src/components/generators/ProfitMarginCalculatorApp.tsx",
  },
  {
    path: "/markup-calculator",
    file: "src/app/markup-calculator/page.tsx",
    appFile: "src/components/generators/MarkupCalculatorApp.tsx",
  },
  {
    path: "/break-even-calculator",
    file: "src/app/break-even-calculator/page.tsx",
    appFile: "src/components/generators/BreakEvenCalculatorApp.tsx",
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
    "/discount-calculator",
    "/sales-tax-calculator",
    "/percentage-calculator",
    "/budget-calculator",
    "/investment-calculator",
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
    file: "src/app/discount-calculator/page.tsx",
    title: 'const TITLE = "Discount Calculator — Sale Price, Stackable % Off & Tax";',
  },
  {
    file: "src/app/sales-tax-calculator/page.tsx",
    title: 'const TITLE = "Sales Tax Calculator — US Add Tax & Reverse Pre-Tax";',
  },
  {
    file: "src/app/percentage-calculator/page.tsx",
    title: 'const TITLE = "Percentage Calculator — Free % Change, Discount & Reverse";',
  },
  {
    file: "src/app/budget-calculator/page.tsx",
    title: 'const TITLE = "50/30/20 Budget Calculator — Monthly Income & Expense Plan";',
  },
  {
    file: "src/app/investment-calculator/page.tsx",
    title: 'const TITLE = "Investment Calculator — Index Fund Return & 3 Scenarios";',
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

console.log("PASS Item #1516 Mediavine 3-piece, CLS guard, registrations, ToolSidebar SSR & bidirectional cross-links verified.");
