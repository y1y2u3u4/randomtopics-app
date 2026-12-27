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
const overrides = { "next/navigation": { ...createRequire(import.meta.url)("next/navigation"), useRouter: () => ({}) } };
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
  [props, "Super Bowl Prop Bets Sheet 2027 — Free Printable Party Prediction Game", "Super Bowl Prop Bets Sheet (Printable, No Money)", 5, ["/super-bowl-bingo", "/super-bowl-squares"]],
  [bingo, "Valentine's Day Bingo — Free Printable Cards Generator", "Valentine's Day Bingo Card Generator", 4, ["/will-you-be-my-valentine", "/bingo-card-generator"]],
]) {
  const { metadata } = page(path);
  assert.equal(metadata.title.absolute, title);
  assert.equal(metadata.alternates.canonical, path);
  assert.equal(urls.filter(url => url === SITE_URL + path).length, 1);
  assert.ok(load("src/data/generators/registry.ts").RANDOM_GENERATORS.some(item => item.href === path));
  assert.ok(load("src/data/relatedTools.ts").keepPlaying(path).length);
  const html = render(path);
  assert.equal(html.querySelector("h1").textContent, heading);
  const faq = [...html.querySelectorAll('script[type="application/ld+json"]')]
    .map(tag => JSON.parse(tag.textContent)).find(data => data["@type"] === "FAQPage");
  assert.equal(faq.mainEntity.length, count);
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
await act(async () => root.render(createElement(Props)));
for (const [i, value] of ["North Stars", "River Hawks", "115"].entries()) {
  const input = doc.querySelectorAll("input")[i];
  await act(async () => {
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(input, value);
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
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
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS both Valentine templates, isolated settings, 8 distinct 25-cell cards per set, free centers and PNG");
