// 2026-12-15 GSC: "2択 どっち派" / "2択 どっち派 恋愛" / "盛り上がる" / "一覧" (~300 imp, pos 4.5–9.8)
// all land on /ja/kyukyoku-no-nitaku. Rule: polish that page, never open a near-synonym page.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const { JA_BATCH1 } = load("src/data/localePages/ja.batch1.ts");
const p = JA_BATCH1.find((x) => x.path === "/ja/kyukyoku-no-nitaku");
assert.ok(p.title.includes("どっち派"), `H1 must cover どっち派: ${p.title}`);
const g = p.groups.find((x) => x.id === "dotchiha");
assert.ok(g && g.label.includes("2択 どっち派"), "どっち派 group with the query label");
assert.ok(g.topics.length >= 20, `どっち派 topics ${g.topics.length}`);
assert.ok(g.topics.every((t) => t.includes("派")), "every どっち派 topic is phrased as 〇〇派？");
assert.ok(g.topics.filter((t) => /恋人|告白|デート|サプライズ/.test(t)).length >= 3, "covers どっち派 恋愛");
assert.equal(new Set(p.groups.flatMap((x) => x.topics)).size, p.groups.flatMap((x) => x.topics).length, "no duplicate topics");
assert.ok(p.faq.some((f) => f.question.includes("どっち派")), "FAQ answers the どっち派 phrasing");
assert.equal(JA_BATCH1.length, 2, "no new ja pages");
for (const d of ["src/app/ja/dotchiha", "src/app/ja/2択-どっち派"]) assert.ok(!existsSync(d), `near-synonym page must not exist: ${d}`);
console.log("ja dotchiha 1215 regression ok:", p.title, g.topics.length);
