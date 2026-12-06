import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { checkParams, checkWiring, source } from "./lib/five-new-tools.mjs";

const { OATHS, ORDERS, EPITHETS, paladinFilters, paladinGenerator: g } = load("src/lib/generators/paladinNames.ts");
const { encodeShareKeys, decodeShareKeys } = load("src/lib/generators/shareKeys.ts");
const { mergeLockedResults } = load("src/lib/generators/lockedResults.ts");
const mottos = OATHS.flatMap((oath) => oath.mottos);
assert.ok(mottos.length >= 40 && new Set(mottos).size === mottos.length);
assert.ok(new Set(ORDERS).size >= 30 && new Set(EPITHETS).size >= 40);
for (const oath of OATHS) {
  const filters = { style: [oath.id] };
  const { results, used } = g.generate(filters, 500, [], 1206);
  assert.equal(new Set(results.map((r) => r.title)).size, 500);
  assert.ok(results.every(({ subtitle }) => subtitle.startsWith(oath.label)));
  const batch = results.slice(0, 20);
  const params = new URLSearchParams({ r: encodeShareKeys(batch.map(({ key }) => key)) });
  const keys = decodeShareKeys(new URLSearchParams(params.toString()).get("r"));
  assert.deepEqual(keys.map((key) => g.resolve(key, filters)), batch);
  const locked = results.slice(0, 2);
  const fresh = g.generate(filters, 14, used, 93).results;
  assert.deepEqual(mergeLockedResults(locked, [locked[0], ...fresh], 12), [...locked, ...fresh.slice(0, 10)]);
}
const [oaths, races, genders] = paladinFilters;
for (const { value: style } of oaths.options) for (const { value: race } of races.options) for (const { value: gender } of genders.options) {
  const results = g.generate({ style: [style], race: [race], gender: [gender] }, 20, [], 1).results;
  assert.equal(new Set(results.map((r) => r.title)).size, 20);
}
checkParams(paladinFilters.map(({ id }) => id));
assert.match(source("src/app/dnd-name-generator/page.tsx"), /href: "\/paladin-name-generator"/);
await checkWiring("paladin-name-generator");
console.log("PASS Paladin: 8 oaths × 500 unique names, 240 filter combinations, locks and shared key round trips.");
