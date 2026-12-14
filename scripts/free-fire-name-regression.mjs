import assert from "node:assert/strict";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import publicPaths from "../src/data/adPublicPaths.json" with { type: "json" };
import { load } from "./lib/load-typescript.mjs";

const file = "src/lib/generators/freeFireNames.ts";
const { freeFireNames, graphemeCount, IDEAS, VIBES } = load(file);
assert.equal(new Set(IDEAS).size, 60);
assert.deepEqual(VIBES, ["Clean", "Pro", "Royal", "Dark", "Cute", "Anime", "Esports"]);
assert.deepEqual(freeFireNames("  "), []);
assert.equal(new Set(VIBES.map(vibe => freeFireNames("Shadow", vibe).join())).size, 7);
for (const vibe of VIBES) {
  for (const base of ["Shadow", "7", "星", "🦊"]) {
    const names = freeFireNames(base, vibe);
    assert.ok(names.length >= 24 && names.length === new Set(names).size, vibe + base);
    assert.deepEqual(names, freeFireNames(base, vibe));
    assert.notDeepEqual(names, freeFireNames(base, vibe, 1));
  }
}
for (let shuffle = 0; shuffle < 30; shuffle++) {
  const royal = freeFireNames("星", "Royal", shuffle);
  assert.equal(royal.length, 24);
  assert.ok(royal.every(name => name.startsWith("꧁") === name.endsWith("꧂")));
}
for (const glyph of ["𝗦", "𝓢", "𝕊", "ꜱ", "𝔖", "𝚂", "Ⓢ"]) assert.ok(freeFireNames("Shadow").some(name => name.includes(glyph)), glyph);
for (const [sample, expected] of [["", 0], ["𝗦hadow", 6], ["á", 1], ["×͜×", 2], ["👩‍🚀🇪🇸", 2], ["亗Shadowツ", 8]]) {
  assert.equal(graphemeCount(sample), expected, sample);
}
const original = Intl.Segmenter;
try {
  Intl.Segmenter = undefined;
  assert.equal(load(file).graphemeCount("𝗦⚡"), 2);
} finally {
  Intl.Segmenter = original;
}

const en = "/free-fire-name-generator";
const es = "/es/nombres-de-free-fire";
const site = "https://randomtopics.app";
const languages = { en: site + en, es: site + es, "x-default": site + en };
const { localeCounterpartPath } = load("src/i18n/config.ts");
assert.equal(localeCounterpartPath(en, "es"), es);
assert.equal(localeCounterpartPath(es, "en"), en);
const sitemap = load("src/app/sitemap.ts").default();
const { generatorsFor } = load("src/data/generators/registry.ts");
const { keepPlaying } = load("src/data/relatedTools.ts");
assert.ok(keepPlaying(en).some(tool => tool.href === "/roblox-font-generator"));
for (const [locale, path, title, heading, copy] of [
  ["en", en, "Free Fire Name Generator — Stylish FF Names & Symbols (Copy & Paste)", "Free Fire Name Generator", "Copy"],
  ["es", es, "Nombres para Free Fire — Generador de Nombres con Símbolos (Copiar y Pegar)", "Generador de nombres para Free Fire", "Copiar"],
]) {
  const neighbor = locale === "es" ? "es/generador-de-apellidos" : "roblox-font-generator";
  const inbound = renderToStaticMarkup(load(`src/app/${neighbor}/page.tsx`).default());
  assert.ok(inbound.includes(`href="${path}"`), `Missing link from ${neighbor}`);
  const page = load(`src/app${path}/page.tsx`);
  const element = page.default();
  const html = renderToStaticMarkup(element);
  const hydratedMarkup = renderToString(element.props.children);
  assert.ok(hydratedMarkup.includes(freeFireNames("Shadow")[0]));
  assert.equal(hydratedMarkup.match(/<bdi\b/g)?.length, 24);
  assert.equal(page.metadata.title.absolute, title);
  assert.deepEqual(page.metadata.alternates, { canonical: path, languages });
  assert.equal(html.match(/<h1\b[^>]*>(.*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, ""), heading);
  assert.deepEqual(sitemap.filter(item => item.url === site + path).map(item => item.alternates.languages), [languages]);
  assert.ok(!sitemap.some(item => item.url === site + "/es" + en));
  assert.ok(publicPaths.includes(path));
  assert.ok(generatorsFor(locale).some(item => item.href === path));
  assert.ok(element.props.related.every(item => html.includes(`href="${item.href}"`) && item.href.startsWith(locale === "es" ? "/es/" : "/")));
  const faq = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).find(schema => schema["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, 5);
  assert.match(html, /id="ff-name"[^>]*value="Shadow"/);
  const results = html.split('id="ff-name"')[1].split("</ul>")[0];
  assert.equal(results.split(`>${copy}</button>`).length - 1, 24);
  assert.ok(html.split("<table")[1].split("</table>")[0].includes(`>${copy}</button>`));
  assert.ok(results.includes(locale === "es" ? "Hasta 12" : "Fits 12"));
  console.log(path, "OK: SEO, sitemap, registry, ads, FAQ, 24 copy buttons and symbol table");
}
console.log("Free Fire OK: 7 vibes, 60 ideas, Unicode styles, grapheme counts and fallback");
