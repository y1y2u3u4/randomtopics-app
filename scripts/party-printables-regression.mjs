import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Window } from "happy-dom";
import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const props = "/super-bowl-prop-bets";
const bingo = "/valentines-day-bingo";
const { SITE_URL } = load("src/i18n/config.ts");
const urls = load("src/app/sitemap.ts").default().map(item => item.url);
const overrides = { "next/navigation": { ...createRequire(import.meta.url)("next/navigation"), useRouter: () => ({}), useSearchParams: () => new URLSearchParams(window.location.search) } };
const cache = new Map();
function page(path) {
  return load("src/app" + path + "/page.tsx", overrides, cache);
}
const window = new Window({ url: "https://example.test" + bingo, settings: { disableJavaScriptEvaluation: true } });
const doc = window.document;
function render(path) {
  const container = doc.createElement("div");
  container.innerHTML = renderToStaticMarkup(createElement(page(path).default));
  return container;
}
for (const [path, title, heading, count, links] of [
  ["/leprechaun-trap-ideas", "Leprechaun Trap Ideas + Printable Leprechaun Letter (Free)", "Leprechaun Trap Ideas", 5, [bingo, "/all-about-my-mom-printable"]],
  ["/all-about-my-mom-printable", "All About My Mom Printable — Free Fill-In Questionnaire (Dad Version Too)", "All About My Mom Printable", 4, [bingo, "/leprechaun-trap-ideas"]],
  [props, "Super Bowl Prop Bets Sheet 2027 — Free Printable Party Prediction Game", "Super Bowl Prop Bets Sheet (Printable, No Money)", 5, ["/super-bowl-bingo", "/super-bowl-squares"]],
  [bingo, "Valentine's Day Bingo — Free Printable Cards Generator", "Valentine's Day Bingo Card Generator", 4, ["/will-you-be-my-valentine", "/bingo-card-generator"]],
]) {
  const { metadata } = page(path);
  assert.equal(metadata.title.absolute, title);
  assert.equal(metadata.alternates.canonical, path);
  assert.ok(!urls.includes(SITE_URL + "/es" + path), path + " has no Spanish page");
  assert.ok(!metadata.alternates.languages?.es);
  assert.equal(urls.filter(url => url === SITE_URL + path).length, 1);
  assert.ok(load("src/data/generators/registry.ts").RANDOM_GENERATORS.some(item => item.href === path));
  assert.ok(load("src/data/relatedTools.ts").keepPlaying(path).length);
  const html = render(path);
  assert.equal(html.querySelector("h1").textContent, heading);
  const faq = [...html.querySelectorAll('script[type="application/ld+json"]')]
    .map(tag => JSON.parse(tag.textContent)).find(data => data["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, count);
  for (const item of faq.mainEntity) {
    assert.ok(html.querySelector("main").textContent.includes(item.name));
    assert.ok(html.querySelector("main").textContent.includes(item.acceptedAnswer.text));
  }
  for (const link of links) {
    assert.ok(html.querySelector(`a[href="${link}"]`), link);
    assert.ok(render(link).querySelector(`a[href="${path}"]`), path);
  }
  console.log("PASS", path, title, "H1, canonical, sitemap, FAQ and reciprocal links");
}

Object.assign(globalThis, { window, document: doc, localStorage: window.localStorage, location: window.location, IS_REACT_ACT_ENVIRONMENT: true });
const { createRoot } = await import("react-dom/client");
const root = createRoot(doc.body.appendChild(doc.createElement("div")));
const click = async text => {
  const button = [...doc.querySelectorAll("button")].find(el => el.textContent.includes(text));
  assert.ok(button, text);
  await act(async () => button.click());
};
const { default: Props, predictions } = load("src/components/generators/SuperBowlProps.tsx");
const bank = predictions("", "", "");
assert.equal(bank.length, 25);
assert.ok(bank.every(([, answers]) => answers.length >= 2 && answers.length <= 4));
async function fill(input, value) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
}
await act(async () => root.render(createElement(Props)));
for (const [i, value] of ["North Stars", "River Hawks", "115"].entries()) {
  await fill(doc.querySelectorAll("input")[i], value);
}
await act(async () => doc.querySelector('input[type="checkbox"]').click());
await click("Reshuffle");
let sheet;
let rowStyles;
window.print = () => {
  const root = doc.querySelector("#party-print");
  sheet = root.textContent;
  rowStyles = [...root.querySelectorAll("tbody td:first-child")].map(cell => cell.getAttribute("style"));
};
await click("Print sheet");
// All 25 questions must fit one Letter page; looser rows push question 25 onto page 2.
assert.ok(rowStyles.length > 0);
for (const style of rowStyles) {
  assert.ok(Number(style.match(/line-height:\s*([\d.]+)/)?.[1]) <= 1.05, style);
  assert.ok(Number(style.match(/padding:\s*([\d.]+)mm/)?.[1]) <= 0.4, style);
}
assert.match(sheet, /North Stars.*River Hawks/);
assert.match(sheet, /115 seconds/);
assert.doesNotMatch(sheet, /Coin toss result|Team A|Team B/);
assert.match(sheet, /Host answer/);
await act(async () => window.dispatchEvent(new window.Event("afterprint")));
const drawn = [];
const context = { fillText: text => drawn.push(text), fillRect() {}, strokeRect() {} };
window.HTMLCanvasElement.prototype.getContext = () => context;
window.HTMLCanvasElement.prototype.toDataURL = type => {
  assert.equal(type, "image/png");
  return "data:image/png;base64,";
};
let file;
window.HTMLAnchorElement.prototype.click = function () { file = this.download; };
await click("Download PNG");
assert.match(file, /predictions\.png$/);
assert.match(drawn.join(" "), /North Stars.*River Hawks/);
assert.doesNotMatch(drawn.join(" "), /Coin toss result/);
console.log("PASS 25 predictions, team inputs, line, selection, print and PNG drawing");

const { valentineThemes } = load("src/data/valentineBingo.ts");
const Generator = load("src/components/generators/BingoCardGenerator.tsx").default;
localStorage.setItem("rt-bingo-v1", JSON.stringify({ title: "Christmas Bingo" }));
await act(async () => root.render(createElement(Generator, { themes: valentineThemes, path: bingo })));
assert.equal(valentineThemes.length, 2);
// globals.css paints a fixed body::before layer that covers the card title, header and border in print.
const printCss = [...doc.querySelectorAll("style")].map(tag => tag.textContent).find(css => css.includes("#bingo-print-root"));
assert.match(printCss, /body::before[^{}]*\{\s*display:\s*none !important/);
for (const [index, theme] of valentineThemes.entries()) {
  if (index) await click(theme.label);
  assert.equal(new Set(theme.words).size, 40);
  const cards = [...doc.querySelectorAll("#bingo-print-root .bingo-card")];
  assert.equal(cards.length, 8);
  const layouts = cards.map(card => {
    assert.ok(card.textContent.includes(theme.title));
    const cells = [...card.querySelectorAll("button")].map(cell => cell.textContent);
    assert.equal(cells.length, 25);
    assert.equal(new Set(cells).size, 25);
    assert.match(cells[12], /FREE/);
    assert.ok(cells.every((word, i) => i === 12 || theme.words.includes(word)));
    return cells.join("|");
  });
  assert.equal(new Set(layouts).size, cards.length);
  const select = doc.querySelector("[data-bingo-preview] select");
  await act(async () => {
    select.value = "2";
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
  });
  drawn.length = 0;
  await click("Download PNG");
  assert.equal(file, "bingo-3.png");
  assert.ok(drawn.includes(layouts[2].split("|")[0]));
  assert.ok(drawn.includes(theme.title) && drawn.includes("FREE"));
}
assert.equal(JSON.parse(localStorage.getItem("rt-bingo-v1")).title, "Christmas Bingo");
console.log("PASS both Valentine templates, isolated settings, 8 distinct 25-cell cards per set, free centers and PNG");

const { traps, matchTraps, materials } = load("src/data/leprechaunTraps.ts");
assert.ok(new Set(traps.map(t => t.name)).size >= 24);
assert.ok(traps.every(t => t.steps.length >= 3 && t.steps.length <= 5 && t.bait && t.materials.length));
assert.deepEqual(matchTraps([]).map(r => r.trap), traps);
const exact = matchTraps(["shoebox", "tape & string"]);
assert.ok(exact.length && exact.every(r => !r.missing.length && r.matches === 2));
const ranked = matchTraps(materials);
assert.ok(ranked.every((r, i) => !i || r.matches <= ranked[i - 1].matches));
const near = matchTraps(["shoebox"]);
assert.ok(near.length && near.every(r => r.missing.length === 1));
assert.ok(matchTraps([], "5-min", "3–5").every(r => r.trap.time === "5-min" && r.trap.age === "3–5"));
const { Letter, default: Traps } = load("src/components/generators/LeprechaunTraps.tsx");
const letter = renderToStaticMarkup(createElement(Letter, {
  name: "<script>" + "x".repeat(40), trap: "<script>", tone: "cheeky", version: 0, clue: "gold coins",
}));
assert.match(letter, /Dear &lt;script&gt;x{22},/);
assert.doesNotMatch(letter, /<script>/);
assert.match(letter, /gold coins/);
console.log("PASS trap matching, ranking, one missing material, name length and HTML escaping");

const css = readFileSync("src/app/globals.css", "utf8").split("#party-print { display: none; }")[1];
assert.match(css, /^\s*@media print\s*\{\s*body:has\(> #party-print\) > :not\(#party-print\),\s*body:has\(> #party-print\)::before\s*\{\s*display:\s*none !important/);
assert.match(css, /#party-print\s*\{\s*display:\s*block/);
async function checkPrint(button, title, expected) {
  let printed;
  window.print = () => {
    const article = doc.querySelector("body > #party-print > article");
    assert.ok(article.style.border);
    assert.equal(article.querySelector("h2").textContent, title);
    printed = article.textContent;
  };
  await click(button);
  assert.match(printed, expected);
  await act(async () => window.dispatchEvent(new window.Event("afterprint")));
  assert.equal(doc.querySelector("#party-print"), null);
  return printed;
}
await act(async () => root.render(createElement(Traps)));
assert.ok(doc.querySelector("#letter button").disabled);
await checkPrint("Print blank name", "A Letter from a Leprechaun", /Dear ___/);
await fill(doc.querySelector("#letter input"), "W".repeat(30));
await fill(doc.querySelectorAll("#letter input")[1], "W".repeat(40));
const first = await checkPrint("Print letter", "A Letter from a Leprechaun", /Dear W{30},.*W{40}/);
await click("Generate another letter");
assert.notEqual(first, await checkPrint("Print letter", "A Letter from a Leprechaun", /Dear W{30},/));
const questionnaireFile = "src/components/generators/ParentQuestionnaire.tsx";
const PendingWorksheet = load(questionnaireFile, {
  "next/navigation": { useSearchParams() { throw new Promise(() => {}); } },
}).default;
assert.doesNotMatch(renderToStaticMarkup(createElement(PendingWorksheet)), /Draw your (mom|dad) here/);
const Questionnaire = load(questionnaireFile, overrides).default;
const worksheet = async () => act(async () => root.render(createElement(Questionnaire)));
window.location.href = "https://example.test/all-about-my-mom-printable?for=dad";
await worksheet();
assert.equal(doc.querySelector("h2").textContent, "All About My Dad");
assert.equal(doc.querySelectorAll("section input").length, 12);
await fill(doc.querySelector("input"), "W".repeat(30));
for (const input of doc.querySelectorAll("section input")) await fill(input, "M".repeat(24));
const filled = await checkPrint("Print with answers", "All About My Dad", /By W{30}/);
assert.equal(filled.match(/M{24}/g).length, 12);
assert.doesNotMatch(await checkPrint("Print blank", "All About My Dad", /Draw your dad here/), /M{24}/);
await click("Mom");
await worksheet();
assert.equal(doc.querySelector("h2").textContent, "All About My Mom");
await act(async () => {
  const select = doc.querySelector("select");
  select.value = "early";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
});
assert.equal(doc.querySelectorAll("section input").length, 6);
assert.doesNotMatch(await checkPrint("Print with answers", "All About My Mom", /Draw your mom here/), /M{24}/);
console.log("PASS Mom/Dad URL, both age groups, visible print sheets and hidden body overlay");
await act(async () => root.unmount());
await window.happyDOM.close();
