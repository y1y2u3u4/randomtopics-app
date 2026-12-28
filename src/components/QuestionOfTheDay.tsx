"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PracticeSelectedTopic from "./PracticeSelectedTopic";
import { motion } from "framer-motion";
import PrintButton from "./PrintButton";
import QotdDailyRitual from "./QotdDailyRitual";
import Link from "next/link";
import GeneratedResultActions from "./GeneratedResultActions";
import { drawUnseen } from "@/lib/topicPool";
import {
  QOTD_QUESTIONS,
  QOTD_CATEGORIES,
  QotdCategory,
  qotdIndexForCategory,
  parseQotdPreference,
} from "@/data/questionOfTheDay";
import { track } from "@/lib/track";
import { playToyClick, playToyFlip } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderQotdShareCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";

interface QuestionOfTheDayProps {
  /** Server-computed (UTC) index so today's question is in the static HTML. */
  initialIdx: number;
  /** Server-formatted date label matching initialIdx. */
  initialDateLabel: string;
}

export default function QuestionOfTheDay({ initialIdx, initialDateLabel }: QuestionOfTheDayProps) {
  // Seeded from the server render (crawlable), then corrected to the visitor's
  // local date after hydration — a no-op for most visitors, a seamless swap
  // for timezones on the other side of midnight.
  const [todayIdx, setTodayIdx] = useState<number>(initialIdx);
  const [dateLabel, setDateLabel] = useState(initialDateLabel);
  const [dailyCategory, setDailyCategory] = useState<QotdCategory | "all">("all");
  const [preferenceStatus, setPreferenceStatus] = useState("");
  const dailyCategoryRef = useRef<QotdCategory | "all">("all");
  // The draw button sits below the card; bring a new question into view if it is off screen.
  const cardRef = useRef<HTMLDivElement>(null);
  const revealCard = () => {
    const el = cardRef.current;
    if (!el || typeof window === "undefined") return;
    const box = el.getBoundingClientRect();
    if (box.top < 64 || box.bottom > window.innerHeight) el.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Random-mode state
  const [category, setCategory] = useState<QotdCategory | "all">("all");
  const [randomQ, setRandomQ] = useState<{ q: string; c: QotdCategory } | null>(null);
  const [used, setUsed] = useState<Set<string>>(new Set());
  const [drawCount, setDrawCount] = useState(0);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");

  useEffect(() => {
    try { dailyCategoryRef.current = parseQotdPreference(localStorage.getItem("rt-qotd-daily-category")); } catch { /* Keep the in-memory choice when storage is blocked. */ }
    const refreshDate = () => {
      const now = new Date();
      const saved = dailyCategoryRef.current;
      setDailyCategory(saved);
      setTodayIdx(qotdIndexForCategory(now, saved));
      setDateLabel(
        now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
      );
    };
    const timeout = window.setTimeout(refreshDate, 0);
    const interval = window.setInterval(refreshDate, 60_000);
    return () => { window.clearTimeout(timeout); window.clearInterval(interval); };
  }, []);

  const pool = useMemo(
    () => QOTD_QUESTIONS.filter((x) => category === "all" || x.c === category),
    [category]
  );

  const deal = useCallback(() => {
    if (pool.length === 0) return;
    playToyFlip();
    if (randomQ) track("repeat_generate", { tool_type: "question_of_the_day", content_source: "qotd_hub", locale: "en" });
    track("generate_start", {
      tool_type: "question_of_the_day",
      content_source: "qotd_hub",
      generator_category: category,
      requested_count: 1,
      locale: "en",
    });
    const draw = drawUnseen(pool, new Set([...used, QOTD_QUESTIONS[todayIdx].q]), (item) => item.q);
    const pick = draw.picked[0];
    setUsed(draw.used);
    setRandomQ(pick);
    setDrawCount((n) => n + 1);
    setCardMsg("");
    setTimeout(revealCard, 0);
    track("generate_success", {
      tool_type: "question_of_the_day",
      content_source: "qotd_hub",
      generator_category: category,
      result_category: pick.c,
      result_count: 1,
      result_source: "editorial_pool",
      locale: "en",
    });
  }, [pool, used, category, randomQ, todayIdx]);

  const changeCategory = useCallback((nextCategory: QotdCategory | "all") => {
    playToyClick();
    setCategory(nextCategory);
    track("filter_select", {
      tool_type: "question_of_the_day",
      content_source: "qotd_hub",
      filter_name: "category",
      filter_value: nextCategory,
      locale: "en",
    });
  }, []);

  const shown = randomQ ?? QOTD_QUESTIONS[todayIdx];
  const catMeta = shown ? QOTD_CATEGORIES.find((c) => c.id === shown.c) : null;
  const isToday = randomQ === null;

  const saveQuestionCard = useCallback(async () => {
    if (!shown || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const badge = isToday ? `Question of the Day · ${dateLabel}` : `Random Question of the Day`;
      const blob = await renderQotdShareCardBlob({
        question: shown.q,
        badge,
        categoryLabel: catMeta ? `${catMeta.emoji} ${catMeta.label}` : undefined,
      });
      const res = await exportToyCardBlob(
        blob,
        `qotd-card-${Date.now()}.png`,
        `💬 ${badge}\n${shown.q}\nhttps://randomtopics.app/question-of-the-day`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "Card copied & saved ✓" : "1080×1350 card saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: "question_of_the_day", share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  }, [shown, cardBusy, isToday, dateLabel, catMeta]);

  function chooseDailyCategory(value: QotdCategory | "all") {
    dailyCategoryRef.current = value;
    setDailyCategory(value);
    setTodayIdx(qotdIndexForCategory(new Date(), value));
    setRandomQ(null);
    try {
      localStorage.setItem("rt-qotd-daily-category", value);
      setPreferenceStatus("Remembered in this browser. Come back tomorrow for another question in this category.");
    } catch {
      setPreferenceStatus("Your browser could not remember this choice. You can still use this category now.");
    }
    track("qotd_daily_category_select", { tool_type: "question_of_the_day", content_source: "qotd_hub", generator_category: value, locale: "en" });
  }

  const planLinks = [
    { href: "/question-of-the-day-for-students#weekly-plan", label: "Plan 5 classroom questions", audience: "classroom" },
    { href: "/question-of-the-day-for-work#weekly-plan", label: "Plan 5 team questions", audience: "work" },
  ];

  return (
    <section id="qotd-generator" aria-label="Daily and random question generator" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-24">
      <div className="glass-card p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <label className="min-w-0 flex-1 text-sm text-[var(--text-secondary)]">
            Today’s question for
            <select value={dailyCategory} onChange={(event) => chooseDailyCategory(event.target.value as QotdCategory | "all")} className="mt-2 block min-h-11 w-full rounded-xl border border-white/15 bg-[var(--bg-primary)] px-3 py-3">
              <option value="all">Everyone · mixed categories</option>
              {QOTD_CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <ToySoundToggle toolType="question_of_the_day" locale="en" className="shrink-0 mb-0.5" />
        </div>
        <p className="mb-4 text-xs leading-relaxed text-[var(--text-muted)]">One question per local day in your chosen category. We remember your choice in this browser; you can change it any time.</p>
        <p role="status" className="mb-3 text-xs text-[var(--neon-cyan)]">{preferenceStatus}</p>
        {/* Question card */}
        <div
          ref={cardRef}
          className={`rounded-2xl border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] p-6 sm:p-8 text-center min-h-[11rem] flex flex-col items-center justify-center ${drawCount > 0 && !isToday ? "toy-winner-glow border-[var(--neon-cyan)]/35" : ""}`}
          aria-live="polite"
        >
          {shown ? (
            <motion.div
              key={`${shown.q}-${isToday ? "t" : `r-${drawCount}`}`}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className={`flex flex-col items-center gap-4 ${drawCount > 0 && !isToday ? "toy-card-flip" : ""}`}
            >
              <h2 className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">
                {isToday ? `✨ Today's Question · ${dateLabel}` : `🎲 Random Question${drawCount > 1 ? ` · #${drawCount}` : ""}`}
              </h2>
              <p
                className="text-xl sm:text-3xl font-semibold text-[var(--text-primary)] leading-snug max-w-xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {shown.q}
              </p>
              {catMeta && (
                <span className="px-2.5 py-1 rounded-full border border-[rgba(255,255,255,0.1)] text-[var(--text-muted)] text-xs">
                  {catMeta.emoji} {catMeta.label}
                </span>
              )}
            </motion.div>
          ) : (
            <p className="text-lg text-[var(--text-muted)]">Loading today&apos;s question…</p>
          )}
        </div>

        {shown && isToday ? <QotdDailyRitual key={todayIdx} questionIndex={todayIdx} question={shown.q} dateLabel={dateLabel} /> : null}

        {shown ? <div className="mt-5">
          <GeneratedResultActions
            key={`${isToday ? "today" : "random"}-${shown.q}`}
            text={shown.q}
            copyValue={`💬 ${isToday ? `Question of the day · ${dateLabel}` : "A question for the group"}\n${shown.q}\nEveryone is welcome to answer or pass.`}
            copyLabel="Copy for group chat"
            copyAsGroupMessage
            shareTitle="Question of the Day"
            saveTopic={{ id: `qotd-${QOTD_QUESTIONS.findIndex((item) => item.q === shown.q)}`, text: shown.q, category: "relationships", modes: ["conversation", "icebreaker"], depth: shown.c === "deep" ? "deep" : "light", talkingPoints: [] }}
            toolType="question_of_the_day"
            contentSource="qotd_hub"
            actionSurface={isToday ? "qotd_daily" : "qotd_random"}
            isPostGenerate={!isToday}
            showSavedLink
          />
          <div className="mt-2.5 flex justify-center">
            <button
              type="button"
              onClick={saveQuestionCard}
              disabled={cardBusy}
              data-toy-share-card="question_of_the_day"
              className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-pink)]/45 bg-[rgba(255,45,120,0.1)] px-4 py-1.5 text-xs font-bold text-[var(--neon-pink)] hover:bg-[rgba(255,45,120,0.18)] disabled:opacity-60"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 card"}</span>
            </button>
          </div>
        </div> : null}

        <p className="mt-3 text-center text-xs text-[var(--text-muted)]">Copy includes the question and an invitation to answer or pass. No signup needed.</p>

        {shown ? <div className="mt-3 flex justify-center text-sm">
          <PracticeSelectedTopic
            key={shown.q}
            topic={{ id: `qotd-${QOTD_QUESTIONS.findIndex((item) => item.q === shown.q)}`, text: shown.q, category: "relationships", modes: ["conversation", "speech"], depth: shown.c === "deep" ? "deep" : "light", talkingPoints: [] }}
            source="qotd"
            label="🎤 Answer it out loud — free AI feedback →"
            className="min-h-11 rounded-xl px-4 py-2 font-semibold text-[var(--neon-cyan)] underline underline-offset-4" />
        </div> : null}

        {shown?.c === "funny" ? <div className="mt-4 rounded-xl border border-[var(--neon-yellow)]/20 p-4 text-center">
          <p className="text-sm font-semibold">Want a funny question that fits your group?</p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">Choose from a separate collection of 100 funny questions, with filters for family, students, work teams, or friends.</p>
          <Link prefetch={false} href="/funny-question-of-the-day#weekly-plan-filters" onClick={() => track("qotd_funny_collection_click", { tool_type: "question_of_the_day", content_source: "qotd_hub", action_surface: isToday ? "qotd_daily" : "qotd_random", locale: "en" })} className="mt-2 inline-flex min-h-11 items-center text-sm text-[var(--neon-yellow)] underline underline-offset-4">Choose funny questions for my group →</Link>
        </div> : null}

        <p className="mt-5 text-center text-sm font-semibold">Want a different question? Choose a category for your next draw.</p>
        {/* Category filter for random mode */}
        <div className="flex flex-wrap justify-center gap-2 mt-5">
          <button
            onClick={() => changeCategory("all")}
            aria-pressed={category === "all"}
            className={`toy-press min-h-11 text-xs px-3 py-1.5 rounded-full border transition-all ${
              category === "all"
                ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                : "border-[rgba(255,255,255,0.08)] text-[var(--text-muted)] hover:border-[var(--neon-cyan)]/40"
            }`}
          >
            All
          </button>
          {QOTD_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => changeCategory(c.id)}
              aria-pressed={category === c.id}
              className={`toy-press min-h-11 text-xs px-3 py-1.5 rounded-full border transition-all ${
                category === c.id
                  ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                  : "border-[rgba(255,255,255,0.08)] text-[var(--text-muted)] hover:border-[var(--neon-cyan)]/40"
              }`}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
        {/* Controls for choosing a different question */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <button onClick={deal} className="btn-generate toy-press">
            <span>🎲</span> Random Question
          </button>
          {randomQ && (
            <button
              onClick={() => { playToyClick(); setRandomQ(null); track("qotd_return_today", { tool_type: "question_of_the_day", content_source: "qotd_hub", locale: "en" }); }}
              className="toy-press px-5 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
            >
              ✨ Back to today&apos;s
            </button>
          )}
          <PrintButton
            heading="Questions of the Day"
            items={pool.map((x) => x.q)}
            intro={`${pool.length} questions — print for a month of daily prompts.`}
            label="Print questions"
          />
        </div>

        <p className="text-xs text-[var(--text-muted)] text-center mt-4">
          {pool.length} questions in this filter. These filters apply only to your next random draw; your daily category stays unchanged.
        </p>
        <p className="mt-4 text-center"><a href="#question-ideas" className="inline-flex min-h-11 items-center text-sm text-[var(--neon-cyan)] underline underline-offset-4">Browse all {QOTD_QUESTIONS.length} question ideas by category ↓</a></p>
        <p className="text-xs text-[var(--text-muted)] text-center mt-2">Today&apos;s question follows your local date and changes at midnight · {QOTD_QUESTIONS.length} questions in rotation.</p>
        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="text-center text-sm font-semibold">Ready for next week?</p>
          <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-muted)]">Choose questions written for your class or team, keep a favorite for Monday, and copy a five-day plan with follow-ups.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {planLinks.map((link) => <Link prefetch={false} key={link.href} href={link.href} onClick={() => track("weekly_plan_entry", { tool_type: "question_of_the_day", content_source: "qotd_hub", plan_audience: link.audience, locale: "en" })} className="inline-flex min-h-11 items-center rounded-xl border border-[var(--neon-cyan)]/30 px-4 py-2 text-sm text-[var(--neon-cyan)]">{link.label} →</Link>)}
          </div>
        </div>
      </div>
      <ToyPlayNextBar
        from="/question-of-the-day"
        toolType="question_of_the_day"
        items={TOY_PLAY_NEXT["/question-of-the-day"]}
        heading="Play Next · Keep the Group Talking"
      />
    </section>
  );
}
