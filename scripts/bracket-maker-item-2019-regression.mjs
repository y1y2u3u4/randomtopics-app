// 2026-12-22 Item #2019: In-place /bracket-maker upgrade regression
// Double elimination (4/6/8/10/16 teams + Grand Final Reset), Print/Save PDF,
// @media print isolation, and SEO metadata/copy verification.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const bracket = load("src/lib/bracket.ts");

// 1. 4-team double elimination: normal WB win (no reset)
{
  const slots = bracket.buildSlots([0, 1, 2, 3], 4);
  const wPicks = [[0, 2], [0]]; // WB R0: 0>1, 2>3; WB Final: 0>2 (1,3 drop to LB R0; 2 drops to LB R1)
  const lPicks = [[1], [2]];    // LB R0: 1>3; LB R1 (Final): 2>1
  const res = bracket.resolveDoubleElimination(slots, wPicks, lPicks, 0, -1);
  assert.equal(res.winners.length, 2);
  assert.equal(res.losers.length, 2);
  assert.deepEqual([res.losers[0][0].a, res.losers[0][0].b], [1, 3]);
  assert.deepEqual([res.losers[1][0].a, res.losers[1][0].b], [1, 2]);
  assert.deepEqual([res.grandFinal.a, res.grandFinal.b], [0, 2]);
  assert.equal(res.grandFinalReset, null, "WB champ win must not trigger Grand Final Reset");
  assert.equal(res.champion, 0);
}

// 2. 4-team double elimination: LB champ wins Grand Final -> triggers Reset!
{
  const slots = bracket.buildSlots([0, 1, 2, 3], 4);
  const wPicks = [[0, 2], [0]];
  const lPicks = [[1], [2]];
  const resetPending = bracket.resolveDoubleElimination(slots, wPicks, lPicks, 2, -1);
  assert.ok(resetPending.grandFinalReset, "LB champ win in GF must open Grand Final Reset");
  assert.deepEqual([resetPending.grandFinalReset.a, resetPending.grandFinalReset.b], [0, 2]);
  assert.equal(resetPending.champion, -1, "champion stays unset until reset is decided");

  const resetWon = bracket.resolveDoubleElimination(slots, wPicks, lPicks, 2, 2);
  assert.equal(resetWon.champion, 2, "LB champ winning reset becomes champion");
}

// 3. 6-team & 10-team double elimination with byes auto-advance cleanly
{
  for (const n of [6, 8, 10, 16]) {
    const size = bracket.bracketSizeFor(n);
    const order = Array.from({ length: n }, (_, i) => i);
    const slots = bracket.buildSlots(order, size);
    const total = bracket.roundCount(size);
    const res = bracket.resolveDoubleElimination(slots, [], [], -1, -1);
    assert.equal(res.winners.length, total);
    assert.equal(res.losers.length, 2 * (total - 1));
    // Verify no match in WB R0 is bye vs bye
    for (const m of res.winners[0]) {
      assert.ok(!(m.aBye && m.bBye), `size=${size} WB R0 has bye vs bye`);
    }
  }
  // 6 teams in 8-slot bracket: 2 byes in WB R0 -> 2 bye losers -> LB R0 match 0 is bye vs bye
  const slots6 = bracket.buildSlots([0, 1, 2, 3, 4, 5], 8);
  const res6 = bracket.resolveDoubleElimination(slots6, [[], []], [], -1, -1);
  assert.equal(res6.losers[0][0].aBye, true);
  assert.equal(res6.losers[0][0].bBye, true);
  assert.equal(res6.losers[0][0].winner, -1);
}

// 4. Component & CSS assertions
const comp = readFileSync("src/components/generators/BracketMaker.tsx", "utf8");
assert.ok(comp.includes('data-testid="format-single"'), "missing Single Elimination toggle");
assert.ok(comp.includes('data-testid="format-double"'), "missing Double Elimination toggle");
assert.ok(comp.includes("data-bracket-print"), "missing data-bracket-print container");
assert.ok(comp.includes("Print / Save PDF"), "missing Print / Save PDF button");
assert.ok(comp.includes("Grand Final Reset"), "missing Grand Final Reset UI");

const css = readFileSync("src/app/globals.css", "utf8");
assert.ok(css.includes("body:has([data-bracket-print])"), "missing @media print rule for /bracket-maker");
assert.ok(css.includes('[id*="mediavine"]'), "print CSS must hide mediavine");

const page = readFileSync("src/app/bracket-maker/page.tsx", "utf8");
assert.ok(page.includes('updated="2026-12-22"'), "page updated date must be 2026-12-22");
assert.ok(page.includes("Free Printable & Random Tournament Bracket Generator"), "H1 must cover printable, random, tournament bracket generator");
assert.ok(page.includes("Double Elimination automatically builds the Winners Bracket"), "FAQ must reflect built-in double elimination");

console.log("PASS bracket-maker-item-2019-regression OK");
