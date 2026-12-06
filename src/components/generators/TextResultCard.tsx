"use client";

import { useState, type ReactNode } from "react";
import { copyText } from "@/lib/clipboard";

export default function TextResultCard({ label, text, copyLabel = label, children }: { label: string; text: string; copyLabel?: string; children?: ReactNode }) {
  const [feedback, setFeedback] = useState<{ text: string; copied: boolean }>();
  const current = feedback?.text === text ? feedback : undefined;

  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--text-secondary)]">{label}</p>
          <p className="mt-1 select-text whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p>
        </div>
        <button
          type="button"
          aria-label={`Copy ${copyLabel}`}
          disabled={!text}
          className="shrink-0 rounded-lg border border-white/15 px-3 py-2 text-xs hover:bg-white/10 disabled:opacity-40"
          onClick={async () => setFeedback({ text, copied: await copyText(text) })}
        >
          {current?.copied ? "Copied!" : "Copy"}
        </button>
      </div>
      {children}
      <p role="status" className="text-xs text-[var(--text-secondary)]">
        {current?.copied ? <span className="sr-only">Copied to clipboard</span> : current ? "Select the text above to copy it manually." : null}
      </p>
    </div>
  );
}
