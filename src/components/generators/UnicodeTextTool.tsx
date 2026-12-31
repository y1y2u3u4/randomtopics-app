"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { DEFAULT_TEXT, HAS_STRENGTH, STYLE_SETS, TEXT_TOOLS, smallCapsWarning, type Variant } from "@/lib/unicodeText";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT, type ToyPlayNextRoute } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderCreepyTextCardBlob, renderCursedTextCardBlob } from "@/lib/toy/shareCard";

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

const CREEPY_SURPRISE_PHRASES = [
  "the attic door is open",
  "do not answer the knock",
  "footsteps behind the mirror",
  "whisper in the hallway",
  "static on channel zero",
  "someone left the basement light on",
  "the portrait blinked twice",
  "cold air under the door",
  "midnight dial tone",
  "check the shadows behind you",
  "something is watching",
  "haunted typewriter note",
] as const;

const CREEPY_TIERS = [
  { id: "whisper", label: "Whisper", level: 2, emoji: "🕯️" },
  { id: "eerie", label: "Eerie", level: 5, emoji: "🌫️" },
  { id: "haunted", label: "Haunted", level: 7, emoji: "🕷️" },
  { id: "possessed", label: "Possessed", level: 10, emoji: "👁️" },
] as const;

const CREEPY_FAV_STORAGE_KEY = "rt_creepy_fav_styles_v1";
const EMPTY_FAVS: string[] = [];
const favListeners = new Set<() => void>();
let cachedFavRaw: string | null = null;
let cachedFavIds: string[] = EMPTY_FAVS;

function getCreepyFavIds(): string[] {
  if (typeof window === "undefined") return EMPTY_FAVS;
  try {
    const raw = window.localStorage.getItem(CREEPY_FAV_STORAGE_KEY) ?? "";
    if (raw === cachedFavRaw) return cachedFavIds;
    cachedFavRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedFavIds = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, 10)
      : EMPTY_FAVS;
    return cachedFavIds;
  } catch {
    return EMPTY_FAVS;
  }
}

const getServerFavIds = () => EMPTY_FAVS;

function subscribeCreepyFavs(cb: () => void) {
  favListeners.add(cb);
  return () => {
    favListeners.delete(cb);
  };
}

function saveCreepyFavIds(next: string[]) {
  const unique = [...new Set(next)].slice(0, 10);
  const raw = JSON.stringify(unique);
  cachedFavRaw = raw;
  cachedFavIds = unique;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CREEPY_FAV_STORAGE_KEY, raw);
    } catch {
      /* storage blocked — in-memory cache still works */
    }
  }
  favListeners.forEach((fn) => fn());
}

export interface UnicodeToyModeConfig {
  route: ToyPlayNextRoute;
  toolType: string;
  playNextHeading: string;
  theme?: "cursed" | "creepy";
}

function chaosLevelLabel(strength: number): string {
  if (strength <= 3) return "Mild Glitch";
  if (strength <= 6) return "Eerie Drip";
  if (strength <= 8) return "Possessed";
  return "Full Zalgo";
}

function creepyTierLabel(strength: number): string {
  if (strength <= 3) return "Whisper";
  if (strength <= 6) return "Eerie";
  if (strength <= 8) return "Haunted";
  return "Possessed";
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
  const isCreepyToy = toyMode?.theme === "creepy";
  const styles = STYLE_SETS[variant];
  const hasStrength = HAS_STRENGTH[variant];
  const [text, setText] = useState(initialText ?? DEFAULT_TEXT[variant]);
  const [strength, setStrength] = useState(5);
  const [copied, setCopied] = useState("");
  const [shared, setShared] = useState(false);
  const [activeStyleId, setActiveStyleId] = useState(styles[0]?.id ?? "");
  const [rollCount, setRollCount] = useState(0);
  const [tierTick, setTierTick] = useState(0);
  const [rollingPreview, setRollingPreview] = useState<string | null>(null);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const typed = useRef(false);
  const rafRef = useRef(0);
  const phraseIdxRef = useRef(0);

  const favIds = useSyncExternalStore(subscribeCreepyFavs, getCreepyFavIds, getServerFavIds);
  const validStyleIds = useMemo(() => new Set(styles.map((st) => st.id)), [styles]);
  const favStyleIds = useMemo(() => favIds.filter((id) => validStyleIds.has(id)), [favIds, validStyleIds]);
  const favSet = useMemo(() => new Set(favStyleIds), [favStyleIds]);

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
    const pool = isCreepyToy ? CREEPY_SURPRISE_PHRASES : CURSED_SURPRISE_PHRASES;
    phraseIdxRef.current = (phraseIdxRef.current + 1) % pool.length;
    const nextPhrase = pool[phraseIdxRef.current];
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
      setTierTick((t) => t + 1);
      playToyFlip();
    } else {
      const start = performance.now();
      let lastTick = 0;
      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / 280);
        if (raw < 1) {
          if (now - lastTick >= 55) {
            lastTick = now;
            const decoy = pool[Math.floor(Math.random() * pool.length)];
            setRollingPreview(decoy);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingPreview(null);
          setText(nextPhrase);
          setStrength(nextStrength);
          setTierTick((t) => t + 1);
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

    track("toy_play_complete", {
      tool_type: toyMode.toolType,
      action: isCreepyToy ? "creepy_surprise" : "glitch_surprise",
      locale: "en",
    });
  }, [toyMode, isCreepyToy, strength, rollCount]);

  const selectCreepyTier = (level: number) => {
    setStrength(level);
    setTierTick((t) => t + 1);
    playToyTick(level / 10);
    playToyFlip();
    track("tool_use", { tool_type: toolType, action: "tier_switch", style: creepyTierLabel(level), locale: "en" });
  };

  const toggleFavoriteStyle = (id: string) => {
    playToyClick();
    if (favSet.has(id)) {
      saveCreepyFavIds(favStyleIds.filter((x) => x !== id));
    } else {
      saveCreepyFavIds([id, ...favStyleIds]);
    }
  };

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
      const plain = (text || DEFAULT_TEXT[variant]).trim();
      const blob = isCreepyToy
        ? await renderCreepyTextCardBlob({
            styledText: selectedOutput.out,
            plainText: plain,
            styleLabel: selectedOutput.label,
            tierLabel: creepyTierLabel(strength),
            strength,
            favoriteCount: favStyleIds.length,
            rollCount: Math.max(1, rollCount),
          })
        : await renderCursedTextCardBlob({
            styledText: selectedOutput.out,
            plainText: plain,
            styleLabel: selectedOutput.label,
            strength,
            rollCount: Math.max(1, rollCount),
          });
      const filename = isCreepyToy
        ? `creepy-text-${selectedOutput.id}-1080x1350.png`
        : `cursed-text-${selectedOutput.id}-1080x1350.png`;
      const res = await exportToyCardBlob(blob, filename, selectedOutput.out);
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
    <section className="max-w-4xl mx-auto px-4 sm:px-6" data-creepy-studio={isCreepyToy ? "true" : undefined}>
      <div className="glass-card p-4 sm:p-7">
        {toyMode && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-cursed-chaos-meter={!isCreepyToy ? "true" : undefined}
                data-creepy-meter={isCreepyToy ? "true" : undefined}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-pink)]/50 bg-[rgba(255,45,120,0.16)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#ffd6e7]"
              >
                <span aria-hidden="true">{isCreepyToy ? "👻" : "⚡"}</span>
                <span>
                  {isCreepyToy
                    ? `Drip ${strength}/10 · ${creepyTierLabel(strength)}`
                    : `Chaos ${strength}/10 · ${chaosLevelLabel(strength)}`}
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
                data-cursed-surprise={!isCreepyToy ? "true" : undefined}
                data-creepy-surprise={isCreepyToy ? "true" : undefined}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)] px-3.5 py-1.5 text-xs font-extrabold text-[#070a18] transition-colors hover:bg-[#3df0ff]"
              >
                <span aria-hidden="true">🎲</span>
                <span>{isCreepyToy ? "Spooky Surprise" : "Glitch Surprise"}</span>
              </button>
              <button
                type="button"
                onClick={() => void exportPosterCard()}
                disabled={cardBusy}
                data-toy-share-card={toyMode.toolType}
                className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/[0.08] px-3.5 py-1.5 text-xs font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--neon-cyan)]/60 disabled:opacity-60"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || (isCreepyToy ? "Save Glitch PNG" : "Save PNG Card")}</span>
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
                  : "border-[rgba(255,255,255,0.08)] text-[#cbd5e1] hover:border-[var(--neon-cyan)]/40"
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
          className="w-full resize-none rounded-2xl bg-[var(--bg-secondary)] border border-white/15 focus:border-[var(--neon-cyan)] outline-none px-4 py-3 text-lg sm:text-xl text-[var(--text-primary)]"
        />

        {/* Creepy tactile intensity tier presets (0 CLS) */}
        {isCreepyToy && (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Creepiness intensity tiers">
            <span className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8] mr-1">
              Style Tier
            </span>
            {CREEPY_TIERS.map((tier) => {
              const active = creepyTierLabel(strength) === tier.label;
              return (
                <button
                  key={tier.id}
                  type="button"
                  aria-pressed={active}
                  data-creepy-tier={tier.id}
                  onClick={() => selectCreepyTier(tier.level)}
                  className={`toy-press inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[var(--neon-pink)] bg-[rgba(255,45,120,0.18)] text-[#ffd6e7]"
                      : "border-white/15 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span aria-hidden="true">{tier.emoji}</span>
                  <span>{tier.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          {hasStrength ? (
            <label className="flex items-center gap-3 text-sm text-[#cbd5e1]">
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
            <p className="text-xs text-[#b4bfd8]">{styles.length} styles · tap any row to copy</p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (toyMode) playToyClick();
                setText("");
              }}
              className="toy-press px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
            >
              Clear
            </button>
            {variant !== "pixel" && (
              <button
                type="button"
                onClick={share}
                className="toy-press px-3 py-1.5 rounded-lg text-xs font-semibold border border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
              >
                {shared ? "Link copied ✓" : "Share link"}
              </button>
            )}
          </div>
        </div>

        {/* Creepy reserved Favorite Styles tray (fixed height -> 0 CLS) */}
        {isCreepyToy && (
          <div
            className="mt-4 h-[84px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] px-3.5 py-2.5"
            style={{ contain: "layout paint" }}
            data-creepy-favorites="true"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
                ★ Favorite Styles ({favStyleIds.length})
              </p>
              {favStyleIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playToyClick();
                    saveCreepyFavIds([]);
                  }}
                  className="toy-press text-xs font-semibold text-[#cbd5e1] hover:text-[var(--text-primary)]"
                >
                  Clear
                </button>
              )}
            </div>
            {favStyleIds.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {favStyleIds.map((id) => {
                  const found = outputs.find((o) => o.id === id);
                  if (!found) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => void copy(found.id, found.out)}
                      className="toy-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-yellow)]/50 bg-[var(--neon-yellow)]/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]"
                    >
                      <span>{found.label}</span>
                      <span className="text-[var(--neon-cyan)]">{copied === found.id ? "✓" : "Copy"}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#b4bfd8]">
                Star any eerie font below to pin your go-to styles here for instant 1-tap copying and Glitch PNG cards.
              </p>
            )}
          </div>
        )}

        {warning && <p role="status" className="mt-3 text-xs text-[#cbd5e1]">{warning}</p>}
        <ul
          key={isCreepyToy ? `creepy-tier-${tierTick}` : undefined}
          aria-live="polite"
          className={`mt-5 divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02] ${isCreepyToy && tierTick > 0 ? "toy-bio-morph" : ""}`}
          data-unicode-results
        >
          {outputs.map((o) => {
            const isCopied = copied === o.id;
            const isSelected = toyMode && selectedOutput?.id === o.id;
            const isFav = isCreepyToy && favSet.has(o.id);
            return (
              <li key={o.id}>
                {isCreepyToy ? (
                  <div
                    className={`flex items-center gap-2 px-3 sm:px-4 py-3 transition-colors ${
                      isSelected ? "bg-white/[0.05]" : "hover:bg-white/[0.04]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => void copy(o.id, o.out)}
                      className="toy-press group flex-1 min-w-0 flex items-center gap-3 text-left"
                    >
                      <span className="flex-1 min-w-0">
                        <span className="block text-[11px] font-semibold uppercase tracking-widest text-[#b4bfd8]">
                          {o.label}
                          {o.note && <span className="normal-case tracking-normal text-[var(--neon-cyan)]"> · {o.note}</span>}
                        </span>
                        <span
                          className="block text-lg sm:text-xl text-[var(--text-primary)] break-words leading-relaxed mt-0.5"
                          style={{ overflowWrap: "anywhere" }}
                        >
                          {o.out}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-lg border transition-colors ${
                          isCopied
                            ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)] text-[#070a18]"
                            : "border-white/25 text-[var(--text-primary)] group-hover:border-[var(--neon-cyan)]/70"
                        }`}
                      >
                        {isCopied ? "Copied ✓" : "Copy"}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={isFav}
                      aria-label={isFav ? `Remove ${o.label} from favorites` : `Save ${o.label} to favorites`}
                      data-creepy-fav={o.id}
                      onClick={() => toggleFavoriteStyle(o.id)}
                      className={`toy-press shrink-0 inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-bold transition-colors ${
                        isFav
                          ? "border-[var(--neon-yellow)]/75 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                          : "border-white/20 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {isFav ? "★" : "☆"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => void copy(o.id, o.out)}
                    className={`group w-full text-left flex items-center gap-3 px-4 py-3 transition-colors ${
                      isSelected ? "bg-white/[0.045]" : "hover:bg-white/[0.04]"
                    } ${toyMode ? "toy-press" : ""}`}
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] uppercase tracking-widest text-[#b4bfd8]">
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
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-[#b4bfd8] text-center mt-3">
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
