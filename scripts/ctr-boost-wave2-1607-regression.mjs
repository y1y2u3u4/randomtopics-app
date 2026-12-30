// 2026-12-16 Item #1607 Mediavine Wave-2 high-impression low-CTR boost regression (0 new pages):
// 1) All 4 pages verified for exact front-loaded high-impression query, <=60 char absolute title
//    with strong action/instant/no-login hooks, <=155 char meta description, aligned H1,
//    above-the-fold compact hero / immediate clickability without scrolling, and FAQPage + WebApplication JSON-LD:
//    - /es/conversation (temas de conversacion / temas de conversación, idiomatic Spanish)
//    - /games-that-shaped-me (Games That Shaped Me)
//    - /charades (charades generator)
//    - /cursed-text-generator (zalgo text / zalgo text generator / cursed text)
// 2) Guardrails: 0 new routes, Mediavine tag + 3-piece + PR #419 CLS reservation + semantic classes intact,
//    /ads.txt 301 intact, 100% native <a href> cross-tool links, 0 popunder/Adsterra.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const charades = load("src/data/charades.ts");
const charadesCount = charades.CHARADES_WORDS.length;
const charadesCats = charades.CHARADES_CATEGORIES.length;
assert.equal(charadesCount, 621);
assert.equal(charadesCats, 13);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)"|\`([^\`]+)\`);`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2] ?? m[3];
};

const esConvSrc = read("src/app/es/conversation/page.tsx");
const topicGenSrc = read("src/components/TopicGenerator.tsx");
const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const nineGridSrc = read("src/components/generators/NineGridMaker.tsx");
const charadesSrc = read("src/app/charades/page.tsx");
const charadesCompSrc = read("src/components/CharadesGenerator.tsx");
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

const charadesTitle = charadesSrc
  .match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount));
const charadesDesc = charadesSrc
  .match(/description:\s*\n?\s*`([^`]+)`/)?.[1]
  ?.replace("${CHARADES_WORDS.length}", String(charadesCount))
  ?.replace("${CHARADES_CATEGORIES.length}", String(charadesCats));

// Shared shell Mediavine + CLS + JSON-LD guardrails
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("<FaqSchema"), "GeneratorPageShell missing <FaqSchema>");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");

// Above-the-fold direct interaction checks across all 4 interactive tools
assert.ok(
  topicGenSrc.includes('compactMobileHero ? "pt-4 pb-4 sm:pt-8 sm:pb-6"'),
  "TopicGenerator compactMobileHero must keep hero compact above the fold on mobile & desktop",
);
assert.ok(
  nineGridSrc.includes('className="order-1"') && nineGridSrc.includes('id="nine-grid-search"'),
  "NineGridMaker must keep search input order-1 above the fold",
);
assert.ok(
  charadesCompSrc.indexOf("data-charades-stage") < charadesCompSrc.indexOf("data-charades-quick") &&
    charadesCompSrc.indexOf("🎭 {current ? t.next : t.deal}") < charadesCompSrc.indexOf("data-charades-quick"),
  "CharadesGenerator must place Stage + Deal a Word CTA above filter decks for immediate ATF clickability",
);
assert.ok(
  textToolPageSrc.includes('compactHeroOnMobile={variant === "smallcaps" || variant === "cursed"}') &&
    textToolPageSrc.includes('heroHideOnShort={variant === "cursed"}'),
  "TextToolPage must enable compactHeroOnMobile + heroHideOnShort for /cursed-text-generator ATF UX",
);

const pages = [
  {
    path: "/es/conversation",
    file: "src/app/es/conversation/page.tsx",
    src: esConvSrc,
    usesShell: false,
    title: esTitle,
    desc: esDesc,
    startsWith: "Temas de Conversación",
    titleHooks: ["320 Preguntas", "Sin Registro"],
    descHooks: ["320 temas de conversación gratis en 1 clic", "tarjeta png 1080×1350", "16 categorías", "pareja", "amigos", "WhatsApp", "sin registro"],
    atfCheck: () =>
      esConvSrc.includes('title="Temas de Conversación Gratis: 320 Ideas para Hablar"') &&
      esConvSrc.includes("compactMobileHero") &&
      esConvSrc.includes("<FaqSchema") &&
      esConvSrc.includes('"@type": "WebApplication"') &&
      esConvSrc.includes('dateModified: "2026-12-21"') &&
      esConvSrc.includes("mv-content-conversation"),
  },
  {
    path: "/games-that-shaped-me",
    file: "src/app/games-that-shaped-me/page.tsx",
    src: my9Src,
    usesShell: true,
    title: extractConst(my9Src, "TITLE"),
    desc: extractConst(my9Src, "DESCRIPTION"),
    startsWith: "Games That Shaped Me",
    titleHooks: ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"],
    descHooks: ["9 video games that shaped you", "grid", "box art", "HD PNG", "no watermark", "no login"],
    atfCheck: () =>
      my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}') &&
      my9Src.includes("compactHeroOnMobile") &&
      my9Src.includes('updated="2026-12-19"'),
  },
  {
    path: "/charades",
    file: "src/app/charades/page.tsx",
    src: charadesSrc,
    usesShell: false,
    title: charadesTitle,
    desc: charadesDesc,
    startsWith: "Charades Generator",
    titleHooks: ["Free", `${charadesCount} Free Words`, "Printable"],
    descHooks: ["Instant free charades generator", "actable words", String(charadesCount), "hide-word timer", "printable cards", "no login"],
    atfCheck: () =>
      charadesSrc.includes('Charades <span className="gradient-text">Generator</span>: {CHARADES_WORDS.length} Free Random Words') &&
      charadesSrc.includes("<FaqSchema") &&
      charadesSrc.includes('"@type": "WebApplication"') &&
      charadesSrc.includes('dateModified: "2026-12-21"') &&
      charadesSrc.includes("mv-content-charades"),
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
    atfCheck: () =>
      cursedBlock.includes('heading: ["Zalgo Text Generator", "& Cursed Text"]') &&
      cursedBlock.includes('updated: "2026-12-30"'),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 45 && titleLength(p.title) <= 60, `${p.path}: title ${titleLength(p.title)}/60: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 135 && p.desc.length <= 155, `${p.path}: desc ${p.desc?.length}/155: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.match(p.src, /title:\s*\{\s*absolute:\s*(TITLE|P\.title|"[^"]+"|`[^`]+`)\s*\}/, `${p.path}: must use title.absolute`);
  for (const hook of p.titleHooks) {
    assert.ok(p.title.includes(hook), `${p.path}: title missing hook "${hook}": ${p.title}`);
  }
  for (const hook of p.descHooks) {
    assert.ok(p.desc.toLowerCase().includes(hook.toLowerCase()), `${p.path}: desc missing hook "${hook}": ${p.desc}`);
  }
  assert.ok(p.atfCheck(), `${p.path}: H1 / ATF / metadata check failed`);
  assert.ok(!p.src.includes("next/link"), `${p.file}: must use native <a href> for Mediavine full-page loads`);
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
  assert.doesNotMatch(p.src, BANNED, `${p.file}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/60 desc=${p.desc.length}/155 ATF+FAQ+Mediavine+CLS=OK`);
}

// Mediavine + /ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log("PASS Item #1607 Wave-2 high-impression CTR boost, ATF UX, FAQPage/WebApplication JSON-LD & Mediavine guardrails verified");
