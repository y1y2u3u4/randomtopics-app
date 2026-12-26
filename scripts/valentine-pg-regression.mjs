import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import Stripe from "stripe";
import { load } from "./lib/load-typescript.mjs";

const pg = new PGlite();
await pg.exec(
  "create role anon; create role authenticated; create role service_role bypassrls;",
);
const migration = readFileSync(
  "supabase/migrations/20261226120000_valentine_asks.sql",
  "utf8",
);
await pg.exec(migration);
await pg.exec("set role service_role");
Object.assign(process.env, {
  SUPABASE_SERVICE_ROLE_KEY: "fixture",
  SPEECH_STRIPE_SECRET_KEY: "sk_test_fixture",
  SPEECH_STRIPE_WEBHOOK_SECRET: "whsec_fixture",
  SPEECH_STRIPE_PRODUCT_ID: "prod_fixture",
  SPEECH_STRIPE_PRICE_ID: "price_fixture",
  SPEECH_STRIPE_PORTAL_CONFIGURATION_ID: "bpc_fixture",
  SPEECH_SITE_URL: "https://example.test",
  VERCEL_ENV: "preview",
});
const stripe = new Stripe("sk_test_fixture");
const grants = [];
const db = {
  async rpc(name, { p_action, p_id, p_data }) {
    assert.equal(name, "valentine_action");
    const { rows } = await pg.query(
      "select public.valentine_action($1,$2,$3) as data",
      [p_action, p_id, JSON.stringify(p_data)],
    );
    if (p_action === "grant") grants.push(rows[0].data);
    return rows[0];
  },
};
const server = load("src/lib/speech/server.ts");
const mocks = { "@/lib/speech/server": { ...server, database: () => db } };
const route = load("src/app/api/valentine/[action]/route.ts", mocks);
const hook = load("src/app/api/speech/webhook/route.ts", mocks);
async function request(action, input, status = 200, ip = "192.0.2.1") {
  const res = await route.POST(
    new Request("https://example.test", {
      method: "POST",
      headers: { "x-forwarded-for": ip },
      body: JSON.stringify(input),
    }),
    { params: Promise.resolve({ action }) },
  );
  const result = await res.json();
  assert.equal(res.status, status, action + " " + JSON.stringify(result));
  return result;
}
const free = {
  from: "Alex",
  to: "River",
  mode: "friend",
  theme: "Soft Pink",
  message: "<script>text</script>",
};
const premium = {
  theme: "Garden",
  letter: "Hello",
  questions: ["Brunch?", "Coffee?"],
};
const answer = {
  answer: "yes",
  dodges: 3,
  reply: "Count me in!",
  questions: [],
  choices: [],
};
const first = await request("create", free, 201);
const { id } = first;
const status = () => request("owner", first);
const pending = await status();
assert.equal(pending.open_count, 0);
assert.equal(pending.answer, null);
assert.equal(pending.answered_at, null);
assert.deepEqual(await request("open", { id }), {
  ...free,
  letter: "",
  questions: [],
});
await request("open", { id });
await request("answer", { id, ...answer });
const seen = await status();
assert.equal(seen.answer, "yes");
assert.equal(seen.open_count, 2);
assert.equal(seen.reply, answer.reply);
assert.ok(seen.opened_at && seen.answered_at && !seen.paid);
assert.ok(!("owner_token_hash" in seen));
await request("answer", { id, ...answer, reply: "changed" }, 409);
await request("open", { id }, 409);
assert.equal((await status()).reply, answer.reply);
console.log(
  "PASS free create → open → answer → owner, immutable answer and private reply",
);

async function rerunMigration() {
  await pg.exec("reset role");
  await pg.exec(migration);
  await pg.exec("set role service_role");
}
const storedAsk = async () =>
  (await pg.query("select * from valentine_asks where id=$1", [id])).rows[0];
const before = await storedAsk();
assert.equal(before.answer, "yes");
await rerunMigration();
assert.deepEqual(await storedAsk(), before);
await assert.rejects(
  pg.query("update valentine_asks set answer=null where id=$1", [id]),
  /check constraint/,
);

await pg.exec(`
  reset role;
  alter table valentine_asks drop constraint valentine_asks_answer_check;
  alter table valentine_asks add check (answer in ('yes','think','friends'));
  update valentine_asks set answer=null where answered_at is not null;
`);
await rerunMigration();
assert.deepEqual(await storedAsk(), { ...before, answer: "no" });
console.log("PASS migration replay preserves the row and upgrades legacy No");

const keys = await request("create", free, 201);
await request("owner", { id: keys.id, k: first.k }, 404);
await request("checkout", { id: keys.id, k: first.k }, 404);
for (const invalid of [
  { theme: "Garden" },
  { letter: "hi" },
  { questions: ["More?"] },
  { paid: true },
  { from: "x".repeat(41) },
  { message: "x".repeat(121) },
  { message: "a\nb" },
])
  await request("create", { ...free, ...invalid }, 400);
await request("save", { ...keys, ...premium }, 403);
await request("save", { ...keys, ...premium, letter: "x".repeat(601) }, 400);
await request(
  "save",
  { ...keys, ...premium, questions: Array(4).fill("x") },
  400,
);
await request("answer", { id, ...answer, reply: "x".repeat(201) }, 400);
await request("grant", { id }, 404);
await request("checkout", { ...keys, price: 1 }, 400);
console.log(
  "PASS owner isolation, paid fields, input bounds and price tampering",
);

const session = {
  id: "cs_fixture",
  metadata: { product: "randomtopics_valentine", ask_id: keys.id },
  client_reference_id: keys.id,
  mode: "payment",
  payment_status: "paid",
  currency: "usd",
  amount_total: 299,
  livemode: false,
};
async function deliver(
  changes = {},
  secret = "whsec_fixture",
  type = "checkout.session.completed",
) {
  const payload = JSON.stringify({
    id: "evt_fixture",
    type,
    livemode: false,
    data: { object: { ...session, ...changes } },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret,
  });
  const res = await hook.POST(
    new Request("https://example.test", {
      method: "POST",
      body: payload,
      headers: { "stripe-signature": signature },
    }),
  );
  return res.status;
}
assert.equal(await deliver({}, "whsec_bad"), 400);
for (const bad of [
  { payment_status: "unpaid" },
  { currency: "eur" },
  { amount_total: 1 },
  { livemode: true },
  { mode: "subscription" },
  { client_reference_id: id },
  { metadata: { ...session.metadata, product: "other" } },
])
  assert.equal(await deliver(bad), 200);
assert.deepEqual(grants, []);
assert.equal((await request("owner", keys)).paid, false);
console.log(
  "PASS invalid signature, unpaid, environment, product, currency, amount and binding",
);
// The return page asks Stripe itself: a forged or unpaid session id must not unlock, a paid one must without any webhook.
const direct = await request("create", free, 201, "192.0.2.2");
const paidDirect = {
  ...session,
  id: "cs_direct_return",
  metadata: { ...session.metadata, ask_id: direct.id },
  client_reference_id: direct.id,
};
const valentine = load("src/lib/valentine/server.ts", mocks);
await valentine.settle({ ...paidDirect, payment_status: "unpaid" }, false);
await valentine.settle({ ...paidDirect, amount_total: 1 }, false);
await valentine.settle({ ...paidDirect, livemode: true }, false);
assert.equal((await request("owner", direct)).paid, false);
await valentine.settle(paidDirect, false);
assert.equal((await request("owner", direct)).paid, true);
assert.equal((await request("owner", keys)).paid, false);
grants.length = 0;
console.log("PASS return page unlocks a paid session without the webhook");
assert.deepEqual(await Promise.all([deliver(), deliver()]), [200, 200]);
assert.equal(
  await deliver(
    {},
    "whsec_fixture",
    "checkout.session.async_payment_succeeded",
  ),
  200,
);
assert.deepEqual(grants, [true, false, false]);
assert.equal((await status()).paid, false);
await request("checkout", keys, 409);
await request("save", { ...keys, ...premium });
assert.deepEqual(await request("open", { id: keys.id }), {
  ...free,
  ...premium,
});
await request("answer", { id: keys.id, ...answer }, 409);
await request("answer", {
  id: keys.id,
  ...answer,
  questions: premium.questions,
  choices: ["Yes", "No"],
});
assert.deepEqual(
  (await request("owner", keys)).extra_questions.map((q) => q.choice),
  ["Yes", "No"],
);
console.log(
  "PASS signed replay grants once, paid content scoped to one ask, extra answers",
);

await pg.exec("update valentine_asks set expires_at=now()-interval '1 minute'");
await request("owner", keys, 404);
await request("open", { id }, 404);
await request("answer", { id, ...answer }, 404);
const last = await request("create", free, 201);
assert.equal((await pg.query("select * from valentine_asks")).rows.length, 1);
await request("open", { id: last.id });
await request("answer", { id: last.id, ...answer, answer: "no", reply: "" });
const declined = await request("owner", last);
assert.equal(declined.answer, "no");
assert.ok(declined.answered_at);
await request("answer", { id: last.id, ...answer }, 409);
assert.deepEqual(await request("owner", last), declined);
await request("create", free, 429);
await pg.exec("set role anon");
await assert.rejects(
  pg.query("select * from valentine_asks"),
  /permission denied/,
);
await assert.rejects(
  pg.query("select valentine_action('owner','x','{}')"),
  /permission denied/,
);
await pg.close();
console.log(
  "PASS expiry, cleanup, explicit No, rate limit, database permissions · 6 groups passed",
);
