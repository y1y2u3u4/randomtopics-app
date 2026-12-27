"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BALLOT_CATEGORIES,
  CARD_THEMES,
  CARD_THEME_LIST,
  CATEGORY_GROUP_META,
  NON_AFFILIATION_DISCLAIMER,
  NOMINATIONS_STATUS_NOTICE,
  PLAYER_COLORS,
  computeLeaderboard,
  createBlankBallotState,
  createFictionalDemoState,
  daysUntilNominations,
  decodeBallotPoolHash,
  encodeBallotPoolHash,
  formatBallotPlainText,
  getCategoryPoints,
  getMaxPossiblePoints,
  type BallotCategoryGroup,
  type BallotPoolState,
  type CardThemeId,
  type PngCardMode,
} from "@/data/oscarBallot";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

const STORAGE_KEY = "rt_oscar_ballot_2027_v1";

type ActiveTab = "ballot" | "scoreboard" | "export";
type CategoryFilter = "all" | BallotCategoryGroup;
type PrintSheetMode = "blank-or-custom" | "filled-picks";

const TOP_CARD_CATEGORY_IDS = [
  "best-picture",
  "best-director",
  "best-actor",
  "best-actress",
  "best-supporting-actor",
  "best-supporting-actress",
  "best-original-screenplay",
  "best-animated-feature",
] as const;

/**
 * Original geometric starburst + cinema film-strip emblem.
 * Intentionally avoids any Academy/Oscar statuette silhouette or trademark logo.
 */
function StarburstFilmEmblem({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="12"
        fill="rgba(245,196,81,0.12)"
        stroke="#f5c451"
        strokeWidth="1.75"
      />
      {/* Left & right filmstrip perforations */}
      <rect x="7" y="10" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="7" y="18" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="7" y="26" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="7" y="34" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="37.5" y="10" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="37.5" y="18" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="37.5" y="26" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      <rect x="37.5" y="34" width="3.5" height="4.5" rx="1" fill="#f5c451" opacity="0.65" />
      {/* Geometric 8-point starburst */}
      <polygon
        points="24,10 26.8,19.2 36,22 26.8,24.8 24,34 21.2,24.8 12,22 21.2,19.2"
        fill="#f5c451"
      />
      <circle cx="24" cy="22" r="2.6" fill="#090a14" />
      <line x1="17" y1="38" x2="31" y2="38" stroke="#f5c451" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fitCanvasLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const clean = text.trim();
  if (!clean) return "";
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let cut = clean;
  while (cut.length > 4 && ctx.measureText(`${cut}…`).width > maxWidth) {
    cut = cut.slice(0, -1).trimEnd();
  }
  return `${cut}…`;
}

function drawCanvasStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string,
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderBallotCardPng(opts: {
  state: BallotPoolState;
  themeId: CardThemeId;
  cardMode: PngCardMode;
}): string {
  const { state, themeId, cardMode } = opts;
  const theme = CARD_THEMES[themeId] ?? CARD_THEMES["midnight-gold"];
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgTop);
  grad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Decorative filmstrip perforations along outer edges
  ctx.fillStyle = theme.isDark ? "rgba(245, 196, 81, 0.14)" : "rgba(154, 111, 20, 0.14)";
  for (let y = 36; y < H - 36; y += 54) {
    roundRect(ctx, 14, y, 16, 26, 4);
    ctx.fill();
    roundRect(ctx, W - 30, y, 16, 26, 4);
    ctx.fill();
  }

  // Main outer frame
  const cardX = 52;
  const cardY = 52;
  const cardW = W - 104;
  const cardH = H - 104;
  ctx.fillStyle = theme.cardBg;
  roundRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = theme.cardBorder;
  ctx.stroke();

  // Inner hairline border
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = theme.rowBorder;
  roundRect(ctx, cardX + 16, cardY + 16, cardW - 32, cardH - 32, 22);
  ctx.stroke();

  // Original geometric starburst ornaments flanking top pill
  drawCanvasStarburst(ctx, cardX + 76, cardY + 74, 18, 6, theme.accent);
  drawCanvasStarburst(ctx, cardX + cardW - 76, cardY + 74, 18, 6, theme.accent);

  // Top status pill
  const statusPill = state.isFictionalDemo
    ? "SAMPLE BALLOT DEMO · FICTIONAL FILMS"
    : "2027 NOMINATIONS PENDING · JAN 21, 2027";
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  const pillW = Math.min(cardW - 210, ctx.measureText(statusPill).width + 44);
  ctx.fillStyle = theme.badgeBg;
  roundRect(ctx, W / 2 - pillW / 2, cardY + 52, pillW, 44, 22);
  ctx.fill();
  ctx.fillStyle = theme.badgeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(statusPill, W / 2, cardY + 75);

  const activePlayer =
    state.players.find((p) => p.id === state.activePlayerId) ?? state.players[0];
  const leaderboard = computeLeaderboard(state);

  // Card heading
  const heading =
    cardMode === "leaderboard"
      ? `${state.partyTitle || "2027 Watch Party"}`
      : `${activePlayer?.name || "My"} 2027 Ballot`;
  ctx.fillStyle = theme.titleText;
  ctx.font = "800 50px system-ui, -apple-system, sans-serif";
  ctx.fillText(fitCanvasLine(ctx, heading, cardW - 104), W / 2, cardY + 150);

  // Subtitle
  const activeRow = leaderboard.find((r) => r.playerId === activePlayer?.id);
  const subtitle =
    cardMode === "leaderboard"
      ? `Watch-Party Leaderboard · ${state.scoringMode === "weighted" ? "Weighted 3/2/1 pts" : "Equal 1 pt"} · ${activeRow?.revealedCount ?? 0}/24 Winners`
      : `${state.partyTitle || "99th Awards Watch Party"} · ${activeRow?.pickedCount ?? 0}/24 Picked${activePlayer?.tiebreakerMinutes ? ` · Tiebreaker ${activePlayer.tiebreakerMinutes}m` : ""}`;
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.mutedText;
  ctx.fillText(fitCanvasLine(ctx, subtitle, cardW - 104), W / 2, cardY + 202);

  // Divider line
  ctx.strokeStyle = theme.rowBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 52, cardY + 234);
  ctx.lineTo(cardX + cardW - 52, cardY + 234);
  ctx.stroke();

  const contentTop = cardY + 258;
  const contentBottom = cardY + cardH - 122;
  const availH = contentBottom - contentTop;
  const rowX = cardX + 46;
  const rowW = cardW - 92;

  if (cardMode === "leaderboard") {
    const shown = leaderboard.slice(0, 8);
    const gap = 16;
    const rowH = Math.min(104, Math.floor((availH - gap * Math.max(0, shown.length - 1)) / Math.max(1, shown.length)));

    shown.forEach((row, idx) => {
      const ry = contentTop + idx * (rowH + gap);
      ctx.fillStyle = theme.rowBg;
      roundRect(ctx, rowX, ry, rowW, rowH, 18);
      ctx.fill();
      ctx.lineWidth = idx === 0 ? 2.5 : 1.5;
      ctx.strokeStyle = idx === 0 ? theme.accent : theme.rowBorder;
      ctx.stroke();

      // Rank pill
      ctx.fillStyle = idx === 0 ? theme.accent : theme.badgeBg;
      roundRect(ctx, rowX + 18, ry + rowH / 2 - 22, 64, 44, 12);
      ctx.fill();
      ctx.fillStyle = idx === 0 ? "#090a14" : theme.badgeText;
      ctx.font = "800 24px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`#${row.rank}`, rowX + 50, ry + rowH / 2 + 1);

      // Player name
      ctx.fillStyle = theme.titleText;
      ctx.font = "700 30px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(fitCanvasLine(ctx, row.name, rowW - 340), rowX + 102, ry + rowH / 2 - 12);

      // Meta line
      ctx.fillStyle = theme.mutedText;
      ctx.font = "600 20px system-ui, -apple-system, sans-serif";
      const meta =
        row.revealedCount > 0
          ? `${row.correctCount}/${row.revealedCount} correct (${row.accuracyPct}%) · ${row.pickedCount}/24 picked`
          : `${row.pickedCount}/24 categories picked${row.tiebreakerMinutes ? ` · TB ${row.tiebreakerMinutes}m` : ""}`;
      ctx.fillText(fitCanvasLine(ctx, meta, rowW - 340), rowX + 102, ry + rowH / 2 + 18);

      // Points on right
      ctx.fillStyle = theme.accent;
      ctx.font = "800 34px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${row.points} pts`, rowX + rowW - 26, ry + rowH / 2 + 2);
    });
  } else {
    // Top 8 key categories picks layout
    const cats = TOP_CARD_CATEGORY_IDS.map((id) =>
      BALLOT_CATEGORIES.find((c) => c.id === id),
    ).filter((c): c is NonNullable<typeof c> => Boolean(c));
    const gap = 14;
    const rowH = Math.floor((availH - gap * (cats.length - 1)) / cats.length);

    cats.forEach((cat, idx) => {
      const ry = contentTop + idx * (rowH + gap);
      const pick = activePlayer?.picks[cat.id]?.trim() || "— Open slot —";
      const winner = state.winners[cat.id]?.trim();
      const isHit = Boolean(winner && pick.toLowerCase() === winner.toLowerCase());
      const isMiss = Boolean(winner && pick !== "— Open slot —" && !isHit);
      const pts = getCategoryPoints(cat, state.scoringMode);

      ctx.fillStyle = theme.rowBg;
      roundRect(ctx, rowX, ry, rowW, rowH, 16);
      ctx.fill();
      ctx.lineWidth = isHit ? 2.2 : 1.5;
      ctx.strokeStyle = isHit ? "#34d399" : isMiss ? "#fb7185" : theme.rowBorder;
      ctx.stroke();

      // Category label
      ctx.fillStyle = theme.accent;
      ctx.font = "700 18px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(cat.name.toUpperCase(), rowX + 24, ry + rowH * 0.31);

      // Pick text
      ctx.fillStyle = pick === "— Open slot —" ? theme.mutedText : theme.bodyText;
      ctx.font = "700 27px system-ui, -apple-system, sans-serif";
      ctx.fillText(fitCanvasLine(ctx, pick, rowW - 155), rowX + 24, ry + rowH * 0.69);

      // Points / hit badge
      const badgeLabel = isHit ? `✓ +${pts}` : isMiss ? "✗ 0" : `${pts} pt${pts > 1 ? "s" : ""}`;
      ctx.fillStyle = isHit
        ? "rgba(52, 211, 153, 0.2)"
        : isMiss
          ? "rgba(251, 113, 133, 0.2)"
          : theme.badgeBg;
      roundRect(ctx, rowX + rowW - 110, ry + rowH / 2 - 20, 88, 40, 12);
      ctx.fill();
      ctx.fillStyle = isHit ? "#34d399" : isMiss ? "#fb7185" : theme.badgeText;
      ctx.font = "800 20px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(badgeLabel, rowX + rowW - 66, ry + rowH / 2 + 1);
    });
  }

  // Footer attribution & non-affiliation line
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = theme.accent;
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("randomtopics.app/oscar-ballot", W / 2, cardY + cardH - 68);
  ctx.fillStyle = theme.mutedText;
  ctx.font = "500 16px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    "Unofficial fan-made party ballot · Not affiliated with AMPAS · 99th Awards Season (2027)",
    W / 2,
    cardY + cardH - 36,
  );

  return canvas.toDataURL("image/png");
}

export default function OscarBallotTool() {
  const [state, setState] = useState<BallotPoolState>(() => createBlankBallotState());
  const [hydrated, setHydrated] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("ballot");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [winnersMode, setWinnersMode] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [expandedBestPicture, setExpandedBestPicture] = useState(false);
  const [newFriendName, setNewFriendName] = useState("");
  const [newFriendColorIdx, setNewFriendColorIdx] = useState(1);
  const [cardTheme, setCardTheme] = useState<CardThemeId>("midnight-gold");
  const [pngCardMode, setPngCardMode] = useState<PngCardMode>("picks");
  const [printMode, setPrintMode] = useState<PrintSheetMode>("blank-or-custom");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Hydrate from URL hash (#pool=...) first, then localStorage
  useEffect(() => {
    let active = true;
    const computedDays = daysUntilNominations(new Date());
    let restored: BallotPoolState | null = null;
    try {
      const hash = window.location.hash;
      if (hash && hash.includes("pool=")) {
        restored = decodeBallotPoolHash(hash);
      }
      if (!restored) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as BallotPoolState;
          if (parsed && Array.isArray(parsed.players) && parsed.players.length > 0 && parsed.nominees) {
            restored = parsed;
          }
        }
      }
    } catch {
      // Ignore corrupt storage or hash
    }

    queueMicrotask(() => {
      if (!active) return;
      setDaysLeft(computedDays);
      if (restored) setState(restored);
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  const activePlayer = useMemo(
    () => state.players.find((p) => p.id === state.activePlayerId) ?? state.players[0],
    [state.players, state.activePlayerId],
  );

  const leaderboard = useMemo(() => computeLeaderboard(state), [state]);
  const maxPoints = useMemo(() => getMaxPossiblePoints(state.scoringMode), [state.scoringMode]);

  const revealedWinnersCount = useMemo(
    () => BALLOT_CATEGORIES.filter((c) => Boolean(state.winners[c.id]?.trim())).length,
    [state.winners],
  );

  const activePlayerPickedCount = useMemo(
    () => BALLOT_CATEGORIES.filter((c) => Boolean(activePlayer?.picks[c.id]?.trim())).length,
    [activePlayer],
  );

  const visibleCategories = useMemo(
    () =>
      categoryFilter === "all"
        ? BALLOT_CATEGORIES
        : BALLOT_CATEGORIES.filter((c) => c.group === categoryFilter),
    [categoryFilter],
  );

  const signalEngagement = useCallback(() => {
    window.dispatchEvent(new CustomEvent(NEXT_GENERATOR_RESULT_EVENT, { detail: { path: "/oscar-ballot" } }));
  }, []);

  const handleLoadDemo = useCallback(() => {
    setState(createFictionalDemoState());
    setEditingCatId(null);
    setWinnersMode(false);
    showToast("Loaded fictional Sample Ballot Demo (3 friends + 4 sample winners)");
    track("generate_click", { tool: "oscar-ballot", action: "load_fictional_demo" });
    signalEngagement();
  }, [showToast, signalEngagement]);

  const handleResetBlank = useCallback(() => {
    setState(createBlankBallotState());
    setEditingCatId(null);
    setWinnersMode(false);
    if (window.location.hash.includes("pool=")) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    showToast("Reset to clean blank 2027 ballot template");
    track("generate_click", { tool: "oscar-ballot", action: "reset_blank" });
  }, [showToast]);

  const handleSelectPick = useCallback(
    (categoryId: string, value: string) => {
      const trimmed = value.trim();
      if (!trimmed) return;

      if (winnersMode) {
        setState((prev) => ({
          ...prev,
          winners: {
            ...prev.winners,
            [categoryId]: prev.winners[categoryId] === trimmed ? "" : trimmed,
          },
        }));
        signalEngagement();
        return;
      }

      setState((prev) => ({
        ...prev,
        players: prev.players.map((pl) =>
          pl.id === prev.activePlayerId
            ? {
                ...pl,
                picks: {
                  ...pl.picks,
                  [categoryId]: pl.picks[categoryId] === trimmed ? "" : trimmed,
                },
              }
            : pl,
        ),
      }));
      signalEngagement();
    },
    [winnersMode, signalEngagement],
  );

  const handleWriteInPick = useCallback(
    (categoryId: string, value: string) => {
      if (winnersMode) {
        setState((prev) => ({
          ...prev,
          winners: { ...prev.winners, [categoryId]: value },
        }));
        return;
      }
      setState((prev) => ({
        ...prev,
        players: prev.players.map((pl) =>
          pl.id === prev.activePlayerId
            ? { ...pl, picks: { ...pl.picks, [categoryId]: value } }
            : pl,
        ),
      }));
    },
    [winnersMode],
  );

  const handleUpdateNomineeSlot = useCallback(
    (categoryId: string, slotIndex: number, value: string) => {
      setState((prev) => {
        const list = [...(prev.nominees[categoryId] ?? [])];
        const oldVal = list[slotIndex] ?? "";
        list[slotIndex] = value;

        // If a player had picked oldVal, keep their pick synced when renaming
        const players = oldVal.trim()
          ? prev.players.map((pl) =>
              pl.picks[categoryId] === oldVal
                ? { ...pl, picks: { ...pl.picks, [categoryId]: value } }
                : pl,
            )
          : prev.players;

        return {
          ...prev,
          nominees: { ...prev.nominees, [categoryId]: list },
          players,
        };
      });
    },
    [],
  );

  const handleAddFriend = useCallback(() => {
    const clean = newFriendName.trim();
    if (!clean) {
      showToast("Enter a friend's name first");
      return;
    }
    if (state.players.length >= 24) {
      showToast("Up to 24 players supported per watch-party pool");
      return;
    }
    const id = `p${Date.now().toString(36).slice(-5)}`;
    const color = PLAYER_COLORS[newFriendColorIdx % PLAYER_COLORS.length];
    setState((prev) => ({
      ...prev,
      players: [
        ...prev.players,
        { id, name: clean.slice(0, 28), color, picks: {}, tiebreakerMinutes: "" },
      ],
      activePlayerId: id,
    }));
    setNewFriendName("");
    setNewFriendColorIdx((i) => (i + 1) % PLAYER_COLORS.length);
    showToast(`Added ${clean} to the party pool`);
    track("generate_click", { tool: "oscar-ballot", action: "add_friend" });
    signalEngagement();
  }, [newFriendName, newFriendColorIdx, state.players.length, showToast, signalEngagement]);

  const handleRemoveFriend = useCallback(
    (id: string) => {
      setState((prev) => {
        if (prev.players.length <= 1) return prev;
        const remaining = prev.players.filter((p) => p.id !== id);
        return {
          ...prev,
          players: remaining,
          activePlayerId: prev.activePlayerId === id ? remaining[0].id : prev.activePlayerId,
        };
      });
    },
    [],
  );

  const handleRenamePlayer = useCallback((id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((pl) => (pl.id === id ? { ...pl, name: name.slice(0, 28) } : pl)),
    }));
  }, []);

  const handleUpdateTiebreaker = useCallback((id: string, minutes: string) => {
    const cleaned = minutes.replace(/[^0-9]/g, "").slice(0, 4);
    setState((prev) => ({
      ...prev,
      players: prev.players.map((pl) =>
        pl.id === id ? { ...pl, tiebreakerMinutes: cleaned } : pl,
      ),
    }));
  }, []);

  const handleSharePoolLink = useCallback(async () => {
    const hash = encodeBallotPoolHash(state);
    const url = `${window.location.origin}/oscar-ballot#pool=${hash}`;
    window.history.replaceState(null, "", `#pool=${hash}`);
    try {
      await navigator.clipboard.writeText(url);
      showToast("Copied shareable watch-party pool link!");
    } catch {
      showToast("Updated URL hash — copy the link from your address bar");
    }
    track("share_click", { tool: "oscar-ballot", method: "pool_hash_link" });
    signalEngagement();
  }, [state, showToast, signalEngagement]);

  const handleCopyPlainText = useCallback(async () => {
    const text = formatBallotPlainText(state, activePlayer?.id);
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied ballot & scoreboard text for group chat!");
    } catch {
      showToast("Copy blocked by browser — try Export PNG or Print PDF");
    }
    track("copy_result", { tool: "oscar-ballot", format: "plain_text" });
    signalEngagement();
  }, [state, activePlayer?.id, showToast, signalEngagement]);

  const handleDownloadPng = useCallback(() => {
    const dataUrl = renderBallotCardPng({ state, themeId: cardTheme, cardMode: pngCardMode });
    if (!dataUrl) {
      showToast("Could not render PNG in this browser");
      return;
    }
    const slug = (activePlayer?.name || "my-ballot")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `2027-oscar-ballot-${pngCardMode === "leaderboard" ? "leaderboard" : slug || "picks"}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloaded 1080×1350 PNG prediction card!");
    track("share_click", { tool: "oscar-ballot", method: "png_1080x1350", theme: cardTheme, mode: pngCardMode });
    signalEngagement();
  }, [state, cardTheme, pngCardMode, activePlayer?.name, showToast, signalEngagement]);

  const handlePrint = useCallback(
    (mode: PrintSheetMode) => {
      setPrintMode(mode);
      track("share_click", { tool: "oscar-ballot", method: "print_pdf", mode });
      signalEngagement();
      window.setTimeout(() => window.print(), 60);
    },
    [signalEngagement],
  );

  const previewTheme = CARD_THEMES[cardTheme] ?? CARD_THEMES["midnight-gold"];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      {/* Main interactive shell — hidden during print */}
      <div data-oscar-ballot-controls className="space-y-4">
        {/* Honesty & Nomination Schedule Banner (fixed min-height for zero CLS) */}
        <div
          className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
            state.isFictionalDemo
              ? "border-amber-400/50 bg-amber-500/10"
              : "border-[#f5c451]/35 bg-[rgba(245,196,81,0.07)]"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <StarburstFilmEmblem size={40} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                      state.isFictionalDemo
                        ? "bg-amber-400 text-zinc-950"
                        : "bg-[#f5c451]/20 text-[#f8d477] border border-[#f5c451]/35"
                    }`}
                  >
                    {state.isFictionalDemo ? "Sample Demo · Fictional Films" : "99th Awards · 2027 Season"}
                  </span>
                  <span className="inline-flex min-h-[20px] items-center text-xs font-medium text-[var(--text-secondary)]">
                    {daysLeft !== null && daysLeft > 0
                      ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} until nominations`
                      : "Nomination window: Jan 21, 2027"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  {NOMINATIONS_STATUS_NOTICE}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {state.isFictionalDemo
                    ? "Previewing with 100% fictional films and names so you can test picking, live scoring, printing, and PNG cards before Jan 21."
                    : "Use this editable 24-category blank template now to add early contenders, print blank watch-party sheets, or load our fictional Sample Demo."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
              {state.isFictionalDemo ? (
                <button
                  type="button"
                  onClick={handleResetBlank}
                  className="rounded-xl border border-amber-300/60 bg-zinc-950/70 px-3.5 py-2 text-xs font-bold text-amber-200 hover:bg-zinc-900 cursor-pointer transition-colors"
                >
                  Switch to Blank 2027 Template
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="rounded-xl bg-gradient-to-r from-[#f5c451] to-[#ff9f43] px-3.5 py-2 text-xs font-extrabold text-zinc-950 hover:brightness-105 cursor-pointer transition-all shadow-sm"
                >
                  ✨ Try Sample Ballot Demo
                </button>
              )}
              <button
                type="button"
                onClick={() => handlePrint(activePlayerPickedCount > 0 ? "filled-picks" : "blank-or-custom")}
                className="rounded-xl border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[#f5c451]/50 hover:text-[#f8d477] cursor-pointer transition-colors"
              >
                🖨️ Print / Save PDF
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs + Quick Actions */}
        <div className="glass-card p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div role="tablist" aria-label="Oscar Ballot Sections" className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
            {[
              { id: "ballot" as const, label: "1. Ballot", detail: `${activePlayerPickedCount}/24` },
              { id: "scoreboard" as const, label: "2. Friends Pool", detail: `${state.players.length}` },
              { id: "export" as const, label: "3. Print & PNG", detail: "PDF / Card" },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    active
                      ? "bg-[#f5c451] text-zinc-950 shadow-sm"
                      : "bg-white/[0.04] text-[var(--text-secondary)] hover:bg-white/[0.08] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-zinc-950/15 text-zinc-950" : "bg-white/10 text-[var(--text-muted)]"
                    }`}
                  >
                    {tab.detail}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSharePoolLink}
              className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[var(--neon-cyan)]/10 px-3 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/20 cursor-pointer transition-colors"
            >
              🔗 Share Pool Link
            </button>
            <button
              type="button"
              onClick={handleCopyPlainText}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-white/25 cursor-pointer transition-colors"
            >
              📋 Copy Text
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("export")}
              className="rounded-xl border border-[#f5c451]/40 bg-[#f5c451]/10 px-3 py-2 text-xs font-bold text-[#f8d477] hover:bg-[#f5c451]/20 cursor-pointer transition-colors"
            >
              🖼️ PNG Card
            </button>
          </div>
        </div>

        {/* Fixed-height toast status slot (zero CLS) */}
        <div className="min-h-[28px] flex items-center justify-center" aria-live="polite">
          {toast && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-200">
              ✓ {toast}
            </span>
          )}
        </div>

        {/* TAB 1: BALLOT & PICKS */}
        {activeTab === "ballot" && (
          <div className="space-y-4">
            {/* Active Player + Awards Night Mode + Scoring Bar */}
            <div className="glass-card p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {winnersMode ? "Awards Night Mode — Tap Official Winners" : "Active Ballot Player"}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {state.players.map((pl) => {
                      const isCurrent = !winnersMode && pl.id === state.activePlayerId;
                      return (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => {
                            setWinnersMode(false);
                            setState((prev) => ({ ...prev, activePlayerId: pl.id }));
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold border transition-all cursor-pointer ${
                            isCurrent
                              ? "border-white/50 bg-white/15 text-[var(--text-primary)]"
                              : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-white/25"
                          }`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: pl.color }}
                          />
                          <span>{pl.name}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setActiveTab("scoreboard")}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#f5c451]/45 px-3 py-1.5 text-xs font-semibold text-[#f8d477] hover:bg-[#f5c451]/10 cursor-pointer"
                    >
                      + Add Friend
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setWinnersMode((w) => !w)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-bold border transition-all cursor-pointer ${
                      winnersMode
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-white/15 bg-white/[0.04] text-[var(--text-secondary)] hover:border-emerald-400/40 hover:text-emerald-200"
                    }`}
                  >
                    {winnersMode ? "✓ Marking Winners Live" : "🏆 Mark Official Winners"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        scoringMode: prev.scoringMode === "weighted" ? "equal" : "weighted",
                      }))
                    }
                    className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Scoring:{" "}
                    <strong className="text-[#f8d477]">
                      {state.scoringMode === "weighted" ? "3/2/1 Weighted" : "1 pt Equal"}
                    </strong>{" "}
                    ({maxPoints} max)
                  </button>
                </div>
              </div>

              {/* Filter Chips + Progress */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["all", `All (${BALLOT_CATEGORIES.length})`],
                      ["major", "Big Six"],
                      ["writing-feature", "Writing & Features"],
                      ["craft", "Craft & Tech"],
                      ["shorts", "Shorts"],
                    ] as [CategoryFilter, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCategoryFilter(id)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        categoryFilter === id
                          ? "bg-[#f5c451]/20 text-[#f8d477] border border-[#f5c451]/45"
                          : "bg-white/[0.03] text-[var(--text-muted)] border border-white/8 hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="text-xs text-[var(--text-secondary)] flex items-center gap-3">
                  <span>
                    <strong className="text-[var(--text-primary)]">{activePlayerPickedCount}</strong>/
                    {BALLOT_CATEGORIES.length} picked
                  </span>
                  <span>
                    <strong className="text-emerald-300">{revealedWinnersCount}</strong>/
                    {BALLOT_CATEGORIES.length} winners
                  </span>
                </div>
              </div>
            </div>

            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {visibleCategories.map((cat) => {
                const slots = state.nominees[cat.id] ?? Array.from({ length: cat.defaultSlots }, () => "");
                const filledNominees = slots.map((s) => s.trim()).filter(Boolean);
                const currentPick = activePlayer?.picks[cat.id]?.trim() ?? "";
                const currentWinner = state.winners[cat.id]?.trim() ?? "";
                const pts = getCategoryPoints(cat, state.scoringMode);
                const isEditing = editingCatId === cat.id || filledNominees.length === 0;
                const isHit = Boolean(currentWinner && currentPick && currentPick.toLowerCase() === currentWinner.toLowerCase());
                const isMiss = Boolean(currentWinner && currentPick && !isHit);
                const showCount =
                  cat.id === "best-picture" && !expandedBestPicture && filledNominees.length === 0
                    ? 5
                    : slots.length;

                return (
                  <div
                    key={cat.id}
                    className={`glass-card p-4 flex flex-col justify-between gap-3 border ${
                      winnersMode && currentWinner
                        ? "border-emerald-400/45"
                        : isHit
                          ? "border-emerald-400/45"
                          : isMiss
                            ? "border-rose-400/35"
                            : "border-white/10"
                    }`}
                  >
                    <div className="space-y-2.5">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                            {cat.name}
                          </h2>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {CATEGORY_GROUP_META[cat.group].label}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="rounded-full border border-[#f5c451]/35 bg-[#f5c451]/12 px-2 py-0.5 text-[11px] font-bold text-[#f8d477]">
                            {pts} pt{pts > 1 ? "s" : ""}
                          </span>
                          {filledNominees.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setEditingCatId(editingCatId === cat.id ? null : cat.id)}
                              className="rounded-lg border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              {editingCatId === cat.id ? "Done" : "Edit"}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Winner status banner if revealed */}
                      {currentWinner && (
                        <div className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1.5 text-xs flex items-center justify-between gap-2">
                          <span className="text-emerald-200 font-semibold truncate">
                            🏆 Winner: {currentWinner}
                          </span>
                          {!winnersMode && currentPick && (
                            <span
                              className={`shrink-0 font-bold ${isHit ? "text-emerald-300" : "text-rose-300"}`}
                            >
                              {isHit ? `✓ +${pts}` : "✗ 0"}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Nominee Pick Buttons OR Editable Slots */}
                      {!isEditing && filledNominees.length > 0 ? (
                        <div className="space-y-1.5">
                          {filledNominees.map((nom, idx) => {
                            const selected = winnersMode
                              ? currentWinner === nom
                              : currentPick === nom;
                            const nomIsWinner = currentWinner === nom;
                            return (
                              <button
                                key={`${cat.id}-${idx}`}
                                type="button"
                                onClick={() => handleSelectPick(cat.id, nom)}
                                className={`w-full text-left rounded-xl border px-3 py-2 text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-between gap-2 ${
                                  selected
                                    ? winnersMode
                                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100 font-bold"
                                      : "border-[#f5c451] bg-[#f5c451]/18 text-[#fff6dc] font-bold"
                                    : "border-white/10 bg-black/25 text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[10px] ${
                                      selected
                                        ? winnersMode
                                          ? "border-emerald-300 bg-emerald-400 text-zinc-950"
                                          : "border-[#f5c451] bg-[#f5c451] text-zinc-950"
                                        : "border-white/30"
                                    }`}
                                  >
                                    {selected ? "✓" : ""}
                                  </span>
                                  <span className="truncate">{nom}</span>
                                </span>
                                {nomIsWinner && !winnersMode && (
                                  <span className="shrink-0 text-[10px] font-bold text-emerald-300">
                                    WINNER
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {/* Direct quick pick / winner input when blank */}
                          <div>
                            <label className="block text-[11px] font-semibold text-[#f8d477] mb-1">
                              {winnersMode
                                ? "Announced Winner (type name)"
                                : `${activePlayer?.name ?? "Your"} Early Prediction / Write-In`}
                            </label>
                            <input
                              type="text"
                              value={winnersMode ? currentWinner : currentPick}
                              onChange={(e) => handleWriteInPick(cat.id, e.target.value)}
                              placeholder={
                                winnersMode
                                  ? "Type official winner on awards night..."
                                  : `Type ${activePlayer?.name ?? "your"} pick for ${cat.shortName}...`
                              }
                              className="w-full rounded-xl border border-[#f5c451]/35 bg-black/35 px-3 py-2 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#f5c451] focus:outline-none"
                            />
                          </div>

                          {/* Editable nominee template slots */}
                          <details open={editingCatId === cat.id}>
                            <summary className="cursor-pointer text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] select-none">
                              {editingCatId === cat.id
                                ? "Edit nominee slots"
                                : `Customize ${slots.length} nominee slots (optional)`}
                            </summary>
                            <div className="mt-2 space-y-1.5">
                              {slots.slice(0, showCount).map((slotVal, idx) => (
                                <div key={`${cat.id}-slot-${idx}`} className="flex items-center gap-1.5">
                                  <span className="text-[11px] text-[var(--text-muted)] w-4 text-right shrink-0">
                                    {idx + 1}.
                                  </span>
                                  <input
                                    type="text"
                                    value={slotVal}
                                    onChange={(e) =>
                                      handleUpdateNomineeSlot(cat.id, idx, e.target.value)
                                    }
                                    placeholder={`Nominee slot ${idx + 1} (pending Jan 21, 2027)`}
                                    className="w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/70 focus:border-[var(--neon-cyan)] focus:outline-none"
                                  />
                                </div>
                              ))}
                              {cat.id === "best-picture" && slots.length > showCount && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedBestPicture(true)}
                                  className="text-[11px] font-semibold text-[var(--neon-cyan)] hover:underline cursor-pointer"
                                >
                                  + Show slots 6–10 for Best Picture
                                </button>
                              )}
                            </div>
                          </details>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tiebreaker Box */}
            <div className="glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  ⏱️ Tiebreaker: Ceremony Broadcast Runtime (minutes)
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Closest guess breaks tied points on the Friends Scoreboard (typical show runs ~195–225 min).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label className="text-xs text-[var(--text-secondary)]">
                  {activePlayer?.name}&apos;s guess:
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={activePlayer?.tiebreakerMinutes ?? ""}
                  onChange={(e) =>
                    activePlayer && handleUpdateTiebreaker(activePlayer.id, e.target.value)
                  }
                  placeholder="e.g. 215"
                  className="w-24 rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-sm font-bold text-[var(--text-primary)] text-center focus:border-[#f5c451] focus:outline-none"
                />
                <span className="text-xs text-[var(--text-muted)]">min</span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FRIENDS SCOREBOARD & PARTY POOL */}
        {activeTab === "scoreboard" && (
          <div className="space-y-4">
            {/* Party Title + Add Friend */}
            <div className="glass-card p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="oscar-party-title"
                    className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
                  >
                    Watch-Party Pool Name
                  </label>
                  <input
                    id="oscar-party-title"
                    type="text"
                    value={state.partyTitle}
                    onChange={(e) =>
                      setState((prev) => ({ ...prev, partyTitle: e.target.value.slice(0, 60) }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm font-semibold text-[var(--text-primary)] focus:border-[#f5c451] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="oscar-actual-runtime"
                    className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1"
                  >
                    Actual Broadcast Runtime (Awards Night Tiebreaker)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="oscar-actual-runtime"
                      type="text"
                      inputMode="numeric"
                      value={state.actualRuntimeMinutes}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          actualRuntimeMinutes: e.target.value.replace(/[^0-9]/g, "").slice(0, 4),
                        }))
                      }
                      placeholder="Enter final minutes"
                      className="w-full rounded-xl border border-white/15 bg-black/35 px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[#f5c451] focus:outline-none"
                    />
                    <span className="text-xs text-[var(--text-muted)] shrink-0">min</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                  Add Friend to Prediction Pool ({state.players.length}/24)
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={newFriendName}
                    onChange={(e) => setNewFriendName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddFriend();
                    }}
                    placeholder="Friend's name (e.g., Alex, Jordan, Sam)"
                    className="flex-1 rounded-xl border border-white/15 bg-black/35 px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#f5c451] focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5">
                    {PLAYER_COLORS.slice(0, 6).map((c, idx) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Select badge color ${idx + 1}`}
                        onClick={() => setNewFriendColorIdx(idx)}
                        className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${
                          newFriendColorIdx === idx ? "scale-110 ring-2 ring-white" : "opacity-70 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFriend}
                    className="rounded-xl bg-[#f5c451] px-4 py-2 text-sm font-extrabold text-zinc-950 hover:brightness-105 cursor-pointer shrink-0"
                  >
                    + Add Friend
                  </button>
                </div>
              </div>
            </div>

            {/* Live Leaderboard Table */}
            <div className="glass-card p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">
                    🏆 Live Friends Scoreboard
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {revealedWinnersCount > 0
                      ? `${revealedWinnersCount} of ${BALLOT_CATEGORIES.length} winners marked · auto-ranked by points, correct picks & tiebreaker`
                      : "Mark winners below on awards night to score everyone automatically."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWinnersMode(true);
                    setActiveTab("ballot");
                  }}
                  className="rounded-xl border border-emerald-400/45 bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                >
                  Mark Winners in Ballot →
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-[var(--text-muted)] border-b border-white/10">
                      <th className="py-2 pr-3">Rank</th>
                      <th className="py-2 pr-3">Player</th>
                      <th className="py-2 pr-3">Points</th>
                      <th className="py-2 pr-3">Correct</th>
                      <th className="py-2 pr-3">Picked</th>
                      <th className="py-2 pr-3">Tiebreaker</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {leaderboard.map((row) => {
                      const pl = state.players.find((p) => p.id === row.playerId);
                      return (
                        <tr key={row.playerId}>
                          <td className="py-2.5 pr-3 font-extrabold text-[#f8d477]">#{row.rank}</td>
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: row.color }}
                              />
                              <input
                                type="text"
                                aria-label={`Rename ${row.name}`}
                                value={pl?.name ?? row.name}
                                onChange={(e) => handleRenamePlayer(row.playerId, e.target.value)}
                                className="bg-transparent font-semibold text-[var(--text-primary)] border-b border-transparent focus:border-[#f5c451] focus:outline-none w-28 sm:w-36"
                              />
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 font-extrabold text-[var(--text-primary)] whitespace-nowrap">
                            {row.points}
                            <span className="text-xs font-normal text-[var(--text-muted)]">
                              /{row.maxRevealedPoints || maxPoints}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-xs sm:text-sm text-emerald-300">
                            {row.correctCount}/{row.revealedCount}
                            {row.revealedCount > 0 ? ` (${row.accuracyPct}%)` : ""}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                            {row.pickedCount}/{BALLOT_CATEGORIES.length}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap text-xs text-[var(--text-secondary)]">
                            {row.tiebreakerMinutes ? `${row.tiebreakerMinutes}m` : "—"}
                            {row.tiebreakerDelta !== null && (
                              <span className="ml-1 text-[var(--neon-cyan)]">
                                (±{row.tiebreakerDelta}m)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-right whitespace-nowrap space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setWinnersMode(false);
                                setState((prev) => ({ ...prev, activePlayerId: row.playerId }));
                                setActiveTab("ballot");
                              }}
                              className="rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[#f5c451]/50 cursor-pointer"
                            >
                              Pick
                            </button>
                            {state.players.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleRemoveFriend(row.playerId)}
                                className="rounded-lg border border-rose-400/25 px-2 py-1 text-xs text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                              >
                                ✕
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Live Winners Entry List */}
            <div className="glass-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  🎬 Awards Night Quick Winner Checklist
                </h3>
                {revealedWinnersCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, winners: {} }))}
                    className="text-xs text-rose-300 hover:underline cursor-pointer"
                  >
                    Clear All Winners
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BALLOT_CATEGORIES.map((cat) => {
                  const filled = (state.nominees[cat.id] ?? []).map((s) => s.trim()).filter(Boolean);
                  const winVal = state.winners[cat.id] ?? "";
                  return (
                    <div
                      key={`win-${cat.id}`}
                      className="rounded-xl border border-white/10 bg-black/25 p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[var(--text-primary)]">{cat.shortName}</span>
                        <span className="text-[11px] text-[#f8d477]">
                          {getCategoryPoints(cat, state.scoringMode)} pt
                        </span>
                      </div>
                      {filled.length > 0 ? (
                        <select
                          aria-label={`Winner for ${cat.name}`}
                          value={winVal}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              winners: { ...prev.winners, [cat.id]: e.target.value },
                            }))
                          }
                          className="w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-emerald-400 focus:outline-none"
                        >
                          <option value="">— Pending announcement —</option>
                          {filled.map((nom, idx) => (
                            <option key={idx} value={nom}>
                              {nom}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          aria-label={`Winner for ${cat.name}`}
                          value={winVal}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              winners: { ...prev.winners, [cat.id]: e.target.value },
                            }))
                          }
                          placeholder="Type winner when announced..."
                          className="w-full rounded-lg border border-white/15 bg-zinc-950 px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-400 focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRINT / PDF & 1080x1350 PNG PREDICTION CARD */}
        {activeTab === "export" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Print / Save PDF Card */}
            <div className="glass-card p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  🖨️ Print / Save as PDF Ballot
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Clean ink-friendly 2-column Letter / A4 layout. Menus, buttons, and ads are hidden automatically when printing.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handlePrint("blank-or-custom")}
                  className="w-full rounded-xl bg-gradient-to-r from-[#f5c451] to-[#ff9f43] px-4 py-3 text-sm font-extrabold text-zinc-950 hover:brightness-105 cursor-pointer text-left flex items-center justify-between"
                >
                  <span>
                    Print Blank / Custom Watch-Party Ballot
                    <span className="block text-[11px] font-semibold opacity-80">
                      Checkboxes or write-in lines for all 24 categories + name &amp; tiebreaker
                    </span>
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrint("filled-picks")}
                  className="w-full rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-bold text-[var(--text-primary)] hover:border-[#f5c451]/50 cursor-pointer text-left flex items-center justify-between"
                >
                  <span>
                    Print {activePlayer?.name ?? "My"} Filled Picks + Scoreboard
                    <span className="block text-[11px] font-normal text-[var(--text-muted)]">
                      Highlights chosen predictions and prints current party standings
                    </span>
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyPlainText}
                  className="w-full rounded-xl border border-white/12 bg-black/25 px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  📋 Copy Plain-Text Ballot for Group Chat
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Tip: In your browser print dialog, pick <strong>Save as PDF</strong> to create a shareable PDF file for your watch party.
              </p>
            </div>

            {/* 1080x1350 Canvas PNG Prediction Card Studio */}
            <div className="glass-card p-5 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[var(--text-primary)]">
                  🖼️ 1080×1350 PNG Prediction Card
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Rendered 100% locally on HTML5 Canvas—sized for group chats, Instagram Stories, and X. Zero server uploads.
                </p>
              </div>

              {/* Card Mode & Theme Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ["picks", "My Top 8 Picks"],
                    ["leaderboard", "Party Leaderboard"],
                  ] as [PngCardMode, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPngCardMode(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer border ${
                      pngCardMode === id
                        ? "border-[#f5c451] bg-[#f5c451]/20 text-[#f8d477]"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {CARD_THEME_LIST.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setCardTheme(th.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer border flex items-center gap-1.5 ${
                      cardTheme === th.id
                        ? "border-white/50 bg-white/12 text-[var(--text-primary)]"
                        : "border-white/10 bg-white/[0.03] text-[var(--text-muted)]"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ background: th.bgTop }}
                    />
                    {th.label}
                  </button>
                ))}
              </div>

              {/* Live 4:5 Card Preview */}
              <div
                className="mx-auto w-full max-w-[300px] aspect-[4/5] rounded-2xl p-4 flex flex-col justify-between border-2 shadow-lg"
                style={{
                  background: `linear-gradient(150deg, ${previewTheme.bgTop}, ${previewTheme.bgBottom})`,
                  borderColor: previewTheme.cardBorder,
                  color: previewTheme.titleText,
                }}
              >
                <div className="text-center space-y-1">
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                    style={{ backgroundColor: previewTheme.badgeBg, color: previewTheme.badgeText }}
                  >
                    {state.isFictionalDemo
                      ? "Sample Demo · Fictional Films"
                      : "2027 Nominations Pending · Jan 21"}
                  </span>
                  <p className="text-sm font-extrabold truncate">
                    {pngCardMode === "leaderboard"
                      ? state.partyTitle
                      : `${activePlayer?.name ?? "My"} 2027 Ballot`}
                  </p>
                </div>

                <div className="space-y-1.5 my-2">
                  {pngCardMode === "leaderboard"
                    ? leaderboard.slice(0, 5).map((r) => (
                        <div
                          key={r.playerId}
                          className="rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[11px] border"
                          style={{
                            backgroundColor: previewTheme.rowBg,
                            borderColor: previewTheme.rowBorder,
                          }}
                        >
                          <span className="font-bold truncate">
                            #{r.rank} {r.name}
                          </span>
                          <span className="font-extrabold shrink-0" style={{ color: previewTheme.accent }}>
                            {r.points} pts
                          </span>
                        </div>
                      ))
                    : TOP_CARD_CATEGORY_IDS.slice(0, 5).map((catId) => {
                        const cat = BALLOT_CATEGORIES.find((c) => c.id === catId);
                        const val = activePlayer?.picks[catId]?.trim() || "Open slot";
                        return (
                          <div
                            key={catId}
                            className="rounded-lg px-2.5 py-1 text-[10px] border"
                            style={{
                              backgroundColor: previewTheme.rowBg,
                              borderColor: previewTheme.rowBorder,
                            }}
                          >
                            <span
                              className="block text-[8px] font-bold uppercase"
                              style={{ color: previewTheme.accent }}
                            >
                              {cat?.shortName}
                            </span>
                            <span className="block font-semibold truncate" style={{ color: previewTheme.bodyText }}>
                              {val}
                            </span>
                          </div>
                        );
                      })}
                </div>

                <div className="text-center">
                  <p className="text-[10px] font-bold" style={{ color: previewTheme.accent }}>
                    randomtopics.app/oscar-ballot
                  </p>
                  <p className="text-[8px]" style={{ color: previewTheme.mutedText }}>
                    Unofficial fan party ballot · Not affiliated with AMPAS
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadPng}
                className="w-full rounded-xl bg-gradient-to-r from-[#f5c451] to-[#ff9f43] px-4 py-3 text-sm font-extrabold text-zinc-950 hover:brightness-105 cursor-pointer"
              >
                ⬇️ Download 1080×1350 PNG Card
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Dedicated Printable Sheet (visible only under @media print) */}
      <div data-oscar-ballot-print className="hidden">
        <div className="ob-print-header">
          <div className="ob-print-title-row">
            <div>
              <h1>{state.partyTitle || "2027 Watch Party Ballot"} — 99th Awards Season</h1>
              <p className="ob-print-sub">
                {state.isFictionalDemo
                  ? "SAMPLE BALLOT DEMO (Fictional Films & Names for Preview) · "
                  : `${NOMINATIONS_STATUS_NOTICE} · `}
                Scoring: {state.scoringMode === "weighted" ? "Big Six = 3 pts, Writing/Features = 2 pts, Craft/Shorts = 1 pt (42 max)" : "1 pt per category (24 max)"}
              </p>
            </div>
            <div className="ob-print-meta">
              <div>
                <strong>Player:</strong>{" "}
                {printMode === "filled-picks" ? activePlayer?.name || "____________" : "__________________"}
              </div>
              <div>
                <strong>Tiebreaker (min):</strong>{" "}
                {printMode === "filled-picks" && activePlayer?.tiebreakerMinutes
                  ? `${activePlayer.tiebreakerMinutes} min`
                  : "________"}
              </div>
            </div>
          </div>
        </div>

        <div className="ob-print-grid">
          {BALLOT_CATEGORIES.map((cat) => {
            const filled = (state.nominees[cat.id] ?? []).map((s) => s.trim()).filter(Boolean);
            const pick = activePlayer?.picks[cat.id]?.trim() ?? "";
            const pts = getCategoryPoints(cat, state.scoringMode);
            return (
              <div key={`print-${cat.id}`} className="ob-print-cat">
                <div className="ob-print-cat-head">
                  <span>{cat.name}</span>
                  <span>
                    {pts} pt{pts > 1 ? "s" : ""}
                  </span>
                </div>
                {filled.length > 0 ? (
                  <ul className="ob-print-list">
                    {filled.map((nom, idx) => {
                      const checked = printMode === "filled-picks" && pick === nom;
                      return (
                        <li key={idx}>
                          <span className="ob-print-box">{checked ? "☑" : "☐"}</span>
                          <span className={checked ? "ob-print-picked" : ""}>{nom}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="ob-print-blank">
                    {printMode === "filled-picks" && pick ? (
                      <p className="ob-print-picked">☑ {pick}</p>
                    ) : (
                      <>
                        <div className="ob-print-line">☐ __________________________________</div>
                        <div className="ob-print-line">☐ __________________________________</div>
                        <div className="ob-print-line">☐ __________________________________</div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {printMode === "filled-picks" && state.players.length > 1 && (
          <div className="ob-print-board">
            <h2>Watch-Party Scoreboard Snapshot</h2>
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Points</th>
                  <th>Correct</th>
                  <th>Tiebreaker</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((r) => (
                  <tr key={`pb-${r.playerId}`}>
                    <td>#{r.rank}</td>
                    <td>{r.name}</td>
                    <td>{r.points}</td>
                    <td>
                      {r.correctCount}/{r.revealedCount}
                    </td>
                    <td>{r.tiebreakerMinutes ? `${r.tiebreakerMinutes} min` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="ob-print-footer">
          Printable 2027 Oscar Ballot &amp; Friends Scoreboard · https://randomtopics.app/oscar-ballot ·{" "}
          {NON_AFFILIATION_DISCLAIMER}
        </div>
      </div>
    </section>
  );
}
