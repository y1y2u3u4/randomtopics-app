"use client";

import { winners, type SquaresBoard } from "@/lib/squares";

const Q_SHORT = ["Q1", "Half", "Q3", "Final"];

/** 10×10 squares board: home team digits across the top, away team digits down the side. */
export default function SquaresGrid({
  board,
  onCell,
  selected = null,
  mine,
  pending = null,
  compact = false,
}: {
  board: SquaresBoard;
  onCell?: (cell: number) => void;
  selected?: number | null;
  /** Lower-cased name of this visitor, to outline their squares. */
  mine?: string;
  pending?: number | null;
  compact?: boolean;
}) {
  const won = new Map<number, string[]>();
  winners(board).forEach((w, i) => {
    if (w.cell === null) return;
    won.set(w.cell, [...(won.get(w.cell) ?? []), Q_SHORT[i]]);
  });
  const digit = (axis: number[] | null, i: number) => (axis ? String(axis[i]) : "?");
  const cellText = compact ? "text-[8px] sm:text-[10px]" : "text-[9px] sm:text-[11px]";

  return (
    <div className="w-full select-none" data-squares-grid>
      <div className="flex items-end gap-1 mb-1 pl-[calc(9.0909%+0.75rem)]">
        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--neon-cyan)] truncate print:text-black">
          {board.home} →
        </span>
      </div>
      <div className="flex gap-1">
        <div className="w-3 flex items-center justify-center">
          <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[var(--neon-pink)] whitespace-nowrap print:text-black">
            {board.away} →
          </span>
        </div>
        <div className="grid flex-1 grid-cols-11 gap-[2px] sm:gap-[3px]" role="grid" aria-label={`${board.title} squares board`}>
          <div className="aspect-square" aria-hidden />
          {Array.from({ length: 10 }, (_, c) => (
            <div
              key={`h${c}`}
              className="aspect-square rounded-md bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] font-mono font-bold flex items-center justify-center text-sm sm:text-lg print:bg-white print:text-black print:border print:border-neutral-500"
            >
              {digit(board.colDigits, c)}
            </div>
          ))}
          {Array.from({ length: 10 }, (_, r) => [
            <div
              key={`a${r}`}
              className="aspect-square rounded-md bg-[var(--neon-pink)]/15 text-[var(--neon-pink)] font-mono font-bold flex items-center justify-center text-sm sm:text-lg print:bg-white print:text-black print:border print:border-neutral-500"
            >
              {digit(board.rowDigits, r)}
            </div>,
            ...Array.from({ length: 10 }, (_, c) => {
              const cell = r * 10 + c;
              const sq = board.squares[cell];
              const quarters = won.get(cell);
              const isMine = !!(sq && mine && sq.n.toLowerCase() === mine);
              const clickable = !!onCell;
              const tone = quarters
                ? "bg-[var(--neon-yellow)]/25 border-[var(--neon-yellow)] text-[var(--text-primary)]"
                : sq
                  ? "bg-[var(--bg-secondary)] border-white/15 text-[var(--text-primary)]"
                  : "bg-transparent border-dashed border-white/15 text-[var(--text-muted)]";
              return (
                <button
                  key={cell}
                  type="button"
                  role="gridcell"
                  disabled={!clickable}
                  onClick={clickable ? () => onCell(cell) : undefined}
                  aria-label={`Square ${r + 1}-${c + 1}: ${sq ? sq.n : "open"}${quarters ? `, wins ${quarters.join(", ")}` : ""}`}
                  className={`relative aspect-square min-w-0 overflow-hidden rounded-md border px-0.5 leading-tight ${cellText} ${tone} ${
                    isMine ? "ring-1 ring-[var(--neon-cyan)]" : ""
                  } ${selected === cell ? "ring-2 ring-white" : ""} ${pending === cell ? "animate-pulse" : ""} ${
                    clickable ? "hover:border-[var(--neon-cyan)]/70 cursor-pointer" : "cursor-default"
                  } print:bg-white print:text-black print:border-neutral-400 print:border-solid print:ring-0`}
                >
                  <span className="block w-full break-words line-clamp-2">{sq ? sq.n : clickable && !board.locked ? "+" : ""}</span>
                  {sq?.paid && (
                    <span className="absolute top-0 right-0.5 text-[8px] text-[var(--neon-green,#4ade80)] print:text-black" aria-hidden>
                      $
                    </span>
                  )}
                  {quarters && (
                    <span className="absolute bottom-0 inset-x-0 text-[7px] sm:text-[9px] font-bold uppercase text-[var(--neon-yellow)] print:text-black">
                      {quarters.join("·")}
                    </span>
                  )}
                </button>
              );
            }),
          ])}
        </div>
      </div>
    </div>
  );
}
