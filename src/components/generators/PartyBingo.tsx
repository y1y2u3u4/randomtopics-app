"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categories, deal, idPattern, type Category } from "@/lib/superBowlBingo";
import { winningLine } from "@/lib/bingoCards";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { BingoCard } from "./BingoCard";
import { usePartyPrint } from "./PartyPrint";

const path = "/super-bowl-bingo";
const primary = "block min-h-11 rounded-xl bg-[var(--neon-cyan)] px-4 py-3 text-center text-sm font-semibold text-black disabled:opacity-50";
const field = "min-h-11 rounded-xl border border-white/20 bg-[var(--bg-secondary)] px-3 text-sm";
const originKey = "party-bingo-invite";
const message = (e: unknown) => e instanceof Error ? e.message : "Check your connection and try again.";

async function request<T>(body: object): Promise<T> {
  const response = await fetch("/api/super-bowl-bingo", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Please try again.");
  return result;
}

export default function PartyBingo() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>("Mixed");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { portal, print } = usePartyPrint();

  async function create() {
    setBusy(true);
    try {
      const { id } = await request<{ id: string }>({ action: "create", category });
      track("bingo_create");
      let recipient = new URLSearchParams(location.search).get("invite") === "1";
      try { recipient ||= !!localStorage.getItem(originKey); } catch {}
      if (recipient) track("bingo_recipient_create");
      router.push(path + "/g/" + id + "?host=1");
    } catch (e) { setError(message(e)); setBusy(false); }
  }

  function batch(count: number) {
    print(deal(category, count).map(card => (
      <BingoCard key={card.id} card={card} title={"Super Bowl Bingo · " + category} path={path} header size={5} style="ink" print={1.5} />
    )));
  }

  return (
    <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-white/10 p-4">
      <label className="block text-sm">Card category
        <select className={field + " mt-1 w-full"} value={category} onChange={e => setCategory(e.target.value as Category)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
      </label>
      <h2 className="font-bold">Play together</h2>
      <p className="text-sm">Send one link. Everyone gets a different card and can tap along on their phone.</p>
      <button className={primary + " w-full"} disabled={busy} onClick={create}>{busy ? "Creating…" : "Create game"}</button>
      {error && <p role="alert">{error}</p>}
      <h2 className="font-bold">Print</h2>
      <div className="flex gap-2">{[10, 20, 30].map(n => <button key={n} className={field + " flex-1"} onClick={() => batch(n)}>{n} cards</button>)}</div>
      {portal}
    </div>
  );
}

type State = { card: string[]; seat: number; marks: number[]; winners: string[]; won: boolean; completed: boolean };

export function BingoRoom({ id }: { id: string }) {
  const [game, setGame] = useState<State>();
  const [name, setName] = useState("");
  const [invitedPlayer, setInvitedPlayer] = useState(false);
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const token = useRef("");
  const revision = useRef(0);
  const marks = useRef<number[]>([]);
  const pending = useRef(0);
  const queue = useRef(Promise.resolve());
  const key = "party-bingo:" + id;

  function apply(state: State) {
    marks.current = state.marks;
    setGame(state);
  }

  useEffect(() => {
    let active = true;
    const url = location.origin + path + "/g/" + id;
    const invited = !new URLSearchParams(location.search).has("host");
    let saved = "";
    try {
      saved = localStorage.getItem(key) || "";
      if (invited) localStorage.setItem(originKey, "1");
    } catch {}
    token.current = idPattern.test(saved) ? saved : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
    Promise.resolve().then(() => {
      if (!active) return;
      setInvitedPlayer(invited);
      setLink(url);
      if (invited) track("bingo_link_open");
      if (saved && saved === token.current) {
        const version = revision.current;
        request<State>({ action: "poll", id, token: saved }).then(state => {
          if (active && version === revision.current) apply(state);
        }).catch(e => { if (active) setStatus(message(e)); });
      }
    });
    return () => { active = false; };
  }, [id, key]);

  const joined = !!game;
  useEffect(() => {
    if (!joined || busy) return;
    let active = true;
    const timer = setInterval(async () => {
      if (pending.current) return;
      const version = ++revision.current;
      try {
        const state = await request<State>({ action: "poll", id, token: token.current });
        if (active && version === revision.current) { apply(state); setStatus(""); }
      } catch (e) { if (active) setStatus(message(e)); }
    }, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [id, joined, busy]);

  async function join() {
    if (busy || !token.current) return;
    ++revision.current;
    setBusy(true);
    setStatus("");
    try {
      const state = await request<State>({ action: "join", name, id, token: token.current });
      try { localStorage.setItem(key, token.current); } catch {}
      apply(state);
    } catch (e) { setStatus(message(e)); } finally { setBusy(false); }
  }

  // Taps show at once and are saved in order, so a quick second tap is never dropped.
  function mark(cell: number) {
    if (cell === 12 || !game || game.won) return;
    const selected = !marks.current.includes(cell);
    marks.current = selected ? [...marks.current, cell] : marks.current.filter(x => x !== cell);
    const next = marks.current;
    setGame(g => g && { ...g, marks: next });
    ++revision.current;
    ++pending.current;
    queue.current = queue.current.then(async () => {
      let state: State | undefined;
      let failure = "";
      try {
        state = await request<State>({ action: "mark", cell, selected, id, token: token.current });
        if (state.completed) track("bingo_complete");
      } catch (e) {
        failure = message(e);
        state = await request<State>({ action: "poll", id, token: token.current }).catch(() => undefined);
      }
      --pending.current;
      if (state && (!pending.current || state.won)) apply(state);
      setStatus(failure);
    });
  }

  async function share() {
    track("bingo_share_click");
    setStatus(await copyText(link) ? "Game link copied." : "Select and copy the link below.");
  }

  const sharing = (
    <div className="space-y-2">
      <button disabled={!link} className={game ? field : primary + " w-full"} onClick={share}>Share current game link</button>
      <input className={field + " w-full"} readOnly value={link} aria-label="Game link" onFocus={e => e.target.select()} />
    </div>
  );

  return (
    <main className="mx-auto max-w-md space-y-3 px-4 py-5">
      <h1 className="text-2xl font-bold">Super Bowl Bingo</h1>
      {game?.won && <a className={primary} href={path + (invitedPlayer ? "?invite=1" : "")}>Make your own game and send it to a friend</a>}
      {!game && invitedPlayer && <p>A friend invited you to their watch party. Get your own card, tap squares as you spot them, and be first to five in a line. Free, no sign-up.</p>}
      {!game && !invitedPlayer && sharing}
      {!game ? (
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); void join(); }}>
          <label>Nickname (optional, visible to players)
            <input className={field + " mt-2 w-full"} maxLength={24} value={name} onChange={e => setName(e.target.value)} />
          </label>
          <button disabled={!link || busy} className={primary + " w-full"}>Get my card</button>
        </form>
      ) : (
        <>
          <p className="text-sm">{game.won ? "You got BINGO!" : "Tap what you spot. Tap again to undo. Five in a line wins."}</p>
            <BingoCard path={path} card={{ id: game.seat, cells: game.card.map((text, i) => ({ text, free: i === 12 })) }}
              title="Super Bowl Bingo" header size={5} style="classic" marked={new Set(game.marks)}
              win={winningLine(new Set(game.marks), 5)} onMark={game.won ? undefined : mark} />
          {sharing}
          <h2 className="font-bold">Bingo roll call</h2>
          <RollCall winners={game.winners} />
        </>
      )}
      <p role="status">{status}</p>
    </main>
  );
}

export function RollCall({ winners }: { winners: string[] }) {
  return <ul aria-live="polite">{winners.map((winner, i) => <li key={i}><bdi>{winner}</bdi> got BINGO</li>)}</ul>;
}
