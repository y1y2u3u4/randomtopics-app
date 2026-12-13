// 2026-12-14 queue #83: GSC "sur quoi devrais-je écrire aujourd'hui ?" (326 imp, pos 1.4, 0 clicks)
// lands on /fr/idees-d-ecriture; "お題 ランダム" (214 imp, pos 3.4) lands on /ja.
// Rule: polish those pages, never open near-synonym pages.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const fr = readFileSync("src/data/localePages/batch1/fr-a.ts", "utf8");
const block = fr.slice(fr.indexOf('path: "/fr/idees-d-ecriture"'), fr.indexOf('path: "/fr/generateur-de-matieres"'));
const metaTitle = block.match(/metaTitle:\s*"([^"]+)"/)[1];
const desc = block.match(/description:\s*\n?\s*"([^"]+)"/)[1];
assert.ok(metaTitle.startsWith("Sur quoi écrire aujourd'hui ?"), "query phrasing must lead the FR title");
assert.match(metaTitle, /idées d'écriture/, "keep the original 'idées d'écriture' phrase");
assert.match(desc, /Sur quoi devrais-je écrire aujourd'hui \?/);
assert.ok(desc.length <= 160, `fr desc ${desc.length}`);
assert.ok(block.includes('question: "Sur quoi devrais-je écrire aujourd\'hui ?"'), "FR FAQ answering the exact query");

const ja = readFileSync("src/app/ja/page.tsx", "utf8");
const title = ja.match(/const TITLE = "([^"]+)"/)[1];
assert.ok(title.startsWith("お題 ランダム"), "JA title must lead with お題 ランダム");
assert.match(title, /お題を出してくれる/, "cover 'お題を出してくれるサイト'");
assert.ok(ja.includes("お題をランダムに出してくれるサイトはありますか？"), "JA FAQ for the site phrasing");

for (const p of ["src/app/fr/sur-quoi-ecrire", "src/app/ja/odai-random", "src/app/ja/お題-ランダム"]) {
  assert.ok(!existsSync(p), `near-synonym page must not exist: ${p}`);
}
console.log("fr/ja odai 1214 regression ok:", metaTitle, "|", title);
