import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { load } from "./lib/load-typescript.mjs";

const idioms = load("src/lib/generators/idioms.ts");
const sentences = load("src/lib/generators/sentences.ts");

let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
};

test("idioms dataset: 60 unique entries balanced across scenarios and difficulties", () => {
  assert.ok(idioms.IDIOM_BANK.length >= 60, `expected >= 60 idioms, got ${idioms.IDIOM_BANK.length}`);
  const ids = new Set();
  const phrases = new Set();
  const byCategory = { everyday: 0, work: 0, figurative: 0 };
  const byDifficulty = { beginner: 0, intermediate: 0, advanced: 0 };

  for (const item of idioms.IDIOM_BANK) {
    assert.ok(item.id && !ids.has(item.id), `duplicate or empty id: ${item.id}`);
    assert.ok(item.phrase && !phrases.has(item.phrase.toLowerCase()), `duplicate or empty phrase: ${item.phrase}`);
    ids.add(item.id);
    phrases.add(item.phrase.toLowerCase());
    assert.ok(item.hint.trim().length >= 10, `hint too short for ${item.id}`);
    assert.ok(item.meaning.trim().length >= 12, `meaning too short for ${item.id}`);
    assert.ok(item.example.trim().length >= 20, `example too short for ${item.id}`);
    byCategory[item.category] += 1;
    byDifficulty[item.difficulty] += 1;
  }

  assert.equal(byCategory.everyday, 20);
  assert.equal(byCategory.work, 20);
  assert.equal(byCategory.figurative, 20);
  assert.ok(byDifficulty.beginner >= 15);
  assert.ok(byDifficulty.intermediate >= 20);
  assert.ok(byDifficulty.advanced >= 9);

  for (const cat of ["everyday", "work", "figurative"]) {
    for (const diff of ["beginner", "intermediate", "advanced"]) {
      const subset = idioms.filterIdioms(cat, diff);
      assert.ok(subset.length >= 3, `expected >= 3 idioms for ${cat}/${diff}, got ${subset.length}`);
    }
  }
});

test("guess-first-then-reveal state machine: initial hidden, hint toggle, reveal, next resets", () => {
  let state = idioms.createIdiomPracticeState(42);
  assert.ok(state.current, "initial state draws an idiom");
  assert.equal(state.revealed, false, "starts unrevealed (guess first)");
  assert.equal(state.showHint, false);
  assert.equal(state.seenIds.length, 1);

  state = idioms.toggleIdiomHint(state);
  assert.equal(state.showHint, true);

  state = idioms.revealCurrentIdiom(state);
  assert.equal(state.revealed, true);

  const copied = idioms.formatIdiomCopyText(state.current);
  assert.ok(copied.includes(state.current.phrase));
  assert.ok(copied.includes(`Meaning: ${state.current.meaning}`));
  assert.ok(copied.includes(`Example: ${state.current.example}`));

  const firstId = state.current.id;
  state = idioms.drawAnotherIdiom(state, 99);
  assert.ok(state.current);
  assert.notEqual(state.current.id, firstId, "next draw does not repeat immediately");
  assert.equal(state.revealed, false, "next draw resets revealed to false");
  assert.equal(state.showHint, false, "next draw resets hint to false");
  assert.equal(state.seenIds.length, 2);
});

test("no-repeat cycling across a filtered pool", () => {
  const pool = idioms.filterIdioms("work", "advanced");
  assert.ok(pool.length >= 3);
  let state = idioms.createIdiomPracticeState(7, "work", "advanced");
  const firstPass = new Set([state.current.id]);

  for (let i = 1; i < pool.length; i++) {
    state = idioms.drawAnotherIdiom(state, 100 + i);
    firstPass.add(state.current.id);
  }
  assert.equal(firstPass.size, pool.length, "sees every idiom in pool before repeating");
  assert.equal(state.cycleCount, 0);

  const lastBeforeCycle = state.current.id;
  state = idioms.drawAnotherIdiom(state, 500);
  assert.equal(state.cycleCount, 1, "increments cycleCount after exhausting pool");
  assert.equal(state.seenIds.length, 1);
  assert.notEqual(state.current.id, lastBeforeCycle, "does not immediately repeat last card across cycle boundary");
});

test("filter change resets seen list and stays unrevealed", () => {
  let state = idioms.createIdiomPracticeState(11);
  state = idioms.revealCurrentIdiom(state);
  state = idioms.setIdiomFilters(state, "figurative", "beginner", 22);
  assert.equal(state.category, "figurative");
  assert.equal(state.difficulty, "beginner");
  assert.equal(state.revealed, false);
  assert.equal(state.seenIds.length, 1);
  assert.equal(state.current?.category, "figurative");
  assert.equal(state.current?.difficulty, "beginner");
});

test("zero regression on random sentence generator (all 4 types, Draw 1/5/10, resolve)", () => {
  assert.equal(sentences.SENTENCE_KINDS.length, 4);
  for (const kind of ["everyday", "funny", "story", "question"]) {
    assert.ok(sentences.sentenceGenerator.poolSize({ type: [kind] }) > 0, `poolSize > 0 for ${kind}`);
  }
  for (const count of [1, 5, 10]) {
    const out = sentences.sentenceGenerator.generate({ type: [] }, count, [], 12345 + count);
    assert.equal(out.results.length, count, `Draw ${count} returns ${count} sentences`);
    for (const r of out.results) {
      const resolved = sentences.sentenceGenerator.resolve(r.key);
      assert.ok(resolved, `resolve succeeds for key ${r.key}`);
      assert.equal(resolved.title, r.title);
    }
  }
});

test("architecture guard: no synonym URLs created and default mode stays sentences", () => {
  const appDir = path.resolve("src/app");
  for (const forbidden of ["random-phrase-generator", "random-idiom-generator", "idioms-generator"]) {
    assert.equal(fs.existsSync(path.join(appDir, forbidden)), false, `forbidden synonym route must not exist: /${forbidden}`);
  }
  const workspaceSrc = fs.readFileSync(path.resolve("src/components/generators/RandomSentenceWorkspace.tsx"), "utf8");
  assert.ok(workspaceSrc.includes('useState<SentenceWorkspaceMode>("sentences")'), "default mode must remain sentences");
  assert.ok(workspaceSrc.includes("<RandomSentenceGenerator />"), "default renders untouched RandomSentenceGenerator");
});

console.log(`PASS: ${passed} idioms-practice regression checks passed`);
