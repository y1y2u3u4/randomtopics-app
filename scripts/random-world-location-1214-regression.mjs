import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as jsxRuntime from "react/jsx-runtime";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const { LAND_BOXES, randomWorldLocation, googleMapsUrl, streetViewUrl } = load("src/lib/generators/randomWorldLocation.ts");
const continents = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
assert.ok(LAND_BOXES.length >= 60);
for (const name of continents) {
  assert.ok(LAND_BOXES.filter((box) => box.continent === name).length >= 5, name);
}

const radians = Math.PI / 180;
const areas = LAND_BOXES.map(({ region, country, continent, south, north, west, east }) => {
  assert.ok(region && country && continents.includes(continent));
  assert.ok(-60 <= south && south < north && north <= 75, region);
  assert.ok(-180 <= west && west < east && east <= 180, region);
  return (east - west) * 2 * Math.cos((south + north) * radians / 2) * Math.sin((north - south) * radians / 2);
});

const total = areas.reduce((a, b) => a + b, 0);
let offset = 0;
for (const [i, box] of LAND_BOXES.entries()) {
  for (const fraction of [0.001, 0.999]) {
    const draws = [(offset + fraction * areas[i]) / total, 0.5, 0.5];
    const point = randomWorldLocation(() => draws.shift());
    assert.equal(point.region, box.region, "area-weighted selection");
    const midSine = (Math.sin(box.south * radians) + Math.sin(box.north * radians)) / 2;
    assert.ok(Math.abs(point.lat - Math.asin(midSine) / radians) <= 0.0000051, box.region);
    assert.ok(Math.abs(point.lng - (box.west + box.east) / 2) <= 0.0000051, box.region);
  }
  offset += areas[i];
}

let seed = 20261214;
const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const seen = new Set();
for (let i = 0; i < 5000; i++) {
  const { lat, lng, continent, region, country } = randomWorldLocation(rng);
  assert.ok(-90 <= lat && lat <= 90 && -180 <= lng && lng <= 180);
  assert.equal(lat, Number(lat.toFixed(5)));
  assert.equal(lng, Number(lng.toFixed(5)));
  assert.ok(LAND_BOXES.some((box) =>
    box.region === region && box.country === country && box.continent === continent &&
    box.south <= lat && lat <= box.north && box.west <= lng && lng <= box.east
  ), region);
  seen.add(continent);
}
assert.deepEqual(seen, new Set(continents));
assert.equal(googleMapsUrl(-33.12345, 151.2), "https://www.google.com/maps/search/?api=1&query=-33.12345,151.2");
assert.equal(streetViewUrl(-33.12345, 151.2), "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-33.12345,151.2");

const page = readFileSync("src/app/random-place-generator/page.tsx", "utf8");
assert.match(page, /const TITLE = "Random Place & Location Generator/);
assert.match(page, /<SectionTitle>Random location generator<[^]*?<SectionTitle>Random location in the world<\/SectionTitle>\s*<p>[^]*?\{LAND_BOXES.length\} land regions[^]*?<\/p>\s*<RandomWorldLocation \/>/);
const faq = page.split("const FAQ = [")[1].split("];")[0];
assert.equal([...faq.matchAll(/question: "([^"]+)"/g)][1][1], "Can it pick a random location in the world with coordinates?");
assert.ok(faq.includes("${LAND_BOXES.length} land regions"));

const original = Math.random;
try {
  Math.random = () => assert.fail("No random draws during import or server render");
  const Component = load("src/components/generators/RandomWorldLocation.tsx").default;
  const html = renderToStaticMarkup(createElement(Component));
  assert.match(html, /Pick a random location in the world/);
  assert.doesNotMatch(html, /Copy coordinates|google\.com\/maps|<li>/);
} finally {
  Math.random = original;
}
const events = [];
const buttons = new Map();
let history = [];
let copied;
let allowCopy = false;
let draws = 0;
const generator = load("src/lib/generators/randomWorldLocation.ts");
const Tool = load("src/components/generators/RandomWorldLocation.tsx", {
  react: {
    useState(initial) {
      if (!Array.isArray(initial)) return [initial, () => {}];
      return [history, (update) => {
        assert.deepEqual(update(history), update(history), "React may replay state updates");
        history = update(history);
      }];
    },
  },
  "react/jsx-runtime": {
    ...jsxRuntime,
    jsx(type, props, key) {
      if (type === "button") buttons.set(props.children, props.onClick);
      return jsxRuntime.jsx(type, props, key);
    },
  },
  "@/lib/generators/randomWorldLocation": {
    ...generator,
    randomWorldLocation: () => ({ ...randomWorldLocation(rng), lat: ++draws, lng: -100.2 }),
  },
  "@/lib/track": { track: (...args) => events.push(args) },
  "@/lib/clipboard": { copyText: async (text) => { copied = text; return allowCopy; } },
}).default;

let markup = renderToStaticMarkup(createElement(Tool));
assert.match(markup, /max-w-full whitespace-normal/);
assert.match(markup, /overflow-wrap:anywhere/);
const tool = { tool_type: "random_world_location", locale: "en" };
for (let i = 1; i <= 7; i++) {
  buttons.get("Pick a random location in the world")();
  markup = renderToStaticMarkup(createElement(Tool));
  assert.equal(draws, i);
  assert.equal(events.length, i);
  assert.deepEqual(events.at(-1), ["generate_success", { ...tool, result_count: 1, result_source: "land_boxes" }]);
}
assert.deepEqual(history.map((point) => point.lat), [7, 6, 5, 4, 3]);
assert.equal((markup.match(/<li /g) ?? []).length, 5);
assert.equal((markup.match(/target="_blank" rel="noopener noreferrer"/g) ?? []).length, 2);
assert.ok(markup.includes("7.00000, -100.20000"));
await buttons.get("Copy coordinates")();
assert.equal(events.length, 7, "failed copy must not report success");
allowCopy = true;
await buttons.get("Copy coordinates")();
assert.equal(copied, "7.00000, -100.20000");
assert.deepEqual(events.slice(7), [["copy_result", tool]]);
console.log("random world location 1214 regression ok:", LAND_BOXES.length, "boxes,", seen.size, "continents, 5000 samples, SSR clean");
