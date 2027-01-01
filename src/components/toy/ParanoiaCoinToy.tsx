"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/track";
import { drawUnseen } from "@/lib/topicPool";
import { secureInt } from "@/lib/generators/secure";
import PrintButton from "@/components/PrintButton";
import GeneratedResultActions from "@/components/GeneratedResultActions";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { playToyCoinClink } from "@/lib/toy/partySfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import { renderParanoiaCoinCardBlob } from "@/lib/toy/batch9ShareCards";

type SpiceLevel = "all" | "playful" | "wholesome" | "chaotic";

const LEVELS: readonly { id: SpiceLevel; label: string; emoji: string }[] = [
  { id: "all", label: "All Vibes", emoji: "🎲" },
  { id: "playful", label: "Playful & Funny", emoji: "😄" },
  { id: "wholesome", label: "Wholesome", emoji: "✨" },
  { id: "chaotic", label: "Chaotic & Bold", emoji: "🔥" },
];

const WHOLESOME_RE = /advice|laugh|trust|style|teacher|stories|befriend|contagious|pizza|grandparent|gift|lottery|trivia|karaoke|lyrics|early/i;
const CHAOTIC_RE = /horror|reality|secret|chaotic|competitive|spy|zombie|undercover|dare|argument|famous|millionaire|bodyguard|trial|fight|move to another/i;

function classifyParanoiaLevel(q: string): Exclude<SpiceLevel, "all"> {
  if (CHAOTIC_RE.test(q)) return "chaotic";
  if (WHOLESOME_RE.test(q)) return "wholesome";
  return "playful";
}

interface ParanoiaCoinToyProps {
  questions: string[];
  title: string;
  subtitle: string;
  emoji: string;
}

export default function ParanoiaCoinToy({
  questions,
  title,
  subtitle,
  emoji,
}: ParanoiaCoinToyProps) {
  const source = "party_paranoia_questions_generator";
  const [level, setLevel] = useState<SpiceLevel>("all");
  const [current, setCurrent] = useState<string>(questions[0] ?? "");
  const [used, setUsed] = useState<Set<string>>(() => new Set(questions[0] ? [questions[0]] : []));
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [whisperHidden, setWhisperHidden] = useState<boolean>(false);
  const [cardFlipKey, setCardFlipKey] = useState<number>(0);

  // 3D Coin state
  const [coinSide, setCoinSide] = useState<"heads" | "tails" | null>(null);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const [flipSeq, setFlipSeq] = useState<number>(0);
  const [coinHistory, setCoinHistory] = useState<("heads" | "tails")[]>([]);
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  const activeQuestions = useMemo(() => {
    if (level === "all") return questions;
    const filtered = questions.filter((q) => classifyParanoiaLevel(q) === level);
    return filtered.length ? filtered : questions;
  }, [level, questions]);

  const headsCount = coinHistory.filter((s) => s === "heads").length;
  const tailsCount = coinHistory.length - headsCount;
  const activeLevelLabel = LEVELS.find((l) => l.id === level)?.label ?? "All Vibes";

  const drawQuestion = useCallback(
    (nextLevel: SpiceLevel = level) => {
      const targetPool =
        nextLevel === "all"
          ? questions
          : questions.filter((q) => classifyParanoiaLevel(q) === nextLevel);
      const pool = targetPool.length ? targetPool : questions;
      if (!pool.length) return;

      playToyClick();
      if (roundNumber > 1) {
        track("repeat_generate", {
          tool_type: "party_question_generator",
          content_source: source,
          locale: "en",
        });
      }
      track("generate_start", {
        tool_type: "party_question_generator",
        content_source: source,
        generator_name: title,
        generator_filter: nextLevel,
        requested_count: 1,
        locale: "en",
      });

      const draw = drawUnseen(pool, used, (q) => q);
      setUsed(draw.used);
      setCurrent(draw.picked[0]);
      setRoundNumber((r) => r + 1);
      setCardFlipKey((k) => k + 1);
      setWhisperHidden(false);
      setCoinSide(null);
      setCardMsg("");
      playToyFlip();

      track("generate_success", {
        tool_type: "party_question_generator",
        content_source: source,
        generator_name: title,
        generator_filter: nextLevel,
        result_count: 1,
        result_source: "editorial_pool",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: "paranoia_questions",
        action: "draw_question",
        locale: "en",
      });
    },
    [level, questions, roundNumber, title, used],
  );

  const flipCoin = useCallback(() => {
    if (isFlipping) return;
    playToyCoinClink();
    const outcome: "heads" | "tails" = secureInt(2) === 0 ? "heads" : "tails";
    const reduced = prefersReducedMotion();
    setFlipSeq((s) => s + 1);
    setCardMsg("");

    const settle = () => {
      setIsFlipping(false);
      setCoinSide(outcome);
      setCoinHistory((prev) => [...prev, outcome].slice(-24));
      if (outcome === "heads") {
        // Heads means reveal the whispered question out loud!
        setWhisperHidden(false);
        playToyWin();
        if (!reduced) {
          launchToyConfetti({
            originX: 0.5,
            originY: 0.4,
            count: 42,
            colors: ["#fde047", "#ff2d78", "#00e5ff", "#ffffff"],
          });
        }
      } else {
        playToyFlip();
      }
      track("toy_play_complete", {
        tool_type: "paranoia_questions",
        action: outcome === "heads" ? "coin_heads_reveal" : "coin_tails_secret",
        locale: "en",
      });
    };

    if (reduced) {
      settle();
    } else {
      setIsFlipping(true);
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = window.setTimeout(settle, 920);
    }
  }, [isFlipping]);

  const exportCard = async () => {
    if (cardBusy || !current) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderParanoiaCoinCardBlob({
        question: current,
        coinSide,
        levelLabel: activeLevelLabel,
        roundNumber,
        headsCount,
        tailsCount,
      });
      const res = await exportToyCardBlob(
        blob,
        `paranoia-round-${roundNumber}-1080x1350.png`,
        coinSide === "tails"
          ? "Paranoia Coin Flip: TAILS — Keep it secret!"
          : `Paranoia Question: ${current}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", {
          tool_type: "paranoia_questions",
          share_method: res.status,
          locale: "en",
        });
      }
    } finally {
      setCardBusy(false);
    }
  };

  return (
    <section
      data-paranoia-coin-studio="true"
      className="mx-auto max-w-3xl px-4 pt-12 sm:px-6 sm:pt-16"
    >
      {/* Keep EXACT H1 and subtitle */}
      <div className="mb-8 text-center">
        <h1
          className="section-heading mb-4 text-4xl font-extrabold sm:text-6xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h1>
        <p className="mx-auto max-w-xl text-[#cbd5e1]">{subtitle}</p>
      </div>

      <div className="glass-card border-[#ff2d78]/25 p-5 sm:p-8">
        {/* Top HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#110c21]/95 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fb7185]/50 bg-[rgba(251,113,133,0.14)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#fda4af]">
              <span aria-hidden="true">🪙</span>
              <span>3D Coin-Flip Reveal</span>
            </span>
            <span
              data-paranoia-round="true"
              className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold tabular-nums text-[#eef2ff]"
            >
              Round #{roundNumber}
            </span>
            <span className="inline-flex items-center rounded-full border border-[#fde047]/40 bg-[rgba(253,224,71,0.12)] px-2.5 py-1 text-xs font-bold tabular-nums text-[#fde047]">
              Heads {headsCount} · Tails {tailsCount}
            </span>
          </div>
          <ToySoundToggle toolType="paranoia_questions" />
        </div>

        {/* Party / Spice Level Filter Pills */}
        <div className="mb-5 flex flex-wrap justify-center gap-2" role="group" aria-label="Party level filter">
          {LEVELS.map((lv) => {
            const active = level === lv.id;
            return (
              <button
                key={lv.id}
                type="button"
                data-paranoia-level={lv.id}
                aria-pressed={active}
                onClick={() => {
                  setLevel(lv.id);
                  track("filter_select", {
                    tool_type: "party_question_generator",
                    content_source: source,
                    generator_name: title,
                    filter_name: "spice_level",
                    filter_value: lv.id,
                    locale: "en",
                  });
                  drawQuestion(lv.id);
                }}
                className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#67e8f9]"
                    : "border-white/15 bg-[#151128] text-[#cbd5e1] hover:border-white/30 hover:text-[#eef2ff]"
                }`}
              >
                <span aria-hidden="true">{lv.emoji}</span>
                <span>{lv.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step 1: Whisper Question Card */}
        <div
          key={cardFlipKey}
          className={`${cardFlipKey > 0 ? "toy-card-flip" : ""} rounded-2xl border border-white/15 bg-[#130f26] p-5 text-center sm:p-6`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]">
              Step 1 · Whisper Prompt ({activeLevelLabel})
            </span>
            <button
              type="button"
              data-paranoia-privacy="true"
              aria-pressed={whisperHidden}
              onClick={() => {
                playToyClick();
                setWhisperHidden((v) => !v);
              }}
              className="toy-press inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.06] px-3 py-1 text-xs font-bold text-[#eef2ff] hover:border-[var(--neon-cyan)]/60"
            >
              <span aria-hidden="true">{whisperHidden ? "👁️" : "🙈"}</span>
              <span>{whisperHidden ? "Peek Question" : "Hide Whisper"}</span>
            </button>
          </div>

          <p
            data-paranoia-question="true"
            className="flex min-h-[76px] items-center justify-center text-xl font-bold leading-snug text-[#f8fafc] sm:text-2xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {whisperHidden
              ? "🤫 Question hidden — pass the phone or flip the coin below!"
              : current}
          </p>
        </div>

        {/* Step 2: Interactive 3D Coin-Flip Reveal Stage */}
        <div className="mt-5 rounded-2xl border border-[#fde047]/25 bg-[#0f0c20] p-5 text-center sm:p-6">
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#fde047]">
            Step 2 · Flip the Coin After Answering a Name Out Loud
          </p>

          <div className="mt-4 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-7">
            <button
              type="button"
              aria-label="Flip Paranoia Coin"
              onClick={flipCoin}
              disabled={isFlipping}
              className="group relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#fde047] sm:h-36 sm:w-36"
              style={{ perspective: 900 }}
            >
              <div
                key={flipSeq}
                data-paranoia-coin-visual="true"
                className={`${isFlipping ? "toy-coin-spin-3d" : ""} flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 border-white/45 font-extrabold shadow-[0_12px_36px_rgba(0,0,0,0.5)] select-none sm:h-36 sm:w-36`}
                style={{
                  backgroundColor: coinSide === "tails" ? "#cbd5e1" : "#facc15",
                  backgroundImage:
                    coinSide === "tails"
                      ? "radial-gradient(circle at 30% 28%, #f8fafc 0%, #cbd5e1 62%, #64748b 100%)"
                      : "radial-gradient(circle at 30% 28%, #fef08a 0%, #facc15 62%, #ca8a04 100%)",
                  color: coinSide === "tails" ? "#0f172a" : "#291400",
                }}
              >
                <span aria-hidden="true" className="text-3xl leading-none">
                  {isFlipping ? "✨" : coinSide === "heads" ? "👑" : coinSide === "tails" ? "🤫" : "🪙"}
                </span>
                <span className="mt-1 text-base font-black tracking-wider">
                  {isFlipping ? "FLIP…" : coinSide === "heads" ? "HEADS" : coinSide === "tails" ? "TAILS" : "50 / 50"}
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-90">
                  {isFlipping ? "Suspense" : coinSide === "heads" ? "Reveal!" : coinSide === "tails" ? "Secret!" : "Tap coin"}
                </span>
              </div>
            </button>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div
                aria-live="polite"
                data-paranoia-coin-verdict="true"
                className={`min-h-[76px] rounded-xl border p-3.5 ${
                  coinSide === "heads"
                    ? "border-[#fde047]/65 bg-[rgba(253,224,71,0.14)] text-[#fef08a]"
                    : coinSide === "tails"
                      ? "border-slate-300/45 bg-slate-400/15 text-[#f1f5f9]"
                      : "border-white/12 bg-white/[0.04] text-[#e2e8f0]"
                }`}
              >
                <p className="text-base font-extrabold sm:text-lg">
                  {isFlipping
                    ? "Flipping the coin…"
                    : coinSide === "heads"
                      ? "👑 HEADS — Say the Question Out Loud!"
                      : coinSide === "tails"
                        ? "🤫 TAILS — Keep It Secret!"
                        : "Heads = Reveal Out Loud · Tails = Keep It Secret"}
                </p>
                <p className="mt-1 text-xs font-medium text-[#cbd5e1]">
                  {isFlipping
                    ? "Hold your breath…"
                    : coinSide === "heads"
                      ? "Everyone finally hears why that person got named."
                      : coinSide === "tails"
                        ? "The named player will never know what the question was."
                        : "Each toss is a fair 50/50 cryptographic coin flip."}
                </p>
              </div>

              {coinHistory.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#cbd5e1]">
                    Recent flips:
                  </span>
                  {coinHistory.slice(-10).map((s, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black ${
                        s === "heads" ? "bg-[#facc15] text-[#2d1600]" : "bg-[#cbd5e1] text-[#0f172a]"
                      }`}
                    >
                      {s === "heads" ? "H" : "T"}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-paranoia-coin-flip="true"
            onClick={flipCoin}
            disabled={isFlipping}
            className="btn-generate toy-press min-h-12 disabled:opacity-60"
          >
            <span aria-hidden="true">🪙</span> {isFlipping ? "Flipping…" : "Flip Coin to Reveal"}
          </button>

          <button
            type="button"
            data-paranoia-draw="true"
            onClick={() => drawQuestion()}
            className="toy-press inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--neon-cyan)]/55 bg-[#101c33] px-5 py-2.5 text-sm font-bold text-[#67e8f9] transition-colors hover:bg-[#172847]"
          >
            <span aria-hidden="true">{emoji}</span> Next Question
          </button>

          <button
            type="button"
            onClick={() => void exportCard()}
            disabled={cardBusy}
            data-toy-share-card="paranoia_questions"
            className="toy-press inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#fde047]/45 bg-[#1b1729] px-4 py-2.5 text-sm font-bold text-[#fde047] transition-colors hover:bg-[#26203a] disabled:opacity-60"
          >
            <span aria-hidden="true">📸</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
          </button>

          <PrintButton
            heading={title}
            items={activeQuestions}
            intro={`${activeQuestions.length} clean Paranoia questions · randomtopics.app/paranoia-questions`}
            label="Print deck"
            locale="en"
          />
        </div>

        {current && (
          <div className="mt-4">
            <GeneratedResultActions
              key={current}
              text={current}
              copyLabel="Copy question"
              shareTitle={title}
              saveTopic={{
                id: `en-${source}-${questions.indexOf(current)}`,
                text: current,
                category: "relationships",
                modes: ["icebreaker", "conversation"],
                depth: "light",
                talkingPoints: [],
              }}
              locale="en"
              toolType="party_question_generator"
              contentSource={source}
              isPostGenerate={roundNumber > 1}
              showMessageCopy
            />
          </div>
        )}

        <p className="mt-4 text-center text-xs text-[#cbd5e1]">
          {activeQuestions.length} clean prompts in this vibe · no repeats until the deck cycles.
        </p>
      </div>

      <ToyPlayNextBar
        from="/paranoia-questions"
        toolType="paranoia_questions"
        items={TOY_PLAY_NEXT["/paranoia-questions"]}
        heading="Play Next · More Party Game Toys"
      />
    </section>
  );
}
