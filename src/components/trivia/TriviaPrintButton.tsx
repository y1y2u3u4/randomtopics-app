"use client";

export const TRIVIA_PRINT_EVENT_NAME = "rt:trivia-print";

export default function TriviaPrintButton({ label = "🖨️ Print Quiz Sheet + Answer Key" }: { label?: string }) {
  return (
    <button
      type="button"
      data-trivia-print-button="true"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent(TRIVIA_PRINT_EVENT_NAME));
        }
      }}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)]"
    >
      {label}
    </button>
  );
}
