"use client";

import { useState } from "react";
import { track } from "@/lib/track";
import { secureInt } from "@/lib/generators/secure";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { exportToyCardBlob, renderDiceRollCardBlob } from "@/lib/toy/shareCard";

const SIDES = [4, 6, 8, 10, 12, 20, 100];
const ev = { tool_type: "dice_roller", locale: "en" };
const PIPS = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

interface Roll { dice: number[]; sides: number; mod: number; total: number }

export default function DiceRoller() {
  const [count, setCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [mod, setMod] = useState(0);
  const [roll, setRoll] = useState<Roll | null>(null);
  const [history, setHistory] = useState<Roll[]>([]);
  const [tick, setTick] = useState(0);
  const [cardState, setCardState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const doRoll = () => {
    const dice = Array.from({ length: count }, () => secureInt(sides) + 1);
    const r: Roll = { dice, sides, mod, total: dice.reduce((a, b) => a + b, 0) + mod };
    const isMax = dice.length > 0 && dice.every((v) => v === sides);
    setRoll(r);
    setTick((t) => t + 1);
    setHistory((h) => [r, ...h].slice(0, 10));
    setCardState("idle");
    if (isMax) {
      playToyWin();
      launchToyConfetti({ originY: 0.4, count: 52 });
    } else {
      playToyFlip();
    }
    track("generate_success", { ...ev, result_count: count, sides });
  };

  const notation = (r: { dice: number[]; sides: number; mod: number }) =>
    `${r.dice.length}d${r.sides}${r.mod ? (r.mod > 0 ? `+${r.mod}` : r.mod) : ""}`;

  const handleSaveCard = async () => {
    if (!roll || cardState === "saving") return;
    playToyClick();
    setCardState("saving");
    const isCriticalMax = roll.dice.length > 0 && roll.dice.every((v) => v === roll.sides);
    const blob = await renderDiceRollCardBlob({
      dice: roll.dice,
      sides: roll.sides,
      mod: roll.mod,
      total: roll.total,
      notation: notation(roll),
      isCriticalMax,
    });
    const res = await exportToyCardBlob(
      blob,
      `dice-roll-${notation(roll)}-${roll.total}.png`,
      `I rolled ${roll.total} on ${notation(roll)}!`,
    );
    if (res.status === "failed") {
      setCardState("error");
    } else {
      setCardState("done");
      track("toy_share_card", { ...ev, status: res.status });
      window.setTimeout(() => setCardState("idle"), 2400);
    }
  };

  const chip = (on: boolean) =>
    `toy-press px-3 py-2 rounded-xl text-sm border transition-colors ${
      on
        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--text-primary)] font-semibold"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"
    }`;
  const label = "block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2";
  const sum = roll ? roll.dice.reduce((a, b) => a + b, 0) : 0;
  const isCriticalMax = Boolean(roll && roll.dice.length > 0 && roll.dice.every((v) => v === roll.sides));

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <style>{`@keyframes dieroll{0%{transform:rotate(-200deg) scale(.4);opacity:0}60%{transform:rotate(15deg) scale(1.1);opacity:1}100%{transform:rotate(0) scale(1)}}@media (prefers-reduced-motion: reduce){[data-dice-result] li{animation:none !important;}}`}</style>
      <div className="glass-card p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Number of dice</span>
          <ToySoundToggle toolType="dice_roller" />
        </div>
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Number of dice">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={count === n}
              className={`${chip(count === n)} w-11 text-center`}
              onClick={() => {
                playToyClick();
                setCount(n);
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <span className={label}>Sides per die</span>
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Sides per die">
          {SIDES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sides === s}
              className={chip(sides === s)}
              onClick={() => {
                playToyClick();
                setSides(s);
              }}
            >
              d{s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
          <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Modifier</span>
          <button
            type="button"
            className={chip(false)}
            aria-label="Decrease modifier"
            onClick={() => {
              playToyClick();
              setMod((m) => Math.max(-20, m - 1));
            }}
          >
            −
          </button>
          <span className="w-10 text-center tabular-nums text-[var(--text-primary)] text-lg">{mod > 0 ? `+${mod}` : mod}</span>
          <button
            type="button"
            className={chip(false)}
            aria-label="Increase modifier"
            onClick={() => {
              playToyClick();
              setMod((m) => Math.min(20, m + 1));
            }}
          >
            +
          </button>
        </div>

        <div
          className={`rounded-2xl border p-5 mt-5 text-center min-h-44 flex flex-col items-center justify-center transition-colors ${
            isCriticalMax
              ? "border-[#ffe234]/60 bg-[#ffe234]/[0.06] toy-winner-glow"
              : "border-white/10 bg-white/[0.02]"
          }`}
          aria-live="polite"
        >
          {roll ? (
            <>
              <ul key={tick} className="flex flex-wrap justify-center gap-2" data-dice-result>
                {roll.dice.map((d, i) => (
                  <li
                    key={i}
                    className={`min-w-14 h-14 px-2 rounded-xl text-[#16202e] text-2xl font-extrabold flex items-center justify-center shadow-md tabular-nums ${
                      d === roll.sides ? "bg-[#fff9db] ring-2 ring-[#ffe234]" : "bg-white"
                    }`}
                    style={{
                      animation: "dieroll .45s ease-out both",
                      animationDelay: `${Math.min(i * 38, 220)}ms`,
                    }}
                    title={`d${roll.sides}`}
                  >
                    {roll.sides === 6 ? (
                      <span className="text-4xl leading-none" aria-label={String(d)}>
                        {PIPS[d]}
                      </span>
                    ) : (
                      d
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[#b4bfd8] text-sm">
                {notation(roll)}
                {roll.mod ? ` = ${sum} ${roll.mod > 0 ? "+" : "−"} ${Math.abs(roll.mod)}` : ""}
                {isCriticalMax ? " · Natural Max!" : ""}
              </p>
              <p className="text-5xl sm:text-6xl font-extrabold tabular-nums text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                Total: {roll.total}
              </p>
            </>
          ) : (
            <p className="text-[#b4bfd8]">Choose your dice and press Roll 🎲</p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-4">
          <button type="button" onClick={doRoll} className="btn-generate toy-press">
            🎲 Roll {count}d{sides}{mod ? (mod > 0 ? `+${mod}` : mod) : ""}
          </button>
          {roll && (
            <button
              type="button"
              onClick={handleSaveCard}
              disabled={cardState === "saving"}
              data-dice-save-card
              className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.1)] px-4 py-2 text-sm font-bold text-[#e6fbff] hover:border-[var(--neon-cyan)] disabled:opacity-60"
            >
              {cardState === "saving"
                ? "Rendering…"
                : cardState === "done"
                  ? "✓ PNG Saved"
                  : cardState === "error"
                    ? "Try Again"
                    : "📸 Save PNG Card"}
            </button>
          )}
        </div>

        {history.length > 1 && (
          <p className="text-sm text-[#b4bfd8] mt-4">
            <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Earlier: </span>
            {history.slice(1, 7).map((h) => `${notation(h)} → ${h.total}`).join(" · ")}
          </p>
        )}
      </div>

      <ToyPlayNextBar
        from="/dice-roller"
        toolType="dice_roller"
        items={TOY_PLAY_NEXT["/dice-roller"]}
      />
    </section>
  );
}
