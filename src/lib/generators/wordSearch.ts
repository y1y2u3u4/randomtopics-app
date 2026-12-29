// /word-search-maker: grid layout, filler letters, answer key and share links. Pure and deterministic for a
// seed, so the browser, the share link and scripts/word-search-maker-regression.mjs all agree.
import { cleanEntries, parseEntries, rng, type Entry } from "./crossword";

export { parseEntries };
export type { Entry };

export const MIN_WORDS = 2;
export const MAX_WORDS = 30;
export const MIN_SIZE = 8;
export const MAX_SIZE = 20;
export const TITLE_MAX = 60;
export const HINT_MAX = 100;

/** easy: → ↓ · medium: + diagonals going down · hard: all 8 directions, so words can read backwards. */
export type Level = "easy" | "medium" | "hard";
export type Shape = "square" | "circle" | "heart";
export const LEVELS: Level[] = ["easy", "medium", "hard"];
export const SHAPES: Shape[] = ["square", "circle", "heart"];
const DIRS: Record<Level, [number, number][]> = {
  easy: [[0, 1], [1, 0]],
  medium: [[0, 1], [1, 0], [1, 1], [-1, 1]],
  hard: [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]],
};

export type Options = { level: Level; shape: Shape; size: number | null };
export type Placed = { word: string; hint: string; row: number; col: number; dr: number; dc: number };
export type WordSearch = { size: number; grid: (string | null)[][]; placed: Placed[]; skipped: Entry[]; level: Level; shape: Shape };

export const cleanWords = (entries: Entry[]) => cleanEntries(entries, MAX_SIZE).entries.slice(0, MAX_WORDS).map((e) => ({ word: e.word, clue: e.clue.slice(0, HINT_MAX) }));

/** Which squares of an n×n box belong to the shape. */
export function shapeMask(shape: Shape, n: number): boolean[][] {
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => {
    const x = (c + 0.5) / n * 2 - 1, y = (r + 0.5) / n * 2 - 1; // -1..1, y grows downward
    if (shape === "circle") return x * x + y * y <= 1.02;
    if (shape === "heart") { const X = x * 1.18, Y = -y * 1.2 + 0.28; const a = X * X + Y * Y - 1; return a * a * a - X * X * Y * Y * Y <= 0.02; }
    return true;
  }));
}

/** Squares the shape needs: enough room for the letters plus filler, and the longest word. */
export function autoSize(entries: Entry[], shape: Shape) {
  const letters = entries.reduce((s, e) => s + e.word.length, 0);
  const longest = entries.reduce((m, e) => Math.max(m, e.word.length), 0);
  const fill = shape === "square" ? 1 : shape === "circle" ? 0.78 : 0.62;
  const n = Math.max(MIN_SIZE, Math.ceil(Math.sqrt(letters * 2.1 / fill)), longest + (shape === "square" ? 0 : 2));
  return Math.min(MAX_SIZE, n);
}

function tryLayout(entries: Entry[], o: Options, n: number, rand: () => number): WordSearch {
  const mask = shapeMask(o.shape, n);
  const grid: (string | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));
  const dirs = DIRS[o.level];
  const placed: Placed[] = [];
  const skipped: Entry[] = [];
  const order = [...entries].map((e) => ({ e, j: rand() })).sort((a, b) => b.e.word.length - a.e.word.length || a.j - b.j).map((x) => x.e);
  // In medium and hard, push some words onto the harder directions so the level is real.
  const pickDirs = (i: number) => {
    const d = [...dirs].sort(() => rand() - 0.5);
    if (o.level === "easy") return d;
    const hard = d.filter(([dr, dc]) => dr !== 0 && dc !== 0 || (o.level === "hard" && (dr < 0 || dc < 0)));
    return i % 2 === 0 ? [...hard, ...d.filter((x) => !hard.includes(x))] : d;
  };
  order.forEach((e, i) => {
    const w = e.word;
    let best: { r: number; c: number; dr: number; dc: number; score: number } | null = null;
    for (const [dr, dc] of pickDirs(i)) {
      for (let t = 0; t < 60; t++) {
        const r = Math.floor(rand() * n), c = Math.floor(rand() * n);
        const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
        if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
        let ok = true, overlap = 0;
        for (let k = 0; k < w.length; k++) {
          const rr = r + dr * k, cc = c + dc * k;
          if (!mask[rr][cc] || (grid[rr][cc] && grid[rr][cc] !== w[k])) { ok = false; break; }
          if (grid[rr][cc]) overlap++;
        }
        if (!ok || overlap === w.length) continue;
        const score = overlap * 2 + rand();
        if (!best || score > best.score) best = { r, c, dr, dc, score };
        if (overlap === 0 && rand() < 0.35) break;
      }
      if (best) break;
    }
    if (!best) { skipped.push(e); return; }
    for (let k = 0; k < w.length; k++) grid[best.r + best.dr * k][best.c + best.dc * k] = w[k];
    placed.push({ word: w, hint: e.clue, row: best.r, col: best.c, dr: best.dr, dc: best.dc });
  });
  return { size: n, grid, placed, skipped, level: o.level, shape: o.shape };
}

/** Every way a word reads in the grid (all 8 directions), as start cells + direction. */
export function findAll(grid: (string | null)[][], word: string) {
  const n = grid.length, hits: { row: number; col: number; dr: number; dc: number }[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (grid[r][c] !== word[0]) continue;
    for (const [dr, dc] of DIRS.hard) {
      let k = 1;
      while (k < word.length && grid[r + dr * k]?.[c + dc * k] === word[k]) k++;
      if (k === word.length) hits.push({ row: r, col: c, dr, dc });
    }
  }
  // A palindrome reads the same both ways along one line: count that once.
  return word.length > 1 && word === [...word].reverse().join("") ? hits.filter((h) => h.dr > 0 || (h.dr === 0 && h.dc > 0)) : hits;
}

const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Fill blank squares with letters that look like the puzzle's own (harder to spot), re-rolling any square that
 * accidentally spells a second copy of a word, so every word is in the grid exactly once. */
function fill(ws: WordSearch, rand: () => number) {
  const mask = shapeMask(ws.shape, ws.size);
  const pool = ws.placed.map((p) => p.word).join("") + ALPHA + ALPHA;
  const blanks: [number, number][] = [];
  for (let r = 0; r < ws.size; r++) for (let c = 0; c < ws.size; c++) if (mask[r][c] && !ws.grid[r][c]) blanks.push([r, c]);
  const g = ws.grid.map((row) => [...row]);
  for (const [r, c] of blanks) g[r][c] = pool[Math.floor(rand() * pool.length)];
  for (let round = 0; round < 40; round++) {
    const bad = new Set<string>();
    for (const p of ws.placed) {
      const hits = findAll(g, p.word);
      if (hits.length <= 1) continue;
      for (const h of hits) {
        if (h.row === p.row && h.col === p.col && h.dr === p.dr && h.dc === p.dc) continue;
        for (let k = 0; k < p.word.length; k++) bad.add(`${h.row + h.dr * k},${h.col + h.dc * k}`);
      }
    }
    if (!bad.size) break;
    for (const [r, c] of blanks) if (bad.has(`${r},${c}`)) g[r][c] = ALPHA[Math.floor(rand() * 26)];
  }
  return g;
}

/** Words that read more than once (ignoring a word that is part of a longer word in the list). */
export function duplicates(grid: (string | null)[][], placed: Placed[]) {
  return placed.filter((p) => {
    const inside = placed.some((q) => q !== p && (q.word.includes(p.word) || [...q.word].reverse().join("").includes(p.word)));
    return !inside && findAll(grid, p.word).length > 1;
  }).length;
}

/** Answer grid (words only) and the full puzzle grid (with filler). Tries a few layouts and keeps the first where
 * every word fits and reads exactly once; crossings of two words can spell a third, which filler can't fix. */
export function buildWordSearch(input: Entry[], seed: number, o: Options): WordSearch & { answer: (string | null)[][] } {
  const entries = cleanWords(input);
  const rand = rng(seed);
  let n = o.size ?? autoSize(entries, o.shape);
  let best: (WordSearch & { answer: (string | null)[][]; bad: number }) | null = null;
  for (let attempt = 0; attempt < 16; attempt++) {
    const ws = tryLayout(entries, o, n, rand);
    const grid = fill(ws, rand);
    const cand = { ...ws, answer: ws.grid, grid, bad: duplicates(grid, ws.placed) };
    if (!best || cand.skipped.length < best.skipped.length || (cand.skipped.length === best.skipped.length && cand.bad < best.bad)) best = cand;
    if (!best.skipped.length && !best.bad) break;
    if (o.size === null && cand.skipped.length && attempt % 3 === 2 && n < MAX_SIZE) n++;
  }
  const { bad: _bad, ...out } = best!;
  void _bad;
  return out;
}

export const cellsOf = (p: { word: string; row: number; col: number; dr: number; dc: number }) =>
  Array.from(p.word, (_, k) => [p.row + p.dr * k, p.col + p.dc * k] as const);

/** The solver drags from one square to another: which placed word (either end first) is that? */
export function matchSelection(ws: WordSearch, a: [number, number], b: [number, number]): Placed | null {
  for (const p of ws.placed) {
    const cells = cellsOf(p), s = cells[0], e = cells[cells.length - 1];
    if ((s[0] === a[0] && s[1] === a[1] && e[0] === b[0] && e[1] === b[1]) || (s[0] === b[0] && s[1] === b[1] && e[0] === a[0] && e[1] === a[1])) return p;
  }
  return null;
}

/** Squares on a straight line (row, column or 45°) from a to b, or null if it's not a straight line. */
export function lineCells(a: [number, number], b: [number, number]): [number, number][] | null {
  const dr = b[0] - a[0], dc = b[1] - a[1];
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  const len = Math.max(Math.abs(dr), Math.abs(dc));
  return Array.from({ length: len + 1 }, (_, k) => [a[0] + Math.sign(dr) * k, a[1] + Math.sign(dc) * k] as [number, number]);
}

/** Letter size on paper: the grid gets the page width and what's left of the height after the word list. */
export function printCell(ws: WordSearch, reserveIn: number, large: boolean) {
  const byWidth = 7.4 / ws.size, byHeight = (9.35 - reserveIn) / ws.size;
  return Math.min(byWidth, byHeight, large ? 0.62 : 0.5);
}
export function listInches(ws: WordSearch, large: boolean, hints: boolean) {
  const cols = hints ? 2 : large ? 3 : 4, line = large ? 0.24 : 0.19;
  return 0.35 + Math.ceil(ws.placed.length / cols) * line;
}

export type SharedSearch = { title: string; entries: Entry[]; seed: number; opts: Options };
const toB64 = (bytes: Uint8Array) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const fromB64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

/** URL-safe (no "_" so chat apps don't italicise it), ends in a letter so trailing punctuation isn't swallowed. */
export function encodeSearch(p: SharedSearch): string {
  const o = p.opts;
  const body = JSON.stringify([p.title.slice(0, TITLE_MAX), p.seed >>> 0, LEVELS.indexOf(o.level), SHAPES.indexOf(o.shape), o.size ?? 0, p.entries.slice(0, MAX_WORDS).map((e) => (e.clue ? [e.word, e.clue.slice(0, HINT_MAX)] : [e.word]))]);
  return "1" + toB64(new TextEncoder().encode(body)).replace(/\+/g, "-").replace(/\//g, ".").replace(/=+$/, "") + "z";
}

export function decodeSearch(raw: string): SharedSearch | null {
  if (!raw || raw.length > 10000 || raw[0] !== "1" || !raw.endsWith("z")) return null;
  const b64 = raw.slice(1, -1).replace(/-/g, "+").replace(/\./g, "/");
  if (!/^[A-Za-z0-9+/]+$/.test(b64)) return null;
  try {
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(fromB64(b64 + "=".repeat((4 - (b64.length % 4)) % 4))));
    if (!Array.isArray(data) || data.length !== 6) return null;
    const [title, seed, lv, sh, size, list] = data;
    if (typeof title !== "string" || !Number.isInteger(seed) || seed < 0 || !LEVELS[lv] || !SHAPES[sh]) return null;
    if (!Number.isInteger(size) || (size !== 0 && (size < MIN_SIZE || size > MAX_SIZE)) || !Array.isArray(list) || list.length > MAX_WORDS) return null;
    const entries: Entry[] = [];
    for (const e of list) {
      if (!Array.isArray(e) || typeof e[0] !== "string" || (e[1] !== undefined && typeof e[1] !== "string")) return null;
      entries.push({ word: e[0].slice(0, 40), clue: (e[1] ?? "").slice(0, HINT_MAX) });
    }
    if (cleanWords(entries).length < MIN_WORDS) return null;
    return { title: title.slice(0, TITLE_MAX), seed, entries, opts: { level: LEVELS[lv], shape: SHAPES[sh], size: size || null } };
  } catch { return null; }
}
