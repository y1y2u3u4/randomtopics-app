// /book-bracket: rounds, resets, share links that survive chat apps, and the friend loop.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { load } from "./lib/load-typescript.mjs";

const bb = load("src/lib/generators/bookBracket.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const book = (title, id) => ({ title, ...(id ? { id } : {}) });
let b = bb.emptyBracket(2026, "Maya");
for (let i = 0; i < 12; i++) b = bb.setBook(b, i, book("Book " + i, String(100 + i)));
assert.equal(bb.bookCount(b), 12);
assert.equal(bb.openMatches(b), 6);

// A full run crowns one month.
for (let i = 0; i < 6; i++) b = bb.pick(b, 1, i, 1);
for (let i = 0; i < 3; i++) b = bb.pick(b, 2, i, 0);
assert.deepEqual(bb.contenders(b, 3, 0), [1, 5, 9]);
b = bb.pick(b, 3, 0, 2);
assert.equal(bb.winners(b).champion, 9);
assert.equal(bb.openMatches(b), 0);

// Changing an early result only resets what depended on it.
const flipped = bb.pick(b, 1, 4, 0);
assert.deepEqual([flipped.r2[2], flipped.final, flipped.r2[0]], [null, null, 0]);
const loser = bb.pick(b, 1, 5, 0);
assert.equal(bb.winners(loser).champion, 9, "changing a pair that already lost keeps the champion");
const emptied = bb.setBook(b, 9, null);
assert.deepEqual([emptied.r1[4], emptied.r2[2], emptied.final], [null, null, null]);
assert.equal(bb.setBook(b, 8, book("Other")).final, 2, "replacing a loser keeps the result");
assert.equal(bb.pick(bb.emptyBracket(2026), 1, 0, 0).r1[0], null, "an empty month can't win");
let half = bb.setBook(bb.emptyBracket(2026), 0, book("Only one"));
half = bb.pick(bb.pick(bb.pick(half, 1, 0, 0), 2, 0, 0), 3, 0, 0);
assert.equal(bb.winners(half).champion, 0, "one book can walk through empty rounds");

// Share links.
const typed = { ...b, name: "Zoë-Ann_x", months: b.months.map((m, i) => (i === 3 ? book("It's 50% -- (a_b) ~ «Ü» 🐋. End.") : i === 4 ? null : m)) };
const link = bb.encodeBracket(typed);
assert.match(link, /^[A-Za-z0-9.%-]+$/, "no underscores, brackets or trailing punctuation for a chat app to eat");
assert.match(link, /[a-z0-9]$/);
const back = bb.decodeBracket(link);
assert.equal(back.name, "Zoë-Ann_x");
assert.equal(back.months[3].title, "It's 50% -- (a_b) ~ «Ü» 🐋. End.");
assert.deepEqual([back.months[4], back.months[0].id, back.r1, back.r2], [null, "100", typed.r1, typed.r2]);
assert.ok(bb.encodeBracket(b).length < 90, "twelve covers fit in a short link");
for (const bad of ["", "x", "2026-a-b-c-d-e", link.slice(0, -1), "1999" + link.slice(4), link.replace("100", "t%E0%A4%A"), "2026-M-x.x.x.x.x.x.x.x.x.x.x.x-xxxxxx-xxx-x", "9".repeat(7000)]) assert.equal(bb.decodeBracket(bad), null, bad.slice(0, 40));

// Stored data is not trusted.
const revived = bb.reviveBracket({ name: "M", months: [{ title: "A", id: "1", image: "javascript:x" }, { title: "" }, 7], r1: [5, 1], r2: "no", final: 9 }, 2027);
assert.deepEqual([revived.months[0], revived.months[1], revived.months[2], revived.r1, revived.final], [{ title: "A", id: "1" }, null, null, [null, 1, null, null, null, null], null]);

// Dates: January still belongs to last year, and nobody is asked about months to come.
assert.equal(bb.defaultYear(new Date(2027, 0, 12)), 2026);
assert.equal(bb.defaultYear(new Date(2026, 11, 30)), 2026);
assert.equal(bb.defaultYear(new Date(2027, 1, 1)), 2027);
assert.deepEqual([bb.monthsOpen(2026, new Date(2027, 1, 1)), bb.monthsOpen(2027, new Date(2027, 1, 1)), bb.monthsOpen(2027, new Date(2026, 11, 30))], [12, 2, 0]);
assert.equal(bb.nextEmpty(bb.setBook(bb.emptyBracket(2027), 0, book("a")), 0, 2), 1);
assert.equal(bb.nextEmpty(bb.setBook(bb.emptyBracket(2027), 0, book("a")), 0, 1), null);
assert.equal(bb.askMonth(b), 9);
assert.equal(bb.askMonth(bb.setBook(bb.emptyBracket(2026), 6, book("July"))), 6);
assert.equal(bb.authorFrom("2024 novel by Percival Everett"), "Percival Everett");

// The poster fits, and the tree is centered.
const L = bb.posterLayout();
for (const r of [L.top, ...L.three, ...L.six, ...L.twelve]) assert.ok(r.x >= 20 && r.x + r.w <= 1060 && r.y + r.h < 1800);
assert.ok(L.twelve[0].y > L.six[0].y + L.six[0].h && L.six[0].y > L.three[0].y + L.three[0].h && L.three[0].y > L.top.y + L.top.h);

// Privacy and promises.
const tool = read("src/components/generators/BookBracketTool.tsx"), page = read("src/app/book-bracket/page.tsx");
assert.ok(tool.indexOf("history.replaceState") < tool.indexOf('track("book_bracket_open"'), "the link's contents leave the address bar before the first event");
for (const [, args] of tool.matchAll(/track\("[a-z_]+", (\{[^}]*\})/g)) assert.doesNotMatch(args, /title|name|link|encode/, "no titles or names in analytics: " + args);
assert.doesNotMatch(tool, /randomtopics\.app/i, "the image promises no watermark");
const { umamiDirectEvent } = load("src/lib/track.ts");
for (const e of ["open", "answer", "invitee_create", "complete", "share", "download"]) assert.ok(umamiDirectEvent("book_bracket_" + e), e);
const title = /const TITLE = "([^"]+)"/.exec(page)[1], description = /DESCRIPTION =\s*"([^"]+)"/.exec(page)[1];
assert.ok(title.length <= 60 && /Free/.test(title) && /No Sign-Up/.test(title) && /No Watermark/.test(title), title);
assert.ok(description.length >= 120 && description.length <= 155, String(description.length));
for (const f of ["src/app/sitemap.ts", "src/i18n/config.ts", "src/data/adPublicPaths.json", "public/llms.txt", "src/app/my-9-books/page.tsx", "src/app/bracket-maker/page.tsx"]) assert.ok(read(f).includes("/book-bracket"), f);
assert.ok(readFileSync(new URL("../public/og/book-bracket.jpg", import.meta.url)).length > 10_000);
console.log("book-bracket: ok");
