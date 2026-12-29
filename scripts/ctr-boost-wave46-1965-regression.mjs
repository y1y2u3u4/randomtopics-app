// 2026-12-21 Item #1965 Wave-46: 0-new-page Top-5 high-impression low-CTR rescue
// (+1,091.7 weekly potential clicks from bing-diff/2026-12-21.md §5) +
// homepage & /es above-the-fold internal link repair for /es/nombres-de-free-fire (§9.1).
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const STATIC_PAGES = [
  {
    route: "/yo-mama-randomizer",
    file: "src/app/yo-mama-randomizer/page.tsx",
    expectedTitle: "Yo Mama Randomizer: 648 Funny Jokes — Free, No Sign-Up",
    expectedDesc:
      "Spin 72 clean, family-friendly Yo Mama jokes or 576 absurd remixes in 1 tap. Filter 6 themes, save a 1080×1350 PNG card & copy free—no sign-up.",
    h1Needles: ["Yo Mama Randomizer: Spin {totalJokes} Clean &amp; Funny Jokes"],
    atfNeedles: ["Tap Another joke below to spin {YO_MAMA_JOKES.length} clean, family-friendly Yo Mama one-liners"],
  },
  {
    route: "/wheel-of-names",
    file: "src/app/wheel-of-names/page.tsx",
    expectedTitle: "Wheel of Names: Free Random Name Picker (Spin in 1 Click), No Sign-Up",
    expectedDesc:
      "Spin this free Wheel of Names random name picker in 1 click: paste 200 names or CSV, remove winners, set weights & share—100% free, no login.",
    h1Needles: ['heading={["Wheel of Names:", "Free Random Name Picker (Spin in 1 Click)"]}'],
    atfNeedles: ["Paste up to 200 names (or import a CSV) and hit Spin in 1 click"],
  },
  {
    route: "/speech",
    file: "src/app/speech/page.tsx",
    expectedTitle: "Speech Topic Generator: Free Topics & Timer (No Sign-Up)",
    expectedDesc:
      "Roll 1–10 of 296 persuasive, informative & impromptu speech topics in 1 tap—3-point outlines, 1–5m timer & 1080×1350 PNG card. Free, no sign-up.",
    h1Needles: ['title="Speech Topic Generator: 296 Free Instant Topics & Timer"'],
    atfNeedles: ["Tap Generate for an instant speech topic from 296 persuasive, informative, and impromptu prompts"],
  },
  {
    route: "/coin-flip",
    file: "src/app/coin-flip/page.tsx",
    expectedTitle: "Toss a Coin: 3D Heads or Tails Coin Flip (50/50 & 100x)",
    expectedDesc:
      "Toss a coin online with a 1-click 3D coin flip: fair 50/50 heads or tails, Spacebar, Best of 3/5/7, 10–100 multi-toss & custom labels. No login.",
    h1Needles: ['heading={["Toss a Coin Online:", "Free 3D Heads or Tails Coin Flip (50/50)"]}'],
    atfNeedles: ["Click the 3D coin or press Spacebar to toss a coin right now for an exact 50/50 heads or tails result"],
  },
];

const BANNED_NAME = /my-9-games|my\s*(?:9|nine)\s*games|my9games/i;
const BANNED_YMYL = /\b(medical advice|diagnose|prescription|tax advice|legal advice|investment advice)\b/i;

for (const page of STATIC_PAGES) {
  const src = read(page.file);
  const mod = load(page.file);
  const title = mod.metadata?.title?.absolute;
  const desc = mod.metadata?.description;
  assert.equal(title, page.expectedTitle, `${page.route} title mismatch`);
  assert.equal(desc, page.expectedDesc, `${page.route} description mismatch`);
  assert.ok(titleLength(title) >= 50 && titleLength(title) <= 58, `${page.route} title length ${titleLength(title)} out of 50-58`);
  assert.ok(desc.length >= 140 && desc.length <= 148, `${page.route} desc length ${desc.length} out of 140-148`);
  assert.ok(src.includes("rollback"), `${page.route} missing rollback comment`);
  if (page.route === "/speech") {
    assert.ok(!/speechtopicgen|speech topic gen\b/i.test(title), `/speech title must not contain competitor brand: ${title}`);
  }
  for (const needle of [...page.h1Needles, ...page.atfNeedles]) {
    assert.ok(src.includes(needle), `${page.route} missing "${needle}"`);
  }
  assert.doesNotMatch(src, BANNED_NAME, `${page.route} contains banned My 9 Games reference`);
  assert.doesNotMatch(src, BANNED_YMYL, `${page.route} contains banned YMYL copy`);
  console.log(`Wave-46 OK: ${page.route} (${title.length}/${desc.length})`);
}

// /question-of-the-day dynamic metadata check across all months/days
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
const qotdMod = load("src/app/question-of-the-day/page.tsx");
const qotdMeta = qotdMod.generateMetadata();
const qotdTitleTpl = qotdSrc.match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
assert.ok(qotdTitleTpl, "/question-of-the-day missing dynamic title template");
for (let m = 0; m < 12; m++) {
  for (const d of [1, 15, 28]) {
    const label = new Date(Date.UTC(2026, m, d)).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
    const rendered = qotdTitleTpl.replace("${day}", label);
    assert.ok(rendered.length >= 50 && rendered.length <= 58, `/question-of-the-day title ${rendered.length}/50-58 on ${label}: ${rendered}`);
  }
}
assert.equal(
  qotdMeta.description,
  "Today's free Question of the Day (QOTD) for class, work, Slack & kids—updated daily with live vote, 1-click copy & 120 curated prompts. No login.",
  "/question-of-the-day description mismatch",
);
assert.ok(qotdMeta.description.length >= 140 && qotdMeta.description.length <= 148);
assert.ok(qotdSrc.includes('Question <span className="gradient-text">of the Day</span> (QOTD)'), "/question-of-the-day H1 mismatch");
assert.ok(qotdSrc.includes("Today’s free Question of the Day (QOTD) is ready below"), "/question-of-the-day ATF hook mismatch");
assert.doesNotMatch(qotdSrc, BANNED_NAME, "/question-of-the-day contains banned My 9 Games reference");
assert.doesNotMatch(qotdSrc, BANNED_YMYL, "/question-of-the-day contains banned YMYL copy");
console.log(`Wave-46 OK: /question-of-the-day (${qotdMeta.title.absolute.length}/${qotdMeta.description.length})`);

// §9.1 /es/nombres-de-free-fire internal link repair on root homepage (/) and /es hero
const ES_FF = "/es/nombres-de-free-fire";
const footerSrc = read("src/components/Footer.tsx");
assert.ok(footerSrc.includes(ES_FF), "Footer.tsx missing /es/nombres-de-free-fire link");
assert.doesNotMatch(footerSrc, BANNED_NAME, "Footer.tsx contains banned My 9 Games reference");

const homeHtml = renderToStaticMarkup(load("src/app/page.tsx").default());
assert.ok(homeHtml.includes(`href="${ES_FF}"`), "Root homepage / SSR HTML missing /es/nombres-de-free-fire link");

const esHomeSrc = read("src/app/es/page.tsx");
assert.ok(esHomeSrc.includes(`href: "${ES_FF}"`), "src/app/es/page.tsx missing /es/nombres-de-free-fire link");
const esHomeHtml = renderToStaticMarkup(load("src/app/es/page.tsx").default());
assert.ok(esHomeHtml.includes(`href="${ES_FF}"`), "/es SSR HTML missing /es/nombres-de-free-fire link");

// Mediavine + ads.txt guardrails intact
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"), "Mediavine tag missing from layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent");

console.log("PASS Wave-46 Item #1965 regression OK (5 CTR pages + / & /es -> /es/nombres-de-free-fire)");
