"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/track";
import { copyText } from "@/lib/clipboard";
import {
  BINGO_THEMES,
  DEFAULT_FREE_SPACE,
  GOAL_CATEGORIES,
  INITIAL_2027_CELLS,
  THEME_LIST,
  buildBingoCells,
  buildBlankCells,
  decodeSharedCard,
  detectBingoLines,
  encodeSharedCard,
  findSharedGoals,
  generateEditKey,
  getCenterIndex,
  pickReplacementGoal,
  type BingoSize,
  type BingoTheme,
  type GoalCategoryId,
  type SharedBingoSnapshot,
  type ThemeId,
} from "@/data/bingo2027";

const STORAGE_KEY = "rt-2027-bingo-v1";
const ev = { tool_type: "bingo_2027_card", locale: "en" };

interface SavedState {
  version: 1;
  editKey: string;
  title: string;
  owner: string;
  size: BingoSize;
  theme: ThemeId;
  category: GoalCategoryId | "all";
  cells: string[];
  checked: number[];
  freeText: string;
}

type InteractionMode = "edit" | "check";

interface ConfettiPiece {
  id: number;
  left: number;
  color: string;
  delay: number;
  duration: number;
  rotate: number;
  size: number;
}

function defaultState(): SavedState {
  const center = getCenterIndex(5);
  return {
    version: 1,
    editKey: "",
    title: "My 2027 Bingo",
    owner: "",
    size: 5,
    theme: "cozy-paper",
    category: "all",
    cells: [...INITIAL_2027_CELLS],
    checked: center >= 0 ? [center] : [],
    freeText: DEFAULT_FREE_SPACE,
  };
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  const consumed = lines.join(" ").split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(consumed).join(" ");
  if (remaining) {
    let last = remaining;
    while (last.length > 3 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    lines.push(last === remaining ? last : `${last}…`);
  } else if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function renderCardToPng(opts: {
  title: string;
  owner: string;
  size: BingoSize;
  theme: BingoTheme;
  cells: readonly string[];
  checked: ReadonlySet<number>;
  winningIndices: ReadonlySet<number>;
  isBlank: boolean;
}): string {
  const { title, owner, size, theme, cells, checked, winningIndices, isBlank } = opts;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Outer warm backdrop
  ctx.fillStyle = theme.canvasBg;
  ctx.fillRect(0, 0, W, H);

  // Subtle dot pattern on backdrop
  ctx.fillStyle = theme.dotColor;
  for (let x = 28; x < W; x += 36) {
    for (let y = 28; y < H; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Card frame with tactile offset shadow
  const cardX = 56;
  const cardY = 64;
  const cardW = W - 112;
  const cardH = H - 128;

  ctx.fillStyle = theme.isDark ? "#0B0C1D" : theme.cardBorder;
  roundRect(ctx, cardX + 10, cardY + 12, cardW, cardH, 36);
  ctx.fill();

  ctx.fillStyle = theme.cardBg;
  roundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  // Top badge pill
  const badgeText = isBlank ? "2027 BLANK BINGO TEMPLATE" : "2027 GOAL BINGO";
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  const bw = ctx.measureText(badgeText).width + 44;
  const bx = W / 2 - bw / 2;
  ctx.fillStyle = theme.headerBadgeBg;
  roundRect(ctx, bx, cardY + 38, bw, 46, 23);
  ctx.fill();
  ctx.fillStyle = theme.headerBadgeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, W / 2, cardY + 62);

  // Title
  ctx.fillStyle = theme.cellText;
  ctx.font = "800 56px Georgia, 'Times New Roman', serif";
  ctx.fillText(title.trim() || "My 2027 Bingo", W / 2, cardY + 136);

  // Subtitle / owner / write-in line
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.mutedText;
  if (isBlank) {
    ctx.fillText("Name: ________________________     Year: 2027", W / 2, cardY + 188);
  } else if (owner.trim()) {
    ctx.fillText(`by ${owner.trim()} · ${checked.size}/${size * size} checked`, W / 2, cardY + 188);
  } else {
    ctx.fillText(`${checked.size} of ${size * size} squares checked`, W / 2, cardY + 188);
  }

  // Grid
  const gridPad = 42;
  const gridTop = cardY + 230;
  const gridSize = cardW - gridPad * 2;
  const gap = size === 5 ? 12 : size === 4 ? 14 : 18;
  const cellSize = (gridSize - gap * (size - 1)) / size;
  const center = getCenterIndex(size);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const idx = r * size + c;
      const x = cardX + gridPad + c * (cellSize + gap);
      const y = gridTop + r * (cellSize + gap);
      const isFree = idx === center;
      const isChecked = !isBlank && checked.has(idx);
      const isWin = !isBlank && winningIndices.has(idx);

      ctx.fillStyle = isFree && !isBlank
        ? theme.freeBg
        : isChecked
          ? theme.checkedBg
          : theme.cellBg;
      roundRect(ctx, x, y, cellSize, cellSize, size === 5 ? 16 : 20);
      ctx.fill();

      ctx.lineWidth = isWin ? 5 : 2.5;
      ctx.strokeStyle = isWin
        ? theme.accent
        : isFree && !isBlank
          ? theme.cardBorder
          : theme.cellBorder;
      ctx.stroke();

      // Text
      const text = isBlank ? (isFree ? "FREE SPACE" : "") : cells[idx] ?? "";
      const fontSize = size === 5 ? (isFree ? 22 : 18) : size === 4 ? 22 : 27;
      ctx.font = `${isFree ? "800" : "600"} ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = isFree && !isBlank
        ? theme.freeText
        : isChecked
          ? theme.checkedText
          : theme.cellText;

      const lines = wrapCanvasText(ctx, text, cellSize - 24, size === 5 ? 4 : 5);
      const lineH = fontSize * 1.24;
      const totalH = lines.length * lineH;
      const startY = y + cellSize / 2 - totalH / 2 + lineH / 2;
      lines.forEach((line, li) => {
        ctx.fillText(line, x + cellSize / 2, startY + li * lineH);
      });

      // Corner stamp check mark
      if (isChecked && !isFree) {
        const sx = x + cellSize - 22;
        const sy = y + 22;
        ctx.fillStyle = theme.stampBg;
        ctx.beginPath();
        ctx.arc(sx, sy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = theme.stampText;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy);
        ctx.lineTo(sx - 1.5, sy + 4.5);
        ctx.lineTo(sx + 6, sy - 4.5);
        ctx.stroke();
      }
    }
  }

  // Footer
  ctx.font = "600 20px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.mutedText;
  ctx.fillText("Make yours free at randomtopics.app/2027-bingo-card", W / 2, cardY + cardH - 42);

  return canvas.toDataURL("image/png");
}

function makeConfetti(colors: string[]): ConfettiPiece[] {
  return Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: 4 + ((i * 37) % 92),
    color: colors[i % colors.length],
    delay: (i % 7) * 0.06,
    duration: 1.8 + (i % 5) * 0.28,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + (i % 6) * 45),
    size: 7 + (i % 4) * 2.5,
  }));
}

function CellEditor({
  initialValue,
  idx,
  color,
  onSave,
  onCancel,
}: {
  initialValue: string;
  idx: number;
  color: string;
  onSave?: (idx: number, text: string) => void;
  onCancel?: () => void;
}) {
  const [draft, setDraft] = useState(initialValue);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <textarea
      ref={inputRef}
      value={draft}
      maxLength={90}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onSave?.(idx, draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          onSave?.(idx, draft);
        } else if (e.key === "Escape") {
          onCancel?.();
        }
      }}
      aria-label={`Edit square ${idx + 1}`}
      className="w-full min-w-0 self-stretch resize-none bg-transparent p-1.5 sm:p-2 text-center text-[10px] sm:text-xs font-semibold leading-tight outline-none flex items-center justify-center"
      style={{ color }}
    />
  );
}

function CardSurface({
  title,
  owner,
  size,
  theme,
  cells,
  checkedSet,
  winningIndices,
  isBlank,
  readOnly,
  mode,
  editingIndex,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onToggleCheck,
  onRerollCell,
  compact,
}: {
  title: string;
  owner: string;
  size: BingoSize;
  theme: BingoTheme;
  cells: readonly string[];
  checkedSet: ReadonlySet<number>;
  winningIndices: ReadonlySet<number>;
  isBlank: boolean;
  readOnly?: boolean;
  mode: InteractionMode;
  editingIndex: number | null;
  onStartEdit?: (idx: number) => void;
  onSaveEdit?: (idx: number, text: string) => void;
  onCancelEdit?: () => void;
  onToggleCheck?: (idx: number) => void;
  onRerollCell?: (idx: number) => void;
  compact?: boolean;
}) {
  const center = getCenterIndex(size);
  const gridCols = size === 3 ? "grid-cols-3" : size === 4 ? "grid-cols-4" : "grid-cols-5";

  return (
    <div
      className={`rounded-[26px] border-[3px] transition-all duration-300 ${compact ? "p-3 sm:p-4" : "p-4 sm:p-6"}`}
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.cardBorder,
        boxShadow: compact ? "0 6px 0 " + theme.cardBorder : theme.shadow,
        backgroundImage: theme.paperPattern,
        backgroundSize: "18px 18px",
      }}
    >
      {/* Card Header */}
      <div className="text-center mb-3 sm:mb-4">
        <span
          className="inline-block rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] mb-2"
          style={{ backgroundColor: theme.headerBadgeBg, color: theme.headerBadgeText }}
        >
          {isBlank ? "2027 Blank Bingo Template" : readOnly ? "Friend's 2027 Bingo (View-only)" : "2027 Goal Bingo"}
        </span>
        <h2
          className={`${compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"} font-extrabold tracking-tight leading-tight`}
          style={{ color: theme.cellText, fontFamily: "Georgia, 'Times New Roman', serif" }}
        >
          {title.trim() || "My 2027 Bingo"}
        </h2>
        <p className="text-xs mt-1 font-medium" style={{ color: theme.mutedText }}>
          {isBlank
            ? "Name: ___________________   Date: ________"
            : owner.trim()
              ? `by ${owner.trim()} · ${checkedSet.size}/${size * size} checked`
              : `${checkedSet.size} of ${size * size} squares checked`}
        </p>
      </div>

      {/* Bingo Grid */}
      <div className={`grid auto-rows-fr ${gridCols} ${compact ? "gap-1.5" : "gap-1.5 sm:gap-2.5"}`}>
        {cells.map((cell, idx) => {
          const isFree = idx === center;
          const isChecked = !isBlank && checkedSet.has(idx);
          const isWin = !isBlank && winningIndices.has(idx);
          const isEditing = !readOnly && !isBlank && editingIndex === idx;
          const display = isBlank ? (isFree ? "FREE SPACE" : "") : cell;

          return (
            <div
              key={idx}
              className={`bingo-cell group relative w-full min-w-0 before:content-[''] before:block before:w-0 before:shrink-0 before:pt-[100%] rounded-[8px] sm:rounded-2xl border-2 transition-all duration-150 select-none flex items-center justify-center text-center ${
                !readOnly && !isBlank ? "hover:-translate-y-0.5 active:translate-y-0" : ""
              }`}
              style={{
                backgroundColor:
                  isFree && !isBlank
                    ? theme.freeBg
                    : isChecked
                      ? theme.checkedBg
                      : theme.cellBg,
                borderColor: isWin
                  ? theme.accent
                  : isFree && !isBlank
                    ? theme.cardBorder
                    : theme.cellBorder,
                boxShadow: isWin ? `inset 0 0 0 2px ${theme.accent}` : undefined,
                color:
                  isFree && !isBlank
                    ? theme.freeText
                    : isChecked
                      ? theme.checkedText
                      : theme.cellText,
              }}
            >
              {isEditing ? (
                <CellEditor
                  key={`edit-${idx}`}
                  initialValue={cells[idx] ?? ""}
                  idx={idx}
                  color={isFree ? theme.freeText : theme.cellText}
                  onSave={onSaveEdit}
                  onCancel={onCancelEdit}
                />
              ) : (
                <button
                  type="button"
                  disabled={readOnly || isBlank}
                  onClick={() => {
                    if (readOnly || isBlank) return;
                    if (mode === "check") onToggleCheck?.(idx);
                    else onStartEdit?.(idx);
                  }}
                  aria-label={
                    isBlank
                      ? `Blank square ${idx + 1}`
                      : readOnly
                        ? `${display}${isChecked ? " (completed)" : ""}`
                        : mode === "check"
                          ? `${isChecked ? "Uncheck" : "Check"}: ${display}`
                          : `Edit square ${idx + 1}: ${display}`
                  }
                  className={`w-full min-w-0 self-stretch p-0.5 ${compact ? "sm:p-1" : "sm:p-2"} flex flex-col items-center justify-center leading-tight sm:leading-snug ${
                    readOnly || isBlank ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <span
                    className={`max-w-full hyphens-auto [overflow-wrap:anywhere] ${
                      compact
                        ? "text-[9px] sm:text-[10px]"
                        : size === 5
                          ? "text-[9.5px] sm:text-[11.5px]"
                          : size === 4
                            ? "text-[11px] sm:text-[13px]"
                            : "text-[12px] sm:text-[15px]"
                    } ${isFree ? "font-extrabold tracking-wide uppercase" : "font-semibold"} ${
                      isChecked && !isFree ? "opacity-95" : ""
                    }`}
                  >
                    {display || (isBlank ? "" : "Tap to add goal")}
                  </span>
                </button>
              )}

              {/* Check-off stamp badge */}
              {isChecked && !isFree && !isEditing && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-black shadow-sm"
                  style={{ backgroundColor: theme.stampBg, color: theme.stampText }}
                >
                  ✓
                </span>
              )}

              {/* Quick single-cell reroll & check actions on hover (desktop) / edit mode */}
              {!readOnly && !isBlank && !isEditing && !compact && (
                <div className="absolute bottom-0.5 right-0.5 sm:bottom-1 sm:right-1 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                  {!isFree && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRerollCell?.(idx);
                      }}
                      title="Swap this goal"
                      aria-label={`Swap goal in square ${idx + 1}`}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm cursor-pointer hover:scale-110 transition-transform"
                      style={{
                        backgroundColor: theme.cardBg,
                        color: theme.cellText,
                        border: `1px solid ${theme.cellBorder}`,
                      }}
                    >
                      ↻
                    </button>
                  )}
                </div>
              )}

              {/* Quick check toggle in Edit mode corner */}
              {!readOnly && !isBlank && !isEditing && !compact && mode === "edit" && !isFree && !isChecked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCheck?.(idx);
                  }}
                  title="Mark done"
                  aria-label={`Mark square ${idx + 1} done`}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full opacity-0 group-hover:opacity-80 focus:opacity-100 flex items-center justify-center text-[10px] font-bold transition-opacity cursor-pointer"
                  style={{
                    backgroundColor: theme.cardBg,
                    color: theme.mutedText,
                    border: `1px solid ${theme.cellBorder}`,
                  }}
                >
                  ✓
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Subtle footer on card */}
      <div
        className="mt-3 flex items-center justify-between text-[10px] sm:text-[11px] font-medium px-1"
        style={{ color: theme.mutedText }}
      >
        <span>{isBlank ? "Print or save PNG to fill by hand" : "Auto-saved in this browser"}</span>
        <span>randomtopics.app/2027-bingo-card</span>
      </div>
    </div>
  );
}

export default function Bingo2027Card() {
  const [state, setState] = useState<SavedState>(defaultState);
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<InteractionMode>("edit");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isBlank, setIsBlank] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [friendCard, setFriendCard] = useState<SharedBingoSnapshot | null>(null);
  const [viewMode, setViewMode] = useState<"mine" | "friend" | "compare">("mine");
  const prevBingoCountRef = useRef(0);
  const friendStartedRef = useRef(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Load saved local card + check URL hash for a friend's read-only share snapshot.
  useEffect(() => {
    let loadedState: SavedState | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedState>;
        const size: BingoSize = parsed.size === 3 || parsed.size === 4 || parsed.size === 5 ? parsed.size : 5;
        const theme: ThemeId =
          parsed.theme && parsed.theme in BINGO_THEMES ? parsed.theme : "cozy-paper";
        const cells =
          Array.isArray(parsed.cells) && parsed.cells.length === size * size
            ? parsed.cells.map((c) => (typeof c === "string" ? c : ""))
            : buildBingoCells(size, "all", Math.random, parsed.freeText || DEFAULT_FREE_SPACE);
        const checked = Array.isArray(parsed.checked)
          ? parsed.checked.filter((n): n is number => typeof n === "number" && n >= 0 && n < size * size)
          : [];
        loadedState = {
          version: 1,
          editKey: typeof parsed.editKey === "string" && parsed.editKey ? parsed.editKey : generateEditKey(),
          title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title : "My 2027 Bingo",
          owner: typeof parsed.owner === "string" ? parsed.owner : "",
          size,
          theme,
          category: (parsed.category as GoalCategoryId | "all") || "all",
          cells,
          checked,
          freeText: typeof parsed.freeText === "string" ? parsed.freeText : DEFAULT_FREE_SPACE,
        };
      }
    } catch {
      loadedState = null;
    }

    const hash = window.location.hash;
    const match = hash.match(/card=([A-Za-z0-9_-]+)/);
    const decoded = match ? decodeSharedCard(match[1]) : null;

    queueMicrotask(() => {
      if (loadedState) {
        setState(loadedState);
      } else {
        // A friend starting from a shared link gets their own mix; the default card is the one most senders share.
        setState((prev) => ({
          ...prev,
          editKey: generateEditKey(),
          ...(decoded ? {
                size: decoded.s,
                cells: buildBingoCells(decoded.s, "all"),
                checked: getCenterIndex(decoded.s) >= 0 ? [getCenterIndex(decoded.s)] : [],
              } : {}),
        }));
      }
      if (decoded) {
        setFriendCard(decoded);
        setViewMode("friend");
        track("bingo2027_friend_open", { ...ev, size: decoded.s, returning: loadedState !== null });
      }
      setHydrated(true);
    });
  }, []);

  // Persist local state (including private editKey, which never leaves the device).
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota/storage errors in private browsing.
    }
  }, [state, hydrated]);

  const theme = BINGO_THEMES[state.theme];
  const checkedSet = useMemo(() => new Set(state.checked), [state.checked]);
  const lineResult = useMemo(
    () => detectBingoLines(state.size, checkedSet),
    [state.size, checkedSet],
  );

  const friendCheckedSet = useMemo(
    () => new Set(friendCard?.k ?? []),
    [friendCard],
  );
  const friendLines = useMemo(
    () => (friendCard ? detectBingoLines(friendCard.s, friendCheckedSet) : null),
    [friendCard, friendCheckedSet],
  );
  const sharedGoals = useMemo(
    () => (friendCard ? findSharedGoals(state.cells, friendCard.c) : []),
    [state.cells, friendCard],
  );

  // Trigger celebratory confetti whenever a NEW bingo line is completed.
  useEffect(() => {
    if (!hydrated) return;
    const count = lineResult.winningLines.length;
    if (count > prevBingoCountRef.current) {
      const pieces = makeConfetti(theme.confetti);
      const message = lineResult.isBlackout
        ? "BLACKOUT! Every 2027 goal checked!"
        : `BINGO! You completed ${count} line${count > 1 ? "s" : ""}!`;
      queueMicrotask(() => {
        setConfetti(pieces);
        showToast(message);
      });
      track("bingo2027_bingo_completed", { ...ev, lines: count, blackout: lineResult.isBlackout });
      const timer = setTimeout(() => setConfetti([]), 2800);
      prevBingoCountRef.current = count;
      return () => clearTimeout(timer);
    }
    prevBingoCountRef.current = count;
  }, [lineResult.winningLines.length, lineResult.isBlackout, hydrated, theme.confetti, showToast]);

  const handleSizeChange = (nextSize: BingoSize) => {
    if (nextSize === state.size) return;
    setEditingIndex(null);
    const cells = buildBingoCells(nextSize, state.category, Math.random, state.freeText || DEFAULT_FREE_SPACE);
    const center = getCenterIndex(nextSize);
    setState((prev) => ({
      ...prev,
      size: nextSize,
      cells,
      checked: center >= 0 ? [center] : [],
    }));
    track("bingo2027_size", { ...ev, size: nextSize });
  };

  const handleFill = (category: GoalCategoryId | "all") => {
    setIsBlank(false);
    setEditingIndex(null);
    const cells = buildBingoCells(state.size, category, Math.random, state.freeText || DEFAULT_FREE_SPACE);
    const center = getCenterIndex(state.size);
    setState((prev) => ({
      ...prev,
      category,
      cells,
      checked: center >= 0 ? [center] : [],
    }));
    const label = category === "all" ? "Mix All" : GOAL_CATEGORIES.find((c) => c.id === category)?.label ?? category;
    showToast(`Filled card with ${label} goals`);
    track("bingo2027_fill", { ...ev, category, size: state.size });
  };

  const handleRerollCell = (idx: number) => {
    setState((prev) => {
      const nextCells = [...prev.cells];
      nextCells[idx] = pickReplacementGoal(nextCells, prev.category, Math.random);
      return { ...prev, cells: nextCells };
    });
    track("bingo2027_reroll_cell", ev);
  };

  const handleSaveEdit = (idx: number, text: string) => {
    const clean = text.trim().slice(0, 90);
    const center = getCenterIndex(state.size);
    setState((prev) => {
      const nextCells = [...prev.cells];
      nextCells[idx] = clean || (idx === center ? DEFAULT_FREE_SPACE : prev.cells[idx]);
      return {
        ...prev,
        cells: nextCells,
        ...(idx === center ? { freeText: nextCells[idx] } : {}),
      };
    });
    setEditingIndex(null);
  };

  const handleToggleCheck = (idx: number) => {
    setState((prev) => {
      const has = prev.checked.includes(idx);
      return {
        ...prev,
        checked: has ? prev.checked.filter((i) => i !== idx) : [...prev.checked, idx],
      };
    });
    track("bingo2027_check_toggle", ev);
  };

  const startMine = (view: "mine" | "compare", from: string) => {
    setViewMode(view);
    if (friendStartedRef.current) return;
    friendStartedRef.current = true;
    track("bingo2027_friend_start", { ...ev, view, from });
  };

  const handleShareLink = async () => {
    const encoded = encodeSharedCard({
      title: state.title,
      owner: state.owner,
      size: state.size,
      theme: state.theme,
      cells: state.cells,
      checked: state.checked,
    });
    const url = `${window.location.origin}/2027-bingo-card#card=${encoded}`;
    track("bingo2027_share_link", {
      ...ev,
      size: state.size,
      checked: state.checked.length,
      from_friend: friendCard !== null,
    });
    // Phones: open the share sheet, because the link goes to a chat. Desktop: copy.
    if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({
          title: state.title,
          text: "My 2027 bingo card. Make yours and compare:",
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? "View-only friend link copied! (Only you can edit)" : "Could not copy link");
  };

  const handleDownloadPng = () => {
    const activeCells = isBlank
      ? buildBlankCells(state.size, state.freeText || DEFAULT_FREE_SPACE)
      : state.cells;
    const dataUrl = renderCardToPng({
      title: isBlank ? "2027 Bingo Card" : state.title,
      owner: state.owner,
      size: state.size,
      theme,
      cells: activeCells,
      checked: checkedSet,
      winningIndices: lineResult.winningIndices,
      isBlank,
    });
    if (!dataUrl) {
      showToast("Could not create PNG in this browser");
      return;
    }
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = isBlank ? `2027-bingo-blank-${state.size}x${state.size}.png` : `2027-bingo-${state.size}x${state.size}.png`;
    a.click();
    showToast(isBlank ? "Blank PNG template downloaded!" : "PNG card downloaded! Ready to share");
    track("bingo2027_download_png", { ...ev, blank: isBlank, theme: state.theme });
  };

  const handlePrint = () => {
    track("bingo2027_print", { ...ev, blank: isBlank, theme: state.theme });
    window.print();
  };

  const myPct = Math.round((checkedSet.size / (state.size * state.size)) * 100);
  const friendPct = friendCard ? Math.round((friendCheckedSet.size / (friendCard.s * friendCard.s)) * 100) : 0;
  const activeCells = isBlank ? buildBlankCells(state.size, state.freeText || DEFAULT_FREE_SPACE) : state.cells;

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-6 pb-8 relative">
      {/* Confetti celebration overlay */}
      {confetti.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {confetti.map((p) => (
            <span
              key={p.id}
              className="absolute -top-4 rounded-sm"
              style={{
                left: `${p.left}%`,
                width: `${p.size}px`,
                height: `${p.size * 0.6}px`,
                backgroundColor: p.color,
                animation: `bingoConfettiFall ${p.duration}s ease-in ${p.delay}s forwards`,
                transform: `rotate(${p.rotate}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full px-5 py-2.5 text-sm font-bold shadow-xl border"
          style={{
            backgroundColor: theme.headerBadgeBg,
            color: theme.headerBadgeText,
            borderColor: theme.cardBorder,
          }}
        >
          {toast}
        </div>
      )}

      {/* Friend-link banner when viewing someone else's card */}
      {friendCard && (
        <div className="mb-4 rounded-2xl border-2 border-[#C85A32]/50 bg-[#FFFBF3] text-[#2D241E] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">🤝</span>
            <div>
              <p className="font-extrabold text-sm sm:text-base">
                {friendCard.o ? `${friendCard.o} shared their 2027 Bingo Card` : "A friend shared their 2027 Bingo Card"}
              </p>
              <p className="text-xs text-[#7C6B5B]">
                Read-only preview · {friendCheckedSet.size}/{friendCard.s * friendCard.s} checked ({friendPct}%)
                {friendLines && friendLines.winningLines.length > 0 ? ` · ${friendLines.winningLines.length} Bingo!` : ""}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("friend")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                viewMode === "friend" ? "bg-[#2D241E] text-white border-[#2D241E]" : "bg-white text-[#2D241E] border-[#DCCFC0]"
              }`}
            >
              Friend&apos;s card
            </button>
            <button
              type="button"
              onClick={() => startMine("compare", "banner")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                viewMode === "compare" ? "bg-[#C85A32] text-white border-[#C85A32]" : "bg-white text-[#C85A32] border-[#C85A32]"
              }`}
            >
              Compare side by side
            </button>
            <button
              type="button"
              onClick={() => startMine("mine", "banner")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                viewMode === "mine" ? "bg-[#3F6D52] text-white border-[#3F6D52]" : "bg-white text-[#3F6D52] border-[#3F6D52]"
              }`}
            >
              Edit my card
            </button>
          </div>
        </div>
      )}

      {/* VIEW: FRIEND READ-ONLY CARD */}
      {friendCard && viewMode === "friend" ? (
        <div className="max-w-xl mx-auto">
          <CardSurface
            title={friendCard.t}
            owner={friendCard.o ?? ""}
            size={friendCard.s}
            theme={BINGO_THEMES[friendCard.th]}
            cells={friendCard.c}
            checkedSet={friendCheckedSet}
            winningIndices={friendLines?.winningIndices ?? new Set()}
            isBlank={false}
            readOnly
            mode="check"
            editingIndex={null}
          />
          <div className="mt-5 text-center space-y-3">
            <button
              type="button"
              onClick={() => {
                startMine("compare", "cta");
                track("bingo2027_friend_cta_compare", ev);
              }}
              className="rounded-full bg-[#C85A32] hover:bg-[#b54d28] text-white font-extrabold text-sm sm:text-base px-7 py-3.5 shadow-lg transition cursor-pointer"
            >
              Make your own 2027 Bingo Card &amp; compare side by side
            </button>
            <p className="text-xs text-[var(--text-muted)]">
              Free, no sign-up. Only the creator can edit or check off their own card.
            </p>
          </div>
        </div>
      ) : friendCard && viewMode === "compare" ? (
        /* VIEW: SIDE-BY-SIDE COMPARE */
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/15 bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                Side-by-Side 2027 Progress
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                You: <strong className="text-[var(--text-primary)]">{checkedSet.size}/{state.size * state.size} ({myPct}%)</strong>
                {" · "}
                {friendCard.o || "Friend"}: <strong className="text-[var(--text-primary)]">{friendCheckedSet.size}/{friendCard.s * friendCard.s} ({friendPct}%)</strong>
                {sharedGoals.length > 0 ? ` · ${sharedGoals.length} shared goal${sharedGoals.length > 1 ? "s" : ""}!` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleShareLink}
                className="rounded-full bg-[#C85A32] hover:bg-[#b54d28] text-white px-4 py-2.5 text-sm font-bold shadow-md cursor-pointer transition"
              >
                {friendCard.o ? `Send my card to ${friendCard.o}` : "Send my card back"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("mine")}
                className="rounded-full bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40 px-4 py-2.5 text-sm font-bold cursor-pointer hover:bg-[var(--neon-cyan)]/30"
              >
                Full edit mode
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
                <span>Your Card (Interactive)</span>
                <button
                  type="button"
                  onClick={() => setMode(mode === "check" ? "edit" : "check")}
                  className="underline text-[var(--neon-cyan)] cursor-pointer"
                >
                  Mode: {mode === "check" ? "Check off" : "Edit"}
                </button>
              </div>
              <CardSurface
                title={state.title}
                owner={state.owner}
                size={state.size}
                theme={theme}
                cells={state.cells}
                checkedSet={checkedSet}
                winningIndices={lineResult.winningIndices}
                isBlank={false}
                mode={mode}
                editingIndex={editingIndex}
                onStartEdit={setEditingIndex}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={() => setEditingIndex(null)}
                onToggleCheck={handleToggleCheck}
                onRerollCell={handleRerollCell}
                compact
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[var(--text-primary)]">
                <span>{friendCard.o ? `${friendCard.o}'s Card` : "Friend's Card"} (Read-only)</span>
                <span className="text-[var(--text-muted)]">{friendLines?.winningLines.length ?? 0} Bingo</span>
              </div>
              <CardSurface
                title={friendCard.t}
                owner={friendCard.o ?? ""}
                size={friendCard.s}
                theme={BINGO_THEMES[friendCard.th]}
                cells={friendCard.c}
                checkedSet={friendCheckedSet}
                winningIndices={friendLines?.winningIndices ?? new Set()}
                isBlank={false}
                readOnly
                mode="check"
                editingIndex={null}
                compact
              />
            </div>
          </div>

          {sharedGoals.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Shared 2027 goals ({sharedGoals.length}):</strong>{" "}
              {sharedGoals.join(" · ")}
            </div>
          )}
        </div>
      ) : (
        /* VIEW: CREATOR WORKSPACE (First-screen interactive card + tactile controls) */
        <div className="space-y-4">
          {/* Compact Top Control Bar */}
          <div className="rounded-2xl border border-white/10 bg-[var(--bg-card)] backdrop-blur-md p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Mode Toggle */}
              <div className="inline-flex rounded-full bg-black/35 p-1 border border-white/10" role="group" aria-label="Interaction mode">
                <button
                  type="button"
                  onClick={() => {
                    setIsBlank(false);
                    setMode("edit");
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    mode === "edit" && !isBlank
                      ? "bg-[#FFFBF3] text-[#2D241E] shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-white"
                  }`}
                >
                  Edit goals
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsBlank(false);
                    setEditingIndex(null);
                    setMode("check");
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    mode === "check" && !isBlank
                      ? "bg-[#C85A32] text-white shadow-sm"
                      : "text-[var(--text-secondary)] hover:text-white"
                  }`}
                >
                  Check off ({checkedSet.size}/{state.size * state.size})
                </button>
              </div>

              {/* Grid Size Toggle */}
              <div className="inline-flex rounded-full bg-black/35 p-1 border border-white/10" role="group" aria-label="Grid size">
                {([3, 4, 5] as BingoSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeChange(sz)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      state.size === sz
                        ? "bg-white text-[#1E1B24] shadow-sm"
                        : "text-[var(--text-secondary)] hover:text-white"
                    }`}
                  >
                    {sz}×{sz}
                  </button>
                ))}
              </div>

              {/* Theme Swatches */}
              <div className="flex items-center gap-1.5" role="group" aria-label="Card theme">
                {THEME_LIST.map((t) => {
                  const active = state.theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setState((prev) => ({ ...prev, theme: t.id }));
                        track("bingo2027_theme", { ...ev, theme: t.id });
                      }}
                      title={`${t.name} — ${t.tagline}`}
                      aria-label={`Theme: ${t.name}`}
                      aria-pressed={active}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        active ? "scale-115 ring-2 ring-white ring-offset-2 ring-offset-[#12121f]" : "opacity-80 hover:opacity-100"
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${t.cardBg} 50%, ${t.accent} 50%)`,
                        borderColor: t.cardBorder,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            {/* One-Click Fill Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
                One-click fill:
              </span>
              <button
                type="button"
                onClick={() => handleFill("all")}
                className={`rounded-full px-3 py-1 text-xs font-bold border transition cursor-pointer ${
                  state.category === "all" && !isBlank
                    ? "bg-[#C85A32] border-[#C85A32] text-white"
                    : "border-white/15 bg-white/5 text-[var(--text-secondary)] hover:text-white hover:bg-white/10"
                }`}
              >
                Mix All
              </button>
              {GOAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleFill(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold border transition cursor-pointer ${
                    state.category === cat.id && !isBlank
                      ? "bg-[#C85A32] border-[#C85A32] text-white"
                      : "border-white/15 bg-white/5 text-[var(--text-secondary)] hover:text-white hover:bg-white/10"
                  }`}
                >
                  <span aria-hidden="true" className="mr-1">{cat.emoji}</span>
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Card Print Root */}
          <div data-bingo2027-print className="max-w-2xl mx-auto">
            <CardSurface
              title={isBlank ? "2027 Bingo Card" : state.title}
              owner={state.owner}
              size={state.size}
              theme={theme}
              cells={activeCells}
              checkedSet={checkedSet}
              winningIndices={lineResult.winningIndices}
              isBlank={isBlank}
              mode={mode}
              editingIndex={editingIndex}
              onStartEdit={setEditingIndex}
              onSaveEdit={handleSaveEdit}
              onCancelEdit={() => setEditingIndex(null)}
              onToggleCheck={handleToggleCheck}
              onRerollCell={handleRerollCell}
            />
          </div>

          {/* Progress bar + Actions below card */}
          <div className="max-w-2xl mx-auto space-y-3">
            {/* Progress summary */}
            {!isBlank && (
              <div className="flex items-center gap-3 px-1">
                <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${myPct}%`, backgroundColor: theme.accent }}
                  />
                </div>
                <span className="text-xs font-bold text-[var(--text-primary)] whitespace-nowrap">
                  {myPct}% · {lineResult.winningLines.length} Bingo{lineResult.winningLines.length === 1 ? "" : "s"}
                </span>
              </div>
            )}

            {/* Custom Title & Name (compact) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <span className="text-[var(--text-muted)] font-semibold whitespace-nowrap">Card title</span>
                <input
                  type="text"
                  value={state.title}
                  maxLength={48}
                  onChange={(e) => setState((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="My 2027 Bingo"
                  className="w-full bg-transparent text-[var(--text-primary)] font-semibold outline-none placeholder:text-white/30"
                />
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs">
                <span className="text-[var(--text-muted)] font-semibold whitespace-nowrap">Your name</span>
                <input
                  type="text"
                  value={state.owner}
                  maxLength={32}
                  onChange={(e) => setState((prev) => ({ ...prev, owner: e.target.value }))}
                  placeholder="Optional (shown to friends)"
                  className="w-full bg-transparent text-[var(--text-primary)] font-semibold outline-none placeholder:text-white/30"
                />
              </label>
            </div>

            {/* Export / Share / Blank Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleDownloadPng}
                className="rounded-full bg-[#C85A32] hover:bg-[#b54d28] text-white font-bold text-xs sm:text-sm px-4 py-2.5 shadow-md transition cursor-pointer"
              >
                Save PNG (Story-ready)
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="rounded-full bg-[#FFFBF3] hover:bg-white text-[#2D241E] font-bold text-xs sm:text-sm px-4 py-2.5 shadow-md transition cursor-pointer"
              >
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={handleShareLink}
                className="rounded-full border border-[var(--neon-cyan)]/40 bg-[var(--neon-cyan)]/10 hover:bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] font-bold text-xs sm:text-sm px-4 py-2.5 transition cursor-pointer"
              >
                Share with friends
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsBlank((prev) => !prev);
                  setEditingIndex(null);
                  track("bingo2027_blank_toggle", { ...ev, blank: !isBlank });
                }}
                className={`rounded-full border font-bold text-xs sm:text-sm px-4 py-2.5 transition cursor-pointer ${
                  isBlank
                    ? "bg-[#3F6D52] border-[#3F6D52] text-white"
                    : "border-white/20 bg-white/5 text-[var(--text-secondary)] hover:text-white"
                }`}
              >
                {isBlank ? "Back to my goals" : "Blank template"}
              </button>
            </div>
            <p className="text-center text-[11px] text-[var(--text-muted)]">
              Tip: {mode === "edit" ? "Click any square to rewrite it, or hover a square to swap (↻) one goal." : "Tap squares as you complete them in 2027 — your progress saves automatically."}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
