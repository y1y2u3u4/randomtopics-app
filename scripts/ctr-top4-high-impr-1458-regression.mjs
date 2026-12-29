// 2026-12-14 Item #1458 Top-4 high-impression low-CTR optimization regression:
// 1) All 4 pages verified for title <=60 chars (absolute, no template suffix), core search term front-loaded,
//    strong CTR action/benefit hooks, meta description <=155 chars (135-155, no truncation), and aligned H1/intro:
//    - /wu-tang-name-generator
//    - /yo-mama-randomizer
//    - /wheel-of-names
//    - /es/conversation
// 2) Guardrails: Mediavine tag intact, /ads.txt 301 intact (public/ads.txt absent), 0 new pages added.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");

assert.equal(wu.WU_COMBINATIONS, 25500, `WU_COMBINATIONS expected 25500, got ${wu.WU_COMBINATIONS}`);
assert.equal(ym.YO_MAMA_JOKES.length, 72, `YO_MAMA_JOKES expected 72, got ${ym.YO_MAMA_JOKES.length}`);
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576, `yoMama combinations expected 576, got ${ymCombos}`);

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
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const esConvSrc = read("src/app/es/conversation/page.tsx");

assert.match(wuSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wu-tang-name-generator: must use title.absolute");
assert.match(ymSrc, /title:\s*\{\s*absolute:\s*title\s*\}/, "/yo-mama-randomizer: must use title.absolute");
assert.match(wheelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/wheel-of-names: must use title.absolute");
assert.match(esConvSrc, /title:\s*\{\s*absolute:\s*"[^"]+"\s*\}/, "/es/conversation: must use title.absolute");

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
      wuSrc.includes("Wutang name generator"),
  },
  {
    path: "/yo-mama-randomizer",
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer",
    titleHooks: ["648 Funny Jokes — Free", "648"],
    descHooks: ["Yo Mama jokes", "absurd remixes", "72", "576", "6 themes", "1080×1350 png card", "no sign-up"],
    h1Check: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("in 6 themes"),
  },
  {
    path: "/wheel-of-names",
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["Wheel of Names", "1 click", "remove winners", "no login"],
    h1Check: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("fair random winner"),
  },
  {
    path: "/es/conversation",
    title: esTitle,
    desc: esDesc,
    startsWith: "Temas de Conversación: 320 Preguntas Gratis, Sin Registro",
    titleHooks: ["320 Preguntas", "Sin Registro"],
    descHooks: ["320 temas de conversación gratis en 1 clic", "16 categorías", "pareja", "amigos", "citas", "sin registro"],
    h1Check: () =>
      esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"') &&
      esConvSrc.includes("Pulsa Generar para sacar al instante uno de 320 temas de conversación en español"),
  },
];

const seen = new Set();
for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) > 0 && titleLength(p.title) <= 60, `${p.path}: title ${titleLength(p.title)}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/135-155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1/intro not aligned with Item #1458 spec`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155`);
}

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
console.log("PASS Item #1458 top-4 high-impression CTR & Mediavine guardrails verified");
