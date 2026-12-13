"use client";

import { useCallback, useMemo, useState } from "react";
import { track } from "@/lib/track";
import {
  BULK_EXPORT_DEFAULT_COUNT,
  BULK_EXPORT_PRESET_COUNTS,
  formatBulkNamesCsv,
  formatBulkNamesTxt,
  generateBulkRandomNames,
  getBulkNamePoolSize,
  type BulkGenderFilter,
  type BulkNameRow,
} from "@/lib/generators/bulkRandomNames";

const GENDER_OPTIONS: { value: BulkGenderFilter; label: string }[] = [
  { value: "all", label: "All genders" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
];

const PREVIEW_HEAD = 10;
const PREVIEW_TAIL = 2;

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function BulkRandomNameExporter() {
  const [count, setCount] = useState<number>(BULK_EXPORT_DEFAULT_COUNT);
  const [gender, setGender] = useState<BulkGenderFilter>("all");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<BulkNameRow[] | null>(null);
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const [lastDownloaded, setLastDownloaded] = useState<"csv" | "txt" | null>(null);

  const poolSize = useMemo(() => getBulkNamePoolSize(gender), [gender]);
  const effectiveCount = Math.min(count, poolSize);

  const runGenerate = useCallback(
    (after?: (generated: BulkNameRow[]) => void) => {
      if (busy) return;
      setBusy(true);
      setLastDownloaded(null);
      window.requestAnimationFrame(() => {
        const start = performance.now();
        const result = generateBulkRandomNames({ count, gender });
        const elapsed = Math.max(1, Math.round(performance.now() - start));
        setRows(result.rows);
        setLastDurationMs(elapsed);
        setBusy(false);
        track("bulk_name_generate", {
          tool_type: "random_name_generator",
          requested_count: count,
          result_count: result.rows.length,
          gender,
          duration_ms: elapsed,
        });
        if (after) after(result.rows);
      });
    },
    [busy, count, gender],
  );

  const exportFile = useCallback(
    (format: "csv" | "txt") => {
      const doDownload = (list: BulkNameRow[]) => {
        const content = format === "csv" ? formatBulkNamesCsv(list) : formatBulkNamesTxt(list);
        const blob =
          format === "csv"
            ? new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" })
            : new Blob([content], { type: "text/plain;charset=utf-8" });
        const filename = `random-full-names-${list.length}-${gender}.${format}`;
        triggerDownload(blob, filename);
        setLastDownloaded(format);
        track("bulk_name_export", {
          tool_type: "random_name_generator",
          format,
          result_count: list.length,
          gender,
        });
      };

      if (rows && rows.length === effectiveCount) {
        doDownload(rows);
      } else {
        runGenerate(doDownload);
      }
    },
    [effectiveCount, gender, rows, runGenerate],
  );

  const handleCountChange = (nextCount: number) => {
    setCount(nextCount);
    setRows(null);
    setLastDownloaded(null);
  };

  const handleGenderChange = (nextGender: BulkGenderFilter) => {
    setGender(nextGender);
    setRows(null);
    setLastDownloaded(null);
  };

  return (
    <section
      id="bulk-export-10k"
      aria-labelledby="bulk-export-heading"
      className="max-w-3xl mx-auto px-4 sm:px-6 mt-6"
    >
      <div className="glass-card p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="bulk-export-heading"
              className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Bulk Export: 10,000 Unique Random Full Names
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Generate up to 10,000 distinct first + last names in one click and download as CSV or TXT. Runs 100% locally in your browser — instant, free, zero duplicates.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] text-[var(--neon-cyan)] whitespace-nowrap">
            0 duplicates · In-browser
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Quantity</p>
            <div className="flex flex-wrap gap-2">
              {BULK_EXPORT_PRESET_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => handleCountChange(n)}
                  aria-pressed={count === n}
                  className={`min-h-11 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                    count === n
                      ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                      : "border-white/10 text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {n.toLocaleString("en-US")} names
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Gender</p>
            <div className="flex flex-wrap gap-2">
              {GENDER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleGenderChange(opt.value)}
                  aria-pressed={gender === opt.value}
                  className={`min-h-11 px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                    gender === opt.value
                      ? "border-[var(--neon-cyan)]/60 bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                      : "border-white/10 text-[var(--text-muted)] hover:border-white/25 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => runGenerate()}
            disabled={busy}
            className="btn-generate disabled:opacity-50"
            data-testid="bulk-generate-btn"
          >
            {busy ? "Generating…" : `Generate ${effectiveCount.toLocaleString("en-US")} Unique Names`}
          </button>
          <button
            type="button"
            onClick={() => exportFile("csv")}
            disabled={busy}
            data-testid="bulk-export-csv"
            className="min-h-11 px-4 py-2 rounded-xl text-sm font-semibold border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.16)] transition-colors disabled:opacity-50"
          >
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => exportFile("txt")}
            disabled={busy}
            data-testid="bulk-export-txt"
            className="min-h-11 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 bg-white/5 text-[var(--text-primary)] hover:border-white/30 hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            Download TXT
          </button>
        </div>

        <p
          className="text-xs text-[var(--text-muted)] min-h-[1.25rem]"
          aria-live="polite"
          data-testid="bulk-export-status"
        >
          {rows
            ? `Ready: ${rows.length.toLocaleString("en-US")} unique full names generated in ${lastDurationMs ?? 1} ms${
                lastDownloaded ? ` · ${lastDownloaded.toUpperCase()} downloaded ✓` : " · click Download CSV or TXT"
              }`
            : `${poolSize.toLocaleString("en-US")} unique full names available across 24 countries · CSV includes full_name, first_name, last_name, gender, origin`}
        </p>

        {rows && rows.length > 0 && (
          <div
            className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-2"
            data-testid="bulk-export-preview"
          >
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
              Preview (showing first {Math.min(PREVIEW_HEAD, rows.length)} &amp; last {Math.min(PREVIEW_TAIL, rows.length)} of{" "}
              {rows.length.toLocaleString("en-US")})
            </p>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-[var(--text-primary)]">
              {rows.slice(0, PREVIEW_HEAD).map((row, idx) => (
                <li key={`${idx}-${row.fullName}`} className="flex items-baseline justify-between gap-2">
                  <span className="truncate">
                    <span className="text-xs text-[var(--text-muted)] mr-1.5">{idx + 1}.</span>
                    {row.fullName}
                  </span>
                  <span className="text-xs text-[var(--text-muted)] shrink-0">{row.origin}</span>
                </li>
              ))}
            </ol>
            {rows.length > PREVIEW_HEAD + PREVIEW_TAIL && (
              <p className="text-xs text-[var(--text-muted)] text-center py-1">
                … {(rows.length - PREVIEW_HEAD - PREVIEW_TAIL).toLocaleString("en-US")} more unique full names in download …
              </p>
            )}
            {rows.length > PREVIEW_HEAD && (
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-[var(--text-primary)]">
                {rows.slice(-PREVIEW_TAIL).map((row, offset) => {
                  const idx = rows.length - PREVIEW_TAIL + offset;
                  return (
                    <li key={`${idx}-${row.fullName}`} className="flex items-baseline justify-between gap-2">
                      <span className="truncate">
                        <span className="text-xs text-[var(--text-muted)] mr-1.5">{idx + 1}.</span>
                        {row.fullName}
                      </span>
                      <span className="text-xs text-[var(--text-muted)] shrink-0">{row.origin}</span>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
