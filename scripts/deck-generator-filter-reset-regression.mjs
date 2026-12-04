// Unit tests for DeckGenerator filter/count state, sessionStorage persistence,
// and category-scoped drawing (2026-12-04/randomtopics/project-generator-filter-reset).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { load } from "./lib/load-typescript.mjs";

const root = resolve(import.meta.dirname, "..");
const deckSource = readFileSync(resolve(root, "src/components/DeckGenerator.tsx"), "utf8");

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (error) {
    console.error(`✗ ${name}`);
    throw error;
  }
};

// Static invariant checks on DeckGenerator.tsx
test("DeckGenerator uses a module-level DEFAULT_COUNTS constant and guards session restore by storageKey", () => {
  assert.match(deckSource, /const\s+DEFAULT_COUNTS\s*=\s*\[1,\s*3,\s*5\]/, "Expected module-level DEFAULT_COUNTS");
  assert.match(deckSource, /counts\s*=\s*DEFAULT_COUNTS/, "Expected default counts prop to reference DEFAULT_COUNTS");
  assert.doesNotMatch(deckSource, /counts\s*=\s*\[/, "Default counts prop must not allocate a fresh array per render");
  assert.match(deckSource, /if\s*\(restoredKeyRef\.current\s*===\s*storageKey\)\s*return;/, "Expected restoredKeyRef guard");
});

// Minimal React hook + JSX harness to exercise the real DeckGenerator component
function createReactHarness() {
  const states = [];
  const refs = [];
  const effects = [];
  let stateIdx = 0;
  let refIdx = 0;
  let effectIdx = 0;

  const reactMock = {
    useState(initial) {
      const i = stateIdx++;
      if (i >= states.length) states.push(typeof initial === "function" ? initial() : initial);
      const setState = (next) => {
        states[i] = typeof next === "function" ? next(states[i]) : next;
      };
      return [states[i], setState];
    },
    useRef(initial) {
      const i = refIdx++;
      if (i >= refs.length) refs.push({ current: initial });
      return refs[i];
    },
    useEffect(fn, deps) {
      const i = effectIdx++;
      const prev = effects[i];
      const changed = !prev || !deps || !prev.deps || deps.length !== prev.deps.length ||
        deps.some((d, idx) => !Object.is(d, prev.deps[idx]));
      effects[i] = { fn, deps, changed };
    },
  };

  function resetCursors() {
    stateIdx = 0;
    refIdx = 0;
    effectIdx = 0;
  }

  function flushEffects() {
    let ran = false;
    for (const e of effects) {
      if (e.changed) {
        e.changed = false;
        e.fn();
        ran = true;
      }
    }
    return ran;
  }

  return { reactMock, resetCursors, flushEffects };
}

function findNodes(node, predicate, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findNodes(child, predicate, out);
    return out;
  }
  if (predicate(node)) out.push(node);
  if (node.props && node.props.children) findNodes(node.props.children, predicate, out);
  return out;
}

const jsxRuntimeMock = {
  jsx(type, props) { return { type, props }; },
  jsxs(type, props) { return { type, props }; },
  Fragment: Symbol("Fragment"),
};

function createSessionStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

const ideasMod = load("src/data/decks/ideas.ts", {});
const topicPoolMod = load("src/lib/topicPool.ts", {});

function mountDeck(sessionStorage, extraProps = {}) {
  const harness = createReactHarness();
  globalThis.sessionStorage = sessionStorage;
  globalThis.document = { activeElement: null };

  const deckMod = load("src/components/DeckGenerator.tsx", {
    react: harness.reactMock,
    "react/jsx-runtime": jsxRuntimeMock,
    "@/lib/topicPool": topicPoolMod,
    "@/components/GeneratedResultActions": () => null,
    "@/components/PrintButton": (props) => ({ type: "PrintButton", props }),
    "@/lib/track": { track: () => {} },
  });
  const DeckGenerator = deckMod.default;

  const baseProps = {
    storageKey: "rt-random-idea-v1",
    items: ideasMod.IDEA_ITEMS,
    groups: ideasMod.IDEA_GROUPS,
    noun: "Idea",
    toolType: "random_idea",
    saveCategory: "weird-fun",
    printHeading: "Random ideas",
    dailyLabel: "Idea of the day",
    dailySalt: 53,
    ...extraProps,
  };

  let tree = null;
  function render(overrideProps = {}) {
    for (let pass = 0; pass < 6; pass++) {
      harness.resetCursors();
      tree = DeckGenerator({ ...baseProps, ...overrideProps });
      if (!harness.flushEffects()) break;
    }
    return tree;
  }

  render();

  return {
    render,
    getTree: () => tree,
    getSelect: (ariaLabel) => {
      const found = findNodes(tree, (n) => n.type === "select" && n.props?.["aria-label"] === ariaLabel);
      assert.equal(found.length, 1, `Expected 1 select with aria-label="${ariaLabel}"`);
      return found[0];
    },
    getDrawButton: () => {
      const found = findNodes(tree, (n) => n.type === "button" && typeof n.props?.onClick === "function" && n.props?.className?.includes("btn-generate"));
      assert.equal(found.length, 1, "Expected 1 draw button");
      return found[0];
    },
    getArticles: () => findNodes(tree, (n) => n.type === "article" && n.props?.["data-item-id"]),
    getPrintButton: () => {
      const found = findNodes(tree, (n) => typeof n.type === "function" && n.props?.heading && n.props?.items);
      assert.equal(found.length, 1, "Expected 1 PrintButton");
      return found[0];
    },
  };
}

test("category switching, draw-count switching, category-scoped drawing, and persistence across reload", () => {
  const storage = createSessionStorage();
  const instance = mountDeck(storage);

  // Initial state: All (151), count 1
  assert.equal(instance.getSelect("Type").props.value, "all");
  assert.equal(instance.getSelect("Results per draw").props.value, 1);
  assert.equal(instance.getPrintButton().props.items.length, 151);

  // 1) Select "Projects & side projects" (build) and count 3
  instance.getSelect("Type").props.onChange({ target: { value: "build" } });
  instance.render();
  assert.equal(instance.getSelect("Type").props.value, "build", "Category must not reset to all");
  assert.equal(instance.getPrintButton().props.items.length, 21, "Projects & side projects should have 21 items");

  instance.getSelect("Results per draw").props.onChange({ target: { value: "3" } });
  instance.render();
  assert.equal(instance.getSelect("Results per draw").props.value, 3, "Draw count must not reset to 1");
  assert.equal(instance.getSelect("Type").props.value, "build", "Category must stay build after count change");

  // Draw 3 items and verify all belong to "build"
  instance.getDrawButton().props.onClick();
  instance.render();
  const buildArticles = instance.getArticles();
  assert.equal(buildArticles.length, 3, "Should draw 3 items");
  const itemById = new Map(ideasMod.IDEA_ITEMS.map((item) => [item.id, item]));
  for (const article of buildArticles) {
    const item = itemById.get(article.props["data-item-id"]);
    assert.ok(item, "Drawn item must exist in IDEA_ITEMS");
    assert.equal(item.group, "build", `Expected drawn item ${item.id} to belong to build, got ${item.group}`);
  }

  // 2) Switch to "Creative projects" (create)
  instance.getSelect("Type").props.onChange({ target: { value: "create" } });
  instance.render();
  assert.equal(instance.getSelect("Type").props.value, "create");
  assert.equal(instance.getPrintButton().props.items.length, 22, "Creative projects should have 22 items");

  instance.getDrawButton().props.onClick();
  instance.render();
  const createArticles = instance.getArticles();
  assert.equal(createArticles.length, 3);
  for (const article of createArticles) {
    const item = itemById.get(article.props["data-item-id"]);
    assert.ok(item);
    assert.equal(item.group, "create", `Expected drawn item ${item.id} to belong to create, got ${item.group}`);
  }

  // 3) Simulate page reload / remount with same sessionStorage
  const reloaded = mountDeck(storage);
  assert.equal(reloaded.getSelect("Type").props.value, "create", "Category must persist across reload");
  assert.equal(reloaded.getSelect("Results per draw").props.value, 3, "Draw count must persist across reload");
  assert.equal(reloaded.getPrintButton().props.items.length, 22, "Print range must persist as 22 across reload");
});

test("re-rendering with a fresh inline counts array does not overwrite active user selection", () => {
  const storage = createSessionStorage();
  const instance = mountDeck(storage, { counts: [1, 3] });

  instance.getSelect("Type").props.onChange({ target: { value: "build" } });
  instance.render({ counts: [1, 3] });
  instance.getSelect("Results per draw").props.onChange({ target: { value: "3" } });
  instance.render({ counts: [1, 3] });

  assert.equal(instance.getSelect("Type").props.value, "build");
  assert.equal(instance.getSelect("Results per draw").props.value, 3);
});

console.log(`PASS deck-generator-filter-reset-regression (${passed} tests)`);
