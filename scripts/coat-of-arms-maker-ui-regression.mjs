import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { act, createElement } from "react";
import { Window } from "happy-dom";
import { load } from "./lib/load-typescript.mjs";

const window = new Window({ url: "https://randomtopics.app/coat-of-arms-maker" });
const { document } = window;
Object.assign(globalThis, { window, document, self: window, IS_REACT_ACT_ENVIRONMENT: true });
const { createRoot } = await import("react-dom/client");
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
let copied;
const Maker = load("src/components/generators/CoatOfArmsMaker.tsx", {
  "@/lib/track": { track() {} },
  "@/lib/clipboard": { copyText: async (url) => { copied = url; return false; } },
  "next/link": ({ href, children }) => createElement("a", { href }, children),
}).default;
const slow = Promise.withResolvers();
let attempts = 0;
globalThis.fetch = async (path) => {
  assert.match(path, /^\/coat-of-arms\/[a-z-]+\.json$/);
  if (path.endsWith("/lion.json")) await slow.promise;
  if (path.endsWith("/wolf.json") && attempts++ === 0) return { ok: false, status: 503 };
  return { ok: true, json: () => JSON.parse(readFileSync("public" + path)) };
};
const click = (name) => act(async () => {
  const button = [...host.querySelectorAll("button")].find((b) => (b.ariaLabel || b.getAttribute("aria-label") || b.textContent) === name);
  assert.ok(button && !button.disabled, name);
  button.click();
});
const stage = () => host.querySelector("[data-coat-stage] svg")?.getAttribute("aria-label");
await act(async () => root.render(createElement(Maker, { initialSvg: "<svg></svg>", initialSeed: 1 })));
await click("Lion");
await click("Star");
assert.match(stage(), /mullet/);
await act(async () => slow.resolve());
assert.match(stage(), /mullet/);
await click("Star");
await click("Undo");
assert.match(stage(), /lion/);
await click("Copy link");
assert.equal(host.querySelector('input[aria-label="Design link"]').value, copied);
assert.ok(new URL(copied).searchParams.get("d").split(".").includes("lion"));
await click("Wolf");
assert.match(host.querySelector('[role="alert"]').textContent, /load that figure/);
assert.equal(stage(), undefined);
let printCount = 0;
window.print = () => { printCount++; };
await click("Print a blank shield");
await act(async () => new Promise((resolve) => window.requestAnimationFrame(resolve)));
assert.equal(printCount, 1);
assert.equal(attempts, 1);
assert.equal(document.querySelectorAll("[data-coat-print] svg path").length, 2);
await act(async () => window.dispatchEvent(new window.Event("afterprint")));
assert.equal(document.querySelector("[data-coat-print]"), null);
await click("Retry preview");
assert.match(stage(), /wolves passant/);
let drawn, canvasWidth, download;
globalThis.Image = class {
  naturalWidth = 1200;
  naturalHeight = 1532;
  set src(value) { assert.match(value, /^blob:/); this.onload(); }
};
window.HTMLCanvasElement.prototype.getContext = function () {
  canvasWidth = () => this.width;
  return { drawImage: (...args) => { drawn = args.slice(1); } };
};
window.HTMLCanvasElement.prototype.toBlob = (callback, type) => callback(new Blob(["png"], { type }));
window.HTMLAnchorElement.prototype.click = function () {
  assert.ok(this.isConnected);
  download = this.download;
};
await click("Download SVG");
assert.match(download, /\.svg$/);
Object.defineProperty(navigator, "userAgent", { value: "iPhone Safari", configurable: true });
await click("Download PNG");
assert.match(download, /\.svg$/, "iPhone waits for a real tap");
assert.match(host.querySelector("a[download]").download, /\.png$/);
assert.deepEqual(drawn, [0, 0, 2400, 3064]);
assert.equal(canvasWidth(), 0);
await click("White");
assert.equal(host.querySelector("a[download]"), null);
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS simulated UI: stale response, undo, manual copy, retry, blank print, SVG and iPhone PNG");
