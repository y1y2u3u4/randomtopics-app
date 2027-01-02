"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  isToySfxEnabled,
  playToyBuzzer,
  playToyClick,
  playToyFlip,
  playToyWin,
} from "@/lib/toy/sfx";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  JEOPARDY_PRESETS,
  JEOPARDY_ROWS,
  MAX_ANSWER_LEN,
  MAX_CATEGORY_LEN,
  MAX_CLUE_LEN,
  MAX_TEAMS,
  MAX_TEAM_NAME_LEN,
  MAX_TITLE_LEN,
  MIN_TEAMS,
  MIN_WAGER,
  addTeam,
  applyTeamScoreDelta,
  buildShareUrl,
  clampWager,
  createBlankBoard,
  createBoardFromPreset,
  createDefaultTeams,
  createInitialGameState,
  createUndoSnapshot,
  decodeBoardFromShareToken,
  exportBoardJson,
  extractShareTokenFromHash,
  finalizeTeamName,
  formatCurrency,
  getBoardProgress,
  getDailyDoubleIndices,
  getMaxWager,
  getTeamPalette,
  getTileValue,
  parseBoardJson,
  popUndoSnapshot,
  pushUndoSnapshot,
  rankJeopardyTeams,
  removeTeam,
  renameTeam,
  resetScoresOnly,
  sanitizePersistedState,
  shuffleDailyDoubles,
  tileKey,
  type JeopardyBoardData,
  type JeopardyCategory,
  type JeopardyCols,
  type JeopardyPersistedState,
  type JeopardyScale,
  type JeopardyTeam,
  type JeopardyUndoSnapshot,
} from "@/lib/jeopardyGame";
import { renderJeopardyVictoryCardBlob } from "@/lib/jeopardyShareCanvas";

const TOOL = "jeopardy_game_maker";
const PATH = "/jeopardy-game-maker";
const STORAGE_KEY = "rt_jeopardy_game_maker_v1";

const pillBase =
  "toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd84d]";
const pillActive =
  "border-[#ffd84d] bg-[#ffd84d] text-[#071235] shadow-[0_0_16px_rgba(255,216,77,0.28)]";
const pillIdle =
  "border-white/18 bg-[#0b173c]/90 text-[#e8eefc] hover:border-[#ffd84d]/60 hover:text-white";
const actionBtn =
  "toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-white/18 bg-white/[0.06] px-3 py-2 text-xs sm:text-sm font-bold text-[#f1f5ff] transition-colors hover:border-[#ffd84d]/65 hover:bg-[#ffd84d]/14 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd84d]";

type ActiveModal =
  | null
  | { kind: "daily-double"; col: number; row: number }
  | { kind: "clue"; col: number; row: number; wager: number | null; wagerTeamId: string | null }
  | { kind: "edit-tile"; col: number; row: number };

function slugifyFilename(value: string): string {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 44);
  return clean || "jeopardy-board";
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  if (!("closest" in target) || typeof (target as Element).closest !== "function") return false;
  return Boolean(
    (target as Element).closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""]',
    ),
  );
}

/** Synthesize a bright game-show Daily Double chime gated by the default-muted SFX toggle. */
function playDailyDoubleChime(): void {
  if (!isToySfxEnabled()) return;
  if (typeof window === "undefined") return;
  const w = window as Window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = window.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) {
    playToyWin();
    return;
  }
  try {
    const ctx = new Ctor();
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    const base = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = base + idx * 0.055;
      const dur = idx === notes.length - 1 ? 0.42 : 0.2;
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.07, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.03);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 900);
  } catch {
    playToyWin();
  }
}

export default function JeopardyGameMakerTool() {
  const initial = useMemo(() => createInitialGameState(), []);
  const [title, setTitle] = useState<string>(initial.title);
  const [presetId, setPresetId] = useState<string | null>(initial.presetId);
  const [cols, setCols] = useState<JeopardyCols>(initial.cols);
  const [scale, setScale] = useState<JeopardyScale>(initial.scale);
  const [categories, setCategories] = useState<JeopardyCategory[]>(initial.categories);
  const [teams, setTeams] = useState<JeopardyTeam[]>(initial.teams);
  const [answered, setAnswered] = useState<Record<string, boolean>>(initial.answered);
  const [undoStack, setUndoStack] = useState<JeopardyUndoSnapshot[]>([]);

  const [mode, setMode] = useState<"play" | "edit">("play");
  const [isReadOnlyShared, setIsReadOnlyShared] = useState<boolean>(false);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [answerRevealed, setAnswerRevealed] = useState<boolean>(false);
  const [ddTeamId, setDdTeamId] = useState<string>(initial.teams[0].id);
  const [ddWagerInput, setDdWagerInput] = useState<string>("200");

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [confirmBlank, setConfirmBlank] = useState<boolean>(false);
  const [exportingPng, setExportingPng] = useState<boolean>(false);
  const [lastShareUrl, setLastShareUrl] = useState<string>("");
  const [flash, setFlash] = useState<string>("");

  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const hydratedRef = useRef<boolean>(false);
  const flashTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setFlash(msg);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlash(""), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const applyDecodedSharedBoard = useCallback(
    (board: JeopardyBoardData) => {
      setTitle(board.title);
      setPresetId(board.presetId);
      setCols(board.cols);
      setScale(board.scale);
      setCategories(board.categories);
      setAnswered({});
      setUndoStack([]);
      setMode("play");
      setModal(null);
      setIsReadOnlyShared(true);
      notify(`Loaded shared board "${board.title}" (read-only).`);
    },
    [notify],
  );

  // Hydrate from URL #board= share token first, otherwise localStorage draft (deferred microtask for 0 SSR mismatch)
  useEffect(() => {
    let live = true;
    const loadFromHashOrStorage = () => {
      if (!live) return;
      try {
        const shareToken = extractShareTokenFromHash(window.location.hash);
        if (shareToken) {
          const decoded = decodeBoardFromShareToken(shareToken);
          if (decoded) {
            applyDecodedSharedBoard(decoded);
            hydratedRef.current = true;
            return;
          }
        }
        const raw = window.localStorage?.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = sanitizePersistedState(JSON.parse(raw));
          if (parsed) {
            setTitle(parsed.title);
            setPresetId(parsed.presetId);
            setCols(parsed.cols);
            setScale(parsed.scale);
            setCategories(parsed.categories);
            setTeams(parsed.teams);
            setAnswered(parsed.answered);
            setDdTeamId(parsed.teams[0].id);
          }
        }
      } catch {
        /* ignore malformed hash or blocked storage */
      } finally {
        hydratedRef.current = true;
      }
    };

    void Promise.resolve().then(loadFromHashOrStorage);

    const onHashChange = () => {
      const token = extractShareTokenFromHash(window.location.hash);
      if (!token) return;
      const decoded = decodeBoardFromShareToken(token);
      if (decoded) applyDecodedSharedBoard(decoded);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => {
      live = false;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [applyDecodedSharedBoard]);

  // Auto-save editable local drafts to localStorage (never overwrite draft while viewing a read-only shared link)
  useEffect(() => {
    if (!hydratedRef.current || isReadOnlyShared) return;
    try {
      const payload: JeopardyPersistedState = {
        title,
        presetId,
        cols,
        scale,
        categories,
        teams,
        answered,
      };
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* storage quota / private mode */
    }
  }, [title, presetId, cols, scale, categories, teams, answered, isReadOnlyShared]);

  // Keep fullscreen state synced with native browser Fullscreen API
  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      if (!active && document.fullscreenEnabled) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const progress = useMemo(() => getBoardProgress(answered, cols), [answered, cols]);
  const rankedTeams = useMemo(() => rankJeopardyTeams(teams), [teams]);
  const rankById = useMemo(() => {
    const map = new Map<string, (typeof rankedTeams)[number]>();
    for (const r of rankedTeams) map.set(r.id, r);
    return map;
  }, [rankedTeams]);
  const dailyDoubleCount = useMemo(
    () => getDailyDoubleIndices(categories, cols).length,
    [categories, cols],
  );

  const pushHistory = useCallback(
    (label: string) => {
      setUndoStack((prev) => pushUndoSnapshot(prev, createUndoSnapshot(teams, answered, label)));
    },
    [teams, answered],
  );

  const handleUndo = useCallback(() => {
    setConfirmReset(false);
    setUndoStack((prev) => {
      const { snapshot, remaining } = popUndoSnapshot(prev);
      if (!snapshot) return prev;
      setTeams(snapshot.teams);
      setAnswered(snapshot.answered);
      playToyClick();
      notify(`Undid ${snapshot.label}`);
      return remaining;
    });
  }, [notify]);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (typeof document !== "undefined" && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    playToyClick();
    if (isFullscreen) {
      exitFullscreen();
      return;
    }
    setIsFullscreen(true);
    track("jeopardy_game_maker_use", { action: "fullscreen", cols });
    const el = stageRef.current;
    if (el && typeof el.requestFullscreen === "function") {
      void el.requestFullscreen().catch(() => {
        /* fallback CSS fixed fullscreen overlay stays active */
      });
    }
  }, [isFullscreen, exitFullscreen, cols]);

  // Global keyboard shortcuts: Esc closes modal or exits fullscreen; Space reveals answer; Ctrl/Cmd+Z undoes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (modal) {
          e.preventDefault();
          setModal(null);
          setAnswerRevealed(false);
          playToyClick();
          return;
        }
        if (isFullscreen) {
          e.preventDefault();
          exitFullscreen();
          playToyClick();
        }
        return;
      }

      if (isEditableElement(e.target)) return;

      if ((e.key === " " || e.code === "Space") && modal?.kind === "clue") {
        e.preventDefault();
        setAnswerRevealed((prev) => {
          if (!prev) playToyFlip();
          return !prev;
        });
        return;
      }

      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, isFullscreen, exitFullscreen, handleUndo]);

  const handleLoadPreset = useCallback(
    (nextPresetId: string) => {
      const board = createBoardFromPreset(nextPresetId, cols, scale);
      setTitle(board.title);
      setPresetId(board.presetId);
      setCategories(board.categories);
      setAnswered({});
      setUndoStack([]);
      setModal(null);
      setIsReadOnlyShared(false);
      setConfirmReset(false);
      setConfirmBlank(false);
      if (typeof window !== "undefined" && window.location.hash.startsWith("#board=")) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      playToyFlip();
      notify(`Loaded preset: ${board.title}`);
      track("jeopardy_game_maker_use", { action: "preset", preset: nextPresetId, cols });
    },
    [cols, scale, notify],
  );

  const handleForkSharedToDraft = useCallback(() => {
    setIsReadOnlyShared(false);
    setMode("edit");
    if (typeof window !== "undefined" && window.location.hash.startsWith("#board=")) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    playToyClick();
    notify("Copied shared board to your editable draft.");
  }, [notify]);

  const handleSwitchMode = useCallback(
    (nextMode: "play" | "edit") => {
      if (nextMode === "edit" && isReadOnlyShared) {
        handleForkSharedToDraft();
        return;
      }
      setMode(nextMode);
      setModal(null);
      setConfirmReset(false);
      setConfirmBlank(false);
      playToyClick();
      track("jeopardy_game_maker_use", { action: `mode_${nextMode}` });
    },
    [isReadOnlyShared, handleForkSharedToDraft],
  );

  const handleTileClick = useCallback(
    (col: number, row: number) => {
      if (mode === "edit") {
        setModal({ kind: "edit-tile", col, row });
        playToyClick();
        return;
      }

      const key = tileKey(col, row);
      const isAlreadyAnswered = Boolean(answered[key]);
      const clueItem = categories[col]?.clues[row];
      if (!clueItem) return;

      setAnswerRevealed(false);

      if (!isAlreadyAnswered && clueItem.dailyDouble) {
        const defaultTeam = teams.find((t) => t.id === ddTeamId) ?? teams[0];
        const maxW = getMaxWager(defaultTeam.score, scale);
        setDdTeamId(defaultTeam.id);
        setDdWagerInput(String(Math.min(getTileValue(row, scale), maxW)));
        setModal({ kind: "daily-double", col, row });
        playDailyDoubleChime();
        launchToyConfetti({
          count: 42,
          originY: 0.34,
          colors: ["#ffd84d", "#fff3b0", "#38e8ff", "#3b82f6"],
        });
        track("jeopardy_game_maker_daily_double", { action: "hit", col, row });
        return;
      }

      playToyFlip();
      setModal({ kind: "clue", col, row, wager: null, wagerTeamId: null });
      track("jeopardy_game_maker_use", {
        action: "open_tile",
        value: getTileValue(row, scale),
      });
    },
    [mode, answered, categories, teams, ddTeamId, scale],
  );

  const handleLockDailyDoubleWager = useCallback(() => {
    if (modal?.kind !== "daily-double") return;
    const team = teams.find((t) => t.id === ddTeamId) ?? teams[0];
    const parsed = Number.parseInt(ddWagerInput, 10);
    const wager = clampWager(parsed, team.score, scale);
    setAnswerRevealed(false);
    setModal({
      kind: "clue",
      col: modal.col,
      row: modal.row,
      wager,
      wagerTeamId: team.id,
    });
    playToyFlip();
    track("jeopardy_game_maker_daily_double", { action: "wager_locked", wager });
  }, [modal, teams, ddTeamId, ddWagerInput, scale]);

  const handleScoreFromClue = useCallback(
    (teamId: string, delta: number, markDone: boolean) => {
      if (modal?.kind !== "clue") return;
      const team = teams.find((t) => t.id === teamId);
      const key = tileKey(modal.col, modal.row);
      pushHistory(
        `${team?.name ?? "Team"} ${delta >= 0 ? "+" : "-"}${formatCurrency(Math.abs(delta)).replace("-", "")}`,
      );
      setTeams((prev) => applyTeamScoreDelta(prev, teamId, delta));
      if (markDone) {
        setAnswered((prev) => ({ ...prev, [key]: true }));
        setModal(null);
        setAnswerRevealed(false);
      }
      if (delta > 0) {
        playToyWin();
        if (modal.wager !== null || delta >= scale * 4) {
          launchToyConfetti({
            count: 36,
            originY: 0.4,
            colors: ["#ffd84d", "#38e8ff", "#34d399", "#ffffff"],
          });
        }
      } else {
        playToyBuzzer();
      }
      track("jeopardy_game_maker_use", { action: "clue_score", delta });
    },
    [modal, teams, pushHistory, scale],
  );

  const handleMarkTileAnswered = useCallback(
    (col: number, row: number, nextAnswered: boolean) => {
      const key = tileKey(col, row);
      pushHistory(nextAnswered ? "mark tile answered" : "reopen tile");
      setAnswered((prev) => {
        const copy = { ...prev };
        if (nextAnswered) copy[key] = true;
        else delete copy[key];
        return copy;
      });
      setModal(null);
      setAnswerRevealed(false);
      playToyClick();
    },
    [pushHistory],
  );

  const handleQuickTeamDelta = useCallback(
    (teamId: string, delta: number) => {
      setConfirmReset(false);
      const team = teams.find((t) => t.id === teamId);
      pushHistory(`${team?.name ?? "Team"} ${delta > 0 ? `+${delta}` : delta}`);
      setTeams((prev) => applyTeamScoreDelta(prev, teamId, delta));
      if (delta > 0) playToyFlip();
      else playToyClick();
      track("jeopardy_game_maker_use", { action: "manual_score", delta });
    },
    [teams, pushHistory],
  );

  const handleResetGame = useCallback(() => {
    if (!confirmReset) {
      setConfirmReset(true);
      playToyClick();
      return;
    }
    pushHistory("reset game");
    setTeams((prev) => resetScoresOnly(prev));
    setAnswered({});
    setConfirmReset(false);
    setModal(null);
    playToyClick();
    notify("Scores reset and all tiles reopened.");
  }, [confirmReset, pushHistory, notify]);

  const handleBlankBoard = useCallback(() => {
    if (!confirmBlank) {
      setConfirmBlank(true);
      playToyClick();
      return;
    }
    const blank = createBlankBoard(cols, scale);
    setTitle(blank.title);
    setPresetId(null);
    setCategories(blank.categories);
    setAnswered({});
    setUndoStack([]);
    setConfirmBlank(false);
    setIsReadOnlyShared(false);
    playToyClick();
    notify("Created blank editable template.");
  }, [confirmBlank, cols, scale, notify]);

  const handleUpdateCategoryTitle = useCallback((col: number, nextTitle: string) => {
    setPresetId(null);
    setCategories((prev) =>
      prev.map((cat, idx) =>
        idx === col ? { ...cat, title: nextTitle.slice(0, MAX_CATEGORY_LEN) } : cat,
      ),
    );
  }, []);

  const handleUpdateClueField = useCallback(
    (col: number, row: number, field: "clue" | "answer" | "dailyDouble", value: string | boolean) => {
      setPresetId(null);
      setCategories((prev) =>
        prev.map((cat, cIdx) => {
          if (cIdx !== col) return cat;
          return {
            ...cat,
            clues: cat.clues.map((q, rIdx) => {
              if (rIdx !== row) return q;
              if (field === "dailyDouble") {
                const updated = { ...q };
                if (value) updated.dailyDouble = true;
                else delete updated.dailyDouble;
                return updated;
              }
              const maxLen = field === "clue" ? MAX_CLUE_LEN : MAX_ANSWER_LEN;
              return { ...q, [field]: String(value).slice(0, maxLen) };
            }),
          };
        }),
      );
    },
    [],
  );

  const handleShuffleDailyDoubles = useCallback(() => {
    setCategories((prev) => shuffleDailyDoubles(prev, cols));
    playToyFlip();
    notify(
      cols === 6
        ? "Shuffled 2 Daily Double tiles onto new rows."
        : "Shuffled Daily Double onto a new tile.",
    );
  }, [cols, notify]);

  const handleCopyShareLink = useCallback(async () => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://randomtopics.app";
    const url = buildShareUrl(origin, {
      title,
      presetId,
      cols,
      scale,
      categories,
    });
    setLastShareUrl(url);
    const ok = await copyText(url);
    playToyFlip();
    if (ok) {
      notify(`Read-only share link copied (${url.length} chars) — send to your class!`);
    } else {
      notify(`Share link ready (${url.length} chars) — copy from the box below.`);
    }
    track("jeopardy_game_maker_share", { chars: url.length, cols, preset: presetId ?? "custom" });
  }, [title, presetId, cols, scale, categories, notify]);

  const handleExportJson = useCallback(() => {
    const jsonText = exportBoardJson(
      { title, presetId, cols, scale, categories },
      teams,
    );
    const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyFilename(title)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    playToyClick();
    notify("Downloaded board JSON backup.");
    track("jeopardy_game_maker_download", { format: "json", cols });
  }, [title, presetId, cols, scale, categories, teams, notify]);

  const handleImportJsonFile = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const text = typeof reader.result === "string" ? reader.result : "";
        const imported = parseBoardJson(text);
        if (!imported) {
          notify("Could not read JSON file. Please use a valid exported board JSON.");
          return;
        }
        setTitle(imported.board.title);
        setPresetId(null);
        setCols(imported.board.cols);
        setScale(imported.board.scale);
        setCategories(imported.board.categories);
        setAnswered({});
        setUndoStack([]);
        setIsReadOnlyShared(false);
        if (imported.teamNames?.length) {
          const baseTeams = createDefaultTeams(imported.teamNames.length);
          setTeams(
            baseTeams.map((t, idx) => ({ ...t, name: imported.teamNames?.[idx] ?? t.name })),
          );
        }
        playToyFlip();
        notify(`Imported "${imported.board.title}" (${imported.board.cols}×5).`);
        track("jeopardy_game_maker_use", { action: "import_json", cols: imported.board.cols });
      };
      reader.readAsText(file);
    },
    [notify],
  );

  const handleExportPng = useCallback(async () => {
    if (exportingPng) return;
    setExportingPng(true);
    try {
      const blob = await renderJeopardyVictoryCardBlob({
        title,
        cols,
        categories: categories.slice(0, cols).map((c) => c.title),
        teams,
        answered,
      });
      if (!blob) {
        notify("Could not render PNG card in this browser.");
        return;
      }
      const filename = `jeopardy-scoreboard-${slugifyFilename(title)}.png`;
      const result = await exportToyCardBlob(
        blob,
        filename,
        `${title} final scoreboard on randomtopics.app`,
        { preferDownload: true },
      );
      if (result.status !== "aborted" && result.status !== "failed") {
        playToyWin();
        notify("Downloaded 1080×1350 Victory Scoreboard PNG!");
        track("jeopardy_game_maker_download", { format: "png_1080x1350", teams: teams.length });
      }
    } finally {
      setExportingPng(false);
    }
  }, [exportingPng, title, cols, categories, teams, answered, notify]);

  const activeClueData =
    modal && (modal.kind === "clue" || modal.kind === "daily-double" || modal.kind === "edit-tile")
      ? {
          category: categories[modal.col],
          clue: categories[modal.col]?.clues[modal.row],
          value: getTileValue(modal.row, scale),
        }
      : null;

  const ddSelectedTeam = teams.find((t) => t.id === ddTeamId) ?? teams[0];
  const ddMaxWager = getMaxWager(ddSelectedTeam.score, scale);

  return (
    <section
      aria-label="Jeopardy Game Maker interactive studio"
      className="max-w-5xl mx-auto px-3 sm:px-6"
      data-jeopardy-studio="true"
    >
      {/* Above-the-fold GEO hard-boundary summary pills */}
      <div
        data-jeopardy-hard-boundary="true"
        className="mb-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-[#dbe4f7]"
      >
        <span className="rounded-full border border-[#ffd84d]/40 bg-[#ffd84d]/10 px-2.5 py-1 text-[#ffe780]">
          100% Free
        </span>
        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1">
          No Sign-Up
        </span>
        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1">
          5×5 &amp; 6×5 Boards
        </span>
        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1">
          Daily Double &amp; URL Share
        </span>
        <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1">
          1080×1350 Victory PNG
        </span>
      </div>

      {/* Main Studio Stage (supports Fullscreen Projector / Classroom Mode) */}
      <div
        ref={stageRef}
        data-jeopardy-stage="true"
        data-fullscreen={isFullscreen ? "true" : "false"}
        className={
          isFullscreen
            ? "fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#04091d] p-3 sm:p-6"
            : "rounded-2xl border border-[#ffd84d]/25 bg-gradient-to-b from-[#081236] via-[#070f2c] to-[#060c22] p-3 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
        }
      >
        {/* Top Control Row */}
        <div className="flex flex-col gap-3 pb-3 border-b border-white/12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Board Title (editable in Edit mode, clean display in Play mode) */}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              {mode === "edit" && !isReadOnlyShared ? (
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setPresetId(null);
                    setTitle(e.target.value.slice(0, MAX_TITLE_LEN));
                  }}
                  aria-label="Board title"
                  placeholder="Enter quiz board title"
                  className="w-full max-w-sm rounded-xl border border-[#ffd84d]/50 bg-[#0b1947] px-3 py-2 text-sm sm:text-base font-extrabold text-white placeholder-[#94a3b8] focus:border-[#ffd84d] focus:outline-none"
                />
              ) : (
                <h2
                  className="truncate text-base sm:text-xl font-extrabold tracking-tight text-white"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {title}
                </h2>
              )}
              <span className="hidden sm:inline-flex shrink-0 items-center rounded-full border border-[#ffd84d]/35 bg-[#ffd84d]/10 px-2.5 py-0.5 text-xs font-bold tabular-nums text-[#ffe57f]">
                {progress.answeredCount}/{progress.totalCount} played
              </span>
            </div>

            {/* Mode Toggle + Sound + Fullscreen */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Board mode"
                className="inline-flex rounded-xl border border-white/15 bg-[#050c24] p-0.5"
              >
                <button
                  type="button"
                  data-jeopardy-mode="play"
                  aria-pressed={mode === "play"}
                  onClick={() => handleSwitchMode("play")}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                    mode === "play"
                      ? "bg-[#ffd84d] text-[#071235]"
                      : "text-[#cbd5e1] hover:text-white"
                  }`}
                >
                  ▶ Play
                </button>
                <button
                  type="button"
                  data-jeopardy-mode="edit"
                  aria-pressed={mode === "edit"}
                  onClick={() => handleSwitchMode("edit")}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors ${
                    mode === "edit"
                      ? "bg-[#ffd84d] text-[#071235]"
                      : "text-[#cbd5e1] hover:text-white"
                  }`}
                >
                  ✏️ Edit
                </button>
              </div>

              <ToySoundToggle toolType={TOOL} />

              <button
                type="button"
                data-jeopardy-fullscreen-btn="true"
                onClick={toggleFullscreen}
                className={actionBtn}
              >
                <span aria-hidden="true">{isFullscreen ? "⤡" : "⛶"}</span>
                <span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
              </button>
            </div>
          </div>

          {/* Read-only shared banner (when opened via #board= link) */}
          {isReadOnlyShared && (
            <div
              data-jeopardy-shared-banner="true"
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#38e8ff]/45 bg-[#09214a] px-3.5 py-2.5 text-xs sm:text-sm text-[#e6f9ff]"
            >
              <span>
                <strong>Shared Board (Read-Only):</strong> Ready to play right now without changing your own saved draft.
              </span>
              <button
                type="button"
                onClick={handleForkSharedToDraft}
                className="toy-press rounded-lg border border-[#ffd84d]/70 bg-[#ffd84d] px-3 py-1 text-xs font-extrabold text-[#071235]"
              >
                Copy to My Editor
              </button>
            </div>
          )}

          {/* Presets + Grid Size + Scale Strip */}
          {!isFullscreen && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Playable preset boards">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#b4bfd8] mr-1">
                  Presets:
                </span>
                {JEOPARDY_PRESETS.map((preset) => {
                  const active = presetId === preset.id && !isReadOnlyShared;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-jeopardy-preset={preset.id}
                      onClick={() => handleLoadPreset(preset.id)}
                      className={`${pillBase} ${active ? pillActive : pillIdle}`}
                    >
                      <span aria-hidden="true">{preset.emoji}</span>
                      <span>{preset.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  role="group"
                  aria-label="Board grid size"
                  className="inline-flex rounded-xl border border-white/15 bg-[#050c24] p-0.5"
                >
                  {([5, 6] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      data-jeopardy-cols={c}
                      aria-pressed={cols === c}
                      onClick={() => {
                        setCols(c);
                        playToyClick();
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                        cols === c ? "bg-[#1a3db8] text-[#ffd84d]" : "text-[#cbd5e1] hover:text-white"
                      }`}
                    >
                      {c}×5
                    </button>
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Dollar scale"
                  className="inline-flex rounded-xl border border-white/15 bg-[#050c24] p-0.5"
                >
                  {([100, 200] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      data-jeopardy-scale={s}
                      aria-pressed={scale === s}
                      onClick={() => {
                        setScale(s);
                        playToyClick();
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums transition-colors ${
                        scale === s ? "bg-[#1a3db8] text-[#ffd84d]" : "text-[#cbd5e1] hover:text-white"
                      }`}
                    >
                      ${s}–${s * 5}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Edit Mode Helper Toolbar */}
          {mode === "edit" && !isReadOnlyShared && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ffd84d]/30 bg-[#0b1b52]/80 px-3 py-2 text-xs text-[#e2e8f0]">
              <span>
                <strong>Edit Mode:</strong> Type category names directly below, or click any tile to edit its clue, answer, and Daily Double star ({dailyDoubleCount} set).
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={handleShuffleDailyDoubles} className={actionBtn}>
                  🎲 Shuffle Daily Double
                </button>
                <button
                  type="button"
                  onClick={handleBlankBoard}
                  className={
                    confirmBlank
                      ? "toy-press inline-flex min-h-10 items-center justify-center rounded-xl border border-rose-400 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-100"
                      : actionBtn
                  }
                >
                  {confirmBlank ? "Tap again to clear all clues" : "📄 Blank Template"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Classic Blue-Gold 5x5 / 6x5 Tactile Flip Board */}
        <div className="my-3 sm:my-4" data-jeopardy-board="true">
          <div
            className={`grid gap-1.5 sm:gap-2.5 ${
              cols === 6 ? "grid-cols-6" : "grid-cols-5"
            }`}
          >
            {/* Category Header Row */}
            {categories.slice(0, cols).map((cat, colIdx) => (
              <div
                key={`cat-${colIdx}`}
                className="flex min-h-[54px] sm:min-h-[68px] items-center justify-center rounded-lg sm:rounded-xl border-2 border-[#ffd84d]/45 bg-gradient-to-b from-[#0f2b96] to-[#081961] p-1 sm:p-2 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
              >
                {mode === "edit" && !isReadOnlyShared ? (
                  <input
                    type="text"
                    value={cat.title}
                    onChange={(e) => handleUpdateCategoryTitle(colIdx, e.target.value)}
                    aria-label={`Category ${colIdx + 1} title`}
                    className="w-full rounded-md border border-[#ffd84d]/40 bg-[#061242] px-1.5 py-1 text-center text-[10px] sm:text-xs font-extrabold uppercase tracking-wide text-white focus:border-[#ffd84d] focus:outline-none"
                  />
                ) : (
                  <span
                    className={`font-extrabold uppercase tracking-wide text-white leading-tight break-words [overflow-wrap:anywhere] ${
                      cols === 6
                        ? "text-[10px] sm:text-xs md:text-sm"
                        : "text-[11px] sm:text-xs md:text-sm"
                    }`}
                  >
                    {cat.title}
                  </span>
                )}
              </div>
            ))}

            {/* 5 Value Rows */}
            {Array.from({ length: JEOPARDY_ROWS }, (_, rowIdx) =>
              categories.slice(0, cols).map((cat, colIdx) => {
                const key = tileKey(colIdx, rowIdx);
                const clueItem = cat.clues[rowIdx];
                const isDone = Boolean(answered[key]);
                const val = getTileValue(rowIdx, scale);

                return (
                  <button
                    key={key}
                    type="button"
                    data-jeopardy-tile={key}
                    data-answered={isDone ? "true" : "false"}
                    data-daily-double={clueItem?.dailyDouble ? "true" : "false"}
                    onClick={() => handleTileClick(colIdx, rowIdx)}
                    aria-label={`${cat.title} for ${formatCurrency(val)}${isDone ? " (answered)" : ""}`}
                    className={`jeopardy-tile group relative flex min-h-[54px] sm:min-h-[76px] flex-col items-center justify-center rounded-lg sm:rounded-xl border-2 px-1 py-2 sm:px-2 sm:py-3 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd84d] ${
                      mode === "edit"
                        ? "border-[#ffd84d]/40 bg-gradient-to-b from-[#0e2a94] to-[#081a64] hover:border-[#ffd84d]"
                        : isDone
                          ? "border-white/10 bg-[#071033] text-[#8ea4d6] hover:border-white/25"
                          : "border-[#ffd84d]/40 bg-gradient-to-b from-[#1132b0] via-[#0c2488] to-[#07175c] shadow-[0_6px_16px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.22)] hover:-translate-y-0.5 hover:border-[#ffd84d] hover:shadow-[0_10px_22px_rgba(255,216,77,0.22)]"
                    }`}
                  >
                    {mode === "edit" ? (
                      <>
                        <span className="text-xs sm:text-base font-black tabular-nums text-[#ffd84d]">
                          ${val}
                        </span>
                        <span className="mt-0.5 hidden sm:line-clamp-2 text-[10px] leading-snug text-[#dbe4f7]">
                          {clueItem?.clue}
                        </span>
                        {clueItem?.dailyDouble && (
                          <span className="mt-0.5 rounded bg-[#ffd84d] px-1 py-0.5 text-[9px] font-black uppercase text-[#071235]">
                            ★ DD
                          </span>
                        )}
                      </>
                    ) : isDone ? (
                      <span className="text-[11px] sm:text-xs font-bold tracking-wide text-[#8ea4d6]">
                        ✓
                      </span>
                    ) : (
                      <span
                        className={`font-black tabular-nums tracking-tight text-[#ffd84d] drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)] ${
                          cols === 6
                            ? "text-xs sm:text-xl md:text-2xl"
                            : "text-sm sm:text-2xl md:text-3xl"
                        }`}
                      >
                        ${val}
                      </span>
                    )}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* Board Complete Celebration Banner */}
        {progress.isComplete && mode === "play" && (
          <div
            data-jeopardy-victory-banner="true"
            className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-[#ffd84d]/70 bg-gradient-to-r from-[#132c8c] via-[#0d2274] to-[#132c8c] px-4 py-3 text-white"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#ffd84d]">
                🏆 Board Complete · All {progress.totalCount} Clues Played!
              </p>
              <p className="text-sm sm:text-base font-bold text-white mt-0.5">
                {rankedTeams[0]?.isLeader
                  ? `Champion: ${rankedTeams[0].name} with ${formatCurrency(rankedTeams[0].score)}`
                  : rankedTeams[0]?.isTiedLeader
                    ? `Tied at the top with ${formatCurrency(rankedTeams[0].score)}!`
                    : "Download your final scoreboard card or reset for round 2!"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportPng}
              className="toy-press rounded-xl bg-[#ffd84d] px-4 py-2 text-xs sm:text-sm font-black text-[#071235] shadow-[0_0_20px_rgba(255,216,77,0.35)]"
            >
              🖼️ Save 1080×1350 Victory Card
            </button>
          </div>
        )}

        {/* Multi-Team Scoreboard Strip (2–6 Teams) */}
        <div
          data-jeopardy-scoreboard="true"
          className="pt-3 border-t border-white/12 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#ffd84d]">
                Team Scoreboard ({teams.length}/{MAX_TEAMS})
              </span>
              {flash && (
                <span
                  role="status"
                  aria-live="polite"
                  data-jeopardy-flash="true"
                  className="rounded-full border border-[#38e8ff]/45 bg-[#09244a] px-2.5 py-0.5 text-xs font-semibold text-[#d9f9ff]"
                >
                  {flash}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-jeopardy-add-team="true"
                disabled={teams.length >= MAX_TEAMS}
                onClick={() => {
                  setTeams((prev) => addTeam(prev));
                  playToyClick();
                }}
                className={`${actionBtn} disabled:opacity-45 disabled:cursor-not-allowed`}
              >
                + Add Team
              </button>
              <button
                type="button"
                data-jeopardy-undo="true"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                title={undoStack.length ? `Undo ${undoStack[undoStack.length - 1].label}` : "Nothing to undo"}
                className={`${actionBtn} disabled:opacity-45 disabled:cursor-not-allowed`}
              >
                ↶ Undo{undoStack.length > 0 ? ` (${undoStack.length})` : ""}
              </button>
              <button
                type="button"
                data-jeopardy-reset="true"
                onClick={handleResetGame}
                className={
                  confirmReset
                    ? "toy-press inline-flex min-h-10 items-center justify-center rounded-xl border border-rose-400 bg-rose-500/20 px-3 py-2 text-xs sm:text-sm font-bold text-rose-100"
                    : actionBtn
                }
              >
                {confirmReset ? "Confirm Reset?" : "↺ Reset Game"}
              </button>
            </div>
          </div>

          <div
            className={`grid gap-2 ${
              teams.length === 2
                ? "grid-cols-2"
                : teams.length === 3
                  ? "grid-cols-1 sm:grid-cols-3"
                  : teams.length === 4
                    ? "grid-cols-2 lg:grid-cols-4"
                    : "grid-cols-2 sm:grid-cols-3"
            }`}
          >
            {teams.map((team) => {
              const pal = getTeamPalette(team.colorId);
              const rankInfo = rankById.get(team.id);
              const isLeader = Boolean(rankInfo?.isLeader);

              return (
                <div
                  key={team.id}
                  data-jeopardy-team={team.id}
                  className="rounded-xl border bg-[#07133a]/95 p-2.5 sm:p-3 transition-colors"
                  style={{
                    borderColor: isLeader ? "#ffd84d" : `${pal.accent}55`,
                    boxShadow: isLeader ? "0 0 18px rgba(255,216,77,0.18)" : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: pal.swatch }}
                      />
                      <input
                        type="text"
                        value={team.name}
                        onChange={(e) => setTeams((prev) => renameTeam(prev, team.id, e.target.value))}
                        onBlur={() => setTeams((prev) => finalizeTeamName(prev, team.id))}
                        aria-label={`Team name for ${team.name}`}
                        maxLength={MAX_TEAM_NAME_LEN}
                        className="w-full min-w-0 rounded bg-transparent px-1 py-0.5 text-xs sm:text-sm font-extrabold text-white focus:bg-white/10 focus:outline-none"
                      />
                    </div>
                    {isLeader && (
                      <span
                        title="Current leader"
                        className="shrink-0 rounded bg-[#ffd84d]/20 px-1.5 py-0.5 text-[10px] font-black text-[#ffd84d]"
                      >
                        👑 #1
                      </span>
                    )}
                    {teams.length > MIN_TEAMS && (
                      <button
                        type="button"
                        aria-label={`Remove ${team.name}`}
                        onClick={() => {
                          setTeams((prev) => removeTeam(prev, team.id));
                          playToyClick();
                        }}
                        className="shrink-0 rounded px-1.5 py-0.5 text-xs font-bold text-[#cbd5e1] hover:bg-white/10 hover:text-white"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1.5">
                    <button
                      type="button"
                      data-jeopardy-minus={team.id}
                      aria-label={`Subtract ${scale} from ${team.name}`}
                      onClick={() => handleQuickTeamDelta(team.id, -scale)}
                      className="toy-press inline-flex min-h-9 min-w-[44px] items-center justify-center rounded-lg border border-rose-400/40 bg-rose-500/15 px-2 text-xs font-extrabold tabular-nums text-rose-100 hover:bg-rose-500/30"
                    >
                      -${scale}
                    </button>

                    <span
                      data-jeopardy-score={team.id}
                      className={`text-lg sm:text-2xl font-black tabular-nums tracking-tight ${
                        team.score < 0 ? "text-rose-200" : "text-[#ffd84d]"
                      }`}
                    >
                      {formatCurrency(team.score)}
                    </span>

                    <button
                      type="button"
                      data-jeopardy-plus={team.id}
                      aria-label={`Add ${scale} to ${team.name}`}
                      onClick={() => handleQuickTeamDelta(team.id, scale)}
                      className="toy-press inline-flex min-h-9 min-w-[44px] items-center justify-center rounded-lg border border-emerald-400/45 bg-emerald-500/18 px-2 text-xs font-extrabold tabular-nums text-emerald-100 hover:bg-emerald-500/32"
                    >
                      +${scale}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Save, Share & Export Bar (hidden in Fullscreen to maximize board space) */}
        {!isFullscreen && (
          <div className="mt-3 pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-jeopardy-share-btn="true"
                onClick={handleCopyShareLink}
                className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#ffd84d]/60 bg-[#ffd84d]/15 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#ffe98a] hover:bg-[#ffd84d]/25"
              >
                🔗 Share Read-Only Board Link
              </button>

              <button
                type="button"
                data-jeopardy-export-png="true"
                disabled={exportingPng}
                onClick={handleExportPng}
                className="toy-press inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#38e8ff]/50 bg-[#38e8ff]/12 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#d5faff] hover:bg-[#38e8ff]/22 disabled:opacity-50"
              >
                🖼️ {exportingPng ? "Rendering PNG…" : "Export 1080×1350 PNG"}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-jeopardy-export-json="true"
                onClick={handleExportJson}
                className={actionBtn}
              >
                ⬇️ Export JSON
              </button>
              <button
                type="button"
                data-jeopardy-import-json="true"
                onClick={() => fileInputRef.current?.click()}
                className={actionBtn}
              >
                ⬆️ Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJsonFile}
                className="sr-only"
                aria-label="Import Jeopardy board JSON file"
              />
            </div>
          </div>
        )}

        {lastShareUrl && !isFullscreen && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-xl border border-white/12 bg-[#050b21] px-3 py-2 text-xs text-[#cbd5e1]">
            <span className="font-bold text-[#ffd84d] shrink-0">Share URL:</span>
            <input
              type="text"
              readOnly
              value={lastShareUrl}
              aria-label="Compact read-only board share URL"
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-[#e2e8f0] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                void copyText(lastShareUrl);
                notify("Copied share URL again.");
              }}
              className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white hover:border-[#ffd84d]"
            >
              Copy
            </button>
          </div>
        )}

        {/* DAILY DOUBLE WAGER MODAL */}
        {modal?.kind === "daily-double" && activeClueData?.clue && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Daily Double Wager"
            data-jeopardy-daily-double-modal="true"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030718]/90 p-4 backdrop-blur-sm"
          >
            <div className="jeopardy-clue-flip w-full max-w-xl rounded-2xl border-2 border-[#ffd84d] bg-gradient-to-b from-[#1336b8] via-[#0b2384] to-[#071553] p-5 sm:p-7 text-center shadow-[0_0_70px_rgba(255,216,77,0.35)]">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-[#ffe57f]">
                {activeClueData.category.title} · {formatCurrency(activeClueData.value)} Tile
              </p>
              <h3
                className="jeopardy-dd-pulse mt-2 text-3xl sm:text-5xl font-black uppercase tracking-tight text-[#ffd84d] drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                ★ Daily Double! ★
              </h3>
              <p className="mt-2 text-sm text-[#e8f0ff]">
                Choose the wagering team and lock their bet before revealing the clue.
              </p>

              {/* Team Selector */}
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {teams.map((t) => {
                  const selected = t.id === ddSelectedTeam.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setDdTeamId(t.id);
                        const max = getMaxWager(t.score, scale);
                        setDdWagerInput(String(Math.min(activeClueData.value, max)));
                        playToyClick();
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                        selected
                          ? "border-[#ffd84d] bg-[#ffd84d] text-[#071235]"
                          : "border-white/25 bg-[#061240] text-white hover:border-[#ffd84d]/60"
                      }`}
                    >
                      {t.name} ({formatCurrency(t.score)})
                    </button>
                  );
                })}
              </div>

              {/* Wager Input & Presets */}
              <div className="mt-4 rounded-xl border border-white/18 bg-[#061240]/90 p-4">
                <label
                  htmlFor="jeopardy-dd-wager-input"
                  className="block text-xs font-bold uppercase tracking-wider text-[#dbe4f7]"
                >
                  Wager (${MIN_WAGER} – {formatCurrency(ddMaxWager)})
                </label>
                <input
                  id="jeopardy-dd-wager-input"
                  type="number"
                  min={MIN_WAGER}
                  max={ddMaxWager}
                  step={50}
                  value={ddWagerInput}
                  onChange={(e) => setDdWagerInput(e.target.value)}
                  className="mt-2 w-44 rounded-xl border-2 border-[#ffd84d]/60 bg-[#040c2d] px-3 py-2 text-center text-2xl font-black tabular-nums text-[#ffd84d] focus:border-[#ffd84d] focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDdWagerInput(String(scale))}
                    className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white hover:border-[#ffd84d]"
                  >
                    ${scale}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDdWagerInput(String(Math.max(scale, Math.round(ddMaxWager / 2))))}
                    className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white hover:border-[#ffd84d]"
                  >
                    Half ({formatCurrency(Math.max(scale, Math.round(ddMaxWager / 2)))})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDdWagerInput(String(ddMaxWager))}
                    className="rounded-lg border border-[#ffd84d]/60 bg-[#ffd84d]/20 px-3 py-1 text-xs font-bold text-[#ffe98a] hover:bg-[#ffd84d]/30"
                  >
                    True Daily Double ({formatCurrency(ddMaxWager)})
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  data-jeopardy-lock-wager="true"
                  onClick={handleLockDailyDoubleWager}
                  className="toy-press rounded-xl bg-[#ffd84d] px-6 py-3 text-sm sm:text-base font-black text-[#071235] shadow-[0_0_24px_rgba(255,216,77,0.4)]"
                >
                  Lock Wager &amp; Reveal Clue →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModal(null);
                    playToyClick();
                  }}
                  className="rounded-xl border border-white/25 px-4 py-3 text-xs sm:text-sm font-bold text-[#e2e8f0] hover:text-white"
                >
                  Cancel (Esc)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FULL-CLUE FLIP STAGE MODAL */}
        {modal?.kind === "clue" && activeClueData?.clue && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeClueData.category.title} clue`}
            data-jeopardy-clue-modal="true"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030718]/92 p-3 sm:p-6 backdrop-blur-sm"
          >
            <div className="jeopardy-clue-flip flex max-h-[92vh] w-full max-w-3xl flex-col overflow-y-auto rounded-2xl border-2 border-[#ffd84d]/75 bg-gradient-to-b from-[#1131ae] via-[#0a217d] to-[#061553] p-5 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-[#ffd84d]/45 bg-[#061346] px-3 py-1 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                    {activeClueData.category.title}
                  </span>
                  <span className="rounded-lg bg-[#ffd84d] px-3 py-1 text-xs sm:text-sm font-black tabular-nums text-[#071235]">
                    {modal.wager !== null
                      ? `★ DAILY DOUBLE · ${formatCurrency(modal.wager)}`
                      : formatCurrency(activeClueData.value)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setModal(null);
                    setAnswerRevealed(false);
                    playToyClick();
                  }}
                  className="rounded-lg border border-white/25 bg-[#061346] px-3 py-1.5 text-xs font-bold text-[#e2e8f0] hover:border-[#ffd84d] hover:text-white"
                >
                  Close (Esc)
                </button>
              </div>

              {/* Clue Body */}
              <div className="my-6 sm:my-10 text-center">
                <p
                  data-jeopardy-clue-text="true"
                  className="text-xl sm:text-3xl md:text-4xl font-extrabold leading-snug text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
                >
                  {activeClueData.clue.clue}
                </p>
              </div>

              {/* Answer Reveal Toggle */}
              <div className="text-center">
                {!answerRevealed ? (
                  <button
                    type="button"
                    data-jeopardy-reveal-answer="true"
                    onClick={() => {
                      setAnswerRevealed(true);
                      playToyFlip();
                    }}
                    className="toy-press inline-flex items-center gap-2 rounded-xl bg-[#ffd84d] px-6 py-3 text-sm sm:text-base font-black text-[#071235] shadow-[0_0_24px_rgba(255,216,77,0.35)]"
                  >
                    Reveal Answer <span className="rounded bg-[#071235]/15 px-1.5 py-0.5 text-xs font-mono">Space</span>
                  </button>
                ) : (
                  <div
                    data-jeopardy-answer-box="true"
                    className="rounded-xl border-2 border-[#38e8ff]/65 bg-[#05183c] px-5 py-4 text-center"
                  >
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#7ef6ff]">
                      Correct Response
                    </p>
                    <p className="mt-1 text-lg sm:text-2xl font-black text-[#fff3b0]">
                      {activeClueData.clue.answer}
                    </p>
                  </div>
                )}
              </div>

              {/* Team Scoring Controls inside Modal */}
              <div className="mt-6 border-t border-white/15 pt-4">
                {modal.wager !== null && modal.wagerTeamId ? (
                  (() => {
                    const wagerTeam = teams.find((t) => t.id === modal.wagerTeamId) ?? teams[0];
                    const wagerAmt = modal.wager;
                    return (
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="text-sm font-bold text-[#e8f0ff]">
                          Daily Double for <strong className="text-[#ffd84d]">{wagerTeam.name}</strong>:
                        </span>
                        <button
                          type="button"
                          data-jeopardy-dd-correct="true"
                          onClick={() => handleScoreFromClue(wagerTeam.id, wagerAmt, true)}
                          className="toy-press rounded-xl border border-emerald-300 bg-emerald-500/25 px-4 py-2.5 text-sm font-black text-emerald-50 hover:bg-emerald-500/40"
                        >
                          ✓ Correct (+{formatCurrency(wagerAmt)})
                        </button>
                        <button
                          type="button"
                          data-jeopardy-dd-wrong="true"
                          onClick={() => handleScoreFromClue(wagerTeam.id, -wagerAmt, true)}
                          className="toy-press rounded-xl border border-rose-300 bg-rose-500/25 px-4 py-2.5 text-sm font-black text-rose-50 hover:bg-rose-500/40"
                        >
                          ✗ Missed (-{formatCurrency(wagerAmt)})
                        </button>
                      </div>
                    );
                  })()
                ) : (
                  <div className="space-y-3">
                    <p className="text-center text-xs font-bold uppercase tracking-wider text-[#dbe4f7]">
                      Award or Deduct {formatCurrency(activeClueData.value)}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {teams.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#061346]/90 px-3 py-2"
                        >
                          <span className="truncate text-xs sm:text-sm font-bold text-white">
                            {t.name}
                          </span>
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              data-jeopardy-modal-wrong={t.id}
                              onClick={() => handleScoreFromClue(t.id, -activeClueData.value, false)}
                              className="rounded-lg border border-rose-400/50 bg-rose-500/20 px-2 py-1 text-xs font-extrabold tabular-nums text-rose-100 hover:bg-rose-500/35"
                            >
                              -${activeClueData.value}
                            </button>
                            <button
                              type="button"
                              data-jeopardy-modal-correct={t.id}
                              onClick={() => handleScoreFromClue(t.id, activeClueData.value, true)}
                              className="rounded-lg border border-emerald-400/60 bg-emerald-500/25 px-2.5 py-1 text-xs font-extrabold tabular-nums text-emerald-50 hover:bg-emerald-500/40"
                            >
                              +${activeClueData.value}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  {answered[tileKey(modal.col, modal.row)] ? (
                    <button
                      type="button"
                      onClick={() => handleMarkTileAnswered(modal.col, modal.row, false)}
                      className={actionBtn}
                    >
                      ↺ Reopen Tile on Board
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-jeopardy-mark-done="true"
                      onClick={() => handleMarkTileAnswered(modal.col, modal.row, true)}
                      className={actionBtn}
                    >
                      ✓ Mark Answered &amp; Return to Board
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EDIT TILE MODAL */}
        {modal?.kind === "edit-tile" && activeClueData?.clue && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit Jeopardy tile"
            data-jeopardy-edit-modal="true"
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#030718]/88 p-4 backdrop-blur-sm"
          >
            <div className="w-full max-w-xl rounded-2xl border-2 border-[#ffd84d]/60 bg-[#081542] p-5 sm:p-6 text-left shadow-2xl">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/15">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#ffd84d]">
                    Edit Tile · {activeClueData.category.title} · {formatCurrency(activeClueData.value)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg border border-white/20 px-3 py-1 text-xs font-bold text-[#e2e8f0] hover:border-[#ffd84d]"
                >
                  Done (Esc)
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="jeopardy-edit-clue"
                    className="block text-xs font-bold uppercase tracking-wider text-[#dbe4f7]"
                  >
                    Clue (shown to players)
                  </label>
                  <textarea
                    id="jeopardy-edit-clue"
                    rows={3}
                    value={activeClueData.clue.clue}
                    onChange={(e) =>
                      handleUpdateClueField(modal.col, modal.row, "clue", e.target.value)
                    }
                    maxLength={MAX_CLUE_LEN}
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-[#050d2b] p-3 text-sm text-white focus:border-[#ffd84d] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="jeopardy-edit-answer"
                    className="block text-xs font-bold uppercase tracking-wider text-[#dbe4f7]"
                  >
                    Correct Answer / Response
                  </label>
                  <input
                    id="jeopardy-edit-answer"
                    type="text"
                    value={activeClueData.clue.answer}
                    onChange={(e) =>
                      handleUpdateClueField(modal.col, modal.row, "answer", e.target.value)
                    }
                    maxLength={MAX_ANSWER_LEN}
                    className="mt-1.5 w-full rounded-xl border border-white/20 bg-[#050d2b] px-3 py-2.5 text-sm text-white focus:border-[#ffd84d] focus:outline-none"
                  />
                </div>

                <label className="flex items-center gap-2.5 rounded-xl border border-[#ffd84d]/30 bg-[#0d1f61] px-3.5 py-2.5 text-sm font-bold text-[#ffe98a] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(activeClueData.clue.dailyDouble)}
                    onChange={(e) =>
                      handleUpdateClueField(modal.col, modal.row, "dailyDouble", e.target.checked)
                    }
                    className="h-4 w-4 accent-[#ffd84d]"
                  />
                  <span>★ Make this tile a Daily Double (opens wager modal)</span>
                </label>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-white/15">
                <button
                  type="button"
                  onClick={() => {
                    const flat = modal.col * JEOPARDY_ROWS + modal.row;
                    const total = cols * JEOPARDY_ROWS;
                    const prev = (flat - 1 + total) % total;
                    setModal({
                      kind: "edit-tile",
                      col: Math.floor(prev / JEOPARDY_ROWS),
                      row: prev % JEOPARDY_ROWS,
                    });
                  }}
                  className={actionBtn}
                >
                  ← Prev Tile
                </button>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="toy-press rounded-xl bg-[#ffd84d] px-4 py-2 text-xs sm:text-sm font-black text-[#071235]"
                >
                  Save &amp; Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const flat = modal.col * JEOPARDY_ROWS + modal.row;
                    const total = cols * JEOPARDY_ROWS;
                    const next = (flat + 1) % total;
                    setModal({
                      kind: "edit-tile",
                      col: Math.floor(next / JEOPARDY_ROWS),
                      row: next % JEOPARDY_ROWS,
                    });
                  }}
                  className={actionBtn}
                >
                  Next Tile →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Honest Independent Trademark Disclaimer */}
      <p
        data-jeopardy-disclaimer="true"
        className="mt-3 rounded-xl border border-white/12 bg-[#0a1024] px-4 py-2.5 text-center text-xs leading-relaxed text-[#cbd5e1]"
      >
        <strong className="text-white">Independent Jeopardy-style quiz board maker:</strong> This free classroom and
        party game tool is not affiliated with, sponsored by, or endorsed by Sony Pictures Television or Jeopardy!.
      </p>

      {/* 3-Card Play Next Cross-Link Bar */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL}
        items={TOY_PLAY_NEXT[PATH]}
      />
    </section>
  );
}
