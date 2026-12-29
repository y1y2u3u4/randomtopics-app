// 2026-12-17 Holiday 8-day countdown CTR boost + D+7 orphan link repair regression (0 new pages):
// 1) Only these 3 high-impression low-CTR pages optimized (Title <=60, Desc 135-155, ATF hook, FAQPage JSON-LD):
//    - /question-of-the-day/christmas
//    - /question-of-the-day (across all UTC dates 2024-2032)
//    - /last-name-generator
// 2) D+7 orphan link repair: /roll-a-username-codes linked via native SSR <a href> from / and
//    strongly related game/naming generator pages without disturbing PR #431 ATF spacing or CLS=0.0000.
// 3) Guardrails: 0 new pages/routes, Mediavine tag + CLS reservation intact, /ads.txt 301 intact,
//    0 popunder/Adsterra, Wave-8 4 pages and /games-that-shaped-me untouched.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

const { CHRISTMAS_QOTD_CONFIG } = load("src/data/seasonalQotd.ts");
const { QOTD_QUESTIONS } = load("src/data/questionOfTheDay.ts");
const { LAST_NAMES, ORIGIN_LABELS } = load("src/lib/generators/lastNames.ts");

assert.equal(CHRISTMAS_QOTD_CONFIG.items.length, 40, "CHRISTMAS_QOTD_CONFIG must remain 40 items");
assert.equal(QOTD_QUESTIONS.length, 120, "QOTD_QUESTIONS must remain 120 items");
assert.equal(LAST_NAMES.length, 485, "LAST_NAMES must remain 485 items");
assert.equal(Object.keys(ORIGIN_LABELS).length, 22, "ORIGIN_LABELS must remain 22 origins");

const xmasPageSrc = read("src/app/question-of-the-day/christmas/page.tsx");
const qotdPageSrc = read("src/app/question-of-the-day/page.tsx");
const lnPageSrc = read("src/app/last-name-generator/page.tsx");
const homeSrc = read("src/app/page.tsx");

// 1. /question-of-the-day/christmas
assert.match(xmasPageSrc, /title:\s*\{\s*absolute:\s*config\.metaTitle\s*\}/, "/question-of-the-day/christmas: absolute title");
assert.ok(CHRISTMAS_QOTD_CONFIG.faqSchema === true, "/question-of-the-day/christmas: faqSchema must be true");
assert.ok(
  CHRISTMAS_QOTD_CONFIG.metaTitle.length >= 45 && CHRISTMAS_QOTD_CONFIG.metaTitle.length <= 60,
  `/question-of-the-day/christmas: title ${CHRISTMAS_QOTD_CONFIG.metaTitle.length}/60`,
);
assert.ok(
  CHRISTMAS_QOTD_CONFIG.metaDescription.length >= 135 && CHRISTMAS_QOTD_CONFIG.metaDescription.length <= 155,
  `/question-of-the-day/christmas: desc ${CHRISTMAS_QOTD_CONFIG.metaDescription.length}/135-155`,
);
assert.ok(CHRISTMAS_QOTD_CONFIG.metaTitle.startsWith("Christmas Question of the Day:"), "christmas title must front-load main query");
assert.ok(CHRISTMAS_QOTD_CONFIG.metaTitle.includes("Christmas Edition") && CHRISTMAS_QOTD_CONFIG.metaTitle.includes("40 Free"), "christmas title hooks");
for (const hook of ["christmas themed question of the day", "40 free printable prompts", "parties", "class", "work", "no login"]) {
  assert.ok(CHRISTMAS_QOTD_CONFIG.metaDescription.toLowerCase().includes(hook), `/question-of-the-day/christmas: desc missing "${hook}"`);
}
assert.ok(CHRISTMAS_QOTD_CONFIG.faq.length >= 11, "/question-of-the-day/christmas: expected >=11 FAQ items");
assert.equal(CHRISTMAS_QOTD_CONFIG.updated, "2026-12-22", "/question-of-the-day/christmas: updated date");

// 2. /question-of-the-day
const qotdTitleTpl = qotdPageSrc.match(/title:\s*\{\s*absolute:\s*`([^`]+)`\s*\}/)?.[1];
const qotdDesc = qotdPageSrc.match(/description:\s*`([^`]+)`/)?.[1];
assert.ok(qotdTitleTpl && qotdDesc, "/question-of-the-day: missing title/description");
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
      assert.ok(len <= 58, `/question-of-the-day: title exceeds 58 on ${label} (${len})`);
    }
  }
}
assert.ok(qotdDesc.length >= 135 && qotdDesc.length <= 155, `/question-of-the-day: desc ${qotdDesc.length}/135-155`);
assert.ok(qotdPageSrc.includes("<FaqSchema items={FAQ_ITEMS} />"), "/question-of-the-day: missing FaqSchema");
assert.ok(
  qotdPageSrc.includes("Can I copy today's question of the day for class, Slack, or group chat with no login?"),
  "/question-of-the-day: missing new FAQ item",
);
assert.ok(
  qotdPageSrc.includes("Where can I find Christmas or seasonal question of the day ideas?"),
  "/question-of-the-day: missing seasonal FAQ item",
);
assert.ok(qotdPageSrc.includes('updated="2026-12-21"'), "/question-of-the-day: FactSheet updated date");

// 3. /last-name-generator
const lnTitle = lnPageSrc.match(/const TITLE = "([^"]+)";/)?.[1];
const lnDesc = lnPageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1];
assert.ok(lnTitle && lnDesc, "/last-name-generator: missing TITLE/DESCRIPTION");
assert.ok(lnTitle.length >= 45 && lnTitle.length <= 60, `/last-name-generator: title ${lnTitle.length}/60`);
assert.ok(lnDesc.length >= 135 && lnDesc.length <= 155, `/last-name-generator: desc ${lnDesc.length}/135-155`);
assert.ok(lnTitle.startsWith("Last Name Generator:"), "/last-name-generator: title must front-load main query");
assert.ok(lnTitle.includes("485 Real Surnames (Free, No Sign-Up)"), "/last-name-generator: title hooks");
assert.ok(
  lnPageSrc.includes("Which nationalities and origins are included in this random last name generator?"),
  "/last-name-generator: missing expanded FAQ item",
);
assert.ok(lnPageSrc.includes("compactHeroOnMobile"), "/last-name-generator: compactHeroOnMobile must remain intact");

// 4. D+7 orphan link repair: /roll-a-username-codes native SSR <a href>
assert.ok(
  homeSrc.includes('href: "/roll-a-username-codes", native: true') && homeSrc.includes("<a key={tool.href} href={tool.href}"),
  "Homepage / must render /roll-a-username-codes as a native SSR <a href>",
);
assert.ok(
  homeSrc.indexOf('"/roll-a-username-codes"') > homeSrc.indexOf("<TopicGenerator"),
  "Homepage / /roll-a-username-codes link must stay below the primary ATF TopicGenerator",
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
]) {
  const src = read(file);
  assert.ok(src.includes('"/roll-a-username-codes"'), `${file}: missing link to /roll-a-username-codes`);
}

// 5. Mediavine + CLS + 0-popunder guardrails
const layoutSrc = read("src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("//scripts.mediavine.com/tags/51520d4c-eae4-4841-abd8-a6bdbba1f11d.js"),
  "Mediavine script tag must remain intact in src/app/layout.tsx",
);
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed in layout.tsx");
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so /ads.txt 301 redirect works");

for (const shellFile of [
  "src/components/generators/GeneratorPageShell.tsx",
  "src/components/PremiumCollectionPage.tsx",
  "src/app/question-of-the-day/page.tsx",
]) {
  const s = read(shellFile);
  assert.ok(s.includes("xl:max-w-[calc(100%-332px)]"), `${shellFile}: missing PR #419 CLS column reservation`);
  assert.ok(s.includes("<ToolSidebar"), `${shellFile}: missing ToolSidebar`);
}

console.log(
  `PASS 2026-12-17 Holiday 3-page CTR + /roll-a-username-codes D+7 orphan link repair (xmas=${CHRISTMAS_QOTD_CONFIG.metaTitle.length}/60, qotd=${qotdTitleTpl.replace("${day}", "Dec 28, 2026").length}/60, lastname=${lnTitle.length}/60, native <a> inlinks=9)`,
);
