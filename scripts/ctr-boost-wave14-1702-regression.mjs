// 2026-12-17 Item #1702 Mediavine Wave-14 0-new-page Dual-Engine CTR + D+7 Orphan Repair regression:
// 1) All 4 high-impression / Bing-surging pages verified for exact front-loaded dual-engine
//    query alignment, tight absolute Title (50-58 chars, no brand suffix), tight Meta Description
//    (140-148 chars), aligned H1 & concise ATF hook + compactHeroOnMobile + inShort + FAQPage JSON-LD:
//    - /coin-flip ("toss a coin" 5,096 impr + Bing "heads or tails" / "heads or tails flip" / "heads and tails")
//    - /random-date-generator (Bing "random date generator" 118 impr NEW: range/history/writing)
//    - /random-food-generator (Bing "what should i eat" 102 impr + "random food generator" 43 impr; 0 new /what-should-i-eat page)
//    - /random-number-generator (GSC 96 vs 52 + Bing "number generator 1-100": 1-100 / custom range, no repeats)
// 2) D+7 orphan repair: /roll-a-username-codes linked via native SSR <a href> on homepage /,
//    registered in relatedTools.ts, and linked from 9+ gaming/username pages (including contextual <a> links).
// 3) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { FOODS, CUISINES } = load("src/lib/generators/foods.ts");
const { RELATED_TOOLS } = load("src/data/relatedTools.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const foodsCount = String(FOODS.length);
const cuisinesCount = String(Object.keys(CUISINES).length);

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

// Strict 0 new pages check: /what-should-i-eat must NOT be created
assert.ok(!existsSync("src/app/what-should-i-eat"), "Strict 0 new pages: src/app/what-should-i-eat must not exist");

const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const coinSrc = read("src/app/coin-flip/page.tsx");
const dateSrc = read("src/app/random-date-generator/page.tsx");
const foodSrc = read("src/app/random-food-generator/page.tsx");
const numSrc = read("src/app/random-number-generator/page.tsx");

const pages = [
  {
    path: "/coin-flip",
    src: coinSrc,
    title: extractConst(coinSrc, "TITLE"),
    desc: extractConst(coinSrc, "DESCRIPTION"),
    titleHooks: ["Coin Flip", "Toss a Coin", "50/50", "Heads or Tails", "50/50"],
    descHooks: ["coin flip", "toss a coin", "1-click", "50/50", "3d", "heads or tails", "best of 3/5/7", "multi-toss", "no login"],
    extra: () =>
      coinSrc.includes('heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}') &&
      coinSrc.includes("Can I flip a coin or toss heads and tails instantly with no signup?") &&
      coinSrc.includes('const UPDATED = "2026-12-21"') &&
      !coinSrc.includes("next/link"),
  },
  {
    path: "/random-date-generator",
    src: dateSrc,
    title: extractConst(dateSrc, "TITLE"),
    desc: extractConst(dateSrc, "DESCRIPTION"),
    titleHooks: ["Random Date Generator", "1–100 Dates", "Any Range", "No Login"],
    descHooks: ["random date generator", "1–100 dates", "in any range", "exclude weekends", "no repeats", "csv", "no login"],
    extra: () =>
      dateSrc.includes('heading={["Random Date Generator:", "1-Click Picker for Any Range (1–100 Dates)"]}') &&
      dateSrc.includes("Can I generate random historical dates for trivia, classrooms, or fiction writing?") &&
      dateSrc.includes("How do I pick a random date in a custom year range without repeating days?") &&
      dateSrc.includes('updated="2026-12-19"') &&
      !dateSrc.includes("next/link"),
  },
  {
    path: "/random-food-generator",
    src: foodSrc,
    title: extractConst(foodSrc, "TITLE", { "FOODS.length": foodsCount }),
    desc: extractConst(foodSrc, "DESCRIPTION", { "FOODS.length": foodsCount, "Object.keys(CUISINES).length": cuisinesCount }),
    titleHooks: ["What Should I Eat?", "Random Food Generator", `${foodsCount} Dinner Ideas`],
    descHooks: ["what should i eat tonight?", "1-click", "random food generator", "dinner, lunch & meals", `${foodsCount} dishes`, `${cuisinesCount} cuisines`, "diet filters", "no login"],
    extra: () =>
      foodSrc.includes('heading={["What Should I Eat? Random Food Generator", `1-Click Dinner & Lunch Picker (${FOODS.length} Dishes)`]}') &&
      foodSrc.includes("What should I eat for dinner or lunch tonight?") &&
      foodSrc.includes("Can I use this random food generator in 1 click with no signup?") &&
      foodSrc.includes('href: "/food-wheel"') &&
      foodSrc.includes('updated="2026-12-28"') &&
      !foodSrc.includes("next/link"),
  },
  {
    path: "/random-number-generator",
    src: numSrc,
    title: extractConst(numSrc, "TITLE"),
    desc: extractConst(numSrc, "DESCRIPTION"),
    titleHooks: ["Random Number Generator 1-100", "Free Instant", "No Signup"],
    descHooks: ["free online", "number generator 1-100", "1 or 2", "custom range", "no repeats", "1–1,000", "sort & csv", "no signup"],
    extra: () =>
      numSrc.includes('heading={["Random Number Generator 1-100:", "Free Online Instant Picker"]}') &&
      numSrc.includes("Can I pick custom-range numbers 1–100 with no repeats for a raffle or giveaway?") &&
      numSrc.includes('updated="2026-12-22"') &&
      !numSrc.includes("next/link"),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.match(p.src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, `${p.path}: must use title.absolute`);
  assert.ok(p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title.length}/50-58: ${p.title}`);
  assert.ok(p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc.length}/140-148: ${p.desc}`);
  assert.ok(!p.title.includes("| RandomTopics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.src.includes("compactHeroOnMobile"), `${p.path}: must enable compactHeroOnMobile`);
  assert.ok(p.src.includes("inShort="), `${p.path}: must include GEO/SERP inShort`);
  assert.ok(p.src.includes("faq={FAQ}"), `${p.path}: must pass FAQ to GeneratorPageShell`);
  assert.equal((p.src.match(/<FaqSchema\b/g) || []).length, 0, `${p.path}: must rely on GeneratorPageShell FaqSchema (no duplicate)`);
  assert.ok(p.src.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), `${p.path}: canonical/hreflang intact`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  assert.ok(p.extra(), `${p.path}: H1 / FAQ / updated / page-specific check failed`);
  assert.doesNotMatch(p.src, BANNED, `${p.path}: forbidden ad/popunder pattern`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/148 FAQPage+Mediavine+CLS=OK`);
}

// D+7 orphan link repair: /roll-a-username-codes
const homeSrc = read("src/app/page.tsx");
assert.ok(
  homeSrc.includes('href: "/roll-a-username-codes", native: true') && homeSrc.includes("<a key={tool.href} href={tool.href}"),
  "Homepage / must render /roll-a-username-codes as a native SSR <a href>",
);
assert.ok(
  homeSrc.indexOf('"/roll-a-username-codes"') > homeSrc.indexOf("<TopicGenerator"),
  "Homepage / /roll-a-username-codes link must stay below ATF TopicGenerator",
);
assert.ok(
  RELATED_TOOLS.some((t) => t.href === "/roll-a-username-codes" && t.groups.includes("names")),
  "relatedTools.ts must register /roll-a-username-codes in names group",
);
for (const file of [
  "src/app/username-generator/page.tsx",
  "src/app/xbox-username-generator/page.tsx",
  "src/app/nickname-generator/page.tsx",
  "src/app/free-fire-name-generator/page.tsx",
  "src/app/adopt-me-font-generator/page.tsx",
  "src/app/random-name-generator/page.tsx",
  "src/app/aesthetic-username-generator/page.tsx",
  "src/app/roblox-font-generator/page.tsx",
  "src/app/games-that-shaped-me/page.tsx",
]) {
  assert.ok(read(file).includes('"/roll-a-username-codes"'), `${file}: missing link to /roll-a-username-codes`);
}
for (const bodyFile of [
  "src/app/username-generator/page.tsx",
  "src/app/roblox-font-generator/page.tsx",
  "src/app/adopt-me-font-generator/page.tsx",
]) {
  assert.ok(read(bodyFile).includes('<a href="/roll-a-username-codes"'), `${bodyFile}: missing contextual native <a href="/roll-a-username-codes">`);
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

console.log("PASS Item #1702 Wave-14 4-page 0-new-page Dual-Engine CTR + /roll-a-username-codes orphan repair verified");
