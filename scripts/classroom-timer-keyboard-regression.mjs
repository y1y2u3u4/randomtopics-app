// Unit tests for ClassroomTimer Space/Enter keyboard focus handling
// (2026-12-04/randomtopics/classroom-timer-focused-button-space).
import assert from "node:assert/strict";
import { load } from "./lib/load-typescript.mjs";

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

function makeEl(tag, attrs = {}, parent = null) {
  const el = {
    tagName: tag.toUpperCase(),
    attrs,
    parentElement: parent,
    isContentEditable:
      attrs.contenteditable === "true" ||
      attrs.contenteditable === "" ||
      attrs.contenteditable === "plaintext-only",
    matches(selector) {
      return selector.split(",").some((part) => {
        const s = part.trim();
        if (!s) return false;
        const attrMatch = s.match(/^\[([^=\]]+)(?:="([^"]*)")?\]$/);
        if (attrMatch) {
          const [, name, val] = attrMatch;
          if (val === undefined) return Object.prototype.hasOwnProperty.call(this.attrs, name);
          return this.attrs[name] === val;
        }
        return this.tagName.toLowerCase() === s.toLowerCase();
      });
    },
    closest(selector) {
      if (this.matches(selector)) return this;
      let cur = this.parentElement;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
  };
  return el;
}

// Minimal React + JSX harness to exercise ClassroomTimer directly
function createReactHarness() {
  const states = [];
  const refs = [];
  const memos = [];
  const callbacks = [];
  const effects = [];
  let stateIdx = 0;
  let refIdx = 0;
  let memoIdx = 0;
  let cbIdx = 0;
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
    useMemo(fn, deps) {
      const i = memoIdx++;
      const prev = memos[i];
      const changed = !prev || !deps || !prev.deps || deps.length !== prev.deps.length ||
        deps.some((d, idx) => !Object.is(d, prev.deps[idx]));
      if (changed) memos[i] = { value: fn(), deps };
      return memos[i].value;
    },
    useCallback(fn, deps) {
      const i = cbIdx++;
      const prev = callbacks[i];
      const changed = !prev || !deps || !prev.deps || deps.length !== prev.deps.length ||
        deps.some((d, idx) => !Object.is(d, prev.deps[idx]));
      if (changed) callbacks[i] = { fn, deps };
      return callbacks[i].fn;
    },
    useEffect(fn, deps) {
      const i = effectIdx++;
      const prev = effects[i];
      const changed = !prev || !deps || !prev.deps || deps.length !== prev.deps.length ||
        deps.some((d, idx) => !Object.is(d, prev.deps[idx]));
      effects[i] = { fn, deps, changed, cleanup: prev?.cleanup };
    },
  };

  function resetCursors() {
    stateIdx = 0;
    refIdx = 0;
    memoIdx = 0;
    cbIdx = 0;
    effectIdx = 0;
  }

  function flushEffects() {
    for (const e of effects) {
      if (e.changed) {
        if (typeof e.cleanup === "function") e.cleanup();
        e.changed = false;
        e.cleanup = e.fn();
      }
    }
  }

  function cleanupAll() {
    for (const e of effects) {
      if (typeof e.cleanup === "function") e.cleanup();
      e.cleanup = undefined;
    }
  }

  return { reactMock, resetCursors, flushEffects, cleanupAll };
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

const classroomTimerData = load("src/data/classroomTimer.ts", {});
const kidsQuestionsData = load("src/data/kidsQuestions.ts", {});
const morningMeetingData = load("src/data/morningMeeting.ts", { "./kidsQuestions": kidsQuestionsData });

const trackedEvents = [];
const harness = createReactHarness();

const mod = load("src/components/ClassroomTimer.tsx", {
  react: harness.reactMock,
  "react/jsx-runtime": jsxRuntimeMock,
  "@/lib/track": { track: (name, payload) => trackedEvents.push({ name, payload }) },
  "@/data/classroomTimer": classroomTimerData,
  "@/data/kidsQuestions": kidsQuestionsData,
  "@/data/morningMeeting": morningMeetingData,
});

const {
  default: ClassroomTimer,
  isEditableTarget,
  isInteractiveTarget,
  shouldIgnoreClassroomTimerSpace,
} = mod;

test("isInteractiveTarget detects interactive and editable elements, including nested children", () => {
  const button = makeEl("button");
  const spanInButton = makeEl("span", {}, button);
  const textInButton = { parentElement: button };
  const link = makeEl("a", { href: "/classroom-timer" });
  const input = makeEl("input");
  const textarea = makeEl("textarea");
  const select = makeEl("select");
  const roleButton = makeEl("div", { role: "button" });
  const editable = makeEl("div", { contenteditable: "true" });

  for (const el of [button, spanInButton, textInButton, link, input, textarea, select, roleButton, editable]) {
    assert.equal(isInteractiveTarget(el), true, `Expected interactive: ${el.tagName ?? "text"}`);
  }

  assert.equal(isEditableTarget(input), true);
  assert.equal(isEditableTarget(textarea), true);
  assert.equal(isEditableTarget(select), true);
  assert.equal(isEditableTarget(editable), true);
  assert.equal(isEditableTarget(button), false);
});

test("isInteractiveTarget returns false for non-interactive background elements", () => {
  const body = makeEl("body");
  const section = makeEl("section", {}, body);
  const dialog = makeEl("div", { role: "dialog", tabindex: "-1" }, body);

  for (const el of [body, section, dialog, null, undefined]) {
    assert.equal(isInteractiveTarget(el), false);
  }
});

test("shouldIgnoreClassroomTimerSpace checks both event.target and document.activeElement", () => {
  const body = makeEl("body");
  const button = makeEl("button", {}, body);

  assert.equal(
    shouldIgnoreClassroomTimerSpace({ target: button, defaultPrevented: false, metaKey: false, ctrlKey: false, altKey: false }, body),
    true,
    "Should ignore when event.target is a button",
  );
  assert.equal(
    shouldIgnoreClassroomTimerSpace({ target: body, defaultPrevented: false, metaKey: false, ctrlKey: false, altKey: false }, button),
    true,
    "Should ignore when document.activeElement is a button",
  );
  assert.equal(
    shouldIgnoreClassroomTimerSpace({ target: body, defaultPrevented: false, metaKey: false, ctrlKey: false, altKey: false }, body),
    false,
    "Should allow Space when both target and activeElement are background",
  );
});

test("ClassroomTimer: focused projector/Start/Reset buttons + Space/Enter and background Space", () => {
  const listeners = new Map();
  const body = makeEl("body");
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;

  globalThis.window = {
    addEventListener(type, fn) {
      listeners.set(type, fn);
    },
    removeEventListener(type, fn) {
      if (listeners.get(type) === fn) listeners.delete(type);
    },
  };
  globalThis.document = {
    activeElement: body,
    title: "Classroom Timer",
    body: { style: { overflow: "" } },
    documentElement: {},
    fullscreenElement: null,
    addEventListener() {},
    removeEventListener() {},
  };

  try {
    const render = () => {
      harness.resetCursors();
      const tree = ClassroomTimer();
      harness.flushEffects();
      return tree;
    };

    const dispatchKey = (key, target, activeElement) => {
      globalThis.document.activeElement = activeElement;
      let prevented = false;
      const onKey = listeners.get("keydown");
      assert.ok(onKey, "Expected window keydown listener");
      onKey({
        key,
        code: key === " " ? "Space" : key,
        target,
        defaultPrevented: false,
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        preventDefault() { prevented = true; },
      });
      return { prevented };
    };

    // 1. Initial render: stopped ("Ready")
    let tree = render();
    const startBtn = () => findNodes(tree, (n) => n.type === "button" && n.props?.["data-timer-start"])[0];
    const projectorBtn = () => findNodes(tree, (n) => n.type === "button" && n.props?.["data-projector-open"])[0];
    const resetBtn = () => findNodes(tree, (n) => n.type === "button" && n.props?.children === "Reset")[0];
    const projectorDialog = () => findNodes(tree, (n) => n.props?.["data-classroom-projector"])[0];

    assert.equal(startBtn().props.children, "▶ Start");
    assert.equal(projectorDialog(), undefined);

    // 2. Focused "Full screen for the board" button + Space:
    // global keydown must NOT preventDefault and must NOT start timer; native button click opens projector
    const projectorEl = makeEl("button", {}, body);
    const spaceOnProjector = dispatchKey(" ", projectorEl, projectorEl);
    assert.equal(spaceOnProjector.prevented, false, "Space on focused button must not be preventDefault'd");
    tree = render();
    assert.equal(startBtn().props.children, "▶ Start", "Timer must NOT start when pressing Space on Full screen button");
    projectorBtn().props.onClick();
    tree = render();
    assert.ok(projectorDialog(), "Projector dialog should open");
    assert.equal(startBtn().props.children, "▶ Start", "Timer must remain stopped after opening projector");

    // Close projector
    const closeBtn = findNodes(tree, (n) => n.type === "button" && n.props?.children === "Close ✕")[0];
    closeBtn.props.onClick();
    tree = render();
    assert.equal(projectorDialog(), undefined);

    // 3. Focused "Full screen for the board" button + Enter: same behavior (opens projector, timer stays stopped)
    const enterOnProjector = dispatchKey("Enter", projectorEl, projectorEl);
    assert.equal(enterOnProjector.prevented, false);
    projectorBtn().props.onClick();
    tree = render();
    assert.ok(projectorDialog());
    assert.equal(startBtn().props.children, "▶ Start");

    // Close projector
    findNodes(tree, (n) => n.type === "button" && n.props?.children === "Close ✕")[0].props.onClick();
    tree = render();

    // 4. Focused Start button + Space: global keydown does NOT fire; native click starts timer once
    trackedEvents.length = 0;
    const startEl = makeEl("button", {}, body);
    const spaceOnStart = dispatchKey(" ", startEl, startEl);
    assert.equal(spaceOnStart.prevented, false);
    assert.equal(trackedEvents.filter((e) => e.name === "timer_start").length, 0, "Global Space must not fire timer_start when Start button is focused");
    startBtn().props.onClick();
    tree = render();
    assert.equal(startBtn().props.children, "⏸ Pause");
    assert.equal(trackedEvents.filter((e) => e.name === "timer_start").length, 1, "Start button should trigger timer_start exactly once");

    // 5. Focused Reset button + Space: global keydown does NOT fire; native click resets timer once
    const resetEl = makeEl("button", {}, body);
    const spaceOnReset = dispatchKey(" ", resetEl, resetEl);
    assert.equal(spaceOnReset.prevented, false);
    resetBtn().props.onClick();
    tree = render();
    assert.equal(startBtn().props.children, "▶ Start", "Reset should stop timer and not be toggled by global Space");

    // 6. Background focus + Space: global shortcut starts and pauses timer
    const spaceOnBodyStart = dispatchKey(" ", body, body);
    assert.equal(spaceOnBodyStart.prevented, true, "Background Space should preventDefault");
    tree = render();
    assert.equal(startBtn().props.children, "⏸ Pause", "Background Space should start timer");

    const spaceOnBodyPause = dispatchKey(" ", body, body);
    assert.equal(spaceOnBodyPause.prevented, true, "Background Space should preventDefault");
    tree = render();
    assert.notEqual(startBtn().props.children, "⏸ Pause", "Background Space should pause timer");
  } finally {
    harness.cleanupAll();
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
  }
});

console.log(`✓ classroom-timer-keyboard-regression: ${passed} passed`);
