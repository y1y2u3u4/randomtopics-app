"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  ALL_NBA_TEAMS,
  NBA_CONFERENCES,
  NBA_DIVISIONS,
  type NbaConference,
  type NbaDivision,
  type NbaTeam,
} from "@/data/nbaTeams";
import { track } from "@/lib/track";

type NbaMode = "draw" | "matchup" | "fantasy";

interface DrawHistoryEntry {
  id: number;
  mode: NbaMode;
  teams: NbaTeam[];
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function RandomNbaTeamGenerator() {
  const [conference, setConference] = useState<NbaConference | "all">("all");
  const [division, setDivision] = useState<NbaDivision | "all">("all");
  const [mode, setMode] = useState<NbaMode>("draw");
  const [count, setCount] = useState<number>(1);
  const [noRepeat, setNoRepeat] = useState<boolean>(true);

  const [picked, setPicked] = useState<NbaTeam[]>([ALL_NBA_TEAMS[0]]);
  const [usedIds, setUsedIds] = useState<string[]>([ALL_NBA_TEAMS[0].id]);
  const [history, setHistory] = useState<DrawHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const availableDivisions = useMemo(() => {
    if (conference === "all") return NBA_DIVISIONS;
    return NBA_DIVISIONS.filter((d) => d.conference === conference);
  }, [conference]);

  const pool = useMemo(() => {
    return ALL_NBA_TEAMS.filter((t) => {
      if (conference !== "all" && t.conference !== conference) return false;
      if (division !== "all" && t.division !== division) return false;
      return true;
    });
  }, [conference, division]);

  const remainingCount = useMemo(() => {
    const usedSet = new Set(usedIds);
    return pool.filter((t) => !usedSet.has(t.id)).length;
  }, [pool, usedIds]);

  const handleConferenceChange = useCallback((nextConf: NbaConference | "all") => {
    setConference(nextConf);
    setDivision("all");
  }, []);

  const handleDraw = useCallback(
    (overrideMode?: NbaMode, overrideCount?: number) => {
      const activeMode = overrideMode ?? mode;
      const drawCount =
        activeMode === "matchup"
          ? Math.min(2, pool.length)
          : Math.min(overrideCount ?? count, pool.length);

      if (pool.length === 0) return;

      let candidates = noRepeat ? pool.filter((t) => !usedIds.includes(t.id)) : pool;
      let nextUsed = noRepeat ? [...usedIds] : [];

      if (candidates.length < drawCount) {
        candidates = pool;
        nextUsed = [];
        if (noRepeat) showFeedback("All matching NBA teams drawn — reshuffled fresh pool!");
      }

      const drawn = shuffle(candidates).slice(0, drawCount);
      if (noRepeat) {
        nextUsed = [...nextUsed, ...drawn.map((t) => t.id)];
      }

      setPicked(drawn);
      setUsedIds(nextUsed);
      setHistory((prev) => [{ id: Date.now(), mode: activeMode, teams: drawn }, ...prev].slice(0, 15));
      track("generate_success", {
        tool_type: "random_nba_team_generator",
        mode: activeMode,
        count: drawCount,
      });
    },
    [mode, count, pool, noRepeat, usedIds, showFeedback],
  );

  const handleCopy = useCallback(async () => {
    if (picked.length === 0) return;
    const text =
      mode === "matchup" && picked.length === 2
        ? `NBA 2K Matchup: ${picked[0].name} (${picked[0].abbr}) vs ${picked[1].name} (${picked[1].abbr})`
        : picked
            .map((t, idx) => `${idx + 1}. ${t.name} (${t.abbr}) — ${t.conference} · ${t.division}`)
            .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      showFeedback("Copied NBA draw to clipboard!");
      track("copy_result", { tool_type: "random_nba_team_generator" });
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
              { id: "draw", label: "🏀 Single / Multi Draw" },
              { id: "matchup", label: "🎮 NBA 2K Matchup (1v1)" },
              { id: "fantasy", label: "🏆 Fantasy / Party Order" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                if (m.id === "matchup") handleDraw("matchup", 2);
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
              Conference
            </label>
            <select
              value={conference}
              onChange={(e) => handleConferenceChange(e.target.value as NbaConference | "all")}
              aria-label="Filter by NBA conference"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Conferences (30)</option>
              {NBA_CONFERENCES.map((c) => (
                <option key={c} value={c}>
                  {c} Conference (15)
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
              onChange={(e) => setDivision(e.target.value as NbaDivision | "all")}
              aria-label="Filter by NBA division"
              className="w-full rounded-xl border border-white/15 bg-slate-950/80 px-3 py-2 text-sm text-white focus:border-[var(--neon-cyan)] focus:outline-none"
            >
              <option value="all">All Divisions ({pool.length})</option>
              {availableDivisions.map((d) => (
                <option key={d.division} value={d.division}>
                  {d.division} ({d.conference})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Teams per draw
            </label>
            <select
              value={mode === "matchup" ? 2 : count}
              disabled={mode === "matchup"}
              onChange={(e) => setCount(Number(e.target.value))}
              aria-label="Number of NBA teams to draw"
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
              {mode === "matchup" ? "🎲 Roll 2K Matchup" : "🏀 Generate NBA Team"}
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
        {mode === "matchup" && picked.length === 2 ? (
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3" data-nba-results>
            <TeamCard team={picked[0]} badge="AWAY" />
            <div className="text-center">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-slate-900 text-sm font-black text-amber-300"
                style={{ fontFamily: "var(--font-display)" }}
              >
                VS
              </span>
            </div>
            <TeamCard team={picked[1]} badge="HOME" />
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              picked.length === 1 ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
            }`}
            data-nba-results
          >
            {picked.map((team, idx) => (
              <TeamCard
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
                    {entry.mode === "matchup" && entry.teams.length === 2
                      ? `${entry.teams[0].shortName} vs ${entry.teams[1].shortName}`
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

function TeamCard({ team, badge }: { team: NbaTeam; badge?: string }) {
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
          {team.conference} Conference · {team.division} Division
        </p>
        <p className="text-[11px] text-[var(--text-muted)] mt-1">
          Est. {team.founded} · {team.championships}{" "}
          {team.championships === 1 ? "NBA title" : "NBA titles"}
        </p>
      </div>
    </div>
  );
}
