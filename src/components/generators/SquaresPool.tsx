"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  applyAction,
  cleanName,
  cleanSettings,
  countFor,
  DEFAULT_SETTINGS,
  newBoard,
  parseBoard,
  payoutSplit,
  winners,
  type SquaresAction,
  type SquaresBoard,
  type SquaresSettings,
} from "@/lib/squares";
import { SQUARES_EXAMPLES } from "@/data/squaresExamples";
import SquaresGrid from "./SquaresGrid";

const PATH = "/super-bowl-squares";
const NAME_KEY = "rt-squares-name";
const LOCAL_KEY = "rt-squares-local";
const adminKey = (id: string) => `rt-squares-admin:${id}`;
const Q_LABEL = ["Q1", "Halftime", "Q3", "Final"];

const store = {
  get(key: string) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* private mode */ } },
};

/** "$5", "5", "5.00 USD" → 5; anything else → null (price is free text). */
function priceNumber(price: string): number | null {
  const m = price.replace(/,/g, "").match(/\d+(\.\d+)?/);
  const n = m ? Number(m[0]) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}
const money = (n: number) => `$${n % 1 ? n.toFixed(2) : n}`;

type Mode = { kind: "setup" } | { kind: "online"; id: string } | { kind: "local" };
type ApiResult = { board?: unknown; version?: number; isAdmin?: boolean; id?: string; admin?: string; error?: string; code?: string };

async function api(url: string, init?: RequestInit): Promise<{ status: number; body: ApiResult }> {
  try {
    const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
    return { status: res.status, body: (await res.json().catch(() => ({}))) as ApiResult };
  } catch {
    return { status: 0, body: { error: "You seem to be offline." } };
  }
}

const inputCls =
  "mt-1 w-full rounded-xl bg-[var(--bg-secondary)] border border-white/10 px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]/60";
const labelCls = "text-xs uppercase tracking-widest text-[var(--text-muted)]";
const ghostBtn =
  "rounded-xl px-3.5 py-2 text-sm font-medium border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 disabled:opacity-40 transition-colors";
const primaryBtn = "rounded-xl px-5 py-2.5 text-sm font-semibold text-black bg-[var(--neon-cyan)] disabled:opacity-40";

export default function SquaresPool() {
  const [mode, setMode] = useState<Mode>({ kind: "setup" });
  const [board, setBoard] = useState<SquaresBoard | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [settings, setSettings] = useState<SquaresSettings>(DEFAULT_SETTINGS);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [confirmLock, setConfirmLock] = useState(false);
  const [copied, setCopied] = useState<"" | "share" | "admin">("");
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [printing, setPrinting] = useState(false);
  const busyRef = useRef(false);

  const flash = (tone: "ok" | "err", text: string) => setMessage({ tone, text });

  // ---- load from URL (?b=ID, #admin=TOKEN) ----------------------------------
  const load = useCallback(async (id: string, token: string | null, quiet = false) => {
    if (!quiet) setLoading(true);
    const { status, body } = await api(`/api/squares/${encodeURIComponent(id)}${token ? `?admin=${encodeURIComponent(token)}` : ""}`);
    if (!quiet) setLoading(false);
    if (status === 404) { setNotFound(true); return; }
    const parsed = parseBoard(body.board);
    if (parsed) { setBoard(parsed); setIsAdmin(!!body.isAdmin); setNotFound(false); }
    else if (!quiet) flash("err", body.error || "Could not load the board. Try again in a minute.");
  }, []);

  /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of the board from the URL and the name from localStorage */
  useEffect(() => {
    setName(store.get(NAME_KEY) ?? "");
    const params = new URLSearchParams(window.location.search);
    const id = params.get("b");
    if (id && /^[A-Za-z0-9]{10}$/.test(id)) {
      const hash = new URLSearchParams(window.location.hash.slice(1));
      const fromHash = hash.get("admin");
      if (fromHash) {
        store.set(adminKey(id), fromHash);
        window.history.replaceState(null, "", `${PATH}?b=${id}`);
      }
      const token = fromHash || store.get(adminKey(id));
      setAdminToken(token);
      setMode({ kind: "online", id });
      void load(id, token);
      track("squares_open", { admin: token ? 1 : 0 });
    } else if (params.get("local") === "1") {
      const saved = parseBoard(JSON.parse(store.get(LOCAL_KEY) || "null"));
      if (saved) { setBoard(saved); setIsAdmin(true); setMode({ kind: "local" }); }
    }
  }, [load]);
  /* eslint-enable react-hooks/set-state-in-effect */

  // ---- live refresh while the tab is visible ---------------------------------
  useEffect(() => {
    if (mode.kind !== "online") return;
    const tick = () => { if (document.visibilityState === "visible" && !busyRef.current) void load(mode.id, adminToken, true); };
    const timer = window.setInterval(tick, 15000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, [mode, adminToken, load]);

  // ---- actions ---------------------------------------------------------------
  const act = useCallback(async (action: SquaresAction, okText?: string): Promise<boolean> => {
    if (!board) return false;
    if (mode.kind === "local") {
      const result = applyAction(board, action, true);
      if ("error" in result) { flash("err", result.error); return false; }
      setBoard(result.board);
      store.set(LOCAL_KEY, JSON.stringify(result.board));
      if (okText) flash("ok", okText);
      return true;
    }
    if (mode.kind !== "online") return false;
    busyRef.current = true;
    setBusy(true);
    const { status, body } = await api(`/api/squares/${mode.id}`, {
      method: "POST",
      body: JSON.stringify({ action, admin: adminToken ?? undefined }),
    });
    busyRef.current = false;
    setBusy(false);
    const parsed = parseBoard(body.board);
    if (status === 200 && parsed) {
      setBoard(parsed);
      if (okText) flash("ok", okText);
      return true;
    }
    flash("err", body.error || "That didn't save. Check your connection and try again.");
    if (body.code === "TAKEN" || body.code === "LOCKED") void load(mode.id, adminToken, true);
    return false;
  }, [board, mode, adminToken, load]);

  const me = cleanName(name)?.toLowerCase() ?? "";
  const myCount = board && me ? countFor(board, me) : 0;

  async function onCell(cell: number) {
    if (!board) return;
    const sq = board.squares[cell];
    if (sq) { setSelected(selected === cell ? null : cell); return; }
    if (board.locked) { flash("err", "The board is locked: numbers are drawn, so squares can't change."); return; }
    const clean = cleanName(name);
    if (!clean) { flash("err", "Type your name first, then tap open squares."); document.getElementById("squares-name")?.focus(); return; }
    store.set(NAME_KEY, clean);
    setPending(cell);
    const ok = await act({ type: "claim", cell, name: clean });
    setPending(null);
    if (ok) {
      setMessage(null);
      track("squares_claim", { count: myCount + 1, local: mode.kind === "local" ? 1 : 0 });
    }
  }

  async function create(local = false) {
    const clean = cleanSettings(settings);
    if (!clean) { flash("err", "Check the title, team names and payouts (the four payouts must add up to 100%)."); return; }
    if (local) {
      const b = newBoard(clean);
      setBoard(b); setIsAdmin(true); setMode({ kind: "local" });
      store.set(LOCAL_KEY, JSON.stringify(b));
      window.history.pushState(null, "", `${PATH}?local=1`);
      track("squares_create", { local: 1 });
      return;
    }
    setBusy(true);
    const { status, body } = await api("/api/squares", { method: "POST", body: JSON.stringify({ settings: clean }) });
    setBusy(false);
    const parsed = parseBoard(body.board);
    if (status === 201 && body.id && body.admin && parsed) {
      store.set(adminKey(body.id), body.admin);
      setAdminToken(body.admin); setBoard(parsed); setIsAdmin(true); setMode({ kind: "online", id: body.id });
      window.history.pushState(null, "", `${PATH}?b=${body.id}`);
      flash("ok", "Board created. Send the share link to your group, and keep the private organizer link safe.");
      track("squares_create", { local: 0 });
    } else {
      flash("err", `${body.error || "Online boards are unavailable right now."} You can still make the board on this device and print it.`);
    }
  }

  function loadExample(i: number) {
    const ex = SQUARES_EXAMPLES[i];
    setBoard(ex.board); setIsAdmin(true); setMode({ kind: "local" });
    store.set(LOCAL_KEY, JSON.stringify(ex.board));
    window.history.pushState(null, "", `${PATH}?local=1`);
    setMessage({ tone: "ok", text: `Example loaded: ${ex.title}. Change anything; this copy lives only on this device.` });
    track("squares_demo", { example: i });
  }

  function newOne() {
    setBoard(null); setMode({ kind: "setup" }); setIsAdmin(false); setAdminToken(null); setSelected(null); setMessage(null);
    window.history.pushState(null, "", PATH);
  }

  const shareUrl = mode.kind === "online" ? `https://randomtopics.app${PATH}?b=${mode.id}` : "";
  const adminUrl = mode.kind === "online" && adminToken ? `${shareUrl}#admin=${adminToken}` : "";

  async function copy(which: "share" | "admin") {
    const ok = await copyText(which === "share" ? shareUrl : adminUrl);
    if (ok) { setCopied(which); window.setTimeout(() => setCopied(""), 1800); }
    track("squares_share", { which });
  }

  function print() {
    setPrinting(true);
    track("squares_print", { locked: board?.locked ? 1 : 0 });
    window.setTimeout(() => { window.print(); setPrinting(false); }, 50);
  }

  // ---- derived ---------------------------------------------------------------
  const claimed = board ? board.squares.filter(Boolean).length : 0;
  const paid = board ? board.squares.filter((s) => s?.paid).length : 0;
  const unit = board ? priceNumber(board.price) : null;
  const pot = unit ? unit * claimed : null;
  const split = useMemo(() => (board && pot ? payoutSplit(board, pot) : null), [board, pot]);
  const wins = board ? winners(board) : [];
  const sel = board && selected !== null ? board.squares[selected] : null;

  // ---- setup view -----------------------------------------------------------
  if (mode.kind === "setup" || (!board && !loading && !notFound)) {
    const set = (patch: Partial<SquaresSettings>) => setSettings((s) => ({ ...s, ...patch }));
    const payoutSum = settings.payouts.reduce((a, b) => a + (Number(b) || 0), 0);
    return (
      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] items-start">
        <div className="rounded-2xl border border-white/10 bg-[var(--bg-card,rgba(255,255,255,0.03))] p-4 sm:p-5">
          <label className="block">
            <span className={labelCls}>Pool name</span>
            <input className={inputCls} value={settings.title} maxLength={60} onChange={(e) => set({ title: e.target.value })} />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelCls}>Top team</span>
              <input className={inputCls} value={settings.home} maxLength={20} onChange={(e) => set({ home: e.target.value })} />
            </label>
            <label className="block">
              <span className={labelCls}>Side team</span>
              <input className={inputCls} value={settings.away} maxLength={20} onChange={(e) => set({ away: e.target.value })} />
            </label>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelCls}>Per square (optional)</span>
              <input className={inputCls} value={settings.price} maxLength={12} placeholder="$5" onChange={(e) => set({ price: e.target.value })} />
            </label>
            <label className="block">
              <span className={labelCls}>Max per person</span>
              <span className="relative block">
                <select
                  className={`${inputCls} appearance-none pr-10 cursor-pointer`}
                  value={settings.maxPerPerson}
                  onChange={(e) => set({ maxPerPerson: Number(e.target.value) })}
                >
                  {[0, 1, 2, 3, 4, 5, 10, 20].map((n) => (
                    <option key={n} value={n} className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">{n === 0 ? "No limit" : `${n} square${n === 1 ? "" : "s"}`}</option>
                  ))}
                </select>
                <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]">
                  <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </label>
          </div>
          <fieldset className="mt-3">
            <legend className={labelCls}>Payout split (% of the pot)</legend>
            <div className="mt-1 grid grid-cols-4 gap-2">
              {Q_LABEL.map((q, i) => (
                <label key={q} className="block text-center">
                  <span className="text-[11px] text-[var(--text-muted)]">{q}</span>
                  <input
                    className={`${inputCls} text-center`}
                    inputMode="numeric"
                    value={settings.payouts[i]}
                    onChange={(e) => {
                      const p = [...settings.payouts] as SquaresSettings["payouts"];
                      p[i] = Math.max(0, Math.min(100, Math.round(Number(e.target.value.replace(/\D/g, "")) || 0)));
                      set({ payouts: p });
                    }}
                  />
                </label>
              ))}
            </div>
            <p className={`mt-1 text-xs ${payoutSum === 100 ? "text-[var(--text-muted)]" : "text-[var(--neon-pink)]"}`}>
              {payoutSum === 100 ? "Common splits: 25/25/25/25 or 20/20/20/40." : `Adds up to ${payoutSum}%. Make it 100%.`}
            </p>
          </fieldset>
          <button type="button" className={`${primaryBtn} mt-4 w-full`} disabled={busy || payoutSum !== 100} onClick={() => create(false)}>
            {busy ? "Creating…" : "Create board & get share link"}
          </button>
          <button type="button" className="mt-2 w-full text-xs text-[var(--text-muted)] underline" onClick={() => create(true)}>
            Or fill it in myself on this device and print it
          </button>
          {message && <p className={`mt-3 text-sm ${message.tone === "err" ? "text-[var(--neon-pink)]" : "text-[var(--neon-green)]"}`}>{message.text}</p>}
        </div>
        <div className="rounded-2xl border border-white/10 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs text-[var(--text-muted)]">See a finished pool:</span>
            {SQUARES_EXAMPLES.map((ex, i) => (
              <button key={ex.title} type="button" className="rounded-full border border-white/10 px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50" onClick={() => loadExample(i)}>
                {ex.chip}
              </button>
            ))}
          </div>
          <SquaresGrid board={newBoard(cleanSettings(settings) ?? DEFAULT_SETTINGS)} compact />
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Players tap a square to put their name in it. When the board is full, you draw the numbers 0–9 for each team at random.
          </p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="rounded-2xl border border-white/10 p-6 text-center">
        <p className="text-[var(--text-primary)] font-semibold">This board doesn&apos;t exist or was removed.</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Boards are deleted 150 days after their last change. Ask the organizer for a new link.</p>
        <button type="button" className={`${primaryBtn} mt-4`} onClick={newOne}>Start a new board</button>
      </div>
    );
  }

  if (!board) {
    return <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center text-sm text-[var(--text-muted)]">Loading the board…</div>;
  }

  // ---- board view -----------------------------------------------------------
  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] items-start">
      <div className="rounded-2xl border border-white/10 p-3 sm:p-4 print:border-0 print:p-0" {...(printing ? { "data-squares-print": "" } : {})}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-lg font-bold text-[var(--text-primary)] print:text-black">{board.title}</h2>
          <span className="text-xs text-[var(--text-muted)] print:text-neutral-700">
            {claimed}/100 taken{board.price ? ` · ${board.price} a square` : ""}{board.locked ? " · numbers drawn" : ""}
          </span>
        </div>
        <SquaresGrid board={board} onCell={onCell} selected={selected} mine={me} pending={pending} />
        <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2">
          {wins.map((w, i) => {
            const score = board.scores[i];
            return (
              <div key={w.label} className={`rounded-xl border px-2 py-2 text-center ${w.name ? "border-[var(--neon-yellow)]/50 bg-[var(--neon-yellow)]/10" : "border-white/10"} print:border-neutral-400 print:bg-white`}>
                <div className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] print:text-neutral-600">{w.label}</div>
                <div className="font-mono text-xs text-[var(--text-secondary)] print:text-black">{score ? `${score.home}–${score.away}` : "–"}</div>
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate print:text-black">{w.name ?? (score && w.cell !== null ? "Open square" : "")}</div>
                {split && <div className="text-[10px] text-[var(--neon-yellow)] print:text-black">{money(split[i])}</div>}
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-[var(--text-muted)] print:text-neutral-600">
          Winner = last digit of {board.home}&apos;s score across the top, last digit of {board.away}&apos;s score down the side.
        </p>
      </div>

      <div className="space-y-4 print:hidden">
        {message && (
          <p role="status" className={`rounded-xl border px-3.5 py-2.5 text-sm ${message.tone === "err" ? "border-[var(--neon-pink)]/40 text-[var(--neon-pink)]" : "border-[var(--neon-green)]/40 text-[var(--neon-green)]"}`}>
            {message.text}
          </p>
        )}

        {!board.locked && (
          <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3.5 py-3">
            <label className="block">
              <span className={labelCls}>{isAdmin ? "Claim squares as" : "Your name"}</span>
              <input id="squares-name" className={inputCls} value={name} maxLength={24} placeholder="Type a name, then tap open squares" onChange={(e) => setName(e.target.value)} />
            </label>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              {me ? `${cleanName(name)} has ${myCount} square${myCount === 1 ? "" : "s"}` : "Tap any + square to claim it."}
              {board.maxPerPerson ? ` · limit ${board.maxPerPerson} per person` : ""}
            </p>
          </div>
        )}

        {mode.kind === "online" && (
          <div className="rounded-xl border border-white/10 px-3.5 py-3 space-y-2">
            <div className={labelCls}>Share with your group</div>
            <div className="flex gap-2">
              <input readOnly className={`${inputCls} mt-0 font-mono text-xs`} value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className={ghostBtn} onClick={() => copy("share")}>{copied === "share" ? "Copied" : "Copy"}</button>
            </div>
            {isAdmin && adminUrl && (
              <>
                <div className={`${labelCls} pt-1`}>Your private organizer link</div>
                <div className="flex gap-2">
                  <input readOnly className={`${inputCls} mt-0 font-mono text-xs`} value={adminUrl} onFocus={(e) => e.currentTarget.select()} />
                  <button type="button" className={ghostBtn} onClick={() => copy("admin")}>{copied === "admin" ? "Copied" : "Copy"}</button>
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">Don&apos;t share this one. It lets you lock the board, draw numbers and enter scores from any device.</p>
              </>
            )}
          </div>
        )}
        {mode.kind === "local" && (
          <p className="rounded-xl border border-[var(--neon-yellow)]/40 bg-[rgba(255,230,0,0.06)] px-3.5 py-3 text-xs text-[var(--text-secondary)]">
            This board is saved only in this browser. Fill in names yourself and print it, or{" "}
            <button type="button" className="underline" onClick={newOne}>create an online board</button> so players can claim their own squares.
          </p>
        )}

        {isAdmin && sel && selected !== null && (
          <div className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3.5 py-3">
            <div className="text-sm text-[var(--text-primary)]"><b>{sel.n}</b> · square {Math.floor(selected / 10) + 1}-{(selected % 10) + 1}</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={ghostBtn} disabled={busy} onClick={() => act({ type: "paid", cell: selected, paid: !sel.paid })}>
                {sel.paid ? "Mark unpaid" : "Mark paid"}
              </button>
              {!board.locked && (
                <button type="button" className={ghostBtn} disabled={busy} onClick={async () => { if (await act({ type: "unclaim", cell: selected })) setSelected(null); }}>
                  Clear square
                </button>
              )}
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="rounded-xl border border-white/10 px-3.5 py-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className={labelCls}>Organizer</span>
              <span className="text-xs text-[var(--text-muted)]">{paid}/{claimed} paid</span>
            </div>
            {!board.locked ? (
              <>
                {claimed < 100 && (
                  <button type="button" className={`${ghostBtn} w-full`} disabled={busy} onClick={() => act({ type: "fill", name: "House" }, `Filled ${100 - claimed} open squares with "House".`)}>
                    Fill {100 - claimed} open square{100 - claimed === 1 ? "" : "s"} with &ldquo;House&rdquo;
                  </button>
                )}
                {!confirmLock ? (
                  <button type="button" className={`${primaryBtn} w-full`} disabled={busy} onClick={() => setConfirmLock(true)}>
                    Lock board &amp; draw numbers
                  </button>
                ) : (
                  <div className="rounded-xl border border-[var(--neon-yellow)]/40 p-3 text-sm text-[var(--text-secondary)]">
                    {claimed < 100 ? `${100 - claimed} squares are still open. ` : ""}After the draw nobody can change squares. Draw now?
                    <div className="mt-2 flex gap-2">
                      <button type="button" className={primaryBtn} disabled={busy} onClick={async () => { setConfirmLock(false); if (await act({ type: "lock" }, "Numbers drawn. Everyone with the link sees them now.")) track("squares_lock", { claimed }); }}>
                        Yes, draw numbers
                      </button>
                      <button type="button" className={ghostBtn} onClick={() => setConfirmLock(false)}>Cancel</button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <ScoreForm board={board} busy={busy} onSave={async (q, score) => { if (await act({ type: "score", q, score }, score ? `${Q_LABEL[q]} score saved.` : `${Q_LABEL[q]} score cleared.`)) track("squares_score", { q }); }} />
            )}
            <TeamsForm board={board} busy={busy} onSave={(patch) => act({ type: "settings", settings: patch }, "Saved.")} />
            {board.locked && board.scores.every((s) => s === null) && (
              <button type="button" className="text-xs text-[var(--text-muted)] underline" disabled={busy} onClick={() => act({ type: "unlock" }, "Unlocked. The numbers were cleared.")}>
                Unlock and clear the numbers
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button type="button" className={ghostBtn} onClick={print}>Print / save PDF</button>
          <button type="button" className={ghostBtn} onClick={newOne}>New board</button>
        </div>
      </div>
    </div>
  );
}

function ScoreForm({ board, busy, onSave }: { board: SquaresBoard; busy: boolean; onSave: (q: 0 | 1 | 2 | 3, score: { home: number; away: number } | null) => void }) {
  const [draft, setDraft] = useState(() => board.scores.map((s) => ({ home: s ? String(s.home) : "", away: s ? String(s.away) : "" })));
  return (
    <div>
      <div className={labelCls}>Scores at the end of each quarter</div>
      <div className="mt-1 grid grid-cols-[auto_1fr_1fr_auto] items-center gap-x-2 gap-y-1.5 text-xs">
        <span />
        <span className="truncate text-[var(--neon-cyan)]">{board.home}</span>
        <span className="truncate text-[var(--neon-pink)]">{board.away}</span>
        <span />
        {Q_LABEL.map((q, i) => {
          const d = draft[i];
          const valid = /^\d{1,3}$/.test(d.home) && /^\d{1,3}$/.test(d.away);
          const update = (k: "home" | "away", v: string) => setDraft((all) => all.map((x, j) => (j === i ? { ...x, [k]: v.replace(/\D/g, "").slice(0, 3) } : x)));
          return [
            <span key={`l${q}`} className="text-[var(--text-muted)] w-14">{q}</span>,
            <input key={`h${q}`} aria-label={`${board.home} score ${q}`} inputMode="numeric" className={`${inputCls} mt-0 py-1.5 text-center`} value={d.home} onChange={(e) => update("home", e.target.value)} />,
            <input key={`a${q}`} aria-label={`${board.away} score ${q}`} inputMode="numeric" className={`${inputCls} mt-0 py-1.5 text-center`} value={d.away} onChange={(e) => update("away", e.target.value)} />,
            <button
              key={`s${q}`}
              type="button"
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 disabled:opacity-40"
              disabled={busy || (!valid && !(d.home === "" && d.away === "" && board.scores[i]))}
              onClick={() => onSave(i as 0 | 1 | 2 | 3, valid ? { home: Number(d.home), away: Number(d.away) } : null)}
            >
              {valid || !board.scores[i] ? "Save" : "Clear"}
            </button>,
          ];
        })}
      </div>
      <p className="mt-1 text-[11px] text-[var(--text-muted)]">Enter the running total, e.g. 14–10 at halftime. Winners light up on everyone&apos;s board.</p>
    </div>
  );
}

function TeamsForm({ board, busy, onSave }: { board: SquaresBoard; busy: boolean; onSave: (patch: Partial<SquaresSettings>) => void }) {
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState(board.home);
  const [away, setAway] = useState(board.away);
  const [title, setTitle] = useState(board.title);
  const [price, setPrice] = useState(board.price);
  if (!open) {
    return (
      <button type="button" className="text-xs text-[var(--text-muted)] underline" onClick={() => setOpen(true)}>
        Edit pool name, teams or price
      </button>
    );
  }
  return (
    <div className="space-y-2">
      <input className={inputCls} aria-label="Pool name" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} />
      <div className="grid grid-cols-3 gap-2">
        <input className={inputCls} aria-label="Top team" value={home} maxLength={20} onChange={(e) => setHome(e.target.value)} />
        <input className={inputCls} aria-label="Side team" value={away} maxLength={20} onChange={(e) => setAway(e.target.value)} />
        <input className={inputCls} aria-label="Price per square" value={price} maxLength={12} placeholder="$5" onChange={(e) => setPrice(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button type="button" className={ghostBtn} disabled={busy} onClick={() => { onSave({ title, home, away, price }); setOpen(false); }}>Save</button>
        <button type="button" className={ghostBtn} onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </div>
  );
}
