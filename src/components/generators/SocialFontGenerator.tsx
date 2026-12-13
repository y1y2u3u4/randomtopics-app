"use client";

import { useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  MAX_SOCIAL_FONT_LENGTH,
  SOCIAL_DECORATIONS,
  SOCIAL_FONT_CATEGORIES,
  convertAllSocialFonts,
  type SocialFontCategory,
} from "@/lib/generators/socialFonts";

export type SocialFontMode = "freaky" | "instagram";

const MODE_META: Record<
  SocialFontMode,
  {
    toolType: string;
    inputId: string;
    inputLabel: string;
    placeholder: string;
    defaultText: string;
    quickSamples: readonly string[];
    listHeading: string;
  }
> = {
  freaky: {
    toolType: "freaky_font_generator",
    inputId: "freaky-font-input",
    inputLabel: "Type any text to make it freaky",
    placeholder: "e.g. Freaky Mode",
    defaultText: "Freaky Mode",
    quickSamples: ["Freaky Mode", "Stay Weird", "Midnight Vibes", "Chaos Energy", "No Sleep", "Main Character"],
    listHeading: "Copy & paste freaky fonts",
  },
  instagram: {
    toolType: "instagram_font_generator",
    inputId: "instagram-font-input",
    inputLabel: "Type your Instagram bio, username or caption",
    placeholder: "e.g. aesthetic bio",
    defaultText: "living my best life",
    quickSamples: ["living my best life", "aesthetic bio", "travel & coffee", "link in bio", "good vibes only", "creator studio"],
    listHeading: "Copy & paste Instagram fonts",
  },
};

export default function SocialFontGenerator({ mode }: { mode: SocialFontMode }) {
  const meta = MODE_META[mode];
  const [text, setText] = useState(meta.defaultText);
  const [category, setCategory] = useState<SocialFontCategory>("all");
  const [deco, setDeco] = useState("none");
  const [copiedId, setCopiedId] = useState("");
  const trackedRef = useRef(false);

  const effectiveText = text.trim() ? text : meta.defaultText;
  const results = useMemo(
    () => convertAllSocialFonts(effectiveText, mode, category, deco),
    [effectiveText, mode, category, deco],
  );

  const markGenerated = () => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    track("generate_success", {
      tool_type: meta.toolType,
      result_count: results.length,
      result_source: "unicode",
      locale: "en",
    });
    track("tool_use", { tool_type: meta.toolType, action: "generate", locale: "en" });
  };

  const onInput = (value: string) => {
    setText(value);
    if (value.trim()) markGenerated();
  };

  const copyRow = async (id: string, output: string) => {
    markGenerated();
    if (await copyText(output)) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? "" : prev)), 1500);
      track("copy_result", { tool_type: meta.toolType, locale: "en", result_type: id });
    }
  };

  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs border transition-colors ${
      active
        ? "border-[var(--neon-pink)] text-[var(--text-primary)] bg-[var(--neon-pink)]/15"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
    }`;

  return (
    <section id="tool" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-4 sm:p-8">
        <label htmlFor={meta.inputId} className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
          {meta.inputLabel}
        </label>
        <input
          id={meta.inputId}
          type="text"
          value={text}
          maxLength={MAX_SOCIAL_FONT_LENGTH}
          autoComplete="off"
          spellCheck={false}
          placeholder={meta.placeholder}
          onChange={(e) => onInput(e.target.value)}
          onFocus={(e) => {
            if (e.currentTarget.value === meta.defaultText) e.currentTarget.select();
          }}
          className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-4 py-3 text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-pink)]"
        />

        <div className="flex flex-wrap gap-2 mt-3" aria-label="Quick text examples">
          {meta.quickSamples.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onInput(sample)}
              className={chip(text === sample)}
            >
              {sample}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Filter by use</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Font category filter">
            {SOCIAL_FONT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  markGenerated();
                }}
                className={chip(category === cat.id)}
                aria-pressed={category === cat.id}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Symbol frame (optional)</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Symbol frame">
            {SOCIAL_DECORATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setDeco(d.id);
                  markGenerated();
                }}
                className={chip(deco === d.id)}
                aria-pressed={deco === d.id}
              >
                {d.id === "none" ? d.label : `${d.left.trim()} ${d.right.trim()}`}
              </button>
            ))}
          </div>
        </div>

        <h2 className="mt-6 mb-3 text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
          {meta.listHeading}{" "}
          <span className="text-sm font-normal text-[var(--text-muted)]">({results.length} styles — tap any row to copy)</span>
        </h2>

        <ul className="space-y-2" aria-live="polite" data-generator-results>
          {results.map(({ style, output }) => {
            const isCopied = copiedId === style.id;
            return (
              <li key={style.id}>
                <button
                  type="button"
                  onClick={() => copyRow(style.id, output)}
                  className="w-full flex items-center gap-3 text-left rounded-xl border border-white/10 bg-white/[0.03] hover:border-[var(--neon-pink)]/60 px-4 py-3 transition-colors"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-[11px] tracking-wide text-[var(--text-muted)]">
                      {style.label}
                    </span>
                    <span className="block text-lg sm:text-xl text-[var(--text-primary)] break-words">
                      {output}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg ${
                      isCopied
                        ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)]"
                        : "bg-white/5 text-[var(--text-secondary)]"
                    }`}
                  >
                    {isCopied ? "Copied!" : "Copy"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
