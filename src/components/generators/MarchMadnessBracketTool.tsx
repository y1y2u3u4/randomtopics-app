"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BRACKET_GAMES,
  BRACKET_STATUS_NOTICE,
  NON_AFFILIATION_DISCLAIMER,
  REGIONS,
  ROUND_META,
  STORAGE_KEY,
  STRATEGY_MODES,
  compareBrackets,
  computeBracketStats,
  createInitialBracketState,
  decodeBracketHash,
  encodeBracketHash,
  fillFullBracket,
  fillRound,
  formatBracketPlainText,
  formatTeamsForEditor,
  getTemplateTeams,
  parseCustomTeamList,
  pickGameWinner,
  resolveBracket,
  teamId,
  type BracketState,
  type PickSide,
  type RegionId,
  type ResolvedGame,
  type RoundIndex,
  type StrategyMode,
  type TeamSlot,
} from "@/data/marchMadnessBracket";
import { track } from "@/lib/track";

/** Original geometric court-and-bracket vector emblem (zero trademarks). */
function CourtBracketEmblem({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="17" stroke="#00e5ff" strokeWidth="2.2" fill="rgba(0,229,255,0.08)" />
      <path d="M5.5 20H34.5" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 3.5V36.5" stroke="#00e5ff" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="2 2.5" />
      <path d="M10.5 7.5C14.5 11.8 14.5 28.2 10.5 32.5" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M29.5 7.5C25.5 11.8 25.5 28.2 29.5 32.5" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="16.5" y="16.5" width="7" height="7" rx="1.8" fill="#061220" stroke="#34d399" strokeWidth="1.8" />
    </svg>
  );
}

function drawRoundedRect(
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

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 3 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

/** Render a crisp 1080×1350 shareable PNG poster locally via HTML5 Canvas. */
function renderBracketPngDataUrl(state: BracketState): string {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const stats = computeBracketStats(state);
  const modeMeta = STRATEGY_MODES.find((m) => m.id === state.mode) ?? STRATEGY_MODES[1];

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#07101f");
  bg.addColorStop(0.55, "#0d1a31");
  bg.addColorStop(1, "#07101d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative court arcs (original geometric art)
  ctx.save();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.08)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W / 2, -60, 420, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, H + 80, 440, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.07)";
  ctx.beginPath();
  ctx.arc(W / 2, 430, 270, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer card frame
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 34);
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Pill Badge
  drawRoundedRect(ctx, 84, 84, 490, 50, 25);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#67e8f9";
  ctx.font = "700 21px system-ui, -apple-system, sans-serif";
  ctx.fillText("2027 RANDOM BRACKET · 64 TEAMS", 112, 116);

  // Mode badge top right
  drawRoundedRect(ctx, W - 365, 84, 281, 50, 25);
  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.45)";
  ctx.stroke();
  ctx.fillStyle = "#fcd34d";
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${modeMeta.short.toUpperCase()} · ${state.chaos}% CHAOS`, W - 224, 116);
  ctx.textAlign = "left";

  // Bracket Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 54px system-ui, -apple-system, sans-serif";
  ctx.fillText(fitText(ctx, state.title || "My 2027 Bracket", W - 168), 84, 212);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Selection Sunday March 14, 2027 · 1–16 Seed Bracket Simulation", 84, 252);

  // Champion Showcase Card
  drawRoundedRect(ctx, 84, 294, W - 168, 256, 28);
  const champGrad = ctx.createLinearGradient(84, 294, W - 84, 550);
  champGrad.addColorStop(0, "rgba(0, 229, 255, 0.18)");
  champGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.14)");
  champGrad.addColorStop(1, "rgba(52, 211, 153, 0.14)");
  ctx.fillStyle = champGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#fcd34d";
  ctx.font = "800 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("🏆  2027 BRACKET CHAMPION", 124, 348);

  if (stats.champion) {
    // Seed badge
    drawRoundedRect(ctx, 124, 378, 108, 64, 16);
    ctx.fillStyle = "#00e5ff";
    ctx.fill();
    ctx.fillStyle = "#06101c";
    ctx.font = "900 34px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`#${stats.champion.seed}`, 178, 422);
    ctx.textAlign = "left";

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px system-ui, -apple-system, sans-serif";
    ctx.fillText(fitText(ctx, stats.champion.name, W - 380), 254, 428);

    const regMeta = REGIONS.find((r) => r.id === stats.champion?.region);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 25px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      `${regMeta?.label ?? "Region"} Champion · ${stats.pickedCount}/63 Games Picked`,
      124,
      504,
    );
  } else {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "800 44px system-ui, -apple-system, sans-serif";
    ctx.fillText("Not Crowned Yet", 124, 434);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("Generate or click teams to crown your 2027 Champion", 124, 496);
  }

  // Final Four Section
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "800 26px system-ui, -apple-system, sans-serif";
  ctx.fillText("FINAL FOUR", 84, 608);

  const cardW = (W - 168 - 24) / 2;
  const cardH = 148;
  REGIONS.forEach((region, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 84 + col * (cardW + 24);
    const y = 632 + row * (cardH + 22);
    const winner = stats.finalFour[region.id];

    drawRoundedRect(ctx, x, y, cardW, cardH, 22);
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fill();
    ctx.strokeStyle = region.accentHex;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = region.accentHex;
    ctx.font = "800 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(region.label.toUpperCase(), x + 26, y + 40);

    if (winner) {
      drawRoundedRect(ctx, x + 26, y + 60, 66, 46, 12);
      ctx.fillStyle = region.accentHex;
      ctx.fill();
      ctx.fillStyle = "#06101c";
      ctx.font = "900 24px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`#${winner.seed}`, x + 59, y + 92);
      ctx.textAlign = "left";

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(fitText(ctx, winner.name, cardW - 128), x + 108, y + 94);
    } else {
      ctx.fillStyle = "#64748b";
      ctx.font = "700 28px system-ui, -apple-system, sans-serif";
      ctx.fillText("TBD", x + 26, y + 96);
    }
  });

  // Upset Score & Chaos Meter Card
  const meterY = 994;
  drawRoundedRect(ctx, 84, meterY, W - 168, 218, 26);
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.fillText("UPSET INDEX", 120, meterY + 46);
  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 44px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${stats.upsetScore}/100`, 120, meterY + 98);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "800 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(stats.upsetTier.toUpperCase(), 310, meterY + 94);

  ctx.textAlign = "right";
  ctx.fillStyle = "#67e8f9";
  ctx.font = "800 28px system-ui, -apple-system, sans-serif";
  ctx.fillText(`${stats.upsetCount} Upsets · ${stats.doubleDigitS16} S16 Cinderellas`, W - 120, meterY + 94);
  ctx.textAlign = "left";

  // Progress bar track
  const barX = 120;
  const barY = meterY + 122;
  const barW = W - 240;
  drawRoundedRect(ctx, barX, barY, barW, 20, 10);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();

  const fillW = Math.max(24, Math.round((barW * stats.upsetScore) / 100));
  drawRoundedRect(ctx, barX, barY, fillW, 20, 10);
  const barGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
  barGrad.addColorStop(0, "#34d399");
  barGrad.addColorStop(0.5, "#f59e0b");
  barGrad.addColorStop(1, "#f43f5e");
  ctx.fillStyle = barGrad;
  ctx.fill();

  // Biggest upset line
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  const upsetText = stats.biggestUpset
    ? `🔥 Biggest Upset: #${stats.biggestUpset.winner.seed} ${stats.biggestUpset.winner.name} over #${stats.biggestUpset.loser.seed} ${stats.biggestUpset.loser.name} (${stats.biggestUpset.roundLabel})`
    : "No upsets picked yet — slide Chaos higher to unleash Cinderellas";
  ctx.fillText(fitText(ctx, upsetText, W - 240), 120, meterY + 186);

  // Footer
  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 21px system-ui, -apple-system, sans-serif";
  ctx.fillText("randomtopics.app/march-madness-bracket-generator", 84, H - 78);
  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  ctx.font = "500 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("Unofficial entertainment tool · Not affiliated with NCAA", W - 84, H - 78);
  ctx.textAlign = "left";

  return canvas.toDataURL("image/png");
}

function MatchupCard({
  game,
  highlight,
  readOnly,
  onPick,
  compact = false,
}: {
  game: ResolvedGame;
  highlight: boolean;
  readOnly: boolean;
  onPick: (gameId: string, side: PickSide) => void;
  compact?: boolean;
}) {
  const renderRow = (team: TeamSlot | null, side: PickSide) => {
    const isWinner = game.pick === side && Boolean(team);
    const isLoser = game.pick !== null && game.pick !== side && Boolean(team);
    const disabled = readOnly || !team;

    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onPick(game.def.id, side)}
        className={`w-full flex items-center justify-between gap-2 text-left transition-all ${
          compact ? "px-2 py-1.5 text-xs" : "px-2.5 py-2 text-xs sm:text-sm min-h-[38px]"
        } ${
          isWinner
            ? "bg-[#00e5ff]/16 text-[#f8fafc] font-bold"
            : isLoser
              ? "bg-transparent text-[#94a3b8] line-through decoration-white/30"
              : team
                ? "bg-transparent text-[#e2e8f0] hover:bg-white/[0.06]"
                : "bg-transparent text-[#64748b] cursor-default"
        }`}
        aria-pressed={isWinner}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center justify-center rounded font-mono font-bold shrink-0 ${
              compact ? "w-5 h-4 text-[10px]" : "w-6 h-5 text-[11px]"
            } ${
              isWinner
                ? "bg-[#00e5ff] text-[#05131f]"
                : "bg-white/10 text-[#cbd5e1]"
            }`}
          >
            {team ? team.seed : "–"}
          </span>
          <span className="truncate">{team ? team.name : "TBD"}</span>
        </span>
        {isWinner && (
          <span className="shrink-0 flex items-center gap-1">
            {game.isUpset && (
              <span className="rounded bg-[#f59e0b]/25 border border-[#f59e0b]/50 px-1.5 py-0.5 text-[10px] font-extrabold text-[#fcd34d]">
                UPSET
              </span>
            )}
            <span className="text-[#00e5ff] font-bold" aria-hidden="true">
              ✓
            </span>
          </span>
        )}
      </button>
    );
  };

  return (
    <div
      className={`rounded-xl border overflow-hidden transition-all duration-300 ${
        highlight
          ? "border-[#00e5ff] shadow-[0_0_0_2px_rgba(0,229,255,0.28)] bg-[#0f1f36]"
          : game.isUpset
            ? "border-[#f59e0b]/45 bg-[#0d1729]"
            : "border-white/12 bg-[#0c1525]"
      }`}
    >
      {renderRow(game.teamA, "A")}
      <div className="h-px bg-white/10" />
      {renderRow(game.teamB, "B")}
    </div>
  );
}

export default function MarchMadnessBracketTool() {
  const [state, setState] = useState<BracketState>(() => createInitialBracketState("seeds", "historical"));
  const [hydrated, setHydrated] = useState(false);

  // Shared read-only link view
  const [sharedBracket, setSharedBracket] = useState<BracketState | null>(null);
  const [viewSharedOnly, setViewSharedOnly] = useState(false);

  // UI view state
  const [activeTab, setActiveTab] = useState<RegionId | "final-four">("east");
  const [mobileRoundFilter, setMobileRoundFilter] = useState<"all" | 0 | 1 | 2 | 3>("all");
  const [boardLayout, setBoardLayout] = useState<"region" | "full">("region");
  const [showTeamEditor, setShowTeamEditor] = useState(false);
  const [customPasteText, setCustomPasteText] = useState("");
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [printMode, setPrintMode] = useState<"filled" | "blank">("filled");
  const [pngPreviewUrl, setPngPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [activeRevealRound, setActiveRevealRound] = useState<RoundIndex | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const autoPlayTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Hydrate from URL hash/query (#b=...) or localStorage
  useEffect(() => {
    let active = true;
    let decoded: BracketState | null = null;
    let restored: BracketState | null = null;
    try {
      const hashOrQuery = window.location.hash || window.location.search;
      decoded = hashOrQuery ? decodeBracketHash(hashOrQuery) : null;

      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BracketState>;
        if (parsed && parsed.teams && parsed.picks) {
          const base = createInitialBracketState(
            parsed.template === "mascots" ? "mascots" : "seeds",
            parsed.mode ?? "historical",
          );
          restored = {
            title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.slice(0, 48) : base.title,
            template: parsed.template ?? base.template,
            mode: parsed.mode ?? base.mode,
            chaos: typeof parsed.chaos === "number" ? Math.max(0, Math.min(100, parsed.chaos)) : base.chaos,
            teams: { ...base.teams, ...parsed.teams },
            picks: parsed.picks,
          };
        }
      }
    } catch {
      // Ignore storage or hash parse errors
    }

    queueMicrotask(() => {
      if (!active) return;
      if (decoded) {
        setSharedBracket(decoded);
        setViewSharedOnly(true);
      }
      if (restored) {
        setState(restored);
      }
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  // Persist user's own editable bracket locally
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, hydrated]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (autoPlayTimerRef.current) window.clearTimeout(autoPlayTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const displayedState = viewSharedOnly && sharedBracket ? sharedBracket : state;
  const resolved = useMemo(() => resolveBracket(displayedState), [displayedState]);
  const stats = useMemo(() => computeBracketStats(displayedState), [displayedState]);
  const comparison = useMemo(
    () => (sharedBracket ? compareBrackets(sharedBracket, state) : null),
    [sharedBracket, state],
  );

  // Determine next unfilled round for Step Next Round button
  const nextStepRound: RoundIndex | null = useMemo(() => {
    for (let r = 0; r <= 5; r++) {
      if (stats.roundPickedCounts[r] < ROUND_META[r].gameCount) {
        return r as RoundIndex;
      }
    }
    return null;
  }, [stats.roundPickedCounts]);

  const stopAutoPlay = useCallback(() => {
    if (autoPlayTimerRef.current) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    setIsAutoPlaying(false);
    setActiveRevealRound(null);
  }, []);

  const handleSelectMode = (mode: StrategyMode) => {
    stopAutoPlay();
    const meta = STRATEGY_MODES.find((m) => m.id === mode);
    setViewSharedOnly(false);
    setState((prev) => ({
      ...prev,
      mode,
      chaos: meta ? meta.defaultChaos : prev.chaos,
    }));
  };

  const handleGenerateAll = () => {
    stopAutoPlay();
    setViewSharedOnly(false);
    setState((prev) => fillFullBracket(prev));
    setActiveRevealRound(5);
    window.setTimeout(() => setActiveRevealRound(null), 900);
    track("generate_success", {
      tool_type: "march_madness_bracket",
      generator: "march_madness_bracket",
      content_source: state.mode,
    });
    showToast("All 63 games filled! Click any team to tweak or export PNG/PDF.");
  };

  const handleStepNextRound = () => {
    stopAutoPlay();
    setViewSharedOnly(false);
    const targetRound: RoundIndex = nextStepRound ?? 0;
    setState((prev) => {
      const base = nextStepRound === null ? { ...prev, picks: {} } : prev;
      return fillRound(base, targetRound, Math.random, true);
    });
    setActiveRevealRound(targetRound);
    if (targetRound >= 4) setActiveTab("final-four");
    window.setTimeout(() => setActiveRevealRound(null), 900);
    track("generate_success", {
      tool_type: "march_madness_bracket",
      generator: "march_madness_bracket",
      content_source: `step_r${targetRound}`,
    });
    showToast(`Revealed ${ROUND_META[targetRound].name}!`);
  };

  const handleAutoPlayRounds = () => {
    if (isAutoPlaying) {
      stopAutoPlay();
      return;
    }
    setViewSharedOnly(false);
    setIsAutoPlaying(true);

    // Start fresh so the user watches Round of 64 -> Champion unfold
    let workingState: BracketState = { ...state, picks: {} };
    setState(workingState);

    const runStep = (round: number) => {
      if (round > 5) {
        setIsAutoPlaying(false);
        setActiveRevealRound(null);
        track("generate_success", {
          tool_type: "march_madness_bracket",
          generator: "march_madness_bracket",
          content_source: `autoplay_${workingState.mode}`,
        });
        showToast("Tournament complete! Champion crowned.");
        return;
      }
      const r = round as RoundIndex;
      workingState = fillRound(workingState, r, Math.random, true);
      setState(workingState);
      setActiveRevealRound(r);
      if (r >= 4) setActiveTab("final-four");

      autoPlayTimerRef.current = window.setTimeout(() => runStep(round + 1), 460);
    };

    runStep(0);
  };

  const handleClearPicks = () => {
    stopAutoPlay();
    setViewSharedOnly(false);
    setState((prev) => ({ ...prev, picks: {} }));
    showToast("Cleared all picks. Team names kept intact.");
  };

  const handlePickGame = (gameId: string, side: PickSide) => {
    if (viewSharedOnly) return;
    stopAutoPlay();
    setState((prev) => pickGameWinner(prev, gameId, side));
  };

  const handleSwitchTemplate = (tpl: "seeds" | "mascots") => {
    stopAutoPlay();
    setViewSharedOnly(false);
    const teams = getTemplateTeams(tpl);
    setState((prev) => ({ ...prev, template: tpl, teams }));
    setCustomPasteText(formatTeamsForEditor(teams));
    setPasteNotice(
      tpl === "mascots"
        ? "Loaded 64 original fictional mascot placeholders (not real 2027 schools)."
        : "Switched to clean Seed #1–#16 generic template.",
    );
  };

  const handleApplyCustomPaste = () => {
    const { teams, updatedCount } = parseCustomTeamList(customPasteText, state.teams);
    if (updatedCount === 0) {
      setPasteNotice("Paste at least one team name per line first.");
      return;
    }
    setViewSharedOnly(false);
    setState((prev) => ({ ...prev, template: "custom", teams }));
    setPasteNotice(`Loaded ${updatedCount} custom team names and auto-saved locally.`);
    showToast(`Applied ${updatedCount} custom teams!`);
  };

  const handleTeamRename = (id: string, value: string) => {
    setViewSharedOnly(false);
    setState((prev) => ({
      ...prev,
      template: "custom",
      teams: { ...prev.teams, [id]: value.slice(0, 32) },
    }));
  };

  const handleCopyShareLink = async () => {
    const token = encodeBracketHash(displayedState);
    const url = `${window.location.origin}/march-madness-bracket-generator#b=${token}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Read-only share link copied! Send it to friends to compare.");
    } catch {
      window.location.hash = `b=${token}`;
      showToast("Share link placed in your address bar — copy the URL to share.");
    }
    track("share_result", {
      tool_type: "march_madness_bracket",
      share_method: "url_hash",
    });
  };

  const handleCopyText = async () => {
    const text = formatBracketPlainText(displayedState);
    try {
      await navigator.clipboard.writeText(text);
      showToast("Bracket summary copied to clipboard!");
    } catch {
      showToast("Copy unavailable in this browser context.");
    }
    track("copy_result", {
      tool_type: "march_madness_bracket",
    });
  };

  const handleDownloadPng = () => {
    const dataUrl = renderBracketPngDataUrl(displayedState);
    if (!dataUrl) {
      showToast("Canvas export unavailable.");
      return;
    }
    setPngPreviewUrl(dataUrl);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "2027-march-madness-bracket-card.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    track("share_result", {
      tool_type: "march_madness_bracket",
      share_method: "png_card_1080x1350",
    });
    showToast("Downloaded 1080×1350 PNG share card!");
  };

  const handlePrint = (mode: "filled" | "blank") => {
    setPrintMode(mode);
    window.setTimeout(() => {
      window.print();
    }, 60);
    track("share_result", {
      tool_type: "march_madness_bracket",
      share_method: `print_${mode}`,
    });
  };

  const handleCloneShared = () => {
    if (!sharedBracket) return;
    setState({
      ...sharedBracket,
      title: `${sharedBracket.title} (Remix)`.slice(0, 48),
    });
    setViewSharedOnly(false);
    if (window.location.hash.includes("b=")) {
      window.history.replaceState(null, "", "/march-madness-bracket-generator");
    }
    showToast("Cloned friend's bracket — now fully editable!");
  };

  const handleRollCompare = () => {
    setViewSharedOnly(false);
    setState((prev) => {
      const base = sharedBracket
        ? { ...prev, teams: { ...sharedBracket.teams }, template: sharedBracket.template }
        : prev;
      return fillFullBracket(base);
    });
    track("generate_success", {
      tool_type: "march_madness_bracket",
      generator: "march_madness_bracket",
      content_source: "friend_compare_roll",
    });
    showToast("Rolled your bracket! Check your friend comparison above.");
  };

  const regionGames = (region: RegionId, round: 0 | 1 | 2 | 3) =>
    BRACKET_GAMES.filter((g) => g.region === region && g.round === round).map((g) => resolved[g.id]);

  const ffGames = [resolved["ff-0"], resolved["ff-1"]];
  const champGame = resolved["champ-0"];

  const activeRegionMeta = REGIONS.find((r) => r.id === activeTab);

  return (
    <section className="max-w-6xl mx-auto px-3 sm:px-6 pb-8">
      {/* Screen UI (hidden when printing dedicated bracket sheet) */}
      <div data-mm-bracket-controls className="space-y-4">
        {/* Honest 2027 Tournament Declaration Banner */}
        <div className="rounded-2xl border border-[#00e5ff]/30 bg-[#0a1628]/90 px-4 py-3 flex items-start gap-3">
          <CourtBracketEmblem className="w-7 h-7 shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs sm:text-sm leading-relaxed text-[#dbeafe]">
            <p className="font-semibold text-[#f8fafc]">{BRACKET_STATUS_NOTICE}</p>
            <p className="text-[#94a3b8] text-xs mt-0.5">
              100% browser-local &amp; zero AI — your custom teams and picks stay private in your browser.
            </p>
          </div>
        </div>

        {/* Shared Read-Only Comparison Banner */}
        {sharedBracket && (
          <div className="rounded-2xl border border-[#f59e0b]/45 bg-[#1c1608]/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#fcd34d]">
                  {viewSharedOnly ? "Read-Only Shared Bracket" : "Comparing Against Friend's Bracket"}
                </p>
                <p className="text-sm sm:text-base font-bold text-[#f8fafc] mt-0.5">
                  {sharedBracket.title} · Champion:{" "}
                  <span className="text-[#00e5ff]">
                    {computeBracketStats(sharedBracket).champion
                      ? `#${computeBracketStats(sharedBracket).champion!.seed} ${computeBracketStats(sharedBracket).champion!.name}`
                      : "TBD"}
                  </span>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setViewSharedOnly((v) => !v)}
                  className="rounded-xl border border-white/20 bg-[#152238] px-3 py-2 text-xs font-bold text-[#f8fafc] hover:bg-[#1e304f] transition"
                >
                  {viewSharedOnly ? "Switch to My Bracket" : "View Friend's Picks"}
                </button>
                <button
                  type="button"
                  onClick={handleRollCompare}
                  className="rounded-xl bg-[#f59e0b] px-3.5 py-2 text-xs font-extrabold text-[#090d16] hover:bg-[#fbbf24] transition"
                >
                  Roll Mine &amp; Compare
                </button>
                <button
                  type="button"
                  onClick={handleCloneShared}
                  className="rounded-xl bg-[#00e5ff] px-3.5 py-2 text-xs font-extrabold text-[#05131f] hover:bg-[#38eeff] transition"
                >
                  Clone &amp; Remix
                </button>
              </div>
            </div>

            {comparison && comparison.sharedGames > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-xs">
                <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2">
                  <span className="text-[#94a3b8]">Pick Agreement</span>
                  <div className="font-extrabold text-[#f8fafc] text-sm">
                    {comparison.matchPct}% ({comparison.matchingWinners}/{comparison.sharedGames})
                  </div>
                </div>
                <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2">
                  <span className="text-[#94a3b8]">Same Champion?</span>
                  <div className="font-extrabold text-sm text-[#fcd34d]">
                    {comparison.sameChampion ? "Yes — Twin Pick!" : "No — Rival Picks"}
                  </div>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl bg-black/30 border border-white/10 px-3 py-2">
                  <span className="text-[#94a3b8]">Friend Upset Score</span>
                  <div className="font-extrabold text-sm text-[#67e8f9]">
                    {computeBracketStats(sharedBracket).upsetScore}/100 ({computeBracketStats(sharedBracket).upsetTier})
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Tactile Control Deck */}
        <div className="glass-card p-4 sm:p-5 space-y-4">
          {/* Strategy Modes */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#94a3b8]">
                1. Pick Your Bracket Strategy
              </span>
              <div className="flex items-center gap-2">
                <label htmlFor="mm-bracket-title" className="sr-only">
                  Bracket Name
                </label>
                <input
                  id="mm-bracket-title"
                  type="text"
                  value={displayedState.title}
                  disabled={viewSharedOnly}
                  onChange={(e) => setState((prev) => ({ ...prev, title: e.target.value.slice(0, 48) }))}
                  placeholder="My 2027 Bracket"
                  className="rounded-lg border border-white/15 bg-[#0a1322] px-2.5 py-1 text-xs font-semibold text-[#f8fafc] placeholder-[#64748b] w-44 sm:w-52 focus:outline-none focus:border-[#00e5ff]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {STRATEGY_MODES.map((m) => {
                const selected = displayedState.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMode(m.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-all active:scale-[0.98] ${
                      selected
                        ? "border-[#00e5ff] bg-[#00e5ff]/14 text-[#f8fafc] shadow-[0_0_0_1px_rgba(0,229,255,0.35)]"
                        : "border-white/12 bg-[#0c1525] text-[#cbd5e1] hover:border-white/25 hover:bg-[#122038]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-extrabold">{m.label}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          selected ? "bg-[#00e5ff] text-[#05131f]" : "bg-white/10 text-[#cbd5e1]"
                        }`}
                      >
                        {m.defaultChaos}%
                      </span>
                    </div>
                    <p className="text-[11px] text-[#94a3b8] mt-1 leading-snug">{m.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chaos / Upset Slider */}
          <div className="rounded-xl border border-white/10 bg-[#0a1322]/90 px-3.5 py-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="mm-chaos-slider" className="text-xs sm:text-sm font-bold text-[#f8fafc]">
                Chaos / Upset Slider
              </label>
              <span className="rounded-full bg-[#f59e0b]/20 border border-[#f59e0b]/45 px-2.5 py-0.5 text-xs font-extrabold text-[#fcd34d]">
                {displayedState.chaos}% Chaos
              </span>
            </div>
            <input
              id="mm-chaos-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              value={displayedState.chaos}
              disabled={viewSharedOnly}
              onChange={(e) => {
                const val = Number(e.target.value);
                setState((prev) => ({
                  ...prev,
                  chaos: val,
                  mode: val === 100 ? "coinflip" : prev.mode === "coinflip" && val < 100 ? "historical" : prev.mode,
                }));
              }}
              className="w-full accent-[#00e5ff] cursor-pointer h-2 rounded-lg"
            />
            <div className="flex justify-between text-[11px] text-[#94a3b8] mt-1">
              <span>0% Pure Chalk</span>
              <span>40% Historical</span>
              <span>72% Cinderella</span>
              <span>100% Coin Flip</span>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleGenerateAll}
              className="flex-1 sm:flex-none rounded-xl bg-[#00e5ff] hover:bg-[#38eeff] active:scale-[0.98] text-[#05131f] font-extrabold text-sm px-5 py-3 transition shadow-[0_6px_22px_rgba(0,229,255,0.28)] cursor-pointer"
            >
              Generate Random Bracket
            </button>

            <button
              type="button"
              onClick={handleStepNextRound}
              className="rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#090d16] font-extrabold text-xs sm:text-sm px-4 py-3 transition cursor-pointer"
            >
              {nextStepRound !== null
                ? `Step: ${ROUND_META[nextStepRound].name}`
                : "Step: Restart R64"}
            </button>

            <button
              type="button"
              onClick={handleAutoPlayRounds}
              className="rounded-xl border border-white/20 bg-[#152238] hover:bg-[#1e304f] text-[#f8fafc] font-bold text-xs sm:text-sm px-4 py-3 transition cursor-pointer"
            >
              {isAutoPlaying ? "Stop Auto-Play" : "Animate Rounds"}
            </button>

            <button
              type="button"
              onClick={handleClearPicks}
              className="rounded-xl border border-white/15 bg-transparent hover:bg-white/[0.06] text-[#cbd5e1] font-semibold text-xs sm:text-sm px-3.5 py-3 transition cursor-pointer"
            >
              Clear Picks
            </button>
          </div>

          {/* Export, Share & Customize Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => handlePrint("filled")}
              className="rounded-lg border border-white/20 bg-[#132036] hover:bg-[#1c2d4a] text-[#f8fafc] font-semibold text-xs px-3 py-2 transition cursor-pointer"
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={() => handlePrint("blank")}
              className="rounded-lg border border-white/15 bg-[#0e182a] hover:bg-[#162540] text-[#e2e8f0] font-semibold text-xs px-3 py-2 transition cursor-pointer"
            >
              Print Blank 2027 Sheet
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="rounded-lg border border-[#34d399]/45 bg-[#0c2620] hover:bg-[#12362d] text-[#a7f3d0] font-bold text-xs px-3 py-2 transition cursor-pointer"
            >
              Download 1080×1350 PNG
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="rounded-lg border border-[#00e5ff]/40 bg-[#0b2333] hover:bg-[#103247] text-[#a5f3fc] font-bold text-xs px-3 py-2 transition cursor-pointer"
            >
              Copy Share Link
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="rounded-lg border border-white/15 bg-[#0e182a] hover:bg-[#162540] text-[#e2e8f0] font-semibold text-xs px-3 py-2 transition cursor-pointer"
            >
              Copy Text
            </button>
            <button
              type="button"
              onClick={() => {
                setShowTeamEditor((open) => {
                  if (!open) setCustomPasteText(formatTeamsForEditor(state.teams));
                  return !open;
                });
              }}
              className={`ml-auto rounded-lg border font-bold text-xs px-3 py-2 transition cursor-pointer ${
                showTeamEditor
                  ? "border-[#f59e0b] bg-[#f59e0b]/20 text-[#fcd34d]"
                  : "border-white/20 bg-[#132036] hover:bg-[#1c2d4a] text-[#f8fafc]"
              }`}
            >
              {showTeamEditor ? "Hide 64-Team Editor" : "Customize 64 Teams"}
            </button>
          </div>

          {/* Toast Feedback */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[#34d399]/45 bg-[#0b261e] px-3.5 py-2 text-xs font-semibold text-[#a7f3d0]"
            >
              {toast}
            </div>
          )}

          {/* Collapsible 64-Team Customizer Drawer */}
          {showTeamEditor && (
            <div className="rounded-2xl border border-white/15 bg-[#091221] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-extrabold text-[#f8fafc]">
                    64-Team Roster Template &amp; Custom School Paste
                  </h2>
                  <p className="text-xs text-[#94a3b8]">
                    Switch between generic Seed #1–#16 slots, fictional mascot placeholders, or paste your own 64 schools after Selection Sunday (March 14, 2027).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSwitchTemplate("seeds")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
                      state.template === "seeds"
                        ? "border-[#00e5ff] bg-[#00e5ff]/16 text-[#f8fafc]"
                        : "border-white/15 bg-[#121f35] text-[#cbd5e1]"
                    }`}
                  >
                    Seed #1–#16 Template
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchTemplate("mascots")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border transition ${
                      state.template === "mascots"
                        ? "border-[#f59e0b] bg-[#f59e0b]/18 text-[#fcd34d]"
                        : "border-white/15 bg-[#121f35] text-[#cbd5e1]"
                    }`}
                  >
                    Fictional Mascots Sample
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Bulk Paste */}
                <div className="space-y-2">
                  <label htmlFor="mm-paste-teams" className="block text-xs font-bold text-[#e2e8f0]">
                    Paste up to 64 schools (one per line, or grouped with East:/West:/South:/Midwest:)
                  </label>
                  <textarea
                    id="mm-paste-teams"
                    rows={10}
                    value={customPasteText}
                    onChange={(e) => setCustomPasteText(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#060d18] p-3 text-xs font-mono text-[#f8fafc] focus:outline-none focus:border-[#00e5ff]"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleApplyCustomPaste}
                      className="rounded-lg bg-[#00e5ff] text-[#05131f] font-extrabold text-xs px-4 py-2 hover:bg-[#38eeff] transition"
                    >
                      Apply Pasted Teams
                    </button>
                    {pasteNotice && <span className="text-xs text-[#67e8f9]">{pasteNotice}</span>}
                  </div>
                </div>

                {/* Quick inline region seed editor */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#e2e8f0]">
                    Quick Edit ({activeRegionMeta?.label ?? "East Region"} Seeds #1–#16)
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-1">
                    {Array.from({ length: 16 }, (_, idx) => {
                      const seed = idx + 1;
                      const reg: RegionId = activeRegionMeta?.id ?? "east";
                      const id = teamId(reg, seed);
                      return (
                        <div key={id} className="flex items-center gap-1.5">
                          <span className="w-6 text-right font-mono text-[11px] font-bold text-[#94a3b8]">
                            #{seed}
                          </span>
                          <input
                            type="text"
                            value={state.teams[id] ?? ""}
                            onChange={(e) => handleTeamRename(id, e.target.value)}
                            aria-label={`${reg} seed ${seed} team name`}
                            className="w-full min-w-0 rounded-lg border border-white/15 bg-[#060d18] px-2 py-1 text-xs text-[#f8fafc] focus:outline-none focus:border-[#00e5ff]"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Optional PNG Preview after download */}
          {pngPreviewUrl && (
            <div className="rounded-2xl border border-[#34d399]/35 bg-[#081523] p-4 flex flex-col sm:flex-row items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local canvas data URL */}
              <img
                src={pngPreviewUrl}
                alt="2027 March Madness bracket 1080 by 1350 PNG share card preview"
                className="w-40 sm:w-44 h-auto rounded-xl border border-white/15 shadow-lg"
              />
              <div className="space-y-2 text-center sm:text-left">
                <p className="text-sm font-extrabold text-[#f8fafc]">
                  1080×1350 Share Card Ready
                </p>
                <p className="text-xs text-[#94a3b8] max-w-sm">
                  Sized for Instagram Stories, TikTok, Discord, and group chats—shows your Champion, Final Four, and Upset Score.
                </p>
                <div className="flex flex-wrap justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="rounded-lg bg-[#00e5ff] text-[#05131f] font-extrabold text-xs px-3.5 py-2"
                  >
                    Download Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setPngPreviewUrl(null)}
                    className="rounded-lg border border-white/15 text-[#cbd5e1] text-xs px-3 py-2"
                  >
                    Close Preview
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Bracket Scoreboard Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="glass-card p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-bold">
              2027 Champion
            </div>
            <div className="mt-1 text-sm sm:text-base font-extrabold text-[#00e5ff] truncate">
              {stats.champion ? `#${stats.champion.seed} ${stats.champion.name}` : "Click Generate"}
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5">
              {stats.pickedCount}/63 games decided
            </div>
          </div>

          <div className="glass-card p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-bold">
              Final Four
            </div>
            <div className="mt-1 text-xs font-semibold text-[#f8fafc] leading-snug">
              {REGIONS.map((r) => {
                const w = stats.finalFour[r.id];
                return w ? `#${w.seed} ${w.name}` : `${r.short} TBD`;
              }).join(" · ")}
            </div>
          </div>

          <div className="glass-card p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-bold">
              Upsets Picked
            </div>
            <div className="mt-1 text-sm sm:text-base font-extrabold text-[#fcd34d]">
              {stats.upsetCount} Upsets
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5">
              {stats.doubleDigitR32} #10+ in R32 · {stats.doubleDigitS16} in Sweet 16
            </div>
          </div>

          <div className="glass-card p-3.5">
            <div className="text-[11px] uppercase tracking-wider text-[#94a3b8] font-bold">
              Upset Score
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-sm sm:text-base font-extrabold text-[#f8fafc]">
                {stats.upsetScore}/100
              </span>
              <span className="text-xs font-bold text-[#6ee7b7]">{stats.upsetTier}</span>
            </div>
            <div className="text-[11px] text-[#94a3b8] mt-0.5 truncate">
              {stats.biggestUpset
                ? `Top: #${stats.biggestUpset.winner.seed} over #${stats.biggestUpset.loser.seed} (${stats.biggestUpset.roundLabel})`
                : "Adjust Chaos Slider anytime"}
            </div>
          </div>
        </div>

        {/* Bracket Board Controls (Region Tabs + Layout Toggle) */}
        <div className="glass-card p-3.5 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Region / Final Four Tabs */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Bracket regions">
              {REGIONS.map((r) => {
                const isSelected = boardLayout === "region" && activeTab === r.id;
                const regChamp = stats.finalFour[r.id];
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => {
                      setBoardLayout("region");
                      setActiveTab(r.id);
                    }}
                    className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                      isSelected
                        ? "border-[#00e5ff] bg-[#00e5ff]/16 text-[#f8fafc]"
                        : "border-white/12 bg-[#0c1525] text-[#cbd5e1] hover:bg-[#14233c]"
                    }`}
                  >
                    {r.short}
                    {regChamp && (
                      <span className="ml-1.5 text-[11px] text-[#67e8f9] hidden sm:inline">
                        (#{regChamp.seed})
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                role="tab"
                aria-selected={boardLayout === "region" && activeTab === "final-four"}
                onClick={() => {
                  setBoardLayout("region");
                  setActiveTab("final-four");
                }}
                className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                  boardLayout === "region" && activeTab === "final-four"
                    ? "border-[#f59e0b] bg-[#f59e0b]/20 text-[#fcd34d]"
                    : "border-white/12 bg-[#0c1525] text-[#cbd5e1] hover:bg-[#14233c]"
                }`}
              >
                Final Four &amp; Title
              </button>
            </div>

            {/* Desktop Full-Tree Switcher */}
            <div className="hidden lg:flex items-center gap-1 rounded-xl border border-white/12 bg-[#0a1322] p-1">
              <button
                type="button"
                onClick={() => setBoardLayout("region")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  boardLayout === "region"
                    ? "bg-[#00e5ff] text-[#05131f]"
                    : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                Region View
              </button>
              <button
                type="button"
                onClick={() => setBoardLayout("full")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  boardLayout === "full"
                    ? "bg-[#00e5ff] text-[#05131f]"
                    : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                Full 64-Team Tree
              </button>
            </div>
          </div>

          {/* Mobile Round Filter (for zero-scroll 390px readability) */}
          {boardLayout === "region" && activeTab !== "final-four" && (
            <div className="flex flex-wrap gap-1.5 md:hidden">
              {(
                [
                  { id: "all", label: "All Rounds" },
                  { id: 0, label: "R64 (8)" },
                  { id: 1, label: "R32 (4)" },
                  { id: 2, label: "Sweet 16 (2)" },
                  { id: 3, label: "Elite 8 (1)" },
                ] as const
              ).map((item) => (
                <button
                  key={String(item.id)}
                  type="button"
                  onClick={() => setMobileRoundFilter(item.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold border ${
                    mobileRoundFilter === item.id
                      ? "border-[#00e5ff] bg-[#00e5ff]/15 text-[#f8fafc]"
                      : "border-white/12 bg-[#0b1424] text-[#94a3b8]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Region View */}
          {boardLayout === "region" && activeTab !== "final-four" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#94a3b8]">
                <span>
                  Click any team to advance them through the{" "}
                  <strong className="text-[#f8fafc]">{activeRegionMeta?.label}</strong>.
                </span>
                {stats.finalFour[activeTab] && (
                  <span className="font-bold text-[#67e8f9]">
                    Region Winner: #{stats.finalFour[activeTab]!.seed} {stats.finalFour[activeTab]!.name}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 items-stretch">
                {([0, 1, 2, 3] as const).map((rIdx) => {
                  const hideOnMobile = mobileRoundFilter !== "all" && mobileRoundFilter !== rIdx;
                  const games = regionGames(activeTab, rIdx);
                  return (
                    <div
                      key={rIdx}
                      className={`${hideOnMobile ? "hidden md:flex" : "flex"} flex-col`}
                    >
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#94a3b8] mb-2 flex items-center justify-between">
                        <span>{ROUND_META[rIdx].name}</span>
                        <span className="text-[11px] font-mono text-[#67e8f9]">
                          {games.filter((g) => g.winner).length}/{games.length}
                        </span>
                      </div>
                      <div className="flex-1 flex flex-col justify-around gap-2.5">
                        {games.map((game) => (
                          <MatchupCard
                            key={game.def.id}
                            game={game}
                            highlight={activeRevealRound === rIdx}
                            readOnly={viewSharedOnly}
                            onPick={handlePickGame}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Final Four & Championship View */}
          {boardLayout === "region" && activeTab === "final-four" && (
            <div className="space-y-5 py-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
                    Semifinal 1 · East vs. West
                  </div>
                  <MatchupCard
                    game={ffGames[0]}
                    highlight={activeRevealRound === 4}
                    readOnly={viewSharedOnly}
                    onPick={handlePickGame}
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#fcd34d] text-center">
                    🏆 2027 Championship Game
                  </div>
                  <MatchupCard
                    game={champGame}
                    highlight={activeRevealRound === 5}
                    readOnly={viewSharedOnly}
                    onPick={handlePickGame}
                  />
                  {stats.champion && (
                    <div className="rounded-xl border border-[#00e5ff]/50 bg-[#00e5ff]/12 p-3 text-center">
                      <div className="text-[11px] font-bold uppercase tracking-widest text-[#67e8f9]">
                        Bracket Champion
                      </div>
                      <div className="text-lg font-extrabold text-[#f8fafc] mt-0.5">
                        #{stats.champion.seed} {stats.champion.name}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#6ee7b7]">
                    Semifinal 2 · South vs. Midwest
                  </div>
                  <MatchupCard
                    game={ffGames[1]}
                    highlight={activeRevealRound === 4}
                    readOnly={viewSharedOnly}
                    onPick={handlePickGame}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Full 64-Team Tree (Desktop bounded scroll) */}
          {boardLayout === "full" && (
            <div className="overflow-x-auto max-w-full pb-2">
              <div className="min-w-[960px] space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  {REGIONS.map((r) => (
                    <div key={r.id} className="rounded-2xl border border-white/10 bg-[#091221] p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span
                          className="text-xs font-extrabold uppercase tracking-wider"
                          style={{ color: r.accentHex }}
                        >
                          {r.label}
                        </span>
                        <span className="text-[11px] text-[#94a3b8]">
                          Winner:{" "}
                          <strong className="text-[#f8fafc]">
                            {stats.finalFour[r.id]
                              ? `#${stats.finalFour[r.id]!.seed} ${stats.finalFour[r.id]!.name}`
                              : "TBD"}
                          </strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2">
                        {([0, 1, 2, 3] as const).map((rIdx) => (
                          <div key={rIdx} className="flex flex-col justify-around gap-1.5">
                            <div className="text-[10px] font-bold uppercase text-[#94a3b8] text-center">
                              {ROUND_META[rIdx].short}
                            </div>
                            {regionGames(r.id, rIdx).map((game) => (
                              <MatchupCard
                                key={game.def.id}
                                game={game}
                                highlight={activeRevealRound === rIdx}
                                readOnly={viewSharedOnly}
                                onPick={handlePickGame}
                                compact
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Final Four Row */}
                <div className="rounded-2xl border border-[#f59e0b]/35 bg-[#121622] p-4 grid grid-cols-3 gap-4 items-center">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#67e8f9] mb-1.5">
                      Semifinal 1 (East vs West)
                    </div>
                    <MatchupCard
                      game={ffGames[0]}
                      highlight={activeRevealRound === 4}
                      readOnly={viewSharedOnly}
                      onPick={handlePickGame}
                      compact
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#fcd34d] mb-1.5 text-center">
                      🏆 Championship
                    </div>
                    <MatchupCard
                      game={champGame}
                      highlight={activeRevealRound === 5}
                      readOnly={viewSharedOnly}
                      onPick={handlePickGame}
                      compact
                    />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[#6ee7b7] mb-1.5">
                      Semifinal 2 (South vs Midwest)
                    </div>
                    <MatchupCard
                      game={ffGames[1]}
                      highlight={activeRevealRound === 4}
                      readOnly={viewSharedOnly}
                      onPick={handlePickGame}
                      compact
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Ink-Friendly Printable 64-Team Sheet (hidden on screen, shown in @media print) */}
      <div data-mm-bracket-print className="hidden print:block">
        <div className="mm-print-header">
          <div>
            <h1>
              {printMode === "blank"
                ? "2027 March Madness Blank 64-Team Bracket"
                : `${displayedState.title || "My 2027 Bracket"} — Filled 64-Team Picks`}
            </h1>
            <p className="mm-print-sub">{BRACKET_STATUS_NOTICE}</p>
          </div>
          <div className="mm-print-meta">
            <div>Name: _________________________</div>
            <div>Title Total Pts Tiebreaker: _______</div>
          </div>
        </div>

        <div className="mm-print-regions">
          {REGIONS.map((region) => {
            const r64 = regionGames(region.id, 0);
            const r32 = regionGames(region.id, 1);
            const s16 = regionGames(region.id, 2);
            const e8 = regionGames(region.id, 3)[0];
            return (
              <div key={region.id} className="mm-print-region">
                <div className="mm-print-region-title">{region.label}</div>
                <div className="mm-print-cols">
                  <div className="mm-print-col">
                    <div className="mm-print-col-head">Round of 64</div>
                    {r64.map((g) => (
                      <div key={g.def.id} className="mm-print-match">
                        <div>#{g.teamA?.seed} {g.teamA?.name}</div>
                        <div>#{g.teamB?.seed} {g.teamB?.name}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mm-print-col">
                    <div className="mm-print-col-head">Round of 32</div>
                    {r32.map((g) => (
                      <div key={g.def.id} className="mm-print-match">
                        <div>{printMode === "filled" && g.teamA ? `#${g.teamA.seed} ${g.teamA.name}` : "____________"}</div>
                        <div>{printMode === "filled" && g.teamB ? `#${g.teamB.seed} ${g.teamB.name}` : "____________"}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mm-print-col">
                    <div className="mm-print-col-head">Sweet 16</div>
                    {s16.map((g) => (
                      <div key={g.def.id} className="mm-print-match">
                        <div>{printMode === "filled" && g.teamA ? `#${g.teamA.seed} ${g.teamA.name}` : "____________"}</div>
                        <div>{printMode === "filled" && g.teamB ? `#${g.teamB.seed} ${g.teamB.name}` : "____________"}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mm-print-col">
                    <div className="mm-print-col-head">Elite 8 Winner</div>
                    <div className="mm-print-match mm-print-winner-box">
                      <div>
                        {printMode === "filled" && e8?.winner
                          ? `#${e8.winner.seed} ${e8.winner.name}`
                          : "____________"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mm-print-finals">
          <div className="mm-print-final-box">
            <strong>Final Four (East vs West):</strong>{" "}
            {printMode === "filled" && ffGames[0]?.winner
              ? `#${ffGames[0].winner.seed} ${ffGames[0].winner.name}`
              : "____________________"}
          </div>
          <div className="mm-print-final-box mm-print-champ-box">
            <strong>2027 Champion:</strong>{" "}
            {printMode === "filled" && stats.champion
              ? `#${stats.champion.seed} ${stats.champion.name}`
              : "____________________"}
          </div>
          <div className="mm-print-final-box">
            <strong>Final Four (South vs Midwest):</strong>{" "}
            {printMode === "filled" && ffGames[1]?.winner
              ? `#${ffGames[1].winner.seed} ${ffGames[1].winner.name}`
              : "____________________"}
          </div>
        </div>

        <div className="mm-print-footer">
          randomtopics.app/march-madness-bracket-generator · {NON_AFFILIATION_DISCLAIMER}
        </div>
      </div>
    </section>
  );
}
