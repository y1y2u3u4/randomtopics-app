// Regression test for /bmi-calculator and /character-counter (Item #1411).
// Run: node scripts/bmi-char-counter-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

function approxEqual(actual, expected, eps = 0.05, msg = "") {
  assert.ok(
    Math.abs(actual - expected) <= eps,
    `${msg || "approxEqual"}: expected ${expected}, got ${actual}`,
  );
}

// ── 1. BMI Calculator pure logic checks ──────────────────────────────────────
const bmi = load("src/lib/generators/bmiCalculator.ts");

// Default US Imperial (5 ft 9 in, 165 lbs)
{
  const r = bmi.calculateBmi({
    unit: "imperial",
    feet: 5,
    inches: 9,
    weightLbs: 165,
  });
  assert.equal(r.valid, true);
  assert.equal(r.bmi, 24.4, "5'9\" 165 lbs must compute BMI 24.4");
  assert.equal(r.category.id, "normal", "BMI 24.4 must be Normal");
  assert.equal(r.healthyRangeImperial, "125–169 lbs", "5'9\" healthy range must be 125–169 lbs");
  assert.equal(r.healthyRangeMetric, "56.8–76.5 kg", "5'9\" metric healthy range must match");
  approxEqual(r.bmiPrime, 0.97, 0.01, "BMI Prime for 24.4");
  approxEqual(r.ponderalIndex, 13.9, 0.1, "Ponderal Index for 5'9\" 165 lbs");
  assert.ok(r.scalePercent > 35 && r.scalePercent < 45, "Scale pointer should be near upper normal zone");
}

// Imperial <-> Metric auto-conversion fidelity
{
  const m = bmi.imperialToMetric({ feet: 5, inches: 9, weightLbs: 165 });
  approxEqual(m.heightCm, 175.3, 0.1, "5'9\" -> cm");
  approxEqual(m.weightKg, 74.8, 0.1, "165 lbs -> kg");

  const rMetric = bmi.calculateBmi({
    unit: "metric",
    heightCm: m.heightCm,
    weightKg: m.weightKg,
  });
  assert.equal(rMetric.bmi, 24.3, "Metric converted BMI matches within 0.1 rounding");

  const backImp = bmi.metricToImperial({ heightCm: 180, weightKg: 81 });
  assert.equal(backImp.feet, 5);
  approxEqual(backImp.inches, 10.9, 0.1, "180 cm -> 5 ft 10.9 in");
  approxEqual(backImp.weightLbs, 178.6, 0.2, "81 kg -> lbs");

  // Carry guard when inches rounds to 12.0 (182.88 cm = 6'0")
  const sixFoot = bmi.metricToImperial({ heightCm: 182.88, weightKg: 80 });
  assert.equal(sixFoot.feet, 6);
  assert.equal(sixFoot.inches, 0);
}

// All 4 WHO categories + Obese subclasses
{
  const under = bmi.calculateBmi({ unit: "metric", heightCm: 175, weightKg: 52 });
  assert.equal(under.category.id, "underweight");
  assert.ok(under.bmi < 18.5);

  const norm = bmi.calculateBmi({ unit: "metric", heightCm: 175, weightKg: 68 });
  assert.equal(norm.category.id, "normal");
  assert.ok(norm.bmi >= 18.5 && norm.bmi <= 24.9);

  const over = bmi.calculateBmi({ unit: "metric", heightCm: 175, weightKg: 84 });
  assert.equal(over.category.id, "overweight");
  assert.ok(over.bmi >= 25.0 && over.bmi <= 29.9);

  const obese = bmi.calculateBmi({ unit: "metric", heightCm: 175, weightKg: 100 });
  assert.equal(obese.category.id, "obese");
  assert.ok(obese.bmi >= 30.0);
  assert.ok(obese.category.subClass?.includes("Class I"));
}

// Invalid / zero guard & Copy Summary formatting
{
  const invalid = bmi.calculateBmi({ unit: "imperial", feet: 0, inches: 0, weightLbs: 0 });
  assert.equal(invalid.valid, false);

  const valid = bmi.calculateBmi({ unit: "imperial", feet: 5, inches: 9, weightLbs: 165 });
  const summary = bmi.formatBmiSummary(valid);
  assert.ok(summary.includes("24.4"));
  assert.ok(summary.includes("Normal weight"));
  assert.ok(summary.includes("BMI Prime:"));
  assert.ok(summary.includes("Ponderal Index:"));
  assert.ok(summary.includes("Informational only — not medical advice."));
  assert.ok(summary.includes("https://randomtopics.app/bmi-calculator"));
}

assert.ok(bmi.WHO_BMI_TABLE.length >= 6, "WHO BMI table must have >= 6 rows");
console.log("PASS bmi-calculator logic: US Imperial default, Metric conversion, 4 WHO classes, BMI Prime, Ponderal Index, disclaimer");

// ── 2. Character Counter pure logic checks ───────────────────────────────────
const cc = load("src/lib/generators/characterCounter.ts");

// Empty input
{
  const empty = cc.computeCharacterStats("");
  assert.equal(empty.characters, 0);
  assert.equal(empty.charactersNoSpaces, 0);
  assert.equal(empty.words, 0);
  assert.equal(empty.sentences, 0);
  assert.equal(empty.paragraphs, 0);
  assert.equal(empty.readingTimeLabel, "0 sec");
  assert.equal(empty.speakingTimeLabel, "0 sec");
}

// Multi-sentence, multi-paragraph input
{
  const text = "Hello world! This is sentence two.\n\nSecond paragraph has five words.";
  const stats = cc.computeCharacterStats(text);
  assert.equal(stats.characters, text.length);
  assert.equal(stats.charactersNoSpaces, text.replace(/\s/g, "").length);
  assert.equal(stats.words, 11);
  assert.equal(stats.sentences, 3);
  assert.equal(stats.paragraphs, 2);
  assert.ok(stats.readingTimeSeconds >= 1);
  assert.ok(stats.speakingTimeSeconds >= stats.readingTimeSeconds);
}

// 6 Platform limits exact list & over-limit detection
assert.deepEqual(
  cc.PLATFORM_LIMITS.map((p) => [p.id, p.limit]),
  [
    ["x-twitter", 280],
    ["instagram-bio", 150],
    ["google-meta-title", 60],
    ["meta-description", 155],
    ["sms-segment", 160],
    ["linkedin-post", 3000],
  ],
  "Must track exact 6 platform character limits",
);

{
  // 156 chars: over Google Meta Title (60), Instagram Bio (150), Meta Description (155); under SMS (160), X (280), LinkedIn (3000)
  const statuses = cc.evaluatePlatformLimits(156);
  const byId = Object.fromEntries(statuses.map((s) => [s.id, s]));
  assert.equal(byId["google-meta-title"].isOverLimit, true);
  assert.equal(byId["instagram-bio"].isOverLimit, true);
  assert.equal(byId["meta-description"].isOverLimit, true);
  assert.equal(byId["sms-segment"].isOverLimit, false);
  assert.equal(byId["x-twitter"].isOverLimit, false);
  assert.equal(byId["linkedin-post"].isOverLimit, false);

  // Sample text length should trigger X (280) over-limit too while staying inside LinkedIn (3000)
  const sampleStats = cc.computeCharacterStats(cc.SAMPLE_TEXT);
  assert.ok(sampleStats.characters > 280 && sampleStats.characters < 3000);
  assert.equal(sampleStats.paragraphs, 2);
}

assert.ok(cc.PLATFORM_LIMITS_TABLE.length >= 6, "Must have platform limits reference table");
console.log("PASS character-counter logic: 6 core metrics, reading/speaking times, 6 platform limits & over-limit flags");

// ── 3. Page SEO / GEO / Compliance checks ────────────────────────────────────
const PAGES = [
  {
    route: "/bmi-calculator",
    file: "src/app/bmi-calculator/page.tsx",
    component: "src/components/generators/BmiCalculatorApp.tsx",
    tableAttr: "data-who-bmi-table",
  },
  {
    route: "/character-counter",
    file: "src/app/character-counter/page.tsx",
    component: "src/components/generators/CharacterCounterApp.tsx",
    tableAttr: "data-platform-limits-table",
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

assert.ok(
  read("src/components/generators/BmiCalculatorApp.tsx").includes("Informational only — not medical advice"),
  "BMI Calculator must clearly display non-medical disclaimer",
);
assert.ok(
  read("src/components/generators/CharacterCounterApp.tsx").includes('href="/case-converter"'),
  "Character Counter must include 1-click link to /case-converter",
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
const ageSrc = read("src/app/age-calculator/page.tsx");
const pctSrc = read("src/app/percentage-calculator/page.tsx");
const caseSrc = read("src/app/case-converter/page.tsx");
const tipSrc = read("src/app/tip-calculator/page.tsx");

for (const route of ["/bmi-calculator", "/character-counter"]) {
  assert.ok(sitemapSrc.includes(`"${route}"`), `sitemap.ts missing ${route}`);
  assert.ok(llmsSrc.includes(`https://randomtopics.app${route}`), `llms.txt missing ${route}`);
  assert.ok(adPaths.includes(route), `adPublicPaths.json missing ${route}`);
  assert.ok(registrySrc.includes(`"${route}"`), `registry.ts missing ${route}`);
  assert.ok(relatedSrc.includes(`"${route}"`), `relatedTools.ts missing ${route}`);
  assert.ok(i18nSrc.includes(`"${route}"`), `i18n/config.ts missing ${route}`);
  assert.ok(nextGenSrc.includes(`"${route}":`), `nextGenerator.ts missing ${route}`);
  assert.ok(homeSrc.includes(`"${route}"`), `homepage missing link to ${route}`);
  assert.ok(ageSrc.includes(`"${route}"`), `age-calculator missing link to ${route}`);
  assert.ok(pctSrc.includes(`"${route}"`), `percentage-calculator missing link to ${route}`);
  assert.ok(caseSrc.includes(`"${route}"`), `case-converter missing link to ${route}`);
  assert.ok(tipSrc.includes(`"${route}"`), `tip-calculator missing link to ${route}`);
}

console.log("PASS SEO/GEO, registrations & bidirectional cross-links for /bmi-calculator & /character-counter");
