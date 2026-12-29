"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { coverCrop, lookupItems, searchItems, type GridItem } from "@/lib/generators/nineGrid";
import {
  askMonth, authorFrom, bookCount, cleanBook, contenders, coverColors, decodeBracket, defaultYear, emptyBracket, encodeBracket, MONTHS, monthsOpen,
  NAME_MAX, nextEmpty, pick, POSTER, posterLayout, reviveBracket, setBook, TITLE_MAX, winners, type Book, type Bracket,
} from "@/lib/generators/bookBracket";

const KEY = "rt:book-bracket:";
const FRIEND_KEY = "rt:book-bracket-friend";
const NAME_KEY = "rt:book-bracket-name";
const read = (area: "localStorage" | "sessionStorage", key: string) => { try { return window[area].getItem(key); } catch { return null; } };
const write = (area: "localStorage" | "sessionStorage", key: string, value: string) => { try { window[area].setItem(key, value); } catch { /* private mode: works for this visit */ } };
const stored = (year: number): Bracket => { try { return reviveBracket(JSON.parse(read("localStorage", KEY + year) ?? "null"), year); } catch { return emptyBracket(year); } };
const toBook = (i: GridItem): Book => ({ id: i.id, title: i.title, author: authorFrom(i.subtitle), image: i.image });

function Cover({ book, className = "" }: { book: Book; className?: string }) {
  const [broken, setBroken] = useState("");
  const [bg, ink] = coverColors(book.title);
  if (book.image && broken !== book.image) {
    // eslint-disable-next-line @next/next/no-img-element -- remote cover, drawn into the PNG with CORS
    return <img src={book.image} alt={book.title} crossOrigin="anonymous" onError={() => setBroken(book.image!)} className={`aspect-[2/3] w-full rounded-[3px] object-cover shadow-md ${className}`} draggable={false} />;
  }
  return (
    <span role="img" aria-label={book.title || "Book"} className={`flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-[3px] border-l-[3px] border-black/25 p-[8%] text-left shadow-md ${className}`} style={{ background: bg, color: ink, containerType: "inline-size" }}>
      <span className="line-clamp-5 font-extrabold leading-[1.08] [overflow-wrap:anywhere]" style={{ fontSize: "15cqw" }}>{book.title || "…"}</span>
      {book.author && <span className="truncate opacity-80" style={{ fontSize: "10cqw" }}>{book.author}</span>}
    </span>
  );
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => { const img = new Image(); img.crossOrigin = "anonymous"; img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src; });
}
type Rect = { x: number; y: number; w: number; h: number };

async function drawPoster(ctx: CanvasRenderingContext2D, b: Bracket, images: Map<string, HTMLImageElement | null>, font: string) {
  const L = posterLayout(), W = winners(b), CREAM = "#f7ecd2", GOLD = "#e8b84b";
  ctx.fillStyle = "#12362b"; ctx.fillRect(0, 0, POSTER.w, POSTER.h);
  ctx.fillStyle = "#0d2a21"; ctx.fillRect(0, 1545, POSTER.w, POSTER.h - 1545);
  const center = (r: Rect) => r.x + r.w / 2;
  const line = (from: Rect, to: Rect, on: boolean) => {
    const mid = (from.y + to.y + to.h) / 2;
    ctx.strokeStyle = on ? GOLD : "rgba(247,236,210,.24)"; ctx.lineWidth = on ? 7 : 4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(center(from), from.y); ctx.lineTo(center(from), mid); ctx.lineTo(center(to), mid); ctx.lineTo(center(to), to.y + to.h); ctx.stroke();
  };
  for (const on of [false, true]) {
    L.twelve.forEach((r, i) => { if ((W.w1[i >> 1] === i) === on) line(r, L.six[i >> 1], on); });
    L.six.forEach((r, i) => { const won = W.w1[i] !== null && W.w2[i >> 1] === W.w1[i]; if (won === on) line(r, L.three[i >> 1], on); });
    L.three.forEach((r, i) => { const won = W.w2[i] !== null && W.champion === W.w2[i]; if (won === on) line(r, L.top, on); });
  }
  const cover = (r: Rect, month: number | null, dim = false) => {
    const book = month === null ? null : b.months[month];
    ctx.fillStyle = "#12362b"; ctx.fillRect(r.x, r.y, r.w, r.h);
    if (!book) { ctx.strokeStyle = "rgba(247,236,210,.4)"; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4); ctx.setLineDash([]); return; }
    ctx.save(); ctx.globalAlpha = dim ? 0.5 : 1;
    const img = book.image ? images.get(book.image) : null;
    if (img) { const c = coverCrop(img.naturalWidth, img.naturalHeight, r.w, r.h); ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, r.x, r.y, r.w, r.h); }
    else {
      const [bg, ink] = coverColors(book.title);
      ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
      ctx.fillStyle = bg; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(r.x, r.y, r.w * 0.05, r.h);
      const size = r.w * 0.145; ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.font = `800 ${size}px ${font}`;
      wrap(ctx, book.title, r.w * 0.82, 6).forEach((t, i) => ctx.fillText(t, r.x + r.w * 0.11, r.y + r.w * 0.24 + i * size * 1.12));
    }
    ctx.restore();
  };
  L.twelve.forEach((r, i) => cover(r, i, W.w1[i >> 1] !== null && W.w1[i >> 1] !== i));
  L.six.forEach((r, i) => cover(r, W.w1[i], W.w2[i >> 1] !== null && W.w2[i >> 1] !== W.w1[i]));
  L.three.forEach((r, i) => cover(r, W.w2[i], W.champion !== null && W.champion !== W.w2[i]));
  cover(L.top, W.champion);
  if (W.champion !== null) { ctx.strokeStyle = GOLD; ctx.lineWidth = 10; ctx.strokeRect(L.top.x - 13, L.top.y - 13, L.top.w + 26, L.top.h + 26); }
  ctx.textAlign = "center"; ctx.fillStyle = CREAM;
  L.twelve.forEach((r, i) => { ctx.font = `700 22px ${font}`; ctx.fillText(MONTHS[i].slice(0, 3), center(r), r.y + r.h + 34); });
  const fit = (text: string, max: number, room: number) => { let s = max; do ctx.font = `800 ${s}px ${font}`; while (ctx.measureText(text).width > room && (s -= 3) > 26); };
  const title = b.name ? `${b.name}'s book of ${b.year}` : `My book of ${b.year}`;
  fit(title, 92, 960); ctx.fillText(title, 540, 190);
  ctx.fillStyle = GOLD;
  const champ = W.champion === null ? null : b.months[W.champion];
  const under = champ ? champ.title : `${bookCount(b)} of 12 months picked`;
  fit(under, 44, 900); ctx.fillText(under, 540, 262);
  ctx.fillStyle = CREAM; ctx.font = `700 38px ${font}`; ctx.fillText("Your turn. What was yours?", 540, 1838);
}
function wrap(ctx: CanvasRenderingContext2D, text: string, room: number, max: number) {
  const rows: string[] = [];
  for (const word of text.split(" ")) { const last = rows[rows.length - 1]; if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= room) rows[rows.length - 1] = `${last} ${word}`; else rows.push(word); }
  return rows.length > max ? [...rows.slice(0, max - 1), `${rows[max - 1]}…`] : rows;
}

/** Search Wikipedia for a cover, or use exactly what was typed. */
function BookSearch({ label, onPick }: { label: string; onPick: (b: Book) => void }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Book[]>([]);
  const [state, setState] = useState<"idle" | "loading" | "none" | "error">("idle");
  const seq = useRef(0);
  useEffect(() => {
    const term = query.trim(), mine = ++seq.current;
    const timer = window.setTimeout(async () => {
      if (term.length < 2) { setFound([]); setState("idle"); return; }
      setState("loading");
      try {
        const items = (await searchItems("books", term)).slice(0, 12).map(toBook);
        if (mine === seq.current) { setFound(items); setState(items.length ? "idle" : "none"); }
      } catch { if (mine === seq.current) { setFound([]); setState("error"); } }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [query]);
  const typed = cleanBook(query);
  const choose = (b: Book) => { setQuery(""); setFound([]); setState("idle"); onPick(b); };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (typed) choose(found.find((f) => f.title.toLowerCase() === typed.title.toLowerCase()) ?? typed); }}>
      <label htmlFor="bb-search" className="block text-lg font-bold text-[var(--text-primary)]">{label}</label>
      <input id="bb-search" value={query} maxLength={TITLE_MAX} onChange={(e) => setQuery(e.target.value)} placeholder="Title or author" autoComplete="off" enterKeyHint="done"
        className="mt-2 min-h-[50px] w-full rounded-xl border border-white/20 bg-[var(--bg-secondary)] px-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#e8b84b] focus:outline-none" />
      <div aria-live="polite" className="min-h-6 pt-2">
        {state === "loading" && <p className="text-sm text-[var(--text-muted)]">Looking for covers…</p>}
        {state === "none" && <p className="text-sm text-[var(--text-muted)]">No cover found for that. Use it as typed and it gets a plain one.</p>}
        {state === "error" && <p className="text-sm text-[var(--text-muted)]">Cover search isn&apos;t answering. You can still use the title as typed.</p>}
        {found.length > 0 && (
          <ul className="flex gap-3 overflow-x-auto pb-2">{found.map((b) => (
            <li key={b.id} className="w-[84px] shrink-0"><button type="button" onClick={() => choose(b)} className="w-full text-left" title={b.title}>
              <Cover book={b} /><span className="mt-1 line-clamp-2 block text-xs leading-tight text-[var(--text-primary)]">{b.title}</span></button></li>
          ))}</ul>
        )}
        {typed && query.trim().length > 1 && <button type="button" data-testid="bb-typed" onClick={() => choose(typed)} className="mt-1 min-h-11 max-w-full truncate rounded-xl border border-[#e8b84b]/60 px-4 text-sm font-semibold text-[#f3cf7c]">Use “{typed.title}” as typed</button>}
      </div>
    </form>
  );
}

function Match({ b, round, match, onPick }: { b: Bracket; round: 1 | 2 | 3; match: number; onPick: (side: number) => void }) {
  const who = contenders(b, round, match);
  const won = round === 1 ? b.r1[match] : round === 2 ? b.r2[match] : b.final;
  const months = round === 1 ? `${MONTHS[match * 2]} or ${MONTHS[match * 2 + 1]}` : round === 2 ? `Semifinal ${match + 1}` : "The final";
  return (
    <fieldset className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
      <legend className="px-1 text-sm font-bold text-[var(--text-primary)]">{months}</legend>
      <div className={`grid gap-3 ${who.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>{who.map((m, s) => {
        const book = m === null ? null : b.months[m];
        return book ? (
          <button key={s} type="button" aria-pressed={won === s} aria-label={`${book.title}, ${MONTHS[m!]}`} onClick={() => onPick(s)}
            className={`rounded-xl p-2 text-left transition ${won === s ? "bg-[#e8b84b] text-[#12241d]" : won === null ? "text-[var(--text-secondary)] hover:bg-white/5" : "text-[var(--text-muted)] opacity-55"}`}>
            <span className="mx-auto block max-w-[92px]"><Cover book={book} /></span>
            <span className="mt-2 line-clamp-2 block text-center text-xs font-semibold leading-tight">{book.title}</span>
          </button>
        ) : <span key={s} className="grid min-h-28 place-items-center rounded-xl border border-dashed border-white/15 px-2 text-center text-xs text-[var(--text-muted)]">{round === 1 ? `No ${MONTHS[match * 2 + s]} book yet` : "Waiting for a winner"}</span>;
      })}</div>
    </fieldset>
  );
}

export default function BookBracketTool() {
  const [year, setYear] = useState(0);
  const [years, setYears] = useState<number[]>([]);
  const [b, setB] = useState<Bracket>(() => emptyBracket(2026));
  const [name, setName] = useState("");
  const [friend, setFriend] = useState<Bracket | null>(null);
  const [answered, setAnswered] = useState(false);
  const [target, setTarget] = useState(0);
  const [open, setOpen] = useState(12);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef(new Map<string, HTMLImageElement | null>());
  const root = useRef<HTMLElement>(null);
  const finish = useRef<HTMLDivElement>(null);

  const show = useCallback((y: number, month?: number) => {
    const now = new Date(), mine = stored(y), n = Math.max(1, monthsOpen(y, now));
    setYear(y); setB(mine); setOpen(n); setTarget(month ?? nextEmpty(mine, 11, n) ?? 0);
  }, []);

  useEffect(() => {
    const start = async () => {
      const now = new Date();
      setYears([now.getFullYear() - 1, now.getFullYear(), ...(now.getMonth() === 11 ? [now.getFullYear() + 1] : [])].slice(-2));
      setName(read("localStorage", NAME_KEY) ?? "");
      const hash = window.location.hash.startsWith("#b=") ? window.location.hash.slice(3) : "";
      // Take the friend's picks out of the address before analytics or a screenshot can see them.
      if (hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
      const shared = decodeBracket(hash || (read("sessionStorage", FRIEND_KEY) ?? ""));
      if (!shared) { show(defaultYear(now)); return; }
      write("sessionStorage", FRIEND_KEY, encodeBracket(shared));
      if (hash) track("book_bracket_open", { tool_type: "book_bracket" });
      const month = askMonth(shared), mine = stored(shared.year);
      setYears((all) => (all.includes(shared.year) ? all : [shared.year, ...all].slice(0, 2)));
      show(shared.year, month); setFriend(shared); setAnswered(Boolean(mine.months[month]));
      try {
        const found = await lookupItems("books", shared.months.flatMap((m) => (m?.id ? [m.id] : [])));
        setFriend({ ...shared, months: shared.months.map((m) => { const hit = m?.id ? found.get(m.id) : undefined; return hit ? toBook(hit) : m && !m.title ? { ...m, title: "Untitled book" } : m; }) });
      } catch { /* titles stay blank, the question still works */ }
    };
    void Promise.resolve().then(start);
  }, [show]);

  const commit = useCallback((next: Bracket) => { setB(next); write("localStorage", KEY + next.year, JSON.stringify(next)); }, []);
  const flash = (text: string) => { setNote(text); window.setTimeout(() => setNote((n) => (n === text ? "" : n)), 3000); };
  const count = bookCount(b), W = useMemo(() => winners(b), [b]);
  const champion = W.champion === null ? null : b.months[W.champion];
  const poster = useMemo(() => ({ ...b, name: name.trim() }), [b, name]);

  useEffect(() => {
    let live = true;
    const paint = async () => {
      const srcs = [...new Set(poster.months.flatMap((m) => (m?.image ? [m.image] : [])))].filter((s) => !images.current.has(s));
      await Promise.all(srcs.map(async (s) => { images.current.set(s, await loadImage(s)); }));
      try { await document.fonts.ready; } catch { /* fallback font is fine */ }
      const ctx = canvas.current?.getContext("2d");
      if (live && ctx) await drawPoster(ctx, poster, images.current, getComputedStyle(root.current ?? document.body).fontFamily);
    };
    void paint();
    return () => { live = false; };
  }, [poster, count]);

  function add(book: Book) {
    const first = count === 0;
    if (b.months.some((m, i) => m && i !== target && m.title.toLowerCase() === book.title.toLowerCase())) { flash("That one is already in another month."); return; }
    const next = setBook(b, target, book);
    commit(next);
    track("generator_pick", { tool_type: "book_bracket", slot: target + 1, locale: "en" });
    if (first) { track("generate_success", { tool_type: "book_bracket", result_count: 1, locale: "en" }); window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT)); }
    if (friend && !answered) { setAnswered(true); track("book_bracket_answer", { tool_type: "book_bracket" }); if (first) track("book_bracket_invitee_create", { tool_type: "book_bracket" }); }
    const to = nextEmpty(next, target, open);
    flash(`${MONTHS[target]}: ${book.title}`);
    if (to !== null) setTarget(to);
  }
  function choose(round: 1 | 2 | 3, match: number, side: number) {
    const next = pick(b, round, match, side);
    commit(next);
    if (round !== 3) return;
    if (b.final === null) track("book_bracket_complete", { tool_type: "book_bracket" });
    window.setTimeout(() => finish.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }
  const link = () => `${window.location.origin}/book-bracket#b=${encodeBracket({ ...b, name: name.trim() })}`;
  async function share() {
    const text = friend ? `Here's my side, ${friend.name || "friend"}. ${champion ? `My book of ${year}: ${champion.title}.` : `My favorite reads of ${year} so far.`}`
      : champion ? `My book of ${year} is ${champion.title}. What was yours?` : `I'm picking my favorite book of every month in ${year}. What was yours?`;
    const url = link();
    if (navigator.share) { try { await navigator.share({ text, url }); track("book_bracket_share", { tool_type: "book_bracket", share_method: "system" }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    if (await copyText(`${text} ${url}`)) { flash("Copied. Paste it to someone who reads."); track("book_bracket_share", { tool_type: "book_bracket", share_method: "copy" }); }
    else flash("Copying is blocked in this browser.");
  }
  async function save() {
    setBusy(true);
    const blob = await new Promise<Blob | null>((resolve) => { try { canvas.current!.toBlob(resolve, "image/png"); } catch { resolve(null); } });
    setBusy(false);
    if (!blob) { flash("The image couldn't be made. Try again."); return; }
    const file = new File([blob], `book-bracket-${year}.png`, { type: "image/png" });
    track("book_bracket_download", { tool_type: "book_bracket" });
    if (navigator.canShare?.({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ files: [file] }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = file.name; a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  if (!year) return <section className="mx-auto min-h-[560px] max-w-5xl px-4 sm:px-6" aria-busy="true" />;
  const their = friend && friend.year === year ? friend : null;
  const theirName = their?.name || "Your friend";
  const asking = Boolean(their && !answered);
  const theirW = their ? winners(their) : null;
  const shareBox = (
    <div className="mx-auto mt-4 max-w-md">
      <label htmlFor="bb-name" className="text-sm font-semibold text-[#e9e2cf]">Your first name, so they know whose it is</label>
      <input id="bb-name" value={name} maxLength={NAME_MAX} autoComplete="given-name" onChange={(e) => { setName(e.target.value); write("localStorage", NAME_KEY, e.target.value); }}
        className="mt-1 min-h-12 w-full rounded-xl border border-white/20 bg-[var(--bg-secondary)] px-4 text-base text-[var(--text-primary)] focus:border-[#e8b84b] focus:outline-none" />
      <button type="button" onClick={share} data-testid="bb-share" className="mt-3 min-h-14 w-full rounded-xl bg-[#e8b84b] px-4 text-lg font-extrabold text-[#12241d] hover:brightness-105">{their ? `Send mine back to ${theirName === "Your friend" ? "them" : theirName}` : "Ask a friend who reads"}</button>
      <button type="button" onClick={save} disabled={busy} data-testid="bb-save" className="mt-2 min-h-12 w-full rounded-xl border border-white/20 px-4 font-semibold text-[var(--text-primary)] hover:border-[#e8b84b]/70 disabled:opacity-50">{busy ? "Making the image…" : "Save the image"}</button>
      <p className="mt-2 text-sm text-[#b9c4b8]">Free, no sign-up, no watermark. The link carries your picks, we don&apos;t store them.</p>
    </div>
  );
  return (
    <section ref={root} className="mx-auto max-w-5xl px-4 sm:px-6" data-testid="book-bracket">
      {their && theirW && (
        <div className="mb-4 overflow-hidden rounded-3xl bg-[#12362b] p-4 text-[#f7ecd2] sm:p-6" data-testid="bb-friend">
          <div className="flex items-center gap-4">
            {theirW.champion !== null && their.months[theirW.champion]!.title && <span className="block w-20 shrink-0 rounded-md ring-4 ring-[#e8b84b] sm:w-28"><Cover book={their.months[theirW.champion]!} /></span>}
            <div className="min-w-0">
              <h2 className="text-2xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-4xl">{theirW.champion !== null ? `${theirName}'s book of ${year}` : `${theirName}'s best books of ${year}`}</h2>
              <p className="mt-1 [overflow-wrap:anywhere]">{theirW.champion !== null ? their.months[theirW.champion]!.title : `${bookCount(their)} ${bookCount(their) === 1 ? "month" : "months"} picked so far.`}</p>
            </div>
          </div>
          {!asking && (
            <ul className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-x-3 gap-y-3 text-sm" aria-label="Side by side">
              <li className="contents font-bold"><span className="text-right">{theirName}</span><span /><span>You</span></li>
              {MONTHS.map((m, i) => their.months[i] && (
                <li key={m} className="contents">
                  <span className="text-right leading-tight [overflow-wrap:anywhere]">{their.months[i]!.title}</span>
                  <span className="rounded-full bg-black/25 px-2 py-1 text-xs font-bold">{m.slice(0, 3)}</span>
                  <span className="leading-tight [overflow-wrap:anywhere]">{b.months[i]?.title ?? <button type="button" className="min-h-8 underline underline-offset-4" onClick={() => { setTarget(i); document.getElementById("bb-search")?.focus(); }}>Add yours</button>}</span>
                </li>
              ))}
            </ul>
          )}
          {!asking && shareBox}
        </div>
      )}
      <div className="glass-card grid gap-6 p-4 hover:!translate-y-0 sm:p-8 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
        <div className="min-w-0">
          {!asking && <div className="mb-4 flex gap-2" role="group" aria-label="Year">{years.map((y) => (
            <button key={y} type="button" aria-pressed={y === year} onClick={() => show(y)} className={`min-h-11 rounded-full px-5 font-bold ${y === year ? "bg-[#e8b84b] text-[#12241d]" : "border border-white/15 text-[var(--text-secondary)]"}`}>{y}</button>
          ))}</div>}
          <BookSearch key={`${year}-${target}`} onPick={add}
            label={asking ? `And you? Your best book of ${MONTHS[target]} ${year}` : `Best book you read in ${MONTHS[target]}`} />
          <p role="status" className="min-h-6 text-sm font-semibold text-[#f3cf7c]">{note}</p>
          {asking && their && their.months[target]?.title && <p className="text-sm text-[var(--text-secondary)]">{theirName} picked {their.months[target]!.title}. Not a {MONTHS[target]} reader? Pick another month below.</p>}
          <ul className="mt-2 grid grid-cols-6 gap-2 sm:gap-3" aria-label={`Your months in ${year}`}>{MONTHS.map((m, i) => {
            const book = b.months[i], on = i === target;
            return (
              <li key={m} className="relative">
                <button type="button" aria-pressed={on} aria-label={book ? `${m}: ${book.title}. Tap to change.` : `${m}: empty`} onClick={() => setTarget(i)}
                  className={`w-full rounded-lg p-1 ${on ? "bg-[#e8b84b] text-[#12241d]" : "text-[var(--text-muted)] hover:bg-white/5"}`}>
                  {book ? <Cover book={book} /> : <span className={`block aspect-[2/3] rounded-[3px] border-2 border-dashed ${on ? "border-[#12241d]/50" : "border-white/15"}`} />}
                  <span className="mt-1 block text-center text-xs font-bold">{m.slice(0, 3)}</span>
                </button>
                {book && on && <button type="button" aria-label={`Remove ${book.title}`} onClick={() => commit(setBook(b, i, null))} className="absolute -right-1 -top-1 h-8 w-8 rounded-full bg-black/85 text-white">×</button>}
              </li>
            );
          })}</ul>
          {count === 0 && !asking && <p className="mt-4 text-sm text-[var(--text-secondary)]">Start with any month you remember. Skipped months are fine.</p>}
          {count > 0 && (
            <div className="mt-6 space-y-4" data-testid="bb-rounds">
              <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{champion ? `Your book of ${year}: ${champion.title}` : "Now make them fight"}</h2>
              <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3, 4, 5].filter((i) => contenders(b, 1, i).some((x) => x !== null)).map((i) => <Match key={i} b={b} round={1} match={i} onPick={(s) => choose(1, i, s)} />)}</div>
              {W.w1.some((x) => x !== null) && <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2].filter((i) => contenders(b, 2, i).some((x) => x !== null)).map((i) => <Match key={i} b={b} round={2} match={i} onPick={(s) => choose(2, i, s)} />)}</div>}
              {W.w2.some((x) => x !== null) && <Match b={b} round={3} match={0} onPick={(s) => choose(3, 0, s)} />}
            </div>
          )}
        </div>
        <div ref={finish} className={`min-w-0 scroll-mt-20 ${count ? "" : "hidden lg:block"} ${champion ? "order-first lg:order-none" : ""}`}>
          <div className="lg:sticky lg:top-20">
            <canvas ref={canvas} width={POSTER.w} height={POSTER.h} role="img" aria-label={`Bracket image for ${year}, ${count} of 12 months filled`} className="mx-auto w-full max-w-[250px] rounded-2xl shadow-2xl lg:max-w-[280px]" />
            {count > 0 && !their && shareBox}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-[var(--text-muted)]">Covers load from <a href="https://en.wikipedia.org/" className="underline" rel="noopener nofollow" target="_blank">Wikipedia</a> into your browser and belong to their owners.</p>
    </section>
  );
}
