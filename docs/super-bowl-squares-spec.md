# Super Bowl squares pool — backend spec (2026-12-07)

Page: /super-bowl-squares (frontend by Claude). Backend = this spec. Free, no sign-up, no money handling.
Organizer creates a board, gets a PUBLIC link (players claim squares by typing a name) and a PRIVATE admin link.

## Files (exact)
1. `src/lib/squares.ts` — pure logic, no imports from React/Next/Supabase. Server AND client import it.
2. `supabase/migrations/20261207120000_squares_boards.sql` — additive, idempotent (`create table if not exists`), same style as `20261017120000_qotd_votes.sql` (RLS on, revoke anon/authenticated, grant service_role).
3. `src/app/api/squares/route.ts` — POST create.
4. `src/app/api/squares/[id]/route.ts` — GET board, POST action.
5. `scripts/squares-regression.mjs` — node:assert tests of src/lib/squares.ts (import the .ts directly like other scripts do), appended to the `generators:test` script in package.json.

## Types (export exactly these names from src/lib/squares.ts)
```ts
export type Square = { n: string; paid?: boolean } | null;
export type Score = { home: number; away: number } | null;
export interface SquaresSettings { title: string; home: string; away: string; price: string; maxPerPerson: number; payouts: [number, number, number, number]; }
export interface SquaresBoard extends SquaresSettings {
  v: 1;
  squares: Square[];            // length 100, index = row*10 + col
  colDigits: number[] | null;   // top axis = HOME team, permutation of 0-9 after lock
  rowDigits: number[] | null;   // side axis = AWAY team
  locked: boolean;
  scores: [Score, Score, Score, Score]; // Q1, halftime(Q2), Q3, final
}
export type SquaresAction =
  | { type: "claim"; cell: number; name: string }          // anyone
  | { type: "unclaim"; cell: number }                      // admin
  | { type: "paid"; cell: number; paid: boolean }          // admin
  | { type: "rename"; cell: number; name: string }         // admin
  | { type: "fill"; name: string }                         // admin: put name in every empty square (e.g. "House")
  | { type: "lock" }                                       // admin: lock + draw digits (crypto random)
  | { type: "unlock" }                                     // admin: only allowed when all scores null; clears digits
  | { type: "score"; q: 0 | 1 | 2 | 3; score: Score }      // admin, only when locked
  | { type: "settings"; settings: Partial<SquaresSettings> }; // admin
export type SquaresError = { error: string; code: "BAD_INPUT" | "TAKEN" | "LOCKED" | "NOT_LOCKED" | "LIMIT" | "FORBIDDEN" | "HAS_SCORES" };
```
## Functions
- `DEFAULT_SETTINGS: SquaresSettings` = { title: "Super Bowl LXI Squares", home: "NFC", away: "AFC", price: "", maxPerPerson: 0, payouts: [20,20,20,40] }
- `cleanName(s: unknown): string | null` — trim, collapse spaces, strip control chars, 1–24 chars, else null.
- `cleanSettings(input: unknown, base = DEFAULT_SETTINGS): SquaresSettings | null` — title 1–60, team names 1–20, price 0–12 chars free text, maxPerPerson int 0–100 (0 = no limit), payouts 4 ints 0–100 summing to 100. Invalid → null.
- `newBoard(settings: SquaresSettings): SquaresBoard`
- `shuffleDigits(rand: () => number): number[]` — Fisher–Yates of 0..9.
- `countFor(board, name)` — case-insensitive count of squares held by name.
- `applyAction(board, action, isAdmin: boolean, rand = cryptoRandom): { board: SquaresBoard } | SquaresError` — never mutates input. Rules: claim only when !locked, cell int 0–99, cell empty (else TAKEN), name valid, maxPerPerson>0 and countFor>=max → LIMIT. Non-claim actions without isAdmin → FORBIDDEN. lock: sets colDigits,rowDigits (two independent shuffles), locked=true; allowed even if squares are empty. score: only when locked (NOT_LOCKED), home/away ints 0–200, or null to clear. unlock with any non-null score → HAS_SCORES. settings: when locked, team names may still change but payouts/maxPerPerson too; fine.
- `winnerCell(board, score): number | null` — col = colDigits.indexOf(score.home % 10), row = rowDigits.indexOf(score.away % 10) → row*10+col; null if not locked or score null.
- `winners(board): { q: number; label: "Q1" | "Halftime" | "Q3" | "Final"; cell: number | null; name: string | null }[]` (4 items).
- `payoutSplit(board, pot: number): number[]` — 4 amounts rounded to cents, pot * payouts%.
- `parseBoard(json: unknown): SquaresBoard | null` — strict validation of stored/received data.

## Storage
Table `public.squares_boards(id text primary key check (id ~ '^[A-Za-z0-9]{10}$'), admin_hash text not null check(length(admin_hash)=64), data jsonb not null, version int not null default 1, ip_hash text not null, created_at timestamptz default now(), updated_at timestamptz default now())`, index on (ip_hash, created_at). No RPCs needed: routes use optimistic concurrency — read {data, version}; applyAction in TS; `update ... set data, version=version+1, updated_at=now() where id=? and version=?`; if 0 rows updated, re-read and retry up to 3 times (so two people claiming at once never overwrite each other; second sees TAKEN if same cell).
Cleanup: on create, with probability 0.02, delete boards whose updated_at < now() - 150 days.

## Routes
- db(): copy the pattern from `src/app/api/qotd/vote/route.ts` (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY; missing → 503 `{error:"Boards are not available right now."}`). Responses with `Cache-Control: private, no-store` and `X-Robots-Tag: noindex, nofollow`.
- `POST /api/squares` body `{settings}` → rateLimit("squares-create", {limit: 10, windowSeconds: 3600}) → `{ id, admin, board }` 201. id = 10 random base62 chars (crypto). admin = 24 random base62 chars; store sha256 hex of `squares-v1:${admin}` keyed with HMAC(service key) like qotd `hash()`.
- `GET /api/squares/[id]` → `{ board, version }` or 404 `{error:"Board not found."}`. If query `?admin=TOKEN` is present also return `isAdmin: boolean` (timing-safe compare).
- `POST /api/squares/[id]` body `{ action, admin? }` → rateLimit("squares-action", {limit: 120, windowSeconds: 600}) → `{ board, version }` or SquaresError with status: BAD_INPUT 400, FORBIDDEN 403, TAKEN/LOCKED/LIMIT/NOT_LOCKED/HAS_SCORES 409.
- Next 16 route params are a Promise: `{ params }: { params: Promise<{ id: string }> }`.

## Tests required in scripts/squares-regression.mjs (at least)
claim ok; claim taken → TAKEN; claim after lock → LOCKED; maxPerPerson limit case-insensitive → LIMIT; non-admin unclaim → FORBIDDEN; lock produces two permutations of 0–9 with a seeded rand; winnerCell maps score 24–17 to the right cell for a fixed permutation; score before lock → NOT_LOCKED; unlock with a score → HAS_SCORES; fill fills only empty squares; payoutSplit(100) = [20,20,20,40]; cleanSettings rejects payouts not summing to 100; applyAction does not mutate its input; parseBoard rejects 99-length squares.
Also add a route-level test that the optimistic-concurrency retry function (export a small pure helper from the route module or from src/lib/squares.ts, e.g. `withRetry(read, write, apply)`) retries on a stale version and returns TAKEN for the second claimant of the same cell, using an in-memory fake store.
