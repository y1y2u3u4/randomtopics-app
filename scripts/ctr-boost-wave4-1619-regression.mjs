// 2026-12-16 Item #1619 Mediavine Wave-4 dual-engine CTR & bidirectional interlinking regression (0 new pages):
// 1) All 4 dual-engine surging pages verified for front-loaded Google & Bing query alignment,
//    tight Title & Meta Description limits, aligned H1 & above-the-fold value hook,
//    expanded FAQ + FAQPage JSON-LD, and idiomatic Japanese on /ja/* pages:
//    - /random-person-generator (EN: Title <= 58, Desc 140–152)
//    - /debate/motions (EN: Title <= 58, Desc 140–152)
//    - /ja/kyukyoku-no-nitaku (JA: Title <= 32, Desc 60–80, 150 topics, 恋愛 front-loaded)
//    - /ja/gesture-game-odai (JA: Title <= 32, Desc 60–80, 154 topics)
// 2) Bidirectional internal links between these 4 pages and high-traffic related hubs verified.
// 3) Guardrails: 0 new pages/routes, Mediavine tag + CLS reservation intact,
//    canonical & hreflang intact, /ads.txt 301 intact, 0 popunder/Adsterra.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { JOBS } = load("src/lib/generators/randomPerson.ts");
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const { tryNextFor } = load("src/lib/localePageRegistry.ts");
const { NEXT_STEPS } = load("src/data/nextCards.ts");
const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");

// 1. /random-person-generator
const personSrc = read("src/app/random-person-generator/page.tsx");
assert.match(personSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-person-generator: must use title.absolute");
const personTitle = (
  personSrc.match(/const TITLE = (?:"([^"]+)"|`([^`]+)`);/)?.[1] ??
  personSrc.match(/const TITLE = (?:"([^"]+)"|`([^`]+)`);/)?.[2]
)?.replace("${JOBS.length}", String(JOBS.length));
const personDesc = personSrc
  .match(/const DESCRIPTION = `([^`]+)`;/)?.[1]
  ?.replace("${JOBS.length}", String(JOBS.length));
assert.ok(personTitle && personTitle.length >= 50 && personTitle.length <= 58, `/random-person-generator title ${personTitle?.length}/50-58: ${personTitle}`);
assert.ok(personDesc && personDesc.length >= 140 && personDesc.length <= 152, `/random-person-generator desc ${personDesc?.length}/140-152: ${personDesc}`);
assert.ok(personTitle.startsWith("Random Person Generator:"), `/random-person-generator title prefix: ${personTitle}`);
for (const h of ["Free Online", "Profiles", "No Signup"]) assert.ok(personTitle.includes(h), `/random-person-generator title missing "${h}"`);
for (const h of ["random person", "free online", `${JOBS.length} jobs`, "1–20 profiles", "no signup"]) {
  assert.ok(personDesc.toLowerCase().includes(h.toLowerCase()), `/random-person-generator desc missing "${h}"`);
}
assert.ok(personSrc.includes('heading={["Random Person Generator:", "Free Online Instant Profiles"]}'), "/random-person-generator: H1 missing");
assert.ok(personSrc.includes("compactHeroOnMobile"), "/random-person-generator: compactHeroOnMobile must be enabled");
assert.ok(personSrc.includes('updated="2026-12-22"'), "/random-person-generator: updated date must be 2026-12-22");
assert.ok(personSrc.includes("Can I generate 10 or 20 random people at once?"), "/random-person-generator: batch FAQ missing");
assert.ok(personSrc.includes("Can I filter random people by gender, age group or genre?"), "/random-person-generator: filter FAQ missing");
assert.ok(personSrc.includes("alternates: { canonical: PATH, languages: hreflangAlternates(PATH) }"), "/random-person-generator: canonical/hreflang must stay intact");

// Bidirectional links for /random-person-generator
for (const href of ["/random-character-generator", "/character-name-generator", "/last-name-generator", "/random-superpower-generator", "/random-drawing-generator"]) {
  assert.ok(personSrc.includes(`"${href}"`), `/random-person-generator -> ${href}`);
}
for (const file of [
  "src/app/random-character-generator/page.tsx",
  "src/app/character-name-generator/page.tsx",
  "src/app/random-superpower-generator/page.tsx",
  "src/app/last-name-generator/page.tsx",
]) {
  assert.ok(read(file).includes('"/random-person-generator"'), `${file} -> /random-person-generator`);
}
assert.ok(NEXT_GENERATORS["/random-person-generator"]?.length === 3, "NEXT_GENERATORS must include /random-person-generator");
assert.ok(NEXT_STEPS["/random-person-generator"], "NEXT_STEPS must include /random-person-generator");
console.log(`PASS /random-person-generator: title=${personTitle.length}/58 desc=${personDesc.length}/152`);

// 2. /debate/motions
const motionsSrc = read("src/app/debate/motions/page.tsx");
assert.match(motionsSrc, /title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/, "/debate/motions: must use title.absolute");
const motionsTitle = motionsSrc.match(/title:\s*\{\s*absolute:\s*"([^"]+)"\s*\}/)?.[1];
const motionsDesc = motionsSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(motionsTitle && motionsTitle.length >= 50 && motionsTitle.length <= 58, `/debate/motions title ${motionsTitle?.length}/50-58: ${motionsTitle}`);
assert.ok(motionsDesc && motionsDesc.length >= 140 && motionsDesc.length <= 152, `/debate/motions desc ${motionsDesc?.length}/140-152: ${motionsDesc}`);
assert.ok(motionsTitle.startsWith("Debate Motions:"), `/debate/motions title prefix: ${motionsTitle}`);
for (const h of ["104", "This House Would", "Examples", "Free List"]) assert.ok(motionsTitle.includes(h), `/debate/motions title missing "${h}"`);
for (const h of ["104", "This House Would", "8 themes", "BP/WSDC", "case prep"]) {
  assert.ok(motionsDesc.toLowerCase().includes(h.toLowerCase()), `/debate/motions desc missing "${h}"`);
}
assert.ok(motionsSrc.includes("<FaqSchema items={FAQ_ITEMS} />"), "/debate/motions: FaqSchema missing");
assert.ok(motionsSrc.includes('<TryNext path="/debate/motions" />'), "/debate/motions: TryNext missing");
assert.ok(motionsSrc.includes("THW, THBT, THR and THS"), "/debate/motions: THW/THBT/THR/THS FAQ missing");
assert.ok(motionsSrc.includes("best debate motions for beginners"), "/debate/motions: beginners FAQ missing");
assert.ok(motionsSrc.includes('alternates: { canonical: "/debate/motions" }'), "/debate/motions: canonical must stay intact");

// Bidirectional links for /debate/motions
for (const href of ["/debate", "/debate/questions", "/debate/high-school", "/debate/college", "/debate/students", "/pro-and-con-debate-topics"]) {
  assert.ok(motionsSrc.includes(`"${href}"`), `/debate/motions -> ${href}`);
}
for (const file of [
  "src/app/debate/page.tsx",
  "src/app/debate/questions/page.tsx",
  "src/app/debate/high-school/page.tsx",
  "src/app/debate/college/page.tsx",
  "src/app/pro-and-con-debate-topics/page.tsx",
]) {
  assert.ok(read(file).includes('"/debate/motions"'), `${file} -> /debate/motions`);
}
assert.ok(NEXT_STEPS["/debate/motions"], "NEXT_STEPS must include /debate/motions");
console.log(`PASS /debate/motions: title=${motionsTitle.length}/58 desc=${motionsDesc.length}/152`);

// 3. /ja/kyukyoku-no-nitaku
const nitaku = JA_BATCH1.find((p) => p.path === "/ja/kyukyoku-no-nitaku");
assert.ok(nitaku, "Missing /ja/kyukyoku-no-nitaku");
const nitakuTotal = nitaku.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(nitakuTotal, 150, `/ja/kyukyoku-no-nitaku total should be 150, got ${nitakuTotal}`);
const nitakuTitle = nitaku.metaTitle.replaceAll("{n}", String(nitakuTotal));
const nitakuDesc = nitaku.description.replaceAll("{n}", String(nitakuTotal));
assert.ok(nitakuTitle.length <= 32, `/ja/kyukyoku-no-nitaku title ${nitakuTitle.length}/32: ${nitakuTitle}`);
assert.ok(nitakuTitle.startsWith("究極の二択 恋愛"), `/ja/kyukyoku-no-nitaku title prefix: ${nitakuTitle}`);
assert.ok(nitakuTitle.indexOf("恋愛") < nitakuTitle.indexOf("面白い"), `/ja/kyukyoku-no-nitaku must lead with 恋愛 before 面白い: ${nitakuTitle}`);
for (const h of ["150選", "どっち派", "無料", "ランダム"]) assert.ok(nitakuTitle.includes(h), `/ja/kyukyoku-no-nitaku title missing "${h}"`);
assert.ok(nitakuDesc.length >= 60 && nitakuDesc.length <= 80, `/ja/kyukyoku-no-nitaku desc ${nitakuDesc.length}/60-80: ${nitakuDesc}`);
for (const h of ["150問", "恋愛", "7ジャンル", "どっち派", "パーティー", "登録不要"]) {
  assert.ok(nitakuDesc.includes(h), `/ja/kyukyoku-no-nitaku desc missing "${h}"`);
}
assert.ok(nitaku.title.includes("150選") && nitaku.title.includes("恋愛") && nitaku.title.includes("どっち派") && nitaku.title.includes("無料ランダム出題"), `/ja/kyukyoku-no-nitaku H1: ${nitaku.title}`);
assert.equal(nitaku.faq.length, 8, `/ja/kyukyoku-no-nitaku faq should be 8, got ${nitaku.faq.length}`);
assert.ok(nitaku.faq.some((f) => f.question.includes("カップル") && f.question.includes("恋愛")), "/ja/kyukyoku-no-nitaku missing couple/love FAQ");
assert.ok(nitaku.faq.some((f) => f.question.includes("パーティー") && f.question.includes("ランダム")), "/ja/kyukyoku-no-nitaku missing party/random FAQ");
console.log(`PASS /ja/kyukyoku-no-nitaku: title=${nitakuTitle.length}/32 desc=${nitakuDesc.length}/80 total=${nitakuTotal} faq=${nitaku.faq.length}`);

// 4. /ja/gesture-game-odai
const gesture = JA_BATCH1.find((p) => p.path === "/ja/gesture-game-odai");
assert.ok(gesture, "Missing /ja/gesture-game-odai");
const gestureTotal = gesture.groups.reduce((n, g) => n + g.topics.length, 0);
assert.equal(gestureTotal, 154, `/ja/gesture-game-odai total should be 154, got ${gestureTotal}`);
const gestureTitle = gesture.metaTitle.replaceAll("{n}", String(gestureTotal));
const gestureDesc = gesture.description.replaceAll("{n}", String(gestureTotal));
assert.ok(gestureTitle.length <= 32, `/ja/gesture-game-odai title ${gestureTitle.length}/32: ${gestureTitle}`);
assert.ok(gestureTitle.startsWith("ジェスチャーゲーム お題 154選"), `/ja/gesture-game-odai title prefix: ${gestureTitle}`);
for (const h of ["【無料】", "面白い", "ランダム"]) assert.ok(gestureTitle.includes(h), `/ja/gesture-game-odai title missing "${h}"`);
assert.ok(gestureDesc.length >= 60 && gestureDesc.length <= 80, `/ja/gesture-game-odai desc ${gestureDesc.length}/60-80: ${gestureDesc}`);
for (const h of ["154選", "7ジャンル", "無料1タップランダム出題", "忘年会・飲み会", "登録不要"]) {
  assert.ok(gestureDesc.includes(h), `/ja/gesture-game-odai desc missing "${h}"`);
}
assert.ok(gesture.title.includes("154選") && gesture.title.includes("面白い") && gesture.title.includes("1タップランダム出題"), `/ja/gesture-game-odai H1: ${gesture.title}`);
assert.equal(gesture.faq.length, 8, `/ja/gesture-game-odai faq should be 8, got ${gesture.faq.length}`);
assert.ok(gesture.faq.some((f) => f.question.includes("パーティー") && f.question.includes("面白い")), "/ja/gesture-game-odai missing party/funny FAQ");
assert.ok(gesture.faq.some((f) => f.question.includes("オンライン通話") && f.question.includes("ランダム")), "/ja/gesture-game-odai missing online/random FAQ");
console.log(`PASS /ja/gesture-game-odai: title=${gestureTitle.length}/32 desc=${gestureDesc.length}/80 total=${gestureTotal} faq=${gesture.faq.length}`);

// Bidirectional links for Japanese pages
assert.equal(JA_BATCH1.length, 2, "0 new Japanese pages allowed");
assert.ok(tryNextFor("ja", "/ja/kyukyoku-no-nitaku").some((t) => t.href === "/ja/gesture-game-odai"), "nitaku -> gesture");
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/ja/kyukyoku-no-nitaku"), "gesture -> nitaku");
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/japanese-name-generator"), "gesture -> japanese-name-generator");
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/japanese-name-converter"), "gesture -> japanese-name-converter");
for (const file of ["src/app/japanese-name-generator/page.tsx", "src/app/japanese-name-converter/page.tsx"]) {
  const src = read(file);
  assert.ok(src.includes('"/ja/kyukyoku-no-nitaku"'), `${file} -> /ja/kyukyoku-no-nitaku`);
  assert.ok(src.includes('"/ja/gesture-game-odai"'), `${file} -> /ja/gesture-game-odai`);
}
assert.ok(read("src/components/LocaleToolPage.tsx").includes("<FaqSchema items={faq} />"), "LocaleToolPage must emit FaqSchema");

// Mediavine, CLS & ads.txt guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine script intact");
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 works");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell CLS column reservation intact");

console.log("PASS Item #1619 Wave-4 4-page dual-engine CTR, FAQ schema, bidirectional links & Mediavine guardrails verified");
