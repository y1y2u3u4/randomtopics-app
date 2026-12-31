"use client";

import { useCallback, useMemo, useState } from "react";
import GeneratorUI, { GENERATOR_STRINGS_EN, type GeneratorResult } from "./GeneratorUI";
import { letterFilters, letterGenerator } from "@/lib/generators/letters";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { playToyClick, playToyFlip } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderRandomLettersCardBlob } from "@/lib/toy/shareCard";

const PRESETS = [
  { id: "any", label: "Random letter A–Z", filters: { set: ["all"] }, count: 1 },
  { id: "vowel", label: "Vowel", filters: { set: ["vowels"] }, count: 1 },
  { id: "consonant", label: "Consonant", filters: { set: ["consonants"] }, count: 1 },
  { id: "scattergories", label: "Scattergories", filters: { set: ["easy"] }, count: 1 },
  { id: "alphabet", label: "Shuffled A–Z", filters: { set: ["all"] }, count: 26 },
];

export default function LetterGenerator() {
  const gen = useMemo(() => letterGenerator(), []);
  const [drawnLetters, setDrawnLetters] = useState<string[]>([]);
  const [cardState, setCardState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const handleResultsChange = useCallback((results: GeneratorResult[]) => {
    setDrawnLetters(results.map((r) => r.title));
    setCardState("idle");
    if (results.length > 0) playToyFlip();
  }, []);

  const handleSaveCard = useCallback(async () => {
    if (cardState === "saving") return;
    playToyClick();
    setCardState("saving");
    const letters = drawnLetters.length > 0 ? drawnLetters : ["A"];
    const blob = await renderRandomLettersCardBlob({
      letters,
      subtitle: letters.length === 1 ? "Single Letter Tile" : `${letters.length} Letter Draw · No Repeats`,
    });
    const res = await exportToyCardBlob(
      blob,
      `random-letter-${letters.slice(0, 4).join("").toLowerCase() || "draw"}-1080x1350.png`,
      `Random letter draw: ${letters.join(" ")}`,
    );
    if (res.status === "failed") {
      setCardState("error");
    } else {
      setCardState("done");
      track("toy_share_card", { tool_type: "random_letter_generator", status: res.status, locale: "en" });
      window.setTimeout(() => setCardState("idle"), 2400);
    }
  }, [drawnLetters, cardState]);

  return (
    <div className="space-y-4">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-end gap-2">
        <ToySoundToggle toolType="random_letter_generator" />
        <button
          type="button"
          onClick={handleSaveCard}
          disabled={cardState === "saving"}
          data-letter-save-card
          className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-sky-300/45 bg-sky-400/10 px-3.5 py-1.5 text-xs font-bold text-[#dbeafe] hover:border-sky-300 disabled:opacity-60 transition-colors"
        >
          {cardState === "saving"
            ? "Rendering…"
            : cardState === "done"
              ? "✓ PNG Saved"
              : cardState === "error"
                ? "Try Again"
                : "📸 Save PNG"}
        </button>
      </div>

      <GeneratorUI
        toolType="random_letter_generator"
        locale="en"
        strings={{ ...GENERATOR_STRINGS_EN, poolSize: (n) => `${n} letters in this set · no repeats until every letter has been drawn` }}
        filters={letterFilters}
        counts={[1, 2, 3, 5, 10, 26]}
        defaultCount={1}
        poolSize={gen.poolSize}
        generate={gen.generate}
        resolve={gen.resolve}
        layout="tiles"
        pageId="random_letter_generator"
        presets={PRESETS}
        onResultsChange={handleResultsChange}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <ToyPlayNextBar
          from="/random-letter-generator"
          toolType="random_letter_generator"
          items={TOY_PLAY_NEXT["/random-letter-generator"]}
        />
      </div>
    </div>
  );
}
