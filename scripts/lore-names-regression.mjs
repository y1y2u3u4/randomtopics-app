// Regression for /wow-, /medieval-, /tiefling- and /greek-name-generator:
// every filter combination yields ten different names, WoW parts obey the game's
// rules, Greek entries are well formed, and favorites and copy work in the DOM.
// Run: node scripts/lore-names-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const { drawBatch, seededRandom } = load("src/data/loreNames/engine.ts");
const wow = load("src/data/loreNames/wow.ts");
const medieval = load("src/data/loreNames/medieval.ts");
const tiefling = load("src/data/loreNames/tiefling.ts");
const greek = load("src/data/loreNames/greek.ts");
const TOOLS = {
  wow: [wow.drawWow, wow.wowFilters], medieval: [medieval.drawMedieval, medieval.medievalFilters],
  tiefling: [tiefling.drawTiefling, tiefling.tieflingFilters], greek: [greek.drawGreek, greek.greekFilters],
};
const combos = defs => defs.reduce((all, d) => all.flatMap(c => d.options.map(o => ({ ...c, [d.id]: o.value }))), [{}]);
const rude = /fuck|shit|cunt|nigg|fag|rape|slut|whore|penis|vagin|anus|dick|cock(?!le)|twat(?!er)|nazi|hitler/i;

for (const [id, [draw, defs]] of Object.entries(TOOLS)) {
  let count = 0;
  for (const filters of combos(defs)) {
    const rng = seededRandom(7);
    for (let i = 0; i < 60; i++) {
      const batch = drawBatch(draw, filters, rng);
      assert.equal(batch.length, 10);
      assert.equal(new Set(batch.map(n => n.name)).size, 10, id);
      const hooks = batch.map(n => n.hook).filter(Boolean);
      assert.equal(new Set(hooks).size, hooks.length, `${id} repeats a hook: ${JSON.stringify(filters)}`);
      for (const n of batch) {
        count++;
        assert.ok(n.tag && n.note && !/undefined/.test(n.name + n.tag + n.note + (n.script ?? "")), JSON.stringify(n));
        assert.doesNotMatch(n.name, rude);
        if (id === "wow") {
          const parts = n.name.split(" ");
          assert.equal(parts.length, filters.mode === "full" ? 2 : 1);
          for (const p of parts) {
            assert.match(p, /^[A-Z][a-z]{1,11}$/);
            assert.ok(!wow.BLOCKED.has(p.toLowerCase()) && !wow.BLOCKED_LAST.has(p.toLowerCase()), p);
            assert.doesNotMatch(p, /(.)\1\1/i);
            assert.doesNotMatch(p, /^(.{3,})\1$/i);
          }
          if (["Alliance", "Horde"].includes(filters.race)) assert.ok(n.tag.includes(filters.race));
        }
        if (id === "greek") assert.match(n.script, /^[\p{Script=Greek}\p{M} ]+$/u);
        if (id === "medieval" && filters.region !== "Any") assert.ok(n.tag.endsWith(filters.region));
      }
    }
  }
  console.log(`PASS ${id}: ${combos(defs).length} filter combinations, ${count} names`);
}

// Every WoW name the lists can build, not only the ones the seeds happened to draw.
for (const r of wow.races) for (const [a, b] of [["starts", "Female"], ["starts", "Male"], ["lastA", "lastB"]]) {
  let usable = 0;
  for (const x of r[a]) for (const y of r[b]) {
    if (!wow.legal(x + y)) continue;
    usable++;
    assert.doesNotMatch(x + y, rude, r.race);
  }
  assert.ok(usable >= 75, `${r.race} ${b}: only ${usable} names`);
}

const noRepeats = (list, label) => assert.equal(new Set(list).size, list.length, `Duplicate in ${label}`);
for (const r of wow.races) for (const k of ["starts", "Female", "Male", "lastA", "lastB", "hooks"]) noRepeats(r[k], `${r.race} ${k}`);
for (const r of medieval.regions) {
  for (const k of ["Female", "Male", "trades", "bynames"]) {
    noRepeats(r[k].map(x => x[0]), `${r.region} ${k}`);
    assert.ok(r[k].length >= (k.endsWith("ale") ? 12 : 8), `${r.region} ${k}`);
    for (const x of r[k]) assert.ok(x.length === 2 && x[1], `${r.region} ${x}`);
  }
}
noRepeats(tiefling.virtues.map(v => v[0]), "virtues");
for (const era of ["ancient", "modern"]) for (const g of ["Female", "Male"]) {
  noRepeats(greek[era][g].map(x => x[0]), `${era} ${g}`);
  for (const x of greek[era][g]) assert.ok(x.length === 3 && x[2], String(x));
}
for (const s of greek.surnames) assert.ok(s.meaning && s.Male[1] && s.Female[1], s.Male[0]);
console.log("PASS word lists have no blanks or duplicates");

// The homepage and god-name page are in the CTR cooldown list, so they are not edited or checked here.
const files = ["public/llms.txt", "src/app/sitemap.ts", "src/data/adPublicPaths.json",
  "src/data/generators/registry.ts", "src/data/nextGenerator.ts", "src/data/relatedTools.ts", "src/i18n/config.ts"];
const texts = {};
for (const id of Object.keys(TOOLS)) {
  const path = `/${id}-name-generator`;
  for (const f of files) assert.ok(readFileSync(f, "utf8").includes(path), `${path} missing in ${f}`);
  for (const img of ["hero", "og"]) assert.ok(existsSync(`public/images${path}/${img}.webp`), img);
  const { default: Page, metadata } = load(`src/app${path}/page.tsx`);
  assert.ok(metadata.title.absolute.includes("Free") && metadata.title.absolute.length <= 60, metadata.title.absolute);
  assert.ok(metadata.description.includes("No sign-up") && metadata.description.length <= 160, `${path} ${metadata.description.length}`);
  assert.equal(metadata.alternates.canonical, path);
  const html = renderToStaticMarkup(createElement(Page));
  assert.equal(html.match(/<h1\b/g).length, 1);
  assert.equal(html.match(/aria-label="Favorite /g).length, 10);
  assert.ok(html.includes("FAQPage") && html.includes("SoftwareApplication"));
  for (const other of Object.keys(TOOLS)) if (other !== id) assert.ok(html.includes(`href="/${other}-name-generator"`), `${id} -> ${other}`);
  if (id === "wow" || id === "tiefling") assert.match(html, /Not affiliated with or endorsed by/);
  if (id === "tiefling") assert.ok(html.includes('href="/dnd-name-generator"'));
  texts[id] = new Set(metadata.description.split(". ").concat([...html.matchAll(/<p>(.*?)<\/p>/gs)].map(m => m[1])));
}
for (const a in texts) for (const b in texts) if (a < b) {
  const shared = [...texts[a]].filter(t => t.length > 60 && texts[b].has(t));
  assert.deepEqual(shared, [], `${a} and ${b} share copy`);
}
console.log("PASS registrations, metadata, SSR, disclaimers, four-way links, no shared paragraphs");

const { Window } = await import("happy-dom");
const window = new Window({ url: "https://randomtopics.app/wow-name-generator" });
Object.assign(globalThis, { window, document: window.document, localStorage: window.localStorage, Event: window.Event, IS_REACT_ACT_ENVIRONMENT: true });
window.HTMLElement.prototype.scrollIntoView = () => {};
let copied = "";
Object.defineProperty(globalThis, "navigator", { configurable: true, value: { userAgent: "test", clipboard: { writeText: async t => { copied = t; } } } });
const { createRoot } = await import("react-dom/client");
const { act } = await import("react");
const Tool = load("src/components/generators/WowNameGenerator.tsx").default;
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const names = () => [...host.querySelectorAll("[data-name]")].map(e => e.getAttribute("data-name"));
const button = text => [...host.querySelectorAll("button")].find(b => b.textContent === text);
try {
  await act(async () => root.render(createElement(Tool)));
  const before = names();
  await act(async () => button("Generate 10 names").click());
  assert.notDeepEqual(names(), before);
  await act(async () => button("Generate another batch").click());
  const stars = [...host.querySelectorAll('button[aria-label^="Favorite "]')];
  await act(async () => { stars[0].click(); stars[1].click(); });
  assert.deepEqual(JSON.parse(localStorage.getItem("rt_wow_name_generator_favorites_v1")), names().slice(0, 2));
  await act(async () => button("Copy all 10").click());
  assert.equal(copied, names().join("\n"));
  await act(async () => host.querySelector('button[aria-label^="Remove "]').click());
  assert.equal(JSON.parse(localStorage.getItem("rt_wow_name_generator_favorites_v1")).length, 1);
  const kept = JSON.parse(localStorage.getItem("rt_wow_name_generator_favorites_v1"));
  await act(async () => root.render(createElement(Tool, { key: 2 })));
  assert.ok(host.querySelector(`button[aria-label="Remove ${kept[0]}"]`), "favorite survives remount");
  console.log("PASS generate, copy all, favorites add/remove and persistence");
} finally {
  await act(async () => root.unmount());
  await window.happyDOM.close();
}
