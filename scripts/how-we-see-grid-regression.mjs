import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";

const lib = load("src/lib/generators/howWeSeeGrid.ts");
const nine = load("src/lib/generators/nineGrid.ts");

let passed = 0;
const test = (name, fn) => {
  fn();
  passed += 1;
};

test("preset prompts: 9 non-empty defaults with expected themes", () => {
  assert.equal(lib.PROMPT_COUNT, 9);
  assert.equal(lib.DEFAULT_PROMPTS.length, 9);
  const s = lib.createInitialState();
  assert.deepEqual(s.prompts, [...lib.DEFAULT_PROMPTS]);
  assert.equal(s.phase, "personA");
  assert.equal(s.slots.a.length, 9);
  assert.equal(s.slots.b.length, 9);
  assert.equal(lib.filledCount(s.slots.a), 0);
  assert.equal(lib.filledCount(s.slots.b), 0);
});

test("customizable prompts: edit, clamp, fallback when blank, reset", () => {
  let s = lib.createInitialState();
  s = lib.setPrompt(s, 0, "Spirit Animal");
  assert.equal(lib.promptLabel(s.prompts, 0), "Spirit Animal");

  // Clamps to LIMITS.prompt
  s = lib.setPrompt(s, 1, "X".repeat(80));
  assert.equal(s.prompts[1].length, lib.LIMITS.prompt);

  // Blank prompt falls back to default label (never blank or filename)
  s = lib.setPrompt(s, 2, "   ");
  assert.equal(lib.promptLabel(s.prompts, 2), lib.DEFAULT_PROMPTS[2]);

  // Out-of-bounds index is a safe no-op
  const unchanged = lib.setPrompt(s, 99, "Oops");
  assert.deepEqual(unchanged.prompts, s.prompts);

  // Reset restores all 9 defaults
  s = lib.resetPrompts(s);
  assert.deepEqual(s.prompts, [...lib.DEFAULT_PROMPTS]);
});

test("strict 2-person isolation: names and slots never cross-contaminate", () => {
  let s = lib.createInitialState();

  // Updating Person A name does not touch Person B name
  s = lib.setPersonName(s, "a", "Alex");
  assert.equal(lib.displayName(s, "a"), "Alex");
  assert.equal(lib.displayName(s, "b"), "Person B");

  // Updating Person B name does not touch Person A name
  s = lib.setPersonName(s, "b", "Sam");
  assert.equal(lib.displayName(s, "a"), "Alex");
  assert.equal(lib.displayName(s, "b"), "Sam");
  assert.equal(lib.panelHeading(s, "a"), "Alex sees Sam");
  assert.equal(lib.panelHeading(s, "b"), "Sam sees Alex");

  // Blank name falls back to default for that person only
  const blankA = lib.setPersonName(s, "a", "   ");
  assert.equal(lib.displayName(blankA, "a"), "Person A");
  assert.equal(lib.displayName(blankA, "b"), "Sam");

  // Placing images for Person A never modifies Person B
  const pA0 = lib.placePersonImage(s, "a", "blob:a-0", null);
  assert.ok(pA0);
  s = pA0.state;
  const pA1 = lib.placePersonImage(s, "a", "blob:a-1", null);
  assert.ok(pA1);
  s = pA1.state;
  assert.equal(lib.filledCount(s.slots.a), 2);
  assert.equal(lib.filledCount(s.slots.b), 0);
  assert.deepEqual(Object.keys(s.slots.a[0]), ["image"], "slot stores only image URL, never filename");

  // Placing images for Person B never modifies Person A
  const pB4 = lib.placePersonImage(s, "b", "blob:b-4", 4);
  assert.ok(pB4);
  assert.equal(pB4.index, 4);
  s = pB4.state;
  assert.equal(s.slots.a[4], null);
  assert.equal(s.slots.b[4]?.image, "blob:b-4");
  assert.equal(s.slots.a[0]?.image, "blob:a-0");

  // Swapping Person A slots never swaps Person B slots
  s = lib.swapPersonSlots(s, "a", 0, 4);
  assert.equal(s.slots.a[4]?.image, "blob:a-0");
  assert.equal(s.slots.a[0], null);
  assert.equal(s.slots.b[4]?.image, "blob:b-4");

  // Removing/clearing Person B never touches Person A
  s = lib.removePersonSlot(s, "b", 4);
  assert.equal(s.slots.b[4], null);
  assert.equal(s.slots.a[4]?.image, "blob:a-0");

  const pB0 = lib.placePersonImage(s, "b", "blob:b-0", 0);
  assert.ok(pB0);
  s = lib.clearPersonSlots(pB0.state, "b");
  assert.equal(lib.filledCount(s.slots.b), 0);
  assert.equal(lib.filledCount(s.slots.a), 2);
});

test("spoiler-free phase transitions & grid visibility", () => {
  let s = lib.createInitialState();
  assert.equal(s.phase, "personA");
  assert.equal(lib.isPersonGridVisible(s.phase, "a"), true);
  assert.equal(lib.isPersonGridVisible(s.phase, "b"), false);

  s = lib.lockAndPass(s);
  assert.equal(s.phase, "handoff");
  assert.equal(lib.isPersonGridVisible(s.phase, "a"), false, "Person A hidden during handoff");
  assert.equal(lib.isPersonGridVisible(s.phase, "b"), false, "Person B hidden during handoff");

  s = lib.startPartnerTurn(s);
  assert.equal(s.phase, "personB");
  assert.equal(lib.isPersonGridVisible(s.phase, "a"), false, "Person A stays hidden during Person B turn");
  assert.equal(lib.isPersonGridVisible(s.phase, "b"), true);

  s = lib.revealSideBySide(s);
  assert.equal(s.phase, "revealed");
  assert.equal(lib.isPersonGridVisible(s.phase, "a"), true);
  assert.equal(lib.isPersonGridVisible(s.phase, "b"), true);
});

test("side-by-side PNG layout: crisp HD geometry, no overlap or clipping", () => {
  const L = lib.sideBySideLayout();
  assert.equal(L.width, 2160);
  assert.equal(L.height, 1360);
  assert.ok(L.tileSize >= 280, "tiles should be high-res");
  assert.ok(L.captionH >= 36, "captions need vertical breathing room");

  const a = L.panels.a;
  const b = L.panels.b;
  assert.equal(a.tiles.length, 9);
  assert.equal(b.tiles.length, 9);

  // Panels sit side-by-side with clear separation around center divider
  assert.ok(a.x >= L.padX);
  assert.ok(a.x + a.width < L.dividerX, "left panel clears center divider");
  assert.ok(b.x > L.dividerX, "right panel clears center divider");
  assert.ok(b.x + b.width <= L.width - L.padX, "right panel fits inside right margin");

  for (const panel of [a, b]) {
    assert.ok(panel.y + panel.height < L.height, "panel fits inside canvas height");
    for (let i = 0; i < 9; i++) {
      const t = panel.tiles[i];
      assert.ok(t.x >= panel.x && t.x + L.tileSize <= panel.x + panel.width, `tile ${i} within panel X`);
      assert.ok(t.y >= panel.y && t.y + L.tileSize <= panel.y + panel.height, `tile ${i} within panel Y`);
      assert.ok(t.captionY > t.y + L.tileSize && t.captionY <= panel.y + panel.height, `caption ${i} sits cleanly below tile`);
    }
    // Adjacent tiles in same row / column do not overlap
    assert.ok(panel.tiles[0].x + L.tileSize < panel.tiles[1].x);
    assert.ok(panel.tiles[0].captionY < panel.tiles[3].y, "row 0 caption clears row 1 tile");
  }
});

test("single-person 9-grid baseline functions remain intact (zero regression)", () => {
  const sq = nine.gridLayout(1, false, false, 1080);
  assert.equal(sq.width, 1080);
  assert.equal(sq.height, 1080);
  assert.equal(sq.tiles.length, 9);
  const story = nine.gridLayout(1, true, true, 1920);
  assert.equal(story.width, 1080);
  assert.equal(story.height, 1920);
  assert.equal(story.tiles.length, 9);
});

console.log(`how-we-see-grid regression: ${passed} tests passed`);
