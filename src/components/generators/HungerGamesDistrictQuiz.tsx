"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { profiles, questions, scoreDistrict } from "@/data/hungerGamesDistrictQuiz";
import { districts } from "@/data/hungerGamesNames";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";

function subscribe(refresh: () => void) {
  window.addEventListener("hashchange", refresh);
  return () => window.removeEventListener("hashchange", refresh);
}

function sharedDistrict() {
  return Number(location.hash.match(/^#district-([1-9]|1[0-3])$/)?.[1] ?? 0);
}

function drawCard(canvas: HTMLCanvasElement, district: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const gold = "#f9e6bf";
  const ember = "#ff914d";
  ctx.fillStyle = "#211d1a";
  ctx.fillRect(0, 0, 1080, 800);
  ctx.strokeStyle = ember;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 1016, 736);
  for (let i = 0; i < 13; i++) {
    ctx.fillStyle = i === district - 1 ? ember : "#655345";
    ctx.fillRect(80 + i * 72, 80, 56, 14);
  }
  ctx.textAlign = "left";
  ctx.fillStyle = gold;
  ctx.font = "bold 32px monospace";
  ctx.fillText("THE HUNGER GAMES  /  DISTRICT QUIZ", 80, 175);
  ctx.font = "bold 124px Georgia, serif";
  ctx.fillText("District " + district, 76, 315);
  ctx.fillStyle = ember;
  ctx.font = "bold 50px sans-serif";
  ctx.fillText(districts[district - 1].industry, 80, 390);
  ctx.fillStyle = gold;
  ctx.font = "42px sans-serif";
  let line = "";
  let y = 490;
  for (const word of profiles[district - 1].split(" ")) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width > 920) {
      ctx.fillText(line, 80, y);
      y += 54;
      line = word;
    } else {
      line = next;
    }
  }
  ctx.fillText(line, 80, y);
  ctx.textAlign = "right";
  ctx.font = "28px monospace";
  ctx.fillText("randomtopics.app", 1000, 730);
}

const control = "rounded-lg border border-[#89745c] px-3 py-3 text-sm font-semibold hover:bg-white/10";

function Result({ district, reset, shared }: { district: number; reset: () => void; shared: boolean }) {
  const card = useRef<HTMLCanvasElement>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (card.current) drawCard(card.current, district);
  }, [district]);

  const title = "District " + district + " · " + districts[district - 1].industry;
  const filename = "district-" + district + ".png";

  async function exportCard(download: boolean) {
    setMessage("");
    const url = location.origin + location.pathname + "#district-" + district;
    const canvas = card.current;
    if (canvas?.getContext("2d")) {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (blob) {
        if (download) {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = filename;
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
          return;
        }
        const files = [new File([blob], filename, { type: blob.type })];
        try {
          if (navigator.canShare?.({ files })) {
            await navigator.share({ files, title, url });
            return;
          }
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
        }
      }
    }
    if (download) return setMessage("PNG unavailable. Try sharing the result link.");
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Result link copied.");
    } catch {
      setMessage("Copy this result link: " + url);
    }
  }

  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto max-w-md space-y-3 border border-[#ff914d] p-4 text-left">
        <div aria-hidden="true" className="flex gap-1">
          {profiles.map((profile, i) => (
            <span key={profile} className={i + 1 === district ? "h-1 flex-1 bg-[#ff914d]" : "h-1 flex-1 bg-[#655345]"} />
          ))}
        </div>
        <h2 className="text-xl font-bold text-[#ff914d]">{title}</h2>
        <p>{profiles[district - 1]}</p>
        <p className="text-right font-mono text-xs">randomtopics.app</p>
      </div>
      <canvas ref={card} width={1080} height={800} aria-hidden="true" className="hidden" />
      <div className="flex justify-center gap-2">
        <button className={control} onClick={() => exportCard(true)}>Download PNG</button>
        <button className={control} onClick={() => exportCard(false)}>Share result</button>
      </div>
      <p role="status" className="break-all text-sm">{message}</p>
      <Link prefetch={false} className="block rounded-lg bg-[#ff914d] p-3 font-bold text-[#211d1a]" href="/hunger-games-name-generator">Get a tribute name</Link>
      <button className="p-2 underline" onClick={reset}>{shared ? "Take the quiz" : "Retake quiz"}</button>
    </div>
  );
}

export default function HungerGamesDistrictQuiz() {
  const [answers, setAnswers] = useState<number[]>([]);
  const shared = useSyncExternalStore(subscribe, sharedDistrict, () => 0);
  const district = shared || (answers.length === questions.length ? scoreDistrict(answers) : 0);
  const current = questions[answers.length];
  const panel = useRef<HTMLElement>(null);

  function move(next: number[]) {
    setAnswers(next);
    panel.current?.focus({ preventScroll: true });
    if (next.length === questions.length) window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
  }

  return (
    <section ref={panel} tabIndex={-1} aria-label="District quiz" className="mx-auto max-w-2xl rounded-2xl bg-[#211d1a] p-4 text-[#f9e6bf] outline-none sm:p-6">
      {district ? (
        <Result key={district} district={district} shared={!!shared} reset={() => {
          if (shared) {
            history.replaceState(history.state, "", location.pathname + location.search);
            window.dispatchEvent(new Event("hashchange"));
          }
          move([]);
        }} />
      ) : (
        <>
          <div className="flex items-center justify-between text-sm">
            <span className="font-mono uppercase tracking-widest text-[#ff914d]">Question {answers.length + 1} / {questions.length}</span>
            <button disabled={!answers.length} onClick={() => move(answers.slice(0, -1))} className="px-2 py-2 disabled:opacity-40">← Back</button>
          </div>
          <progress aria-label="Questions answered" value={answers.length} max={questions.length} className="block h-1 w-full accent-[#ff914d]" />
          <h2 aria-live="polite" className="my-3 text-lg font-bold leading-6 sm:text-2xl">{current.prompt}</h2>
          <div className="grid gap-2" key={answers.length}>
            {current.choices.map(([label], i) => (
              <button className={control + " flex min-h-12 items-center gap-3 text-left max-sm:py-2 sm:text-base"} key={label} onClick={() => move([...answers, i])}>
                <span aria-hidden="true" className="font-mono text-[#ff914d]">{String.fromCharCode(65 + i)}</span>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
