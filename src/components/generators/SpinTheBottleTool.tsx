"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BOTTLE_THEMES,
  PLAYER_PRESETS,
  SECTOR_COLORS,
  SPIN_PACKS,
  SPIN_PROMPTS,
  type BottleThemeId,
  type SpinModeId,
  type SpinPrompt,
} from "@/data/spinTheBottle";
import {
  DEFAULT_PLAYERS,
  MAX_PLAYERS,
  MIN_PLAYERS,
  computeSpinPlan,
  dampedSpinProgress,
  getPromptsForMode,
  pickNextPrompt,
  sanitizePlayerName,
  sectorCenterAngle,
  sectorIndexFromAngle,
  shuffleList,
} from "@/lib/generators/spinTheBottle";
import { renderSpinPartyCardDataUrl } from "@/lib/generators/spinTheBottleCard";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

interface SpinHistoryEntry {
  round: number;
  playerName: string;
  playerColor: string;
  prompt: SpinPrompt;
}

const VIEW_SIZE = 440;
const CENTER = VIEW_SIZE / 2;
const TABLE_RADIUS = 196;
const SEAT_RADIUS = 152;
const MAX_HISTORY = 30;

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function wedgePath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
}

function truncateSeatLabel(name: string, playerCount: number): string {
  const limit = playerCount >= 13 ? 7 : playerCount >= 9 ? 9 : 11;
  return name.length > limit ? `${name.slice(0, limit - 1)}…` : name;
}

export default function SpinTheBottleTool() {
  const [players, setPlayers] = useState<string[]>(() => [...DEFAULT_PLAYERS]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [mode, setMode] = useState<SpinModeId>("all");
  const [bottleThemeId, setBottleThemeId] = useState<BottleThemeId>("emerald");
  const [avoidRepeats, setAvoidRepeats] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);

  const [bottleAngle, setBottleAngle] = useState<number>(0);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [liveSector, setLiveSector] = useState<number | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activePrompt, setActivePrompt] = useState<SpinPrompt | null>(null);
  const [roundCount, setRoundCount] = useState<number>(0);
  const [usedPlayerIndices, setUsedPlayerIndices] = useState<number[]>([]);
  const [history, setHistory] = useState<SpinHistoryEntry[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<"prompt" | "history" | null>(null);

  const angleRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const usedPromptIdsRef = useRef<Set<string>>(new Set());
  const soundEnabledRef = useRef<boolean>(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTick = useCallback(
    (progress: number) => {
      if (!soundEnabledRef.current) return;
      const ctx = ensureAudioContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        // Pitch softens slightly as the bottle slows down
        osc.frequency.setValueAtTime(760 - progress * 240, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.024);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.026);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.028);
      } catch {
        /* Web Audio is purely decorative */
      }
    },
    [ensureAudioContext],
  );

  const playWinChime = useCallback(() => {
    if (!soundEnabledRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99];
      const base = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = base + idx * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.08, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.34);
      });
    } catch {
      /* Web Audio is purely decorative */
    }
  }, [ensureAudioContext]);

  const sanitizedPlayers = useMemo(
    () => players.map((name, idx) => sanitizePlayerName(name, idx)),
    [players],
  );

  const activeTheme = BOTTLE_THEMES[bottleThemeId];
  const activePackListCount = useMemo(() => getPromptsForMode(mode).length, [mode]);
  const usedSet = useMemo(() => new Set(usedPlayerIndices), [usedPlayerIndices]);
  const remainingUnpicked = Math.max(0, sanitizedPlayers.length - usedPlayerIndices.filter((i) => i < sanitizedPlayers.length).length);

  const finishSpin = useCallback(
    (finalIndex: number, finalAngle: number, didResetCycle: boolean, currentPlayers: readonly string[], currentMode: SpinModeId) => {
      angleRef.current = finalAngle;
      setBottleAngle(finalAngle);
      setIsSpinning(false);
      setLiveSector(finalIndex);
      setSelectedIndex(finalIndex);

      const { prompt, resetDeck } = pickNextPrompt({
        mode: currentMode,
        usedPromptIds: usedPromptIdsRef.current,
      });
      if (resetDeck) {
        usedPromptIdsRef.current = new Set([prompt.id]);
      } else {
        usedPromptIdsRef.current.add(prompt.id);
      }
      setActivePrompt(prompt);

      const nextRound = roundCount + 1;
      setRoundCount(nextRound);

      const winnerName = currentPlayers[finalIndex] ?? `Player ${finalIndex + 1}`;
      const winnerColor = SECTOR_COLORS[finalIndex % SECTOR_COLORS.length];

      setUsedPlayerIndices((prev) => {
        if (!avoidRepeats) return prev;
        if (didResetCycle) return [finalIndex];
        return prev.includes(finalIndex) ? prev : [...prev, finalIndex];
      });

      setHistory((prev) =>
        [
          {
            round: nextRound,
            playerName: winnerName,
            playerColor: winnerColor,
            prompt,
          },
          ...prev,
        ].slice(0, MAX_HISTORY),
      );

      setStatusMessage(
        didResetCycle
          ? `New table cycle started — landed on ${winnerName}!`
          : `Landed on ${winnerName}!`,
      );

      playWinChime();

      track("generate_success", {
        tool_type: "spin_the_bottle",
        generator_category: currentMode,
      });
      try {
        window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
      } catch {
        /* ignore */
      }
    },
    [avoidRepeats, playWinChime, roundCount],
  );

  const triggerSpin = useCallback(() => {
    if (isSpinning) return;
    if (sanitizedPlayers.length < MIN_PLAYERS) return;

    if (soundEnabledRef.current) {
      ensureAudioContext();
    }

    const startAngle = angleRef.current;
    const plan = computeSpinPlan({
      currentAngle: startAngle,
      playerCount: sanitizedPlayers.length,
      usedIndices: usedSet,
      avoidRepeats,
    });

    setIsSpinning(true);
    setStatusMessage("Spinning the bottle…");

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const duration = prefersReducedMotion ? 450 : plan.durationMs;

    const startTime = performance.now();
    let lastSector = sectorIndexFromAngle(startAngle, sanitizedPlayers.length);
    const snapshotPlayers = [...sanitizedPlayers];
    const snapshotMode = mode;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = dampedSpinProgress(t);
      const current = startAngle + (plan.targetAngle - startAngle) * eased;

      angleRef.current = current;
      setBottleAngle(current);

      const currentSector = sectorIndexFromAngle(current, snapshotPlayers.length);
      if (currentSector !== lastSector) {
        lastSector = currentSector;
        setLiveSector(currentSector);
        playTick(t);
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        finishSpin(plan.targetIndex, plan.targetAngle, plan.resetCycle, snapshotPlayers, snapshotMode);
      }
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);
  }, [avoidRepeats, ensureAudioContext, finishSpin, isSpinning, mode, playTick, sanitizedPlayers, usedSet]);

  // Keyboard Spacebar shortcut (ignored inside inputs/textareas/selects/buttons)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          tag === "BUTTON" ||
          tag === "A" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      event.preventDefault();
      triggerSpin();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [triggerSpin]);

  const handleSwapPrompt = useCallback(() => {
    if (selectedIndex === null) return;
    const { prompt, resetDeck } = pickNextPrompt({
      mode,
      usedPromptIds: usedPromptIdsRef.current,
    });
    if (resetDeck) {
      usedPromptIdsRef.current = new Set([prompt.id]);
    } else {
      usedPromptIdsRef.current.add(prompt.id);
    }
    setActivePrompt(prompt);
    const playerName = sanitizedPlayers[selectedIndex] ?? `Player ${selectedIndex + 1}`;
    const playerColor = SECTOR_COLORS[selectedIndex % SECTOR_COLORS.length];
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const [latest, ...rest] = prev;
      return [{ ...latest, playerName, playerColor, prompt }, ...rest];
    });
  }, [mode, sanitizedPlayers, selectedIndex]);

  const handleAddPlayer = () => {
    if (players.length >= MAX_PLAYERS) return;
    const cleaned = newPlayerName.trim().replace(/\s+/g, " ").slice(0, 22);
    const nextName = cleaned || `Player ${players.length + 1}`;
    setPlayers((prev) => [...prev, nextName]);
    setNewPlayerName("");
  };

  const handleUpdatePlayer = (index: number, value: string) => {
    setPlayers((prev) => prev.map((name, i) => (i === index ? value.slice(0, 22) : name)));
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= MIN_PLAYERS || isSpinning) return;
    setPlayers((prev) => prev.filter((_, i) => i !== index));
    setUsedPlayerIndices([]);
    setSelectedIndex(null);
    setLiveSector(null);
  };

  const handleShuffleSeats = () => {
    if (isSpinning) return;
    setPlayers((prev) => shuffleList(prev));
    setUsedPlayerIndices([]);
    setSelectedIndex(null);
    setLiveSector(null);
    setStatusMessage("Seats shuffled around the table.");
  };

  const handleLoadPreset = (names: readonly string[]) => {
    if (isSpinning) return;
    setPlayers([...names]);
    setUsedPlayerIndices([]);
    setSelectedIndex(null);
    setLiveSector(null);
    setStatusMessage(`Loaded ${names.length}-player table.`);
  };

  const handleCopyPrompt = async () => {
    if (selectedIndex === null || !activePrompt) return;
    const winnerName = sanitizedPlayers[selectedIndex] ?? `Player ${selectedIndex + 1}`;
    const packMeta = SPIN_PACKS.find((p) => p.id === activePrompt.pack);
    const kindPrefix = activePrompt.kind ? `[${activePrompt.kind.toUpperCase()}] ` : "";
    const text = `Spin the Bottle (Round #${roundCount}) — ${winnerName}: ${kindPrefix}${activePrompt.text} (${packMeta?.label ?? "Clean Party"} · randomtopics.app/spin-the-bottle)`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey("prompt");
      track("copy_result", { tool_type: "spin_the_bottle" });
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setStatusMessage("Copy failed — select the text manually.");
    }
  };

  const handleCopyHistory = async () => {
    if (history.length === 0) return;
    const lines = history.map((entry) => {
      const kind = entry.prompt.kind ? ` [${entry.prompt.kind.toUpperCase()}]` : "";
      return `Round #${entry.round} — ${entry.playerName}${kind}: ${entry.prompt.text}`;
    });
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedKey("history");
      track("copy_result", { tool_type: "spin_the_bottle", reason: "history" });
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setStatusMessage("Copy failed — select the text manually.");
    }
  };

  const handleExportPng = () => {
    if (selectedIndex === null || !activePrompt) return;
    const winnerName = sanitizedPlayers[selectedIndex] ?? `Player ${selectedIndex + 1}`;
    const dataUrl = renderSpinPartyCardDataUrl({
      playerName: winnerName,
      playerIndex: selectedIndex,
      players: sanitizedPlayers,
      bottleAngle,
      prompt: activePrompt,
      roundNumber: roundCount,
      bottleThemeId,
    });
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `spin-the-bottle-round-${roundCount}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setStatusMessage("Downloaded 1080×1350 PNG party card!");
    track("share_result", { tool_type: "spin_the_bottle", share_method: "png_card" });
  };

  const activePackMeta = activePrompt
    ? SPIN_PACKS.find((p) => p.id === activePrompt.pack) ?? SPIN_PACKS[0]
    : null;
  const winnerName =
    selectedIndex !== null ? sanitizedPlayers[selectedIndex] ?? `Player ${selectedIndex + 1}` : null;
  const winnerColor =
    selectedIndex !== null ? SECTOR_COLORS[selectedIndex % SECTOR_COLORS.length] : "#38bdf8";

  const span = 360 / sanitizedPlayers.length;

  return (
    <section
      aria-label="Interactive Spin the Bottle game"
      className="max-w-5xl mx-auto px-3 sm:px-6 pb-8"
    >
      {/* Top Pack Selector & Preferences Bar */}
      <div className="glass-card p-3 sm:p-4 mb-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Prompt pack mode">
            <button
              type="button"
              onClick={() => setMode("all")}
              aria-pressed={mode === "all"}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                mode === "all"
                  ? "bg-[#38bdf8] text-[#090d1a] border-[#38bdf8]"
                  : "bg-slate-900/70 text-slate-100 border-white/15 hover:border-white/35"
              }`}
            >
              ✨ Mix All ({SPIN_PROMPTS.length})
            </button>
            {SPIN_PACKS.map((pack) => {
              const active = mode === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setMode(pack.id)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                    active
                      ? "bg-[#38bdf8] text-[#090d1a] border-[#38bdf8]"
                      : "bg-slate-900/70 text-slate-100 border-white/15 hover:border-white/35"
                  }`}
                >
                  <span aria-hidden="true" className="mr-1">{pack.emoji}</span>
                  {pack.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) ensureAudioContext();
              }}
              aria-pressed={soundEnabled}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                soundEnabled
                  ? "bg-emerald-400/20 text-emerald-200 border-emerald-400/60"
                  : "bg-slate-900/70 text-slate-200 border-white/15 hover:border-white/35"
              }`}
            >
              {soundEnabled ? "🔊 Sound: On" : "🔇 Sound: Off"}
            </button>

            <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/70 border border-white/15 p-1">
              {(Object.keys(BOTTLE_THEMES) as BottleThemeId[]).map((id) => {
                const t = BOTTLE_THEMES[id];
                const active = bottleThemeId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBottleThemeId(id)}
                    aria-pressed={active}
                    title={t.label}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-white text-slate-950"
                        : "text-slate-200 hover:text-white"
                    }`}
                  >
                    {id === "emerald" ? "Emerald" : id === "gold" ? "NYE Gold" : "Cobalt"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] gap-5 items-start">
        {/* LEFT COLUMN: Tabletop Spinner + Result Card */}
        <div className="space-y-4">
          <div className="glass-card p-4 sm:p-6 flex flex-col items-center">
            {/* Fixed aspect-square SVG Tabletop prevents any CLS */}
            <div className="relative w-full max-w-[420px] aspect-square select-none">
              <svg
                viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
                className="w-full h-full overflow-visible"
                role="img"
                aria-label={`Spin the bottle tabletop with ${sanitizedPlayers.length} players`}
              >
                <defs>
                  <radialGradient id="stbTableFelt" cx="50%" cy="48%" r="54%">
                    <stop offset="0%" stopColor="#1e293b" />
                    <stop offset="68%" stopColor="#0f172a" />
                    <stop offset="100%" stopColor="#080d1a" />
                  </radialGradient>
                  <linearGradient id="stbBottleBody" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={activeTheme.bodyStart} />
                    <stop offset="50%" stopColor={activeTheme.bodyMid} />
                    <stop offset="100%" stopColor={activeTheme.bodyEnd} />
                  </linearGradient>
                  <linearGradient id="stbGlassShine" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                  <filter id="stbBottleShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#000000" floodOpacity="0.55" />
                  </filter>
                  <filter id="stbTipGlow" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Outer decorative brass/slate rim */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={TABLE_RADIUS + 14}
                  fill="#0b1120"
                  stroke="rgba(148,163,184,0.35)"
                  strokeWidth="3"
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={TABLE_RADIUS + 4}
                  fill="url(#stbTableFelt)"
                  stroke="rgba(56,189,248,0.35)"
                  strokeWidth="2"
                />

                {/* Player Sector Wedges */}
                {sanitizedPlayers.map((playerName, idx) => {
                  const centerDeg = sectorCenterAngle(idx, sanitizedPlayers.length);
                  const startDeg = centerDeg - span / 2;
                  const endDeg = centerDeg + span / 2;
                  const color = SECTOR_COLORS[idx % SECTOR_COLORS.length];
                  const isLive = liveSector === idx;
                  const isWinner = !isSpinning && selectedIndex === idx;
                  const isAlreadyUsed = avoidRepeats && usedSet.has(idx) && !isWinner;
                  const seatPos = polarToCartesian(CENTER, CENTER, SEAT_RADIUS, centerDeg);
                  const badgeW = sanitizedPlayers.length >= 13 ? 58 : sanitizedPlayers.length >= 9 ? 70 : 84;
                  const badgeH = sanitizedPlayers.length >= 13 ? 24 : 28;
                  const shortName = truncateSeatLabel(playerName, sanitizedPlayers.length);

                  return (
                    <g key={`sector-${idx}`}>
                      <path
                        d={wedgePath(CENTER, CENTER, TABLE_RADIUS, startDeg, endDeg)}
                        fill={
                          isWinner
                            ? `${color}48`
                            : isLive
                              ? `${color}30`
                              : idx % 2 === 0
                                ? "rgba(255,255,255,0.035)"
                                : "rgba(15,23,42,0.28)"
                        }
                        stroke={isWinner ? color : "rgba(255,255,255,0.12)"}
                        strokeWidth={isWinner ? 2.5 : 1}
                      />

                      {/* Outer rim tick dot */}
                      {(() => {
                        const rimDot = polarToCartesian(CENTER, CENTER, TABLE_RADIUS - 8, centerDeg);
                        return (
                          <circle
                            cx={rimDot.x}
                            cy={rimDot.y}
                            r={isWinner ? 5.5 : isLive ? 4.5 : 3}
                            fill={color}
                            opacity={isAlreadyUsed ? 0.35 : 1}
                          />
                        );
                      })()}

                      {/* Player seat pill badge */}
                      <g
                        transform={`translate(${seatPos.x.toFixed(2)}, ${seatPos.y.toFixed(2)})`}
                        opacity={isAlreadyUsed ? 0.58 : 1}
                      >
                        <rect
                          x={-badgeW / 2}
                          y={-badgeH / 2}
                          width={badgeW}
                          height={badgeH}
                          rx={badgeH / 2}
                          fill={isWinner ? color : "rgba(9,13,26,0.92)"}
                          stroke={isWinner ? "#ffffff" : isLive ? color : `${color}aa`}
                          strokeWidth={isWinner ? 2.2 : 1.4}
                        />
                        <text
                          x="0"
                          y="0.5"
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill={isWinner ? "#090d1a" : "#f8fafc"}
                          fontSize={sanitizedPlayers.length >= 13 ? "10.5" : "12"}
                          fontWeight="700"
                          style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
                        >
                          {shortName}
                        </text>
                      </g>
                    </g>
                  );
                })}

                {/* Center tabletop medallion */}
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r="44"
                  fill="rgba(15,23,42,0.88)"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="1.5"
                />
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r="36"
                  fill="none"
                  stroke="rgba(56,189,248,0.22)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Interactive Rotating Glass Bottle */}
                <g
                  transform={`rotate(${bottleAngle.toFixed(2)} ${CENTER} ${CENTER})`}
                  filter="url(#stbBottleShadow)"
                  onClick={triggerSpin}
                  role="button"
                  tabIndex={0}
                  aria-label={isSpinning ? "Bottle is spinning" : "Click bottle to spin"}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerSpin();
                    }
                  }}
                  style={{ cursor: isSpinning ? "wait" : "pointer", outline: "none" }}
                >
                  {/* Directional pointer glow at tip of bottle neck */}
                  <polygon
                    points={`${CENTER},${CENTER - 122} ${CENTER - 8},${CENTER - 106} ${CENTER + 8},${CENTER - 106}`}
                    fill={activeTheme.tipGlow}
                    filter="url(#stbTipGlow)"
                    opacity={isSpinning ? 1 : 0.9}
                  />

                  {/* Bottle silhouette (clean sparkling glass soda bottle) */}
                  <path
                    d={[
                      `M ${CENTER - 11} ${CENTER - 94}`,
                      `L ${CENTER + 11} ${CENTER - 94}`,
                      `L ${CENTER + 13} ${CENTER - 48}`,
                      `C ${CENTER + 14} ${CENTER - 28}, ${CENTER + 28} ${CENTER - 18}, ${CENTER + 28} ${CENTER + 4}`,
                      `L ${CENTER + 28} ${CENTER + 78}`,
                      `C ${CENTER + 28} ${CENTER + 94}, ${CENTER + 18} ${CENTER + 102}, ${CENTER} ${CENTER + 102}`,
                      `C ${CENTER - 18} ${CENTER + 102}, ${CENTER - 28} ${CENTER + 94}, ${CENTER - 28} ${CENTER + 78}`,
                      `L ${CENTER - 28} ${CENTER + 4}`,
                      `C ${CENTER - 28} ${CENTER - 18}, ${CENTER - 14} ${CENTER - 28}, ${CENTER - 13} ${CENTER - 48}`,
                      "Z",
                    ].join(" ")}
                    fill="url(#stbBottleBody)"
                    stroke={activeTheme.neckStroke}
                    strokeWidth="2"
                  />

                  {/* Specular glass reflection streak */}
                  <path
                    d={`M ${CENTER - 18} ${CENTER + 2} C ${CENTER - 18} ${CENTER - 12}, ${CENTER - 8} ${CENTER - 26}, ${CENTER - 7} ${CENTER - 86} L ${CENTER - 2} ${CENTER - 86} C ${CENTER - 3} ${CENTER - 26}, ${CENTER - 10} ${CENTER - 10}, ${CENTER - 10} ${CENTER + 84} L ${CENTER - 18} ${CENTER + 80} Z`}
                    fill="url(#stbGlassShine)"
                    opacity="0.7"
                  />

                  {/* Neck collar ring */}
                  <rect
                    x={CENTER - 12.5}
                    y={CENTER - 82}
                    width="25"
                    height="9"
                    rx="3"
                    fill={activeTheme.capFill}
                    opacity="0.92"
                  />

                  {/* Crimped metallic cap */}
                  <rect
                    x={CENTER - 12.5}
                    y={CENTER - 103}
                    width="25"
                    height="12"
                    rx="4"
                    fill={activeTheme.capFill}
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />

                  {/* Vintage soda label */}
                  <rect
                    x={CENTER - 20}
                    y={CENTER + 14}
                    width="40"
                    height="48"
                    rx="7"
                    fill={activeTheme.labelBg}
                    stroke={activeTheme.neckStroke}
                    strokeWidth="1.4"
                  />
                  <text
                    x={CENTER}
                    y={CENTER + 36}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={activeTheme.labelInk}
                    fontSize="11"
                    fontWeight="800"
                    letterSpacing="0.06em"
                    style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}
                  >
                    SPIN
                  </text>
                  <circle cx={CENTER} cy={CENTER + 51} r="3.5" fill={activeTheme.capFill} />

                  {/* Center pivot rivet */}
                  <circle cx={CENTER} cy={CENTER} r="5" fill="#f8fafc" stroke="#090d1a" strokeWidth="2" />
                </g>
              </svg>
            </div>

            {/* Primary Spin CTA & Quick Table Toggles */}
            <div className="w-full max-w-md mt-4 space-y-3">
              <button
                type="button"
                onClick={triggerSpin}
                disabled={isSpinning}
                data-testid="spin-bottle-btn"
                className="w-full py-3.5 px-6 rounded-xl font-extrabold text-base tracking-wide transition-transform active:scale-[0.98] disabled:opacity-65 cursor-pointer flex items-center justify-center gap-2.5 bg-[#38bdf8] bg-gradient-to-r from-[#38bdf8] via-[#34d399] to-[#fbbf24] text-[#090d1a] shadow-lg shadow-cyan-500/20"
              >
                <span>{isSpinning ? "Spinning…" : "Spin the Bottle"}</span>
                <kbd className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-bold rounded bg-[#090d1a]/15 text-[#090d1a] border border-[#090d1a]/25">
                  Space
                </kbd>
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-2 text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={avoidRepeats}
                    onChange={(e) => {
                      setAvoidRepeats(e.target.checked);
                      setUsedPlayerIndices([]);
                    }}
                    className="h-4 w-4 rounded accent-[#38bdf8]"
                  />
                  <span>No-repeat picks</span>
                  {avoidRepeats && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-cyan-200 border border-cyan-400/30 font-semibold">
                      {remainingUnpicked}/{sanitizedPlayers.length} left
                    </span>
                  )}
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleShuffleSeats}
                    disabled={isSpinning}
                    className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-100 border border-white/15 hover:border-white/35 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    🔀 Shuffle Seats
                  </button>
                  {avoidRepeats && usedPlayerIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setUsedPlayerIndices([]);
                        setStatusMessage("Reset turn cycle — everyone is back in.");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-900/80 text-slate-100 border border-white/15 hover:border-white/35 transition-colors cursor-pointer"
                    >
                      ↺ Reset Cycle
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Result & Prompt Spotlight Card (fixed min-height for 0 CLS) */}
          <div
            className="glass-card p-5 sm:p-6 min-h-[210px] flex flex-col justify-between"
            aria-live="polite"
            data-testid="spin-result-card"
          >
            {winnerName && activePrompt && activePackMeta ? (
              <>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-block w-3.5 h-3.5 rounded-full ring-2 ring-white/80"
                        style={{ backgroundColor: winnerColor }}
                        aria-hidden="true"
                      />
                      <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                        Round #{roundCount} · Bottle landed on
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-900/90 text-slate-100 border border-white/15">
                        {activePackMeta.emoji} {activePackMeta.shortLabel}
                      </span>
                      {activePrompt.kind && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase tracking-wide border ${
                            activePrompt.kind === "truth"
                              ? "bg-sky-500/20 text-sky-200 border-sky-400/50"
                              : "bg-pink-500/20 text-pink-200 border-pink-400/50"
                          }`}
                        >
                          {activePrompt.kind === "truth" ? "Clean Truth" : "Clean Dare"}
                        </span>
                      )}
                    </div>
                  </div>

                  <p
                    className="text-2xl sm:text-3xl font-extrabold text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                    data-testid="spin-winner-name"
                  >
                    {winnerName}
                  </p>

                  <p
                    className="text-base sm:text-lg leading-relaxed text-slate-100 font-medium"
                    data-testid="spin-prompt-text"
                  >
                    {activePrompt.text}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-4 mt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={triggerSpin}
                    disabled={isSpinning}
                    className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#38bdf8] text-[#090d1a] hover:bg-[#7dd3fc] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    🔄 Spin Again
                  </button>
                  <button
                    type="button"
                    onClick={handleSwapPrompt}
                    disabled={isSpinning}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-100 border border-white/15 hover:border-white/35 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    🎴 New Prompt
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-100 border border-white/15 hover:border-white/35 transition-colors cursor-pointer"
                  >
                    {copiedKey === "prompt" ? "✓ Copied" : "📋 Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPng}
                    className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-amber-400/15 text-amber-200 border border-amber-400/40 hover:bg-amber-400/25 transition-colors cursor-pointer"
                  >
                    🖼️ Save PNG (1080×1350)
                  </button>
                </div>
              </>
            ) : (
              <div className="my-auto text-center space-y-2 py-4">
                <p className="text-sm font-bold uppercase tracking-wider text-cyan-300">
                  Table Ready · {sanitizedPlayers.length} Players · {activePackListCount} Clean Prompts
                </p>
                <p className="text-base text-slate-100 font-medium max-w-md mx-auto">
                  Tap the glass bottle, click <strong>Spin the Bottle</strong>, or press{" "}
                  <strong>Space</strong> to pick the next player and deal a 100% brand-safe prompt.
                </p>
                <p className="text-xs text-slate-300">
                  {statusMessage || "Edit player names on the right or switch between 4 all-ages party decks above."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Player Roster (2-16) & Spin History */}
        <div className="space-y-4">
          {/* Player Roster Manager */}
          <div className="glass-card p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2
                className="text-base font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Players at the Table ({players.length}/{MAX_PLAYERS})
              </h2>
              <span className="text-xs text-slate-300">2–16 seats</span>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {PLAYER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset.names)}
                  disabled={isSpinning}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-100 border border-white/15 hover:border-cyan-400/50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Add Player Form */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddPlayer();
                  }
                }}
                maxLength={22}
                placeholder={players.length >= MAX_PLAYERS ? "Max 16 players reached" : "Add player name…"}
                disabled={players.length >= MAX_PLAYERS || isSpinning}
                aria-label="New player name"
                className="flex-1 min-w-0 rounded-lg bg-slate-950/90 border border-white/15 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#38bdf8]"
              />
              <button
                type="button"
                onClick={handleAddPlayer}
                disabled={players.length >= MAX_PLAYERS || isSpinning}
                className="px-3.5 py-2 rounded-lg text-sm font-bold bg-[#38bdf8] text-[#090d1a] hover:bg-[#7dd3fc] transition-colors cursor-pointer disabled:opacity-45 shrink-0"
              >
                + Add
              </button>
            </div>

            {/* Editable Seats List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[296px] overflow-y-auto pr-1">
              {players.map((name, idx) => {
                const color = SECTOR_COLORS[idx % SECTOR_COLORS.length];
                const pickedThisCycle = avoidRepeats && usedSet.has(idx);
                const isSelected = !isSpinning && selectedIndex === idx;
                return (
                  <div
                    key={`player-row-${idx}`}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 border transition-colors ${
                      isSelected
                        ? "bg-cyan-500/15 border-cyan-400/60"
                        : "bg-slate-950/60 border-white/10"
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => handleUpdatePlayer(idx, e.target.value)}
                      maxLength={22}
                      aria-label={`Player ${idx + 1} name`}
                      className="flex-1 min-w-0 bg-transparent text-sm font-medium text-white focus:outline-none"
                    />
                    {pickedThisCycle && (
                      <span
                        className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0"
                        title="Already picked in this cycle"
                      >
                        Done
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(idx)}
                      disabled={players.length <= MIN_PLAYERS || isSpinning}
                      aria-label={`Remove ${sanitizePlayerName(name, idx)}`}
                      className="w-6 h-6 rounded flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-30 cursor-pointer shrink-0"
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Spin History */}
          <div className="glass-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2
                className="text-base font-bold text-white"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Spin History ({history.length})
              </h2>
              {history.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyHistory}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-100 border border-white/15 hover:border-white/35 cursor-pointer"
                  >
                    {copiedKey === "history" ? "✓ Copied" : "Copy Log"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-900/80 text-slate-200 border border-white/15 hover:border-white/35 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-slate-300 py-2">
                No spins yet. Each round logs the selected player and prompt right here so nobody loses track.
              </p>
            ) : (
              <ol className="space-y-2 max-h-[260px] overflow-y-auto pr-1" data-testid="spin-history-list">
                {history.map((entry) => {
                  const pMeta = SPIN_PACKS.find((p) => p.id === entry.prompt.pack);
                  return (
                    <li
                      key={`hist-${entry.round}`}
                      className="rounded-lg bg-slate-950/70 border border-white/10 p-2.5 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-white">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: entry.playerColor }}
                            aria-hidden="true"
                          />
                          #{entry.round} · {entry.playerName}
                        </span>
                        <span className="text-[11px] text-slate-300">
                          {pMeta?.emoji} {entry.prompt.kind ? entry.prompt.kind.toUpperCase() : pMeta?.shortLabel}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed">{entry.prompt.text}</p>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
