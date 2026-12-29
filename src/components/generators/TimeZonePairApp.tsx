"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  Wall,
  convertWall,
  dayDeltaLabel,
  describeDifference,
  formatClock,
  formatOffset,
  formatWallDate,
  hourKind,
  isoDate,
  nextTransition,
  offsetDifference,
  pairTable,
  parseDateParam,
  parseTimeParam,
  wallParts,
  zoneAbbr,
  zoneOffsetMinutes,
} from "@/lib/generators/timeZoneConverter";
import { track } from "@/lib/track";

const GEN = "time-zone-converter";
type DateParts = Pick<Wall, "year" | "month" | "day">;

const ROW_TONE = {
  night: "text-indigo-300/80",
  morning: "text-amber-100",
  work: "text-cyan-50 bg-[rgba(0,240,255,0.08)]",
  evening: "text-fuchsia-100",
} as const;

function subscribeClock(notify: () => void) {
  const id = window.setInterval(notify, 1000);
  return () => window.clearInterval(id);
}
const clockSnapshot = () => Math.floor(Date.now() / 1000) * 1000;

export interface PairSide {
  tz: string;
  /** What searchers call it, e.g. "PST" or "IST". */
  name: string;
  city: string;
}

interface Props {
  from: PairSide;
  to: PairSide;
  /** Default clock time shown in the converter (minutes after midnight), e.g. 9:00 AM. */
  defaultMinutes?: number;
}

function readBoot() {
  const q = new URLSearchParams(window.location.search);
  return { t: parseTimeParam(q.get("t")), d: parseDateParam(q.get("d")), swap: q.get("swap") === "1" };
}

export default function TimeZonePairApp({ from, to, defaultMinutes }: Props) {
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, () => null);
  const boot = useBrowserSnapshot(readBoot);
  const [swapEdit, setSwap] = useState<boolean | null>(null);
  const [timeEdit, setTime] = useState<number | null>(null);
  const [dateEdit, setDate] = useState<DateParts | null>(null);
  const [h12, setH12] = useState(true);

  const swapped = swapEdit ?? boot?.swap ?? false;
  const a = swapped ? to : from;
  const b = swapped ? from : to;

  const nowFrom = now !== null ? wallParts(now, a.tz) : null;
  const date: DateParts | null = dateEdit ?? boot?.d ?? (nowFrom ? { year: nowFrom.year, month: nowFrom.month, day: nowFrom.day } : null);
  const clockMinutes =
    timeEdit ?? boot?.t ?? defaultMinutes ?? (nowFrom ? nowFrom.hour * 60 : 9 * 60);

  const conversion = date
    ? convertWall({ ...date, hour: Math.floor(clockMinutes / 60), minute: clockMinutes % 60 }, a.tz, b.tz)
    : null;
  const table = date ? pairTable(date, a.tz, b.tz) : [];

  const nowA = now !== null ? wallParts(now, from.tz) : null;
  const nowB = now !== null ? wallParts(now, to.tz) : null;
  const diff = now !== null ? offsetDifference(now, from.tz, to.tz) : 0;
  // The next DST switch only moves once per hour, so search from the hour mark.
  const hourKey = now === null ? null : Math.floor(now / 3_600_000);
  const transition =
    hourKey === null
      ? null
      : ([from.tz, to.tz]
          .map((tz) => ({ tz, t: nextTransition(tz, hourKey * 3_600_000) }))
          .filter((x) => x.t !== null)
          .sort((x, y) => x.t!.ms - y.t!.ms)[0] ?? null);

  const label = (side: PairSide, ms: number) => zoneAbbr(ms, side.tz);
  const edited = (action: string) => track("generate_success", { generator: GEN, action, pair: `${from.name}-${to.name}` });
  const currentHourA = now !== null && date && nowFrom && isoDate(nowFrom) === isoDate(date) ? nowFrom.hour : -1;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-4" data-time-zone-pair>
      <div className="glass-card p-4 sm:p-6 space-y-4">
        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Right now</p>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4" aria-live="polite" data-pair-now>
          {[
            { side: from, w: nowA },
            null,
            { side: to, w: nowB },
          ].map((x, i) =>
            x === null ? (
              <span key={i} className="text-2xl text-[var(--text-muted)]" aria-hidden>
                →
              </span>
            ) : (
              <div key={i} className={`min-w-0 ${i === 2 ? "text-right" : ""}`}>
                <p className="text-sm font-semibold text-[var(--text-secondary)] truncate">
                  {x.side.city === x.side.name ? null : <>{x.side.city} </>}
                  <span className="text-[var(--neon-cyan)]">{now !== null ? label(x.side, now) : x.side.name}</span>
                </p>
                <p className="font-mono font-bold tabular-nums text-3xl sm:text-5xl leading-tight text-[var(--text-primary)]">
                  {x.w ? formatClock(x.w, h12) : "--:--"}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {x.w ? `${formatWallDate(x.w)} · ${formatOffset(zoneOffsetMinutes(now!, x.side.tz))}` : " "}
                </p>
              </div>
            ),
          )}
        </div>
        <p className="text-sm text-[var(--text-secondary)]" data-pair-diff>
          {now !== null ? (
            <>
              <strong className="text-[var(--text-primary)]">
                {describeDifference(diff, label(from, now), label(to, now))}
              </strong>
              {transition ? (
                <>
                  {" "}
                  · {transition.tz === from.tz ? from.city : to.city} changes to{" "}
                  {zoneAbbr(transition.t!.ms, transition.tz)} ({formatOffset(transition.t!.toOffset)}) on{" "}
                  {formatWallDate(wallParts(transition.t!.ms, transition.tz))},{" "}
                  {wallParts(transition.t!.ms, transition.tz).year}
                </>
              ) : (
                <> · neither side uses daylight saving time</>
              )}
            </>
          ) : (
            " "
          )}
        </p>
      </div>

      <div className="glass-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1">
            <span className="control-label block">Time in {a.name}</span>
            <input
              type="time"
              step={900}
              value={formatClock({ hour: Math.floor(clockMinutes / 60), minute: clockMinutes % 60 }, false)}
              onChange={(e) => {
                const t = parseTimeParam(e.target.value);
                if (t !== null) {
                  setTime(t);
                  edited("time");
                }
              }}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-2xl font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              data-pair-input
            />
          </label>
          <label className="space-y-1">
            <span className="control-label block">Date</span>
            <input
              type="date"
              value={date ? isoDate(date) : ""}
              onChange={(e) => {
                const d = parseDateParam(e.target.value);
                if (d) {
                  setDate(d);
                  edited("date");
                }
              }}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2.5 text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setSwap(!swapped);
              if (conversion) {
                setTime(conversion.to.hour * 60 + conversion.to.minute);
                setDate({ year: conversion.to.year, month: conversion.to.month, day: conversion.to.day });
              }
              edited("swap");
            }}
            className="rounded-xl border border-white/15 px-3 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
            aria-label={`Swap to ${b.name} to ${a.name}`}
          >
            ⇄ {b.name} → {a.name}
          </button>
          <button
            type="button"
            onClick={() => setH12(!h12)}
            className="rounded-lg border border-white/15 px-2.5 py-2.5 text-xs text-[var(--text-secondary)] hover:border-white/40 ml-auto"
          >
            {h12 ? "24-hour" : "12-hour"}
          </button>
        </div>

        <div className="rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,240,255,0.05)] p-4" aria-live="polite" data-pair-result>
          {conversion ? (
            <>
              <p className="font-mono tabular-nums text-xl sm:text-3xl font-bold text-[var(--text-primary)]">
                {formatClock(conversion.from, h12)} {label(a, conversion.ms)}{" "}
                <span className="text-[var(--text-muted)]">=</span>{" "}
                <span className="text-[var(--neon-cyan)]">
                  {formatClock(conversion.to, h12)} {label(b, conversion.ms)}
                </span>
              </p>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {formatWallDate(conversion.from)} in {a.city} → {formatWallDate(conversion.to)} in {b.city}
                {conversion.dayDelta ? <span className="text-amber-300"> ({dayDeltaLabel(conversion.dayDelta)})</span> : null}
              </p>
              {conversion.gap ? (
                <p className="text-xs text-amber-300 mt-1">
                  That clock time is skipped in {a.city} when clocks spring forward, so it is shown as{" "}
                  {formatClock(conversion.from, h12)}.
                </p>
              ) : conversion.ambiguous ? (
                <p className="text-xs text-amber-300 mt-1">
                  That time happens twice in {a.city} when clocks fall back; this is the first one.
                </p>
              ) : null}
            </>
          ) : (
            <p className="font-mono text-3xl text-[var(--text-muted)]">--:--</p>
          )}
        </div>

        <div>
          <p className="control-label mb-2">
            Every hour of {date ? formatWallDate(date) : "today"}: {a.name} → {b.name}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 text-sm font-mono tabular-nums" data-pair-table>
            {table.map((r) => {
              const kind = hourKind(r.to.hour, r.to.minute);
              return (
                <button
                  type="button"
                  key={r.from.hour}
                  onClick={() => {
                    setTime(r.from.hour * 60);
                    edited("table_row");
                  }}
                  className={`flex justify-between gap-2 rounded-md px-2 py-1 text-left hover:bg-white/10 ${ROW_TONE[kind]} ${
                    r.from.hour === currentHourA ? "ring-1 ring-[var(--neon-cyan)]" : ""
                  }`}
                >
                  <span className="text-[var(--text-secondary)]">{formatClock(r.from, h12)}</span>
                  <span>
                    {formatClock(r.to, h12)}
                    {r.dayDelta ? <sup className="text-amber-300 ml-0.5">{r.dayDelta > 0 ? "+1" : "−1"}</sup> : null}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-2">
            Cyan rows are 9 AM–5 PM in {b.city}. <sup className="text-amber-300">+1 / −1</sup> = next / previous day.
          </p>
        </div>

        <Link
          prefetch={false}
          href={`/time-zone-converter?z=${encodeURIComponent(`${from.tz},${to.tz}`)}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--neon-cyan)] hover:underline"
        >
          Add more cities and find a meeting time →
        </Link>
      </div>
    </section>
  );
}
