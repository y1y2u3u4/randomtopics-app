"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  ALL_QUESTIONS, AUDIENCES, END_OF_YEAR, SET_PARAM, SET_SIZE, THEMES, decodeSet, drawSet, nextQuestion,
  questionsFor, shareUrl, swapQuestion, themeLabel, type AudienceId,
} from "@/data/endOfYearQuestions";
import { ANSWER_MAX, CARD_H, CARD_W, drawYearCard } from "@/lib/generators/endOfYearCard";
import { copyText } from "@/lib/clipboard";
import { shareCanvasPng } from "@/lib/shareImage";
import { track } from "@/lib/track";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { SITE_URL } from "@/i18n/config";

const DRAFT_KEY = "rt-end-of-year-2026";
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const CARD_TITLES: Record<AudienceId, string> = {
  myself: "My year, in 7 questions",
  friends: "Our year, in 7 questions",
  couples: "Our year together, in 7 questions",
  family: "Our family year, in 7 questions",
  students: "My school year, in 7 questions",
  work: "My work year, in 7 questions",
};
const ev = { tool_type: "end_of_year_questions", locale: "en" };

const primary = "min-h-12 rounded-xl bg-[#b83a22] px-5 py-3 font-bold text-white hover:bg-[#9c2f1a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b83a22]";
const secondary = "min-h-12 rounded-xl border border-[#b83a22]/60 px-4 py-3 font-semibold text-[var(--text-primary)] hover:bg-[#b83a22]/15";

interface Draft { ids: number[]; answers: string[]; step: number }

function readDraft(): Draft | null {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    const ids = Array.isArray(raw?.ids) ? decodeSet(raw.ids.join(".")) : null;
    if (!ids || !Array.isArray(raw.answers) || raw.answers.length !== SET_SIZE) return null;
    const answers = raw.answers.map((a: unknown) => String(a ?? "").slice(0, ANSWER_MAX));
    if (!answers.some((a: string) => a.trim())) return null;
    return { ids, answers, step: Math.min(SET_SIZE - 1, Math.max(0, Number(raw.step) || 0)) };
  } catch {
    return null;
  }
}

function writeDraft(draft: Draft | null) {
  try {
    if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Private mode or blocked storage: the answers simply live in memory for this visit.
  }
}

function Paper({ children, label, aside }: { children: React.ReactNode; label: string; aside?: React.ReactNode }) {
  return (
    <article className="rounded-2xl bg-[#f7efdc] text-[#2a2118] shadow-lg shadow-black/30 ring-1 ring-[#2a2118]/20 p-4 sm:p-6 text-left">
      <div className="flex items-center justify-between gap-3 border-b-2 border-[#2a2118]/80 pb-2" aria-hidden="true">
        <span className="font-serif text-2xl font-bold leading-none">{END_OF_YEAR}</span>
        <span className="flex gap-[3px] font-serif text-[11px] font-bold">
          {MONTHS.map((m, i) => <span key={i} className="w-[15px] text-center text-[#b83a22] line-through decoration-2">{m}</span>)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="font-serif text-xs font-bold uppercase tracking-[0.2em] text-[#b83a22]">{label}</p>
        {aside}
      </div>
      {children}
    </article>
  );
}

interface SetState { ids: number[]; answers: string[]; step: number; fromFriend: boolean }

export default function EndOfYearQuestions() {
  // Read once after mount: a friend link (?q=) and a saved draft only exist in the browser.
  const start = useBrowserSnapshot(() => ({
    ids: decodeSet(new URLSearchParams(window.location.search).get(SET_PARAM)),
    saved: readDraft(),
  }));
  const friendSet = useMemo<SetState | null>(() => {
    if (!start?.ids) return null;
    const same = start.saved && start.saved.ids.join(".") === start.ids.join(".");
    return { ids: start.ids, answers: same ? start.saved!.answers : Array(SET_SIZE).fill(""), step: 0, fromFriend: true };
  }, [start]);
  const [setState, setSetState] = useState<SetState | null | undefined>(undefined);
  const set = setState === undefined ? friendSet : setState;
  const [audienceChoice, setAudience] = useState<AudienceId>();
  const audience = audienceChoice ?? (friendSet ? ALL_QUESTIONS[friendSet.ids[0]].audience : "myself");
  const [draftUsed, setDraftUsed] = useState(false);
  const draft = friendSet || draftUsed ? undefined : start?.saved;
  const [current, setCurrent] = useState(() => questionsFor("myself")[0].id);
  const [seen, setSeen] = useState<number[]>(() => [questionsFor("myself")[0].id]);
  const [image, setImage] = useState("");
  const [notice, setNotice] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (friendSet) track("end_of_year_link_open", ev);
  }, [friendSet]);

  useEffect(() => {
    if (set && set.step < SET_SIZE) input.current?.focus({ preventScroll: true });
  }, [set?.step, set?.ids]); // eslint-disable-line react-hooks/exhaustive-deps -- refocus only when the question changes

  function chooseAudience(next: AudienceId) {
    setAudience(next);
    const first = nextQuestion(next, []);
    setCurrent(first.id);
    setSeen(first.seen);
    track("end_of_year_use", { ...ev, action: "audience", audience: next });
  }

  function another() {
    const next = nextQuestion(audience, seen);
    setCurrent(next.id);
    setSeen(next.seen);
    track("end_of_year_use", { ...ev, action: "next", audience });
    window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
  }

  function startSeven(ids = drawSet(audience), answers: string[] = Array(SET_SIZE).fill(""), step = 0) {
    setSetState({ ids, answers, step, fromFriend: false });
    setDraftUsed(true);
    setImage("");
    setNotice("");
    track("end_of_year_seven_start", { ...ev, audience });
  }

  function update(next: { ids?: number[]; answers?: string[]; step?: number }) {
    if (!set) return;
    const merged = { ...set, ...next };
    setSetState(merged);
    if (merged.step < SET_SIZE) writeDraft(merged.answers.some((a) => a.trim()) ? { ids: merged.ids, answers: merged.answers, step: merged.step } : null);
  }

  function finish() {
    if (!set) return;
    if (!set.answers.some((a) => a.trim())) {
      setNotice("Write at least one answer to make your card.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setNotice("Your browser could not make the image. Copy your answers instead.");
      return;
    }
    drawYearCard(
      ctx,
      set.ids.map((id, i) => ({ label: themeLabel(ALL_QUESTIONS[id].theme), answer: set.answers[i] })),
      CARD_TITLES[ALL_QUESTIONS[set.ids[0]].audience],
    );
    canvasRef.current = canvas;
    setImage(canvas.toDataURL("image/png"));
    setNotice("");
    update({ step: SET_SIZE });
    window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    track("end_of_year_seven_complete", { ...ev, answered: set.answers.filter((a) => a.trim()).length });
  }

  async function saveImage() {
    if (!canvasRef.current) return;
    track("end_of_year_download", ev);
    try {
      await shareCanvasPng(canvasRef.current, `my-${END_OF_YEAR}-in-7-questions.png`, `My ${END_OF_YEAR} in 7 questions`, `${SITE_URL}/end-of-year-questions`);
    } catch {
      setNotice("Could not save the image. Press and hold it to save.");
    }
  }

  async function copyLink() {
    if (!set) return;
    const url = shareUrl(SITE_URL, set.ids);
    track("end_of_year_link_copy", ev);
    setNotice((await copyText(url)) ? "Link copied. It holds the 7 question numbers only, never your answers." : url);
  }

  function clearAnswers() {
    writeDraft(null);
    setDraftUsed(true);
    setSetState(null);
    setImage("");
    canvasRef.current = null;
    setNotice("");
    window.history.replaceState(null, "", window.location.pathname);
  }

  const question = ALL_QUESTIONS[current];

  if (set && set.step === SET_SIZE) {
    return (
      <section id="tool" className="mx-auto max-w-4xl px-4 sm:px-6 scroll-mt-20 pb-6 print:hidden">
        <div className="glass-card p-4 sm:p-6 text-center">
          <h2 className="font-bold text-xl mb-3">Your {END_OF_YEAR}, in your own words</h2>
          {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL, fixed aspect ratio */}
          <img src={image} alt={`Your ${END_OF_YEAR} recap card with ${set.answers.filter((a) => a.trim()).length} answers`} width={CARD_W / 4} height={CARD_H / 4} className="mx-auto h-auto w-full max-w-[260px] rounded-lg shadow-lg shadow-black/40" />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button className={primary} onClick={saveImage}>Save or share image</button>
            <button className={secondary} onClick={copyLink}>Send these 7 questions to a friend</button>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <button className={secondary} onClick={() => update({ step: SET_SIZE - 1 })}>Edit answers</button>
            <button className={secondary} onClick={() => startSeven()}>New 7 questions</button>
            <button className={secondary} onClick={clearAnswers}>Erase my answers</button>
          </div>
          <p role="status" className="mt-3 min-h-5 break-all text-sm text-[var(--text-secondary)]">{notice}</p>
          <p className="text-xs text-[var(--text-muted)]">Answers stay on this device. The friend link has question numbers only.</p>
        </div>
      </section>
    );
  }

  if (set) {
    const q = ALL_QUESTIONS[set.ids[set.step]];
    const answer = set.answers[set.step];
    const last = set.step === SET_SIZE - 1;
    return (
      <section id="tool" className="mx-auto max-w-4xl px-4 sm:px-6 scroll-mt-20 pb-6 print:hidden">
        <div className="glass-card p-3 sm:p-6 space-y-3">
          {set.fromFriend && <p className="text-center text-sm text-[var(--text-secondary)]">A friend sent you the same 7 questions. Answer them, then send yours back.</p>}
          <Paper
            label={`${set.step + 1} of ${SET_SIZE} · ${themeLabel(q.theme)}`}
            aside={<span className="flex gap-1" aria-hidden="true">{THEMES.map((t, i) => <span key={t.id} className={`h-2 w-2 rounded-full ${i <= set.step ? "bg-[#b83a22]" : "bg-[#2a2118]/20"}`} />)}</span>}
          >
            <h2 className="mt-2 font-serif text-xl sm:text-2xl font-bold leading-snug">{q.text}</h2>
            <label className="mt-3 block">
              <span className="sr-only">Your answer, one sentence</span>
              <textarea
                ref={input}
                value={answer}
                maxLength={ANSWER_MAX}
                rows={2}
                placeholder="One sentence is enough"
                onChange={(e) => update({ answers: set.answers.map((a, i) => (i === set.step ? e.target.value : a)) })}
                className="w-full resize-none rounded-lg border border-[#2a2118]/30 bg-white/70 p-3 font-serif text-base text-[#2a2118] placeholder:text-[#7a6a55] focus:border-[#b83a22] focus:outline-none"
              />
            </label>
            <p className="text-right text-xs text-[#7a6a55]">{answer.length}/{ANSWER_MAX}</p>
          </Paper>
          <div className="flex gap-2">
            <button className={secondary} disabled={set.step === 0} onClick={() => update({ step: set.step - 1 })}>Back</button>
            <button className={`flex-1 ${primary}`} onClick={() => (last ? finish() : update({ step: set.step + 1 }))}>
              {last ? "Make my card" : answer.trim() ? "Next" : "Skip"}
            </button>
          </div>
          <div className="flex justify-center gap-5 text-sm">
            <button className="underline py-2" onClick={() => update({ ids: swapQuestion(set.ids, set.step), answers: set.answers.map((a, i) => (i === set.step ? "" : a)) })}>Swap this question</button>
            <button className="underline py-2" onClick={clearAnswers}>Exit</button>
          </div>
          <p role="status" className="empty:hidden text-center text-sm text-[var(--text-secondary)]">{notice}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="tool" className="mx-auto max-w-4xl px-4 sm:px-6 scroll-mt-20 pb-6 print:hidden">
      <div className="glass-card p-3 sm:p-6 space-y-3">
        <div role="group" aria-label="Who is answering" className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
          {AUDIENCES.map((a) => (
            <button
              key={a.id}
              aria-pressed={a.id === audience}
              onClick={() => chooseAudience(a.id)}
              className={`min-h-10 rounded-lg px-1.5 py-1.5 text-sm font-semibold leading-tight border ${a.id === audience ? "border-[#b83a22] bg-[#b83a22] text-white" : "border-white/15 hover:bg-white/10"}`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <Paper label={themeLabel(question.theme)}>
          <h2 aria-live="polite" className="mt-2 flex min-h-[7.5rem] items-center font-serif text-2xl sm:text-3xl font-bold leading-snug">{question.text}</h2>
        </Paper>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className={`flex-1 ${primary}`} onClick={another}>Next question</button>
          <button className={`flex-1 ${secondary}`} onClick={() => startSeven()}>{END_OF_YEAR} in 7 questions</button>
        </div>
        {draft && (
          <button className="block mx-auto text-sm underline py-1" onClick={() => startSeven(draft.ids, draft.answers, draft.step)}>
            Continue your answers ({draft.answers.filter((a) => a.trim()).length} of {SET_SIZE} written)
          </button>
        )}
      </div>
    </section>
  );
}
