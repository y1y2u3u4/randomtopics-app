"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  countryDisplay,
  pickerItems,
  pickerPool,
  pickItems,
  type PickerItem,
} from "@/data/randomPickers";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT, type ToyPlayNextRoute } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";

export interface CountryPassportToyMode {
  route: ToyPlayNextRoute;
  toolType: string;
  playNextHeading: string;
  badgeEmoji: string;
  badgeLabel: string;
}
import { playToyClick, playToyFlip, playToyStamp, playToyTick } from "@/lib/toy/sfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import { renderCountryPassportStampCardBlob } from "@/lib/toy/batch9ShareCards";

const STORAGE_KEY = "rt_picker_country_v1";

const STYLE_META: Record<string, { label: string; emoji: string; accent: string; ink: string }> = {
  all: { label: "All Styles", emoji: "🌍", accent: "#f2d388", ink: "#fde68a" },
  fantasy: { label: "Fantasy", emoji: "🏰", accent: "#c084fc", ink: "#e9d5ff" },
  modern: { label: "Modern", emoji: "🏙️", accent: "#38bdf8", ink: "#bae6fd" },
  scifi: { label: "Sci-fi", emoji: "🚀", accent: "#34d399", ink: "#a7f3d0" },
};

const FORM_OPTIONS = [
  { id: "name", label: "Name only" },
  { id: "kingdom", label: "Kingdom of…" },
  { id: "republic", label: "Republic of…" },
] as const;

const SLOT_COUNTS = [1, 3, 5, 10] as const;

function stampCode(name: string): string {
  const letters = name.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return (letters.slice(0, 3) || "NTL").padEnd(3, "X");
}

type SavedCountryRound = {
  seen: string[];
  results: PickerItem[];
  group: string;
  count: number;
  form: string;
  lockedIds: string[];
};

export default function CountryPassportToy({ toyMode }: { toyMode: CountryPassportToyMode }) {
  const items = pickerItems("country");
  const saved = useBrowserSnapshot<SavedCountryRound | null>(() => {
    try {
      const round = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
      if (round && Array.isArray(round.seen) && Array.isArray(round.results)) {
        const restoredResults = [...new Set(round.results.slice(0, 10))].flatMap((id: unknown) =>
          items.filter((p) => p.id === id),
        );
        return {
          seen: items.filter((p) => round.seen.includes(p.id)).map((p) => p.id),
          results: restoredResults.length ? restoredResults : items.slice(0, 3),
          group: round.group === "all" || items.some((p) => p.group === round.group) ? String(round.group) : "all",
          count: [1, 3, 5, 10].includes(round.count) ? Number(round.count) : 3,
          form: ["name", "kingdom", "republic"].includes(round.form) ? String(round.form) : "name",
          lockedIds: Array.isArray(round.lockedIds)
            ? round.lockedIds.filter((id: unknown): id is string => typeof id === "string")
            : [],
        };
      }
    } catch {
      /* optional restoration */
    }
    return null;
  });

  return <CountryPassportInner key={saved ? "restored" : "initial"} saved={saved} toyMode={toyMode} />;
}

function CountryPassportInner({
  saved,
  toyMode,
}: {
  saved?: SavedCountryRound | null;
  toyMode: CountryPassportToyMode;
}) {
  const items = pickerItems("country");
  const starterBatch = items.slice(0, 3);
  const [group, setGroup] = useState<string>(saved?.group ?? "all");
  const [count, setCount] = useState<number>(saved?.count ?? 3);
  const [form, setForm] = useState<string>(saved?.form ?? "name");
  const [seen, setSeen] = useState<string[]>(saved?.seen ?? starterBatch.map((p) => p.id));
  const seenRef = useRef(seen);
  const [results, setResults] = useState<PickerItem[]>(saved?.results ?? starterBatch);
  const [lockedIds, setLockedIds] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const id of saved?.lockedIds ?? []) init[id] = true;
    return init;
  });
  const [rollingItems, setRollingItems] = useState<PickerItem[] | null>(null);
  const [stampNumber, setStampNumber] = useState<number>(1);
  const [stampTick, setStampTick] = useState<number>(0);
  const [history, setHistory] = useState<PickerItem[]>(() => (saved?.results ?? starterBatch).slice(0, 8));
  const [copiedId, setCopiedId] = useState<string>("");
  const [notice, setNotice] = useState<string>("");
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");
  const ready = saved !== undefined;
  const copyBusy = useRef(false);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          group,
          count,
          form,
          seen,
          results: results.map((p) => p.id),
          lockedIds: Object.entries(lockedIds)
            .filter(([, v]) => v)
            .map(([k]) => k),
        }),
      );
    } catch {
      /* storage optional */
    }
  }, [ready, group, count, form, seen, results, lockedIds]);

  const pool = pickerPool("country", group, false);
  const remaining = pool.filter((p) => !seen.includes(p.id)).length;
  const lockedCount = results.filter((p) => lockedIds[p.id]).length;
  const display = useCallback((p: PickerItem) => countryDisplay(p.name, form), [form]);
  const params = {
    action_surface: "country_generator",
    category: group,
    count,
    output_style: form,
  };

  const toggleLock = (id: string) => {
    playToyClick();
    setLockedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    setNotice("");
  };

  const unlockAll = () => {
    playToyClick();
    setLockedIds({});
    setNotice("All passport slots unlocked.");
  };

  const stampPassport = (overrideGroup?: string, overrideCount?: number) => {
    const activeGroup = overrideGroup ?? group;
    const activeCount = overrideCount ?? count;
    const activePool = pickerPool("country", activeGroup, false);
    const pinned = results.filter((p) => lockedIds[p.id]).slice(0, activeCount);
    const slotsNeeded = Math.max(0, activeCount - pinned.length);

    if (slotsNeeded === 0) {
      playToyClick();
      setNotice("All visible slots are locked — unlock at least one slot to stamp a fresh nation.");
      return;
    }

    const pinnedSet = new Set(pinned.map((p) => p.id));
    let nextSeen = seenRef.current;
    let fresh = pickItems(
      activePool.filter((p) => !pinnedSet.has(p.id)),
      nextSeen,
      slotsNeeded,
    );
    if (!fresh.length && activePool.length > pinned.length) {
      // Automatically turn a fresh passport page when current style pool runs out
      const poolIds = new Set(activePool.map((p) => p.id));
      nextSeen = nextSeen.filter((id) => !poolIds.has(id) || pinnedSet.has(id));
      fresh = pickItems(
        activePool.filter((p) => !pinnedSet.has(p.id)),
        nextSeen,
        slotsNeeded,
      );
    }
    if (!fresh.length) return;

    playToyClick();
    track("generate_start", { ...params, category: activeGroup, count: activeCount });

    // Preserve locked items in their original slot positions while filling unlocked slots
    const nextBatch: PickerItem[] = [];
    let freshCursor = 0;
    for (let i = 0; i < activeCount; i++) {
      const existing = results[i];
      if (existing && lockedIds[existing.id]) {
        nextBatch.push(existing);
      } else if (freshCursor < fresh.length) {
        nextBatch.push(fresh[freshCursor++]);
      }
    }
    while (freshCursor < fresh.length && nextBatch.length < activeCount) {
      nextBatch.push(fresh[freshCursor++]);
    }

    seenRef.current = [...new Set([...nextSeen, ...fresh.map((p) => p.id)])];
    setSeen(seenRef.current);
    setResults(nextBatch);
    setCardMsg("");
    const nextStamp = stampNumber + 1;
    setStampNumber(nextStamp);
    setStampTick((t) => t + 1);
    setNotice(
      pinned.length > 0
        ? `Kept ${pinned.length} locked · stamped ${fresh.length} fresh nation${fresh.length === 1 ? "" : "s"}.`
        : "",
    );

    setHistory((prev) => {
      const merged = [...fresh, ...prev];
      const uniq: PickerItem[] = [];
      const seenIds = new Set<string>();
      for (const it of merged) {
        if (!seenIds.has(it.id)) {
          seenIds.add(it.id);
          uniq.push(it);
        }
        if (uniq.length >= 8) break;
      }
      return uniq;
    });

    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    if (prefersReducedMotion() || typeof window === "undefined" || activePool.length < 2) {
      setRollingItems(null);
      playToyStamp();
    } else {
      let start = 0;
      let lastTick = 0;
      const step = (now: number) => {
        if (!start) start = now;
        const raw = Math.min(1, (now - start) / 280);
        if (raw < 1) {
          if (now - lastTick >= 55) {
            lastTick = now;
            const decoys = nextBatch.map((item) =>
              lockedIds[item.id] ? item : activePool[Math.floor(Math.random() * activePool.length)],
            );
            setRollingItems(decoys);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingItems(null);
          playToyStamp();
          if (nextStamp === 2 || nextStamp % 3 === 0) {
            launchToyConfetti({
              originX: 0.5,
              originY: 0.35,
              count: 38,
              colors: ["#f2d388", "#c084fc", "#38bdf8", "#34d399"],
            });
          }
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    }

    track("toy_play_complete", { tool_type: toyMode.toolType, action: "stamp_passport", locale: "en" });
    track("generate_success", { ...params, category: activeGroup, count: activeCount, result_count: fresh.length });
  };

  const restart = () => {
    playToyClick();
    const nextBatch = pool.slice(0, count);
    seenRef.current = nextBatch.map((p) => p.id);
    setSeen(seenRef.current);
    setResults(nextBatch);
    setLockedIds({});
    setStampTick((t) => t + 1);
    setNotice("Fresh passport booklet ready.");
  };

  const copy = async (chosen: PickerItem[], singleId?: string) => {
    if (copyBusy.current) return;
    copyBusy.current = true;
    playToyClick();
    try {
      await navigator.clipboard.writeText(chosen.map((p) => display(p)).join("\n"));
      setNotice("Copied. Paste the names wherever you need them.");
      if (singleId) {
        setCopiedId(singleId);
        window.setTimeout(() => setCopiedId((cur) => (cur === singleId ? "" : cur)), 1400);
      }
      playToyFlip();
      track("copy_result", { ...params, result_count: chosen.length });
    } catch {
      setNotice("Copy unavailable. Select the visible names and copy them manually.");
      track("copy_error", { ...params, error_code: "clipboard_unavailable" });
    } finally {
      copyBusy.current = false;
    }
  };

  const exportShareCard = async () => {
    if (cardBusy || !results.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const formLabel = FORM_OPTIONS.find((f) => f.id === form)?.label ?? "Name only";
      const blob = await renderCountryPassportStampCardBlob({
        entries: results.map((p) => ({
          displayName: display(p),
          code: stampCode(p.name),
          styleLabel: STYLE_META[p.group]?.label ?? p.group,
          detail: p.detail,
          locked: !!lockedIds[p.id],
        })),
        styleFilterLabel: STYLE_META[group]?.label ?? "All Styles",
        formLabel,
        stampNumber,
      });
      const slug = results[0].name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "passport";
      const res = await exportToyCardBlob(
        blob,
        `${slug}-country-passport-1080x1350.png`,
        results.map((p) => display(p)).join(" · "),
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: toyMode.toolType, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const shownItems = rollingItems ?? results;

  return (
    <div data-country-passport-studio="true">
      <section className="glass-card border-[#f2d388]/25 p-4 sm:p-6" aria-label="Country name passport stamp generator">
        {/* Top Passport HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#f2d388]/25 bg-[#0c1428]/95 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f2d388]/50 bg-[rgba(242,211,136,0.14)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#fde68a]">
              <span aria-hidden="true">{toyMode.badgeEmoji}</span>
              <span>{toyMode.badgeLabel}</span>
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold tabular-nums text-[#eef2ff]">
              Stamp #{stampNumber} · {remaining}/{pool.length} left
            </span>
            <span
              data-passport-locked-count="true"
              className="inline-flex items-center rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.12)] px-2.5 py-1 text-xs font-bold tabular-nums text-[#67e8f9]"
            >
              🔒 {lockedCount} locked
            </span>
          </div>
          <ToySoundToggle toolType={toyMode.toolType} />
        </div>

        {/* Region / Theme Vibe Pills + Government Form Switcher */}
        <div className="mb-4 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Theme style filter">
            {(["all", "fantasy", "modern", "scifi"] as const).map((styleId) => {
              const meta = STYLE_META[styleId];
              const active = group === styleId;
              return (
                <button
                  key={styleId}
                  type="button"
                  data-passport-style={styleId}
                  aria-pressed={active}
                  onClick={() => {
                    setGroup(styleId);
                    stampPassport(styleId, count);
                  }}
                  className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#f2d388] bg-[rgba(242,211,136,0.18)] text-[#fde68a]"
                      : "border-white/15 bg-[#11172a] text-[#cbd5e1] hover:border-white/30 hover:text-[#eef2ff]"
                  }`}
                >
                  <span aria-hidden="true">{meta.emoji}</span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Government title format">
              {FORM_OPTIONS.map((f) => {
                const active = form === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    data-passport-form={f.id}
                    aria-pressed={active}
                    onClick={() => {
                      playToyClick();
                      setForm(f.id);
                    }}
                    className={`toy-press min-h-9 rounded-lg border px-3 py-1 text-xs font-bold transition-colors ${
                      active
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.15)] text-[#67e8f9]"
                        : "border-white/12 bg-[#11172a] text-[#cbd5e1] hover:border-white/30"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5" role="group" aria-label="Number of stamp slots">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#cbd5e1]">Slots</span>
              {SLOT_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  data-passport-count={n}
                  aria-pressed={count === n}
                  onClick={() => {
                    setCount(n);
                    stampPassport(group, n);
                  }}
                  className={`toy-press min-h-9 min-w-9 rounded-lg border px-2.5 py-1 text-xs font-extrabold tabular-nums transition-colors ${
                    count === n
                      ? "border-[#f2d388] bg-[rgba(242,211,136,0.18)] text-[#fde68a]"
                      : "border-white/12 bg-[#11172a] text-[#cbd5e1] hover:border-white/30"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Passport Stamp Cards with Lockable Slots */}
        <div aria-live="polite" className="space-y-3">
          {shownItems.map((p, idx) => {
            const isLocked = !!lockedIds[p.id];
            const style = STYLE_META[p.group] ?? STYLE_META.fantasy;
            const shouldAnimate = !rollingItems && stampTick > 0 && !isLocked;

            return (
              <article
                key={`${p.id}-${idx}-${isLocked ? "locked" : stampTick}`}
                data-item-id={p.id}
                data-passport-slot={idx}
                className={`relative rounded-2xl border p-4 sm:p-5 transition-colors ${
                  isLocked
                    ? "border-[#f2d388]/75 bg-[#161c33]"
                    : "border-white/15 bg-[#10162a]"
                }`}
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  {/* Tactile Rubber Passport Ink Stamp Medallion */}
                  <div
                    aria-hidden="true"
                    className={`${shouldAnimate ? "toy-ink-stamp" : ""} flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed font-mono text-xs font-black tracking-widest`}
                    style={{
                      borderColor: style.accent,
                      color: style.ink,
                      background: `${style.accent}1f`,
                      transform: idx % 2 === 0 ? "rotate(-4deg)" : "rotate(4deg)",
                    }}
                  >
                    <span className="text-[10px] leading-none opacity-90">VISA</span>
                    <span className="mt-0.5 text-sm leading-none">{stampCode(p.name)}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#cbd5e1]">
                        Fictional · {style.label}
                      </p>
                      <button
                        type="button"
                        data-passport-lock={idx}
                        aria-pressed={isLocked}
                        onClick={() => toggleLock(p.id)}
                        className={`toy-press inline-flex min-h-9 items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                          isLocked
                            ? "border-[#f2d388] bg-[#f2d388] text-[#08080f]"
                            : "border-white/20 bg-white/[0.06] text-[#e2e8f0] hover:border-[#f2d388]/60 hover:text-[#fde68a]"
                        }`}
                      >
                        <span aria-hidden="true">{isLocked ? "🔒" : "🔓"}</span>
                        <span>{isLocked ? "Locked" : "Lock slot"}</span>
                      </button>
                    </div>

                    <h2 className="mt-1.5 break-words text-2xl font-extrabold text-[#f8fafc] sm:text-3xl">
                      {display(p)}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#cbd5e1]">{p.detail}</p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        className="toy-press inline-flex min-h-10 items-center text-sm font-bold text-[#67e8f9] underline underline-offset-4 hover:text-[#a5f3fc]"
                        onClick={() => void copy([p], p.id)}
                      >
                        {copiedId === p.id ? "Copied ✓" : "Copy name"}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Primary Action Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-passport-stamp="true"
            className="btn-generate toy-press disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!ready}
            onClick={() => stampPassport()}
          >
            <span aria-hidden="true">🛂</span>{" "}
            {lockedCount > 0 ? "Re-stamp Unlocked" : `Stamp ${count === 1 ? "Nation" : `${count} Nations`}`}
          </button>

          {results.length > 0 && (
            <button
              type="button"
              onClick={() => void exportShareCard()}
              disabled={cardBusy}
              data-toy-share-card={toyMode.toolType}
              className="toy-press inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[#f2d388]/50 bg-[#131c35] px-4 py-2 text-sm font-bold text-[#fde68a] transition-colors hover:bg-[#1a2647] disabled:opacity-60"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
            </button>
          )}

          {results.length > 1 && (
            <button
              type="button"
              className="toy-press min-h-11 px-2 text-sm font-bold text-[#67e8f9] underline underline-offset-4"
              onClick={() => void copy(results)}
            >
              Copy all names
            </button>
          )}

          {lockedCount > 0 && (
            <button
              type="button"
              onClick={unlockAll}
              className="toy-press min-h-11 px-2 text-sm font-semibold text-[#cbd5e1] underline underline-offset-4 hover:text-[#eef2ff]"
            >
              Unlock all
            </button>
          )}
        </div>

        <p role="status" className="mt-2 min-h-[20px] text-sm text-[#cbd5e1]">
          {notice}
        </p>

        {/* Recent Passport Stamps */}
        {history.length > 1 && (
          <div data-picker-history="true" className="mt-3 rounded-xl border border-white/10 bg-[#0d1324] p-3">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#cbd5e1]">
              Recent stamps (tap to copy)
            </p>
            <div className="flex flex-wrap gap-2">
              {history.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => void copy([h], h.id)}
                  className="toy-press rounded-lg border border-white/15 bg-[#151e36] px-2.5 py-1.5 text-xs font-semibold text-[#eef2ff] hover:border-[#f2d388]/60"
                >
                  {display(h)}
                  {copiedId === h.id ? " ✓" : ""}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Synced Accessible Filters Disclosure (preserves existing semantics) */}
        <details className="mt-4 border-t border-white/10 pt-3">
          <summary className="min-h-11 cursor-pointer font-semibold text-[#eef2ff]">
            Filters &amp; number of results
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-sm text-[#e2e8f0]">
              Name style
              <select
                aria-label="Name style"
                value={group}
                onChange={(e) => {
                  const next = e.target.value;
                  setGroup(next);
                  stampPassport(next, count);
                }}
                className="mt-2 block w-full rounded-xl border border-[var(--neon-cyan)]/30 bg-[#0b1020] p-3 text-[#eef2ff]"
              >
                <option value="all">All styles</option>
                <option value="fantasy">Fantasy</option>
                <option value="modern">Modern</option>
                <option value="scifi">Sci-fi</option>
              </select>
            </label>
            <label className="text-sm text-[#e2e8f0]">
              Number of results
              <select
                aria-label="Number of results"
                value={count}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCount(next);
                  stampPassport(group, next);
                }}
                className="mt-2 block w-full rounded-xl border border-[var(--neon-cyan)]/30 bg-[#0b1020] p-3 text-[#eef2ff]"
              >
                {SLOT_COUNTS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-3 block text-sm text-[#e2e8f0]">
            Name form
            <select
              aria-label="Name form"
              value={form}
              onChange={(e) => setForm(e.target.value)}
              className="mt-2 block w-full rounded-xl border border-[var(--neon-cyan)]/30 bg-[#0b1020] p-3 text-[#eef2ff]"
            >
              {FORM_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#cbd5e1]">
            <span>
              {remaining} of {pool.length} unseen choices remain in this booklet.
            </span>
            <button
              type="button"
              onClick={restart}
              className="font-bold text-[#67e8f9] underline underline-offset-4"
            >
              Start a fresh round
            </button>
          </div>
        </details>
      </section>

      <ToyPlayNextBar
        from={toyMode.route}
        toolType={toyMode.toolType}
        items={TOY_PLAY_NEXT[toyMode.route]}
        heading={toyMode.playNextHeading}
      />
    </div>
  );
}
