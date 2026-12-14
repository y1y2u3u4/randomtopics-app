// Regression for the data-driven pt/fr/tr batch-1 pages (2026-10-28), the de/ja pilots and es batch 2 (2026-11-06):
// content shape, hreflang both ways, internal links resolve to real pages.
// Run: node scripts/locale-pages-regression.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const cfg = load("src/i18n/config.ts");
const sets = {
  pt: { pages: load("src/data/localePages/pt.batch1.ts").PT_BATCH1, map: cfg.PORTUGUESE_ALTERNATES, others: load("src/data/localePages/pt.ts").PT_PAGES },
  fr: { pages: load("src/data/localePages/fr.batch1.ts").FR_BATCH1, map: cfg.FRENCH_ALTERNATES },
  tr: { pages: load("src/data/localePages/tr.batch1.ts").TR_BATCH1, map: cfg.TURKISH_ALTERNATES },
  de: { pages: load("src/data/localePages/de.batch1.ts").DE_BATCH1, map: cfg.GERMAN_ALTERNATES, minItems: 60 },
  ja: { pages: load("src/data/localePages/ja.batch1.ts").JA_BATCH1, map: cfg.JAPANESE_ALTERNATES, minItems: 80, short: true },
  es: { pages: load("src/data/localePages/es.batch2.ts").ES_BATCH2, map: cfg.CUSTOM_SPANISH_ALTERNATES, minItems: 60, partialMap: true, others: load("src/data/localePages/es.ts").ES_PAGES },
};
const MODES = new Set(["card", "wheel", "timer", undefined]);
const sitemapSrc = readFileSync(resolve(root, "src/app/sitemap.ts"), "utf8");
const hasStaticPage = (path) => existsSync(resolve(root, "src/app", ...path.split("/").filter(Boolean), "page.tsx"));
// The expected page set comes from the route table, never a hard-coded count: every alternate in the
// config map for this locale that has no static folder and is not served by another data file must be
// a batch page here, and every batch page must be in the map. Adding a page to both stays green.
const routedByBatch = (loc, map, others = []) => {
  const elsewhere = new Set(others.map((p) => p.path));
  return new Set(Object.values(map).filter((local) => local.startsWith(`/${loc}/`) && !hasStaticPage(local) && !elsewhere.has(local)));
};
// While writing: LOCALES=pt ALLOW_PARTIAL=1 node scripts/locale-pages-regression.mjs
const only = process.env.LOCALES?.split(",");
const partial = Boolean(process.env.ALLOW_PARTIAL);
let checked = 0;

for (const [loc, { pages, map, minItems, short, partialMap, others }] of Object.entries(sets)) {
  if (only && !only.includes(loc)) continue;
  assert.ok(pages.length > 0, `${loc}: batch is empty`);
  if (!partial) {
    const want = routedByBatch(loc, map, others);
    // Near-synonym pages (e.g. /tr/unprompted) share an enPath with the registered counterpart; they are
    // not in the alternate map, link to it via mainPage, carry no hreflang and are listed in the sitemap by hand.
    const extras = pages.filter((p) => map[p.enPath] !== p.path);
    for (const p of extras) {
      assert.ok(p.mainPage && p.mainPage.href === map[p.enPath], `${loc} ${p.path}: not in the alternate map, so it must link mainPage to ${map[p.enPath]}`);
      assert.ok(sitemapSrc.includes(`"${p.path}"`), `${loc} ${p.path}: near-synonym page missing from src/app/sitemap.ts`);
    }
    const have = new Set(pages.filter((p) => !extras.includes(p)).map((p) => p.path));
    const mapped = new Set(Object.values(map));
    assert.deepEqual([...have].filter((x) => !mapped.has(x)).sort(), [], `${loc}: batch pages missing from the alternate map`);
    // es batch 2 has static folders and shares its map with older es batches, so only the direction above applies.
    if (!partialMap) assert.deepEqual([...want].filter((x) => !have.has(x)).sort(), [], `${loc}: alternates routed to [slug] with no batch page`);
  }
  const paths = new Set();
  for (const p of pages) {
    const id = `${loc} ${p.path}`;
    assert.match(p.path, new RegExp(`^/${loc}/[a-z0-9]+(-[a-z0-9]+)*$`), `${id}: slug must be lowercase ASCII`);
    assert.ok(!paths.has(p.path), `${id}: duplicate path`);
    paths.add(p.path);
    const registered = map[p.enPath] === p.path;
    assert.ok(MODES.has(p.mode), `${id}: bad mode`);
    const total = p.groups.reduce((n, g) => n + g.topics.length, 0);
    const fill = (t) => t.replaceAll("{n}", String(total));
    const title = fill(p.metaTitle), desc = fill(p.description), lead = fill(p.lead);
    assert.ok(title.length >= (short ? 12 : 25) && title.length <= 75, `${id}: metaTitle length ${title.length}: ${title}`);
    assert.ok(desc.length >= (short ? 60 : 120) && desc.length <= 175, `${id}: description length ${desc.length}`);
    assert.ok(lead.length >= (short ? 40 : 90), `${id}: lead too short`);
    assert.ok(p.title.length >= 4 && p.title.length <= 70, `${id}: H1 length`);
    for (const t of [title, desc, lead, p.title, p.buttonLabel]) assert.ok(!/[{}]/.test(t), `${id}: stray brace in "${t}"`);
    assert.ok(total >= (minItems ?? 40), `${id}: only ${total} items`);
    assert.ok(p.groups.length >= 3 && p.groups.length <= 8, `${id}: groups ${p.groups.length}`);
    const ids = new Set();
    const items = new Set();
    for (const g of p.groups) {
      assert.ok(g.id && g.label && !ids.has(g.id), `${id}: group id/label`);
      ids.add(g.id);
      assert.ok(g.topics.length >= 6, `${id}: group ${g.id} has ${g.topics.length} items`);
      for (const t of g.topics) {
        assert.ok(typeof t === "string" && t.trim().length >= (short ? 1 : 3) && t === t.trim(), `${id}: bad item "${t}"`);
        assert.ok(!items.has(t), `${id}: duplicate item "${t}"`);
        items.add(t);
      }
    }
    assert.ok(p.howTo.length >= 3 && p.howTo.length <= 6, `${id}: howTo`);
    assert.ok(p.faq.length >= 4 && p.faq.length <= 8, `${id}: faq count ${p.faq.length}`);
    for (const f of p.faq) assert.ok(/[?？]$/.test(f.question) && f.answer.length >= (short ? 25 : 60), `${id}: faq "${f.question}"`);
    assert.ok(p.sibling.label && p.sibling.detail && p.sibling.emoji, `${id}: sibling needs label, detail, emoji`);
    assert.ok(p.englishLabel, `${id}: englishLabel`);
    // hreflang both ways: the English page lists this URL, this page lists the English one.
    const langs = cfg.hreflangAlternates(p.enPath);
    if (registered) assert.equal(langs[loc], `https://randomtopics.app${p.path}`, `${id}: hreflang`);
    else assert.notEqual(langs[loc], `https://randomtopics.app${p.path}`, `${id}: near-synonym page must not claim the hreflang slot`);
    assert.equal(langs.en, `https://randomtopics.app${p.enPath}`, `${id}: en hreflang`);
    checked++;
  }
  // Every alternate in the map resolves to a real page (static folder or batch-1 config).
  for (const [en, local] of Object.entries(map)) {
    if (partialMap && !local.startsWith(`/${loc}/`)) continue;
    if (partialMap && !paths.has(local)) continue; // older es batches have their own checks
    const exists = existsSync(resolve(root, "src/app", ...local.split("/").filter(Boolean), "page.tsx")) || paths.has(local);
    if (!exists && partial && local.slice(1).split("/")[0] === loc) continue;
    assert.ok(exists, `${loc}: ${en} -> ${local} has no page`);
  }
  // Hand-written internal links (hub cards, try-next chips) must point at real pages.
  const linkFiles = { pt: ["src/data/ptPageCopy.ts"], fr: ["src/data/frPageCopy.ts"], tr: ["src/data/trPageCopy.ts", "src/components/TurkishToolPage.tsx"], de: ["src/data/dePageCopy.ts"], ja: ["src/data/jaPageCopy.ts"], es: [] }[loc];
  if (loc !== "es") linkFiles.push("src/lib/localePages.tsx", "src/lib/localePageRegistry.ts");
  for (const f of linkFiles) {
    for (const m of readFileSync(resolve(root, f), "utf8").matchAll(new RegExp(`"(/${loc}(?:/[a-z0-9-]+)?)"`, "g"))) {
      const href = m[1];
      const ok = href === `/${loc}` || paths.has(href) || existsSync(resolve(root, "src/app", ...href.split("/").filter(Boolean), "page.tsx"));
      if (!ok && partial) continue;
      assert.ok(ok, `${f}: link ${href} has no page`);
    }
  }
}
console.log(`locale pages: ${checked} pages OK (${Object.entries(sets).filter(([l]) => !only || only.includes(l)).map(([l, x]) => `${l} ${x.pages.length}`).join(", ")}; sets derived from the alternate maps)`);
