import type { BingoStyle } from "@/data/bingoThemes";
import { LETTERS, type Card } from "@/lib/bingoCards";

export const STYLES: Record<BingoStyle, { label: string; head: string; headText: string; border: string; free: string; accent: string }> = {
  valentine: { label: "Valentine", head: "#a51949", headText: "#ffffff", border: "#92143e", free: "#bc2355", accent: "#ffe3ec" },
  christmas: { label: "Christmas", head: "#B3263A", headText: "#FFF7EC", border: "#1E5B3A", free: "#1E5B3A", accent: "#F4E3C3" },
  winter: { label: "Winter blue", head: "#2B5E9C", headText: "#FFFFFF", border: "#2B5E9C", free: "#7FA8D9", accent: "#E6F0FA" },
  classic: { label: "Classic", head: "#5B4BC4", headText: "#FFFFFF", border: "#5B4BC4", free: "#E8A33D", accent: "#EFEBFF" },
  ink: { label: "Ink saver", head: "#FFFFFF", headText: "#111111", border: "#111111", free: "#FFFFFF", accent: "#FFFFFF" },
};

function textSize(text: string, size: number, print: number) {
  const base = print ? { 3: 22, 4: 16, 5: 12 }[size]! * print : { 3: 18, 4: 14, 5: 12 }[size]!;
  const len = text.length;
  // Shrink long single words (e.g. "Gingerbread") so they never break mid-word.
  const longest = Math.max(0, ...text.split(/\s+/).map((w) => w.length));
  const room = print ? 7.5 : 8.5;
  const fit = longest > room ? room / longest : 1;
  return (len > 22 ? base * 0.68 : len > 14 ? base * 0.8 : len > 8 ? base * 0.9 : /^\d+$/.test(text) ? base * 1.5 : base) * fit;
}

interface CardProps { card: Card; size: number; title: string; header: boolean; style: BingoStyle; print?: number; marked?: Set<number>; onMark?: (i: number) => void; win?: number[] | null; path?: string; code?: string }
export function BingoCard({ card, size, title, header, style, print, marked, onMark, win, code, path = "/bingo-card-generator" }: CardProps) {
  const s = STYLES[style];
  const letters = size === 5 && header;
  return (
    <div className="bingo-card" style={{ border: `3px solid ${s.border}`, background: "#fff", color: "#1d2230", borderRadius: print ? 10 : 14, overflow: "hidden", fontFamily: "'Avenir Next', 'Helvetica Neue', Arial, sans-serif" }}>
      <div style={{ background: s.head, color: s.headText, textAlign: "center", padding: print ? "10px 8px 6px" : "8px 6px 4px", borderBottom: style === "ink" ? `2px solid ${s.border}` : undefined }}>
        <div style={{ fontWeight: 800, fontSize: print ? 26 * print : 17, lineHeight: 1.15, letterSpacing: ".01em" }}>{title || "Bingo"}</div>
        {letters && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", fontWeight: 900, fontSize: print ? 28 * print : 22, lineHeight: 1.2, marginTop: 2 }}>
            {LETTERS.map((l) => <span key={l}>{l}</span>)}
          </div>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {card.cells.map((cell, i) => {
          const on = marked?.has(i);
          const inWin = win?.includes(i);
          return (
            <button
              key={i}
              type="button"
              tabIndex={print || !onMark ? -1 : 0}
              aria-pressed={onMark ? !!on : undefined}
              onClick={onMark ? () => onMark(i) : undefined}
              style={{
                minHeight: onMark ? 44 : undefined, aspectRatio: "1 / 1", minWidth: 0, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
                padding: print ? 6 : 3, fontSize: path === "/super-bowl-bingo" ? (print ? 16 : 11) : textSize(cell.text, size, print ?? 0), fontWeight: cell.free ? 900 : 650, lineHeight: 1.12, overflowWrap: "break-word",
                borderRight: (i + 1) % size ? `1.5px solid ${s.border}` : "none", borderBottom: i < size * (size - 1) ? `1.5px solid ${s.border}` : "none",
                background: cell.free ? s.free : inWin ? "#FFF2B8" : "#fff", color: cell.free ? (style === "ink" ? "#111" : "#fff") : "#1d2230",
                cursor: onMark ? "pointer" : "default",
              }}
            >
              {cell.free ? (style === "ink" ? "★ FREE ★" : <span>★<br />FREE</span>) : cell.text}
              {on && !cell.free && <span aria-hidden style={{ position: "absolute", inset: "12%", borderRadius: "50%", background: style === "winter" ? "rgba(43,94,156,.35)" : "rgba(179,38,58,.35)" }} />}
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: print ? 11 : 10, padding: print ? "4px 10px" : "3px 8px", color: "#6b7080", background: s.accent }}>
        <span>Card #{card.id}{code ? ` · Game ${code}` : ""}</span><span>randomtopics.app{path}</span>
      </div>
    </div>
  );
}
