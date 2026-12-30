"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { DEFAULT_TEXT, HAS_STRENGTH, STYLE_SETS, TEXT_TOOLS, smallCapsWarning, type Variant } from "@/lib/unicodeText";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT, type ToyPlayNextRoute } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderCursedTextCardBlob } from "@/lib/toy/shareCard";

/** Sibling text tools, shown as tabs above the input so people can hop between styles. */
const MAX_LEN = 200;

const CURSED_SURPRISE_PHRASES = [
  "something is watching",
  "do not look behind you",
  "signal lost in sector 9",
  "the Wi-Fi is haunted",
  "error 404: reality missing",
  "midnight static radio",
  "enter the glitch realm",
  "who turned off the moon",
  "whisper from the void",
  "rebooting the simulation",
  "cursed arcade high score",
  "ghost in the group chat",
] as const;

export interface UnicodeToyModeConfig {
  route: ToyPlayNextRoute;
  toolType: string;
  playNextHeading: string;
}

function chaosLevelLabel(strength: number): string {
  if (strength <= 3) return "Mild Glitch";
  if (strength <= 6) return "Eerie Drip";
  if (strength <= 8) return "Possessed";
  return "Full Zalgo";
}

export default function UnicodeTextTool({
  variant,
  toolType,
  initialText,
  showSiblings = true,
  toyMode,
}: {
  variant: Variant;
  toolType: string;
  initialText?: string;
  showSiblings?: boolean;
  toyMode?: UnicodeToyModeConfig;
}) {
  const styles = STYLE_SETS[variant];
  const hasStrength = HAS_STRENGTH[variant];
  const [text, setText] = useState(initialText ?? DEFAULT_TEXT[variant]);
  const [strength, setStrength] = useState(5);
  const [copied, setCopied] = useState("");
  const [shared, setShared] = useState(false);
  const [activeStyleId, setActiveStyleId] = useState(styles[0]?.id ?? "");
  const [rollCount, setRollCount] = useState(0);
  const [rollingPreview, setRollingPreview] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const typed = useRef(false);
  const rafRef = useRef(0);
  const phraseIdxRef = useRef(0);

  // ?t=…&k=… lets people share a link that opens with their text already styled.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("t");
    const k = Number(p.get("k"));
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of a shared link's text */
    if (t) setText(t.slice(0, MAX_LEN));
    if (k >= 1 && k <= 10) setStrength(k);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const outputs = useMemo(
    () => styles.map((st) => ({ ...st, out: st.transform(text || DEFAULT_TEXT[variant], strength) })),
    [styles, text, strength, variant],
  );

  const selectedOutput = useMemo(
    () => outputs.find((o) => o.id === activeStyleId) ?? outputs[0],
    [outputs, activeStyleId],
  );

  const warning = variant === "smallcaps" ? smallCapsWarning(text || DEFAULT_TEXT[variant]) : "";

  const triggerSurprise = useCallback(() => {
    if (!toyMode) return;
    playToyClick();
    setCardMsg("");
    phraseIdxRef.current = (phraseIdxRef.current + 1) % CURSED_SURPRISE_PHRASES.length;
    const nextPhrase = CURSED_SURPRISE_PHRASES[phraseIdxRef.current];
    const nextStrength = Math.min(10, Math.max(3, ((strength + 2) % 8) + 3));
    const nextRoll = rollCount + 1;
    setRollCount(nextRoll);

    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    if (prefersReducedMotion() || typeof window === "undefined") {
      setRollingPreview(null);
      setText(nextPhrase);
      setStrength(nextStrength);
      playToyFlip();
    } else {
      const start = performance.now();
      let lastTick = 0;
      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / 280);
        if (raw < 1) {
          if (now - lastTick >= 55) {
            lastTick = now;
            const decoy = CURSED_SURPRISE_PHRASES[Math.floor(Math.random() * CURSED_SURPRISE_PHRASES.length)];
            setRollingPreview(decoy);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingPreview(null);
          setText(nextPhrase);
          setStrength(nextStrength);
          playToyWin();
          if (nextRoll === 1 || nextRoll % 3 === 0) {
            launchToyConfetti({
              originX: 0.5,
              originY: 0.34,
              count: 34,
              colors: ["#ff2d78", "#00e5ff", "#ffe234", "#b14eff"],
            });
          }
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    }

    track("toy_play_complete", { tool_type: toyMode.toolType, action: "glitch_surprise", locale: "en" });
  }, [toyMode, strength, rollCount]);

  const copy = async (id: string, value: string) => {
    setActiveStyleId(id);
    if (toyMode) playToyClick();
    if (!(await copyText(value))) return;
    setCopied(id);
    if (toyMode) {
      playToyFlip();
      launchToyConfetti({
        originX: 0.72,
        originY: 0.45,
        count: 18,
        colors: ["#00e5ff", "#ff2d78", "#ffe234"],
      });
    }
    setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1400);
    track("tool_use", { tool_type: toolType, action: "copy", style: id, locale: "en" });
    track("copy_result", { tool_type: toolType, style: id, locale: "en" });
  };

  const exportPosterCard = async () => {
    if (!toyMode || cardBusy || !selectedOutput) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderCursedTextCardBlob({
        styledText: selectedOutput.out,
        plainText: (text || DEFAULT_TEXT[variant]).trim(),
        styleLabel: selectedOutput.label,
        strength,
        rollCount: Math.max(1, rollCount),
      });
      const res = await exportToyCardBlob(
        blob,
        `cursed-text-${selectedOutput.id}-1080x1350.png`,
        selectedOutput.out,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: toyMode.toolType, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const share = async () => {
    if (toyMode) playToyClick();
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("t", text);
    if (hasStrength) url.searchParams.set("k", String(strength));
    if (!(await copyText(url.toString()))) return;
    setShared(true);
    setTimeout(() => setShared(false), 1500);
    track("share_click", { tool_type: toolType, locale: "en" });
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-7">
        {toyMode && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-cursed-chaos-meter
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-pink)]/50 bg-[rgba(255,45,120,0.16)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#ffd6e7]"
              >
                <span aria-hidden="true">⚡</span>
                <span>
                  Chaos {strength}/10 · {chaosLevelLabel(strength)}
                </span>
              </span>
              {rollCount > 0 && (
                <span className="inline-flex items-center rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--neon-cyan)]">
                  Remix #{rollCount}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={triggerSurprise}
                data-cursed-surprise
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)] px-3.5 py-1.5 text-xs font-extrabold text-[#070a18] transition-colors hover:bg-[#3df0ff]"
              >
                <span aria-hidden="true">🎲</span>
                <span>Glitch Surprise</span>
              </button>
              <button
                type="button"
                onClick={() => void exportPosterCard()}
                disabled={cardBusy}
                data-toy-share-card={toyMode.toolType}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--neon-cyan)]/60 disabled:opacity-60"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save PNG Card"}</span>
              </button>
              <ToySoundToggle toolType={toyMode.toolType} />
            </div>
          </div>
        )}

        {showSiblings && <nav aria-label="Text styles" className="flex flex-wrap gap-1.5 mb-4">
          {TEXT_TOOLS.map((t) => (
            <Link prefetch={false}
              key={t.variant}
              href={t.href}
              aria-current={t.variant === variant ? "page" : undefined}
              className={`text-xs sm:text-sm px-3 py-1.5 rounded-lg border transition-all ${
                t.variant === variant
                  ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
                  : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>}

        <label htmlFor="unicode-input" className="sr-only">Type your text</label>
        <textarea
          id="unicode-input"
          value={rollingPreview ?? text}
          maxLength={MAX_LEN}
          rows={2}
          onChange={(e) => {
            setRollingPreview(null);
            setText(e.target.value);
            if (!typed.current) {
              typed.current = true;
              track("tool_use", { tool_type: toolType, action: "type", locale: "en" });
            }
          }}
          placeholder="Type or paste your text…"
          className="w-full resize-none rounded-2xl bg-[var(--bg-secondary)] border border-white/10 focus:border-[var(--neon-cyan)] outline-none px-4 py-3 text-lg sm:text-xl text-[var(--text-primary)]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          {hasStrength ? (
            <label className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
              Strength
              <input
                type="range"
                min={1}
                max={10}
                value={strength}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setStrength(val);
                  if (toyMode) playToyTick(val / 10);
                }}
                className="accent-[var(--neon-cyan)] w-36 sm:w-48"
                aria-valuetext={`${strength} of 10`}
              />
              <span className="tabular-nums text-[var(--text-primary)] w-6">{strength}</span>
            </label>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">{styles.length} styles · tap any row to copy</p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (toyMode) playToyClick();
                setText("");
              }}
              className="toy-press px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
            >
              Clear
            </button>
            {variant !== "pixel" && (
              <button
                type="button"
                onClick={share}
                className="toy-press px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
              >
                {shared ? "Link copied ✓" : "Share link"}
              </button>
            )}
          </div>
        </div>

        {warning && <p role="status" className="mt-3 text-xs text-[var(--text-secondary)]">{warning}</p>}
        <ul aria-live="polite" className="mt-5 divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02]" data-unicode-results>
          {outputs.map((o) => {
            const isCopied = copied === o.id;
            const isSelected = toyMode && selectedOutput?.id === o.id;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => copy(o.id, o.out)}
                  className={`group w-full text-left flex items-center gap-3 px-4 py-3 transition-colors ${
                    isSelected ? "bg-white/[0.045]" : "hover:bg-white/[0.04]"
                  } ${toyMode ? "toy-press" : ""}`}
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-[11px] uppercase tracking-widest text-[var(--text-secondary)]">
                      {o.label}
                      {o.note && <span className="normal-case tracking-normal text-[var(--neon-cyan)]"> · {o.note}</span>}
                    </span>
                    <span className="block text-lg sm:text-xl text-[var(--text-primary)] break-words leading-relaxed mt-0.5" style={{ overflowWrap: "anywhere" }}>
                      {o.out}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                      isCopied
                        ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)] text-[#070a18]"
                        : "border-white/20 text-[var(--text-primary)] group-hover:border-[var(--neon-cyan)]/60"
                    }`}
                  >
                    {isCopied ? "Copied ✓" : "Copy"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-[var(--text-secondary)] text-center mt-3">
          Runs in your browser — nothing you type is sent anywhere.
        </p>

        {toyMode && (
          <ToyPlayNextBar
            from={toyMode.route}
            toolType={toyMode.toolType}
            items={TOY_PLAY_NEXT[toyMode.route]}
            heading={toyMode.playNextHeading}
          />
        )}
      </div>
    </section>
  );
}
