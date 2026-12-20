// 2026-12-20 Item #1901 Mediavine Wave-43 0-new-page CTR rescue regression:
// 1) Verifies strict 0-new-page in-place Title (50-58 chars <=60, absolute, no brand suffix),
//    Meta Description (140-148 chars <=155), H1, and above-the-fold direct-answer hook upgrades
//    on 4 high-impression low-CTR / Christmas sprint pages:
//    - /nickname-generator (2,584 imp NEW/+73.4: free instant cool/cute/gaming nicknames)
//    - /question-of-the-day (4,866 imp 1.6%/+118.6 + qotd +61.5: Question of the Day & QOTD for class/teams/friends)
//    - /charades/christmas (2.2x surge 985 imp, final 5-day Christmas sprint: free word list + 1-tap draw + timer)
//    - /es/conversation (2,386 imp 0.7%/+78.4: natural Spanish CTR boost)
// 2) Guardrails: strict 0 new pages, Mediavine tag + PR #419 CLS reservation
//    (xl:max-w-[calc(100%-332px)]) intact, single FAQPage JSON-LD, native <a href> (0 next/link),
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra/AdSense/YMYL.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");
const sitemap = load("src/app/sitemap.ts").default;
const sitemapUrls = new Set(sitemap().map((e) => e.url));

const { CHRISTMAS_CHARADES_WORDS, CHRISTMAS_CHARADES_CATEGORIES } = load("src/data/charadesChristmas.ts");
assert.equal(CHRISTMAS_CHARADES_WORDS.length, 272, "CHRISTMAS_CHARADES_WORDS must remain 272");
assert.equal(CHRISTMAS_CHARADES_CATEGORIES.length, 6, "CHRISTMAS_CHARADES_CATEGORIES must remain 6");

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

// Shared GeneratorPageShell Mediavine + CLS + single FaqSchema guardrails
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<article\b[^>]*mv-article-body/, "GeneratorPageShell missing mv-article-body");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing <ToolSidebar>");
assert.ok(shellSrc.includes("TOOL_DESKTOP_SHELL_CLASS"), "GeneratorPageShell missing TOOL_DESKTOP_SHELL_CLASS");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS reservation");
assert.ok(shellSrc.includes("getMainSemanticClassName"), "GeneratorPageShell missing Mediavine semantic main class");
assert.equal((shellSrc.match(/<FaqSchema\b/g) || []).length, 1, "GeneratorPageShell must mount exactly one <FaqSchema>");

// 1. /nickname-generator
const nickSrc = read("src/app/nickname-generator/page.tsx");
const nickTitle = extractConst(nickSrc, "TITLE");
const nickDesc = extractConst(nickSrc, "DESCRIPTION");
assert.ok(nickTitle.length >= 50 && nickTitle.length <= 58, `/nickname-generator title ${nickTitle.length}/50-58: ${nickTitle}`);
assert.ok(nickDesc.length >= 140 && nickDesc.length <= 148, `/nickname-generator desc ${nickDesc.length}/140-148: ${nickDesc}`);
assert.ok(nickTitle.startsWith("Nickname Generator:"), `/nickname-generator title prefix: ${nickTitle}`);
assert.match(nickSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/nickname-generator must use title.absolute");
for (const h of ["Nickname Generator:", "Cool", "Cute", "Gaming", "Nicknames", "(Free)"]) {
  assert.ok(nickTitle.includes(h), `/nickname-generator title missing "${h}" -> ${nickTitle}`);
}
for (const h of ["free instant nickname generator", "150+", "cool, cute, gaming & funny nicknames", "50 custom picks", "1-click copy, no login"]) {
  assert.ok(nickDesc.toLowerCase().includes(h), `/nickname-generator desc missing "${h}" -> ${nickDesc}`);
}
assert.ok(nickSrc.includes('heading={["Nickname Generator:", "Free Instant Cool, Cute & Gaming Nicknames"]}'), "/nickname-generator H1 mismatch");
assert.ok(nickSrc.includes("Generate cool, cute, gaming, funny & BFF nicknames instantly"), "/nickname-generator ATF hook mismatch");
assert.ok(nickSrc.includes("compactHeroOnMobile"), "/nickname-generator compactHeroOnMobile intact");
assert.ok(nickSrc.includes('const UPDATED = "2026-12-20";'), "/nickname-generator UPDATED must be 2026-12-20");
assert.equal((nickSrc.match(/<FaqSchema\b/g) || []).length, 0, "/nickname-generator delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!nickSrc.includes("next/link"), "/nickname-generator must use native <a href>");
assert.ok(nickSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/nickname-generator canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/nickname-generator"), "/nickname-generator missing from sitemap");

// 2. /question-of-the-day
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const qotdTitleTpl = qotdSrc.match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
const qotdDesc = qotdSrc.match(/description:\s*`([^`]+)`/)?.[1];
assert.ok(qotdTitleTpl && qotdDesc, "/question-of-the-day missing title/description");
let maxQotdLen = 0;
for (let m = 0; m < 12; m++) {
  for (const d of [1, 15, 28]) {
    const label = new Date(Date.UTC(2026, m, d)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    const rendered = qotdTitleTpl.replace("${day}", label);
    maxQotdLen = Math.max(maxQotdLen, rendered.length);
    assert.ok(rendered.length >= 50 && rendered.length <= 58, `/question-of-the-day title ${rendered.length}/50-58 on ${label}: ${rendered}`);
  }
}
const qotdTitleSample = qotdTitleTpl.replace("${day}", "Dec 20, 2026");
assert.ok(qotdDesc.length >= 140 && qotdDesc.length <= 148, `/question-of-the-day desc ${qotdDesc.length}/140-148: ${qotdDesc}`);
assert.ok(qotdTitleSample.startsWith("Question of the Day ("), `/question-of-the-day title prefix: ${qotdTitleSample}`);
for (const h of ["Question of the Day", "QOTD", "Class & Work"]) {
  assert.ok(qotdTitleSample.includes(h), `/question-of-the-day title missing "${h}" -> ${qotdTitleSample}`);
}
for (const h of ["today's free question of the day (qotd)", "live vote", "classrooms, teams, slack & friends", "1-click copy", "120 daily prompts", "no login"]) {
  assert.ok(qotdDesc.toLowerCase().includes(h), `/question-of-the-day desc missing "${h}" -> ${qotdDesc}`);
}
assert.ok(qotdSrc.includes('Question <span className="gradient-text">of the Day</span>'), "/question-of-the-day H1 intact");
assert.ok(qotdSrc.includes("Today’s free Question of the Day (QOTD) &amp; live vote are ready below"), "/question-of-the-day ATF hook mismatch");
assert.ok(qotdSrc.includes('updated="2026-12-20"'), "/question-of-the-day updated must be 2026-12-20");
assert.equal((qotdSrc.match(/<FaqSchema\b/g) || []).length, 1, "/question-of-the-day must mount single <FaqSchema>");
assert.ok(qotdSrc.includes("mv-content-question-of-the-day") && qotdSrc.includes("xl:max-w-[calc(100%-332px)]"), "/question-of-the-day Mediavine/CLS intact");
assert.ok(!qotdSrc.includes("next/link"), "/question-of-the-day must use native <a href>");
assert.ok(qotdSrc.includes('alternates: { canonical: "/question-of-the-day", languages: hreflangAlternates("/question-of-the-day") }'), "/question-of-the-day canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/question-of-the-day"), "/question-of-the-day missing from sitemap");

// 3. /charades/christmas
const ccSrc = read("src/app/charades/christmas/page.tsx");
const ccTitle = extractConst(ccSrc, "TITLE", { COUNT: 272 });
const ccDesc = extractConst(ccSrc, "DESCRIPTION", { COUNT: 272, "CHRISTMAS_CHARADES_CATEGORIES.length": 6 });
assert.ok(ccTitle.length >= 50 && ccTitle.length <= 58, `/charades/christmas title ${ccTitle.length}/50-58: ${ccTitle}`);
assert.ok(ccDesc.length >= 140 && ccDesc.length <= 148, `/charades/christmas desc ${ccDesc.length}/140-148: ${ccDesc}`);
assert.ok(ccTitle.startsWith("Christmas Charades:"), `/charades/christmas title prefix: ${ccTitle}`);
assert.match(ccSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/charades/christmas must use title.absolute");
for (const h of ["Christmas Charades:", "272 Free Words", "1-Tap Draw + Timer"]) {
  assert.ok(ccTitle.includes(h), `/charades/christmas title missing "${h}" -> ${ccTitle}`);
}
for (const h of ["play christmas charades free", "272 holiday words, movies & songs", "6 themes", "1-click draw", "built-in timer", "scores", "print", "no login"]) {
  assert.ok(ccDesc.toLowerCase().includes(h), `/charades/christmas desc missing "${h}" -> ${ccDesc}`);
}
assert.ok(ccSrc.includes('heading={["Christmas Charades:", `${COUNT} Free Words, 1-Tap Draw & Timer`]}'), "/charades/christmas H1 mismatch");
assert.ok(ccSrc.includes("Tap below for an instant Christmas charades word from ${COUNT} family-safe holiday actions"), "/charades/christmas ATF hook mismatch");
assert.ok(ccSrc.includes("compactHeroOnMobile"), "/charades/christmas compactHeroOnMobile intact");
assert.ok(ccSrc.includes('updated="2026-12-20"'), "/charades/christmas updated must be 2026-12-20");
assert.equal((ccSrc.match(/<FaqSchema\b/g) || []).length, 0, "/charades/christmas delegates <FaqSchema> to GeneratorPageShell");
assert.ok(!ccSrc.includes("next/link"), "/charades/christmas must use native <a href>");
assert.ok(ccSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/charades/christmas canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/charades/christmas"), "/charades/christmas missing from sitemap");

// 4. /es/conversation
const esConvSrc = read("src/app/es/conversation/page.tsx");
const esConvTitle = esConvSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const esConvDesc = esConvSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(esConvTitle && esConvTitle.length >= 50 && esConvTitle.length <= 58, `/es/conversation title ${esConvTitle?.length}/50-58: ${esConvTitle}`);
assert.ok(esConvDesc && esConvDesc.length >= 140 && esConvDesc.length <= 148, `/es/conversation desc ${esConvDesc?.length}/140-148: ${esConvDesc}`);
assert.ok(esConvTitle.startsWith("Temas de Conversación:"), `/es/conversation title prefix: ${esConvTitle}`);
for (const h of ["¿De Qué Hablar?", "320 Ideas Gratis"]) {
  assert.ok(esConvTitle.includes(h), `/es/conversation title missing "${h}" -> ${esConvTitle}`);
}
for (const h of ["genera 320 temas de conversación al instante", "16 categorías", "pareja", "amigos", "citas", "whatsapp", "gratis y sin registro"]) {
  assert.ok(esConvDesc.toLowerCase().includes(h), `/es/conversation desc missing "${h}" -> ${esConvDesc}`);
}
assert.ok(esConvSrc.includes(`title: "${esConvTitle}"`), "/es/conversation openGraph.title synced");
assert.ok(esConvSrc.split(`"${esConvDesc}"`).length - 1 >= 3, "/es/conversation metadata/OG/WebApplication description synced");
assert.ok(esConvSrc.includes('title="Temas de Conversación: ¿De Qué Hablar? 320 Ideas Gratis"'), "/es/conversation H1 mismatch");
assert.ok(esConvSrc.includes("Pulsa Generar y saca 1 de 320 temas de conversación al instante"), "/es/conversation ATF hook mismatch");
assert.ok(esConvSrc.includes("compactMobileHero"), "/es/conversation compactMobileHero intact");
assert.ok(esConvSrc.includes('dateModified: "2026-12-20"'), "/es/conversation dateModified must be 2026-12-20");
assert.equal((esConvSrc.match(/<FaqSchema\b/g) || []).length, 1, "/es/conversation must mount single <FaqSchema>");
assert.ok(esConvSrc.includes("mv-content-conversation") && esConvSrc.includes("xl:max-w-[calc(100%-332px)]"), "/es/conversation Mediavine/CLS intact");
assert.ok(!esConvSrc.includes("next/link"), "/es/conversation must use native <a href>");
assert.ok(esConvSrc.includes('canonical: "/es/conversation"') && esConvSrc.includes('hreflangAlternates("/conversation")'), "/es/conversation canonical/hreflang intact");
assert.ok(sitemapUrls.has("https://randomtopics.app/es/conversation"), "/es/conversation missing from sitemap");

// Forbidden ad/YMYL + Mediavine + ads.txt guardrails
const BANNED_AD = /popunder|window\.open\s*\([^)]*blank|adsterra|adsbygoogle|doubleclick\.net|googlesyndication/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;
for (const [label, src] of [
  ["/nickname-generator", nickSrc],
  ["/question-of-the-day", qotdSrc],
  ["/charades/christmas", ccSrc],
  ["/es/conversation", esConvSrc],
]) {
  assert.doesNotMatch(src, BANNED_AD, `${label}: forbidden ad/popunder pattern`);
  assert.doesNotMatch(src, BANNED_YMYL, `${label}: forbidden YMYL pattern`);
}

const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay removed so /ads.txt 301 redirect works");
const redirects = await load("next.config.ts").default.redirects();
const adsTxtRule = redirects.find((r) => r.source === "/ads.txt");
assert.ok(adsTxtRule && adsTxtRule.statusCode === 301, "/ads.txt 301 redirect must remain intact");

console.log(
  `PASS Item #1901 Wave-43 4-page CTR rescue verified: /nickname-generator (${nickTitle.length}/${nickDesc.length}), /question-of-the-day (max ${maxQotdLen}/${qotdDesc.length}), /charades/christmas (${ccTitle.length}/${ccDesc.length}), /es/conversation (${esConvTitle.length}/${esConvDesc.length})`,
);
