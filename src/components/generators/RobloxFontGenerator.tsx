"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  MAX_INPUT_LENGTH,
  ROBLOX_DECORATIONS,
  convertAllRoblox,
  decorateRoblox,
  readShareParams,
  shareUrl,
} from "@/lib/generators/robloxFont";

const TOOL = "roblox_font_generator";
const DEFAULT_TEXT = "Blox King";
const QUICK = ["Blox King", "Preppy Vibes", "Obby Pro", "Shadow Gamer", "Trading Only", "AFK Grinding"];

export default function RobloxFontGenerator() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [deco, setDeco] = useState("none");
  const [copied, setCopied] = useState("");
  const [flash, setFlash] = useState("");
  const tracked = useRef(false);

  const results = useMemo(() => convertAllRoblox(text.trim() ? text : DEFAULT_TEXT, deco), [text, deco]);

  useEffect(() => {
    const restored = readShareParams(window.location.search);
    if (restored.text) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from the share URL
      setText(restored.text);
      setDeco(restored.decorationId);
      track("shared_result_open", { tool_type: TOOL, result_type: "text" });
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const url =
          text.trim() && text !== DEFAULT_TEXT
            ? shareUrl(window.location.origin, text, deco)
            : `${window.location.origin}/roblox-font-generator/`;
        window.history.replaceState(window.history.state, "", url.slice(window.location.origin.length));
      } catch {
        /* URL sync is best-effort */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [text, deco]);

  const onType = (value: string) => {
    setText(value);
    if (!tracked.current && value.trim()) {
      tracked.current = true;
      track("generate_success", { tool_type: TOOL, result_count: results.length, result_source: "unicode", locale: "en" });
    }
  };

  const copyOne = async (id: string, value: string) => {
    if (await copyText(value)) {
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1500);
      track("copy_result", { tool_type: TOOL, locale: "en", result_type: id });
      return;
    }
    const node = document.querySelector(`[data-roblox-font-output="${id}"]`);
    const selection = window.getSelection();
    if (node && selection) {
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      setCopied(`select:${id}`);
    }
  };

  const copyLink = async () => {
    if (await copyText(shareUrl("https://randomtopics.app", text.trim() || DEFAULT_TEXT, deco))) {
      setFlash("link");
      setTimeout(() => setFlash(""), 1800);
      track("share_result", { tool_type: TOOL, result_type: "text", share_method: "copy_link" });
    }
  };

  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs border transition-colors ${
      active
        ? "border-[var(--neon-pink)] text-[var(--text-primary)] bg-[var(--neon-pink)]/15"
        : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"
    }`;
  const btn =
    "px-4 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60 hover:text-[var(--text-primary)] transition-colors";

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8">
        <label htmlFor="roblox-font-input" className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
          Type your Roblox display name, bio or group text
        </label>
        <input
          id="roblox-font-input"
          type="text"
          value={text}
          maxLength={MAX_INPUT_LENGTH}
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. Blox King"
          onChange={(e) => onType(e.target.value)}
          onFocus={(e) => {
            if (e.currentTarget.value === DEFAULT_TEXT) e.currentTarget.select();
          }}
          className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-4 py-3 text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-pink)]"
        />
        <div className="flex flex-wrap gap-2 mt-3" aria-label="Try an example">
          {QUICK.map((q) => (
            <button key={q} type="button" onClick={() => onType(q)} className={chip(text === q)}>
              {q}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Symbol frame (optional)</p>
          <div className="flex flex-wrap gap-2">
            {ROBLOX_DECORATIONS.map((d) => (
              <button key={d.id} type="button" onClick={() => setDeco(d.id)} className={chip(deco === d.id)} aria-pressed={deco === d.id}>
                {d.id === "none" ? "No frame" : `${d.left.trim()} ${d.right.trim()}`}
              </button>
            ))}
          </div>
        </div>

        <h2 className="mt-7 mb-3 text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
          Copy &amp; paste Roblox fonts <span className="text-sm font-normal text-[var(--text-muted)]">— tap any row to copy</span>
        </h2>
        <ul className="space-y-2" aria-live="polite">
          {results.map(({ style, output }) => (
            <li key={style.id}>
              <button
                type="button"
                onClick={() => copyOne(style.id, output)}
                className="w-full flex items-center gap-3 text-left rounded-xl border border-white/10 bg-white/[0.03] hover:border-[var(--neon-pink)]/60 px-4 py-3 transition-colors"
              >
                <span className="flex-1 min-w-0">
                  <span className="block text-[11px] tracking-wide text-[var(--text-muted)]">{style.label}</span>
                  <span data-roblox-font-output={style.id} className="block text-xl text-[var(--text-primary)] break-words">
                    {output}
                  </span>
                </span>
                <span
                  className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg ${
                    copied === style.id ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)]" : "bg-white/5 text-[var(--text-secondary)]"
                  }`}
                >
                  {copied === style.id ? "Copied!" : copied === `select:${style.id}` ? "Selected — press Copy" : "Copy"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap justify-center gap-2 mt-6">
          <button type="button" onClick={copyLink} className={btn}>
            {flash === "link" ? "Link copied!" : "🔗 Copy share link"}
          </button>
          <button type="button" onClick={() => copyOne("plain", decorateRoblox(text.trim() || DEFAULT_TEXT, deco))} className={btn}>
            {copied === "plain" ? "Copied!" : "📋 Copy plain text"}
          </button>
        </div>
      </div>
      <p className="text-[11px] text-center text-[var(--text-muted)] mt-3">
        Unofficial fan tool. Not affiliated with or endorsed by Roblox Corporation.
      </p>
    </section>
  );
}
