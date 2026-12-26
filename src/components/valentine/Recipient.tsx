"use client";
import { useRef, useState } from "react";
import { track } from "@/lib/track";
import { path, type Answer, type Invitation } from "@/lib/valentine/model";
import { Card, field, panel, post, primary } from "./shared";

const responses = {
  yes: "It’s a yes! ♥",
  no: "Thanks for being honest. Your no is enough.",
  think: "Take all the time you need.",
  friends: "Here’s to friendship!",
};

function download(ask: Invitation, date: string, dodges: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#fff3e9";
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.strokeStyle = "#ae1745";
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, 1000, 1000);
  ctx.fillStyle = "#ae1745";
  ctx.textAlign = "center";
  ctx.font = "bold 84px Georgia";
  ctx.fillText(responses.yes, 540, 230);
  ctx.fillText(ask.from, 540, 420, 900);
  ctx.fillText("&", 540, 530);
  ctx.fillText(ask.to, 540, 640, 900);
  ctx.font = "42px sans-serif";
  ctx.fillText(
    new Date(date).toLocaleDateString("en-US", { dateStyle: "long" }),
    540,
    820,
  );
  ctx.fillText(`No was dodged ${dodges} times`, 540, 900);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = "our-valentine.png";
  link.click();
}

export default function Recipient({ id }: { id: string }) {
  const [ask, setAsk] = useState<Invitation>();
  const [dodges, setDodges] = useState(0);
  const [writing, setWriting] = useState(false);
  const [choices, setChoices] = useState<string[]>([]);
  const [reply, setReply] = useState("");
  const [result, setResult] = useState<{ answer: Answer; date: string }>();
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const suppressClick = useRef(false);
  async function open() {
    setBusy(true);
    try {
      setAsk(await post<Invitation>("open", { id }));
      setError("");
      track("val_link_open");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function answer(value: Answer) {
    if (!ask || busy) return;
    setBusy(true);
    try {
      const { date } = await post<{ date: string }>("answer", {
        id,
        answer: value,
        dodges,
        ...(value === "yes"
          ? { reply, questions: ask.questions, choices }
          : { reply: "", questions: [], choices: [] }),
      });
      setResult({ answer: value, date });
      setError("");
      track("val_complete", { answer: value });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={panel + " text-center"}>
      {!ask ? (
        <>
          <p>The sender will see when you open this and what you choose.</p>
          <button disabled={busy} onClick={open} className={primary}>
            <span className="block text-8xl" aria-hidden="true">
              💌
            </span>
            Open envelope
          </button>
        </>
      ) : result ? (
        <div className="relative overflow-hidden space-y-4 py-5">
          <h1 className="font-serif text-3xl">{responses[result.answer]}</h1>
          {result.answer === "yes" && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 motion-reduce:hidden"
              >
                {Array.from({ length: 18 }, (_, i) => (
                  <span
                    key={i}
                    className="absolute text-rose-500 animate-bounce"
                    style={{
                      left: ((i * 37) % 96) + "%",
                      top: ((i * 23) % 94) + "%",
                      animationDelay: i * 60 + "ms",
                      animationIterationCount: 3,
                    }}
                  >
                    {i % 2 ? "✦" : "♥"}
                  </span>
                ))}
              </div>
              <p>
                {ask.from} &amp; {ask.to}
              </p>
              <p>
                {new Date(result.date).toLocaleDateString()} · No was dodged{" "}
                {dodges} times
              </p>
              <button
                className="underline"
                onClick={() => download(ask, result.date, dodges)}
              >
                Download result card (PNG)
              </button>
            </>
          )}
          <a
            className={primary}
            href={path}
            onClick={() => track("val_recipient_create")}
          >
            Make your own
          </a>
        </div>
      ) : (
        <>
          <Card ask={ask} />
          <p className="text-sm">
            {ask.from} will see that you opened this and what you choose.
          </p>
          <fieldset disabled={busy} className="space-y-4">
            {writing ? (
              <>
                <h2 className="text-xl font-bold">Yes! Add a note?</h2>
                {ask.questions.map((q, i) => (
                  <label key={i} className="block">
                    {q}
                    <select
                      value={choices[i] || ""}
                      className={field}
                      onChange={(e) => {
                        const next = [...choices];
                        next[i] = e.target.value;
                        setChoices(next);
                      }}
                    >
                      <option value="">Choose…</option>
                      <option>Yes</option>
                      <option>No</option>
                    </select>
                  </label>
                ))}
                <label>
                  Optional reply
                  <textarea
                    className={field}
                    maxLength={200}
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                  />
                </label>
                <button
                  className={primary}
                  disabled={ask.questions.some((_, i) => !choices[i])}
                  onClick={() => answer("yes")}
                >
                  Send my Yes
                </button>
                <button className="underline" onClick={() => setWriting(false)}>
                  Back
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3 py-5">
                <button
                  className={primary + " flex-1"}
                  onClick={() => setWriting(true)}
                >
                  Yes
                </button>
                <div className="flex-1">
                  <button
                    className="rounded-full bg-rose-100 py-3 px-6 font-bold"
                    style={{
                      transform: [
                        "none",
                        "translate(32px,-18px)",
                        "translate(-30px,18px)",
                        "none",
                      ][dodges],
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" && dodges < 3)
                        setDodges((n) => Math.min(3, n + 1));
                    }}
                    onPointerDown={(e) => {
                      suppressClick.current =
                        dodges < 3 && e.pointerType !== "mouse";
                      if (suppressClick.current)
                        setDodges((n) => Math.min(3, n + 1));
                    }}
                    onClick={(e) => {
                      if (e.detail === 0 || !suppressClick.current)
                        void answer("no");
                      suppressClick.current = false;
                    }}
                  >
                    No
                  </button>
                </div>
              </div>
            )}
            <div className="flex justify-around text-sm underline">
              <button onClick={() => answer("think")}>Let me think</button>
              <button onClick={() => answer("friends")}>
                Let&apos;s be friends
              </button>
            </div>
          </fieldset>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
