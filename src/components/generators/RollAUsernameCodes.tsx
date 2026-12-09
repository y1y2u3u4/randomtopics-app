"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { ACTIVE_CODES, LAST_CHECKED, SOURCES } from "@/lib/data/rollAUsernameCodes";

const TOOL = "roll_a_username_codes";

export default function RollAUsernameCodes() {
  const [copied, setCopied] = useState("");

  const copyCode = async (code: string) => {
    if (await copyText(code)) {
      setCopied(code);
      setTimeout(() => setCopied((current) => (current === code ? "" : current)), 1500);
      track("copy_result", { tool_type: TOOL, locale: "en", result_type: "code" });
      return;
    }
    const node = document.querySelector(`[data-code-value="${code}"]`);
    const selection = window.getSelection();
    if (node && selection) {
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      setCopied(`select:${code}`);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
            Active Roll a Username codes ({ACTIVE_CODES.length})
          </h2>
          <span className="text-xs text-[var(--text-muted)]">Tap Copy to paste straight into Roblox</span>
        </div>

        <ul className="space-y-3" aria-live="polite">
          {ACTIVE_CODES.map((item) => {
            const isCopied = copied === item.code;
            const isSelected = copied === `select:${item.code}`;
            return (
              <li
                key={item.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <code
                      data-code-value={item.code}
                      className="font-mono text-base sm:text-lg font-bold text-[var(--text-primary)] bg-white/5 border border-white/10 rounded-lg px-2.5 py-0.5 break-all"
                    >
                      {item.code}
                    </code>
                    {item.added && (
                      <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-[var(--neon-pink)]/20 text-[var(--neon-pink)] border border-[var(--neon-pink)]/40">
                        New
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--text-secondary)] leading-relaxed">{item.reward}</p>
                </div>

                <button
                  type="button"
                  onClick={() => copyCode(item.code)}
                  className={`shrink-0 self-start sm:self-center text-xs font-semibold px-4 py-2 rounded-lg border transition-colors ${
                    isCopied
                      ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)] border-[var(--neon-green)]/40"
                      : "bg-white/5 text-[var(--text-primary)] border-white/15 hover:border-[var(--neon-pink)]/60"
                  }`}
                >
                  {isCopied ? "Copied!" : isSelected ? "Selected — press Copy" : "Copy"}
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-xs text-[var(--text-muted)] leading-relaxed">
          Last checked {LAST_CHECKED} against{" "}
          <a
            href={SOURCES[0].url}
            target="_blank"
            rel="nofollow noopener"
            className="text-[var(--neon-cyan)] hover:underline"
          >
            {SOURCES[0].name}
          </a>{" "}
          and{" "}
          <a
            href={SOURCES[1].url}
            target="_blank"
            rel="nofollow noopener"
            className="text-[var(--neon-cyan)] hover:underline"
          >
            {SOURCES[1].name}
          </a>
          . Codes are case-sensitive.
        </p>
      </div>
    </section>
  );
}
