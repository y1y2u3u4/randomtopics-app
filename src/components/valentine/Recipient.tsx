"use client";
import { useRef, useState } from "react";
import { track } from "@/lib/track";
import { path, type Answer, type Invitation } from "@/lib/valentine/model";
import { Card, field, post, primary } from "./shared";

const responses = {
  yes: "It’s a yes! ♥",
  no: "Thanks for being honest. Your no is enough.",
  think: "Take all the time you need.",
  friends: "Here’s to friendship!",
};

const light =
  "block w-full rounded-full bg-[#fff8ef] px-4 py-4 text-center text-lg font-bold text-rose-800 shadow-lg hover:bg-white disabled:opacity-60";

const dodgeText = (n: number) =>
  `The No button dodged ${n} ${n === 1 ? "time" : "times"}`;

function Envelope({ opening }: { opening: boolean }) {
  return (
    <svg
      viewBox="0 0 280 200"
      aria-hidden="true"
      className="mx-auto w-full max-w-[300px] overflow-visible drop-shadow-2xl motion-safe:animate-[val-float_3.2s_ease-in-out_infinite]"
    >
      <rect x="4" y="8" width="272" height="184" rx="16" fill="#ffd9d6" />
      <path
        d="M10 186 L112 100 M270 186 L168 100"
        stroke="#f2a9ae"
        strokeWidth="3"
      />
      <g
        className="transition-transform duration-500 motion-reduce:transition-none"
        style={{
          transformOrigin: "140px 12px",
          transform: opening ? "scaleY(-0.5)" : "none",
        }}
      >
        <path
          d="M8 16 Q140 14 272 16 L152 118 Q140 128 128 118 Z"
          fill="#ffeae3"
          stroke="#f2a9ae"
          strokeWidth="3"
        />
      </g>
      <g className="transition-opacity duration-300" opacity={opening ? 0 : 1}>
        <circle cx="140" cy="112" r="31" fill="#b01343" />
        <path
          d="M140 131 C104 107 122 87 140 101 C158 87 176 107 140 131"
          fill="#ffe9e2"
        />
      </g>
    </svg>
  );
}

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
  if (dodges) ctx.fillText(dodgeText(dodges), 540, 900);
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
    <section className="flex min-h-svh flex-col justify-center break-words bg-[radial-gradient(circle_at_50%_30%,#b3174a,#4a0620_75%)] px-5 py-10 text-center text-[#fff3ea]">
      <style>
        {
          "@keyframes val-float{50%{transform:translateY(-10px) rotate(-1.5deg)}}"
        }
      </style>
      <div className="mx-auto w-full max-w-md space-y-6">
        {!ask ? (
          <>
            <h1 className="font-serif text-4xl font-bold leading-tight">
              Someone has a question for you
            </h1>
            <button
              disabled={busy}
              onClick={open}
              className="block w-full space-y-8"
            >
              <Envelope opening={busy} />
              <span className={light}>Open envelope</span>
            </button>
            <p className="text-sm">
              They will see when you open this and what you choose.
            </p>
          </>
        ) : result ? (
          <>
            {result.answer === "yes" ? (
              <div className="relative overflow-hidden rounded-3xl bg-[#fff8ef] px-5 py-12 text-[#7d1235] shadow-2xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 motion-reduce:hidden"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <span
                      key={i}
                      className="absolute text-rose-400 animate-bounce"
                      style={{
                        left: (i % 2 ? 84 : 3) + (((i >> 1) * 7) % 11) + "%",
                        top: 5 + (i >> 1) * 15 + (i % 2) * 6 + "%",
                        fontSize: 12 + ((i * 5) % 12) + "px",
                        animationDelay: i * 90 + "ms",
                        animationIterationCount: 3,
                      }}
                    >
                      {i % 2 ? "✦" : "♥"}
                    </span>
                  ))}
                </div>
                <h1 className="font-serif text-4xl font-bold">
                  {responses.yes}
                </h1>
                <p className="mt-6 font-serif text-2xl italic">
                  {ask.from} &amp; {ask.to}
                </p>
                <p className="mt-6 text-sm">
                  {new Date(result.date).toLocaleDateString("en-US", {
                    dateStyle: "long",
                  })}
                </p>
                {dodges > 0 && <p className="text-sm">{dodgeText(dodges)}</p>}
              </div>
            ) : (
              <h1 className="font-serif text-4xl font-bold leading-tight">
                {responses[result.answer]}
              </h1>
            )}
            <p>{ask.from} can see your answer now.</p>
            <a
              className={light}
              href={result.answer === "yes" ? path + "#friend" : path}
              onClick={() => track("val_recipient_create")}
            >
              {result.answer === "yes"
                ? "Send one to your best friend"
                : "Make your own"}
            </a>
            <p className="text-sm">Free, two names, 30 seconds.</p>
            {result.answer === "yes" && (
              <button
                className="underline"
                onClick={() => download(ask, result.date, dodges)}
              >
                Download our card (PNG)
              </button>
            )}
          </>
        ) : (
          <>
            <Card ask={ask} large />
            <p className="text-sm">
              {ask.from} will see that you opened this and what you choose.
            </p>
            <fieldset
              disabled={busy}
              className="space-y-4 rounded-3xl bg-[#fff8ef] p-5 text-[#54142b] shadow-xl"
            >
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
                  <button
                    className="underline"
                    onClick={() => setWriting(false)}
                  >
                    Back
                  </button>
                </>
              ) : (
                <div className="flex items-center gap-3 py-3">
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
      </div>
    </section>
  );
}
