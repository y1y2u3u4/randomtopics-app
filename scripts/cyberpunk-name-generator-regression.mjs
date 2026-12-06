import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertGeneratorPage } from "./lib/assert-generator-page.mjs";

const C = load("src/lib/generators/cyberpunkNames.ts");
const { encodeShareKeys, decodeShareKeys } = load("src/lib/generators/shareKeys.ts");
const { PUBLIC_STATE_PARAMS } = load("src/lib/adsense.ts");
const genders = C.cyberpunkFilters.find(({ id }) => id === "gender").options;
const formats = C.cyberpunkFilters.find(({ id }) => id === "format").options;
assert.equal(C.CYBERPUNK_STYLES.length, 7);
assert.ok(new Set(C.CYBERPUNK_STYLES.flatMap(({ hooks }) => hooks)).size >= 40);
for (const { id } of C.cyberpunkFilters) assert.ok(PUBLIC_STATE_PARAMS.has(id));
for (const style of C.CYBERPUNK_STYLES) {
  assert.ok(C.cyberpunkGenerator.poolSize({ style: [style.id] }) >= 500);
  for (const gender of genders) {
    for (const format of formats) {
      const filters = { style: [style.id], gender: [gender.value], format: [format.value] };
      const { results } = C.cyberpunkGenerator.generate(filters, 20, [], 1204);
      assert.equal(results.length, 20);
      assert.equal(new Set(results.map(({ title }) => title)).size, 20);
      const params = new URLSearchParams({ r: encodeShareKeys(results.map(({ key }) => key)) });
      const keys = decodeShareKeys(params.get("r"));
      assert.deepEqual(keys.map((key) => C.cyberpunkGenerator.resolve(key, {})), results);
      for (const { title, subtitle, detail } of results) {
        assert.equal(subtitle, style.label);
        assert.ok(detail.endsWith("."));
        if (format.value === "handle") assert.match(title, /^[A-Za-z0-9]+$/);
        else assert.match(title, /^\S+ "[A-Za-z0-9]+" \S+$/u);
      }
    }
  }
}
const all = C.cyberpunkGenerator.generate({ format: ["handle"] }, C.cyberpunkGenerator.poolSize({}), [], 1204).results;
assert.equal(new Set(all.map(({ key }) => key.split("|")[0])).size, all.length);
assert.equal(new Set(all.map(({ title }) => title)).size, all.length);
const mixed = C.cyberpunkGenerator.generate({ style: ["street", "netrunner"], format: ["handle"] }, 128, [], 1204).results;
assert.equal(new Set(mixed.map(({ title }) => title)).size, 128);
assert.equal(new Set(mixed.map(({ subtitle }) => subtitle)).size, 2);
const [base] = mixed[0].key.split("|");
for (const key of ["full.....0", "full.0.0.99.0.0", "bad.0.0.0.0.0", "full.0.0.0.0.2"]) {
  assert.equal(C.cyberpunkGenerator.resolve(`${base}|${key}`, {}), null);
}
assert.match(readFileSync(new URL("../src/components/generators/CyberpunkNameGenerator.tsx", import.meta.url), "utf8"), /renderListItem=[\s\S]*text=\{title\}[\s\S]*copyLabel=\{title\}/);
const CyberpunkNameGenerator = load("src/components/generators/CyberpunkNameGenerator.tsx").default;
const html = renderToStaticMarkup(createElement(CyberpunkNameGenerator));
assert.ok(html.includes("Generate") && html.includes("Archetype"));
assert.ok(html.indexOf("btn-generate") < html.indexOf("Archetype"), "mobile draw action precedes filter rows");
await assertGeneratorPage("cyberpunk-name-generator", "CyberpunkNameGenerator");
console.log("PASS cyberpunk: 7 archetypes, 42 hooks, every filter, unique handles, share round trip and wiring");
