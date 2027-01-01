"use client";

import { useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import {
  MAX_DATES,
  countEligible,
  datesCsv,
  formatDay,
  parseIso,
  pickDates,
  weekday,
  type DateFormat,
} from "@/lib/generators/randomDates";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyWin } from "@/lib/toy/sfx";
import { playToySplitFlap } from "@/lib/toy/partySfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import { renderDateFlipCalendarCardBlob } from "@/lib/toy/batch9ShareCards";

const COUNTS = [1, 3, 5, 10, 25, 50, 100];
const MONTH_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;
const DAY_MS = 86_400_000;

const RANGE_PRESETS = [
  { id: "this-year", label: "This Year (2026)", from: "2026-01-01", to: "2026-12-31" },
  { id: "next-30", label: "Next 30 Days", from: "2027-01-01", to: "2027-01-31" },
  { id: "1900-2027", label: "1900–2027", from: "1900-01-01", to: "2027-12-31" },
  { id: "historical", label: "Historical (1776–1999)", from: "1776-07-04", to: "1999-12-31" },
] as const;

type DrawEntry = { id: number; range: string; preview: string; total: number };

const FORMATS: { id: DateFormat; label: string; short: string }[] = [
  { id: "iso", label: "ISO 2026-10-19", short: "ISO" },
  { id: "us", label: "US 10/19/2026", short: "US" },
  { id: "eu", label: "EU 19/10/2026", short: "EU" },
  { id: "long", label: "Long Monday, October 19, 2026", short: "Long" },
];

const ev = { tool_type: "random_date", locale: "en" };
const INITIAL_DAY = parseIso("2026-03-17")!;

function splitDayParts(day: number) {
  const d = new Date(day * DAY_MS);
  const year = d.getUTCFullYear();
  const monthIdx = d.getUTCMonth();
  const dateNum = d.getUTCDate();
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return {
    monthShort: MONTH_SHORT[monthIdx] ?? "JAN",
    dayNum: String(dateNum).padStart(2, "0"),
    yearStr: String(year),
    year,
    isLeap,
  };
}

function getEraTag(year: number, isLeap: boolean): string {
  const leap = isLeap ? " · Leap Year" : "";
  if (year >= 2027) return `Near Future${leap}`;
  if (year >= 2020) return `2020s Digital Era${leap}`;
  if (year >= 2010) return `2010s Smartphone Era${leap}`;
  if (year >= 2000) return `Y2K Era${leap}`;
  if (year >= 1990) return `90s Early Web${leap}`;
  if (year >= 1980) return `80s Neon Arcade${leap}`;
  if (year >= 1970) return `70s Disco & Vinyl${leap}`;
  if (year >= 1960) return `60s Space Age${leap}`;
  if (year >= 1940) return `Mid-Century${leap}`;
  if (year >= 1920) return `Roaring 20s / 30s${leap}`;
  if (year >= 1900) return `Early 1900s${leap}`;
  if (year >= 1800) return `19th Century${leap}`;
  return `Classic Historical${leap}`;
}

function download(name: string, body: string) {
  const url = URL.createObjectURL(new Blob([body], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function RandomDateGenerator() {
  const [start, setStart] = useState("2026-01-01");
  const [end, setEnd] = useState("2026-12-31");
  const [activePreset, setActivePreset] = useState<string>("this-year");
  const [count, setCount] = useState(1);
  const [format, setFormat] = useState<DateFormat>("iso");
  const [weekdaysOnly, setWeekdaysOnly] = useState(false);
  const [unique, setUnique] = useState(true);
  const [sorted, setSorted] = useState(false);
  const [days, setDays] = useState<number[]>([INITIAL_DAY]);
  const [lockedSlots, setLockedSlots] = useState<Record<number, boolean>>({});
  const [rollingLead, setRollingLead] = useState<number | null>(null);
  const [rollCount, setRollCount] = useState<number>(1);
  const [flapTick, setFlapTick] = useState<number>(0);
  const [history, setHistory] = useState<DrawEntry[]>([]);
  const [flash, setFlash] = useState("");
  const [notice, setNotice] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");

  const startInputRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const a = parseIso(start);
  const b = parseIso(end);
  const error =
    a === null || b === null
      ? "Enter both dates."
      : b < a
        ? "The end date is before the start date."
        : "";
  const eligible = error ? 0 : countEligible(a!, b!, weekdaysOnly);
  const lockedCount = days.filter((_, i) => lockedSlots[i]).length;

  const animateFlipLead = (da: number, db: number, finalDay: number, nextRoll: number) => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (prefersReducedMotion() || typeof window === "undefined" || db <= da) {
      setRollingLead(null);
      playToySplitFlap(1);
      return;
    }
    let t0 = 0;
    let lastTick = 0;
    const span = Math.max(1, db - da + 1);
    const step = (now: number) => {
      if (!t0) t0 = now;
      const raw = Math.min(1, (now - t0) / 310);
      if (raw < 1) {
        if (now - lastTick >= 48) {
          lastTick = now;
          const decoy = da + Math.floor(Math.random() * span);
          setRollingLead(decoy);
          playToySplitFlap(raw);
        }
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        setRollingLead(null);
        playToyWin();
        if (nextRoll === 2 || nextRoll % 4 === 0) {
          launchToyConfetti({
            originX: 0.5,
            originY: 0.34,
            count: 34,
            colors: ["#fde047", "#00e5ff", "#ff6ba8", "#34d399"],
          });
        }
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
    void finalDay;
  };

  const runDraw = (fromStr: string, toStr: string, respectLocks = true, targetCount = count) => {
    const da = parseIso(fromStr);
    const db = parseIso(toStr);
    if (da === null || db === null || db < da) return;
    const eligibleCount = countEligible(da, db, weekdaysOnly);
    if (!eligibleCount) return;

    playToyClick();

    // Determine locked indices that stay pinned
    const keptByIndex = new Map<number, number>();
    if (respectLocks) {
      days.forEach((d, idx) => {
        if (lockedSlots[idx] && idx < targetCount) {
          keptByIndex.set(idx, d);
        }
      });
    }

    const needed = Math.max(0, targetCount - keptByIndex.size);
    if (needed === 0 && targetCount > 0) {
      setNotice("All visible date slots are locked — unlock a slot to flip a new date.");
      return;
    }

    const rng = createRng(newSeed());
    const freshPool = pickDates(
      da,
      db,
      Math.min(MAX_DATES, needed + keptByIndex.size),
      { excludeWeekends: weekdaysOnly, unique, sort: false },
      rng,
    );
    const lockedValues = new Set(keptByIndex.values());
    const freshFiltered = unique
      ? freshPool.filter((d) => !lockedValues.has(d))
      : freshPool;

    let cursor = 0;
    const combined: number[] = [];
    const nextLocks: Record<number, boolean> = {};
    for (let i = 0; i < targetCount; i++) {
      if (keptByIndex.has(i)) {
        combined.push(keptByIndex.get(i)!);
        nextLocks[i] = true;
      } else if (cursor < freshFiltered.length) {
        combined.push(freshFiltered[cursor++]);
      } else if (freshPool.length > 0 && !unique) {
        combined.push(freshPool[i % freshPool.length]);
      }
    }

    const out = sorted && keptByIndex.size === 0 ? [...combined].sort((x, y) => x - y) : combined;
    setDays(out);
    setLockedSlots(respectLocks ? nextLocks : {});
    setCardMsg("");
    setNotice(
      keptByIndex.size > 0
        ? `Kept ${keptByIndex.size} locked · flipped ${out.length - keptByIndex.size} fresh date${out.length - keptByIndex.size === 1 ? "" : "s"}.`
        : "",
    );

    const nextRoll = rollCount + 1;
    setRollCount(nextRoll);
    setFlapTick((t) => t + 1);

    if (out.length > 0) {
      const leadIdx = out.findIndex((_, idx) => !nextLocks[idx]);
      animateFlipLead(da, db, out[leadIdx >= 0 ? leadIdx : 0], nextRoll);
      const preview =
        out
          .slice(0, 3)
          .map((d) => formatDay(d, format))
          .join(", ") + (out.length > 3 ? ` +${out.length - 3}` : "");
      setHistory((h) =>
        [
          { id: Date.now() + Math.random(), range: `${fromStr} → ${toStr}`, preview, total: out.length },
          ...h,
        ].slice(0, 5),
      );
    }

    track("generate_success", {
      ...ev,
      result_count: out.length,
      weekdays_only: weekdaysOnly,
      range_days: db - da + 1,
    });
    track("toy_play_complete", {
      tool_type: "random_date_generator",
      action: "flip_calendar",
      locale: "en",
    });
  };

  const generate = () => {
    if (error || !eligible) return;
    runDraw(start, end, true, count);
  };

  const rerollSingleSlot = (slotIdx: number) => {
    if (error || !eligible || a === null || b === null) return;
    playToyClick();
    const otherVals = new Set(days.filter((_, idx) => idx !== slotIdx));
    const candidates = pickDates(
      a,
      b,
      Math.min(MAX_DATES, days.length + 5),
      { excludeWeekends: weekdaysOnly, unique, sort: false },
      createRng(newSeed()),
    );
    const replacement =
      candidates.find((c) => !unique || !otherVals.has(c)) ?? candidates[0];
    if (replacement === undefined) return;
    setDays((prev) => prev.map((d, idx) => (idx === slotIdx ? replacement : d)));
    setLockedSlots((prev) => ({ ...prev, [slotIdx]: false }));
    setFlapTick((t) => t + 1);
    playToySplitFlap(0.6);
    setNotice("");
  };

  const toggleSlotLock = (slotIdx: number) => {
    playToyClick();
    setLockedSlots((prev) => ({ ...prev, [slotIdx]: !prev[slotIdx] }));
    setNotice("");
  };

  const applyPreset = (id: string, fromStr: string, toStr: string) => {
    setActivePreset(id);
    setStart(fromStr);
    setEnd(toStr);
    setLockedSlots({});
    runDraw(fromStr, toStr, false, count);
  };

  const copy = async (what: string, text: string) => {
    playToyClick();
    if (!(await copyText(text))) return;
    setFlash(what);
    setTimeout(() => setFlash(""), 1500);
    track("copy_result", { ...ev, format: what });
  };

  const exportShareCard = async () => {
    if (cardBusy || !days.length) return;
    playToyClick();
    setCardBusy(true);
    try {
      const toSlot = (d: number, idx: number) => {
        const p = splitDayParts(d);
        return {
          monthShort: p.monthShort,
          dayNum: p.dayNum,
          yearStr: p.yearStr,
          weekday: weekday(d),
          formatted: formatDay(d, format),
          eraTag: getEraTag(p.year, p.isLeap),
          locked: !!lockedSlots[idx],
        };
      };
      const slots = days.map((d, idx) => toSlot(d, idx));
      const fmtMeta = FORMATS.find((f) => f.id === format)?.short ?? "ISO";
      const blob = await renderDateFlipCalendarCardBlob({
        lead: slots[0],
        extras: slots.slice(1, 5),
        rangeLabel: `${start} → ${end}`,
        formatLabel: `${fmtMeta} Format`,
        rollCount,
      });
      const res = await exportToyCardBlob(
        blob,
        `random-date-${formatDay(days[0], "iso")}-1080x1350.png`,
        `Random Date: ${formatDay(days[0], "long")}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", {
          tool_type: "random_date_generator",
          share_method: res.status,
          locale: "en",
        });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const field =
    "w-full bg-[#0d1426] border border-white/15 rounded-xl px-3 py-2 text-base text-[#f8fafc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--neon-cyan)]";
  const labelCls = "block text-xs font-bold uppercase tracking-widest text-[#cbd5e1] mb-1";
  const ghost =
    "toy-press min-h-11 px-4 py-2 rounded-xl text-sm font-bold border border-white/20 bg-[#11192e] text-[#eef2ff] hover:border-[var(--neon-cyan)]/60 transition-colors";
  const shown = days.map((d) => formatDay(d, format));

  const leadDay = rollingLead ?? days[0] ?? INITIAL_DAY;
  const leadParts = splitDayParts(leadDay);
  const leadWeekday = weekday(leadDay);
  const leadEra = getEraTag(leadParts.year, leadParts.isLeap);

  return (
    <section data-date-flip-studio="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="glass-card border-[#fde047]/20 p-5 sm:p-7">
        {/* Top HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0b1222]/95 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fde047]/50 bg-[rgba(253,224,71,0.14)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#fde047]">
              <span aria-hidden="true">🗓️</span>
              <span>Flip-Calendar Roller</span>
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold tabular-nums text-[#eef2ff]">
              Roll #{rollCount}
            </span>
            {lockedCount > 0 && (
              <span className="inline-flex items-center rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.14)] px-2.5 py-1 text-xs font-bold tabular-nums text-[#67e8f9]">
                🔒 {lockedCount} locked
              </span>
            )}
          </div>
          <ToySoundToggle toolType="random_date_generator" />
        </div>

        {/* 1-Tap Quick Range Presets */}
        <div className="mb-5" role="group" aria-label="Quick range presets">
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#cbd5e1]">
            1-Tap Quick Range Presets
          </p>
          <div className="flex flex-wrap gap-2">
            {RANGE_PRESETS.map((p) => {
              const active = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-date-preset={p.id}
                  aria-pressed={active}
                  onClick={() => applyPreset(p.id, p.from, p.to)}
                  className={`toy-press min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "border-[#fde047] bg-[rgba(253,224,71,0.16)] text-[#fde047]"
                      : "border-white/15 bg-[#11182c] text-[#cbd5e1] hover:border-white/35 hover:text-[#eef2ff]"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
            <button
              type="button"
              data-date-preset="custom"
              aria-pressed={activePreset === "custom"}
              onClick={() => {
                playToyClick();
                setActivePreset("custom");
                startInputRef.current?.focus();
              }}
              className={`toy-press min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                activePreset === "custom"
                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#67e8f9]"
                  : "border-white/15 bg-[#11182c] text-[#cbd5e1] hover:border-white/35 hover:text-[#eef2ff]"
              }`}
            >
              ✏️ Custom Range
            </button>
          </div>
        </div>

        {/* Split-Flap Mechanical Calendar Spotlight */}
        <div
          aria-live="polite"
          data-date-results="true"
          className="rounded-2xl border border-white/15 bg-[#0a101f] p-4 sm:p-6"
        >
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            {[
              { label: "Month", value: leadParts.monthShort },
              { label: "Day", value: leadParts.dayNum },
              { label: "Year", value: leadParts.yearStr },
            ].map((tile) => (
              <div
                key={`${tile.label}-${flapTick}-${rollingLead ?? "land"}`}
                data-date-flap-tile={tile.label.toLowerCase()}
                className={`${flapTick > 0 && !rollingLead ? "toy-flap-drop" : ""} relative overflow-hidden rounded-2xl border border-white/20 bg-[#121a30] px-2 py-3.5 text-center shadow-inner sm:py-5`}
              >
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#67e8f9] sm:text-xs">
                  {tile.label}
                </span>
                <span className="mt-1 block font-mono text-2xl font-black tracking-tight tabular-nums text-[#ffffff] sm:text-5xl">
                  {tile.value}
                </span>
                {/* Split-flap horizontal mechanical hinge seam */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1 top-[58%] h-[2px] bg-black/60"
                />
              </div>
            ))}
          </div>

          {/* Day-of-Week + Fun Era Tag + Lead Slot Lock */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center">
            <span
              data-date-weekday-badge="true"
              className="inline-flex items-center rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#67e8f9]"
            >
              {leadWeekday}
            </span>
            <span
              data-date-era-badge="true"
              className="inline-flex items-center rounded-full border border-[#fde047]/45 bg-[rgba(253,224,71,0.12)] px-3 py-1 text-xs font-extrabold text-[#fde047]"
            >
              ✨ {leadEra}
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-xs font-bold tabular-nums text-[#eef2ff]">
              {shown[0] ?? formatDay(leadDay, format)}
            </span>
          </div>

          {/* Lock & Single-Slot Reroll bar for single-date mode */}
          {days.length === 1 && (
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                data-date-lock="0"
                aria-pressed={!!lockedSlots[0]}
                onClick={() => toggleSlotLock(0)}
                className={`toy-press inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                  lockedSlots[0]
                    ? "border-[#fde047] bg-[#fde047] text-[#08080f]"
                    : "border-white/20 bg-white/[0.06] text-[#e2e8f0] hover:border-[#fde047]/60"
                }`}
              >
                <span aria-hidden="true">{lockedSlots[0] ? "🔒" : "🔓"}</span>
                <span>{lockedSlots[0] ? "Date Locked" : "Lock This Date"}</span>
              </button>
              <button
                type="button"
                data-date-reroll="0"
                onClick={() => rerollSingleSlot(0)}
                disabled={Boolean(error) || !eligible}
                className="toy-press inline-flex min-h-9 items-center gap-1 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 text-xs font-bold text-[#e2e8f0] hover:border-[var(--neon-cyan)]/60 disabled:opacity-50"
              >
                <span aria-hidden="true">↻</span> Quick Reroll
              </button>
            </div>
          )}

          {/* Multi-date lockable/rerollable slots grid */}
          {days.length > 1 && (
            <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {days.map((d, i) => {
                const isLocked = !!lockedSlots[i];
                return (
                  <li
                    key={`${i}-${d}`}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                      isLocked
                        ? "border-[#fde047]/70 bg-[#171d33]"
                        : "border-white/12 bg-[#11182c]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block truncate font-mono text-sm font-bold tabular-nums text-[#f8fafc]">
                        {shown[i]}
                      </span>
                      <span className="block text-[11px] font-semibold text-[#cbd5e1]">
                        {weekday(d)} · {getEraTag(splitDayParts(d).year, splitDayParts(d).isLeap)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        data-date-lock={i}
                        aria-label={isLocked ? `Unlock date slot ${i + 1}` : `Lock date slot ${i + 1}`}
                        aria-pressed={isLocked}
                        onClick={() => toggleSlotLock(i)}
                        className={`toy-press min-h-9 min-w-9 rounded-lg border px-2 text-xs font-bold ${
                          isLocked
                            ? "border-[#fde047] bg-[#fde047] text-[#08080f]"
                            : "border-white/15 bg-white/[0.06] text-[#e2e8f0] hover:border-[#fde047]/60"
                        }`}
                      >
                        {isLocked ? "🔒" : "🔓"}
                      </button>
                      <button
                        type="button"
                        data-date-reroll={i}
                        aria-label={`Reroll date slot ${i + 1}`}
                        onClick={() => rerollSingleSlot(i)}
                        disabled={Boolean(error) || !eligible}
                        className="toy-press min-h-9 min-w-9 rounded-lg border border-white/15 bg-white/[0.06] px-2 text-xs font-bold text-[#e2e8f0] hover:border-[var(--neon-cyan)]/60 disabled:opacity-50"
                      >
                        ↻
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        {/* Custom Range & Format Controls */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="min-w-0">
            <span className={labelCls}>From</span>
            <input
              ref={startInputRef}
              type="date"
              value={start}
              onChange={(e) => {
                setStart(e.target.value);
                setActivePreset("custom");
              }}
              className={field}
              data-date-start
            />
          </label>
          <label className="min-w-0">
            <span className={labelCls}>To (included)</span>
            <input
              type="date"
              value={end}
              onChange={(e) => {
                setEnd(e.target.value);
                setActivePreset("custom");
              }}
              className={field}
              data-date-end
            />
          </label>
          <label className="min-w-0">
            <span className={labelCls}>How many</span>
            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className={field}
              data-date-count
            >
              {COUNTS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-0">
            <span className={labelCls}>Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as DateFormat)}
              className={field}
              data-date-format
            >
              {FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-[#e2e8f0]">
          <label className="flex min-h-9 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={weekdaysOnly}
              onChange={(e) => setWeekdaysOnly(e.target.checked)}
              data-date-weekdays
            />{" "}
            Exclude weekends
          </label>
          <label className="flex min-h-9 cursor-pointer items-center gap-2">
            <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> No repeats
          </label>
          <label className="flex min-h-9 cursor-pointer items-center gap-2">
            <input type="checkbox" checked={sorted} onChange={(e) => setSorted(e.target.checked)} /> Sort by date
          </label>
        </div>

        {/* Primary Action Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={generate}
            disabled={Boolean(error) || !eligible}
            className="btn-generate toy-press min-h-12 disabled:opacity-50"
            data-date-generate
          >
            <span aria-hidden="true">📅</span>{" "}
            {lockedCount > 0 ? "Flip Unlocked Dates" : count > 1 ? `Flip ${count} Dates` : "Flip New Date"}
          </button>

          <button
            type="button"
            onClick={() => void exportShareCard()}
            disabled={cardBusy || !days.length}
            data-toy-share-card="random_date_generator"
            className="toy-press inline-flex min-h-12 items-center gap-1.5 rounded-xl border border-[#fde047]/50 bg-[#171b2e] px-4 py-2 text-sm font-bold text-[#fde047] transition-colors hover:bg-[#222842] disabled:opacity-60"
          >
            <span aria-hidden="true">📸</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
          </button>
        </div>

        <p
          className={`mt-3 text-center text-xs font-semibold ${
            error ? "text-[#fda4af]" : "text-[#cbd5e1]"
          }`}
        >
          {error ||
            notice ||
            (eligible
              ? `${eligible.toLocaleString("en-US")} ${weekdaysOnly ? "weekdays" : "days"} in range · start and end dates included · up to ${MAX_DATES} at once`
              : "No weekdays in this range — untick Exclude weekends or widen it.")}
        </p>

        {/* Utility Copy / CSV / Roll again / Unlock row */}
        {days.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button type="button" className={ghost} onClick={generate} disabled={Boolean(error) || !eligible}>
              Roll again
            </button>
            <button type="button" className={ghost} onClick={() => void copy("dates", shown.join("\n"))}>
              {flash === "dates" ? "Copied ✓" : "Copy dates"}
            </button>
            <button
              type="button"
              className={ghost}
              data-date-csv
              onClick={() => {
                playToyClick();
                download("random-dates.csv", datesCsv(days));
                track("download_result", { ...ev, format: "csv" });
              }}
            >
              Download CSV
            </button>
            {lockedCount > 0 && (
              <button
                type="button"
                className={ghost}
                onClick={() => {
                  playToyClick();
                  setLockedSlots({});
                  setNotice("All date slots unlocked.");
                }}
              >
                Unlock all
              </button>
            )}
          </div>
        )}

        {/* Recent Draws */}
        {history.length > 1 && (
          <div className="mt-4 border-t border-white/10 pt-3" data-date-history>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-[#cbd5e1]">
                Recent draws ({history.length})
              </p>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-xs font-bold text-[#67e8f9] underline underline-offset-4"
              >
                Clear
              </button>
            </div>
            <ul className="space-y-1 text-xs text-[#e2e8f0]">
              {history.map((h) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between gap-2 rounded-lg bg-[#0d1426] px-3 py-1.5"
                >
                  <span className="truncate font-semibold text-[#f8fafc]">{h.preview}</span>
                  <span className="shrink-0 tabular-nums text-[#cbd5e1]">{h.range}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <ToyPlayNextBar
        from="/random-date-generator"
        toolType="random_date_generator"
        items={TOY_PLAY_NEXT["/random-date-generator"]}
        heading="Play Next · Date & Number Toys"
      />
    </section>
  );
}
