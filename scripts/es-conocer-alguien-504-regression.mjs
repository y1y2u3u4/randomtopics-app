// Queue #504 (2026-12-29): "preguntas para conocer a alguien" (GSC 263 impressions, pos 9.4) lands on
// /es/topics/get-to-know-you-questions-for-adults. Title/H1 stay put (not a new page); the phrase goes into
// intro, section headings and FAQ with real situational lists. Also guards the WheelOfNames `hint` prop,
// the single sitemap additions export and the eslint worktree ignore.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";


const pages = load("src/data/seoContent.es.part3.ts").seoArticlesEsPart3;
const p = pages.find((x) => x.slug === "get-to-know-you-questions-for-adults");
assert.ok(p, "ES get-to-know-you page exists");
assert.equal(p.metaTitle, "65 preguntas para conocerse entre adultos, más allá de lo trivial | RandomTopics", "title unchanged");
assert.equal(p.heroTitle, "65 preguntas para conocerse entre adultos", "H1 unchanged");
assert.match(p.intro, /preguntas para conocer a alguien/i, "phrase in intro");
for (const h of ["por primera vez", "en una cita", "compañero de trabajo"]) {
  const s = p.sections.find((x) => x.heading.includes(h));
  assert.ok(s, `section: ${h}`);
  assert.ok(s.items.length >= 8, `${h} has >=8 questions`);
}
const all = p.sections.flatMap((s) => s.items);
assert.equal(new Set(all).size, all.length, "no duplicate questions");
assert.ok(all.length >= 65, "keeps at least the 65 promised in the title");
assert.ok(p.faq.some((f) => /conocer a alguien/.test(f.question)), "FAQ uses the phrase");
const phraseHits = JSON.stringify(p).match(/conocer a alguien/gi).length;
assert.ok(phraseHits <= 8, `no keyword stuffing (${phraseHits})`);

const wheel = readFileSync("src/components/generators/WheelOfNames.tsx", "utf8");
assert.match(wheel, /hint\?: string;/);
assert.match(wheel, /extended\?\.hint \? \{ \.\.\.baseUi, pressSpin: extended\.hint \}/);
const ruleta = readFileSync("src/app/es/ruleta-de-preguntas/page.tsx", "utf8");
assert.match(ruleta, /hint: "Pulsa Girar para sacar una pregunta al azar"/, "question wheel hint");

const ctr = readFileSync("scripts/ctr-burst-2234-regression.mjs", "utf8");
assert.ok(ctr.includes("const laterPages = sitemapAdditions;"), "CTR test reuses the single additions list");
const eslint = readFileSync("eslint.config.mjs", "utf8");
assert.ok(eslint.includes('".claude/**"'), "eslint ignores sibling worktrees");
console.log(`PASS #504 conocer a alguien (${all.length} questions, phrase x${phraseHits}), wheel hint, sitemap list, eslint ignore`);
