// Regression test for /percentage-calculator (Item #1394):
// Verifies all 5 live percentage calculation engines (X% of Y, X is what % of Y,
// Percentage Change with increase/decrease direction & absolute diff, Add/Subtract %
// for discounts/tax/tips, Reverse Percentage for original pre-tax/pre-discount values),
// floating-point stabilization, 2/4 decimal precision formatting, divide-by-zero guards,
// step-by-step formula breakdowns, 15-item Recent Calculations History deduplication & cap,
// SEO/GEO metadata limits (Title <= 58, Description <= 148), WebApplication + FAQPage JSON-LD,
// reference tables, NextGenerator cross-links, sitewide registrations, bidirectional SSR links,
// preservation of existing peer page titles, and zero popunder/adsterra/window.open tokens.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const {
  DAILY_PERCENTAGE_TABLE,
  DEFAULT_INPUTS,
  MAX_HISTORY_ITEMS,
  PERCENTAGE_FORMULA_TABLE,
  calculateAddSubtract,
  calculatePercentChange,
  calculatePercentOf,
  calculateReversePercent,
  calculateWhatPercent,
  cleanFloat,
  formatCalcNumber,
  parseNumericInput,
  pushHistoryEntry,
  removeHistoryEntry,
} = load("src/lib/generators/percentageCalculator.ts");

// 1. Input parsing & floating-point cleanup
assert.equal(parseNumericInput(" 1,240.5 "), 1240.5);
assert.equal(parseNumericInput("$80"), 80);
assert.equal(parseNumericInput("15%"), 15);
assert.equal(parseNumericInput(""), null);
assert.equal(parseNumericInput("abc"), null);
assert.equal(cleanFloat(0.1 + 0.2), 0.3);
assert.equal(cleanFloat(-0), 0);
assert.equal(formatCalcNumber(33.33333, 2), "33.33");
assert.equal(formatCalcNumber(33.33333, 4), "33.3333");

// 2. Mode 1: What is X% of Y?
{
  const r1 = calculatePercentOf("15", "240", 2);
  assert.equal(r1.ok, true);
  assert.equal(r1.value, 36);
  assert.equal(r1.formattedValue, "36");
  assert.ok(r1.formulaSummary.includes("15") && r1.formulaSummary.includes("240"));
  assert.equal(r1.steps.length, 2);

  const rPrec = calculatePercentOf("33.3333", "100", 4);
  assert.equal(rPrec.ok, true);
  assert.equal(rPrec.formattedValue, "33.3333");

  const rBad = calculatePercentOf("", "240", 2);
  assert.equal(rBad.ok, false);
}

// 3. Mode 2: X is what % of Y? (+ divide-by-zero guard)
{
  const r2 = calculateWhatPercent("45", "180", 2);
  assert.equal(r2.ok, true);
  assert.equal(r2.percent, 25);
  assert.equal(r2.formattedPercent, "25%");
  assert.equal(r2.steps.length, 2);

  const rPrec2 = calculateWhatPercent("1", "3", 2);
  assert.equal(rPrec2.ok, true);
  assert.equal(rPrec2.formattedPercent, "33.33%");

  const rPrec4 = calculateWhatPercent("1", "3", 4);
  assert.equal(rPrec4.ok, true);
  assert.equal(rPrec4.formattedPercent, "33.3333%");

  const rZero = calculateWhatPercent("45", "0", 2);
  assert.equal(rZero.ok, false);
  assert.match(rZero.error, /divide by zero/i);
}

// 4. Mode 3: Percentage Change (Increase / Decrease / No change / From 0 guard)
{
  const up = calculatePercentChange("120", "150", 2);
  assert.equal(up.ok, true);
  assert.equal(up.direction, "increase");
  assert.equal(up.percentChange, 25);
  assert.equal(up.formattedPercentChange, "+25%");
  assert.equal(up.absoluteDiff, 30);
  assert.equal(up.formattedDiff, "+30");
  assert.equal(up.steps.length, 3);

  const down = calculatePercentChange("200", "150", 2);
  assert.equal(down.ok, true);
  assert.equal(down.direction, "decrease");
  assert.equal(down.percentChange, -25);
  assert.equal(down.formattedPercentChange, "−25%");
  assert.equal(down.absoluteDiff, -50);
  assert.equal(down.formattedDiff, "−50");

  const flat = calculatePercentChange("100", "100", 2);
  assert.equal(flat.ok, true);
  assert.equal(flat.direction, "none");
  assert.equal(flat.formattedPercentChange, "0%");

  const fromZero = calculatePercentChange("0", "50", 2);
  assert.equal(fromZero.ok, false);
  assert.match(fromZero.error, /from 0/i);
}

// 5. Mode 4: Add / Subtract Percentage (Discount, Tax, Tip)
{
  const disc = calculateAddSubtract("80", "subtract", "20", 2);
  assert.equal(disc.ok, true);
  assert.equal(disc.finalValue, 64);
  assert.equal(disc.formattedFinalValue, "64");
  assert.equal(disc.adjustmentAmount, -16);
  assert.equal(disc.formattedAdjustment, "−16");
  assert.equal(disc.steps.length, 2);

  const tax = calculateAddSubtract("200", "add", "8.25", 2);
  assert.equal(tax.ok, true);
  assert.equal(tax.finalValue, 216.5);
  assert.equal(tax.formattedFinalValue, "216.5");
  assert.equal(tax.adjustmentAmount, 16.5);
  assert.equal(tax.formattedAdjustment, "+16.5");
}

// 6. Mode 5: Reverse Percentage (+ 100% discount / -100% add divide-by-zero guards)
{
  const revTax = calculateReversePercent("110", "afterAdd", "10", 2);
  assert.equal(revTax.ok, true);
  assert.equal(revTax.originalValue, 100);
  assert.equal(revTax.formattedOriginalValue, "100");
  assert.equal(revTax.differenceAmount, 10);
  assert.equal(revTax.steps.length, 3);

  const revDisc = calculateReversePercent("64", "afterSubtract", "20", 2);
  assert.equal(revDisc.ok, true);
  assert.equal(revDisc.originalValue, 80);
  assert.equal(revDisc.formattedOriginalValue, "80");

  const rev100Disc = calculateReversePercent("0", "afterSubtract", "100", 2);
  assert.equal(rev100Disc.ok, false);
  assert.match(rev100Disc.error, /100% discount/i);

  const revNeg100Add = calculateReversePercent("50", "afterAdd", "-100", 2);
  assert.equal(revNeg100Add.ok, false);
  assert.match(revNeg100Add.error, /equals 0/i);
}

// 7. Recent Calculations History: dedup top entry, cap at MAX_HISTORY_ITEMS (15), remove
{
  assert.equal(MAX_HISTORY_ITEMS, 15);
  let hist = [];
  for (let i = 1; i <= 20; i++) {
    hist = pushHistoryEntry(hist, {
      id: `h-${i}`,
      mode: "percentOf",
      modeLabel: "X% of Y",
      expression: `${i}% of 100`,
      result: `${i}`,
      createdAt: i,
    });
  }
  assert.equal(hist.length, 15, "History must cap at 15 entries");
  assert.equal(hist[0].id, "h-20", "Newest item must be first");
  assert.equal(hist[14].id, "h-6", "Oldest retained item must be #6");

  // Deduplicate immediate duplicate
  const deduped = pushHistoryEntry(hist, {
    id: "h-dup",
    mode: "percentOf",
    modeLabel: "X% of Y",
    expression: "20% of 100",
    result: "20",
    createdAt: 21,
  });
  assert.equal(deduped.length, 15);
  assert.equal(deduped[0].id, "h-20");

  const removed = removeHistoryEntry(hist, "h-20");
  assert.equal(removed.length, 14);
  assert.equal(removed[0].id, "h-19");
}

// 8. Default inputs & reference tables
assert.equal(DEFAULT_INPUTS.percentOf.x, "15");
assert.equal(DEFAULT_INPUTS.percentOf.y, "240");
assert.equal(PERCENTAGE_FORMULA_TABLE.length, 5);
assert.ok(DAILY_PERCENTAGE_TABLE.length >= 6);

// 9. Static source, SEO, GEO, registration & safety checks
const engineSrc = read("src/lib/generators/percentageCalculator.ts");
const componentSrc = read("src/components/generators/PercentageCalculatorApp.tsx");
const pageSrc = read("src/app/percentage-calculator/page.tsx");

assert.ok(
  componentSrc.includes('track("generate_success"'),
  "PercentageCalculatorApp must emit generate_success for NextGenerator",
);
assert.ok(
  componentSrc.includes("data-percentage-history"),
  "PercentageCalculatorApp must render Recent Calculations History",
);
assert.ok(
  componentSrc.includes("data-formula-breakdown"),
  "PercentageCalculatorApp must render Step-by-step Formula Breakdown",
);
assert.ok(
  componentSrc.includes('data-precision-toggle="2"') &&
    componentSrc.includes('data-precision-toggle="4"'),
  "PercentageCalculatorApp must offer 2 / 4 decimal precision switcher",
);

const titleMatch = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/);
assert.ok(titleMatch, "Missing TITLE constant in /percentage-calculator/page.tsx");
assert.ok(
  titleMatch[1].length <= 58,
  `Title too long (${titleMatch[1].length} > 58): ${titleMatch[1]}`,
);
const descMatch = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(descMatch, "Missing DESCRIPTION constant in /percentage-calculator/page.tsx");
assert.ok(
  descMatch[1].length <= 148,
  `Description too long (${descMatch[1].length} > 148): ${descMatch[1]}`,
);

assert.ok(
  pageSrc.includes("<GeneratorPageShell"),
  "Page must use GeneratorPageShell (WebApplication + FAQPage + mv-content)",
);
assert.ok(pageSrc.includes("inShort="), "Page must include GEO inShort answer");
assert.ok(
  pageSrc.includes("data-percentage-formulas-table"),
  "Page must render 5 percentage formulas table",
);
assert.ok(
  pageSrc.includes("data-percentage-quick-table"),
  "Page must render everyday discount/tip/change table",
);

// Sitewide registrations
const sitemapSrc = read("src/app/sitemap.ts");
const llmsSrc = read("public/llms.txt");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
const i18nSrc = read("src/i18n/config.ts");
const nextGenSrc = read("src/data/nextGenerator.ts");
const registrySrc = read("src/data/generators/registry.ts");
const relatedToolsSrc = read("src/data/relatedTools.ts");
const homeSrc = read("src/app/page.tsx");

assert.ok(sitemapSrc.includes('"/percentage-calculator"'), "sitemap.ts missing /percentage-calculator");
assert.ok(llmsSrc.includes("https://randomtopics.app/percentage-calculator"), "llms.txt missing /percentage-calculator");
assert.ok(adPublicPaths.includes("/percentage-calculator"), "adPublicPaths.json missing /percentage-calculator");
assert.ok(i18nSrc.includes('"/percentage-calculator"'), "i18n/config.ts EN_ONLY_PATHS missing /percentage-calculator");
assert.ok(
  nextGenSrc.includes('"/percentage-calculator": [COUNTDOWN_TIMER, STOPWATCH, RANDOM_NUMBER]'),
  "nextGenerator.ts missing /percentage-calculator cross-links",
);
assert.ok(registrySrc.includes('"/percentage-calculator"'), "registry.ts missing /percentage-calculator");
assert.ok(relatedToolsSrc.includes('"/percentage-calculator"'), "relatedTools.ts missing /percentage-calculator");
assert.ok(homeSrc.includes('"/percentage-calculator"'), "homepage missing /percentage-calculator link");

// Bidirectional SSR links & preservation of existing peer page titles
for (const peer of [
  "src/app/countdown-timer/page.tsx",
  "src/app/stopwatch/page.tsx",
  "src/app/random-number-generator/page.tsx",
]) {
  assert.ok(existsSync(resolve(root, peer)), `Missing peer route ${peer}`);
  assert.ok(
    read(peer).includes('"/percentage-calculator"'),
    `${peer} missing SSR link to /percentage-calculator`,
  );
}

assert.ok(
  read("src/app/countdown-timer/page.tsx").includes(
    'const TITLE = "Online Countdown Timer — Free Fullscreen & Multi-Timer";',
  ),
  "Existing /countdown-timer title must not be modified",
);
assert.ok(
  read("src/app/stopwatch/page.tsx").includes(
    'const TITLE = "Online Stopwatch — Free Millisecond Timer with Laps & CSV";',
  ),
  "Existing /stopwatch title must not be modified",
);
assert.ok(
  read("src/app/random-number-generator/page.tsx").includes(
    'const TITLE = "Random Number Generator 1-100: Free 1-Click (No Repeats)";',
  ),
  "Existing /random-number-generator title must match Item #1883 Wave-42 CTR-optimized title",
);

// Zero popunder / adsterra / window.open guard
for (const src of [engineSrc, componentSrc, pageSrc]) {
  for (const banned of ["popunder", "adsterra", "window.open"]) {
    assert.ok(!src.toLowerCase().includes(banned), `Forbidden token "${banned}" found`);
  }
}

console.log(
  `PASS: /percentage-calculator regression verified (Title ${titleMatch[1].length}ch, Desc ${descMatch[1].length}ch, 5 live modes, divide-by-zero guards, 2/4 decimals, step-by-step formulas, 15-item history, NextGenerator, full registration & bidirectional SSR links).`,
);
