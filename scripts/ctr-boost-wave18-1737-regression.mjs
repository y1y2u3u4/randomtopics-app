// 2026-12-18 Item #1737 Mediavine Wave-18 0-new-page CTR rescue regression:
// 1) All 4 high-impression low-CTR EN Mediavine pages (+516.7 weekly click potential)
//    verified for exact front-loaded search intent Title (50-58 chars, <=60, no brand suffix,
//    no competitor brand in Title/H1), tight Meta Description (140-150 chars, <=155),
//    concise above-the-fold H1 & interactive intro hook, single synchronized visible FAQ +
//    FAQPage JSON-LD, and fresh 2026-12-18 date:
//    - /random-country-generator (4,016 impr / 0.6% CTR / pos 7.7 / +136.6 potential)
//    - /my-9-games (2,236 impr / 0.6% CTR / pos 4.6 / +132.3 potential)
//    - /question-of-the-day (5,560 impr / 1.7% CTR / pos 7.2 / +125.4 potential, all UTC dates 2024-2032)
//    - /coin-flip (5,096 impr / 0.1% CTR / pos 9.3 / +122.4 potential + Bing exclusive "heads or tails" 545 impr)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const geo = load("src/data/geo/countries.ts");
const qotdData = load("src/data/questionOfTheDay.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(geo.COUNTRIES.length, 195, `COUNTRIES expected 195, got ${geo.COUNTRIES.length}`);
assert.equal(qotdData.QOTD_QUESTIONS.length, 120, `QOTD_QUESTIONS expected 120, got ${qotdData.QOTD_QUESTIONS.length}`);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared GeneratorPageShell Mediavine + CLS + single FAQPage guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing <article ... mv-article-body>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS column reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

const countrySrc = read("src/app/random-country-generator/page.tsx");
const my9Src = read("src/app/my-9-games/page.tsx");
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const coinSrc = read("src/app/coin-flip/page.tsx");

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
      assert.ok(len >= 50 && len <= 58, `/question-of-the-day: title ${len} outside 50-58 on ${label}`);
      if (len > maxQotdLen) maxQotdLen = len;
    }
  }
}

const pages = [
  {
    path: "/random-country-generator",
    src: countrySrc,
    usesShell: true,
    title: extractConst(countrySrc, "TITLE"),
    desc: extractConst(countrySrc, "DESCRIPTION"),
    startsWith: "Random Country Generator:",
    titleHooks: ["Pick 1–20", "With Flag & Map", "Free"],
    descHooks: ["pick 1–20 random countries", "195 un nations", "1 click", "flag, capital, world map link & continent filter", "no repeats", "no signup"],
    extra: () =>
      countrySrc.includes('heading={["Random Country Generator:", "Pick 1–20 With Flag & Map"]}') &&
      countrySrc.includes("compactHeroOnMobile") &&
      countrySrc.includes('updated="2026-12-19"') &&
      countrySrc.includes("faq={FAQ}") &&
      countrySrc.includes("Can I pick a random country with its flag, capital, and map in 1 tap?") &&
      (countrySrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      countrySrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !countrySrc.includes("next/link"),
  },
  {
    path: "/my-9-games",
    src: my9Src,
    usesShell: true,
    title: extractConst(my9Src, "TITLE"),
    desc: extractConst(my9Src, "DESCRIPTION"),
    startsWith: "My 9 Games:",
    titleHooks: ["Free", "3x3 Grid Maker", "1-Click", "HD PNG", "No Login"],
    descHooks: ["my 9 games (#my9games)", "3x3 grid", "auto-fill box art", "drag to rank", "1080×1080 hd png or story", "no watermark", "no login"],
    extra: () =>
      !/my9games/i.test(extractConst(my9Src, "TITLE")) &&
      my9Src.includes('heading={["My 9 Games:", "3×3 Grid (9 Games That Shaped Me)"]}') &&
      my9Src.includes("compactHeroOnMobile") &&
      my9Src.includes('updated="2026-12-19"') &&
      my9Src.includes("faq={FAQ}") &&
      my9Src.includes("Does this My 9 Games template auto-fill video game box art for free?") &&
      (my9Src.match(/<FaqSchema\b/g) || []).length === 0 &&
      my9Src.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !my9Src.includes("next/link"),
  },
  {
    path: "/question-of-the-day",
    src: qotdSrc,
    usesShell: false,
    title: qotdTitleTpl.replace("${day}", "Dec 18, 2026"),
    desc: qotdDesc,
    startsWith: "Question of the Day (",
    titleHooks: ["1-Tap QOTD", "120 Ideas"],
    descHooks: ["today's question of the day (qotd)", "live vote", "120 instant ideas", "class, slack, kids & group chats", "1-click copy", "no login"],
    extra: () =>
      qotdSrc.includes('Question <span className="gradient-text">of the Day</span>') &&
      qotdSrc.includes("Today’s free QOTD &amp; live vote are ready below") &&
      qotdSrc.includes('updated="2026-12-19"') &&
      (qotdSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      qotdSrc.includes("Can I vote on today's question of the day or spin a random one for class, work, or kids?") &&
      qotdSrc.includes("mv-content-question-of-the-day") &&
      qotdSrc.includes("xl:max-w-[calc(100%-332px)]") &&
      qotdSrc.includes("<ToolSidebar") &&
      qotdSrc.includes('canonical: "/question-of-the-day"') &&
      qotdSrc.includes('hreflangAlternates("/question-of-the-day")'),
  },
  {
    path: "/coin-flip",
    src: coinSrc,
    usesShell: true,
    title: extractConst(coinSrc, "TITLE"),
    desc: extractConst(coinSrc, "DESCRIPTION"),
    startsWith: "Heads or Tails Coin Flip",
    titleHooks: ["Heads or Tails", "Coin Flip", "Instant 50/50", "Virtual Coin Toss"],
    descHooks: ["toss a coin", "flip a coin", "instant 50/50", "heads or tails", "3d spin", "spacebar", "best of 3/5/7", "10–100 multi-toss", "no signup"],
    extra: () =>
      coinSrc.includes('heading={["Heads or Tails Coin Flip:", "Instant 50/50 Virtual Coin Toss"]}') &&
      coinSrc.includes("compactHeroOnMobile") &&
      coinSrc.includes('const UPDATED = "2026-12-18"') &&
      coinSrc.includes("faq={FAQ}") &&
      coinSrc.includes("How do I play Heads or Tails online with a fair 50/50 coin toss?") &&
      (coinSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !coinSrc.includes("next/link"),
  },
];

const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && p.title.length >= 50 && p.title.length <= 58, `${p.path}: title ${p.title?.length}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 150, `${p.path}: desc ${p.desc?.length}/140-150: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  assert.ok(p.extra(), `${p.path}: H1 / hero / FAQ / schema / canonical / CLS check failed`);
  assert.doesNotMatch(p.src, BANNED, `${p.path}: forbidden ad/popunder pattern`);
  assert.ok(sitemapUrls.has(`https://randomtopics.app${p.path}`), `${p.path}: missing from sitemap`);
  const key = p.title.toLowerCase();
  assert.ok(!seen.has(key), `${p.path}: duplicate title "${p.title}"`);
  seen.add(key);
  console.log(`PASS ${p.path}: title=${p.title.length}/58 desc=${p.desc.length}/150 FAQPage+Mediavine+CLS=OK`);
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

console.log(`PASS Item #1737 Wave-18 4-page 0-new-page EN Mediavine CTR & FAQPage Schema verified (QOTD maxLen=${maxQotdLen}/58)`);
