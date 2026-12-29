"use client";

import { useMemo, useState } from "react";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  LAYOUT_OPTIONS,
  MAX_RAFFLE_TICKETS,
  PAPER_SPECS,
  RAFFLE_PRESETS,
  type RafflePresetId,
  type RaffleTicketConfig,
  type TicketPaperSize,
  type TicketPerPage,
  buildRaffleFilename,
  buildTicketNumbers,
  createConfigFromPreset,
  getLayoutSpec,
  getPageSlice,
  getPresetById,
  normalizeTicketRange,
  playTicketPrintSfx,
  playTicketTearSfx,
} from "@/lib/generators/raffleTicket";
import {
  canvasToPngBlob,
  exportRaffleTicketsPdf,
  renderTicketPageCanvas,
  triggerBrowserDownload,
} from "@/lib/generators/raffleTicketExport";
import { playToyClick } from "@/lib/toy/sfx";
import { track } from "@/lib/track";

const QUICK_COUNTS = [8, 24, 50, 100, 500] as const;

export default function RaffleTicketMakerTool() {
  const [config, setConfig] = useState<RaffleTicketConfig>(() =>
    createConfigFromPreset("school-fundraiser"),
  );
  const [pageIndex, setPageIndex] = useState(0);
  const [animTick, setAnimTick] = useState(0);
  const [status, setStatus] = useState("");
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [isExportingPng, setIsExportingPng] = useState(false);

  const theme = useMemo(() => getPresetById(config.presetId), [config.presetId]);
  const range = useMemo(
    () => normalizeTicketRange(config.startNumber, config.endNumber),
    [config.startNumber, config.endNumber],
  );
  const tickets = useMemo(
    () =>
      buildTicketNumbers({
        prefix: config.prefix,
        startNumber: range.start,
        endNumber: range.end,
      }),
    [config.prefix, range.start, range.end],
  );
  const layout = useMemo(() => getLayoutSpec(config.perPage), [config.perPage]);
  const pageSlice = useMemo(
    () => getPageSlice(tickets, pageIndex, config.perPage),
    [tickets, pageIndex, config.perPage],
  );

  const updateField = <K extends keyof RaffleTicketConfig>(
    key: K,
    value: RaffleTicketConfig[K],
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const applyPreset = (presetId: RafflePresetId) => {
    playTicketTearSfx();
    setConfig((prev) =>
      createConfigFromPreset(presetId, {
        perPage: prev.perPage,
        paperSize: prev.paperSize,
        startNumber: prev.startNumber,
        endNumber: prev.endNumber,
        showBuyerFields: prev.showBuyerFields,
        showCutGuides: prev.showCutGuides,
      }),
    );
    setPageIndex(0);
    setAnimTick((t) => t + 1);
    const p = getPresetById(presetId);
    setStatus(`Loaded ${p.name} theme (${range.count} tickets).`);
    track("raffle_ticket_maker_use", { action: "preset", preset: presetId });
  };

  const applyQuickCount = (count: number) => {
    playToyClick();
    const clampedEnd = Math.min(9999, range.start + count - 1);
    setConfig((prev) => ({ ...prev, endNumber: clampedEnd }));
    setPageIndex(0);
    setAnimTick((t) => t + 1);
    setStatus(`Updated range to ${count} sequential tickets.`);
    track("raffle_ticket_maker_use", { action: "quick_count", count });
  };

  const goToPage = (nextPage: number) => {
    const safe = Math.max(0, Math.min(pageSlice.totalPages - 1, nextPage));
    if (safe === pageSlice.pageIndex) return;
    playTicketTearSfx();
    setPageIndex(safe);
    setAnimTick((t) => t + 1);
  };

  const handleDownloadPdf = async () => {
    if (isExportingPdf) return;
    setIsExportingPdf(true);
    setPdfProgress({ current: 1, total: pageSlice.totalPages });
    setStatus(`Rendering ${pageSlice.totalPages}-page print-ready PDF locally…`);
    try {
      const normalizedConfig: RaffleTicketConfig = {
        ...config,
        startNumber: range.start,
        endNumber: range.end,
      };
      const blob = await exportRaffleTicketsPdf(normalizedConfig, (current, total) => {
        setPdfProgress({ current, total });
      });
      const filename = buildRaffleFilename(normalizedConfig, "pdf");
      triggerBrowserDownload(blob, filename);
      playTicketPrintSfx();
      setStatus(
        `Saved ${filename} (${range.count} tickets · ${pageSlice.totalPages} ${pageSlice.totalPages === 1 ? "page" : "pages"} · zero watermark).`,
      );
      track("raffle_ticket_maker_download", {
        format: "pdf",
        count: range.count,
        per_page: config.perPage,
        paper: config.paperSize,
      });
    } catch {
      setStatus("Could not build PDF in this browser. Try Download Page PNG or Print.");
    } finally {
      setIsExportingPdf(false);
      setPdfProgress(null);
    }
  };

  const handleDownloadPng = async () => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    try {
      const normalizedConfig: RaffleTicketConfig = {
        ...config,
        startNumber: range.start,
        endNumber: range.end,
      };
      const canvas = renderTicketPageCanvas(normalizedConfig, pageSlice.pageIndex);
      const blob = await canvasToPngBlob(canvas);
      const filename = buildRaffleFilename(normalizedConfig, "png", pageSlice.pageIndex + 1);
      triggerBrowserDownload(blob, filename);
      playTicketPrintSfx();
      setStatus(`Saved ${filename} (zero watermark, print-ready PNG).`);
      track("raffle_ticket_maker_download", {
        format: "png",
        count: pageSlice.items.length,
        per_page: config.perPage,
        paper: config.paperSize,
      });
    } catch {
      setStatus("Could not export PNG in this browser.");
    } finally {
      setIsExportingPng(false);
    }
  };

  const handlePrint = () => {
    playTicketPrintSfx();
    track("raffle_ticket_maker_download", {
      format: "print",
      count: pageSlice.items.length,
      per_page: config.perPage,
      paper: config.paperSize,
    });
    window.print();
  };

  const firstSerial = pageSlice.items[0] ?? "";
  const lastSerial = pageSlice.items[pageSlice.items.length - 1] ?? firstSerial;
  const compact = config.perPage >= 6;
  const inputCls =
    "w-full min-h-10 rounded-lg border border-white/15 bg-[#0e1222] px-3 py-2 text-sm text-[#f1f5ff] placeholder:text-[#94a3b8] focus:border-[#00e5ff] focus:outline-none focus:ring-1 focus:ring-[#00e5ff]";
  const labelCls = "block text-xs font-bold uppercase tracking-wider text-[#cbd5e1] mb-1";

  return (
    <div className="space-y-5" data-raffle-ticket-studio>
      <style>{`
        @keyframes rtSheetEnter {
          0% { opacity: 0.72; transform: translateY(6px) scale(0.992); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .rt-sheet-animate {
          animation: rtSheetEnter 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .rt-sheet-animate { animation: none; }
        }
        @media print {
          body * { visibility: hidden !important; }
          [data-raffle-print-sheet],
          [data-raffle-print-sheet] * { visibility: visible !important; }
          [data-raffle-print-sheet] {
            position: fixed !important;
            inset: 0 !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 12pt !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            z-index: 99999 !important;
          }
        }
      `}</style>

      {/* Preset Bar + SFX Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0e101c] p-3.5 sm:p-4 print:hidden">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Event presets">
          <span className="mr-1 text-xs font-extrabold uppercase tracking-[0.14em] text-[#b4bed8]">
            Presets
          </span>
          {RAFFLE_PRESETS.map((preset) => {
            const active = preset.id === config.presetId;
            return (
              <button
                key={preset.id}
                type="button"
                data-raffle-preset={preset.id}
                aria-pressed={active}
                onClick={() => applyPreset(preset.id)}
                className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                    : "border-white/15 bg-[#161a2e] text-[#f1f5ff] hover:border-white/35"
                }`}
              >
                <span aria-hidden="true">{preset.emoji}</span>
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>
        <ToySoundToggle toolType="raffle_ticket_maker" />
      </div>

      {/* Main Workspace Grid: Controls + Live Perforated Sheet Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* LEFT: Compact Ticket Builder Controls */}
        <div className="lg:col-span-5 rounded-2xl border border-white/12 bg-[#0e101c] p-4 sm:p-5 space-y-4 print:hidden">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <h2 className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#eef2ff]">
              Ticket Details
            </h2>
            <span className="rounded-full border border-[#00e5ff]/40 bg-[#0d2c38] px-2.5 py-0.5 text-[11px] font-bold text-[#e0fbff]">
              100% Local · No Upload
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="rt-event-title" className={labelCls}>
                Event Title
              </label>
              <input
                id="rt-event-title"
                type="text"
                maxLength={60}
                value={config.eventTitle}
                onChange={(e) => updateField("eventTitle", e.target.value)}
                placeholder="Annual School Fundraiser"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rt-org" className={labelCls}>
                  Organizer
                </label>
                <input
                  id="rt-org"
                  type="text"
                  maxLength={48}
                  value={config.organization}
                  onChange={(e) => updateField("organization", e.target.value)}
                  placeholder="Oakridge PTA"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="rt-price" className={labelCls}>
                  Ticket Price
                </label>
                <input
                  id="rt-price"
                  type="text"
                  maxLength={14}
                  value={config.price}
                  onChange={(e) => updateField("price", e.target.value)}
                  placeholder="$5"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="rt-prize" className={labelCls}>
                Prize Description
              </label>
              <input
                id="rt-prize"
                type="text"
                maxLength={85}
                value={config.prize}
                onChange={(e) => updateField("prize", e.target.value)}
                placeholder="Grand Prize: Gift Basket"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rt-datetime" className={labelCls}>
                  Date &amp; Time
                </label>
                <input
                  id="rt-datetime"
                  type="text"
                  maxLength={48}
                  value={config.dateTime}
                  onChange={(e) => updateField("dateTime", e.target.value)}
                  placeholder="Sat, May 16 · 3:00 PM"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="rt-venue" className={labelCls}>
                  Venue / Location
                </label>
                <input
                  id="rt-venue"
                  type="text"
                  maxLength={48}
                  value={config.venue}
                  onChange={(e) => updateField("venue", e.target.value)}
                  placeholder="School Courtyard"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Sequential Numbering */}
          <div className="border-t border-white/10 pt-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#eef2ff]">
                Sequential Numbering
              </span>
              <span className="text-xs font-semibold text-[#b4bed8]">
                {range.count} / {MAX_RAFFLE_TICKETS} max
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="rt-prefix" className={labelCls}>
                  Prefix
                </label>
                <input
                  id="rt-prefix"
                  type="text"
                  maxLength={10}
                  value={config.prefix}
                  onChange={(e) => updateField("prefix", e.target.value)}
                  placeholder="RT-"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="rt-start" className={labelCls}>
                  Start #
                </label>
                <input
                  id="rt-start"
                  type="number"
                  min={1}
                  max={9999}
                  value={config.startNumber}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updateField("startNumber", Number.isFinite(v) ? v : 1);
                    setPageIndex(0);
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="rt-end" className={labelCls}>
                  End #
                </label>
                <input
                  id="rt-end"
                  type="number"
                  min={1}
                  max={9999}
                  value={config.endNumber}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    updateField("endNumber", Number.isFinite(v) ? v : 1);
                    setPageIndex(0);
                  }}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#b4bed8] mr-1">Quick qty:</span>
              {QUICK_COUNTS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => applyQuickCount(cnt)}
                  className={`toy-press min-h-8 rounded-md border px-2.5 text-xs font-bold transition-colors ${
                    range.count === cnt
                      ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                      : "border-white/15 bg-[#161a2e] text-[#f1f5ff] hover:border-white/35"
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
            {range.clamped && (
              <p className="text-xs text-[#fde047]">
                Batch capped at {MAX_RAFFLE_TICKETS} tickets per PDF ({range.start}–{range.end}).
              </p>
            )}
          </div>

          {/* Layout & Paper Size */}
          <div className="border-t border-white/10 pt-3.5 space-y-3">
            <div>
              <span className={labelCls}>Tickets Per Page</span>
              <div className="grid grid-cols-4 gap-1.5">
                {LAYOUT_OPTIONS.map((opt) => {
                  const active = config.perPage === opt.perPage;
                  return (
                    <button
                      key={opt.perPage}
                      type="button"
                      data-raffle-layout={opt.perPage}
                      aria-pressed={active}
                      onClick={() => {
                        playToyClick();
                        updateField("perPage", opt.perPage as TicketPerPage);
                        setPageIndex(0);
                        setAnimTick((t) => t + 1);
                      }}
                      className={`toy-press min-h-10 rounded-lg border px-2 text-xs font-extrabold transition-colors ${
                        active
                          ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                          : "border-white/15 bg-[#161a2e] text-[#f1f5ff] hover:border-white/35"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(["letter", "a4"] as TicketPaperSize[]).map((size) => {
                const active = config.paperSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    data-raffle-paper={size}
                    aria-pressed={active}
                    onClick={() => {
                      playToyClick();
                      updateField("paperSize", size);
                      setAnimTick((t) => t + 1);
                    }}
                    className={`toy-press min-h-10 rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                      active
                        ? "border-[#00e5ff] bg-[#0d2c38] text-[#e0fbff]"
                        : "border-white/15 bg-[#161a2e] text-[#f1f5ff] hover:border-white/35"
                    }`}
                  >
                    {PAPER_SPECS[size].label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#e2e8f0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showBuyerFields}
                  onChange={(e) => updateField("showBuyerFields", e.target.checked)}
                  className="h-4 w-4 accent-[#00e5ff]"
                />
                Show stub Name/Phone/Email
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#e2e8f0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showCutGuides}
                  onChange={(e) => updateField("showCutGuides", e.target.checked)}
                  className="h-4 w-4 accent-[#00e5ff]"
                />
                Show cut guides
              </label>
            </div>
          </div>

          {/* Primary Export Actions */}
          <div className="border-t border-white/10 pt-3.5 space-y-2.5">
            <button
              type="button"
              data-raffle-download-pdf
              disabled={isExportingPdf}
              onClick={handleDownloadPdf}
              className="toy-press flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00e5ff] px-4 text-sm font-black text-[#08080f] shadow-[0_0_24px_rgba(0,229,255,0.22)] transition-colors hover:bg-[#5ceeff] disabled:opacity-70"
            >
              <span aria-hidden="true">📄</span>
              <span>
                {isExportingPdf && pdfProgress
                  ? `Building PDF (${pdfProgress.current}/${pdfProgress.total})…`
                  : `Download Print-Ready PDF (${pageSlice.totalPages} ${pageSlice.totalPages === 1 ? "page" : "pages"})`}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-raffle-download-png
                disabled={isExportingPng}
                onClick={handleDownloadPng}
                className="toy-press flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-[#161a2e] px-3 text-xs font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60 disabled:opacity-70"
              >
                <span aria-hidden="true">🖼️</span>
                <span>{isExportingPng ? "Saving…" : "Page PNG"}</span>
              </button>
              <button
                type="button"
                data-raffle-print
                onClick={handlePrint}
                className="toy-press flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-white/20 bg-[#161a2e] px-3 text-xs font-bold text-[#f1f5ff] hover:border-[#00e5ff]/60"
              >
                <span aria-hidden="true">🖨️</span>
                <span>Print Sheet</span>
              </button>
            </div>

            <p className="min-h-4 text-center text-xs text-[#b4bed8]" role="status" aria-live="polite">
              {status || "Zero watermark · Zero sign-up · Generated strictly in your browser"}
            </p>
          </div>
        </div>

        {/* RIGHT: Live Perforated Ticket Sheet Preview */}
        <div className="lg:col-span-7 space-y-3">
          {/* Preview Header + Pagination Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#0e101c] px-3.5 py-2.5 print:hidden">
            <div className="min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#eef2ff]">
                Live Sheet Preview
              </p>
              <p className="truncate text-xs text-[#b4bed8]">
                Showing {firstSerial} – {lastSerial} · {layout.label} on {PAPER_SPECS[config.paperSize].shortLabel}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous ticket page"
                disabled={pageSlice.pageIndex <= 0}
                onClick={() => goToPage(pageSlice.pageIndex - 1)}
                className="toy-press min-h-9 rounded-lg border border-white/15 bg-[#161a2e] px-3 text-xs font-bold text-[#f1f5ff] disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="min-w-[82px] text-center text-xs font-bold text-[#eef2ff]">
                Page {pageSlice.pageIndex + 1} / {pageSlice.totalPages}
              </span>
              <button
                type="button"
                aria-label="Next ticket page"
                disabled={pageSlice.pageIndex >= pageSlice.totalPages - 1}
                onClick={() => goToPage(pageSlice.pageIndex + 1)}
                className="toy-press min-h-9 rounded-lg border border-white/15 bg-[#161a2e] px-3 text-xs font-bold text-[#f1f5ff] disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          </div>

          {/* Paper Sheet Container (fixed aspect ratio prevents CLS) */}
          <div
            data-raffle-print-sheet
            data-raffle-preview
            className="mx-auto w-full rounded-xl bg-white p-3 sm:p-4 shadow-[0_20px_50px_rgba(0,0,0,0.45)] ring-1 ring-black/10"
            style={{
              aspectRatio: config.paperSize === "letter" ? "8.5 / 11" : "210 / 297",
            }}
          >
            <div
              key={`${config.presetId}-${config.perPage}-${pageSlice.pageIndex}-${animTick}`}
              className={`rt-sheet-animate grid h-full w-full ${
                layout.cols === 2 ? "grid-cols-2 gap-2.5" : "grid-cols-1 gap-3"
              }`}
              style={{
                gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
              }}
            >
              {pageSlice.items.map((serial) => (
                <article
                  key={serial}
                  className={`relative flex min-h-0 overflow-hidden rounded-lg transition-transform duration-150 hover:scale-[1.006] ${
                    config.showCutGuides ? "outline-1 outline-dashed outline-slate-300 outline-offset-[3px]" : ""
                  }`}
                  style={{
                    backgroundColor: theme.paper,
                    border: `1.5px solid ${theme.border}`,
                    color: theme.ink,
                  }}
                >
                  {/* Perforation semi-circular tear notches */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-white"
                    style={{
                      left: layout.cols === 1 ? "27%" : "29%",
                      border: `1.5px solid ${theme.border}`,
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2 z-10 h-4 w-4 -translate-x-1/2 rounded-full bg-white"
                    style={{
                      left: layout.cols === 1 ? "27%" : "29%",
                      border: `1.5px solid ${theme.border}`,
                    }}
                  />

                  {/* Left Organizer Keep-Stub */}
                  <div
                    className="relative flex flex-col justify-between min-w-0 overflow-hidden"
                    style={{
                      width: layout.cols === 1 ? "27%" : "29%",
                      backgroundColor: theme.stubBg,
                      borderRight: `2px dashed ${theme.primary}`,
                    }}
                  >
                    <div
                      className="px-1 py-1 text-center text-[8px] sm:text-[9px] font-black uppercase tracking-wider truncate"
                      style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                    >
                      Keep Stub
                    </div>

                    <div className="flex flex-1 flex-col justify-center gap-1 px-1.5 py-1 min-h-0">
                      <p
                        className="truncate text-[7px] sm:text-[8px] font-bold uppercase"
                        style={{ color: theme.mutedInk }}
                      >
                        {config.eventTitle || "Raffle Ticket"}
                      </p>
                      {config.showBuyerFields ? (
                        <div className={compact ? "space-y-1" : "space-y-1.5"}>
                          {["Name", "Phone", "Email"].map((fld) => (
                            <div key={fld} className="leading-none">
                              <span
                                className="block text-[6.5px] font-bold uppercase"
                                style={{ color: theme.mutedInk }}
                              >
                                {fld}
                              </span>
                              <span
                                className="block h-2 border-b"
                                style={{ borderColor: theme.border }}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p
                          className="text-center text-[8px] font-bold uppercase leading-tight"
                          style={{ color: theme.mutedInk }}
                        >
                          Drawing
                          <br />
                          Entry
                        </p>
                      )}
                    </div>

                    <div className="px-1.5 pb-1.5">
                      <div
                        className="rounded border px-1 py-0.5 text-center font-mono text-[8px] sm:text-[10px] font-extrabold truncate bg-white"
                        style={{ borderColor: theme.primary, color: theme.primary }}
                      >
                        {serial}
                      </div>
                    </div>
                  </div>

                  {/* Right Main Buyer Ticket */}
                  <div className="flex flex-1 flex-col min-w-0 justify-between overflow-hidden">
                    <div
                      className="flex items-center justify-between gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2"
                      style={{
                        backgroundColor: theme.primary,
                        borderBottom: `3px solid ${theme.accent}`,
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className="truncate text-[7px] sm:text-[8px] font-extrabold uppercase tracking-wider"
                          style={{ color: theme.accent }}
                        >
                          {config.organization || "Official Raffle"}
                        </p>
                        <p
                          className={`truncate font-black leading-tight ${
                            compact ? "text-[10px] sm:text-[11px]" : "text-xs sm:text-base"
                          }`}
                          style={{ color: theme.onPrimary }}
                        >
                          {config.eventTitle || "Raffle Ticket"}
                        </p>
                      </div>
                      {config.price.trim() && (
                        <span
                          className="shrink-0 rounded-md px-1.5 sm:px-2 py-0.5 font-black text-[10px] sm:text-xs"
                          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                        >
                          {config.price.trim()}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-center gap-0.5 px-2.5 sm:px-3 py-1 min-h-0">
                      <p
                        className={`line-clamp-2 font-extrabold leading-tight ${
                          compact ? "text-[8px] sm:text-[9px]" : "text-[10px] sm:text-xs"
                        }`}
                        style={{ color: theme.primary }}
                      >
                        {config.prize || "Grand Prize Giveaway"}
                      </p>
                      <p
                        className={`truncate font-semibold ${
                          compact ? "text-[7px]" : "text-[8.5px] sm:text-[10px]"
                        }`}
                        style={{ color: theme.ink }}
                      >
                        {config.dateTime}
                        {config.dateTime && config.venue ? " · " : ""}
                        {config.venue}
                      </p>
                    </div>

                    <div className="flex items-end justify-between gap-2 px-2.5 sm:px-3 pb-1.5 sm:pb-2">
                      <p
                        className="line-clamp-1 text-[6.5px] sm:text-[7.5px] leading-tight min-w-0"
                        style={{ color: theme.mutedInk }}
                      >
                        {config.footerNote}
                      </p>
                      <span
                        className="shrink-0 rounded px-1.5 sm:px-2 py-0.5 font-mono text-[8.5px] sm:text-[11px] font-extrabold"
                        style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
                      >
                        {serial}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-[#b4bed8] print:hidden">
            Tip: Cut along dashed outer guides, then fold or perforate along the tear line for easy stub collection.
          </p>
        </div>
      </div>

      {/* Seamless 3-Card Play Next Bar */}
      <ToyPlayNextBar
        from="/raffle-ticket-maker"
        toolType="raffle_ticket_maker"
        items={TOY_PLAY_NEXT["/raffle-ticket-maker"]}
      />
    </div>
  );
}
