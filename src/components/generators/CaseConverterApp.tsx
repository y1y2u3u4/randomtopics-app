"use client";

import { useMemo, useState } from "react";
import {
  CASE_MODES,
  CaseModeId,
  SAMPLE_TEXT,
  computeTextStats,
  convertCase,
} from "@/lib/generators/caseConverter";
import { track } from "@/lib/track";

const MAX_UNDO_HISTORY = 30;

export default function CaseConverterApp() {
  const [text, setText] = useState<string>("");
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [activeMode, setActiveMode] = useState<CaseModeId | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const stats = useMemo(() => computeTextStats(text), [text]);

  const pushUndo = (previous: string) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_UNDO_HISTORY - 1)), previous]);
  };

  const handleConvert = (mode: CaseModeId) => {
    const source = text.length > 0 ? text : SAMPLE_TEXT;
    const converted = convertCase(source, mode);
    if (converted !== text) {
      pushUndo(text);
      setText(converted);
    }
    setActiveMode(mode);
    setCopied(false);
    const meta = CASE_MODES.find((m) => m.id === mode);
    setStatusMessage(
      text.length === 0
        ? `Loaded sample text and converted to ${meta?.label ?? mode}.`
        : `Converted to ${meta?.label ?? mode}.`,
    );
    track("generate_success", {
      generator: "case-converter",
      mode,
    });
  };

  const handleLoadSample = () => {
    if (text !== SAMPLE_TEXT) {
      pushUndo(text);
      setText(SAMPLE_TEXT);
    }
    setActiveMode(null);
    setCopied(false);
    setStatusMessage("Sample text loaded — click any of the 8 formats to convert.");
    track("generate_success", {
      generator: "case-converter",
      action: "sample_text",
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setText(previous);
    setActiveMode(null);
    setCopied(false);
    setStatusMessage("Undid last change.");
  };

  const handleClear = () => {
    if (!text) return;
    pushUndo(text);
    setText("");
    setActiveMode(null);
    setCopied(false);
    setStatusMessage("Cleared editor. Click Undo to restore.");
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setStatusMessage("Copied converted text to clipboard.");
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
    track("copy_result", {
      generator: "case-converter",
      mode: activeMode ?? "raw",
    });
    track("generate_success", {
      generator: "case-converter",
      action: "copy_result",
    });
  };

  const handleDownloadTxt = () => {
    if (!text) return;
    const filename = activeMode
      ? `case-converter-${activeMode}.txt`
      : "case-converter-output.txt";
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded ${filename}.`);
    track("generate_success", {
      generator: "case-converter",
      action: "download_txt",
    });
  };

  return (
    <section
      className="max-w-4xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
      data-case-converter-app
    >
      <div className="glass-card p-5 sm:p-7 space-y-5">
        {/* Top Utility Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <label htmlFor="case-converter-textarea" className="control-label">
            Paste or Type Your Text
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-case-sample
              onClick={handleLoadSample}
              className="category-tag text-xs font-semibold"
            >
              Sample Text
            </button>
            <button
              type="button"
              data-case-undo
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="category-tag text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Undo{undoStack.length > 0 ? ` (${undoStack.length})` : ""}
            </button>
            <button
              type="button"
              data-case-clear
              disabled={text.length === 0}
              onClick={handleClear}
              className="category-tag text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Text Editor */}
        <textarea
          id="case-converter-textarea"
          data-case-textarea
          rows={7}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setCopied(false);
          }}
          placeholder="Paste a headline, essay, ACCIDENTAL CAPS LOCK text, or variable names here — or click 'Sample Text' to try all 8 formats instantly..."
          className="w-full rounded-2xl bg-[rgba(8,8,15,0.75)] border border-white/15 p-4 text-sm sm:text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/65 focus:outline-none focus:border-[var(--neon-cyan)] resize-y min-h-[170px]"
        />

        {/* 8 Instant 1-Click Conversion Buttons */}
        <div className="space-y-2.5">
          <p className="control-label">8 Instant 1-Click Case Conversions</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CASE_MODES.map((mode) => {
              const isActive = activeMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  data-case-mode={mode.id}
                  aria-pressed={isActive}
                  title={mode.description}
                  onClick={() => handleConvert(mode.id)}
                  className={`rounded-xl px-3 py-2.5 text-left border transition-all min-w-0 ${
                    isActive
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--text-primary)] shadow-[0_0_16px_rgba(0,229,255,0.18)]"
                      : "border-white/12 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-bold truncate">
                      {mode.label}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/[0.07] text-[var(--neon-cyan)] shrink-0">
                      {mode.badge}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Action Row: Copy Result + Download .txt */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-case-copy
              disabled={text.length === 0}
              onClick={handleCopy}
              className="btn-neon px-5 py-2.5 text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {copied ? "✓ Copied Result!" : "Copy Result"}
            </button>
            <button
              type="button"
              data-case-download
              disabled={text.length === 0}
              onClick={handleDownloadTxt}
              className="rounded-xl border border-white/15 bg-white/[0.04] hover:border-[var(--neon-cyan)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Download .txt
            </button>
          </div>
          {statusMessage && (
            <p
              data-case-status
              aria-live="polite"
              className="text-xs text-[var(--neon-cyan)]"
            >
              {statusMessage}
            </p>
          )}
        </div>

        {/* Live Statistics Bar */}
        <div
          data-case-stats-bar
          className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-white/[0.06]"
        >
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Characters
            </p>
            <p
              data-stat-chars
              className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.characters.toLocaleString("en-US")}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              No Spaces
            </p>
            <p
              data-stat-chars-no-spaces
              className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.charactersNoSpaces.toLocaleString("en-US")}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Words
            </p>
            <p
              data-stat-words
              className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--neon-cyan)]"
            >
              {stats.words.toLocaleString("en-US")}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Sentences
            </p>
            <p
              data-stat-sentences
              className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.sentences.toLocaleString("en-US")}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-xl border border-white/10 bg-[rgba(8,8,15,0.55)] px-3 py-2.5">
            <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Lines
            </p>
            <p
              data-stat-lines
              className="mt-0.5 text-lg font-extrabold tabular-nums text-[var(--text-primary)]"
            >
              {stats.lines.toLocaleString("en-US")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
