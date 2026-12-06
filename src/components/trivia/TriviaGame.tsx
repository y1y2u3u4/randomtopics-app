"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/track";
import {
  DEFAULT_TIMER, DIFFICULTIES, MAX_TEAMS, MIN_TEAMS, TIMER_OPTIONS, TRIVIA_BANKS, TRIVIA_CATEGORIES, TRIVIA_CATEGORY_IDS, CATEGORY_TRIVIA,
  adjustScore, buildPrintableQuizGroups, choicesFor, createRng, createScoreboard, drawQuestion, filterTrivia, formatSeconds, leaders, resizeScoreboard,
  type Difficulty, type SeasonalBank, type Team, type TriviaBank, type TriviaFilters, type TriviaQuestion,
} from "@/lib/trivia";
import { TRIVIA_PRINT_EVENT_NAME } from "./TriviaPrintButton";

const TOOL = "trivia_questions";

const chip = (active: boolean) =>
  `text-sm px-3 py-1.5 rounded-lg border transition-all ${
    active
      ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
      : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
  }`;
const ghostBtn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] disabled:opacity-40";
const scoreBtn =
  "h-9 w-9 shrink-0 rounded-lg border border-white/10 text-lg font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)]";

const select =
  "min-h-10 rounded-lg border border-white/10 bg-transparent px-2.5 py-1.5 text-sm normal-case tracking-normal text-[var(--text-primary)] focus:border-[var(--neon-cyan)]/60";

const DIFF_LABEL: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard" };
const SEASONAL: Record<SeasonalBank, { label: string; emoji: string }> = {
  halloween: { label: "Halloween", emoji: "🎃" },
  christmas: { label: "Christmas", emoji: "🎄" },
  "new-year": { label: "New Year", emoji: "🎆" },
};
const isSeasonal = (c: TriviaBank): c is SeasonalBank => c in SEASONAL;
const CATEGORY_LABEL = (c: TriviaBank) => (isSeasonal(c) ? SEASONAL[c].label : TRIVIA_CATEGORIES[c].label);
const CATEGORY_EMOJI = (c: TriviaBank) => (isSeasonal(c) ? SEASONAL[c].emoji : TRIVIA_CATEGORIES[c].emoji);

const PRINT_META: Record<"categories" | SeasonalBank, { title: string; url: string }> = {
  categories: { title: "Trivia Questions", url: "randomtopics.app/trivia-questions" },
  halloween: { title: "Halloween Trivia", url: "randomtopics.app/trivia-questions/halloween" },
  christmas: { title: "Christmas Trivia", url: "randomtopics.app/trivia-questions/christmas" },
  "new-year": { title: "New Year's Eve Trivia", url: "randomtopics.app/trivia-questions/new-year" },
};

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

interface Props {
  /** A seasonal bank presets the game to that bank and hides the category picker. */
  bank?: "categories" | SeasonalBank;
  /** Fixed seed for the first card so the server HTML already shows a real question. */
  seed: number;
}

interface Card { q: TriviaQuestion; choices: string[] }

export default function TriviaGame({ bank = "categories", seed }: Props) {
  const pool = bank === "categories" ? CATEGORY_TRIVIA : TRIVIA_BANKS[bank];
  const [filters, setFilters] = useState<TriviaFilters>({ category: "all", difficulty: "all" });
  const [multipleChoice, setMultipleChoice] = useState(true);
  const first = useMemo<Card>(() => {
    const rng = createRng(seed);
    const q = drawQuestion(pool, [], rng).question!;
    return { q, choices: choicesFor(q, rng) };
  }, [pool, seed]);
  const [card, setCard] = useState<Card | null>(first);
  const [used, setUsed] = useState<string[]>([first.q.id]);
  const [revealed, setRevealed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [asked, setAsked] = useState(1);

  // Host mode
  const [host, setHost] = useState(false);
  const [board, setBoard] = useState<Team[]>(() => createScoreboard(2));
  const [timer, setTimer] = useState<number>(DEFAULT_TIMER);
  const [left, setLeft] = useState<number>(DEFAULT_TIMER);
  const [running, setRunning] = useState(false);
  const mounted = useSyncExternalStore(subscribeNoop, getClientTrue, getServerFalse);

  const matching = useMemo(() => filterTrivia(pool, filters), [pool, filters]);
  const printGroups = useMemo(() => buildPrintableQuizGroups(bank, filters), [bank, filters]);
  const printCount = useMemo(() => printGroups.reduce((sum, g) => sum + g.questions.length, 0), [printGroups]);
  const printMeta = PRINT_META[bank];

  const handlePrintQuiz = useCallback(() => {
    track("trivia_print_quiz", {
      tool_type: TOOL,
      content_source: bank,
      difficulty: filters.difficulty,
      category: filters.category,
      question_count: printCount,
      board_key: "2026-12-06/randomtopics/new-years-eve-trivia-and-would-you-rather-printable",
      locale: "en",
    });
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  }, [bank, filters.category, filters.difficulty, printCount]);

  useEffect(() => {
    const onExternalPrint = () => handlePrintQuiz();
    window.addEventListener(TRIVIA_PRINT_EVENT_NAME, onExternalPrint);
    return () => window.removeEventListener(TRIVIA_PRINT_EVENT_NAME, onExternalPrint);
  }, [handlePrintQuiz]);
  const remaining = useMemo(() => {
    const u = new Set(used);
    return matching.filter((q) => !u.has(q.id)).length;
  }, [matching, used]);

  const restartTimer = useCallback((seconds: number) => {
    setLeft(seconds);
    setRunning(seconds > 0);
  }, []);

  const next = useCallback(
    (f: TriviaFilters = filters) => {
      const out = drawQuestion(filterTrivia(pool, f), used, Math.random);
      setRevealed(false);
      setPicked(null);
      if (!out.question) {
        setCard(null);
        setRunning(false);
        return;
      }
      setCard({ q: out.question, choices: choicesFor(out.question, Math.random) });
      setUsed(out.used);
      setAsked((n) => n + 1);
      if (host) restartTimer(timer);
      track("generate_success", { tool_type: TOOL, result_count: 1, result_source: "editorial_pool", locale: "en", host_mode: host });
    },
    [filters, pool, used, host, timer, restartTimer],
  );

  const reveal = useCallback(() => {
    setRevealed(true);
    setRunning(false);
  }, []);

  const changeFilters = (f: TriviaFilters) => {
    setFilters(f);
    next(f);
  };

  const newGame = () => {
    setUsed([]);
    setBoard((b) => b.map((t) => ({ ...t, score: 0 })));
    setAsked(0);
    const out = drawQuestion(matching, [], Math.random);
    setRevealed(false);
    setPicked(null);
    if (out.question) {
      setCard({ q: out.question, choices: choicesFor(out.question, Math.random) });
      setUsed(out.used);
      setAsked(1);
      if (host) restartTimer(timer);
    }
  };

  // Countdown: deadline-based so a throttled background tab stays accurate.
  useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + left * 1000;
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setRunning(false);
        try { navigator.vibrate?.(200); } catch { /* unsupported */ }
      }
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restart only when the timer is (re)started
  }, [running]);

  const openHost = () => {
    setHost(true);
    restartTimer(timer);
    track("trivia_host_mode", { tool_type: TOOL, locale: "en" });
    try { void document.documentElement.requestFullscreen?.().catch(() => {}); } catch { /* not allowed: the overlay still covers the page */ }
  };
  const closeHost = () => {
    setHost(false);
    setRunning(false);
    try { if (document.fullscreenElement) void document.exitFullscreen(); } catch { /* ignore */ }
  };

  useEffect(() => {
    if (!host) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeHost();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [host]);

  const lead = leaders(board);

  const questionCard = (big: boolean) =>
    card ? (
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mb-3">
          <span className="rounded-full border border-white/10 px-2.5 py-1">{CATEGORY_EMOJI(card.q.category)} {CATEGORY_LABEL(card.q.category)}</span>
          <span className="rounded-full border border-white/10 px-2.5 py-1">{DIFF_LABEL[card.q.difficulty]}</span>
          <span className="ml-auto">Q{asked} · {remaining} left</span>
        </div>
        <p
          className={`${big ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"} font-bold text-[var(--text-primary)] leading-snug`}
          style={{ fontFamily: "var(--font-display)" }}
          aria-live="polite"
        >
          {card.q.question}
        </p>
        {multipleChoice && (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {card.choices.map((c, i) => {
              const isAnswer = c === card.q.answer;
              const state = revealed ? (isAnswer ? "right" : picked === c ? "wrong" : "idle") : "idle";
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => { if (!revealed) { setPicked(c); reveal(); } }}
                  className={`min-h-11 rounded-xl border px-3 py-2 text-left text-sm sm:text-base font-semibold transition-colors ${
                    state === "right"
                      ? "border-emerald-400 bg-emerald-400/15 text-emerald-200"
                      : state === "wrong"
                        ? "border-rose-400 bg-rose-400/10 text-rose-200"
                        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"
                  }`}
                >
                  <span className="text-[var(--text-muted)] mr-1.5">{String.fromCharCode(65 + i)}.</span>{c}
                </button>
              );
            })}
          </div>
        )}
        {revealed && (
          <div className="mt-4 rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.05)] p-4">
            <p className="text-sm text-[var(--text-muted)]">Answer</p>
            <p className="text-lg font-bold text-[var(--neon-cyan)]">{card.q.answer}</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">{card.q.explanation}</p>
          </div>
        )}
      </div>
    ) : (
      <div className="text-center py-6">
        <p className="text-lg font-bold text-[var(--text-primary)]">That&apos;s every question for these filters.</p>
        <p className="text-sm text-[var(--text-muted)] mt-1">No repeats in a game: start a new game or pick another category.</p>
        <button type="button" onClick={newGame} className="btn-generate mt-4">New game</button>
      </div>
    );

  const actions = (
    <div className="flex flex-wrap gap-2 mt-5">
      <button type="button" onClick={() => next()} className="btn-generate flex-1 sm:flex-none">Next question →</button>
      <button type="button" onClick={reveal} disabled={!card || revealed} className={ghostBtn}>Show answer</button>
    </div>
  );

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6" aria-label="Trivia game" data-trivia-print-host="true">
      <div className="glass-card p-4 sm:p-7" data-trivia-screen-only="true">
        <div className="mb-4 flex flex-wrap items-end gap-2 border-b border-white/5 pb-4">
          {bank === "categories" && (
            <label className="flex flex-col gap-1 text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
              Category
              <select
                value={filters.category}
                onChange={(e) => changeFilters({ ...filters, category: e.target.value as TriviaFilters["category"] })}
                className={select}
              >
                <option value="all" className="bg-black">🎲 Mixed</option>
                {TRIVIA_CATEGORY_IDS.map((c) => (
                  <option key={c} value={c} className="bg-black">{TRIVIA_CATEGORIES[c].emoji} {TRIVIA_CATEGORIES[c].label}</option>
                ))}
              </select>
            </label>
          )}
          <label className="flex flex-col gap-1 text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
            Difficulty
            <select
              value={filters.difficulty}
              onChange={(e) => changeFilters({ ...filters, difficulty: e.target.value as TriviaFilters["difficulty"] })}
              className={select}
            >
              <option value="all" className="bg-black">Any</option>
              {DIFFICULTIES.map((d) => <option key={d} value={d} className="bg-black">{DIFF_LABEL[d]}</option>)}
            </select>
          </label>
          <div className="flex gap-1" role="group" aria-label="Answer style">
            <button type="button" className={chip(multipleChoice)} onClick={() => setMultipleChoice(true)} aria-pressed={multipleChoice}>Choices</button>
            <button type="button" className={chip(!multipleChoice)} onClick={() => setMultipleChoice(false)} aria-pressed={!multipleChoice}>Open</button>
          </div>
        </div>

        {questionCard(false)}
        {card && actions}

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/5 pt-4">
          <button type="button" onClick={openHost} className={ghostBtn}>📺 Host mode: timer + scoreboard</button>
          <button type="button" onClick={handlePrintQuiz} data-trivia-print-button="true" className={ghostBtn}>
            🖨️ Print Quiz Sheet + Answer Key
          </button>
          <p className="text-xs text-[var(--text-muted)]">{matching.length} questions match · no repeats this game</p>
        </div>
      </div>

      <div
        className={host ? "fixed inset-0 z-[100] overflow-y-auto bg-[var(--bg-primary,#05070d)]" : "hidden"}
        role="dialog"
        aria-modal="true"
        aria-label="Trivia host mode"
        data-trivia-screen-only="true"
      >
        {host && (
          <div className="mx-auto max-w-5xl px-4 py-4 sm:py-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <p className="font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>📺 Host mode</p>
              <label className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                Timer
                <select
                  value={timer}
                  onChange={(e) => { const v = Number(e.target.value); setTimer(v); restartTimer(v); }}
                  className="rounded-lg border border-white/10 bg-transparent px-2 py-1 text-sm text-[var(--text-primary)]"
                >
                  {TIMER_OPTIONS.map((s) => <option key={s} value={s} className="bg-black">{s ? `${s}s` : "Off"}</option>)}
                </select>
              </label>
              <label className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
                Teams
                <select
                  value={board.length}
                  onChange={(e) => setBoard((b) => resizeScoreboard(b, Number(e.target.value)))}
                  className="rounded-lg border border-white/10 bg-transparent px-2 py-1 text-sm text-[var(--text-primary)]"
                >
                  {Array.from({ length: MAX_TEAMS - MIN_TEAMS + 1 }, (_, i) => i + MIN_TEAMS).map((n) => (
                    <option key={n} value={n} className="bg-black">{n}</option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={newGame} className="text-xs text-[var(--text-muted)] hover:text-[var(--neon-cyan)] underline">New game</button>
              <button type="button" onClick={closeHost} className={`${ghostBtn} ml-auto`} aria-label="Close host mode">✕ Close</button>
            </div>

            <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
              <div className="glass-card p-5 sm:p-8">
                {timer > 0 && card && (
                  <div className="flex items-center gap-3 mb-4">
                    <span
                      className={`text-3xl sm:text-5xl font-extrabold tabular-nums ${left === 0 ? "text-rose-400" : left <= 5 ? "text-amber-300" : "text-[var(--neon-cyan)]"}`}
                      aria-live={left <= 5 ? "assertive" : "off"}
                    >
                      {left === 0 && !revealed ? "Time!" : formatSeconds(left)}
                    </span>
                    <div className="h-2 flex-1 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full bg-[var(--neon-cyan)] transition-[width] duration-200" style={{ width: `${(left / timer) * 100}%` }} />
                    </div>
                    <button type="button" className="text-xs underline text-[var(--text-muted)]" onClick={() => (running ? setRunning(false) : left > 0 ? setRunning(true) : restartTimer(timer))}>
                      {running ? "Pause" : left > 0 ? "Resume" : "Restart"}
                    </button>
                  </div>
                )}
                {questionCard(true)}
                {card && actions}
              </div>

              <div className="glass-card p-4">
                <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-3">Scoreboard</p>
                <ul className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                  {board.map((t, i) => (
                    <li
                      key={i}
                      className={`rounded-xl border p-2.5 ${lead.includes(i) ? "border-amber-300/60 bg-amber-300/5" : "border-white/10"}`}
                    >
                      <input
                        value={t.name}
                        onChange={(e) => setBoard((b) => b.map((x, j) => (j === i ? { ...x, name: e.target.value.slice(0, 24) } : x)))}
                        aria-label={`Team ${i + 1} name`}
                        className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] outline-none"
                      />
                      <div className="mt-1.5 flex items-center gap-2">
                        <button type="button" className={scoreBtn} onClick={() => setBoard((b) => adjustScore(b, i, -1))} aria-label={`${t.name} minus one`}>−</button>
                        <span className="flex-1 whitespace-nowrap text-center text-2xl font-extrabold tabular-nums text-[var(--text-primary)]">
                          {lead.includes(i) && <span aria-label="leading" className="text-sm align-middle">👑</span>}{t.score}
                        </span>
                        <button type="button" className={scoreBtn} onClick={() => setBoard((b) => adjustScore(b, i, 1))} aria-label={`${t.name} plus one`}>+</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {mounted && (
        <div className="hidden print:block" data-trivia-print-sheet="true" aria-hidden="true">
          <div data-trivia-print-questions="true">
            <div className="trivia-print-header">
              <p className="trivia-print-title">{printMeta.title} — Quiz Sheet</p>
              <p className="trivia-print-sub">
                {printCount} Questions{filters.difficulty !== "all" ? ` · ${DIFF_LABEL[filters.difficulty]} Difficulty` : " · Easy, Medium & Hard"} · Separate Answer Key Included
              </p>
              <div className="trivia-print-meta-row">
                <span>Name / Team: ____________________________</span>
                <span>Score: ______ / {printCount}</span>
              </div>
            </div>

            {printGroups.map((group) => (
              <div key={`q-${group.id}`} className="trivia-print-group">
                <p className="trivia-print-group-heading">{group.label}</p>
                <ol className="trivia-print-list" start={group.startIndex}>
                  {group.questions.map((q, idx) => (
                    <li key={q.id} className="trivia-print-item">
                      <p className="trivia-print-q">
                        <span className="trivia-print-num">{group.startIndex + idx}.</span>
                        {q.question}
                      </p>
                      <div className="trivia-print-blank" />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>

          <div data-trivia-print-answers="true">
            <div className="trivia-print-header">
              <p className="trivia-print-title">Answer Key — {printMeta.title}</p>
              <p className="trivia-print-sub">
                Host Copy (Separate Page) · {printCount} Answers
              </p>
            </div>

            {printGroups.map((group) => (
              <div key={`a-${group.id}`} className="trivia-print-group">
                <p className="trivia-print-group-heading">{group.label}</p>
                <ol className="trivia-print-list" start={group.startIndex}>
                  {group.questions.map((q, idx) => (
                    <li key={`ans-${q.id}`} className="trivia-print-item">
                      <p className="trivia-print-answer-row">
                        <span className="trivia-print-num">{group.startIndex + idx}.</span>
                        <span className="trivia-print-answer-text">{q.answer}</span>
                        <span className="trivia-print-explanation"> — {q.explanation}</span>
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            ))}

            <p className="trivia-print-footer">
              Printed from {printMeta.url} — Free printable trivia quiz sheet &amp; separate answer key.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
