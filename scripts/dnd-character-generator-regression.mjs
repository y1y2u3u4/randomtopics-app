import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";
import { checkParams, checkWiring, source } from "./lib/five-new-tools.mjs";

const { CHARACTER_RACES, CLASSES, FIELDS, PERSONALITY, characterKey, characterFromKey, generateCharacter, rerollCharacter } = load("src/lib/generators/dndCharacter.ts");
const { ABILITIES, totalCost, modifier } = load("src/lib/generators/pointBuy.ts");
const jobs = new Set();
const races = new Set();
for (let seed = 0; seed < 1000; seed++) {
  const c = generateCharacter(seed);
  jobs.add(c.job);
  races.add(c.race.id);
  assert.deepEqual(c, generateCharacter(seed));
  assert.equal(c.hp, Math.max(1, c.hitDie + modifier(c.scores[2])));
  c.dice.forEach((dice, i) => {
    assert.equal(dice.length, 4);
    assert.ok(dice.every((d) => d >= 1 && d <= 6));
    assert.ok(c.scores[i] >= 3 && c.scores[i] <= 18);
    assert.equal(c.scores[i], dice.reduce((sum, d) => sum + d, 0) - Math.min(...dice));
  });
  const array = generateCharacter(seed, { method: "array" });
  assert.deepEqual([...array.scores].sort((a, b) => b - a), [15, 14, 13, 12, 10, 8]);
  assert.equal(array.scores[ABILITIES.indexOf(CLASSES[array.classIndex][2].split(" ")[0])], 15);
  const buy = generateCharacter(seed, { method: "buy" });
  assert.equal(totalCost(buy.scores), 27);
  assert.ok(buy.scores.every((x) => x >= 8 && x <= 15));
}
assert.equal(jobs.size, CLASSES.length);
assert.equal(races.size, CHARACTER_RACES.length);
for (const entries of Object.values(PERSONALITY)) assert.ok(new Set(entries).size >= 20);

const original = generateCharacter(42, { method: "array", race: "elf", classIndex: 0 });
const get = { race: (c) => c.race, class: (c) => c.job, background: (c) => c.background, scores: (c) => c.scores, name: (c) => c.name, backstory: (c) => c.backstory };
for (const field of FIELDS) {
  const next = rerollCharacter(original, 81, { method: "buy", race: "human", classIndex: 11 }, [field]);
  assert.deepEqual(get[field](next), get[field](original), field);
  assert.deepEqual(characterFromKey(characterKey(next)), next);
  const only = rerollCharacter(original, 81, { method: "roll", race: "human", classIndex: 11 }, FIELDS.filter((f) => f !== field));
  for (const other of FIELDS.filter((f) => f !== field)) assert.deepEqual(get[other](only), get[other](original));
}
assert.equal(characterFromKey("invalid"), null);
// First screen must show a character sheet before any click (fixed seed so SSR and hydration match).
assert.match(source("src/components/generators/DndCharacterGenerator.tsx"), /const STARTER = \[generateCharacter\(\d+,/);
assert.match(source("src/components/generators/DndCharacterGenerator.tsx"), /generated \?\? \(shared\.length \? shared : STARTER\)/);
checkParams(["seed"]);
assert.match(source("src/app/dnd-name-generator/page.tsx"), /href="\/dnd-character-generator"/);
assert.match(source("src/app/random-character-generator/page.tsx"), /href: "\/dnd-character-generator"/);
await checkWiring("dnd-character-generator");
console.log("PASS D&D: 1,000 seeds × 3 stat methods, 12 classes, 9 races, 6 locks and seed round trips.");
