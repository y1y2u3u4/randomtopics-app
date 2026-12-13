// Regression test for /discount-calculator & /sales-tax-calculator (Item #1425).
// Run: node scripts/discount-sales-tax-calc-1425-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.02, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. Discount & Stackable Coupon Calculator pure math & boundary checks ────
const dc = load("src/lib/generators/discountCalculator.ts");

// Stackable math: 30% off + Extra 20% off on $100 = $56 final, $44 saved, 44% effective off (NOT 50%)
{
  const r = dc.calculateDiscount({
    originalPrice: 100,
    discountType: "percent",
    discountValue: 30,
    enableStackable: true,
    extraDiscountPercent: 20,
    salesTaxPercent: 0,
  });
  assert.equal(r.valid, true);
  assert.equal(r.primarySavings, 30);
  assert.equal(r.priceAfterPrimary, 70);
  assert.equal(r.extraSavings, 14);
  assert.equal(r.discountedSubtotal, 56);
  assert.equal(r.totalSavings, 44);
  assert.equal(r.effectiveDiscountPercent, 44, "30% + Extra 20% must equal 44% effective off");
  assert.equal(r.naiveCombinedPercent, 50);
  assert.equal(r.finalPrice, 56);
  approxEqual(r.paySharePercent + r.primarySavingsSharePercent + r.extraSavingsSharePercent, 100, 0.05);
}

// 4 required presets exact math
assert.deepEqual(
  dc.DISCOUNT_PRESETS.map((p) => p.id),
  ["holiday-25", "clearance-40-20", "coupon-15-off-75", "laptop-999-tax"],
  "Must include exact 4 shopping presets",
);

// Preset 1: Holiday 25% Off ($120 -> $90 final, $30 saved, 25% effective)
{
  const p = dc.DISCOUNT_PRESETS[0];
  const r = dc.calculateDiscount(p.input);
  assert.equal(r.valid, true);
  assert.equal(r.finalPrice, 90);
  assert.equal(r.totalSavings, 30);
  assert.equal(r.effectiveDiscountPercent, 25);
}

// Preset 2: Clearance 40% + Extra 20% ($150 -> $90 -> $72 final, $78 saved, 52% effective)
{
  const p = dc.DISCOUNT_PRESETS[1];
  const r = dc.calculateDiscount(p.input);
  assert.equal(r.valid, true);
  assert.equal(r.priceAfterPrimary, 90);
  assert.equal(r.extraSavings, 18);
  assert.equal(r.finalPrice, 72);
  assert.equal(r.totalSavings, 78);
  assert.equal(r.effectiveDiscountPercent, 52);
  assert.equal(r.naiveCombinedPercent, 60);
}

// Preset 3: $15 Off $75 Coupon -> $60 final, $15 saved, 20% effective
{
  const p = dc.DISCOUNT_PRESETS[2];
  const r = dc.calculateDiscount(p.input);
  assert.equal(r.valid, true);
  assert.equal(r.discountType, "fixed");
  assert.equal(r.finalPrice, 60);
  assert.equal(r.totalSavings, 15);
  assert.equal(r.effectiveDiscountPercent, 20);
}

// Preset 4: Laptop $999 + 15% Off + 8.25% Tax
// $999 * 0.85 = $849.15 subtotal; tax = $849.15 * 0.0825 = $70.054875 -> $70.05; final = $919.20
{
  const p = dc.DISCOUNT_PRESETS[3];
  const r = dc.calculateDiscount(p.input);
  assert.equal(r.valid, true);
  assert.equal(r.totalSavings, 149.85);
  assert.equal(r.discountedSubtotal, 849.15);
  approxEqual(r.salesTaxAmount, 70.05, 0.01);
  approxEqual(r.finalPrice, 919.20, 0.01);
  approxEqual(r.taxSavedByDiscount, 12.36, 0.01);
}

// Boundary cases: fixed coupon exceeding original price clamps to $0 final; >100% discount clamps to 100%; $0 price; negative guard
{
  const overCoupon = dc.calculateDiscount({
    originalPrice: 20,
    discountType: "fixed",
    discountValue: 50,
    enableStackable: false,
    extraDiscountPercent: 0,
    salesTaxPercent: 8.25,
  });
  assert.equal(overCoupon.valid, true);
  assert.equal(overCoupon.totalSavings, 20);
  assert.equal(overCoupon.finalPrice, 0);
  assert.equal(overCoupon.effectiveDiscountPercent, 100);

  const overPct = dc.calculateDiscount({
    originalPrice: 80,
    discountType: "percent",
    discountValue: 150,
    enableStackable: true,
    extraDiscountPercent: 50,
    salesTaxPercent: 0,
  });
  assert.equal(overPct.valid, true);
  assert.equal(overPct.finalPrice, 0);
  assert.equal(overPct.effectiveDiscountPercent, 100);

  const zeroPrice = dc.calculateDiscount({
    originalPrice: 0,
    discountType: "percent",
    discountValue: 30,
    enableStackable: true,
    extraDiscountPercent: 20,
    salesTaxPercent: 8.25,
  });
  assert.equal(zeroPrice.valid, true);
  assert.equal(zeroPrice.finalPrice, 0);
  assert.equal(zeroPrice.effectiveDiscountPercent, 44);

  const negGuard = dc.calculateDiscount({
    originalPrice: -10,
    discountType: "percent",
    discountValue: 20,
    enableStackable: false,
    extraDiscountPercent: 0,
    salesTaxPercent: 0,
  });
  assert.equal(negGuard.valid, false);
}

// Quick Discount Cheat Sheet (10/15/20/25/30/40/50%)
{
  const rows = dc.buildQuickDiscountTable(200, 10);
  assert.deepEqual(
    rows.map((r) => r.percent),
    [10, 15, 20, 25, 30, 40, 50],
  );
  assert.equal(rows[0].savings, 20);
  assert.equal(rows[0].salePrice, 180);
  assert.equal(rows[0].finalWithTax, 198);
  assert.equal(rows[6].savings, 100);
  assert.equal(rows[6].salePrice, 100);
  assert.equal(rows[6].finalWithTax, 110);
}

// Copy Summary & static stackable table
{
  const summary = dc.formatDiscountSummary(
    dc.calculateDiscount(dc.DISCOUNT_PRESETS[1].input),
  );
  assert.ok(summary.includes("52% effective off"));
  assert.ok(summary.includes("https://randomtopics.app/discount-calculator"));
  assert.ok(dc.STACKABLE_DISCOUNT_REFERENCE_TABLE.length >= 6);
}
console.log("PASS discount-calculator logic: stackable % math, 4 presets, fixed coupon, tax post-discount, boundaries & cheat sheet");

// ── 2. US Sales Tax & Reverse Pre-Tax Calculator pure math & boundary checks ─
const st = load("src/lib/generators/salesTaxCalculator.ts");

// Mode 1: Forward Add Sales Tax ($100 @ 7.25% CA -> $7.25 tax, $107.25 total)
{
  const r = st.calculateSalesTax({
    mode: "add",
    amount: 100,
    taxRatePercent: 7.25,
  });
  assert.equal(r.valid, true);
  assert.equal(r.preTaxPrice, 100);
  assert.equal(r.salesTaxAmount, 7.25);
  assert.equal(r.totalAfterTax, 107.25);
  approxEqual(r.preTaxSharePercent + r.taxSharePercent, 100, 0.05);
}

// Mode 2: Reverse Sales Tax ($107.25 @ 7.25% -> $100.00 pre-tax, $7.25 tax)
{
  const r = st.calculateSalesTax({
    mode: "reverse",
    amount: 107.25,
    taxRatePercent: 7.25,
  });
  assert.equal(r.valid, true);
  assert.equal(r.preTaxPrice, 100);
  assert.equal(r.salesTaxAmount, 7.25);
  assert.equal(r.totalAfterTax, 107.25);
  assert.ok(r.wrongSubtractionTrap < r.preTaxPrice, "Direct subtraction trap must be strictly lower");
  assert.ok(r.trapDifference > 0);
}

// Arbitrary decimal tax rate (NYC 8.875%) forward & reverse round-trip
{
  const fwd = st.calculateSalesTax({
    mode: "add",
    amount: 240,
    taxRatePercent: 8.875,
  });
  assert.equal(fwd.valid, true);
  assert.equal(fwd.salesTaxAmount, 21.3);
  assert.equal(fwd.totalAfterTax, 261.3);

  const swapped = st.swapSalesTaxMode(
    { mode: "add", amount: 240, taxRatePercent: 8.875 },
    fwd,
  );
  assert.equal(swapped.mode, "reverse");
  assert.equal(swapped.amount, 261.3);

  const rev = st.calculateSalesTax(swapped);
  assert.equal(rev.valid, true);
  assert.equal(rev.preTaxPrice, 240);
  assert.equal(rev.salesTaxAmount, 21.3);

  const swappedBack = st.swapSalesTaxMode(swapped, rev);
  assert.equal(swappedBack.mode, "add");
  assert.equal(swappedBack.amount, 240);
}

// 0% Tax-Free states (OR/DE/MT/NH/AK) forward & reverse boundary
{
  const fwd0 = st.calculateSalesTax({
    mode: "add",
    amount: 199.99,
    taxRatePercent: 0,
  });
  assert.equal(fwd0.valid, true);
  assert.equal(fwd0.salesTaxAmount, 0);
  assert.equal(fwd0.totalAfterTax, 199.99);

  const rev0 = st.calculateSalesTax({
    mode: "reverse",
    amount: 199.99,
    taxRatePercent: 0,
  });
  assert.equal(rev0.valid, true);
  assert.equal(rev0.preTaxPrice, 199.99);
  assert.equal(rev0.salesTaxAmount, 0);
}

// Invalid rate / negative amount guards
{
  assert.equal(
    st.calculateSalesTax({ mode: "add", amount: -1, taxRatePercent: 7.25 }).valid,
    false,
  );
  assert.equal(
    st.calculateSalesTax({ mode: "reverse", amount: 100, taxRatePercent: 150 }).valid,
    false,
  );
}

// Required US state base chips & disclaimer
assert.deepEqual(
  st.US_STATE_TAX_CHIPS.map((c) => [c.id, c.rate]),
  [
    ["ca", 7.25],
    ["tx", 6.25],
    ["ny", 4],
    ["fl", 6],
    ["wa", 6.5],
    ["il", 6.25],
    ["tax-free", 0],
  ],
  "Must include exact US state base rate chips (CA/TX/NY/FL/WA/IL/0%)",
);
assert.equal(st.STATE_BASE_RATE_NOTICE, "State Base Rate — local taxes may apply");
{
  const summary = st.formatSalesTaxSummary(
    st.calculateSalesTax({ mode: "reverse", amount: 108.25, taxRatePercent: 8.25 }),
  );
  assert.ok(summary.includes("Pre-Tax Price: $100.00"));
  assert.ok(summary.includes("State Base Rate — local taxes may apply"));
  assert.ok(summary.includes("https://randomtopics.app/sales-tax-calculator"));
  assert.ok(st.US_STATE_TAX_REFERENCE_TABLE.length >= 7);
}
console.log("PASS sales-tax-calculator logic: forward/reverse exact math, NYC 8.875% round-trip swap, 0% tax-free, state chips");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/discount-calculator",
    file: "src/app/discount-calculator/page.tsx",
    component: "src/components/generators/DiscountCalculatorApp.tsx",
    tableAttr: "data-stackable-reference-table",
    svgAttr: "data-discount-svg-bar",
  },
  {
    route: "/sales-tax-calculator",
    file: "src/app/sales-tax-calculator/page.tsx",
    component: "src/components/generators/SalesTaxCalculatorApp.tsx",
    tableAttr: "data-us-state-tax-table",
    svgAttr: "data-sales-tax-svg-bar",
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

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  assert.ok(compSrc.includes(pg.svgAttr), `${pg.route}: must include pure SVG ${pg.svgAttr}`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

// Mutual cross-links & preservation of existing page titles
assert.ok(read("src/app/discount-calculator/page.tsx").includes('href="/sales-tax-calculator"'));
assert.ok(read("src/app/sales-tax-calculator/page.tsx").includes('href="/discount-calculator"'));
assert.ok(
  read("src/app/sales-tax-calculator/page.tsx").includes("State Base Rate — local taxes may apply"),
  "Sales tax page must state State Base Rate — local taxes may apply",
);
assert.ok(
  read("src/app/percentage-calculator/page.tsx").includes(
    'const TITLE = "Percentage Calculator — Free % Change, Discount & Reverse";',
  ),
  "Existing /percentage-calculator TITLE must stay untouched",
);
assert.ok(
  read("src/app/tip-calculator/page.tsx").includes(
    'const TITLE = "Tip Calculator — Split Bill, Pre-Tax Tip & Round Up";',
  ),
  "Existing /tip-calculator TITLE must stay untouched",
);
assert.ok(
  read("src/app/salary-calculator/page.tsx").includes(
    'const TITLE = "Salary Calculator — Hourly to Annual & Paycheck Converter";',
  ),
  "Existing /salary-calculator TITLE must stay untouched",
);
assert.ok(
  read("src/app/mortgage-calculator/page.tsx").includes(
    'const TITLE = "Mortgage Calculator — Monthly PITI, PMI & Amortization";',
  ),
  "Existing /mortgage-calculator TITLE must stay untouched",
);

// ── 4. Site-wide registration & bidirectional SSR links ──────────────────────
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const registrySrc = read("src/data/generators/registry.ts");
const relatedSrc = read("src/data/relatedTools.ts");
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const homeSrc = read("src/app/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const tipSrc = read("src/app/tip-calculator/page.tsx");
const salSrc = read("src/app/salary-calculator/page.tsx");
const loanSrc = read("src/app/loan-calculator/page.tsx");
const mortSrc = read("src/app/mortgage-calculator/page.tsx");

for (const route of ["/discount-calculator", "/sales-tax-calculator"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(tipSrc.includes(`"${route}"`), `tip-calculator missing link to ${route}`);
  assert.ok(salSrc.includes(`"${route}"`), `salary-calculator missing link to ${route}`);
  assert.ok(loanSrc.includes(`"${route}"`), `loan-calculator missing link to ${route}`);
  assert.ok(mortSrc.includes(`"${route}"`), `mortgage-calculator missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /discount-calculator & /sales-tax-calculator");
