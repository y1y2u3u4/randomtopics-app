"use client";

import { useCallback, useMemo, useState } from "react";
import { TWO_TRUTHS_IDEA_GROUPS, TWO_TRUTHS_IDEA_COUNT } from "@/data/twoTruthsIdeas";
import { drawStatementIdeas } from "@/lib/twoTruthsRound";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { playToyWrongGuess } from "@/lib/toy/partySfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import { renderTwoTruthsCardBlob } from "@/lib/toy/batch9ShareCards";

const ALL_IDEAS = TWO_TRUTHS_IDEA_GROUPS.flatMap((g) => [...g.items]);

const VIBE_OPTIONS = [
  { id: "all", label: `All (${TWO_TRUTHS_IDEA_COUNT})`, emoji: "🎲" },
  { id: "work", label: "Work", emoji: "💼" },
  { id: "students", label: "Students", emoji: "🎓" },
  { id: "funny", label: "Funny", emoji: "😂" },
  { id: "everyday", label: "Everyday", emoji: "☕" },
] as const;

type VibeId = (typeof VIBE_OPTIONS)[number]["id"];

interface TwoTruthsBlindGuessToyProps {
  customStatements?: readonly string[];
  customLieIndex?: number | null;
  customValid?: boolean;
}

export default function TwoTruthsBlindGuessToy({
  customStatements,
  customLieIndex,
  customValid = false,
}: TwoTruthsBlindGuessToyProps) {
  const [vibe, setVibe] = useState<VibeId>("funny");
  const [trio, setTrio] = useState<string[]>(() => [...TWO_TRUTHS_IDEA_GROUPS[2].items.slice(0, 3)]);
  const [used, setUsed] = useState<Set<string>>(() => new Set(TWO_TRUTHS_IDEA_GROUPS[2].items.slice(0, 3)));
  const [lieIndex, setLieIndex] = useState<number>(1);
  const [guessedIndex, setGuessedIndex] = useState<number | null>(null);
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [flipKey, setFlipKey] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [totalPlayed, setTotalPlayed] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [usingCustom, setUsingCustom] = useState<boolean>(false);
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");

  const pool = useMemo(() => {
    if (vibe === "all") return ALL_IDEAS;
    return TWO_TRUTHS_IDEA_GROUPS.find((g) => g.id === vibe)?.items ?? ALL_IDEAS;
  }, [vibe]);

  const activeVibeLabel = useMemo(
    () => (usingCustom ? "Custom Round" : VIBE_OPTIONS.find((v) => v.id === vibe)?.label ?? "Funny"),
    [usingCustom, vibe],
  );

  const dealNewTrio = useCallback(
    (nextVibe: VibeId = vibe) => {
      playToyClick();
      const targetPool =
        nextVibe === "all"
          ? ALL_IDEAS
          : TWO_TRUTHS_IDEA_GROUPS.find((g) => g.id === nextVibe)?.items ?? ALL_IDEAS;
      const drawn = drawStatementIdeas(targetPool, used);
      if (!drawn) return;
      const nextLie = Math.floor(Math.random() * 3);
      setTrio(drawn.statements);
      setUsed(drawn.used);
      setLieIndex(nextLie);
      setGuessedIndex(null);
      setUsingCustom(false);
      setCardMsg("");
      setRoundNumber((r) => r + 1);
      setFlipKey((k) => k + 1);
      playToyFlip();
      track("toy_play_complete", {
        tool_type: "two_truths_and_a_lie",
        action: "deal_trio",
        generator_category: nextVibe,
        locale: "en",
      });
    },
    [used, vibe],
  );

  const switchVibe = (nextVibe: VibeId) => {
    setVibe(nextVibe);
    dealNewTrio(nextVibe);
  };

  const loadCustomIntoDeck = () => {
    if (!customValid || !customStatements || customStatements.length !== 3 || customLieIndex === null || customLieIndex === undefined) {
      return;
    }
    playToyClick();
    // Visually shuffle the 3 custom statements while keeping track of which index is the real lie.
    const indexed = customStatements.map((text, i) => ({ text: text.trim(), isLie: i === customLieIndex }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    setTrio(indexed.map((x) => x.text));
    setLieIndex(indexed.findIndex((x) => x.isLie));
    setGuessedIndex(null);
    setUsingCustom(true);
    setCardMsg("");
    setRoundNumber((r) => r + 1);
    setFlipKey((k) => k + 1);
    playToyFlip();
  };

  const guessCard = (idx: number) => {
    if (guessedIndex !== null) return;
    setGuessedIndex(idx);
    const correct = idx === lieIndex;
    setTotalPlayed((n) => n + 1);
    if (correct) {
      const nextStreak = streak + 1;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      playToyWin();
      if (!prefersReducedMotion()) {
        launchToyConfetti({
          originX: 0.5,
          originY: 0.36,
          count: 44,
          colors: ["#00e5ff", "#34d399", "#ffe234", "#ff6ba8"],
        });
      }
    } else {
      setStreak(0);
      playToyWrongGuess();
    }
    track("toy_play_complete", {
      tool_type: "two_truths_and_a_lie",
      action: correct ? "guess_hit" : "guess_miss",
      locale: "en",
    });
  };

  const exportCard = async () => {
    if (cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderTwoTruthsCardBlob({
        statements: trio,
        categoryLabel: activeVibeLabel,
        roundNumber,
        streak,
        score,
        totalRounds: totalPlayed,
        revealed: guessedIndex !== null,
        lieIndex,
        guessedIndex,
      });
      const res = await exportToyCardBlob(
        blob,
        `two-truths-and-a-lie-round-${roundNumber}-1080x1350.png`,
        "Two Truths and a Lie — can you spot the lie?",
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", {
          tool_type: "two_truths_and_a_lie",
          share_method: res.status,
          locale: "en",
        });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const revealed = guessedIndex !== null;
  const wonRound = revealed && guessedIndex === lieIndex;

  return (
    <div data-two-truths-toy="true" className="mb-6">
      <div className="glass-card border-[var(--neon-cyan)]/30 p-5 sm:p-7">
        {/* Top tactile HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0d1022]/90 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#67e8f9]">
              <span aria-hidden="true">🃏</span>
              <span>3-Card Blind Guess</span>
            </span>
            <span
              data-two-truths-score="true"
              className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold tabular-nums text-[#eef2ff]"
            >
              Score {score}/{totalPlayed}
            </span>
            <span
              data-two-truths-streak="true"
              className="inline-flex items-center rounded-full border border-[#fde047]/45 bg-[rgba(253,224,71,0.12)] px-2.5 py-1 text-xs font-bold tabular-nums text-[#fde047]"
            >
              🔥 Streak {streak}{bestStreak > 1 ? ` · Best ${bestStreak}` : ""}
            </span>
          </div>
          <ToySoundToggle toolType="two_truths_and_a_lie" />
        </div>

        {/* Vibe filter pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Choose statement vibe">
          {VIBE_OPTIONS.map((opt) => {
            const active = !usingCustom && vibe === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-two-truths-vibe={opt.id}
                aria-pressed={active}
                onClick={() => switchVibe(opt.id)}
                className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#67e8f9]"
                    : "border-white/15 bg-[#121428] text-[#cbd5e1] hover:border-white/30 hover:text-[#eef2ff]"
                }`}
              >
                <span aria-hidden="true">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
          {customValid && customLieIndex !== null && customLieIndex !== undefined && (
            <button
              type="button"
              data-two-truths-play-custom="true"
              onClick={loadCustomIntoDeck}
              className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                usingCustom
                  ? "border-[#fb7185] bg-[rgba(251,113,133,0.18)] text-[#fda4af]"
                  : "border-[#fde047]/45 bg-[rgba(253,224,71,0.1)] text-[#fde047] hover:border-[#fde047]"
              }`}
            >
              <span aria-hidden="true">🎭</span>
              <span>Play My Custom Trio</span>
            </button>
          )}
        </div>

        {/* Instruction / Verdict banner (fixed min-h for 0 CLS) */}
        <div
          aria-live="polite"
          data-two-truths-verdict="true"
          className={`mt-4 flex min-h-[52px] items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm font-bold ${
            !revealed
              ? "border-white/12 bg-[#111428] text-[#e2e8f0]"
              : wonRound
                ? "border-[#34d399]/60 bg-[rgba(16,185,129,0.14)] text-[#6ee7b7]"
                : "border-[#fb7185]/60 bg-[rgba(244,63,94,0.14)] text-[#fda4af]"
          }`}
        >
          <span>
            {!revealed
              ? `Round #${roundNumber}: Two are truths, one is a lie. Tap the card you suspect is the LIE.`
              : wonRound
                ? `🎯 Spot on! Card #${lieIndex + 1} was the hidden lie — Streak ${streak}!`
                : `😅 Tricked! Card #${(guessedIndex ?? 0) + 1} was a Truth — Card #${lieIndex + 1} was the lie.`}
          </span>
          <span className="shrink-0 text-xs font-semibold text-[#cbd5e1] tabular-nums">
            {pool.length} in pool
          </span>
        </div>

        {/* 3-Card Tactile Flip Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {trio.map((statement, idx) => {
            const isLie = idx === lieIndex;
            const isPicked = guessedIndex === idx;
            const cardTone = !revealed
              ? "border-white/15 bg-[#12152b] hover:border-[var(--neon-cyan)]/70 hover:bg-[#171b36]"
              : isLie
                ? "border-[#fb7185] bg-[rgba(244,63,94,0.14)]"
                : "border-[#34d399]/65 bg-[rgba(16,185,129,0.1)]";

            return (
              <button
                key={`${flipKey}-${idx}-${revealed ? "rev" : "hid"}`}
                type="button"
                data-two-truths-card={idx}
                data-card-state={revealed ? (isLie ? "lie" : "truth") : "hidden"}
                disabled={revealed}
                onClick={() => guessCard(idx)}
                className={`toy-press ${flipKey > 0 || revealed ? "toy-trio-flip" : ""} flex min-h-[188px] flex-col justify-between rounded-2xl border p-4 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neon-cyan)] disabled:cursor-default ${cardTone}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#eef2ff]">
                    Card {idx + 1}
                  </span>
                  {revealed ? (
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                        isLie
                          ? "bg-[#fb7185] text-[#08080f]"
                          : "bg-[#34d399] text-[#08080f]"
                      }`}
                    >
                      {isLie ? "🚨 LIE" : "✅ TRUTH"}
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#67e8f9]">
                      Tap to Flip
                    </span>
                  )}
                </div>

                <p className="my-3 text-sm sm:text-[15px] font-semibold leading-snug text-[#f8fafc] break-words">
                  {statement}
                </p>

                <div className="flex items-center justify-between text-xs font-bold">
                  {!revealed ? (
                    <span className="text-[#cbd5e1]">Suspect this is the lie →</span>
                  ) : isPicked ? (
                    <span className={isLie ? "text-[#6ee7b7]" : "text-[#fda4af]"}>
                      {isLie ? "✓ Your pick — Caught!" : "✗ Your pick"}
                    </span>
                  ) : (
                    <span className="text-[#cbd5e1]">
                      {isLie ? "Actual lie" : "True statement"}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Action Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-two-truths-deal="true"
            onClick={() => dealNewTrio()}
            className="btn-generate toy-press min-h-12 text-base"
          >
            <span aria-hidden="true">🃏</span> Deal New Trio
          </button>
          <button
            type="button"
            onClick={() => void exportCard()}
            disabled={cardBusy}
            data-toy-share-card="two_truths_and_a_lie"
            className="toy-press inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--neon-cyan)]/50 bg-[#11192f] px-4 py-2.5 text-sm font-bold text-[#67e8f9] transition-colors hover:bg-[#162340] disabled:opacity-60"
          >
            <span aria-hidden="true">📸</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
          </button>
        </div>
      </div>

      <ToyPlayNextBar
        from="/topics/two-truths-and-a-lie-ideas"
        toolType="two_truths_and_a_lie"
        items={TOY_PLAY_NEXT["/topics/two-truths-and-a-lie-ideas"]}
        heading="Play Next · More Party Guessing Games"
      />
    </div>
  );
}
