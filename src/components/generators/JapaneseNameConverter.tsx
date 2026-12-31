"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { MAX_NAME_LENGTH, convertName, morae, toRomaji } from "@/lib/generators/japaneseConverter";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderJapaneseWafuCardBlob } from "@/lib/toy/shareCard";

type Order = "western" | "jp";

interface SavedJapaneseName {
  id: string;
  englishName: string;
  order: Order;
  katakana: string;
  romaji: string;
  kanji: string;
}

const TOOL = "japanese_name_converter";
const PATH = "/japanese-name-converter";
const EV = { tool_type: TOOL, locale: "en" };
const DEFAULT_NAME = "Emily Johnson";
const SAMPLES = ["Emily Johnson", "Michael", "Olivia Smith", "Liam", "Sophia Brown", "Daniel"];
const FAV_STORAGE_KEY = "rt_jp_converter_favs_v1";

// SSR-safe localStorage favorites store (0 CLS, 0 hydration mismatch)
const EMPTY_FAVS: SavedJapaneseName[] = [];
const favListeners = new Set<() => void>();
let cachedFavRaw: string | null = null;
let cachedFavList: SavedJapaneseName[] = EMPTY_FAVS;

function getSavedNames(): SavedJapaneseName[] {
  if (typeof window === "undefined") return EMPTY_FAVS;
  try {
    const raw = window.localStorage.getItem(FAV_STORAGE_KEY) ?? "";
    if (raw === cachedFavRaw) return cachedFavList;
    cachedFavRaw = raw;
    const parsed = raw ? JSON.parse(raw) : [];
    cachedFavList = Array.isArray(parsed)
      ? parsed
          .filter(
            (x): x is SavedJapaneseName =>
              Boolean(x) &&
              typeof x.id === "string" &&
              typeof x.englishName === "string" &&
              typeof x.katakana === "string" &&
              typeof x.romaji === "string",
          )
          .slice(0, 16)
      : EMPTY_FAVS;
    return cachedFavList;
  } catch {
    return EMPTY_FAVS;
  }
}

const getServerSavedNames = () => EMPTY_FAVS;

function subscribeSavedNames(cb: () => void) {
  favListeners.add(cb);
  return () => {
    favListeners.delete(cb);
  };
}

function writeSavedNames(next: SavedJapaneseName[]) {
  const deduped = next.slice(0, 16);
  const raw = JSON.stringify(deduped);
  cachedFavRaw = raw;
  cachedFavList = deduped;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(FAV_STORAGE_KEY, raw);
    } catch {
      /* storage blocked */
    }
  }
  favListeners.forEach((fn) => fn());
}

export default function JapaneseNameConverter() {
  const shared = useBrowserSnapshot(() => new URLSearchParams(location.search).get("name"));
  const canSpeak = useBrowserSnapshot(() => "speechSynthesis" in window);
  const savedNames = useSyncExternalStore(subscribeSavedNames, getSavedNames, getServerSavedNames);

  const [editedName, setName] = useState<string>();
  const name = editedName ?? (shared ? shared.slice(0, MAX_NAME_LENGTH) : DEFAULT_NAME);
  const [order, setOrder] = useState<Order>("western");
  const [kanjiChoice, setKanjiChoice] = useState<Record<string, number>>({});
  const [flipTick, setFlipTick] = useState(0);
  const [flash, setFlash] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");

  // Shared links carry ?name=…; track once on client
  useEffect(() => {
    if (shared) track("japanese_name_converter_use", { ...EV, content_source: "shared_link" });
  }, [shared]);

  const res = useMemo(() => convertName(name, order), [name, order]);
  const resultKey = res?.katakana ?? "";

  useEffect(() => {
    if (!resultKey) return;
    const t = window.setTimeout(() => track("generate_success", { ...EV, result_count: 1 }), 900);
    return () => window.clearTimeout(t);
  }, [resultKey]);

  const selectedKanjiSummary = useMemo(() => {
    if (!res) return { kanjiString: "", chars: [] as { kanji: string; reading: string; meaning: string }[] };
    const wordStrings: string[] = [];
    const chars: { kanji: string; reading: string; meaning: string }[] = [];
    res.parts.forEach((p, pi) => {
      const pickKey = `${p.input.toLowerCase()}-${pi}`;
      const chosenIdx = kanjiChoice[pickKey] ?? 0;
      const option = p.kanji[chosenIdx] ?? p.kanji[0] ?? [];
      if (option.length) {
        wordStrings.push(option.map((k) => k.kanji).join(""));
        chars.push(...option);
      }
    });
    return { kanjiString: wordStrings.join("・"), chars };
  }, [res, kanjiChoice]);

  const currentFavId = res ? `${name.trim().toLowerCase()}|${order}|${selectedKanjiSummary.kanjiString}` : "";
  const isCurrentSaved = Boolean(currentFavId) && savedNames.some((s) => s.id === currentFavId);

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

  const share = async () => {
    if (!res) return;
    playToyClick();
    const url = `${location.origin}${location.pathname}?name=${encodeURIComponent(name.trim())}`;
    const text = `My name in Japanese: ${res.katakana} (${res.romaji})`;
    track("japanese_name_converter_use", { ...EV, content_source: "share" });
    if (navigator.share) {
      try {
        await navigator.share({ title: "My name in Japanese", text, url });
        return;
      } catch {
        /* fall back to copy */
      }
    }
    if (await copyText(`${text} ${url}`)) flashFor("share");
  };

  const speak = () => {
    if (!res || !canSpeak) return;
    playToyClick();
    const u = new SpeechSynthesisUtterance(res.katakana.replace(/・/g, " "));
    u.lang = "ja-JP";
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    track("japanese_name_converter_use", { ...EV, content_source: "listen" });
  };

  const toggleSaveFavorite = () => {
    if (!res) return;
    playToyFlip();
    if (isCurrentSaved) {
      writeSavedNames(savedNames.filter((s) => s.id !== currentFavId));
    } else {
      const entry: SavedJapaneseName = {
        id: currentFavId,
        englishName: name.trim(),
        order,
        katakana: res.katakana,
        romaji: res.romaji,
        kanji: selectedKanjiSummary.kanjiString,
      };
      writeSavedNames([entry, ...savedNames.filter((s) => s.id !== currentFavId)]);
      playToyWin();
      launchToyConfetti({
        originX: 0.5,
        originY: 0.36,
        count: 26,
        colors: ["#e11d48", "#f5e6c8", "#00e5ff", "#ffe234"],
      });
    }
  };

  const exportWafuCard = async () => {
    if (!res || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderJapaneseWafuCardBlob({
        englishName: name.trim() || DEFAULT_NAME,
        katakana: res.katakana,
        romaji: res.romaji,
        hiragana: res.hiragana,
        orderLabel: order === "jp" ? "Family Name First" : "Given Name First",
        kanjiString: selectedKanjiSummary.kanjiString,
        kanjiChars: selectedKanjiSummary.chars,
      });
      const slug =
        (name.trim() || "japanese-name").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "wafu";
      const out = await exportToyCardBlob(
        blob,
        `${slug}-wafu-card-1080x1350.png`,
        `${name.trim()} in Japanese: ${res.katakana} (${res.romaji})`,
      );
      if (out.status === "native" || out.status === "downloaded" || out.status === "copied_and_downloaded") {
        setCardMsg("1080×1350 Wafu PNG saved ✓");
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

  const totalMorae = res ? res.parts.reduce((sum, p) => sum + morae(p.katakana).length, 0) : 0;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20" data-jp-converter-studio="true">
      <div className="glass-card p-4 sm:p-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/45 bg-rose-500/15 px-3 py-1 text-xs font-bold tracking-wide text-[#ffe4e6]">
            <span aria-hidden="true">⛩️</span>
            <span>Wafu Name Studio · Katakana, Romaji &amp; Kanji</span>
          </span>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        {/* Name input + Clear */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
          <label className="block flex-1">
            <span className={label}>Your English name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, MAX_NAME_LENGTH))}
              placeholder="e.g. Emily Johnson"
              className={field}
              autoComplete="off"
              spellCheck={false}
              data-converter-input
            />
          </label>
          <button
            type="button"
            onClick={() => {
              playToyClick();
              setName("");
            }}
            className={`${ghost} sm:mb-0.5 shrink-0`}
          >
            Clear
          </button>
        </div>

        {/* Quick sample chips */}
        <div className="flex flex-wrap gap-2 mt-3">
          {SAMPLES.map((s) => (
            <button
              key={s}
              type="button"
              className={tab(name.trim().toLowerCase() === s.toLowerCase())}
              onClick={() => {
                playToyFlip();
                setName(s);
                setFlipTick((t) => t + 1);
                track("japanese_name_converter_use", { ...EV, content_source: "sample" });
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Order toggle */}
        <div className="flex flex-wrap items-center gap-2 mt-4" role="group" aria-label="Name order">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#b4bfd8] mr-1">Order</span>
          <button
            type="button"
            className={tab(order === "western")}
            aria-pressed={order === "western"}
            onClick={() => {
              playToyFlip();
              setOrder("western");
              setFlipTick((t) => t + 1);
            }}
          >
            Given name first
          </button>
          <button
            type="button"
            className={tab(order === "jp")}
            aria-pressed={order === "jp"}
            onClick={() => {
              playToyFlip();
              setOrder("jp");
              setFlipTick((t) => t + 1);
            }}
          >
            Family name first (Japanese style)
          </button>
        </div>

        {/* Side-by-side Katakana / Romaji / Kanji Meaning Comparison Stage */}
        <div
          key={flipTick > 0 ? `wafu-${flipTick}` : "wafu-init"}
          className={`rounded-2xl border border-rose-400/35 bg-black/35 p-5 mt-4 min-h-[196px] flex flex-col justify-center ${
            flipTick > 0 ? "toy-card-flip" : ""
          }`}
          aria-live="polite"
          data-jp-comparison="true"
        >
          {res ? (
            <>
              <div className="text-center pb-4 border-b border-white/10">
                <p className="text-xs font-bold uppercase tracking-widest text-rose-300 mb-1">
                  Katakana · カタカナ
                </p>
                <p
                  className="text-4xl sm:text-5xl font-extrabold break-words text-[var(--text-primary)]"
                  lang="ja"
                  data-katakana-result
                >
                  {res.katakana}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-left">
                <div className="rounded-xl border border-white/12 bg-white/[0.04] p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
                    Romaji Pronunciation
                  </p>
                  <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5 break-words">
                    {res.romaji}
                  </p>
                  <p className="text-xs text-[#b4bfd8] mt-1">
                    {totalMorae} Japanese {totalMorae === 1 ? "mora" : "morae"}
                  </p>
                </div>
                <div className="rounded-xl border border-white/12 bg-white/[0.04] p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#f5e6c8]">
                    Hiragana · ひらがな
                  </p>
                  <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5 break-words" lang="ja">
                    {res.hiragana}
                  </p>
                  <p className="text-xs text-[#b4bfd8] mt-1">Soft native script</p>
                </div>
                <div className="rounded-xl border border-rose-400/35 bg-rose-500/10 p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-200">
                    Selected Kanji &amp; Meaning
                  </p>
                  <p className="text-xl font-extrabold text-[var(--text-primary)] mt-0.5 break-words" lang="ja">
                    {selectedKanjiSummary.kanjiString || "—"}
                  </p>
                  <p className="text-xs text-[#f5e6c8] mt-1 line-clamp-2">
                    {selectedKanjiSummary.chars
                      .slice(0, 4)
                      .map((c) => `${c.kanji} ${c.meaning}`)
                      .join(" · ") || "Pick an ateji below"}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-center text-[#b4bfd8]">
              Type a name and the katakana, romaji, hiragana and kanji meanings appear here.
            </p>
          )}
        </div>

        {/* Stable Action Grid (0 CLS on 1280px & 390px) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mt-4">
          <button
            type="button"
            className="btn-generate toy-press !py-2.5 !px-3 !text-xs sm:!text-sm col-span-2 lg:col-span-2"
            disabled={!res}
            onClick={() => res && void doCopy(res.katakana, "kata")}
          >
            {flash === "kata" ? "Copied ✓" : "📋 Copy katakana"}
          </button>
          <button
            type="button"
            disabled={!res || cardBusy}
            data-toy-share-card={TOOL}
            onClick={() => void exportWafuCard()}
            className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-rose-400/60 bg-rose-500/20 px-3 py-2 text-xs sm:text-sm font-bold text-[#ffe4e6] hover:bg-rose-500/30 disabled:opacity-45 transition-colors col-span-2 lg:col-span-2"
          >
            <span aria-hidden="true">🎴</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save Wafu PNG"}</span>
          </button>
          <button
            type="button"
            disabled={!res}
            aria-pressed={isCurrentSaved}
            data-jp-save-favorite="true"
            onClick={toggleSaveFavorite}
            className={`toy-press min-h-11 rounded-xl border px-2.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
              isCurrentSaved
                ? "border-[var(--neon-yellow)]/75 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                : "border-white/20 text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)]"
            }`}
          >
            {isCurrentSaved ? "★ Saved" : "☆ Save"}
          </button>
          <button
            type="button"
            disabled={!res || !canSpeak}
            onClick={speak}
            className="toy-press min-h-11 rounded-xl border border-white/20 px-2.5 py-2 text-xs sm:text-sm font-semibold text-[#cbd5e1] hover:border-[var(--neon-cyan)]/60 hover:text-[var(--text-primary)] disabled:opacity-45 transition-colors"
          >
            🔊 Listen
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
          <button
            type="button"
            className={ghost}
            disabled={!res}
            onClick={() =>
              res &&
              void doCopy(
                `${res.katakana}\n${res.romaji}\n${res.hiragana}${selectedKanjiSummary.kanjiString ? `\n${selectedKanjiSummary.kanjiString}` : ""}`,
                "all",
              )
            }
          >
            {flash === "all" ? "All copied ✓" : "Copy all spellings"}
          </button>
          <button type="button" className={ghost} disabled={!res} onClick={() => void share()}>
            {flash === "share" ? "Link copied ✓" : "🔗 Share link"}
          </button>
        </div>

        {/* Reserved Saved Wafu Transliterations Tray (fixed height -> 0 CLS) */}
        <div
          className="mt-4 h-[112px] overflow-y-auto rounded-xl border border-white/15 bg-white/[0.025] p-3.5"
          style={{ contain: "layout paint" }}
          data-jp-favorites="true"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--neon-yellow)]">
              ★ Saved Japanese Names ({savedNames.length})
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!savedNames.length}
                onClick={() =>
                  void doCopy(
                    savedNames
                      .map((s) => `${s.englishName} → ${s.katakana} (${s.romaji})${s.kanji ? ` · ${s.kanji}` : ""}`)
                      .join("\n"),
                    "saved",
                  )
                }
                className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-[var(--neon-yellow)]/60 disabled:opacity-45"
              >
                {flash === "saved" ? "Saved copied ✓" : "📋 Copy saved"}
              </button>
              <button
                type="button"
                disabled={!savedNames.length}
                onClick={() => {
                  playToyClick();
                  writeSavedNames([]);
                }}
                className="toy-press rounded-lg border border-white/20 px-2.5 py-1 text-xs font-semibold text-[#cbd5e1] hover:border-white/35 disabled:opacity-45"
              >
                Clear
              </button>
            </div>
          </div>
          {savedNames.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {savedNames.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/12 px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      playToyFlip();
                      setName(item.englishName);
                      setOrder(item.order);
                      setFlipTick((t) => t + 1);
                    }}
                    className="hover:text-[var(--neon-cyan)]"
                  >
                    {item.englishName} → <span lang="ja">{item.katakana}</span>
                    {item.kanji ? <span className="text-[#f5e6c8] ml-1" lang="ja">({item.kanji})</span> : null}
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.englishName} from saved names`}
                    onClick={() => {
                      playToyClick();
                      writeSavedNames(savedNames.filter((x) => x.id !== item.id));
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
              Pick your favorite kanji spelling below, tap ☆ Save to collect favorite transliterations, or download a 1080×1350 Wafu Name Card PNG.
            </p>
          )}
        </div>

        {/* Syllable & Interactive Ateji Kanji Selector Breakdown */}
        {res && (
          <div className="mt-6 space-y-5" data-converter-parts>
            {res.parts.map((p, pi) => {
              const pickKey = `${p.input.toLowerCase()}-${pi}`;
              const chosenIdx = kanjiChoice[pickKey] ?? 0;
              return (
                <div key={`${p.input}-${pi}`} className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-bold text-[var(--text-primary)]">
                      <span className="capitalize">{p.input.toLowerCase()}</span> → <span lang="ja">{p.katakana}</span>{" "}
                      <span className="text-[var(--neon-cyan)] text-sm font-semibold">{p.romaji}</span>
                    </h3>
                    <span className="text-xs font-semibold text-[#b4bfd8]">
                      {p.source === "dictionary" ? "Standard spelling" : "Spelled by sound"}
                    </span>
                  </div>
                  <ul className="flex flex-wrap gap-1.5 mt-3" aria-label="Syllables">
                    {morae(p.katakana).map((m, mi) => (
                      <li key={mi} className="px-2.5 py-1.5 rounded-lg bg-white/[0.07] text-center leading-tight">
                        <span className="block text-lg text-[var(--text-primary)]" lang="ja">{m}</span>
                        <span className="block text-[11px] font-semibold text-[#cbd5e1]">
                          {m === "ッ" ? "pause" : m === "ー" ? "long" : toRomaji(m) || "·"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {p.kanji.length > 0 && (
                    <div className="mt-4">
                      <p className={label}>Kanji spellings (ateji — tap one to feature on your Wafu Card)</p>
                      <ol className="grid gap-2.5 sm:grid-cols-3">
                        {p.kanji.map((option, oi) => {
                          const text = option.map((k) => k.kanji).join("");
                          const isSelected = oi === chosenIdx;
                          return (
                            <li
                              key={oi}
                              className={`rounded-xl border p-3 transition-colors ${
                                isSelected
                                  ? "border-rose-400/75 bg-rose-500/14"
                                  : "border-white/15 bg-white/[0.025] hover:border-white/30"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  aria-pressed={isSelected}
                                  data-kanji-pick={`${pi}-${oi}`}
                                  onClick={() => {
                                    playToyFlip();
                                    setKanjiChoice((prev) => ({ ...prev, [pickKey]: oi }));
                                    setFlipTick((t) => t + 1);
                                  }}
                                  className="toy-press text-left flex items-center gap-2"
                                >
                                  <span className="text-3xl font-bold text-[var(--text-primary)]" lang="ja">
                                    {text}
                                  </span>
                                  {isSelected && (
                                    <span className="rounded-full bg-rose-500/30 border border-rose-300/60 px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#ffe4e6]">
                                      Active
                                    </span>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  className="toy-press text-xs font-semibold text-[#cbd5e1] hover:text-[var(--neon-cyan)]"
                                  onClick={() => void doCopy(text, `k${pi}-${oi}`)}
                                  aria-label={`Copy ${text}`}
                                >
                                  {flash === `k${pi}-${oi}` ? "✓" : "Copy"}
                                </button>
                              </div>
                              <ul className="mt-2 space-y-0.5 text-sm text-[#cbd5e1]">
                                {option.map((k, ki) => (
                                  <li key={ki}>
                                    <strong lang="ja" className="text-[var(--text-primary)]">{k.kanji}</strong>{" "}
                                    <span className="text-[var(--neon-cyan)] font-semibold">{k.reading}</span> — {k.meaning}
                                  </li>
                                ))}
                              </ul>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {!res && (
          <p className="text-sm text-center text-[#b4bfd8] mt-4">
            Works for first names, surnames and full names (up to 4 words). Everything runs in your browser — nothing is uploaded.
          </p>
        )}
      </div>

      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · More Japanese & Name Tools"
        locale="en"
      />
    </section>
  );
}
