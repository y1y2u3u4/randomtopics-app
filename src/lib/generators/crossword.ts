// /crossword-puzzle-maker: layout, numbering and share links. Pure and deterministic for a seed,
// so the browser, the share link and scripts/crossword-puzzle-maker-regression.mjs all agree.

/** mulberry32: small seeded PRNG. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const MIN_WORDS = 2;
export const MAX_WORDS = 30;
export const MAX_LEN = 19;
export const TITLE_MAX = 60;
export const CLUE_MAX = 140;
export type Entry = { word: string; clue: string };
export type Dir = "across" | "down";
export type Placed = { word: string; clue: string; row: number; col: number; dir: Dir; num: number };
export type Crossword = { rows: number; cols: number; grid: (string | null)[][]; placed: Placed[]; skipped: Entry[] };

const clean = (w: string) => w.toUpperCase().replace(/[^A-Z]/g, "");

/** One "word – clue" per line; the separator can be a tab, a spaced dash (-, –, —), a colon or " = ". */
const SEPS = ["\t", " – ", " — ", " - ", ":", " = ", "–", "—", "="];
export function parseEntries(text: string): Entry[] {
  const out: Entry[] = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const sep = SEPS.find((s) => t.includes(s));
    const k = sep ? t.indexOf(sep) : -1;
    out.push(sep ? { word: t.slice(0, k).trim(), clue: t.slice(k + sep.length).trim() } : { word: t, clue: "" });
  }
  return out;
}

/** A–Z only, 2+ letters, first occurrence wins; longest first. */
export function cleanEntries(entries: Entry[], maxLen: number): { entries: Entry[]; rejected: Entry[] } {
  const seen = new Set<string>();
  const ok: Entry[] = [];
  const rejected: Entry[] = [];
  for (const e of entries) {
    const w = clean(e.word);
    if (w.length < 2 || w.length > maxLen || seen.has(w)) {
      if (w.length >= 2 && !seen.has(w)) rejected.push(e);
      continue;
    }
    seen.add(w);
    ok.push({ word: w, clue: e.clue.trim() });
  }
  return { entries: ok, rejected };
}

type Cell = { ch: string; across: boolean; down: boolean };
type Move = { i: number; row: number; col: number; dir: Dir; cross: number; score: number };

export type CrosswordOptions = { seed?: number; maxSize?: number; budget?: number };

/**
 * Backtracking layout: longest word first, every later word must cross a placed one (no side-by-side letters).
 * Words that cannot cross yet are retried once after the others; within a node budget the search backtracks over the
 * best few crossings per word, and keeps the best partial layout if no complete one exists.
 */
export function generateCrossword(input: Entry[], o: CrosswordOptions = {}): Crossword {
  const maxSize = Math.max(5, Math.min(30, o.maxSize ?? 19));
  const budget = o.budget ?? 4000;
  const rand = rng((o.seed ?? 1) * 7349 + 11);
  const { entries, rejected } = cleanEntries(input, maxSize);
  // Longest first; equal lengths in seeded order.
  const jitter = entries.map(() => rand());
  const order = entries.map((_, i) => i).sort((a, b) => entries[b].word.length - entries[a].word.length || jitter[a] - jitter[b]);

  const cells = new Map<number, Cell>();
  const K = 64; // coordinate packing; the layout starts at (K, K) so it can grow in every direction
  const key = (r: number, c: number) => r * 4 * K + c;
  let box = { r0: K, r1: K - 1, c0: K, c1: K - 1 };
  const placed: Move[] = [];

  const at = (r: number, c: number) => cells.get(key(r, c));
  function check(i: number, row: number, col: number, dir: Dir): Move | null {
    const w = entries[i].word;
    const dr = dir === "down" ? 1 : 0;
    const dc = dir === "across" ? 1 : 0;
    const er = row + dr * (w.length - 1);
    const ec = col + dc * (w.length - 1);
    if (at(row - dr, col - dc) || at(er + dr, ec + dc)) return null;
    const r0 = Math.min(box.r0, row), r1 = Math.max(box.r1, er), c0 = Math.min(box.c0, col), c1 = Math.max(box.c1, ec);
    if (r1 - r0 + 1 > maxSize || c1 - c0 + 1 > maxSize) return null;
    let cross = 0;
    for (let k = 0; k < w.length; k++) {
      const r = row + dr * k;
      const c = col + dc * k;
      const cell = at(r, c);
      if (cell) {
        if (cell.ch !== w[k] || cell[dir]) return null;
        cross++;
      } else if (dir === "across" ? at(r - 1, c) || at(r + 1, c) : at(r, c - 1) || at(r, c + 1)) return null;
    }
    if (placed.length && !cross) return null;
    const grow = r1 - r0 + (c1 - c0) - (box.r1 - box.r0 + (box.c1 - box.c0));
    const h = r1 - r0 + 1, wd = c1 - c0 + 1;
    return { i, row, col, dir, cross, score: cross * 6 - Math.max(0, grow) - Math.abs(h - wd) * 0.5 + rand() };
  }

  function moves(i: number): Move[] {
    if (!placed.length) {
      const w = entries[i].word;
      return [{ i, row: K, col: K - Math.floor(w.length / 2), dir: "across", cross: 0, score: 0 }];
    }
    const w = entries[i].word;
    const seen = new Set<string>();
    const out: Move[] = [];
    for (const [k, cell] of cells) {
      const r = Math.floor(k / (4 * K));
      const c = k - r * 4 * K;
      for (let j = 0; j < w.length; j++) {
        if (w[j] !== cell.ch) continue;
        for (const dir of ["across", "down"] as Dir[]) {
          if (cell[dir]) continue;
          const row = dir === "down" ? r - j : r;
          const col = dir === "across" ? c - j : c;
          const id = `${row},${col},${dir}`;
          if (seen.has(id)) continue;
          seen.add(id);
          const m = check(i, row, col, dir);
          if (m) out.push(m);
        }
      }
    }
    return out.sort((a, b) => b.score - a.score);
  }

  const boxes: (typeof box)[] = [];
  const added: number[][] = [];
  function place(m: Move) {
    const w = entries[m.i].word;
    const dr = m.dir === "down" ? 1 : 0;
    const dc = m.dir === "across" ? 1 : 0;
    const mine: number[] = [];
    for (let k = 0; k < w.length; k++) {
      const kk = key(m.row + dr * k, m.col + dc * k);
      let cell = cells.get(kk);
      if (!cell) {
        cell = { ch: w[k], across: false, down: false };
        cells.set(kk, cell);
        mine.push(kk);
      }
      cell[m.dir] = true;
    }
    boxes.push(box);
    added.push(mine);
    box = { r0: Math.min(box.r0, m.row), r1: Math.max(box.r1, m.row + dr * (w.length - 1)), c0: Math.min(box.c0, m.col), c1: Math.max(box.c1, m.col + dc * (w.length - 1)) };
    placed.push(m);
  }
  function unplace() {
    const m = placed.pop()!;
    const w = entries[m.i].word;
    const dr = m.dir === "down" ? 1 : 0;
    const dc = m.dir === "across" ? 1 : 0;
    for (let k = 0; k < w.length; k++) cells.get(key(m.row + dr * k, m.col + dc * k))![m.dir] = false;
    for (const kk of added.pop()!) cells.delete(kk);
    box = boxes.pop()!;
  }

  let best: Move[] = [];
  let bestScore = -Infinity;
  const record = () => {
    const s = placed.length * 1000 + placed.reduce((a, m) => a + m.cross, 0) - (box.r1 - box.r0 + box.c1 - box.c0);
    if (s > bestScore) {
      bestScore = s;
      best = placed.slice();
    }
  };
  let nodes = 0;
  const BRANCH = 3;
  /** queue: word indexes still to place; deferred: ones already pushed back once. */
  function dfs(queue: number[], deferred: Set<number>): boolean {
    nodes++;
    if (!queue.length) {
      record();
      return true;
    }
    const [i, ...rest] = queue;
    const ms = moves(i);
    if (!ms.length) {
      record();
      if (!deferred.has(i) && rest.length) return dfs([...rest, i], new Set([...deferred, i]));
      return false;
    }
    for (const m of ms.slice(0, BRANCH)) {
      place(m);
      if (dfs(rest, deferred)) return true;
      unplace();
      if (nodes > budget) return false;
    }
    return false;
  }
  if (order.length) dfs(order, new Set());
  if (bestScore === -Infinity) record();

  // Rebuild the best layout, normalised to (0, 0).
  while (placed.length) unplace();
  for (const m of best) place(m);
  const rows = placed.length ? box.r1 - box.r0 + 1 : 0;
  const cols = placed.length ? box.c1 - box.c0 + 1 : 0;
  const grid: (string | null)[][] = Array.from({ length: rows }, () => Array<string | null>(cols).fill(null));
  for (const [k, cell] of cells) {
    const r = Math.floor(k / (4 * K));
    const c = k - r * 4 * K;
    grid[r - box.r0][c - box.c0] = cell.ch;
  }
  const out: Placed[] = best.map((m) => ({ word: entries[m.i].word, clue: entries[m.i].clue, row: m.row - box.r0, col: m.col - box.c0, dir: m.dir, num: 0 }));
  number(out);
  const placedSet = new Set(best.map((m) => m.i));
  const skipped = [...rejected, ...entries.filter((_, i) => !placedSet.has(i))];
  return { rows, cols, grid, placed: out, skipped };
}

/** Standard numbering: scan rows top to bottom, left to right; each cell that starts a word gets the next number. */
export function number(placed: Placed[]) {
  const starts = [...new Set(placed.map((p) => p.row * 1000 + p.col))].sort((a, b) => a - b);
  const num = new Map(starts.map((s, i) => [s, i + 1]));
  for (const p of placed) p.num = num.get(p.row * 1000 + p.col)!;
  placed.sort((a, b) => (a.dir === b.dir ? a.num - b.num : a.dir === "across" ? -1 : 1));
}

/** Reads a placed word back out of the grid (tests and answer key). */
export const readWord = (g: (string | null)[][], p: Placed) => Array.from(p.word, (_, k) => g[p.row + (p.dir === "down" ? k : 0)][p.col + (p.dir === "across" ? k : 0)]).join("");

/** Letter page, 0.45in margins: 10.1in of height. The grid shrinks so it and `reserveIn` inches of clues share one page. */
export function printCell(cw: Crossword, reserveIn: number) {
  return Math.max(0.2, Math.min(0.42, 7.2 / Math.max(cw.cols, 1), (10.1 - 0.75 - reserveIn) / Math.max(cw.rows, 1)));
}
/** Height of the two clue columns (11.5px type, ~46 characters a line) plus the word bank. */
export function clueInches(cw: Crossword, bank: boolean) {
  const col = (d: Dir) => cw.placed.filter((p) => p.dir === d).reduce((h, p) => h + Math.ceil(((p.clue || "______________").length + 8) / 46), 0);
  return 0.45 + Math.max(col("across"), col("down")) * 0.205 + (bank ? 0.2 + Math.ceil(cw.placed.reduce((n, p) => n + p.word.length + 3, 0) / 90) * 0.2 : 0);
}

const area = (cw: Crossword) => cw.rows * cw.cols;

/** Tries a few sub-seeds and keeps the layout that fits the most words, then the most compact one. */
export function buildCrossword(input: Entry[], seed: number): Crossword {
  let best: Crossword | null = null;
  for (let k = 0; k < 6; k++) {
    const cw = generateCrossword(input, { seed: seed * 6 + k, maxSize: MAX_LEN });
    if (!best || cw.placed.length > best.placed.length || (cw.placed.length === best.placed.length && area(cw) < area(best))) best = cw;
    if (!cw.skipped.length && k >= 2) break;
  }
  return best!;
}

/** Cell number at the start of a word, keyed r*1000+c. */
export const cellNumbers = (cw: Crossword) => new Map(cw.placed.map((p) => [p.row * 1000 + p.col, p.num]));

/** The words that pass through a cell (for highlighting and moving between clues). */
export function wordsAt(cw: Crossword, r: number, c: number): Placed[] {
  return cw.placed.filter((p) => (p.dir === "across" ? p.row === r && c >= p.col && c < p.col + p.word.length : p.col === c && r >= p.row && r < p.row + p.word.length));
}
export const cellsOf = (p: Placed) => Array.from(p.word, (_, k) => [p.row + (p.dir === "down" ? k : 0), p.col + (p.dir === "across" ? k : 0)] as const);

/** Letters a solver typed, checked against the grid: counts and the wrong cells. */
export function checkAnswers(cw: Crossword, typed: Record<string, string>) {
  let filled = 0, total = 0;
  const wrong: string[] = [];
  for (let r = 0; r < cw.rows; r++)
    for (let c = 0; c < cw.cols; c++) {
      const ch = cw.grid[r][c];
      if (!ch) continue;
      total++;
      const t = (typed[`${r},${c}`] ?? "").toUpperCase();
      if (t) { filled++; if (t !== ch) wrong.push(`${r},${c}`); }
    }
  return { filled, total, wrong, solved: filled === total && !wrong.length };
}

// ---------- Share links: #c=<payload>. Puzzle = title + entries + seed; the layout is rebuilt from the seed. ----------
export type SharedPuzzle = { title: string; entries: Entry[]; seed: number };

const toB64 = (bytes: Uint8Array) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const fromB64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

/** URL-safe without "_" (chat apps italicise it) and always ends in a letter, so trailing punctuation never gets cut. */
export function encodePuzzle(p: SharedPuzzle): string {
  const body = JSON.stringify([p.title.slice(0, TITLE_MAX), p.seed >>> 0, p.entries.slice(0, MAX_WORDS).map((e) => (e.clue ? [e.word, e.clue.slice(0, CLUE_MAX)] : [e.word]))]);
  return "1" + toB64(new TextEncoder().encode(body)).replace(/\+/g, "-").replace(/\//g, ".").replace(/=+$/, "") + "z";
}

export function decodePuzzle(raw: string): SharedPuzzle | null {
  if (!raw || raw.length > 12000 || raw[0] !== "1" || !raw.endsWith("z")) return null;
  const b64 = raw.slice(1, -1).replace(/-/g, "+").replace(/\./g, "/");
  if (!/^[A-Za-z0-9+/]+$/.test(b64)) return null;
  try {
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(fromB64(b64 + "=".repeat((4 - (b64.length % 4)) % 4))));
    if (!Array.isArray(data) || data.length !== 3) return null;
    const [title, seed, list] = data;
    if (typeof title !== "string" || !Number.isInteger(seed) || seed < 0 || !Array.isArray(list) || list.length > MAX_WORDS) return null;
    const entries: Entry[] = [];
    for (const e of list) {
      if (!Array.isArray(e) || typeof e[0] !== "string" || (e[1] !== undefined && typeof e[1] !== "string")) return null;
      entries.push({ word: e[0].slice(0, 40), clue: (e[1] ?? "").slice(0, CLUE_MAX) });
    }
    const usable = cleanEntries(entries, MAX_LEN).entries.length;
    if (usable < MIN_WORDS) return null;
    return { title: title.slice(0, TITLE_MAX), seed, entries };
  } catch {
    return null;
  }
}
