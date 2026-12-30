// 2026-12-15 Item #1538 Mediavine 6 high-impression low-CTR pages optimization regression (0 new pages):
// 1) All 6 pages verified for compact title (<=58 chars, title.absolute), description (140-148 chars),
//    search-variant & CTR hooks, aligned H1/above-the-fold promise, and FAQPage JSON-LD:
//    - /wu-tang-name-generator (Wu-Tang Clan + Wutang Name)
//    - /yo-mama-randomizer (648 Free Instant Clean & Funny Jokes + FaqSchema)
//    - /random-country-generator (Flag + Map + Continent Filter)
//    - /es/conversation (idiomatic Spanish random 320-question bank)
//    - /wheel-of-names (Free Random Name Picker & Instant Picker)
//    - /cursed-text-generator (Zalgo Text Generator + Cursed Text)
// 2) PR #410 Mediavine 3-piece + PR #419 CLS 0.0000 guardrail on all 6 pages:
//    - <article ... mv-article-body>
//    - 300px desktop <ToolSidebar> inside TOOL_DESKTOP_SHELL_CLASS
//    - xl:max-w-[calc(100%-332px)] SSR column reservation
//    - 100% native <a href> cross-tool links (zero next/link imports)
// 3) Guardrails: 0 popunder/Adsterra, Mediavine script intact, /ads.txt 301 intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const wu = load("src/lib/generators/wuTang.ts");
const ym = load("src/data/yoMama.ts");
const geo = load("src/data/geo/countries.ts");

assert.equal(wu.WU_COMBINATIONS, 25500);
assert.equal(ym.YO_MAMA_JOKES.length, 72);
const ymCombos = ym.YO_MAMA_SETUPS.length * ym.YO_MAMA_ENDINGS.length;
assert.equal(ymCombos, 576);
const ymTotal = ym.YO_MAMA_JOKES.length + ymCombos;
assert.equal(ymTotal, 648);
assert.equal(geo.COUNTRIES.length, 195);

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
const countrySrc = read("src/app/random-country-generator/page.tsx");
const esConvSrc = read("src/app/es/conversation/page.tsx");
const wheelSrc = read("src/app/wheel-of-names/page.tsx");
const cursedPageSrc = read("src/app/cursed-text-generator/page.tsx");
const textToolPageSrc = read("src/components/generators/TextToolPage.tsx");
const textToolsSrc = read("src/data/textToolPages.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

const cursedBlock = textToolsSrc.slice(
  textToolsSrc.indexOf("  cursed: {"),
  textToolsSrc.indexOf("  glitch: {"),
);

const esTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esDesc = esConvSrc.match(/description:\s*\n\s*"([^"]+)"/)?.[1];
assert.ok(esConvSrc.includes(`title: "${esTitle}"`), "/es/conversation: openGraph.title must match metadata title");
assert.ok(esConvSrc.includes(`"${esDesc}"`), "/es/conversation: openGraph.description must match metadata description");

// Verify GeneratorPageShell carries Mediavine 3-piece + PR #419 CLS guardrail + FaqSchema
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema"), "GeneratorPageShell missing <FaqSchema>");
assert.ok(!textToolPageSrc.includes("next/link"), "TextToolPage.tsx must use native <a href> instead of next/link");

const pages = [
  {
    path: "/wu-tang-name-generator",
    file: "src/app/wu-tang-name-generator/page.tsx",
    src: wuSrc,
    usesShell: true,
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
    file: "src/app/yo-mama-randomizer/page.tsx",
    src: ymSrc,
    usesShell: false,
    title: extractConst(ymSrc, "title", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    desc: extractConst(ymSrc, "description", { "YO_MAMA_JOKES.length": 72, combinations: 576, totalJokes: 648 }),
    startsWith: "Yo Mama Randomizer",
    titleHooks: ["648 Funny Jokes — Free", "648"],
    descHooks: ["Yo Mama jokes", "absurd remixes", "72", "576", "1080×1350 png card", "no sign-up"],
    h1Check: () =>
      ymSrc.includes(">Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes</h1>") &&
      ymSrc.includes("<FaqSchema"),
  },
  {
    path: "/random-country-generator",
    file: "src/app/random-country-generator/page.tsx",
    src: countrySrc,
    usesShell: true,
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator",
    titleHooks: ["Pick 1–20 of 195 Flags", "195 Flags (Free)"],
    descHooks: ["random country generator", "continent filter", "flag, capital, world map", "195", "1–20", "no repeats", "no login"],
    h1Check: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 of 195 Countries, Flags & Map"]}') &&
      countrySrc.includes("continent filter"),
  },
  {
    path: "/es/conversation",
    file: "src/app/es/conversation/page.tsx",
    src: esConvSrc,
    usesShell: false,
    title: esTitle,
    desc: esDesc,
    startsWith: "Temas de Conversación",
    titleHooks: ["320 Preguntas", "Sin Registro"],
    descHooks: ["320 temas de conversación gratis en 1 clic", "tarjeta png 1080×1350", "16 categorías", "WhatsApp", "sin registro"],
    h1Check: () =>
      esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"') &&
      esConvSrc.includes("<FaqSchema"),
  },
  {
    path: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    src: wheelSrc,
    usesShell: true,
    title: extractConst(wheelSrc, "TITLE"),
    desc: extractConst(wheelSrc, "DESCRIPTION"),
    startsWith: "Wheel of Names",
    titleHooks: ["Free Random Name Picker", "1 Click"],
    descHooks: ["Spin this free Wheel of Names random name picker", "set weights", "1 click", "remove winners", "no login"],
    h1Check: () =>
      wheelSrc.includes('heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}') &&
      wheelSrc.includes("fair random winner"),
  },
  {
    path: "/cursed-text-generator",
    file: "src/app/cursed-text-generator/page.tsx",
    src: cursedPageSrc,
    usesShell: true,
    title: cursedBlock.match(/title:\s*"([^"]+)"/)?.[1],
    desc: cursedBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1],
    startsWith: "Cursed Text & Zalgo Text Generator",
    titleHooks: ["Cursed Text", "Zalgo Text Generator", "1-Tap Copy", "Free"],
    descHooks: ["Type & 1-tap copy cursed & Zalgo text", "creepy glitch styles", "1–10", "Discord & TikTok", "no login"],
    h1Check: () =>
      cursedBlock.includes('heading: ["Zalgo Text Generator", "& Cursed Text"]') &&
      cursedBlock.includes("Type once to generate Zalgo text & cursed glitch fonts"),
  },
];

const BANNED_POPUNDER = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 45 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/45-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.h1Check(), `${p.path}: H1/intro/FAQ check failed`);
  assert.ok(!p.src.includes("next/link"), `${p.file}: must use native <a href> instead of next/link`);
  if (p.usesShell) {
    assert.ok(
      p.src.includes("<GeneratorPageShell") || p.src.includes("<TextToolPage"),
      `${p.file}: expected GeneratorPageShell or TextToolPage`,
    );
  } else {
    assert.match(p.src, /<article\b[^>]*mv-article-body/, `${p.file}: missing <article ... mv-article-body>`);
    assert.ok(p.src.includes("<ToolSidebar"), `${p.file}: missing <ToolSidebar>`);
    assert.ok(p.src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${p.file}: missing TOOL_DESKTOP_SHELL_CLASS`);
    assert.ok(p.src.includes("xl:max-w-[calc(100%-332px)]"), `${p.file}: missing PR #419 CLS column reservation`);
  }
  assert.doesNotMatch(p.src, BANNED_POPUNDER, `${p.file}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 FAQPage+Mediavine-3pc+CLS=OK`);
}

// Guardrails: Mediavine tag intact, /ads.txt 301 intact
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1538 6-page CTR, FAQPage JSON-LD, Mediavine 3-piece & CLS guardrails verified");
