// Book bracket: one favorite book a month, then twelve become six, three, one.
// Everything stays in the browser. A share link carries the picks after "#", so they never reach a server.

export interface Book { id?: string; title: string; author?: string; image?: string }
export interface Bracket {
  year: number;
  name: string;
  /** January to December. */
  months: (Book | null)[];
  /** Winning side of each match: 0 or 1 (0, 1 or 2 in the final). */
  r1: (number | null)[];
  r2: (number | null)[];
  final: number | null;
}
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const TITLE_MAX = 80;
export const NAME_MAX = 24;

export const emptyBracket = (year: number, name = ""): Bracket => ({ year, name, months: Array(12).fill(null), r1: Array(6).fill(null), r2: Array(3).fill(null), final: null });
/** In January people are still settling last year. */
export const defaultYear = (now: Date) => (now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear());
export const bookCount = (b: Bracket) => b.months.filter(Boolean).length;
/** Months that have started: nobody has a favorite for November in March. */
export const monthsOpen = (year: number, now: Date) => (year < now.getFullYear() ? 12 : year > now.getFullYear() ? 0 : now.getMonth() + 1);

/** The month index that won each match, or null. */
export function winners(b: Bracket) {
  const w1 = b.r1.map((side, i) => (side === null || !b.months[i * 2 + side] ? null : i * 2 + side));
  const w2 = b.r2.map((side, i) => (side === null ? null : w1[i * 2 + side]));
  return { w1, w2, champion: b.final === null ? null : w2[b.final] };
}
/** The two (or three, in the final) months that meet in a match. */
export function contenders(b: Bracket, round: 1 | 2 | 3, match: number): (number | null)[] {
  const { w1, w2 } = winners(b);
  if (round === 1) return [match * 2, match * 2 + 1].map((m) => (b.months[m] ? m : null));
  if (round === 2) return [w1[match * 2], w1[match * 2 + 1]];
  return w2;
}
/** Changing a result upstream wipes the results that depended on it. */
export function pick(b: Bracket, round: 1 | 2 | 3, match: number, side: number): Bracket {
  if (contenders(b, round, match)[side] == null) return b;
  const next: Bracket = { ...b, r1: b.r1.slice(), r2: b.r2.slice() };
  if (round === 3) { next.final = side; return next; }
  if (round === 1) {
    if (b.r1[match] === side) return b;
    next.r1[match] = side;
    return clearAfter(next, match);
  }
  if (b.r2[match] === side) return b;
  next.r2[match] = side;
  if (next.final === match) next.final = null;
  return next;
}
function clearAfter(b: Bracket, match: number): Bracket {
  const up = match >> 1;
  if (b.r2[up] === match % 2) { b.r2[up] = null; if (b.final === up) b.final = null; }
  return b;
}
export function setBook(b: Bracket, month: number, book: Book | null): Bracket {
  const next: Bracket = { ...b, months: b.months.slice(), r1: b.r1.slice(), r2: b.r2.slice() };
  next.months[month] = book;
  const match = month >> 1;
  if (next.r1[match] === month % 2) { next.r1[match] = null; clearAfter(next, match); }
  return next;
}
/** Where the next book goes: the first empty month after this one, then any earlier gap. */
export function nextEmpty(b: Bracket, after: number, open: number): number | null {
  for (let i = 1; i <= 12; i++) { const m = (after + i) % 12; if (m < open && !b.months[m]) return m; }
  return null;
}
/** Matches that can be decided now but aren't. */
export function openMatches(b: Bracket): number {
  let n = 0;
  for (const [round, count] of [[1, 6], [2, 3], [3, 1]] as const) for (let i = 0; i < count; i++) {
    const here = contenders(b, round, i).filter((m) => m !== null).length;
    const done = round === 1 ? b.r1[i] : round === 2 ? b.r2[i] : b.final;
    const need = round === 3 ? 3 : 2;
    if (here === need && done === null) n++;
  }
  return n;
}

const clean = (s: unknown, max: number) => (typeof s === "string" ? Array.from(s.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim()).slice(0, max).join("") : "");
export const cleanBook = (title: string, author?: string): Book | null => {
  const t = clean(title, TITLE_MAX), a = clean(author, 60);
  return t ? { title: t, ...(a ? { author: a } : {}) } : null;
};
const esc = (s: string) => encodeURIComponent(s).replace(/[-.!'()*~_]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
const side = (v: number | null) => (v === null ? "x" : String(v));

/** 2026-Maya-77056381.x.tA%20typed%20book-0x1xxx-xxx-x : ids stand for Wikipedia pages, "t" starts a typed title.
 *  Only letters, digits, dots and dashes, so chat apps don't cut the link short or turn it into italics. */
export function encodeBracket(b: Bracket): string {
  const books = b.months.map((m) => (!m ? "x" : m.id && /^\d{1,12}$/.test(m.id) ? m.id : "t" + esc(clean(m.title, TITLE_MAX)))).join(".");
  return [b.year, esc(clean(b.name, NAME_MAX)), books, b.r1.map(side).join(""), b.r2.map(side).join(""), side(b.final)].join("-");
}
export function decodeBracket(text: string): Bracket | null {
  try {
    if (text.length > 6000) return null;
    const parts = text.split("-");
    const year = Number(parts[0]);
    if (parts.length !== 6 || !Number.isInteger(year) || year < 2020 || year > 2100) return null;
    const books = parts[2].split(".");
    if (books.length !== 12 || !/^[01x]{6}$/.test(parts[3]) || !/^[01x]{3}$/.test(parts[4]) || !/^[012x]$/.test(parts[5])) return null;
    const sides = (s: string) => [...s].map((c) => (c === "x" ? null : Number(c)));
    const b: Bracket = {
      year, name: clean(decodeURIComponent(parts[1]), NAME_MAX),
      months: books.map((t) => (/^\d{1,12}$/.test(t) ? { id: t, title: "" } : t.startsWith("t") ? cleanBook(decodeURIComponent(t.slice(1))) : null)),
      r1: sides(parts[3]), r2: sides(parts[4]), final: sides(parts[5])[0],
    };
    return bookCount(b) ? b : null;
  } catch { return null; }
}
/** A bracket read back from this browser's storage; anything odd is dropped. */
export function reviveBracket(value: unknown, year: number): Bracket {
  const out = emptyBracket(year), v = value as Partial<Bracket> | null;
  if (!v || typeof v !== "object" || !Array.isArray(v.months)) return out;
  out.name = clean(v.name, NAME_MAX);
  out.months = out.months.map((_, i) => {
    const m = v.months![i], b = m && cleanBook(m.title, m.author);
    if (!b || !m) return null;
    if (typeof m.id === "string" && /^\d{1,12}$/.test(m.id)) b.id = m.id;
    if (typeof m.image === "string" && m.image.startsWith("https://")) b.image = m.image;
    return b;
  });
  const ok = (x: unknown, max: number) => (Number.isInteger(x) && (x as number) >= 0 && (x as number) <= max ? (x as number) : null);
  out.r1 = out.r1.map((_, i) => ok(v.r1?.[i], 1)); out.r2 = out.r2.map((_, i) => ok(v.r2?.[i], 1)); out.final = ok(v.final, 2);
  return out;
}
/** Wikipedia describes books as "2024 novel by Percival Everett". Keep the author. */
export const authorFrom = (description?: string) => /\bby (.+)$/.exec(description ?? "")?.[1]?.slice(0, 60);
/** The month a friend is asked about: the owner's latest filled one. */
export const askMonth = (b: Bracket) => { const { champion } = winners(b); return champion ?? b.months.reduce((last, m, i) => (m ? i : last), 0); };

const COVERS = [["#7a1f3d", "#ffd7a8"], ["#12456b", "#ffe9b8"], ["#245a3c", "#f6e7c1"], ["#5a2a78", "#ffd3ec"], ["#8a3b12", "#ffeccc"], ["#1d3140", "#9fe0d3"], ["#a8322d", "#ffe4d6"], ["#33405e", "#ffd76a"]];
/** Two colors for a book without a picture, always the same for the same title. */
export function coverColors(title: string): [string, string] {
  let h = 0;
  for (const c of title) h = (h * 31 + c.codePointAt(0)!) >>> 0;
  return COVERS[h % COVERS.length] as [string, string];
}

export const POSTER = { w: 1080, h: 1920 };
/** Cover rectangles for the poster: twelve at the bottom grow into one at the top. */
export function posterLayout() {
  const row = (n: number, w: number, y: number, margin: number) => {
    const step = (POSTER.w - margin * 2) / n;
    return Array.from({ length: n }, (_, i) => ({ x: Math.round(margin + step * (i + 0.5) - w / 2), y, w, h: Math.round(w * 1.5) }));
  };
  return { top: { x: 375, y: 330, w: 330, h: 495 }, three: row(3, 186, 935, 60), six: row(6, 132, 1290, 40), twelve: row(12, 76, 1580, 34) };
}
