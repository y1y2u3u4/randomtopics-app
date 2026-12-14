import assert from "node:assert/strict";
import publicPaths from "../src/data/adPublicPaths.json" with { type: "json" };
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const { BALLAD_NAMES, BALLAD_COUNT, COLORS, CANON, coveyGenerator: generator, birthdayName } = load("src/lib/generators/covey.ts");
const path = "/covey-name-generator";
const warrior = "/warrior-cat-name-generator";
const page = load(`src/app${path}/page.tsx`);
const element = page.default();
const html = renderToStaticMarkup(element);
assert.equal(page.metadata.title.absolute, "Covey Name Generator: Ballad + Color Names (Hunger Games)");
assert.ok(page.metadata.title.absolute.length <= 70);
assert.equal(html.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, ""), "Covey Name Generator");
assert.ok(element.props.faq.length >= 6);
for (const { question } of element.props.faq) assert.ok(html.includes(question));
assert.ok(element.props.related.some(({ href }) => href === warrior));
assert.ok(load(`src/app${warrior}/page.tsx`).default().props.related.some(({ href }) => href === path));
assert.ok(publicPaths.includes(path));
assert.ok(load("src/data/generators/registry.ts").generatorsFor("en").some(({ href }) => href === path));
assert.ok(load("src/data/relatedTools.ts").RELATED_TOOLS.some((tool) => tool.href === path && tool.groups.includes("names")));
const entries = load("src/app/sitemap.ts").default().filter(({ url }) => url.endsWith(path));
assert.deepEqual(entries.map(({ url }) => url), [`https://randomtopics.app${path}`]);
assert.equal(entries[0].lastModified, "2026-12-14");

const names = new Map(BALLAD_NAMES.map((entry) => [entry.name, entry]));
const colors = new Map(COLORS.map(({ name, family }) => [name, family]));
assert.ok(names.size >= 70 && names.size === BALLAD_NAMES.length);
assert.ok(colors.size >= 90 && colors.size === COLORS.length);
assert.equal(new Set(colors.values()).size, 10);
assert.ok(BALLAD_NAMES.every(({ ballad }) => ballad.trim()));
assert.equal(BALLAD_COUNT, new Set(BALLAD_NAMES.map(({ ballad }) => ballad)).size);
assert.ok(page.metadata.description.includes(`${BALLAD_COUNT} ballads, ${colors.size} colors`));
const canon = ["Lucy Gray", "Barb Azure", "Maude Ivory", "Lenore Dove", "Tam Amber", "Clerk Carmine", "Billy Taupe"];
assert.deepEqual(CANON.map(([name]) => name).sort(), canon.slice().sort());
for (const name of canon) {
  assert.ok(html.includes(name));
  assert.equal(generator.resolve(name, {}), null);
}
const size = generator.poolSize({});
const all = generator.generate({}, size, [], 93).results;
assert.equal(new Set(all.map(({ title }) => title)).size, size);
assert.equal(size, names.size * colors.size - canon.filter((title) => names.has(title.split(" ")[0])).length);
for (const result of all) {
  const { title, key, subtitle } = result;
  assert.match(title, /^[A-Z][a-z]+ [A-Z][a-z]+$/);
  const [name, color] = title.split(" ");
  assert.ok(names.has(name) && colors.has(color) && !canon.includes(title));
  assert.equal(subtitle, `from ‘${names.get(name).ballad}’`);
  assert.deepEqual(generator.resolve(key, {}), result);
}
assert.deepEqual(generator.generate({ gender: ["any"], style: ["off"] }, 4, [], 93).results, all.slice(0, 4));
const same = generator.pool({ style: ["on"] });
assert.ok(same.length >= 8);
for (const { entry, color } of same) {
  assert.ok(entry.ballad.split(/[^A-Za-z]+/).includes(color.name));
  assert.ok(entry.ballad.includes(entry.name));
}
for (const gender of ["fem", "masc", "neutral"]) {
  const filters = { gender: [gender], family: ["blue", "green"] };
  const expected = all.filter(({ title }) => {
    const [name, color] = title.split(" ");
    return names.get(name).gender === gender && filters.family.includes(colors.get(color));
  });
  assert.ok(expected.length);
  assert.equal(generator.poolSize(filters), expected.length);
}
assert.equal(generator.poolSize({ style: ["on"], family: ["blue"] }), 0);
for (let month = 1; month <= 12; month++) {
  const days = new Date(Date.UTC(2024, month, 0)).getUTCDate();
  for (let day = 1; day <= days; day++) {
    const title = birthdayName(month, day);
    assert.equal(title, birthdayName(month, day));
    assert.ok(generator.resolve(title, {}));
    assert.equal(title.split(" ")[0], birthdayName(month, 1).split(" ")[0]);
    assert.equal(title.split(" ")[1], birthdayName(1, day).split(" ")[1]);
  }
  assert.equal(birthdayName(month, days + 1), null);
}
assert.equal(birthdayName(2, 29), "Patrick Dove");
console.log(`Covey OK: ${names.size} names, ${BALLAD_COUNT} sources, ${colors.size} colors, ${size} pairs, ${same.length} same-title pairs, 366 birthdays`);
console.log("Seed 93:", all.slice(0, 4).map(({ title }) => title).join(", "));

// Sources must not include antisemitic blood-libel ballads (e.g. Child 155 "Sir Hugh, or the Jew's Daughter").
{
  const { readFileSync } = await import("node:fs");
  const src = readFileSync(new URL("../src/lib/generators/covey.ts", import.meta.url), "utf8");
  if (/Jew's Daughter|Sir Hugh/i.test(src)) { console.error("covey: offensive ballad source present"); process.exit(1); }
  console.log("Covey sources: no offensive ballads");
}
