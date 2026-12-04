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

test("6 teams -> 3 Home vs Away ties, 0 byes, every input index appears once", () => {
  const teams = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"];
  for (let seed = 1; seed <= 20; seed += 1) {
    const order = rg.shuffle(teams.map((_, i) => i), rg.createRng(seed));
    const draw = bracket.buildCupDraw(order);
    assert.equal(draw.ties.length, 3, "6 teams must produce 3 ties");
    assert.equal(draw.bye, null, "6 teams must have 0 byes");
    const seen = [];
    for (const tie of draw.ties) {
      assert.notEqual(tie.home, tie.away, "a team cannot play itself");
      seen.push(tie.home, tie.away);
    }
    assert.equal(seen.length, 6);
    assert.deepEqual([...seen].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5]);
    const text = bracket.formatCupDrawText("6-Team Cup", teams, draw);
    assert.ok(text.includes("(Home) vs "), "text must label Home vs Away");
    assert.ok(text.includes("(Away)"), "text must label Away");
    assert.ok(!text.includes("Bye:"), "6-team draw must not include Bye line");
  }
});

test("7 teams (with duplicate names) -> 3 ties + 1 Bye, every input index appears once", () => {
  const teams = ["Rovers", "Rovers", "City", "United", "Athletic", "City", "Wanderers"];
  for (let seed = 1; seed <= 20; seed += 1) {
    const order = rg.shuffle(teams.map((_, i) => i), rg.createRng(seed));
    const draw = bracket.buildCupDraw(order);
    assert.equal(draw.ties.length, 3, "7 teams must produce 3 ties");
    assert.notEqual(draw.bye, null, "7 teams must have 1 bye");
    const seen = [];
    for (const tie of draw.ties) {
      assert.notEqual(tie.home, tie.away);
      seen.push(tie.home, tie.away);
    }
    seen.push(draw.bye);
    assert.equal(seen.length, 7);
    assert.deepEqual([...seen].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6]);

    // Verify duplicate names are both preserved in formatted text
    const text = bracket.formatCupDrawText("7-Team Cup", teams, draw);
    const roversCount = (text.match(/Rovers/g) || []).length;
    const cityCount = (text.match(/City/g) || []).length;
    assert.equal(roversCount, 2, "duplicate name 'Rovers' must appear twice");
    assert.equal(cityCount, 2, "duplicate name 'City' must appear twice");
    assert.ok(text.includes("Bye: "), "7-team draw must include Bye line");
  }
});

test("share link serialize/deserialize roundtrip is 100% identical (6 and 7 teams with duplicates)", () => {
  const cases = [
    { title: "Saturday Cup R1", names: ["A", "B", "C", "D", "E", "F"], seed: 42 },
    { title: "Sunday Cup R1", names: ["Rovers", "Rovers", "City", "United", "Athletic", "City", "Wanderers"], seed: 99 },
  ];
  for (const c of cases) {
    const order = rg.shuffle(c.names.map((_, i) => i), rg.createRng(c.seed));
    const draw = bracket.buildCupDraw(order);
    const payload = bracket.serializeCupDraw(c.title, c.names, draw);
    const encoded = rg.toBase64Url(JSON.stringify(payload));
    const decodedRaw = rg.fromBase64Url(encoded);
    assert.ok(decodedRaw, "base64url decode must succeed");
    const restored = bracket.deserializeCupDraw(JSON.parse(decodedRaw));
    assert.ok(restored, "deserializeCupDraw must succeed");
    assert.equal(restored.title, c.title);
    assert.deepEqual(restored.names, c.names);
    assert.deepEqual(restored.draw, draw);
    assert.equal(
      bracket.formatCupDrawText(restored.title, restored.names, restored.draw),
      bracket.formatCupDrawText(c.title, c.names, draw),
      "formatted text must be 100% identical after share link roundtrip",
    );
  }
});

test("deserializeCupDraw rejects malformed or duplicate-index payloads", () => {
  assert.equal(bracket.deserializeCupDraw(null), null);
  assert.equal(bracket.deserializeCupDraw({ m: "other", n: ["A", "B"], ties: [[0, 1]], bye: null }), null);
  assert.equal(bracket.deserializeCupDraw({ m: "cup", n: ["A", "B"], ties: [[0, 0]], bye: null }), null);
  assert.equal(bracket.deserializeCupDraw({ m: "cup", n: ["A", "B", "C"], ties: [[0, 1]], bye: null }), null);
  assert.equal(bracket.deserializeCupDraw({ m: "cup", n: ["A", "B"], ties: [[0, 1]], bye: 0 }), null);
});

test("tracking config exposes cup_draw_generate & cup_draw_copy with G-36 board key", () => {
  assert.equal(bracket.CUP_DRAW_BOARD_KEY, "2026-12-04/randomtopics/single-round-cup-draw");
  assert.equal(trackMod.umamiDirectEvent("cup_draw_generate"), true);
  assert.equal(trackMod.umamiDirectEvent("cup_draw_copy"), true);
  assert.equal(trackMod.umamiDirectEvent("cup_draw_other"), false);
});

console.log(`PASS: single-round-cup-draw-regression (${passed} tests)`);
