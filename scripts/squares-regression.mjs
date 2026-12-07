import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { load } from "./lib/load-typescript.mjs";

const sq = load("src/lib/squares.ts");

function makeSeededRand(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x1_0000_0000;
  };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
}

await test("cleanName trims, collapses spaces, strips control chars, enforces 1-24 chars", () => {
  assert.equal(sq.cleanName("  Alice   Smith \t\n "), "Alice Smith");
  assert.equal(sq.cleanName("Bo\u0000b\u001F"), "Bob");
  assert.equal(sq.cleanName("   "), null);
  assert.equal(sq.cleanName(""), null);
  assert.equal(sq.cleanName("a".repeat(24)), "a".repeat(24));
  assert.equal(sq.cleanName("a".repeat(25)), null);
  assert.equal(sq.cleanName(123), null);
});

await test("cleanSettings validates fields and rejects payouts not summing to 100", () => {
  const valid = sq.cleanSettings({ title: "Office Pool", home: "Chiefs", away: "Eagles", price: "$10", maxPerPerson: 5, payouts: [15, 25, 15, 45] });
  assert.deepEqual(valid, {
    title: "Office Pool",
    home: "Chiefs",
    away: "Eagles",
    price: "$10",
    maxPerPerson: 5,
    payouts: [15, 25, 15, 45],
  });
  assert.equal(sq.cleanSettings({ payouts: [20, 20, 20, 30] }), null);
  assert.equal(sq.cleanSettings({ payouts: [25, 25, 25, 25, 0] }), null);
  assert.equal(sq.cleanSettings({ payouts: [-10, 30, 40, 40] }), null);
  assert.equal(sq.cleanSettings({ payouts: [20.5, 19.5, 20, 40] }), null);
  assert.equal(sq.cleanSettings({ maxPerPerson: -1 }), null);
  assert.equal(sq.cleanSettings({ maxPerPerson: 101 }), null);
  assert.equal(sq.cleanSettings({ title: "   " }), null);
  assert.equal(sq.cleanSettings({ home: "x".repeat(21) }), null);
  assert.equal(sq.cleanSettings({ price: "$".repeat(13) }), null);
  assert.equal(sq.cleanSettings(null), null);
});

await test("claim ok and claim taken -> TAKEN", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const r1 = sq.applyAction(b0, { type: "claim", cell: 42, name: "  Alice  " }, false);
  assert.ok("board" in r1);
  assert.deepEqual(r1.board.squares[42], { n: "Alice" });

  const r2 = sq.applyAction(r1.board, { type: "claim", cell: 42, name: "Bob" }, false);
  assert.ok("code" in r2);
  assert.equal(r2.code, "TAKEN");
});

await test("claim after lock -> LOCKED", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const locked = sq.applyAction(b0, { type: "lock" }, true, makeSeededRand(7));
  assert.ok("board" in locked);
  const res = sq.applyAction(locked.board, { type: "claim", cell: 0, name: "Alice" }, false);
  assert.ok("code" in res);
  assert.equal(res.code, "LOCKED");
});

await test("maxPerPerson limit is case-insensitive -> LIMIT", () => {
  const settings = sq.cleanSettings({ maxPerPerson: 2 });
  assert.ok(settings);
  let board = sq.newBoard(settings);
  let res = sq.applyAction(board, { type: "claim", cell: 0, name: "Alice" }, false);
  assert.ok("board" in res);
  board = res.board;

  res = sq.applyAction(board, { type: "claim", cell: 1, name: "ALICE" }, false);
  assert.ok("board" in res);
  board = res.board;
  assert.equal(sq.countFor(board, "aLiCe"), 2);

  const blocked = sq.applyAction(board, { type: "claim", cell: 2, name: "alice" }, false);
  assert.ok("code" in blocked);
  assert.equal(blocked.code, "LIMIT");
});

await test("non-admin unclaim (and other admin actions) -> FORBIDDEN", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const claimed = sq.applyAction(b0, { type: "claim", cell: 5, name: "Alice" }, false);
  assert.ok("board" in claimed);

  const unclaim = sq.applyAction(claimed.board, { type: "unclaim", cell: 5 }, false);
  assert.ok("code" in unclaim);
  assert.equal(unclaim.code, "FORBIDDEN");

  const lock = sq.applyAction(claimed.board, { type: "lock" }, false);
  assert.ok("code" in lock);
  assert.equal(lock.code, "FORBIDDEN");

  const fill = sq.applyAction(claimed.board, { type: "fill", name: "House" }, false);
  assert.ok("code" in fill);
  assert.equal(fill.code, "FORBIDDEN");
});

await test("lock produces two independent permutations of 0-9 with seeded rand", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const locked = sq.applyAction(b0, { type: "lock" }, true, makeSeededRand(2026));
  assert.ok("board" in locked);
  assert.equal(locked.board.locked, true);
  assert.ok(Array.isArray(locked.board.colDigits));
  assert.ok(Array.isArray(locked.board.rowDigits));
  assert.deepEqual([...locked.board.colDigits].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual([...locked.board.rowDigits].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.notDeepEqual(locked.board.colDigits, locked.board.rowDigits);
});

await test("winnerCell maps score 24-17 to right cell for fixed permutation and winners() returns 4 quarters", () => {
  const b = sq.newBoard(sq.DEFAULT_SETTINGS);
  b.locked = true;
  // home digit 4 is at col 6; away digit 7 is at row 3 => cell = 3*10 + 6 = 36
  b.colDigits = [9, 8, 7, 6, 5, 0, 4, 3, 2, 1];
  b.rowDigits = [1, 2, 3, 7, 4, 5, 6, 8, 9, 0];
  b.squares[36] = { n: "Taylor" };
  b.scores = [{ home: 24, away: 17 }, null, null, null];

  assert.equal(sq.winnerCell(b, { home: 24, away: 17 }), 36);
  const w = sq.winners(b);
  assert.equal(w.length, 4);
  assert.deepEqual(w[0], { q: 0, label: "Q1", cell: 36, name: "Taylor" });
  assert.deepEqual(w[1], { q: 1, label: "Halftime", cell: null, name: null });
  assert.deepEqual(w[2], { q: 2, label: "Q3", cell: null, name: null });
  assert.deepEqual(w[3], { q: 3, label: "Final", cell: null, name: null });
});

await test("score before lock -> NOT_LOCKED; unlock with score -> HAS_SCORES; unlock after clearing works", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const earlyScore = sq.applyAction(b0, { type: "score", q: 0, score: { home: 7, away: 3 } }, true);
  assert.ok("code" in earlyScore);
  assert.equal(earlyScore.code, "NOT_LOCKED");

  const locked = sq.applyAction(b0, { type: "lock" }, true, makeSeededRand(99));
  assert.ok("board" in locked);

  const scored = sq.applyAction(locked.board, { type: "score", q: 1, score: { home: 14, away: 10 } }, true);
  assert.ok("board" in scored);

  const blockedUnlock = sq.applyAction(scored.board, { type: "unlock" }, true);
  assert.ok("code" in blockedUnlock);
  assert.equal(blockedUnlock.code, "HAS_SCORES");

  const cleared = sq.applyAction(scored.board, { type: "score", q: 1, score: null }, true);
  assert.ok("board" in cleared);

  const unlocked = sq.applyAction(cleared.board, { type: "unlock" }, true);
  assert.ok("board" in unlocked);
  assert.equal(unlocked.board.locked, false);
  assert.equal(unlocked.board.colDigits, null);
  assert.equal(unlocked.board.rowDigits, null);
});

await test("fill fills only empty squares; paid and rename preserve invariants", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const c1 = sq.applyAction(b0, { type: "claim", cell: 10, name: "Alice" }, false);
  assert.ok("board" in c1);
  const p1 = sq.applyAction(c1.board, { type: "paid", cell: 10, paid: true }, true);
  assert.ok("board" in p1);
  const r1 = sq.applyAction(p1.board, { type: "rename", cell: 10, name: "Alicia" }, true);
  assert.ok("board" in r1);
  assert.deepEqual(r1.board.squares[10], { n: "Alicia", paid: true });

  const filled = sq.applyAction(r1.board, { type: "fill", name: "House" }, true);
  assert.ok("board" in filled);
  assert.deepEqual(filled.board.squares[10], { n: "Alicia", paid: true });
  assert.equal(sq.countFor(filled.board, "House"), 99);
  assert.equal(sq.countFor(filled.board, "Alicia"), 1);
});

await test("payoutSplit(board, 100) = [20, 20, 20, 40] and rounds to cents", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  assert.deepEqual(sq.payoutSplit(b0, 100), [20, 20, 20, 40]);

  const oddSettings = sq.cleanSettings({ payouts: [33, 33, 33, 1] });
  assert.ok(oddSettings);
  const bOdd = sq.newBoard(oddSettings);
  assert.deepEqual(sq.payoutSplit(bOdd, 10), [3.3, 3.3, 3.3, 0.1]);
});

await test("applyAction does not mutate its input", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  const snap0 = structuredClone(b0);
  const r1 = sq.applyAction(b0, { type: "claim", cell: 0, name: "Alice" }, false);
  assert.ok("board" in r1);
  assert.deepEqual(b0, snap0);

  const snap1 = structuredClone(r1.board);
  const r2 = sq.applyAction(r1.board, { type: "lock" }, true, makeSeededRand(11));
  assert.ok("board" in r2);
  assert.deepEqual(r1.board, snap1);

  const snap2 = structuredClone(r2.board);
  const r3 = sq.applyAction(r2.board, { type: "score", q: 0, score: { home: 10, away: 7 } }, true);
  assert.ok("board" in r3);
  assert.deepEqual(r2.board, snap2);
});

await test("parseBoard accepts valid boards and rejects 99-length squares and corrupt payloads", () => {
  const b0 = sq.newBoard(sq.DEFAULT_SETTINGS);
  assert.deepEqual(sq.parseBoard(structuredClone(b0)), b0);

  const shortSquares = { ...structuredClone(b0), squares: Array(99).fill(null) };
  assert.equal(sq.parseBoard(shortSquares), null);

  const badVersion = { ...structuredClone(b0), v: 2 };
  assert.equal(sq.parseBoard(badVersion), null);

  const badLockedDigits = { ...structuredClone(b0), locked: true, colDigits: [0, 0, 2, 3, 4, 5, 6, 7, 8, 9], rowDigits: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] };
  assert.equal(sq.parseBoard(badLockedDigits), null);

  const unlockedWithScores = { ...structuredClone(b0), scores: [{ home: 7, away: 0 }, null, null, null] };
  assert.equal(sq.parseBoard(unlockedWithScores), null);
});

await test("withRetry retries on stale version and returns TAKEN for second claimant of same cell", async () => {
  const store = {
    data: sq.newBoard(sq.DEFAULT_SETTINGS),
    version: 1,
  };

  let firstAttemptIntercepted = false;
  let readCount = 0;

  const result = await sq.withRetry(
    async () => {
      readCount += 1;
      return { data: structuredClone(store.data), version: store.version };
    },
    async (next, expectedVersion) => {
      // Simulate another player claiming cell 7 between our first read and write.
      if (!firstAttemptIntercepted) {
        firstAttemptIntercepted = true;
        const other = sq.applyAction(store.data, { type: "claim", cell: 7, name: "FirstPlayer" }, false);
        assert.ok("board" in other);
        store.data = other.board;
        store.version += 1;
      }
      if (store.version !== expectedVersion) return false;
      store.data = next;
      store.version += 1;
      return true;
    },
    (current) => {
      const applied = sq.applyAction(current, { type: "claim", cell: 7, name: "SecondPlayer" }, false);
      return "error" in applied ? { error: applied } : { data: applied.board };
    },
  );

  assert.equal(readCount, 2, "must re-read after stale version conflict");
  assert.equal(result.ok, false);
  assert.equal(result.status, "ERROR");
  assert.equal(result.error.code, "TAKEN");
  assert.deepEqual(store.data.squares[7], { n: "FirstPlayer" });
  assert.equal(store.version, 2);
});

await test("withRetry succeeds after stale version when players claim different cells", async () => {
  const store = {
    data: sq.newBoard(sq.DEFAULT_SETTINGS),
    version: 1,
  };
  let injected = false;

  const result = await sq.withRetry(
    async () => ({ data: structuredClone(store.data), version: store.version }),
    async (next, expectedVersion) => {
      if (!injected) {
        injected = true;
        const other = sq.applyAction(store.data, { type: "claim", cell: 12, name: "PlayerA" }, false);
        assert.ok("board" in other);
        store.data = other.board;
        store.version += 1;
      }
      if (store.version !== expectedVersion) return false;
      store.data = next;
      store.version += 1;
      return true;
    },
    (current) => {
      const applied = sq.applyAction(current, { type: "claim", cell: 13, name: "PlayerB" }, false);
      return "error" in applied ? { error: applied } : { data: applied.board };
    },
  );

  assert.equal(result.ok, true);
  assert.equal(result.version, 3);
  assert.deepEqual(store.data.squares[12], { n: "PlayerA" });
  assert.deepEqual(store.data.squares[13], { n: "PlayerB" });
});

await test("route POST /api/squares/[id] retries stale version and returns 409 TAKEN + headers", async () => {
  const SERVICE_KEY = "test-service-role-key";
  const BOARD_ID = "AbCdEf1234";
  const ADMIN_TOKEN = "AdminToken1234567890abcd";
  const ADMIN_HASH = createHmac("sha256", SERVICE_KEY).update(`squares-v1:${ADMIN_TOKEN}`).digest("hex");

  const memRow = {
    id: BOARD_ID,
    admin_hash: ADMIN_HASH,
    data: sq.newBoard(sq.DEFAULT_SETTINGS),
    version: 1,
  };
  let injectedRace = false;

  const fakeClient = {
    from(table) {
      assert.equal(table, "squares_boards");
      return {
        select() {
          return {
            eq(_col, val) {
              return {
                async maybeSingle() {
                  if (val !== memRow.id) return { data: null, error: null };
                  return {
                    data: { data: structuredClone(memRow.data), version: memRow.version, admin_hash: memRow.admin_hash },
                    error: null,
                  };
                },
              };
            },
          };
        },
        update(patch) {
          return {
            eq(_col1, idVal) {
              return {
                eq(_col2, verVal) {
                  return {
                    select() {
                      if (!injectedRace) {
                        injectedRace = true;
                        const racer = sq.applyAction(memRow.data, { type: "claim", cell: 25, name: "Racer" }, false);
                        assert.ok("board" in racer);
                        memRow.data = racer.board;
                        memRow.version += 1;
                      }
                      if (idVal === memRow.id && verVal === memRow.version) {
                        memRow.data = patch.data;
                        memRow.version = patch.version;
                        return Promise.resolve({ data: [{ version: memRow.version }], error: null });
                      }
                      return Promise.resolve({ data: [], error: null });
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = SERVICE_KEY;

  try {
    const route = load("src/app/api/squares/[id]/route.ts", {
      "@supabase/supabase-js": { createClient: () => fakeClient },
      "@/lib/rateLimit": { rateLimit: () => null },
    });

    const postReq = {
      headers: new Headers(),
      nextUrl: new URL(`https://example.com/api/squares/${BOARD_ID}`),
      async json() {
        return { action: { type: "claim", cell: 25, name: "Latecomer" } };
      },
    };
    const postRes = await route.POST(postReq, { params: Promise.resolve({ id: BOARD_ID }) });
    assert.equal(postRes.status, 409);
    assert.equal(postRes.headers.get("Cache-Control"), "private, no-store");
    assert.equal(postRes.headers.get("X-Robots-Tag"), "noindex, nofollow");
    const postBody = await postRes.json();
    assert.equal(postBody.code, "TAKEN");

    const getAdminRes = await route.GET(
      { nextUrl: new URL(`https://example.com/api/squares/${BOARD_ID}?admin=${ADMIN_TOKEN}`) },
      { params: Promise.resolve({ id: BOARD_ID }) },
    );
    assert.equal(getAdminRes.status, 200);
    const getAdminBody = await getAdminRes.json();
    assert.equal(getAdminBody.isAdmin, true);
    assert.equal(getAdminBody.version, 2);

    const getBadAdminRes = await route.GET(
      { nextUrl: new URL(`https://example.com/api/squares/${BOARD_ID}?admin=WrongToken1234567890abcd`) },
      { params: Promise.resolve({ id: BOARD_ID }) },
    );
    const getBadAdminBody = await getBadAdminRes.json();
    assert.equal(getBadAdminBody.isAdmin, false);
  } finally {
    if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
  }
});

console.log(`PASS squares-regression (${passed} tests)`);
