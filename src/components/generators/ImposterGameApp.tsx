"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DISCUSSION_PRESETS,
  IMPOSTER_CATEGORIES,
  IMPOSTER_WORDS,
  MAX_IMPOSTER_PLAYERS,
  MIN_IMPOSTER_PLAYERS,
  clampImposterCount,
  clampPlayerCount,
  dealImposterRound,
  evaluateImposterVote,
  formatCountdown,
  formatZoomPlayerMessage,
  formatZoomRoomAnnouncement,
  maxImpostersForPlayers,
  type ImposterCategoryId,
  type ImposterOutcome,
  type ImposterPlayMode,
  type ImposterRoundState,
} from "@/lib/generators/imposterGame";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

type GamePhase = "setup" | "pass" | "discuss" | "vote" | "reveal";

const DEFAULT_NAMES = [
  "Player 1",
  "Player 2",
  "Player 3",
  "Player 4",
  "Player 5",
  "Player 6",
  "Player 7",
  "Player 8",
  "Player 9",
  "Player 10",
  "Player 11",
  "Player 12",
];

function playTone(freq: number, durationSec: number, muted: boolean): void {
  if (muted || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, Math.ceil(durationSec * 1000) + 120);
  } catch {
    // Web Audio is purely optional feedback.
  }
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below.
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.pointerEvents = "none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export default function ImposterGameApp() {
  const [phase, setPhase] = useState<GamePhase>("setup");
  const [playMode, setPlayMode] = useState<ImposterPlayMode>("pass");
  const [playerCount, setPlayerCount] = useState<number>(5);
  const [playerNames, setPlayerNames] = useState<string[]>([...DEFAULT_NAMES]);
  const [imposterCount, setImposterCount] = useState<1 | 2>(1);
  const [category, setCategory] = useState<ImposterCategoryId | "all">("all");
  const [hintEnabled, setHintEnabled] = useState<boolean>(true);
  const [discussionSeconds, setDiscussionSeconds] = useState<number>(120);
  const [muted, setMuted] = useState<boolean>(false);

  const [usedWordIds, setUsedWordIds] = useState<string[]>([]);
  const [roundNumber, setRoundNumber] = useState<number>(0);
  const [round, setRound] = useState<ImposterRoundState | null>(null);

  // Pass-and-play & Zoom remote dispatch state
  const [currentPassIndex, setCurrentPassIndex] = useState<number>(0);
  const [cardRevealed, setCardRevealed] = useState<boolean>(false);
  const [sentZoomIndices, setSentZoomIndices] = useState<number[]>([]);
  const [hostPeekIndex, setHostPeekIndex] = useState<number | null>(null);
  const [roomCopied, setRoomCopied] = useState<boolean>(false);

  // Discussion timer state
  const [secondsLeft, setSecondsLeft] = useState<number>(120);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Voting & Outcome state
  const [selectedSuspect, setSelectedSuspect] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<ImposterOutcome | null>(null);
  const [skippedVote, setSkippedVote] = useState<boolean>(false);

  // Session stats
  const [crewWins, setCrewWins] = useState<number>(0);
  const [imposterWins, setImposterWins] = useState<number>(0);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const maxImposters = useMemo(() => maxImpostersForPlayers(playerCount), [playerCount]);

  const handlePlayerCountChange = useCallback((nextRaw: number) => {
    const next = clampPlayerCount(nextRaw);
    setPlayerCount(next);
    setImposterCount((prev) => clampImposterCount(prev, next));
  }, []);

  const handleNameChange = useCallback((index: number, value: string) => {
    setPlayerNames((prev) => {
      const next = [...prev];
      next[index] = value.slice(0, 24);
      return next;
    });
  }, []);

  const startNewRound = useCallback(() => {
    const nextRoundNum = roundNumber + 1;
    const { round: dealt, nextUsedWordIds, reshuffled } = dealImposterRound({
      roundNumber: nextRoundNum,
      playerNames,
      playerCount,
      imposterCount,
      category,
      hintEnabled,
      discussionSeconds,
      usedWordIds,
    });

    setRoundNumber(nextRoundNum);
    setUsedWordIds(nextUsedWordIds);
    setRound(dealt);
    setCurrentPassIndex(0);
    setCardRevealed(false);
    setSentZoomIndices([]);
    setHostPeekIndex(null);
    setRoomCopied(false);
    setSecondsLeft(discussionSeconds);
    setTimerRunning(false);
    setSelectedSuspect(null);
    setOutcome(null);
    setSkippedVote(false);
    setPhase("pass");

    if (reshuffled) {
      showNotice("All words in this pack were played — reshuffled a fresh deck!");
    }

    track("generate_success", {
      generator: "imposter-game",
      generator_category: category,
      play_mode: playMode,
      players: dealt.players.length,
      imposters: dealt.imposterIndices.length,
      hint_enabled: hintEnabled,
    });
  }, [
    category,
    discussionSeconds,
    hintEnabled,
    imposterCount,
    playMode,
    playerCount,
    playerNames,
    roundNumber,
    showNotice,
    usedWordIds,
  ]);

  // Countdown tick during discussion
  useEffect(() => {
    if (phase !== "discuss" || !timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playTone(587.33, 0.35, muted);
          showNotice("Time's up! Cast your vote for the Imposter.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timerRunning, muted, showNotice]);

  const handleRevealCard = useCallback(() => {
    setCardRevealed(true);
    playTone(523.25, 0.08, muted);
  }, [muted]);

  const handleHideAndAdvance = useCallback(() => {
    if (!round) return;
    setCardRevealed(false);
    playTone(392, 0.07, muted);
    if (currentPassIndex + 1 < round.players.length) {
      setCurrentPassIndex((prev) => prev + 1);
    } else {
      setSecondsLeft(round.discussionSeconds);
      setTimerRunning(true);
      setPhase("discuss");
    }
  }, [currentPassIndex, muted, round]);

  const handleCopyZoomPlayerDM = useCallback(
    async (playerIndex: number) => {
      if (!round) return;
      const msg = formatZoomPlayerMessage(round, playerIndex);
      await copyTextSafe(msg);
      playTone(523.25, 0.07, muted);
      setSentZoomIndices((prev) => (prev.includes(playerIndex) ? prev : [...prev, playerIndex]));
      const playerName = round.players[playerIndex]?.name ?? `Player ${playerIndex + 1}`;
      showNotice(`Copied private DM for ${playerName} — paste into Zoom/Discord private chat!`);
    },
    [muted, round, showNotice],
  );

  const handleCopyZoomRoomAnnouncement = useCallback(async () => {
    if (!round) return;
    const msg = formatZoomRoomAnnouncement(round);
    await copyTextSafe(msg);
    playTone(587.33, 0.07, muted);
    setRoomCopied(true);
    showNotice("Copied spoiler-free round announcement & speaking order for group chat!");
  }, [muted, round, showNotice]);

  const handleStartDiscussionFromZoom = useCallback(() => {
    if (!round) return;
    setHostPeekIndex(null);
    setSecondsLeft(round.discussionSeconds);
    setTimerRunning(true);
    setPhase("discuss");
  }, [round]);

  const handleConfirmVote = useCallback(() => {
    if (!round || selectedSuspect === null) return;
    const result = evaluateImposterVote(round, selectedSuspect);
    setOutcome(result);
    setSkippedVote(false);
    if (result.winner === "crew") {
      setCrewWins((w) => w + 1);
      playTone(659.25, 0.28, muted);
    } else {
      setImposterWins((w) => w + 1);
      playTone(261.63, 0.32, muted);
    }
    setPhase("reveal");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    }
  }, [muted, round, selectedSuspect]);

  const handleSkipVoteReveal = useCallback(() => {
    if (!round) return;
    setOutcome(null);
    setSkippedVote(true);
    setPhase("reveal");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    }
  }, [round]);

  const turnOrderPlayers = useMemo(() => {
    if (!round) return [];
    const list = [];
    for (let i = 0; i < round.players.length; i++) {
      list.push(round.players[(round.startingPlayerIndex + i) % round.players.length]);
    }
    return list;
  }, [round]);

  const activePassPlayer = round ? round.players[currentPassIndex] : null;
  const nextPassPlayer =
    round && currentPassIndex + 1 < round.players.length
      ? round.players[currentPassIndex + 1]
      : null;

  const timerProgressPct = round
    ? Math.max(0, Math.min(100, (secondsLeft / Math.max(1, round.discussionSeconds)) * 100))
    : 0;

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8" data-imposter-app>
      <div className="glass-card p-5 sm:p-8 space-y-6">
        {/* Top status & mute strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-3 py-1 font-semibold text-[var(--text-primary)]">
              {phase === "setup" && "Step 1 · Game Setup"}
              {phase === "pass" &&
                round &&
                (playMode === "zoom"
                  ? `Step 2 · Zoom DM Dispatch (${sentZoomIndices.length}/${round.players.length})`
                  : `Step 2 · Pass Phone (${currentPassIndex + 1}/${round.players.length})`)}
              {phase === "discuss" && "Step 3 · Clue Discussion"}
              {phase === "vote" && "Step 4 · Group Vote"}
              {phase === "reveal" && "Step 5 · Imposter Reveal"}
            </span>
            {roundNumber > 0 && (
              <span className="rounded-full border border-white/10 bg-[var(--bg-secondary)] px-3 py-1 text-[var(--text-secondary)]">
                Round #{roundNumber} · Crew {crewWins} – Imposter {imposterWins}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {phase !== "setup" && (
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setCardRevealed(false);
                  setPhase("setup");
                }}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-white/30 hover:text-[var(--text-primary)] transition cursor-pointer"
              >
                Edit Setup
              </button>
            )}
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
            >
              {muted ? "🔇 Muted" : "🔊 Sound"}
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-4 py-2.5 text-xs sm:text-sm text-[var(--neon-cyan)] font-medium"
          >
            {notice}
          </div>
        )}

        {/* PHASE 1: SETUP */}
        {phase === "setup" && (
          <div className="space-y-6" data-testid="imposter-setup-view">
            {/* Play Mode Switcher: Pass & Play vs Zoom / Remote Host */}
            <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  How Are You Playing?
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {playMode === "pass"
                    ? "One device passed around the room"
                    : "Copy spoiler-free private DMs for Zoom / Discord"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-testid="imposter-mode-pass"
                  onClick={() => setPlayMode("pass")}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm font-bold transition cursor-pointer ${
                    playMode === "pass"
                      ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  📱 Pass &amp; Play (1 Phone)
                </button>
                <button
                  type="button"
                  data-testid="imposter-mode-zoom"
                  onClick={() => setPlayMode("zoom")}
                  className={`rounded-lg border px-3.5 py-2.5 text-left text-xs sm:text-sm font-bold transition cursor-pointer ${
                    playMode === "zoom"
                      ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-[var(--neon-pink)]"
                      : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  💻 Zoom / Remote Host DMs
                </button>
              </div>
            </div>

            {/* Players & Imposters row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-[var(--text-primary)]">
                    Players ({MIN_IMPOSTER_PLAYERS}–{MAX_IMPOSTER_PLAYERS})
                  </label>
                  <span className="text-lg font-extrabold text-[var(--neon-cyan)] tabular-nums">
                    {playerCount}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="imposter-players-minus"
                    onClick={() => handlePlayerCountChange(playerCount - 1)}
                    disabled={playerCount <= MIN_IMPOSTER_PLAYERS}
                    className="h-10 w-10 rounded-lg border border-white/15 bg-white/5 text-lg font-bold text-[var(--text-primary)] disabled:opacity-40 hover:border-[var(--neon-cyan)]/50 transition cursor-pointer"
                    aria-label="Decrease player count"
                  >
                    −
                  </button>
                  <input
                    type="range"
                    min={MIN_IMPOSTER_PLAYERS}
                    max={MAX_IMPOSTER_PLAYERS}
                    value={playerCount}
                    onChange={(e) => handlePlayerCountChange(Number(e.target.value))}
                    aria-label="Number of players"
                    className="flex-1 accent-[var(--neon-cyan)]"
                  />
                  <button
                    type="button"
                    data-testid="imposter-players-plus"
                    onClick={() => handlePlayerCountChange(playerCount + 1)}
                    disabled={playerCount >= MAX_IMPOSTER_PLAYERS}
                    className="h-10 w-10 rounded-lg border border-white/15 bg-white/5 text-lg font-bold text-[var(--text-primary)] disabled:opacity-40 hover:border-[var(--neon-cyan)]/50 transition cursor-pointer"
                    aria-label="Increase player count"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--text-primary)]">Imposters</span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {maxImposters === 1 ? "5+ players unlocks 2" : "1 or 2 imposters"}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {([1, 2] as const).map((cnt) => {
                    const disabled = cnt > maxImposters;
                    const active = imposterCount === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        disabled={disabled}
                        onClick={() => setImposterCount(cnt)}
                        className={`rounded-lg border px-3 py-2 text-sm font-semibold transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                          active
                            ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/15 text-[var(--text-primary)]"
                            : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        🕵️ {cnt} {cnt === 1 ? "Imposter" : "Imposters"}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category Hint & Timer row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">
                      Imposter Category Hint
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {hintEnabled
                        ? "Imposter sees the category name only (balanced)."
                        : "Hard Mode: Imposter sees zero hints."}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hintEnabled}
                    data-testid="imposter-hint-toggle"
                    onClick={() => setHintEnabled((v) => !v)}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                      hintEnabled
                        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)]"
                        : "border-white/20 bg-white/5 text-[var(--text-muted)]"
                    }`}
                  >
                    {hintEnabled ? "Hint ON" : "Hint OFF"}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-2.5">
                <span className="text-sm font-bold text-[var(--text-primary)] block">
                  Discussion Timer
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {DISCUSSION_PRESETS.map((secs) => {
                    const active = discussionSeconds === secs;
                    return (
                      <button
                        key={secs}
                        type="button"
                        onClick={() => setDiscussionSeconds(secs)}
                        className={`rounded-lg border py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                            : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        {secs / 60}m
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Category Deck Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  Word Pack ({IMPOSTER_WORDS.length} Original Words)
                </span>
                <span className="text-xs text-[var(--text-muted)]">Zero repeats per session</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCategory("all")}
                  className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    category === "all"
                      ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                      : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  ✨ All Categories ({IMPOSTER_WORDS.length})
                </button>
                {IMPOSTER_CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        active
                          ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                          : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {cat.emoji} {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Player Nicknames */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[var(--text-primary)]">
                  Player Nicknames (Optional)
                </span>
                <button
                  type="button"
                  onClick={() => setPlayerNames([...DEFAULT_NAMES])}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)] transition cursor-pointer"
                >
                  Reset names
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {Array.from({ length: playerCount }, (_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={playerNames[idx] ?? ""}
                    onChange={(e) => handleNameChange(idx, e.target.value)}
                    placeholder={`Player ${idx + 1}`}
                    maxLength={24}
                    aria-label={`Nickname for Player ${idx + 1}`}
                    className="w-full rounded-lg border border-white/10 bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                ))}
              </div>
            </div>

            {/* Start CTA */}
            <div className="pt-2">
              <button
                type="button"
                data-testid="imposter-deal-btn"
                onClick={startNewRound}
                className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-6 py-4 text-base sm:text-lg font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
              >
                🕵️ Deal Roles &amp; Start Round
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: PASS & PLAY PRIVACY REVEAL OR ZOOM DM DISPATCH */}
        {phase === "pass" && round && playMode === "zoom" && (
          <div className="space-y-5" data-testid="imposter-zoom-dispatch">
            <div className="rounded-2xl border border-[var(--neon-pink)]/35 bg-[var(--bg-secondary)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold text-[var(--neon-pink)]">
                    💻 Zoom / Remote Host Dispatch
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                    Tap <strong>Copy Private DM</strong> to paste each player&apos;s secret role
                    into Zoom Private Chat or Discord DM. Roles stay hidden so the host can play too!
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-bold text-[var(--neon-cyan)] tabular-nums">
                  Sent {sentZoomIndices.length} / {round.players.length}
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] transition-all duration-300"
                  style={{
                    width: `${(sentZoomIndices.length / Math.max(1, round.players.length)) * 100}%`,
                  }}
                />
              </div>

              <button
                type="button"
                data-testid="imposter-zoom-copy-room"
                onClick={handleCopyZoomRoomAnnouncement}
                className="w-full rounded-xl border border-[var(--neon-cyan)]/40 bg-[var(--neon-cyan)]/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/20 transition cursor-pointer"
              >
                {roomCopied
                  ? "✅ Copied Zoom Group Chat Announcement & Speaking Order"
                  : "📢 Copy Spoiler-Free Announcement & Speaking Order for Zoom Chat"}
              </button>
            </div>

            {/* Optional single-player private peek for a playing host */}
            {hostPeekIndex !== null && round.players[hostPeekIndex] && (
              <div
                data-testid="imposter-zoom-self-card"
                className={`rounded-2xl border p-5 text-center space-y-3 ${
                  round.players[hostPeekIndex].isImposter
                    ? "border-[var(--neon-pink)]/60 bg-gradient-to-b from-[rgba(255,46,151,0.16)] to-[var(--bg-secondary)]"
                    : "border-[var(--neon-cyan)]/50 bg-gradient-to-b from-[rgba(0,229,255,0.12)] to-[var(--bg-secondary)]"
                }`}
              >
                <p className="text-xs uppercase tracking-widest font-bold text-[var(--text-muted)]">
                  Private Peek · {round.players[hostPeekIndex].name}
                </p>
                {round.players[hostPeekIndex].isImposter ? (
                  <>
                    <p className="text-2xl font-extrabold text-[var(--neon-pink)]">
                      🕵️ You Are The Imposter!
                    </p>
                    <p className="text-xs sm:text-sm text-amber-200 font-semibold">
                      {round.hintEnabled
                        ? `Category Hint: ${round.categoryEmoji} ${round.categoryLabel}`
                        : "Hard Mode: No category hint!"}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase text-[var(--neon-cyan)]">
                      ✅ Civilian · Secret Word
                    </p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                      {round.secretWord.word}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {round.categoryEmoji} {round.categoryLabel}
                    </p>
                  </>
                )}
                <button
                  type="button"
                  data-testid="imposter-zoom-hide-peek"
                  onClick={() => setHostPeekIndex(null)}
                  className="rounded-lg bg-white px-5 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-slate-100 transition cursor-pointer"
                >
                  🔒 Hide My Card
                </button>
              </div>
            )}

            {/* Player DM Checklist Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {round.players.map((p) => {
                const sent = sentZoomIndices.includes(p.index);
                return (
                  <div
                    key={p.index}
                    className={`rounded-xl border p-3.5 flex items-center justify-between gap-2 transition ${
                      sent
                        ? "border-emerald-400/45 bg-emerald-500/10"
                        : "border-white/10 bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {p.name}
                      </p>
                      <p
                        className={`text-[11px] font-semibold ${
                          sent ? "text-emerald-300" : "text-[var(--text-muted)]"
                        }`}
                      >
                        {sent ? "✓ Private DM copied" : "Role hidden · ready to copy"}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        data-testid={`imposter-zoom-copy-${p.index}`}
                        onClick={() => handleCopyZoomPlayerDM(p.index)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          sent
                            ? "border-emerald-400/50 bg-emerald-400/20 text-emerald-200"
                            : "border-[var(--neon-cyan)]/50 bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/25"
                        }`}
                      >
                        {sent ? "✓ Copied" : "📋 Copy DM"}
                      </button>
                      <button
                        type="button"
                        data-testid={`imposter-zoom-peek-${p.index}`}
                        onClick={() => {
                          setHostPeekIndex(p.index);
                          setSentZoomIndices((prev) =>
                            prev.includes(p.index) ? prev : [...prev, p.index],
                          );
                        }}
                        title="Peek only your own card if you are hosting and playing"
                        className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
                      >
                        👁️ Me
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="imposter-zoom-start-discuss-btn"
              onClick={handleStartDiscussionFromZoom}
              className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              🎙️ All Roles Sent — Start Discussion Timer
            </button>
          </div>
        )}

        {/* PHASE 2: PASS & PLAY PRIVACY REVEAL */}
        {phase === "pass" && round && playMode === "pass" && activePassPlayer && (
          <div className="space-y-5 text-center" data-testid="imposter-pass-view">
            {/* Progress bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Role Distribution</span>
                <span className="tabular-nums">
                  {currentPassIndex + 1} / {round.players.length}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] transition-all duration-300"
                  style={{
                    width: `${((currentPassIndex + (cardRevealed ? 1 : 0.4)) / round.players.length) * 100}%`,
                  }}
                />
              </div>
            </div>

            {!cardRevealed ? (
              <div className="rounded-2xl border border-white/15 bg-[var(--bg-secondary)] px-5 py-10 sm:py-12 space-y-5">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 text-3xl">
                  🙈
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-semibold">
                    Pass the phone privately
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Hand to {activePassPlayer.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto">
                    Privacy screen active. Make sure nobody else is peeking before you reveal your
                    secret role.
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="imposter-reveal-role-btn"
                  onClick={handleRevealCard}
                  className="w-full max-w-sm mx-auto rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-sky-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
                >
                  👁️ Hold / Tap to Reveal Role
                </button>
              </div>
            ) : (
              <div
                data-testid="imposter-role-card"
                className={`rounded-2xl border px-5 py-8 sm:py-10 space-y-5 ${
                  activePassPlayer.isImposter
                    ? "border-[var(--neon-pink)]/60 bg-gradient-to-b from-[rgba(255,46,151,0.16)] to-[var(--bg-secondary)]"
                    : "border-[var(--neon-cyan)]/50 bg-gradient-to-b from-[rgba(0,229,255,0.12)] to-[var(--bg-secondary)]"
                }`}
              >
                <p className="text-xs uppercase tracking-widest font-bold text-[var(--text-muted)]">
                  {activePassPlayer.name}&apos;s Secret Card
                </p>

                {activePassPlayer.isImposter ? (
                  <div className="space-y-3">
                    <span className="inline-block rounded-full bg-[var(--neon-pink)]/20 border border-[var(--neon-pink)]/50 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--neon-pink)]">
                      🕵️ You Are The Imposter
                    </span>
                    <h2
                      className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      Blend In &amp; Bluff!
                    </h2>
                    {round.hintEnabled ? (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-amber-200">
                        <span>Category Hint:</span>
                        <span>
                          {round.categoryEmoji} {round.categoryLabel}
                        </span>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-amber-200">
                        Hard Mode: No category hint — listen closely to the room!
                      </p>
                    )}
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                      You do not know the secret word. Give a vague, believable clue so nobody votes
                      you out.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <span className="inline-block rounded-full bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/50 px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[var(--neon-cyan)]">
                      ✅ Civilian · Secret Word
                    </span>
                    <h2
                      className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)]"
                      style={{ fontFamily: "var(--font-display)" }}
                      data-testid="imposter-secret-word"
                    >
                      {round.secretWord.word}
                    </h2>
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                      <span>{round.categoryEmoji}</span>
                      <span>{round.categoryLabel}</span>
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                      Give a subtle 1-word clue that proves you know the word without making it too
                      obvious to the Imposter.
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    data-testid="imposter-hide-pass-btn"
                    onClick={handleHideAndAdvance}
                    className="w-full max-w-sm mx-auto rounded-xl bg-white px-6 py-3.5 text-base font-extrabold text-slate-950 shadow-lg hover:bg-slate-100 transition cursor-pointer"
                  >
                    {nextPassPlayer
                      ? `🔒 Hide & Pass to ${nextPassPlayer.name}`
                      : "🔒 Hide & Start Discussion"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 3: DISCUSSION TIMER */}
        {phase === "discuss" && round && (
          <div className="space-y-6" data-testid="imposter-discuss-view">
            <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-[var(--bg-secondary)] p-5 sm:p-6 text-center space-y-4">
              <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="rounded-full bg-[var(--neon-cyan)]/15 px-3 py-1 font-bold text-[var(--neon-cyan)]">
                  🎙️ {round.players[round.startingPlayerIndex].name} speaks first!
                </span>
                <span className="rounded-full bg-white/10 px-3 py-1 text-[var(--text-secondary)]">
                  {round.imposterIndices.length}{" "}
                  {round.imposterIndices.length === 1 ? "Imposter" : "Imposters"} hidden
                </span>
                {round.hintEnabled && (
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[var(--text-secondary)]">
                    {round.categoryEmoji} {round.categoryLabel}
                  </span>
                )}
              </div>

              <div
                className={`text-5xl sm:text-6xl font-extrabold tabular-nums tracking-tight ${
                  secondsLeft <= 15 && secondsLeft > 0
                    ? "text-[var(--neon-pink)]"
                    : "text-[var(--text-primary)]"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
                data-testid="imposter-timer-display"
              >
                {formatCountdown(secondsLeft)}
              </div>

              <div className="h-2.5 w-full max-w-md mx-auto overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] transition-all duration-500"
                  style={{ width: `${timerProgressPct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="rounded-lg border border-[var(--neon-cyan)]/50 bg-[var(--neon-cyan)]/15 px-4 py-2 text-sm font-bold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/25 transition cursor-pointer"
                >
                  {timerRunning ? "⏸ Pause Timer" : "▶ Resume Timer"}
                </button>
                <button
                  type="button"
                  onClick={() => setSecondsLeft((s) => s + 30)}
                  className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
                >
                  +30s
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSecondsLeft(round.discussionSeconds);
                    setTimerRunning(false);
                  }}
                  className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Speaking order strip */}
            <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Suggested Clue Order
              </p>
              <div className="flex flex-wrap gap-2">
                {turnOrderPlayers.map((p, idx) => (
                  <span
                    key={p.index}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      idx === 0
                        ? "bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40"
                        : "bg-white/5 text-[var(--text-secondary)] border border-white/10"
                    }`}
                  >
                    {idx + 1}. {p.name}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              data-testid="imposter-start-vote-btn"
              onClick={() => {
                setTimerRunning(false);
                setPhase("vote");
              }}
              className="w-full rounded-xl bg-gradient-to-r from-[var(--neon-pink)] to-amber-400 px-6 py-4 text-base sm:text-lg font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
            >
              🗳️ Ready to Vote — Pick Suspect
            </button>
          </div>
        )}

        {/* PHASE 4: TAP-TO-VOTE ELIMINATION */}
        {phase === "vote" && round && (
          <div className="space-y-5" data-testid="imposter-vote-view">
            <div className="text-center space-y-1">
              <h2
                className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Who Is the Imposter?
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                Count 3–2–1 and point! Tap the group&apos;s top suspect below to eliminate and
                reveal.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {round.players.map((p) => {
                const selected = selectedSuspect === p.index;
                return (
                  <button
                    key={p.index}
                    type="button"
                    data-testid={`imposter-suspect-${p.index}`}
                    onClick={() => setSelectedSuspect(p.index)}
                    className={`rounded-xl border p-4 text-left transition cursor-pointer ${
                      selected
                        ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/20 shadow-md"
                        : "border-white/10 bg-[var(--bg-secondary)] hover:border-white/30"
                    }`}
                  >
                    <p className="text-xs text-[var(--text-muted)]">Suspect #{p.index + 1}</p>
                    <p className="mt-1 text-base font-bold text-[var(--text-primary)] truncate">
                      {p.name}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-[var(--neon-pink)]">
                      {selected ? "🎯 Selected to Eliminate" : "Tap to accuse"}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                data-testid="imposter-confirm-vote-btn"
                disabled={selectedSuspect === null}
                onClick={handleConfirmVote}
                className="flex-1 rounded-xl bg-gradient-to-r from-[var(--neon-pink)] to-rose-400 px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition cursor-pointer"
              >
                ⚖️ Eliminate &amp; Reveal Imposter
              </button>
              <button
                type="button"
                onClick={handleSkipVoteReveal}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-4 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
              >
                Reveal Without Voting
              </button>
            </div>
          </div>
        )}

        {/* PHASE 5: REVEAL & SCOREBOARD */}
        {phase === "reveal" && round && (
          <div className="space-y-6 text-center" data-testid="imposter-reveal-view">
            <div
              className={`rounded-2xl border p-6 sm:p-8 space-y-4 ${
                outcome?.winner === "crew"
                  ? "border-emerald-400/50 bg-gradient-to-b from-emerald-500/15 to-[var(--bg-secondary)]"
                  : outcome?.winner === "imposter"
                    ? "border-[var(--neon-pink)]/55 bg-gradient-to-b from-[rgba(255,46,151,0.16)] to-[var(--bg-secondary)]"
                    : "border-[var(--neon-cyan)]/40 bg-[var(--bg-secondary)]"
              }`}
            >
              <div className="text-4xl">
                {outcome?.winner === "crew" ? "🎉" : outcome?.winner === "imposter" ? "🕵️" : "🔎"}
              </div>
              <h2
                className="text-2xl sm:text-4xl font-extrabold text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
                data-testid="imposter-outcome-heading"
              >
                {skippedVote
                  ? "Imposter Revealed!"
                  : outcome?.winner === "crew"
                    ? "Crew Wins — Imposter Caught!"
                    : "Imposter Wins — Wrong Suspect!"}
              </h2>

              {outcome && (
                <p className="text-sm text-[var(--text-secondary)]">
                  The group voted out <strong className="text-[var(--text-primary)]">{outcome.votedPlayerName}</strong>{" "}
                  — who was{" "}
                  <strong
                    className={
                      outcome.caughtImposter ? "text-emerald-300" : "text-[var(--neon-pink)]"
                    }
                  >
                    {outcome.caughtImposter ? "an IMPOSTER!" : "an innocent Civilian!"}
                  </strong>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left max-w-xl mx-auto">
                <div className="rounded-xl border border-white/10 bg-black/25 p-4">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Secret Word
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[var(--neon-cyan)]">
                    {round.secretWord.word}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {round.categoryEmoji} {round.categoryLabel}
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/25 p-4">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    {round.imposterIndices.length === 1 ? "The Imposter Was" : "The Imposters Were"}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-[var(--neon-pink)]">
                    {round.players
                      .filter((p) => p.isImposter)
                      .map((p) => p.name)
                      .join(" & ")}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {round.hintEnabled ? "Category Hint was ON" : "Hard Mode (No Hint)"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] p-3.5">
                <p className="text-xs text-[var(--text-muted)]">Rounds</p>
                <p className="text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                  {roundNumber}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-400/25 bg-[var(--bg-secondary)] p-3.5">
                <p className="text-xs text-emerald-300">Crew Wins</p>
                <p className="text-2xl font-extrabold text-emerald-300 tabular-nums">{crewWins}</p>
              </div>
              <div className="rounded-xl border border-[var(--neon-pink)]/25 bg-[var(--bg-secondary)] p-3.5">
                <p className="text-xs text-[var(--neon-pink)]">Imposter Wins</p>
                <p className="text-2xl font-extrabold text-[var(--neon-pink)] tabular-nums">
                  {imposterWins}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                data-testid="imposter-next-round-btn"
                onClick={startNewRound}
                className="flex-1 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-6 py-4 text-base font-extrabold text-slate-950 shadow-lg hover:brightness-110 transition cursor-pointer"
              >
                🔄 Next Round (Fresh Word)
              </button>
              <button
                type="button"
                onClick={() => setPhase("setup")}
                className="rounded-xl border border-white/15 bg-white/5 px-6 py-4 text-sm font-semibold text-[var(--text-secondary)] hover:border-white/30 transition cursor-pointer"
              >
                ⚙️ Change Players / Pack
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
