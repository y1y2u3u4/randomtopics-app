// 2026-12-14 queue #81: GSC cluster "si o no sin debatir preguntas" (~900 impressions / 48h, pos 5–6)
// lands on /es/topics/this-or-that-questions. Rule: polish that page, never open a near-synonym page.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const content = readFileSync("src/data/seoContent.es.part5.ts", "utf8");
const block = content.slice(content.indexOf('slug: "this-or-that-questions"'), content.indexOf('slug: "most-likely-to-questions"'));
const metaTitle = block.match(/metaTitle:\s*"([^"]+)"/)[1];
const metaDesc = block.match(/metaDescription:\s*\n?\s*"([^"]+)"/)[1];
const hero = block.match(/heroTitle:\s*"([^"]+)"/)[1];
assert.ok(metaTitle.startsWith("180 preguntas de Esto o Aquello"), "keep the main 'Esto o Aquello' phrase first");
assert.match(metaTitle, /Sí o No sin debatir/i, "title must carry the si-o-no phrasing");
assert.ok(metaTitle.replace(/ \| RandomTopics$/, "").length <= 60, "title too long");
assert.match(metaDesc, /sí o no sin debatir/i);
assert.ok(metaDesc.length <= 155, `desc ${metaDesc.length}`);
assert.match(hero, /Sí o No sin debatir/);

const { ES_ARTICLE_EXTRAS } = load("src/data/seoExtras.es.ts");
const extras = ES_ARTICLE_EXTRAS["this-or-that-questions"];
const b = extras.blocks.find((x) => x.id === "si-o-no-sin-debatir-preguntas");
assert.ok(b, "anchor block id must stay stable (backlinks use #si-o-no-sin-debatir-preguntas)");
const items = b.groups.flatMap((g) => g.items);
assert.equal(items.length, 60, "heading promises 60 questions");
assert.equal(new Set(items).size, 60, "duplicate questions");
assert.ok(b.groups.some((g) => /parejas/.test(g.title)), "pareja group (query 'si o no sin debatir preguntas pareja')");
assert.ok(extras.faq.some((f) => /parejas/.test(f.question)));

// No near-synonym pages.
for (const p of ["src/app/es/si-o-no-sin-debatir-preguntas", "src/app/es/preguntas-si-o-no-sin-debatir"]) {
  assert.ok(!existsSync(p), `near-synonym page must not exist: ${p}`);
}
const ruleta = readFileSync("src/app/es/ruleta-si-o-no/page.tsx", "utf8");
assert.ok(ruleta.includes('/es/topics/this-or-that-questions#si-o-no-sin-debatir-preguntas'), "ruleta backlink missing");
console.log("es si-o-no 1214 regression ok:", metaTitle, "|", items.length, "questions");
