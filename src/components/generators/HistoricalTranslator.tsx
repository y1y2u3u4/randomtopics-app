"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { dictionary } from "@/lib/oldTranslator/lexicon";
import type { Translation } from "@/lib/oldTranslator/model";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import type { LexiconCategory, LexiconEntry, PhraseEntry } from "@/lib/generators/historicalEngine";
import {
  OLD_ENGLISH_LEXICON,
  OLD_ENGLISH_PHRASES,
  OLD_ENGLISH_PRESETS,
  OLD_ENGLISH_SPECIAL_CHARS,
  OLD_ENGLISH_STATS,
  pronounceOldEnglishWord, stripOldEnglishDiacritics, translateOldEnglish,
} from "@/lib/generators/oldEnglish";
import {
  OLD_NORSE_LEXICON,
  OLD_NORSE_PHRASES,
  OLD_NORSE_PRESETS,
  OLD_NORSE_SPECIAL_CHARS,
  OLD_NORSE_STATS,
  toYoungerFuthark,
  pronounceOldNorseWord, translateOldNorse,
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

const MAX_CHARS = 200;

function example(variant: HistoricalVariant): Translation {
  const oe = variant === "old-english";
  const [subject, verb, noun] = oe ? ["Iċ", "eom", "cyning"] : ["Ek", "em", "konungr"];
  const rows = [
    [subject, subject.toLowerCase(), "pronoun", "nominative singular", "I"],
    [verb, oe ? "wesan" : "vera", "verb", "first person singular present", "am"],
    [noun, noun, "noun", "nominative singular masculine", "king"],
  ] as const;
  const lexicon = dictionary(VARIANT_META[variant].lexicon);
  return {
    sentence: [subject, verb, noun].join(" ") + ".",
    confidence: "high",
    words: rows.map(([surface, lemma, pos, form, gloss]) => ({
      surface, lemma, pos, form, gloss, ...lexicon.verify(lemma, pos, gloss),
    })),
  };
}

const VARIANT_META: Record<
  HistoricalVariant,
  {
    langName: string;
    cardTitle: string;
    toolType: string;
    useEvent: string;
    downloadEvent: string;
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
    defaultThemes: ["runestone", "saga"],
    specialChars: OLD_NORSE_SPECIAL_CHARS,
    presets: OLD_NORSE_PRESETS,
    lexicon: OLD_NORSE_LEXICON,
    phrases: OLD_NORSE_PHRASES,
    stats: OLD_NORSE_STATS,
    downloadSlug: "old-norse-card.png",
  },
};

const buttonStyle =
  "rounded-xl font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00e5ff] disabled:opacity-50 disabled:cursor-not-allowed";
const btnBase = `${buttonStyle} px-3.5 py-2 text-sm`;
const inactiveStyle = "bg-[#15172a] text-[#eef2ff] border-white/25 hover:border-[#00e5ff]";
const activeStyle = "bg-[#00e5ff] text-[#08080f] border-[#00e5ff] font-semibold";
const btnActive = `${btnBase} ${activeStyle}`;
const btnInactive = `${btnBase} ${inactiveStyle}`;
const directionButton = (active: boolean) =>
  `${buttonStyle} min-h-10 min-w-10 px-1 py-1 text-xs sm:px-2 sm:text-sm ${active ? activeStyle : inactiveStyle}`;

export default function HistoricalTranslator({ variant }: { variant: HistoricalVariant }) {
  const cfg = VARIANT_META[variant];
  const ev = useMemo(() => ({ tool_type: cfg.toolType, locale: "en" }), [cfg.toolType]);

  const [input, setInput] = useState("I am king.");
  const [sentence, setSentence] = useState<Translation | null>(() => example(variant));
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState("");
  const requestId = useRef(0);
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
    const params = new URLSearchParams(window.location.hash.startsWith("#text=") ? window.location.hash.slice(1) : window.location.search);
    const q = params.get("text");
    const dir = params.get("dir");
    const th = params.get("theme");
    if (q !== null) {
      const frame = requestAnimationFrame(() => {
        setSentence(null);
        setInput(q.slice(0, MAX_CHARS));
        if (dir === "reverse") setDirection("toEnglish");
        else if (dir === "forward") setDirection("toHistorical");
        if (th && Object.hasOwn(CARD_THEMES, th)) setThemeId(th as CardThemeId);
      });
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  const lookup = useMemo(() => {
    if (variant === "old-english") {
      return translateOldEnglish(input, direction, { showDiacritics });
    }
    return translateOldNorse(input, direction);
  }, [variant, input, direction, showDiacritics]);

  const pronounce = variant === "old-english" ? pronounceOldEnglishWord : pronounceOldNorseWord;
  const result = sentence ? {
    output: variant === "old-english" && !showDiacritics ? stripOldEnglishDiacritics(sentence.sentence) : sentence.sentence,
    pronunciation: sentence.words.map(w => pronounce(w.surface)).join(" "),
    matchedWords: sentence.words.filter(w => w.inLexicon).length,
    totalWords: sentence.words.length,
  } : lookup;

  function resetSentence() {
    requestId.current++;
    setLoading(false);
    setSentence(null);
    setReason("");
    setStatus("");
  }

  async function submit() {
    if (!input.trim() || direction === "toEnglish") return;
    const id = ++requestId.current;
    setLoading(true);
    setStatus("");
    setReason("");
    try {
      const response = await fetch("/api/old-translator", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: variant, text: input }),
        signal: AbortSignal.timeout(30000),
      });
      const data = await response.json();
      if (id !== requestId.current) return;
      if (response.ok && data.sentence && Array.isArray(data.words)) {
        setSentence(data);
        track("old_translator_success", { ...ev, language: variant, confidence: data.confidence, cached: data.cached });
        return;
      }
      const fallback = data.reason || "invalid_response";
      setSentence(null);
      setReason(fallback);
      track("old_translator_fallback", { ...ev, language: variant, reason: fallback });
    } catch {
      if (id !== requestId.current) return;
      setSentence(null);
      setReason("network");
      track("old_translator_fallback", { ...ev, language: variant, reason: "network" });
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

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
    resetSentence();
    if (next.length > MAX_CHARS) {
      setInput(next.slice(0, MAX_CHARS));
      setStatus(`Trimmed to ${MAX_CHARS} characters.`);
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
    url.hash = new URLSearchParams({ text: input.trim(), dir: direction === "toEnglish" ? "reverse" : "forward", theme: themeId }).toString();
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
        wordByWord: !sentence,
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

  return (
    <section id="tool" className="max-w-5xl mx-auto px-4 sm:px-6 scroll-mt-20 space-y-5">
      {/* Main Translator Workbench */}
      <div className="glass-card p-4 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:grid-rows-[max-content_1fr]">
          <div className="space-y-3 min-w-0">
            {/* Direction Controls */}
            <div className="grid grid-cols-[1fr_1fr_auto] gap-1" role="group" aria-label="Translation direction">
              <button
                type="button"
                className={directionButton(direction === "toHistorical")}
                aria-pressed={direction === "toHistorical"}
                onClick={() => {
                  setDirection("toHistorical");
                  resetSentence();
                }}
              >
                English → {cfg.langName}
              </button>
              <button
                type="button"
                className={directionButton(direction === "toEnglish")}
                aria-pressed={direction === "toEnglish"}
                onClick={() => {
                  setDirection("toEnglish");
                  resetSentence();
                }}
              >
                {cfg.langName} → English
              </button>
              <button
                type="button"
                className={directionButton(false)}
                onClick={handleSwap}
                aria-label="Swap translation direction and text"
              >
                <span aria-hidden="true" className="text-lg">⇄</span><span className="hidden sm:inline"> Swap</span>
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
                rows={2}
                maxLength={MAX_CHARS}
                onKeyDown={e => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    void submit();
                  }
                }}
                value={input}
                onChange={(e) => updateInput(e.target.value, "typing")}
                placeholder={
                  direction === "toHistorical"
                    ? "Type a greeting, sentence, or fantasy phrase…"
                    : `Paste or type ${cfg.langName} text (with or without diacritics)…`
                }
                className="w-full rounded-xl p-3.5 text-base sm:text-lg bg-[#0d0f1d] text-[#eef2ff] placeholder:text-slate-400 border border-white/25 focus:border-[#00e5ff] focus:outline-none resize-y"
              />

              {direction === "toHistorical" && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnActive} disabled={!input.trim() || loading}
                    onClick={submit}>{loading ? "Translating…" : "Translate"}</button>
                  <button type="button" className={btnInactive} onClick={resetSentence}>Word by word</button>
                </div>
              )}
            </div>
          </div>
          <div aria-live="polite" aria-busy={loading} className="lg:col-start-2 lg:row-start-1 lg:row-span-2 min-w-0 rounded-xl bg-[#0c1120] border border-[#00e5ff]/35 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#67e8f9]">
              {direction === "toEnglish" ? "Modern English gloss" : cfg.langName}
            </p>
            <p data-testid="translation-output" className="text-2xl font-serif font-semibold text-[#eef2ff] leading-snug break-words">
              {result.output || "Enter text to begin."}
            </p>
            {!sentence && <p className="text-sm text-amber-200">Word-by-word lookup, not a correct sentence.</p>}
            {reason && <p role="alert" className="text-sm text-amber-200">
              {reason === "daily_limit" || reason === "ip_limit"
                ? "Free sentence translations are used up for today. They reset at midnight UTC."
                : "Sentence translation is unavailable. You can still look up words below."}
            </p>}
            {result.output.trim() && <>
              <div className="flex flex-wrap gap-x-4 text-sm text-slate-200">
                <span>{result.matchedWords} of {result.totalWords} words found in our dictionary</span>
                {sentence && <span className={sentence.confidence === "low" ? "text-amber-200" : undefined}>Sentence confidence: {sentence.confidence[0].toUpperCase() + sentence.confidence.slice(1)}</span>}
              </div>
              {sentence?.confidence === "low" && <p className="text-sm text-amber-200">Low means at least one word or form could not be checked. Ask a specialist before using this sentence.</p>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btnActive} onClick={() => handleCopy(false)}>Copy translation</button>
                <button type="button" className={btnInactive} onClick={() => {
                  if (!window.speechSynthesis) return setStatus("Your browser cannot read aloud.");
                  window.speechSynthesis.cancel();
                  window.speechSynthesis.speak(new SpeechSynthesisUtterance(result.pronunciation || result.output));
                  setStatus("Approximate pronunciation using your device voice.");
                }}>Read aloud</button>
                <button type="button" className={btnInactive} onClick={handleDownloadPng}>Download PNG card</button>
                <button type="button" className={btnInactive} onClick={handleShareLink}>Share link</button>
              </div>
              <p role="status" className="text-xs text-slate-300 break-words">{status}</p>
              {sentence && showBreakdown && (
                <table className="block w-full table-fixed text-left text-xs [overflow-wrap:anywhere] sm:table">
                  <thead className="hidden sm:table-header-group">
                    <tr>{[cfg.langName, "English", "Lemma", "Part of speech", "Form"].map(label =>
                      <th key={label} scope="col" className="p-1">{label}</th>)}</tr>
                  </thead>
                  <tbody className="block sm:table-row-group">
                    {sentence.words.map((word, i) => (
                      <tr key={i} className="grid grid-cols-2 items-baseline gap-x-2 border-t border-white/15 py-2 align-top sm:table-row">
                        <td className="font-serif text-base sm:p-1">{word.surface}</td>
                        <td className="text-sm sm:p-1 sm:text-xs">{word.gloss}</td>
                        <td className="col-span-2 text-slate-300 sm:p-1">
                          {word.source ? (
                            <details className="inline-block max-w-full align-top sm:block">
                              <summary className="cursor-pointer underline decoration-dotted">{word.lemma}</summary>
                              {word.source.headword} ({word.source.meaning}) {word.source.note}
                            </details>
                          ) : word.lemma}
                          <span className="sm:hidden"> · {word.pos} · {word.form}</span>
                          {word.approximate && <span className="text-amber-200 sm:block"><span className="sm:hidden"> · </span>approximate</span>}
                        </td>
                        <td className="hidden p-1 sm:table-cell">{word.pos}</td>
                        <td className="hidden p-1 sm:table-cell">{word.form}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>}
            {/* Word-by-Word Breakdown */}
            {!sentence && showBreakdown && lookup.tokens.length > 0 && (
              <div className="border-t border-white/15 pt-3 space-y-2">
                <h2 className="text-sm font-semibold text-[#eef2ff]">Word-by-word breakdown</h2>
                <div className="flex flex-wrap gap-2">
                  {lookup.tokens.map((tok, idx) => (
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

            <button type="button" className={btnInactive} disabled={!result.output.trim()} onClick={() => handleCopy(true)}>Copy with pronunciation</button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 lg:col-start-1 lg:row-start-2 lg:self-start">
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
          <p className="text-xs">Have an expert check this before engraving or tattooing.</p>
          {!sentence && <p className="text-xs">Word-by-word, not a correct sentence</p>}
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
