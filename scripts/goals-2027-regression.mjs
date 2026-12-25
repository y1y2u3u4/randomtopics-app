import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { load } from "./lib/load-typescript.mjs";

const { goals } = load("src/data/goals2027.ts");
const { blank, fill, lines, parseCard, idPattern, keyPattern } = load("src/lib/goals2027.ts");
const all = Object.values(goals).flat();
assert.deepEqual(Object.keys(goals), [
  "Health",
  "Money",
  "Travel",
  "Reading",
  "Relationships",
  "Fun",
  "Small wins",
]);
assert.ok(all.length >= 150);
assert.equal(new Set(all.map((t) => t.trim().toLowerCase())).size, all.length);
assert.ok(all.every((t) => t.trim() && t.length <= 80));
for (const category of Object.keys(goals)) {
  assert.ok(goals[category].length >= 26);
  const card = fill(blank(), category);
  assert.equal(card.cells[12].text, "FREE");
  assert.ok(card.cells.every((c) => c.done || goals[category].includes(c.text)));
  for (let i = 0; i < 25; i++) {
    const next = fill(card, category, i);
    assert.notEqual(next.cells[i].text, card.cells[i].text);
    assert.equal(new Set(next.cells.map((c) => c.text)).size, 25);
  }
}
for (const n of [3, 4, 5]) {
  const card = fill(blank(n), "Mix");
  const coords = card.cells.map((_, i) => [Math.floor(i / n), i % n]);
  const testLine = (matches) => {
    const cells = card.cells.map((cell, i) => ({ ...cell, done: matches(...coords[i]) }));
    const expected = cells.flatMap((c, i) => (c.done ? [i] : []));
    assert.deepEqual(lines({ ...card, cells }), [expected]);
    cells[expected[0]].done = false;
    assert.deepEqual(lines({ ...card, cells }), []);
  };
  for (let j = 0; j < n; j++) {
    testLine((r) => r === j);
    testLine((r, c) => c === j);
  }
  testLine((r, c) => r === c);
  testLine((r, c) => r + c === n - 1);
  assert.equal(lines({ ...card, cells: card.cells.map((c) => ({ ...c, done: true })) }).length, n * 2 + 2);
}
console.log(all.length + " unique goals, 7 categories, swaps and all 30 lines passed");

const { GoalGrid } = load("src/components/generators/GoalBingo.tsx");
const card = blank();
card.cells[0].text = "x".repeat(81);
assert.equal(parseCard(card), null);
card.cells[0].text = '<img src=x onerror="alert(1)">';
const html = renderToStaticMarkup(createElement(GoalGrid, { card }));
assert.ok(!html.includes("<img") && html.includes("&lt;img"));
assert.equal(html.match(/disabled=""/g).length, 25);
const page = load("src/app/2027-bingo-card/page.tsx", {
  "@/components/generators/GeneratorPageShell": { default: () => null, SectionTitle: "h2" },
});
assert.equal(
  page.metadata.title.absolute,
  "2027 Bingo Card Maker – Free New Year Goals Bingo Template & Ideas",
);
assert.equal(page.metadata.alternates.canonical, "/2027-bingo-card");
assert.ok(load("src/i18n/config.ts").isEnOnly("/2027-bingo-card"));
const props = page.default().props;
assert.equal(props.heading.join(" "), "2027 Bingo Card");
assert.match(props.intro, /^Make a free 2027 bingo card/);
const schema = load("src/components/FaqSchema.tsx").default({ items: props.faq });
const faq = JSON.parse(schema.props.dangerouslySetInnerHTML.__html);
assert.equal(faq["@type"], "FAQPage");
assert.deepEqual(
  faq.mainEntity.map((q) => q.name),
  [
    "What is a 2027 bingo card?",
    "What should I put on my 2027 bingo card?",
    "How do I make a bingo card for New Year goals?",
    "Is there a free printable 2027 bingo card template?",
    "Can I share my bingo card with friends?",
  ],
);
assert.deepEqual(load("src/app/2027-bingo-card/c/[id]/page.tsx").metadata.robots, {
  index: false,
  follow: false,
});
for (const file of [
  "src/app/sitemap.ts",
  "src/app/bingo-card-generator/page.tsx",
  "src/app/new-years-resolution-generator/page.tsx",
  "src/data/seasonalQotd.ts",
  "src/data/relatedTools.ts",
])
  assert.match(readFileSync(file, "utf8"), /"\/2027-bingo-card"/);
console.log("Plain text, read-only grid, SEO, FAQPage, noindex and links passed");

// Markers must remain visible on systems without decorative font glyphs.
const { exportCard } = load("src/lib/drawGoalCard.ts");
const calls = [];
const context2d = new Proxy(
  { measureText: (t) => ({ width: t.length * parseInt(context2d.font.split(" ")[1], 10) }) },
  {
    get(target, method) {
      return target[method] ?? ((...args) => calls.push([method, ...args]));
    },
  },
);
const canvas = { getContext: () => context2d, toDataURL: () => "data:image/png;base64," };
globalThis.document = { createElement: (tag) => (tag === "canvas" ? canvas : { click() {} }) };
try {
  const printable = blank();
  printable.cells[0].text = "Read a book a librarian recommends";
  exportCard(printable, false, false);
  assert.ok(calls.some(([method, text]) => method === "fillText" && text.includes("recommends")));
  assert.equal(calls.filter(([method]) => method === "quadraticCurveTo").length, 24);
  assert.equal(calls.filter(([method]) => method === "lineTo").length, 2);
  assert.ok(!calls.some(([method, text]) => method === "fillText" && /[✓✦]/.test(text)));
} finally {
  delete globalThis.document;
}
console.log("Canvas stars and check marks use vector paths");

const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
  await db.exec(readFileSync("supabase/migrations/20261207120000_squares_boards.sql", "utf8"));
  await db.exec(readFileSync("supabase/migrations/20261226120000_goal_cards.sql", "utf8"));
  await db.exec("set role anon");
  await assert.rejects(db.query("select * from goal_cards"), /permission denied/);
  await assert.rejects(db.query("select goal_card('read',null,null,null,null)"), /permission denied/);
  await db.exec("set role service_role");
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "integration-test";
  const overrides = {
    "@supabase/supabase-js": {
      createClient: () => ({
        async rpc(name, p) {
          assert.equal(name, "goal_card");
          const { rows } = await db.query("select goal_card($1,$2,$3,$4,$5) as result", [
            p.p_action,
            p.p_id,
            p.p_hash,
            p.p_data === null ? null : JSON.stringify(p.p_data),
            p.p_version,
          ]);
          return { data: rows[0].result };
        },
      }),
    },
  };
  const { POST } = load("src/app/api/2027-bingo-card/route.ts", overrides);
  const { GET, PUT } = load("src/app/api/2027-bingo-card/[id]/route.ts", overrides);
  function req(method, key, body) {
    return new Request("https://example.invalid/", {
      method,
      headers: key ? { "x-edit-key": key } : {},
      body: JSON.stringify(body),
    });
  }
  const response = await POST(req("POST", null, { card }));
  assert.equal(response.status, 201);
  const { id, key } = await response.json();
  assert.match(id, idPattern);
  assert.match(key, keyPattern);
  const context = { params: Promise.resolve({ id }) };
  const read = () => GET(req("GET"), context);
  const r = await read();
  assert.match(r.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await r.json(), { id, card, version: 1, editor: false });
  assert.equal((await (await GET(req("GET", key), context)).json()).editor, true);
  const stored = (await db.query("select * from goal_cards")).rows[0];
  assert.ok(!JSON.stringify(stored).includes(key));
  card.cells[0].done = true;
  const update = (token) => PUT(req("PUT", token, { card, version: 1 }), context);
  assert.equal((await update()).status, 403);
  assert.equal((await update("a".repeat(48))).status, 403);
  assert.equal((await update(key)).status, 200);
  assert.equal((await update(key)).status, 409);
  assert.deepEqual((await (await read()).json()).card, card);
  assert.ok(stored.expires_at >= new Date("2028-03-01T00:00:00Z"));
  assert.ok(
    (await db.query("select expires_at >= now() + interval '399 days 23 hours' as retained from goal_cards"))
      .rows[0].retained,
  );
  await db.exec(`
    insert into squares_boards(id,admin_hash,data,ip_hash,updated_at)
      values ('oldboard01',repeat('a',64),'{}',repeat('b',64),now()-interval '151 days'),
             ('newboard01',repeat('a',64),'{}',repeat('b',64),now()-interval '149 days');
    update goal_cards set expires_at=expires_at-interval '151 days';
  `);
  // Exercise the actual Squares handler, including its cutoff and target table.
  const squares = load("src/app/api/squares/route.ts", {
    "@supabase/supabase-js": {
      createClient: () => ({
        from(table) {
          assert.equal(table, "squares_boards");
          return {
            async insert(row) {
              await db.query("insert into squares_boards(id,admin_hash,data,ip_hash) values ($1,$2,$3,$4)", [
                row.id,
                row.admin_hash,
                JSON.stringify(row.data),
                row.ip_hash,
              ]);
              return { error: null };
            },
            delete: () => ({
              async lt(column, cutoff) {
                assert.equal(column, "updated_at");
                await db.query("delete from squares_boards where updated_at < $1", [cutoff]);
              },
            }),
          };
        },
      }),
    },
  });
  const random = Math.random;
  try {
    Math.random = () => 0;
    assert.equal((await squares.POST(req("POST", null, {}))).status, 201);
  } finally {
    Math.random = random;
  }
  assert.deepEqual(
    (await db.query("select id from squares_boards where id in ('oldboard01','newboard01')")).rows,
    [{ id: "newboard01" }],
  );
  assert.deepEqual((await (await read()).json()).card, card);
  await db.exec("update goal_cards set expires_at=now()+interval '1 minute'");
  assert.equal((await read()).status, 200);
  await db.exec("update goal_cards set expires_at=now()-interval '1 second'");
  assert.equal((await read()).status, 404);
  assert.equal((await db.query("select * from goal_cards")).rows.length, 0);
  assert.equal((await db.query("select * from squares_boards")).rows.length, 2);
  console.log("PGlite: survived Squares 150-day cleanup, removed only after own expiry");
  for (let i = 1; i < 10; i++) assert.equal((await POST(req("POST", null, { card }))).status, 201);
  assert.equal((await POST(req("POST", null, { card }))).status, 429);
  for (let i = 4; i < 400; i++) assert.equal((await update()).status, 403);
  assert.equal((await update(key)).status, 429);
  console.log(
    "PGlite: grants, create, public read, edit authorization, conflict, expiry and both rate limits passed",
  );
} finally {
  await db.close();
}
