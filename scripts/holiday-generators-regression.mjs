// Regression for /christmas-name-generator and /new-years-resolution-generator (2026-12-04).
// Run: node scripts/holiday-generators-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

// Christmas names: every style has firsts and lasts, no duplicates, results round-trip, no repeats
const X = load("src/lib/generators/christmasNames.ts");
for (const s of X.XMAS_STYLES) {
  assert.ok(X.XMAS_FIRST.filter((f) => f.style === s.id).length >= 15, `${s.id} first names`);
  assert.ok(X.XMAS_LAST.filter((l) => l.style === s.id).length >= 15, `${s.id} last names`);
}
for (const list of [X.XMAS_FIRST, X.XMAS_LAST]) for (const s of X.XMAS_STYLES) {
  const names = list.filter((p) => p.style === s.id).map((p) => p.name);
  assert.equal(new Set(names).size, names.length, `duplicate ${s.id} names`);
}
assert.equal(new Set(X.XMAS_FIRST.map((f) => f.name)).size, X.XMAS_FIRST.length, "first names are keys, must be unique across styles");
assert.equal(Object.keys(X.LETTER_NAMES).length, 26);
assert.equal(X.MONTH_NAMES.length, 12);
for (const id of ["funny", "codename", "reindeer"]) {
  const out = X.christmasGenerator.generate({ style: [id] }, 10, [], 7);
  assert.equal(out.results.length, 10);
  assert.equal(new Set(out.results.map((r) => r.key)).size, 10, "no repeats in one draw");
  for (const r of out.results) {
    assert.deepEqual(X.christmasGenerator.resolve(r.key, {}), r, "share key resolves to the same name");
    assert.ok(r.subtitle.includes(X.XMAS_STYLES.find((s) => s.id === id).short));
  }
}
// Last names shared by two styles must still resolve under each style
for (const r of X.christmasGenerator.generate({ style: ["cute"] }, 500, [], 9).results) assert.ok(X.christmasGenerator.resolve(r.key, {}), `cute ${r.key}`);
const all = X.christmasGenerator.generate({}, 500, [], 3);
assert.equal(all.results.length, X.XMAS_FIRST.length, "draws whole pool without repeats");
console.log("PASS christmas names");

// Resolutions: unique, enough per area and tone, first steps present, filters work
const R = load("src/lib/generators/resolutions.ts");
assert.equal(new Set(R.RESOLUTIONS.map(R.resolutionKey)).size, R.RESOLUTIONS.length, "resolution keys unique");
for (const c of R.RES_CATEGORIES) {
  assert.ok(R.RESOLUTIONS.filter((x) => x.cat === c.id && x.tone === "real").length >= 5, `${c.id} real`);
  assert.ok(R.RESOLUTIONS.filter((x) => x.cat === c.id && x.tone === "funny").length >= 3, `${c.id} funny`);
}
for (const x of R.RESOLUTIONS) assert.ok(x.step.length > 8 && /[.!?”]$/.test(x.step), `step: ${x.text}`);
const money = R.resolutionGenerator.generate({ mood: ["real"], cat: ["money"] }, 50, [], 5).results;
assert.equal(money.length, R.RESOLUTIONS.filter((x) => x.cat === "money" && x.tone === "real").length);
for (const r of money) {
  assert.ok(r.subtitle.startsWith("💰") && !r.subtitle.includes("funny") && r.detail.startsWith("First step:"));
  assert.deepEqual(R.resolutionGenerator.resolve(r.key, {}), r);
}
console.log("PASS resolutions");

// Pages: indexable, wired in, short answer + table + FAQ, OG image
for (const [slug, comp] of [["christmas-name-generator", "ChristmasNameGenerator"], ["new-years-resolution-generator", "ResolutionGenerator"]]) {
  const page = read(`src/app/${slug}/page.tsx`);
  assert.match(page, /title: \{ absolute: TITLE \}/);
  assert.match(page, /canonical: PATH/);
  assert.ok(page.includes(`<${comp} />`) && page.includes("inShort=") && page.includes("<table") && page.includes("faq={FAQ}"), `${slug} sections`);
  for (const f of ["src/app/sitemap.ts", "src/data/adPublicPaths.json", "src/data/generators/registry.ts", "src/data/relatedTools.ts", "src/i18n/config.ts", "public/llms.txt", "src/data/nextCards.ts", "scripts/og/render-generator-og.mjs"]) {
    assert.ok(read(f).includes(slug), `${f} is missing /${slug}`);
  }
  assert.ok(existsSync(resolve(root, `public/og/${slug}.jpg`)) && statSync(resolve(root, `public/og/${slug}.jpg`)).size > 10_000, `${slug} OG image`);
  // Internal links on the page point at pages that exist
  for (const [, href] of page.matchAll(/href[=:] ?"(\/[a-z0-9/-]+)"/g)) {
    assert.ok(existsSync(resolve(root, `src/app${href}`)) || existsSync(resolve(root, `src/app/${href.split("/")[1]}`)), `${slug}: dead link ${href}`);
  }
}
console.log("PASS page wiring");
