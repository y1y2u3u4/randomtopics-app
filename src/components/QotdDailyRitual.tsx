"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { qotdChoices } from "@/data/qotdAnswers";
import { localDayKey } from "@/lib/qotd/vote";
import { recordCheckIn, untilTomorrow, type Streak } from "@/lib/qotd/streak";
import { track } from "@/lib/track";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderQotdShareCardBlob } from "@/lib/toy/shareCard";

// Daily ritual under today's question: answer (anonymous vote), see how
// everyone answered, keep a streak, share a card, and a countdown to the
// next question. Everything personal stays in this browser.
const ANSWERS_KEY = "rt-qotd-answers", STREAK_KEY = "rt-qotd-streak", VOTER_KEY = "rt-qotd-voter";
type Answer = { q: number; choice: number };

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) || "null") as T | null; } catch { return null; }
}
function write(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Blocked storage: this visit still works. */ }
}
function voterId() {
  let id: string | null = null;
  try { id = localStorage.getItem(VOTER_KEY); } catch { /* fall through */ }
  if (!id || !/^[a-f0-9-]{16,64}$/i.test(id)) {
    id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    try { localStorage.setItem(VOTER_KEY, id); } catch { /* per-visit id */ }
  }
  return id;
}

export default function QotdDailyRitual({ questionIndex, question, dateLabel, source = "qotd_hub" }: { questionIndex: number; question: string; dateLabel: string; source?: string }) {
  const choices = qotdChoices(questionIndex);
  const [day, setDay] = useState("");
  const [mine, setMine] = useState<number | null>(null);
  const [counts, setCounts] = useState<number[] | null>(null);
  const [resultsDown, setResultsDown] = useState(false);
  const [streak, setStreak] = useState<Streak>({ last: "", count: 0, best: 0 });
  const [countdown, setCountdown] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const loadCounts = useCallback(async (key: string) => {
    try {
      const res = await fetch(`/api/qotd/vote?day=${key}&q=${questionIndex}`);
      if (!res.ok) throw new Error(String(res.status));
      setCounts((await res.json()).counts); setResultsDown(false);
    } catch { setResultsDown(true); }
  }, [questionIndex]);

  // Read this browser's answer and streak after hydration; refresh the
  // countdown every second only while the page is visible.
  useEffect(() => {
    const sync = () => {
      const key = localDayKey();
      setDay(key);
      const saved = read<Record<string, Answer>>(ANSWERS_KEY)?.[key];
      setMine(saved && saved.q === questionIndex ? saved.choice : null);
      // Opening today's question counts as a check-in; answering the same day does not count twice.
      const next = recordCheckIn(read<Streak>(STREAK_KEY), key);
      write(STREAK_KEY, next);
      setStreak(next);
    };
    const tick = () => { if (!document.hidden) setCountdown(untilTomorrow(new Date())); };
    const first = window.setTimeout(() => { sync(); tick(); }, 0);
    const timer = window.setInterval(tick, 20_000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearTimeout(first); window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [questionIndex]);

  // Show everyone's answers once the visitor has answered, fetched only when
  // the panel is near the screen (no request in the page's critical path).
  useEffect(() => {
    if (mine === null || !day || counts || !rootRef.current) return;
    const el = rootRef.current;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { observer.disconnect(); void loadCounts(day); }
    }, { rootMargin: "200px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [mine, day, counts, loadCounts]);

  async function answer(choice: number) {
    if (busy) return;
    const key = localDayKey();
    setBusy(true); setDay(key); setMine(choice); setStatus("");
    const answers = read<Record<string, Answer>>(ANSWERS_KEY) ?? {};
    const first = !answers[key];
    answers[key] = { q: questionIndex, choice };
    write(ANSWERS_KEY, Object.fromEntries(Object.entries(answers).sort().slice(-14)));
    const checkedIn = recordCheckIn(read<Streak>(STREAK_KEY) ?? streak, key);
    write(STREAK_KEY, checkedIn); setStreak(checkedIn);
    if (first) {
      playToyWin();
      launchToyConfetti({ originY: 0.42, count: 44 });
    } else {
      playToyClick();
    }
    track("qotd_answer", { tool_type: "question_of_the_day", content_source: source, answer_choice: choice, first_today: first, streak_days: checkedIn.count, locale: "en" });
    try {
      const res = await fetch("/api/qotd/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ day: key, q: questionIndex, choice, voter: voterId() }) });
      if (!res.ok) throw new Error(String(res.status));
      setCounts((await res.json()).counts); setResultsDown(false);
    } catch { setResultsDown(true); }
    finally { setBusy(false); }
  }

  const total = counts?.reduce((a, b) => a + b, 0) ?? 0;
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0);
  const top = counts && total ? counts.indexOf(Math.max(...counts)) : -1;

  async function shareCard() {
    if (mine === null) return;
    playToyClick();
    const blob = await renderQotdShareCardBlob({
      question,
      badge: `Question of the Day · ${dateLabel}`,
      answer: choices[mine],
      agreedPct: counts && total ? pct(counts[mine]) : null,
      streakDays: streak.count,
    });
    const text = `Question of the day: ${question}\nMy answer: ${choices[mine]}\nWhat's yours? https://randomtopics.app/question-of-the-day`;
    const res = await exportToyCardBlob(blob, `question-of-the-day-${day || "today"}.png`, text);
    if (res.status === "aborted") return;
    if (res.status === "failed") { setStatus("This browser cannot create the image."); return; }
    if (res.status === "native") {
      track("qotd_share_card", { tool_type: "question_of_the_day", content_source: source, share_method: "native", locale: "en" });
      track("toy_share_card", { tool_type: "question_of_the_day", share_method: "native", locale: "en" });
      return;
    }
    setStatus(res.status === "copied_and_downloaded" ? "1080×1350 card copied & saved. Post it with your answer." : "1080×1350 card saved. Post it with your answer.");
    track("qotd_share_card", { tool_type: "question_of_the_day", content_source: source, share_method: "download", locale: "en" });
    track("toy_share_card", { tool_type: "question_of_the_day", share_method: res.status, locale: "en" });
  }

  if (!choices.length) return null;
  return <div ref={rootRef} className="mt-5 rounded-2xl border border-[var(--neon-cyan)]/20 p-4 sm:p-5" data-qotd-ritual>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-bold">{mine === null ? "Your answer today" : "How everyone answered today"}</h3>
      <p className="text-xs text-[var(--text-secondary)] min-h-5" data-qotd-streak>{streak.count > 1 ? `🔥 ${streak.count}-day streak${streak.best > streak.count ? ` · best ${streak.best}` : ""}` : streak.count === 1 ? "🔥 Day 1: come back tomorrow for day 2" : ""}</p>
    </div>
    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2" role="group" aria-label="Answer choices">
      {choices.map((label, i) => {
        const chosen = mine === i, showBar = mine !== null && counts && total > 0;
        return <button key={label} type="button" onClick={() => answer(i)} disabled={busy} aria-pressed={chosen}
          className={`toy-press relative min-h-11 overflow-hidden rounded-xl border px-3 py-2 text-left text-sm transition-colors ${chosen ? "border-[var(--neon-cyan)] text-[var(--text-primary)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`}>
          {showBar && <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-[rgba(0,229,255,0.14)] transition-[width] duration-500 ease-out" style={{ width: `${pct(counts[i])}%` }} />}
          <span className="relative flex items-center justify-between gap-2"><span>{chosen ? "✓ " : ""}{label}{showBar && top === i ? " · top answer" : ""}</span>{showBar && <span className="text-xs font-semibold">{pct(counts[i])}%</span>}</span>
        </button>;
      })}
    </div>
    {mine !== null && <div className="mt-3 text-xs text-[var(--text-muted)]" role="status">
      {counts && total > 0 ? `${total.toLocaleString("en-US")} anonymous ${total === 1 ? "answer" : "answers"} so far today. Tap another choice to change yours.` : resultsDown ? "Everyone's answers are not available right now; yours is saved in this browser." : "Counting answers…"}
    </div>}
    {mine !== null && <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" onClick={shareCard} className="toy-press min-h-11 rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-4 py-2 text-sm font-semibold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.15)]">🖼️ Share my answer card</button>
    </div>}
    <p className="mt-2 text-xs text-[var(--neon-cyan)]" role="status">{status}</p>
    <p className="mt-3 border-t border-white/10 pt-3 text-xs text-[var(--text-secondary)]">
      ⏳ Tomorrow&apos;s question unlocks in <span className="inline-block min-w-[3.2em] font-mono font-semibold text-[var(--text-primary)]" data-qotd-countdown>{countdown || "--:--"}</span> (HH:MM, at midnight). Come back to keep your streak.
    </p>
    <p className="mt-1 text-[11px] text-[var(--text-muted)]">Answers are anonymous and counted once per browser. Your streak and answer stay on this device.</p>
  </div>;
}
