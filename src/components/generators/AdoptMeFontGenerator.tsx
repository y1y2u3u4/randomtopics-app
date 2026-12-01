"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Fredoka } from "next/font/google";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  DECORATIONS,
  MAX_INPUT_LENGTH,
  convertAll,
  decorate,
  readShareParams,
  shareUrl,
} from "@/lib/generators/adoptMeFont";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["700"], display: "swap" });

const TOOL = "adopt_me_font_generator";
const DEFAULT_TEXT = "Adopt Me";
const QUICK = ["Adopt Me", "Shadow Dragon", "Frost Fury", "Mega Neon", "cutie pie", "Trading Only"];

/** Bubble-letter looks for the PNG output. Original palettes, not the game's logo. */
export const LOGO_STYLES = [
  { id: "classic", label: "Sky bubble", fills: [["#bff0ff", "#43b4ff"]], inner: "#ffffff", outer: "#1d2b66", shadow: "#0d1640" },
  { id: "candy", label: "Candy rainbow", fills: [["#ffd1ea", "#ff5fae"], ["#fff3b0", "#ffc21a"], ["#c9ffe2", "#2ed58a"], ["#cdeeff", "#3aa8ff"], ["#e9d6ff", "#a55bff"]], inner: "#ffffff", outer: "#4a1f6e", shadow: "#2a0f40" },
  { id: "legendary", label: "Legendary gold", fills: [["#fff6c2", "#ffb703"]], inner: "#fffbe6", outer: "#6b3a00", shadow: "#3a1f00" },
  { id: "neon", label: "Neon glow", fills: [["#ffe0f3", "#ff3fa4"]], inner: "#ffffff", outer: "#5b0a4a", shadow: "#ff3fa4", glow: true },
  { id: "frost", label: "Frost", fills: [["#ffffff", "#9fe3ff"]], inner: "#ffffff", outer: "#20587a", shadow: "#0f2d40" },
] as const;
type LogoStyle = (typeof LOGO_STYLES)[number];

type Bg = "transparent" | "sky" | "pink";

function splitLines(text: string): string[] {
  const words = text.split(" ");
  if (text.length <= 14 || words.length < 2) return [text];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) { bestDiff = diff; best = i; }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

function drawLogo(canvas: HTMLCanvasElement, raw: string, style: LogoStyle, bg: Bg, bouncy: boolean, family: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const text = raw.replace(/\s+/g, " ").trim() || DEFAULT_TEXT;
  const lines = splitLines(text);
  const size = 170;
  const font = `700 ${size}px ${family}`;
  ctx.font = font;
  const spacing = size * 0.02;
  const outerW = size * 0.17;
  const innerW = size * 0.1;
  const pad = outerW + 70;
  const lineH = size * 1.08;

  const widths = lines.map((l) => Array.from(l).reduce((w, ch) => w + ctx.measureText(ch).width + spacing, -spacing));
  const W = Math.ceil(Math.max(...widths) + pad * 2);
  const H = Math.ceil(lineH * lines.length + pad * 2 - size * 0.08);
  canvas.width = W;
  canvas.height = H;

  ctx.clearRect(0, 0, W, H);
  if (bg !== "transparent") {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (bg === "sky") { g.addColorStop(0, "#8fd8ff"); g.addColorStop(1, "#d9f4ff"); }
    else { g.addColorStop(0, "#ffb3d9"); g.addColorStop(1, "#ffe6f2"); }
    ctx.fillStyle = g;
    const r = 60;
    ctx.beginPath();
    ctx.roundRect(0, 0, W, H, r);
    ctx.fill();
  }

  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;

  type Glyph = { ch: string; x: number; y: number; w: number; rot: number; idx: number };
  const glyphs: Glyph[] = [];
  let idx = 0;
  lines.forEach((line, li) => {
    let x = (W - widths[li]) / 2;
    const y = pad + lineH * li + lineH / 2 - size * 0.04;
    Array.from(line).forEach((ch, ci) => {
      const w = ctx.measureText(ch).width;
      const wobble = bouncy && ch !== " " ? (ci % 2 === 0 ? -1 : 1) : 0;
      glyphs.push({ ch, x: x + w / 2, y: y + wobble * size * 0.035, w, rot: wobble * 0.06, idx: ch === " " ? idx : idx++ });
      x += w + spacing;
    });
  });

  const each = (fn: (g: Glyph) => void) => {
    for (const g of glyphs) {
      if (g.ch === " ") continue;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      ctx.translate(-g.w / 2, 0);
      fn(g);
      ctx.restore();
    }
  };

  // 1. drop shadow / glow
  each((g) => {
    ctx.save();
    if ("glow" in style && style.glow) { ctx.shadowColor = style.shadow; ctx.shadowBlur = 40; }
    ctx.fillStyle = style.shadow;
    ctx.strokeStyle = style.shadow;
    ctx.lineWidth = outerW * 2;
    ctx.translate(0, "glow" in style && style.glow ? 0 : size * 0.06);
    ctx.strokeText(g.ch, 0, 0);
    ctx.restore();
  });
  // 2. thick dark outline, then white rim — all letters before any fill so neighbours never cut each other
  each((g) => { ctx.strokeStyle = style.outer; ctx.lineWidth = outerW * 2; ctx.strokeText(g.ch, 0, 0); });
  each((g) => { ctx.strokeStyle = style.inner; ctx.lineWidth = innerW * 2; ctx.strokeText(g.ch, 0, 0); });
  // 3. gradient fill + glossy highlight
  each((g) => {
    const [top, bottom] = style.fills[g.idx % style.fills.length];
    const grad = ctx.createLinearGradient(0, -size * 0.4, 0, size * 0.4);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, bottom);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillText(g.ch, 0, 0);
    ctx.save();
    ctx.beginPath();
    ctx.rect(-10, -size * 0.6, g.w + 20, size * 0.42);
    ctx.clip();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(g.ch, 0, 0);
    ctx.restore();
  });
}

function slug(text: string): string {
  return (text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "text").slice(0, 40);
}

export default function AdoptMeFontGenerator() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [deco, setDeco] = useState("none");
  const [copied, setCopied] = useState("");
  const [logoId, setLogoId] = useState<LogoStyle["id"]>("classic");
  const [bg, setBg] = useState<Bg>("transparent");
  const [bouncy, setBouncy] = useState(true);
  const [fontReady, setFontReady] = useState(false);
  const [flash, setFlash] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tracked = useRef(false);

  const results = useMemo(() => convertAll(text.trim() ? text : DEFAULT_TEXT, deco), [text, deco]);
  const logo = LOGO_STYLES.find((s) => s.id === logoId) ?? LOGO_STYLES[0];
  const family = fredoka.style.fontFamily;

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
    let alive = true;
    document.fonts?.load(`700 100px ${family}`).then(() => alive && setFontReady(true)).catch(() => alive && setFontReady(true));
    return () => { alive = false; };
  }, [family]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawLogo(canvas, text, logo, bg, bouncy, fontReady ? family : "'Arial Rounded MT Bold', 'Arial Black', sans-serif");
  }, [text, logo, bg, bouncy, fontReady, family]);

  // Keep the URL shareable without adding history entries.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const url = text.trim() && text !== DEFAULT_TEXT ? shareUrl(window.location.origin, text, deco) : `${window.location.origin}/adopt-me-font-generator/`;
        window.history.replaceState(window.history.state, "", url.slice(window.location.origin.length));
      } catch { /* URL sync is best-effort */ }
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

  const flashMsg = (what: string) => {
    setFlash(what);
    setTimeout(() => setFlash(""), 1800);
  };

  const copyOne = async (id: string, value: string) => {
    if (await copyText(value)) {
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? "" : c)), 1500);
      track("copy_result", { tool_type: TOOL, locale: "en", result_type: id });
      return;
    }
    // Clipboard blocked (in-app browsers): select the text so a long-press / Cmd+C copies it.
    const node = document.querySelector(`[data-font-output="${id}"]`);
    const selection = window.getSelection();
    if (node && selection) {
      const range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      setCopied(`select:${id}`);
    }
  };

  const pngBlob = () =>
    new Promise<Blob | null>((resolve) => {
      const canvas = canvasRef.current;
      if (!canvas) return resolve(null);
      canvas.toBlob((b) => resolve(b), "image/png");
    });

  const fileName = () => `${slug(text)}-adopt-me-font.png`;

  const savePng = async (mode: "download" | "share") => {
    const blob = await pngBlob();
    if (!blob) return;
    if (mode === "share") {
      const file = new File([blob], fileName(), { type: "image/png" });
      const data = { files: [file], title: "Adopt Me style text" };
      if (typeof navigator.share === "function" && navigator.canShare?.(data)) {
        try {
          await navigator.share(data);
          track("share_result", { tool_type: TOOL, result_type: "png", share_method: "native_file" });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === "AbortError") return;
        }
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    flashMsg("download");
    track("share_result", { tool_type: TOOL, result_type: `png_${logoId}`, share_method: "download" });
  };

  const copyLink = async () => {
    if (await copyText(shareUrl("https://randomtopics.app", text.trim() || DEFAULT_TEXT, deco))) {
      flashMsg("link");
      track("share_result", { tool_type: TOOL, result_type: "text", share_method: "copy_link" });
    }
  };

  const chip = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? "border-[var(--neon-pink)] text-[var(--text-primary)] bg-[var(--neon-pink)]/15" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60"}`;
  const btn = "px-4 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-pink)]/60 hover:text-[var(--text-primary)] transition-colors";

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8">
        <label htmlFor="adopt-font-input" className="block text-sm font-semibold text-[var(--text-primary)] mb-2">
          Type your pet name, username or bio
        </label>
        <input
          id="adopt-font-input"
          type="text"
          value={text}
          maxLength={MAX_INPUT_LENGTH}
          autoComplete="off"
          spellCheck={false}
          placeholder="e.g. Shadow Dragon"
          onChange={(e) => onType(e.target.value)}
          onFocus={(e) => { if (e.currentTarget.value === DEFAULT_TEXT) e.currentTarget.select(); }}
          className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-4 py-3 text-lg text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-pink)]"
        />
        <div className="flex flex-wrap gap-2 mt-3" aria-label="Try an example">
          {QUICK.map((q) => (
            <button key={q} type="button" onClick={() => onType(q)} className={chip(text === q)}>{q}</button>
          ))}
        </div>

        <div className="mt-5">
          <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">Cute frame (optional)</p>
          <div className="flex flex-wrap gap-2">
            {DECORATIONS.map((d) => (
              <button key={d.id} type="button" onClick={() => setDeco(d.id)} className={chip(deco === d.id)} aria-pressed={deco === d.id}>
                {d.id === "none" ? "No frame" : `${d.left.trim()} ${d.right.trim()}`}
              </button>
            ))}
          </div>
        </div>

        <h2 className="mt-7 mb-3 text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
          1. Copy &amp; paste fonts <span className="text-sm font-normal text-[var(--text-muted)]">— tap any row to copy</span>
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
                  <span data-font-output={style.id} className="block text-xl text-[var(--text-primary)] break-words">{output}</span>
                </span>
                <span className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-lg ${copied === style.id ? "bg-[var(--neon-green)]/20 text-[var(--neon-green)]" : "bg-white/5 text-[var(--text-secondary)]"}`}>
                  {copied === style.id ? "Copied!" : copied === `select:${style.id}` ? "Selected — press Copy" : "Copy"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <h2 className="mt-8 mb-3 text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
          2. Bubble-letter image <span className="text-sm font-normal text-[var(--text-muted)]">— download as PNG</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          {LOGO_STYLES.map((s) => (
            <button key={s.id} type="button" onClick={() => setLogoId(s.id)} className={chip(logoId === s.id)} aria-pressed={logoId === s.id}>{s.label}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
          <span className="text-[var(--text-muted)]">Background:</span>
          {(["transparent", "sky", "pink"] as Bg[]).map((b) => (
            <button key={b} type="button" onClick={() => setBg(b)} className={chip(bg === b)} aria-pressed={bg === b}>
              {b === "transparent" ? "Transparent" : b === "sky" ? "Sky" : "Pink"}
            </button>
          ))}
          <label className="ml-1 inline-flex items-center gap-1.5 text-[var(--text-secondary)] cursor-pointer">
            <input type="checkbox" checked={bouncy} onChange={(e) => setBouncy(e.target.checked)} className="accent-[var(--neon-pink)]" />
            Bouncy letters
          </label>
        </div>
        <div
          className="mt-4 rounded-2xl border border-white/10 p-3 sm:p-5 flex items-center justify-center"
          style={{ backgroundImage: "conic-gradient(#2a2a3a 25%, #1f1f2c 0 50%, #2a2a3a 0 75%, #1f1f2c 0)", backgroundSize: "24px 24px" }}
        >
          <canvas ref={canvasRef} aria-label={`Bubble letter image: ${text || DEFAULT_TEXT}`} className="max-w-full h-auto max-h-[260px]" />
        </div>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          <button type="button" onClick={() => savePng("download")} className="btn-generate !px-6">{flash === "download" ? "Saved!" : "⬇️ Download PNG"}</button>
          <button type="button" onClick={() => savePng("share")} className={btn}>📤 Share image</button>
          <button type="button" onClick={copyLink} className={btn}>{flash === "link" ? "Link copied!" : "🔗 Copy link"}</button>
          <button type="button" onClick={() => copyOne("plain", decorate(text.trim() || DEFAULT_TEXT, deco))} className={btn}>{copied === "plain" ? "Copied!" : "📋 Copy plain text"}</button>
        </div>
      </div>
      <p className="text-[11px] text-center text-[var(--text-muted)] mt-3">
        Unofficial fan tool. Not affiliated with Roblox, Uplift Games or Adopt Me!. Original bubble-letter styles; no game logos used.
      </p>
    </section>
  );
}
