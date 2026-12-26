import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { act, createElement } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Window } from "happy-dom";
import fontkit from "next/dist/compiled/@next/font/dist/fontkit/index.js";
import { load } from "./lib/load-typescript.mjs";

const { signs, toHieroglyphs: encode, fromHieroglyphs: decode } = load("src/lib/generators/hieroglyphs.ts");
const name = String.fromCodePoint(0x13216, 0x1313f, 0x13153, 0x131cb);
assert.equal(encode("NAME"), name);
assert.equal(encode("nAmE"), name);
assert.equal(decode(name), "NAMI");
assert.equal(encode("ChSHkh"), String.fromCodePoint(0x1337f, 0x13219, 0x1340d));
assert.equal(decode(encode("ChSHkh")), "CHSHKH");
assert.equal(encode("N  A-地🙂!\n42"), "𓈖  𓄿-地🙂!\n42");
assert.equal(decode("𓈖  𓄿-地🙂!\n42"), "N  A-地🙂!\n42");
assert.equal(encode("X"), encode("KS"));
assert.equal(decode(encode("CEOUVX")), "KIWWFKS");
for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.notEqual(encode(letter), letter);
const font = fontkit.default(readFileSync("public/fonts/hieroglyphs.woff2"));
assert.equal(signs.length, 26);
assert.deepEqual(font.characterSet, signs.map(s => s.glyph.codePointAt(0)).sort((a, b) => a - b));
const names = JSON.parse(execFileSync("python3", ["-c", `import sys, json, unicodedata
print(json.dumps([unicodedata.name(ch) for ch in sys.argv[1]]))`, signs.map(s => s.glyph).join("")], { encoding: "utf8" }));
for (const [i, { letters, code, glyph }] of signs.entries()) {
  const id = code.toUpperCase().replace(/\d+/, n => n.padStart(3, "0"));
  assert.equal(names[i], "EGYPTIAN HIEROGLYPH " + id);
  assert.ok(font.glyphForCodePoint(glyph.codePointAt(0)).path.commands.length > 0, code);
  for (const key of letters.split("/")) assert.equal(encode(key), glyph);
  assert.equal(decode(glyph), letters.split("/")[0]);
  assert.equal(encode(decode(glyph)), glyph);
}
console.log("PASS transliteration, reverse, 26 Gardiner names, WOFF2 cmap and outlines");

const path = "/hieroglyphics-translator";
const page = load("src/app" + path + "/page.tsx", { "./hieroglyphs.css": {} });
const html = render(page.default());
const title = page.metadata.title.absolute;
assert.ok(title.startsWith("Hieroglyphics Translator") && title.length <= 60);
assert.equal(page.metadata.alternates.canonical, path);
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g, ""), "Egyptian Hieroglyphics Translator");
assert.match(html, /<\/h1><p[^>]*>This spells names by sound \(transliteration\); it is not a true translation of ancient Egyptian\./);
const schema = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
const faq = schema.find(s => s["@type"] === "FAQPage");
assert.equal(faq.mainEntity.length, 6);
for (const q of faq.mainEntity) assert.ok(html.includes(render(q.acceptedAnswer.text)));
assert.equal(schema.find(s => s["@type"] === "WebApplication").url, "https://randomtopics.app" + path);
assert.equal(load("src/app/sitemap.ts").default().filter(s => new URL(s.url).pathname === path).length, 1);
const group = load("src/components/generators/RandomGeneratorsGroup.tsx").default;
assert.ok(render(createElement(group)).includes(`href="${path}"`));
for (const slug of ["wingding-translator", "fancy-text-generator", "weird-text-generator", "glitch-text-generator"]) {
  assert.ok(html.includes(`href="/${slug}"`));
  assert.ok(render(load("src/app/" + slug + "/page.tsx").default()).includes(`href="${path}"`));
}
console.log(`PASS title ${title.length}/60, H1, disclosure, canonical, FAQPage × 6, WebApplication, sitemap, home and reciprocal links`);

const { umamiDirectEvent, canonicalEventName } = load("src/lib/track.ts");
assert.ok(umamiDirectEvent("hieroglyphics_translator_use"));
assert.ok(umamiDirectEvent("hieroglyphics_translator_download"));
assert.equal(canonicalEventName("share_result"), "share");
assert.equal(canonicalEventName("copy_result"), "copy");

const window = new Window({ url: "https://randomtopics.app" + path + "?name=Name&layout=vertical&theme=Gold" });
Object.assign(globalThis, { window, self: window, document: window.document, location: window.location,
  requestAnimationFrame: window.requestAnimationFrame.bind(window), cancelAnimationFrame: window.cancelAnimationFrame.bind(window), IS_REACT_ACT_ENVIRONMENT: true });
let release;
const pending = new Promise(resolve => { release = resolve; });
Object.defineProperty(document, "fonts", { value: { load: () => pending, ready: Promise.resolve() } });
const drawn = [];
const context = { measureText: () => ({ actualBoundingBoxAscent: 80, actualBoundingBoxDescent: 0 }),
  fillText: (...args) => drawn.push(args), fillRect() {}, beginPath() {}, roundRect() {}, stroke() {}, setLineDash() {} };
window.HTMLCanvasElement.prototype.getContext = () => context;
window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,AA==";
let copied, shared;
const events = [];
const Tool = load("src/components/generators/HieroglyphicsTranslator.tsx", {
  "@/lib/clipboard": { copyText: async text => { copied = text; return true; } },
  "@/lib/track": { track: (event, props) => events.push([event, props]) },
}).default;
const { createRoot } = await import("react-dom/client");
const root = createRoot(document.body);
const click = label => act(async () => [...document.querySelectorAll("button")].find(b => b.textContent === label).click());
await act(async () => root.render(createElement(Tool)));
await act(async () => new Promise(resolve => requestAnimationFrame(() => resolve())));
assert.equal(document.querySelector("input").value, "Name");
assert.equal(drawn.length, 0);
await act(async () => release([{}]));
assert.equal(drawn.map(d => d[0]).join(""), name);
assert.equal(new Set(drawn.map(d => d[1])).size, 1);
assert.equal(context.fillStyle, "#ffe198");
assert.ok(document.querySelector("a[download]").href.startsWith("data:image/png"));
await click("Copy result");
assert.equal(copied, name);
await click("Share link");
assert.equal(new URL(copied).searchParams.get("name"), "Name");
assert.equal(new URL(copied).searchParams.get("layout"), "vertical");
assert.equal(new URL(copied).searchParams.get("theme"), "Gold");
navigator.share = async data => { shared = data.url; };
await click("Share link");
assert.equal(shared, copied);
await click("Signs → Letters");
await click("Copy result");
assert.equal(copied, "NAMI");
await click("Clear");
await act(async () => document.querySelector('button[aria-label^="G1 ·"]').click());
assert.equal(document.querySelector("input").value, "𓄿");
assert.ok(!JSON.stringify(events).includes("Name"));
const owl = document.querySelector('button[aria-label^="G17 ·"]');
await act(async () => {
  owl.dispatchEvent(new window.PointerEvent("pointerdown", { bubbles: true }));
  await new Promise(resolve => setTimeout(resolve, 500));
  owl.dispatchEvent(new window.PointerEvent("pointerup", { bubbles: true }));
  owl.dispatchEvent(new window.MouseEvent("click", { bubbles: true, detail: 1 }));
});
assert.ok(document.body.textContent.includes("G17 · Owl · m as in moon"));
assert.equal(document.querySelector("input").value, "𓄿", "holding a sign must not insert it");
const count = drawn.length;
document.fonts.load = async () => [];
await click("Cleopatra");
assert.equal(drawn.length, count, "no canvas drawing without the sign font");
assert.equal(document.querySelector("a[download]"), null, "never offer a stale image");
assert.match(document.querySelector('[role="alert"]').textContent, /font download/);
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS DOM restore, font loading before canvas, vertical preview, copy, native and fallback share, swap, keyboard, long press and missing font");
