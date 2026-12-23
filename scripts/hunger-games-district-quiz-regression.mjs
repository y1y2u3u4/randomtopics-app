import assert from "node:assert/strict";
import { createElement, act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import { load } from "./lib/load-typescript.mjs";

const { profiles, questions, scoreDistrict } = load("src/data/hungerGamesDistrictQuiz.ts");
assert.equal(questions.length, 11);
assert.equal(profiles.length, 13);
assert.throws(() => scoreDistrict([]), RangeError);
for (const { choices } of questions) {
  assert.ok([4, 5].includes(choices.length));
  for (const [label, a, b] of choices) {
    assert.ok(label.length <= 48 && a !== b && profiles[a - 1] && profiles[b - 1]);
  }
}
for (let d = 1; d <= 13; d++) {
  const choices = questions.flatMap(q => q.choices);
  for (const weight of [1, 2]) assert.equal(choices.filter(c => c[weight] === d).length, 4);
  const answers = questions.map(({ choices }) => {
    const primary = choices.findIndex(c => c[1] === d);
    return primary >= 0 ? primary : Math.max(0, choices.findIndex(c => c[2] === d));
  });
  assert.equal(scoreDistrict(answers), d, JSON.stringify(answers));
}
console.log("PASS 11 questions, balanced weights, 13/13 districts reachable");

const path = "/hunger-games-district-quiz";
const url = "https://randomtopics.app" + path;
const sitemap = load("src/app/sitemap.ts").default();
assert.equal(sitemap.filter(entry => entry.url === url).length, 1);
const names = "/hunger-games-name-generator";
const render = page => renderToStaticMarkup(createElement(page.default));
const namePage = render(load("src/app" + names + "/page.tsx"));
const guide = namePage.match(/<article\b[^>]*>[\s\S]*?<\/article>/)?.[0];
assert.ok(guide?.includes('href="' + path + '"'), "Missing dedicated quiz link in the name guide");
const page = load("src/app" + path + "/page.tsx");
assert.equal(page.metadata.alternates.canonical, path);
assert.equal(page.metadata.title.absolute, "Which Hunger Games District Are You? Free District Quiz (12 Districts)");
assert.ok(page.metadata.description.length <= 155);
assert.match(page.metadata.description, /free.*12 districts.*shareable result/i);
const html = render(page);
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g, ""), "Which Hunger Games District Are You?");
assert.ok(html.includes("Fan-made quiz, not affiliated with Lionsgate or Suzanne Collins."));
const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
assert.ok(schemas.some(s => s["@type"] === "WebApplication" && s.url === url));
const faq = schemas.find(s => s["@type"] === "FAQPage").mainEntity;
assert.equal(faq.length, 5);
for (const q of faq) assert.ok(html.includes(">" + q.name + "</h3>"));
console.log("PASS sitemap, name generator backlink, metadata, WebApplication and 5 visible FAQs");

const window = new Window({ url });
Object.assign(globalThis, { window, self: window, document: window.document, location: window.location, history: window.history,
  Event: window.Event, IS_REACT_ACT_ENVIRONMENT: true });
const drawn = [];
window.HTMLCanvasElement.prototype.getContext = () => ({
  fillRect() {}, strokeRect() {},
  measureText: text => ({ width: text.length * 22 }),
  fillText: (text, x, y) => drawn.push({ text, x, y }),
});
window.HTMLCanvasElement.prototype.toBlob = (callback, type) => callback(new Blob(["card"], { type }));
const { createRoot } = await import("react-dom/client");
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const Quiz = load("src/components/generators/HungerGamesDistrictQuiz.tsx").default;
await act(async () => root.render(createElement(Quiz)));
const click = index => act(async () => host.querySelectorAll("button")[index].click());
await click(1);
await click(0);
for (const { prompt, choices } of questions) {
  assert.equal(host.querySelector("h2").textContent, prompt);
  assert.equal(host.querySelectorAll("button").length, choices.length + 1);
  await click(1);
}
assert.equal(host.querySelector("a").getAttribute("href"), names);
assert.ok(host.querySelector("canvas"));
const d = scoreDistrict(questions.map(() => 0));
assert.ok(drawn.some(({ text }) => text === "District " + d));
assert.deepEqual(drawn.at(-1), { text: "randomtopics.app", x: 1000, y: 730 });
assert.equal(drawn.slice(3, -1).map(line => line.text).join(" "), profiles[d - 1]);
let downloaded, shared, copied;
window.HTMLAnchorElement.prototype.click = function () { downloaded = this.download; };
Object.defineProperty(navigator, "clipboard", { value: { writeText: link => { copied = link; } } });
navigator.canShare = () => true;
navigator.share = payload => { shared = payload; };
await click(0);
assert.equal(downloaded, "district-" + d + ".png");
await click(1);
assert.equal(shared.files[0].type, "image/png");
assert.equal(shared.url, url + "#district-" + d);
navigator.share = () => { throw new DOMException("Cancelled", "AbortError"); };
await click(1);
assert.equal(copied, undefined);
navigator.canShare = () => false;
await click(1);
assert.equal(copied, shared.url);
await click(2);
assert.equal(host.querySelector("h2").textContent, questions[0].prompt);
await act(async () => {
  history.replaceState(null, "", "#district-13");
  window.dispatchEvent(new Event("hashchange"));
});
assert.match(host.querySelector("h2").textContent, /^District 13 /);
await click(2);
assert.equal(location.hash, "");
assert.equal(host.querySelector("h2").textContent, questions[0].prompt);
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS back, all 11 steps, tribute link, retake and shared District 13; mocked PNG, Web Share, cancel and copy");
