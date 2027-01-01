import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import fixtures from "./fixtures/old-translator-eval.json" with { type: "json" };

if (!existsSync(".eval-sources")) {
  console.error("未检查：缺少 .eval-sources 公版资料目录");
  process.exit(1);
}
assert.equal(new Set(fixtures.map(row => row.id)).size, 40);
for (const language of ["old-english", "old-norse"]) {
  const rows = fixtures.filter(row => row.language === language);
  assert.equal(new Set(rows.map(row => row.english)).size, 20);
  for (const row of rows) {
    const file = row.source.match(/\(([^()]+)\)$/)[1];
    const start = Number(row.locator.match(/^line (\d+)$/)[1]) - 1;
    const pair = language === "old-english" ? "#" + row.reference + "#, _" + row.english + "_"
      : row.reference + ", <i>" + row.english + "</i>";
    const lines = readFileSync(".eval-sources/" + file, "utf8").split("\n");
    assert.ok(lines.slice(start, start + pair.split("\n").length).join("\n").includes(pair), row.id);
    assert.ok(row.requiredLemmas.length && row.english.length <= 200);
  }
  console.log("PASS", language, rows.length, "verbatim bilingual pairs at source lines");
}
