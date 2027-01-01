import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import fixtures from "./fixtures/old-translator-eval.json" with { type: "json" };

const cwd = process.cwd();
const dir = mkdtempSync(".eval-test-");
const { argv, exitCode } = process;
const key = process.env.OPENROUTER_API_KEY;
const original = { fetch, log: console.log, error: console.error };
const logs = [];
const bodies = [];
let active = 0;
let peak = 0;
try {
  process.chdir(dir);
  mkdirSync(".eval-sources");
  process.argv = [...argv.slice(0, 2), "--model", "example/model", "--effort", "low"];
  process.env.OPENROUTER_API_KEY = "sk-or-secret-test";
  console.log = console.error = (...args) => logs.push(args.join(" "));
  globalThis.fetch = async (_, init) => {
    bodies.push(JSON.parse(init.body));
    peak = Math.max(peak, ++active);
    await new Promise(resolve => setImmediate(resolve));
    active--;
    return Response.json({ error: { message: "No endpoints found sk-or-secret-test" } }, { status: 404 });
  };
  await import("./old-translator-eval.mjs");
  assert.equal(peak, 4);
  assert.equal(bodies.length, fixtures.length);
  assert.ok(bodies.every(b => b.model === "example/model" && b.reasoning.effort === "low"));
  assert.equal(process.exitCode, 1);
  assert.match(logs.join(), /404.*No endpoints found/);
  assert.doesNotMatch(logs.join(), /sk-or-secret-test/);
  const results = JSON.parse(readFileSync(".eval-sources/old-translator-results.json", "utf8"));
  assert.deepEqual(results, fixtures.map((row, i) => ({
    ...row, model: "example/model", sentence: null, confidence: null, cost: 0, elapsedMs: results[i].elapsedMs,
  })));
  assert.match(readFileSync(".eval-sources/old-translator-results.md", "utf8"), /Human review/);
} finally {
  process.chdir(cwd);
  rmSync(dir, { recursive: true });
  process.argv = argv;
  process.exitCode = exitCode;
  if (key === undefined) delete process.env.OPENROUTER_API_KEY;
  else process.env.OPENROUTER_API_KEY = key;
  globalThis.fetch = original.fetch;
  console.log = original.log;
  console.error = original.error;
}
console.log("PASS eval: 40 mocked calls, concurrency 4, effort, redacted HTTP errors, ordered JSON and Markdown");
