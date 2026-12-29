"use client";

import { useState, useSyncExternalStore } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  MAX_ZONES,
  StripCell,
  Wall,
  ZONES,
  buildShareQuery,
  buildStrips,
  dayDeltaLabel,
  dayStartMs,
  findOverlap,
  formatClock,
  formatOffset,
  formatWallDate,
  isoDate,
  parseDateParam,
  parseTimeParam,
  parseZonesParam,
  toRanges,
  wallParts,
  wallToUtc,
  zoneAbbr,
  zoneById,
  zoneOffsetMinutes,
} from "@/lib/generators/timeZoneConverter";
import { track } from "@/lib/track";

const GEN = "time-zone-converter";
type DateParts = Pick<Wall, "year" | "month" | "day">;

const WORK_PRESETS: Array<[number, number]> = [
  [9, 17],
  [8, 18],
  [10, 18],
  [7, 15],
];

export const CELL_TONE: Record<StripCell["kind"], string> = {
  night: "bg-[#13122e] text-indigo-300/60",
  morning: "bg-amber-400/35 text-amber-50",
  work: "bg-[rgba(0,240,255,0.34)] text-white",
  evening: "bg-fuchsia-500/30 text-fuchsia-50",
};

function subscribeClock(notify: () => void) {
  const id = window.setInterval(notify, 15_000);
  return () => window.clearInterval(id);
}
const clockSnapshot = () => Math.floor(Date.now() / 60_000) * 60_000;

interface Boot {
  zones: string[];
  date: DateParts | null;
  minutes: number | null;
  now: number;
}

function defaultZones(local: string): string[] {
  const picks = [local, "America/New_York", "Europe/London", "Asia/Kolkata", "America/Los_Angeles"];
  return [...new Set(picks)].slice(0, 4);
}

function readBoot(): Boot {
  const q = new URLSearchParams(window.location.search);
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const fromQuery = parseZonesParam(q.get("z"));
  return {
    zones: fromQuery.length > 0 ? fromQuery : defaultZones(local),
    date: parseDateParam(q.get("d")),
    minutes: parseTimeParam(q.get("t")),
    now: Date.now(),
  };
}

/** Elapsed minutes after the base day's midnight for a base-zone clock reading. */
function minutesFor(date: DateParts, base: string, clockMinutes: number): number {
  const start = dayStartMs(date, base);
  const ms = wallToUtc({ ...date, hour: Math.floor(clockMinutes / 60), minute: clockMinutes % 60 }, base).ms;
  return Math.max(0, Math.min(1439, Math.round((ms - start) / 60_000)));
}

function shiftDate(d: DateParts, days: number): DateParts {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + days));
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() };
}

export default function TimeZonePlannerApp() {
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, () => null);
  const boot = useBrowserSnapshot(readBoot);
  const [zonesEdit, setZones] = useState<string[] | null>(null);
  const [dateEdit, setDate] = useState<DateParts | null>(null);
  const [minutesEdit, setMinutes] = useState<number | null>(null);
  const [work, setWork] = useState<[number, number]>([9, 17]);
  const [h12, setH12] = useState(true);
  const [copied, setCopied] = useState(false);

  const zones = zonesEdit ?? boot?.zones ?? [];
  const base = zones[0] ?? "UTC";
  const bootNow = boot?.now ?? 0;
  const date: DateParts | null = boot
    ? dateEdit ?? boot.date ?? wallParts(bootNow, base)
    : null;
  let minutes = 0;
  if (boot && date) {
    if (minutesEdit !== null) minutes = minutesEdit;
    else if (boot.minutes !== null) minutes = minutesFor(date, base, boot.minutes);
    else {
      const raw = Math.floor((bootNow - dayStartMs(date, base)) / 60_000);
      minutes = Math.max(0, Math.min(1439, Math.floor(raw / 15) * 15));
    }
  }

  const strips = date ? buildStrips(date, base, zones, work[0], work[1]) : [];
  const overlap = findOverlap(strips);
  const sharedSet = new Set(overlap.shared);
  const start = date ? dayStartMs(date, base) : 0;
  const selectedMs = start + minutes * 60_000;
  const baseWall = date ? wallParts(selectedMs, base) : null;

  const touched = (action: string) => {
    setCopied(false);
    track("generate_success", { generator: GEN, action });
  };

  const setFromPointer = (el: HTMLElement, clientX: number) => {
    const rect = el.getBoundingClientRect();
    const frac = Math.max(0, Math.min(0.9999, (clientX - rect.left) / rect.width));
    setMinutes(Math.floor((frac * 1440) / 15) * 15);
    setCopied(false);
  };

  // Reorder zones so next[0] is the base, keeping the same selected instant.
  const rebase = (next: string[]) => {
    const tz = next[0];
    const w = wallParts(selectedMs, tz);
    const d = { year: w.year, month: w.month, day: w.day };
    setZones(next);
    setDate(d);
    setMinutes(Math.max(0, Math.min(1439, Math.round((selectedMs - dayStartMs(d, tz)) / 60_000))));
  };

  const makeBase = (tz: string) => {
    if (!date || tz === base) return;
    rebase([tz, ...zones.filter((z) => z !== tz)]);
    touched("make_base");
  };

  const addZone = (tz: string) => {
    if (!tz || zones.includes(tz) || zones.length >= MAX_ZONES) return;
    setZones([...zones, tz]);
    touched("add_zone");
  };

  const removeZone = (tz: string) => {
    if (zones.length <= 1) return;
    const rest = zones.filter((z) => z !== tz);
    if (tz === base) rebase(rest);
    else setZones(rest);
    touched("remove_zone");
  };

  const jumpNow = () => {
    if (now === null) return;
    const w = wallParts(now, base);
    const d = { year: w.year, month: w.month, day: w.day };
    setDate(d);
    setMinutes(Math.floor((now - dayStartMs(d, base)) / 60_000 / 15) * 15);
    touched("now");
  };

  const copy = async () => {
    if (!date || !baseWall) return;
    const url = new URL(window.location.href);
    url.search = buildShareQuery({ zones, date, minutes }, baseWall);
    const line = zones
      .map((tz) => `${formatClock(wallParts(selectedMs, tz), h12)} ${zoneById(tz).city}`)
      .join(" = ");
    try {
      await navigator.clipboard.writeText(`${formatWallDate(baseWall)} · ${line}\n${url.toString()}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
    track("copy_result", { generator: GEN });
  };

  const ranges = toRanges(overlap.shared);
  const best = toRanges(overlap.best);
  const rangeText = (r: [number, number]) =>
    `${formatClock(wallParts(start + r[0] * 3_600_000, base), h12)} – ${formatClock(wallParts(start + r[1] * 3_600_000, base), h12)}`;
  const addable = ZONES.filter((z) => !zones.includes(z.id));
  const localZone = typeof window === "undefined" || !boot ? "" : Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-4" data-time-zone-planner>
      <div className="glass-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1">
            <span className="control-label block">Date in {zoneById(base).city}</span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous day"
                onClick={() => {
                  if (!date) return;
                  setDate(shiftDate(date, -1));
                  touched("prev_day");
                }}
                className="rounded-lg border border-white/15 px-2 py-2 text-[var(--text-secondary)] hover:border-white/40"
              >
                ‹
              </button>
              <input
                type="date"
                value={date ? isoDate(date) : ""}
                onChange={(e) => {
                  const d = parseDateParam(e.target.value);
                  if (d) {
                  setDate(d);
                  touched("date");
                }
                }}
                className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
              <button
                type="button"
                aria-label="Next day"
                onClick={() => {
                  if (!date) return;
                  setDate(shiftDate(date, 1));
                  touched("next_day");
                }}
                className="rounded-lg border border-white/15 px-2 py-2 text-[var(--text-secondary)] hover:border-white/40"
              >
                ›
              </button>
            </span>
          </label>
          <label className="space-y-1">
            <span className="control-label block">Time in {zoneById(base).city}</span>
            <input
              type="time"
              step={900}
              value={baseWall ? formatClock(baseWall, false) : ""}
              onChange={(e) => {
                const t = parseTimeParam(e.target.value);
                if (t !== null && date) {
                  setMinutes(minutesFor(date, base, t));
                  touched("time");
                }
              }}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              data-tz-time
            />
          </label>
          <button
            type="button"
            onClick={jumpNow}
            className="rounded-xl border border-[var(--neon-cyan)]/50 px-3 py-2 text-sm font-semibold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10"
          >
            Now
          </button>
          <label className="space-y-1">
            <span className="control-label block">Working hours</span>
            <select
              value={work.join("-")}
              onChange={(e) => {
                const [a, b] = e.target.value.split("-").map(Number);
                setWork([a, b]);
                touched("work_hours");
              }}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-[var(--text-primary)]"
            >
              {WORK_PRESETS.map(([a, b]) => (
                <option key={`${a}-${b}`} value={`${a}-${b}`}>
                  {formatClock({ hour: a, minute: 0 })} – {formatClock({ hour: b, minute: 0 })}
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setH12(!h12)}
              className="rounded-lg border border-white/15 px-2.5 py-2 text-xs text-[var(--text-secondary)] hover:border-white/40"
            >
              {h12 ? "24-hour" : "12-hour"}
            </button>
            <button
              type="button"
              onClick={copy}
              disabled={!date}
              className="rounded-xl bg-[var(--neon-cyan)] px-3.5 py-2 text-sm font-bold text-black hover:brightness-110 disabled:opacity-50"
            >
              {copied ? "Copied ✓" : "Copy times + link"}
            </button>
          </div>
        </div>

        <p className="text-sm text-[var(--text-secondary)]" aria-live="polite" data-tz-overlap>
          {!date ? (
            "Reading your time zone…"
          ) : zones.length < 2 ? (
            "Add a second city to see shared working hours."
          ) : ranges.length > 0 ? (
            <>
              <span className="font-semibold text-emerald-300">✓ Everyone is in working hours</span>{" "}
              {ranges.map((r, i) => (
                <button
                  key={r[0]}
                  type="button"
                  onClick={() => {
                    setMinutes(r[0] * 60);
                    touched("jump_overlap");
                  }}
                  className="underline decoration-emerald-300/60 underline-offset-2 hover:text-emerald-200"
                >
                  {i > 0 ? ", " : ""}
                  {rangeText(r)}
                </button>
              ))}{" "}
              <span className="text-[var(--text-muted)]">({zoneAbbr(selectedMs, base)}, {zoneById(base).city})</span>
            </>
          ) : best.length > 0 ? (
            <>
              <span className="font-semibold text-amber-300">No shared {work[0]}-to-{work[1] - 12} window.</span> Best
              compromise: {overlap.bestCount} of {zones.length} cities working at{" "}
              <button
                type="button"
                onClick={() => {
                    setMinutes(best[0][0] * 60);
                    touched("jump_best");
                  }}
                className="underline underline-offset-2 hover:text-amber-200"
              >
                {rangeText(best[0])}
              </button>{" "}
              <span className="text-[var(--text-muted)]">({zoneById(base).city})</span>
            </>
          ) : (
            "Nobody is in working hours on this day."
          )}
        </p>

        <div className="space-y-2.5" role="list" aria-label="Time zones">
          {(date ? zones : ["", "", ""]).map((tz, row) => {
            const cells = strips[row];
            const w = tz && date ? wallParts(selectedMs, tz) : null;
            const delta = w && baseWall ? Math.round((Date.UTC(w.year, w.month - 1, w.day) - Date.UTC(baseWall.year, baseWall.month - 1, baseWall.day)) / 86_400_000) : 0;
            const diff = tz && date ? zoneOffsetMinutes(selectedMs, tz) - zoneOffsetMinutes(selectedMs, base) : 0;
            const z = tz ? zoneById(tz) : null;
            return (
              <div
                key={tz || row}
                role="listitem"
                className={`grid gap-2 sm:grid-cols-[16rem_1fr] items-center rounded-2xl border p-2.5 ${
                  row === 0 ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,240,255,0.05)]" : "border-white/10 bg-[rgba(8,8,15,0.55)]"
                }`}
                data-tz-row={tz}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => makeBase(tz)}
                      title={row === 0 ? "Base city" : "Make this the base city"}
                      className="block text-left text-sm font-semibold text-[var(--text-primary)] truncate hover:text-[var(--neon-cyan)]"
                    >
                      {row === 0 ? "★ " : ""}
                      {z?.city ?? "—"}
                      {tz && tz === localZone ? <span className="text-[var(--text-muted)] font-normal"> (you)</span> : null}
                    </button>
                    <p className="text-[11px] text-[var(--text-muted)] truncate">
                      {tz && date
                        ? `${zoneAbbr(selectedMs, tz)} · ${formatOffset(zoneOffsetMinutes(selectedMs, tz))}${row > 0 ? ` · ${diff === 0 ? "same" : `${diff > 0 ? "+" : "−"}${Math.abs(diff) / 60}h`}` : ""}`
                        : " "}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold tabular-nums text-xl sm:text-lg leading-tight text-[var(--text-primary)]" data-tz-clock>
                      {w ? formatClock(w, h12) : "--:--"}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {w ? (delta ? <span className="text-amber-300">{dayDeltaLabel(delta)}</span> : formatWallDate(w)) : " "}
                    </p>
                  </div>
                  {tz && zones.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove ${z?.city}`}
                      onClick={() => removeZone(tz)}
                      className="shrink-0 rounded-md px-1.5 text-[var(--text-muted)] hover:text-pink-300"
                    >
                      ×
                    </button>
                  ) : null}
                </div>
                <div
                  className="relative grid h-10 rounded-xl overflow-hidden select-none touch-none cursor-ew-resize"
                  style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                  role="slider"
                  tabIndex={0}
                  aria-label={`Meeting time, ${z?.city ?? ""} strip`}
                  aria-valuemin={0}
                  aria-valuemax={1439}
                  aria-valuenow={minutes}
                  aria-valuetext={w ? `${formatClock(w, h12)} in ${z?.city}` : undefined}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setFromPointer(e.currentTarget, e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromPointer(e.currentTarget, e.clientX);
                  }}
                  onPointerUp={() => track("generate_success", { generator: GEN, action: "drag" })}
                  onKeyDown={(e) => {
                    const step = e.shiftKey ? 60 : 15;
                    if (e.key === "ArrowRight") setMinutes(Math.min(1439, minutes + step));
                    else if (e.key === "ArrowLeft") setMinutes(Math.max(0, minutes - step));
                    else return;
                    e.preventDefault();
                  }}
                >
                  {(cells ?? Array.from({ length: 24 }, () => null)).map((c, i) => (
                    <div
                      key={i}
                      className={`relative flex flex-col items-center justify-center border-r border-black/30 text-[10px] leading-none tabular-nums ${
                        c ? CELL_TONE[c.kind] : "bg-white/5"
                      } ${sharedSet.has(i) ? "shadow-[inset_0_3px_0_0_rgb(110,231,183)]" : ""}`}
                    >
                      {c ? (
                        <>
                          <span className={`font-semibold ${c.wall.hour % 3 === 0 ? "" : "hidden sm:inline"}`}>
                            {h12 ? (c.wall.hour % 12 || 12) : c.wall.hour}
                            {c.wall.minute ? <sup className="text-[7px]">{c.wall.minute}</sup> : null}
                          </span>
                          {c.wall.hour === 0 ? (
                            <span className="hidden sm:block text-[8px] uppercase tracking-wide opacity-80">{formatWallDate(c.wall).slice(0, 3)}</span>
                          ) : h12 ? (
                            <span className={`text-[8px] opacity-60 ${c.wall.hour % 3 === 0 ? "" : "hidden sm:inline"}`}>{c.wall.hour < 12 ? "am" : "pm"}</span>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                  ))}
                  {date ? (
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_2px_rgba(255,255,255,0.7)]"
                      style={{ left: `${(minutes / 1440) * 100}%` }}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <span>Add city</span>
            <select
              value=""
              disabled={!date || zones.length >= MAX_ZONES}
              onChange={(e) => addZone(e.target.value)}
              className="rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-2 text-[var(--text-primary)] max-w-[15rem]"
              aria-label="Add a city or time zone"
            >
              <option value="">{zones.length >= MAX_ZONES ? `Up to ${MAX_ZONES} cities` : "Choose a city…"}</option>
              {localZone && !zones.includes(localZone) && !ZONES.some((z) => z.id === localZone) ? (
                <option value={localZone}>{zoneById(localZone).city} (your zone)</option>
              ) : null}
              {addable.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.city} — {z.region}
                </option>
              ))}
            </select>
          </label>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]" aria-label="Legend">
            <li><span className="inline-block w-2.5 h-2.5 rounded-sm align-middle mr-1 bg-[rgba(0,240,255,0.6)]" />Working</li>
            <li><span className="inline-block w-2.5 h-2.5 rounded-sm align-middle mr-1 bg-amber-400/60" />Morning</li>
            <li><span className="inline-block w-2.5 h-2.5 rounded-sm align-middle mr-1 bg-fuchsia-500/50" />Evening</li>
            <li><span className="inline-block w-2.5 h-2.5 rounded-sm align-middle mr-1 bg-[#2a2870]" />Night</li>
            <li><span className="inline-block w-2.5 h-0.5 align-middle mr-1 bg-emerald-300" />Everyone working</li>
          </ul>
        </div>
        <p className="text-[11px] text-[var(--text-muted)]">
          Drag any strip (or use ← →) to move the meeting time. Tap a city name to make it the base. Daylight saving is
          applied automatically for the date you pick.
        </p>
      </div>
    </section>
  );
}
