import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { evergreenPaths } from "./lib/assert-sitemap.mjs";
import { load } from "./lib/load-typescript.mjs";

globalThis.window = new Window();
globalThis.document = window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const container = document.createElement("div");
document.body.append(container);
const root = createRoot(container);
const sitemap = load("src/app/sitemap.ts").default();
const click = element => act(() => element.click());
const scenes = new Set();

for (const path of evergreenPaths) {
  const page = load(`src/app${path}/page.tsx`, { "@/components/generators/GeneratorPageShell": {} });
  const { children, locale, compactHeroOnMobile } = page.default().props;
  const url = "https://randomtopics.app" + path;
  const entries = sitemap.filter(entry => entry.url === url);
  assert.equal(entries.length, 1);
  assert.equal(page.metadata.alternates.canonical, path);
  assert.equal(page.metadata.alternates.languages[locale], url);
  assert.deepEqual(entries[0].alternates.languages, page.metadata.alternates.languages);
  assert.ok(compactHeroOnMobile);
  await act(() => root.render(createElement(children.type, { ...children.props, key: path })));
  const buttons = container.querySelectorAll("button");
  if (path === "/mcu-team-generator") {
    const boxes = container.querySelectorAll("input");
    const names = () => Array.from(container.querySelectorAll("strong"), node => node.textContent);
    const before = names();
    await click(boxes[0]);
    await click(buttons[0]);
    assert.equal(names()[0], before[0]);
    assert.notEqual(names()[1], before[1]);
    assert.notEqual(names()[2], before[2]);
    await click(boxes[1]);
    await click(boxes[2]);
    assert.ok(buttons[0].disabled);
    await click(boxes[1]);
    assert.ok(!buttons[0].disabled);
  } else {
    const prompt = () => container.querySelector("[aria-live]").textContent;
    const first = prompt();
    await click(buttons[0]);
    assert.ok(!prompt().includes(first));
    await click(buttons[0]);
    assert.equal(prompt(), first);
    for (let i = 0; i < 100; i++) {
      assert.ok(!scenes.has(prompt()), prompt());
      scenes.add(prompt());
      await click(buttons[1]);
    }
  }
  console.log("PASS", path, "metadata, sitemap and controls");
}
await act(() => root.unmount());
await window.happyDOM.close();
