import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";

const bracket = load("src/lib/bracket.ts");
const rg = load("src/lib/randomGenerators.ts");
const trackMod = load("src/lib/track.ts");

let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
};

test("default names have zero prefilled real teams and fall back to Seed 1..Seed 12", () => {
  const names = bracket.emptyCfpNames();
  assert.equal(names.length, 12);
  assert.ok(names.every((n) => n === ""), "default seed names must be empty strings (no prefilled team names)");
  assert.equal(bracket.countCustomCfpNames(names), 0);
  for (let seed = 1; seed <= 12; seed += 1) {
    assert.equal(bracket.cfpTeamLabel(names, seed), `Seed ${seed}`);
  }
});

test("exact official 12-team CFP initial structure: 11 games, Seeds 1-4 Byes, First Round 5v12/6v11/7v10/8v9", () => {
  const resolved = bracket.resolveCfpBracket(bracket.emptyCfpPicks());
  assert.equal(resolved.games.length, 11, "CFP bracket must have exactly 11 games");
  assert.equal(resolved.firstRound.length, 4);
  assert.equal(resolved.quarterfinals.length, 4);
  assert.equal(resolved.semifinals.length, 2);
  assert.equal(resolved.pickedCount, 0);
  assert.equal(resolved.champion, null);
  assert.equal(resolved.isComplete, false);

  // First Round pairings: 8v9, 5v12, 7v10, 6v11
  const frPairs = resolved.firstRound.map((m) => [m.a, m.b]);
  assert.deepEqual(frPairs, [[8, 9], [5, 12], [7, 10], [6, 11]]);

  // Quarterfinal Bye seeds: 1 (vs W8/9), 4 (vs W5/12), 2 (vs W7/10), 3 (vs W6/11)
  assert.deepEqual(resolved.quarterfinals.map((m) => m.a), [1, 4, 2, 3]);
  assert.ok(resolved.quarterfinals.every((m) => m.aIsBye === true));
  assert.ok(resolved.quarterfinals.every((m) => m.b === null));
  assert.ok(resolved.semifinals.every((m) => m.a === null && m.b === null));
  assert.equal(resolved.championship.a, null);
  assert.equal(resolved.championship.b, null);
});

test("upset test (NO reseeding): Seed 12 and Seed 9 both win First Round -> QF is 1v9 and 4v12, Semis stay 1/4 vs 2/3", () => {
  let picks = bracket.emptyCfpPicks();
  // First Round upsets: Seed 9 beats Seed 8, Seed 12 beats Seed 5, Seed 10 beats Seed 7, Seed 11 beats Seed 6
  picks = bracket.chooseCfpWinner(picks, "fr0", 9);  // 8 vs 9 -> 9
  picks = bracket.chooseCfpWinner(picks, "fr1", 12); // 5 vs 12 -> 12
  picks = bracket.chooseCfpWinner(picks, "fr2", 10); // 7 vs 10 -> 10
  picks = bracket.chooseCfpWinner(picks, "fr3", 11); // 6 vs 11 -> 11

  const afterFr = bracket.resolveCfpBracket(picks);
  assert.equal(afterFr.pickedCount, 4);
  assert.equal(afterFr.isComplete, false);

  // Critical NO-RESEEDING checks:
  // Seed 1 MUST face Seed 9 (winner of 8/9), NOT Seed 12!
  // Seed 4 MUST face Seed 12 (winner of 5/12)!
  // Seed 2 MUST face Seed 10 (winner of 7/10)!
  // Seed 3 MUST face Seed 11 (winner of 6/11)!
  assert.deepEqual([afterFr.quarterfinals[0].a, afterFr.quarterfinals[0].b], [1, 9]);
  assert.deepEqual([afterFr.quarterfinals[1].a, afterFr.quarterfinals[1].b], [4, 12]);
  assert.deepEqual([afterFr.quarterfinals[2].a, afterFr.quarterfinals[2].b], [2, 10]);
  assert.deepEqual([afterFr.quarterfinals[3].a, afterFr.quarterfinals[3].b], [3, 11]);

  // Quarterfinal picks: 9 beats 1, 12 beats 4, 2 beats 10, 11 beats 3
  picks = bracket.chooseCfpWinner(picks, "qf0", 9);
  picks = bracket.chooseCfpWinner(picks, "qf1", 12);
  picks = bracket.chooseCfpWinner(picks, "qf2", 2);
  picks = bracket.chooseCfpWinner(picks, "qf3", 11);

  const afterQf = bracket.resolveCfpBracket(picks);
  assert.equal(afterQf.pickedCount, 8);
  // Semifinal 1 MUST stay 1/4 side (W(1v9)=9 vs W(4v12)=12)
  // Semifinal 2 MUST stay 2/3 side (W(2v10)=2 vs W(3v11)=11)
  assert.deepEqual([afterQf.semifinals[0].a, afterQf.semifinals[0].b], [9, 12]);
  assert.deepEqual([afterQf.semifinals[1].a, afterQf.semifinals[1].b], [2, 11]);

  // Semifinals & Championship (11-game completion)
  picks = bracket.chooseCfpWinner(picks, "sf0", 12);
  picks = bracket.chooseCfpWinner(picks, "sf1", 2);
  const afterSf = bracket.resolveCfpBracket(picks);
  assert.equal(afterSf.pickedCount, 10);
  assert.equal(afterSf.isComplete, false);
  assert.deepEqual([afterSf.championship.a, afterSf.championship.b], [12, 2]);

  picks = bracket.chooseCfpWinner(picks, "final", 12);
  const completed = bracket.resolveCfpBracket(picks);
  assert.equal(completed.pickedCount, 11);
  assert.equal(completed.champion, 12);
  assert.equal(completed.isComplete, true);
});

test("cannot pick a downstream game before both upstream entrants are resolved", () => {
  const empty = bracket.emptyCfpPicks();
  const attemptQf = bracket.chooseCfpWinner(empty, "qf0", 1);
  assert.deepEqual(attemptQf, empty, "QF cannot be picked while opponent is TBD");
  const attemptFinal = bracket.chooseCfpWinner(empty, "final", 1);
  assert.deepEqual(attemptFinal, empty, "Championship cannot be picked while semis are TBD");
});

test("downstream invalidation: changing upstream winner clears affected path, preserves unaffected branches, prevents zombie picks", () => {
  // Complete full bracket first
  let picks = bracket.emptyCfpPicks();
  picks = bracket.chooseCfpWinner(picks, "fr0", 9);
  picks = bracket.chooseCfpWinner(picks, "fr1", 12);
  picks = bracket.chooseCfpWinner(picks, "fr2", 7);
  picks = bracket.chooseCfpWinner(picks, "fr3", 6);
  picks = bracket.chooseCfpWinner(picks, "qf0", 1);  // Note: Seed 1 beat Seed 9
  picks = bracket.chooseCfpWinner(picks, "qf1", 12);
  picks = bracket.chooseCfpWinner(picks, "qf2", 2);
  picks = bracket.chooseCfpWinner(picks, "qf3", 3);
  picks = bracket.chooseCfpWinner(picks, "sf0", 1);
  picks = bracket.chooseCfpWinner(picks, "sf1", 2);
  picks = bracket.chooseCfpWinner(picks, "final", 1);
  assert.equal(bracket.resolveCfpBracket(picks).isComplete, true);

  // Switch FR0 from Seed 9 -> Seed 8 (even though Seed 1 won QF0, QF0 matchup changed 1v9 -> 1v8!)
  const afterSwitch = bracket.chooseCfpWinner(picks, "fr0", 8);
  assert.equal(afterSwitch.fr0, 8);
  assert.equal(afterSwitch.qf0, null, "QF0 must be invalidated when FR0 changes");
  assert.equal(afterSwitch.sf0, null, "SF0 must be invalidated when FR0 changes");
  assert.equal(afterSwitch.final, null, "Championship must be invalidated when FR0 changes");

  // Unaffected games must stay intact!
  assert.equal(afterSwitch.fr1, 12);
  assert.equal(afterSwitch.qf1, 12);
  assert.equal(afterSwitch.fr2, 7);
  assert.equal(afterSwitch.fr3, 6);
  assert.equal(afterSwitch.qf2, 2);
  assert.equal(afterSwitch.qf3, 3);
  assert.equal(afterSwitch.sf1, 2);

  // Switching FR0 back to Seed 9 must NOT resurrect old QF0/SF0/Final picks (no zombie picks)
  const switchedBack = bracket.chooseCfpWinner(afterSwitch, "fr0", 9);
  assert.equal(switchedBack.fr0, 9);
  assert.equal(switchedBack.qf0, null);
  assert.equal(switchedBack.sf0, null);
  assert.equal(switchedBack.final, null);

  // Toggling SF1 off clears Championship only, preserving QF2/QF3
  const afterSfUndo = bracket.chooseCfpWinner(picks, "sf1", 2);
  assert.equal(afterSfUndo.sf1, null);
  assert.equal(afterSfUndo.final, null);
  assert.equal(afterSfUndo.qf2, 2);
  assert.equal(afterSfUndo.qf3, 3);
  assert.equal(afterSfUndo.sf0, 1);
});

test("share link serialize/deserialize roundtrip preserves CFP structure, custom team names, and all 11 picks", () => {
  const title = "2026 Playoff Picks";
  const names = [
    "North State", "Coastal Tech", "Valley U", "Summit State",
    "Midwest A&M", "Harbor U", "Prairie Tech", "Canyon State",
    "Bayou U", "Highland College", "Metro State", "Underdog U",
  ];
  let picks = bracket.emptyCfpPicks();
  picks = bracket.chooseCfpWinner(picks, "fr0", 9);
  picks = bracket.chooseCfpWinner(picks, "fr1", 12);
  picks = bracket.chooseCfpWinner(picks, "fr2", 7);
  picks = bracket.chooseCfpWinner(picks, "fr3", 11);
  picks = bracket.chooseCfpWinner(picks, "qf0", 9);
  picks = bracket.chooseCfpWinner(picks, "qf1", 12);
  picks = bracket.chooseCfpWinner(picks, "qf2", 2);
  picks = bracket.chooseCfpWinner(picks, "qf3", 3);
  picks = bracket.chooseCfpWinner(picks, "sf0", 12);
  picks = bracket.chooseCfpWinner(picks, "sf1", 3);
  picks = bracket.chooseCfpWinner(picks, "final", 12);

  const payload = bracket.serializeCfpBracket(title, names, picks);
  assert.equal(payload.m, "cfp12");
  assert.equal(payload.n.length, 12);
  assert.equal(payload.p.length, 11);

  const encoded = rg.toBase64Url(JSON.stringify(payload));
  assert.ok(encoded.length < 6000, "encoded share URL must stay compact");
  const decodedRaw = rg.fromBase64Url(encoded);
  assert.ok(decodedRaw);

  // Must not be mistaken for a Cup Draw payload
  assert.equal(bracket.deserializeCupDraw(JSON.parse(decodedRaw)), null);

  const restored = bracket.deserializeCfpBracket(JSON.parse(decodedRaw));
  assert.ok(restored);
  assert.equal(restored.title, title);
  assert.deepEqual(restored.names, names);
  assert.deepEqual(restored.picks, picks);

  const resolved = bracket.resolveCfpBracket(restored.picks);
  assert.equal(resolved.isComplete, true);
  assert.equal(resolved.champion, 12);
  assert.deepEqual([resolved.quarterfinals[0].a, resolved.quarterfinals[0].b], [1, 9]);
  assert.deepEqual([resolved.quarterfinals[1].a, resolved.quarterfinals[1].b], [4, 12]);
  assert.equal(
    bracket.formatCfpBracketText(restored.title, restored.names, restored.picks),
    bracket.formatCfpBracketText(title, names, picks),
  );
  assert.ok(
    bracket.formatCfpBracketText(title, names, picks).includes("Champion: #12 Underdog U"),
    "formatted text must include champion seed and custom name",
  );
});

test("deserializeCfpBracket rejects malformed payloads and sanitizes orphaned downstream picks", () => {
  assert.equal(bracket.deserializeCfpBracket(null), null);
  assert.equal(bracket.deserializeCfpBracket({ m: "cup", n: Array(12).fill(""), p: Array(11).fill(0) }), null);
  assert.equal(bracket.deserializeCfpBracket({ m: "cfp12", n: Array(11).fill(""), p: Array(11).fill(0) }), null);
  assert.equal(bracket.deserializeCfpBracket({ m: "cfp12", n: Array(12).fill(""), p: Array(10).fill(0) }), null);
  assert.equal(bracket.deserializeCfpBracket({ m: "cfp12", n: Array(12).fill(""), p: [13, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }), null);

  // Tampered payload: QF0 claims Seed 12 won against Seed 1 (impossible in fixed bracket — 12 is on QF1 side!)
  const tampered = {
    m: "cfp12",
    t: "Tampered",
    n: Array(12).fill(""),
    p: [9, 12, 0, 0, 12, 12, 0, 0, 12, 0, 12],
  };
  const sanitized = bracket.deserializeCfpBracket(tampered);
  assert.ok(sanitized);
  assert.equal(sanitized.picks.fr0, 9);
  assert.equal(sanitized.picks.fr1, 12);
  assert.equal(sanitized.picks.qf0, null, "invalid QF0 winner must be sanitized");
  assert.equal(sanitized.picks.qf1, 12, "valid QF1 winner stays");
  assert.equal(sanitized.picks.sf0, null, "SF0 dependent on invalid QF0 must be sanitized");
  assert.equal(sanitized.picks.final, null, "Final dependent on invalid SF0 must be sanitized");
});

test("analytics config registers CFP events with G-45 board key", () => {
  assert.equal(bracket.CFP_BRACKET_BOARD_KEY, "2026-12-05/randomtopics/college-football-playoff-seeded-bracket");
  assert.equal(trackMod.umamiDirectEvent("cfp_bracket_select"), true);
  assert.equal(trackMod.umamiDirectEvent("cfp_bracket_complete"), true);
  assert.equal(trackMod.umamiDirectEvent("cfp_bracket_share_open"), true);
  assert.equal(trackMod.umamiDirectEvent("cfp_bracket_copy"), true);
  assert.equal(trackMod.umamiDirectEvent("cfp_bracket_other"), false);
});

console.log(`PASS: cfp-12-team-bracket-regression (${passed} tests)`);
