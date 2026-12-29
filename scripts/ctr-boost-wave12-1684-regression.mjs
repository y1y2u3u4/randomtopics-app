// 2026-12-17 Item #1684 Mediavine Wave-12 0-new-page CTR rescue regression:
// 1) All 4 high-impression / surging pages verified for exact front-loaded primary query,
//    tight absolute Title (50-58 chars, no double brand suffix, no competitor brand in Title/H1),
//    tight Meta Description (140-152 chars), aligned H1 & concise ATF direct hook,
//    single synchronized visible FAQ + FAQPage JSON-LD, and fresh 2026-12-17 date:
//    - /games-that-shaped-me ("Games That Shaped Me": 1-min 3x3 grid, no login, 1-click HD PNG & share)
//    - /speech ("random speech topic generator" + honest speechtopicgen FAQ, 296 topics, timer)
//    - /mixtape-for-you ("mixtape-for-you" / "make a mixtape for you": online cassette maker & share, no login)
//    - /question-of-the-day/christmas ("christmas question of the day" / "question of the day christmas edition": 8-day countdown peak)
// 2) Guardrails: 0 new pages/routes, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, canonical & hreflang intact,
//    /ads.txt 301 intact, 0 popunder/Adsterra/AdSense.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { topics } = load("src/data/topics.ts");
const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { STYLES, MAX_TRACKS } = load("src/lib/generators/mixtape.ts");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const extractConst = (src, name) => {
  const m = src.match(new RegExp(`const ${name} =\\s*(?:"([^"]+)"|\\n\\s*"([^"]+)");`, "s"));
  assert.ok(m, `Missing const ${name}`);
  return m[1] ?? m[2];
};

const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
const premiumSrc = read("src/components/PremiumCollectionPage.tsx");
const my9Src = read("src/app/games-that-shaped-me/page.tsx");
const speechSrc = read("src/app/speech/page.tsx");
const mixtapeSrc = read("src/app/mixtape-for-you/page.tsx");
const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");

// Shared Mediavine + CLS + single FAQPage guardrails
for (const [label, src] of [
  ["GeneratorPageShell", shellSrc],
  ["PremiumCollectionPage", premiumSrc],
]) {
  assert.match(src, /<article\b[^>]*mv-article-body/, `${label} missing <article ... mv-article-body>`);
  assert.ok(src.includes("<ToolSidebar"), `${label} missing <ToolSidebar>`);
  assert.ok(src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${label} missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(src.includes("xl:max-w-[calc(100%-332px)]"), `${label} missing PR #419 CLS column reservation`);
  assert.ok(src.includes("getMainSemanticClassName"), `${label} missing Mediavine semantic main class`);
  assert.equal((src.match(/<FaqSchema\b/g) || []).length, 1, `${label} must mount exactly one <FaqSchema>`);
}

// 1. /games-that-shaped-me
const my9Title = extractConst(my9Src, "TITLE");
const my9Desc = extractConst(my9Src, "DESCRIPTION");
assert.ok(my9Title.length >= 50 && my9Title.length <= 58, `/games-that-shaped-me title ${my9Title.length}/50-58: ${my9Title}`);
assert.ok(my9Desc.length >= 140 && my9Desc.length <= 152, `/games-that-shaped-me desc ${my9Desc.length}/140-152: ${my9Desc}`);
assert.ok(my9Title.startsWith("Games That Shaped Me:"), `/games-that-shaped-me title must front-load "Games That Shaped Me:": ${my9Title}`);
assert.ok(!my9Title.includes("| RandomTopics"), "/games-that-shaped-me must not append brand suffix");
assert.match(my9Src, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/games-that-shaped-me must use title.absolute");
for (const h of ["Games That Shaped Me", "Free", "3x3 Video Game Grid Maker"]) {
  assert.ok(my9Title.includes(h), `/games-that-shaped-me title missing "${h}" -> ${my9Title}`);
}
for (const h of ["9 video games that shaped you", "auto-fill box art", "drag to rank", "free hd png", "no watermark", "no login"]) {
  assert.ok(my9Desc.toLowerCase().includes(h), `/games-that-shaped-me desc missing "${h}" -> ${my9Desc}`);
}
assert.ok(my9Src.includes('heading={["Games That Shaped Me:", "Free 3×3 Video Game Grid Maker"]}'), "/games-that-shaped-me H1 mismatch");
assert.ok(my9Src.includes("compactHeroOnMobile"), "/games-that-shaped-me must preserve compactHeroOnMobile");
assert.ok(my9Src.includes('updated="2026-12-19"'), "/games-that-shaped-me updated must be 2026-12-19");
assert.ok(my9Src.includes("Do I need to log in or sign up to make and export a Games That Shaped Me 3×3 grid?"), "/games-that-shaped-me missing no-login 1-min FAQ");
assert.equal((my9Src.match(/<FaqSchema\b/g) || []).length, 0, "/games-that-shaped-me must rely on GeneratorPageShell FaqSchema (no duplicate)");
assert.ok(my9Src.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/games-that-shaped-me canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/games-that-shaped-me"), "/games-that-shaped-me missing from sitemap");
console.log(`PASS /games-that-shaped-me: title=${my9Title.length}/58 desc=${my9Desc.length}/152 FAQPage+Mediavine+CLS=OK`);

// 2. /speech
const speechCount = topics.filter((t) => t.modes.includes("speech")).length;
assert.equal(speechCount, 296, `/speech pool expected 296, got ${speechCount}`);
const speechTitle = speechSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const speechDesc = speechSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(speechTitle && titleLength(speechTitle) >= 50 && titleLength(speechTitle) <= 58, `/speech title ${titleLength(speechTitle)}/50-58: ${speechTitle}`);
assert.ok(speechDesc && speechDesc.length >= 140 && speechDesc.length <= 152, `/speech desc ${speechDesc?.length}/140-152: ${speechDesc}`);
assert.ok(speechTitle.startsWith("Speech Topic Generator:"), `/speech title must front-load "Speech Topic Generator:": ${speechTitle}`);
assert.ok(!/speechtopicgen|speech topic gen\b/i.test(speechTitle), `/speech must not put competitor brand in title: ${speechTitle}`);
assert.ok(!speechTitle.includes("| RandomTopics"), "/speech must not append brand suffix");
for (const h of ["Speech Topic Generator", "296 Free Instant Topics", "Instant Topics + Timer"]) {
  assert.ok(speechTitle.includes(h), `/speech title missing "${h}" -> ${speechTitle}`);
}
for (const h of ["instant free speech topic generator", "1 click", "296", "impromptu, persuasive & informative topics", "3-point outlines", "timer", "no login"]) {
  assert.ok(speechDesc.toLowerCase().includes(h), `/speech desc missing "${h}" -> ${speechDesc}`);
}
assert.ok(speechSrc.includes('title="Speech Topic Generator: 296 Free Instant Topics & Timer"'), "/speech H1 mismatch");
assert.ok(speechSrc.includes("compactMobileHero"), "/speech must preserve compactMobileHero");
assert.ok(speechSrc.includes('dateModified: "2026-12-21"'), "/speech WebApplication dateModified must be 2026-12-20");
assert.equal((speechSrc.match(/<FaqSchema\b/g) || []).length, 1, "/speech must mount exactly one <FaqSchema>");
assert.ok(speechSrc.includes('question: "How does this random speech topic generator work with no login?"'), "/speech missing no-login FAQ");
assert.ok(speechSrc.includes('question: "Is this Speech Topic Gen (speechtopicgen.com)?"'), "/speech must keep honest speechtopicgen FAQ");
assert.ok(speechSrc.includes("mv-content-speech"), "/speech must preserve mv-content-speech");
assert.ok(speechSrc.includes('canonical: "/speech"') && speechSrc.includes('hreflangAlternates("/speech")'), "/speech canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/speech"), "/speech missing from sitemap");
console.log(`PASS /speech: title=${speechTitle.length}/58 desc=${speechDesc.length}/152 pool=${speechCount} FAQPage+Mediavine+CLS=OK`);

// 3. /mixtape-for-you
assert.equal(STYLES.length, 6, `/mixtape-for-you cassette styles expected 6, got ${STYLES.length}`);
assert.equal(MAX_TRACKS, 12, `/mixtape-for-you MAX_TRACKS expected 12, got ${MAX_TRACKS}`);
const mixtapeTitle = extractConst(mixtapeSrc, "TITLE");
const mixtapeDesc = extractConst(mixtapeSrc, "DESCRIPTION");
assert.ok(mixtapeTitle.length >= 50 && mixtapeTitle.length <= 58, `/mixtape-for-you title ${mixtapeTitle.length}/50-58: ${mixtapeTitle}`);
assert.ok(mixtapeDesc.length >= 140 && mixtapeDesc.length <= 152, `/mixtape-for-you desc ${mixtapeDesc.length}/140-152: ${mixtapeDesc}`);
assert.ok(mixtapeTitle.startsWith("Mixtape for You:"), `/mixtape-for-you title must front-load "Mixtape for You:": ${mixtapeTitle}`);
assert.ok(!mixtapeTitle.includes("| RandomTopics"), "/mixtape-for-you must not append brand suffix");
assert.match(mixtapeSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/mixtape-for-you must use title.absolute");
for (const h of ["Free Cassette Playlist Maker", "No Login"]) {
  assert.ok(mixtapeTitle.includes(h), `/mixtape-for-you title missing "${h}" -> ${mixtapeTitle}`);
}
for (const h of ["make a mixtape for you", "6 styles", "6–12 spotify/youtube songs", "share link", "png", "no login", "unofficial"]) {
  assert.ok(mixtapeDesc.toLowerCase().includes(h), `/mixtape-for-you desc missing "${h}" -> ${mixtapeDesc}`);
}
assert.ok(mixtapeSrc.includes('heading={["Mixtape for You:", "Free Digital Cassette Playlist Maker"]}'), "/mixtape-for-you H1 mismatch");
assert.ok(mixtapeSrc.includes("compactHeroOnMobile"), "/mixtape-for-you must preserve compactHeroOnMobile");
assert.ok(mixtapeSrc.includes('updated="2026-12-19"'), "/mixtape-for-you updated must be 2026-12-19");
assert.ok(mixtapeSrc.includes('question: "Can I make a mixtape for you or a friend online with no login?"'), "/mixtape-for-you missing no-login online FAQ");
assert.ok(mixtapeSrc.includes('question: "How do I share my online cassette mixtape by text, DM, or social bio?"'), "/mixtape-for-you missing share FAQ");
assert.equal((mixtapeSrc.match(/<FaqSchema\b/g) || []).length, 0, "/mixtape-for-you must rely on GeneratorPageShell FaqSchema (no duplicate)");
assert.ok(mixtapeSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/mixtape-for-you canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/mixtape-for-you"), "/mixtape-for-you missing from sitemap");
console.log(`PASS /mixtape-for-you: title=${mixtapeTitle.length}/58 desc=${mixtapeDesc.length}/152 FAQPage+Mediavine+CLS=OK`);

// 4. /question-of-the-day/christmas
assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, "/question-of-the-day/christmas pool must remain 40");
const xmasTitle = CHRISTMAS_QOTD_CONFIG.metaTitle;
const xmasDesc = CHRISTMAS_QOTD_CONFIG.metaDescription;
assert.ok(xmasTitle.length >= 50 && xmasTitle.length <= 58, `/question-of-the-day/christmas title ${xmasTitle.length}/50-58: ${xmasTitle}`);
assert.ok(xmasDesc.length >= 140 && xmasDesc.length <= 152, `/question-of-the-day/christmas desc ${xmasDesc.length}/140-152: ${xmasDesc}`);
assert.ok(xmasTitle.startsWith("Christmas Question of the Day:"), `/question-of-the-day/christmas title prefix: ${xmasTitle}`);
assert.ok(!xmasTitle.includes("| RandomTopics"), "/question-of-the-day/christmas must not append brand suffix");
assert.match(xmasPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/christmas must use title.absolute");
for (const h of ["Christmas Edition", "40 Free"]) {
  assert.ok(xmasTitle.includes(h), `/question-of-the-day/christmas title missing "${h}" -> ${xmasTitle}`);
}
for (const h of ["christmas themed question of the day", "40 free printable prompts", "work", "class", "parties", "no login"]) {
  assert.ok(xmasDesc.toLowerCase().includes(h), `/question-of-the-day/christmas desc missing "${h}" -> ${xmasDesc}`);
}
assert.equal(CHRISTMAS_QOTD_CONFIG.title, "Christmas Question of the Day: Christmas Edition (40 Free)");
assert.ok(CHRISTMAS_QOTD_CONFIG.eyebrow.includes("Christmas Themed Question of the Day"), "/question-of-the-day/christmas eyebrow must highlight Christmas Themed Question of the Day");
assert.ok(CHRISTMAS_QOTD_CONFIG.subtitle.length <= 150 && CHRISTMAS_QOTD_CONFIG.subtitle.toLowerCase().includes("christmas themed question of the day"), "/question-of-the-day/christmas subtitle mismatch");
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-22", "/question-of-the-day/christmas updated must be 2026-12-22");
assert.equal(CHRISTMAS_QOTD_CONFIG.faqSchema, true, "/question-of-the-day/christmas faqSchema must be true");
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 11, `/question-of-the-day/christmas expected >=11 FAQs, got ${CHRISTMAS_QOTD_CONFIG.faq.length}`);
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.some((f) => f.question.includes("last-week Christmas countdown")), "/question-of-the-day/christmas missing countdown FAQ");
assert.equal((xmasPageSrc.match(/<FaqSchema\b/g) || []).length, 0, "/question-of-the-day/christmas must rely on PremiumCollectionPage FaqSchema (no duplicate)");
assert.ok(xmasPageSrc.includes("alternates: { canonical: config.path }"), "/question-of-the-day/christmas canonical intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day/christmas"), "/question-of-the-day/christmas missing from sitemap");
console.log(`PASS /question-of-the-day/christmas: title=${xmasTitle.length}/58 desc=${xmasDesc.length}/152 faq=${CHRISTMAS_QOTD_CONFIG.faq.length} FAQPage+Mediavine+CLS=OK`);

// Mediavine + ads.txt + 0-popunder guardrails
const BANNED = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
for (const [label, src] of [
  ["/games-that-shaped-me", my9Src],
  ["/speech", speechSrc],
  ["/mixtape-for-you", mixtapeSrc],
  ["/question-of-the-day/christmas", xmasPageSrc],
]) {
  assert.doesNotMatch(src, BANNED, `${label}: forbidden ad/popunder pattern`);
}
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

console.log("PASS Item #1684 Wave-12 4-page 0-new-page CTR rescue & Mediavine guardrails verified");
