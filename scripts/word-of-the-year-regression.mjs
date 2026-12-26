import assert from "node:assert/strict";
import { act, createElement } from "react";
import { Window } from "happy-dom";
import { renderToStaticMarkup as render } from "react-dom/server";
import { load } from "./lib/load-typescript.mjs";

const data = load("src/data/wordOfTheYear.ts");
const { WORDS, QUESTIONS, WORD_PATH, drawWord, matchWords } = data;
assert.ok(WORDS.length >= 150);
assert.equal(new Set(WORDS.map((w) => w.slug)).size, WORDS.length);
const reachable = new Set(QUESTIONS.flatMap((q) =>
  q.options.flatMap((o) => Object.keys(o.weights).filter((tag) => o.weights[tag] > 0))));
for (const { word, slug, action, meaning, tags } of WORDS) {
  assert.match(word, /^[A-Z][a-z]+$/);
  assert.equal(slug, word.toLowerCase());
  for (const text of [action, meaning]) assert.ok(text.trim() && text.length <= 90, slug);
  assert.ok(tags.length >= 2 && tags.length <= 4 && tags.length === new Set(tags).size);
  for (const tag of tags) assert.ok(reachable.has(tag), tag);
  for (const random of [0, 0.5, 0.999999]) assert.notEqual(drawWord(slug, () => random).slug, slug);
}

assert.deepEqual(QUESTIONS.map((q) => q.options.length), [4, 4, 4, 3, 4]);
let valid = 0;
for (let n = 0; n < 4 ** 5; n++) {
  const answers = QUESTIONS.map((_, i) => Math.floor(n / 4 ** i) % 4);
  if (answers[3] === 3) {
    assert.throws(() => matchWords(answers), RangeError);
    continue;
  }
  const result = matchWords(answers);
  assert.deepEqual(result, matchWords(answers));
  assert.equal(result.length, 3);
  assert.equal(new Set(result.map((r) => r.entry.slug)).size, 3);
  for (const { reason, entry, score } of result) {
    assert.ok(score > 0 && WORDS.includes(entry));
    assert.ok(QUESTIONS.some((q, i) => reason.includes(q.options[answers[i]].reason)));
  }
  valid++;
}
assert.equal(valid, 768);
assert.throws(() => matchWords([1, 1, 1, 1]), RangeError);

const page = load("src/app/word-of-the-year-generator/page.tsx");
const html = render(page.default());
assert.equal(page.metadata.title.absolute, "Word of the Year Generator 2027 – Find Your One Word (Free)");
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g, ""), "Word of the Year Generator 2027");
assert.match(html, /<\/h1><p[^>]*>Pick your one word for 2027 — draw one at random, or answer 5 quick questions and get 3 words that fit, each with what it means and one small thing to do this week\.<\/p>/);
const schema = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
  .map((m) => JSON.parse(m[1])).find((s) => s["@type"] === "FAQPage");
assert.equal(schema.mainEntity.length, 6);
const visible = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
for (const { name, acceptedAnswer } of schema.mainEntity) {
  assert.ok(visible.includes(`>${render(name)}</h3><p>${render(acceptedAnswer.text)}</p>`), name);
}
for (const path of ["/2027-bingo-card", "/new-years-resolution-generator", "/question-of-the-day/new-year"]) {
  assert.ok(visible.includes(`href="${path}"`), path);
  const source = load(`src/app${path}/page.tsx`);
  assert.ok(render(createElement(source.default)).includes(`href="${WORD_PATH}"`), path);
}
const share = load("src/app/word-of-the-year-generator/w/[slug]/page.tsx");
const meta = await share.generateMetadata({ params: Promise.resolve({ slug: "steady" }) });
assert.equal(meta.openGraph.url, WORD_PATH + "/w/steady");
assert.deepEqual(meta.robots, { index: false, follow: true });
assert.deepEqual(share.generateStaticParams(), WORDS.map(({ slug }) => ({ slug })));
await assert.rejects(share.default({ params: Promise.resolve({ slug: "unknown-slug" }) }), /404/);
const paths = load("src/app/sitemap.ts").default().map((item) => new URL(item.url).pathname);
assert.ok(paths.includes(WORD_PATH));
assert.ok(!paths.some((path) => path.startsWith(WORD_PATH + "/w/")));
console.log(`PASS: ${WORDS.length} words, ${valid} valid quizzes, 256 invalid inputs, rendered FAQ, metadata, sharing and sitemap`);

const og = load("src/app/word-of-the-year-generator/w/[slug]/opengraph-image.tsx");
const images = [];
for (const slug of ["steady", "spontaneity"]) {
  const response = await og.default({ params: Promise.resolve({ slug }) });
  const png = Buffer.from(await response.arrayBuffer());
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  images.push(png);
}
assert.ok(!images[0].equals(images[1]));

const window = new Window({ url: "https://randomtopics.app" + WORD_PATH });
Object.assign(globalThis, { window, self: window, document: window.document, IS_REACT_ACT_ENVIRONMENT: true });
const events = [];
let copied;
const Tool = load("src/components/generators/WordOfTheYear.tsx", {
  "@/data/wordOfTheYear": { ...data, drawWord: (previous) => drawWord(previous, () => 0) },
  "@/lib/track": { track: (name, props) => events.push({ name, props }) },
  "@/lib/clipboard": { copyText: async (url) => { copied = url; return true; } },
}).default;
const { createRoot } = await import("react-dom/client");
const host = document.createElement("div");
document.body.append(host);
const root = createRoot(host);
const click = (label) => act(async () => {
  const button = [...host.querySelectorAll("button")].find((b) => b.textContent.startsWith(label));
  assert.ok(button, label);
  button.click();
});
await act(async () => root.render(createElement(Tool)));
await click("Draw my word");
const word = host.querySelector("h2").textContent;
const drawn = [];
let downloaded;
window.HTMLCanvasElement.prototype.getContext = () => ({
  fillRect() {}, strokeRect() {},
  measureText: (text) => ({ width: text.length * 24 }),
  fillText: (text) => drawn.push(text),
});
window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,";
window.HTMLAnchorElement.prototype.click = function () { downloaded = this.download; };
await click("Download card");
assert.equal(downloaded, `my-word-2027-${word.toLowerCase()}.png`);
const card = WORDS.find((w) => w.word === word);
assert.equal(drawn.join(" "), `My word for 2027 ${word} ${card.meaning} Small action: ${card.action} randomtopics.app${WORD_PATH}`);
await click("Draw again");
assert.notEqual(host.querySelector("h2").textContent, word);
await click("Send it to a friend");
const slug = host.querySelector("h2").textContent.toLowerCase();
assert.equal(copied, "https://randomtopics.app" + WORD_PATH + "/w/" + slug);
assert.match(host.textContent, /Link copied!/);
const friend = WORDS.find((w) => w.slug === slug);
await act(async () => root.render(createElement(Tool, { key: slug, friend })));
await click("Draw your own word");
assert.equal(host.querySelectorAll("article").length, 2);
await click("Answer 5 questions");
for (const q of QUESTIONS) await click(q.options[0].label);
const matches = matchWords([0, 0, 0, 0, 0]);
for (const match of matches) assert.ok(host.textContent.includes(match.reason));
await click(matches[0].entry.word);
assert.equal(host.querySelectorAll("article").length, 2);
let shared;
Object.defineProperty(navigator, "share", { configurable: true, value: async ({ url }) => { shared = url; } });
await click("Send yours back");
assert.equal(shared, "https://randomtopics.app" + WORD_PATH + "/w/" + matches[0].entry.slug);
assert.deepEqual(events.map((e) => e.name), [
  "woty_create", "woty_complete", "woty_create", "woty_complete", "woty_share_click",
  "woty_link_open", "woty_create", "woty_complete", "woty_recipient_create",
  "woty_create", "woty_complete", "woty_recipient_create", "woty_share_click",
]);
assert.deepEqual(events.filter((e) => e.name === "woty_complete").map((e) => e.props.mode), ["draw", "draw", "draw", "quiz"]);
assert.equal(window.localStorage.length + window.sessionStorage.length, 0);
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS: draw, quiz, recipient comparison, analytics, OG PNGs, mocked canvas, Web Share and clipboard");
