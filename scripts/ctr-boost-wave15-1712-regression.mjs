// 2026-12-18 Item #1712 Mediavine Wave-15 0-new-page CTR & FAQ Schema regression:
// 1) All 4 unmodified high-RPM EN Mediavine pages verified for exact front-loaded main keyword
//    Title (50-58 chars, <=60, no brand suffix), tight Meta Description (140-148 chars, highlighting
//    1-Click, No Login, Instant Copy & real dynamic counts), aligned H1 + ATF 1-Click hook copy,
//    compactHeroOnMobile, inShort summary, and single synchronized visible FAQ + FAQPage JSON-LD:
//    - /random-marvel-character-generator (337 Marvel characters, wheel spinner, daily guess)
//    - /christmas-name-generator (1,596 Christmas & Secret Santa combinations + birth-month chart)
//    - /elf-name-generator (328 fantasy elf first names & 161 houses, linked with Christmas name generator)
//    - /random-word-generator (1,447 hand-checked English words, 1-50 per click, no repeats)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { MARVEL_CHARACTERS } = load("src/lib/generators/marvel.ts");
const { XMAS_FIRST, XMAS_LAST, XMAS_STYLES } = load("src/lib/generators/christmasNames.ts");
const { ELF_FIRST, ELF_HOUSES } = load("src/lib/generators/elf.ts");
const { WORDS } = load("src/lib/generators/words.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const marvelTotal = MARVEL_CHARACTERS.length;
const xmasCombos = XMAS_STYLES.reduce(
  (n, s) =>
    n +
    XMAS_FIRST.filter((f) => f.style === s.id).length *
      XMAS_LAST.filter((l) => l.style === s.id).length,
  0,
);
const xmasCombosFmt = xmasCombos.toLocaleString("en-US");
const elfFirst = ELF_FIRST.length;
const elfHouses = ELF_HOUSES.length;
const wordsEn = WORDS.en.length;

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

// Shared Mediavine + CLS + single FAQPage guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const marvelSrc = read("src/app/random-marvel-character-generator/page.tsx");
const xmasSrc = read("src/app/christmas-name-generator/page.tsx");
const elfSrc = read("src/app/elf-name-generator/page.tsx");
const wordSrc = read("src/app/random-word-generator/page.tsx");

const pages = [
  {
    path: "/random-marvel-character-generator",
    src: marvelSrc,
    title: extractConst(marvelSrc, "TITLE", { TOTAL: marvelTotal }),
    desc: extractConst(marvelSrc, "DESCRIPTION", { TOTAL: marvelTotal }),
    startsWith: "Random Marvel Character Generator:",
    titleHooks: ["Random Marvel Character Generator", String(marvelTotal), "Heroes", "Free Wheel"],
    descHooks: ["free random marvel character generator", String(marvelTotal), "1 click", "wheel spinner", "daily guess", "no signup"],
    minFaq: 6,
    extra: () =>
      marvelSrc.includes('heading={["Random Marvel Character Generator:", `${TOTAL} Heroes & Free Wheel`]}') &&
      marvelSrc.includes("Can I copy random Marvel characters in 1 click with no login?") &&
      marvelSrc.includes('updated="2026-12-18"') &&
      marvelSrc.includes("not affiliated with"),
  },
  {
    path: "/christmas-name-generator",
    src: xmasSrc,
    title: extractConst(xmasSrc, "TITLE", { 'COMBOS.toLocaleString("en-US")': xmasCombosFmt }),
    desc: extractConst(xmasSrc, "DESCRIPTION", { 'COMBOS.toLocaleString("en-US")': xmasCombosFmt }),
    startsWith: "Christmas Name Generator:",
    titleHooks: ["Christmas Name Generator", "Free", xmasCombosFmt, "Funny", "Secret Santa"],
    descHooks: ["free christmas name generator", xmasCombosFmt, "secret santa", "1 click", "birth-month chart", "no signup"],
    minFaq: 5,
    extra: () =>
      xmasSrc.includes('heading={["Christmas Name Generator:", `Free ${COMBOS.toLocaleString("en-US")} Funny & Secret Santa`]}') &&
      xmasSrc.includes("Can I copy Christmas & Secret Santa names in 1 click without logging in?") &&
      xmasSrc.includes('updated="2026-12-18"'),
  },
  {
    path: "/elf-name-generator",
    src: elfSrc,
    title: extractConst(elfSrc, "TITLE", { "ELF_FIRST.length": elfFirst, "ELF_HOUSES.length": elfHouses }),
    desc: extractConst(elfSrc, "DESCRIPTION", { "ELF_FIRST.length": elfFirst, "ELF_HOUSES.length": elfHouses }),
    startsWith: "Elf Name Generator:",
    titleHooks: ["Elf Name Generator", String(elfFirst), "High", "Dark", "Wood Elf", "1-Click"],
    descHooks: ["1-click", "elf name generator", String(elfFirst), `${elfHouses} houses`, "meanings", "instant copy", "no login"],
    minFaq: 6,
    extra: () =>
      elfSrc.includes('heading={["Elf Name Generator:", `${ELF_FIRST.length} Fantasy Names & Houses`]}') &&
      elfSrc.includes("Can I copy elf names in 1 click without logging in (or get Christmas elf names)?") &&
      elfSrc.includes('href: "/christmas-name-generator"') &&
      elfSrc.includes('updated="2026-12-18"'),
  },
  {
    path: "/random-word-generator",
    src: wordSrc,
    title: extractConst(wordSrc, "TITLE", { "WORDS.en.length": wordsEn }),
    desc: extractConst(wordSrc, "DESCRIPTION", { "WORDS.en.length": wordsEn }),
    startsWith: "Random Word Generator:",
    titleHooks: ["Random Word Generator", "1–50", `${wordsEn} Free Words`],
    descHooks: ["random word generator", "1–50", String(wordsEn), "pictionary", "copy", "no login"],
    minFaq: 6,
    extra: () =>
      wordSrc.includes('heading={["Random Word Generator:", "Free 1–50 Words by Type & Letter"]}') &&
      wordSrc.includes("Is this random word generator free with instant copy and no login?") &&
      wordSrc.includes('updated="2026-12-22"'),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.match(p.src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${p.path}: must use title.absolute`);
  assert.ok(titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/50-58: ${p.title}`);
  assert.ok(p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.src.includes("compactHeroOnMobile"), `${p.path}: must enable compactHeroOnMobile`);
  assert.ok(p.src.includes("inShort="), `${p.path}: must include GEO/SERP inShort`);
  assert.ok(p.src.includes("faq={FAQ}"), `${p.path}: must pass FAQ to GeneratorPageShell`);
  assert.equal((p.src.match(/<FaqSchema\b/g) || []).length, 0, `${p.path}: must rely on GeneratorPageShell FaqSchema (no duplicate)`);
  const faqCount = (p.src.match(/question:\s*"/g) || []).length;
  assert.ok(faqCount >= p.minFaq, `${p.path}: expected >=${p.minFaq} FAQs, got ${faqCount}`);
  assert.ok(p.src.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), `${p.path}: canonical/hreflang intact`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  assert.ok(p.extra(), `${p.path}: H1 / FAQ / updated / page-specific check failed`);
  assert.doesNotMatch(p.src, BANNED, `${p.path}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 faq=${faqCount} FAQPage+Mediavine+CLS=OK`);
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

console.log("PASS Item #1712 Wave-15 4-page 0-new-page EN Mediavine CTR & FAQPage Schema verified");
