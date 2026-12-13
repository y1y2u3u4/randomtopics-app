"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  FEUD_CATEGORIES,
  FEUD_ROUNDS,
  type FeudAnswer,
  type FeudCategoryId,
  type FeudRound,
} from "@/data/familyFeud";
import { track } from "@/lib/track";

function playTone(freq: number, durationMs: number, type: OscillatorType = "sine", volume = 0.12) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, durationMs + 80);
  } catch {
    // Web Audio unavailable or blocked
  }
}

function playDing() {
  playTone(880, 120, "triangle", 0.12);
  window.setTimeout(() => playTone(1174, 200, "triangle", 0.12), 90);
}

function playStrikeBuzzer() {
  playTone(190, 260, "sawtooth", 0.15);
  window.setTimeout(() => playTone(145, 360, "sawtooth", 0.15), 220);
}

function playFanfare() {
  playTone(523, 120, "triangle", 0.12);
  window.setTimeout(() => playTone(659, 120, "triangle", 0.12), 110);
  window.setTimeout(() => playTone(784, 220, "triangle", 0.13), 220);
}

export default function FamilyFeudGameMaker() {
  const [categoryFilter, setCategoryFilter] = useState<FeudCategoryId | "all">("all");
  const [customRounds, setCustomRounds] = useState<FeudRound[]>([]);
  const [activeRoundId, setActiveRoundId] = useState<string>(FEUD_ROUNDS[0].id);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [multiplier, setMultiplier] = useState<1 | 2 | 3>(1);

  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [strikes, setStrikes] = useState<number>(0);
  const [flashStrike, setFlashStrike] = useState<number>(0);
  const [soundOn, setSoundOn] = useState<boolean>(true);

  const [teamAName, setTeamAName] = useState<string>("Team A");
  const [teamBName, setTeamBName] = useState<string>("Team B");
  const [teamAScore, setTeamAScore] = useState<number>(0);
  const [teamBScore, setTeamBScore] = useState<number>(0);
  const [activeTeam, setActiveTeam] = useState<"A" | "B">("A");
  const [bankAwarded, setBankAwarded] = useState<boolean>(false);

  // Custom editor state
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editPrompt, setEditPrompt] = useState<string>("");
  const [editAnswers, setEditAnswers] = useState<FeudAnswer[]>([
    { text: "", points: 35 },
    { text: "", points: 25 },
    { text: "", points: 18 },
    { text: "", points: 12 },
    { text: "", points: 10 },
  ]);

  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const strikeTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const allRounds = useMemo(() => [...customRounds, ...FEUD_ROUNDS], [customRounds]);

  const filteredRounds = useMemo(() => {
    if (categoryFilter === "all") return allRounds;
    return allRounds.filter((r) => r.category === categoryFilter || r.id.startsWith("custom-"));
  }, [allRounds, categoryFilter]);

  const currentRound = useMemo(() => {
    return allRounds.find((r) => r.id === activeRoundId) ?? filteredRounds[0] ?? FEUD_ROUNDS[0];
  }, [allRounds, activeRoundId, filteredRounds]);

  const roundBank = useMemo(() => {
    const raw = currentRound.answers.reduce(
      (sum, ans, idx) => (revealed[idx] ? sum + ans.points : sum),
      0,
    );
    return raw * multiplier;
  }, [currentRound, revealed, multiplier]);

  const selectRound = useCallback(
    (round: FeudRound, incrementRoundNum = false) => {
      setActiveRoundId(round.id);
      setRevealed({});
      setStrikes(0);
      setBankAwarded(false);
      if (incrementRoundNum) setRoundNumber((n) => n + 1);
      track("generate_success", { tool_type: "family_feud_game_maker", round_id: round.id });
    },
    [],
  );

  const handleToggleReveal = useCallback(
    (index: number) => {
      setRevealed((prev) => {
        const nextVal = !prev[index];
        if (nextVal) {
          if (soundOn) playDing();
          track("generate_success", { tool_type: "family_feud_game_maker", action: "reveal" });
        }
        return { ...prev, [index]: nextVal };
      });
    },
    [soundOn],
  );

  const handleRevealAll = useCallback(() => {
    const all: Record<number, boolean> = {};
    currentRound.answers.forEach((_, idx) => {
      all[idx] = true;
    });
    setRevealed(all);
    if (soundOn) playDing();
    track("generate_success", { tool_type: "family_feud_game_maker", action: "reveal_all" });
  }, [currentRound, soundOn]);

  const handleHideAll = useCallback(() => {
    setRevealed({});
  }, []);

  const handleAddStrike = useCallback(() => {
    setStrikes((prev) => {
      const next = Math.min(3, prev + 1);
      setFlashStrike(next);
      if (soundOn) playStrikeBuzzer();
      if (strikeTimerRef.current) window.clearTimeout(strikeTimerRef.current);
      strikeTimerRef.current = window.setTimeout(() => setFlashStrike(0), 1000);
      track("generate_success", { tool_type: "family_feud_game_maker", action: "strike" });
      return next;
    });
  }, [soundOn]);

  const handleClearStrikes = useCallback(() => {
    setStrikes(0);
    setFlashStrike(0);
  }, []);

  const handleAwardBank = useCallback(
    (team: "A" | "B") => {
      if (roundBank <= 0) {
        showFeedback("Flip at least one answer card first to build the round bank.");
        return;
      }
      if (team === "A") setTeamAScore((s) => s + roundBank);
      else setTeamBScore((s) => s + roundBank);
      setBankAwarded(true);
      if (soundOn) playFanfare();
      showFeedback(`Awarded +${roundBank} pts to ${team === "A" ? teamAName : teamBName}!`);
      track("generate_success", { tool_type: "family_feud_game_maker", action: "award_bank" });
    },
    [roundBank, soundOn, showFeedback, teamAName, teamBName],
  );

  const handleNextRound = useCallback(() => {
    const pool = filteredRounds.length > 0 ? filteredRounds : allRounds;
    const currentIdx = pool.findIndex((r) => r.id === currentRound.id);
    const nextRound = pool[(currentIdx + 1) % pool.length];
    selectRound(nextRound, true);
    showFeedback(`Loaded Round ${roundNumber + 1}`);
  }, [filteredRounds, allRounds, currentRound.id, selectRound, showFeedback, roundNumber]);

  const handleRandomRound = useCallback(() => {
    const pool = filteredRounds.filter((r) => r.id !== currentRound.id);
    const list = pool.length > 0 ? pool : allRounds;
    const picked = list[Math.floor(Math.random() * list.length)];
    selectRound(picked, true);
    showFeedback("Shuffled a fresh survey question!");
  }, [filteredRounds, allRounds, currentRound.id, selectRound, showFeedback]);

  const handleResetMatch = useCallback(() => {
    setTeamAScore(0);
    setTeamBScore(0);
    setRoundNumber(1);
    setMultiplier(1);
    setStrikes(0);
    setRevealed({});
    setBankAwarded(false);
    showFeedback("Match scores and board reset.");
  }, [showFeedback]);

  const openEditorForCurrent = useCallback(() => {
    setEditPrompt(currentRound.prompt);
    setEditAnswers(currentRound.answers.map((a) => ({ ...a })));
    setEditorOpen(true);
  }, [currentRound]);

  const openEditorBlank = useCallback(() => {
    setEditPrompt("");
    setEditAnswers([
      { text: "", points: 35 },
      { text: "", points: 25 },
      { text: "", points: 18 },
      { text: "", points: 12 },
      { text: "", points: 10 },
    ]);
    setEditorOpen(true);
  }, []);

  const handleSaveCustomRound = useCallback(() => {
    const cleanPrompt = editPrompt.trim();
    const cleanAnswers = editAnswers
      .map((a) => ({ text: a.text.trim(), points: Math.max(1, Math.min(100, Math.round(Number(a.points) || 1))) }))
      .filter((a) => a.text.length > 0)
      .sort((a, b) => b.points - a.points);

    if (!cleanPrompt || cleanAnswers.length < 2) {
      showFeedback("Add a question prompt and at least 2 answers with points.");
      return;
    }

    const newRound: FeudRound = {
      id: `custom-${Date.now()}`,
      category: "classic",
      prompt: cleanPrompt,
      answers: cleanAnswers.slice(0, 8),
    };
    setCustomRounds((prev) => [newRound, ...prev]);
    selectRound(newRound, false);
    setEditorOpen(false);
    showFeedback("Custom round loaded onto the host board!");
  }, [editPrompt, editAnswers, selectRound, showFeedback]);

  const handleCopyAnswerKey = useCallback(async () => {
    const lines = [
      `Family Feud Host Key — Round ${roundNumber}`,
      `Question: ${currentRound.prompt}`,
      ...currentRound.answers.map((a, i) => `${i + 1}. ${a.text} (${a.points})`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showFeedback("Copied host answer key to clipboard!");
      track("copy_result", { tool_type: "family_feud_game_maker" });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [currentRound, roundNumber, showFeedback]);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
      {/* Strike flash overlay (fixed so zero CLS) */}
      {flashStrike > 0 && (
        <div
          aria-live="assertive"
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/45"
        >
          <div className="flex gap-3 sm:gap-5 px-6 py-4 rounded-2xl border-4 border-red-500 bg-red-950/95 shadow-2xl">
            {Array.from({ length: flashStrike }).map((_, idx) => (
              <span
                key={idx}
                className="text-6xl sm:text-8xl font-black text-red-500 leading-none select-none"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ✕
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Top Scoreboard Bar: Team A | Round Bank | Team B */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Team A */}
          <div
            onClick={() => setActiveTeam("A")}
            className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
              activeTeam === "A"
                ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                : "border-white/10 bg-[var(--bg-secondary)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                aria-label="Team A name"
                value={teamAName}
                onChange={(e) => setTeamAName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                maxLength={24}
                className="w-full min-w-0 bg-transparent text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:underline"
              />
              {activeTeam === "A" && (
                <span className="shrink-0 rounded-full bg-[var(--neon-cyan)]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                  Playing
                </span>
              )}
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span
                className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
                data-team-score="A"
              >
                {teamAScore}
              </span>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setTeamAScore((s) => Math.max(0, s - 10))}
                  className="rounded-lg border border-white/15 px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
                  aria-label="Subtract 10 from Team A"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => setTeamAScore((s) => s + 10)}
                  className="rounded-lg border border-white/15 px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
                  aria-label="Add 10 to Team A"
                >
                  +10
                </button>
              </div>
            </div>
          </div>

          {/* Center Round Bank & Multiplier */}
          <div className="rounded-xl border border-amber-400/35 bg-gradient-to-b from-amber-500/15 to-[var(--bg-secondary)] p-3.5 text-center flex flex-col justify-between">
            <div className="flex items-center justify-center gap-2 text-xs font-semibold text-amber-300">
              <span>ROUND {roundNumber}</span>
              <span>·</span>
              <div className="inline-flex rounded-md border border-white/15 overflow-hidden">
                {([1, 2, 3] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMultiplier(m)}
                    className={`px-1.5 py-0.5 text-[11px] font-bold transition-colors ${
                      multiplier === m
                        ? "bg-amber-400 text-slate-950"
                        : "bg-transparent text-[var(--text-muted)] hover:text-white"
                    }`}
                  >
                    {m}×
                  </button>
                ))}
              </div>
            </div>
            <div
              className="my-1 text-4xl sm:text-5xl font-black tabular-nums text-amber-300"
              style={{ fontFamily: "var(--font-display)" }}
              data-round-bank
            >
              {roundBank}
            </div>
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => handleAwardBank("A")}
                className="rounded-lg bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 px-2.5 py-1 text-[11px] font-bold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/30"
              >
                Award {teamAName.slice(0, 10)}
              </button>
              <button
                type="button"
                onClick={() => handleAwardBank("B")}
                className="rounded-lg bg-[var(--neon-pink)]/20 border border-[var(--neon-pink)]/40 px-2.5 py-1 text-[11px] font-bold text-[var(--neon-pink)] hover:bg-[var(--neon-pink)]/30"
              >
                Award {teamBName.slice(0, 10)}
              </button>
            </div>
          </div>

          {/* Team B */}
          <div
            onClick={() => setActiveTeam("B")}
            className={`rounded-xl border p-3.5 transition-all cursor-pointer ${
              activeTeam === "B"
                ? "border-[var(--neon-pink)] bg-[rgba(255,45,149,0.08)]"
                : "border-white/10 bg-[var(--bg-secondary)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                aria-label="Team B name"
                value={teamBName}
                onChange={(e) => setTeamBName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                maxLength={24}
                className="w-full min-w-0 bg-transparent text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:underline"
              />
              {activeTeam === "B" && (
                <span className="shrink-0 rounded-full bg-[var(--neon-pink)]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--neon-pink)]">
                  Playing
                </span>
              )}
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span
                className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[var(--text-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
                data-team-score="B"
              >
                {teamBScore}
              </span>
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setTeamBScore((s) => Math.max(0, s - 10))}
                  className="rounded-lg border border-white/15 px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
                  aria-label="Subtract 10 from Team B"
                >
                  -10
                </button>
                <button
                  type="button"
                  onClick={() => setTeamBScore((s) => s + 10)}
                  className="rounded-lg border border-white/15 px-2 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
                  aria-label="Add 10 to Team B"
                >
                  +10
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter & Round Picker */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                categoryFilter === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              All Decks ({allRounds.length})
            </button>
            {FEUD_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat.id);
                  const first = allRounds.find((r) => r.category === cat.id);
                  if (first) selectRound(first, false);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
                  categoryFilter === cat.id
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="rounded-lg border border-white/15 px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
            >
              {soundOn ? "🔊 Sound On" : "🔇 Muted"}
            </button>
          </div>
        </div>

        {/* Active Survey Prompt */}
        <div className="rounded-2xl border border-indigo-400/30 bg-gradient-to-br from-indigo-950/70 via-slate-900/90 to-slate-950 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              Survey Question {bankAwarded ? "· Bank Awarded" : ""}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              {Object.values(revealed).filter(Boolean).length} / {currentRound.answers.length} revealed
            </span>
          </div>
          <h2
            className="text-lg sm:text-2xl font-extrabold text-white leading-snug mb-5"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {currentRound.prompt}
          </h2>

          {/* Answer Flip Board */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3" data-feud-board>
            {currentRound.answers.map((ans, idx) => {
              const isRevealed = Boolean(revealed[idx]);
              return (
                <button
                  key={`${currentRound.id}-${idx}`}
                  type="button"
                  onClick={() => handleToggleReveal(idx)}
                  aria-pressed={isRevealed}
                  className={`group flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-all min-h-[60px] ${
                    isRevealed
                      ? "border-amber-400/80 bg-gradient-to-r from-blue-900/90 to-indigo-900/90 text-white shadow-md"
                      : "border-blue-400/30 bg-slate-900/80 hover:border-amber-300/60 hover:bg-slate-800/90 text-blue-200"
                  }`}
                >
                  {isRevealed ? (
                    <>
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-full bg-amber-400/20 text-xs font-extrabold text-amber-300">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-sm sm:text-base text-white break-words">
                          {ans.text}
                        </span>
                      </span>
                      <span className="shrink-0 rounded-lg bg-amber-400 px-2.5 py-1 text-sm font-black tabular-nums text-slate-950">
                        {ans.points}
                      </span>
                    </>
                  ) : (
                    <span className="w-full flex items-center justify-center gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-blue-300/40 bg-blue-950/80 text-sm font-black text-amber-300 group-hover:scale-105 transition-transform">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-widest text-blue-200/75">
                        Tap to Reveal
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Strikes (3 X) & Board Controls */}
          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5" aria-label={`Strikes: ${strikes} of 3`}>
                {[1, 2, 3].map((n) => (
                  <span
                    key={n}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border-2 text-lg font-black transition-all ${
                      strikes >= n
                        ? "border-red-500 bg-red-600/25 text-red-400"
                        : "border-white/15 bg-slate-950/60 text-white/20"
                    }`}
                  >
                    ✕
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={handleAddStrike}
                disabled={strikes >= 3}
                className="rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-45 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-white transition-colors"
              >
                + Strike (X)
              </button>
              {strikes > 0 && (
                <button
                  type="button"
                  onClick={handleClearStrikes}
                  className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
                >
                  Clear X
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRevealAll}
                className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
              >
                Reveal All
              </button>
              <button
                type="button"
                onClick={handleHideAll}
                className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
              >
                Hide All
              </button>
              <button
                type="button"
                onClick={handleNextRound}
                className="rounded-xl bg-[var(--neon-cyan)] px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:opacity-90"
              >
                Next Round →
              </button>
            </div>
          </div>
        </div>

        {/* Host Utilities Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleRandomRound}
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              🎲 Random Question
            </button>
            <button
              type="button"
              onClick={openEditorForCurrent}
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              ✏️ Edit This Round
            </button>
            <button
              type="button"
              onClick={openEditorBlank}
              className="rounded-xl border border-[var(--neon-pink)]/40 bg-[var(--neon-pink)]/10 px-3.5 py-2 text-xs font-bold text-[var(--neon-pink)] hover:bg-[var(--neon-pink)]/20"
            >
              + Create Custom Round
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyAnswerKey}
              className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/30"
            >
              📋 Copy Host Key
            </button>
            <button
              type="button"
              onClick={handleResetMatch}
              className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-white"
            >
              Reset Match
            </button>
          </div>
        </div>

        {/* Feedback banner */}
        {feedback && (
          <p className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]">
            {feedback}
          </p>
        )}

        {/* Custom Question & Points Editor */}
        {editorOpen && (
          <div className="rounded-2xl border border-[var(--neon-cyan)]/35 bg-[var(--bg-secondary)] p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-[var(--text-primary)]">
                Custom Survey Round Builder
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-xs font-semibold text-[var(--text-muted)] hover:text-white"
              >
                Close ✕
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Survey Question Prompt
              </label>
              <input
                type="text"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g. Name something people always bring to a beach day..."
                className="w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[var(--neon-cyan)] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Answers &amp; Point Values (auto-sorted highest first)
                </span>
                {editAnswers.length < 8 && (
                  <button
                    type="button"
                    onClick={() => setEditAnswers((prev) => [...prev, { text: "", points: 5 }])}
                    className="text-xs font-bold text-[var(--neon-cyan)] hover:underline"
                  >
                    + Add Answer Row
                  </button>
                )}
              </div>
              {editAnswers.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-5 text-xs font-bold text-[var(--text-muted)] text-center">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    value={row.text}
                    onChange={(e) =>
                      setEditAnswers((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item)),
                      )
                    }
                    placeholder={`Answer ${idx + 1}`}
                    className="flex-1 min-w-0 rounded-lg border border-white/15 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={row.points}
                    onChange={(e) =>
                      setEditAnswers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, points: Number(e.target.value) } : item,
                        ),
                      )
                    }
                    aria-label={`Points for answer ${idx + 1}`}
                    className="w-20 shrink-0 rounded-lg border border-white/15 bg-slate-950/70 px-2.5 py-2 text-sm font-bold tabular-nums text-amber-300 focus:border-[var(--neon-cyan)] focus:outline-none"
                  />
                  {editAnswers.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setEditAnswers((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-lg border border-white/10 px-2 py-2 text-xs text-[var(--text-muted)] hover:text-red-400"
                      aria-label={`Remove answer ${idx + 1}`}
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCustomRound}
                className="rounded-xl bg-[var(--neon-cyan)] px-4 py-2 text-xs font-extrabold text-slate-950 hover:opacity-90"
              >
                Load Custom Round on Board
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
