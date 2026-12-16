// Regression for /1-or-2 and the 2026-11-29 GSC title changes. Run: node scripts/one-or-two-regression.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(resolve(import.meta.dirname, "..", p), "utf8");
const { pickOneOrTwo, scoreSeries } = load("src/lib/generators/oneOrTwo.ts");

assert.equal(pickOneOrTwo(() => 0), 1);
assert.equal(pickOneOrTwo(() => 1), 2);
assert.deepEqual(scoreSeries([1], 1), { one: 1, two: 0, winner: 1 });
assert.deepEqual(scoreSeries([1, 2], 3), { one: 1, two: 1, winner: null });
assert.deepEqual(scoreSeries([1, 2, 2], 3), { one: 1, two: 2, winner: 2 });
assert.equal(scoreSeries([1, 1, 2, 2], 5).winner, null);
assert.equal(scoreSeries([1, 1, 2, 2, 1], 5).winner, 1);
console.log("PASS pick and series rules");

for (const f of ["src/app/sitemap.ts", "src/data/adPublicPaths.json", "src/i18n/config.ts", "src/data/generators/registry.ts", "src/data/relatedTools.ts"]) {
  assert.ok(read(f).includes('"/1-or-2"'), `/1-or-2 missing from ${f}`);
}
assert.ok(read("public/llms.txt").includes("https://randomtopics.app/1-or-2"), "llms.txt");
assert.ok(read("src/app/number-randomizer/page.tsx").includes('href="/1-or-2"'), "number randomizer must link to the dedicated page");
console.log("PASS /1-or-2 registered and linked");

const wu = read("src/app/wu-tang-name-generator/page.tsx").match(/const TITLE = "([^"]+)"/)[1];
assert.ok(wu.startsWith("Wu-Tang Name Generator") && wu.includes("Clan") && wu.includes("Free") && wu.length <= 60, wu);
const ptJp = read("src/data/localePages/batch1/pt-b.ts").match(/metaTitle: "([^"]+)"/)[1];
assert.ok(ptJp.startsWith("Gerador de Nomes Japoneses") && /significado/i.test(ptJp) && ptJp.replaceAll("{n}", "78").length <= 59, ptJp);
console.log("PASS wu tang and nomes japoneses titles carry the searched phrases");
