import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const migration = readFileSync("supabase/migrations/20270102090000_old_translator.sql", "utf8");
const pg = new PGlite();
await pg.exec("create role anon; create role authenticated; create role service_role bypassrls;");
await pg.exec(migration);
await pg.exec(migration);

const reserve = async (ip, key, hold = 0.002, limit = 1) =>
  (await pg.query("select public.old_translator_reserve($1,$2,$3,$4) r", [ip, key, hold, limit])).rows[0].r;
const finish = async (id, cost, result = null) =>
  (await pg.query("select public.old_translator_finish($1,$2,$3) r", [id, cost, result && JSON.stringify(result)])).rows[0].r;
const reset = () => pg.exec("delete from public.old_translator_requests");

await pg.exec("set role anon");
await assert.rejects(reserve("a", "k"), /permission denied/);
await assert.rejects(pg.query("select * from public.old_translator_requests"), /permission denied/);
await pg.exec("reset role; set role service_role");

const first = await reserve("a", "k");
assert.equal(await finish(first.id, 0.0004, { sentence: "x" }), true);
assert.equal(await finish(first.id, 0.0004, { sentence: "x" }), true, "settling twice is idempotent");
assert.deepEqual(await reserve("b", "k"), { cached: { sentence: "x" } });

await pg.exec("reset role");
await reset();
for (let i = 0; i < 20; i++) await finish((await reserve("a", `c${i}`)).id, 0.0004);
assert.equal((await reserve("a", "c20")).reason, "ip_limit", "charged failures count toward 20 per IP");
assert.ok((await reserve("b", "c20")).id);

await reset();
for (let i = 0; i < 60; i++) await finish((await reserve("a", `f${i}`)).id, 0);
assert.equal((await reserve("a", "f60")).reason, "ip_limit", "free failures stop at 60 starts per IP");

await reset();
const held = await Promise.all(Array.from({ length: 8 }, (_, i) => reserve(`ip${i}`, `g${i}`, 0.002, 0.01)));
assert.equal(held.filter(r => r.id).length, 5);
assert.equal(held.filter(r => r.reason === "daily_limit").length, 3);
await finish(held.find(r => r.id).id, 0);
assert.ok((await reserve("ip9", "g9", 0.002, 0.01)).id, "a released hold frees budget");

await pg.exec("update public.old_translator_requests set utc_day = utc_day - 2");
await reserve("new", "n");
assert.equal((await pg.query("select count(*)::int n from public.old_translator_requests where ip_hash <> ''")).rows[0].n, 1);
await pg.close();
console.log("PASS PGlite: repeatable migration, roles, cache, idempotent settle, 20/60 IP, daily budget, release, IP hash expiry");
