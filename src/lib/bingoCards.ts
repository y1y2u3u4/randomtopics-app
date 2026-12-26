export type Mode = "words" | "numbers" | "blank";
type Cell = { text: string; free?: boolean };
export interface Card { id: number; cells: Cell[] }

export const LETTERS = ["B", "I", "N", "G", "O"];
function shuffle<T>(list: readonly T[], int: (n: number) => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function buildCards(mode: Mode, size: number, free: boolean, words: string[], count: number, int: (n: number) => number): Card[] {
  const center = size % 2 === 1 && free ? Math.floor((size * size) / 2) : -1;
  const seen = new Set<string>();
  const cards: Card[] = [];
  for (let id = 1; id <= count; id++) {
    let cells: Cell[] = [];
    for (let attempt = 0; attempt < 40; attempt++) {
      if (mode === "numbers") {
        // US 75-ball: each column draws 5 numbers from its own range of 15.
        const cols = LETTERS.map((_, c) => shuffle(Array.from({ length: 15 }, (_, i) => c * 15 + i + 1), int).slice(0, 5));
        cells = Array.from({ length: 25 }, (_, i) => ({ text: String(cols[i % 5][Math.floor(i / 5)]) }));
      } else if (mode === "blank") {
        cells = Array.from({ length: size * size }, () => ({ text: "" }));
      } else {
        const need = size * size - (center >= 0 ? 1 : 0);
        const pool = shuffle(words, int);
        // Short lists repeat rather than leaving gaps; the panel warns about it.
        const picked = Array.from({ length: need }, (_, i) => pool[i % Math.max(pool.length, 1)] ?? "");
        cells = picked.map((text) => ({ text }));
        if (center >= 0) cells.splice(center, 0, { text: "" });
      }
      if (center >= 0) cells[center] = { text: "FREE", free: true };
      const key = cells.map((c) => c.text).join("|");
      if (mode === "blank" || !seen.has(key)) { seen.add(key); break; }
    }
    cards.push({ id, cells });
  }
  return cards;
}

export function winningLine(marked: Set<number>, size: number) {
  const lines: number[][] = [];
  for (let r = 0; r < size; r++) lines.push(Array.from({ length: size }, (_, c) => r * size + c));
  for (let c = 0; c < size; c++) lines.push(Array.from({ length: size }, (_, r) => r * size + c));
  lines.push(Array.from({ length: size }, (_, i) => i * size + i), Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
  return lines.find((l) => l.every((i) => marked.has(i))) ?? null;
}
