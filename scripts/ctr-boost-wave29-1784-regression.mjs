// 2026-12-19 Item #1784 Mediavine Wave-29 0-new-page CTR rescue & cross-link regression:
// 1) All 4 high-impression low-CTR / Christmas peak pages (0 overlap with Wave-27/28)
//    verified for exact front-loaded GSC+Bing search intent Title (50-58 chars, <=60, no brand suffix),
//    tight Meta Description (140-148 chars, <=155), aligned H1 & concise above-the-fold subtitle,
//    synchronized visible FAQ + single FAQPage JSON-LD, fresh 2026-12-19 date, and verified
//    high-relevance cross-page internal links:
//    - /coin-flip (GSC: toss a coin 5,096 imp NEW / 0.1% CTR / pos 9.3 / +122.4; Bing: heads or tails 545 + heads or tails flip 188)
//    - /last-name-generator (GSC: last name generator 3,523 imp / 1.6% CTR / pos 7.7 / +84.9)
//    - /question-of-the-day/christmas (GSC: question of the day christmas edition 1,111 NEW + christmas question of the day 1,002 NEW + Bing 375; Dec 19-25 peak)
//    - /topics/random-questions-to-ask-friends (GSC: random questions to ask your friends 1,233 imp / 2.4% CTR / pos 3.9 / +51.1)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, native <a href> on generator & collection pages,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { LAST_NAMES, ORIGIN_LABELS } = load("src/lib/generators/lastNames.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const { articleToPages } = load("src/data/internalLinks.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(LAST_NAMES.length, 485, `LAST_NAMES expected 485, got ${LAST_NAMES.length}`);
assert.equal(Object.keys(ORIGIN_LABELS).length, 22, `ORIGIN_LABELS expected 22, got ${Object.keys(ORIGIN_LABELS).length}`);
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, `CHRISTMAS_QOTD_CONFIG expected 40, got ${CHRISTMAS_QOTD_CONFIG.items.length}`);

const friendsArticle = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friendsArticle, "Missing random-questions-to-ask-friends in SEO_ARTICLES");
assert.equal(
  friendsArticle.sections.reduce((n, s) => n + s.items.length, 0),
  70,
  "random-questions-to-ask-friends count must remain 70",
);

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

// Shared shell Mediavine + CLS + single FAQPage guardrails
for (const [label, file] of [
  ["GeneratorPageShell", "src/components/generators/GeneratorPageShell.tsx"],
  ["PremiumCollectionPage", "src/components/PremiumCollectionPage.tsx"],
]) {
  const s = read(file);
  assert.match(s, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(s.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(s.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS reservation`);
  assert.ok(s.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((s.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

const coinSrc = read("src/app/coin-flip/page.tsx");
const lnSrc = read("src/app/last-name-generator/page.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const topicsPageSrc = read("src/app/topics/[slug]/page.tsx");

const pages = [
  {
    path: "/coin-flip",
    src: coinSrc,
    title: extractConst(coinSrc, "TITLE"),
    desc: extractConst(coinSrc, "DESCRIPTION"),
    startsWith: "Toss a Coin:",
    titleHooks: ["Toss a Coin", "Instant 50/50", "Heads or Tails Flip", "1 or 2"],
    descHooks: ["toss a coin or pick 1 or 2 in 1 click", "fair 50/50 3d heads or tails flip", "heads and tails", "spacebar", "best of 3/5/7", "10–100 multi-toss", "no signup"],
    linkTargets: ["/1-or-2", "/number-randomizer", "/magic-8-ball", "/spin-the-wheel", "/decision-maker", "/yes-or-no-wheel", "/wheel-of-names", "/dice-roller", "/flip-a-coin", "/heads-or-tails", "/toss-a-coin"],
    checkLinks: (href) => coinSrc.includes(`"${href}"`),
    extra: () =>
      /title:\s*\{\s*absolute:\s*TITLE\s*\}/.test(coinSrc) &&
      coinSrc.includes('heading={["Toss a Coin Online:", "50/50 3D Heads or Tails Flip & 1 or 2"]}') &&
      coinSrc.includes("compactHeroOnMobile") &&
      coinSrc.includes('const UPDATED = "2026-12-19"') &&
      coinSrc.includes("How do I toss a coin online for a fair 50/50 heads or tails flip?") &&
      (coinSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      coinSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !coinSrc.includes("next/link"),
  },
  {
    path: "/last-name-generator",
    src: lnSrc,
    title: extractConst(lnSrc, "TITLE"),
    desc: extractConst(lnSrc, "DESCRIPTION"),
    startsWith: "Last Name Generator:",
    titleHooks: ["485+", "Real Surnames", "by Origin", "Free"],
    descHooks: ["free random last name generator", "1–20", "485+ real surnames with meanings", "22 origins", "irish, italian, japanese", "1-click copy", "no login"],
    linkTargets: ["/surname-generator", "/random-name-generator", "/middle-name-generator", "/character-name-generator", "/random-character-generator", "/fantasy-name-generator", "/dnd-name-generator", "/paladin-name-generator", "/discord-name-generator"],
    checkLinks: (href) => lnSrc.includes(`"${href}"`),
    extra: () =>
      /title:\s*\{\s*absolute:\s*TITLE\s*\}/.test(lnSrc) &&
      lnSrc.includes('heading={["Last Name Generator:", "485+ Real Surnames by Origin & Meaning"]}') &&
      lnSrc.includes("compactHeroOnMobile") &&
      lnSrc.includes('updated="2026-12-19"') &&
      lnSrc.includes("What makes this free last name generator better for writers and RPG characters?") &&
      (lnSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      lnSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !lnSrc.includes("next/link"),
  },
  {
    path: "/question-of-the-day/christmas",
    src: `${xmasPageSrc}\n${CHRISTMAS_QOTD_CONFIG.metaTitle}\n${CHRISTMAS_QOTD_CONFIG.metaDescription}\n${CHRISTMAS_QOTD_CONFIG.intro}`,
    title: CHRISTMAS_QOTD_CONFIG.metaTitle,
    desc: CHRISTMAS_QOTD_CONFIG.metaDescription,
    startsWith: "Question of the Day Christmas Edition:",
    titleHooks: ["Question of the Day Christmas Edition", "40 Free Printable"],
    descHooks: ["christmas question of the day", "christmas edition 2026", "40 free printable prompts", "kids, classroom, parties & work", "5-day planner", "no login"],
    linkTargets: ["/charades/christmas", "/christmas-name-generator", "/trivia-questions/christmas", "/would-you-rather/christmas", "/this-or-that/christmas", "/secret-santa-generator", "/classroom-noise-monitor/christmas", "/funny-question-of-the-day", "/question-of-the-day/december"],
    checkLinks: (href) => CHRISTMAS_QOTD_CONFIG.relatedLinks.some((l) => l.href === href),
    extra: () =>
      /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/.test(xmasPageSrc) &&
      xmasPageSrc.includes("twitter:") &&
      CHRISTMAS_QOTD_CONFIG.title === "Question of the Day Christmas Edition (40 Free Prompts)" &&
      CHRISTMAS_QOTD_CONFIG.eyebrow.includes("Countdown") &&
      CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150 &&
      CHRISTMAS_QOTD_CONFIG.updated === "2026-12-19" &&
      CHRISTMAS_QOTD_CONFIG.faqSchema === true &&
      CHRISTMAS_QOTD_CONFIG.faq.length >= 13 &&
      CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.includes("Question of the Day Christmas Edition for December 19–25")) &&
      (xmasPageSrc.match(/<FaqSchema\b/g) || []).length === 0 &&
      xmasPageSrc.includes("alternates: { canonical: config.path }") &&
      new Set(CHRISTMAS_QOTD_CONFIG.relatedLinks.map((l) => l.href)).size === CHRISTMAS_QOTD_CONFIG.relatedLinks.length,
  },
  {
    path: "/topics/random-questions-to-ask-friends",
    src: `${friendsArticle.metaTitle}\n${friendsArticle.metaDescription}\n${friendsArticle.heroTitle}\n${friendsArticle.heroSubtitle}\n${friendsArticle.directAnswer}`,
    title: seoTitle(friendsArticle.metaTitle),
    desc: friendsArticle.metaDescription,
    startsWith: "Random Questions to Ask Your Friends:",
    titleHooks: ["Random Questions to Ask Your Friends", "70", "Funny & Deep"],
    descHooks: ["70 random questions to ask your friends", "funny, deep, weird & this-or-that", "6 vibes", "instant 1-click picker", "chat copy", "pdf", "free, no login"],
    linkTargets: ["/topics/questions-to-ask-at-a-party", "/question-of-the-day/christmas", "/wheel-of-names", "/coin-flip", "/most-likely-to", "/friends-wrapped", "/question-generator", "/this-or-that", "/truth-or-dare"],
    checkLinks: (href) => friendsArticle.relatedLinks.some((l) => l.href === href),
    extra: () =>
      friendsArticle.heroTitle === "70 Random Questions to Ask Your Friends (Funny, Deep & Weird)" &&
      friendsArticle.heroSubtitle.includes("random questions to ask your friends") &&
      friendsArticle.lastModified === "2026-12-19" &&
      friendsArticle.faq.length >= 12 &&
      friendsArticle.faq.some((f) => f.question.includes("funniest and deepest random questions to ask your friends")) &&
      articleToPages["random-questions-to-ask-friends"].tools.some((t) => t.href === "/question-of-the-day/christmas") &&
      articleToPages["random-questions-to-ask-friends"].tools.some((t) => t.href === "/coin-flip") &&
      topicsPageSrc.includes('"@type": "FAQPage"') &&
      topicsPageSrc.includes("canonical: `/topics/${article.slug}`") &&
      topicsPageSrc.includes("languages: hreflangAlternates(`/topics/${article.slug}`)"),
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

console.log("PASS Item #1784 Wave-29 4-page 0-new-page CTR rescue & guardrails verified");
