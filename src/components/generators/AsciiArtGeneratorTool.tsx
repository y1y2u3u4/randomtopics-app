"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import {
  ASCII_FONTS,
  ASCII_FRAMES,
  ASCII_TEXT_PRESETS,
  renderTextAscii,
  type AsciiFontId,
  type AsciiFrameId,
} from "@/lib/generators/asciiFonts";
import {
  ASCII_DENSITY_SETS,
  MAX_ASCII_WIDTH,
  MIN_ASCII_WIDTH,
  SAMPLE_IMAGES,
  canvasSourceToAscii,
  createSampleImageCanvas,
  type AsciiDensityId,
  type SampleImageId,
} from "@/lib/generators/asciiImage";
import {
  ASCII_THEMES,
  exportAsciiPngBlob,
  getAsciiTheme,
  type AsciiThemeId,
} from "@/lib/generators/asciiPngExport";
import { track } from "@/lib/track";

type ToolMode = "text" | "image";

const WIDTH_PRESETS = [
  { label: "40 Mobile", value: 40 },
  { label: "64 Discord", value: 64 },
  { label: "80 Classic", value: 80 },
  { label: "120 HD", value: 120 },
] as const;

const WRAP_OPTIONS = [
  { label: "Auto (14 chars)", value: 14 },
  { label: "Compact (10)", value: 10 },
  { label: "Wide (24)", value: 24 },
  { label: "No Wrap", value: 0 },
] as const;

export default function AsciiArtGeneratorTool() {
  const [mode, setMode] = useState<ToolMode>("text");

  // Text FIGlet mode state
  const [inputText, setInputText] = useState("ASCII ART");
  const [font, setFont] = useState<AsciiFontId>("standard");
  const [spacing, setSpacing] = useState<number>(1);
  const [frame, setFrame] = useState<AsciiFrameId>("none");
  const [maxLineChars, setMaxLineChars] = useState<number>(14);
  const [compareAll, setCompareAll] = useState<boolean>(false);

  // Image-to-ASCII mode state
  const [sampleId, setSampleId] = useState<SampleImageId>("rocket");
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [imageWidth, setImageWidth] = useState<number>(72);
  const [density, setDensity] = useState<AsciiDensityId>("standard");
  const [invert, setInvert] = useState<boolean>(false);
  const [contrast, setContrast] = useState<number>(1.1);
  const [imageArt, setImageArt] = useState<string>("");
  const [imageDims, setImageDims] = useState<{ columns: number; rows: number }>({
    columns: 72,
    rows: 28,
  });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [imageError, setImageError] = useState<string>("");

  // Shared preview & export state
  const [themeId, setThemeId] = useState<AsciiThemeId>("cyber");
  const [copyStatus, setCopyStatus] = useState<string>("");
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const textTabRef = useRef<HTMLButtonElement>(null);
  const imageTabRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceRef = useRef<{
    el: HTMLImageElement | HTMLCanvasElement;
    w: number;
    h: number;
  } | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const trackedInteractionRef = useRef<boolean>(false);

  const textResult = useMemo(
    () =>
      renderTextAscii(inputText, {
        font,
        letterSpacing: spacing,
        frame,
        maxLineChars,
      }),
    [inputText, font, spacing, frame, maxLineChars],
  );

  const compareGallery = useMemo(() => {
    if (!compareAll || !inputText.trim()) return [];
    return ASCII_FONTS.map((f) => ({
      meta: f,
      result: renderTextAscii(inputText, {
        font: f.id,
        letterSpacing: spacing,
        frame: "none",
        maxLineChars,
      }),
    }));
  }, [compareAll, inputText, spacing, maxLineChars]);

  const recomputeImageAscii = useCallback(() => {
    const src = sourceRef.current;
    if (!src) return;
    try {
      const res = canvasSourceToAscii(src.el, src.w, src.h, {
        width: imageWidth,
        density,
        invert,
        contrast,
      });
      setImageArt(res.art);
      setImageDims({ columns: res.columns, rows: res.rows });
      setImageError("");
    } catch {
      setImageError("Could not read pixels from this image. Try a standard PNG, JPG, or WebP file.");
    }
  }, [imageWidth, density, invert, contrast]);

  // Load built-in procedural sample whenever image mode activates with no uploaded image
  useEffect(() => {
    if (mode !== "image" || uploadedName !== null) return;
    const sampleCanvas = createSampleImageCanvas(sampleId);
    sourceRef.current = {
      el: sampleCanvas,
      w: sampleCanvas.width,
      h: sampleCanvas.height,
    };
    recomputeImageAscii();
  }, [mode, sampleId, uploadedName, recomputeImageAscii]);

  // Recompute immediately whenever image controls change (uploaded or sample)
  useEffect(() => {
    if (mode === "image" && sourceRef.current) {
      recomputeImageAscii();
    }
  }, [mode, recomputeImageAscii]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const signalUse = useCallback((sourceKind: string) => {
    if (!trackedInteractionRef.current) {
      trackedInteractionRef.current = true;
      track("generate_success", {
        tool_type: "ascii_art_generator",
        content_source: sourceKind,
        locale: "en",
      });
    }
    track("ascii_art_generator_use", {
      tool_type: "ascii_art_generator",
      content_source: sourceKind,
      locale: "en",
    });
  }, []);

  const flashStatus = useCallback((msg: string) => {
    setCopyStatus(msg);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopyStatus(""), 2200);
  }, []);

  const activeArt = mode === "text" ? textResult.art : imageArt;
  const activeTheme = getAsciiTheme(themeId);

  const handleCopy = useCallback(
    async (textToCopy: string, asCodeBlock: boolean, label?: string) => {
      if (!textToCopy) return;
      const payload = asCodeBlock ? `\`\`\`\n${textToCopy}\n\`\`\`` : textToCopy;
      try {
        await navigator.clipboard.writeText(payload);
        flashStatus(
          label
            ? `Copied ${label}!`
            : asCodeBlock
              ? "Copied Markdown / Discord code block!"
              : "Copied plain ASCII text!",
        );
        track("copy_result", {
          tool_type: "ascii_art_generator",
          content_source: mode,
          locale: "en",
        });
      } catch {
        flashStatus("Clipboard blocked — select the text inside the preview box to copy.");
      }
    },
    [flashStatus, mode],
  );

  const handleDownloadTxt = useCallback(() => {
    if (!activeArt) return;
    const blob = new Blob([activeArt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "text" ? `ascii-art-${font}.txt` : "image-ascii-art.txt";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    flashStatus("Downloaded .txt file!");
    track("ascii_art_generator_download", {
      tool_type: "ascii_art_generator",
      share_method: "txt",
      content_source: mode,
      locale: "en",
    });
  }, [activeArt, flashStatus, font, mode]);

  const handleDownloadPng = useCallback(async () => {
    if (!activeArt || isExporting) return;
    setIsExporting(true);
    try {
      const blob = await exportAsciiPngBlob(activeArt, themeId);
      if (!blob) {
        flashStatus("Could not generate PNG. Try a shorter width.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        mode === "text"
          ? `ascii-art-${font}-${themeId}.png`
          : `image-ascii-${imageWidth}col-${themeId}.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      flashStatus("Downloaded PNG image!");
      track("ascii_art_generator_download", {
        tool_type: "ascii_art_generator",
        share_method: "png",
        content_source: mode,
        locale: "en",
      });
    } finally {
      setIsExporting(false);
    }
  }, [activeArt, flashStatus, font, imageWidth, isExporting, mode, themeId]);

  const loadLocalImageFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setImageError("Please choose a valid image file (PNG, JPG, WebP, GIF, or SVG).");
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        setImageError("Please choose an image under 15 MB for smooth browser conversion.");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          sourceRef.current = {
            el: img,
            w: img.naturalWidth || img.width || 320,
            h: img.naturalHeight || img.height || 240,
          };
          setUploadedName(file.name);
          setImageError("");
          signalUse("image_upload");
          recomputeImageAscii();
        };
        img.onerror = () => {
          setImageError("Could not decode that image in your browser. Try PNG or JPG.");
        };
        img.src = String(reader.result);
      };
      reader.onerror = () => {
        setImageError("Could not read the selected file.");
      };
      reader.readAsDataURL(file);
    },
    [recomputeImageAscii, signalUse],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    loadLocalImageFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    loadLocalImageFile(e.dataTransfer.files?.[0]);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next: ToolMode =
      e.key === "Home" || (e.key !== "End" && mode === "image") ? "text" : "image";
    setMode(next);
    (next === "text" ? textTabRef : imageTabRef).current?.focus();
  };

  const previewFontSizePx = useMemo(() => {
    if (mode === "text") {
      if (textResult.width > 95) return 10;
      if (textResult.width > 65) return 12;
      return 14;
    }
    if (imageDims.columns >= 120) return 7;
    if (imageDims.columns >= 88) return 9;
    if (imageDims.columns >= 60) return 11;
    return 13;
  }, [mode, textResult.width, imageDims.columns]);

  return (
    <section
      aria-label="ASCII Art Generator workspace"
      className="max-w-4xl mx-auto px-4 sm:px-6 min-w-0"
    >
      <div className="glass-card p-4 sm:p-6 space-y-5 min-w-0 border border-white/15">
        {/* Top Mode Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div
            role="tablist"
            aria-label="ASCII Art Generator mode"
            onKeyDown={handleTabKeyDown}
            className="inline-flex rounded-xl bg-slate-950/90 p-1 border border-white/15 w-full sm:w-auto"
          >
            <button
              ref={textTabRef}
              id="ascii-tab-text"
              type="button"
              role="tab"
              aria-selected={mode === "text"}
              aria-controls="ascii-panel-text"
              tabIndex={mode === "text" ? 0 : -1}
              onClick={() => setMode("text")}
              className={`flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                mode === "text"
                  ? "bg-cyan-300 text-slate-950"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              Text to ASCII (8 Fonts)
            </button>
            <button
              ref={imageTabRef}
              id="ascii-tab-image"
              type="button"
              role="tab"
              aria-selected={mode === "image"}
              aria-controls="ascii-panel-image"
              tabIndex={mode === "image" ? 0 : -1}
              onClick={() => {
                setMode("image");
                signalUse("image_tab");
              }}
              className={`flex-1 sm:flex-none rounded-lg px-4 py-2 text-sm font-bold transition-colors cursor-pointer ${
                mode === "image"
                  ? "bg-cyan-300 text-slate-950"
                  : "text-slate-200 hover:bg-white/10"
              }`}
            >
              Image to ASCII (Local)
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
            <span aria-hidden="true">●</span> 100% browser-local · Zero AI · Zero uploads
          </span>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: TEXT TO ASCII (FIGLET / UNICODE BANNER FONTS)         */}
        {/* ============================================================ */}
        <div
          id="ascii-panel-text"
          role="tabpanel"
          aria-labelledby="ascii-tab-text"
          hidden={mode !== "text"}
          className="space-y-4 min-w-0"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="ascii-text-input"
                className="text-sm font-semibold text-[#eef2ff]"
              >
                Enter your text (up to 120 characters)
              </label>
              <span className="text-xs font-medium text-slate-300">
                {inputText.length}/120 chars
              </span>
            </div>
            <textarea
              id="ascii-text-input"
              rows={2}
              maxLength={120}
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                signalUse("text_input");
              }}
              placeholder="Type a word, banner title, or gaming tag..."
              className="w-full rounded-xl border border-white/25 bg-slate-950/90 px-3.5 py-2.5 text-base font-mono text-[#eef2ff] placeholder:text-slate-300 focus:border-cyan-300 focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Text presets">
              <span className="text-xs font-semibold text-slate-300 mr-1">Try:</span>
              {ASCII_TEXT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setInputText(preset.text);
                    setFont(preset.font);
                    signalUse("text_preset");
                  }}
                  className="rounded-lg border border-white/20 bg-slate-900/90 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-300 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* 8 Built-in Fonts Switcher */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-200">
              FIGlet &amp; Unicode Font Style (8 built-in)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ASCII_FONTS.map((f) => {
                const active = font === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFont(f.id);
                      signalUse(`font_${f.id}`);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-cyan-300 bg-cyan-300/15 text-[#eef2ff]"
                        : "border-white/20 bg-slate-900/80 text-slate-200 hover:border-cyan-300/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs sm:text-sm font-bold truncate">
                        {f.name}
                      </span>
                    </div>
                    <span className="block text-[11px] font-medium text-cyan-300 mt-0.5">
                      {f.style} · {f.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Text Formatting Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-white/15 bg-slate-950/70 p-3.5">
            <label className="space-y-1 text-xs font-semibold text-slate-200">
              <span>Border Frame</span>
              <select
                value={frame}
                onChange={(e) => setFrame(e.target.value as AsciiFrameId)}
                className="w-full rounded-lg border border-white/25 bg-slate-900 px-2.5 py-2 text-sm text-[#eef2ff] focus:border-cyan-300 focus:outline-none"
              >
                {ASCII_FRAMES.map((fr) => (
                  <option key={fr.id} value={fr.id}>
                    {fr.label} ({fr.preview})
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-slate-200">
              <span>Line Wrap</span>
              <select
                value={maxLineChars}
                onChange={(e) => setMaxLineChars(Number(e.target.value))}
                className="w-full rounded-lg border border-white/25 bg-slate-900 px-2.5 py-2 text-sm text-[#eef2ff] focus:border-cyan-300 focus:outline-none"
              >
                {WRAP_OPTIONS.map((w) => (
                  <option key={w.value} value={w.value}>
                    {w.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-semibold text-slate-200">
              <span className="flex items-center justify-between">
                <span>Letter Spacing</span>
                <span className="font-mono text-cyan-300">{spacing} sp</span>
              </span>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={spacing}
                onChange={(e) => setSpacing(Number(e.target.value))}
                className="w-full accent-cyan-300 mt-2 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* ============================================================ */}
        {/* TAB 2: IMAGE TO ASCII (100% LOCAL CANVAS CONVERTER)          */}
        {/* ============================================================ */}
        <div
          id="ascii-panel-image"
          role="tabpanel"
          aria-labelledby="ascii-tab-image"
          hidden={mode !== "image"}
          className="space-y-4 min-w-0"
        >
          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-4 sm:p-5 text-center transition-colors ${
              isDragging
                ? "border-cyan-300 bg-cyan-300/10"
                : "border-white/25 bg-slate-950/75"
            }`}
          >
            <input
              ref={fileInputRef}
              id="ascii-image-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            <p className="text-sm font-semibold text-[#eef2ff]">
              {uploadedName
                ? `Loaded local image: ${uploadedName}`
                : "Drop any PNG, JPG, WebP, or SVG here to convert locally"}
            </p>
            <p className="text-xs text-slate-300 mt-1">
              Processed 100% inside your browser Canvas — your image never leaves your device.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-cyan-200 transition-colors cursor-pointer"
              >
                Choose Local Image
              </button>
              {uploadedName && (
                <button
                  type="button"
                  onClick={() => {
                    setUploadedName(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="rounded-xl border border-white/25 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-300 cursor-pointer"
                >
                  Back to Sample Art
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
              <span className="text-xs font-semibold text-slate-300">Built-in samples:</span>
              {SAMPLE_IMAGES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setUploadedName(null);
                    setSampleId(s.id);
                    signalUse(`sample_${s.id}`);
                  }}
                  aria-pressed={uploadedName === null && sampleId === s.id}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    uploadedName === null && sampleId === s.id
                      ? "border-cyan-300 bg-cyan-300/15 text-[#eef2ff]"
                      : "border-white/20 bg-slate-900 text-slate-200 hover:border-cyan-300/60"
                  }`}
                >
                  <span aria-hidden="true" className="mr-1">
                    {s.emoji}
                  </span>
                  {s.label}
                </button>
              ))}
            </div>
            {imageError && (
              <p role="alert" className="mt-2 text-xs font-semibold text-rose-300">
                {imageError}
              </p>
            )}
          </div>

          {/* Image-to-ASCII Real-Time Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-xl border border-white/15 bg-slate-950/70 p-3.5">
            {/* Width Slider + Presets */}
            <div className="space-y-2">
              <label
                htmlFor="ascii-width-slider"
                className="flex items-center justify-between text-xs font-semibold text-slate-200"
              >
                <span>Output Width (Columns)</span>
                <span className="font-mono text-cyan-300">{imageWidth} chars</span>
              </label>
              <input
                id="ascii-width-slider"
                type="range"
                min={MIN_ASCII_WIDTH}
                max={MAX_ASCII_WIDTH}
                step={2}
                value={imageWidth}
                onChange={(e) => setImageWidth(Number(e.target.value))}
                className="w-full accent-cyan-300 cursor-pointer"
              />
              <div className="flex flex-wrap gap-1.5">
                {WIDTH_PRESETS.map((wp) => (
                  <button
                    key={wp.value}
                    type="button"
                    onClick={() => setImageWidth(wp.value)}
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                      imageWidth === wp.value
                        ? "border-cyan-300 bg-cyan-300/15 text-[#eef2ff]"
                        : "border-white/20 bg-slate-900 text-slate-200 hover:border-cyan-300/60"
                    }`}
                  >
                    {wp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Character Density Set */}
            <div className="space-y-2">
              <label
                htmlFor="ascii-density-select"
                className="block text-xs font-semibold text-slate-200"
              >
                Character Density Set
              </label>
              <select
                id="ascii-density-select"
                value={density}
                onChange={(e) => setDensity(e.target.value as AsciiDensityId)}
                className="w-full rounded-lg border border-white/25 bg-slate-900 px-2.5 py-2 text-sm text-[#eef2ff] focus:border-cyan-300 focus:outline-none"
              >
                {ASCII_DENSITY_SETS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] font-mono text-slate-300 truncate">
                Ramp:{" "}
                <span className="text-cyan-300">
                  {ASCII_DENSITY_SETS.find((d) => d.id === density)?.ramp}
                </span>
              </p>
            </div>

            {/* Contrast Slider */}
            <div className="space-y-1.5">
              <label
                htmlFor="ascii-contrast-slider"
                className="flex items-center justify-between text-xs font-semibold text-slate-200"
              >
                <span>Contrast Boost</span>
                <span className="font-mono text-cyan-300">{contrast.toFixed(2)}×</span>
              </label>
              <input
                id="ascii-contrast-slider"
                type="range"
                min={0.6}
                max={1.8}
                step={0.05}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-cyan-300 cursor-pointer"
              />
            </div>

            {/* Invert Brightness Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-white/15 bg-slate-900/80 px-3 py-2">
              <div>
                <p className="text-xs font-semibold text-[#eef2ff]">Invert Brightness</p>
                <p className="text-[11px] text-slate-300">
                  Flip dark/light density for white paper vs dark terminals
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={invert}
                onClick={() => setInvert((prev) => !prev)}
                className={`ml-3 shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
                  invert
                    ? "bg-cyan-300 text-slate-950 border-cyan-300"
                    : "bg-slate-800 text-slate-200 border-white/25 hover:border-cyan-300"
                }`}
              >
                {invert ? "Inverted: ON" : "Inverted: OFF"}
              </button>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* SHARED PREVIEW THEME BAR + LIVE TERMINAL PREVIEW             */}
        {/* ============================================================ */}
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" aria-label="Preview and PNG export theme">
              <span className="text-xs font-semibold text-slate-300 mr-1">Theme:</span>
              {ASCII_THEMES.map((th) => (
                <button
                  key={th.id}
                  type="button"
                  aria-pressed={themeId === th.id}
                  onClick={() => setThemeId(th.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    themeId === th.id
                      ? "border-cyan-300 bg-cyan-300/15 text-[#eef2ff]"
                      : "border-white/20 bg-slate-900 text-slate-200 hover:border-cyan-300/60"
                  }`}
                >
                  {th.label}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono text-slate-300">
              {mode === "text"
                ? `${textResult.width} cols × ${textResult.lines} rows · ${textResult.chars} chars`
                : `${imageDims.columns} cols × ${imageDims.rows} rows · ${imageArt.length} chars`}
            </span>
          </div>

          {/* Monospace Output Canvas Box — strict max-w-full overflow-x-auto to guarantee 0 page overflow */}
          <div
            className="w-full max-w-full min-w-0 rounded-xl border p-3 sm:p-4 overflow-x-auto"
            style={{
              backgroundColor: activeTheme.bg ?? "#0b1020",
              borderColor: activeTheme.border,
              backgroundImage:
                activeTheme.bg === null
                  ? "repeating-conic-gradient(#1e293b 0% 25%, #0f172a 0% 50%)"
                  : undefined,
              backgroundSize: activeTheme.bg === null ? "16px 16px" : undefined,
            }}
          >
            {activeArt ? (
              <pre
                data-ascii-output
                className="font-mono leading-[1.15] whitespace-pre select-all m-0"
                style={{
                  color: activeTheme.fg,
                  fontSize: `${previewFontSizePx}px`,
                }}
              >
                {activeArt}
              </pre>
            ) : (
              <p className="text-sm font-mono text-slate-200 py-6 text-center">
                Type text above or choose an image to generate ASCII art.
              </p>
            )}
          </div>

          {/* Primary Actions Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy(activeArt, false)}
              disabled={!activeArt}
              className="rounded-xl bg-cyan-300 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Copy Plain Text
            </button>
            <button
              type="button"
              onClick={() => handleCopy(activeArt, true)}
              disabled={!activeArt}
              className="rounded-xl border border-cyan-300/60 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-300/15 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Copy ``` Code Block
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!activeArt || isExporting}
              className="rounded-xl border border-white/25 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-[#eef2ff] hover:border-cyan-300 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isExporting ? "Exporting PNG..." : "Download PNG"}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              disabled={!activeArt}
              className="rounded-xl border border-white/25 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-slate-200 hover:border-cyan-300 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Download .txt
            </button>

            {mode === "text" && (
              <button
                type="button"
                aria-pressed={compareAll}
                onClick={() => setCompareAll((prev) => !prev)}
                className={`ml-auto rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  compareAll
                    ? "border-cyan-300 bg-cyan-300/15 text-cyan-300"
                    : "border-white/25 bg-slate-900 text-slate-200 hover:border-cyan-300"
                }`}
              >
                {compareAll ? "Hide All-Fonts View" : "Preview All 8 Fonts"}
              </button>
            )}
          </div>

          {copyStatus && (
            <p
              role="status"
              aria-live="polite"
              className="text-xs sm:text-sm font-semibold text-emerald-300"
            >
              {copyStatus}
            </p>
          )}
        </div>

        {/* Optional Compare All 8 Fonts Gallery */}
        {mode === "text" && compareAll && compareGallery.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-white/15 min-w-0">
            <h2 className="text-sm font-bold text-[#eef2ff]">
              All 8 FIGlet &amp; Unicode Fonts Preview
            </h2>
            <div className="grid grid-cols-1 gap-3 min-w-0">
              {compareGallery.map(({ meta, result }) => (
                <div
                  key={meta.id}
                  className="rounded-xl border border-white/15 bg-slate-950/90 p-3 space-y-2 min-w-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#eef2ff]">
                      {meta.name}{" "}
                      <span className="text-cyan-300 font-medium">
                        ({meta.style} · {meta.height} rows)
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFont(meta.id)}
                        className="rounded-lg border border-white/25 bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-300 cursor-pointer"
                      >
                        Select
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(result.art, false, meta.name)}
                        className="rounded-lg bg-cyan-300 px-2.5 py-1 text-xs font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                  <div className="overflow-x-auto max-w-full">
                    <pre className="font-mono text-[11px] sm:text-xs leading-[1.15] text-cyan-300 whitespace-pre m-0">
                      {result.art}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
