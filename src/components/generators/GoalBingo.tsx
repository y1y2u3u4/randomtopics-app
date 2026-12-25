"use client";

import { useEffect, useRef, useState } from "react";
import { goals } from "@/data/goals2027";
import {
  blank,
  fill,
  idPattern,
  keyPattern,
  lines,
  parseCard,
  themes,
  type Card,
  type Category,
} from "@/lib/goals2027";
import { exportCard } from "@/lib/drawGoalCard";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";

const path = "/2027-bingo-card";
const api = "/api" + path;
const primary = "rounded-xl px-4 py-2 font-bold bg-[var(--neon-cyan)] text-black disabled:opacity-50";
const chip = "rounded-xl px-3 py-2 border border-white/25 bg-[var(--bg-secondary)] disabled:opacity-50";
const event = (name: string) => track(name, { tool: "2027-bingo-card" });
const keyName = (id: string) => "rt-goal-key:" + id;
function read(name: string) {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
}
function write(name: string, value: string) {
  try {
    localStorage.setItem(name, value);
    return true;
  } catch {
    return false;
  }
}
async function request(id: string, key = "", card?: Card, version?: number) {
  const r = await fetch(api + (id ? "/" + id : ""), {
    method: card ? (id ? "PUT" : "POST") : "GET",
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(key ? { "x-edit-key": key } : {}) },
    body: card ? JSON.stringify({ card, version }) : undefined,
  });
  if (!r.ok)
    throw new Error(
      (
        {
          403: "Edit key rejected.",
          404: "Card not found or expired.",
          409: "Another device updated this card. Reload before editing.",
          429: "Too many requests. Try again later.",
        } as Record<number, string>
      )[r.status] || "Cannot reach the card service.",
    );
  return (await r.json()) as { id: string; card: Card; key?: string; version: number; editor: boolean };
}
function progress(card: Card) {
  return (
    card.cells.filter((c) => c.done).length +
    " / " +
    card.cells.length +
    " marked · " +
    lines(card).length +
    " lines"
  );
}

export function GoalGrid({ card, onCell }: { card: Card; onCell?: (i: number) => void }) {
  const [paper, accent, ink, tile, fontFamily] = themes[card.theme];
  return (
    <div
      className="rounded-2xl border p-2 sm:p-4"
      style={{
        background: paper,
        color: accent,
        borderColor: accent,
        fontFamily,
        containerType: "inline-size",
      }}
    >
      <div className="py-2 text-center font-bold text-2xl tracking-wide">✦　2027 Bingo　✦</div>
      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${card.size},minmax(0,1fr))` }}>
        {card.cells.map(({ text, done }, i) => (
          <button
            type="button"
            key={i}
            disabled={!onCell}
            aria-pressed={done}
            aria-label={text || "Add goal " + (i + 1)}
            onClick={() => onCell?.(i)}
            className="rounded-lg p-1 font-semibold leading-tight [overflow-wrap:anywhere] enabled:hover:brightness-125 enabled:focus-visible:outline-2"
            style={{
              minHeight: 98 / card.size + "cqw",
              fontSize: text.length > 36 ? "clamp(10px,2.3cqw,14px)" : "clamp(11px,3cqw,17px)",
              background: done ? accent : tile,
              color: done ? paper : ink,
              border: "1px solid " + accent + "88",
            }}
          >
            {done && <span className="block">✓</span>}
            {text || <span className="text-lg opacity-60">+</span>}
          </button>
        ))}
      </div>
      <p className="pt-2 text-center font-bold">{progress(card)}</p>
    </div>
  );
}

export default function GoalBingo({ shared = "" }: { shared?: string }) {
  const [card, setCard] = useState(blank());
  const [category, setCategory] = useState<Category>("Mix");
  const [source, setSource] = useState("");
  const [friend, setFriend] = useState<Card>();
  const [id, setId] = useState(shared);
  const [key, setKey] = useState("");
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState(false);
  const [message, say] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [selected, select] = useState(0);
  const [draft, setDraft] = useState("");
  const [edit, setEdit] = useState(true);
  const [win, setWin] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const created = useRef(false);
  const readonly = !!shared && !key;
  const local = "rt-goals-2027:" + source;
  useEffect(() => {
    let live = true;
    async function restore() {
      const from = new URLSearchParams(location.search).get("from") || "";
      const origin = !shared && idPattern.test(from) ? from : "";
      const name = shared ? "rt-goals-card:" + shared : "rt-goals-2027:" + origin;
      await Promise.resolve();
      if (!live) return;
      const hash = new URLSearchParams(location.hash.slice(1)).get("key");
      if (hash) history.replaceState(history.state, "", location.pathname + location.search);
      setSource(origin);
      if (origin)
        void request(origin)
          .then((r) => {
            if (live) setFriend(r.card);
          })
          .catch(() => {
            if (live) say("Your friend's card is unavailable.");
          });
      let saved;
      try {
        saved = JSON.parse(read(name) || "null");
      } catch {
        saved = null;
      }
      const target = shared || (idPattern.test(saved?.id) ? saved.id : "");
      const token = shared ? hash : read(keyName(target));
      const cached = !shared && parseCard(saved?.card);
      if (cached) {
        setCard(cached);
        created.current = true;
      }
      if (target) {
        try {
          const r = await request(target, token && keyPattern.test(token) ? token : "");
          if (!live) return;
          if (!shared && !r.editor) throw new Error("Edit access unavailable.");
          setId(target);
          setVersion(r.version);
          if (r.editor && token) {
            setKey(token);
            write(keyName(target), token);
          }
          const pending = r.editor && saved?.dirty && saved.id === target && parseCard(saved.card);
          if (pending) {
            setCard(pending);
            setDirty(true);
            setVersion(saved.version);
          } else setCard(r.card);
          if (shared) event("link_open");
          created.current = true;
        } catch (e) {
          if (!live) return;
          say(shared ? String(e) : "Showing your offline copy. Reload to reconnect before editing.");
          if (shared || cached) return;
        }
      }
      setReady(true);
    }
    void restore();
    return () => {
      live = false;
    };
  }, [shared]);

  function persist(next: Card, target = id, v = version, pending = !!target) {
    const name = shared ? "rt-goals-card:" + target : local;
    if (!write(name, JSON.stringify({ card: next, id: target, version: v, dirty: pending })))
      say("Browser storage unavailable. Download a copy before leaving.");
  }
  function reloadShared() {
    if (shared && key) location.hash = "key=" + key;
    location.reload();
  }

  function change(next: Card) {
    if (!ready || readonly || busy) return;
    if (!created.current && next.cells.some((c) => c.text.trim() && c.text !== "FREE")) {
      event("create");
      if (source) event("recipient_create");
      created.current = true;
    }
    if (lines(next).length > lines(card).length) {
      setWin(win + 1);
      event("complete");
    } else setWin(0);
    setCard(next);
    setDirty(!!id);
    say("");
    persist(next);
  }
  async function save() {
    setBusy(true);
    say("");
    try {
      const r = await request(id, key, card, version);
      if (r.key) {
        setKey(r.key);
        write(keyName(r.id), r.key);
        event("share_click");
      }
      setId(r.id);
      setVersion(r.version);
      setDirty(false);
      say("Shared card saved.");
      persist(card, r.id, r.version, false);
    } catch (e) {
      say(String(e));
    } finally {
      setBusy(false);
    }
  }
  function replace(text: string) {
    const cells = card.cells.slice();
    cells[selected] = { text, done: cells[selected].text === text && cells[selected].done };
    change({ ...card, cells });
  }
  function click(i: number) {
    const cell = card.cells[i];
    if (!edit && cell.text) {
      const cells = card.cells.slice();
      cells[i] = { ...cell, done: !cell.done };
      change({ ...card, cells });
    } else {
      select(i);
      setDraft(cell.text);
      dialog.current?.showModal();
    }
  }
  const publicUrl = id && ready ? location.origin + path + "/c/" + id : "";
  async function copy(privateLink: boolean) {
    if (!privateLink) event("share_click");
    const url = publicUrl + (privateLink ? "#key=" + key : "");
    if (await copyText(url))
      say(privateLink ? "Private edit link copied. Keep it safe." : "Public link copied.");
    else window.prompt("Copy this link", url);
  }
  const hasGoals = card.cells.some((c) => c.text && c.text !== "FREE");
  return (
    <div className="mx-auto max-w-xl space-y-3 px-3 text-sm">
      <style>{`
 #print-goals{display:none}
 @media print{body:has(#print-goals)>*:not(#print-goals){display:none!important}#print-goals{display:block;width:100%;max-height:94vh;object-fit:contain}}
 @media(prefers-reduced-motion:no-preference){@keyframes goal-pop{from{transform:scale(.6) rotate(-6deg)}60%{transform:scale(1.12)}to{transform:scale(1)}}.goal-win{animation:goal-pop .65s ease-out}}
 `}</style>
      {readonly ? (
        <a className={primary + " block text-center"} href={path + "?from=" + shared}>
          Make your own 2027 card &amp; send it to a friend
        </a>
      ) : (
        <fieldset disabled={!ready || busy} className="space-y-2">
          <div className="flex flex-wrap gap-2 justify-center">
            <select
              aria-label="Grid size"
              className={chip}
              value={card.size}
              onChange={(e) => {
                if (!hasGoals || confirm("Start a blank card at this size?"))
                  change(blank(Number(e.target.value), card.theme));
              }}
            >
              {[3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}×{n}
                </option>
              ))}
            </select>
            <select
              aria-label="Goal category"
              className={chip}
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
            >
              <option value="Mix">All ideas</option>
              {Object.keys(goals).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <button
              className={primary}
              onClick={() => {
                if (!hasGoals || confirm("Replace goals and reset their marks?"))
                  change(fill(card, category));
              }}
            >
              Fill card
            </button>
          </div>
          <div className="flex gap-2 justify-center">
            <select
              aria-label="Theme"
              className={chip}
              value={card.theme}
              onChange={(e) => change({ ...card, theme: e.target.value as Card["theme"] })}
            >
              {Object.keys(themes).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <button className={edit ? primary : chip} aria-pressed={edit} onClick={() => setEdit(true)}>
              Edit
            </button>
            <button className={edit ? chip : primary} aria-pressed={!edit} onClick={() => setEdit(false)}>
              Check off
            </button>
          </div>
          <p className="text-center">
            {edit ? "Tap a square to type or swap a goal." : "Tap a goal to mark it done or undo it."}
          </p>
        </fieldset>
      )}
      {message && <p role="status">{message}</p>}
      {dirty && message.includes("Another device") && (
        <button
          className={chip}
          onClick={() => {
            if (!confirm("Discard your unsaved changes and load the shared card?")) return;
            persist(card, id, version, false);
            reloadShared();
          }}
        >
          Discard changes and reload
        </button>
      )}
      {dirty && (
        <button disabled={busy} className={primary + " w-full"} onClick={save}>
          Save changes to shared card
        </button>
      )}
      {friend && (
        <div className="grid grid-cols-2 gap-2 text-center">
          <p className={chip}>
            You
            <br />
            {progress(card)}
          </p>
          <a className={chip} href={path + "/c/" + source}>
            Friend ↗<br />
            {progress(friend)}
          </a>
        </div>
      )}
      {win > 0 && (
        <p key={win} role="status" className="goal-win text-center text-xl font-bold text-amber-300">
          ✦ BINGO! Line complete ✦
        </p>
      )}
      {(!shared || ready) && <GoalGrid card={card} onCell={readonly || busy || !ready ? undefined : click} />}
      <dialog ref={dialog} className="m-auto rounded-2xl bg-slate-900 p-5 text-white backdrop:bg-black/70">
        <form method="dialog" className="space-y-4" onSubmit={() => replace(draft.trim())}>
          <label>
            Goal {selected + 1} · {draft.length}/80
            <input
              autoFocus
              className="block w-full rounded-lg border p-3 text-base"
              maxLength={80}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
          <button
            type="button"
            className={chip}
            onClick={() => {
              change(fill(card, category, selected));
              dialog.current?.close();
            }}
          >
            Swap for another
          </button>
          <div className="flex justify-between">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancel
            </button>
            <button className={primary}>Save goal</button>
          </div>
        </form>
      </dialog>
      {ready && !readonly && (
        <div className="space-y-2 text-center">
          {id ? (
            <>
              <button className={primary} disabled={dirty} onClick={() => copy(false)}>
                Copy public link
              </button>{" "}
              <button className={chip} onClick={() => copy(true)}>
                Copy private edit link
              </button>
              <p>
                Anyone with the private link can edit. Save it for yourself. Use the public link for friends.
              </p>
            </>
          ) : (
            <>
              <button className={primary} disabled={busy} onClick={save}>
                Create share link
              </button>
              <p>
                Saved on this device. Sharing stores one copy for 400 days. Anyone with the public link can
                see your goals.
              </p>
            </>
          )}
        </div>
      )}
      {ready &&
        [false, true].map((template) => {
          const output = template ? blank(card.size, card.theme) : card;
          return (
            <div key={String(template)} className="flex items-center justify-center gap-2">
              <b>{template ? "Blank template" : "Current card"}</b>
              <button className={chip} onClick={() => exportCard(output, false, template)}>
                PNG
              </button>
              <button className={chip} onClick={() => exportCard(output, true, template)}>
                Print / PDF
              </button>
            </div>
          );
        })}
    </div>
  );
}
