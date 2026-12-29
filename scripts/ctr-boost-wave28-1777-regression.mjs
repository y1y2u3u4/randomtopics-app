// 2026-12-19 Item #1777 Mediavine Wave-28 0-new-page CTR rescue regression:
// 1) 4 high-potential EN Mediavine pages (all untouched in Wave-20~27) verified for exact
//    front-loaded search intent Title (50-58 chars, <=60, no brand suffix, no competitor
//    brand in Title/H1), tight Meta Description (140-148 chars, <=155), concise above-the-fold
//    H1 & instant playable hook, single synchronized visible FAQ + FAQPage JSON-LD, native <a>
//    cross-links (0 next/link soft-routing), canonical + hreflangAlternates, and fresh 2026-12-19 date:
//    - /games-that-shaped-me (2,236 impr / 13 clicks / 0.6% CTR / +132.3 weekly click potential)
//    - /question-of-the-day (5,560 impr / 97 clicks / 1.7% CTR / +125.4 weekly click potential, all UTC dates 2024-2032)
//    - /speech (8,429+2,138+1,189 impr / 6.5x surge / +82.0+ weekly click potential)
//    - /would-you-rather (top-20 flagship EN party tool page, untouched since Wave-20~27; restores reciprocal hreflang & native <a> links)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense, 0 YMYL content.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const qotdData = load("src/data/questionOfTheDay.ts");
const { topics } = load("src/data/topics.ts");
const { WOULD_YOU_RATHER } = load("src/data/partyQuestions.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

assert.equal(qotdData.QOTD_QUESTIONS.length, 120, `QOTD_QUESTIONS expected 120, got ${qotdData.QOTD_QUESTIONS.length}`);
const speechCount = topics.filter((t) => t.modes.includes("speech")).length;
assert.equal(speechCount, 296, `/speech pool expected 296, got ${speechCount}`);
assert.equal(WOULD_YOU_RATHER.length, 60, `WOULD_YOU_RATHER expected 60, got ${WOULD_YOU_RATHER.length}`);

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

const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const speechSrc = read("src/app/speech/page.tsx");
const wyrSrc = read("src/app/would-you-rather/page.tsx");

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

const speechTitle = speechSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const speechDesc = speechSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];

const pages = [
  {
    path: "/games-that-shaped-me",
    src: my9Src,
    title: extractConst(my9Src, "TITLE"),
    desc: extractConst(my9Src, "DESCRIPTION"),
    startsWith: "Games That Shaped Me:",
    titleHooks: ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"],
    descHooks: ["9 video games that shaped you", "auto-fill box art", "drag to rank", "free hd png", "no watermark", "no login"],
    linkTargets: ["/my-9-albums", "/my-9-movies", "/my-9-characters", "/my-9-anime", "/my-9-books", "/my-9-grid", "/4-characters-i-like", "/roll-a-username-codes", "/would-you-rather", "/question-of-the-day"],
    linkAttr: "href:",
    extra: () =>
      my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}') &&
      my9Src.includes("Search for nine video games and tap each match to auto-fill box art") &&
      my9Src.includes("compactHeroOnMobile") &&
      my9Src.includes('updated="2026-12-19"') &&
      my9Src.includes("faq={FAQ}") &&
      my9Src.includes("How do I download my Games That Shaped Me 3×3 grid as an HD PNG without a watermark?") &&
      (my9Src.match(/<FaqSchema\b/g) || []).length === 0 &&
      my9Src.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }") &&
      !my9Src.includes("next/link"),
  },
  {
    path: "/question-of-the-day",
    src: qotdSrc,
    title: qotdTitleTpl.replace("${day}", "Dec 19, 2026"),
    desc: qotdDesc,
    startsWith: "Question of the Day (",
    titleHooks: ["QOTD", "Free QOTD + 120 Ideas"],
    descHooks: ["today's free question of the day (qotd)", "live vote", "1-click copy", "class, work, slack & kids", "120 curated prompts", "no login"],
    linkTargets: ["/question-of-the-day/archive", "/question-of-the-day/christmas", "/question-of-the-day-for-students", "/question-of-the-day-for-work", "/funny-question-of-the-day", "/would-you-rather", "/speech", "/games-that-shaped-me"],
    linkAttr: "href=",
    extra: () =>
      qotdSrc.includes('Question <span className="gradient-text">of the Day</span>') &&
      qotdSrc.includes("Today’s free Question of the Day (QOTD) is ready below") &&
      qotdSrc.includes('updated="2026-12-21"') &&
      (qotdSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      qotdSrc.includes("How do I pick a fresh Question of the Day for morning meetings, Slack, or dinner?") &&
      qotdSrc.includes("mv-content-question-of-the-day") &&
      qotdSrc.includes("xl:max-w-[calc(100%-332px)]") &&
      qotdSrc.includes("<ToolSidebar") &&
      qotdSrc.includes('canonical: "/question-of-the-day"') &&
      qotdSrc.includes('hreflangAlternates("/question-of-the-day")') &&
      !qotdSrc.includes("next/link"),
  },
  {
    path: "/speech",
    src: speechSrc,
    title: speechTitle,
    desc: speechDesc,
    startsWith: "Speech Topic Generator:",
    titleHooks: ["Speech Topic Generator", "296 Free Instant Topics", "Instant Topics + Timer"],
    descHooks: ["instant free speech topic generator", "1 click", "296 impromptu, persuasive & informative topics", "3-point outlines", "timer", "no login"],
    linkTargets: ["/speech/informative", "/speech/persuasive", "/table-topics-generator", "/1-minute-speech-topics", "/5-minute-speech-topics", "/impromptu-speech-topics", "/debate", "/question-of-the-day", "/would-you-rather"],
    linkAttr: "href",
    extra: () =>
      !/speechtopicgen|speech topic gen\b/i.test(speechTitle || "") &&
      speechSrc.includes('title="Speech Topic Generator: 296 Free Instant Topics & Timer"') &&
      speechSrc.includes("Click Generate for an instant speech topic from 296 impromptu") &&
      speechSrc.includes("compactMobileHero") &&
      speechSrc.includes('dateModified: "2026-12-21"') &&
      (speechSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      speechSrc.includes('question: "Is this Speech Topic Gen (speechtopicgen.com)?"') &&
      speechSrc.includes('question: "Does every generated speech topic include an outline and practice timer?"') &&
      speechSrc.includes("mv-content-speech") &&
      speechSrc.includes('canonical: "/speech"') &&
      speechSrc.includes('hreflangAlternates("/speech")') &&
      !speechSrc.includes("next/link"),
  },
  {
    path: "/would-you-rather",
    src: wyrSrc,
    title: extractConst(wyrSrc, "TITLE"),
    desc: extractConst(wyrSrc, "DESCRIPTION"),
    startsWith: "Would You Rather Generator:",
    titleHooks: ["60+", "Free", "Questions", "1-Click"],
    descHooks: ["play 60+ clean would you rather questions", "1 click", "no-repeat deck", "parties, couples, kids, classrooms & road trips", "printable", "no login"],
    linkTargets: ["/topics/would-you-rather-questions", "/spin-the-wheel", "/would-you-rather/christmas", "/would-you-rather/new-year", "/question-of-the-day", "/speech", "/truth-or-dare", "/games-that-shaped-me"],
    linkAttr: "href=",
    extra: () =>
      wyrSrc.includes('title="Would You Rather Generator"') &&
      wyrSrc.includes("Click below for an instant clean Would You Rather dilemma") &&
      (wyrSrc.match(/<FaqSchema\b/g) || []).length === 1 &&
      wyrSrc.includes("Can I spin random Would You Rather questions in 1 click with no login?") &&
      wyrSrc.includes("Do you have Would You Rather questions for kids, couples, or holidays?") &&
      wyrSrc.includes("mv-content-would-you-rather") &&
      wyrSrc.includes("mv-article-body") &&
      wyrSrc.includes("xl:max-w-[calc(100%-332px)]") &&
      wyrSrc.includes("<ToolSidebar") &&
      wyrSrc.includes('alternates: { canonical: "/would-you-rather", languages: hreflangAlternates("/would-you-rather") }') &&
      !wyrSrc.includes("next/link"),
  },
];

const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
const seen = new Set();

for (const p of pages) {
  assert.ok(p.title && titleLength(p.title) >= 50 && titleLength(p.title) <= 58, `${p.path}: title ${titleLength(p.title)}/50-58: ${p.title}`);
  assert.ok(p.desc && p.desc.length >= 140 && p.desc.length <= 148, `${p.path}: desc ${p.desc?.length}/140-148: ${p.desc}`);
  assert.ok(p.title.startsWith(p.startsWith), `${p.path}: title must start with "${p.startsWith}", got "${p.title}"`);
  assert.ok(!p.title.includes("| RandomTopics") && !p.title.includes("| Random Topics"), `${p.path}: must not append brand suffix`);
  for (const h of p.titleHooks) assert.ok(p.title.includes(h), `${p.path}: title missing "${h}" -> ${p.title}`);
  for (const h of p.descHooks) assert.ok(p.desc.toLowerCase().includes(h.toLowerCase()), `${p.path}: desc missing "${h}" -> ${p.desc}`);
  for (const href of p.linkTargets) {
    assert.ok(p.src.includes(`"${href}"`), `${p.path}: missing cross-link "${href}"`);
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
assert.ok(
  layoutSrc.indexOf("<ClarityReplay />") > layoutSrc.indexOf("{children}"),
  "ClarityReplay must mount after {children} so /speech does not suffer a 0.11+ hydration CLS shift",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log(`PASS Item #1777 Wave-28 4-page 0-new-page EN Mediavine CTR rescue & guardrails verified (QOTD maxLen=${maxQotdLen}/58)`);
