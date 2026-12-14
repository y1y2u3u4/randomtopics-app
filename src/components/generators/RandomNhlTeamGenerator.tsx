"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_NHL_TEAMS,
  NHL_CONFERENCES,
  NHL_DIVISIONS,
  drawNhlTeams,
  filterNhlTeams,
  shuffleItems,
  type NhlConference,
  type NhlDivision,
  type NhlTeam,
} from "@/data/nhlTeams";
import { track } from "@/lib/track";

type NhlMode = "draw" | "matchup" | "playoff";

interface DrawHistoryEntry {
  id: number;
  mode: NhlMode;
  teams: NhlTeam[];
}

export default function RandomNhlTeamGenerator() {
  const [conference, setConference] = useState<NhlConference | "all">("all");
  const [division, setDivision] = useState<NhlDivision | "all">("all");
  const [mode, setMode] = useState<NhlMode>("draw");
  const [count, setCount] = useState<number>(1);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);

  const [picked, setPicked] = useState<NhlTeam[]>([ALL_NHL_TEAMS[0]]);
  const [usedIds, setUsedIds] = useState<string[]>([ALL_NHL_TEAMS[0].id]);
  const [history, setHistory] = useState<DrawHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const availableDivisions = useMemo(() => {
    if (conference === "all") return NHL_DIVISIONS;
    return NHL_DIVISIONS.filter((d) => d.conference === conference);
  }, [conference]);

  const pool = useMemo(
    () => filterNhlTeams(conference, division),
    [conference, division],
  );

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((t) => !usedSet.has(t.id)).length;
  }, [pool, usedIds]);

  const handleConferenceChange = useCallback((nextConf: NhlConference | "all") => {
    setConference(nextConf);
    setDivision("all");
  }, []);

  const handleDraw = useCallback(
    (overrideMode?: NhlMode, overrideCount?: number) => {
      const activeMode = overrideMode ?? mode;
      const requested =
        activeMode === "matchup"
          ? 2
          : Math.max(1, Math.min(4, overrideCount ?? count));
      if (pool.length === 0) return;

      const { drawn, nextUsed, reshuffled } = drawNhlTeams(
        pool,
        requested,
        usedIds,
        noRepeat,
      );
      if (drawn.length === 0) return;

      if (spinTimerRef.current) {
        window.clearTimeout(spinTimerRef.current);
        spinTimerRef.current = null;
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      const commitResult = () => {
        setPicked(drawn);
        setUsedIds(nextUsed);
        setIsSpinning(false);
        setHistory((prev) =>
          [{ id: Date.now(), mode: activeMode, teams: drawn }, ...prev].slice(0, 15),
        );
        if (reshuffled) {
          showFeedback("All matching NHL teams drawn — reshuffled fresh pool!");
        }
        track("generate_success", {
          tool_type: "random_nhl_team_generator",
          mode: activeMode,
          count: drawn.length,
        });
      };

      if (prefersReducedMotion) {
        commitResult();
        return;
      }

      // Brief, snappy spin preview before locking final result
      setIsSpinning(true);
      const preview = shuffleItems(pool).slice(0, drawn.length);
      setPicked(preview);
      spinTimerRef.current = window.setTimeout(() => {
        spinTimerRef.current = null;
        commitResult();
      }, 180);
    },
    [mode, count, pool, noRepeat, usedIds, showFeedback],
  );

  const handleCopy = useCallback(async () => {
    if (picked.length === 0) return;
    const text =
      mode === "matchup" && picked.length === 2
        ? `NHL 1v1 Matchup: ${picked[0].name} (${picked[0].abbr}) @ ${picked[1].name} (${picked[1].abbr})`
        : picked
            .map(
              (t, idx) =>
                `${idx + 1}. ${t.name} (${t.abbr}) — ${t.conference} · ${t.division} Division`,
            )
            .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showFeedback("Copied NHL results to clipboard!");
      track("copy_result", { tool_type: "random_nhl_team_generator" });
    } catch {
      showFeedback("Copy failed — select text manually.");
    }
  }, [picked, mode, showFeedback]);

  const handleResetPool = useCallback(() => {
    setUsedIds([]);
    setHistory([]);
    showFeedback("Pool and draw history cleared.");
  }, [showFeedback]);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 space-y-5">
        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "draw", label: "🏒 Single / Multi Draw" },
              { id: "matchup", label: "🎮 1v1 Matchup" },
              { id: "playoff", label: "🏆 Playoff / Fantasy Order" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === "matchup") handleDraw("matchup", 2);
                else if (m.id === "playoff") {
                  const nextCount = Math.min(4, Math.max(4, count));
                  setCount(nextCount);
                  handleDraw("playoff", nextCount);
                }
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                mode === m.id
                  ? "bg-[var(--neon-cyan)] text-slate-950"
                  : "border border-white/15 text-[var(--text-secondary)] hover:border-white/30"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="nhl-conference-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Conference
            </label>
            <select
              id="nhl-conference-select"
              value={conference}
              onChange={(e) =>
                handleConferenceChange(e.target.value as NhlConference | "all")
              }
              aria-label="Filter by NHL conference"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Conferences (32)</option>
              {NHL_CONFERENCES.map((c) => (
                <option key={c} value={c}>
                  {c} Conference (16)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="nhl-division-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Division
            </label>
            <select
              id="nhl-division-select"
              value={division}
              onChange={(e) => setDivision(e.target.value as NhlDivision | "all")}
              aria-label="Filter by NHL division"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Divisions ({pool.length})</option>
              {availableDivisions.map((d) => (
                <option key={d.division} value={d.division}>
                  {d.division} Division (8)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="nhl-count-select"
              className="block text-xs font-semibold text-[var(--text-muted)] mb-1"
            >
              Teams per draw
            </label>
            <select
              id="nhl-count-select"
              value={mode === "matchup" ? 2 : count}
              disabled={mode === "matchup"}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of NHL teams to draw"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white disabled:opacity-55 focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "team" : "teams"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleDraw()}
              data-nhl-generate
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-sky-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity"
            >
              <span
                aria-hidden="true"
                className={`inline-block ${isSpinning ? "animate-spin" : ""}`}
              >
                🏒
              </span>
              <span>
                {mode === "matchup" ? "Spin 1v1 Matchup" : "Spin NHL Team"}
              </span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              data-nhl-copy
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              📋 Copy Results
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="accent-[var(--neon-cyan)]"
              />
              <span>
                No repeats ({remainingCount}/{pool.length} left)
              </span>
            </label>
            <button
              type="button"
              onClick={handleResetPool}
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-white underline"
            >
              Reset
            </button>
          </div>
        </div>

        {feedback && (
          <p
            role="status"
            data-nhl-feedback
            className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]"
          >
            {feedback}
          </p>
        )}

        {/* Result Display */}
        {mode === "matchup" && picked.length === 2 ? (
          <div
            className={`grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3 transition-opacity duration-150 ${
              isSpinning ? "opacity-75" : "opacity-100"
            }`}
            data-nhl-results
          >
            <NhlTeamCard team={picked[0]} badge="AWAY" spinning={isSpinning} />
            <div className="text-center">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-slate-900 text-sm font-black text-amber-300"
                style={{ fontFamily: "var(--font-display)" }}
              >
                VS
              </span>
            </div>
            <NhlTeamCard team={picked[1]} badge="HOME" spinning={isSpinning} />
          </div>
        ) : (
          <div
            className={`grid gap-3 transition-opacity duration-150 ${
              picked.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            } ${isSpinning ? "opacity-75" : "opacity-100"}`}
            data-nhl-results
          >
            {picked.map((team, idx) => (
              <NhlTeamCard
                key={`${team.id}-${idx}`}
                team={team}
                badge={mode === "playoff" ? `SEED #${idx + 1}` : undefined}
                spinning={isSpinning}
              />
            ))}
          </div>
        )}

        {/* Draw History */}
        {history.length > 0 && (
          <div className="pt-2 border-t border-white/10" data-nhl-history>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Recent Draws ({history.length})
              </h3>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-xs text-[var(--text-muted)] hover:text-white"
              >
                Clear history
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
              {history.slice(0, 6).map((entry) => (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--bg-secondary)] px-3 py-1.5"
                >
                  <span className="font-semibold text-[var(--text-primary)]">
                    {entry.mode === "matchup" && entry.teams.length === 2
                      ? `${entry.teams[0].shortName} @ ${entry.teams[1].shortName}`
                      : entry.teams.map((t) => t.name).join(", ")}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {entry.teams.map((t) => t.abbr).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function NhlTeamCard({
  team,
  badge,
  spinning,
}: {
  team: NhlTeam;
  badge?: string;
  spinning: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/15 bg-slate-900/90 p-4 sm:p-5 flex items-center gap-4 transition-transform duration-150 ${
        spinning ? "scale-[0.99]" : "scale-100"
      }`}
      style={{
        boxShadow: `inset 4px 0 0 ${team.primary}`,
      }}
    >
      <div
        className="shrink-0 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border-2 text-lg sm:text-xl font-black tracking-tight shadow-inner"
        style={{
          backgroundColor: team.primary,
          borderColor: team.secondary,
          color: team.text,
          fontFamily: "var(--font-display)",
        }}
      >
        {team.abbr}
      </div>
      <div className="min-w-0 flex-1">
        {badge && (
          <span className="inline-block mb-1 rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-300">
            {badge}
          </span>
        )}
        <p
          className="text-lg sm:text-xl font-extrabold text-white truncate"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {team.name}
        </p>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
          {team.city} · {team.conference} · {team.division}
        </p>
        <p className="text-[11px] text-[var(--text-muted)] mt-1">
          Est. {team.founded} · {team.stanleyCups}{" "}
          {team.stanleyCups === 1 ? "Stanley Cup" : "Stanley Cups"}
        </p>
      </div>
    </div>
  );
}
