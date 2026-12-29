"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useBrowserSnapshot } from "@/components/useBrowserSnapshot";
import {
  Direction,
  QUICK_CHIPS,
  QUICK_HOURS,
  calculateHoursFromNow,
  describeOffset,
  formatDate,
  formatHoursSummary,
  formatShortDate,
  formatTime,
  minutesOfDay,
  parseHoursField,
  parseMinutesField,
  zoneAbbreviation,
} from "@/lib/generators/hoursFromNow";
import { track } from "@/lib/track";

const GEN = "hours-from-now-calculator";

const ZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
  "Europe/London",
  "Europe/Paris",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "UTC",
];

function sanitize(raw: string): string {
  return raw.replace(/[^0-9.:-]/g, "").slice(0, 9);
}

/** 24-hour dial: midnight at top, now hand + target hand + swept arc. */
function Dial({ nowMin, targetMin, past, laps }: { nowMin: number; targetMin: number; past: boolean; laps: number }) {
  const R = 84;
  const C = 100;
  const pt = (min: number, r = R) => {
    const a = (min / 1440) * Math.PI * 2 - Math.PI / 2;
    return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
  };
  const from = past ? targetMin : nowMin;
  const to = past ? nowMin : targetMin;
  let sweep = (to - from + 1440) % 1440;
  if (sweep === 0 && laps > 0) sweep = 1439.9;
  const [x1, y1] = pt(from);
  const [x2, y2] = pt(from + sweep);
  const large = sweep > 720 ? 1 : 0;
  const [nx, ny] = pt(nowMin, 62);
  const [tx, ty] = pt(targetMin, 72);
  const accent = past ? "#f472b6" : "#22d3ee";
  return (
    <svg viewBox="0 0 200 200" className="w-full h-full" role="img" aria-label="24-hour dial showing now and the result time">
      <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" />
      {sweep > 0 && (
        <path
          d={`M ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2}`}
          fill="none"
          stroke={accent}
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}
      {Array.from({ length: 24 }, (_, i) => {
        const [ax, ay] = pt(i * 60, 70);
        const [bx, by] = pt(i * 60, i % 6 === 0 ? 62 : 66);
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke="rgba(255,255,255,0.35)" strokeWidth={i % 6 === 0 ? 2 : 1} />;
      })}
      {[
        [0, "12a"],
        [360, "6a"],
        [720, "12p"],
        [1080, "6p"],
      ].map(([m, l]) => {
        const [lx, ly] = pt(m as number, 50);
        return (
          <text key={l} x={lx} y={ly + 3} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.55)" fontFamily="ui-monospace, monospace">
            {l}
          </text>
        );
      })}
      <line x1={C} y1={C} x2={nx} y2={ny} stroke="rgba(255,255,255,0.7)" strokeWidth="3" strokeLinecap="round" />
      <line x1={C} y1={C} x2={tx} y2={ty} stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx={C} cy={C} r="5" fill={accent} />
      {laps > 0 && (
        <text x={C} y={C + 26} textAnchor="middle" fontSize="10" fill={accent} fontFamily="ui-monospace, monospace">
          +{laps} full day{laps === 1 ? "" : "s"}
        </text>
      )}
    </svg>
  );
}

function subscribeClock(notify: () => void) {
  const id = window.setInterval(notify, 1000);
  return () => window.clearInterval(id);
}
// Whole seconds so the snapshot is stable between ticks.
const clockSnapshot = () => Math.floor(Date.now() / 1000) * 1000;

interface Boot {
  zone: string;
  h: string | null;
  m: string | null;
  ago: boolean;
}

/** Visitor zone + ?h= / ?m= / ?ago=1 from a shared link, read once after mount. */
function readBoot(): Boot {
  const q = new URLSearchParams(window.location.search);
  const qh = q.get("h");
  const qm = q.get("m");
  return {
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    h: qh && parseHoursField(qh) !== null ? sanitize(qh) : null,
    m: qm && parseMinutesField(qm) !== null ? sanitize(qm) : null,
    ago: q.get("ago") === "1",
  };
}

export default function HoursFromNowApp() {
  // Clock and zone exist only in the browser; the server renders "--:--".
  const now = useSyncExternalStore(subscribeClock, clockSnapshot, () => null);
  const boot = useBrowserSnapshot(readBoot);
  const [hoursEdit, setHoursRaw] = useState<string | null>(null);
  const [minutesEdit, setMinutesRaw] = useState<string | null>(null);
  const [directionEdit, setDirection] = useState<Direction | null>(null);
  const [zoneEdit, setZone] = useState<string | null>(null);
  const [h12, setH12] = useState(true);
  const [copied, setCopied] = useState(false);

  const hoursRaw = hoursEdit ?? boot?.h ?? "8";
  const minutesRaw = minutesEdit ?? boot?.m ?? "";
  const direction: Direction = directionEdit ?? (boot?.ago ? "ago" : "from-now");
  const localZone = boot?.zone ?? "";
  const zone = zoneEdit ?? localZone;

  const hours = parseHoursField(hoursRaw);
  const minutes = parseMinutesField(minutesRaw);
  const tz = zone || undefined;

  const result = useMemo(() => {
    if (now === null) return null;
    return calculateHoursFromNow(
      { hours: hours ?? Number.NaN, minutes: minutes ?? Number.NaN, direction },
      now,
      tz,
    );
  }, [now, hours, minutes, direction, tz]);

  const pick = (n: number) => {
    setHoursRaw(String(n));
    setMinutesRaw("");
    setCopied(false);
    track("generate_success", { generator: GEN, action: "chip", hours: n });
  };

  const edited = (action: string) => {
    setCopied(false);
    track("generate_success", { generator: GEN, action });
  };

  const copy = async () => {
    if (!result) return;
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("h", hoursRaw || "0");
    if (minutesRaw) url.searchParams.set("m", minutesRaw);
    if (direction === "ago") url.searchParams.set("ago", "1");
    try {
      await navigator.clipboard.writeText(`${formatHoursSummary(result, tz)}\n${url.toString()}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
    track("copy_result", { generator: GEN });
  };

  const past = (result?.totalMinutes ?? 0) < 0;
  const accent = past ? "text-pink-300" : "text-[var(--neon-cyan)]";
  const zoneOptions = localZone && !ZONES.includes(localZone) ? [localZone, ...ZONES] : ZONES;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8 space-y-5" data-hours-from-now-app>
      <div className="glass-card p-5 sm:p-6 grid gap-6 md:grid-cols-[1.1fr_1fr] items-center">
        {/* Inputs */}
        <div className="space-y-4 min-w-0">
          <div role="group" aria-label="Direction" className="inline-grid grid-cols-2 rounded-full border border-white/15 p-1 bg-[rgba(8,8,15,0.6)]">
            {(
              [
                ["from-now", "From now →"],
                ["ago", "← Ago"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                data-hours-direction={id}
                aria-pressed={direction === id}
                onClick={() => {
                  setDirection(id);
                  edited("direction");
                }}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                  direction === id
                    ? id === "ago"
                      ? "bg-pink-400/90 text-black"
                      : "bg-[var(--neon-cyan)] text-black"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-end gap-3">
            <label className="flex-1 min-w-0 space-y-1">
              <span className="control-label block">Hours</span>
              <input
                data-hours-input
                type="text"
                inputMode="decimal"
                value={hoursRaw}
                onChange={(e) => {
                  setHoursRaw(sanitize(e.target.value));
                  edited("input_change");
                }}
                placeholder="8"
                className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-4 py-3 text-3xl font-bold tabular-nums font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </label>
            <label className="w-28 shrink-0 space-y-1">
              <span className="control-label block">Minutes</span>
              <input
                data-minutes-input
                type="text"
                inputMode="numeric"
                value={minutesRaw}
                onChange={(e) => {
                  setMinutesRaw(sanitize(e.target.value));
                  edited("input_change");
                }}
                placeholder="0"
                className="w-full rounded-xl bg-[rgba(8,8,15,0.85)] border border-white/15 px-3 py-3 text-3xl font-bold tabular-nums font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </label>
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Decimals (1.5), h:mm (2:30) and negatives (−6 = 6 hours ago) all work.
          </p>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Quick hours">
            {QUICK_CHIPS.map((n) => {
              const on = hours === n && !minutes;
              return (
                <button
                  key={n}
                  type="button"
                  data-hours-chip={n}
                  onClick={() => pick(n)}
                  className={`px-3.5 py-1.5 rounded-lg border font-mono text-sm font-bold transition ${
                    on
                      ? "border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)]"
                      : "border-white/15 text-[var(--text-secondary)] hover:border-white/40"
                  }`}
                >
                  {n}h
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2 text-[var(--text-muted)]">
              Time zone
              <select
                data-hours-zone
                value={zone}
                onChange={(e) => {
                  setZone(e.target.value);
                  edited("zone");
                }}
                className="rounded-lg bg-[rgba(8,8,15,0.85)] border border-white/15 px-2 py-1 text-[var(--text-primary)] max-w-[12rem]"
              >
                {zoneOptions.map((z) => (
                  <option key={z} value={z}>
                    {z.replace(/_/g, " ")}
                    {z === localZone ? " (yours)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setH12((v) => !v)}
              className="rounded-lg border border-white/15 px-2 py-1 text-[var(--text-secondary)] hover:border-white/40"
            >
              {h12 ? "12-hour" : "24-hour"}
            </button>
          </div>
        </div>

        {/* Result */}
        <div className="rounded-2xl border border-white/10 bg-[rgba(8,8,15,0.6)] p-5 flex flex-col sm:flex-row md:flex-col lg:flex-row items-center gap-4" data-hours-result aria-live="polite">
          <div className="w-28 h-28 sm:w-40 sm:h-40 shrink-0">
            {result?.valid && now !== null ? (
              <Dial
                nowMin={minutesOfDay(now, tz)}
                targetMin={minutesOfDay(result.targetMs, tz)}
                past={past}
                laps={result.breakdown.days}
              />
            ) : (
              <div className="w-full h-full rounded-full border-[14px] border-white/10" />
            )}
          </div>
          <div className="min-w-0 text-center sm:text-left md:text-center lg:text-left">
            {result === null ? (
              <p className="font-mono text-4xl text-[var(--text-muted)]">--:--</p>
            ) : result.valid ? (
              <>
                <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {describeOffset(result.totalMinutes)} it will {past ? "have been" : "be"}
                </p>
                <p className={`font-mono font-bold tabular-nums text-5xl leading-tight ${accent}`} data-hours-time>
                  {formatTime(result.targetMs, tz, h12)}
                </p>
                <p className="text-[var(--text-primary)] font-semibold" data-hours-date>
                  {formatDate(result.targetMs, tz)}
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  <span className={`font-semibold ${accent}`}>{result.dayLabel}</span> ·{" "}
                  {zoneAbbreviation(result.targetMs, tz)}
                  {result.breakdown.days > 0 && (
                    <>
                      {" "}· {result.breakdown.days}d {result.breakdown.hours}h {result.breakdown.minutes}m
                    </>
                  )}
                </p>
                {result.dstShiftMinutes !== 0 && (
                  <p className="text-xs text-amber-300 mt-1" data-hours-dst>
                    Clocks {result.dstShiftMinutes > 0 ? "spring forward" : "fall back"}{" "}
                    {Math.abs(result.dstShiftMinutes)} min in between (daylight saving).
                  </p>
                )}
                <p className="text-xs text-[var(--text-muted)] mt-2">
                  Now: {now !== null ? `${formatTime(now, tz, h12)}, ${formatShortDate(now, tz)}` : ""}
                </p>
                <button
                  type="button"
                  data-hours-copy
                  onClick={copy}
                  className="mt-3 rounded-lg bg-[var(--neon-cyan)]/15 border border-[var(--neon-cyan)]/40 px-3 py-1.5 text-xs font-semibold text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/25"
                >
                  {copied ? "Copied ✓" : "Copy result + link"}
                </button>
              </>
            ) : (
              <p className="text-sm text-amber-300" role="alert">
                {result.error}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Live table */}
      <div className="glass-card p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="control-label">Live table: {direction === "ago" ? "hours ago" : "hours from now"}</h2>
          <span className="text-[11px] text-[var(--text-muted)]">Updates every second · tap a row to load it</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" data-hours-table>
          {QUICK_HOURS.map((n) => {
            const r = now === null ? null : calculateHoursFromNow({ hours: n, minutes: 0, direction }, now, tz);
            return (
              <button
                key={n}
                type="button"
                onClick={() => pick(n)}
                className="text-left rounded-xl border border-white/10 bg-[rgba(8,8,15,0.5)] px-3 py-2 hover:border-white/30 transition"
              >
                <span className="block text-[11px] text-[var(--text-muted)] font-mono">
                  {n} hour{n === 1 ? "" : "s"} {direction === "ago" ? "ago" : "from now"}
                </span>
                <span className="block font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {r ? formatTime(r.targetMs, tz, h12) : "--:--"}{" "}
                  <span className="text-xs text-[var(--text-secondary)] font-sans">{r ? `${formatShortDate(r.targetMs, tz)}` : ""}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
