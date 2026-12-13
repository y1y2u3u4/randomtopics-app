"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CHARADES_GEN_CATEGORIES,
  CHARADES_GEN_WORDS,
  type CharadesGenCategory,
  type CharadesGenDifficulty,
  type CharadesGenItem,
} from "@/data/charadesGenerator";
import { track } from "@/lib/track";

type TeamKey = "A" | "B";
type HistoryStatus = "got-it" | "skipped" | "drawn";

interface WordHistoryEntry {
  id: number;
  item: CharadesGenItem;
  status: HistoryStatus;
  team: TeamKey;
}

const TIMER_OPTIONS = [60, 90] as const;

const CATEGORY_META = Object.fromEntries(
  CHARADES_GEN_CATEGORIES.map((c) => [c.id, c]),
) as Record<CharadesGenCategory, (typeof CHARADES_GEN_CATEGORIES)[number]>;

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function CharadesPartyGenerator() {
  const [category, setCategory] = useState<CharadesGenCategory | "all">("all");
  const [difficulty, setDifficulty] = useState<CharadesGenDifficulty | "all">("all");

  const [current, setCurrent] = useState<CharadesGenItem>(CHARADES_GEN_WORDS[0]);
  const [usedIds, setUsedIds] = useState<string[]>([CHARADES_GEN_WORDS[0].id]);
  const [hidden, setHidden] = useState<boolean>(false);

  const [duration, setDuration] = useState<number>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [running, setRunning] = useState<boolean>(false);

  const [activeTeam, setActiveTeam] = useState<TeamKey>("A");
  const [scoreA, setScoreA] = useState<number>(0);
  const [scoreB, setScoreB] = useState<number>(0);

  const [history, setHistory] = useState<WordHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const pool = useMemo(() => {
    return CHARADES_GEN_WORDS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (difficulty !== "all" && item.difficulty !== difficulty) return false;
      return true;
    });
  }, [category, difficulty]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((item) => !usedSet.has(item.id)).length;
  }, [pool, usedIds]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          showFeedback("Time's up! Switch teams for the next round.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, showFeedback]);

  const drawFromPool = useCallback(
    (
      targetPool: CharadesGenItem[],
      currentUsed: string[],
      logPrevious?: { item: CharadesGenItem; status: HistoryStatus },
    ) => {
      if (targetPool.length === 0) return;

      let candidates = targetPool.filter((item) => !currentUsed.includes(item.id));
      let nextUsed = [...currentUsed];

      if (candidates.length === 0) {
        candidates = targetPool;
        nextUsed = [];
        showFeedback("All words in this mix used — reshuffled fresh deck!");
      }

      const nextWord = pickRandom(candidates);
      nextUsed = [...nextUsed, nextWord.id];

      if (logPrevious) {
        setHistory((prev) =>
          [
            {
              id: Date.now(),
              item: logPrevious.item,
              status: logPrevious.status,
              team: activeTeam,
            },
            ...prev,
          ].slice(0, 20),
        );
      }

      setCurrent(nextWord);
      setUsedIds(nextUsed);
      setHidden(false);
      track("generate_success", {
        tool_type: "charades_generator",
        category: nextWord.category,
        difficulty: nextWord.difficulty,
      });
    },
    [activeTeam, showFeedback],
  );

  const handleCategoryChange = useCallback(
    (nextCat: CharadesGenCategory | "all") => {
      setCategory(nextCat);
      const nextPool = CHARADES_GEN_WORDS.filter((item) => {
        if (nextCat !== "all" && item.category !== nextCat) return false;
        if (difficulty !== "all" && item.difficulty !== difficulty) return false;
        return true;
      });
      if (nextPool.length > 0) {
        drawFromPool(nextPool, usedIds);
      }
    },
    [difficulty, usedIds, drawFromPool],
  );

  const handleDifficultyChange = useCallback(
    (nextDiff: CharadesGenDifficulty | "all") => {
      setDifficulty(nextDiff);
      const nextPool = CHARADES_GEN_WORDS.filter((item) => {
        if (category !== "all" && item.category !== category) return false;
        if (nextDiff !== "all" && item.difficulty !== nextDiff) return false;
        return true;
      });
      if (nextPool.length > 0) {
        drawFromPool(nextPool, usedIds);
      } else {
        showFeedback("No words match that exact filter — try All difficulty.");
      }
    },
    [category, usedIds, drawFromPool, showFeedback],
  );

  const handleNewWord = useCallback(() => {
    drawFromPool(pool, usedIds, { item: current, status: "drawn" });
  }, [pool, usedIds, current, drawFromPool]);

  const handleGotIt = useCallback(() => {
    if (activeTeam === "A") setScoreA((s) => s + 1);
    else setScoreB((s) => s + 1);
    showFeedback(`+1 point for Team ${activeTeam}!`);
    drawFromPool(pool, usedIds, { item: current, status: "got-it" });
  }, [activeTeam, pool, usedIds, current, drawFromPool, showFeedback]);

  const handleSkip = useCallback(() => {
    showFeedback("Skipped — next word ready!");
    drawFromPool(pool, usedIds, { item: current, status: "skipped" });
  }, [pool, usedIds, current, drawFromPool, showFeedback]);

  const handleTimerDuration = useCallback((sec: number) => {
    setDuration(sec);
    setSecondsLeft(sec);
    setRunning(false);
  }, []);

  const handleStartPauseTimer = useCallback(() => {
    if (secondsLeft === 0) {
      setSecondsLeft(duration);
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  }, [secondsLeft, duration]);

  const handleResetTimer = useCallback(() => {
    setRunning(false);
    setSecondsLeft(duration);
  }, [duration]);

  const handleSwitchTeam = useCallback(() => {
    setActiveTeam((t) => (t === "A" ? "B" : "A"));
    setRunning(false);
    setSecondsLeft(duration);
  }, [duration]);

  const handleCopyWord = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(current.word);
      showFeedback("Copied charades word to clipboard!");
      track("copy_result", { tool_type: "charades_generator" });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [current.word, showFeedback]);

  const handleResetGame = useCallback(() => {
    setScoreA(0);
    setScoreB(0);
    setActiveTeam("A");
    setHistory([]);
    setUsedIds([current.id]);
    setRunning(false);
    setSecondsLeft(duration);
    showFeedback("Scores, timer, and word history reset.");
  }, [current.id, duration, showFeedback]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const catMeta = CATEGORY_META[current.category];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Category Pills */}
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2">
            Category ({CHARADES_GEN_WORDS.length} words)
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                category === "all"
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              🎭 All
            </button>
            {CHARADES_GEN_CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleCategoryChange(c.id)}
                className={`rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                  category === c.id
                    ? "bg-[var(--neon-cyan)] text-slate-950"
                    : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
                }`}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty + Timer Preset Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)] mr-1">Difficulty:</span>
            {(["all", "easy", "medium", "hard"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDifficultyChange(d)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize transition-all ${
                  difficulty === d
                    ? "bg-white/20 text-white border border-[var(--neon-cyan)]/60"
                    : "border border-white/10 text-[var(--text-muted)] hover:text-white"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Round timer:</span>
            {TIMER_OPTIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => handleTimerDuration(sec)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  duration === sec
                    ? "bg-amber-400/20 text-amber-300 border border-amber-400/50"
                    : "border border-white/10 text-[var(--text-muted)] hover:text-white"
                }`}
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>

        {/* Active Prompt Card */}
        <div
          className="rounded-2xl border border-white/15 bg-slate-900/90 p-5 sm:p-7 text-center min-h-[190px] flex flex-col items-center justify-center gap-3"
          data-charades-card
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-[var(--neon-cyan)]">
              {catMeta.emoji} {catMeta.label}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-semibold capitalize text-amber-300">
              {current.difficulty}
            </span>
            <span className="text-[var(--text-muted)]">
              {remainingCount}/{pool.length} left
            </span>
          </div>

          <p
            className="text-2xl sm:text-4xl font-black text-white tracking-tight px-2"
            style={{ fontFamily: "var(--font-display)" }}
            data-charades-word
          >
            {hidden ? "• • • • • •" : current.word}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setHidden((h) => !h)}
              className="rounded-lg border border-white/15 px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-white"
            >
              {hidden ? "👁️ Show Word" : "🙈 Hide Word"}
            </button>
            <button
              type="button"
              onClick={handleCopyWord}
              className="rounded-lg border border-white/15 px-3 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-white"
            >
              📋 Copy
            </button>
          </div>
        </div>

        {/* Timer + Got It / Skip Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
          {/* Timer Box */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-4 py-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Countdown
              </p>
              <p
                className={`text-2xl font-black tabular-nums ${
                  secondsLeft <= 10 ? "text-rose-400" : "text-[var(--neon-cyan)]"
                }`}
                style={{ fontFamily: "var(--font-display)" }}
                data-charades-timer
              >
                {mins}:{secs}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartPauseTimer}
                className="rounded-lg bg-[var(--neon-cyan)] px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:opacity-95"
              >
                {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
              </button>
              <button
                type="button"
                onClick={handleResetTimer}
                className="rounded-lg border border-white/15 px-2.5 py-2 text-xs font-bold text-[var(--text-secondary)] hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Primary Play Controls */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleGotIt}
              className="rounded-xl bg-emerald-400 px-3 py-3 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-emerald-300 transition-colors"
            >
              ✅ Got It
            </button>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-xl border border-amber-400/40 bg-amber-400/15 px-3 py-3 text-xs sm:text-sm font-extrabold text-amber-200 hover:bg-amber-400/25 transition-colors"
            >
              ⏭️ Skip
            </button>
            <button
              type="button"
              onClick={handleNewWord}
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-blue-400 px-3 py-3 text-xs sm:text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity"
            >
              🎲 Next
            </button>
          </div>
        </div>

        {feedback && (
          <p className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]">
            {feedback}
          </p>
        )}

        {/* Team A / Team B Live Scoreboard */}
        <div className="pt-2 border-t border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
              Team Scoreboard · Active: Team {activeTeam}
            </h3>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={handleSwitchTeam}
                className="font-bold text-[var(--neon-cyan)] hover:underline"
              >
                Switch Turn ⇄
              </button>
              <button
                type="button"
                onClick={handleResetGame}
                className="text-[var(--text-muted)] hover:text-white underline"
              >
                Reset Game
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3" data-charades-scoreboard>
            {(
              [
                { key: "A" as const, label: "Team A", score: scoreA, setScore: setScoreA },
                { key: "B" as const, label: "Team B", score: scoreB, setScore: setScoreB },
              ]
            ).map((team) => {
              const isActive = activeTeam === team.key;
              return (
                <div
                  key={team.key}
                  className={`rounded-xl border p-3.5 transition-all ${
                    isActive
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                      : "border-white/10 bg-[var(--bg-secondary)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTeam(team.key)}
                      className="text-left"
                    >
                      <span className="block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        {team.label} {isActive ? "●" : ""}
                      </span>
                      <span
                        className="text-2xl sm:text-3xl font-black text-white tabular-nums"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {team.score}
                      </span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Subtract point from ${team.label}`}
                        onClick={() => team.setScore((s) => Math.max(0, s - 1))}
                        className="h-8 w-8 rounded-lg border border-white/15 text-sm font-bold text-[var(--text-secondary)] hover:text-white"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        aria-label={`Add point to ${team.label}`}
                        onClick={() => team.setScore((s) => s + 1)}
                        className="h-8 w-8 rounded-lg bg-white/15 text-sm font-bold text-white hover:bg-white/25"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawn Words History */}
        {history.length > 0 && (
          <div className="pt-2 border-t border-white/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Drawn Words History ({history.length})
              </h3>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-xs text-[var(--text-muted)] hover:text-white"
              >
                Clear history
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]" data-charades-history>
              {history.slice(0, 8).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--bg-secondary)] px-3 py-1.5"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    {entry.item.word}
                  </span>
                  <span className="flex items-center gap-2 text-[11px]">
                    <span className="text-[var(--text-muted)]">
                      {CATEGORY_META[entry.item.category].emoji} Team {entry.team}
                    </span>
                    <span
                      className={
                        entry.status === "got-it"
                          ? "font-bold text-emerald-400"
                          : entry.status === "skipped"
                            ? "font-bold text-amber-300"
                            : "text-[var(--text-muted)]"
                      }
                    >
                      {entry.status === "got-it"
                        ? "Got It"
                        : entry.status === "skipped"
                          ? "Skipped"
                          : "Drawn"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
