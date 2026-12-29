// 2026-12-17 Item #1673 Mediavine Wave-9 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR cash-cow pages verified for exact front-loaded primary query,
//    tight absolute Title (50-58 chars, Free/Gratis + No Login/No Signup/Sin Registro + count/hook,
//    no double brand suffix), tight Meta Description (135-148 chars), aligned H1 & concise
//    above-the-fold hook copy, synchronized visible FAQ + FAQPage JSON-LD, and fresh date (2026-12-17):
//    - /wheel-of-names (wheel of names, 200 names)
//    - /es/conversation (temas de conversacion / temas de conversación, 320 ES questions)
//    - /charades (charades generator, 621 words, 13 categories)
//    - /es/generador-de-palabras-aleatorias (palabras aleatorias, 1172 ES words)
// 2) Guardrails: 0 new pages/routes, Mediavine tag + 3-piece + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, 100% native <a href>, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const charades = load("src/data/charades.ts");
const charadesCount = charades.CHARADES_WORDS.length;
const charadesCats = charades.CHARADES_CATEGORIES.length;
assert.equal(charadesCount, 621, `CHARADES_WORDS.length expected 621, got ${charadesCount}`);
assert.equal(charadesCats, 13, `CHARADES_CATEGORIES.length expected 13, got ${charadesCats}`);

const { WORDS } = load("src/lib/generators/words.ts");
const esWordsCount = WORDS.es.length;
assert.equal(esWordsCount, 1172, `WORDS.es.length expected 1172, got ${esWordsCount}`);

const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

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

const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const esConvSrc = read("src/app/es/conversation/page.tsx");
const charadesSrc = read("src/app/charades/page.tsx");
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// Shared GeneratorPageShell Mediavine + CLS + FaqSchema guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema items={faq} />"), "GeneratorPageShell missing <FaqSchema items={faq} />");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation: openGraph.title must match metadata title");
assert.ok(
  esConvSrc.split(`"${esConvDesc}"`).length - 1 >= 3,
  "/es/conversation: metadata, openGraph, and WebApplication description must stay synced",
);

const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

const pages = [
  {
    path: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    src: wheelSrc,
    usesShell: true,
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names:",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["spin this free wheel of names random name picker", "1 click", "set weights", "remove winners", "csv", "no login"],
    extraCheck: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("compactHeroOnMobile") &&
      wheelSrc.includes("Is this Wheel of Names spinner free with no login or signup?") &&
      wheelSrc.includes('updated="2026-12-21"') &&
      wheelSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"),
  },
  {
    path: "/es/conversation",
    file: "src/app/es/conversation/page.tsx",
    src: esConvSrc,
    usesShell: false,
    title: esConvTitle,
    desc: esConvDesc,
    startsWith: "Temas de Conversación",
    titleHooks: ["320 Preguntas", "Sin Registro"],
    descHooks: ["320 temas de conversación gratis en 1 clic", "tarjeta png 1080×1350", "16 categorías", "pareja", "amigos", "whatsapp", "sin registro"],
    extraCheck: () =>
      esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"') &&
      esConvSrc.includes("compactMobileHero") &&
      esConvSrc.includes("<FaqSchema") &&
      esConvSrc.split("¿Este generador de temas de conversación es gratis y sin registro?").length - 1 >= 2 &&
      esConvSrc.includes('dateModified: "2026-12-21"') &&
      esConvSrc.includes('canonical: "/es/conversation"') &&
      esConvSrc.includes('languages: hreflangAlternates("/conversation")'),
  },
  {
    path: "/charades",
    file: "src/app/charades/page.tsx",
    src: charadesSrc,
    usesShell: false,
    title: charadesTitle,
    desc: charadesDesc,
    startsWith: "Charades Generator:",
    titleHooks: ["Free", `${charadesCount} Free Words`, "Printable"],
    descHooks: ["free charades generator", "actable words", `${charadesCount} actable words`, `${charadesCats} categories`, "kids & adults", "hide-word timer", "printable cards", "no login"],
    extraCheck: () =>
      charadesSrc.includes('Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words') &&
      charadesSrc.includes("<FaqSchema") &&
      charadesSrc.includes("Is this charades word generator free with no signup or app download?") &&
      charadesSrc.includes('updated="2026-12-21"') &&
      charadesSrc.includes('dateModified: "2026-12-21"') &&
      charadesSrc.includes('alternates: { canonical: "/charades", languages: hreflangAlternates("/charades") }'),
  },
  {
    path: "/es/generador-de-palabras-aleatorias",
    file: "src/app/es/generador-de-palabras-aleatorias/page.tsx",
    src: esWordsSrc,
    usesShell: true,
    title: extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": esWordsCount }),
    desc: extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": esWordsCount }),
    startsWith: "Palabras Aleatorias:",
    titleHooks: ["Gratis", "Juegos y Escribir", String(esWordsCount)],
    descHooks: ["genera y copia 1–50 palabras aleatorias", "1–50", String(esWordsCount), "longitud", "categoría", "letra", "juegos y escribir", "sin registro"],
    extraCheck: () =>
      esWordsSrc.includes('heading={["Palabras Aleatorias:", `Filtra por Longitud y Tipo (${WORDS.es.length} Gratis)`]}') &&
      esWordsSrc.includes("compactHeroOnMobile") &&
      esWordsSrc.includes("¿Este generador de palabras aleatorias en español es gratis y sin registro?") &&
      esWordsSrc.includes('updated="2026-12-19"') &&
      esWordsSrc.includes('alternates: { canonical: PATH, languages: hreflangAlternates("/random-word-generator") }'),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/135-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  assert.match(p.src, /title:\s*\{\s*absolute:\s*(TITLE|"[^"]+"|`[^`]+`)\s*\}/, `${p.path}: must use title.absolute`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extraCheck(), `${p.path}: H1 / hero / FAQ / schema / canonical check failed`);
  assert.ok(!p.src.includes("next/link"), `${p.file}: must use native <a href> for Mediavine full-page loads`);
  if (p.usesShell) {
    assert.ok(p.src.includes("<GeneratorPageShell"), `${p.file}: expected GeneratorPageShell`);
  } else {
    assert.match(p.src, /<article\b[^>]*mv-article-body/, `${p.file}: missing <article ... mv-article-body>`);
    assert.ok(p.src.includes("<ToolSidebar"), `${p.file}: missing <ToolSidebar>`);
    assert.ok(p.src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${p.file}: missing TOOL_DESKTOP_SHELL_CLASS`);
    assert.ok(p.src.includes("xl:max-w-[calc(100%-332px)]"), `${p.file}: missing PR #419 CLS column reservation`);
  }
  assert.doesNotMatch(p.src, BANNED, `${p.file}: forbidden ad/popunder pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 FAQPage+Mediavine+CLS=OK`);
}

// Mediavine + ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1673 Wave-9 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
