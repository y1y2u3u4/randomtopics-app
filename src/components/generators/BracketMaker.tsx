"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, fromBase64Url, newSeed, parseNames, shuffle, toBase64Url } from "@/lib/randomGenerators";
import {
  bracketSizeFor,
  buildCupDraw,
  buildSlots,
  CFP_BRACKET_BOARD_KEY,
  CFP_TEAM_COUNT,
  CFP_TOTAL_GAMES,
  cfpTeamLabel,
  chooseCfpWinner,
  countCustomCfpNames,
  CUP_DRAW_BOARD_KEY,
  defaultCfpSeedLabel,
  deserializeCfpBracket,
  deserializeCupDraw,
  emptyCfpNames,
  emptyCfpPicks,
  formatCfpBracketText,
  formatCupDrawText,
  losersRoundName,
  resolveBracket,
  resolveCfpBracket,
  resolveDoubleElimination,
  roundCount,
  roundName,
  serializeCfpBracket,
  serializeCupDraw,
  type BracketFormat,
  type CfpGameId,
  type CfpMatch,
  type CfpPicks,
  type CupDrawResult,
} from "@/lib/bracket";

type MakerMode = "bracket" | "cup-draw" | "cfp-12";
interface Shared { t: string; n: string[]; s: number[]; p: number[][]; f?: "de"; lp?: number[][]; gf?: number; gfr?: number }

const SAMPLES: Record<string, { title: string; names: string[] }> = {
  snacks: { title: "Best Snack", names: ["Popcorn", "Pizza rolls", "Nachos", "Pretzels", "Chips & salsa", "Cookies", "Fries", "Gummy bears"] },
  movies: { title: "Best Pixar Movie", names: ["Toy Story", "Finding Nemo", "Up", "WALL·E", "Inside Out", "Coco", "Ratatouille", "The Incredibles"] },
  players: { title: "Ping Pong Tournament", names: ["Ava", "Ben", "Chloe", "Diego", "Emma", "Finn", "Grace", "Hiro", "Isla", "Jonah"] },
};

const CUP_SAMPLES: Record<string, { title: string; names: string[] }> = {
  six: { title: "6-Team Cup Round 1", names: ["Northside FC", "Harbor United", "Oakwood City", "Riverdale Athletic", "Redbridge Rovers", "Hilltop Wanderers"] },
  seven: { title: "7-Team Cup Round 1", names: ["Northside FC", "Harbor United", "Oakwood City", "Riverdale Athletic", "Redbridge Rovers", "Hilltop Wanderers", "Westgate Albion"] },
  ten: { title: "10-Player Knockout Round", names: ["Ava", "Ben", "Chloe", "Diego", "Emma", "Finn", "Grace", "Hiro", "Isla", "Jonah"] },
};

export default function BracketMaker() {
  const [mode, setMode] = useState<MakerMode>("bracket");
  const [bracketFormat, setBracketFormat] = useState<BracketFormat>("single");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [randomSeed, setRandomSeed] = useState(true);
  const [names, setNames] = useState<string[]>([]);
  const [slots, setSlots] = useState<number[]>([]);
  const [picks, setPicks] = useState<number[][]>([]);
  const [lPicks, setLPicks] = useState<number[][]>([]);
  const [gfPick, setGfPick] = useState<number>(-1);
  const [gfResetPick, setGfResetPick] = useState<number>(-1);
  const [cupNames, setCupNames] = useState<string[]>([]);
  const [cupDraw, setCupDraw] = useState<CupDrawResult | null>(null);
  const [cfpTitle, setCfpTitle] = useState("");
  const [cfpNames, setCfpNames] = useState<string[]>(() => emptyCfpNames());
  const [cfpPicks, setCfpPicks] = useState<CfpPicks>(() => emptyCfpPicks());
  const [flash, setFlash] = useState("");

  const typed = useMemo(() => parseNames(text).slice(0, 64), [text]);

  useEffect(() => {
    let live = true;
    void Promise.resolve().then(() => {
      if (!live) return;
      const d = new URLSearchParams(window.location.search).get("d");
      const raw = d ? fromBase64Url(d) : null;
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as unknown;
        const restoredCfp = deserializeCfpBracket(parsed);
        if (restoredCfp) {
          setMode("cfp-12");
          setCfpTitle(restoredCfp.title);
          setCfpNames(restoredCfp.names);
          setCfpPicks(restoredCfp.picks);
          const restoredResolved = resolveCfpBracket(restoredCfp.picks);
          track("cfp_bracket_share_open", {
            tool_type: "bracket_maker",
            mode: "cfp_12",
            board_key: CFP_BRACKET_BOARD_KEY,
            picked_games: restoredResolved.pickedCount,
            is_complete: restoredResolved.isComplete,
            custom_team_count: countCustomCfpNames(restoredCfp.names),
            locale: "en",
          });
          return;
        }
        const restoredCup = deserializeCupDraw(parsed);
        if (restoredCup) {
          setMode("cup-draw");
          setTitle(restoredCup.title);
          setText(restoredCup.names.join("\n"));
          setCupNames(restoredCup.names);
          setCupDraw(restoredCup.draw);
          return;
        }
        const s = parsed as Shared;
        if (!Array.isArray(s.n) || !Array.isArray(s.s)) return;
        const n = s.n.slice(0, 64).map(String);
        const size = s.s.length;
        if (![4, 8, 16, 32, 64].includes(size)) return;
        setMode("bracket");
        setBracketFormat(s.f === "de" ? "double" : "single");
        setTitle(String(s.t ?? "").slice(0, 80));
        setText(n.join("\n"));
        setNames(n);
        setSlots(s.s.map((i) => (Number.isInteger(i) && i >= 0 && i < n.length ? i : -1)));
        setPicks(Array.isArray(s.p) ? s.p.map((row) => (Array.isArray(row) ? row.map((v) => Number(v)) : [])) : []);
        setLPicks(Array.isArray(s.lp) ? s.lp.map((row) => (Array.isArray(row) ? row.map((v) => Number(v)) : [])) : []);
        setGfPick(Number.isInteger(s.gf) ? Number(s.gf) : -1);
        setGfResetPick(Number.isInteger(s.gfr) ? Number(s.gfr) : -1);
      } catch {
        /* ignore malformed links */
      }
    });
    return () => {
      live = false;
    };
  }, []);

  const rounds = useMemo(() => (slots.length ? resolveBracket(slots, picks) : []), [slots, picks]);
  const de = useMemo(
    () => (slots.length && bracketFormat === "double" ? resolveDoubleElimination(slots, picks, lPicks, gfPick, gfResetPick) : null),
    [slots, bracketFormat, picks, lPicks, gfPick, gfResetPick],
  );
  const total = slots.length ? roundCount(slots.length) : 0;
  const champion = bracketFormat === "double" && de ? de.champion : rounds.length ? rounds[rounds.length - 1][0].winner : -1;
  const cfpResolved = useMemo(() => resolveCfpBracket(cfpPicks), [cfpPicks]);

  const share = useCallback(
    (
      n: string[],
      s: number[],
      p: number[][],
      t: string,
      fmt: BracketFormat = bracketFormat,
      lp: number[][] = lPicks,
      gf: number = gfPick,
      gfr: number = gfResetPick,
    ) => {
      const payload: Shared = fmt === "double"
        ? { t, n, s, p, f: "de", lp, gf, gfr }
        : { t, n, s, p };
      const encoded = toBase64Url(JSON.stringify(payload));
      const qs = encoded.length < 6000 ? `?d=${encoded}` : "";
      window.history.replaceState(null, "", `${window.location.pathname}${qs}${window.location.hash}`);
    },
    [bracketFormat, lPicks, gfPick, gfResetPick],
  );

  const shareCup = useCallback((n: string[], draw: CupDrawResult, t: string) => {
    const encoded = toBase64Url(JSON.stringify(serializeCupDraw(t, n, draw)));
    const qs = encoded.length < 6000 ? `?d=${encoded}` : "";
    window.history.replaceState(null, "", `${window.location.pathname}${qs}${window.location.hash}`);
  }, []);

  const shareCfp = useCallback((n: string[], p: CfpPicks, t: string): string => {
    const encoded = toBase64Url(JSON.stringify(serializeCfpBracket(t, n, p)));
    const qs = encoded.length < 6000 ? `?d=${encoded}` : "";
    const nextPath = `${window.location.pathname}${qs}${window.location.hash}`;
    window.history.replaceState(null, "", nextPath);
    return `${window.location.origin}${nextPath}`;
  }, []);

  const selectMode = (nextMode: MakerMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === "cfp-12") {
      shareCfp(cfpNames, cfpPicks, cfpTitle);
      track("cfp_bracket_select", {
        tool_type: "bracket_maker",
        mode: "cfp_12",
        entry_point: "mode_tab",
        board_key: CFP_BRACKET_BOARD_KEY,
        locale: "en",
      });
    } else if (nextMode === "bracket") {
      if (slots.length) share(names, slots, picks, title);
      else window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    } else if (nextMode === "cup-draw") {
      if (cupDraw) shareCup(cupNames, cupDraw, title);
      else window.history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
    }
  };

  const updateCfpTitle = (nextTitle: string) => {
    setCfpTitle(nextTitle);
    shareCfp(cfpNames, cfpPicks, nextTitle);
  };

  const updateCfpName = (index: number, value: string) => {
    const nextNames = cfpNames.slice();
    nextNames[index] = value.slice(0, 60);
    setCfpNames(nextNames);
    shareCfp(nextNames, cfpPicks, cfpTitle);
  };

  const pasteCfpNames = (startIndex: number, raw: string) => {
    const lines = raw
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*•])\s+/, "").trim())
      .filter(Boolean);
    if (lines.length < 2) return false;
    const nextNames = cfpNames.slice();
    for (let i = 0; i < lines.length && startIndex + i < CFP_TEAM_COUNT; i += 1) {
      nextNames[startIndex + i] = lines[i].slice(0, 60);
    }
    setCfpNames(nextNames);
    shareCfp(nextNames, cfpPicks, cfpTitle);
    return true;
  };

  const chooseCfp = (gameId: CfpGameId, winnerSeed: number) => {
    const nextPicks = chooseCfpWinner(cfpPicks, gameId, winnerSeed);
    if (nextPicks === cfpPicks) return;
    const nextResolved = resolveCfpBracket(nextPicks);
    setCfpPicks(nextPicks);
    shareCfp(cfpNames, nextPicks, cfpTitle);
    if (!cfpResolved.isComplete && nextResolved.isComplete && nextResolved.champion !== null) {
      track("cfp_bracket_complete", {
        tool_type: "bracket_maker",
        mode: "cfp_12",
        board_key: CFP_BRACKET_BOARD_KEY,
        picked_games: CFP_TOTAL_GAMES,
        champion_seed: nextResolved.champion,
        custom_team_count: countCustomCfpNames(cfpNames),
        locale: "en",
      });
    }
  };

  const resetCfpPicks = () => {
    const cleared = emptyCfpPicks();
    setCfpPicks(cleared);
    shareCfp(cfpNames, cleared, cfpTitle);
    track("cfp_bracket_select", {
      tool_type: "bracket_maker",
      mode: "cfp_12",
      entry_point: "reset_picks",
      board_key: CFP_BRACKET_BOARD_KEY,
      locale: "en",
    });
  };

  const clearCfpNames = () => {
    const cleared = emptyCfpNames();
    setCfpNames(cleared);
    shareCfp(cleared, cfpPicks, cfpTitle);
  };

  const build = (list = typed, t = title, shuffleIt = randomSeed, fmt = bracketFormat) => {
    if (list.length < 2) return;
    const order = list.map((_, i) => i);
    const seeded = shuffleIt ? shuffle(order, createRng(newSeed())) : order;
    const s = buildSlots(seeded, bracketSizeFor(list.length));
    setNames(list);
    setSlots(s);
    setPicks([]);
    setLPicks([]);
    setGfPick(-1);
    setGfResetPick(-1);
    share(list, s, [], t, fmt, [], -1, -1);
    track("generate_success", { tool_type: "bracket_maker", result_count: s.length, requested_count: list.length, locale: "en" });
    window.setTimeout(() => document.getElementById("bracket-board")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
  };

  const selectBracketFormat = (nextFmt: BracketFormat) => {
    if (nextFmt === bracketFormat) return;
    setBracketFormat(nextFmt);
    if (slots.length) {
      share(names, slots, picks, title, nextFmt, lPicks, gfPick, gfResetPick);
    }
    track("tool_use", { tool_type: "bracket_maker", action: `format_${nextFmt}`, locale: "en" });
  };

  const drawCupRound = (list = typed, t = title, shuffleIt = randomSeed) => {
    if (list.length < 2) return;
    const order = list.map((_, i) => i);
    const seeded = shuffleIt ? shuffle(order, createRng(newSeed())) : order;
    const draw = buildCupDraw(seeded);
    setCupNames(list);
    setCupDraw(draw);
    shareCup(list, draw, t);
    track("cup_draw_generate", {
      tool_type: "bracket_maker",
      mode: "cup_draw",
      board_key: CUP_DRAW_BOARD_KEY,
      result_count: draw.ties.length,
      requested_count: list.length,
      has_bye: draw.bye !== null,
      locale: "en",
    });
    window.setTimeout(() => document.getElementById("bracket-board")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
  };

  const loadSample = (id: string) => {
    const sample = SAMPLES[id];
    setTitle(sample.title);
    setText(sample.names.join("\n"));
    build(sample.names, sample.title, true);
  };

  const loadCupSample = (id: string) => {
    const sample = CUP_SAMPLES[id];
    setTitle(sample.title);
    setText(sample.names.join("\n"));
    drawCupRound(sample.names, sample.title, true);
  };

  const choose = (r: number, m: number, who: number) => {
    if (who < 0) return;
    const next = picks.map((row) => row.slice());
    while (next.length <= r) next.push([]);
    next[r][m] = next[r][m] === who ? -1 : who;
    setPicks(next);
    share(names, slots, next, title, bracketFormat, lPicks, gfPick, gfResetPick);
    if (bracketFormat === "single" && r === total - 1 && next[r][m] >= 0) {
      track("tool_use", { tool_type: "bracket_maker", action: "champion", locale: "en" });
    }
  };

  const chooseLoser = (lr: number, m: number, who: number) => {
    if (who < 0) return;
    const next = lPicks.map((row) => row.slice());
    while (next.length <= lr) next.push([]);
    next[lr][m] = next[lr][m] === who ? -1 : who;
    setLPicks(next);
    share(names, slots, picks, title, bracketFormat, next, gfPick, gfResetPick);
  };

  const chooseGrandFinal = (who: number) => {
    if (who < 0) return;
    const next = gfPick === who ? -1 : who;
    setGfPick(next);
    setGfResetPick(-1);
    share(names, slots, picks, title, bracketFormat, lPicks, next, -1);
    if (next >= 0) track("tool_use", { tool_type: "bracket_maker", action: "champion", locale: "en" });
  };

  const chooseGrandFinalReset = (who: number) => {
    if (who < 0) return;
    const next = gfResetPick === who ? -1 : who;
    setGfResetPick(next);
    share(names, slots, picks, title, bracketFormat, lPicks, gfPick, next);
    if (next >= 0) track("tool_use", { tool_type: "bracket_maker", action: "champion", locale: "en" });
  };

  const label = (i: number) => (i >= 0 ? names[i] : "");
  const asText = () => {
    if (bracketFormat === "double" && de) {
      const lines = [`${title || "Bracket"} (Double Elimination)`];
      lines.push("", "=== WINNERS BRACKET ===");
      de.winners.forEach((matches, r) => {
        lines.push("", roundName(r, total));
        matches.forEach((mt) => {
          const a = mt.a >= 0 ? label(mt.a) : mt.aBye ? "BYE" : "TBD";
          const b = mt.b >= 0 ? label(mt.b) : mt.bBye ? "BYE" : "TBD";
          lines.push(`${a} vs ${b}${mt.winner >= 0 ? ` → ${label(mt.winner)}` : ""}`);
        });
      });
      if (de.losers.length > 0) {
        lines.push("", "=== LOSERS BRACKET ===");
        de.losers.forEach((matches, lr) => {
          lines.push("", losersRoundName(lr, de.losers.length));
          matches.forEach((mt) => {
            const a = mt.a >= 0 ? label(mt.a) : mt.aBye ? "BYE" : "TBD";
            const b = mt.b >= 0 ? label(mt.b) : mt.bBye ? "BYE" : "TBD";
            lines.push(`${a} vs ${b}${mt.winner >= 0 ? ` → ${label(mt.winner)}` : ""}`);
          });
        });
      }
      lines.push("", "=== GRAND FINAL ===");
      const gfa = de.grandFinal.a >= 0 ? label(de.grandFinal.a) : "TBD";
      const gfb = de.grandFinal.b >= 0 ? label(de.grandFinal.b) : "TBD";
      lines.push(`${gfa} vs ${gfb}${de.grandFinal.winner >= 0 ? ` → ${label(de.grandFinal.winner)}` : ""}`);
      if (de.grandFinalReset) {
        const ra = de.grandFinalReset.a >= 0 ? label(de.grandFinalReset.a) : "TBD";
        const rb = de.grandFinalReset.b >= 0 ? label(de.grandFinalReset.b) : "TBD";
        lines.push(`Reset: ${ra} vs ${rb}${de.grandFinalReset.winner >= 0 ? ` → ${label(de.grandFinalReset.winner)}` : ""}`);
      }
      if (de.champion >= 0) lines.push("", `Champion: ${label(de.champion)}`);
      return lines.join("\n");
    }
    const lines = [title || "Bracket"];
    rounds.forEach((matches, r) => {
      lines.push("", roundName(r, total));
      matches.forEach((mt) => {
        const a = mt.a >= 0 ? label(mt.a) : "BYE";
        const b = mt.b >= 0 ? label(mt.b) : "BYE";
        lines.push(`${a} vs ${b}${mt.winner >= 0 ? ` → ${label(mt.winner)}` : ""}`);
      });
    });
    if (champion >= 0) lines.push("", `Champion: ${label(champion)}`);
    return lines.join("\n");
  };

  const flashFor = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1500);
  };

  const ghost = "px-4 py-2 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors";
  const chip = "text-sm px-3.5 py-1.5 rounded-lg border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 transition-all";
  const size = bracketSizeFor(Math.max(typed.length, 2));
  const byes = typed.length >= 2 ? size - typed.length : 0;
  const cupMatchCount = Math.floor(typed.length / 2);
  const cupHasBye = typed.length >= 2 && typed.length % 2 === 1;
  const cupAsText = () => (cupDraw ? formatCupDrawText(title, cupNames, cupDraw) : "");
  const cfpAsText = () => formatCfpBracketText(cfpTitle, cfpNames, cfpPicks);
  const cfpCustomCount = countCustomCfpNames(cfpNames);

  const renderCfpMatch = (match: CfpMatch) => {
    const slotsPair: [number | null, number | null] = [match.a, match.b];
    return (
      <div
        key={match.id}
        data-testid={`cfp-game-${match.id}`}
        className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-400 print:bg-white print:break-inside-avoid"
      >
        {slotsPair.map((seed, side) => {
          const playable = seed !== null && match.a !== null && match.b !== null;
          const won = seed !== null && match.winner === seed;
          const lost = seed !== null && match.winner !== null && match.winner !== seed;
          const teamText = seed !== null ? cfpTeamLabel(cfpNames, seed) : null;
          const placeholder = side === 0 ? match.aPlaceholder : match.bPlaceholder;
          return (
            <button
              key={side}
              type="button"
              disabled={!playable}
              aria-pressed={won}
              data-testid={`cfp-slot-${match.id}-${side}`}
              onClick={() => { if (seed !== null) chooseCfp(match.id, seed); }}
              className={`flex items-center gap-2 w-full text-left px-3 py-2 text-sm print:px-2 print:py-1.5 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold bg-[var(--neon-cyan)]/10 print:bg-neutral-100 print:text-black print:font-bold" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} ${playable ? "hover:bg-white/5 cursor-pointer" : "cursor-default"}`}
              title={seed !== null ? `#${seed} ${teamText}` : placeholder}
            >
              {seed !== null ? (
                <>
                  <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded shrink-0 ${won ? "bg-[var(--neon-cyan)]/20 text-[var(--neon-cyan)] print:bg-neutral-200 print:text-black" : "bg-white/10 text-[var(--text-secondary)] print:bg-neutral-100 print:text-neutral-700"}`}>
                    #{seed}
                  </span>
                  <span className="truncate flex-1">{teamText}</span>
                  {side === 0 && match.aIsBye && (
                    <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)] font-semibold shrink-0 print:bg-neutral-100 print:text-neutral-800 print:border print:border-neutral-400">
                      Bye
                    </span>
                  )}
                  {won && <span className="text-xs shrink-0" aria-hidden="true">✓</span>}
                </>
              ) : (
                <span className="text-xs text-[var(--text-muted)] italic truncate print:text-neutral-500">
                  {placeholder ?? "TBD"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <section id="tool" className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 print:border-0 print:bg-white print:p-0 print:shadow-none">
        <div className="flex flex-wrap items-center gap-2 mb-5 pb-4 border-b border-white/10 print:hidden" role="tablist" aria-label="Bracket Maker mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "bracket"}
            onClick={() => selectMode("bracket")}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${mode === "bracket" ? "bg-[var(--neon-cyan)] text-black border-[var(--neon-cyan)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`}
          >
            Tournament Bracket
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "cup-draw"}
            onClick={() => selectMode("cup-draw")}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${mode === "cup-draw" ? "bg-[var(--neon-cyan)] text-black border-[var(--neon-cyan)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`}
          >
            Single-Round Cup Draw
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "cfp-12"}
            onClick={() => selectMode("cfp-12")}
            className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${mode === "cfp-12" ? "bg-[var(--neon-cyan)] text-black border-[var(--neon-cyan)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`}
          >
            12-Team CFP Seeded Bracket
          </button>
          <span className="text-xs text-[var(--text-muted)] w-full sm:w-auto sm:ml-auto">
            {mode === "cup-draw"
              ? "Draw this round only: random Home vs Away pairs + 1 Bye if odd."
              : mode === "cfp-12"
                ? "Official 12-team CFP format: Seeds 1–4 get byes, 11 games, fixed bracket (no reseeding)."
                : bracketFormat === "double"
                  ? "Double elimination: Winners & Losers brackets + Grand Final (lose twice to be out)."
                  : "Single elimination tree with automatic byes and clickable winners."}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr] print:block">
          <div className="print:hidden" data-bracket-controls>
            {mode === "cfp-12" ? (
              <div>
                <label htmlFor="cfp-bracket-title" className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  CFP bracket title
                </label>
                <input
                  id="cfp-bracket-title"
                  value={cfpTitle}
                  maxLength={80}
                  onChange={(e) => updateCfpTitle(e.target.value)}
                  placeholder="e.g. 12-Team CFP Bracket"
                  className="mt-2 mb-4 w-full rounded-xl bg-[var(--bg-secondary)] border border-white/10 p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]/60"
                />
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    Teams by seed (1–12)
                  </p>
                  <span className="text-[11px] text-[var(--text-muted)]">Seeds 1–4: Bye</span>
                </div>
                <div className="space-y-2" data-testid="cfp-seed-inputs">
                  {Array.from({ length: CFP_TEAM_COUNT }, (_, idx) => {
                    const seed = idx + 1;
                    return (
                      <div key={seed} className="flex items-center gap-2">
                        <label
                          htmlFor={`cfp-seed-${seed}`}
                          className="w-7 text-right font-mono text-xs text-[var(--text-muted)] shrink-0"
                        >
                          #{seed}
                        </label>
                        <input
                          id={`cfp-seed-${seed}`}
                          value={cfpNames[idx]}
                          maxLength={60}
                          aria-label={defaultCfpSeedLabel(seed)}
                          placeholder={defaultCfpSeedLabel(seed)}
                          onChange={(e) => updateCfpName(idx, e.target.value)}
                          onPaste={(e) => {
                            const raw = e.clipboardData.getData("text");
                            if (raw.includes("\n") && pasteCfpNames(idx, raw)) {
                              e.preventDefault();
                            }
                          }}
                          className="min-w-0 flex-1 rounded-xl bg-[var(--bg-secondary)] border border-white/10 px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]/60"
                        />
                        {seed <= 4 && (
                          <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)] font-semibold shrink-0">
                            Bye
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-2.5">
                  Enter teams in seed order (or paste 12 lines into Seed 1). Blank slots show Seed 1–12.
                </p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    type="button"
                    onClick={resetCfpPicks}
                    disabled={cfpResolved.pickedCount === 0}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm font-medium border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 disabled:opacity-40 transition-colors"
                  >
                    Reset picks
                  </button>
                  <button
                    type="button"
                    onClick={clearCfpNames}
                    disabled={cfpCustomCount === 0}
                    className="flex-1 rounded-xl px-4 py-2.5 text-sm font-medium border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 disabled:opacity-40 transition-colors"
                  >
                    Clear names
                  </button>
                </div>
              </div>
            ) : (
              <>
                {mode === "bracket" && (
                  <div className="mb-4">
                    <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Elimination format</p>
                    <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--bg-secondary)] p-1 border border-white/10" role="group" aria-label="Elimination format">
                      <button
                        type="button"
                        aria-pressed={bracketFormat === "single"}
                        data-testid="format-single"
                        onClick={() => selectBracketFormat("single")}
                        className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${bracketFormat === "single" ? "bg-[var(--neon-cyan)] text-black" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                      >
                        Single Elimination
                      </button>
                      <button
                        type="button"
                        aria-pressed={bracketFormat === "double"}
                        data-testid="format-double"
                        onClick={() => selectBracketFormat("double")}
                        className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${bracketFormat === "double" ? "bg-[var(--neon-cyan)] text-black" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"}`}
                      >
                        Double Elimination
                      </button>
                    </div>
                  </div>
                )}
                {mode === "bracket" ? (
                  <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Sample brackets">
                    <button type="button" className={chip} onClick={() => loadSample("snacks")}>🍿 Best snack</button>
                    <button type="button" className={chip} onClick={() => loadSample("movies")}>🎬 Best movie</button>
                    <button type="button" className={chip} onClick={() => loadSample("players")}>🏓 10 players</button>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 mb-3" role="group" aria-label="Sample cup draws">
                    <button type="button" className={chip} onClick={() => loadCupSample("six")}>⚽ 6 teams</button>
                    <button type="button" className={chip} onClick={() => loadCupSample("seven")}>🏆 7 teams (1 bye)</button>
                    <button type="button" className={chip} onClick={() => loadCupSample("ten")}>🏓 10 players</button>
                  </div>
                )}
                <label htmlFor="bracket-title" className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                  {mode === "cup-draw" ? "Cup round title" : "Bracket title"}
                </label>
                <input
                  id="bracket-title"
                  value={title}
                  maxLength={80}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={mode === "cup-draw" ? "e.g. Saturday Cup Round 1" : "e.g. Office Ping Pong Cup"}
                  className="mt-2 mb-4 w-full rounded-xl bg-[var(--bg-secondary)] border border-white/10 p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]/60"
                />
                <label htmlFor="bracket-names" className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Teams, players or options — one per line</label>
                <textarea
                  id="bracket-names"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={"Lions\nTigers\nBears\nWolves\nEagles\nSharks"}
                  rows={9}
                  className="mt-2 w-full rounded-xl bg-[var(--bg-secondary)] border border-white/10 p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]/60"
                />
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {typed.length} entr{typed.length === 1 ? "y" : "ies"}
                  {mode === "bracket" && typed.length >= 2 && <> · {size}-slot bracket{byes > 0 && <>, {byes} bye{byes === 1 ? "" : "s"}</>}</>}
                  {mode === "cup-draw" && typed.length >= 2 && (
                    <> · {cupMatchCount} match{cupMatchCount === 1 ? "" : "es"}{cupHasBye ? ", 1 bye" : ", no bye"}</>
                  )}
                  {typed.length >= 64 && <> · max 64</>}
                </p>
                <label className="flex items-center gap-2 mt-3 text-sm text-[var(--text-secondary)]">
                  <input type="checkbox" checked={randomSeed} onChange={(e) => setRandomSeed(e.target.checked)} />
                  {mode === "cup-draw" ? "Random draw order (off = keep my order)" : "Random seeding (off = keep my order)"}
                </label>
                <button
                  type="button"
                  onClick={() => (mode === "cup-draw" ? drawCupRound() : build())}
                  disabled={typed.length < 2}
                  className="mt-4 w-full rounded-xl px-5 py-3 font-semibold text-black bg-[var(--neon-cyan)] disabled:opacity-40"
                >
                  {mode === "cup-draw"
                    ? cupDraw ? "Redraw this round" : "Draw this round"
                    : slots.length ? "Make a new bracket" : "Make bracket"}
                </button>
                {typed.length < 2 && <p className="text-xs text-[var(--text-muted)] mt-2">Add at least two entries, or tap a sample above.</p>}
              </>
            )}
          </div>

          <div id="bracket-board" className="min-w-0" data-bracket-print>
            {mode === "cfp-12" ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 className="text-lg font-bold text-[var(--text-primary)] print:text-black">
                      {cfpTitle.trim() || "12-Team CFP Seeded Bracket"}
                    </h2>
                    <span
                      data-testid="cfp-progress"
                      className={`text-xs px-2.5 py-0.5 rounded-full border ${cfpResolved.isComplete ? "border-[var(--neon-green)]/50 bg-[var(--neon-green)]/10 text-[var(--neon-green)] print:border-neutral-600 print:bg-neutral-100 print:text-black" : "border-white/10 text-[var(--text-muted)] print:border-neutral-400 print:text-neutral-700"}`}
                    >
                      {cfpResolved.pickedCount}/{CFP_TOTAL_GAMES} games{cfpResolved.isComplete ? " ✓" : ""}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <button
                      type="button"
                      className={ghost}
                      onClick={async () => {
                        if (await copyText(cfpAsText())) {
                          flashFor("cfp-copy");
                          track("cfp_bracket_copy", {
                            tool_type: "bracket_maker",
                            mode: "cfp_12",
                            share_method: "text",
                            board_key: CFP_BRACKET_BOARD_KEY,
                            locale: "en",
                          });
                        }
                      }}
                    >
                      {flash === "cfp-copy" ? "Copied ✓" : "Copy as text"}
                    </button>
                    <button
                      type="button"
                      className={ghost}
                      onClick={async () => {
                        const shareUrl = shareCfp(cfpNames, cfpPicks, cfpTitle);
                        if (await copyText(shareUrl)) {
                          flashFor("cfp-link");
                          track("cfp_bracket_copy", {
                            tool_type: "bracket_maker",
                            mode: "cfp_12",
                            share_method: "link",
                            board_key: CFP_BRACKET_BOARD_KEY,
                            locale: "en",
                          });
                        }
                      }}
                    >
                      {flash === "cfp-link" ? "Link copied ✓" : "Copy share link"}
                    </button>
                    <button
                      type="button"
                      className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10 transition-colors"
                      onClick={() => window.print()}
                    >
                      Print / Save PDF
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] mb-3 print:text-neutral-700">
                  Fixed 11-game CFP bracket (no reseeding): Seeds 1–4 get First-Round Byes and face fixed winners in the Quarterfinals.
                </p>
                {cfpResolved.champion !== null && (
                  <p
                    data-testid="cfp-champion"
                    className="mb-3 rounded-xl border border-[var(--neon-yellow)]/40 bg-[rgba(255,230,0,0.06)] px-4 py-3 text-[var(--text-primary)] print:border-neutral-500 print:bg-neutral-100 print:text-black"
                  >
                    🏆 Champion: <strong>#{cfpResolved.champion} {cfpTeamLabel(cfpNames, cfpResolved.champion)}</strong>
                  </p>
                )}
                <div className="overflow-x-auto pb-2 print:overflow-visible" data-testid="cfp-bracket-board">
                  <div className="flex gap-4 min-w-max print:grid print:grid-cols-4 print:gap-2 print:min-w-0 print:w-full">
                    <div className="flex flex-col w-48 print:w-auto">
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-0.5 print:text-black print:font-semibold">First Round</p>
                      <p className="text-[11px] text-[var(--text-muted)] mb-2 print:text-neutral-600">4 games · Seeds 1–4 Bye</p>
                      <div className="flex flex-col justify-around flex-1 gap-3">
                        {cfpResolved.firstRound.map(renderCfpMatch)}
                      </div>
                    </div>
                    <div className="flex flex-col w-52 print:w-auto">
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-0.5 print:text-black print:font-semibold">Quarterfinals</p>
                      <p className="text-[11px] text-[var(--text-muted)] mb-2 print:text-neutral-600">4 games · Fixed matchups</p>
                      <div className="flex flex-col justify-around flex-1 gap-3">
                        {cfpResolved.quarterfinals.map(renderCfpMatch)}
                      </div>
                    </div>
                    <div className="flex flex-col w-48 print:w-auto">
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-0.5 print:text-black print:font-semibold">Semifinals</p>
                      <p className="text-[11px] text-[var(--text-muted)] mb-2 print:text-neutral-600">2 games · 1/4 vs 2/3</p>
                      <div className="flex flex-col justify-around flex-1 gap-3">
                        {cfpResolved.semifinals.map(renderCfpMatch)}
                      </div>
                    </div>
                    <div className="flex flex-col w-48 print:w-auto">
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-0.5 print:text-black print:font-semibold">Championship</p>
                      <p className="text-[11px] text-[var(--text-muted)] mb-2 print:text-neutral-600">1 game</p>
                      <div className="flex flex-col justify-around flex-1 gap-3">
                        {renderCfpMatch(cfpResolved.championship)}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-2 print:hidden">
                  Tap a team to advance it; tap again to undo. Changing any earlier game clears affected later picks automatically. Share link updates live.
                </p>
              </>
            ) : mode === "cup-draw" ? (
              !cupDraw ? (
                <div className="h-full min-h-[240px] rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-center p-6 text-sm text-[var(--text-muted)]">
                  Your single-round cup draw appears here. Teams are paired into Home vs Away ties for one round, with a standalone Bye if the count is odd.
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">{title || "Single-Round Cup Draw"}</h2>
                    <div className="flex flex-wrap gap-2 print:hidden">
                      <button
                        type="button"
                        className={ghost}
                        onClick={async () => {
                          if (await copyText(cupAsText())) {
                            flashFor("cup-copy");
                            track("cup_draw_copy", {
                              tool_type: "bracket_maker",
                              mode: "cup_draw",
                              share_method: "text",
                              board_key: CUP_DRAW_BOARD_KEY,
                              locale: "en",
                            });
                          }
                        }}
                      >
                        {flash === "cup-copy" ? "Copied ✓" : "Copy draw as text"}
                      </button>
                      <button
                        type="button"
                        className={ghost}
                        onClick={async () => {
                          if (await copyText(window.location.href)) {
                            flashFor("cup-link");
                            track("cup_draw_copy", {
                              tool_type: "bracket_maker",
                              mode: "cup_draw",
                              share_method: "link",
                              board_key: CUP_DRAW_BOARD_KEY,
                              locale: "en",
                            });
                          }
                        }}
                      >
                        {flash === "cup-link" ? "Link copied ✓" : "Copy share link"}
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10 transition-colors"
                        onClick={() => window.print()}
                      >
                        Print / Save PDF
                      </button>
                    </div>
                  </div>
                  <ol className="space-y-2.5" data-testid="cup-draw-list">
                    {cupDraw.ties.map((tie, idx) => (
                      <li
                        key={`${idx}-${tie.home}-${tie.away}`}
                        className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] px-3.5 py-3"
                      >
                        <p className="text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-1.5">Match {idx + 1}</p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--neon-cyan)]/15 text-[var(--neon-cyan)] font-semibold shrink-0">Home</span>
                            <span className="font-medium text-[var(--text-primary)] break-words">{cupNames[tie.home]}</span>
                          </span>
                          <span className="text-xs text-[var(--text-muted)]">vs</span>
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-[var(--text-secondary)] font-semibold shrink-0">Away</span>
                            <span className="font-medium text-[var(--text-primary)] break-words">{cupNames[tie.away]}</span>
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                  {cupDraw.bye !== null && (
                    <div
                      className="mt-3 rounded-xl border border-[var(--neon-yellow)]/40 bg-[rgba(255,230,0,0.06)] px-3.5 py-3 text-sm"
                      data-testid="cup-draw-bye"
                    >
                      <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--neon-yellow)]/20 text-[var(--neon-yellow)] font-semibold mr-2">Bye</span>
                      <strong className="text-[var(--text-primary)] break-words">{cupNames[cupDraw.bye]}</strong>
                      <span className="text-xs text-[var(--text-muted)] ml-2">(sits out this round)</span>
                    </div>
                  )}
                  <p className="text-xs text-[var(--text-muted)] mt-3 print:hidden">
                    Generic single-round draw by draw order (Home drawn first, Away second). Does not apply league pots, seeding tiers, or home-ground exceptions.
                  </p>
                </>
              )
            ) : !slots.length ? (
              <div className="h-full min-h-[240px] rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-center p-6 text-sm text-[var(--text-muted)]">
                Your bracket appears here. Tap a name in each match to send it to the next round.
              </div>
            ) : (
              <>
                <div className="hidden print:block mb-4 pb-2 border-b-2 border-neutral-900">
                  <div className="flex items-baseline justify-between gap-4">
                    <h1 className="text-xl font-bold text-black">{title || "Tournament Bracket"}</h1>
                    <span className="text-xs font-medium text-neutral-600 uppercase tracking-wider">
                      {bracketFormat === "double" ? "Double Elimination" : "Single Elimination"} · {names.length} Teams
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 print:hidden">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 className="text-lg font-bold text-[var(--text-primary)]">{title || "My bracket"}</h2>
                    <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-white/10 text-[var(--text-muted)]">
                      {bracketFormat === "double" ? "Double Elim" : "Single Elim"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 print:hidden">
                    <button type="button" className={ghost} onClick={async () => { if (await copyText(asText())) flashFor("copy"); }}>{flash === "copy" ? "Copied ✓" : "Copy as text"}</button>
                    <button type="button" className={ghost} onClick={async () => { if (await copyText(window.location.href)) flashFor("link"); track("share_result", { tool_type: "bracket_maker", locale: "en" }); }}>{flash === "link" ? "Link copied ✓" : "Copy share link"}</button>
                    <button
                      type="button"
                      data-testid="print-bracket-btn"
                      className="px-4 py-2 rounded-xl text-sm font-medium border border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)] hover:bg-[var(--neon-cyan)]/10 transition-colors"
                      onClick={() => window.print()}
                    >
                      Print / Save PDF
                    </button>
                  </div>
                </div>
                {champion >= 0 && (
                  <p className="mb-3 rounded-xl border border-[var(--neon-yellow)]/40 bg-[rgba(255,230,0,0.06)] px-4 py-3 text-[var(--text-primary)] print:border-neutral-800 print:bg-neutral-100 print:text-black">
                    🏆 Champion: <strong>{label(champion)}</strong>
                  </p>
                )}
                {bracketFormat === "double" && de ? (
                  <div className="space-y-6" data-testid="double-elim-board">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[var(--neon-cyan)] font-semibold mb-2 print:text-black">Winners Bracket</p>
                      <div className="overflow-x-auto pb-2 print:overflow-visible">
                        <div className="flex gap-4 min-w-max print:min-w-0 print:gap-2 print:flex-wrap">
                          {de.winners.map((matches, r) => (
                            <div key={r} className="flex flex-col w-44 print:w-36">
                              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2 print:text-neutral-700">{roundName(r, total)}</p>
                              <div className="flex flex-col justify-around flex-1 gap-3 print:gap-2">
                                {matches.map((mt, m) => (
                                  <div key={m} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-500 print:bg-white print:break-inside-avoid">
                                    {[mt.a, mt.b].map((who, side) => {
                                      const isBye = side === 0 ? mt.aBye : mt.bBye;
                                      const won = who >= 0 && mt.winner === who;
                                      const lost = who >= 0 && mt.winner >= 0 && mt.winner !== who;
                                      const playable = who >= 0 && mt.a >= 0 && mt.b >= 0;
                                      return (
                                        <button
                                          key={side}
                                          type="button"
                                          disabled={!playable}
                                          onClick={() => choose(r, m, who)}
                                          className={`block w-full text-left px-3 py-2 text-sm truncate print:px-2 print:py-1 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold print:bg-neutral-100 print:text-black" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} ${playable ? "hover:bg-white/5" : ""}`}
                                          title={who >= 0 ? label(who) : undefined}
                                        >
                                          {who >= 0 ? label(who) : isBye ? <span className="text-[var(--text-muted)] italic print:text-neutral-500">bye</span> : <span className="text-[var(--text-muted)]">—</span>}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {de.losers.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-widest text-[var(--neon-yellow)] font-semibold mb-2 print:text-black">Losers Bracket</p>
                        <div className="overflow-x-auto pb-2 print:overflow-visible">
                          <div className="flex gap-4 min-w-max print:min-w-0 print:gap-2 print:flex-wrap">
                            {de.losers.map((matches, lr) => (
                              <div key={lr} className="flex flex-col w-44 print:w-36">
                                <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2 print:text-neutral-700">{losersRoundName(lr, de.losers.length)}</p>
                                <div className="flex flex-col justify-around flex-1 gap-3 print:gap-2">
                                  {matches.map((mt, m) => (
                                    <div key={m} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-500 print:bg-white print:break-inside-avoid">
                                      {[mt.a, mt.b].map((who, side) => {
                                        const isBye = side === 0 ? mt.aBye : mt.bBye;
                                        const won = who >= 0 && mt.winner === who;
                                        const lost = who >= 0 && mt.winner >= 0 && mt.winner !== who;
                                        const playable = who >= 0 && mt.a >= 0 && mt.b >= 0;
                                        return (
                                          <button
                                            key={side}
                                            type="button"
                                            disabled={!playable}
                                            onClick={() => chooseLoser(lr, m, who)}
                                            className={`block w-full text-left px-3 py-2 text-sm truncate print:px-2 print:py-1 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold print:bg-neutral-100 print:text-black" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} ${playable ? "hover:bg-white/5" : ""}`}
                                            title={who >= 0 ? label(who) : undefined}
                                          >
                                            {who >= 0 ? label(who) : isBye ? <span className="text-[var(--text-muted)] italic print:text-neutral-500">bye</span> : <span className="text-[var(--text-muted)]">—</span>}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4">
                      <div className="w-56 print:w-48">
                        <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2 print:text-black print:font-semibold">Grand Final</p>
                        <div className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-800 print:bg-white print:break-inside-avoid">
                          {[de.grandFinal.a, de.grandFinal.b].map((who, side) => {
                            const won = who >= 0 && de.grandFinal.winner === who;
                            const lost = who >= 0 && de.grandFinal.winner >= 0 && de.grandFinal.winner !== who;
                            const playable = who >= 0 && de.grandFinal.a >= 0 && de.grandFinal.b >= 0;
                            return (
                              <button
                                key={side}
                                type="button"
                                disabled={!playable}
                                onClick={() => chooseGrandFinal(who)}
                                className={`flex items-center justify-between gap-2 w-full text-left px-3 py-2 text-sm print:px-2 print:py-1 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold print:bg-neutral-100 print:text-black" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} ${playable ? "hover:bg-white/5" : ""}`}
                                title={who >= 0 ? label(who) : undefined}
                              >
                                <span className="truncate">{who >= 0 ? label(who) : <span className="text-[var(--text-muted)]">{side === 0 ? "Winners Champ" : "Losers Champ"}</span>}</span>
                                <span className="text-[10px] uppercase text-[var(--text-muted)] shrink-0">{side === 0 ? "WB" : "LB"}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {de.grandFinalReset && (
                        <div className="w-56 print:w-48">
                          <p className="text-xs uppercase tracking-widest text-[var(--neon-yellow)] mb-2 print:text-black print:font-semibold">Grand Final Reset</p>
                          <div className="rounded-xl border border-[var(--neon-yellow)]/40 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-800 print:bg-white print:break-inside-avoid">
                            {[de.grandFinalReset.a, de.grandFinalReset.b].map((who, side) => {
                              const won = who >= 0 && de.grandFinalReset!.winner === who;
                              const lost = who >= 0 && de.grandFinalReset!.winner >= 0 && de.grandFinalReset!.winner !== who;
                              return (
                                <button
                                  key={side}
                                  type="button"
                                  onClick={() => chooseGrandFinalReset(who)}
                                  className={`block w-full text-left px-3 py-2 text-sm truncate print:px-2 print:py-1 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold print:bg-neutral-100 print:text-black" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} hover:bg-white/5`}
                                  title={who >= 0 ? label(who) : undefined}
                                >
                                  {who >= 0 ? label(who) : "—"}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="overflow-x-auto pb-2 print:overflow-visible">
                    <div className="flex gap-4 min-w-max print:min-w-0 print:gap-2">
                      {rounds.map((matches, r) => (
                        <div key={r} className="flex flex-col w-44 print:flex-1 print:w-auto">
                          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2 print:text-black print:font-semibold">{roundName(r, total)}</p>
                          <div className="flex flex-col justify-around flex-1 gap-3 print:gap-2">
                            {matches.map((mt, m) => (
                              <div key={m} className="rounded-xl border border-white/10 bg-[var(--bg-secondary)] overflow-hidden print:border-neutral-500 print:bg-white print:break-inside-avoid">
                                {[mt.a, mt.b].map((who, side) => {
                                  const won = who >= 0 && mt.winner === who;
                                  const lost = who >= 0 && mt.winner >= 0 && mt.winner !== who;
                                  const playable = who >= 0 && mt.a >= 0 && mt.b >= 0;
                                  return (
                                    <button
                                      key={side}
                                      type="button"
                                      disabled={!playable}
                                      onClick={() => choose(r, m, who)}
                                      className={`block w-full text-left px-3 py-2 text-sm truncate print:px-2 print:py-1 print:text-xs ${side === 0 ? "border-b border-white/10 print:border-neutral-300" : ""} ${won ? "text-[var(--neon-cyan)] font-semibold print:bg-neutral-100 print:text-black" : lost ? "text-[var(--text-muted)] line-through print:text-neutral-500" : "text-[var(--text-primary)] print:text-black"} ${playable ? "hover:bg-white/5" : ""}`}
                                      title={who >= 0 ? label(who) : undefined}
                                    >
                                      {who >= 0 ? label(who) : r === 0 ? <span className="text-[var(--text-muted)] italic print:text-neutral-500">bye</span> : <span className="text-[var(--text-muted)]">—</span>}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <p className="hidden print:block mt-6 pt-2 border-t border-neutral-300 text-[10px] text-neutral-500 text-right">
                  Made with randomtopics.app/bracket-maker
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-2 print:hidden">Tap a name to advance it; tap again to undo. The link updates as you go, so you can share the live bracket.</p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
