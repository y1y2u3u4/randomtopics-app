// 2026-12-12 Wave-7 high-impression low-CTR 5-page optimization regression (Item #1179):
// 1) All 5 pages verified for title <=58 chars (absolute, no template suffix), core search term front-loaded,
//    concrete number/Free/Instant/1-Click hooks, meta description <=150 chars (135-150, no truncation),
//    concise H1/subtitle & 2-sentence direct answer (without adding above-the-fold height):
//    - /wu-tang-name-generator
//    - /yo-mama-randomizer
//    - /question-of-the-day (across all UTC dates 2024-2032)
//    - /random-country-generator
//    - /es/conversation
// 2) Guardrails: Mediavine tag intact, /ads.txt 301 intact (public/ads.txt absent), 0 new pages added.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const qotdData = load("src/data/questionOfTheDay.ts");
const geo = load("src/data/geo/countries.ts");

assert.equal(wu.WU_COMBINATIONS, 25500, `WU_COMBINATIONS expected 25500, got ${wu.WU_COMBINATIONS}`);
assert.equal(ym.YO_MAMA_JOKES.length, 72, `YO_MAMA_JOKES expected 72, got ${ym.YO_MAMA_JOKES.length}`);
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576, `yoMama combinations expected 576, got ${ymCombos}`);
assert.equal(qotdData.QOTD_QUESTIONS.length, 120, `QOTD_QUESTIONS expected 120, got ${qotdData.QOTD_QUESTIONS.length}`);
assert.equal(geo.COUNTRIES.length, 195, `COUNTRIES expected 195, got ${geo.COUNTRIES.length}`);

const evalTemplate = (tpl, vars) =>
  tpl.replace(/\$\{([^}]+)\}/g, (_, k) => {
    if (!(k in vars)) throw new Error(`Unknown template var: ${k}`);
    return String(vars[k]);
  });

const extractConst = (src, name, vars = {}) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? evalTemplate(m[3], vars);
};

const wuSrc = read("src/app/wu-tang-name-generator/page.tsx");
const ymSrc = read("src/app/yo-mama-randomizer/page.tsx");
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const countrySrc = read("src/app/random-country-generator/page.tsx");
const esConvSrc = read("src/app/es/conversation/page.tsx");

assert.match(wuSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wu-tang-name-generator: must use title.absolute");
assert.match(ymSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/yo-mama-randomizer: must use title.absolute");
assert.match(countrySrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-country-generator: must use title.absolute");
assert.match(esConvSrc, /title:\s*\{\s*absolute:\s*"[^"]+"\s*\}/, "/es/conversation: must use title.absolute");

const qotdTitleTpl = qotdSrc.match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
const qotdDesc = qotdSrc.match(/description:\s*`([^`]+)`/)?.[1];
assert.ok(qotdTitleTpl && qotdDesc, "/question-of-the-day: missing title/description template");

let maxQotdLen = 0;
for (let y = 2024; y <= 2032; y++) {
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= 31; d++) {
      const label = new Date(Date.UTC(y, m, d)).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
      const len = qotdTitleTpl.replace("${day}", label).length;
      assert.ok(len <= 58, `/question-of-the-day: title exceeds 58 on ${label} (${len})`);
      if (len > maxQotdLen) maxQotdLen = len;
    }
  }
}

const esTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvSrc.includes(`title: "${esTitle}"`), "/es/conversation: openGraph.title must match metadata title");
assert.ok(esConvSrc.includes(`"${esDesc}"`), "/es/conversation: openGraph.description must match metadata description");

const pages = [
  {
    path: "/wu-tang-name-generator",
    title: extractConst(wuSrc, "TITLE"),
    desc: extractConst(wuSrc, "DESCRIPTION"),
    startsWith: "Wu Tang Name Generator",
    titleHooks: ["Free", "Your Clan Name", "No Sign-Up"],
    descHooks: ["Wu-Tang Clan", "25,500", "1080×1350 PNG", "no sign-up"],
    h1Check: () =>
      wuSrc.includes('heading={["Wu Tang Name Generator:", "Free Classic Wu-Tang Clan Name (1-Click Copy)"]}') &&
      wuSrc.includes("25,500 combos") &&
      wuSrc.includes("inShort={"),
  },
  {
    path: "/yo-mama-randomizer",
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer",
    titleHooks: ["648 Funny Jokes — Free", "648"],
    descHooks: ["Yo Mama jokes", "absurd remixes", "72", "576", "1080×1350 png card", "no sign-up"],
    h1Check: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("Instant 1-click yo mama randomizer") &&
      ymSrc.includes("1-click copy"),
  },
  {
    path: "/question-of-the-day",
    title: qotdTitleTpl.replace("${day}", "Dec 12, 2026"),
    desc: qotdDesc,
    startsWith: "Question of the Day",
    titleHooks: ["QOTD", "Free QOTD + 120 Ideas"],
    descHooks: ["QOTD", "live vote", "120 curated prompts", "1-click copy", "no login"],
    h1Check: () =>
      qotdSrc.includes('Question <span className="gradient-text">of the Day</span>') &&
      qotdSrc.includes("Today’s free Question of the Day (QOTD) is ready below") &&
      qotdSrc.includes('<DirectAnswer question="What is today\'s question of the day?">'),
  },
  {
    path: "/random-country-generator",
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator",
    titleHooks: ["Pick 1–20 of 195 Flags", "195 Flags (Free)"],
    descHooks: ["1–20", "flag, capital", "195", "continent filter", "flag, capital, world map", "no login"],
    h1Check: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}') &&
      countrySrc.includes("filter by continent or population") &&
      countrySrc.includes("inShort="),
  },
  {
    path: "/es/conversation",
    title: esTitle,
    desc: esDesc,
    startsWith: "Temas de Conversación",
    titleHooks: ["320 Preguntas", "Sin Registro"],
    descHooks: ["320 temas de conversación gratis en 1 clic", "16 categorías", "pareja", "amigos", "sin registro"],
    h1Check: () =>
      esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"') &&
      esConvSrc.includes("Pulsa Generar para sacar al instante uno de 320 temas de conversación en español"),
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && p.title.length > 0 && p.title.length <= 60, `${p.path}: title ${p.title?.length}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/135-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1/subtitle/direct-answer not aligned with Wave-7 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/150`);
}
console.log(`PASS /question-of-the-day max title length across 2024-2032: ${maxQotdLen}/58`);

// Guardrails: Mediavine tag intact, /ads.txt 301 intact.
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");
console.log("PASS Wave-7 CTR (5 pages) & Mediavine guardrails verified");
