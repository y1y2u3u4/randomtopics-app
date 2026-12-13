"use client";

import { useMemo, useState } from "react";
import {
  BANQUET_TABLE_SIZES,
  ROUND_TABLE_SIZES,
  SEATING_PRESETS,
  SeatingLayout,
  SeatingOptions,
  SeatingPreset,
  clampGridDimension,
  findKeepApartConflicts,
  generateSeatingAssignment,
  getSeatMetadata,
  parseGuestNames,
  parseKeepApartRules,
  seatingToCsv,
  swapSeats,
} from "@/lib/generators/seatingChart";
import { track } from "@/lib/track";

/** Deterministic PRNG for clean SSR-safe initial layout (zero hydration mismatch). */
function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const INITIAL_PRESET = SEATING_PRESETS[0];

const INITIAL_OPTIONS: SeatingOptions = {
  layout: INITIAL_PRESET.layout,
  rows: INITIAL_PRESET.rows,
  cols: INITIAL_PRESET.cols,
  seatsPerTable: INITIAL_PRESET.seatsPerTable,
};

function buildInitialSeats(): { seats: (string | null)[]; unseated: string[] } {
  const res = generateSeatingAssignment(
    INITIAL_PRESET.names,
    INITIAL_OPTIONS,
    parseKeepApartRules(INITIAL_PRESET.keepApartText),
    seededRng(1402),
  );
  return { seats: res.seats, unseated: res.unseated };
}

export default function SeatingChartApp() {
  const initialData = useMemo(() => buildInitialSeats(), []);

  const [chartTitle, setChartTitle] = useState<string>("Classroom Seating Chart");
  const [rosterText, setRosterText] = useState<string>(INITIAL_PRESET.names.join("\n"));
  const [keepApartText, setKeepApartText] = useState<string>(INITIAL_PRESET.keepApartText);
  const [layout, setLayout] = useState<SeatingLayout>(INITIAL_PRESET.layout);
  const [rows, setRows] = useState<number>(INITIAL_PRESET.rows);
  const [cols, setCols] = useState<number>(INITIAL_PRESET.cols);
  const [seatsPerTable, setSeatsPerTable] = useState<number>(INITIAL_PRESET.seatsPerTable);
  const [activePresetId, setActivePresetId] = useState<string | null>(INITIAL_PRESET.id);

  const [seats, setSeats] = useState<(string | null)[]>(initialData.seats);
  const [unseated, setUnseated] = useState<string[]>(initialData.unseated);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [swapNotice, setSwapNotice] = useState<string | null>(null);
  const [csvFeedback, setCsvFeedback] = useState<string | null>(null);
  const [shuffleCount, setShuffleCount] = useState<number>(0);

  const names = useMemo(() => parseGuestNames(rosterText), [rosterText]);
  const rules = useMemo(() => parseKeepApartRules(keepApartText), [keepApartText]);

  const options: SeatingOptions = useMemo(
    () => ({ layout, rows, cols, seatsPerTable }),
    [layout, rows, cols, seatsPerTable],
  );

  const conflicts = useMemo(
    () => findKeepApartConflicts(seats, options, rules),
    [seats, options, rules],
  );

  const conflictSeatIndices = useMemo(() => {
    const set = new Set<number>();
    for (const c of conflicts) {
      set.add(c.seatA);
      set.add(c.seatB);
    }
    return set;
  }, [conflicts]);

  const seatedCount = useMemo(
    () => seats.filter((s): s is string => Boolean(s)).length,
    [seats],
  );

  const runAssignment = (
    nextNames: string[],
    nextOptions: SeatingOptions,
    nextRulesText: string,
    emitAnalytics: boolean,
  ) => {
    const parsedRules = parseKeepApartRules(nextRulesText);
    const res = generateSeatingAssignment(nextNames, nextOptions, parsedRules);
    setSeats(res.seats);
    setUnseated(res.unseated);
    setSelectedSeat(null);
    setSwapNotice(null);
    setShuffleCount((c) => c + 1);
    if (emitAnalytics) {
      track("generate_success", {
        generator: "seating-chart-generator",
        layout: nextOptions.layout,
        guest_count: nextNames.length,
        rule_count: parsedRules.length,
      });
    }
  };

  const handleLoadPreset = (preset: SeatingPreset) => {
    const nextRoster = preset.names.join("\n");
    const nextOptions: SeatingOptions = {
      layout: preset.layout,
      rows: preset.rows,
      cols: preset.cols,
      seatsPerTable: preset.seatsPerTable,
    };
    setActivePresetId(preset.id);
    setChartTitle(
      preset.layout === "classroom"
        ? "Classroom Seating Chart"
        : preset.layout === "round"
          ? "Wedding Reception Seating Chart"
          : "Dinner Party Banquet Chart",
    );
    setRosterText(nextRoster);
    setKeepApartText(preset.keepApartText);
    setLayout(preset.layout);
    setRows(preset.rows);
    setCols(preset.cols);
    setSeatsPerTable(preset.seatsPerTable);
    runAssignment(preset.names, nextOptions, preset.keepApartText, true);
  };

  const handleLayoutSwitch = (nextLayout: SeatingLayout) => {
    if (nextLayout === layout) return;
    const nextSpt =
      nextLayout === "round"
        ? (ROUND_TABLE_SIZES as readonly number[]).includes(seatsPerTable)
          ? seatsPerTable
          : 8
        : nextLayout === "banquet"
          ? (BANQUET_TABLE_SIZES as readonly number[]).includes(seatsPerTable)
            ? seatsPerTable
            : 12
          : seatsPerTable;

    const nextRows =
      nextLayout === "classroom"
        ? clampGridDimension(Math.max(rows, Math.ceil(Math.max(1, names.length) / cols)), 2, 10)
        : rows;

    const nextOptions: SeatingOptions = {
      layout: nextLayout,
      rows: nextRows,
      cols,
      seatsPerTable: nextSpt,
    };
    setLayout(nextLayout);
    setRows(nextRows);
    setSeatsPerTable(nextSpt);
    runAssignment(names, nextOptions, keepApartText, true);
  };

  const handleClassroomDimChange = (nextRowsRaw: number, nextColsRaw: number) => {
    const nextRows = clampGridDimension(nextRowsRaw, 2, 10);
    const nextCols = clampGridDimension(nextColsRaw, 2, 10);
    setRows(nextRows);
    setCols(nextCols);
    const nextOptions: SeatingOptions = { layout: "classroom", rows: nextRows, cols: nextCols, seatsPerTable };
    runAssignment(names, nextOptions, keepApartText, false);
  };

  const handleSeatsPerTableChange = (nextSpt: number) => {
    setSeatsPerTable(nextSpt);
    const nextOptions: SeatingOptions = { layout, rows, cols, seatsPerTable: nextSpt };
    runAssignment(names, nextOptions, keepApartText, false);
  };

  const handleShuffle = () => {
    runAssignment(names, options, keepApartText, true);
  };

  const handleAutoFitClassroom = () => {
    if (layout !== "classroom" || names.length <= rows * cols) return;
    const neededRows = clampGridDimension(Math.ceil(names.length / cols), 2, 10);
    const neededCols =
      neededRows * cols >= names.length
        ? cols
        : clampGridDimension(Math.ceil(names.length / neededRows), 2, 10);
    handleClassroomDimChange(neededRows, neededCols);
  };

  const handleSeatClick = (index: number) => {
    if (selectedSeat === null) {
      setSelectedSeat(index);
      setSwapNotice(null);
      return;
    }
    if (selectedSeat === index) {
      setSelectedSeat(null);
      return;
    }
    const nameA = seats[selectedSeat] ?? "Empty Seat";
    const nameB = seats[index] ?? "Empty Seat";
    const metaA = getSeatMetadata(selectedSeat, options);
    const metaB = getSeatMetadata(index, options);
    const nextSeats = swapSeats(seats, selectedSeat, index);
    setSeats(nextSeats);
    setSelectedSeat(null);
    setSwapNotice(`Swapped ${nameA} (${metaA.position}) ↔ ${nameB} (${metaB.position})`);
    track("generate_success", {
      generator: "seating-chart-generator",
      action: "manual_swap",
      layout,
    });
  };

  const handleExportCsv = () => {
    const csv = seatingToCsv(seats, options);
    try {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `seating-chart-${layout}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setCsvFeedback(`Exported ${seatedCount} seats to seating-chart-${layout}.csv`);
      window.setTimeout(() => setCsvFeedback(null), 3200);
    } catch {
      setCsvFeedback("CSV ready");
    }
    track("copy_result", {
      generator: "seating-chart-generator",
      action: "export_csv",
      layout,
    });
  };

  const handlePrint = () => {
    setSelectedSeat(null);
    track("copy_result", {
      generator: "seating-chart-generator",
      action: "print_pdf",
      layout,
    });
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const tableCount =
    layout === "classroom"
      ? 1
      : Math.max(1, Math.ceil(seats.length / seatsPerTable));

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
      {/* ── Control Panel (Hidden in @media print) ── */}
      <div className="glass-card p-5 sm:p-7 mb-6 space-y-5" data-seating-controls>
        {/* 1-Click Presets */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="control-label mb-1">1-Click Sample Events</p>
            <p className="text-xs text-[var(--text-muted)]">
              Load a ready-to-edit roster &amp; keep-apart rules in one tap
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SEATING_PRESETS.map((preset) => {
              const active = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-preset-id={preset.id}
                  onClick={() => handleLoadPreset(preset)}
                  className={`category-tag text-xs font-semibold flex items-center gap-1.5 ${
                    active ? "active" : ""
                  }`}
                >
                  <span aria-hidden="true">{preset.emoji}</span>
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Tabs + Layout Options */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-white/[0.06]">
          <div className="lg:col-span-7 space-y-2">
            <p className="control-label">Seating Layout</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(
                [
                  { id: "classroom", label: "Classroom Grid", emoji: "🏫", sub: "Rows × Cols + Board" },
                  { id: "round", label: "Wedding Round Tables", emoji: "💍", sub: "6, 8, or 10 / table" },
                  { id: "banquet", label: "Banquet Long Tables", emoji: "🍽️", sub: "Double-sided rows" },
                ] as const
              ).map((tab) => {
                const isActive = layout === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-layout-btn={tab.id}
                    aria-pressed={isActive}
                    onClick={() => handleLayoutSwitch(tab.id)}
                    className={`mode-chip text-left px-3.5 py-2.5 flex flex-col gap-0.5 ${
                      isActive ? "active" : ""
                    }`}
                  >
                    <span className="text-sm font-bold flex items-center gap-1.5">
                      <span aria-hidden="true">{tab.emoji}</span>
                      <span>{tab.label}</span>
                    </span>
                    <span className="text-[11px] opacity-75">{tab.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-2">
            <p className="control-label">
              {layout === "classroom"
                ? "Grid Dimensions (Rows × Columns)"
                : layout === "round"
                  ? "Guests per Round Table"
                  : "Seats per Long Banquet Table"}
            </p>
            {layout === "classroom" ? (
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Rows</span>
                  <select
                    id="classroom-rows"
                    value={rows}
                    onChange={(e) => handleClassroomDimChange(Number(e.target.value), cols)}
                    className="rounded-lg bg-[rgba(255,255,255,0.05)] border border-white/15 px-2.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n} className="bg-[#0e0e1a]">
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="text-[var(--text-muted)] text-xs font-bold">×</span>
                <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>Cols</span>
                  <select
                    id="classroom-cols"
                    value={cols}
                    onChange={(e) => handleClassroomDimChange(rows, Number(e.target.value))}
                    className="rounded-lg bg-[rgba(255,255,255,0.05)] border border-white/15 px-2.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--neon-cyan)]"
                  >
                    {[2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                      <option key={n} value={n} className="bg-[#0e0e1a]">
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="text-xs text-[var(--text-muted)]">
                  ({rows * cols} desks)
                </span>
              </div>
            ) : layout === "round" ? (
              <div className="flex flex-wrap gap-2">
                {ROUND_TABLE_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    data-table-size={size}
                    aria-pressed={seatsPerTable === size}
                    onClick={() => handleSeatsPerTableChange(size)}
                    className={`depth-btn ${seatsPerTable === size ? "active" : ""}`}
                  >
                    {size} per table
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {BANQUET_TABLE_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    data-table-size={size}
                    aria-pressed={seatsPerTable === size}
                    onClick={() => handleSeatsPerTableChange(size)}
                    className={`depth-btn ${seatsPerTable === size ? "active" : ""}`}
                  >
                    {size} seats ({size / 2} / side)
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Inputs: Roster + Keep Apart Rules + Chart Title */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-2 border-t border-white/[0.06]">
          <div className="md:col-span-7 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="seating-roster-input" className="control-label">
                Guest / Student List (1 Name per Line)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-[var(--neon-cyan)]" data-guest-count>
                  {names.length} {names.length === 1 ? "person" : "people"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRosterText("");
                    setActivePresetId(null);
                    runAssignment([], options, keepApartText, false);
                  }}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] underline"
                >
                  Clear
                </button>
              </div>
            </div>
            <textarea
              id="seating-roster-input"
              rows={5}
              value={rosterText}
              onChange={(e) => {
                const next = e.target.value;
                setRosterText(next);
                setActivePresetId(null);
                const parsed = parseGuestNames(next);
                runAssignment(parsed, options, keepApartText, false);
              }}
              placeholder={"Alex Rivera\nJordan Brooks\nMaya Patel\nLiam Chen"}
              className="w-full rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-cyan)] resize-y"
            />
          </div>

          <div className="md:col-span-5 flex flex-col gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="keep-apart-input" className="control-label">
                  Keep Apart Rules (1 Pair / Line)
                </label>
                <span className="text-xs text-[var(--text-muted)]">
                  {rules.length} {rules.length === 1 ? "rule" : "rules"}
                </span>
              </div>
              <textarea
                id="keep-apart-input"
                rows={3}
                value={keepApartText}
                onChange={(e) => {
                  const next = e.target.value;
                  setKeepApartText(next);
                  runAssignment(names, options, next, false);
                }}
                placeholder={"Alex, Jordan\nLiam, Noah"}
                className="w-full rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-pink)] resize-y"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="seating-chart-title" className="control-label">
                Printable Chart Title
              </label>
              <input
                id="seating-chart-title"
                type="text"
                value={chartTitle}
                onChange={(e) => setChartTitle(e.target.value)}
                placeholder="e.g. Period 3 Science or Reception Floor Plan"
                className="w-full rounded-xl bg-[rgba(8,8,15,0.65)] border border-white/10 px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-cyan)]"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons + Status Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-shuffle-seats
              onClick={handleShuffle}
              disabled={names.length === 0}
              className="btn-generate !py-2.5 !px-6 !text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              🔀 Shuffle Seats
            </button>
            <button
              type="button"
              data-print-chart
              onClick={handlePrint}
              disabled={seatedCount === 0}
              className="mode-chip !py-2.5 !px-4 text-xs sm:text-sm font-semibold text-[var(--text-primary)] disabled:opacity-40"
            >
              🖨️ Print / Save PDF
            </button>
            <button
              type="button"
              data-export-csv
              onClick={handleExportCsv}
              disabled={seatedCount === 0}
              className="mode-chip !py-2.5 !px-4 text-xs sm:text-sm font-semibold text-[var(--text-primary)] disabled:opacity-40"
            >
              📥 Export CSV
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {rules.length > 0 && (
              <span
                data-rule-status={conflicts.length === 0 ? "ok" : "conflict"}
                className={`px-3 py-1 rounded-full border font-semibold ${
                  conflicts.length === 0
                    ? "border-[var(--neon-green)]/40 bg-[rgba(0,255,136,0.1)] text-[var(--neon-green)]"
                    : "border-[var(--neon-orange)]/50 bg-[rgba(255,107,53,0.14)] text-[var(--neon-orange)]"
                }`}
              >
                {conflicts.length === 0
                  ? `✓ All ${rules.length} Keep-Apart ${rules.length === 1 ? "Rule" : "Rules"} Met`
                  : `⚠ ${conflicts.length} Keep-Apart ${conflicts.length === 1 ? "Conflict" : "Conflicts"}`}
              </span>
            )}
            <span className="text-[var(--text-muted)]">
              💡 Click any 2 seats to swap
            </span>
          </div>
        </div>

        {/* Dynamic feedback banners */}
        {(selectedSeat !== null || swapNotice || csvFeedback || unseated.length > 0 || conflicts.length > 0) && (
          <div className="space-y-2">
            {selectedSeat !== null && (
              <div
                data-swap-banner
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs text-[var(--text-primary)]"
              >
                <span>
                  Selected{" "}
                  <strong className="text-[var(--neon-cyan)]">
                    {seats[selectedSeat] ?? "Empty Seat"}
                  </strong>{" "}
                  ({getSeatMetadata(selectedSeat, options).position}) — click any
                  other seat to swap.
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSeat(null)}
                  className="text-[var(--neon-cyan)] underline font-semibold"
                >
                  Cancel
                </button>
              </div>
            )}

            {swapNotice && (
              <div
                data-swap-notice
                className="rounded-xl border border-[var(--neon-green)]/30 bg-[rgba(0,255,136,0.08)] px-3.5 py-2 text-xs text-[var(--neon-green)] font-medium"
              >
                ✓ {swapNotice}
              </div>
            )}

            {csvFeedback && (
              <div
                data-csv-notice
                className="rounded-xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.08)] px-3.5 py-2 text-xs text-[var(--neon-cyan)] font-medium"
              >
                ✓ {csvFeedback}
              </div>
            )}

            {unseated.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--neon-yellow)]/40 bg-[rgba(255,226,52,0.08)] px-3.5 py-2 text-xs text-[var(--neon-yellow)]">
                <span>
                  {unseated.length} {unseated.length === 1 ? "person" : "people"} couldn&apos;t
                  fit in {rows}×{cols} ({rows * cols} desks):{" "}
                  <strong>{unseated.slice(0, 6).join(", ")}</strong>
                  {unseated.length > 6 ? ` +${unseated.length - 6} more` : ""}.
                </span>
                <button
                  type="button"
                  onClick={handleAutoFitClassroom}
                  className="underline font-bold"
                >
                  Auto-fit Grid
                </button>
              </div>
            )}

            {conflicts.length > 0 && (
              <div className="rounded-xl border border-[var(--neon-orange)]/40 bg-[rgba(255,107,53,0.1)] px-3.5 py-2 text-xs text-[var(--neon-orange)] space-y-1">
                <p className="font-semibold">
                  Keep-Apart alert (click Shuffle Seats or swap seats manually to resolve):
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  {conflicts.map((c, idx) => (
                    <li key={idx}>
                      <strong>{c.rule.a}</strong> &amp; <strong>{c.rule.b}</strong>:{" "}
                      {c.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Visual Seating Chart Canvas (Printable Area) ── */}
      <div
        className="glass-card p-5 sm:p-7"
        data-seating-print
        data-active-layout={layout}
        data-shuffle-count={shuffleCount}
      >
        {/* Screen + Print Chart Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-white/[0.08] seating-print-header">
          <div>
            <h2
              className="text-lg sm:text-xl font-bold text-[var(--text-primary)] seating-print-title"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {chartTitle.trim() || "Seating Chart"}
            </h2>
            <p className="text-xs text-[var(--text-muted)] seating-print-sub">
              {layout === "classroom"
                ? `Classroom Grid (${rows} rows × ${cols} columns)`
                : layout === "round"
                  ? `Wedding Round Tables (${tableCount} ${tableCount === 1 ? "table" : "tables"} · up to ${seatsPerTable} per table)`
                  : `Banquet Long Tables (${tableCount} ${tableCount === 1 ? "table" : "tables"} · ${seatsPerTable / 2} seats per side)`}{" "}
              · {seatedCount} seated
            </p>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)] seating-print-brand">
            randomtopics.app/seating-chart-generator
          </span>
        </div>

        {names.length === 0 ? (
          <div className="py-12 text-center text-sm text-[var(--text-muted)]">
            Paste at least one name above—or tap one of the 1-click sample events—to build your seating chart.
          </div>
        ) : layout === "classroom" ? (
          /* ── 1. CLASSROOM GRID LAYOUT ── */
          <div className="space-y-5">
            <div
              data-front-board
              className="mx-auto max-w-md rounded-xl border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] py-2.5 px-4 text-center seating-front-board"
            >
              <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[var(--neon-cyan)]">
                📋 Front Board / Teacher Desk
              </span>
            </div>

            <div className="overflow-x-auto pb-2">
              <div
                className="grid gap-2.5 mx-auto"
                style={{
                  gridTemplateColumns: `repeat(${cols}, minmax(108px, 1fr))`,
                  minWidth: cols > 3 ? `${cols * 116}px` : undefined,
                }}
              >
                {seats.map((guest, idx) => {
                  const meta = getSeatMetadata(idx, options);
                  const isSelected = selectedSeat === idx;
                  const hasConflict = conflictSeatIndices.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-seat-index={idx}
                      data-seat-guest={guest ?? ""}
                      aria-pressed={isSelected}
                      onClick={() => handleSeatClick(idx)}
                      className={`seating-seat-card rounded-xl p-2.5 text-left transition-all border cursor-pointer min-h-[68px] flex flex-col justify-between ${
                        isSelected
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] shadow-[0_0_16px_rgba(0,229,255,0.3)] scale-[1.02]"
                          : hasConflict
                            ? "border-[var(--neon-orange)] bg-[rgba(255,107,53,0.14)]"
                            : guest
                              ? "border-white/10 bg-[rgba(255,255,255,0.04)] hover:border-[var(--neon-cyan)]/45 hover:bg-[rgba(255,255,255,0.07)]"
                              : "border-dashed border-white/10 bg-transparent hover:border-white/25 opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-[var(--text-muted)]">
                        <span>{meta.position}</span>
                        {hasConflict && <span aria-label="Conflict">⚠</span>}
                        {isSelected && <span className="text-[var(--neon-cyan)]">SWAP</span>}
                      </div>
                      <p
                        className={`text-xs sm:text-sm font-semibold leading-snug break-words ${
                          guest ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] italic"
                        }`}
                      >
                        {guest ?? "Empty"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : layout === "round" ? (
          /* ── 2. WEDDING ROUND TABLES LAYOUT ── */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5" data-round-tables-grid>
            {Array.from({ length: tableCount }, (_, tIdx) => {
              const start = tIdx * seatsPerTable;
              const tableSeats = seats.slice(start, start + seatsPerTable);
              const occupiedAtTable = tableSeats.filter(Boolean).length;
              const leftCount = Math.ceil(tableSeats.length / 2);
              const leftSeats = tableSeats.slice(0, leftCount);
              const rightSeats = tableSeats.slice(leftCount);

              return (
                <div
                  key={tIdx}
                  data-round-table={tIdx + 1}
                  className="seating-table-card rounded-2xl border border-white/10 bg-[rgba(255,255,255,0.025)] p-4 flex flex-col gap-3"
                >
                  {/* Table Title Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      Table {tIdx + 1}
                    </span>
                    <span className="text-xs font-mono text-[var(--neon-cyan)]">
                      {occupiedAtTable}/{seatsPerTable} seated
                    </span>
                  </div>

                  {/* Round Table Centerpiece + Flanking Seat Arcs */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="space-y-1.5">
                      {leftSeats.map((guest, localIdx) => {
                        const globalIdx = start + localIdx;
                        const isSelected = selectedSeat === globalIdx;
                        const hasConflict = conflictSeatIndices.has(globalIdx);
                        return (
                          <button
                            key={globalIdx}
                            type="button"
                            data-seat-index={globalIdx}
                            data-seat-guest={guest ?? ""}
                            aria-pressed={isSelected}
                            onClick={() => handleSeatClick(globalIdx)}
                            className={`seating-seat-card w-full rounded-lg px-2.5 py-2 text-left border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)]"
                                : hasConflict
                                  ? "border-[var(--neon-orange)] bg-[rgba(255,107,53,0.16)]"
                                  : guest
                                    ? "border-white/10 bg-[rgba(255,255,255,0.04)] hover:border-[var(--neon-cyan)]/45"
                                    : "border-dashed border-white/10 opacity-60 hover:border-white/25"
                            }`}
                          >
                            <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                              S{localIdx + 1}
                            </span>
                            <span
                              className={`text-xs font-semibold truncate flex-1 ${
                                guest ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] italic"
                              }`}
                            >
                              {guest ?? "Empty"}
                            </span>
                            {hasConflict && <span className="text-[11px]">⚠</span>}
                          </button>
                        );
                      })}
                    </div>

                    {/* Visual Circular Table Medallion */}
                    <div className="seating-round-circle mx-auto w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[var(--neon-pink)]/45 bg-[radial-gradient(circle,rgba(255,45,120,0.14),rgba(177,78,255,0.06))] flex flex-col items-center justify-center text-center shadow-[0_0_24px_rgba(255,45,120,0.12)] shrink-0">
                      <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        Round
                      </span>
                      <span
                        className="text-base font-extrabold text-[var(--text-primary)]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        Table {tIdx + 1}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--neon-pink)]">
                        {occupiedAtTable} guests
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {rightSeats.map((guest, rOffset) => {
                        const localIdx = leftCount + rOffset;
                        const globalIdx = start + localIdx;
                        const isSelected = selectedSeat === globalIdx;
                        const hasConflict = conflictSeatIndices.has(globalIdx);
                        return (
                          <button
                            key={globalIdx}
                            type="button"
                            data-seat-index={globalIdx}
                            data-seat-guest={guest ?? ""}
                            aria-pressed={isSelected}
                            onClick={() => handleSeatClick(globalIdx)}
                            className={`seating-seat-card w-full rounded-lg px-2.5 py-2 text-left border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                              isSelected
                                ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)]"
                                : hasConflict
                                  ? "border-[var(--neon-orange)] bg-[rgba(255,107,53,0.16)]"
                                  : guest
                                    ? "border-white/10 bg-[rgba(255,255,255,0.04)] hover:border-[var(--neon-cyan)]/45"
                                    : "border-dashed border-white/10 opacity-60 hover:border-white/25"
                            }`}
                          >
                            <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                              S{localIdx + 1}
                            </span>
                            <span
                              className={`text-xs font-semibold truncate flex-1 ${
                                guest ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] italic"
                              }`}
                            >
                              {guest ?? "Empty"}
                            </span>
                            {hasConflict && <span className="text-[11px]">⚠</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── 3. BANQUET LONG TABLES LAYOUT ── */
          <div className="space-y-6" data-banquet-tables-list>
            {Array.from({ length: tableCount }, (_, tIdx) => {
              const start = tIdx * seatsPerTable;
              const half = seatsPerTable / 2;
              const sideA = seats.slice(start, start + half);
              const sideB = seats.slice(start + half, start + seatsPerTable);
              const occupiedAtTable = seats.slice(start, start + seatsPerTable).filter(Boolean).length;

              return (
                <div
                  key={tIdx}
                  data-banquet-table={tIdx + 1}
                  className="seating-table-card rounded-2xl border border-white/10 bg-[rgba(255,255,255,0.025)] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[var(--text-primary)]">
                      Banquet Table {tIdx + 1}
                    </span>
                    <span className="text-xs font-mono text-[var(--neon-cyan)]">
                      {occupiedAtTable}/{seatsPerTable} seated ({half} per side)
                    </span>
                  </div>

                  <div className="overflow-x-auto pb-1">
                    <div
                      className="space-y-2.5"
                      style={{ minWidth: half > 3 ? `${half * 116}px` : undefined }}
                    >
                      {/* Side A (Top Row) */}
                      <div
                        className="grid gap-2"
                        style={{ gridTemplateColumns: `repeat(${half}, minmax(108px, 1fr))` }}
                      >
                        {sideA.map((guest, localIdx) => {
                          const globalIdx = start + localIdx;
                          const isSelected = selectedSeat === globalIdx;
                          const hasConflict = conflictSeatIndices.has(globalIdx);
                          return (
                            <button
                              key={globalIdx}
                              type="button"
                              data-seat-index={globalIdx}
                              data-seat-guest={guest ?? ""}
                              aria-pressed={isSelected}
                              onClick={() => handleSeatClick(globalIdx)}
                              className={`seating-seat-card rounded-xl p-2.5 text-left border transition-all cursor-pointer min-h-[60px] flex flex-col justify-between ${
                                isSelected
                                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)]"
                                  : hasConflict
                                    ? "border-[var(--neon-orange)] bg-[rgba(255,107,53,0.16)]"
                                    : guest
                                      ? "border-white/10 bg-[rgba(255,255,255,0.04)] hover:border-[var(--neon-cyan)]/45"
                                      : "border-dashed border-white/10 opacity-60 hover:border-white/25"
                              }`}
                            >
                              <span className="text-[10px] font-mono text-[var(--text-muted)] flex justify-between">
                                <span>Side A · {localIdx + 1}</span>
                                {hasConflict && <span>⚠</span>}
                              </span>
                              <span
                                className={`text-xs font-semibold break-words ${
                                  guest ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] italic"
                                }`}
                              >
                                {guest ?? "Empty"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Banquet Table Surface */}
                      <div className="seating-banquet-surface rounded-xl border border-[var(--neon-purple)]/40 bg-[linear-gradient(90deg,rgba(177,78,255,0.12),rgba(0,229,255,0.12),rgba(177,78,255,0.12))] py-3 px-4 text-center">
                        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                          Banquet Table {tIdx + 1} · Long Table Surface
                        </span>
                      </div>

                      {/* Side B (Bottom Row) */}
                      <div
                        className="grid gap-2"
                        style={{ gridTemplateColumns: `repeat(${half}, minmax(108px, 1fr))` }}
                      >
                        {sideB.map((guest, localIdx) => {
                          const globalIdx = start + half + localIdx;
                          const isSelected = selectedSeat === globalIdx;
                          const hasConflict = conflictSeatIndices.has(globalIdx);
                          return (
                            <button
                              key={globalIdx}
                              type="button"
                              data-seat-index={globalIdx}
                              data-seat-guest={guest ?? ""}
                              aria-pressed={isSelected}
                              onClick={() => handleSeatClick(globalIdx)}
                              className={`seating-seat-card rounded-xl p-2.5 text-left border transition-all cursor-pointer min-h-[60px] flex flex-col justify-between ${
                                isSelected
                                  ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.18)]"
                                  : hasConflict
                                    ? "border-[var(--neon-orange)] bg-[rgba(255,107,53,0.16)]"
                                    : guest
                                      ? "border-white/10 bg-[rgba(255,255,255,0.04)] hover:border-[var(--neon-cyan)]/45"
                                      : "border-dashed border-white/10 opacity-60 hover:border-white/25"
                              }`}
                            >
                              <span className="text-[10px] font-mono text-[var(--text-muted)] flex justify-between">
                                <span>Side B · {localIdx + 1}</span>
                                {hasConflict && <span>⚠</span>}
                              </span>
                              <span
                                className={`text-xs font-semibold break-words ${
                                  guest ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] italic"
                                }`}
                              >
                                {guest ?? "Empty"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
