"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  MAX_BACKUPS,
  MAX_WINNERS,
  MIN_BACKUPS,
  MIN_WINNERS,
  SAMPLE_GIVEAWAY_LINES,
  SAMPLE_GIVEAWAY_TEXT,
  drawGiveawayWinners,
  formatCertificateText,
  formatCertificateTimestamp,
  prepareGiveawayPool,
  type GiveawayDrawResult,
} from "@/lib/generators/instagramGiveaway";

const HISTORY_STORAGE_KEY = "rt_ig_giveaway_history_v1";
const HISTORY_CHANGE_EVENT = "rt:ig-giveaway-history-change";
const ENTRIES_STORAGE_KEY = "rt_ig_giveaway_entries_v1";

function subscribeHistory(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === HISTORY_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(HISTORY_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(HISTORY_CHANGE_EVENT, callback);
  };
}

function getHistorySnapshot(): string {
  try {
    return window.localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerHistorySnapshot(): string {
  return "[]";
}

function writeHistory(next: GiveawayDrawResult[]): void {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 8)));
    window.dispatchEvent(new Event(HISTORY_CHANGE_EVENT));
  } catch {
    // Ignore private-mode or quota storage errors
  }
}

function parseHistory(raw: string): GiveawayDrawResult[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GiveawayDrawResult =>
        Boolean(item) &&
        typeof item.drawId === "string" &&
        typeof item.timestampIso === "string" &&
        Array.isArray(item.winners),
    );
  } catch {
    return [];
  }
}

function truncateLine(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Pure browser Canvas PNG exporter for Instagram Stories / Feed proof posting. */
function downloadCertificatePng(result: GiveawayDrawResult): boolean {
  try {
    const width = 1080;
    const winnerRows = result.winners.length;
    const backupRows = result.backups.length;
    const height = Math.max(
      1080,
      540 + winnerRows * 74 + (backupRows > 0 ? 78 + backupRows * 56 : 0),
    );

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#0b0b18");
    bg.addColorStop(0.5, "#141028");
    bg.addColorStop(1, "#090e1c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle neon glow accents
    const glow1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 380);
    glow1.addColorStop(0, "rgba(255, 45, 120, 0.24)");
    glow1.addColorStop(1, "rgba(255, 45, 120, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, width, height);

    const glow2 = ctx.createRadialGradient(900, height - 180, 20, 900, height - 180, 420);
    glow2.addColorStop(0, "rgba(0, 229, 255, 0.20)");
    glow2.addColorStop(1, "rgba(0, 229, 255, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, width, height);

    // Outer certificate frame
    drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 32);
    ctx.fillStyle = "rgba(15, 16, 31, 0.88)";
    ctx.fill();
    ctx.lineWidth = 3;
    const borderGrad = ctx.createLinearGradient(48, 48, width - 48, height - 48);
    borderGrad.addColorStop(0, "#ff2d78");
    borderGrad.addColorStop(0.5, "#b14eff");
    borderGrad.addColorStop(1, "#00e5ff");
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // Header badge
    drawRoundedRect(ctx, 88, 92, 340, 44, 22);
    ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
    ctx.stroke();

    ctx.fillStyle = "#00e5ff";
    ctx.font = "700 20px system-ui, -apple-system, sans-serif";
    ctx.fillText("OFFICIAL WINNER CERTIFICATE", 112, 121);

    // Draw ID top right
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 22px ui-monospace, SFMono-Regular, monospace";
    ctx.textAlign = "right";
    ctx.fillText(result.drawId, width - 92, 122);
    ctx.textAlign = "left";

    // Title
    ctx.fillStyle = "#eef2ff";
    ctx.font = "800 48px system-ui, -apple-system, sans-serif";
    ctx.fillText(truncateLine(result.title, 34), 88, 204);

    // Timestamp & stats strip
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Drawn: ${formatCertificateTimestamp(result.timestampIso)}`, 88, 250);

    const statsLine = `${result.totalParsed} comments parsed  ·  ${result.eligibleCount} eligible entrants${
      result.removeDuplicates ? `  ·  ${result.duplicatesRemoved} dupes removed` : ""
    }${result.keywordFilter ? `  ·  Filter: ${truncateLine(result.keywordFilter, 18)}` : ""}`;
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(statsLine, 88, 288);

    // Divider
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(88, 316, width - 176, 2);

    // Winners section
    let y = 368;
    ctx.fillStyle = "#ffe234";
    ctx.font = "700 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      result.winners.length === 1 ? "WINNER" : `WINNERS (${result.winners.length})`,
      88,
      y,
    );
    y += 22;

    for (let i = 0; i < result.winners.length; i++) {
      const w = result.winners[i];
      drawRoundedRect(ctx, 88, y, width - 176, 62, 16);
      ctx.fillStyle = i === 0 ? "rgba(255, 45, 120, 0.16)" : "rgba(255, 255, 255, 0.05)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = i === 0 ? "rgba(255, 45, 120, 0.55)" : "rgba(255, 255, 255, 0.12)";
      ctx.stroke();

      ctx.fillStyle = "#ffe234";
      ctx.font = "800 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(`#${i + 1}`, 112, y + 40);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 28px system-ui, -apple-system, sans-serif";
      ctx.fillText(truncateLine(w.handle, 28), 174, y + 40);

      if (w.comment) {
        ctx.fillStyle = "#94a3b8";
        ctx.font = "400 20px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(truncateLine(`"${w.comment}"`, 38), width - 112, y + 39);
        ctx.textAlign = "left";
      }
      y += 74;
    }

    // Backups section
    if (result.backups.length > 0) {
      y += 18;
      ctx.fillStyle = "#00e5ff";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.fillText(`BACKUP ${result.backups.length === 1 ? "WINNER" : `WINNERS (${result.backups.length})`}`, 88, y);
      y += 18;

      for (let i = 0; i < result.backups.length; i++) {
        const b = result.backups[i];
        drawRoundedRect(ctx, 88, y, width - 176, 46, 12);
        ctx.fillStyle = "rgba(0, 229, 255, 0.07)";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(0, 229, 255, 0.25)";
        ctx.stroke();

        ctx.fillStyle = "#00e5ff";
        ctx.font = "700 21px system-ui, -apple-system, sans-serif";
        ctx.fillText(`Reserve #${i + 1}`, 112, y + 30);

        ctx.fillStyle = "#eef2ff";
        ctx.font = "600 23px system-ui, -apple-system, sans-serif";
        ctx.fillText(truncateLine(b.handle, 30), 246, y + 30);

        y += 56;
      }
    }

    // Footer verification stamp
    ctx.fillStyle = "#64748b";
    ctx.font = "500 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      "Fair browser Web Crypto draw · No login · randomtopics.app/instagram-giveaway-picker",
      88,
      height - 86,
    );

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `winner-certificate-${result.drawId.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}

const QUICK_FILTER_CHIPS = ["#giveaway", "#holiday2026", "#win"] as const;

export default function InstagramGiveawayPicker() {
  const [rawText, setRawText] = useState<string>(SAMPLE_GIVEAWAY_TEXT);
  const [winnerCount, setWinnerCount] = useState<number>(1);
  const [backupCount, setBackupCount] = useState<number>(1);
  const [removeDuplicates, setRemoveDuplicates] = useState<boolean>(true);
  const [keywordFilter, setKeywordFilter] = useState<string>("");
  const [excludeHandles, setExcludeHandles] = useState<string>("");
  const [giveawayTitle, setGiveawayTitle] = useState<string>("Instagram Giveaway");

  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollingHandle, setRollingHandle] = useState<string>("");
  const [rollingStep, setRollingStep] = useState<number>(0);
  const [result, setResult] = useState<GiveawayDrawResult | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const rawHistory = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot,
  );
  const history = useMemo(() => parseHistory(rawHistory), [rawHistory]);

  const rollTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
      if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current !== null) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  const poolStats = useMemo(
    () =>
      prepareGiveawayPool(rawText, {
        removeDuplicates,
        keywordFilter,
        excludeHandles,
      }),
    [rawText, removeDuplicates, keywordFilter, excludeHandles],
  );

  const updateEntriesText = useCallback((next: string) => {
    setRawText(next);
    try {
      window.localStorage.setItem(ENTRIES_STORAGE_KEY, next);
    } catch {
      // Ignore storage quota / private browsing errors
    }
  }, []);

  const handleLoadSamples = useCallback(() => {
    updateEntriesText(SAMPLE_GIVEAWAY_TEXT);
    setKeywordFilter("");
    setExcludeHandles("");
    setRemoveDuplicates(true);
    showFeedback(`Loaded ${SAMPLE_GIVEAWAY_LINES.length} sample Instagram comments (with duplicates & #hashtags)!`);
  }, [updateEntriesText, showFeedback]);

  const handleClear = useCallback(() => {
    updateEntriesText("");
    setResult(null);
    showFeedback("Cleared entry box — paste your Instagram comments or @handles.");
  }, [updateEntriesText, showFeedback]);

  const handleImportFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      if (file.size > 1_000_000) {
        showFeedback("File too large (1 MB max).");
        return;
      }
      try {
        const text = await file.text();
        updateEntriesText(text);
        const imported = prepareGiveawayPool(text, { removeDuplicates, keywordFilter, excludeHandles });
        showFeedback(`Imported ${imported.totalParsed} entries (${imported.eligible.length} eligible).`);
      } catch {
        showFeedback("Could not read that file. Try .txt or .csv.");
      }
    },
    [excludeHandles, keywordFilter, removeDuplicates, showFeedback, updateEntriesText],
  );

  const handlePickWinners = useCallback(() => {
    if (isRolling) return;
    if (poolStats.eligible.length === 0) {
      showFeedback(
        poolStats.totalParsed === 0
          ? "Paste comments or click Try 100 Sample Entries first."
          : "No entries match your active #hashtag or exclusion filter.",
      );
      return;
    }

    const drawn = drawGiveawayWinners(poolStats.eligible, winnerCount, backupCount, {
      title: giveawayTitle,
      totalParsed: poolStats.totalParsed,
      duplicatesRemoved: poolStats.duplicatesRemoved,
      keywordFilter,
      removeDuplicates,
    });

    const finalize = () => {
      setIsRolling(false);
      setRollingHandle("");
      setResult(drawn);
      writeHistory([drawn, ...history]);
      track("generate_success", {
        tool_type: "instagram_giveaway_picker",
        winner_count: drawn.winners.length,
        backup_count: drawn.backups.length,
        eligible_count: drawn.eligibleCount,
        deduplicated: removeDuplicates,
        has_keyword_filter: Boolean(keywordFilter.trim()),
      });
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || poolStats.eligible.length < 2) {
      finalize();
      return;
    }

    // Decelerating reel/wheel reveal animation (~1.35s total)
    setIsRolling(true);
    const totalFrames = 18;
    const pool = poolStats.eligible;

    const runFrame = (frame: number) => {
      if (frame >= totalFrames) {
        rollTimerRef.current = null;
        finalize();
        return;
      }
      const preview = pool[(frame * 7 + Math.floor(Math.random() * pool.length)) % pool.length];
      setRollingHandle(preview.handle);
      setRollingStep(frame + 1);
      // Ease-out delay: 42ms -> 135ms
      const delay = Math.round(42 + Math.pow(frame / totalFrames, 2.2) * 100);
      rollTimerRef.current = window.setTimeout(() => runFrame(frame + 1), delay);
    };

    runFrame(0);
  }, [
    isRolling,
    poolStats,
    winnerCount,
    backupCount,
    giveawayTitle,
    keywordFilter,
    removeDuplicates,
    history,
    showFeedback,
  ]);

  const handleCopyCertificate = useCallback(async () => {
    if (!result) return;
    const text = formatCertificateText(result);
    if (await copyText(text)) {
      showFeedback("Copied Winner Certificate announcement to clipboard!");
      track("copy_result", { tool_type: "instagram_giveaway_picker", format: "certificate_text" });
    } else {
      showFeedback("Copy blocked by browser — select text manually.");
    }
  }, [result, showFeedback]);

  const handleDownloadPng = useCallback(() => {
    if (!result) return;
    const ok = downloadCertificatePng(result);
    if (ok) {
      showFeedback("Downloaded Winner Certificate PNG for Instagram Stories!");
      track("copy_result", { tool_type: "instagram_giveaway_picker", format: "certificate_png" });
    } else {
      showFeedback("PNG export unavailable — take a screenshot of the Winner Certificate card.");
    }
  }, [result, showFeedback]);

  const handleClearHistory = useCallback(() => {
    writeHistory([]);
    showFeedback("Cleared saved draw history.");
  }, [showFeedback]);

  const selectClass =
    "w-full rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--neon-cyan)] focus:outline-none";
  const inputClass =
    "w-full rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none";

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
      <div className="glass-card p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
        {/* PR #431 Above-the-Fold Primary CTA Bar — order-1 guarantees instant visibility on 390px & 1280px */}
        <div className="order-1 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handlePickWinners}
            disabled={isRolling || poolStats.eligible.length === 0}
            data-pick-winners-btn
            className="btn-generate w-full sm:w-auto sm:flex-1 px-6 py-3.5 rounded-xl font-extrabold text-base sm:text-lg tracking-wide cursor-pointer disabled:opacity-50"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {isRolling
              ? "Picking Fair Winner…"
              : winnerCount === 1
                ? "🎉 Pick Random Winner"
                : `🎉 Pick ${winnerCount} Random Winners`}
          </button>
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={handleLoadSamples}
              data-sample-entries-btn
              className="rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-3.5 py-2.5 text-xs sm:text-sm font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.16)] transition-colors cursor-pointer whitespace-nowrap"
            >
              Try 100 Sample Entries
            </button>
            <span
              data-eligible-pill
              className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap"
            >
              <strong className="text-[var(--neon-green)]">{poolStats.eligible.length}</strong> eligible
            </span>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="order-2 rounded-xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs sm:text-sm text-[var(--neon-cyan)]"
          >
            {feedback}
          </div>
        )}

        {/* Rolling Animation & Screenshot-Ready Winner Certificate Stage */}
        {(isRolling || result) && (
          <div className="order-3" aria-live="polite">
            {isRolling ? (
              <div
                data-rolling-stage
                className="rounded-2xl border border-[var(--neon-pink)]/45 bg-gradient-to-br from-[rgba(255,45,120,0.14)] via-[rgba(177,78,255,0.12)] to-[rgba(0,229,255,0.12)] p-6 sm:p-8 text-center"
              >
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)] mb-4">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--neon-pink)] animate-ping" />
                  Spinning {poolStats.eligible.length} Eligible Entrants
                </div>
                <div
                  className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight truncate px-2"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {rollingHandle || "@..."}
                </div>
                <div className="mt-5 h-2 w-full max-w-md mx-auto rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--neon-pink)] via-[var(--neon-purple)] to-[var(--neon-cyan)] transition-all duration-75"
                    style={{ width: `${Math.min(100, Math.round((rollingStep / 18) * 100))}%` }}
                  />
                </div>
              </div>
            ) : result ? (
              <div
                data-winner-certificate
                className="rounded-2xl border-2 border-[var(--neon-cyan)]/45 bg-gradient-to-br from-[#0e0f22] via-[#15112c] to-[#0a1324] p-5 sm:p-7 shadow-[0_0_32px_rgba(0,229,255,0.12)]"
              >
                {/* Certificate Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--neon-cyan)]">
                      ✓ Winner Certificate
                    </span>
                    <span className="text-xs text-[var(--text-muted)] font-mono">{result.drawId}</span>
                  </div>
                  <time
                    dateTime={result.timestampIso}
                    className="text-xs text-[var(--text-secondary)]"
                  >
                    {formatCertificateTimestamp(result.timestampIso)}
                  </time>
                </div>

                {/* Title & Draw Proof Metrics */}
                <div className="mt-4">
                  <h2
                    className="text-xl sm:text-2xl font-extrabold text-white"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {result.title}
                  </h2>
                  <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <p className="text-[var(--text-muted)]">Total Comments</p>
                      <p className="font-bold text-sm text-white mt-0.5">{result.totalParsed}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <p className="text-[var(--text-muted)]">Eligible Pool</p>
                      <p className="font-bold text-sm text-[var(--neon-green)] mt-0.5">{result.eligibleCount}</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <p className="text-[var(--text-muted)]">Deduplicated</p>
                      <p className="font-bold text-sm text-white mt-0.5">
                        {result.removeDuplicates ? `Yes (−${result.duplicatesRemoved})` : "Allowed"}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
                      <p className="text-[var(--text-muted)]">Keyword Filter</p>
                      <p className="font-bold text-sm text-[var(--neon-cyan)] mt-0.5 truncate">
                        {result.keywordFilter || "None"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Primary Winners */}
                <div className="mt-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-yellow)] mb-2.5">
                    🏆 {result.winners.length === 1 ? "Official Winner" : `Official Winners (${result.winners.length})`}
                  </p>
                  <ul className="space-y-2" data-winner-list>
                    {result.winners.map((winner, idx) => (
                      <li
                        key={`${winner.id}-${idx}`}
                        className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 ${
                          idx === 0
                            ? "border-[var(--neon-pink)]/55 bg-[rgba(255,45,120,0.12)]"
                            : "border-white/15 bg-white/[0.04]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--neon-yellow)]/20 text-xs font-extrabold text-[var(--neon-yellow)]">
                            #{idx + 1}
                          </span>
                          <span
                            className="text-lg sm:text-xl font-extrabold text-white truncate"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {winner.handle}
                          </span>
                        </div>
                        {winner.comment && (
                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] sm:text-right sm:max-w-md break-words">
                            &ldquo;{winner.comment}&rdquo;
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Backup / Reserve Winners */}
                {result.backups.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)] mb-2">
                      🛟 Backup {result.backups.length === 1 ? "Winner" : `Winners (${result.backups.length})`} (if unclaimed)
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2" data-backup-list>
                      {result.backups.map((backup, idx) => (
                        <li
                          key={`${backup.id}-backup-${idx}`}
                          className="rounded-xl border border-[var(--neon-cyan)]/25 bg-[rgba(0,229,255,0.05)] px-3.5 py-2.5 flex flex-col gap-0.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--neon-cyan)] shrink-0">
                              Backup #{idx + 1}
                            </span>
                            <span className="text-sm font-bold text-white truncate">{backup.handle}</span>
                          </div>
                          {backup.comment && (
                            <p className="text-xs text-[var(--text-muted)] truncate">
                              &ldquo;{backup.comment}&rdquo;
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Proof Footer + Export Actions */}
                <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Fair browser Web Crypto draw · randomtopics.app/instagram-giveaway-picker
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyCertificate}
                      data-copy-certificate-btn
                      className="rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3.5 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] transition-colors cursor-pointer"
                    >
                      Copy Announcement
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      data-download-certificate-btn
                      className="rounded-xl border border-[var(--neon-pink)]/45 bg-[rgba(255,45,120,0.12)] px-3.5 py-2 text-xs font-bold text-[#ff7aa8] hover:bg-[rgba(255,45,120,0.2)] transition-colors cursor-pointer"
                    >
                      Save Certificate PNG
                    </button>
                    <button
                      type="button"
                      onClick={handlePickWinners}
                      className="rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-white/35 hover:text-white transition-colors cursor-pointer"
                    >
                      Re-draw
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Draw Rules Row */}
        <div className="order-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="ig-winner-count" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Winners (1–10)
            </label>
            <select
              id="ig-winner-count"
              value={winnerCount}
              onChange={(e) => setWinnerCount(Number(e.target.value))}
              className={selectClass}
            >
              {Array.from({ length: MAX_WINNERS - MIN_WINNERS + 1 }, (_, idx) => MIN_WINNERS + idx).map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "winner" : "winners"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ig-backup-count" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Backup Winners (0–5)
            </label>
            <select
              id="ig-backup-count"
              value={backupCount}
              onChange={(e) => setBackupCount(Number(e.target.value))}
              className={selectClass}
            >
              {Array.from({ length: MAX_BACKUPS - MIN_BACKUPS + 1 }, (_, idx) => MIN_BACKUPS + idx).map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "No backups" : `${n} ${n === 1 ? "backup" : "backups"}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col justify-end">
            <label
              htmlFor="ig-remove-duplicates"
              className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-primary)] cursor-pointer hover:border-[var(--neon-cyan)]/40 transition-colors"
            >
              <span className="flex items-center gap-2 font-medium">
                <input
                  id="ig-remove-duplicates"
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="h-4 w-4 accent-[var(--neon-cyan)] cursor-pointer"
                />
                Remove Duplicates
              </span>
              {removeDuplicates && poolStats.duplicatesRemoved > 0 && (
                <span className="rounded-full bg-[var(--neon-pink)]/20 px-2 py-0.5 text-[11px] font-bold text-[#ff7aa8]">
                  −{poolStats.duplicatesRemoved}
                </span>
              )}
            </label>
          </div>
        </div>

        {/* Keyword / #hashtag Filter + Certificate Title */}
        <div className="order-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ig-keyword-filter" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Filter by Keyword or #hashtag (optional)
            </label>
            <input
              id="ig-keyword-filter"
              type="text"
              value={keywordFilter}
              onChange={(e) => setKeywordFilter(e.target.value)}
              placeholder="e.g. #giveaway or #holiday2026"
              className={inputClass}
            />
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {QUICK_FILTER_CHIPS.map((chip) => {
                const active = keywordFilter.trim().toLowerCase() === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setKeywordFilter(active ? "" : chip)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--neon-cyan)] text-slate-950"
                        : "border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
              {keywordFilter && (
                <button
                  type="button"
                  onClick={() => setKeywordFilter("")}
                  className="text-[11px] text-[var(--text-muted)] hover:text-white underline cursor-pointer ml-1"
                >
                  Clear filter
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="ig-giveaway-title" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Certificate Title
              </label>
              <input
                id="ig-giveaway-title"
                type="text"
                maxLength={60}
                value={giveawayTitle}
                onChange={(e) => setGiveawayTitle(e.target.value)}
                placeholder="Instagram Giveaway"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ig-exclude-handles" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Exclude @handles
              </label>
              <input
                id="ig-exclude-handles"
                type="text"
                value={excludeHandles}
                onChange={(e) => setExcludeHandles(e.target.value)}
                placeholder="@host, @brand"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Paste Instagram Comments / @handles Box */}
        <div className="order-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="ig-giveaway-entries"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
            >
              Paste Instagram Comments or @usernames
            </label>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="cursor-pointer text-[var(--neon-cyan)] hover:underline font-medium">
                Import CSV/TXT
                <input
                  type="file"
                  accept=".txt,.csv,text/plain,text/csv"
                  className="sr-only"
                  onChange={(e) => {
                    void handleImportFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {rawText && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[var(--text-secondary)] hover:text-white cursor-pointer"
                >
                  Clear box
                </button>
              )}
            </div>
          </div>
          <textarea
            id="ig-giveaway-entries"
            value={rawText}
            onChange={(e) => updateEntriesText(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder={"@maya.bakes: Count me in! #giveaway\n@liam_shoots: Love this prize! #win\n@chloe.creates"}
            className="w-full rounded-xl border border-white/15 bg-[var(--bg-secondary)] px-3.5 py-2.5 font-mono text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1" data-entry-stats>
              <span>
                <strong className="text-[var(--text-primary)]">{poolStats.totalParsed}</strong> parsed
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">{poolStats.uniqueHandleCount}</strong> unique @handles
              </span>
              {removeDuplicates && poolStats.duplicatesRemoved > 0 && (
                <span className="text-[#ff7aa8]">
                  <strong>{poolStats.duplicatesRemoved}</strong> duplicates removed
                </span>
              )}
              {poolStats.filteredOut > 0 && (
                <span className="text-amber-300">
                  <strong>{poolStats.filteredOut}</strong> filtered out
                </span>
              )}
              {poolStats.excludedCount > 0 && (
                <span className="text-amber-300">
                  <strong>{poolStats.excludedCount}</strong> excluded
                </span>
              )}
            </div>
            <span>100% local in your browser · No Instagram login or API</span>
          </div>
        </div>

        {/* Recent Draws Local History */}
        {history.length > 0 && (
          <div className="order-7 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Recent Saved Draws ({history.length})
              </h3>
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-xs text-[var(--text-muted)] hover:text-white cursor-pointer"
              >
                Clear history
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {history.slice(0, 4).map((item) => (
                <button
                  key={item.drawId}
                  type="button"
                  onClick={() => setResult(item)}
                  className="text-left rounded-xl border border-white/10 bg-white/[0.03] hover:border-[var(--neon-cyan)]/40 px-3.5 py-2.5 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-[var(--neon-cyan)]">{item.drawId}</span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {item.eligibleCount} entrants
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white truncate mt-0.5">
                    🏆 {item.winners.map((w) => w.handle).join(", ")}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
