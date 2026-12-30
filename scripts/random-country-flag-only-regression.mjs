// Regression for the /random-country-generator "Flags only" quiz mode (Item #594, 2026-12-30):
//  - ?flags=1 share links open with the flag visible and the country name, ISO code, continent and map
//    link hidden until "Reveal" is tapped;
//  - the toggle turns the mode on/off in place and writes/removes ?flags=1;
//  - default mode is unchanged (name shown immediately).
import assert from "node:assert/strict";
import { createElement, act } from "react";
import { Window } from "happy-dom";
import { load } from "./lib/load-typescript.mjs";

const PATH = "/random-country-generator";
const events = [];
const mocks = {
  "@/lib/track": { track: (name, props) => events.push({ name, props }) },
  "@/lib/clipboard": { copyText: async () => true },
};
const { encodeShareKeys } = load("src/lib/generators/shareKeys.ts");
const { COUNTRIES } = load("src/data/geo/countries.ts");
const france = COUNTRIES.find((c) => c.iso === "FR");
assert.ok(france, "France must exist in the dataset");

const bootstrap = new Window({ url: `https://randomtopics.app${PATH}` });
Object.assign(globalThis, { window: bootstrap, self: bootstrap, document: bootstrap.document });
const { createRoot } = await import("react-dom/client");

async function mount(search) {
  const window = new Window({ url: `https://randomtopics.app${PATH}${search}` });
  Object.assign(globalThis, { window, self: window, document: window.document, localStorage: window.localStorage, IS_REACT_ACT_ENVIRONMENT: true });
  const Tool = load("src/components/generators/RandomCountryGenerator.tsx", mocks).default;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(createElement(Tool)));
  const click = (label) =>
    act(async () => {
      const button = [...host.querySelectorAll("button")].find((b) => b.textContent.replace(/\s+/g, " ").includes(label));
      assert.ok(button, `button "${label}" not found`);
      button.click();
    });
  const close = async () => {
    await act(async () => root.unmount());
    await window.happyDOM.close();
  };
  return { window, host, click, close };
}

const r = encodeShareKeys(["FR"]);

// 1. Shared flag-quiz link hides the answer until Reveal
{
  const { window, host, click, close } = await mount(`?flags=1&r=${r}`);
  const text = () => host.textContent;
  assert.ok(text().includes(france.flag), "Flag must be visible in flag-only mode");
  assert.ok(!text().includes(france.name), "Country name must be hidden before Reveal");
  assert.ok(!text().includes(france.capital), "Capital must be hidden before Reveal");
  assert.ok(!text().includes("· FR"), "ISO code on the stamp must be hidden before Reveal");
  assert.ok(!host.querySelector('a[href*="google.com/maps"]'), "Map link (contains the name) must be hidden before Reveal");
  assert.equal(host.querySelector("[data-country-flag-only]").getAttribute("aria-pressed"), "true");
  await click("Reveal country");
  assert.ok(text().includes(france.name), "Reveal must show the country name");
  assert.ok(host.querySelector('a[href*="google.com/maps"]'), "Map link returns after Reveal");
  assert.ok(events.some((e) => e.name === "generator_flag_reveal"));
  assert.ok(window.location.search.includes("flags=1"));
  await close();
}

// 2. Default mode unchanged; toggle hides/shows and keeps the URL in sync
{
  const { window, host, click, close } = await mount(`?r=${r}`);
  assert.ok(host.textContent.includes(france.name), "Default mode shows the name immediately");
  assert.equal(host.querySelector("[data-country-flag-only]").getAttribute("aria-pressed"), "false");
  await click("Flags only");
  assert.ok(!host.textContent.includes(france.name), "Turning on Flags only hides the current answer");
  assert.ok(window.location.search.includes("flags=1"), "Toggle writes ?flags=1 for shareable quiz links");
  await click("Flags only");
  assert.ok(host.textContent.includes(france.name), "Turning it off shows the name again");
  assert.ok(!window.location.search.includes("flags=1"), "Toggle off removes ?flags=1");
  await close();
}

// 3. Multi-result list: each flag has its own Reveal
{
  const keys = encodeShareKeys(["FR", "JP", "BR"]);
  const { host, click, close } = await mount(`?flags=1&n=5&r=${keys}`);
  assert.equal(host.querySelectorAll('[data-country-flag-hidden="true"]').length, 3, "3 hidden flags expected");
  await click("Reveal");
  assert.equal(host.querySelectorAll('[data-country-flag-hidden="true"]').length, 2, "One Reveal uncovers one flag");
  await close();
}

console.log("PASS: random-country-generator Flags-only quiz mode (hide/reveal, toggle, URL, list)");
