"use client";

import { useEffect, useState } from "react";
import RandomSentenceGenerator from "./RandomSentenceGenerator";
import IdiomPracticeCard from "./IdiomPracticeCard";
import { track } from "@/lib/track";

export type SentenceWorkspaceMode = "sentences" | "idioms";

export default function RandomSentenceWorkspace() {
  const [mode, setMode] = useState<SentenceWorkspaceMode>("sentences");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("mode");
    if (param !== "idioms") return;
    void Promise.resolve().then(() => {
      setMode("idioms");
      track("idioms_practice_mode_open", {
        tool_type: "random_sentence_idioms",
        entry_point: "query_param",
        locale: "en",
      });
    });
  }, []);

  const switchMode = (next: SentenceWorkspaceMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === "idioms") {
      track("idioms_practice_mode_open", {
        tool_type: "random_sentence_idioms",
        entry_point: "mode_toggle",
        locale: "en",
      });
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Sentence generator mode"
        className="max-w-4xl mx-auto px-4 sm:px-6 mb-3 sm:mb-4 flex flex-wrap justify-center gap-2"
        data-sentence-mode-switch
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "sentences"}
          onClick={() => switchMode("sentences")}
          className={`text-sm px-4 py-2 rounded-xl border transition-colors ${
            mode === "sentences"
              ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)] font-semibold"
              : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
          }`}
        >
          💬 Random Sentences
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "idioms"}
          onClick={() => switchMode("idioms")}
          className={`text-sm px-4 py-2 rounded-xl border transition-colors ${
            mode === "idioms"
              ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)] font-semibold"
              : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
          }`}
        >
          💡 Idioms &amp; Phrases Practice
        </button>
      </div>

      {mode === "sentences" ? <RandomSentenceGenerator /> : <IdiomPracticeCard />}
    </div>
  );
}
