"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import { pickerItems, pickerPool, pickItems, countryDisplay, type PickerKind, type PickerItem } from "@/data/randomPickers";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import CountryPassportToy from "@/components/toy/CountryPassportToy";
import { TOY_PLAY_NEXT, type ToyPlayNextRoute } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import {
  exportToyCardBlob,
  renderRandomObjectCardBlob,
  renderRandomStateCardBlob,
} from "@/lib/toy/shareCard";

const groupLabels: Record<string, string> = {home:"Home", kitchen:"Kitchen", desk:"Desk & school", workshop:"Workshop", outdoors:"Outdoors", travel:"Travel", northeast:"Northeast", midwest:"Midwest", south:"South", west:"West", fantasy:"Fantasy", modern:"Modern", scifi:"Sci-fi"};

export interface RandomPickerToyMode {
  route: ToyPlayNextRoute;
  toolType: string;
  playNextHeading: string;
  badgeEmoji: string;
  badgeLabel: string;
}

export default function RandomPicker({ kind, toyMode }: { kind: PickerKind; toyMode?: RandomPickerToyMode }) {
  if (kind === "country" && toyMode) {
    return <CountryPassportToy toyMode={toyMode} />;
  }
  return <PickerSession key={kind} kind={kind} toyMode={toyMode} />;
}

function PickerSession({ kind, toyMode }: { kind: PickerKind; toyMode?: RandomPickerToyMode }) {
  const items = pickerItems(kind), key = `rt_picker_${kind}_v1`;
  const saved = useBrowserSnapshot(() => {
    try {
      const round = JSON.parse(sessionStorage.getItem(key) || "null");
      if (round && Array.isArray(round.seen) && Array.isArray(round.results)) {
        return {
          seen: items.filter(p => round.seen.includes(p.id)).map(p => p.id),
          results: [...new Set(round.results.slice(0, 10))].flatMap((id: unknown) => items.filter(p => p.id === id)),
          group: round.group === "all" || items.some(p => p.group === round.group) ? String(round.group) : "all",
          count: [1,3,5,10].includes(round.count) ? Number(round.count) : 1,
          contiguous: round.contiguous === true,
          form: ["name","kingdom","republic"].includes(round.form) ? String(round.form) : "name",
        };
      }
    } catch { /* Optional round restoration. */ }
    return null;
  });
  return <PickerRound key={saved ? "restored" : "initial"} kind={kind} saved={saved} toyMode={toyMode} />;
}

type Round = { seen: string[]; results: PickerItem[]; group: string; count: number; contiguous: boolean; form: string };

function PickerRound({ kind, saved, toyMode }: { kind: PickerKind; saved?: Round | null; toyMode?: RandomPickerToyMode }) {
  const items = pickerItems(kind), starter = items[0], key = `rt_picker_${kind}_v1`;
  const [group, setGroup] = useState(saved?.group ?? "all"), [count, setCount] = useState(saved?.count ?? 1);
  const [contiguous, setContiguous] = useState(saved?.contiguous ?? false), [form, setForm] = useState(saved?.form ?? "name");
  const [seen, setSeen] = useState<string[]>(saved?.seen ?? [starter.id]), seenRef = useRef(seen);
  const [results, setResults] = useState<PickerItem[]>(saved?.results ?? [starter]);
  const [rollingItems, setRollingItems] = useState<PickerItem[] | null>(null);
  const [rollNumber, setRollNumber] = useState(0);
  const [history, setHistory] = useState<PickerItem[]>(() => (saved?.results ?? [starter]).slice(0, 8));
  const [copiedId, setCopiedId] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const [revealedCapitals, setRevealedCapitals] = useState<Record<string, boolean>>({});
  const ready = saved !== undefined;
  const [notice, setNotice] = useState("");
  const busy = useRef(false), rafRef = useRef(0), groups = [...new Set(items.map(p => p.group))];

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (ready) try {
      sessionStorage.setItem(key, JSON.stringify({group,count,contiguous,form,seen,results:results.map(p=>p.id)}));
    } catch { /* No storage, no return restoration. */ }
  }, [ready,key,group,count,contiguous,form,seen,results]);

  const pool = pickerPool(kind, group, contiguous), remaining = pool.filter(p => !seen.includes(p.id)).length;
  const params = { action_surface: `${kind}_generator`, category: group, count, output_style: kind === "country" ? form : kind === "state" && contiguous ? "contiguous" : "all" };
  const itemLabel = kind === "country" ? "name" : kind;
  const pickLabel = results.length ? `Pick another${count > 1 ? ` ${count}` : ""}` : count > 1 ? `Pick ${count} ${itemLabel}s` : `Pick ${kind === "object" ? "an" : "a"} ${itemLabel}`;
  const display = useCallback((p: PickerItem) => kind === "country" ? countryDisplay(p.name,form) : p.name, [kind, form]);

  function draw() {
    const next = pickItems(pool, seenRef.current, count); if (!next.length) return;
    if (toyMode) playToyClick();
    track("generate_start",params);
    seenRef.current=[...seenRef.current,...next.map(p=>p.id)];
    setSeen(seenRef.current);
    setResults(next);
    setNotice("");
    setCardMsg("");
    const nextRoll = rollNumber + 1;
    setRollNumber(nextRoll);

    if (toyMode) {
      setHistory((prev) => {
        const merged = [...next, ...prev];
        const uniq: PickerItem[] = [];
        const seenIds = new Set<string>();
        for (const item of merged) {
          if (!seenIds.has(item.id)) {
            seenIds.add(item.id);
            uniq.push(item);
          }
          if (uniq.length >= 8) break;
        }
        return uniq;
      });

      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }

      if (prefersReducedMotion() || typeof window === "undefined" || pool.length < 2) {
        setRollingItems(null);
        playToyFlip();
      } else {
        let start = 0;
        let lastTick = 0;
        const step = (now: number) => {
          if (!start) start = now;
          const raw = Math.min(1, (now - start) / 300);
          if (raw < 1) {
            if (now - lastTick >= 55) {
              lastTick = now;
              const decoys = next.map(() => pool[Math.floor(Math.random() * pool.length)]);
              setRollingItems(decoys);
              playToyTick(raw);
            }
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            rafRef.current = 0;
            setRollingItems(null);
            playToyWin();
            if (nextRoll === 1 || nextRoll % 3 === 0) {
              launchToyConfetti({
                originX: 0.5,
                originY: 0.35,
                count: 36,
                colors: kind === "state" ? ["#ff6b4a", "#ffe234", "#00e5ff", "#ffffff"] : ["#00e5ff", "#ffe234", "#ff2d78", "#34d399"],
              });
            }
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      }

      track("toy_play_complete", { tool_type: toyMode.toolType, action: "pick", locale: "en" });
    }

    track("generate_success",{...params,result_count:next.length});
  }

  function restart() {
    if (toyMode) playToyClick();
    const next=pool[0];
    seenRef.current=next?[next.id]:[];
    setSeen(seenRef.current);
    setResults(next?[next]:[]);
    setNotice("Fresh round ready.");
  }

  async function copy(chosen: PickerItem[], singleId?: string) {
    if (busy.current) return;busy.current=true;
    if (toyMode) playToyClick();
    try {
      await navigator.clipboard.writeText(chosen.map(p => kind === "state" ? `${p.name} (${p.id}) · ${groupLabels[p.group]}` : display(p)).join("\n"));
      setNotice("Copied. Paste the names wherever you need them.");
      if (singleId) {
        setCopiedId(singleId);
        window.setTimeout(() => setCopiedId((cur) => (cur === singleId ? "" : cur)), 1400);
      }
      if (toyMode) playToyFlip();
      track("copy_result",{...params,result_count:chosen.length});
    } catch {
      setNotice("Copy unavailable. Select the visible names and copy them manually.");
      track("copy_error",{...params,error_code:"clipboard_unavailable"});
    } finally { busy.current=false; }
  }

  async function exportShareCard() {
    if (!toyMode || cardBusy || !results.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const lead = results[0];
      const blob =
        kind === "state"
          ? await renderRandomStateCardBlob({
              stateName: lead.name,
              abbr: lead.id,
              region: groupLabels[lead.group] ?? lead.group,
              capital: lead.capital,
              includeCapital: !!revealedCapitals[lead.id],
              rollNumber: Math.max(1, rollNumber),
              extras: results.slice(1, 5).map((r) => ({ name: r.name, abbr: r.id })),
            })
          : await renderRandomObjectCardBlob({
              items: results.map((r) => ({
                name: r.name,
                group: groupLabels[r.group] ?? r.group,
                detail: r.detail,
              })),
              rollNumber: Math.max(1, rollNumber),
            });
      const slug = lead.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || kind;
      const res = await exportToyCardBlob(
        blob,
        `${slug}-${kind}-1080x1350.png`,
        kind === "state" ? `${lead.name} (${lead.id})` : lead.name,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: toyMode.toolType, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  }

  const shownItems = rollingItems ?? results;
  const capitalsUnlocked = Object.values(revealedCapitals).filter(Boolean).length;

  return (
    <div>
      <section className="glass-card p-4 sm:p-6" aria-label="Random picker">
        {toyMode && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3 py-1 text-xs font-extrabold tracking-wide text-[var(--neon-cyan)]">
                <span aria-hidden="true">{toyMode.badgeEmoji}</span>
                <span>{toyMode.badgeLabel}</span>
              </span>
              <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs font-bold tabular-nums text-[var(--text-primary)]">
                {rollNumber > 0 ? `Roll #${rollNumber} · ` : ""}{remaining}/{pool.length} left
              </span>
              {kind === "state" && capitalsUnlocked > 0 && (
                <span className="inline-flex items-center rounded-full border border-[#ffe234]/45 bg-[rgba(255,226,52,0.14)] px-2.5 py-1 text-xs font-bold tabular-nums text-[#ffe234]">
                  ★ {capitalsUnlocked} capital{capitalsUnlocked === 1 ? "" : "s"}
                </span>
              )}
            </div>
            <ToySoundToggle toolType={toyMode.toolType} />
          </div>
        )}

        {!shownItems.length && remaining > 0 && (
          <p role="status" className="text-sm text-[var(--text-secondary)]">
            Your filters are ready. Pick {count === 1 ? "a result" : "a batch"} to see your next {itemLabel}{count === 1 ? "" : "s"}.
          </p>
        )}

        <div aria-live="polite" className="space-y-3">
          {shownItems.map((p, idx) => (
            <article
              key={`${p.id}-${idx}-${rollingItems ? "roll" : rollNumber}`}
              data-item-id={p.id}
              className={`p-4 sm:p-5 rounded-xl border border-[var(--neon-cyan)]/25 bg-white/[0.02] ${
                toyMode && !rollingItems && rollNumber > 0 ? "toy-card-flip" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {kind === "country" ? "Fictional · " : ""}{groupLabels[p.group]}
                </p>
                {kind === "state" && (
                  <span className="rounded-md border border-[#ff6b4a]/45 bg-[rgba(255,107,74,0.16)] px-2 py-0.5 text-xs font-extrabold tracking-widest text-[#ffd2c6]">
                    {p.id}
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-2 break-words text-[var(--text-primary)]">
                {display(p)}
                {kind === "state" && <span className="ml-3 text-lg font-bold text-[var(--text-secondary)]">{p.id}</span>}
              </h2>
              {kind === "state" ? (
                <details
                  className="mt-3"
                  open={!!revealedCapitals[p.id]}
                  onToggle={(e) => {
                    const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                    if (isOpen && !revealedCapitals[p.id]) {
                      setRevealedCapitals((prev) => ({ ...prev, [p.id]: true }));
                      if (toyMode) playToyFlip();
                    }
                  }}
                >
                  <summary className="min-h-11 cursor-pointer font-semibold text-[var(--neon-cyan)]">Reveal capital</summary>
                  <p className="text-sm font-semibold text-[var(--text-primary)] mt-1">{p.capital}</p>
                </details>
              ) : (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{p.detail}</p>
              )}
              <button
                type="button"
                className={`mt-1 underline min-h-11 text-sm font-semibold text-[var(--neon-cyan)] ${toyMode ? "toy-press" : ""}`}
                onClick={() => copy([p], p.id)}
              >
                {copiedId === p.id ? "Copied ✓" : "Copy name"}
              </button>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center mt-4">
          <button
            type="button"
            className={`btn-generate disabled:opacity-50 disabled:cursor-not-allowed ${toyMode ? "toy-press" : ""}`}
            disabled={!ready || !remaining}
            onClick={draw}
          >
            {pickLabel}
          </button>
          {toyMode && results.length > 0 && (
            <button
              type="button"
              onClick={() => void exportShareCard()}
              disabled={cardBusy}
              data-toy-share-card={toyMode.toolType}
              className="toy-press inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/25 bg-white/[0.08] px-4 py-2 text-sm font-bold text-[var(--text-primary)] transition-colors hover:border-[var(--neon-cyan)]/60 disabled:opacity-60"
            >
              <span aria-hidden="true">🖼️</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save PNG Card"}</span>
            </button>
          )}
          {results.length > 1 && (
            <button
              type="button"
              className="underline min-h-11 text-sm font-semibold text-[var(--neon-cyan)]"
              onClick={() => copy(results)}
            >
              Copy all names
            </button>
          )}
        </div>

        <p role="status" className="text-sm mt-2 min-h-[20px] text-[var(--text-secondary)]">{notice}</p>

        {toyMode && history.length > 1 && (
          <div data-picker-history className="mt-3 rounded-xl border border-white/10 bg-white/[0.025] p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
              Recent rolls (tap to copy)
            </p>
            <div className="flex flex-wrap gap-2">
              {history.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => copy([h], h.id)}
                  className="toy-press rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60"
                >
                  {kind === "state" ? `${h.name} (${h.id})` : h.name}
                  {copiedId === h.id ? " ✓" : ""}
                </button>
              ))}
            </div>
          </div>
        )}

        <details className="mt-4 border-t border-white/10 pt-3">
          <summary className="cursor-pointer min-h-11 font-semibold">Filters &amp; number of results</summary>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
            <label className="text-sm">
              {kind === "state" ? "Census region" : kind === "country" ? "Name style" : "Object category"}
              <select
                aria-label={kind === "state" ? "Census region" : kind === "country" ? "Name style" : "Object category"}
                value={group}
                onChange={e=>{setGroup(e.target.value);setResults([]);setNotice("");}}
                className="block w-full rounded-xl border border-[var(--neon-cyan)]/25 bg-[var(--bg-primary)] p-3 mt-2"
              >
                <option value="all">All {kind === "state" ? "regions" : kind === "country" ? "styles" : "categories"}</option>
                {groups.map(g=><option key={g} value={g}>{groupLabels[g]}</option>)}
              </select>
            </label>
            <label className="text-sm">
              Number of results
              <select
                aria-label="Number of results"
                value={count}
                onChange={e=>setCount(Number(e.target.value))}
                className="block w-full rounded-xl border border-[var(--neon-cyan)]/25 bg-[var(--bg-primary)] p-3 mt-2"
              >
                {[1,3,5,10].map(n=><option key={n} value={n}>{n}</option>)}
              </select>
            </label>
          </div>
          {kind === "state" && (
            <label className="flex gap-3 items-center min-h-11 mt-2">
              <input type="checkbox" checked={contiguous} onChange={e=>{setContiguous(e.target.checked);setResults([]);setNotice("");}} />
              Contiguous 48 states only
            </label>
          )}
          {kind === "country" && (
            <label className="block text-sm mt-3">
              Name form
              <select
                aria-label="Name form"
                value={form}
                onChange={e=>setForm(e.target.value)}
                className="block w-full rounded-xl border border-[var(--neon-cyan)]/25 bg-[var(--bg-primary)] p-3 mt-2"
              >
                <option value="name">Name only</option>
                <option value="kingdom">Kingdom of…</option>
                <option value="republic">Republic of…</option>
              </select>
            </label>
          )}
          <p className="mt-3 text-xs text-[var(--text-secondary)]">
            {remaining} of {pool.length} unseen choices remain. The starting example counts in this round. Changing filters{kind === "country" ? " or name form" : ""} does not reset it.
          </p>
        </details>
        {remaining>0 && remaining<count && <p role="status" className="text-sm mt-3">Only {remaining} unseen choices remain; the next batch will contain {remaining}.</p>}
        {!pool.length ? (
          <p role="status" className="text-sm mt-3">No choices match these filters. Broaden the selection.</p>
        ) : !remaining && ready ? (
          <div className="mt-3">
            <p role="status">This selection is exhausted. Broaden the filters or start a fresh round.</p>
            <button type="button" className="underline min-h-11 font-semibold text-[var(--neon-cyan)]" onClick={restart}>Start a fresh round</button>
          </div>
        ) : null}
      </section>

      {toyMode && (
        <ToyPlayNextBar
          from={toyMode.route}
          toolType={toyMode.toolType}
          items={TOY_PLAY_NEXT[toyMode.route]}
          heading={toyMode.playNextHeading}
        />
      )}
    </div>
  );
}
