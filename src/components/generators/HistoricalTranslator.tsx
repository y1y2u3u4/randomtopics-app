"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import type { LexiconCategory, LexiconEntry, PhraseEntry } from "@/lib/generators/historicalEngine";
import {
  OLD_ENGLISH_LEXICON,
  OLD_ENGLISH_PHRASES,
  OLD_ENGLISH_PRESETS,
  OLD_ENGLISH_SPECIAL_CHARS,
  OLD_ENGLISH_STATS,
  translateOldEnglish,
} from "@/lib/generators/oldEnglish";
import {
  OLD_NORSE_LEXICON,
  OLD_NORSE_PHRASES,
  OLD_NORSE_PRESETS,
  OLD_NORSE_SPECIAL_CHARS,
  OLD_NORSE_STATS,
  toYoungerFuthark,
  translateOldNorse,
} from "@/lib/generators/oldNorse";
import {
  CARD_THEMES,
  renderHistoricalCardDataUrl,
  type CardThemeId,
} from "@/lib/generators/historicalCard";

export type HistoricalVariant = "old-english" | "old-norse";
type Direction = "toHistorical" | "toEnglish";

const CATEGORIES: ("All" | LexiconCategory)[] = [
  "All",
  "Greetings",
  "Nature",
  "Battle & Myth",
  "People & Kin",
  "Verbs & Actions",
  "Everyday & Qualities",
];

const MAX_CHARS = 320;

const VARIANT_META: Record<
  HistoricalVariant,
  {
    langName: string;
    cardTitle: string;
    toolType: string;
    useEvent: string;
    downloadEvent: string;
    defaultInput: string;
    defaultThemes: [CardThemeId, CardThemeId];
    specialChars: readonly { char: string; label: string }[];
    presets: readonly { label: string; text: string; direction?: Direction }[];
    lexicon: LexiconEntry[];
    phrases: PhraseEntry[];
    stats: { lexiconEntries: number; searchableForms: number; phrases: number; reverseForms: number };
    downloadSlug: string;
  }
> = {
  "old-english": {
    langName: "Old English",
    cardTitle: "Old English (Anglo-Saxon)",
    toolType: "old_english_translator",
    useEvent: "old_english_translator_use",
    downloadEvent: "old_english_translator_download",
    defaultInput: "Hello, my friend! Good morning.",
    defaultThemes: ["vellum", "codex"],
    specialChars: OLD_ENGLISH_SPECIAL_CHARS,
    presets: OLD_ENGLISH_PRESETS,
    lexicon: OLD_ENGLISH_LEXICON,
    phrases: OLD_ENGLISH_PHRASES,
    stats: OLD_ENGLISH_STATS,
    downloadSlug: "old-english-card.png",
  },
  "old-norse": {
    langName: "Old Norse",
    cardTitle: "Old Norse (Viking Age)",
    toolType: "old_norse_translator",
    useEvent: "old_norse_translator_use",
    downloadEvent: "old_norse_translator_download",
    defaultInput: "Hello, my friend! Welcome to the hall.",
    defaultThemes: ["runestone", "saga"],
    specialChars: OLD_NORSE_SPECIAL_CHARS,
    presets: OLD_NORSE_PRESETS,
    lexicon: OLD_NORSE_LEXICON,
    phrases: OLD_NORSE_PHRASES,
    stats: OLD_NORSE_STATS,
    downloadSlug: "old-norse-card.png",
  },
};

const btnBase =
  "rounded-xl px-3.5 py-2 text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff] disabled:opacity-50 disabled:cursor-not-allowed";
const btnInactive = `${btnBase} bg-[#15172a] text-[#eef2ff] border-white/25 hover:border-[#00e5ff]`;
const btnActive = `${btnBase} bg-[#00e5ff] text-[#08080f] border-[#00e5ff] font-semibold`;

export default function HistoricalTranslator({ variant }: { variant: HistoricalVariant }) {
  const cfg = VARIANT_META[variant];
  const ev = useMemo(() => ({ tool_type: cfg.toolType, locale: "en" }), [cfg.toolType]);

  const [input, setInput] = useState(cfg.defaultInput);
  const [direction, setDirection] = useState<Direction>("toHistorical");
  const [showDiacritics, setShowDiacritics] = useState(true);
  const [showRunes, setShowRunes] = useState(variant === "old-norse");
  const [showPronunciation, setShowPronunciation] = useState(true);
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [themeId, setThemeId] = useState<CardThemeId>(cfg.defaultThemes[0]);
  const [status, setStatus] = useState("");
  const [charHint, setCharHint] = useState("");
  const [glossaryCategory, setGlossaryCategory] = useState<"All" | LexiconCategory>("All");
  const [glossaryQuery, setGlossaryQuery] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Restore shareable link parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("text");
    const dir = params.get("dir");
    const th = params.get("theme");
    if (q !== null) {
      const frame = requestAnimationFrame(() => {
        setInput(q.slice(0, MAX_CHARS));
        if (dir === "reverse") setDirection("toEnglish");
        else if (dir === "forward") setDirection("toHistorical");
        if (th && Object.hasOwn(CARD_THEMES, th)) setThemeId(th as CardThemeId);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const result = useMemo(() => {
    if (variant === "old-english") {
      return translateOldEnglish(input, direction, { showDiacritics });
    }
    return translateOldNorse(input, direction);
  }, [variant, input, direction, showDiacritics]);

  const runicText = useMemo(() => {
    if (variant !== "old-norse" || !showRunes) return "";
    const norseSource = direction === "toHistorical" ? result.output : input;
    return toYoungerFuthark(norseSource);
  }, [variant, showRunes, direction, result.output, input]);

  const filteredLexicon = useMemo(() => {
    const q = glossaryQuery.trim().toLowerCase();
    return cfg.lexicon
      .filter((entry) => {
        if (glossaryCategory !== "All" && entry.category !== glossaryCategory) return false;
        if (!q) return true;
        return (
          entry.en.toLowerCase().includes(q) ||
          entry.target.toLowerCase().includes(q) ||
          entry.pronunciation.toLowerCase().includes(q) ||
          (entry.enAliases ?? []).some((a) => a.toLowerCase().includes(q))
        );
      })
      .slice(0, 60);
  }, [cfg.lexicon, glossaryCategory, glossaryQuery]);

  const directionLabel =
    direction === "toHistorical"
      ? `Modern English → ${cfg.langName}`
      : `${cfg.langName} → Modern English`;

  function updateInput(next: string, source: string) {
    setStatus("");
    if (next.length > MAX_CHARS) {
      setInput(next.slice(0, MAX_CHARS));
      setStatus(`Trimmed to ${MAX_CHARS} characters for instant local lookup.`);
      return;
    }
    setInput(next);
    if (source !== "typing") {
      track(cfg.useEvent, { ...ev, content_source: source });
    }
  }

  function handleSwap() {
    const nextDir: Direction = direction === "toHistorical" ? "toEnglish" : "toHistorical";
    const swappedText = result.output.trim() ? result.output : input;
    setDirection(nextDir);
    updateInput(swappedText, "swap");
  }

  function insertChar(ch: string, label: string) {
    setCharHint(`${ch} — ${label}`);
    const el = textareaRef.current;
    const start = el?.selectionStart ?? input.length;
    const end = el?.selectionEnd ?? start;
    const next = (input.slice(0, start) + ch + input.slice(end)).slice(0, MAX_CHARS);
    updateInput(next, "char_bar");
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        const pos = Math.min(start + ch.length, next.length);
        el.setSelectionRange(pos, pos);
      }
    });
  }

  async function handleCopy(withPronunciation: boolean) {
    if (!result.output.trim()) return;
    const lines = [result.output];
    if (runicText) lines.push(runicText);
    if (withPronunciation && result.pronunciation) {
      lines.push(`Pronunciation: ${result.pronunciation}`);
    }
    const ok = await copyText(lines.join("\n"));
    setStatus(ok ? "Copied ✓" : "Copy unavailable — select the output text manually.");
    if (ok) track("copy_result", ev);
  }

  async function handleShareLink() {
    if (!input.trim()) return;
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set("text", input.trim());
    url.searchParams.set("dir", direction === "toEnglish" ? "reverse" : "forward");
    url.searchParams.set("theme", themeId);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${cfg.langName} translation`, url: url.href });
        track("share_result", { ...ev, content_source: "native" });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(url.href);
    setStatus(ok ? "Share link copied ✓" : url.href);
    if (ok) track("share_result", { ...ev, content_source: "link" });
  }

  function handleDownloadPng() {
    if (!result.output.trim()) return;
    try {
      const dataUrl = renderHistoricalCardDataUrl({
        title: cfg.cardTitle,
        directionLabel,
        source: input,
        translated: result.output,
        secondaryLine: runicText || undefined,
        pronunciation: showPronunciation ? result.pronunciation : undefined,
        themeId,
      });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = cfg.downloadSlug;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setStatus("PNG card downloaded ✓");
      track(cfg.downloadEvent, { ...ev, content_source: themeId });
    } catch {
      setStatus("Could not export PNG in this browser.");
    }
  }

  const activeTheme = CARD_THEMES[themeId];
  const unmatchedCount = result.totalWords - result.matchedWords;

  return (
    <section id="tool" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20 space-y-5">
      {/* Main Translator Workbench */}
      <div className="glass-card p-4 sm:p-6 space-y-4">
        {/* Direction Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Translation direction">
            <button
              type="button"
              className={direction === "toHistorical" ? btnActive : btnInactive}
              aria-pressed={direction === "toHistorical"}
              onClick={() => {
                setDirection("toHistorical");
                setStatus("");
              }}
            >
              English → {cfg.langName}
            </button>
            <button
              type="button"
              className={direction === "toEnglish" ? btnActive : btnInactive}
              aria-pressed={direction === "toEnglish"}
              onClick={() => {
                setDirection("toEnglish");
                setStatus("");
              }}
            >
              {cfg.langName} → English
            </button>
          </div>
          <button
            type="button"
            className={btnInactive}
            onClick={handleSwap}
            aria-label="Swap translation direction and text"
          >
            ⇄ Swap
          </button>
        </div>

        {/* Input Box */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
            <label htmlFor="historical-source-input" className="font-semibold text-[#eef2ff]">
              {direction === "toHistorical" ? "Modern English input" : `${cfg.langName} input`}
            </label>
            <span>
              {input.length}/{MAX_CHARS}
            </span>
          </div>
          <textarea
            id="historical-source-input"
            ref={textareaRef}
            rows={3}
            value={input}
            onChange={(e) => updateInput(e.target.value, "typing")}
            placeholder={
              direction === "toHistorical"
                ? "Type a greeting, sentence, or fantasy phrase…"
                : `Paste or type ${cfg.langName} text (with or without diacritics)…`
            }
            className="w-full rounded-xl p-3.5 text-base sm:text-lg bg-[#0d0f1d] text-[#eef2ff] placeholder:text-slate-400 border border-white/25 focus:border-[#00e5ff] focus:outline-none resize-y"
          />

          {/* Quick Presets + Clear */}
          <div className="flex flex-wrap items-center gap-1.5">
            {cfg.presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-[#181b30] text-slate-200 border border-white/20 hover:border-[#00e5ff] hover:text-[#eef2ff] cursor-pointer"
                onClick={() => {
                  setDirection(preset.direction ?? "toHistorical");
                  updateInput(preset.text, "preset");
                }}
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className="ml-auto rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-200 border border-white/20 hover:border-rose-400 hover:text-rose-200 cursor-pointer"
              onClick={() => updateInput("", "clear")}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Special Historical Character Bar */}
        <div className="rounded-xl bg-[#0d0f1d] border border-white/15 p-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#eef2ff]">
              Insert {cfg.langName} characters
            </span>
            <span className="text-slate-300 min-h-4" aria-live="polite">
              {charHint || "Tap any letter to insert at cursor"}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {cfg.specialChars.map(({ char, label }) => (
              <button
                key={char}
                type="button"
                title={label}
                aria-label={`Insert ${char} (${label})`}
                onMouseEnter={() => setCharHint(`${char} — ${label}`)}
                onFocus={() => setCharHint(`${char} — ${label}`)}
                onClick={() => insertChar(char, label)}
                className="min-w-9 h-9 rounded-lg bg-[#191d33] text-[#eef2ff] border border-white/25 hover:border-[#00e5ff] font-serif text-base font-semibold cursor-pointer"
              >
                {char}
              </button>
            ))}
          </div>
        </div>

        {/* Output Panel */}
        <div
          aria-live="polite"
          className="rounded-xl bg-[#0c1120] border border-[#00e5ff]/35 p-4 space-y-3 min-h-[136px]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#67e8f9]">
              {direction === "toHistorical" ? `${cfg.langName} translation` : "Modern English gloss"}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                unmatchedCount === 0
                  ? "bg-emerald-950/90 text-emerald-200 border-emerald-400/40"
                  : "bg-amber-950/90 text-amber-200 border-amber-400/40"
              }`}
            >
              {result.totalWords === 0
                ? "Ready"
                : `${result.matchedWords}/${result.totalWords} words matched (${result.coveragePct}%)`}
            </span>
          </div>

          {result.output.trim() ? (
            <>
              <p
                data-testid="translation-output"
                className="text-xl sm:text-2xl font-serif font-semibold text-[#eef2ff] leading-snug break-words"
              >
                {result.output}
              </p>

              {runicText && (
                <div className="rounded-lg bg-[#141b2d] border border-white/15 px-3 py-2">
                  <p className="text-xs font-semibold text-slate-300 mb-1">
                    Younger Futhark (16-rune Viking Age phonetic script)
                  </p>
                  <p
                    data-testid="runic-output"
                    className="text-lg sm:text-xl tracking-wider text-[#fcd34d] break-words"
                  >
                    {runicText}
                  </p>
                </div>
              )}

              {showPronunciation && result.pronunciation && (
                <p className="text-sm text-slate-200 break-words">
                  <span className="font-semibold text-[#67e8f9]">Pronunciation:</span>{" "}
                  <span className="italic">{result.pronunciation}</span>
                </p>
              )}

              {unmatchedCount > 0 && (
                <p className="text-xs text-amber-200 bg-amber-950/60 border border-amber-400/30 rounded-lg px-3 py-2">
                  {unmatchedCount} {unmatchedCount === 1 ? "word was" : "words were"} not in the{" "}
                  {cfg.stats.lexiconEntries}-entry local lexicon and stayed unchanged rather than
                  being guessed. Try simpler root words or inspect the breakdown below.
                </p>
              )}
            </>
          ) : (
            <p className="text-slate-300 text-sm">
              Type a word or sentence above to see the instant local {cfg.langName} translation.
            </p>
          )}
        </div>

        {/* Display Options */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-200">
          {variant === "old-english" && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showDiacritics}
                onChange={(e) => setShowDiacritics(e.target.checked)}
                className="h-4 w-4 accent-[#00e5ff]"
              />
              <span>Show vowel macrons &amp; palatal dots (ā, ċ, ġ)</span>
            </label>
          )}
          {variant === "old-norse" && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showRunes}
                onChange={(e) => setShowRunes(e.target.checked)}
                className="h-4 w-4 accent-[#00e5ff]"
              />
              <span>Show Younger Futhark runes</span>
            </label>
          )}
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showPronunciation}
              onChange={(e) => setShowPronunciation(e.target.checked)}
              className="h-4 w-4 accent-[#00e5ff]"
            />
            <span>Pronunciation hints</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showBreakdown}
              onChange={(e) => setShowBreakdown(e.target.checked)}
              className="h-4 w-4 accent-[#00e5ff]"
            />
            <span>Word-by-word breakdown</span>
          </label>
        </div>

        {/* Action Row */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={btnActive}
            disabled={!result.output.trim()}
            onClick={() => handleCopy(false)}
          >
            Copy translation
          </button>
          <button
            type="button"
            className={btnInactive}
            disabled={!result.output.trim()}
            onClick={() => handleCopy(true)}
          >
            Copy with pronunciation
          </button>
          <button
            type="button"
            className={btnInactive}
            disabled={!input.trim()}
            onClick={handleShareLink}
          >
            Share link
          </button>
        </div>

        <p role="status" className="text-xs text-slate-300 min-h-4 break-words">
          {status ||
            `100% browser-local (${cfg.stats.lexiconEntries} core words, ${cfg.stats.searchableForms} English keys, ${cfg.stats.phrases} set phrases) — zero AI API calls.`}
        </p>

        {/* Word-by-Word Breakdown */}
        {showBreakdown && result.tokens.length > 0 && (
          <div className="border-t border-white/15 pt-3 space-y-2">
            <h2 className="text-sm font-semibold text-[#eef2ff]">Word-by-word breakdown</h2>
            <div className="flex flex-wrap gap-2">
              {result.tokens.map((tok, idx) => (
                <div
                  key={`${tok.source}-${idx}`}
                  className={`rounded-lg px-2.5 py-1.5 text-xs border ${
                    tok.matched
                      ? "bg-[#121a2d] border-emerald-400/35 text-[#eef2ff]"
                      : "bg-[#241b12] border-amber-400/40 text-amber-100"
                  }`}
                >
                  <div className="font-semibold">
                    {tok.source} → <span className="font-serif">{tok.output}</span>
                  </div>
                  <div className="text-[11px] text-slate-300">
                    {tok.matched ? `${tok.pronunciation} · ${tok.note ?? tok.matchType}` : "Unmatched · kept as-is"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Shareable Manuscript / Runestone Card */}
      <div className="glass-card p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#eef2ff]">Shareable manuscript card</h2>
            <p className="text-xs text-slate-300">
              Preview your translation and export a crisp 1200×675 PNG locally in your browser.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Card theme">
            {cfg.defaultThemes.map((id) => (
              <button
                key={id}
                type="button"
                className={themeId === id ? btnActive : btnInactive}
                aria-pressed={themeId === id}
                onClick={() => setThemeId(id)}
              >
                {CARD_THEMES[id].label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="rounded-xl p-5 sm:p-6 border-2 transition-colors min-h-[168px] flex flex-col justify-between gap-3"
          style={{
            backgroundColor: activeTheme.bg,
            borderColor: activeTheme.border,
            color: activeTheme.ink,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
            <span style={{ color: activeTheme.accent }}>{cfg.cardTitle}</span>
            <span style={{ color: activeTheme.subInk }}>{directionLabel}</span>
          </div>
          <div className="space-y-2">
            <p className="text-lg sm:text-2xl font-serif font-bold leading-snug break-words">
              {result.output.trim() || "Your translated line appears here"}
            </p>
            {runicText && (
              <p
                className="text-base sm:text-lg font-semibold tracking-wider break-words"
                style={{ color: activeTheme.accent }}
              >
                {runicText}
              </p>
            )}
            {showPronunciation && result.pronunciation && (
              <p className="text-xs sm:text-sm italic break-words" style={{ color: activeTheme.subInk }}>
                Pronunciation: {result.pronunciation}
              </p>
            )}
          </div>
          <div
            className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t text-xs"
            style={{ borderColor: `${activeTheme.border}66`, color: activeTheme.subInk }}
          >
            <span className="break-words">Original: “{input.trim() || "—"}”</span>
            <span className="font-semibold" style={{ color: activeTheme.accent }}>
              randomtopics.app
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            className={btnActive}
            disabled={!result.output.trim()}
            onClick={handleDownloadPng}
          >
            Download PNG card
          </button>
          <span className="text-xs text-slate-300">Rendered on local Canvas · Nothing uploaded</span>
        </div>
      </div>

      {/* Interactive Bilingual Reference Table */}
      <div className="glass-card p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#eef2ff]">
              Interactive {cfg.langName}–English reference dictionary
            </h2>
            <p className="text-xs text-slate-300">
              Tap any row to test that word in the translator above. Showing up to 60 matches from{" "}
              {cfg.stats.lexiconEntries} core entries.
            </p>
          </div>
          <input
            type="search"
            value={glossaryQuery}
            onChange={(e) => setGlossaryQuery(e.target.value)}
            aria-label={`Search ${cfg.langName} dictionary`}
            placeholder="Filter words (e.g. wolf, sword, king)…"
            className="w-full sm:w-64 rounded-xl px-3 py-2 text-sm bg-[#0d0f1d] text-[#eef2ff] placeholder:text-slate-400 border border-white/25 focus:border-[#00e5ff] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dictionary category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={glossaryCategory === cat}
              onClick={() => setGlossaryCategory(cat)}
              className={
                glossaryCategory === cat
                  ? "rounded-lg px-2.5 py-1 text-xs font-semibold bg-[#00e5ff] text-[#08080f] cursor-pointer"
                  : "rounded-lg px-2.5 py-1 text-xs font-medium bg-[#171a2e] text-slate-200 border border-white/20 hover:border-[#00e5ff] cursor-pointer"
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto max-h-96 rounded-xl border border-white/15">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead className="sticky top-0 bg-[#121528] text-[#eef2ff]">
              <tr>
                <th scope="col" className="py-2.5 px-3">English</th>
                <th scope="col" className="py-2.5 px-3">{cfg.langName}</th>
                <th scope="col" className="py-2.5 px-3">Pronunciation</th>
                <th scope="col" className="py-2.5 px-3">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredLexicon.map((entry) => (
                <tr
                  key={`${entry.en}-${entry.target}`}
                  className="hover:bg-white/5 cursor-pointer"
                  onClick={() => {
                    setDirection("toHistorical");
                    updateInput(entry.en, "glossary");
                  }}
                >
                  <td className="py-2 px-3 font-medium text-[#eef2ff]">{entry.en}</td>
                  <td className="py-2 px-3 font-serif font-semibold text-[#67e8f9]">{entry.target}</td>
                  <td className="py-2 px-3 text-slate-200 italic">{entry.pronunciation}</td>
                  <td className="py-2 px-3 text-slate-300">{entry.pos}</td>
                </tr>
              ))}
              {filteredLexicon.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-4 px-3 text-center text-slate-300">
                    No matching entries found in the core lexicon.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
