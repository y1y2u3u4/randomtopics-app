// Regression test suite for Item #2306:
//   - /old-english-translator (Anglo-Saxon lexicon + phrase rules)
//   - /old-norse-translator (Old West Norse lexicon + Younger Futhark)
// Covers >= 40 sentence/phrase translation & mapping accuracy cases PER language
// (84 total), bidirectional lookup, punctuation/casing, unknown-word fallback,
// Younger Futhark rules, happy-dom UI interactions, Canvas PNG export, SEO/GEO
// metadata, Mediavine/sitemap/llms/adPublicPaths, reciprocal uncooled hub links,
// and strict cooldown isolation.

import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { act, createElement } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Window } from "happy-dom";
import { load } from "./lib/load-typescript.mjs";

const oe = load("src/lib/generators/oldEnglish.ts");
const on = load("src/lib/generators/oldNorse.ts");

const failures = [
  ["old-english", "He gave the old man a loaf of bread", "Hē ġeaf se eald mann ān hlāf of hlāf"],
  ["old-english", "The brave warrior protected his family from danger", "Se cēne wīġa healdan his cynn of danger"],
  ["old-norse", "She sleeps under the stars", "Hon sofa undir inn stjarna"],
  ["old-norse", "The brave warrior protected his family", "Inn hraustr drengr halda hans ætt"],
];

// ---------------------------------------------------------------------------
// 1. Old English: 42 translation / mapping accuracy regression cases
// ---------------------------------------------------------------------------
const OE_CASES = [
  // Greetings & common phrases (1–10)
  { id: "OE-01", input: "Hello, my friend!", dir: "toHistorical", expect: "Wes hāl, mīn frēond!", minCov: 100 },
  { id: "OE-02", input: "Good morning!", dir: "toHistorical", expect: "Gōdne morgen!", minCov: 100 },
  { id: "OE-03", input: "Good night, mother.", dir: "toHistorical", expect: "Gōde niht, mōdor.", minCov: 100 },
  { id: "OE-04", input: "Thank you, my lord.", dir: "toHistorical", expect: "Iċ þancie þē, mīn hlāford.", minCov: 100 },
  { id: "OE-05", input: "How are you today?", dir: "toHistorical", expect: "Hū eart þū tōdæġ?", minCov: 100 },
  { id: "OE-06", input: "My name is Beowulf.", dir: "toHistorical", expect: "Mīn nama is Beowulf.", minCov: 75, unmatched: ["Beowulf"] },
  { id: "OE-07", input: "What is your name?", dir: "toHistorical", expect: "Hwæt is þīn nama?", minCov: 100 },
  { id: "OE-08", input: "I love you forever.", dir: "toHistorical", expect: "Iċ lufie þē ǣfre.", minCov: 100 },
  { id: "OE-09", input: "Be well and fare well!", dir: "toHistorical", expect: "Wes þū hāl ond far wel!", minCov: 100 },
  { id: "OE-10", input: "Welcome home, brother.", dir: "toHistorical", expect: "Wilcume hām, brōðor.", minCov: 100 },

  // Nature & cosmos (11–20)
  { id: "OE-11", input: "The sun and the moon shine in the sky.", dir: "toHistorical", expect: "Se sunne ond se mōna scīnan on se heofon.", minCov: 100 },
  { id: "OE-12", input: "Cold snow and ice fall in winter.", dir: "toHistorical", expect: "Ċeald snāw ond īs feallan on winter.", minCov: 100 },
  { id: "OE-13", input: "The wolf and the raven walk through the dark forest.", dir: "toHistorical", expect: "Se wulf ond se hræfn gangan þurh se deorc wudu.", minCov: 100 },
  { id: "OE-14", input: "Fire and storm rise over the sea.", dir: "toHistorical", expect: "Fȳr ond storm rīsan ofer se sǣ.", minCov: 100 },
  { id: "OE-15", input: "An eagle flies above the high mountain.", dir: "toHistorical", expectContains: ["Ān earn", "ofer se hēah beorg."], unmatched: ["flies"] },
  { id: "OE-16", input: "Water flows under the stone bridge.", dir: "toHistorical", expectContains: ["Wæter", "under se stān bryċġ."], unmatched: ["flows"] },
  { id: "OE-17", input: "Stars burn bright in the dark.", dir: "toHistorical", expect: "Steorra beornan beorht in þēostrum.", minCov: 100 },
  { id: "OE-18", input: "At dawn we sail to the sea.", dir: "toHistorical", expect: "On dæġrēd wē siġlan tō þǣre sǣ.", minCov: 100 },
  { id: "OE-19", input: "Gold, silver, and iron rest in the earth.", dir: "toHistorical", expectContains: ["Gold, seolfor, ond īsen", "on se eorðe."], unmatched: ["rest"] },
  { id: "OE-20", input: "The dragon sleeps beneath the ancient hill.", dir: "toHistorical", expect: "Se draca slǣpan under se eald beorg.", minCov: 100 },

  // Battle, kennings & mythology (21–30)
  { id: "OE-21", input: "Listen! The brave king stands in the mead hall.", dir: "toHistorical", expect: "Hwæt! Se cēne cyning standan on se meduheall.", minCov: 100 },
  { id: "OE-22", input: "Fate goes ever as it must.", dir: "toHistorical", expect: "Wyrd bið ful ārǣd.", minCov: 100 },
  { id: "OE-23", input: "Hold the shield wall against the enemy!", dir: "toHistorical", expect: "Healdan se bordweall wið se fēond!", minCov: 100 },
  { id: "OE-24", input: "With sword and spear we fight for glory and peace.", dir: "toHistorical", expect: "Mid sweord ond spere wē feohtan for wuldor ond frið.", minCov: 100 },
  { id: "OE-25", input: "The ring giver keeps a great treasure.", dir: "toHistorical", expect: "Se bēagġifa healdan ān miċel hord.", minCov: 100 },
  { id: "OE-26", input: "Our ship crosses the whale road.", dir: "toHistorical", expectContains: ["Ūre scip", "se hronrād."], unmatched: ["crosses"] },
  { id: "OE-27", input: "Do not fear death, brave warrior!", dir: "toHistorical", expect: "Ne ondrǣd þū dēað, cēne wīġa!", minCov: 100 },
  { id: "OE-28", input: "Stand fast by the sword!", dir: "toHistorical", expect: "Stand fæste mid þǣm sweorde!", minCov: 100 },
  { id: "OE-29", input: "Long ago a wise poet opened his word hoard.", dir: "toHistorical", expect: "In ġēardagum ān wīs scop openian his wordhord.", minCov: 100 },
  { id: "OE-30", input: "Elves, dwarves, and giants dwell in middle earth.", dir: "toHistorical", expect: "Ælf, dweorg, ond eoten libban on middanġeard.", minCov: 100 },

  // Contractions, stems, casing, punctuation & numbers (31–36)
  { id: "OE-31", input: "I'm brave and you're wise.", dir: "toHistorical", expect: "Iċ eom cēne ond þū eart wīs.", minCov: 100 },
  { id: "OE-32", input: "We won't forget our oath.", dir: "toHistorical", expect: "Wē nyle forġietan ūre āð.", minCov: 100 },
  { id: "OE-33", input: "Wolves and bears walked near the oak trees.", dir: "toHistorical", expect: "Wulf ond bera gangan be se āc trēow.", minCov: 100 },
  { id: "OE-34", input: "KING! SWORD! VICTORY!", dir: "toHistorical", expect: "CYNING! SWEORD! SIĠE!", minCov: 100 },
  { id: "OE-35", input: "Three ships, 7 shields & 100 runes — 1066!\nGood day 🙂", dir: "toHistorical", expect: "Þrīe scip, 7 scield & 100 rūn — 1066!\nGōdne dæġ 🙂", minCov: 100 },
  { id: "OE-36", input: "Good morning, friend.", dir: "toHistorical", opts: { showDiacritics: false }, expect: "Godne morgen, freond.", minCov: 100 },

  // Unknown-word fallback honesty (37–38)
  { id: "OE-37", input: "My smartphone and pizza are here.", dir: "toHistorical", expect: "Mīn smartphone ond pizza sindon hēr.", unmatched: ["smartphone", "pizza"] },
  { id: "OE-38", input: "Quantum algorithms", dir: "toHistorical", expect: "Quantum algorithms", minCov: 0, unmatched: ["Quantum", "algorithms"] },

  // Bidirectional reverse lookup (Old English -> Modern English) (39–42)
  { id: "OE-39", input: "Wes þū hāl, mīn frēond!", dir: "toEnglish", expect: "Be well, my friend!", minCov: 100 },
  { id: "OE-40", input: "Wyrd bið ful ārǣd.", dir: "toEnglish", expect: "Fate goes ever as it must.", minCov: 100 },
  { id: "OE-41", input: "Se cyning ond se wulf", dir: "toEnglish", expect: "The king and the wolf", minCov: 100 },
  { id: "OE-42", input: "Godne daeg, freond! Min nama is Alfred.", dir: "toEnglish", expect: "Good day, friend! My name is Alfred.", unmatched: ["Alfred"] },
];

for (const tc of OE_CASES) {
  const res = oe.translateOldEnglish(tc.input, tc.dir, tc.opts);
  if (tc.expect !== undefined) {
    assert.equal(res.output, tc.expect, `${tc.id} failed:\n  in:  ${tc.input}\n  got: ${res.output}\n  exp: ${tc.expect}`);
  }
  if (tc.expectContains) {
    for (const part of tc.expectContains) {
      assert.ok(res.output.includes(part), `${tc.id}: output "${res.output}" missing "${part}"`);
    }
  }
  if (tc.minCov !== undefined) {
    assert.ok(res.coveragePct >= tc.minCov, `${tc.id}: coverage ${res.coveragePct}% < ${tc.minCov}%`);
  }
  if (tc.unmatched) {
    const actualUnmatched = res.tokens.filter((t) => !t.matched).map((t) => t.source);
    assert.deepEqual(actualUnmatched, tc.unmatched, `${tc.id}: unmatched mismatch`);
  }
}
console.log(`PASS Old English translator: ${OE_CASES.length}/42 sentence & mapping regression cases (${oe.OLD_ENGLISH_STATS.lexiconEntries} lexicon entries, ${oe.OLD_ENGLISH_STATS.phrases} phrases)`);

// ---------------------------------------------------------------------------
// 2. Old Norse: 42 translation / mapping accuracy + Younger Futhark cases
// ---------------------------------------------------------------------------
const ON_CASES = [
  // Greetings & saga phrases (1–10)
  { id: "ON-01", input: "Hello, my friend!", dir: "toHistorical", expect: "Heill, vinr minn!", minCov: 100 },
  { id: "ON-02", input: "Good morning!", dir: "toHistorical", expect: "Góðan morgin!", minCov: 100 },
  { id: "ON-03", input: "Good night, mother.", dir: "toHistorical", expect: "Góða nótt, móðir.", minCov: 100 },
  { id: "ON-04", input: "Thank you, jarl.", dir: "toHistorical", expect: "Þakka þér, jarl.", minCov: 100 },
  { id: "ON-05", input: "How are you today?", dir: "toHistorical", expect: "Hversu hefir þú í dag?", minCov: 100 },
  { id: "ON-06", input: "My name is Ragnar.", dir: "toHistorical", expect: "Ek heiti Ragnar.", unmatched: ["Ragnar"] },
  { id: "ON-07", input: "What is your name?", dir: "toHistorical", expect: "Hvat heitir þú?", minCov: 100 },
  { id: "ON-08", input: "I love you forever.", dir: "toHistorical", expect: "Ek elska þik ævinliga.", minCov: 100 },
  { id: "ON-09", input: "Hail and well met! Welcome to the hall.", dir: "toHistorical", expect: "Heill ok sæll! Velkominn til hallar.", minCov: 100 },
  { id: "ON-10", input: "Cheers! Drink mead and ale.", dir: "toHistorical", expect: "Skál! Drekka mjǫðr ok ǫl.", minCov: 100 },

  // Nature, sea & winter (11–20)
  { id: "ON-11", input: "Winter is coming across the sea.", dir: "toHistorical", expect: "Vetr kemr yfir haf.", minCov: 100 },
  { id: "ON-12", input: "Cold snow, ice, and frost in the north.", dir: "toHistorical", expect: "Kaldr snær, íss, ok frost í norðri.", minCov: 100 },
  { id: "ON-13", input: "The wolf and the raven run through the dark forest.", dir: "toHistorical", expect: "Inn úlfr ok inn hrafn hlaupa gegnum inn myrkr skógr.", minCov: 100 },
  { id: "ON-14", input: "The bear and the eagle watch from the high mountain.", dir: "toHistorical", expect: "Inn bjǫrn ok inn ǫrn vaka af inn hár fjall.", minCov: 100 },
  { id: "ON-15", input: "Fire and flame burn bright at night.", dir: "toHistorical", expect: "Eldr ok logi brenna bjartr at nótt.", minCov: 100 },
  { id: "ON-16", input: "Sun, moon, and stars shine in the sky.", dir: "toHistorical", expect: "Sól, máni, ok stjarna skína í inn himinn.", minCov: 100 },
  { id: "ON-17", input: "Our longship sails over the cold fjord.", dir: "toHistorical", expect: "Várr langskip sigla yfir inn kaldr fjǫrðr.", minCov: 100 },
  { id: "ON-18", input: "Gold, silver, and iron lie under stone.", dir: "toHistorical", expectContains: ["Gull, silfr, ok járn", "undir steinn."], unmatched: ["lie"] },
  { id: "ON-19", input: "The dragon and serpent dwell beneath the ocean.", dir: "toHistorical", expect: "Inn dreki ok ormr lifa undir inn haf.", minCov: 100 },
  { id: "ON-20", input: "Wind and storm strike the oak tree.", dir: "toHistorical", expect: "Vindr ok stormr slá inn eik tré.", minCov: 100 },

  // Battle, Viking Age & Norse mythology (21–30)
  { id: "ON-21", input: "Victory or death! To Valhalla!", dir: "toHistorical", expect: "Sigr eða dauði! Til Valhallar!", minCov: 100 },
  { id: "ON-22", input: "By Odin and by Thor we stand fast.", dir: "toHistorical", expect: "Við Óðin ok við Þór vér stǫnd fast.", minCov: 100 },
  { id: "ON-23", input: "Odin and Thor watch over Midgard beneath the world tree.", dir: "toHistorical", expect: "Óðinn ok Þórr vaka yfir Miðgarðr undir inn Yggdrasill.", minCov: 100 },
  { id: "ON-24", input: "The shield maiden holds the shield wall.", dir: "toHistorical", expect: "Inn skjaldmær halda inn skjaldborg.", minCov: 100 },
  { id: "ON-25", input: "The sea king fights with sword, axe, and spear.", dir: "toHistorical", expect: "Inn sækonungr berjask með sverð, øx, ok spjót.", minCov: 100 },
  { id: "ON-26", input: "Fear not the twilight of the gods.", dir: "toHistorical", expect: "Óttask eigi inn Ragnarǫk.", minCov: 100 },
  { id: "ON-27", input: "A wise skald sings a saga in the hall.", dir: "toHistorical", expect: "Einn víss skáld syngja einn saga í hǫllu.", minCov: 100 },
  { id: "ON-28", input: "Valkyries ride from Asgard to battle.", dir: "toHistorical", expect: "Valkyrja ríða af Ásgarðr til orrusta.", minCov: 100 },
  { id: "ON-29", input: "Loki and Freyja know ancient runes and magic.", dir: "toHistorical", expect: "Loki ok Freyja vita gamall rún ok seiðr.", minCov: 100 },
  { id: "ON-30", input: "Brave berserkers swear an oath of honor and peace.", dir: "toHistorical", expect: "Hraustr berserkr sverja einn eiðr af sæmð ok friðr.", minCov: 100 },

  // Contractions, stems, casing, punctuation & numbers (31–35)
  { id: "ON-31", input: "I'm a viking and we're free.", dir: "toHistorical", expect: "Ek em einn víkingr ok vér erum frjáls.", minCov: 100 },
  { id: "ON-32", input: "They won't forget the oath.", dir: "toHistorical", expect: "Þeir mun eigi gleyma inn eiðr.", minCov: 100 },
  { id: "ON-33", input: "Wolves and ships crossed the sea.", dir: "toHistorical", expectContains: ["Úlfr ok skip", "inn sær."], unmatched: ["crossed"] },
  { id: "ON-34", input: "VIKING! SWORD! VICTORY!", dir: "toHistorical", expect: "VÍKINGR! SVERÐ! SIGR!", minCov: 100 },
  { id: "ON-35", input: "Three ships, 9 runes & 100 shields — 793!\nCheers ⚔️", dir: "toHistorical", expect: "Þrír skip, 9 rún & 100 skjǫldr — 793!\nSkál ⚔️", minCov: 100 },

  // Unknown-word fallback honesty (36–37)
  { id: "ON-36", input: "My spaceship and espresso are ready.", dir: "toHistorical", expectContains: ["Minn spaceship ok espresso eru ready."], unmatched: ["spaceship", "espresso", "ready"] },
  { id: "ON-37", input: "Blockchain telemetry", dir: "toHistorical", expect: "Blockchain telemetry", minCov: 0, unmatched: ["Blockchain", "telemetry"] },

  // Bidirectional reverse lookup (Old Norse -> Modern English) (38–42)
  { id: "ON-38", input: "Heill ok sæll, vinr minn!", dir: "toEnglish", expect: "Hail and well met, my friend!", minCov: 100 },
  { id: "ON-39", input: "Til Valhallar!", dir: "toEnglish", expect: "To valhalla!", minCov: 100 },
  { id: "ON-40", input: "Vetr kemr yfir haf.", dir: "toEnglish", expect: "Winter is coming across the sea.", minCov: 100 },
  { id: "ON-41", input: "Úlfr ok hrafn í skógr", dir: "toEnglish", expect: "Wolf and raven in forest", minCov: 100 },
  { id: "ON-42", input: "Thorr ok Odinn i Valholl", dir: "toEnglish", expect: "Thor and Odin in Valhalla", minCov: 100 },
];

for (const tc of ON_CASES) {
  const res = on.translateOldNorse(tc.input, tc.dir);
  if (tc.expect !== undefined) {
    assert.equal(res.output, tc.expect, `${tc.id} failed:\n  in:  ${tc.input}\n  got: ${res.output}\n  exp: ${tc.expect}`);
  }
  if (tc.expectContains) {
    for (const part of tc.expectContains) {
      assert.ok(res.output.includes(part), `${tc.id}: output "${res.output}" missing "${part}"`);
    }
  }
  if (tc.minCov !== undefined) {
    assert.ok(res.coveragePct >= tc.minCov, `${tc.id}: coverage ${res.coveragePct}% < ${tc.minCov}%`);
  }
  if (tc.unmatched) {
    const actualUnmatched = res.tokens.filter((t) => !t.matched).map((t) => t.source);
    assert.deepEqual(actualUnmatched, tc.unmatched, `${tc.id}: unmatched mismatch`);
  }
}

// Younger Futhark phonetic runic conversion assertions
assert.equal(on.toYoungerFuthark("Valhǫll"), "ᚢᛅᛚᚼᚢᛚ");
assert.equal(on.toYoungerFuthark("Þórr"), "ᚦᚢᚱ");
assert.equal(on.toYoungerFuthark("úlfr"), "ᚢᛚᚠᛦ");
assert.equal(on.toYoungerFuthark("sigr ok friðr"), "ᛋᛁᚴᛦ ᛫ ᚢᚴ ᛫ ᚠᚱᛁᚦᛦ");
assert.equal(on.YOUNGER_FUTHARK_TABLE.length, 16);
console.log(`PASS Old Norse translator: ${ON_CASES.length}/42 sentence & mapping regression cases + 16-rune Younger Futhark (${on.OLD_NORSE_STATS.lexiconEntries} lexicon entries, ${on.OLD_NORSE_STATS.phrases} phrases)`);

// ---------------------------------------------------------------------------
// 3. SSR Metadata, JSON-LD, Honesty Disclosure, Sitemap, llms.txt, Links
// ---------------------------------------------------------------------------
const read = (p) => readFileSync(p, "utf8");
const sitemapEntries = load("src/app/sitemap.ts").default();
const sitemapPaths = sitemapEntries.map((e) => new URL(e.url).pathname);
const adPublicPaths = new Set(JSON.parse(read("src/data/adPublicPaths.json")));
const llmsTxt = read("public/llms.txt");
const { umamiDirectEvent } = load("src/lib/track.ts");

const PAGES = [
  {
    path: "/old-english-translator",
    file: "src/app/old-english-translator/page.tsx",
    h1: "Old English Translator",
    events: ["old_english_translator_use", "old_english_translator_download"],
    disclosureRe: /lexicon|Bosworth-Toller/i,
    sibling: "/old-norse-translator",
  },
  {
    path: "/old-norse-translator",
    file: "src/app/old-norse-translator/page.tsx",
    h1: "Old Norse Translator",
    events: ["old_norse_translator_use", "old_norse_translator_download"],
    disclosureRe: /lexicon|Zoëga|Younger Futhark/i,
    sibling: "/old-english-translator",
  },
];

for (const p of PAGES) {
  const mod = load(p.file);
  const title = mod.metadata.title.absolute;
  const desc = mod.metadata.description;
  assert.equal(title, p.path.includes("english") ? "Old English Translator: Anglo-Saxon Lexicon & Pronunciation" : "Old Norse Translator: Viking Lexicon & Younger Futhark");
  assert.match(desc, /^Free /);
  assert.match(llmsTxt.split("\n").find(line => line.includes("randomtopics.app" + p.path)), /Free, no signup/);
  assert.ok(title.length > 0 && title.length <= 60, `${p.path}: title length ${title.length} > 60: ${title}`);
  assert.ok(desc.length >= 135 && desc.length <= 155, `${p.path}: desc length ${desc.length} not in 135..155: ${desc}`);
  assert.equal(mod.metadata.alternates.canonical, p.path);
  assert.equal(mod.metadata.robots.index, true);
  assert.equal(mod.metadata.robots.follow, true);

  const html = render(mod.default());
  const h1 = html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]?.replace(/<[^>]*>/g, "") ?? "";
  assert.equal(h1, p.h1, `${p.path}: unexpected H1 "${h1}"`);
  const language = p.h1.replace(" Translator", "");
  assert.ok(html.includes(`Free, no sign-up. Type an English sentence and get an ${language} draft written by AI, then checked word by word against our dictionary. Drafts can contain grammar mistakes, so have a specialist check anything you plan to engrave or tattoo.`));
  assert.match(llmsTxt.split("\n").find(line => line.includes("randomtopics.app" + p.path)), /shows which words.*dictionary/);
  const toolHtml = html.match(/<section id="tool".*?<\/section>/s)?.[0];
  assert.ok(toolHtml);
  assert.doesNotMatch(read(p.file) + toolHtml, /zero[- ]AI|browser-local|matched[ (]*\d+%/i);
  assert.match(toolHtml, /lg:grid-cols-2/);
  assert.ok(toolHtml.includes("3 of 3 words found in our dictionary"));
  assert.ok(toolHtml.includes("lg:row-start-2"));
  assert.ok(toolHtml.includes("lg:row-span-2"));
  assert.match(toolHtml, /<textarea.*?Translate<.*?translation-output.*?Quick|<textarea.*?Translate<.*?translation-output.*?Greeting/s);
  assert.match(html, /Iċ eom cyning|Ek em konungr/);
  assert.match(html, p.disclosureRe, `${p.path}: missing linguistic honesty disclosure`);
  assert.ok(!/AggregateRating/i.test(html), `${p.path}: AggregateRating forbidden`);
  assert.ok(!/adsterra|popunder/i.test(html), `${p.path}: Adsterra/Popunder forbidden`);
  assert.ok(html.includes("mv-content"), `${p.path}: missing Mediavine mv-content`);

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = schemas.find((s) => s["@type"] === "FAQPage");
  assert.ok(faq && faq.mainEntity.length >= 6, `${p.path}: expected >= 6 FAQ items`);
  const webApp = schemas.find((s) => s["@type"] === "WebApplication");
  assert.equal(webApp?.url, `https://randomtopics.app${p.path}`);

  // Sitemap, adPublicPaths, llms.txt, Umami events
  assert.equal(sitemapPaths.filter((x) => x === p.path).length, 1, `${p.path}: sitemap count != 1`);
  assert.ok(adPublicPaths.has(p.path), `${p.path}: missing in adPublicPaths.json`);
  assert.ok(llmsTxt.includes(`https://randomtopics.app${p.path}`), `${p.path}: missing in public/llms.txt`);
  for (const ev of [...p.events, "old_translator_success", "old_translator_fallback"]) assert.ok(umamiDirectEvent(ev), `Missing Umami direct event ${ev}`);

  // Reciprocal SSR links with sibling + 3 uncooled hubs
  assert.ok(html.includes(`href="${p.sibling}"`), `${p.path}: missing sibling link ${p.sibling}`);
  for (const hub of ["/viking-name-generator", "/fantasy-name-generator", "/writing"]) {
    assert.ok(html.includes(`href="${hub}"`), `${p.path}: missing hub link ${hub}`);
    const hubHtml = render(load(`src/app${hub}/page.tsx`).default());
    assert.ok(hubHtml.includes(`href="${p.path}"`), `${hub}: missing reciprocal SSR link to ${p.path}`);
  }
  console.log(`PASS ${p.path}: title=${title.length}/60, desc=${desc.length}/155, H1, FAQ×${faq.mainEntity.length}, sitemap, llms.txt, adPublicPaths & 3+1 reciprocal SSR links`);
}

// ---------------------------------------------------------------------------
// 4. Interactive happy-dom tests (typing, swap, char bar, copy, share, PNG)
// ---------------------------------------------------------------------------
for (const variant of ["old-english", "old-norse"]) {
  const path = variant === "old-english" ? "/old-english-translator" : "/old-norse-translator";
  const window = new Window({ url: `https://randomtopics.app${path}?text=Good+morning+king&dir=forward` });
  Object.assign(globalThis, {
    window,
    self: window,
    document: window.document,
    location: window.location,
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
    IS_REACT_ACT_ENVIRONMENT: true,
  });

  const direct = [];
  window.umami = { track: (name, data) => direct.push({ name, data }) };
  load("src/lib/track.ts").track("old_translator_success", { language: variant, confidence: "high", cached: false });
  const success = direct.find(event => event.name === "old_translator_success");
  assert.equal(success.data.language, variant);
  assert.equal(success.data.confidence, "high");
  assert.equal(success.data.cached, false);
  assert.ok(!JSON.stringify(direct).includes("morning"));
  const originalFetch = globalThis.fetch;
  const pending = [];
  globalThis.fetch = () => new Promise(resolve => pending.push(value => resolve(Response.json(value))));
  const drawn = [];
  window.HTMLCanvasElement.prototype.getContext = () => ({
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    measureText: (t) => ({ width: t.length * 16 }),
    fillText: (...args) => drawn.push(args),
  });
  window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,AA==";

  let copied = "";
  const events = [];
  const Tool = load("src/components/generators/HistoricalTranslator.tsx", {
    "@/lib/clipboard": { copyText: async (t) => { copied = t; return true; } },
    "@/lib/track": { track: (name, props) => events.push([name, props]) },
  }).default;

  const { createRoot } = await import("react-dom/client");
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);

  await act(async () => {
    root.render(createElement(Tool, { variant }));
  });
  await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve())));

  const outEl = container.querySelector('[data-testid="translation-output"]');
  assert.ok(outEl, `${variant}: missing output element`);
  if (variant === "old-english") {
    assert.equal(outEl.textContent, "Gōdne morgen cyning");
  } else {
    assert.equal(outEl.textContent, "Góðan morgin konungr");
    assert.ok(container.querySelector('[data-testid="runic-output"]')?.textContent?.length > 0, "old-norse: missing Younger Futhark output");
  }

  const field = container.querySelector("textarea");
  async function type(value) {
    await act(async () => {
      Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set.call(field, value);
      field.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  }
  for (const [language, english, sentence] of failures.filter(([lang]) => lang === variant)) {
    await type(english);
    assert.equal(outEl.textContent, sentence);
    assert.doesNotMatch(container.textContent, /\d+%\s*matched|matched[ (]*\d+%/i);
    assert.match(container.textContent, /Word-by-word lookup, not a correct sentence\./);
    const { checkDraft } = load("src/lib/oldTranslator/model.ts");
    const words = sentence.split(" ").map(surface => ({
      surface, lemma: surface, gloss: surface, pos: /sofa|halda|healdan/.test(surface) ? "verb" : "noun",
      form: "nominative singular",
    }));
    assert.equal(checkDraft(language, english, { sentence, words, confidence: "high", notes: [] }).confidence, "low");
  }
  await type("Good morning king");

  // Click Copy translation
  const clickBtn = async (label) => {
    const btn = [...container.querySelectorAll("button")].find((b) => b.textContent.trim() === label);
    assert.ok(btn, `${variant}: missing button "${label}"`);
    await act(async () => { btn.click(); });
  };
  await clickBtn("Copy translation");
  assert.ok(copied.includes(outEl.textContent), `${variant}: copy did not copy output`);

  // Click Share link
  await clickBtn("Share link");
  assert.equal(new URLSearchParams(new URL(copied).hash.slice(1)).get("text"), "Good morning king");

  // Click Download PNG card
  await clickBtn("Download PNG card");
  assert.ok(drawn.length >= 4, `${variant}: Canvas PNG card did not draw`);

  assert.ok(drawn.some(([line]) => line === "Have an expert check this before engraving or tattooing."));
  assert.ok(drawn.some(([line]) => line === "Word-by-word, not a correct sentence"));
  assert.ok(drawn.every(([, , y]) => y < 675 - 42), "PNG text must fit inside the inner frame");
  assert.equal(pending.length, 0, "link restore and edits must stay local");
  await clickBtn("Translate");
  assert.match(container.textContent, /Translating…/);
  await type("a new phrase");
  await act(async () => {
    field.dispatchEvent(new window.KeyboardEvent("keydown", { bubbles: true, key: "Enter", metaKey: true }));
  });
  assert.equal(pending.length, 2);
  const response = {
    sentence: "Nýtt", confidence: "low", cached: true,
    words: [{ surface: "Nýtt", lemma: "nýr", pos: "adjective", form: "neuter", gloss: "new", approximate: true }],
  };
  await act(async () => pending[1](response));
  await act(async () => pending[0]({ ...response, sentence: "stale" }));
  assert.equal(outEl.textContent, "Nýtt");
  assert.match(container.textContent, /0 of 1 words found in our dictionary/);
  assert.match(container.textContent, /Sentence confidence: Low/);
  assert.ok(container.textContent.includes("Low means at least one word or form could not be checked. Ask a specialist before using this sentence."));
  const panel = outEl.parentElement;
  const info = outEl.nextElementSibling;
  assert.match(info.textContent, /Sentence confidence: Low/);
  assert.match(info.textContent, /0 of 1 words/);
  assert.ok(info.querySelector(".text-amber-200"));
  assert.ok(panel.textContent.indexOf("Sentence confidence") < panel.textContent.indexOf("Copy translation"));
  assert.ok(!panel.querySelector(".overflow-x-auto"));
  const table = panel.querySelector("table");
  assert.deepEqual([...table.rows[0].cells].slice(1).map(cell => cell.textContent), ["English", "Lemma", "Part of speech", "Form"]);
  assert.match(table.className, /table-fixed/);
  assert.match(table.rows[1].className, /sm:table-row/);
  assert.equal(table.rows[1].cells[1].textContent, "new");
  const directions = container.querySelector('[aria-label="Translation direction"]');
  assert.equal(directions.querySelectorAll("button").length, 3);
  for (const button of directions.querySelectorAll("button")) assert.match(button.className, /min-h-10/);
  assert.match(directions.querySelector('[aria-label^="Swap"] span:last-child').className, /hidden sm:inline/);
  assert.match(container.textContent, /approximate/);
  drawn.length = 0;
  await clickBtn("Download PNG card");
  assert.ok(drawn.some(([line]) => line.includes("Have an expert check")));
  assert.ok(!drawn.some(([line]) => line.includes("not a correct sentence")));
  assert.ok(events.some(([name, props]) => name === "old_translator_success" && props.language === variant && props.cached && props.confidence === "low"));
  await clickBtn("Word by word");
  await type("Good morning king");
  for (const reason of ["daily_limit", "ip_limit", "model", "missing_key", "database"]) {
    await clickBtn("Translate");
    await act(async () => pending.at(-1)({ fallback: true, reason }));
    assert.match(container.textContent, /Word-by-word lookup, not a correct sentence/);
    assert.ok(outEl.textContent);
    if (reason.endsWith("_limit")) {
      assert.match(container.textContent, /Free sentence translations are used up for today. They reset at midnight UTC./);
      const buttons = [...container.querySelectorAll("button")].map(b => b.textContent);
      assert.ok(buttons.includes("Word by word"));
      assert.ok(!buttons.some(label => /buy|upgrade|checkout/i.test(label)), "no paid plan on these tools");
    }
    assert.ok(events.some(([name, props]) => name === "old_translator_fallback" && props.reason === reason));
  }
  assert.ok(!JSON.stringify(events).includes("a new phrase"));
  const count = pending.length;
  // Click Swap and verify reverse direction works
  await clickBtn("⇄ Swap");
  assert.ok(container.querySelector('[data-testid="translation-output"]').textContent.toLowerCase().includes("good morning king"), `${variant}: swap round-trip failed`);

  assert.equal(pending.length, count);
  globalThis.fetch = originalFetch;
  // Ensure analytics never leak user input text
  assert.ok(!JSON.stringify(events).includes("Good morning king"), `${variant}: leaked user input to analytics`);

  await act(async () => root.unmount());
  await window.happyDOM.close();
}
console.log("PASS happy-dom: 4 legacy failures, local URL restore, submit/race, fallback, free limits, runes, copy, share, PNG, swap, privacy");

// ---------------------------------------------------------------------------
// 5. Strict Cooldown & Mediavine Guardrails
// ---------------------------------------------------------------------------
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag must stay intact");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

const FORBIDDEN_PREFIXES = [
  "src/app/word-of-the-year-generator/",
  "src/app/will-you-be-my-valentine/",
  "src/app/super-bowl-bingo/",
  "src/app/super-bowl-squares/",
  "src/app/my-9-games/",
  "src/app/games-that-shaped-me/",
  "src/app/hieroglyphics-translator/",
  "src/app/wingding-translator/",
  "src/app/march-madness-bracket-generator/",
  "src/app/oscar-ballot/",
  "src/app/superhero-character-builder/",
  "src/app/new-year-trivia-generator/",
  "src/app/2027-prediction-generator/",
  "src/app/2027-bingo-card/",
  "src/app/page.tsx",
];
try {
  const diffFiles = execSync("git diff --name-only origin/main", { encoding: "utf8" }).split("\n").filter(Boolean);
  for (const df of diffFiles) {
    for (const forbidden of FORBIDDEN_PREFIXES) {
      assert.ok(!df.startsWith(forbidden), `Cooldown/protected path modified: ${df}`);
    }
  }
} catch (err) {
  if (!String(err.message).includes("unknown revision")) throw err;
}
console.log("PASS cooldown isolation & Mediavine guardrails");

await import("./old-translator-api-regression.mjs");
await import("./old-translator-pg-regression.mjs");
await import("./old-translator-eval-regression.mjs");
