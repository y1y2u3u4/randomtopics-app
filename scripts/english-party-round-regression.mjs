import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import * as React from "react";
import ts from "typescript";
import { load as loadTs } from "./lib/load-typescript.mjs";

const require = createRequire(import.meta.url);
function load(path, overrides = {}, windowMock = {}) {
  const code = ts.transpileModule(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const target = { exports: {} };
  new Function("require", "module", "exports", "window", code)((id) => overrides[id] ?? require(id), target, target.exports, windowMock);
  return target.exports;
}
function nodes(node) {
  if (!node || typeof node !== "object") return [];
  return Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
}
function label(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (node?.props?.["aria-hidden"]) return "";
  return Array.isArray(node) ? node.map(label).join("") : label(node?.props?.children ?? "");
}
const Actions = () => null;
function harness(groups) {
  const state = [], events = [], listeners = new Map();
  let cursor = 0;
  const Component = load("src/components/EnglishPartyRound.tsx", {
    react: { ...React, useEffect: (fn) => fn(), useMemo: (fn) => fn(), useState(initial) {
      const key = cursor++;
      if (!(key in state)) state[key] = typeof initial === "function" ? initial() : initial;
      return [state[key], (value) => { state[key] = typeof value === "function" ? value(state[key]) : value; }];
    } },
    "@/components/GeneratedResultActions": { default: Actions },
    "@/lib/topicPool": load("src/lib/topicPool.ts"),
    "@/lib/track": { track: (name, params) => events.push({ name, params }) },
  }, { addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: (name) => listeners.delete(name) }).default;
  const render = () => { cursor = 0; return nodes(Component({ groups })); };
  return {
    render, events,
    chooseFromArticle: (groupId) => { render(); listeners.get("rt:party-category")({ detail: { groupId } }); },
    click: (text) => render().find((node) => node.type === "button" && label(node).trim() === text).props.onClick(),
    group: (value) => render().find((node) => node.type === "select").props.onChange({ target: { value } }),
    action: (surface) => render().find((node) => node.type === Actions && node.props.actionSurface === surface)?.props,
  };
}

const seoContent = loadTs("src/data/seoContent.ts");
const article = seoContent.SEO_ARTICLES.find((item) => item.slug === "most-likely-to-questions");
assert.ok(article, "EN most-likely-to-questions article exists");
const groups = article.sections.map((section) => ({ label: section.heading, items: section.items }));
const totalUnique = new Set(groups.flatMap((group) => group.items)).size;
assert.equal(totalUnique, 62, "EN most-likely-to-questions corpus keeps all 62 unique items");

const h = harness(groups);
assert.equal(h.action("party_round_question"), undefined);
assert.equal(h.action("party_round_collection"), undefined);
assert.equal(h.events.length, 0, "Default screen is not a generated result");
h.group("group_3");
h.click("Deal a round");
const original = h.action("party_round_collection");
const roundItems = original.saveTopic.talkingPoints.slice(1);
assert.equal(roundItems.length, 5);
assert.equal(new Set(roundItems).size, 5);
assert.ok(roundItems.every((item) => groups[3].items.includes(item)));
assert.equal(original.copyAsGroupMessage, true);
assert.equal(original.isPostGenerate, true);
assert.equal(h.events.filter((event) => event.name === "generate_success").length, 1);
const genSuccess = h.events.find((event) => event.name === "generate_success").params;
assert.equal(genSuccess.result_count, 5);
assert.equal(genSuccess.content_source, "most_likely_article");
assert.equal(genSuccess.locale, "en");
assert.equal(genSuccess.generator_category, "group_3");
assert.equal(genSuccess.entry_point, "round_button");

const current = h.action("party_round_question").text;
h.group("group_2");
h.click("10");
assert.equal(h.action("party_round_question").text, current, "Preparing filters preserves the active round");
assert.equal(h.action("party_round_collection").copyValue, original.copyValue);
h.click("Skip this question");
const revised = h.action("party_round_collection");
assert.equal(revised.saveTopic.talkingPoints.length, 5);
assert.equal(revised.copyValue.includes(current), false, "Skipped prompts must not be copied or saved");
assert.notEqual(revised.saveTopic.id, original.saveTopic.id, "Edited selection cannot retain the old saved identity");
for (let i = 0; i < 3; i++) h.click("Played · Next question");
h.click("Finish round");
assert.equal(h.action("party_round_question"), undefined);
assert.equal(h.events.filter((event) => event.name === "generate_success").length, 1, "Navigation is not generation");
assert.equal(h.events.filter((event) => event.name === "party_round_advance").length, 4);
assert.equal(h.events.filter((event) => event.name === "party_round_skip").length, 1);
assert.equal(h.events.filter((event) => event.name === "party_round_complete").length, 1);
assert.equal(h.events.find((event) => event.name === "party_round_complete").params.played_count, 4);
assert.equal(h.events.find((event) => event.name === "party_round_complete").params.skipped_count, 1);

h.click("Deal another round");
assert.equal(h.action("party_round_collection").saveTopic.talkingPoints.length, 11);
assert.ok(h.action("party_round_collection").saveTopic.talkingPoints.slice(1).every((item) => groups[2].items.includes(item)));
for (let i = 0; i < 10; i++) h.click("Skip this question");
assert.equal(h.action("party_round_collection"), undefined, "An empty selection has no false export action");
assert.equal(h.events.filter((event) => event.name === "party_round_complete").length, 2);
assert.ok(!JSON.stringify(h.events).includes("Who is most likely"), "Analytics must never include question content");

const cycle = harness(groups);
cycle.click("10");
const seen = new Set();
for (let index = 0; index < 6; index++) {
  cycle.click(index ? "Deal another round" : "Deal a round");
  for (const question of cycle.action("party_round_collection").saveTopic.talkingPoints.slice(1)) {
    assert.equal(seen.has(question), false, "New rounds keep history until all 62 prompts have been selected");
    seen.add(question);
  }
}
assert.equal(seen.size, 60);
assert.equal(cycle.events.some((event) => event.name === "party_round_complete"), false, "Replacing a round does not count as finishing it");

const sparse = harness([{ label: "Sparse", items: ["A", "B", "B"] }]);
sparse.click("10");
sparse.click("Deal a round");
assert.equal(sparse.action("party_round_collection").saveTopic.talkingPoints.length, 3);
assert.equal(sparse.events.find((event) => event.name === "generate_success").params.result_count, 2);
const empty = harness([]);
assert.equal(empty.render().find((node) => node.type === "button" && node.props["data-generate-button"]).props.disabled, true);
console.log("PASS: EN party round core behavior (corpus, filter preservation, skip/export, completion, sparse pools, private analytics).");

const bridge = harness(groups);
bridge.click("Deal a round");
const preserved = bridge.action("party_round_collection").copyValue;
bridge.chooseFromArticle("group_2");
assert.equal(bridge.action("party_round_collection").copyValue, preserved, "Category entry does not erase an ongoing round");
assert.equal(bridge.events.filter((event) => event.name === "generate_success").length, 1);
assert.equal(bridge.render().find((node) => node.type === "select").props.value, "group_2");
bridge.click("Deal another round");
assert.ok(bridge.action("party_round_collection").saveTopic.talkingPoints.slice(1).every((item) => groups[2].items.includes(item)));
bridge.chooseFromArticle("group_999");
assert.equal(bridge.render().find((node) => node.type === "select").props.value, "group_2");
console.log("PASS: article category entry preserves active round until explicit preparation.");

// G-03: Quick Party Mode one-tap start (Friends / Funny) + second draw without repeats.
for (const [button, index] of [["Play with Friends", 0], ["Funny Party Round", 1]]) {
  const friends = harness(groups);
  friends.click(button);
  const first = friends.action("party_round_collection").saveTopic.talkingPoints.slice(1);
  assert.equal(first.length, 5, "One tap deals a playable round");
  assert.ok(first.every((item) => groups[index].items.includes(item)));
  assert.ok(friends.action("party_round_question").text);
  assert.equal(friends.render().find((node) => node.type === "select").props.value, `group_${index}`);
  const firstSuccess = friends.events.find((event) => event.name === "generate_success").params;
  assert.equal(firstSuccess.entry_point, "friends_quick_start");
  assert.equal(firstSuccess.generator_category, `group_${index}`);
  assert.equal(firstSuccess.content_source, "most_likely_article");
  assert.equal(firstSuccess.locale, "en");
  for (let i = 0; i < 4; i++) friends.click("Played · Next question");
  friends.click("Finish round");
  assert.equal(friends.events.filter((event) => event.name === "party_round_advance").length, 5);
  friends.click("Another round from this group");
  const second = friends.action("party_round_collection").saveTopic.talkingPoints.slice(1);
  assert.equal(second.length, 5);
  assert.ok(second.every((item) => groups[index].items.includes(item) && !first.includes(item)), "Second draw stays in same group, no repeats");
  assert.equal(friends.events.filter((event) => event.name === "repeat_generate").length, 1);
  assert.equal(friends.events.filter((event) => event.name === "generate_success").at(-1).params.entry_point, "round_completed");
  assert.equal(friends.events.filter((event) => event.name === "generate_success").at(-1).params.generator_category, `group_${index}`);
}
assert.equal(harness([{ label: "Sparse", items: ["A"] }]).render().some((node) => node.type === "button" && label(node).includes("Friends")), false);
console.log("PASS: quick party mode one-tap start and second draw stay in group with zero repeats.");

// Umami prop allow-list keeps party round params intact.
const umamiKeys = readFileSync(new URL("../src/lib/track.ts", import.meta.url), "utf8").match(/function umamiProps[\s\S]*?for \(const key of \[([^\]]+)\]/)[1];
for (const key of ["content_source", "generator_category", "entry_point"]) assert.ok(umamiKeys.includes(`"${key}"`), `Umami drops ${key}`);
console.log("PASS: EN party round params reach Umami.");
