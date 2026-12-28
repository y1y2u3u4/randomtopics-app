// Regression for /end-of-year-questions (added 2026-12-29):
// 1. Question bank: 7 themes x 4 questions x 6 groups, no duplicates, nothing in the off-limits topics,
//    age-appropriate wording for the family and student groups.
// 2. Draw logic: 7-question sets (one per theme), swap, no-repeat browsing.
// 3. Share links restore the same set from question numbers only and never carry answers.
// 4. Recap image layout fits the longest allowed answers.
// 5. Server-rendered page: metadata, H1, every question in the HTML, FAQ schema, registrations, inbound links.
// 6. Browser behaviour with a fake DOM: browse, 7-question flow, image, link, friend link, local-only storage.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement, act } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Window } from "happy-dom";
import { load } from "./lib/load-typescript.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const data = load("src/data/endOfYearQuestions.ts");
const { ALL_QUESTIONS, AUDIENCES, THEMES, SET_SIZE, END_OF_YEAR_PATH: PATH } = data;
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, " ");
const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const EVENTS = ["end_of_year_use", "end_of_year_seven_start", "end_of_year_seven_complete", "end_of_year_download", "end_of_year_link_copy", "end_of_year_link_open"];

// 1. Bank
assert.equal(THEMES.length, 7);
assert.equal(AUDIENCES.length, 6);
assert.equal(ALL_QUESTIONS.length, 6 * 7 * 4);
assert.deepEqual(ALL_QUESTIONS.map((q) => q.id), ALL_QUESTIONS.map((_, i) => i));
assert.equal(new Set(ALL_QUESTIONS.map((q) => norm(q.text))).size, ALL_QUESTIONS.length, "duplicate question text");
for (const a of AUDIENCES) {
  const own = data.questionsFor(a.id);
  assert.ok(own.length >= 25, `${a.id} has ${own.length} questions`);
  for (const t of THEMES) assert.equal(own.filter((q) => q.theme === t.id).length, 4, `${a.id}/${t.id}`);
}
const offLimits = /\b(trauma\w*|abus\w*|politic\w*|election|vote|voting|salary|salaries|income|paycheck|debt|death|died|dying|divorce|cancer|suicid\w*|racis\w*|religio\w*|diagnos\w*|assault)\b/i;
const notForKids = /\b(alcohol\w*|drunk|drink\w*|sex\w*|dating|boyfriend|girlfriend|beer|wine|hookup|crush)\b/i;
for (const q of ALL_QUESTIONS) {
  assert.ok(q.text.endsWith("?"), q.text);
  assert.ok(q.text.length >= 25 && q.text.length <= 130, `${q.text.length}: ${q.text}`);
  assert.ok(!offLimits.test(q.text), `off-limits topic: ${q.text}`);
  if (q.audience === "family" || q.audience === "students") assert.ok(!notForKids.test(q.text), `not age-appropriate: ${q.text}`);
}

// 2. Draws
for (const a of AUDIENCES) {
  for (let seed = 1; seed <= 25; seed++) {
    const ids = data.drawSet(a.id, seeded(seed));
    assert.equal(ids.length, SET_SIZE);
    assert.equal(new Set(ids).size, SET_SIZE);
    assert.deepEqual(ids.map((id) => ALL_QUESTIONS[id].theme), THEMES.map((t) => t.id));
    assert.ok(ids.every((id) => ALL_QUESTIONS[id].audience === a.id));
    assert.deepEqual(ids, data.drawSet(a.id, seeded(seed)));
    for (let i = 0; i < SET_SIZE; i++) {
      const swapped = data.swapQuestion(ids, i, seeded(seed + i));
      assert.equal(new Set(swapped).size, SET_SIZE);
      assert.notEqual(swapped[i], ids[i]);
      assert.equal(ALL_QUESTIONS[swapped[i]].theme, ALL_QUESTIONS[ids[i]].theme);
      assert.deepEqual(swapped.filter((_, j) => j !== i), ids.filter((_, j) => j !== i));
    }
  }
  let seen = [];
  const shown = [];
  for (let n = 0; n < 28; n++) { const next = data.nextQuestion(a.id, seen, seeded(n + 7)); shown.push(next.id); seen = next.seen; }
  assert.equal(new Set(shown).size, 28, `${a.id}: browse repeated before the group was exhausted`);
  const again = data.nextQuestion(a.id, seen, seeded(99));
  assert.notEqual(again.id, shown[27]);
  assert.deepEqual(again.seen, [again.id]);
}

// 3. Share links
const set = data.drawSet("couples", seeded(5));
const url = data.shareUrl("https://randomtopics.app", set);
assert.match(url, /^https:\/\/randomtopics\.app\/end-of-year-questions\?q=\d{1,3}(\.\d{1,3}){6}$/);
assert.deepEqual(data.decodeSet(new URL(url).searchParams.get("q")), set);
assert.deepEqual(data.decodeSet(data.encodeSet(set)), set);
for (const bad of [null, "", "1.2.3", "1.2.3.4.5.6.7.8", "1.1.2.3.4.5.6", "1.2.3.4.5.6.999", "a.b.c.d.e.f.g", "1.2.3.4.5.6.-7", "1.2.3.4.5.6.7 ", "<script>"]) {
  assert.equal(data.decodeSet(bad), null, String(bad));
}

// 4. Image layout
const card = load("src/lib/generators/endOfYearCard.ts");
const wide = (text, px) => text.length * px * 0.58;
const longest = "Walking into the library with my friends after the exam and laughing about nothing at all for an hour".padEnd(110, "!");
const full = THEMES.map((t) => ({ label: t.label, answer: longest }));
for (const entries of [
  full,
  THEMES.map((t) => ({ label: t.label, answer: "x".repeat(110) })),
  THEMES.map((t, i) => ({ label: t.label, answer: i % 2 ? "" : "Short one." })),
  [{ label: "Best moment", answer: "Okay." }],
]) {
  const layout = card.layoutYearCard(entries, wide);
  assert.equal(layout.rows.length, entries.filter((e) => e.answer.trim()).length);
  assert.ok(layout.bottom <= card.CARD_H - 190, `bottom ${layout.bottom}`);
  for (const row of layout.rows) {
    assert.ok(row.lines.length >= 1 && row.lines.length <= 4);
    for (const line of row.lines) assert.ok(wide(line, layout.fontPx) <= card.CARD_W - 192 + 1, line);
  }
}
assert.equal(card.layoutYearCard([{ label: "a", answer: "  " }], wide).rows.length, 0);
assert.ok(card.layoutYearCard([{ label: "a", answer: "Okay." }], wide).fontPx > card.layoutYearCard(full, wide).fontPx);

// 5. Server-rendered page
const page = load("src/app/end-of-year-questions/page.tsx");
const { title, description, alternates, openGraph } = page.metadata;
assert.equal(title.absolute, `End of Year Questions 2026: ${ALL_QUESTIONS.length} Year-End Reflection Questions`);
assert.ok(title.absolute.length <= 70);
assert.ok(description.length >= 120 && description.length <= 165, `description ${description.length}`);
assert.match(description, /end of year questions/i);
assert.match(description, /year end reflection questions/i);
assert.match(description, /2026/);
assert.equal(alternates.canonical, PATH);
assert.equal(openGraph.url, `https://randomtopics.app${PATH}`);
const html = render(page.default());
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]*>/g, ""), "End of Year Questions 2026");
const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
const text = (s) => render(createElement("span", null, s)).slice(6, -7);
for (const q of ALL_QUESTIONS) assert.ok(main.includes(`<li>${text(q.text)}</li>`), q.text);
for (const a of AUDIENCES) {
  const section = main.match(new RegExp(`<section id="${a.id}"[\\s\\S]*?</section>`))?.[0];
  assert.ok(section, a.id);
  assert.equal((section.match(/<li>/g) ?? []).length, 28);
  assert.equal((section.match(/<ol /g) ?? []).length, 7);
  assert.match(section, /Copy all 28 questions/);
}
assert.ok(main.indexOf("In short") < main.indexOf('<section id="myself"'));
assert.match(main.match(/In short<\/p><p[^>]*>(.*?)<\/p>/)[1], /^End of year questions are short prompts/);
const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const faq = schemas.find((s) => s["@type"] === "FAQPage");
assert.equal(faq.mainEntity.length, 5);
for (const { name, acceptedAnswer } of faq.mainEntity) assert.ok(main.includes(`>${text(name)}</h3><p>${text(acceptedAnswer.text)}</p>`), name);
assert.ok(schemas.some((s) => s["@type"] === "WebApplication" && s.url === `https://randomtopics.app${PATH}` && s.isAccessibleForFree));
assert.ok(!/aggregateRating/i.test(html));
assert.ok(html.includes("Answers stay on your device"));
for (const href of ["/new-years-resolution-generator", "/word-of-the-year-generator", "/2027-prediction-generator", "/2027-bingo-card", "/friends-wrapped", "/new-year-trivia-generator", "/question-of-the-day/new-year", "/conversation-starters", "/icebreaker-questions", "/couples-daily-question"]) {
  assert.ok(main.includes(`href="${href}"`), `missing outbound link ${href}`);
}
// Inbound links. Pages in the title/CTR cooldown (friends-wrapped, 2027-*, word-of-the-year, new-year-trivia,
// question-of-the-day) are reached through shared data (registry, related tools, seasonal link list), not edited.
for (const file of [
  "src/app/new-years-resolution-generator/page.tsx", "src/app/couples-daily-question/page.tsx", "src/app/icebreaker-questions/page.tsx",
  "src/app/conversation/page.tsx", "src/app/conversation-starters/page.tsx", "src/data/seasonalQotd.ts",
]) assert.ok(read(file).includes('"/end-of-year-questions"'), `${file} must link to ${PATH}`);
const registry = load("src/data/generators/registry.ts");
assert.ok(registry.generatorsFor("en", { crossLinks: true }).some((g) => g.href === PATH), "listed on every generator page");
assert.ok(!registry.generatorsFor("en").some((g) => g.href === PATH), "kept off the homepage group");
assert.ok(read("src/data/relatedTools.ts").includes(`href: "${PATH}"`));
assert.equal(load("src/data/nextGenerator.ts").NEXT_GENERATORS[PATH].length, 3);
assert.ok(load("src/data/nextCards.ts").NEXT_STEPS[PATH]);
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(PATH));
assert.ok(load("src/i18n/config.ts").EN_ONLY_PATHS.has(PATH));
assert.ok(read("public/llms.txt").includes(`https://randomtopics.app${PATH})`));
const sitemap = load("src/app/sitemap.ts").default().map((e) => new URL(e.url).pathname);
assert.equal(sitemap.filter((p) => p === PATH).length, 1);
for (const event of EVENTS) assert.ok(read("src/lib/track.ts").includes(`"${event}"`), event);
const og = load("src/app/end-of-year-questions/opengraph-image.tsx");
const png = Buffer.from(await (await og.default()).arrayBuffer());
assert.equal(png.toString("ascii", 1, 4), "PNG");
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);

// 6. Browser behaviour
const events = [];
let copied = "";
let saved;
const painted = [];
const mocks = {
  "@/lib/track": { track: (name, props) => events.push({ name, props }) },
  "@/lib/clipboard": { copyText: async (value) => { copied = value; return true; } },
  "@/lib/shareImage": { shareCanvasPng: async (_canvas, filename) => { saved = filename; return "downloaded"; } },
};
// React DOM decides whether input events exist when it is first imported, so a window must exist before that.
const bootstrap = new Window({ url: `https://randomtopics.app${PATH}` });
Object.assign(globalThis, { window: bootstrap, self: bootstrap, document: bootstrap.document });
const { createRoot } = await import("react-dom/client");
await bootstrap.happyDOM.close();
const setValue = (el, value) => {
  Object.getOwnPropertyDescriptor(globalThis.window.HTMLTextAreaElement.prototype, "value").set.call(el, value);
  el.dispatchEvent(new globalThis.window.Event("input", { bubbles: true }));
};
async function mount(search = "", before = () => {}) {
  const window = new Window({ url: `https://randomtopics.app${PATH}${search}` });
  Object.assign(globalThis, { window, self: window, document: window.document, localStorage: window.localStorage, IS_REACT_ACT_ENVIRONMENT: true });
  before(window);
  window.HTMLCanvasElement.prototype.getContext = () => new Proxy({ measureText: (t) => ({ width: t.length * 20 }), fillText: (t) => painted.push(t) }, { get: (o, k) => o[k] ?? (() => {}), set: () => true });
  window.HTMLCanvasElement.prototype.toDataURL = () => "data:image/png;base64,AAAA";
  const Tool = load("src/components/generators/EndOfYearQuestions.tsx", mocks).default;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(createElement(Tool)));
  const click = (label) => act(async () => {
    const button = [...host.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(label));
    assert.ok(button, `button "${label}"`);
    button.click();
  });
  const close = async () => { await act(async () => root.unmount()); await window.happyDOM.close(); };
  return { window, host, click, close };
}

{
  const { window, host, click, close } = await mount();
  assert.equal(host.querySelector("h2").textContent, ALL_QUESTIONS[0].text, "first paint is deterministic");
  assert.deepEqual([...host.querySelectorAll("[aria-pressed]")].map((b) => b.textContent), ["Myself", "Friends", "Couples", "Family & kids", "Students", "Work"]);
  const shown = new Set([host.querySelector("h2").textContent]);
  for (let i = 0; i < 5; i++) { await click("Next question"); shown.add(host.querySelector("h2").textContent); }
  assert.equal(shown.size, 6);
  await click("Students");
  assert.ok(data.questionsFor("students").some((q) => q.text === host.querySelector("h2").textContent));
  assert.equal(host.querySelector("[aria-pressed=true]").textContent, "Students");

  await click("2026 in 7 questions");
  const asked = [];
  for (let step = 0; step < SET_SIZE; step++) {
    assert.match(host.textContent, new RegExp(`${step + 1} of 7`));
    const question = host.querySelector("h2").textContent;
    asked.push(ALL_QUESTIONS.find((q) => q.text === question && q.audience === "students").id);
    if (step === 2) { await click("Skip"); continue; }
    await act(async () => setValue(host.querySelector("textarea"), `Answer ${step + 1} secret-${step}`));
    await click(step === SET_SIZE - 1 ? "Make my card" : "Next");
  }
  assert.deepEqual(asked.map((id) => ALL_QUESTIONS[id].theme), THEMES.map((t) => t.id));
  assert.match(host.textContent, /Your 2026, in your own words/);
  assert.equal(host.querySelector("img").getAttribute("src"), "data:image/png;base64,AAAA");
  assert.ok(painted.includes("Answer 1 secret-0") && painted.includes("Answer 7 secret-6"));
  assert.ok(!painted.some((t) => t.includes("Answer 3")), "skipped answer is not drawn");
  assert.ok(painted.includes("My school year, in 7 questions"));
  await click("Save or share image");
  assert.equal(saved, "my-2026-in-7-questions.png");
  await click("Send these 7 questions to a friend");
  assert.equal(copied, data.shareUrl("https://randomtopics.app", asked));
  assert.ok(!/Answer|secret/.test(copied), "link must not carry answers");
  assert.match(host.textContent, /never your answers/);
  assert.ok(window.localStorage.getItem("rt-end-of-year-2026").includes("secret-0"), "answers are kept in this browser");
  await click("Erase my answers");
  assert.equal(window.localStorage.getItem("rt-end-of-year-2026"), null);
  assert.equal(host.querySelectorAll("textarea").length, 0);
  await close();
}
{
  // Friend link: same questions, empty answers.
  const ids = data.drawSet("work", seeded(11));
  const { host, click, close } = await mount(`?q=${data.encodeSet(ids)}`);
  assert.match(host.textContent, /A friend sent you the same 7 questions/);
  assert.equal(host.querySelector("h2").textContent, ALL_QUESTIONS[ids[0]].text);
  assert.equal(host.querySelector("textarea").value, "");
  await act(async () => setValue(host.querySelector("textarea"), "my reply"));
  await click("Next");
  assert.equal(host.querySelector("h2").textContent, ALL_QUESTIONS[ids[1]].text);
  await click("Swap this question");
  const swapped = ALL_QUESTIONS.find((q) => q.text === host.querySelector("h2").textContent);
  assert.notEqual(swapped.id, ids[1]);
  assert.equal(swapped.theme, ALL_QUESTIONS[ids[1]].theme);
  await close();
}
{
  // A broken link falls back to the normal tool; a saved draft can be resumed.
  const ids = data.drawSet("myself", seeded(3));
  const { host, click, close } = await mount("?q=1.2.3", (window) =>
    window.localStorage.setItem("rt-end-of-year-2026", JSON.stringify({ ids, answers: ["a", "", "", "", "", "", ""], step: 4 })));
  assert.doesNotMatch(host.textContent, /A friend sent you/);
  assert.match(host.textContent, /Continue your answers \(1 of 7 written\)/);
  await click("Continue your answers");
  assert.match(host.textContent, /5 of 7/);
  await close();
}
const names = new Set(events.map((e) => e.name));
for (const name of EVENTS) assert.ok(names.has(name), name);
console.log(`PASS: ${ALL_QUESTIONS.length} questions, draws, share links, image layout, rendered page, registrations and browser flow`);
