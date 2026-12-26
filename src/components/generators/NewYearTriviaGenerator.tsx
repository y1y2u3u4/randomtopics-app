"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  NEW_YEAR_TRIVIA_CATEGORIES,
  NEW_YEAR_TRIVIA_CATEGORY_FILTERS,
  NEW_YEAR_TRIVIA_CATEGORY_MAP,
  NEW_YEAR_TRIVIA_DIFFICULTIES,
  NEW_YEAR_TRIVIA_QUESTIONS,
  createSeededRng,
  drawNewYearTrivia,
  filterNewYearTrivia,
  formatTriviaCopyText,
  getShuffledChoices,
  type NewYearTriviaCategoryFilter,
  type NewYearTriviaCount,
  type NewYearTriviaDifficulty,
  type NewYearTriviaDifficultyFilter,
  type NewYearTriviaQuestion,
} from "@/data/newYearTrivia";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

type PlayMode = "solo" | "host";
type AnswerStyle = "choices" | "open";
type TimerPreset = 0 | 15 | 30 | 45 | 60;

interface TeamScore {
  id: string;
  name: string;
  score: number;
}

const COUNT_OPTIONS: { value: NewYearTriviaCount; label: string }[] = [
  { value: 1, label: "1 Question" },
  { value: 5, label: "5 Questions" },
  { value: 10, label: "10 Questions" },
];

const TIMER_PRESETS: { value: TimerPreset; label: string }[] = [
  { value: 0, label: "Off" },
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 45, label: "45s" },
  { value: 60, label: "60s" },
];

const DIFFICULTY_BADGE: Record<NewYearTriviaDifficulty, string> = {
  easy: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300",
  medium: "border-amber-400/35 bg-amber-400/10 text-amber-300",
  hard: "border-rose-400/35 bg-rose-400/10 text-rose-300",
};

const CHOICE_LETTERS = ["A", "B", "C", "D"] as const;

const INITIAL_DRAW = drawNewYearTrivia({
  category: "mixed",
  difficulty: "all",
  count: 5,
  seenIds: [],
  rng: createSeededRng(20270101),
});

function playTimerChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio context restrictions
  }
}

export default function NewYearTriviaGenerator() {
  const [mode, setMode] = useState<PlayMode>("solo");
  const [answerStyle, setAnswerStyle] = useState<AnswerStyle>("choices");
  const [category, setCategory] = useState<NewYearTriviaCategoryFilter>("mixed");
  const [difficulty, setDifficulty] =
    useState<NewYearTriviaDifficultyFilter>("all");
  const [count, setCount] = useState<NewYearTriviaCount>(5);

  const [questions, setQuestions] = useState<NewYearTriviaQuestion[]>(
    INITIAL_DRAW.questions,
  );
  const [seenIds, setSeenIds] = useState<string[]>(INITIAL_DRAW.nextSeenIds);
  const [drawCycle, setDrawCycle] = useState<number>(0);
  const [recycledNotice, setRecycledNotice] = useState<boolean>(false);

  // Per-question reveal & solo choice state
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>(
    {},
  );
  const [soloScore, setSoloScore] = useState<{
    correct: number;
    answered: number;
    streak: number;
    bestStreak: number;
  }>({ correct: 0, answered: 0, streak: 0, bestStreak: 0 });

  // Party Host scoreboard state (Team A vs Team B default)
  const [teams, setTeams] = useState<TeamScore[]>([
    { id: "team-a", name: "Team A", score: 0 },
    { id: "team-b", name: "Team B", score: 0 },
  ]);

  // Party Host optional countdown timer
  const [timerPreset, setTimerPreset] = useState<TimerPreset>(30);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const chimePlayedRef = useRef<boolean>(false);

  // Copy / feedback status
  const [statusMessage, setStatusMessage] = useState<string>("");
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => setStatusMessage(""), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
    };
  }, []);

  // Countdown timer tick
  useEffect(() => {
    if (!timerRunning || timerPreset === 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (soundEnabled && !chimePlayedRef.current) {
            chimePlayedRef.current = true;
            playTimerChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerPreset, soundEnabled]);

  const filteredPool = useMemo(
    () => filterNewYearTrivia(category, difficulty),
    [category, difficulty],
  );

  const unseenInPool = useMemo(() => {
    const seenSet = new Set(seenIds);
    return filteredPool.filter((q) => !seenSet.has(q.id)).length;
  }, [filteredPool, seenIds]);

  const choicesByQuestionId = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const q of questions) {
      map[q.id] = getShuffledChoices(q, drawCycle);
    }
    return map;
  }, [questions, drawCycle]);

  const allRevealed = useMemo(
    () => questions.length > 0 && questions.every((q) => Boolean(revealedIds[q.id])),
    [questions, revealedIds],
  );

  const leaderScore = useMemo(() => {
    if (teams.length === 0) return null;
    const max = Math.max(...teams.map((t) => t.score));
    return max > 0 ? max : null;
  }, [teams]);

  const runDraw = useCallback(
    (opts?: {
      nextCategory?: NewYearTriviaCategoryFilter;
      nextDifficulty?: NewYearTriviaDifficultyFilter;
      nextCount?: NewYearTriviaCount;
      resetSeen?: boolean;
      source?: string;
    }) => {
      const cat = opts?.nextCategory ?? category;
      const diff = opts?.nextDifficulty ?? difficulty;
      const cnt = opts?.nextCount ?? count;
      const baseSeen = opts?.resetSeen ? [] : seenIds;

      const result = drawNewYearTrivia({
        category: cat,
        difficulty: diff,
        count: cnt,
        seenIds: baseSeen,
      });

      setQuestions(result.questions);
      setSeenIds(result.nextSeenIds);
      setDrawCycle((c) => c + 1);
      setRevealedIds({});
      setSelectedChoices({});
      setRecycledNotice(result.recycled);

      if (timerPreset > 0) {
        setTimerRunning(false);
        setSecondsLeft(timerPreset);
        chimePlayedRef.current = false;
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(NEXT_GENERATOR_RESULT_EVENT));
      }
      track("new_year_trivia_generate", {
        category: cat,
        difficulty: diff,
        count: cnt,
        mode,
        source: opts?.source ?? "button",
      });
    },
    [category, difficulty, count, seenIds, timerPreset, mode],
  );

  const handleCategoryChange = (nextCategory: NewYearTriviaCategoryFilter) => {
    setCategory(nextCategory);
    runDraw({ nextCategory, source: "category_filter" });
  };

  const handleDifficultyChange = (
    nextDifficulty: NewYearTriviaDifficultyFilter,
  ) => {
    setDifficulty(nextDifficulty);
    runDraw({ nextDifficulty, source: "difficulty_filter" });
  };

  const handleCountChange = (nextCount: NewYearTriviaCount) => {
    setCount(nextCount);
    runDraw({ nextCount, source: "count_selector" });
  };

  const handleResetPool = () => {
    runDraw({ resetSeen: true, source: "reset_pool" });
    flashStatus("Deck reshuffled — all questions are fresh again.");
  };

  const handleToggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleToggleAllAnswers = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const q of questions) next[q.id] = true;
      setRevealedIds(next);
    }
  };

  const handleSoloChoice = (q: NewYearTriviaQuestion, choice: string) => {
    if (selectedChoices[q.id]) return;
    const isCorrect = choice === q.answer;
    setSelectedChoices((prev) => ({ ...prev, [q.id]: choice }));
    setRevealedIds((prev) => ({ ...prev, [q.id]: true }));
    setSoloScore((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      return {
        correct: prev.correct + (isCorrect ? 1 : 0),
        answered: prev.answered + 1,
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
      };
    });
  };

  const handleUpdateTeamScore = (id: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, score: t.score + delta } : t)),
    );
  };

  const handleRenameTeam = (id: string, name: string) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, name: name.slice(0, 24) } : t)),
    );
  };

  const handleAddTeam = () => {
    if (teams.length >= 4) return;
    const labels = ["Team A", "Team B", "Team C", "Team D"];
    const nextLabel = labels[teams.length] ?? `Team ${teams.length + 1}`;
    setTeams((prev) => [
      ...prev,
      { id: `team-${Date.now()}`, name: nextLabel, score: 0 },
    ]);
  };

  const handleRemoveTeam = (id: string) => {
    if (teams.length <= 2) return;
    setTeams((prev) => prev.filter((t) => t.id !== id));
  };

  const handleResetScores = () => {
    setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })));
    flashStatus("Team scoreboard reset to 0.");
  };

  const handleTimerPreset = (preset: TimerPreset) => {
    setTimerPreset(preset);
    setTimerRunning(false);
    setSecondsLeft(preset);
    chimePlayedRef.current = false;
  };

  const handleCopy = async (includeAnswers: boolean) => {
    const text = formatTriviaCopyText({
      questions,
      includeAnswers,
      title: `New Year Trivia Quiz (${questions.length} ${questions.length === 1 ? "Question" : "Questions"})`,
    });
    try {
      await navigator.clipboard.writeText(text);
      flashStatus(
        includeAnswers
          ? "Copied quiz + answer key to clipboard!"
          : "Copied questions (no spoilers) to clipboard!",
      );
      track("new_year_trivia_copy", { includeAnswers, count: questions.length });
    } catch {
      flashStatus("Could not access clipboard — try Download (.txt).");
    }
  };

  const handleDownloadTxt = () => {
    const text = formatTriviaCopyText({
      questions,
      includeAnswers: true,
      title: `New Year Trivia Quiz (${questions.length} Questions + Answer Key)`,
    });
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `new-year-trivia-${questions.length}-questions.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    flashStatus("Downloaded printable quiz sheet (.txt)!");
    track("new_year_trivia_download", { count: questions.length });
  };

  const handlePrint = () => {
    track("new_year_trivia_print", { count: questions.length });
    window.print();
  };

  const timerProgress =
    timerPreset > 0 ? Math.max(0, (secondsLeft / timerPreset) * 100) : 0;

  return (
    <section
      aria-label="New Year Trivia Generator tool"
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8"
      data-trivia-print-host=""
    >
      {/* Interactive Screen UI */}
      <div className="space-y-4" data-trivia-screen-only="">
        {/* Control Card */}
        <div className="glass-card p-4 sm:p-6 space-y-4">
          {/* Top Row: Play Mode + Quiz Style */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex rounded-xl border border-white/10 bg-black/25 p-1"
              role="tablist"
              aria-label="Play mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "solo"}
                onClick={() => {
                  setMode("solo");
                  setTimerRunning(false);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  mode === "solo"
                    ? "bg-[var(--neon-cyan)] text-slate-950 shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                🎯 Solo Play
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "host"}
                onClick={() => {
                  setMode("host");
                  setRevealedIds({});
                }}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  mode === "host"
                    ? "bg-[var(--neon-pink)] text-white shadow-sm"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                🎤 Party Host
              </button>
            </div>

            <div className="inline-flex rounded-xl border border-white/10 bg-black/25 p-1">
              <button
                type="button"
                onClick={() => setAnswerStyle("choices")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  answerStyle === "choices"
                    ? "bg-white/15 text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Choices (A–D)
              </button>
              <button
                type="button"
                onClick={() => setAnswerStyle("open")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  answerStyle === "open"
                    ? "bg-white/15 text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                Open Answer
              </button>
            </div>
          </div>

          {/* Filters: Category */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="font-semibold uppercase tracking-wider">
                Category
              </span>
              <span>
                {filteredPool.length} matching · {unseenInPool} unseen
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {NEW_YEAR_TRIVIA_CATEGORY_FILTERS.map((catId) => {
                const isActive = category === catId;
                const label =
                  catId === "mixed"
                    ? "✨ Mixed"
                    : `${NEW_YEAR_TRIVIA_CATEGORY_MAP[catId].emoji} ${NEW_YEAR_TRIVIA_CATEGORY_MAP[catId].label}`;
                return (
                  <button
                    key={catId}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleCategoryChange(catId)}
                    className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                      isActive
                        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                        : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filters: Difficulty + Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Difficulty
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(["all", ...NEW_YEAR_TRIVIA_DIFFICULTIES] as const).map(
                  (diff) => {
                    const isActive = difficulty === diff;
                    const label =
                      diff === "all"
                        ? "All"
                        : diff.charAt(0).toUpperCase() + diff.slice(1);
                    return (
                      <button
                        key={diff}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => handleDifficultyChange(diff)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          isActive
                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                            : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  },
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Draw Size
              </span>
              <div className="flex flex-wrap gap-1.5">
                {COUNT_OPTIONS.map((opt) => {
                  const isActive = count === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleCountChange(opt.value)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                          : "border-white/10 bg-white/5 text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => runDraw({ source: "shuffle_button" })}
              className="flex-1 min-w-[200px] px-5 py-3 rounded-xl font-bold text-sm sm:text-base bg-gradient-to-r from-[var(--neon-cyan)] to-[#56ccf2] text-slate-950 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer shadow-md"
            >
              🎲 Shuffle New {count === 1 ? "Question" : `${count} Questions`}
            </button>

            <button
              type="button"
              onClick={handleToggleAllAnswers}
              className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold border border-white/15 bg-white/5 text-[var(--text-primary)] hover:border-white/30 transition-all cursor-pointer"
            >
              {allRevealed ? "🙈 Hide All Answers" : "👁️ Show All Answers"}
            </button>

            <button
              type="button"
              onClick={handleResetPool}
              title="Reset seen-question history for a fresh deck"
              className="px-3.5 py-3 rounded-xl text-xs sm:text-sm font-semibold border border-white/10 bg-black/20 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:border-white/25 transition-all cursor-pointer"
            >
              ↺ Reset Pool
            </button>
          </div>

          {recycledNotice && (
            <p className="text-xs text-amber-300/90 bg-amber-400/10 border border-amber-400/25 rounded-lg px-3 py-1.5">
              You&apos;ve seen every question in this filter—fresh deck reshuffled with zero repeats inside this round!
            </p>
          )}
        </div>

        {/* Solo Score Strip OR Party Host Console */}
        {mode === "solo" ? (
          <div className="glass-card px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-[var(--text-primary)]">
                Score:{" "}
                <span className="text-[var(--neon-cyan)]">
                  {soloScore.correct}/{soloScore.answered}
                </span>
              </span>
              <span className="text-[var(--text-muted)]">
                Streak:{" "}
                <strong className="text-amber-300">{soloScore.streak}</strong>
                {soloScore.bestStreak > 0 && ` (Best ${soloScore.bestStreak})`}
              </span>
            </div>
            {soloScore.answered > 0 && (
              <button
                type="button"
                onClick={() =>
                  setSoloScore({
                    correct: 0,
                    answered: 0,
                    streak: 0,
                    bestStreak: 0,
                  })
                }
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
              >
                Reset score
              </button>
            )}
          </div>
        ) : (
          <div className="glass-card p-4 sm:p-5 space-y-4 border border-[var(--neon-pink)]/30">
            {/* Host Timer */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--neon-pink)]">
                    ⏱️ Round Timer
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {TIMER_PRESETS.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => handleTimerPreset(p.value)}
                        className={`px-2 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                          timerPreset === p.value
                            ? "border-[var(--neon-pink)] bg-[var(--neon-pink)]/20 text-white"
                            : "border-white/10 bg-white/5 text-[var(--text-muted)] hover:text-white"
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {timerPreset > 0 && (
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-lg font-extrabold tabular-nums ${
                        secondsLeft === 0
                          ? "text-rose-400"
                          : secondsLeft <= 5
                            ? "text-amber-300"
                            : "text-[var(--text-primary)]"
                      }`}
                    >
                      {secondsLeft}s
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (secondsLeft === 0) {
                          setSecondsLeft(timerPreset);
                          chimePlayedRef.current = false;
                        }
                        setTimerRunning((r) => !r);
                      }}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-[var(--neon-pink)] text-white hover:brightness-110 cursor-pointer"
                    >
                      {timerRunning ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setSecondsLeft(timerPreset);
                        chimePlayedRef.current = false;
                      }}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-white/15 bg-white/5 text-[var(--text-secondary)] hover:text-white cursor-pointer"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((s) => !s)}
                      aria-label={soundEnabled ? "Mute timer chime" : "Unmute timer chime"}
                      className="px-2 py-1 rounded-lg text-xs border border-white/10 bg-white/5 text-[var(--text-muted)] hover:text-white cursor-pointer"
                    >
                      {soundEnabled ? "🔔" : "🔕"}
                    </button>
                  </div>
                )}
              </div>

              {timerPreset > 0 && (
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      secondsLeft <= 5 ? "bg-rose-400" : "bg-[var(--neon-pink)]"
                    }`}
                    style={{ width: `${timerProgress}%` }}
                  />
                </div>
              )}
            </div>

            {/* Team A vs Team B Scoreboard */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  🏆 Party Scoreboard (Team A vs Team B)
                </span>
                <div className="flex items-center gap-2">
                  {teams.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddTeam}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-white/15 bg-white/5 text-[var(--text-secondary)] hover:text-white cursor-pointer"
                    >
                      + Add Team
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleResetScores}
                    className="text-xs text-[var(--text-muted)] hover:text-white underline cursor-pointer"
                  >
                    Reset Scores
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {teams.map((team) => {
                  const isLeader =
                    leaderScore !== null && team.score === leaderScore;
                  return (
                    <div
                      key={team.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                        isLeader
                          ? "border-amber-400/50 bg-amber-400/10"
                          : "border-white/10 bg-black/25"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                        {isLeader && (
                          <span aria-label="Leading team" title="Leading">
                            👑
                          </span>
                        )}
                        <input
                          type="text"
                          value={team.name}
                          onChange={(e) =>
                            handleRenameTeam(team.id, e.target.value)
                          }
                          aria-label={`Team name ${team.name}`}
                          className="w-full min-w-0 bg-transparent text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:underline"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleUpdateTeamScore(team.id, -1)}
                          aria-label={`Subtract 1 point from ${team.name}`}
                          className="w-7 h-7 rounded-lg border border-white/15 bg-white/5 text-sm font-bold text-[var(--text-secondary)] hover:text-white cursor-pointer"
                        >
                          −
                        </button>
                        <span className="min-w-[2rem] text-center font-mono text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                          {team.score}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateTeamScore(team.id, 1)}
                          aria-label={`Add 1 point to ${team.name}`}
                          className="w-7 h-7 rounded-lg bg-[var(--neon-cyan)]/20 border border-[var(--neon-cyan)]/40 text-sm font-bold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/30 cursor-pointer"
                        >
                          +
                        </button>
                        {teams.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTeam(team.id)}
                            aria-label={`Remove ${team.name}`}
                            className="ml-0.5 text-xs text-[var(--text-muted)] hover:text-rose-400 cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Question Cards */}
        <div className="space-y-3" aria-live="polite">
          {questions.map((q, index) => {
            const catMeta = NEW_YEAR_TRIVIA_CATEGORY_MAP[q.category];
            const isRevealed = Boolean(revealedIds[q.id]);
            const picked = selectedChoices[q.id];
            const choices = choicesByQuestionId[q.id] ?? [];

            return (
              <article
                key={`${drawCycle}-${q.id}`}
                className="glass-card p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[var(--neon-cyan)]">
                      #{index + 1}
                    </span>
                    <span className="px-2 py-0.5 rounded-full border border-white/10 bg-white/5 text-[var(--text-secondary)] font-medium">
                      {catMeta.emoji} {catMeta.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border font-semibold capitalize ${DIFFICULTY_BADGE[q.difficulty]}`}
                    >
                      {q.difficulty}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleReveal(q.id)}
                    className="px-3 py-1 rounded-lg text-xs font-semibold border border-white/15 bg-white/5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/30 transition-all cursor-pointer"
                  >
                    {isRevealed ? "Hide Answer" : "Show Answer"}
                  </button>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                  {q.question}
                </h2>

                {answerStyle === "choices" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {choices.map((choice, cIdx) => {
                      const isCorrectOption = choice === q.answer;
                      const isPicked = picked === choice;
                      let stateClass =
                        "border-white/10 bg-black/25 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]";

                      if (isRevealed) {
                        if (isCorrectOption) {
                          stateClass =
                            "border-emerald-400/60 bg-emerald-500/15 text-emerald-200 font-semibold";
                        } else if (isPicked && !isCorrectOption) {
                          stateClass =
                            "border-rose-400/60 bg-rose-500/15 text-rose-200";
                        } else {
                          stateClass =
                            "border-white/5 bg-black/15 text-[var(--text-muted)] opacity-75";
                        }
                      }

                      return (
                        <button
                          key={choice}
                          type="button"
                          disabled={mode === "solo" && Boolean(picked)}
                          onClick={() => {
                            if (mode === "solo") {
                              handleSoloChoice(q, choice);
                            } else {
                              handleToggleReveal(q.id);
                            }
                          }}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition-all flex items-start gap-2.5 cursor-pointer disabled:cursor-default ${stateClass}`}
                        >
                          <span className="font-mono text-xs font-bold opacity-80 mt-0.5 shrink-0">
                            {CHOICE_LETTERS[cIdx]}.
                          </span>
                          <span className="min-w-0 break-words">{choice}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {isRevealed && (
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm space-y-1">
                    <p className="font-bold text-emerald-300">
                      Answer: {q.answer}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Copy / Export / Print Bar */}
        <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(false)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-white/15 bg-white/5 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-all cursor-pointer"
            >
              📋 Copy Questions
            </button>
            <button
              type="button"
              onClick={() => handleCopy(true)}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-white/15 bg-white/5 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40 transition-all cursor-pointer"
            >
              ✅ Copy + Answer Key
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-[var(--neon-cyan)]/40 bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/20 transition-all cursor-pointer"
            >
              🖨️ Print Quiz Cards
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-white/10 bg-black/20 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            >
              ⬇ Download (.txt)
            </button>
          </div>

          <span className="text-xs text-[var(--text-muted)]">
            {NEW_YEAR_TRIVIA_QUESTIONS.length} original questions · 0 AI delay
          </span>
        </div>

        {statusMessage && (
          <p
            role="status"
            className="text-center text-xs sm:text-sm font-semibold text-[var(--neon-cyan)]"
          >
            {statusMessage}
          </p>
        )}
      </div>

      {/* Dedicated Clean Print Sheet (Hidden on Screen, Visible on Print) */}
      <div className="hidden" data-trivia-print-sheet="">
        <div className="trivia-print-header">
          <h1 className="trivia-print-title">
            New Year Trivia Quiz — Printable Round ({questions.length}{" "}
            {questions.length === 1 ? "Question" : "Questions"})
          </h1>
          <p className="trivia-print-sub">
            Generated at randomtopics.app/new-year-trivia-generator ·{" "}
            {category === "mixed"
              ? "Mixed Topics"
              : NEW_YEAR_TRIVIA_CATEGORY_MAP[category].fullTitle}{" "}
            · {difficulty === "all" ? "All Difficulties" : `${difficulty.toUpperCase()} Difficulty`}
          </p>
          <div className="trivia-print-meta-row">
            <span>Team / Player Name: ____________________________</span>
            <span>Score: _____ / {questions.length}</span>
          </div>
        </div>

        <div className="trivia-print-group">
          <h2 className="trivia-print-group-heading">Player Question Cards</h2>
          <ol className="trivia-print-list">
            {questions.map((q, idx) => {
              const choices = choicesByQuestionId[q.id] ?? [];
              return (
                <li key={`print-q-${q.id}`} className="trivia-print-item">
                  <p className="trivia-print-q">
                    <span className="trivia-print-num">{idx + 1}.</span>
                    <strong>
                      [{NEW_YEAR_TRIVIA_CATEGORY_MAP[q.category].label} ·{" "}
                      {q.difficulty}]
                    </strong>{" "}
                    {q.question}
                  </p>
                  {answerStyle === "choices" ? (
                    <p className="trivia-print-sub" style={{ marginLeft: "16pt" }}>
                      {choices
                        .map((c, cIdx) => `${CHOICE_LETTERS[cIdx]}) ${c}`)
                        .join("   ·   ")}
                    </p>
                  ) : (
                    <div className="trivia-print-blank" />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div data-trivia-print-answers="">
          <div className="trivia-print-header">
            <h2 className="trivia-print-title">Host Answer Key</h2>
            <p className="trivia-print-sub">
              Keep this separate sheet for the trivia host — answers &amp; explanations for the{" "}
              {questions.length}-question round above.
            </p>
          </div>
          <ol className="trivia-print-list">
            {questions.map((q, idx) => (
              <li key={`print-a-${q.id}`} className="trivia-print-item">
                <p className="trivia-print-answer-row">
                  <span className="trivia-print-num">{idx + 1}.</span>
                  <span className="trivia-print-answer-text">{q.answer}</span>
                  {" — "}
                  <span className="trivia-print-explanation">{q.explanation}</span>
                </p>
              </li>
            ))}
          </ol>
          <p className="trivia-print-footer">
            Free New Year Trivia Generator · https://randomtopics.app/new-year-trivia-generator ·{" "}
            {NEW_YEAR_TRIVIA_CATEGORIES.length} categories, {NEW_YEAR_TRIVIA_QUESTIONS.length} original questions
          </p>
        </div>
      </div>
    </section>
  );
}
