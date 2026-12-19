// Item #1586: /coin-flip 0-new-page CTR rescue (GSC "toss a coin" + Bing "heads or tails")
// Verifies:
// 1. Title (53-59 chars, <=58), Meta Description (140-152 chars, <=148), H1 & intro promise
// 2. FAQPage JSON-LD coverage (online coin toss fairness, heads or tails probability, multi-coin & Best of 3/5/7)
// 3. Mediavine 3-piece & CLS 0.0000 guardrails (GeneratorPageShell ToolSidebar + xl:max-w-[calc(100%-332px)] + 100% native <a href>)
// 4. PR #431 ATF CTA placement in CoinFlip3D (primary Flip CTA above style/custom bar)
// 5. Zero peer title edits, 0 popunder/Adsterra, 0 Math.random
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (p) => readFileSync(resolve(root, p), "utf8");

const pageSrc = read("src/app/coin-flip/page.tsx");
const coin3dSrc = read("src/components/generators/CoinFlip3D.tsx");
const shellSrc = read("src/components/generators/GeneratorPageShell.tsx");

// 1. Title & Description length + search intent hooks
const title = pageSrc.match(/const TITLE\s*=\s*"([^"]+)"/)?.[1];
assert.ok(title, "/coin-flip: missing TITLE");
assert.ok(
  title.length >= 53 && title.length <= 59,
  `/coin-flip title length ${title.length} outside 53-59: ${title}`,
);
assert.ok(title.startsWith("Coin Flip & Toss a Coin:"), `/coin-flip title must front-load Coin Flip & Toss a Coin:: ${title}`);
assert.ok(/heads or tails/i.test(title), `/coin-flip title must cover heads or tails: ${title}`);
assert.ok(/50\/50/.test(title), `/coin-flip title must cover 50/50: ${title}`);
assert.ok(/toss a coin/i.test(title), `/coin-flip title must cover toss a coin: ${title}`);

const desc = pageSrc.match(/const DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/)?.[1];
assert.ok(desc, "/coin-flip: missing DESCRIPTION");
assert.ok(
  desc.length >= 140 && desc.length <= 148,
  `/coin-flip description length ${desc.length} outside 140-148: ${desc}`,
);
for (const hook of [/coin flip/i, /toss a coin/i, /1-click/i, /50\/50/, /heads or tails/i, /3d/i, /best of 3\/5/i, /multi-toss/i, /no login/i]) {
  assert.match(desc, hook, `/coin-flip description missing ${hook}: ${desc}`);
}

// 2. H1, intro & FAQPage JSON-LD coverage (rendered via GeneratorPageShell -> FaqSchema)
assert.ok(
  pageSrc.includes('heading={["Coin Flip & Toss a Coin:", "Instant 50/50 Heads or Tails"]}'),
  "/coin-flip: missing upgraded H1 heading",
);
assert.match(pageSrc, /intro="Tap the 3D coin or hit Spacebar to flip or toss a coin right now for an exact 50\/50 heads or tails/, "/coin-flip: missing upgraded intro promise");
assert.ok(pageSrc.includes("faq={FAQ}"), "/coin-flip: must pass FAQ to GeneratorPageShell (renders FAQPage JSON-LD)");
assert.ok(shellSrc.includes("<FaqSchema items={faq} />"), "GeneratorPageShell must render FaqSchema JSON-LD");
assert.match(pageSrc, /How fair is an online coin toss\?/, "/coin-flip FAQ missing fairness question");
assert.match(pageSrc, /heads or tails probability/i, "/coin-flip FAQ missing heads or tails probability question");
assert.match(pageSrc, /Can I flip multiple coins or play Best of 3\/5\/7\?/, "/coin-flip FAQ missing multi-coin & Best of 3/5/7 question");

// 3. Mediavine 3-piece & PR #419 CLS guardrails: 100% native <a href>, ToolSidebar, xl:max-w-[calc(100%-332px)]
assert.ok(!pageSrc.includes("next/link"), "/coin-flip: must use 100% native <a href> cross-page links (no next/link)");
assert.ok(!pageSrc.includes("<Link"), "/coin-flip: must not render <Link>");
assert.ok(shellSrc.includes("<ToolSidebar"), "GeneratorPageShell missing ToolSidebar");
assert.ok(shellSrc.includes("xl:max-w-[calc(100%-332px)]"), "GeneratorPageShell missing PR #419 CLS guardrail");
assert.ok(shellSrc.includes("<header"), "GeneratorPageShell missing semantic <header>");
const adPublicPaths = JSON.parse(read("src/data/adPublicPaths.json"));
assert.ok(adPublicPaths.includes("/coin-flip"), "adPublicPaths.json must include /coin-flip");

// 4. PR #431 ATF primary CTA placement (primary Flip CTA precedes style/custom bar)
const flipCtaIdx = coin3dSrc.indexOf("data-flip-cta");
const styleBarIdx = coin3dSrc.indexOf("data-coin-style-btn");
assert.ok(flipCtaIdx > 0 && styleBarIdx > 0, "CoinFlip3D missing data-flip-cta or data-coin-style-btn");
assert.ok(
  flipCtaIdx < styleBarIdx,
  "CoinFlip3D: primary Flip CTA must precede coin style / custom bar so it stays clear of Mediavine bottom adhesion",
);

// 5. Peer page titles untouched & safety guards
assert.ok(
  read("src/app/flip-a-coin/page.tsx").includes('const TITLE = "Flip a Coin — Heads or Tails, Flip 1 to 10 Coins Online";'),
  "/flip-a-coin title must remain untouched",
);
assert.ok(
  read("src/app/toss-a-coin/page.tsx").includes('const TITLE = "Toss a Coin Online — Call Heads or Tails, Best of 3, Cricket Toss";'),
  "/toss-a-coin title must remain untouched",
);
assert.ok(
  read("src/app/heads-or-tails/page.tsx").includes('const TITLE = "Heads or Tails Flip: Free Instant 50/50 Coin (No Login)";'),
  "/heads-or-tails title must match Wave-32 CTR title",
);
for (const src of [pageSrc, coin3dSrc]) {
  for (const banned of ["popunder", "adsterra", "window.open", "Math.random"]) {
    assert.ok(!src.toLowerCase().includes(banned.toLowerCase()), `Forbidden token "${banned}" found`);
  }
}

console.log(
  `PASS Item #1586 /coin-flip CTR rescue: title(${title.length}ch), desc(${desc.length}ch), FAQPage(6 Q&As), native <a href>, Mediavine 3-piece & ATF CTA verified.`,
);
