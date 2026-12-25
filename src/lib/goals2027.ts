import { goals } from "@/data/goals2027";

export const themes = {
  "Midnight Gold": ["#100f18", "#ffda88", "#fff7df", "#221f2b", "Georgia, serif"],
  Confetti: ["#4422a4", "#ffde47", "#281855", "#fff4fc", "Arial, sans-serif"],
  "Minimal Paper": ["#fff8e7", "#763f2e", "#36291e", "#fffdf6", "Georgia, serif"],
  "Y2K Pastel": ["#f5caff", "#5930bc", "#352369", "#c9f9ff", "Trebuchet MS, sans-serif"],
};
export type Category = keyof typeof goals | "Mix";
export type Cell = { text: string; done: boolean };
export type Card = { size: number; theme: keyof typeof themes; cells: Cell[] };
export const idPattern = /^[a-f0-9]{32}$/;
export const keyPattern = /^[a-f0-9]{48}$/;
export function blank(size = 5, theme: Card["theme"] = "Midnight Gold"): Card {
  return {
    size,
    theme,
    cells: Array.from({ length: size ** 2 }, (_, i) =>
      i === (size ** 2 - 1) / 2 ? { text: "FREE", done: true } : { text: "", done: false },
    ),
  };
}
export function parseCard(value: unknown): Card | null {
  if (!value || typeof value !== "object") return null;
  const { size, theme, cells } = value as Card;
  if (
    ![3, 4, 5].includes(size) ||
    typeof theme !== "string" ||
    !Object.hasOwn(themes, theme) ||
    !Array.isArray(cells) ||
    cells.length !== size ** 2
  )
    return null;
  if (
    !cells.every(
      (c) =>
        c &&
        typeof c.text === "string" &&
        c.text.length <= 80 &&
        !/[\r\n]/.test(c.text) &&
        !c.text.includes("\0") &&
        typeof c.done === "boolean" &&
        (!c.done || c.text.trim()),
    )
  )
    return null;
  return { size, theme, cells: cells.map(({ text, done }) => ({ text, done })) };
}
export function lines({ size: n, cells }: Card) {
  const indexes = Array.from({ length: n }, (_, i) => i);
  return [
    ...indexes.map((r) => indexes.map((c) => r * n + c)),
    ...indexes.map((c) => indexes.map((r) => r * n + c)),
    indexes.map((i) => i * n + i),
    indexes.map((i) => (i + 1) * (n - 1)),
  ].filter((line) => line.every((i) => cells[i].done));
}
export function fill(card: Card, category: Category, index?: number): Card {
  const used = new Set(card.cells.map((c) => c.text));
  const pool = (category === "Mix" ? Object.values(goals).flat() : goals[category]).filter((t) =>
    index === undefined ? t !== card.cells[(card.cells.length - 1) / 2]?.text : !used.has(t),
  );
  return {
    ...card,
    cells: card.cells.map((cell, i) => {
      if (index === undefined ? i === (card.cells.length - 1) / 2 : i !== index) return cell;
      return { text: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], done: false };
    }),
  };
}
