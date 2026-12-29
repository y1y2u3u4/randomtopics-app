"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { CROSSWORD_THEMES } from "@/data/crosswordThemes";
import {
  buildWordSearch, cellsOf, cleanWords, decodeSearch, encodeSearch, lineCells, listInches, matchSelection, parseEntries, printCell,
  MAX_SIZE, MAX_WORDS, MIN_SIZE, MIN_WORDS, TITLE_MAX, type Entry, type Level, type Options, type Placed, type SharedSearch, type Shape, type WordSearch,
} from "@/lib/generators/wordSearch";

const DRAFT_KEY = "rt:wordsearch:draft";
const EV = { tool_type: "word_search" };
const toText = (entries: Entry[]) => entries.map((e) => (e.clue ? `${e.word}: ${e.clue}` : e.word)).join("\n");
const wordsOnly = (entries: Entry[]) => entries.map((e) => e.word).join("\n");
const newSeed = () => Math.floor(Math.random() * 1e9);
/** Only ever called from event handlers. */
const clock = () => Date.now();
const DEFAULT_OPTS: Options = { level: "medium", shape: "square", size: null };
const LEVEL_LABEL: Record<Level, string> = { easy: "Easy · → ↓", medium: "Medium · + diagonal", hard: "Hard · + backwards" };
const SHAPE_LABEL: Record<Shape, string> = { square: "⬛ Square", circle: "⚪ Circle", heart: "❤️ Heart" };
const SIZES = [null, 10, 12, 15, 18, 20] as const;
const HUES = [190, 280, 330, 40, 140, 10, 220, 90, 300, 160];
const readDraft = (): { title: string; text: string; opts: Options } | null => {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (!d || typeof d.title !== "string" || typeof d.text !== "string") return null;
    const o = d.opts ?? {};
    const opts: Options = {
      level: ["easy", "medium", "hard"].includes(o.level) ? o.level : DEFAULT_OPTS.level,
      shape: ["square", "circle", "heart"].includes(o.shape) ? o.shape : DEFAULT_OPTS.shape,
      size: Number.isInteger(o.size) && o.size >= MIN_SIZE && o.size <= MAX_SIZE ? o.size : null,
    };
    return { title: d.title, text: d.text, opts };
  } catch { return null; }
};

type Built = WordSearch & { answer: (string | null)[][] };
const keyOf = (r: number, c: number) => `${r},${c}`;
function wordColors(ws: Built) {
  const m = new Map<string, number>();
  ws.placed.forEach((p, i) => { for (const [r, c] of cellsOf(p)) if (!m.has(keyOf(r, c))) m.set(keyOf(r, c), HUES[i % HUES.length]); });
  return m;
}

/** Preview / printed grid. `answers` highlights the hidden words. */
function Grid({ ws, answers, print = false, cellIn = 0.4, large = false }: { ws: Built; answers: boolean; print?: boolean; cellIn?: number; large?: boolean }) {
  const colors = useMemo(() => wordColors(ws), [ws]);
  return (
    <div
      className={print ? "ws-grid" : "mx-auto grid w-full select-none"}
      style={print
        ? { display: "grid", gridTemplateColumns: `repeat(${ws.size}, ${cellIn}in)`, gridAutoRows: `${cellIn}in`, justifyContent: "center" }
        : { gridTemplateColumns: `repeat(${ws.size}, minmax(0, 1fr))`, maxWidth: `${Math.min(ws.size * 34, 560)}px` }}
      data-testid={print ? undefined : "ws-grid"}
    >
      {ws.grid.flatMap((row, r) => row.map((ch, c) => {
        if (!ch) return <span key={keyOf(r, c)} aria-hidden />;
        const hue = answers ? colors.get(keyOf(r, c)) : undefined;
        if (print) {
          return <span key={keyOf(r, c)} className={`ws-cell${answers && hue === undefined ? " ws-dim" : ""}${hue !== undefined ? " ws-hit" : ""}`} style={{ fontSize: `${cellIn * (large ? 0.66 : 0.58)}in` }}>{ch}</span>;
        }
        return (
          <span key={keyOf(r, c)} className="flex aspect-square items-center justify-center rounded-md font-mono font-bold text-[clamp(10px,3.4vw,19px)]" style={hue !== undefined ? { background: `hsl(${hue} 85% 60% / .35)` } : answers ? { opacity: 0.35 } : undefined}>{ch}</span>
        );
      }))}
    </div>
  );
}

function WordList({ ws, hints, found }: { ws: Built; hints: boolean; found?: Set<string> }) {
  const list = [...ws.placed].sort((a, b) => (hints ? 0 : a.word.localeCompare(b.word)));
  return (
    <ul className={`grid gap-x-4 gap-y-1 text-sm ${hints ? "sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`} data-testid="ws-words">
      {list.map((p) => {
        const done = found?.has(p.word);
        return <li key={p.word} className={done ? "text-[var(--text-muted)] line-through" : "text-[var(--text-secondary)]"}>{hints && p.hint ? <>{p.hint} <span className="text-[var(--text-muted)]">({p.word.length})</span></> : p.word}</li>;
      })}
    </ul>
  );
}

/** A friend opened a share link: find the words by tapping the first and last letter (or dragging). */
function Solver({ puzzle, ws, onMakeOwn }: { puzzle: SharedSearch; ws: Built; onMakeOwn: () => void }) {
  const [found, setFound] = useState<Placed[]>([]);
  const [start, setStart] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [doneIn, setDoneIn] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const dragging = useRef(false);
  const hints = ws.placed.some((p) => p.hint);
  const foundSet = useMemo(() => new Set(found.map((p) => p.word)), [found]);
  const colorOf = useMemo(() => {
    const m = new Map<string, number>();
    found.forEach((p, i) => { for (const [r, c] of cellsOf(p)) m.set(keyOf(r, c), HUES[i % HUES.length]); });
    return m;
  }, [found]);
  const preview = useMemo(() => new Set((start && hover ? lineCells(start, hover) ?? [start] : start ? [start] : []).map(([r, c]) => keyOf(r, c))), [start, hover]);

  const finish = (a: [number, number], b: [number, number]) => {
    setStart(null); setHover(null);
    if (a[0] === b[0] && a[1] === b[1]) return;
    const p = matchSelection(ws, a, b);
    if (!p) { setNote("Not a word. Tap its first letter, then its last."); return; }
    if (foundSet.has(p.word)) { setNote(`Already found ${p.word}.`); return; }
    const next = [...found, p];
    setFound(next); setNote(`Found ${p.word}!`);
    if (next.length === ws.placed.length) {
      const secs = Math.max(1, Math.round((clock() - (startedAt ?? clock())) / 1000));
      setDoneIn(secs);
      track("word_search_solved", { ...EV, word_count: ws.placed.length, seconds: secs });
    }
  };
  const cellAt = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    const v = el?.dataset.cell?.split(",").map(Number);
    return v && v.length === 2 ? ([v[0], v[1]] as [number, number]) : null;
  };
  const down = (e: React.PointerEvent) => {
    const at = cellAt(e);
    if (!at || doneIn !== null) return;
    if (startedAt === null) setStartedAt(clock());
    if (start) { finish(start, at); return; }
    setStart(at); setHover(at); dragging.current = true; setNote("");
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  };
  const move = (e: React.PointerEvent) => { if (!dragging.current || !start) return; const at = cellAt(e); if (at) setHover(at); };
  const up = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    const at = cellAt(e);
    if (start && at && (at[0] !== start[0] || at[1] !== start[1])) finish(start, at); // dragged: done. Tapped: wait for the 2nd tap.
  };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="glass-card mb-6 p-4 sm:p-7" data-testid="ws-solver">
      <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)]">Someone made you a word search</p>
      <h2 className="mt-1 text-2xl font-extrabold">{puzzle.title || "Word Search"}</h2>
      <p className="mt-1 text-sm text-[var(--text-secondary)]">Tap the first letter of a word, then its last letter. Or drag across it. {found.length}/{ws.placed.length} found.</p>
      <div
        className="mx-auto mt-4 grid w-full touch-none select-none"
        style={{ gridTemplateColumns: `repeat(${ws.size}, minmax(0, 1fr))`, maxWidth: `${Math.min(ws.size * 36, 580)}px` }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up}
      >
        {ws.grid.flatMap((row, r) => row.map((ch, c) => {
          if (!ch) return <span key={keyOf(r, c)} aria-hidden />;
          const hue = colorOf.get(keyOf(r, c)), sel = preview.has(keyOf(r, c));
          return (
            <span key={keyOf(r, c)} data-cell={`${r},${c}`} className={`flex aspect-square cursor-pointer items-center justify-center rounded-md font-mono font-bold text-[clamp(11px,3.6vw,20px)] ${sel ? "ring-2 ring-[var(--neon-cyan)]" : ""}`} style={sel ? { background: "rgba(0,229,255,.25)" } : hue !== undefined ? { background: `hsl(${hue} 85% 60% / .4)` } : undefined}>{ch}</span>
          );
        }))}
      </div>
      <p className="mt-2 min-h-5 text-center text-sm text-[var(--neon-cyan)]" role="status">{doneIn !== null ? `🎉 All ${ws.placed.length} words in ${fmt(doneIn)}!` : note}</p>
      <div className="mt-3"><WordList ws={ws} hints={hints} found={foundSet} /></div>
      <button type="button" onClick={onMakeOwn} className="mt-5 min-h-12 w-full rounded-xl border border-white/20 px-4 font-semibold sm:w-auto">✏️ Make your own word search</button>
    </div>
  );
}

export default function WordSearchMaker({ defaultThemeId }: { defaultThemeId: string }) {
  const first = useMemo(() => CROSSWORD_THEMES.find((t) => t.id === defaultThemeId) ?? CROSSWORD_THEMES[0], [defaultThemeId]);
  const [title, setTitle] = useState(first.title.replace("Crossword", "Word Search"));
  const [text, setText] = useState(wordsOnly(first.entries));
  const [themeId, setThemeId] = useState<string | null>(first.id);
  const [opts, setOpts] = useState<Options>(DEFAULT_OPTS);
  const [seed, setSeed] = useState(1);
  const [made, setMade] = useState<{ title: string; entries: Entry[]; seed: number; opts: Options } | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [answerKey, setAnswerKey] = useState(true);
  const [large, setLarge] = useState(false);
  const [useHints, setUseHints] = useState(false);
  const [shared, setShared] = useState<SharedSearch | null>(null);
  const [flash, setFlash] = useState("");
  const [mounted, setMounted] = useState(false);
  const makerRef = useRef<HTMLDivElement>(null);

  const count = useMemo(() => cleanWords(parseEntries(text)).length, [text]);
  const rawCount = useMemo(() => parseEntries(text).length, [text]);
  const ws = useMemo(() => (made ? buildWordSearch(made.entries, made.seed, made.opts) : null), [made]);
  const sharedWs = useMemo(() => (shared ? buildWordSearch(shared.entries, shared.seed, shared.opts) : null), [shared]);
  const hasHints = Boolean(ws?.placed.some((p) => p.hint));
  const hintsOn = useHints && hasHints;

  const generate = useCallback((nextTitle: string, nextText: string, nextSeed: number, nextOpts: Options, how: string) => {
    const entries = cleanWords(parseEntries(nextText));
    if (entries.length < MIN_WORDS) return;
    setMade({ title: nextTitle.trim().slice(0, TITLE_MAX), entries, seed: nextSeed, opts: nextOpts });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ title: nextTitle, text: nextText, opts: nextOpts })); } catch { /* private mode */ }
    track(how === "shuffle" ? "word_search_shuffle" : "word_search_generate", { ...EV, word_count: entries.length, source: how, level: nextOpts.level, shape: nextOpts.shape });
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the share link and saved draft, plus portal mount, after hydration */
  useEffect(() => {
    setMounted(true);
    const hash = window.location.hash.startsWith("#w=") ? window.location.hash.slice(3) : "";
    if (hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const fromLink = hash ? decodeSearch(hash) : null;
    if (fromLink) { setShared(fromLink); track("word_search_open", { ...EV, word_count: fromLink.entries.length }); }
    const d = readDraft();
    const t = d?.title ?? first.title.replace("Crossword", "Word Search"), x = d?.text ?? wordsOnly(first.entries), o = d?.opts ?? DEFAULT_OPTS, s = newSeed();
    if (d) { setTitle(t); setText(x); setOpts(o); setThemeId(CROSSWORD_THEMES.find((th) => wordsOnly(th.entries) === x || toText(th.entries) === x)?.id ?? null); }
    setSeed(s);
    const entries = cleanWords(parseEntries(x));
    if (entries.length >= MIN_WORDS) setMade({ title: t.trim().slice(0, TITLE_MAX), entries, seed: s, opts: o });
  }, [first]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const pickTheme = (id: string) => {
    const th = CROSSWORD_THEMES.find((x) => x.id === id);
    if (!th) return;
    const s = newSeed(), t = th.title.replace("Crossword", "Word Search"), x = useHints ? toText(th.entries) : wordsOnly(th.entries);
    setThemeId(id); setTitle(t); setText(x); setSeed(s); setShowAnswers(false);
    generate(t, x, s, opts, "theme");
  };
  const setOpt = (patch: Partial<Options>) => {
    const o = { ...opts, ...patch }, s = newSeed();
    setOpts(o); setSeed(s);
    if (made) generate(title, text, s, o, "option");
  };
  const toggleHints = (on: boolean) => {
    setUseHints(on);
    const th = themeId ? CROSSWORD_THEMES.find((x) => x.id === themeId) : null;
    if (th) { const x = on ? toText(th.entries) : wordsOnly(th.entries); setText(x); generate(title, x, seed, opts, "hints"); }
  };
  const shuffle = () => { const s = newSeed(); setSeed(s); generate(title, text, s, opts, "shuffle"); };
  const say = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(""), 2600); };

  const share = async () => {
    if (!made) return;
    const url = window.location.origin + window.location.pathname + "#w=" + encodeSearch(made);
    const msg = `I made you a word search: ${made.title || "Word Search"}. Find all the words on your phone:`;
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ text: msg, url }); track("word_search_share", { ...EV, share_method: "system", from: "maker" }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    if (await copyText(url)) { say("Link copied. Anyone who opens it gets this exact puzzle."); track("word_search_share", { ...EV, share_method: "copy", from: "maker" }); }
    else say("Couldn't copy. Long-press the address bar after opening the link instead.");
  };
  const print = () => {
    if (!ws) return;
    track("word_search_print", { ...EV, word_count: ws.placed.length, answer_key: answerKey, large_print: large, level: ws.level, shape: ws.shape });
    window.print();
  };
  const makeOwn = () => { setShared(null); makerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const chip = (on: boolean) => `px-3 py-2 rounded-xl text-sm border transition-colors ${on ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"}`;
  const label = "block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2";
  const printTitle = made?.title || "Word Search";
  const cellIn = ws ? printCell(ws, listInches(ws, large, hintsOn), large) : 0.4;
  const keyCell = ws ? printCell(ws, 0.4, false) : 0.4;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6">
      <style>{`
        #ws-print-root{display:none}
        @media print{
          @page{size:letter portrait;margin:0.45in}
          html,body{background:#fff !important}
          body > *:not(#ws-print-root),body::before,body::after{display:none !important}
          #ws-print-root{display:block;color:#111;font-family:Arial,Helvetica,sans-serif}
          .ws-page{break-after:page;page-break-after:always}
          .ws-page:last-child{break-after:auto;page-break-after:auto}
          .ws-page h1{font-size:22px;font-weight:800;margin:0 0 4px;text-align:center}
          .ws-meta{display:flex;justify-content:space-between;font-size:11px;color:#444;margin:0 0 14px}
          .ws-cell{display:flex;align-items:center;justify-content:center;font-family:"Courier New",Courier,monospace;font-weight:700;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          .ws-dim{color:#bbb;font-weight:400}
          .ws-hit{background:#e3e3e3;border-radius:3px}
          .ws-list{margin:18px 0 0;padding:8px 12px;border:1px solid #999;border-radius:6px;list-style:none;display:grid;gap:2px 18px}
          .ws-list li{break-inside:avoid}
          .ws-large .ws-list{font-size:17px}
        }`}</style>

      {shared && sharedWs && <Solver puzzle={shared} ws={sharedWs} onMakeOwn={makeOwn} />}

      <div ref={makerRef} className="glass-card scroll-mt-4 p-4 sm:p-7">
        <span className={label}>1 · Start from a word list, or type your own</span>
        <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible" role="group" aria-label="Word search themes">
          {CROSSWORD_THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={themeId === t.id} className={`${chip(themeId === t.id)} shrink-0`} onClick={() => pickTheme(t.id)}>{t.emoji} {t.label}</button>
          ))}
          <button type="button" aria-pressed={themeId === null} className={`${chip(themeId === null)} shrink-0`} onClick={() => { setThemeId(null); setTitle("My Word Search"); setText(""); }}>✏️ Blank</button>
        </div>

        <div className="grid gap-5 md:grid-cols-[1fr_1.25fr]">
          <div className="space-y-4">
            <label className="block">
              <span className={label}>Puzzle title</span>
              <input value={title} maxLength={TITLE_MAX} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className={label}>2 · Words, one per line</span>
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); setThemeId(null); }}
                rows={10}
                placeholder={"volcano\nfossil\nmagnet: It sticks to the fridge"}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-sm leading-relaxed text-[var(--text-primary)]"
                data-testid="ws-input"
              />
              <span className={`mt-1 block text-xs ${count < MIN_WORDS || rawCount > MAX_WORDS ? "text-amber-300" : "text-[var(--text-muted)]"}`}>
                {count} word{count === 1 ? "" : "s"} · use 10–30, up to {MAX_SIZE} letters · add <code>word: hint</code> to list hints instead of words{rawCount > MAX_WORDS ? ` · only the first ${MAX_WORDS} are used` : ""}
              </span>
            </label>
            <div>
              <span className={label}>3 · Difficulty</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
                {(["easy", "medium", "hard"] as Level[]).map((l) => <button key={l} type="button" aria-pressed={opts.level === l} className={chip(opts.level === l)} onClick={() => setOpt({ level: l })}>{LEVEL_LABEL[l]}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={label}>Shape</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Shape">
                  {(["square", "circle", "heart"] as Shape[]).map((s) => <button key={s} type="button" aria-pressed={opts.shape === s} className={chip(opts.shape === s)} onClick={() => setOpt({ shape: s })}>{SHAPE_LABEL[s]}</button>)}
                </div>
              </div>
              <label className="block">
                <span className={label}>Grid size</span>
                <select value={opts.size ?? 0} onChange={(e) => setOpt({ size: Number(e.target.value) || null })} className="w-full rounded-xl border border-white/10 bg-[#141a2a] px-3 py-2 text-[var(--text-primary)]" data-testid="ws-size">
                  {SIZES.map((s) => <option key={s ?? 0} value={s ?? 0}>{s ? `${s} × ${s}` : "Auto"}</option>)}
                </select>
              </label>
            </div>
            <button type="button" disabled={count < MIN_WORDS} onClick={() => generate(title, text, seed, opts, "button")} data-testid="ws-generate" className="min-h-14 w-full rounded-2xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple,#b14eff)] px-5 text-lg font-extrabold text-[#0b1020] disabled:opacity-40">
              Make my word search
            </button>
          </div>

          <div>
            {ws && made ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4" data-testid="ws-preview">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">{printTitle}</h2>
                  <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={showAnswers} onChange={(e) => setShowAnswers(e.target.checked)} data-testid="ws-show-answers" /> Show answers</label>
                </div>
                <Grid ws={ws} answers={showAnswers} />
                {ws.skipped.length > 0 && <p className="mt-3 text-sm text-amber-300">Didn&apos;t fit: {ws.skipped.map((e) => e.word).join(", ")}. Pick a bigger grid size, the square shape, or tap Shuffle.</p>}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" onClick={print} data-testid="ws-print" className="col-span-2 min-h-12 rounded-xl bg-[var(--neon-cyan)] px-4 font-extrabold text-[#0b1020]">🖨️ Print / save PDF</button>
                  <button type="button" onClick={shuffle} data-testid="ws-shuffle" className="min-h-11 rounded-xl border border-white/20 px-3 text-sm font-semibold">🔀 Shuffle letters</button>
                  <button type="button" onClick={share} data-testid="ws-share" className="min-h-11 rounded-xl border border-white/20 px-3 text-sm font-semibold">📱 Send to solve on a phone</button>
                </div>
                {flash && <p className="mt-2 text-sm text-[var(--neon-cyan)]" role="status">{flash}</p>}
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--text-secondary)]">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={answerKey} onChange={(e) => setAnswerKey(e.target.checked)} /> Answer key page</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={large} onChange={(e) => setLarge(e.target.checked)} data-testid="ws-large" /> Large print</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={useHints} onChange={(e) => toggleHints(e.target.checked)} /> List hints, not words{themeId || hasHints ? "" : " (add word: hint)"}</label>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">Choose &quot;Save as PDF&quot; in the print dialog to download. Page 1 is the puzzle{answerKey ? ", page 2 the answer key" : ""}. No watermark.</p>
                <div className="mt-5"><WordList ws={ws} hints={hintsOn} /></div>
              </div>
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-muted)]">Add at least {MIN_WORDS} words and tap Make my word search.</div>
            )}
          </div>
        </div>
      </div>

      {mounted && ws && made && createPortal(
        <div id="ws-print-root" className={large ? "ws-large" : ""}>
          <div className="ws-page">
            <h1>{printTitle}</h1>
            <div className="ws-meta"><span>Name ______________________</span><span>Date __________</span></div>
            <Grid ws={ws} answers={false} print cellIn={cellIn} large={large} />
            <ul className="ws-list" style={{ gridTemplateColumns: `repeat(${hintsOn ? 2 : large ? 3 : 4}, 1fr)`, fontSize: large ? 17 : 12.5 }}>
              {(hintsOn ? ws.placed : [...ws.placed].sort((a, b) => a.word.localeCompare(b.word))).map((p) => <li key={p.word}>☐ {hintsOn && p.hint ? `${p.hint} (${p.word.length})` : p.word}</li>)}
            </ul>
          </div>
          {answerKey && (
            <div className="ws-page">
              <h1>{printTitle}: answer key</h1>
              <div className="ws-meta"><span>&nbsp;</span><span>&nbsp;</span></div>
              <Grid ws={ws} answers print cellIn={keyCell} />
              <ul className="ws-list" style={{ gridTemplateColumns: "repeat(4, 1fr)", fontSize: 11 }}>
                {[...ws.placed].sort((a, b) => a.word.localeCompare(b.word)).map((p) => <li key={p.word}><strong>{p.word}</strong></li>)}
              </ul>
            </div>
          )}
        </div>,
        document.body,
      )}
    </section>
  );
}
