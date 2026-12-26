import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Window } from "happy-dom";
import { PGlite } from "@electric-sql/pglite";
import { load } from "./lib/load-typescript.mjs";

const { categories, deal, nickname, idPattern, prompts } = load("src/lib/superBowlBingo.ts");
const { winningLine } = load("src/lib/bingoCards.ts");
assert.equal(categories.length, 5);
for (const category of categories) {
  const pool = new Set(category === "Mixed" ? Object.values(prompts).flat() : prompts[category]);
  assert.ok(pool.size >= 30);
  for (const count of [10, 20, 30, 200]) {
    const cards = deal(category, count);
    assert.equal(new Set(cards.map(c => JSON.stringify(c.cells))).size, count);
    for (const { cells } of cards) {
      assert.equal(cells.length, 25);
      assert.equal(new Set(cells.map(c => c.text)).size, 25);
      assert.deepEqual(cells[12], { free: true, text: "FREE" });
      assert.ok(cells.every(c => c.free || pool.has(c.text)));
    }
  }
}
const lines = [[0,1,2,3,4], [0,5,10,15,20], [0,6,12,18,24], [4,8,12,16,20], [10,11,12,13,14]];
for (const line of lines) {
  assert.equal(winningLine(new Set(line.slice(1)), 5), null);
  assert.deepEqual(winningLine(new Set(line), 5), line);
}
assert.equal(nickname("x".repeat(25)), "x".repeat(24));
assert.equal(nickname(" \0Alice\n"), "Alice");
const name = "<img src=x>";
assert.equal(nickname(name), name);
const room = load("src/app/super-bowl-bingo/g/[id]/page.tsx");
assert.equal(room.metadata.robots.index, false);
const { RollCall } = load("src/components/generators/PartyBingo.tsx");
const markup = renderToStaticMarkup(createElement(RollCall, { winners: [name] }));
assert.match(markup, /&lt;img src=x&gt;/);
assert.doesNotMatch(markup, /<img/);
for (const [slug, count] of [["super-bowl-bingo",6], ["super-bowl-squares",13]]) {
  const page = load("src/app/" + slug + "/page.tsx", { "next/navigation": { ...createRequire(import.meta.url)("next/navigation"), useRouter: () => ({}) } });
  const html = renderToStaticMarkup(createElement(page.default));
  const faq = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .map(m => JSON.parse(m[1])).find(item => item["@type"] === "FAQPage");
  assert.match(html, slug.endsWith("bingo") ? /href="\/super-bowl-squares"/ : /href="\/super-bowl-bingo"/);
  if (slug.endsWith("squares")) {
    const browser = new Window();
    const doc = browser.document;
    doc.body.innerHTML = html;
    const price = [...doc.querySelectorAll("label")].find(label => label.textContent.includes("Per square (optional)"));
    assert.ok(price?.querySelector("input"), "Expected a price per square input");
    const split = [...doc.querySelectorAll("fieldset")].find(group => group.querySelector("legend")?.textContent.includes("Payout split"));
    assert.deepEqual([...split.querySelectorAll("input")].map(input => input.value), ["20", "20", "20", "40"]);
    assert.ok([...doc.querySelectorAll("h2")].some(h => h.textContent === "Popular payout splits"));
    assert.match(doc.querySelector("figure").textContent, /· \$100/);
    assert.doesNotMatch(doc.body.textContent, /No money involved|LXI/);
    await browser.happyDOM.close();
    for (const size of [100,50,25]) assert.ok(html.includes("Print " + size));
  } else {
    assert.match(html, /Create game/);
    assert.match(html, /href="\/bingo-card-generator"/);
  }
  assert.equal(faq.mainEntity.length, count);
}
console.log("PASS cards, lines, names, page markup, FAQ and links");

const pg = new PGlite();
await pg.exec("create role anon; create role authenticated; create role service_role bypassrls;");
await pg.exec(readFileSync("supabase/migrations/20261226090000_party_bingo.sql", "utf8"));
await pg.exec("set role service_role");
const query = async (sql, params = []) => (await pg.query(sql, params)).rows[0];
// Bind the route's Supabase transport to the migrated PostgreSQL tables and function.
const db = {
  from(table) {
    assert.equal(table, "bingo_games");
    return {
      insert: ({ id, category }) => pg.query("insert into bingo_games(id, category) values ($1,$2)", [id, category]),
      select: () => ({ eq: (_, id) => ({ maybeSingle: async () => ({
        data: await query("select category from bingo_games where id=$1", [id]),
      }) }) }),
    };
  },
  rpc(method, { gid, secret, player_name, candidate, cell, selected }) {
    assert.equal(method, "bingo_play");
    return query("select bingo_play($1,$2,$3,$4,$5,$6) as data",
      [gid, secret, player_name ?? null, candidate ?? null, cell ?? null, selected ?? null]);
  },
};
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture";
const route = load("src/app/api/super-bowl-bingo/route.ts", {
  "@supabase/supabase-js": { createClient: () => db },
});
async function call(body, status = 200) {
  const response = await route.POST(new Request("https://example.test", {
    method: "POST", body: JSON.stringify(body),
  }));
  assert.equal(response.status, status, JSON.stringify(body));
  if (status !== 429) assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  return response.json();
}
const create = () => call({ action: "create", category: "Game" }, 201);
const { id } = await create();
assert.match(id, idPattern);
assert.match(id, /^[a-f0-9]{32}$/);
assert.match(readFileSync("src/app/api/super-bowl-bingo/route.ts","utf8"), /randomBytes\(16\).toString\("hex"\)/);
const a = { id, token: "a".repeat(32) }, b = { id, token: "b".repeat(32) };
const join = player => call({ action: "join", ...player, name });
const first = await join(a);
const second = await join(b);
assert.notDeepEqual(first.card, second.card);
assert.deepEqual(first, await join(a));
assert.deepEqual(second.marks, [12]);
const mark = (cell, selected = true) => call({ action: "mark", ...b, cell, selected });
await mark(5);
assert.deepEqual((await mark(5, false)).marks, [12]);
for (const cell of [0,6,18]) assert.equal((await mark(cell)).won, false);
assert.equal((await mark(24)).completed, true);
assert.equal((await mark(24)).completed, false);
const state = await call({ action: "poll", ...a });
assert.deepEqual(state.winners, [name]);
assert.deepEqual(state.marks, [12]);
assert.ok(!JSON.stringify(state).includes(b.token));
await call({ action: "mark", ...a, cell: 12, selected: false }, 400);
await pg.query(`insert into bingo_players(game_id,token_hash,seat,nickname,card)
  select $1,lpad(i::text,64,'0'),i,'Guest',array_fill(i::text,array[12]) || array['FREE'] || array_fill('x'::text,array[12])
  from generate_series(3,200) i`, [id]);
await call({ action: "join", id, token: "c".repeat(32), name: "" }, 409);
assert.deepEqual(await join(b), await call({ action: "poll", ...b }));
assert.ok((await query("select expires_at between now()+interval '29 days' and now()+interval '30 days' as ok from bingo_games")).ok);
await pg.query("update bingo_games set expires_at=now() where id=$1", [id]);
await call({ action: "poll", ...a }, 409);
assert.notEqual((await create()).id, id);
assert.equal((await query("select count(*) as n from bingo_players")).n, 0);
assert.equal((await query("select count(*) as n from bingo_games")).n, 1);
for (let i = 0; i < 8; i++) await create();
await call({ action: "create", category: "Game" }, 429);

console.log("PASS PGlite create, join, resume, mark, poll, cap, expiry cascade and rate limit");

const window = new Window({ url: "https://example.test/super-bowl-bingo" });
Object.assign(globalThis, { window, document: window.document, localStorage: window.localStorage, location: window.location, IS_REACT_ACT_ENVIRONMENT: true });
const { createRoot } = await import("react-dom/client");
const { act } = await import("react");
const root = createRoot(document.body.appendChild(document.createElement("div")));
const { BlankSquares } = load("src/components/generators/PartyPrint.tsx");
const events = [];
let destination;
const { default: PartyBingo, BingoRoom } = load("src/components/generators/PartyBingo.tsx", {
  "next/navigation": { useRouter: () => ({ push: url => { destination = url; } }) },
  "@/lib/track": { track: (...args) => events.push(args) },
  "@/lib/clipboard": { copyText: async () => true },
});
let printed;
window.print = () => {
  printed = document.getElementById("party-print").cloneNode(true);
  window.dispatchEvent(new window.Event("afterprint"));
};
async function clickPrint(label) {
  printed = null;
  const button = [...document.querySelectorAll("button")].find(b => b.textContent.startsWith(label));
  await act(async () => button.click());
  assert.ok(printed);
  assert.equal(document.getElementById("party-print"), null);
}
await act(async () => root.render(createElement(BlankSquares)));
for (const [count, columns, rows] of [[100,10,10], [50,10,5], [25,5,5]]) {
  await clickPrint("Print " + count);
  assert.equal(printed.querySelectorAll("tr").length, rows + 1);
  assert.equal(printed.querySelectorAll("td").length, (columns + 1) * (rows + 1));
}
await act(async () => root.render(createElement(PartyBingo)));
assert.equal(document.querySelector("select").value, "Mixed");
for (const count of [10,20,30]) {
  await clickPrint(count + " cards");
  const cards = [...printed.querySelectorAll(".bingo-card")];
  assert.equal(cards.length, count);
  assert.equal(new Set(cards.map(c => [...c.querySelectorAll("button")].map(b => b.textContent).join("|"))).size, count);
}
const liveId = (await query("select id from bingo_games limit 1")).id;
const pending = [];
globalThis.fetch = (url, init) => {
  assert.equal(url, "/api/super-bowl-bingo");
  const headers = new Headers(init.headers);
  headers.set("x-forwarded-for", "192.0.2.11");
  const res = route.POST(new Request("https://example.test" + url, { ...init, headers }));
  pending.push(res);
  return res;
};
async function click(button) {
  assert.ok(button);
  await act(async () => {
    button.click();
    await Promise.all(pending);
    await new Promise(resolve => setImmediate(resolve));
  });
}
await act(async () => root.render(createElement(BingoRoom, { id: liveId })));
// A friend's first screen explains the game and has one action.
assert.match(document.body.textContent, /A friend invited you/);
assert.deepEqual([...document.querySelectorAll("main button")].map(b => b.textContent), ["Get my card"]);
await click(document.querySelector("form button"));
// Five taps in a row, none waiting for the previous save: every one must count.
await act(async () => {
  for (const cell of [0, 1, 2, 3, 4]) {
    const button = document.querySelectorAll(".bingo-card button")[cell];
    assert.equal(button.style.minHeight, "44px");
    button.click();
  }
  await new Promise(resolve => setImmediate(resolve));
});
for (let i = 0; i < 100 && !/got BINGO/.test(document.body.textContent); i++) {
  await act(async () => { await new Promise(resolve => setTimeout(resolve, 20)); });
}
assert.match(document.body.textContent, /Guest 1 got BINGO/);
assert.equal(document.querySelector("main a").textContent, "Make your own game and send it to a friend");
await click([...document.querySelectorAll("main button")].find(b => b.textContent === "Share current game link"));
await act(async () => root.render(createElement(PartyBingo)));
await click(document.querySelector("button"));
assert.match(destination, /^\/super-bowl-bingo\/g\/[a-f0-9]{32}\?host=1$/);
assert.deepEqual(events, [["bingo_link_open"], ["bingo_complete"], ["bingo_share_click"], ["bingo_create"], ["bingo_recipient_create"]]);
console.log("PASS phone card controls, completion, recipient flow and text-free analytics");
await pg.close();
await act(async () => root.unmount());
await window.happyDOM.close();
console.log("PASS all six print actions and print cleanup");
