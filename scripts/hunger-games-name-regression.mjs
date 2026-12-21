import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const { districts, surnames, capitol, generateBatch, seededRandom } = load("src/data/hungerGamesNames.ts");
const blocked = new Set(`
  Katniss Peeta Gale Primrose Prim Haymitch Effie Cinna Rue Thresh Clove Cato Glimmer Marvel
  Finnick Johanna Snow Coriolanus Coin Plutarch Caesar Seneca Lucy Gray Sejanus Tigris Beetee
  Wiress Mags Annie Enobaria Gloss Cashmere Brutus Boggs Cressida Castor Pollux Venia Octavia
  Flavius Portia Madge Delly Everdeen Mellark Hawthorne Abernathy Trinket Odair Mason Heavensbee
  Flickerman Crane Templesmith Baird Plinth Highbottom Gaul Dew Mayfair Undersee Cartwright
  Coral Dill Tanner Reaper Chaff Bobbin Facet Sol Sheaf Silka Clay Treech Lamina Brandy Wovey
  Circ Teslee Mizzen Marcus Panlo Sabyn Velvereen Otto Ginnee Hy Seeder Foxface Darius Lavinia
  Avox Alma Cresta Latier Paylor Lyme Arlo Twill Bonnie Hazelle Rory Posy Vick Maysilee Donner
  Lenore Dove Maude Ivory Barb Azure Clerk Carmine Tam Amber Billy Taupe Louella Wyatt Panache
  Barker Sharp Ampert Burdock Asterid Sid Lou Mallow Wellie Welly Ringina
`.trim().toLowerCase().split(/\s+/));

function checkWords(value) {
  for (const word of value.toLowerCase().match(/[a-z]+/g) ?? []) {
    assert.ok(!blocked.has(word), `Canon word: ${word}`);
  }
}

assert.equal(districts.length, 13);
assert.ok(new Set(surnames).size >= 80);
assert.ok(new Set(capitol.surnames).size >= 10);
checkWords(JSON.stringify([districts, surnames, capitol]));
for (const d of districts) {
  assert.ok(new Set(d.skills).size >= 6);
  for (const gender of ["Female", "Male"]) {
    assert.ok(new Set(d[gender]).size >= 25, d.industry + " " + gender);
    assert.ok(new Set(d[gender].filter(n => n.length <= 5)).size >= 10);
  }
}

let count = 0;
for (let district = 0; district <= 13; district++) {
  for (const gender of ["Female", "Male", "Any"]) {
    for (const style of ["District", "Capitol", "Tribute"]) {
      const filters = { district, gender, style };
      const rng = seededRandom(491);
      assert.deepEqual(generateBatch(filters, seededRandom(19)), generateBatch(filters, seededRandom(19)));
      for (let i = 0; i < 200; i++) {
        const batch = generateBatch(filters, rng);
        assert.equal(batch.length, 10);
        assert.equal(new Set(batch.map(t => t.name)).size, 10);
        assert.equal(new Set(batch.map(t => t.name.split(" ")[0])).size, 10);
        for (const t of batch) {
          count++;
          checkWords(t.name);
          if (district) assert.equal(t.district, district);
          const home = districts[t.district - 1];
          assert.ok(home);
          const pool = style === "Capitol" ? capitol : home;
          const [first, last] = t.name.split(" ");
          assert.ok((gender === "Any" ? ["Female", "Male"] : [gender]).some(g => pool[g].includes(first)));
          assert.ok((style === "Capitol" ? capitol.surnames : surnames).includes(last));
          if (style === "Tribute") assert.ok(first.length <= 5);
          if (style === "Capitol") {
            assert.match(t.setting, /^The Capitol · .+ · Known for: .+$/);
          } else {
            assert.ok(home.skills.some(skill => t.setting === `District ${t.district} · ${home.industry} · Skill: ${skill}`));
          }
        }
      }
    }
  }
}
console.log(`PASS raw pools, seeded batches, district, gender, style, uniqueness and blacklist (${count} names)`);

const path = "/hunger-games-name-generator";
for (const file of [
  "public/llms.txt", "src/app/sitemap.ts", "src/app/page.tsx", "src/data/adPublicPaths.json",
  "src/data/generators/registry.ts", "src/data/nextGenerator.ts", "src/data/relatedTools.ts", "src/i18n/config.ts",
]) assert.ok(readFileSync(new URL("../" + file, import.meta.url), "utf8").includes(path), file);

const page = load(`src/app${path}/page.tsx`);
assert.equal(page.metadata.title.absolute, "Hunger Games Name Generator: District, Capitol & Tribute Names");
assert.equal(page.metadata.alternates.canonical, path);
assert.equal(page.metadata.openGraph.images[0].url, `/images${path}/og.webp`);
const html = renderToStaticMarkup(createElement(page.default));
const headings = Array.from(html.matchAll(/<h[12]\b[^>]*>(.*?)<\/h[12]>/g), m => m[1].replace(/<[^>]+>/g, ""));
assert.deepEqual(headings.slice(0, 6), [
  "Hunger Games Name Generator", "District Name Generator", "Capitol Name Generator",
  "Tribute Name Generator", "How to Pick a Name for Your Hunger Games OC / Fanfic", "FAQ",
]);
assert.equal(html.match(/<th scope="row"/g)?.length, 13);
assert.equal(html.match(/aria-label="Favorite /g)?.length, 10);
const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g), m => JSON.parse(m[1]));
assert.ok(schemas.some(s => s["@type"] === "SoftwareApplication"));
const faq = schemas.find(s => s["@type"] === "FAQPage");
assert.equal(faq.mainEntity.length, 5);
for (const item of faq.mainEntity) assert.ok(html.includes(">" + item.name + "<"));
for (const peer of ["character", "covey", "oc"]) {
  const other = load(`src/app/${peer}-name-generator/page.tsx`);
  assert.ok(renderToStaticMarkup(createElement(other.default)).includes(`href="${path}"`), peer);
  assert.ok(html.includes(`href="/${peer}-name-generator"`));
}
console.log("PASS metadata, SSR H1/H2, 13 rows, 10 tickets, FAQPage x5, SoftwareApplication, registrations and 3 peer links");
