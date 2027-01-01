import { parseArgs } from "node:util";
import { mkdirSync, writeFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";
import fixtures from "./fixtures/old-translator-eval.json" with { type: "json" };

const { translateSentence, modelName, defaultEffort } = load("src/lib/oldTranslator/model.ts");
const { values: { model, effort } } = parseArgs({ options: {
  model: { type: "string", default: modelName },
  effort: { type: "string", default: defaultEffort },
} });
if (!model || !effort || !process.env.OPENROUTER_API_KEY)
  throw new Error("Set OPENROUTER_API_KEY and use [--model MODEL] [--effort EFFORT].");

mkdirSync(".eval-sources", { recursive: true });
const queue = fixtures.entries();
const completed = [];
const cell = value => String(value ?? "unknown").replaceAll("|", "\\|").replace(/\s+/g, " ");
async function worker() {
  for (const [index, row] of queue) {
    const start = performance.now();
    const { translation, cost, error } = await translateSentence(row.language, row.english, model, effort);
    const elapsedMs = Math.round(performance.now() - start);
    completed[index] = { ...row, model, sentence: translation?.sentence ?? null, confidence: translation?.confidence ?? null, cost, elapsedMs };
    if (error) {
      process.exitCode = 1;
      console.error(row.id, "failed", error.status ?? "no response", error.reason, error.summary, cost, elapsedMs);
    } else {
      console.log(row.id, "draft", cost, elapsedMs);
    }
    save(completed.filter(Boolean));
  }
}

function save(results) {
  writeFileSync(".eval-sources/old-translator-results.json", JSON.stringify(results, null, 2) + "\n");
  writeFileSync(".eval-sources/old-translator-results.md", [
    "# Manual review · " + model, "",
    "| ID | English | Draft | Reference | Confidence | USD | ms | Human review |",
    "|---|---|---|---|---|---|---|---|",
    ...results.map(r => "| " + [r.id, r.english, r.sentence, r.reference, r.confidence, r.cost, r.elapsedMs, ""].map(cell).join(" | ") + " |"),
    "",
  ].join("\n"));
}

await Promise.all(Array.from({ length: 4 }, worker));
