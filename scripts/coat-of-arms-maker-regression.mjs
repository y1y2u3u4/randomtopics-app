// Regression suite for /coat-of-arms-maker (2026-12-31):
//  1. 300 random designs render, follow the rule of tincture and keep every charge inside the shield
//  2. every charge × shield × ordinary × count a visitor can pick also stays inside the shield
//  3. the same number always gives the same arms (v1 numbers are frozen: people share them)
//  4. share links round-trip; bad links and markup in the motto are rejected
//  5. no watermark or site name in the exported SVG; every figure has a file, a thumbnail and a listed free source
//  6. page wiring: title, first design in the HTML, sitemap, llms.txt, registries
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";
import { assertSitemap } from "./lib/assert-sitemap.mjs";

const read = (p) => readFileSync(p, "utf8");
const lib = load("src/lib/coatOfArms.ts");
const { CHARGES, CHARGE_GROUPS, TOPS, CHARGE_IDS, TOP_IDS, RANDOM_POOLS, chargeById } = load("src/data/coatOfArms/catalog.ts");
const PATH = "/coat-of-arms-maker";
const art = {
  glyphs: JSON.parse(read("src/data/coatOfArms/glyphs.json")),
  figures: Object.fromEntries([...CHARGE_IDS, ...TOP_IDS].map((id) => [id, JSON.parse(read(`public/coat-of-arms/${id}.json`))])),
};
const wellFormed = (svg, label) => {
  assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"), `${label}: complete svg`);
  assert.ok(!/NaN|undefined|Infinity/.test(svg), `${label}: no broken numbers`);
  const stack = [];
  for (const [, close, tag, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    if (close) assert.equal(stack.pop(), tag, `${label}: tags nest`);
    else if (!self) stack.push(tag);
  }
  assert.equal(stack.length, 0, `${label}: tags closed`);
};
const assertInside = (c, label) => {
  const poly = lib.shieldPolygon(c.shield);
  const fig = art.figures[c.charge];
  for (const p of lib.placeCharges(c, fig)) {
    assert.ok(p.scale * Math.max(fig.w, fig.h) >= 34, `${label}: charge is large enough to see`);
    const pts = lib.hullPoints(fig, p);
    for (const pt of pts) assert.ok(lib.insideBy(poly, pt, lib.marginFor(c.ordinary) - 0.5), `${label}: ${c.charge} leaves the ${c.shield} shield`);
    if (c.count > 1 && !["none", "bordure"].includes(c.ordinary)) for (const pt of pts) assert.ok(lib.outsideBy(lib.bandPolygon(c.ordinary), pt, 5), `${label}: ${c.charge} touches the ${c.ordinary}`);
  }
};

// 1. random designs --------------------------------------------------------
const seen = new Set();
for (let seed = 1; seed <= 300; seed++) {
  const c = lib.randomCoat(seed, RANDOM_POOLS);
  assert.deepEqual(lib.clashes(c), [], `#${seed} breaks the rule of tincture: ${JSON.stringify(c)}`);
  assert.ok(lib.countsFor(c.ordinary).includes(c.count), `#${seed} count fits the ordinary`);
  assertInside(c, `#${seed}`);
  const svg = lib.renderCoat(c, art);
  assert.equal(lib.renderCoat(lib.randomCoat(seed, RANDOM_POOLS), art), svg, `#${seed} renders identically twice`);
  wellFormed(svg, `#${seed}`);
  assert.ok(!/random ?topics|watermark/i.test(svg), `#${seed} has no watermark`);
  assert.match(lib.blazon(c, chargeById(c.charge)), /^[A-Z].*\.$/);
  seen.add(createHash("md5").update(svg).digest("hex"));
}
assert.equal(seen.size, 300, "300 numbers give 300 different designs");

// 2. everything a visitor can combine by hand ------------------------------
const base = lib.randomCoat(1, RANDOM_POOLS);
for (const { id: charge } of CHARGES) for (const { id: shield } of lib.SHIELDS) for (const { id: ordinary } of lib.ORDINARIES) for (const count of lib.countsFor(ordinary)) {
  assertInside({ ...base, charge, shield, ordinary, count }, "manual");
}
for (const { id: division } of lib.DIVISIONS) for (const { id: ordinary } of lib.ORDINARIES) for (const mode of ["color", "outline"]) {
  wellFormed(lib.renderCoat({ ...base, division, ordinary, count: 1, field2: "argent" }, art, { mode, width: 2400 }), `${division}/${ordinary}/${mode}`);
}
const clash = { ...base, division: "plain", ordinary: "none", field: "or", chargeColor: "argent", counterchange: false };
assert.deepEqual(lib.clashes(clash), ["Silver on gold"], "the rule check can fail");

// 3. frozen numbers --------------------------------------------------------
const frozen = createHash("sha256").update(JSON.stringify(Array.from({ length: 500 }, (_, i) => lib.randomCoat(i + 1, RANDOM_POOLS)))).digest("hex").slice(0, 16);
assert.equal(frozen, "c67365c738991300", "v1 design numbers changed: shared links would show different arms. Add charges to CHARGES, not to RANDOM_POOLS.");

// 4. share links -----------------------------------------------------------
const ids = { charges: CHARGE_IDS, tops: TOP_IDS };
for (let seed = 1; seed <= 100; seed++) {
  const c = lib.randomCoat(seed, RANDOM_POOLS);
  assert.deepEqual(lib.decodeCoat(new URLSearchParams(lib.encodeCoat(c)), ids), c, `#${seed} survives its link`);
}
assert.equal(lib.decodeCoat(new URLSearchParams("d=heater.plain.or"), ids), null);
assert.equal(lib.decodeCoat(new URLSearchParams(lib.encodeCoat({ ...base, charge: "nope" })), ids), null);
for (const bad of ["0", "-4", "1e3", "1234567", "abc", "", null]) assert.equal(lib.parseSeed(bad), null, `seed ${bad}`);
const hostile = lib.renderCoat({ ...base, motto: `"><script>alert(1)</script>Ж` }, art, { title: "<b>" });
assert.ok(!/<script|<b>/.test(hostile), "motto and title are escaped");
assert.ok(!/[<>]/.test(lib.cleanMotto("<img>")), "markup is stripped from typed mottoes");
assert.match(lib.renderCoat({ ...base, motto: "Честь" }, art), /<textPath/, "letters without outlines fall back to text");
wellFormed(lib.renderCoat({ ...base, motto: "W".repeat(lib.MOTTO_MAX) }, art), "longest motto");

const custom = { ...base, charge: "none", top: "none", shine: false, motto: "A + B & Честь" };
assert.deepEqual(lib.decodeCoat(new URLSearchParams(lib.encodeCoat(custom)), ids), custom);
for (const [index, value] of [[8, "1e0"], [9, "2"], [13, "true"]]) {
  const params = new URLSearchParams(lib.encodeCoat(base));
  const fields = params.get("d").split(".");
  fields[index] = value;
  params.set("d", fields.join("."));
  assert.equal(lib.decodeCoat(params, ids), null);
}
assert.match(lib.blazon({ ...base, ordinary: "none", count: 1, charge: "unicorn" }, chargeById("unicorn")), /, a unicorn rampant /);
const transparent = lib.renderCoat(base, art, { width: 2400 });
assert.match(transparent, /width="2400" height="\d+"/);
assert.doesNotMatch(transparent, /<\/defs><rect width="600"/);
assert.match(lib.renderCoat(base, art, { background: "#ffffff" }), /<\/defs><rect width="600" height="\d+" fill="#ffffff"/);
for (const idPrefix of ["stage", "sheet"]) {
  const svg = lib.renderCoat(custom, art, { idPrefix });
  assert.ok(svg.includes(`id="${idPrefix}-motto-line"`) && svg.includes(`href="#${idPrefix}-motto-line"`));
}

// 5. figures and sources ---------------------------------------------------
const sources = read("public/coat-of-arms/SOURCES.txt");
assert.equal(CHARGES.length, 60);
assert.equal(TOPS.length, 6);
assert.equal(CHARGE_IDS[0], "lion");
assert.ok(CHARGE_GROUPS.some(({ id }) => id === "all"));
for (const { id } of CHARGE_GROUPS) {
  if (id !== "all") assert.ok(CHARGES.filter((c) => c.group === id).length >= 5, id);
}
const catalog = [...CHARGE_IDS, ...TOP_IDS].sort();
assert.equal(new Set(catalog).size, catalog.length);
assert.deepEqual([...RANDOM_POOLS.tops].sort(), [...TOP_IDS].sort());
assert.ok(RANDOM_POOLS.charges.every((id) => CHARGE_IDS.includes(id)));
const files = readdirSync("public/coat-of-arms");
for (const ext of [".json", ".webp"]) {
  assert.deepEqual(files.filter((f) => f.endsWith(ext)).sort(), catalog.map((id) => id + ext).sort());
}
const rows = sources.split(/\r?\n/).map((line) => line.split("|").map((s) => s.trim()));
for (const id of catalog) {
  const matches = rows.filter(([key]) => key === id);
  assert.equal(matches.length, 1, `${id} has exactly one source`);
  assert.ok(["Public domain", "CC0", "Drawn for this site"].includes(matches[0][1]), `${id} is free to use`);
}

// 6. page ------------------------------------------------------------------
const page = load("src/app/coat-of-arms-maker/page.tsx");
assert.equal(page.metadata.title.absolute, "Free Coat of Arms Maker: No Sign-Up, No Watermark");
assert.ok(page.metadata.description.length <= 160, `description ${page.metadata.description.length}`);
assert.equal(page.metadata.alternates.canonical, PATH);
const html = renderToStaticMarkup(page.default());
assert.match(html, /<h1[^>]*>Free coat of arms <span[^>]*>and family crest maker<\/span><\/h1>/);
assert.match(html, /data-coat-stage[^>]*><svg /, "the first design is in the HTML");
assert.match(html, /not a record of a historical family crest or an official grant of arms/);
assert.match(html, /href="\/classroom-packs"/);
for (const label of ["Undo", "Download PNG", "Download SVG", "Lion"]) assert.ok(html.includes(`aria-label="${label}"`), label);
const css = read("src/app/globals.css");
assert.match(css, /body:has\(> \[data-coat-print\]\) > \*:not\(\[data-coat-print\]\) \{ display: none !important/);
assert.match(css, /body:has\(> \[data-coat-print\]\) \{[^}]*min-height: 0/);
assert.match(css, /\[data-coat-print\] svg \{ height: 160mm/);
assertSitemap(load("src/app/sitemap.ts").default());
assert.ok(load("src/app/sitemap.ts").default().some((e) => e.url.endsWith(PATH)));
assert.ok(load("src/data/generators/registry.ts").RANDOM_GENERATORS.some((g) => g.href === PATH));
assert.ok(load("src/data/relatedTools.ts").RELATED_TOOLS.some((g) => g.href === PATH));
assert.ok(load("src/i18n/config.ts").EN_ONLY_PATHS.has?.(PATH) ?? load("src/i18n/config.ts").EN_ONLY_PATHS.includes(PATH));
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH));
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH}`));
assert.ok(existsSync("public/og/coat-of-arms-maker.jpg"), "share image");
console.log("PASS catalog, licenses, geometry, 300 seeded renders, links, exports and SSR");
for (const id of catalog) {
  assert.ok(statSync(`public/coat-of-arms/${id}.json`).size < 60_000, `${id} stays light`);
}
console.log(`coat-of-arms-maker: ${CHARGES.length} charges, ${TOPS.length} tops, 300 random designs OK`);
await import("./coat-of-arms-maker-ui-regression.mjs");
