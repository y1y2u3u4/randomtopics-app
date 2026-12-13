// Regression test for /tip-calculator and /case-converter (Item #1407).
// Run: node scripts/tip-calc-case-converter-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 1e-6, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. Tip Calculator pure logic checks ──────────────────────────────────────
const tip = load("src/lib/generators/tipCalculator.ts");

assert.deepEqual(
  tip.BILL_PRESETS.map((p) => p.amount),
  [45, 85, 150],
  "Tip calculator must expose $45, $85, $150 presets",
);
assert.deepEqual(
  [...tip.TIP_PERCENT_PRESETS],
  [10, 15, 18, 20, 25],
  "Tip calculator must expose 10/15/18/20/25% presets",
);
assert.equal(tip.DEFAULT_TIP_PERCENT, 20, "Default tip percentage must be 20%");
assert.equal(tip.MIN_PEOPLE, 1);
assert.equal(tip.MAX_PEOPLE, 20);

// Default split ($85, 20%, 2 people, no tax, no round-up)
{
  const r = tip.calculateTipSplit({
    billAmount: 85,
    taxAmount: 0,
    tipPercent: 20,
    people: 2,
    roundUpPerPerson: false,
  });
  approxEqual(r.tipAmount, 17, 1e-6, "Default tip");
  approxEqual(r.totalBill, 102, 1e-6, "Default total");
  approxEqual(r.totalPerPerson, 51, 1e-6, "Default per person");
  approxEqual(r.tipPerPerson, 8.5, 1e-6, "Default tip per person");
  approxEqual(r.effectiveTipPercent, 20, 1e-6, "Default effective tip %");
}

// Pre-tax tip with optional Tax Amount ($85 bill + $7.50 tax, 20% tip, 2 people)
{
  const r = tip.calculateTipSplit({
    billAmount: 85,
    taxAmount: 7.5,
    tipPercent: 20,
    people: 2,
    roundUpPerPerson: false,
  });
  approxEqual(r.tipAmount, 17, 1e-6, "Tip must be computed on pre-tax subtotal only");
  approxEqual(r.totalBill, 109.5, 1e-6, "Total bill = subtotal + tax + pre-tax tip");
  approxEqual(r.totalPerPerson, 54.75, 1e-6, "Per person with tax");
  approxEqual(r.tipPerPerson, 8.5, 1e-6, "Tip per person with tax");
  approxEqual(r.preTaxTipSavings, 1.5, 1e-6, "Pre-tax tip savings");
}

// Round Up Per Person ($85 bill, 18% tip, 3 people -> $33.433... -> $34.00/person -> $102 total -> 20% effective tip)
{
  const r = tip.calculateTipSplit({
    billAmount: 85,
    taxAmount: 0,
    tipPercent: 18,
    people: 3,
    roundUpPerPerson: true,
  });
  approxEqual(r.totalPerPerson, 34, 1e-6, "Rounded per person must ceil to $34");
  approxEqual(r.totalBill, 102, 1e-6, "Rounded total = 34 * 3");
  approxEqual(r.tipAmount, 17, 1e-6, "Rounded tip = 102 - 85");
  approxEqual(r.effectiveTipPercent, 20, 1e-6, "Effective tip % must reflect rounded total");
  approxEqual(r.roundingExtraTotal, 1.7, 1e-6, "Rounding extra total");
}

// Round Up Per Person with Tax + exact whole-dollar guard ($45 bill, 20% tip, 3 people = exact $18.00)
{
  const exactWhole = tip.calculateTipSplit({
    billAmount: 45,
    taxAmount: 0,
    tipPercent: 20,
    people: 3,
    roundUpPerPerson: true,
  });
  approxEqual(exactWhole.totalPerPerson, 18, 1e-6, "Exact whole dollar must NOT bump to $19");
  approxEqual(exactWhole.effectiveTipPercent, 20, 1e-6, "Exact whole dollar keeps 20% effective tip");

  // Never underpay guard: $99.01 total / 3 = $33.0033... -> must round up to $34
  const neverUnderpay = tip.calculateTipSplit({
    billAmount: 99.01,
    taxAmount: 0,
    tipPercent: 0,
    people: 3,
    roundUpPerPerson: true,
  });
  assert.equal(neverUnderpay.totalPerPerson, 34, "$33.0033 must round up to $34 to avoid underpaying");
  assert.ok(neverUnderpay.totalBill >= 99.01, "Rounded total must cover full bill");
}

// Clamping & Copy Split Summary formatting
{
  assert.equal(tip.clampPeople(0), 1);
  assert.equal(tip.clampPeople(50), 20);
  const r = tip.calculateTipSplit({
    billAmount: 150,
    taxAmount: 12,
    tipPercent: 20,
    people: 4,
    roundUpPerPerson: true,
  });
  // Base total = 150 + 12 + 30 = 192 -> 192 / 4 = 48 exact
  assert.equal(r.totalPerPerson, 48);
  const summary = tip.formatSplitSummary(r);
  assert.ok(summary.includes("4 people"));
  assert.ok(summary.includes("$150.00"));
  assert.ok(summary.includes("$12.00"));
  assert.ok(summary.includes("$48.00"));
  assert.ok(summary.includes("https://randomtopics.app/tip-calculator"));
}

assert.ok(tip.US_TIPPING_ETIQUETTE_TABLE.length >= 6, "Must have US tipping etiquette reference rows");
console.log("PASS tip-calculator logic: presets, pre-tax tip, 1–20 split, Round Up effective %, summary copy");

// ── 2. Case Converter pure logic checks ──────────────────────────────────────
const cc = load("src/lib/generators/caseConverter.ts");

assert.equal(cc.CASE_MODES.length, 8, "Case converter must provide exactly 8 conversion modes");
assert.deepEqual(
  cc.CASE_MODES.map((m) => m.id),
  ["sentence", "lower", "upper", "title", "capitalized", "camel", "snake", "kebab"],
);

// Sentence case
assert.equal(
  cc.convertCase("HELLO WORLD. THIS IS A TEST! HOW ARE YOU?\nNEW LINE HERE.", "sentence"),
  "Hello world. This is a test! How are you?\nNew line here.",
);

// lower case & UPPER CASE
assert.equal(cc.convertCase("Hello World 123", "lower"), "hello world 123");
assert.equal(cc.convertCase("Hello World 123", "upper"), "HELLO WORLD 123");

// Title Case (AP Style: keeps 1-3 letter minor words lowercase, capitalizes 4+ letter words, first/last, post-colon, hyphenated)
assert.equal(
  cc.convertCase("the lord of the rings", "title"),
  "The Lord of the Rings",
);
assert.equal(
  cc.convertCase("a guide to working with apis: an introduction for developers", "title"),
  "A Guide to Working With Apis: An Introduction for Developers",
);
assert.equal(
  cc.convertCase("what to look for", "title"),
  "What to Look For",
);
assert.equal(
  cc.convertCase("state-of-the-art guide in the park", "title"),
  "State-of-the-Art Guide in the Park",
);
assert.equal(
  cc.convertCase("the quick brown fox jumps over a lazy dog", "title"),
  "The Quick Brown Fox Jumps Over a Lazy Dog",
);

// Capitalized Case
assert.equal(
  cc.convertCase("the lord of the rings", "capitalized"),
  "The Lord Of The Rings",
);

// Developer naming: camelCase, snake_case, kebab-case (including multi-line & acronym boundaries)
assert.equal(
  cc.convertCase("Hello World Example\nuser_profile_settings\nXMLHttpRequest", "camel"),
  "helloWorldExample\nuserProfileSettings\nxmlHttpRequest",
);
assert.equal(
  cc.convertCase("totalBillAmountPerPerson\nHello-World Test\nXMLHttpRequest", "snake"),
  "total_bill_amount_per_person\nhello_world_test\nxml_http_request",
);
assert.equal(
  cc.convertCase("totalBillAmountPerPerson\nuser_profile_settings", "kebab"),
  "total-bill-amount-per-person\nuser-profile-settings",
);

// Live text stats
{
  const empty = cc.computeTextStats("");
  assert.deepEqual(empty, {
    characters: 0,
    charactersNoSpaces: 0,
    words: 0,
    sentences: 0,
    lines: 0,
  });

  const sample = cc.computeTextStats("Hello world! Second sentence.\nThird line");
  assert.equal(sample.characters, 40);
  assert.equal(sample.charactersNoSpaces, 35);
  assert.equal(sample.words, 6);
  assert.equal(sample.sentences, 3);
  assert.equal(sample.lines, 2);
}

assert.equal(cc.CASE_RULES_TABLE.length, 8, "Case rules table must document all 8 modes");
console.log("PASS case-converter logic: all 8 modes, AP Style Title Case minor words, code naming, live stats");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/tip-calculator",
    file: "src/app/tip-calculator/page.tsx",
    component: "src/components/generators/TipCalculatorApp.tsx",
    tableAttr: "data-us-tipping-etiquette-table",
  },
  {
    route: "/case-converter",
    file: "src/app/case-converter/page.tsx",
    component: "src/components/generators/CaseConverterApp.tsx",
    tableAttr: "data-case-rules-table",
  },
];

for (const pg of PAGES) {
  assert.ok(existsSync(resolve(root, pg.file)), `Missing page: ${pg.file}`);
  assert.ok(existsSync(resolve(root, pg.component)), `Missing component: ${pg.component}`);

  const src = read(pg.file);
  const titleMatch = src.match(/const TITLE = "([^"]+)"/);
  assert.ok(titleMatch, `${pg.route}: missing TITLE constant`);
  assert.ok(
    titleMatch[1].length <= 58,
    `${pg.route}: TITLE must be <= 58 chars (got ${titleMatch[1].length}: ${titleMatch[1]})`,
  );

  const descMatch = src.match(/const DESCRIPTION =\s*"([^"]+)"/);
  assert.ok(descMatch, `${pg.route}: missing DESCRIPTION constant`);
  assert.ok(
    descMatch[1].length <= 148,
    `${pg.route}: DESCRIPTION must be <= 148 chars (got ${descMatch[1].length}: ${descMatch[1]})`,
  );

  assert.ok(src.includes("<GeneratorPageShell"), `${pg.route}: must use GeneratorPageShell`);
  assert.ok(src.includes("inShort="), `${pg.route}: must include GEO inShort block`);
  assert.ok(src.includes(pg.tableAttr), `${pg.route}: must include reference table ${pg.tableAttr}`);

  const compSrc = read(pg.component);
  assert.ok(compSrc.includes('track("generate_success"'), `${pg.route}: must track generate_success`);
  for (const banned of ["adsterra", "popunder", "window.open(", "eval("]) {
    assert.ok(!compSrc.toLowerCase().includes(banned), `${pg.route}: banned code ${banned}`);
  }
}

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
const ageSrc = read("src/app/age-calculator/page.tsx");
const paraSrc = read("src/app/random-paragraph-generator/page.tsx");

for (const route of ["/tip-calculator", "/case-converter"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(ageSrc.includes(`"${route}"`), `age-calculator missing link to ${route}`);
  assert.ok(paraSrc.includes(`"${route}"`), `random-paragraph-generator missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /tip-calculator & /case-converter");
