"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import {
  DEFAULT_OPTIONS,
  MAX_BACKRONYM_LETTERS,
  THEME_IDS,
  backronyms,
  cleanLetters,
  makeAcronym,
  themeLabel,
  wordsFor,
  type AcronymOptions,
  type Backronym,
  type ThemeId,
} from "@/lib/generators/acronym";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderAcronymPosterCardBlob } from "@/lib/toy/shareCard";

type Mode = "acronym" | "backronym";
interface SavedAcronym {
  id: string;
  acronym: string;
  phrase: string;
}

const TOOL = "acronym_generator";
const PATH = "/acronym-generator";
const EV = { tool_type: TOOL, locale: "en" };
const PHRASE_SAMPLES = [
  "United States of America",
  "Frequently Asked Questions",
  "Laugh Out Loud",
  "Self Contained Underwater Breathing Apparatus",
];
const LETTER_SAMPLES = ["TEAM", "CODE", "HAPPY", "NOVA", "SPARK"];
const POS_LIST = ["adj", "noun", "verb"] as const;
const REEL_MS = 280;

const INITIAL_LETTERS = "TEAM";
const INITIAL_IDEAS = backronyms(INITIAL_LETTERS, [], 10, 1);
const INITIAL_BUILDER_WORDS = INITIAL_IDEAS[0]?.words ?? ["Trusted", "Effort", "Achieve", "Momentum"];
const INITIAL_BUILDER_THEME: ThemeId = INITIAL_IDEAS[0]?.theme ?? "business";

function candidateWordsForLetter(letter: string, themes: readonly ThemeId[]): string[] {
  const pool = themes.length ? themes : THEME_IDS;
  const set = new Set<string>();
  for (const t of pool) {
    for (const pos of POS_LIST) {
      for (const w of wordsFor(t, pos, letter)) {
        if (w) set.add(w);
      }
    }
  }
  return [...set];
}

function pickDifferentWord(letter: string, themes: readonly ThemeId[], currentWord?: string): string {
  const all = candidateWordsForLetter(letter, themes);
  if (!all.length) return currentWord ?? letter;
  const fresh = all.filter((w) => w.toLowerCase() !== (currentWord ?? "").toLowerCase());
  const list = fresh.length ? fresh : all;
  return list[Math.floor(Math.random() * list.length)];
}

export default function AcronymGenerator() {
  const [mode, setMode] = useState<Mode>("backronym");
  const [phrase, setPhrase] = useState("United States of America");
  const [opts, setOpts] = useState<AcronymOptions>(DEFAULT_OPTIONS);
  const [letters, setLetters] = useState(INITIAL_LETTERS);
  const [themes, setThemes] = useState<ThemeId[]>([]);
  const [seed, setSeed] = useState(1);
  const [builderWords, setBuilderWords] = useState<string[]>(INITIAL_BUILDER_WORDS);
  const [builderTheme, setBuilderTheme] = useState<ThemeId>(INITIAL_BUILDER_THEME);
  const [pinnedIndices, setPinnedIndices] = useState<number[]>([]);
  const [rollingWords, setRollingWords] = useState<string[] | null>(null);
  const [rollCount, setRollCount] = useState(0);
  const [flipTick, setFlipTick] = useState(0);
  const [favorites, setFavorites] = useState<SavedAcronym[]>([]);
  const [flash, setFlash] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const rafRef = useRef<number>(0);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
  };

  const doCopy = async (text: string, key: string) => {
    playToyClick();
    if (text && (await copyText(text))) {
      flashFor(key);
      track("copy_result", EV);
    }
  };

  const res = useMemo(() => makeAcronym(phrase, opts), [phrase, opts]);
  const clean = cleanLetters(letters);
  const ideas = useMemo(() => (seed && clean ? backronyms(clean, themes, 10, seed) : []), [seed, clean, themes]);
  const pinnedSet = useMemo(() => new Set(pinnedIndices), [pinnedIndices]);

  // Keep builderWords synchronized in length with clean letters
  const activeWords = useMemo(() => {
    if (!clean) return [];
    if (builderWords.length === clean.length) return builderWords;
    return ideas[0]?.words ?? Array.from(clean);
  }, [clean, builderWords, ideas]);

  const displayedWords = rollingWords ?? activeWords;
  const builderPhrase = activeWords.join(" ");

  const syncNewLetters = (nextRaw: string, nextThemes: ThemeId[] = themes) => {
    cancelReel();
    setRollingWords(null);
    const cleaned = cleanLetters(nextRaw);
    setLetters(cleaned);
    setPinnedIndices([]);
    const nextSeed = newSeed();
    setSeed(nextSeed);
    if (cleaned) {
      const fresh = backronyms(cleaned, nextThemes, 10, nextSeed);
      if (fresh[0]) {
        setBuilderWords(fresh[0].words);
        setBuilderTheme(fresh[0].theme);
      }
    } else {
      setBuilderWords([]);
    }
  };

  const togglePin = (idx: number) => {
    playToyClick();
    setPinnedIndices((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  const rerollSingleWord = (idx: number) => {
    if (!clean[idx] || pinnedSet.has(idx)) return;
    playToyFlip();
    const next = [...activeWords];
    next[idx] = pickDifferentWord(clean[idx], themes, next[idx]);
    setBuilderWords(next);
    setFlipTick((t) => t + 1);
    setCardMsg("");
    track("acronym_generator_use", { ...EV, content_source: "single_word_reroll" });
  };

  const rerollUnpinned = useCallback(
    (source = "button") => {
      if (!clean) return;
      cancelReel();
      playToyClick();
      setCardMsg("");
      const nextSeed = newSeed();
      const freshIdeas = backronyms(clean, themes, 10, nextSeed);
      const baseCandidate = freshIdeas[0]?.words ?? activeWords;
      const targetWords = Array.from(clean).map((ch, idx) => {
        if (pinnedSet.has(idx) && activeWords[idx]) return activeWords[idx];
        const proposed = baseCandidate[idx];
        if (proposed && proposed.toLowerCase() !== (activeWords[idx] ?? "").toLowerCase()) {
          return proposed;
        }
        return pickDifferentWord(ch, themes, activeWords[idx]);
      });
      const nextTheme = freshIdeas[0]?.theme ?? builderTheme;

      const commit = () => {
        setRollingWords(null);
        setSeed(nextSeed);
        setBuilderWords(targetWords);
        setBuilderTheme(nextTheme);
        setRollCount((c) => c + 1);
        setFlipTick((t) => t + 1);
        playToyFlip();
        playToyWin();
        launchToyConfetti({
          originX: 0.5,
          originY: 0.34,
          count: 34,
          colors: ["#00e5ff", "#ffe234", "#ff2d78", "#34d399"],
        });
        track("generate_success", { ...EV, result_count: freshIdeas.length || 10 });
        track("acronym_generator_use", { ...EV, content_source: source });
        track("toy_play_complete", { ...EV, action: "backronym_pin_reroll" });
      };

      if (prefersReducedMotion() || typeof window === "undefined") {
        commit();
        return;
      }

      const start = performance.now();
      let lastTick = 0;
      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / REEL_MS);
        if (raw < 1) {
          if (now - lastTick >= 60) {
            lastTick = now;
            const decoy = Array.from(clean).map((ch, idx) =>
              pinnedSet.has(idx) && activeWords[idx]
                ? activeWords[idx]
                : pickDifferentWord(ch, themes),
            );
            setRollingWords(decoy);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          commit();
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    },
    [clean, cancelReel, themes, activeWords, pinnedSet, builderTheme],
  );

  const toggleTheme = (t: ThemeId) => {
    playToyClick();
    const nextThemes = themes.includes(t) ? themes.filter((x) => x !== t) : [...themes, t];
    setThemes(nextThemes);
    if (clean) {
      const nextSeed = newSeed();
      setSeed(nextSeed);
      const fresh = backronyms(clean, nextThemes, 10, nextSeed);
      if (fresh[0]) {
        const merged = fresh[0].words.map((w, idx) =>
          pinnedSet.has(idx) && activeWords[idx] ? activeWords[idx] : w,
        );
        setBuilderWords(merged);
        setBuilderTheme(fresh[0].theme);
        setFlipTick((k) => k + 1);
      }
    }
  };

  const loadIdeaIntoBuilder = (idea: Backronym) => {
    playToyFlip();
    setBuilderWords(idea.words);
    setBuilderTheme(idea.theme);
    setPinnedIndices([]);
    setFlipTick((t) => t + 1);
    setCardMsg("");
  };

  const currentFavId = mode === "backronym" ? `B:${clean}:${builderPhrase}` : `A:${res.acronym}:${phrase.trim()}`;
  const isCurrentSaved = favorites.some((f) => f.id === currentFavId);

  const toggleSaveCurrent = () => {
    playToyClick();
    const acro = mode === "backronym" ? clean : res.acronym;
    const text = mode === "backronym" ? builderPhrase : phrase.trim();
    if (!acro || !text) return;
    setFavorites((prev) => {
      if (prev.some((f) => f.id === currentFavId)) {
        return prev.filter((f) => f.id !== currentFavId);
      }
      return [{ id: currentFavId, acronym: acro, phrase: text }, ...prev].slice(0, 16);
    });
  };

  const exportPoster = async () => {
    if (cardBusy) return;
    const posterWords =
      mode === "backronym"
        ? Array.from(clean).map((ch, idx) => ({
            letter: ch,
            word: activeWords[idx] ?? ch,
            pinned: pinnedSet.has(idx),
          }))
        : res.used.map((u) => ({
            letter: u.part,
            word: u.word,
            pinned: false,
          }));
    const acro = mode === "backronym" ? clean : res.acronym;
    if (!acro || !posterWords.length) return;

    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderAcronymPosterCardBlob({
        acronym: acro,
        words: posterWords,
        mode,
        themeLabel: mode === "backronym" ? themeLabel(builderTheme) : "Phrase to Acronym",
        rollCount: Math.max(1, rollCount),
      });
      const slug = acro.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "acronym";
      const out = await exportToyCardBlob(
        blob,
        `${slug}-acronym-poster-1080x1350.png`,
        `${acro}: ${posterWords.map((w) => w.word).join(" ")}`,
      );
      if (out.status === "native" || out.status === "downloaded" || out.status === "copied_and_downloaded") {
        setCardMsg("1080×1350 Poster saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { ...EV, share_method: out.status });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const label = "block text-xs font-semibold uppercase tracking-widest text-[#b4bfd8] mb-1.5";
  const field =
    "w-full bg-[var(--bg-secondary)] border border-white/20 focus:border-[var(--neon-cyan)] outline-none rounded-xl px-3.5 py-2.5 text-lg text-[var(--text-primary)]";
  const ghost =
    "toy-press px-3.5 py-2 rounded-xl text-sm font-semibold border border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors";
  const tab = (on: boolean) =>
    `toy-press px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
      on
        ? "border-[var(--neon-cyan)] text-[var(--text-primary)] bg-[rgba(0,229,255,0.12)]"
        : "border-white/20 text-[#cbd5e1] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
    }`;
  const chk = "flex items-center gap-2 min-h-8 text-[#cbd5e1]";

  const isRolling = rollingWords !== null;
  const allPinned = clean.length > 0 && pinnedIndices.length >= clean.length;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-acronym-studio="true">
      <div className="glass-card p-4 sm:p-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.10)] px-3 py-1 text-xs font-bold tracking-wide text-[#e0f7ff]">
            <span aria-hidden="true">🔤</span>
            <span>Acronym &amp; Backronym Studio</span>
          </span>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        {/* Mode tabs */}
        <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Mode">
          <button
            type="button"
            className={tab(mode === "acronym")}
            aria-pressed={mode === "acronym"}
            data-acronym-mode="acronym"
            onClick={() => {
              playToyClick();
              setMode("acronym");
            }}
          >
            Phrase → acronym
          </button>
          <button
            type="button"
            className={tab(mode === "backronym")}
            aria-pressed={mode === "backronym"}
            data-acronym-mode="backronym"
            onClick={() => {
              playToyClick();
              setMode("backronym");
            }}
          >
            Letters → meanings (backronym)
          </button>
        </div>

        {mode === "acronym" ? (
          <>
            <label className="block">
              <span className={label}>Your phrase</span>
              <input
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="e.g. North Atlantic Treaty Organization"
                className={field}
                autoComplete="off"
              />
            </label>
            <div className="flex flex-wrap gap-2 mt-3">
              {PHRASE_SAMPLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={ghost}
                  onClick={() => {
                    playToyClick();
                    setPhrase(s);
                    track("acronym_generator_use", { ...EV, content_source: "sample" });
                  }}
                >
                  {s.length > 24 ? `${s.slice(0, 22)}…` : s}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-4 text-sm">
              <label className={chk}>
                <input
                  type="checkbox"
                  checked={opts.skipSmall}
                  onChange={(e) => {
                    playToyClick();
                    setOpts({ ...opts, skipSmall: e.target.checked });
                  }}
                />{" "}
                Skip small words (of, and, the…)
              </label>
              <label className={chk}>
                <input
                  type="checkbox"
                  checked={opts.periods}
                  onChange={(e) => {
                    playToyClick();
                    setOpts({ ...opts, periods: e.target.checked });
                  }}
                />{" "}
                Use periods (U.S.A.)
              </label>
              <label className={chk}>
                <input
                  type="checkbox"
                  checked={opts.upper}
                  onChange={(e) => {
                    playToyClick();
                    setOpts({ ...opts, upper: e.target.checked });
                  }}
                />{" "}
                All caps
              </label>
              <label className={chk}>
                <input
                  type="checkbox"
                  checked={opts.numbers === "keep"}
                  onChange={(e) => {
                    playToyClick();
                    setOpts({ ...opts, numbers: e.target.checked ? "keep" : "drop" });
                  }}
                />{" "}
                Keep numbers
              </label>
            </div>
            <div
              className="rounded-2xl border border-white/15 bg-black/30 p-5 mt-4 text-center min-h-[188px] flex flex-col items-center justify-center"
              aria-live="polite"
            >
              {res.acronym ? (
                <>
                  <p
                    className="text-5xl sm:text-6xl font-extrabold break-all text-[var(--text-primary)]"
                    style={{ fontFamily: "var(--font-display)" }}
                    data-acronym-result
                  >
                    {res.acronym}
                  </p>
                  <ul className="flex flex-wrap justify-center gap-1.5 mt-3">
                    {res.used.map((u, i) => (
                      <li key={i} className="px-2.5 py-1 rounded-lg bg-white/[0.07] text-sm text-[#e2e8f0]">
                        <strong className="text-[var(--neon-cyan)]">{u.part}</strong>
                        {u.word.slice(u.part.length)}
                      </li>
                    ))}
                  </ul>
                  {res.skipped.length > 0 && (
                    <p className="text-xs text-[#b4bfd8] mt-2">Left out: {res.skipped.join(", ")}</p>
                  )}
                </>
              ) : (
                <p className="text-[#b4bfd8]">Type a phrase and the acronym appears here.</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
              <button
                type="button"
                className="btn-generate toy-press !py-3 !px-4 !text-sm"
                disabled={!res.acronym}
                onClick={() => void doCopy(res.acronym, "acr")}
              >
                {flash === "acr" ? "Copied ✓" : "📋 Copy acronym"}
              </button>
              <button
                type="button"
                disabled={!res.acronym || cardBusy}
                data-toy-share-card={TOOL}
                onClick={() => void exportPoster()}
                className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-pink)]/60 bg-[var(--neon-pink)]/16 px-3 py-2 text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-45 transition-colors"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{cardBusy ? "Rendering…" : cardMsg || "Save Poster PNG"}</span>
              </button>
              <button
                type="button"
                disabled={!cleanLetters(res.acronym)}
                onClick={() => {
                  const next = cleanLetters(res.acronym);
                  if (!next) return;
                  playToyFlip();
                  setMode("backronym");
                  syncNewLetters(next);
                }}
                className={ghost}
              >
                ✨ Remix as Backronym →
              </button>
            </div>
          </>
        ) : (
          <>
            <label className="block">
              <span className={label}>Letters (up to {MAX_BACKRONYM_LETTERS})</span>
              <input
                value={letters}
                onChange={(e) => syncNewLetters(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && clean) rerollUnpinned("keyboard");
                }}
                placeholder="e.g. TEAM"
                className={`${field} uppercase tracking-widest`}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
            </label>
            <div className="flex flex-wrap gap-2 mt-3">
              {LETTER_SAMPLES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={tab(clean === s)}
                  onClick={() => {
                    playToyClick();
                    syncNewLetters(s);
                    track("acronym_generator_use", { ...EV, content_source: "sample" });
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-4" role="group" aria-label="Themes">
              <span className={label}>Themes {themes.length === 0 && "(all)"}</span>
              <div className="flex flex-wrap gap-2">
                {THEME_IDS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={themes.includes(t)}
                    className={tab(themes.includes(t))}
                    onClick={() => toggleTheme(t)}
                  >
                    {themeLabel(t)}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Word-by-Word Pin & Reroll Builder */}
            <div
              className="mt-5 rounded-2xl border border-[var(--neon-cyan)]/35 bg-black/35 p-4 sm:p-5"
              data-acronym-builder="true"
              aria-live="polite"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                  Pin Word &amp; Re-roll Others · {themeLabel(builderTheme)}
                </p>
                <span className="text-xs font-semibold text-[#b4bfd8]">
                  {pinnedIndices.length} / {clean.length} pinned
                </span>
              </div>

              {clean ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-h-[144px]">
                  {Array.from(clean).map((ch, idx) => {
                    const word = displayedWords[idx] ?? ch;
                    const isPinned = pinnedSet.has(idx);
                    return (
                      <div
                        key={`${idx}-${ch}-${isPinned ? "pinned" : flipTick}`}
                        data-acronym-word-tile={idx}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                          isPinned
                            ? "border-[var(--neon-yellow)]/75 bg-[rgba(255,226,52,0.10)]"
                            : "border-white/15 bg-white/[0.04]"
                        } ${!isRolling && !isPinned && flipTick > 0 ? "toy-card-flip" : ""}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-base font-extrabold ${
                              isPinned
                                ? "bg-[var(--neon-yellow)] text-[#070a18]"
                                : "bg-[var(--neon-cyan)] text-[#070a18]"
                            }`}
                          >
                            {ch}
                          </span>
                          <span className="truncate text-base sm:text-lg font-bold text-[var(--text-primary)]">
                            {word}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            aria-pressed={isPinned}
                            data-acronym-pin={idx}
                            onClick={() => togglePin(idx)}
                            className={`toy-press inline-flex min-h-8 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-bold transition-colors ${
                              isPinned
                                ? "border-[var(--neon-yellow)] bg-[var(--neon-yellow)]/20 text-[var(--neon-yellow)]"
                                : "border-white/20 bg-white/[0.04] text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span aria-hidden="true">{isPinned ? "📌" : "🔓"}</span>
                            <span>{isPinned ? "Pinned" : "Pin"}</span>
                          </button>
                          {!isPinned && (
                            <button
                              type="button"
                              data-acronym-reroll-word={idx}
                              aria-label={`Re-roll word for ${ch}`}
                              title={`Re-roll word for ${ch}`}
                              onClick={() => rerollSingleWord(idx)}
                              className="toy-press inline-flex min-h-8 min-w-8 items-center justify-center rounded-lg border border-white/20 bg-white/[0.04] text-xs font-bold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)]"
                            >
                              ↻
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-center text-[#b4bfd8] py-8">
                  Enter letters such as TEAM, then pin favorite words and re-roll the rest.
                </p>
              )}

              {/* Primary Builder Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 mt-4">
                <button
                  type="button"
                  disabled={!clean || allPinned}
                  data-acronym-reroll-unpinned="true"
                  onClick={() => rerollUnpinned("button")}
                  className="btn-generate toy-press !py-2.5 !px-4 !text-sm sm:col-span-2 disabled:opacity-45"
                >
                  <span aria-hidden="true">🎲</span>{" "}
                  {pinnedIndices.length > 0 ? "Re-roll unpinned words" : "Re-roll all words"}
                </button>
                <button
                  type="button"
                  disabled={!clean || cardBusy}
                  data-toy-share-card={TOOL}
                  onClick={() => void exportPoster()}
                  className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-pink)]/60 bg-[var(--neon-pink)]/16 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffd6e7] hover:bg-[var(--neon-pink)]/25 disabled:opacity-45 transition-colors whitespace-nowrap"
                >
                  <span aria-hidden="true">🖼️</span>
                  <span>{cardBusy ? "Rendering…" : cardMsg || "Save Poster PNG"}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={!clean}
                    aria-pressed={isCurrentSaved}
                    data-acronym-save="true"
                    onClick={toggleSaveCurrent}
                    className={`toy-press min-h-11 rounded-xl border px-2 text-xs font-bold transition-colors ${
                      isCurrentSaved
                        ? "border-[var(--neon-yellow)]/75 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                        : "border-white/20 text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {isCurrentSaved ? "★ Saved" : "☆ Save"}
                  </button>
                  <button
                    type="button"
                    disabled={!clean}
                    onClick={() => void doCopy(`${clean}: ${builderPhrase}`, "hero")}
                    className="toy-press min-h-11 rounded-xl border border-white/20 px-2 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] transition-colors"
                  >
                    {flash === "hero" ? "Copied ✓" : "Copy"}
                  </button>
                </div>
              </div>
            </div>

            {/* 10 Instant Backronym Ideas (fixed height -> 0 CLS) */}
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#b4bfd8]">
                  10 Instant Ideas ({ideas.length}) · click Load to pin individual words
                </p>
                {ideas.length > 0 && (
                  <button
                    type="button"
                    className="toy-press text-xs font-semibold text-[var(--neon-cyan)] hover:underline"
                    onClick={() => void doCopy(ideas.map((i) => i.text).join("\n"), "all")}
                  >
                    {flash === "all" ? "Copied all ✓" : "📋 Copy all 10"}
                  </button>
                )}
              </div>
              <ol
                className="h-[280px] overflow-y-auto space-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-2.5"
                style={{ contain: "layout paint" }}
                aria-live="polite"
                data-backronym-results="true"
              >
                {ideas.map((idea, i) => (
                  <li
                    key={`${seed}-${i}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-base sm:text-lg break-words text-[var(--text-primary)]">
                        {idea.words.map((w, j) => (
                          <span key={j} className="mr-2 inline-block">
                            <strong className="text-[var(--neon-cyan)]">{w[0]}</strong>
                            {w.slice(1)}
                          </span>
                        ))}
                      </p>
                      <p className="text-xs text-[#b4bfd8]">{themeLabel(idea.theme)}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
                        onClick={() => loadIdeaIntoBuilder(idea)}
                      >
                        Load &amp; Pin
                      </button>
                      <button
                        type="button"
                        className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)]"
                        onClick={() => void doCopy(idea.text, `i${i}`)}
                        aria-label={`Copy ${idea.text}`}
                      >
                        {flash === `i${i}` ? "✓" : "Copy"}
                      </button>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </>
        )}

        {/* Reserved Saved Acronyms Tray (fixed height -> 0 CLS) */}
        <div
          className="mt-4 h-[104px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
          style={{ contain: "layout paint" }}
          data-acronym-favorites="true"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
              ★ Saved Acronyms ({favorites.length})
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!favorites.length}
                onClick={() =>
                  void doCopy(
                    favorites.map((f) => `${f.acronym} — ${f.phrase}`).join("\n"),
                    "favs",
                  )
                }
                className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 disabled:opacity-45"
              >
                {flash === "favs" ? "Saved copied ✓" : "📋 Copy saved"}
              </button>
              <button
                type="button"
                disabled={!favorites.length}
                onClick={() => {
                  playToyClick();
                  setFavorites([]);
                }}
                className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-white/35 disabled:opacity-45"
              >
                Clear
              </button>
            </div>
          </div>
          {favorites.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {favorites.map((fav) => (
                <span
                  key={fav.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--neon-yellow)]/50 bg-[var(--neon-yellow)]/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <strong className="text-[var(--neon-cyan)]">{fav.acronym}</strong>
                  <span className="truncate max-w-[200px]">{fav.phrase}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${fav.acronym} from saved`}
                    onClick={() => {
                      playToyClick();
                      setFavorites((prev) => prev.filter((x) => x.id !== fav.id));
                    }}
                    className="text-[#cbd5e1] hover:text-[var(--neon-pink)] font-bold leading-none"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#b4bfd8]">
              Pin favorite words, re-roll the rest, then tap ☆ Save to collect top acronym lines or export a 1080×1350 Poster PNG.
            </p>
          )}
        </div>
      </div>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · More Naming & Word Toys"
        locale="en"
      />
    </section>
  );
}
