// 2026-12-13 Wave-10 dual-engine (Google x Bing) surging 3-page CTR & cross-link optimization regression (Item #1280):
// 1) /christmas-name-generator: Title <= 58 chars, Desc 140-148 chars, bidirectional cross-links with
//    /scattergories-list-generator & /question-of-the-day, plus post-result NextGenerator row.
// 2) /random-marvel-character-generator: Title <= 58 chars (dynamic count), Desc 140-148 chars,
//    expanded cross-page random tool links.
// 3) /ja/kyukyoku-no-nitaku: tightened Japanese Title <= 32 chars & Desc 60-80 chars,
//    plus 4-chip Japanese popular tool cross-links (bidirectional with /ja & /ja/gesture-game-odai).
// 4) Guardrails: 0 new pages, Mediavine semantic containers intact, no Adsterra/Popunder, /ads.txt 301 intact.
import { titleLength } from './lib/long-title-exceptions.mjs';
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(p, "utf8");

// 1. /christmas-name-generator
const xmasData = load("src/lib/generators/christmasNames.ts");
const xmasCombos = xmasData.XMAS_STYLES.reduce(
  (n, s) =>
    n +
    xmasData.XMAS_FIRST.filter((f) => f.style === s.id).length *
      xmasData.XMAS_LAST.filter((l) => l.style === s.id).length,
  0,
);
const xmasSrc = read("src/app/christmas-name-generator/page.tsx");
assert.match(xmasSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/christmas-name-generator: must use title.absolute");
const xmasTitleMatch = xmasSrc.match(/const TITLE =\s*(?:"([^"]+)"|`([^`]+)`);/);
const xmasTitle = (xmasTitleMatch?.[1] ?? xmasTitleMatch?.[2] ?? "").replaceAll(
  '${COMBOS.toLocaleString("en-US")}',
  xmasCombos.toLocaleString("en-US"),
);
const xmasDescMatch = xmasSrc.match(/const DESCRIPTION =\s*\n?\s*(?:"([^"]+)"|`([^`]+)`);/);
const xmasDesc = (xmasDescMatch?.[1] ?? xmasDescMatch?.[2] ?? "").replaceAll(
  '${COMBOS.toLocaleString("en-US")}',
  xmasCombos.toLocaleString("en-US"),
);
assert.ok(xmasTitle && xmasTitle.length <= 58, `/christmas-name-generator title ${xmasTitle?.length}/58: ${xmasTitle}`);
assert.ok(xmasTitle.startsWith("Christmas Name Generator"), `/christmas-name-generator title prefix: ${xmasTitle}`);
assert.ok(xmasDesc && xmasDesc.length >= 140 && xmasDesc.length <= 148, `/christmas-name-generator desc ${xmasDesc?.length}/140-148: ${xmasDesc}`);
assert.ok(xmasSrc.includes('"/scattergories-list-generator"'), "/christmas-name-generator must link to /scattergories-list-generator");
assert.ok(xmasSrc.includes('"/question-of-the-day"'), "/christmas-name-generator must link to /question-of-the-day");

// Bidirectional links back to /christmas-name-generator
const scatSrc = read("src/app/scattergories-list-generator/page.tsx");
const qotdSrc = read("src/app/question-of-the-day/page.tsx");
assert.ok(scatSrc.includes('"/christmas-name-generator"'), "/scattergories-list-generator must link back to /christmas-name-generator");
assert.ok(qotdSrc.includes('"/christmas-name-generator"'), "/question-of-the-day must link back to /christmas-name-generator");

const { NEXT_GENERATORS } = load("src/data/nextGenerator.ts");
const xmasNext = NEXT_GENERATORS["/christmas-name-generator"]?.map((c) => c.href) ?? [];
assert.ok(xmasNext.includes("/scattergories-list-generator"), "NextGenerator for /christmas-name-generator missing /scattergories-list-generator");
assert.ok(xmasNext.includes("/question-of-the-day"), "NextGenerator for /christmas-name-generator missing /question-of-the-day");

// 2. /random-marvel-character-generator
const marvelData = load("src/lib/generators/marvel.ts");
const marvelTotal = marvelData.MARVEL_CHARACTERS.length;
const marvelSrc = read("src/app/random-marvel-character-generator/page.tsx");
assert.match(marvelSrc, /title:\s*\{\s*absolute:\s*TITLE\s*\}/, "/random-marvel-character-generator: must use title.absolute");
const marvelTitle = marvelSrc
  .match(/const TITLE =\s*`([^`]+)`;/)?.[1]
  ?.replace("${TOTAL}", String(marvelTotal));
const marvelDesc = marvelSrc
  .match(/const DESCRIPTION =\s*`([^`]+)`;/)?.[1]
  ?.replace("${TOTAL}", String(marvelTotal));
assert.ok(marvelTitle && titleLength(marvelTitle) <= 58, `/random-marvel-character-generator title ${titleLength(marvelTitle)}/58: ${marvelTitle}`);
assert.ok(marvelTitle.startsWith("Random Marvel Character Generator"), `/random-marvel-character-generator title prefix: ${marvelTitle}`);
assert.ok(marvelDesc && marvelDesc.length >= 140 && marvelDesc.length <= 148, `/random-marvel-character-generator desc ${marvelDesc?.length}/140-148: ${marvelDesc}`);
for (const href of [
  "/random-superpower-generator",
  "/random-pokemon-generator",
  "/dnd-character-generator",
  "/wheel-of-names",
  "/random-movie-generator",
]) {
  assert.ok(marvelSrc.includes(`"${href}"`), `/random-marvel-character-generator missing cross-link ${href}`);
}
assert.ok(NEXT_GENERATORS["/random-marvel-character-generator"]?.length === 3, "NextGenerator for /random-marvel-character-generator missing");

// 3. /ja/kyukyoku-no-nitaku
const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const jaNitaku = JA_BATCH1.find((p) => p.path === "/ja/kyukyoku-no-nitaku");
assert.ok(jaNitaku, "/ja/kyukyoku-no-nitaku config missing");
const jaCount = jaNitaku.groups.reduce((n, g) => n + g.topics.length, 0);
const jaTitle = jaNitaku.metaTitle.replaceAll("{n}", String(jaCount));
const jaDesc = jaNitaku.description.replaceAll("{n}", String(jaCount));
assert.ok(jaTitle.length <= 32, `/ja/kyukyoku-no-nitaku title ${jaTitle.length}/32: ${jaTitle}`);
assert.ok(jaTitle.startsWith("究極の二択"), `/ja/kyukyoku-no-nitaku title prefix: ${jaTitle}`);
assert.ok(jaTitle.includes("無料") && jaTitle.includes("ランダム"), `/ja/kyukyoku-no-nitaku title hooks: ${jaTitle}`);
assert.ok(jaDesc.length >= 60 && jaDesc.length <= 80, `/ja/kyukyoku-no-nitaku desc ${jaDesc.length}/60-80: ${jaDesc}`);
assert.ok(jaDesc.includes("無料") && jaDesc.includes("登録不要"), `/ja/kyukyoku-no-nitaku desc hooks: ${jaDesc}`);

const { tryNextFor } = load("src/lib/localePageRegistry.ts");
const jaNext = tryNextFor("ja", "/ja/kyukyoku-no-nitaku").map((t) => t.href);
assert.equal(jaNext.length, 4, `/ja/kyukyoku-no-nitaku tryNext should have 4 tools, got ${jaNext.length}`);
for (const href of ["/ja/gesture-game-odai", "/ja", "/japanese-name-generator", "/japanese-name-converter"]) {
  assert.ok(jaNext.includes(href), `/ja/kyukyoku-no-nitaku tryNext missing ${href}`);
}
assert.ok(tryNextFor("ja", "/ja/gesture-game-odai").some((t) => t.href === "/ja/kyukyoku-no-nitaku"), "/ja/gesture-game-odai must link back to /ja/kyukyoku-no-nitaku");
assert.ok(tryNextFor("ja", "/ja").some((t) => t.href === "/ja/kyukyoku-no-nitaku"), "/ja must link to /ja/kyukyoku-no-nitaku via tryNext");
assert.ok(read("src/app/ja/page.tsx").includes("tryNext={tryNextFor("), "/ja/page.tsx must mount tryNext");

// 4. Guardrails
assert.ok(!existsSync("public/ads.txt"), "public/ads.txt must stay absent so Mediavine 301 works");
const layoutSrc = read("src/app/layout.tsx");
assert.ok(layoutSrc.includes("scripts.mediavine.com"), "Mediavine script must remain intact");
assert.ok(!/adsterra|popunder/i.test(layoutSrc), "No Adsterra/Popunder allowed");

console.log(
  `wave10 dual-surge regression ok: xmas(${xmasTitle.length}/${xmasDesc.length}), marvel(${marvelTitle.length}/${marvelDesc.length}), ja-nitaku(${jaTitle.length}/${jaDesc.length}), ja-tryNext(${jaNext.length})`,
);
