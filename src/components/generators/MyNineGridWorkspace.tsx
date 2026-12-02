"use client";

import { useEffect, useState } from "react";
import NineGridMaker from "@/components/generators/NineGridMaker";
import HowWeSeeGridMaker from "@/components/generators/HowWeSeeGridMaker";
import { track } from "@/lib/track";

export type MyNineGridMode = "single" | "how-we-see";

export default function MyNineGridWorkspace() {
  const [mode, setMode] = useState<MyNineGridMode>("single");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("mode");
    if (param !== "how-we-see") return;
    void Promise.resolve().then(() => {
      setMode("how-we-see");
      track("how_we_see_mode_open", { tool_type: "my_9_grid_how_we_see", entry_point: "query_param", locale: "en" });
    });
  }, []);

  const switchMode = (next: MyNineGridMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === "how-we-see") {
      track("how_we_see_mode_open", { tool_type: "my_9_grid_how_we_see", entry_point: "mode_toggle", locale: "en" });
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Grid template mode"
        className="max-w-5xl mx-auto px-4 sm:px-6 mb-3 sm:mb-4 flex flex-wrap justify-center gap-2"
        data-my-9-grid-mode-switch
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "single"}
          onClick={() => switchMode("single")}
          className={`text-sm px-4 py-2 rounded-xl border transition-colors ${
            mode === "single"
              ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)] font-semibold"
              : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
          }`}
        >
          🔳 Standard 3×3 Grid
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "how-we-see"}
          onClick={() => switchMode("how-we-see")}
          className={`text-sm px-4 py-2 rounded-xl border transition-colors ${
            mode === "how-we-see"
              ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.10)] font-semibold"
              : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
          }`}
        >
          💞 How We See Each Other (2-Person)
        </button>
      </div>

      {mode === "single" ? <NineGridMaker kind="any" /> : <HowWeSeeGridMaker />}
    </div>
  );
}
