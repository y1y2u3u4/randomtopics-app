"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { CROSSWORD_THEMES } from "@/data/crosswordThemes";
import {
  buildCrossword, cellNumbers, cellsOf, checkAnswers, cleanEntries, clueInches, printCell, decodePuzzle, encodePuzzle, parseEntries, wordsAt,
  MAX_LEN, MAX_WORDS, MIN_WORDS, TITLE_MAX, type Crossword, type Dir, type Entry, type Placed, type SharedPuzzle,
} from "@/lib/generators/crossword";

const DRAFT_KEY = "rt:crossword:draft";
const EV = { tool_type: "crossword" };
const toText = (entries: Entry[]) => entries.map((e) => (e.clue ? `${e.word}: ${e.clue}` : e.word)).join("\n");
const newSeed = () => Math.floor(Math.random() * 1e9);
/** Only ever called from event handlers (typing a letter). */
const clock = () => Date.now();
const readDraft = (): { title: string; text: string } | null => {
  try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null"); return d && typeof d.title === "string" && typeof d.text === "string" ? d : null; } catch { return null; }
};

/** Static grid for the preview and the printout. `letters` fills the answers in. */
function Grid({ cw, letters, print = false, reserveIn = 0 }: { cw: Crossword; letters: boolean; print?: boolean; reserveIn?: number }) {
  const nums = cellNumbers(cw);
  const cellIn = printCell(cw, reserveIn);
  return (
    <div
      className={print ? "cw-grid" : "mx-auto grid w-full"}
      style={print
        ? { display: "grid", gridTemplateColumns: `repeat(${cw.cols}, ${cellIn}in)`, gridAutoRows: `${cellIn}in`, justifyContent: "center" }
        : { gridTemplateColumns: `repeat(${cw.cols}, minmax(0, 1fr))`, maxWidth: cw.cols * 34 }}
    >
      {cw.grid.flatMap((row, r) => row.map((ch, c) => {
        const n = nums.get(r * 1000 + c);
        if (!ch) return <span key={`${r},${c}`} aria-hidden className={print ? "" : "aspect-square"} />;
        return (
          <span key={`${r},${c}`} className={print ? "cw-cell" : "relative aspect-square border border-[#1d2433] bg-white text-[#111]"} style={print ? { fontSize: `${cellIn * 0.55}in`, borderLeftWidth: cw.grid[r][c - 1] ? 0 : 1, borderTopWidth: cw.grid[r - 1]?.[c] ? 0 : 1 } : { marginLeft: -1, marginTop: -1 }}>
            {n && <span className={print ? "cw-num" : "absolute left-[3%] top-0 text-[clamp(6px,1.6vw,10px)] font-semibold leading-none text-[#333]"}>{n}</span>}
            {letters && <span className={print ? "cw-letter" : "absolute inset-0 flex items-center justify-center pt-[10%] text-[clamp(9px,3vw,17px)] font-bold"}>{ch}</span>}
          </span>
        );
      }))}
    </div>
  );
}

function ClueList({ list, dir, active, onPick }: { list: Placed[]; dir: Dir; active?: Placed | null; onPick?: (p: Placed) => void }) {
  const items = list.filter((p) => p.dir === dir);
  return (
    <div>
      <h3 className="mb-2 text-sm font-extrabold uppercase tracking-widest text-[var(--text-muted)]">{dir === "across" ? "Across" : "Down"}</h3>
      <ol className="space-y-1.5 text-sm">
        {items.map((p) => (
          <li key={p.dir + p.num}>
            <button type="button" disabled={!onPick} onClick={() => onPick?.(p)} className={`w-full rounded-lg px-2 py-1 text-left ${active === p ? "bg-[var(--neon-cyan)]/20 text-[var(--text-primary)]" : "text-[var(--text-secondary)]"} ${onPick ? "hover:bg-white/5" : "cursor-default"}`}>
              <span className="mr-1.5 font-bold text-[var(--text-primary)]">{p.num}.</span>{p.clue || "No clue: use the word bank"} <span className="text-[var(--text-muted)]">({p.word.length})</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Tap-and-type solver for a shared puzzle. */
function Solver({ puzzle, cw, onMakeOwn }: { puzzle: SharedPuzzle; cw: Crossword; onMakeOwn: () => void }) {
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [pos, setPos] = useState<[number, number] | null>(null);
  const [dir, setDir] = useState<Dir>("across");
  const [checked, setChecked] = useState<string[] | null>(null);
  const started = useRef<number | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [doneIn, setDoneIn] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const refs = useRef(new Map<string, HTMLInputElement>());
  const nums = cellNumbers(cw);
  const bank = cw.placed.some((p) => !p.clue);
  const here = pos ? wordsAt(cw, pos[0], pos[1]) : [];
  const active = here.find((p) => p.dir === dir) ?? here[0] ?? null;
  const activeCells = new Set(active ? cellsOf(active).map(([r, c]) => `${r},${c}`) : []);

  const focus = (r: number, c: number) => { setPos([r, c]); refs.current.get(`${r},${c}`)?.focus(); };
  const pickClue = (p: Placed) => { setDir(p.dir); const first = cellsOf(p).find(([r, c]) => !typed[`${r},${c}`]) ?? cellsOf(p)[0]; focus(first[0], first[1]); };
  const step = (r: number, c: number, d: number) => {
    const w = active && activeCells.has(`${r},${c}`) ? active : wordsAt(cw, r, c)[0];
    if (!w) return;
    const cells = cellsOf(w);
    const i = cells.findIndex(([rr, cc]) => rr === r && cc === c) + d;
    if (i >= 0 && i < cells.length) focus(cells[i][0], cells[i][1]);
  };
  const apply = (next: Record<string, string>, reveals = revealed) => {
    if (started.current === null) started.current = clock();
    setTyped(next); setChecked(null);
    if (checkAnswers(cw, next).solved && doneIn === null) {
      const secs = Math.round((clock() - (started.current ?? clock())) / 1000);
      setDoneIn(secs);
      track("crossword_solved", { ...EV, seconds: secs, word_count: cw.placed.length, revealed: reveals });
    }
  };
  const set = (r: number, c: number, v: string) => apply({ ...typed, [`${r},${c}`]: v });
  const reveal = () => {
    if (!active) return;
    setRevealed(revealed + 1);
    const next = { ...typed };
    cellsOf(active).forEach(([rr, cc], i) => { next[`${rr},${cc}`] = active.word[i]; });
    apply(next, revealed + 1);
  };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const brag = async () => {
    const text = revealed ? `I finished "${puzzle.title || "this crossword"}" in ${fmt(doneIn ?? 0)} (with ${revealed} hint${revealed > 1 ? "s" : ""}). Your turn:` : `I solved "${puzzle.title || "this crossword"}" in ${fmt(doneIn ?? 0)}. Your turn:`;
    const url = window.location.origin + window.location.pathname + "#c=" + encodePuzzle(puzzle);
    if (navigator.share) { try { await navigator.share({ text, url }); track("crossword_share", { ...EV, share_method: "system", from: "solver" }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    if (await copyText(`${text} ${url}`)) { setNote("Copied. Paste it to whoever sent you this."); track("crossword_share", { ...EV, share_method: "copy", from: "solver" }); }
  };

  return (
    <div className="glass-card mb-5 p-4 sm:p-7" data-testid="cw-solver">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Someone sent you a crossword</p>
          <h2 className="text-xl font-extrabold">{puzzle.title || "Crossword"}</h2>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">{checkAnswers(cw, typed).filled}/{checkAnswers(cw, typed).total} squares</p>
      </div>
      {active && <p className="sticky top-2 z-10 mb-3 rounded-xl bg-[#11182a]/95 px-3 py-2 text-sm font-semibold text-[var(--text-primary)] shadow" aria-live="polite">{active.num} {active.dir === "across" ? "Across" : "Down"}: {active.clue || "use the word bank"} ({active.word.length})</p>}
      <div className="mx-auto grid w-full select-none" style={{ gridTemplateColumns: `repeat(${cw.cols}, minmax(0, 1fr))`, maxWidth: cw.cols * 38 }}>
        {cw.grid.flatMap((row, r) => row.map((ch, c) => {
          const k = `${r},${c}`;
          if (!ch) return <span key={k} aria-hidden className="aspect-square" />;
          const n = nums.get(r * 1000 + c);
          const isPos = pos?.[0] === r && pos?.[1] === c;
          const bad = checked?.includes(k);
          return (
            <span key={k} className={`relative aspect-square border border-[#1d2433] ${isPos ? "bg-[#ffd84d]" : activeCells.has(k) ? "bg-[#cdeffd]" : "bg-white"}`} style={{ marginLeft: -1, marginTop: -1 }}>
              {n && <span className="pointer-events-none absolute left-[3%] top-0 z-10 text-[clamp(6px,1.6vw,10px)] font-semibold leading-none text-[#333]">{n}</span>}
              <input
                ref={(el) => { if (el) refs.current.set(k, el); else refs.current.delete(k); }}
                aria-label={`Row ${r + 1}, column ${c + 1}`}
                value={typed[k] ?? ""}
                inputMode="text" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={2}
                onFocus={() => setPos([r, c])}
                onClick={() => { if (isPos && wordsAt(cw, r, c).length > 1) setDir(dir === "across" ? "down" : "across"); }}
                onChange={(e) => {
                  const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
                  set(r, c, v);
                  if (v) step(r, c, 1);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !typed[k]) { e.preventDefault(); step(r, c, -1); }
                  else if (e.key.startsWith("Arrow")) {
                    e.preventDefault();
                    const [dr, dc] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key] ?? [0, 0];
                    setDir(dr ? "down" : "across");
                    if (cw.grid[r + dr]?.[c + dc]) focus(r + dr, c + dc);
                  }
                }}
                className={`absolute inset-0 h-full w-full bg-transparent pt-[12%] text-center font-bold uppercase caret-transparent outline-none ${bad ? "text-red-600" : "text-[#111]"}`}
                style={{ fontSize: "max(16px, min(3.6vw, 20px))" }}
              />
            </span>
          );
        }))}
      </div>
      {doneIn !== null ? (
        <div className="mt-5 rounded-2xl border border-amber-300/40 bg-amber-300/10 p-4 text-center" role="status">
          <p className="text-2xl font-extrabold text-amber-200">{revealed ? `Finished in ${fmt(doneIn)}` : `Solved in ${fmt(doneIn)} 🎉`}</p>
          {revealed > 0 && <p className="text-sm text-[var(--text-secondary)]">{revealed} word{revealed > 1 ? "s" : ""} revealed. Try the next one without help.</p>}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button type="button" onClick={brag} className="min-h-12 rounded-xl bg-[var(--neon-cyan)] px-5 font-extrabold text-[#0b1020]">Send my time back</button>
            <button type="button" onClick={onMakeOwn} className="min-h-12 rounded-xl border border-white/20 px-5 font-semibold">Make a crossword for them</button>
          </div>
          {note && <p className="mt-2 text-sm text-[var(--text-secondary)]">{note}</p>}
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setChecked(checkAnswers(cw, typed).wrong)} className="min-h-11 rounded-xl border border-white/20 px-4 text-sm font-semibold">Check letters</button>
          <button type="button" onClick={reveal} disabled={!active} className="min-h-11 rounded-xl border border-white/20 px-4 text-sm font-semibold disabled:opacity-40">Reveal this word</button>
          {checked && <span className="self-center text-sm text-[var(--text-secondary)]">{checked.length ? `${checked.length} wrong, shown in red` : "All correct so far"}</span>}
        </div>
      )}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <ClueList list={cw.placed} dir="across" active={active} onPick={pickClue} />
        <ClueList list={cw.placed} dir="down" active={active} onPick={pickClue} />
      </div>
      {bank && <p className="mt-4 text-sm text-[var(--text-secondary)]"><strong>Word bank:</strong> {[...cw.placed].map((p) => p.word).sort().join(" · ")}</p>}
    </div>
  );
}

export default function CrosswordPuzzleMaker({ defaultThemeId }: { defaultThemeId: string }) {
  const first = useMemo(() => CROSSWORD_THEMES.find((t) => t.id === defaultThemeId) ?? CROSSWORD_THEMES[0], [defaultThemeId]);
  const [title, setTitle] = useState(first.title);
  const [text, setText] = useState(toText(first.entries));
  const [themeId, setThemeId] = useState<string | null>(first.id);
  const [seed, setSeed] = useState(1);
  const [made, setMade] = useState<{ title: string; entries: Entry[]; seed: number } | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [wordBank, setWordBank] = useState(false);
  const [answerKey, setAnswerKey] = useState(true);
  const [shared, setShared] = useState<SharedPuzzle | null>(null);
  const [flash, setFlash] = useState("");
  const [mounted, setMounted] = useState(false);
  const makerRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => cleanEntries(parseEntries(text), MAX_LEN), [text]);
  const tooMany = parsed.entries.length > MAX_WORDS;
  const cw = useMemo(() => (made ? buildCrossword(made.entries, made.seed) : null), [made]);
  const sharedCw = useMemo(() => (shared ? buildCrossword(shared.entries, shared.seed) : null), [shared]);
  const needsBank = Boolean(cw?.placed.some((p) => !p.clue));
  const bankOn = wordBank || needsBank;

  const generate = useCallback((nextTitle: string, nextText: string, nextSeed: number, how: string) => {
    const entries = cleanEntries(parseEntries(nextText), MAX_LEN).entries.slice(0, MAX_WORDS);
    if (entries.length < MIN_WORDS) return;
    setMade({ title: nextTitle.trim().slice(0, TITLE_MAX), entries, seed: nextSeed });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ title: nextTitle, text: nextText })); } catch { /* private mode */ }
    track(how === "shuffle" ? "crossword_shuffle" : "crossword_generate", { ...EV, word_count: entries.length, source: how });
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect -- one-time read of the share link and saved draft, plus portal mount, after hydration */
  useEffect(() => {
    setMounted(true);
    const hash = window.location.hash.startsWith("#c=") ? window.location.hash.slice(3) : "";
    if (hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const fromLink = hash ? decodePuzzle(hash) : null;
    if (fromLink) { setShared(fromLink); track("crossword_open", { ...EV, word_count: fromLink.entries.length }); }
    const d = readDraft();
    const t = d?.title ?? first.title, x = d?.text ?? toText(first.entries), s = newSeed();
    if (d) { setTitle(t); setText(x); setThemeId(CROSSWORD_THEMES.find((th) => toText(th.entries) === x)?.id ?? null); }
    setSeed(s);
    const entries = cleanEntries(parseEntries(x), MAX_LEN).entries.slice(0, MAX_WORDS);
    if (entries.length >= MIN_WORDS) setMade({ title: t.trim().slice(0, TITLE_MAX), entries, seed: s });
  }, [first]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const pickTheme = (id: string) => {
    const th = CROSSWORD_THEMES.find((x) => x.id === id);
    if (!th) return;
    const s = newSeed();
    setThemeId(id); setTitle(th.title); setText(toText(th.entries)); setSeed(s); setShowAnswers(false);
    generate(th.title, toText(th.entries), s, "theme");
  };
  const shuffle = () => { const s = newSeed(); setSeed(s); generate(title, text, s, "shuffle"); };
  const say = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(""), 2600); };

  const share = async () => {
    if (!made) return;
    const url = window.location.origin + window.location.pathname + "#c=" + encodePuzzle(made);
    const msg = `I made you a crossword: ${made.title || "Crossword"}. Solve it on your phone:`;
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ text: msg, url }); track("crossword_share", { ...EV, share_method: "system", from: "maker" }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    if (await copyText(url)) { say("Link copied. Anyone who opens it gets this exact puzzle."); track("crossword_share", { ...EV, share_method: "copy", from: "maker" }); }
    else say("Couldn't copy. Long-press the address bar after opening the link instead.");
  };
  const print = () => {
    if (!cw) return;
    track("crossword_print", { ...EV, word_count: cw.placed.length, answer_key: answerKey, word_bank: bankOn });
    window.print();
  };
  const makeOwn = () => { setShared(null); makerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  const chip = (on: boolean) => `px-3 py-2 rounded-xl text-sm border transition-colors ${on ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"}`;
  const label = "block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2";
  const count = parsed.entries.length;
  const printTitle = made?.title || "Crossword";

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6">
      <style>{`
        #cw-print-root{display:none}
        @media print{
          @page{size:letter portrait;margin:0.45in}
          html,body{background:#fff !important}
          body > *:not(#cw-print-root),body::before,body::after{display:none !important}
          #cw-print-root{display:block;color:#111;font-family:Arial,Helvetica,sans-serif}
          .cw-page{break-after:page;page-break-after:always}
          .cw-page:last-child{break-after:auto;page-break-after:auto}
          .cw-page h1{font-size:22px;font-weight:800;margin:0 0 4px;text-align:center}
          .cw-meta{display:flex;justify-content:space-between;font-size:11px;color:#444;margin:0 0 14px}
          .cw-cell{position:relative;border:1px solid #111;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          .cw-num{position:absolute;left:2px;top:1px;font-size:8px;line-height:1}
          .cw-letter{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;padding-top:8%}
          .cw-clues{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;margin-top:18px;font-size:11.5px;line-height:1.35}
          .cw-clues h2{font-size:13px;font-weight:800;margin:0 0 4px;text-transform:uppercase;letter-spacing:.05em}
          .cw-clues li{break-inside:avoid;margin:0 0 3px}
          .cw-bank{margin-top:14px;font-size:11.5px;border:1px solid #999;padding:6px 10px;border-radius:6px}
          .cw-key{columns:3;font-size:11px;margin-top:16px;line-height:1.5}
        }`}</style>

      {shared && sharedCw && <Solver puzzle={shared} cw={sharedCw} onMakeOwn={makeOwn} />}

      <div ref={makerRef} className="glass-card scroll-mt-4 p-4 sm:p-7">
        <span className={label}>1 · Start from a word list, or type your own</span>
        <div className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible" role="group" aria-label="Crossword themes">
          {CROSSWORD_THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={themeId === t.id} className={`${chip(themeId === t.id)} shrink-0`} onClick={() => pickTheme(t.id)}>{t.emoji} {t.label}</button>
          ))}
          <button type="button" aria-pressed={themeId === null} className={`${chip(themeId === null)} shrink-0`} onClick={() => { setThemeId(null); setTitle("My Crossword"); setText(""); }}>✏️ Blank</button>
        </div>

        <div className="grid gap-5 md:grid-cols-[1fr_1.25fr]">
          <div className="space-y-4">
            <label className="block">
              <span className={label}>Puzzle title</span>
              <input value={title} maxLength={TITLE_MAX} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[var(--text-primary)]" />
            </label>
            <label className="block">
              <span className={label}>2 · Words and clues, one per line</span>
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); setThemeId(null); }}
                rows={12}
                placeholder={"volcano: Mountain that can erupt\nfossil: Bones turned to stone\nmagnet"}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-sm leading-relaxed text-[var(--text-primary)]"
                data-testid="cw-input"
              />
              <span className={`mt-1 block text-xs ${count < MIN_WORDS || tooMany ? "text-amber-300" : "text-[var(--text-muted)]"}`}>
                {count} word{count === 1 ? "" : "s"} · use 10–30 · write <code>word: clue</code>, or just the word{tooMany ? ` · only the first ${MAX_WORDS} are used` : ""}
              </span>
            </label>
            <button type="button" disabled={count < MIN_WORDS} onClick={() => generate(title, text, seed, "button")} data-testid="cw-generate" className="min-h-14 w-full rounded-2xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-purple,#b14eff)] px-5 text-lg font-extrabold text-[#0b1020] disabled:opacity-40">
              Make my crossword
            </button>
          </div>

          <div>
            {cw && made ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4" data-testid="cw-preview">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-bold">{printTitle}</h2>
                  <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={showAnswers} onChange={(e) => setShowAnswers(e.target.checked)} /> Show answers</label>
                </div>
                <Grid cw={cw} letters={showAnswers} />
                {cw.skipped.length > 0 && <p className="mt-3 text-sm text-amber-300">Didn&apos;t fit: {cw.skipped.map((e) => e.word).join(", ")}. Tap Shuffle for another layout, or swap in a word that shares more letters.</p>}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button" onClick={print} data-testid="cw-print" className="col-span-2 min-h-12 rounded-xl bg-[var(--neon-cyan)] px-4 font-extrabold text-[#0b1020]">🖨️ Print / save PDF</button>
                  <button type="button" onClick={shuffle} data-testid="cw-shuffle" className="min-h-11 rounded-xl border border-white/20 px-3 text-sm font-semibold">🔀 Shuffle layout</button>
                  <button type="button" onClick={share} data-testid="cw-share" className="min-h-11 rounded-xl border border-white/20 px-3 text-sm font-semibold">📱 Send to solve on a phone</button>
                </div>
                {flash && <p className="mt-2 text-sm text-[var(--neon-cyan)]" role="status">{flash}</p>}
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--text-secondary)]">
                  <label className="flex items-center gap-2"><input type="checkbox" checked={answerKey} onChange={(e) => setAnswerKey(e.target.checked)} /> Answer key page</label>
                  <label className="flex items-center gap-2"><input type="checkbox" checked={bankOn} disabled={needsBank} onChange={(e) => setWordBank(e.target.checked)} /> Word bank{needsBank ? " (some words have no clue)" : ""}</label>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">Choose &quot;Save as PDF&quot; in the print dialog to download. Page 1 is the puzzle{answerKey ? ", page 2 the answer key" : ""}. No watermark.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <ClueList list={cw.placed} dir="across" />
                  <ClueList list={cw.placed} dir="down" />
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-[var(--text-muted)]">Add at least {MIN_WORDS} words and tap Make my crossword.</div>
            )}
          </div>
        </div>
      </div>

      {mounted && cw && made && createPortal(
        <div id="cw-print-root">
          <div className="cw-page">
            <h1>{printTitle}</h1>
            <div className="cw-meta"><span>Name ______________________</span><span>Date __________</span></div>
            <Grid cw={cw} letters={false} print reserveIn={clueInches(cw, bankOn)} />
            <div className="cw-clues">
              {(["across", "down"] as Dir[]).map((d) => (
                <div key={d}>
                  <h2>{d}</h2>
                  <ol style={{ listStyle: "none", padding: 0, margin: 0 }}>
                    {cw.placed.filter((p) => p.dir === d).map((p) => <li key={p.num}><strong>{p.num}.</strong> {p.clue || "______________"} ({p.word.length})</li>)}
                  </ol>
                </div>
              ))}
            </div>
            {bankOn && <div className="cw-bank"><strong>Word bank:</strong> {[...cw.placed].map((p) => p.word).sort().join("   ")}</div>}
          </div>
          {answerKey && (
            <div className="cw-page">
              <h1>{printTitle}: answer key</h1>
              <div className="cw-meta"><span>&nbsp;</span><span>&nbsp;</span></div>
              <Grid cw={cw} letters print reserveIn={0.3 + Math.ceil(cw.placed.length / 3) * 0.17} />
              <ol className="cw-key" style={{ listStyle: "none", padding: 0 }}>
                {cw.placed.map((p) => <li key={p.dir + p.num}>{p.num} {p.dir === "across" ? "Across" : "Down"}: <strong>{p.word}</strong></li>)}
              </ol>
            </div>
          )}
        </div>,
        document.body,
      )}
    </section>
  );
}
