"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import UnicodeTextTool from "./UnicodeTextTool";
import { PALETTES, PIXEL_FONTS, PIXEL_PRESETS, drawPixelText, pixelLayout, type PixelFont, type PixelOptions } from "@/lib/generators/pixelFont";

const button = "rounded-xl border border-white/20 px-3 py-2 aria-pressed:border-[var(--neon-cyan)] aria-pressed:text-[var(--neon-cyan)]";
const initial = { ...PIXEL_PRESETS[2], spacing: 1 };

export default function PixelFontGenerator() {
  const [mode, setMode] = useState<"image" | "copy">("image");
  const [text, setText] = useState<string>(initial.text);
  const [o, setOptions] = useState<PixelOptions>(initial);
  const [error, setError] = useState("");
  const imageTab = useRef<HTMLButtonElement>(null);
  const copyTab = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = pixelLayout(text, o);
  const update = (patch: Partial<PixelOptions>) => setOptions({ ...o, ...patch });
  useEffect(() => {
    if (mode === "image" && canvas.current) drawPixelText(canvas.current, text, o);
  }, [mode, text, o]);

  function navigateTabs(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" || (event.key !== "End" && mode === "copy") ? "image" : "copy";
    setMode(next);
    (next === "image" ? imageTab : copyTab).current?.focus();
  }

  function download() {
    canvas.current?.toBlob((blob) => {
      if (!blob) {
        setError("Could not export this image. Try less text or a smaller scale.");
        return;
      }
      setError("");
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "pixel-text.png";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  }

  return (
    <section aria-label="Pixel font generator" className="glass-card mx-auto grid w-[calc(100%-2rem)] max-w-4xl min-w-0 gap-4 p-4 sm:p-7">
      <div role="tablist" aria-label="Output format" onKeyDown={navigateTabs} className="flex flex-wrap gap-2">
        <button className={`${button} aria-selected:border-[var(--neon-cyan)]`} type="button" id="pixel-image-tab" role="tab" aria-selected={mode === "image"} ref={imageTab} tabIndex={mode === "image" ? 0 : -1}
          aria-controls="pixel-image-panel" onClick={() => setMode("image")}>Pixel image</button>
        <button className={`${button} aria-selected:border-[var(--neon-cyan)]`} type="button" id="pixel-copy-tab" role="tab" aria-selected={mode === "copy"} ref={copyTab} tabIndex={mode === "copy" ? 0 : -1}
          aria-controls="pixel-copy-panel" onClick={() => setMode("copy")}>Copy &amp; paste</button>
      </div>
      <div role="tabpanel" id="pixel-copy-panel" aria-labelledby="pixel-copy-tab" hidden={mode !== "copy"}>
        {mode === "copy" && <UnicodeTextTool variant="pixel" toolType="pixel_font_generator" initialText={text} showSiblings={false} />}
      </div>
      <div role="tabpanel" id="pixel-image-panel" aria-labelledby="pixel-image-tab" hidden={mode !== "image"}>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm">Image text<textarea className={`${button} w-full`} rows={2} maxLength={200} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <div className="min-w-0 rounded-xl border border-white/15 bg-slate-800 p-3 text-center">
            <canvas className="mx-auto max-h-80 max-w-full object-contain [image-rendering:pixelated]" ref={canvas} width={width} height={height} aria-label="Pixel image preview" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button className={`${button} bg-[var(--neon-cyan)] font-bold text-slate-950`} type="button" onClick={download} disabled={!text.trim()}>Download PNG</button>
            <span className="text-sm">{width} × {height} px</span>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="flex flex-wrap gap-2" aria-label="Layout presets">
            {PIXEL_PRESETS.map((preset) => <button className={button} type="button" key={preset.label} onClick={() => { setText(preset.text); setOptions({ ...preset, spacing: 1 }); }}>{preset.label}</button>)}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="grid gap-1 text-sm">Bitmap font<select className={button} value={o.font} onChange={(e) => update({ font: e.target.value as PixelFont })}>{Object.entries(PIXEL_FONTS).map(([id, font]) => <option key={id} value={id}>{font.label}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Scale ({o.scale}×)<input type="range" min="1" max="12" value={o.scale} onChange={(e) => update({ scale: Number(e.target.value) })} /></label>
            <label className="grid gap-1 text-sm">Spacing ({o.spacing} px)<input type="range" min="0" max="8" value={o.spacing} onChange={(e) => update({ spacing: Number(e.target.value) })} /></label>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Palettes">
            {PALETTES.map((p) => <button className={button} type="button" key={p.name} onClick={() => update({ fg: p.fg, bg: p.bg, transparent: false })}>{p.name}</button>)}
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-1">Text <input type="color" value={o.fg} onChange={(e) => update({ fg: e.target.value })} /></label>
            <label className="flex items-center gap-1">Background <input type="color" disabled={o.transparent} value={o.bg} onChange={(e) => update({ bg: e.target.value })} /></label>
            <label><input type="checkbox" checked={o.transparent} onChange={(e) => update({ transparent: e.target.checked })} /> Transparent</label>
            <label><input type="checkbox" checked={o.outline} onChange={(e) => update({ outline: e.target.checked })} /> Outline</label>
            <label><input type="checkbox" checked={o.shadow} onChange={(e) => update({ shadow: e.target.checked })} /> Drop shadow</label>
            <label><input type="checkbox" checked={o.frame} onChange={(e) => update({ frame: e.target.checked })} /> Frame</label>
          </div>
        </div>
      </div>
    </section>
  );
}
