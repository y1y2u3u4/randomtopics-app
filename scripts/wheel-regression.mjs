// Tests for the wheel family: CSV/TXT import, weights, template data integrity.
// Run: node scripts/wheel-regression.mjs
import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";

const imp = load("src/lib/wheelImport.ts");
const wgt = load("src/lib/wheelWeights.ts");
const att = load("src/lib/wheelAttendance.ts");
const rg = load("src/lib/randomGenerators.ts");
const tpl = load("src/data/wheelTemplates.ts");
let passed = 0;
const test = (name, fn) => { try { fn(); passed++; } catch (e) { console.error(`x ${name}`); throw e; } };

test("plain TXT: one name per line, numbering stripped", () => {
  assert.deepEqual(imp.parseWheelFile("1. Ava\n2) Ben\n- Cy\n\n").names, ["Ava", "Ben", "Cy"]);
});
test("CSV: header skipped, quoted commas kept, weights read", () => {
  const r = imp.parseWheelFile('name,weight\n"Smith, Jo",3\nAva,2\nBen\nZed,abc\nBig,500');
  assert.deepEqual(r.names, ["Smith, Jo", "Ava", "Ben", "Zed", "Big"]);
  assert.deepEqual(r.weights, { "Smith, Jo": 3, Ava: 2, Big: 100 });
});
test("BOM, semicolons and tabs", () => {
  assert.deepEqual(imp.parseWheelFile("﻿Ava;2\nBen;1").names, ["Ava", "Ben"]);
  assert.deepEqual(imp.parseWheelFile("Ava\t4\nBen\t1").weights, { Ava: 4, Ben: 1 });
});
test("max entries respected", () => {
  assert.equal(imp.parseWheelFile(Array.from({ length: 300 }, (_, i) => `n${i}`).join("\n"), 200).names.length, 200);
});
test("templates: unique slugs, 40-80 word direct answers, 5+ steps, FAQ, preset 2+ lines", () => {
  const slugs = new Set();
  for (const t of tpl.WHEEL_TEMPLATES) {
    assert.ok(!slugs.has(t.slug)); slugs.add(t.slug);
    const words = t.inShort.trim().split(/\s+/).length;
    assert.ok(words >= 40 && words <= 80, `${t.slug} inShort has ${words} words`);
    assert.ok(t.faq.length >= 5 && t.howTo.length >= 4 && t.preset.split("\n").length >= 2);
    assert.ok(t.title.length <= 70, `${t.slug} title length`);
    assert.ok(t.description.length <= 200);
    assert.ok(/^[a-z_]+$/.test(t.pageId));
  }
});
test("weighted -> unweighted import resets all weights and produces clean share link", () => {
  const first = imp.parseWheelFile("Amber,9\nBlue,1");
  let state = wgt.resolveImportedWeights(first.weights);
  assert.deepEqual(state, { weights: { Amber: 9, Blue: 1 }, useWeights: true });
  assert.equal(wgt.effectiveWeight("Amber", state.weights, state.useWeights), 9);

  const second = imp.parseWheelFile("Amber\nCedar");
  state = wgt.resolveImportedWeights(second.weights);
  assert.deepEqual(state, { weights: {}, useWeights: false });
  assert.equal(wgt.effectiveWeight("Amber", state.weights, state.useWeights), 1);
  assert.equal(wgt.effectiveWeight("Cedar", state.weights, state.useWeights), 1);

  const query = wgt.buildWheelShareParams(second.names, { pro: true, useWeights: state.useWeights, weights: state.weights, removeWinner: false });
  assert.ok(!query.includes("&w="), `expected no w param in ${query}`);
  const parsed = wgt.parseWheelShareParams(query);
  assert.deepEqual(parsed, { text: "Amber\nCedar", weights: {}, useWeights: false, removeWinner: false });
});

test("unweighted -> weighted import applies new weights and roundtrips via share link", () => {
  const plain = imp.parseWheelFile("Amber\nCedar");
  let state = wgt.resolveImportedWeights(plain.weights);
  assert.deepEqual(state, { weights: {}, useWeights: false });

  const weighted = imp.parseWheelFile("Amber,9\nBlue,1");
  state = wgt.resolveImportedWeights(weighted.weights);
  assert.deepEqual(state, { weights: { Amber: 9, Blue: 1 }, useWeights: true });
  assert.equal(wgt.effectiveWeight("Amber", state.weights, state.useWeights), 9);
  assert.equal(wgt.effectiveWeight("Blue", state.weights, state.useWeights), 1);

  const query = wgt.buildWheelShareParams(weighted.names, { pro: true, useWeights: state.useWeights, weights: state.weights, removeWinner: true });
  assert.ok(query.includes("&w="), `expected w param in ${query}`);
  assert.ok(query.includes("&el=1"), `expected el=1 in ${query}`);
  const parsed = wgt.parseWheelShareParams(query);
  assert.deepEqual(parsed, { text: "Amber\nBlue", weights: { Amber: 9 }, useWeights: true, removeWinner: true });
});

test("weighted -> explicit equal weights (1,1) overwrites old weights and omits w param", () => {
  const weighted = imp.parseWheelFile("Amber,9\nBlue,1");
  let state = wgt.resolveImportedWeights(weighted.weights);
  assert.equal(wgt.effectiveWeight("Amber", state.weights, state.useWeights), 9);

  const equal = imp.parseWheelFile("Amber,1\nCedar,1");
  state = wgt.resolveImportedWeights(equal.weights);
  assert.deepEqual(state, { weights: { Amber: 1, Cedar: 1 }, useWeights: true });
  assert.equal(wgt.effectiveWeight("Amber", state.weights, state.useWeights), 1);
  assert.equal(wgt.effectiveWeight("Cedar", state.weights, state.useWeights), 1);

  const query = wgt.buildWheelShareParams(equal.names, { pro: true, useWeights: state.useWeights, weights: state.weights, removeWinner: false });
  assert.ok(!query.includes("&w="), `expected no w param for explicit 1:1 weights in ${query}`);
});

test("legacy weighted share link parsing remains backwards-compatible", () => {
  const legacyQuery = `?names=${rg.toBase64Url("Amber\nBlue")}&w=${rg.toBase64Url("Amber\t9")}&el=1`;
  const parsed = wgt.parseWheelShareParams(legacyQuery);
  assert.deepEqual(parsed, { text: "Amber\nBlue", weights: { Amber: 9 }, useWeights: true, removeWinner: true });
  assert.equal(wgt.effectiveWeight("Amber", parsed.weights, parsed.useWeights), 9);
  assert.equal(wgt.effectiveWeight("Blue", parsed.weights, parsed.useWeights), 1);
});

test("classroom attendance: skip absent + remove-after-pick synergy + restore original order and weights", () => {
  const roster = ["Amber", "Blue", "Cedar"];
  const weightState = wgt.resolveImportedWeights({ Amber: 5, Blue: 3, Cedar: 2 });

  // Pre-class: mark Blue (index 1) absent
  let state = att.toggleAbsentStudent(att.EMPTY_ATTENDANCE, 1, roster.length);
  let summary = att.getAttendanceSummary(roster, state);
  assert.deepEqual(summary.active.map((e) => e.name), ["Amber", "Cedar"]);
  assert.equal(summary.absentCount, 1);
  assert.equal(summary.allAbsent, false);

  // Remove-after-pick: pick Amber (index 0), then Cedar (index 2); Blue is never in active pool
  state = att.markPickedStudent(state, 0, roster.length);
  summary = att.getAttendanceSummary(roster, state);
  assert.deepEqual(summary.active.map((e) => e.name), ["Cedar"]);
  assert.equal(summary.pickedCount, 1);
  assert.equal(summary.absentCount, 1);

  state = att.markPickedStudent(state, 2, roster.length);
  summary = att.getAttendanceSummary(roster, state);
  assert.deepEqual(summary.active, []);
  assert.equal(summary.allPresentPicked, true);
  assert.equal(summary.allAbsent, false);

  // Restore full class: original order and original weights remain intact
  state = att.restoreFullClass();
  summary = att.getAttendanceSummary(roster, state);
  assert.deepEqual(summary.active.map((e) => e.name), ["Amber", "Blue", "Cedar"]);
  assert.equal(summary.hasSessionChanges, false);
  assert.equal(wgt.effectiveWeight("Amber", weightState.weights, weightState.useWeights), 5);
  assert.equal(wgt.effectiveWeight("Blue", weightState.weights, weightState.useWeights), 3);
  assert.equal(wgt.effectiveWeight("Cedar", weightState.weights, weightState.useWeights), 2);
});

test("classroom attendance: all students absent triggers fallback state and one-click restore", () => {
  const roster = ["Amber", "Blue", "Cedar"];
  let state = att.EMPTY_ATTENDANCE;
  state = att.toggleAbsentStudent(state, 0, roster.length);
  state = att.toggleAbsentStudent(state, 1, roster.length);
  state = att.toggleAbsentStudent(state, 2, roster.length);

  let summary = att.getAttendanceSummary(roster, state);
  assert.equal(summary.allAbsent, true);
  assert.equal(summary.allPresentPicked, false);
  assert.equal(summary.activeCount, 0);
  assert.deepEqual(summary.active, []);

  // One-click restore full class
  state = att.restoreFullClass();
  summary = att.getAttendanceSummary(roster, state);
  assert.equal(summary.allAbsent, false);
  assert.equal(summary.activeCount, 3);
  assert.deepEqual(summary.active.map((e) => e.name), ["Amber", "Blue", "Cedar"]);
});

test("classroom attendance: normalization prunes out-of-range indices and prevents absent+picked overlap", () => {
  const norm = att.normalizeAttendance({ absent: [1, 1, 99, -1], picked: [1, 2, 50] }, 3);
  assert.deepEqual(norm, { absent: [1], picked: [2] });
});

console.log(`wheel-regression: ${passed} tests passed`);
