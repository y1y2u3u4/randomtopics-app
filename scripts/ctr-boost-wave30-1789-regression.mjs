// 2026-12-19 Item #1789 Mediavine Wave-30 0-new-page CTR rescue & cross-link regression:
// 1) All 4 surging / high-impression low-CTR pages (0 overlap with Wave-27/28/29)
//    verified for exact front-loaded GSC+Bing search intent Title (50-58 chars, <=60, no brand suffix),
//    tight Meta Description (140-148 chars, <=155), aligned H1 & concise above-the-fold subtitle,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-19 date (where rendered),
//    native <a href> navigation (no next/link), and verified high-relevance cross-page internal links:
//    - /random-object-generator (GSC: random object generator 807 imp NEW + random thing generator 526 imp NEW = 1,333 imp, 10 clicks)
//    - /nickname-generator (GSC: nickname 1,172 imp NEW, 15 clicks, pos 7.6)
//    - /random-person-generator (GSC: random person 1,071 imp NEW, 5 clicks, pos 7.3)
//    - /es/generador-de-palabras-aleatorias (GSC: palabras aleatorias 859 imp, 1.4% CTR, pos 5.0, +43.8 weekly clicks potential)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on generator & picker pages,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { OBJECT_ITEMS } = load("src/data/randomPickers.ts");
const { CURATED_NICKNAMES, NICKNAME_STYLES, generatePersonalizedNicknames } = load("src/data/nicknameIdeas.ts");
const { JOBS } = load("src/lib/generators/randomPerson.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(OBJECT_ITEMS.length, 72, `OBJECT_ITEMS expected 72, got ${OBJECT_ITEMS.length}`);
assert.equal(CURATED_NICKNAMES.length, 150, `CURATED_NICKNAMES expected 150, got ${CURATED_NICKNAMES.length}`);
assert.equal(NICKNAME_STYLES.length, 5, `NICKNAME_STYLES expected 5, got ${NICKNAME_STYLES.length}`);
assert.equal(generatePersonalizedNicknames("Alex", "all").length, 50, "Custom nickname blender expected 50 picks");
assert.equal(JOBS.length, 82, `JOBS expected 82, got ${JOBS.length}`);
assert.equal(WORDS.es.length, 1172, `WORDS.es expected 1172, got ${WORDS.es.length}`);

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

// Shared shell Mediavine + CLS + single FAQPage guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["RandomPickerPage", "src/components/RandomPickerPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

const pickerSrc = read("src/components/RandomPickerPage.tsx");
const nickSrc = read("src/app/nickname-generator/page.tsx");
const personSrc = read("src/app/random-person-generator/page.tsx");
const esWordsSrc = read("src/app/es/generador-de-palabras-aleatorias/page.tsx");

const objectLine = pickerSrc.split("\n").find((l) => l.includes('slug:"random-object-generator"'));
assert.ok(objectLine, "Missing object entry in RandomPickerPage.tsx");
const objTitle = objectLine.match(/title:"([^"]+)"/)?.[1];
const objDesc = objectLine.match(/description:"([^"]+)"/)?.[1];
const objH1 = objectLine.match(/h1:"([^"]+)"/)?.[1];
const objIntro = objectLine.match(/intro:"([^"]+)"/)?.[1];
const objFaqMatches = objectLine.slice(objectLine.indexOf("faq:[")).match(/\["[^"]+"\s*,\s*"[^"]+"\]/g) || [];

const pages = [
  {
    path: "/random-object-generator",
    src: pickerSrc,
    title: objTitle,
    desc: objDesc,
    startsWith: "Random Object & Random Thing Generator:",
    titleHooks: ["Random Object & Random Thing Generator:", "72 Items", "Free"],
    descHooks: ["free random thing & object generator", "1–10", "random things", "72 items", "6 categories", "drawing", "pictionary", "no repeats", "no login"],
    linkTargets: [
      "/random-drawing-generator",
      "/pictionary-word-generator",
      "/random-word-generator",
      "/random-noun-generator",
      "/charades",
      "/random-person-generator",
      "/random-place-generator",
      "/random-animal-generator",
      "/random-food-generator",
      "/story-prompt-generator",
    ],
    checkLinks: (href) => pickerSrc.includes(`"${href}"`),
    extra: () =>
      objH1 === "Random Object & Random Thing Generator: 1-Click 72 Items" &&
      Boolean(objIntro && objIntro.length <= 165 && objIntro.includes("random object or random thing") && objIntro.includes("72 everyday")) &&
      objFaqMatches.length === 7 &&
      objectLine.includes("What is the difference between a random object generator and a random thing generator?") &&
      pickerSrc.includes("alternates:{canonical:path,languages:hreflangAlternates(path)}") &&
      !pickerSrc.includes("next/link"),
  },
  {
    path: "/nickname-generator",
    src: nickSrc,
    title: extractConst(nickSrc, "TITLE"),
    desc: extractConst(nickSrc, "DESCRIPTION"),
    startsWith: "Nickname Generator:",
    titleHooks: ["Cute", "Cool", "Gaming", "Couple Nicknames"],
    descHooks: ["1-click nickname generator", "cute, cool, funny, gaming & couple nicknames", "150+ ideas", "50 custom picks", "free, no login"],
    linkTargets: [
      "/discord-name-generator",
      "/username-generator",
      "/roll-a-username-codes",
      "/free-fire-name-generator",
      "/aesthetic-username-generator",
      "/random-name-generator",
      "/last-name-generator",
      "/random-person-generator",
      "/character-name-generator",
      "/woman-name-generator",
      "/middle-name-generator",
      "/superhero-name-generator",
      "/xbox-username-generator",
      "/fancy-text-generator",
    ],
    checkLinks: (href) => nickSrc.includes(`"${href}"`),
    extra: () =>
      /title:\s*\{\s*absolute:\s*TITLE\s*\}/.test(nickSrc) &&
      nickSrc.includes('heading={["Nickname Generator:", "Cute, Cool, Gaming & Couple Nicknames (1-Click)"]}') &&
      nickSrc.includes("compactHeroOnMobile") &&
      nickSrc.includes('const UPDATED = "2026-12-19"') &&
      nickSrc.includes("How do I find a catchy nickname for myself, a friend, or a social bio?") &&
      (nickSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      nickSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !nickSrc.includes("next/link"),
  },
  {
    path: "/random-person-generator",
    src: personSrc,
    title: extractConst(personSrc, "TITLE", { "JOBS.length": JOBS.length }),
    desc: extractConst(personSrc, "DESCRIPTION", { "JOBS.length": JOBS.length }),
    startsWith: "Random Person Generator:",
    titleHooks: ["1–20 Profiles", `${JOBS.length} Jobs`, "Free"],
    descHooks: ["generate a random person", "1–20 profiles", `${JOBS.length} jobs`, "look, trait, goal & secret", "filter genre, age & gender", "1-click copy", "no login"],
    linkTargets: [
      "/fake-person-generator",
      "/random-character-generator",
      "/character-name-generator",
      "/last-name-generator",
      "/oc-name-generator",
      "/random-superpower-generator",
      "/random-drawing-generator",
      "/random-object-generator",
      "/nickname-generator",
      "/random-name-generator",
      "/woman-name-generator",
      "/random-place-generator",
    ],
    checkLinks: (href) => personSrc.includes(`"${href}"`),
    extra: () =>
      /title:\s*\{\s*absolute:\s*TITLE\s*\}/.test(personSrc) &&
      personSrc.includes('heading={["Random Person Generator:", `1–20 Profiles, Name, Look & ${JOBS.length} Jobs`]}') &&
      personSrc.includes("compactHeroOnMobile") &&
      personSrc.includes('updated="2026-12-19"') &&
      personSrc.includes("How can I generate a random person profile for writing, drawing, or RPGs?") &&
      (personSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      personSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !personSrc.includes("next/link"),
  },
  {
    path: "/es/generador-de-palabras-aleatorias",
    src: esWordsSrc,
    title: extractConst(esWordsSrc, "TITLE", { "WORDS.es.length": WORDS.es.length }),
    desc: extractConst(esWordsSrc, "DESCRIPTION", { "WORDS.es.length": WORDS.es.length }),
    startsWith: "Palabras Aleatorias:",
    titleHooks: ["Palabras Aleatorias:", "Gratis", "Juegos y Escribir", String(WORDS.es.length)],
    descHooks: ["genera y copia 1–50 palabras aleatorias", "1–50", String(WORDS.es.length), "longitud", "categoría", "letra", "juegos y escribir", "sin registro"],
    linkTargets: [
      "/es/palabras-para-pictionary",
      "/es/ruleta-de-letras",
      "/es/charades",
      "/es/ideas-para-dibujar",
      "/es/ideas-para-escribir-historias",
      "/es/conversation",
      "/es/writing",
      "/es/question-generator",
      "/es/ruleta-de-nombres",
      "/es/ruleta-si-o-no",
      "/es/adivinanzas-para-ninos",
      "/es/generador-de-apellidos",
      "/es/generador-de-animales-aleatorios",
      "/es/generador-de-equipos-aleatorios",
      "/es/ruleta-de-numeros",
    ],
    checkLinks: (href) => esWordsSrc.includes(`"${href}"`),
    extra: () =>
      /title:\s*\{\s*absolute:\s*TITLE\s*\}/.test(esWordsSrc) &&
      esWordsSrc.includes('heading={["Palabras Aleatorias:", `Filtra por Longitud y Tipo (${WORDS.es.length} Gratis)`]}') &&
      esWordsSrc.includes("compactHeroOnMobile") &&
      esWordsSrc.includes('updated="2026-12-19"') &&
      esWordsSrc.includes("¿Cómo sacar palabras aleatorias en español rápido para juegos, clase o escritura?") &&
      (esWordsSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      esWordsSrc.includes('alternates: { canonical: PATH, languages: hreflangAlternates("/random-word-generator") }') &&
      !esWordsSrc.includes("next/link"),
  },
];

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  for (const href of p.linkTargets) {
    assert.ok(p.checkLinks(href), `${p.path}: missing cross-link "${href}"`);
    assert.ok(sitemapUrls.has(`https://randomtopics.app${href}`), `${p.path}: cross-link "${href}" missing from sitemap`);
  }
  assert.ok(p.extra(), `${p.path}: H1 / hero / FAQ / schema / canonical / hreflang / CLS check failed`);
  assert.doesNotMatch(p.src, BANNED_AD, `${p.path}: forbidden ad/popunder pattern`);
  assert.doesNotMatch(p.src, BANNED_YMYL, `${p.path}: forbidden YMYL pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 links=${p.linkTargets.length} FAQPage+Mediavine+CLS=OK`);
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

console.log("PASS Item #1789 Wave-30 4-page 0-new-page CTR rescue & guardrails verified");
