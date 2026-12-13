"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  ALL_MLB_TEAMS,
  MLB_DIVISIONS,
  MLB_LEAGUES,
  type MlbDivision,
  type MlbLeague,
  type MlbTeam,
} from "@/data/mlbTeams";
import { track } from "@/lib/track";

type MlbMode = "draw" | "show" | "fantasy";

interface DrawHistoryEntry {
  id: number;
  mode: MlbMode;
  teams: MlbTeam[];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RandomMlbTeamGenerator() {
  const [league, setLeague] = useState<MlbLeague | "all">("all");
  const [division, setDivision] = useState<MlbDivision | "all">("all");
  const [mode, setMode] = useState<MlbMode>("draw");
  const [count, setCount] = useState<number>(1);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [picked, setPicked] = useState<MlbTeam[]>([ALL_MLB_TEAMS[2]]);
  const [usedIds, setUsedIds] = useState<string[]>([ALL_MLB_TEAMS[2].id]);
  const [history, setHistory] = useState<DrawHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const availableDivisions = useMemo(() => {
    if (league === "all") return MLB_DIVISIONS;
    return MLB_DIVISIONS.filter((d) => d.league === league);
  }, [league]);

  const pool = useMemo(() => {
    return ALL_MLB_TEAMS.filter((t) => {
      if (league !== "all" && t.league !== league) return false;
      if (division !== "all" && t.division !== division) return false;
      return true;
    });
  }, [league, division]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((t) => !usedSet.has(t.id)).length;
  }, [pool, usedIds]);

  const handleLeagueChange = useCallback((nextLeague: MlbLeague | "all") => {
    setLeague(nextLeague);
    setDivision("all");
  }, []);

  const handleDraw = useCallback(
    (overrideMode?: MlbMode, overrideCount?: number) => {
      const activeMode = overrideMode ?? mode;
      const drawCount =
        activeMode === "show"
          ? Math.min(2, pool.length)
          : Math.min(overrideCount ?? count, pool.length);

      if (pool.length === 0) return;

      let candidates = noRepeat ? pool.filter((t) => !usedIds.includes(t.id)) : pool;
      let nextUsed = noRepeat ? [...usedIds] : [];

      if (candidates.length < drawCount) {
        candidates = pool;
        nextUsed = [];
        if (noRepeat) showFeedback("All matching MLB teams drawn — reshuffled fresh pool!");
      }

      const drawn = shuffle(candidates).slice(0, drawCount);
      if (noRepeat) {
        nextUsed = [...nextUsed, ...drawn.map((t) => t.id)];
      }

      setPicked(drawn);
      setUsedIds(nextUsed);
      setHistory((prev) => [{ id: Date.now(), mode: activeMode, teams: drawn }, ...prev].slice(0, 15));
      track("generate_success", {
        tool_type: "random_mlb_team_generator",
        mode: activeMode,
        count: drawCount,
      });
    },
    [mode, count, pool, noRepeat, usedIds, showFeedback],
  );

  const handleCopy = useCallback(async () => {
    if (picked.length === 0) return;
    const text =
      mode === "show" && picked.length === 2
        ? `MLB The Show Matchup: ${picked[0].name} (${picked[0].abbr}) @ ${picked[1].name} (${picked[1].abbr})`
        : picked
            .map((t, idx) => `${idx + 1}. ${t.name} (${t.abbr}) — ${t.division}`)
            .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showFeedback("Copied MLB draw to clipboard!");
      track("copy_result", { tool_type: "random_mlb_team_generator" });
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
              { id: "draw", label: "⚾ Single / Multi Draw" },
              { id: "show", label: "🎮 MLB The Show Matchup" },
              { id: "fantasy", label: "🏆 Fantasy / Franchise Draft" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === "show") handleDraw("show", 2);
                else if (m.id === "fantasy") {
                  const nextCount = Math.max(4, count);
                  setCount(nextCount);
                  handleDraw("fantasy", nextCount);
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
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              League
            </label>
            <select
              value={league}
              onChange={(e) => handleLeagueChange(e.target.value as MlbLeague | "all")}
              aria-label="Filter by MLB league"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">Both Leagues (30)</option>
              {MLB_LEAGUES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} (15)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Division
            </label>
            <select
              value={division}
              onChange={(e) => setDivision(e.target.value as MlbDivision | "all")}
              aria-label="Filter by MLB division"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Divisions ({pool.length})</option>
              {availableDivisions.map((d) => (
                <option key={d.division} value={d.division}>
                  {d.division} (5)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Teams per draw
            </label>
            <select
              value={mode === "show" ? 2 : count}
              disabled={mode === "show"}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of MLB teams to draw"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white disabled:opacity-55 focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              {[1, 2, 3, 4, 5, 6, 8].map((n) => (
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
              className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-blue-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:opacity-95 transition-opacity"
            >
              {mode === "show" ? "🎲 Roll The Show Matchup" : "⚾ Generate MLB Team"}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/40"
            >
              📋 Copy Result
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
              <span>No repeats ({remainingCount}/{pool.length} left)</span>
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
          <p className="rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs font-semibold text-[var(--neon-cyan)]">
            {feedback}
          </p>
        )}

        {/* Result Display */}
        {mode === "show" && picked.length === 2 ? (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3" data-mlb-results>
            <MlbTeamCard team={picked[0]} badge="AWAY" />
            <div className="text-center">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-slate-900 text-sm font-black text-amber-300"
                style={{ fontFamily: "var(--font-display)" }}
              >
                @
              </span>
            </div>
            <MlbTeamCard team={picked[1]} badge="HOME" />
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              picked.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            }`}
            data-mlb-results
          >
            {picked.map((team, idx) => (
              <MlbTeamCard
                key={`${team.id}-${idx}`}
                team={team}
                badge={mode === "fantasy" ? `PICK #${idx + 1}` : undefined}
              />
            ))}
          </div>
        )}

        {/* Draw History */}
        {history.length > 0 && (
          <div className="pt-2 border-t border-white/10">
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
                    {entry.mode === "show" && entry.teams.length === 2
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

function MlbTeamCard({ team, badge }: { team: MlbTeam; badge?: string }) {
  return (
    <div
      className="rounded-2xl border border-white/15 bg-slate-900/90 p-4 sm:p-5 flex items-center gap-4"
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
          {team.leagueName} · {team.division}
        </p>
        <p className="text-[11px] text-[var(--text-muted)] mt-1">
          Est. {team.founded} · {team.worldSeries}{" "}
          {team.worldSeries === 1 ? "World Series title" : "World Series titles"}
        </p>
      </div>
    </div>
  );
}
