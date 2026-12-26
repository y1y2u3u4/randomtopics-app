"use client";

import { useEffect, useRef, useState } from "react";
import { ACCENTS, QUESTIONS, WORD_PATH, drawWord, matchWords, type YearWord } from "@/data/wordOfTheYear";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { SITE_URL } from "@/i18n/config";

const footer = `randomtopics.app${WORD_PATH}`;
const primary = "rounded-xl bg-violet-700 text-white px-4 py-3 font-bold hover:bg-violet-800";
const secondary = "rounded-xl border border-violet-400/60 px-3 py-3 font-semibold hover:bg-violet-400/15";
const ev = { tool_type: "word_of_the_year", locale: "en" };

function WordCard({ entry, friend }: { entry: YearWord; friend?: boolean }) {
  const accent = ACCENTS[entry.tags[0]];
  return (
    <article className="@container w-full max-w-md mx-auto min-w-0 rounded-3xl bg-[#fffaf0] text-[#40352c] shadow-lg p-5 sm:p-7 flex flex-col justify-center gap-4 text-center">
      <p className="font-bold uppercase tracking-widest text-xs" style={{ color: accent }}>
        {friend ? "A friend’s word for 2027" : "My word for 2027"}
      </p>
      <h2 className="font-serif font-bold leading-tight" style={{ color: accent, fontSize: `min(3.75rem, ${150 / entry.word.length}cqw)` }}>
        {entry.word}
      </h2>
      <p className="text-lg">{entry.meaning}</p>
      <p className="border-t border-current/20 pt-4"><strong style={{ color: accent }}>Small action:</strong> {entry.action}</p>
      <p className="text-xs break-words">{footer}</p>
    </article>
  );
}

function downloadCard(entry: YearWord) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const accent = ACCENTS[entry.tags[0]];
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, 992, 1262);
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  ctx.font = "bold 40px sans-serif";
  ctx.fillText("My word for 2027", 540, 195);
  ctx.font = "bold 156px Georgia, serif";
  ctx.fillText(entry.word, 540, 432, 890);

  const lines = (text: string) => {
    const rows = [""];
    for (const word of text.split(" ")) {
      const next = `${rows.at(-1)} ${word}`.trim();
      if (ctx.measureText(next).width > 860) rows.push(word);
      else rows[rows.length - 1] = next;
    }
    return rows;
  };

  ctx.fillStyle = "#40352c";
  ctx.font = "46px sans-serif";
  lines(entry.meaning).forEach((line, i) => ctx.fillText(line, 540, 565 + i * 60));
  ctx.fillStyle = accent;
  ctx.font = "bold 38px sans-serif";
  ctx.fillText("Small action:", 540, 870);
  ctx.fillStyle = "#40352c";
  ctx.font = "42px sans-serif";
  lines(entry.action).forEach((line, i) => ctx.fillText(line, 540, 950 + i * 56));
  ctx.font = "30px sans-serif";
  ctx.fillText(footer, 540, 1230);
  const link = document.createElement("a");
  link.download = `my-word-2027-${entry.slug}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function WordOfTheYear({ friend }: { friend?: YearWord }) {
  const [mine, setMine] = useState<YearWord>();
  const [answers, setAnswers] = useState<number[] | null>(null);
  const [notice, setNotice] = useState("");
  const opened = useRef("");
  const previous = useRef(friend?.slug);
  useEffect(() => {
    if (friend && opened.current !== friend.slug) {
      opened.current = friend.slug;
      track("woty_link_open", { ...ev, slug: friend.slug });
    }
  }, [friend]);
  useEffect(() => {
    if (notice !== "Link copied!") return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function complete(entry: YearWord, mode: "draw" | "quiz") {
    previous.current = entry.slug;
    setMine(entry);
    setAnswers(null);
    setNotice("");
    const props = { ...ev, mode, slug: entry.slug };
    track("woty_complete", props);
    if (friend) track("woty_recipient_create", props);
  }

  function draw() {
    track("woty_create", { ...ev, mode: "draw" });
    complete(drawWord(previous.current), "draw");
  }

  function quiz() {
    track("woty_create", { ...ev, mode: "quiz" });
    setMine(undefined);
    setNotice("");
    setAnswers([]);
  }

  async function share(entry: YearWord) {
    track("woty_share_click", { ...ev, slug: entry.slug });
    const url = `${SITE_URL}${WORD_PATH}/w/${entry.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "My word for 2027", url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    setNotice(await copyText(url) ? "Link copied!" : url);
  }

  const question = answers && QUESTIONS[answers.length];
  return (
    <div className="max-w-4xl mx-auto px-4 pb-8 space-y-5 text-center">
      {(friend || mine) && (
        <div className={friend && mine ? "grid gap-4 md:grid-cols-2" : ""}>
          {friend && <WordCard entry={friend} friend />}
          {mine && <WordCard entry={mine} />}
        </div>
      )}
      {mine ? (
        <div className="space-y-3">
          <button className={primary} onClick={() => share(mine)}>
            {friend ? "Send yours back" : "Send it to a friend — see their word"}
          </button>
          <div role="status" className="empty:hidden break-all select-all">{notice}</div>
          <div className="flex flex-wrap gap-2 justify-center">
            <button className={secondary} onClick={() => downloadCard(mine)}>Download card</button>
            <button className={secondary} onClick={draw}>Draw again</button>
            <button className={secondary} onClick={quiz}>Answer 5 questions</button>
          </div>
        </div>
      ) : (
        <div className="flex max-w-xl mx-auto gap-2 rounded-2xl p-2 bg-violet-400/10 text-sm sm:text-base">
          <button className={`flex-1 ${answers ? secondary : primary}`} onClick={draw}>
            {friend ? "Draw your own word" : "Draw my word"}
          </button>
          <button className={`flex-1 ${answers ? primary : secondary}`} onClick={quiz} disabled={!!answers}>Answer 5 questions</button>
        </div>
      )}
      {answers && (
        <div aria-live="polite" className="max-w-xl mx-auto space-y-3">
          <h2 className="font-bold text-xl">
            {question ? `${answers.length + 1} / 5 · ${question.prompt}` : "Choose your word for 2027"}
          </h2>
          {question ? (
            <div className="grid grid-cols-2 gap-2">
              {question.options.map(({ label }, i) => (
                <button key={label} className={secondary} onClick={() => setAnswers([...answers, i])}>{label}</button>
              ))}
            </div>
          ) : matchWords(answers).map(({ entry, reason }) => (
            <button key={entry.slug} className={`${secondary} text-left w-full`} onClick={() => complete(entry, "quiz")}>
              <strong className="text-xl font-serif">{entry.word}</strong> — {entry.meaning}
              <span className="block text-sm font-normal mt-1">{reason}</span>
            </button>
          ))}
          <button className="underline py-2" onClick={() => setAnswers(answers.length ? answers.slice(0, -1) : null)}>Back</button>
        </div>
      )}
    </div>
  );
}
