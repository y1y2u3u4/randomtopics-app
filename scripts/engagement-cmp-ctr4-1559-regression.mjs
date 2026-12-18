// 2026-12-15 Item #1559: RandomTopics engagement/CMP/occlusion fix + 4 surging pages CTR regression (0 new pages)
// 1) Above-the-fold CTA & Mediavine adhesion clearance:
//    - GeneratorUI, LocaleTopicPicker, InlineQuestionGenerator, WheelOfNames place primary CTA first (order-1).
//    - GeneratorPageShell & LocaleToolPage use <header> (not <section>) so Mediavine's section-based model
//      never injects an in-content ad between H1 and the tool.
//    - Global scroll-padding-bottom & footer bottom padding clear Mediavine non-closeable adhesion bars.
// 2) PR #419 desktop streaming CLS 0.0000 guardrail (xl:max-w-[calc(100%-332px)]) enforced across ALL
//    TOOL_DESKTOP_SHELL_CLASS shells and custom head pages.
// 3) 4 surging pages CTR optimization (0 new pages, no other page titles touched):
//    - /topics/random-questions-to-ask-friends
//    - /random-theme-generator
//    - /debate/motions
//    - /ja/kyukyoku-no-nitaku
// 4) Guardrails: Mediavine tag intact, /ads.txt 301 intact, 0 custom cookie/CMP popup, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// 1. Above-the-fold CTA & adhesion clearance guardrails
const genUiSrc = read("src/components/generators/GeneratorUI.tsx");
const genUiJsx = genUiSrc.slice(genUiSrc.indexOf('id="tool"'));
assert.ok(genUiJsx.includes('className="order-1"'), "GeneratorUI: primary CTA must render order-1 above filters");
assert.ok(
  genUiJsx.indexOf("btn-generate") < genUiJsx.indexOf("filters.map"),
  "GeneratorUI: primary Generate button must precede filters in markup",
);

const localePickerSrc = read("src/components/LocaleTopicPicker.tsx");
assert.ok(
  localePickerSrc.indexOf("btn-generate") < localePickerSrc.indexOf("ui.chooseCategory"),
  "LocaleTopicPicker: primary draw button must precede category chips",
);

const inlineGenSrc = read("src/components/InlineQuestionGenerator.tsx");
assert.ok(
  inlineGenSrc.indexOf("btn-generate") < inlineGenSrc.indexOf("groups.length > 1"),
  "InlineQuestionGenerator: primary draw button must precede category filter chips",
);

const wheelOfNamesSrc = read("src/components/generators/WheelOfNames.tsx");
assert.ok(!wheelOfNamesSrc.includes("md:order-4"), "WheelOfNames: Spin CTA must stay order-1 on desktop (not pushed behind adhesion bar)");
assert.ok(wheelOfNamesSrc.includes('className="flex justify-center order-1 mb-3"'), "WheelOfNames: Spin CTA must stay order-1");

const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.match(shellSrc, /<header\s+className=/, "GeneratorPageShell: hero must use semantic <header> so Mediavine keeps Hero+Tool coupled");

const localeShellSrc = read("src/components/LocaleToolPage.tsx");
assert.match(localeShellSrc, /<header\s+className=/, "LocaleToolPage: hero must use semantic <header>");

const cssSrc = read("src/app/globals.css");
assert.ok(cssSrc.includes("scroll-padding-bottom: 112px"), "globals.css: must reserve scroll-padding-bottom for Mediavine adhesion bar");
const footerSrc = read("src/components/Footer.tsx");
assert.ok(footerSrc.includes("pb-28"), "Footer: must include pb-28 bottom clearance for Mediavine adhesion bar");

// 2. PR #419 desktop streaming CLS 0.0000 guardrail across ALL TOOL_DESKTOP_SHELL_CLASS consumers
const DESKTOP_SHELL_FILES = [
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/PremiumCollectionPage.tsx",
  "src/components/RandomPickerPage.tsx",
  "src/components/PurposeGeneratorPage.tsx",
  "src/components/NameGeneratorPage.tsx",
  "src/components/DeckListPage.tsx",
  "src/app/spin-the-wheel/page.tsx",
  "src/app/question-of-the-day/page.tsx",
  "src/app/charades/page.tsx",
  "src/app/would-you-rather/page.tsx",
  "src/app/this-or-that/page.tsx",
  "src/app/yo-mama-randomizer/page.tsx",
  "src/app/es/conversation/page.tsx",
];
for (const file of DESKTOP_SHELL_FILES) {
  const src = read(file);
  assert.ok(src.includes("TOOL_DESKTOP_SHELL_CLASS"), `${file}: missing TOOL_DESKTOP_SHELL_CLASS`);
  assert.ok(src.includes("xl:max-w-[calc(100%-332px)]"), `${file}: missing PR #419 xl:max-w-[calc(100%-332px)] CLS reservation`);
}

// 3. Verify 4 surging pages CTR metadata & H1 alignment
const { SEO_ARTICLES } = load("src/data/seoContent.ts");
const { seoTitle } = load("src/lib/seoTitle.ts");
const friends = SEO_ARTICLES.find((a) => a.slug === "random-questions-to-ask-friends");
assert.ok(friends, "Missing random-questions-to-ask-friends");
const friendsCount = friends.sections.reduce((n, s) => n + s.items.length, 0);
assert.equal(friendsCount, 70);
const friendsTitle = seoTitle(friends.metaTitle);
assert.ok(friendsTitle.length >= 50 && friendsTitle.length <= 60, `friends title ${friendsTitle.length}/50-60: ${friendsTitle}`);
assert.ok(friendsTitle.startsWith("Random Questions to Ask Your Friends"), `friends title prefix: ${friendsTitle}`);
assert.ok(friends.metaDescription.length >= 135 && friends.metaDescription.length <= 152, `friends desc ${friends.metaDescription.length}`);
assert.ok(friends.heroTitle.includes("Random Questions to Ask Your Friends") && friends.heroTitle.includes("70"), `friends H1: ${friends.heroTitle}`);
assert.ok(
  read("src/app/topics/[slug]/page.tsx").includes('article.slug === "random-questions-to-ask-friends"'),
  "/topics/random-questions-to-ask-friends must mount InlineQuestionGenerator for 1-click engagement",
);

const { THEMES } = load("src/lib/generators/themes.ts");
const themeSrc = read("src/app/random-theme-generator/page.tsx");
const themeTitle = themeSrc
  .match(/const TITLE = `([^`]+)`;/)?.[1]
  ?.replace("${THEMES.length}", String(THEMES.length));
const themeDesc = themeSrc
  .match(/const DESCRIPTION = `([^`]+)`;/)?.[1]
  ?.replace("${THEMES.length}", String(THEMES.length));
assert.ok(themeTitle && themeTitle.length >= 50 && themeTitle.length <= 60, `theme title ${themeTitle?.length}/50-60: ${themeTitle}`);
assert.ok(themeTitle.startsWith("Random Theme Generator"), `theme title prefix: ${themeTitle}`);
assert.ok(themeDesc && themeDesc.length >= 135 && themeDesc.length <= 152, `theme desc ${themeDesc?.length}: ${themeDesc}`);
assert.ok(!themeSrc.includes("next/link"), "/random-theme-generator: must use native <a href>");
assert.ok(themeSrc.includes('heading={["Random Theme Generator:", "Free Instant Ideas"]}'), "/random-theme-generator: H1 promise missing");

const motionsSrc = read("src/app/debate/motions/page.tsx");
const motionsTitle = motionsSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const motionsDesc = motionsSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(motionsTitle && motionsTitle.length >= 50 && motionsTitle.length <= 60, `motions title ${motionsTitle?.length}/50-60: ${motionsTitle}`);
assert.ok(motionsTitle.startsWith("Debate Motions"), `motions title prefix: ${motionsTitle}`);
assert.ok(motionsDesc && motionsDesc.length >= 135 && motionsDesc.length <= 152, `motions desc ${motionsDesc?.length}: ${motionsDesc}`);
assert.ok(motionsSrc.includes("104 Debate"), "/debate/motions: H1 must match 104 motions");
assert.ok(motionsSrc.includes("(This House Would)"), "/debate/motions: H1 must promise This House Would format");

const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const jaNitaku = JA_BATCH1.find((p) => p.path === "/ja/kyukyoku-no-nitaku");
assert.ok(jaNitaku, "Missing /ja/kyukyoku-no-nitaku");
const jaTotal = jaNitaku.groups.reduce((n, g) => n + g.topics.length, 0);
const jaTitle = jaNitaku.metaTitle.replaceAll("{n}", String(jaTotal));
const jaDesc = jaNitaku.description.replaceAll("{n}", String(jaTotal));
assert.ok(jaTitle.length <= 32, `ja title ${jaTitle.length}/32: ${jaTitle}`);
assert.ok(jaTitle.startsWith("究極の二択") && jaTitle.includes("どっち派") && jaTitle.includes("無料") && jaTitle.includes("ランダム"), `ja title hooks: ${jaTitle}`);
assert.ok(jaDesc.length >= 60 && jaDesc.length <= 80, `ja desc ${jaDesc.length}/60-80: ${jaDesc}`);
assert.ok(jaDesc.includes("7ジャンル") && jaDesc.includes("どっち派") && jaDesc.includes("登録不要"), `ja desc hooks: ${jaDesc}`);
assert.ok(jaNitaku.title.includes("どっち派") && jaNitaku.title.includes("無料ランダム出題"), `ja H1: ${jaNitaku.title}`);

// 4. Mediavine & zero-dual-CMP guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script must remain intact in src/app/layout.tsx",
);
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must remain absent so /ads.txt 301 works");
assert.ok(!/cookie-?banner|cookie-?consent|fundingchoices|quantcast|onetrust/i.test(layoutSrc), "layout.tsx must not mount a second CMP");

console.log(
  `PASS Item #1559 engagement/CMP/CLS (${DESKTOP_SHELL_FILES.length} shells) + 4-page CTR: friends(${friendsTitle.length}), theme(${themeTitle.length}), motions(${motionsTitle.length}), ja(${jaTitle.length})`,
);
