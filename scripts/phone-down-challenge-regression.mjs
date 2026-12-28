import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { assertSitemap, partyPaths } from "./lib/assert-sitemap.mjs";
import { load } from "./lib/load-typescript.mjs";

const read = file => readFileSync(file, "utf8");
const { evaluateOuts, orderOuts, eventReason, motionStep, isExpired, formatSurvived, shareText, pickPenalty } = load("src/lib/phone-down/logic.ts");
assert.equal(eventReason("visibilitychange", true, 101, 100), "hidden");
assert.equal(eventReason("visibilitychange", false, 110, 100), null);
assert.equal(eventReason("pagehide", false, 100, 100), "hidden");
for (const event of ["visibilitychange", "pagehide"]) {
  assert.equal(eventReason(event, true, 99, 100), null);
  assert.equal(eventReason(event, true, 101, null), null);
}
const seats = [9000, 10000, 11000].map((age, i) => ({ seat: i + 1, last_seen: 20000 - age, out_at: null, out_reason: null }));
assert.deepEqual(evaluateOuts(seats, 20000, 21000), seats);
const evaluated = evaluateOuts(seats, 20000, 0);
assert.deepEqual(evaluated.map(p => p.out_at), [null, null, 19000]);
assert.equal(evaluated[2].out_reason, "disconnect");
assert.equal(seats[2].out_at, null);
const tied = Array.from({ length: 10 }, (_, i) => ({ seat: i + 1, out_at: i === 0 ? 1001 : 1000 }));
for (let n = 1; n <= 50; n++) {
  for (let i = tied.length - 1; i > 0; i--) {
    const j = (n * 31 + i * 17) % (i + 1);
    [tied[i], tied[j]] = [tied[j], tied[i]];
  }
  assert.deepEqual(orderOuts(tied).map(p => p.seat), [2,3,4,5,6,7,8,9,10,1]);
}
assert.equal(isExpired({ created_at: 0 }, 86340000), false);
assert.equal(isExpired({ created_at: 0 }, 86400000), true);
let previous = null;
for (let t = 0; t <= 4500; t += 100) {
  const step = motionStep(previous, t, t < 2000 || t >= 4000 ? 3.1 : 0.3);
  assert.equal(step.out, t > 4400);
  previous = step.sample;
}
assert.equal(motionStep(previous, 5000, 4).out, false);
assert.equal(motionStep(previous, 4600, 3).out, false);
assert.deepEqual([38000, 2520000, 3900000].map(formatSurvived), ["38 sec", "42 min", "1 h 05 min"]);
assert.equal(shareText({ survivedMs: 2520000, loserName: "Sam", mode: "table" }), "Dinner survived 42 min. Sam lost.");
assert.equal(shareText({ survivedMs: 2520000, mode: "solo" }), "I kept my phone down for 42 min.");
const cards = Array.from({ length: 30 }, (_, i) => pickPenalty(i));
assert.equal(new Set(cards.map(p => p.text)).size, 30);
const routes = cards.map(p => p.href).filter(Boolean);
assert.deepEqual(routes, ["/truth-or-dare", "/conversation"]);
for (const href of routes) assert.ok(existsSync("src/app" + href + "/page.tsx"));
const { inviteQr } = load("src/lib/phone-down/qr.ts");
const path = "/phone-down-challenge";
// Independent version 5-L mask 0 fixture generated with qrcode-terminal.
const qr = inviteQr("https://randomtopics.app" + path + "?r=" + "0123456789abcdef".repeat(2));
assert.equal(createHash("sha256").update(JSON.stringify(qr)).digest("hex"), "732d7db109c2e4877ab644cf05f196ec76092446ff47995751711618858c8235");
console.log("PASS visibility, disconnect, 50 tie shuffles, expiry, motion, share copy, penalties and QR matrix");

const sql = read("supabase/migrations/20261229120000_phone_down.sql");
assert.match(sql, /interval '24 hours'/);
assert.match(sql, /create trigger phone_down_expire before insert/);
assert.match(sql, /revoke all on .* from public, anon, authenticated/);
const pg = new PGlite();
await pg.exec("create role anon; create role authenticated; create role service_role bypassrls;");
await pg.exec(sql);
await pg.exec(sql);
await pg.exec("set role service_role");
const rpc = async (rid, secret, action, name = null, reason = null) =>
  (await pg.query("select phone_down_play($1,$2,$3,$4,$5) as game", [rid, secret, action, name, reason])).rows[0].game;
const a = "a".repeat(64), b = "b".repeat(64), id = "1".repeat(32);
const play = (token, action, reason) => rpc(id, token, action, "Sam", reason);
assert.equal((await play(a, "create")).seat, 1);
assert.equal((await play(b, "join")).seat, 2);
assert.equal((await play(b, "join")).players.length, 2);
assert.ok((await play(b, "start")).error);
const start = await play(a, "start");
assert.equal(Date.parse(start.started_at) - Date.parse(start.now), 10000);
assert.equal((await play(a, "start")).started_at, start.started_at);
assert.equal((await play(a, "out", "hidden")).loser, null);
assert.ok((await play(a, "out", "disconnect")).error);
assert.ok((await play("c".repeat(64), "join")).error);
await pg.exec("update phone_down_rooms set started_at = now() - interval '1 minute'");
const first = await play(b, "out", "hidden");
assert.equal(first.loser.out_reason, "hidden");
assert.equal(first.ended_at, first.loser.out_at);
assert.deepEqual((await play(b, "out", "motion")).loser, first.loser);
assert.equal((await play(a, "out", "motion")).outs.length, 2);
assert.deepEqual(Object.keys(first.players[0]).sort(), ["nickname", "out_at", "out_reason", "seat"]);
await pg.exec("update phone_down_players set out_at = date_trunc('millisecond',now())");
assert.equal((await play(b, "state")).loser.seat, 1);
await pg.exec(`update phone_down_rooms set ended_at = null;
  update phone_down_players set out_at=null,out_reason=null,last_seen = now() - case when seat=1 then interval '9 seconds' else interval '11 seconds' end`);
const late = await play(b, "heartbeat");
assert.equal(late.outs.length, 1);
assert.equal(late.loser.out_reason, "disconnect");
assert.equal(late.loser.seat, 2);
assert.ok((await pg.query("select out_at = last_seen + interval '10 seconds' as exact from phone_down_players where seat=2")).rows[0].exact);
await pg.exec("update phone_down_rooms set expires_at = now()");
assert.ok((await play(a, "state")).error);
const second = "2".repeat(32);
await rpc(second, a, "create");
assert.equal((await pg.query("select count(*)::int n from phone_down_players")).rows[0].n, 1);
for (let i = 2; i <= 20; i++) assert.equal((await rpc(second, String(i).padStart(64,"0"), "join")).seat, i);
assert.ok((await rpc(second, b, "join")).error);
await pg.exec("reset role; set role anon");
await assert.rejects(pg.query("select * from phone_down_players"), /permission denied/);
await assert.rejects(play(a, "state"), /permission denied/);
await pg.exec("reset role; set role service_role");

process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture";
const token = "d".repeat(32);
const route = load("src/app/api/phone-down/route.ts", {
  "@supabase/supabase-js": { createClient: () => ({
    async rpc(fn, args) {
      assert.equal(fn, "phone_down_play");
      assert.equal(args.secret, createHash("sha256").update(token).digest("hex"));
      return { data: await rpc(args.rid, args.secret, args.action, args.player_name, args.reason) };
    },
  }) },
});
const post = body => route.POST(new Request("https://example.test", { method: "POST", body: JSON.stringify(body) }));
for (const body of [{ action: "create", token: "x" }, { action: "out", id, token, reason: "disconnect" }, { action: "join", id, token, name: "x".repeat(25) }])
  assert.equal((await post(body)).status, 400);
const created = await post({ action: "create", token });
assert.equal(created.status, 201);
const game = await created.json();
assert.doesNotMatch(JSON.stringify(game), /token|secret|[a-f0-9]{64}/);
assert.equal((await post({ action: "heartbeat", id: game.id, token })).status, 200);
await pg.close();
console.log("PASS in-memory SQL twice, host, countdown, ordered outs, grace, cleanup, capacity, permissions and API hashing");

const page = load("src/app/phone-down-challenge/page.tsx", {
  "next/navigation": { ...createRequire(import.meta.url)("next/navigation"), useRouter: () => ({}),
    useSearchParams: () => new URLSearchParams("r=" + id), usePathname: () => path },
});
assert.equal(page.metadata.title.absolute, "Phone Down Challenge — First to Touch Their Phone Pays");
assert.equal(page.metadata.description, "One QR code, every phone face down. The first person who picks up, unlocks or switches apps loses — and pays. Free, no app, works on iPhone and Android.");
const html = renderToStaticMarkup(createElement(page.default));
assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g, ""), "First one to touch their phone loses");
for (const line of ["Never play while driving.", "Start your own table", "Join this table", "Everyone scans one code, phones go face down. Pick up, unlock or switch apps and you&#x27;re out. No app to install."]) assert.ok(html.includes(line), line);
assert.ok(html.indexOf("Start your own table") < html.indexOf("mv-article-body"));
assert.ok(partyPaths.includes(path));
assertSitemap(load("src/app/sitemap.ts").default());
assert.ok(read("public/llms.txt").includes("https://randomtopics.app" + path));
assert.ok(JSON.parse(read("src/data/adPublicPaths.json")).includes(path));
assert.ok(load("src/data/generators/registry.ts").generatorsFor("en").some(item => item.href === path));
const client = read("src/app/phone-down-challenge/Challenge.tsx");
const result = read("src/app/phone-down-challenge/Result.tsx");
const sensors = read("src/app/phone-down-challenge/useSensors.ts");
for (const event of ["start", "finish", "share", "shared_open", "shared_start", "create_own"]) {
  const calls = (client + result).split("\n").filter(line => line.includes('track("phone_down_' + event + '"'));
  assert.equal(calls.length, 1);
  assert.match(calls[0], /track\("phone_down_[a-z_]+"(, \{ mode \})?\);/);
}
assert.match(client, /navigator\.sendBeacon/);
assert.match(client, /keepalive: true/);
assert.match(client, /start === null \? 2000 : 3000/);
assert.match(client, /e instanceof TableError/);
assert.match(sensors, /navigator\.wakeLock\.request\("screen"\)/);
for (const event of ["pagehide", "visibilitychange", "devicemotion"]) {
  assert.ok(sensors.includes('addEventListener("' + event + '"'));
  assert.ok(sensors.includes('removeEventListener("' + event + '"'));
}
assert.match(result, /if \(status === "aborted"\) return;/);
const { TOY_CARD_WIDTH, TOY_CARD_HEIGHT } = load("src/lib/toy/shareCard.ts");
assert.deepEqual([TOY_CARD_WIDTH, TOY_CARD_HEIGHT], [1080, 1350]);
console.log("PASS rendered invite, exact metadata, heading, intro, safety, ad placement, sitemap, llms and directory");
