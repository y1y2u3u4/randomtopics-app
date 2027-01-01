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

const poe = load("src/data/loreNames/poe2.ts");
const options = id => poe.poe2Filters.find(d => d.id === id).options.map(o => o.value);
assert.deepEqual(options("class"), ["Any", "Warrior", "Ranger", "Huntress", "Mercenary", "Duelist", "Shadow", "Monk", "Witch", "Sorceress", "Druid"]);
assert.deepEqual(options("style"), ["Any", "Grim", "Noble", "Savage", "Mystic"]);
assert.deepEqual(options("length"), ["Any", "Short", "Medium", "Long"]);
assert.deepEqual(options("title"), ["Mixed", "No title", "With title"]);
const initials = options("start").slice(1);
assert.ok(initials.length >= 8 && initials.length <= 10 && !initials.includes("Q"));
noRepeats(initials, "initials");
assert.ok(poe.BLOCKED.size >= 50);
for (const bad of ["Abc", "1234", "Ab_d", "Ab d", "Élan", "Aaaa", "Silk", "VelaKitava", "VeraPeat", "BodumoruanuSunkengrove", "A".repeat(24),
  "Bavisaheiis", "Qukarothboleowa", "Kimorvenhessama", "Didu", "Kaka", "Hehe", "Baeruuu", "Baael", "Biiro", "Buurol", "Baeor", "Brstol", "KiraHehe", "KiraNightfall", "VelaSin", "DagGravearm", "VelaAbcdefghijklm"]) {
  assert.ok(!poe.legal(bad), bad);
}
const lengthOf = name => name.length <= 8 ? "Short" : name.length <= 14 ? "Medium" : "Long";
function checkPart(part) {
  assert.match(part, /^[A-Z][a-z]{2,11}$/);
  assert.doesNotMatch(part, /[aeiou]{3}|[bcdfghjklmnpqrstvwxyz]{4}|ii|uu|aa|(..)\1|didu/i);
  assert.ok(!poe.BLOCKED.has(part.toLowerCase()), part);
  assert.doesNotMatch(part, rude);
}
const checkName = name => {
  assert.match(name, /^[A-Z][a-z]{2,7}(?:[A-Z][a-z]{2,11})?$/);
  assert.ok(name.length >= 4 && name.length <= 23 && poe.legal(name), name);
  assert.doesNotMatch(name, /(.)\1\1/i);
  assert.doesNotMatch(name, rude);
  assert.ok(!poe.BLOCKED.has(name.toLowerCase()), name);
  const parts = name.split(/(?=[A-Z])/);
  parts.forEach(checkPart);
  assert.ok((parts[0].match(/[aeiou]+/gi) ?? []).length <= 3, name);
};
const warrior = poe.classes[0];
const blocked = { ...warrior, families: ["Kitava"], styles: {
  ...warrior.styles, Grim: { ...warrior.styles.Grim, titles: ["Kitava"] },
} };
for (const titled of [true, false]) assert.deepEqual(poe.buildNames(blocked, "B", "Grim", "Medium", titled), []);
noRepeats(poe.classes.flatMap(c => c.families), "family names across classes");
const pools = new Map();
const titleSet = new Set();
const usedTitles = new Set();
const vocab = [];
let built = 0;
let maxOverlap = 0;
for (const c of poe.classes) {
  assert.ok(c.hooks.length >= 4 && c.families.length >= 10);
  for (const parts of [c.shortNames, c.families, c.hooks]) noRepeats(parts, c.name);
  [...c.shortNames, ...c.families].forEach(checkPart);
  const inventory = { name: c.name };
  for (const key of ["onsets", "rhymes"]) {
    const parts = new Set(Object.values(c.styles).flatMap(s => s[key]));
    for (const other of vocab) {
      const overlap = [...parts].filter(p => other[key].has(p));
      const ratio = overlap.length / Math.min(parts.size, other[key].size);
      assert.ok(ratio <= 0.1, `${c.name}/${other.name} ${key}: ${overlap}`);
      maxOverlap = Math.max(maxOverlap, ratio);
    }
    inventory[key] = parts;
  }
  vocab.push(inventory);
  for (const [style, data] of Object.entries(c.styles)) {
    assert.ok(data.rhymes.length >= 8 && data.titles.length >= 8, style);
    for (const parts of [data.rhymes, data.onsets, data.titles]) noRepeats(parts, c.name + style);
    for (const rhyme of data.rhymes) {
      assert.ok(data.onsets.some(o => poe.legal(o + rhyme)), `${c.name} ${style}: unused rhyme ${rhyme}`);
    }
    for (const title of data.titles) {
      checkPart(title);
      assert.ok(!titleSet.has(title), title);
      titleSet.add(title);
    }
  }
  let foundSample = false;
  for (const start of initials) for (const length of options("length").slice(1)) for (const titled of [false, true]) {
    const stylesSeen = new Set();
    for (const [style, data] of Object.entries(c.styles)) {
      const names = poe.buildNames(c, start, style, length, titled);
      const key = [c.name, start, length, titled, style].join();
      const firsts = length === "Short" && titled ? c.shortNames :
        data.onsets.filter(o => o.startsWith(start)).flatMap(o => data.rhymes.map(r => o + r));
      const endings = titled ? data.titles : length === "Short" ? [""] : c.families;
      const expected = new Set();
      for (const first of firsts) for (const end of endings) {
        if (!first.startsWith(start) || (titled && (length === "Short") !== (end.length <= 4))) continue;
        if (!titled && end && (length === "Long") !== (end.length > 6)) continue;
        const name = first + end;
        if (lengthOf(name) === length && poe.legal(name)) expected.add(name);
      }
      assert.deepEqual(new Set(names), expected, key);
      assert.ok(expected.size >= 10, key);
      noRepeats(names, key);
      for (const name of names) {
        checkName(name);
        const [first, suffix] = name.split(/(?=[A-Z])/);
        if (length === "Short" && titled) assert.ok(first.length <= 4 && suffix.length <= 4, name);
        else assert.ok(first.length >= 4, name);
        if (titled) usedTitles.add(suffix);
        if (titled && name === c.sample) foundSample = true;
        assert.equal(lengthOf(name), length, name);
        assert.equal(data.titles.includes(suffix), titled, name);
        assert.ok(name.startsWith(start) && !stylesSeen.has(name), name);
        stylesSeen.add(name);
        built++;
      }
      pools.set(key, expected);
    }
  }
  assert.ok(foundSample, c.sample);
}
assert.deepEqual(usedTitles, titleSet);
assert.ok(titleSet.size >= 320);
for (const c of poe.classes) for (const family of c.families) assert.ok(!titleSet.has(family), family);
console.log(`PASS poe2: ${titleSet.size} distinct titles, maximum vocabulary overlap ${(100 * maxOverlap).toFixed(2)}%`);
const cases = combos(poe.poe2Filters);
for (const f of cases) {
  const batch = drawBatch(poe.drawPoe2, f, seededRandom(7));
  assert.equal(batch.length, 10);
  noRepeats(batch.map(n => n.name), JSON.stringify(f));
  noRepeats(batch.map(n => n.note), JSON.stringify(f));
  let titles = 0;
  for (const { name, tag } of batch) {
    checkName(name);
    const [cls, style] = tag.split(" · ");
    const titled = titleSet.has(name.split(/(?=[A-Z])/)[1]);
    if (titled) titles++;
    for (const [key, actual] of Object.entries({ class: cls, style, length: lengthOf(name), start: name[0] })) {
      if (f[key] !== "Any") assert.equal(actual, f[key], name);
    }
    assert.ok(pools.get([cls, name[0], lengthOf(name), titled, style].join())?.has(name), name);
  }
  assert.equal(titles, { Mixed: 5, "With title": 10, "No title": 0 }[f.title]);
}
console.log(`PASS poe2: ${cases.length} filter combinations, ${built} exhaustive builds`);
const defaults = load("src/data/loreNames/engine.ts").defaultFilters(poe.poe2Filters);
const rng = seededRandom(27);
const sample = Array.from({ length: 100 }, () => drawBatch(poe.drawPoe2, defaults, rng)).flat().map(n => n.name);
sample.forEach(checkName);
for (let i = 0; i < sample.length; i += 10) {
  assert.match(sample[i], /^[A-Z][a-z]{3,7}$/);
  assert.equal(lengthOf(sample[i + 1]), "Medium");
  assert.ok(titleSet.has(sample[i + 1].split(/(?=[A-Z])/)[1]));
}
const weights = ["Short", "Medium", "Long"].map(l => sample.filter(n => lengthOf(n) === l).length);
weights.forEach((count, i) => assert.ok(Math.abs(count - [450, 400, 150][i]) <= 50, weights.join()));
console.log(`PASS poe2: first two tags and Short/Medium/Long weights ${weights.join("/")}`);
const unique = new Set(sample).size;
assert.ok((1000 - unique) / 1000 <= 0.05);
console.log(`PASS poe2: ${unique}/1000 unique, duplicate rate ${((1000 - unique) / 10).toFixed(1)}%`);

if (process.argv.includes("--samples")) {
  for (const [i, c] of poe.classes.entries()) {
    const random = seededRandom(20270102 + i);
    const names = Array.from({ length: 2 }, () => drawBatch(poe.drawPoe2, { ...defaults, class: c.name }, random)).flat();
    console.log(c.name, names.map(n => n.name).join(", "));
  }
}

const path = "/poe2-name-generator";
for (const f of [...files, "scripts/next-generator-regression.mjs"]) assert.ok(readFileSync(f, "utf8").includes(path), f);
const { assertSitemap } = await import("./lib/assert-sitemap.mjs");
const sitemap = load("src/app/sitemap.ts").default();
assertSitemap(sitemap);
const entry = sitemap.find(e => new URL(e.url).pathname === path);
assert.equal(new Date(entry.lastModified).toISOString().slice(0, 10), "2027-01-02");
const { default: Page, metadata } = load(`src/app${path}/page.tsx`);
assert.equal(metadata.title.absolute, "PoE2 Name Generator: Free, No Sign-Up");
assert.equal(metadata.description, "Get Path of Exile 2 character names by class and style. Copy, save or reroll as many as you like. Free, no sign-up.");
assert.equal(metadata.alternates.canonical, path);
const heading = "Path of Exile 2 Name Generator";
assert.deepEqual(metadata.openGraph.images[0], { url: `/images${path}/og.webp`, width: 1200, height: 630, alt: heading, type: "image/webp" });
for (const img of ["hero", "og"]) assert.ok(existsSync(`public/images${path}/${img}.webp`));
const html = renderToStaticMarkup(createElement(Page));
for (const c of poe.classes) assert.ok(html.includes(`>${c.sample}</td>`), c.name);
assert.ok(html.includes("when we checked on 2 January 2027"));
assert.ok(html.includes("bg-[linear-gradient(to_right,#17191a_0%,#17191ae0_40%,transparent_85%)]"));
assert.deepEqual([...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(m => m[1].replace(/<[^>]+>/g, "")), [heading]);
assert.ok(html.includes(`/images${path}/hero.webp`) && html.includes(`alt="${heading}"`));
assert.ok(html.includes("FAQPage") && html.includes("SoftwareApplication"));
for (const slug of ["wow", "fantasy"]) {
  const source = load(`src/app/${slug}-name-generator/page.tsx`).default;
  const paragraphs = [...renderToStaticMarkup(createElement(source)).matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)];
  assert.ok(paragraphs.some(m => m[1].includes(`href="${path}"`)), slug);
}
function luminance(hex) {
  const rgb = hex.match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
const [, foreground] = html.match(/bg-\[#d9622f\] text-\[#([a-f0-9]{6})\]/);
const contrast = (luminance("d9622f") + 0.05) / (luminance(foreground) + 0.05);
assert.ok(contrast >= 4.5);
console.log(`PASS poe2: metadata, SSR, ${sitemap.length} sitemap URLs, registrations, two body links, contrast ${contrast.toFixed(2)}:1`);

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
  window.happyDOM.setViewport({ width: 390, height: 844 });
  const Exile = load("src/components/generators/Poe2NameGenerator.tsx").default;
  await act(async () => root.render(createElement(Exile)));
  const classSelect = host.querySelector("select");
  assert.ok(classSelect.parentElement.parentElement.classList.contains("items-end"));
  for (const control of [classSelect, button("Generate 10 names")]) assert.ok(control.classList.contains("h-12"));
  assert.match(names()[0], /^[A-Z][a-z]{3,7}$/);
  assert.equal(lengthOf(names()[1]), "Medium");
  assert.ok(titleSet.has(names()[1].split(/(?=[A-Z])/)[1]));
  const details = host.querySelector("details");
  assert.equal(details.open, false);
  assert.equal(details.querySelectorAll("select").length, 4);
  assert.ok(host.querySelector("select").parentElement.textContent.startsWith("Class"));
  assert.equal(host.querySelector("select").parentElement.nextElementSibling, button("Generate 10 names"));
  assert.equal(host.querySelector("[data-name] button:last-child").textContent, "Copy");
  for (const tag of host.querySelectorAll("[data-name]")) {
    assert.ok(tag.textContent.includes(`${tag.dataset.name.length}/23`));
  }
  const summary = details.querySelector("summary");
  assert.equal(summary.textContent, "More options");
  await act(async () => summary.click());
  assert.equal(details.open, true);
  const lengthSelect = details.querySelectorAll("select")[1];
  for (const length of ["Long", "Medium", "Short"]) {
    await act(async () => {
      lengthSelect.value = length;
      lengthSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });
    assert.ok(names().length === 10 && names().every(name => lengthOf(name) === length));
  }
  await act(async () => summary.click());
  assert.equal(details.open, false);
  const initial = names();
  await act(async () => button("Generate 10 names").click());
  assert.notDeepEqual(names(), initial);
  assert.ok(names().every(name => name.length <= 8));
  await act(async () => button("Copy").click());
  assert.equal(copied, names()[0]);
  await act(async () => button("Copy all 10").click());
  assert.equal(copied, names().join("\n"));
  const favorite = names()[0];
  await act(async () => host.querySelector('button[aria-label^="Favorite "]').click());
  const storageKey = "rt_poe2_name_generator_favorites_v1";
  assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), [favorite]);
  window.happyDOM.setViewport({ width: 1024, height: 768 });
  await act(async () => root.render(createElement(Exile, { key: 3 })));
  assert.equal(host.querySelector("details").open, true);
  await act(async () => host.querySelector(`button[aria-label="Remove ${favorite}"]`).click());
  assert.deepEqual(JSON.parse(localStorage.getItem(storageKey)), []);
  console.log("PASS poe2: mobile/desktop details, counts, length, reroll, copy one/all, favorites and persistence");
} finally {
  await act(async () => root.unmount());
  await window.happyDOM.close();
}
