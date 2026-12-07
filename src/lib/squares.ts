export type Square = { n: string; paid?: boolean } | null;
export type Score = { home: number; away: number } | null;

export interface SquaresSettings {
  title: string;
  home: string;
  away: string;
  price: string;
  maxPerPerson: number;
  payouts: [number, number, number, number];
}

export interface SquaresBoard extends SquaresSettings {
  v: 1;
  squares: Square[];
  colDigits: number[] | null;
  rowDigits: number[] | null;
  locked: boolean;
  scores: [Score, Score, Score, Score];
}

export type SquaresAction =
  | { type: "claim"; cell: number; name: string }
  | { type: "unclaim"; cell: number }
  | { type: "paid"; cell: number; paid: boolean }
  | { type: "rename"; cell: number; name: string }
  | { type: "fill"; name: string }
  | { type: "lock" }
  | { type: "unlock" }
  | { type: "score"; q: 0 | 1 | 2 | 3; score: Score }
  | { type: "settings"; settings: Partial<SquaresSettings> };

export type SquaresError = {
  error: string;
  code: "BAD_INPUT" | "TAKEN" | "LOCKED" | "NOT_LOCKED" | "LIMIT" | "FORBIDDEN" | "HAS_SCORES";
};

export const DEFAULT_SETTINGS: SquaresSettings = {
  title: "Super Bowl LXI Squares",
  home: "NFC",
  away: "AFC",
  price: "",
  maxPerPerson: 0,
  payouts: [20, 20, 20, 40],
};

const QUARTER_LABELS = ["Q1", "Halftime", "Q3", "Final"] as const;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function cleanText(s: unknown, min: number, max: number): string | null {
  if (typeof s !== "string") return null;
  const cleaned = s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length < min || cleaned.length > max) return null;
  return cleaned;
}

export function cleanName(s: unknown): string | null {
  return cleanText(s, 1, 24);
}

function cleanPayouts(v: unknown): [number, number, number, number] | null {
  if (!Array.isArray(v) || v.length !== 4) return null;
  let sum = 0;
  const out: number[] = [];
  for (const item of v) {
    if (typeof item !== "number" || !Number.isInteger(item) || item < 0 || item > 100) {
      return null;
    }
    sum += item;
    out.push(item);
  }
  if (sum !== 100) return null;
  return [out[0], out[1], out[2], out[3]];
}

export function cleanSettings(
  input: unknown,
  base: SquaresSettings = DEFAULT_SETTINGS,
): SquaresSettings | null {
  if (!isPlainObject(input)) return null;

  const title = input.title === undefined ? base.title : cleanText(input.title, 1, 60);
  const home = input.home === undefined ? base.home : cleanText(input.home, 1, 20);
  const away = input.away === undefined ? base.away : cleanText(input.away, 1, 20);
  const price = input.price === undefined ? base.price : cleanText(input.price, 0, 12);
  if (title === null || home === null || away === null || price === null) return null;

  let maxPerPerson = base.maxPerPerson;
  if (input.maxPerPerson !== undefined) {
    if (
      typeof input.maxPerPerson !== "number" ||
      !Number.isInteger(input.maxPerPerson) ||
      input.maxPerPerson < 0 ||
      input.maxPerPerson > 100
    ) {
      return null;
    }
    maxPerPerson = input.maxPerPerson;
  }

  const payouts =
    input.payouts === undefined
      ? ([...base.payouts] as [number, number, number, number])
      : cleanPayouts(input.payouts);
  if (!payouts) return null;

  return { title, home, away, price, maxPerPerson, payouts };
}

export function newBoard(settings: SquaresSettings): SquaresBoard {
  return {
    v: 1,
    title: settings.title,
    home: settings.home,
    away: settings.away,
    price: settings.price,
    maxPerPerson: settings.maxPerPerson,
    payouts: [...settings.payouts] as [number, number, number, number],
    squares: Array.from({ length: 100 }, () => null),
    colDigits: null,
    rowDigits: null,
    locked: false,
    scores: [null, null, null, null],
  };
}

function cryptoRandom(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0] / 0x1_0000_0000;
}

export function shuffleDigits(rand: () => number = cryptoRandom): number[] {
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = digits.length - 1; i > 0; i--) {
    const r = rand();
    const clamped = Number.isFinite(r) ? Math.min(Math.max(r, 0), 0.9999999999999999) : 0;
    const j = Math.floor(clamped * (i + 1));
    const tmp = digits[i];
    digits[i] = digits[j];
    digits[j] = tmp;
  }
  return digits;
}

export function countFor(board: SquaresBoard, name: string): number {
  const normalized = (cleanName(name) ?? name.trim()).toLowerCase();
  if (!normalized) return 0;
  let count = 0;
  for (const sq of board.squares) {
    if (sq !== null && sq.n.toLowerCase() === normalized) count++;
  }
  return count;
}

function isValidCell(cell: unknown): cell is number {
  return typeof cell === "number" && Number.isInteger(cell) && cell >= 0 && cell <= 99;
}

function isValidScoreValue(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 200;
}

function parseScore(v: unknown): { ok: true; value: Score } | { ok: false } {
  if (v === null) return { ok: true, value: null };
  if (!isPlainObject(v)) return { ok: false };
  if (!isValidScoreValue(v.home) || !isValidScoreValue(v.away)) return { ok: false };
  return { ok: true, value: { home: v.home, away: v.away } };
}

function cloneBoard(board: SquaresBoard): SquaresBoard {
  return {
    v: 1,
    title: board.title,
    home: board.home,
    away: board.away,
    price: board.price,
    maxPerPerson: board.maxPerPerson,
    payouts: [...board.payouts] as [number, number, number, number],
    squares: board.squares.map((sq) => (sq ? (sq.paid ? { n: sq.n, paid: true } : { n: sq.n }) : null)),
    colDigits: board.colDigits ? [...board.colDigits] : null,
    rowDigits: board.rowDigits ? [...board.rowDigits] : null,
    locked: board.locked,
    scores: board.scores.map((sc) => (sc ? { home: sc.home, away: sc.away } : null)) as [
      Score,
      Score,
      Score,
      Score,
    ],
  };
}

function err(error: string, code: SquaresError["code"]): SquaresError {
  return { error, code };
}

export function applyAction(
  board: SquaresBoard,
  action: SquaresAction,
  isAdmin: boolean,
  rand: () => number = cryptoRandom,
): { board: SquaresBoard } | SquaresError {
  if (!isPlainObject(action) || typeof action.type !== "string") {
    return err("Invalid action.", "BAD_INPUT");
  }

  switch (action.type) {
    case "claim": {
      if (board.locked) return err("The numbers are drawn, so squares can no longer change.", "LOCKED");
      if (!isValidCell(action.cell)) return err("Invalid square.", "BAD_INPUT");
      const name = cleanName(action.name);
      if (!name) return err("Enter a valid name (1–24 characters).", "BAD_INPUT");
      if (board.squares[action.cell] !== null) return err("That square is already taken.", "TAKEN");
      if (board.maxPerPerson > 0 && countFor(board, name) >= board.maxPerPerson) {
        return err(`Each person can take up to ${board.maxPerPerson} square${board.maxPerPerson === 1 ? "" : "s"} on this board.`, "LIMIT");
      }
      const next = cloneBoard(board);
      next.squares[action.cell] = { n: name };
      return { board: next };
    }

    case "unclaim": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (!isValidCell(action.cell)) return err("Invalid square.", "BAD_INPUT");
      const next = cloneBoard(board);
      next.squares[action.cell] = null;
      return { board: next };
    }

    case "paid": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (!isValidCell(action.cell) || typeof action.paid !== "boolean") {
        return err("Invalid paid update.", "BAD_INPUT");
      }
      const existing = board.squares[action.cell];
      if (!existing) return err("Square is empty.", "BAD_INPUT");
      const next = cloneBoard(board);
      next.squares[action.cell] = action.paid ? { n: existing.n, paid: true } : { n: existing.n };
      return { board: next };
    }

    case "rename": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (!isValidCell(action.cell)) return err("Invalid square.", "BAD_INPUT");
      const name = cleanName(action.name);
      if (!name) return err("Enter a valid name (1–24 characters).", "BAD_INPUT");
      const existing = board.squares[action.cell];
      if (!existing) return err("Square is empty.", "BAD_INPUT");
      const next = cloneBoard(board);
      next.squares[action.cell] = existing.paid ? { n: name, paid: true } : { n: name };
      return { board: next };
    }

    case "fill": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      const name = cleanName(action.name);
      if (!name) return err("Enter a valid name (1–24 characters).", "BAD_INPUT");
      const next = cloneBoard(board);
      for (let i = 0; i < next.squares.length; i++) {
        if (next.squares[i] === null) next.squares[i] = { n: name };
      }
      return { board: next };
    }

    case "lock": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (board.locked) return err("This board is already locked.", "LOCKED");
      const next = cloneBoard(board);
      next.locked = true;
      next.colDigits = shuffleDigits(rand);
      next.rowDigits = shuffleDigits(rand);
      return { board: next };
    }

    case "unlock": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (!board.locked) return err("This board is not locked.", "NOT_LOCKED");
      if (board.scores.some((s) => s !== null)) {
        return err("Clear all scores before unlocking.", "HAS_SCORES");
      }
      const next = cloneBoard(board);
      next.locked = false;
      next.colDigits = null;
      next.rowDigits = null;
      return { board: next };
    }

    case "score": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      if (!board.locked) return err("Lock the board before entering scores.", "NOT_LOCKED");
      if (typeof action.q !== "number" || !Number.isInteger(action.q) || action.q < 0 || action.q > 3) {
        return err("Invalid quarter.", "BAD_INPUT");
      }
      const parsed = parseScore(action.score);
      if (!parsed.ok) return err("Scores must be whole numbers between 0 and 200.", "BAD_INPUT");
      const next = cloneBoard(board);
      next.scores[action.q] = parsed.value;
      return { board: next };
    }

    case "settings": {
      if (!isAdmin) return err("Admin access is required.", "FORBIDDEN");
      const currentSettings: SquaresSettings = {
        title: board.title,
        home: board.home,
        away: board.away,
        price: board.price,
        maxPerPerson: board.maxPerPerson,
        payouts: board.payouts,
      };
      const cleaned = cleanSettings(action.settings, currentSettings);
      if (!cleaned) return err("Invalid board settings.", "BAD_INPUT");
      const next = cloneBoard(board);
      next.title = cleaned.title;
      next.home = cleaned.home;
      next.away = cleaned.away;
      next.price = cleaned.price;
      next.maxPerPerson = cleaned.maxPerPerson;
      next.payouts = cleaned.payouts;
      return { board: next };
    }

    default:
      return err("Unknown action.", "BAD_INPUT");
  }
}

export function winnerCell(board: SquaresBoard, score: Score): number | null {
  if (!board.locked || !board.colDigits || !board.rowDigits || !score) return null;
  const col = board.colDigits.indexOf(score.home % 10);
  const row = board.rowDigits.indexOf(score.away % 10);
  if (col < 0 || row < 0) return null;
  return row * 10 + col;
}

export function winners(
  board: SquaresBoard,
): { q: number; label: "Q1" | "Halftime" | "Q3" | "Final"; cell: number | null; name: string | null }[] {
  return QUARTER_LABELS.map((label, q) => {
    const cell = winnerCell(board, board.scores[q]);
    const name = cell !== null ? (board.squares[cell]?.n ?? null) : null;
    return { q, label, cell, name };
  });
}

export function payoutSplit(board: SquaresBoard, pot: number): number[] {
  if (typeof pot !== "number" || !Number.isFinite(pot) || pot < 0) return [0, 0, 0, 0];
  return board.payouts.map((pct) => Math.round(pot * pct) / 100);
}

function isDigitPermutation(v: unknown): v is number[] {
  if (!Array.isArray(v) || v.length !== 10) return false;
  const seen = new Set<number>();
  for (const d of v) {
    if (typeof d !== "number" || !Number.isInteger(d) || d < 0 || d > 9 || seen.has(d)) {
      return false;
    }
    seen.add(d);
  }
  return true;
}

export function parseBoard(json: unknown): SquaresBoard | null {
  if (!isPlainObject(json)) return null;
  if (json.v !== 1) return null;
  if (
    typeof json.title !== "string" ||
    typeof json.home !== "string" ||
    typeof json.away !== "string" ||
    typeof json.price !== "string" ||
    typeof json.maxPerPerson !== "number" ||
    !Array.isArray(json.payouts)
  ) {
    return null;
  }

  const settings = cleanSettings({
    title: json.title,
    home: json.home,
    away: json.away,
    price: json.price,
    maxPerPerson: json.maxPerPerson,
    payouts: json.payouts,
  });
  if (!settings) return null;

  if (!Array.isArray(json.squares) || json.squares.length !== 100) return null;
  const squares: Square[] = [];
  for (const sq of json.squares) {
    if (sq === null) {
      squares.push(null);
      continue;
    }
    if (!isPlainObject(sq)) return null;
    const n = cleanName(sq.n);
    if (!n) return null;
    if (sq.paid !== undefined && typeof sq.paid !== "boolean") return null;
    squares.push(sq.paid ? { n, paid: true } : { n });
  }

  if (typeof json.locked !== "boolean") return null;

  let colDigits: number[] | null = null;
  let rowDigits: number[] | null = null;
  if (json.locked) {
    if (!isDigitPermutation(json.colDigits) || !isDigitPermutation(json.rowDigits)) return null;
    colDigits = [...json.colDigits];
    rowDigits = [...json.rowDigits];
  } else {
    if (json.colDigits !== null || json.rowDigits !== null) return null;
  }

  if (!Array.isArray(json.scores) || json.scores.length !== 4) return null;
  const scores: Score[] = [];
  for (const sc of json.scores) {
    const parsed = parseScore(sc);
    if (!parsed.ok) return null;
    if (!json.locked && parsed.value !== null) return null;
    scores.push(parsed.value);
  }

  return {
    v: 1,
    ...settings,
    squares,
    colDigits,
    rowDigits,
    locked: json.locked,
    scores: [scores[0], scores[1], scores[2], scores[3]],
  };
}

export type RetryReadResult<T> = { data: T; version: number } | null;

export type RetryResult<T, E> =
  | { ok: true; data: T; version: number }
  | { ok: false; status: "NOT_FOUND" | "CONFLICT" }
  | { ok: false; status: "ERROR"; error: E };

export async function withRetry<T, E>(
  read: () => Promise<RetryReadResult<T>>,
  write: (next: T, expectedVersion: number) => Promise<boolean>,
  apply: (current: T) => { data: T } | { error: E },
  maxAttempts = 4,
): Promise<RetryResult<T, E>> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const row = await read();
    if (!row) return { ok: false, status: "NOT_FOUND" };
    const applied = apply(row.data);
    if ("error" in applied) return { ok: false, status: "ERROR", error: applied.error };
    const wrote = await write(applied.data, row.version);
    if (wrote) return { ok: true, data: applied.data, version: row.version + 1 };
  }
  return { ok: false, status: "CONFLICT" };
}
