"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { inviteQr } from "@/lib/phone-down/qr";
import { track } from "@/lib/track";
import Result from "./Result";
import { useSensors } from "./useSensors";

const api = "/api/phone-down";
const path = "/phone-down-challenge";
const primary = "min-h-11 rounded-xl bg-[var(--neon-cyan)] px-4 py-3 font-bold text-black disabled:opacity-50";
const secondary = "min-h-11 rounded-xl border border-white/20 px-3 text-sm disabled:opacity-50";
type Reason = "hidden" | "motion";
type Player = { seat: number; nickname: string };
type Room = {
  id: string; seat: number; players: Player[]; now: string; started_at: string | null;
  loser: (Player & { out_reason: Reason | "disconnect"; out_at: string }) | null;
};
type Session = { id: string; token: string };

function Invite({ url }: { url: string }) {
  const [message, setMessage] = useState("");
  const qr = useMemo(() => url.length <= 106 ? inviteQr(url) : null, [url]);
  return <>
    {qr && <svg role="img" aria-label="Scan to join the table" className="mx-auto w-[180px] rounded-xl bg-white" viewBox="-4 -4 45 45" shapeRendering="crispEdges">
      <path fill="black" d={qr.map((row, y) => row.map((dark, x) => dark ? `M${x} ${y}h1v1h-1z` : "").join("")).join("")} />
    </svg>}
    <button className={secondary + " wrap-anywhere"} onClick={async () => setMessage(await copyText(url) ? "Link copied!" : url)}>{message || "Copy link"}</button>
  </>;
}

class TableError extends Error {}

async function request(payload: object): Promise<Room> {
  const response = await fetch(api, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
  });
  const data = await response.json();
  if (response.status === 409) throw new TableError(data.error);
  if (!response.ok) throw new Error(data.error || "Please retry.");
  return data;
}

function sendOut(session: Session, reason: Reason) {
  const body = JSON.stringify({ ...session, reason, action: "out" });
  try {
    if (navigator.sendBeacon?.(api, new Blob([body], { type: "application/json" }))) return;
  } catch {}
  void fetch(api, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {});
}

export default function Challenge() {
  const params = useSearchParams();
  const invite = params.get("r");
  const shared = !!invite || params.get("from") === "share";
  const [solo, setSolo] = useState(false);
  const [name, setName] = useState("");
  const [session, setSession] = useState<Session>();
  const [room, setRoom] = useState<Room>();
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [focus, setFocus] = useState<{ survivedMs: number; reason: Reason | "finish" }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef<Reason | null>(null);
  const opened = useRef(false);
  const finished = !!(room?.loser || focus);
  const mode = solo ? "solo" : "table";

  useEffect(() => {
    if (shared && !opened.current) {
      opened.current = true;
      track("phone_down_shared_open");
    }
  }, [shared]);

  const apply = useCallback((data: Room) => {
    setError("");
    setRoom(data);
    if (data.started_at) {
      const localStart = Date.now() + Date.parse(data.started_at) - Date.parse(data.now);
      setStart(old => old ?? localStart);
      setNow(Date.now());
    }
  }, []);

  async function enter(action: "create" | "join" | "start") {
    setBusy(true);
    setError("");
    try {
      if (action === "start") {
        apply(await request({ ...session, action }));
        return;
      }
      let token = crypto.randomUUID().replaceAll("-", "");
      if (action === "join") {
        try {
          const saved = localStorage.getItem("phone-down:" + invite);
          if (saved && /^[a-f0-9]{32}$/.test(saved)) token = saved;
        } catch {}
      }
      const data = await request({ action, token, name, id: action === "join" ? invite : undefined });
      try { localStorage.setItem("phone-down:" + data.id, token); } catch {}
      pending.current = null;
      setStart(null);
      setSession({ id: data.id, token });
      apply(data);
      if (shared && action === "create") track("phone_down_create_own");
    } catch (e) { setError(e instanceof Error ? e.message : "Please retry."); }
    finally { setBusy(false); }
  }

  const out = useCallback((reason: Reason) => {
    if (pending.current || start === null) return;
    pending.current = reason;
    if (session) sendOut(session, reason);
    else setFocus({ survivedMs: Date.now() - start, reason });
  }, [session, start]);
  const sensors = useSensors(finished ? null : start, out);

  useEffect(() => {
    if (!session || finished) return;
    let active = true;
    let polling = false;
    async function poll() {
      if (document.hidden || polling) return;
      polling = true;
      try {
        const reason = pending.current;
        const data = await request(reason ? { ...session, action: "out", reason }
          : { ...session, action: start === null ? "state" : "heartbeat" });
        if (active) apply(data);
      } catch (e) {
        if (!active) return;
        if (e instanceof TableError) {
          setSession(undefined);
          setRoom(undefined);
          setStart(null);
          setError(e.message);
        } else setError("Reconnecting… Keep this tab visible.");
      } finally { polling = false; }
    }
    const timer = setInterval(poll, start === null ? 2000 : 3000);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("online", poll);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("online", poll);
    };
  }, [session, start, finished, apply]);

  useEffect(() => {
    if (start === null || finished) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [start, finished]);

  useEffect(() => {
    if (start === null) return;
    if (finished) track("phone_down_finish", { mode });
    else {
      track("phone_down_start", { mode });
      if (shared) track("phone_down_shared_start", { mode });
    }
  }, [start, finished, mode, shared]);

  function beginSolo(event: React.MouseEvent) {
    const time = event.timeStamp > 1e12 ? event.timeStamp : performance.timeOrigin + event.timeStamp;
    pending.current = null;
    setFocus(undefined);
    setError("");
    setNow(time);
    setStart(time + 10000);
  }

  const elapsed = now - (start ?? now);
  const seconds = Math.floor(Math.max(0, elapsed) / 1000);
  const clock = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
  const motion = sensors.motion ? <p className="text-sm">Motion on ✓</p> : <>
    <button className={secondary} onClick={sensors.enableMotion}>Also catch pick-ups (motion)</button>
    {sensors.hint && <p className="text-xs">{sensors.hint}</p>}
  </>;
  const loser = room?.loser;
  const result = loser && room?.started_at ? {
    loserName: loser.nickname, reason: loser.out_reason, survivedMs: Date.parse(loser.out_at) - Date.parse(room.started_at),
  } : focus;

  return <div className="mx-auto max-w-md px-3 text-center">
    {result ? <div className="glass-card p-4">
      <Result {...result} replay={solo ? beginSolo : () => { if (!busy) void enter("create"); }} />
    </div> : start !== null ? (
      <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-[#04090e] px-4 text-slate-300">
        <span className="size-3 rounded-full bg-teal-300 motion-safe:animate-pulse" />
        <p>{elapsed < 0 ? "Put your phone face down" : solo ? "Focus time" : room?.players.length + " phones down"}</p>
        <p className="font-mono text-[clamp(2rem,15vw,6rem)] tabular-nums">{elapsed < 0 ? Math.ceil(-elapsed / 1000) : clock}</p>
        {sensors.wakeTip && <p>Set Auto-Lock to Never/longer for this game</p>}
        {solo && elapsed >= 0 && <button className={secondary} onClick={() => setFocus({ survivedMs: elapsed, reason: "finish" })}>Finish</button>}
        {error && <p role="alert">{error}</p>}
        <p className="text-xs">Never play while driving.</p>
      </div>
    ) : room ? (
      <div className="glass-card grid gap-2 p-3">
        <Invite url={location.origin + path + "?r=" + room.id} />
        <p className="max-h-14 overflow-auto text-sm wrap-anywhere">{room.players.length}/20 · {room.players.map(p => p.nickname).join(" · ")}</p>
        {motion}
        {room.seat === 1 ? <button className={primary} disabled={busy || room.players.length < 2} onClick={() => enter("start")}>{room.players.length < 2 ? "Waiting for a friend…" : "Start"}</button> : <p>Waiting for the host to start…</p>}
      </div>
    ) : (
      <div className="glass-card grid gap-3 bg-linear-to-br from-cyan-400/15 to-violet-400/15 p-4">
        <div className="grid grid-cols-2 gap-2">{["Table", "Solo"].map((label, i) =>
          <button className={secondary + " aria-pressed:bg-white/15"} key={label} disabled={busy} aria-pressed={solo === !!i} onClick={() => { setSolo(!!i); setError(""); }}>{label}</button>)}</div>
        {solo ? <>
          {motion}
          <button className={primary} onClick={beginSolo}>Start focus timer</button>
        </> : <>
          <input className={secondary} aria-label="Nickname" maxLength={24} value={name} onChange={e => setName(e.target.value)} placeholder="Nickname (optional)" />
          {invite && /^[0-9a-f]{32}$/.test(invite) && <button className={primary} disabled={busy} onClick={() => enter("join")}>Join this table</button>}
          <button className={primary} disabled={busy} onClick={() => enter("create")}>{shared ? "Start your own table" : "Start a table"}</button>
        </>}
      </div>
    )}
    {error && (finished || start === null) && <p role="alert">{error}</p>}
  </div>;
}
