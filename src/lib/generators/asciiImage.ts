// 100% browser-local, zero-AI Image-to-ASCII Canvas converter.
// Converts RGBA pixel buffers into density-mapped ASCII/Unicode art with
// adjustable width, character ramps, brightness inversion, and contrast tuning.

export type AsciiDensityId =
  | "standard"
  | "detailed"
  | "blocks"
  | "minimal"
  | "binary"
  | "dots";

export interface AsciiDensitySet {
  id: AsciiDensityId;
  name: string;
  ramp: string; // Ordered dark -> light (index 0 = darkest, last = brightest)
  description: string;
  bestFor: string;
}

export interface AsciiImageOptions {
  width: number; // Target columns (24..160)
  density: AsciiDensityId;
  invert?: boolean;
  contrast?: number; // 0.5..2.0 (default 1.0)
  aspectRatio?: number; // Vertical correction for monospace font cells (default 0.52)
}

export interface AsciiImageResult {
  art: string;
  columns: number;
  rows: number;
  chars: number;
  density: AsciiDensitySet;
}

export const ASCII_DENSITY_SETS: readonly AsciiDensitySet[] = [
  {
    id: "standard",
    name: "Standard (10 levels)",
    ramp: " .:-=+*#%@",
    description: "Classic 10-step ASCII ramp balancing clean contours and smooth midtones.",
    bestFor: "Portraits, logos & general photos on dark themes",
  },
  {
    id: "detailed",
    name: "Detailed (68 levels)",
    ramp: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
    description: "High-precision 68-character luminance gradient for photographic shading.",
    bestFor: "High-resolution 100–160 col landscapes & detailed scenes",
  },
  {
    id: "blocks",
    name: "Unicode Blocks (5 levels)",
    ramp: " ░▒▓█",
    description: "Crisp Unicode shade blocks producing bold retro pixel-dithered artwork.",
    bestFor: "Pixel art, icons, avatars & terminal visuals",
  },
  {
    id: "minimal",
    name: "High Contrast (5 levels)",
    ramp: " .:*#",
    description: "Five punchy ASCII characters that stay legible at small widths (32–64 cols).",
    bestFor: "Discord messages, phone screens & bold silhouettes",
  },
  {
    id: "binary",
    name: "Matrix Binary (0 / 1)",
    ramp: " .01",
    description: "Minimal cyber-terminal density ramp combining spaces, dots, zeros, and ones.",
    bestFor: "Hacker aesthetics, tech banners & poster backgrounds",
  },
  {
    id: "dots",
    name: "Halftone Dots",
    ramp: " ·•oO@",
    description: "Rounded halftone character progression for softer organic gradients.",
    bestFor: "Illustrations, comics & circular graphics",
  },
] as const;

export const MIN_ASCII_WIDTH = 24;
export const MAX_ASCII_WIDTH = 160;
export const DEFAULT_ASPECT_RATIO = 0.52;

export function getDensitySet(id: AsciiDensityId): AsciiDensitySet {
  return ASCII_DENSITY_SETS.find((s) => s.id === id) ?? ASCII_DENSITY_SETS[0];
}

export function clampAsciiWidth(width: number): number {
  if (!Number.isFinite(width)) return 80;
  return Math.max(MIN_ASCII_WIDTH, Math.min(MAX_ASCII_WIDTH, Math.round(width)));
}

export function computeTargetDimensions(
  srcWidth: number,
  srcHeight: number,
  targetCols: number,
  aspectRatio = DEFAULT_ASPECT_RATIO,
): { columns: number; rows: number } {
  const safeW = Math.max(1, Math.round(srcWidth));
  const safeH = Math.max(1, Math.round(srcHeight));
  const columns = clampAsciiWidth(targetCols);
  const ratio = Number.isFinite(aspectRatio) && aspectRatio > 0.2 && aspectRatio <= 1.2
    ? aspectRatio
    : DEFAULT_ASPECT_RATIO;
  const rows = Math.max(1, Math.min(200, Math.round((safeH / safeW) * columns * ratio)));
  return { columns, rows };
}

/**
 * Pure RGBA buffer -> ASCII converter.
 * Expects `rgba` to already be sampled at `(columns, rows)` (4 bytes per pixel).
 */
export function rgbaGridToAscii(
  rgba: Uint8ClampedArray,
  columns: number,
  rows: number,
  options: Pick<AsciiImageOptions, "density" | "invert" | "contrast">,
): AsciiImageResult {
  const density = getDensitySet(options.density);
  const rampChars = Array.from(density.ramp);
  const maxIdx = rampChars.length - 1;
  const invert = Boolean(options.invert);
  const contrast = Math.max(0.5, Math.min(2.0, options.contrast ?? 1.0));

  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    let line = "";
    for (let x = 0; x < columns; x++) {
      const offset = (y * columns + x) * 4;
      const r = rgba[offset] ?? 0;
      const g = rgba[offset + 1] ?? 0;
      const b = rgba[offset + 2] ?? 0;
      const a = (rgba[offset + 3] ?? 255) / 255;

      // Composite transparent pixels over dark backdrop (0) so transparent PNG logos look sharp
      const lumRaw = (0.299 * r + 0.587 * g + 0.114 * b) * a;
      let norm = lumRaw / 255;

      // Apply contrast centered around 0.5
      if (contrast !== 1.0) {
        norm = Math.max(0, Math.min(1, (norm - 0.5) * contrast + 0.5));
      }

      if (invert) {
        norm = 1 - norm;
      }

      const idx = Math.max(0, Math.min(maxIdx, Math.round(norm * maxIdx)));
      line += rampChars[idx];
    }
    lines.push(line);
  }

  const art = lines.join("\n");
  return {
    art,
    columns,
    rows,
    chars: art.length,
    density,
  };
}

/**
 * Browser Canvas helper: draws any HTMLImageElement / HTMLCanvasElement onto an offscreen canvas
 * at target character dimensions and converts it to ASCII synchronously (zero network calls).
 */
export function canvasSourceToAscii(
  source: HTMLImageElement | HTMLCanvasElement,
  srcWidth: number,
  srcHeight: number,
  options: AsciiImageOptions,
): AsciiImageResult {
  const { columns, rows } = computeTargetDimensions(
    srcWidth,
    srcHeight,
    options.width,
    options.aspectRatio,
  );
  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }
  ctx.clearRect(0, 0, columns, rows);
  ctx.drawImage(source, 0, 0, columns, rows);
  const imageData = ctx.getImageData(0, 0, columns, rows);
  return rgbaGridToAscii(imageData.data, columns, rows, options);
}

export type SampleImageId = "rocket" | "cat" | "mountain" | "planet";

export const SAMPLE_IMAGES: readonly { id: SampleImageId; label: string; emoji: string }[] = [
  { id: "rocket", label: "Retro Rocket", emoji: "🚀" },
  { id: "cat", label: "Neon Cat", emoji: "🐱" },
  { id: "mountain", label: "Sunset Peaks", emoji: "🏔️" },
  { id: "planet", label: "Ringed Planet", emoji: "🪐" },
] as const;

/**
 * Draws a crisp procedural sample illustration on an HTMLCanvasElement so users can
 * test Image-to-ASCII immediately without uploading a file (zero external image assets).
 */
export function createSampleImageCanvas(sample: SampleImageId): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (sample === "rocket") {
    ctx.fillStyle = "#080b14";
    ctx.fillRect(0, 0, 320, 240);
    // Stars
    ctx.fillStyle = "#cbd5e1";
    for (const [sx, sy, sr] of [
      [35, 38, 3], [80, 25, 2], [270, 40, 3], [290, 95, 2], [50, 180, 2], [260, 190, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Exhaust flame
    const flame = ctx.createRadialGradient(160, 190, 6, 160, 200, 42);
    flame.addColorStop(0, "#ffffff");
    flame.addColorStop(0.5, "#cbd5e1");
    flame.addColorStop(1, "rgba(8,11,20,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(138, 175);
    ctx.lineTo(160, 232);
    ctx.lineTo(182, 175);
    ctx.closePath();
    ctx.fill();
    // Fins
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(130, 130);
    ctx.lineTo(95, 178);
    ctx.lineTo(132, 170);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(190, 130);
    ctx.lineTo(225, 178);
    ctx.lineTo(188, 170);
    ctx.closePath();
    ctx.fill();
    // Rocket body
    const bodyGrad = ctx.createLinearGradient(125, 0, 195, 0);
    bodyGrad.addColorStop(0, "#94a3b8");
    bodyGrad.addColorStop(0.5, "#ffffff");
    bodyGrad.addColorStop(1, "#64748b");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(160, 22);
    ctx.quadraticCurveTo(205, 80, 190, 174);
    ctx.lineTo(130, 174);
    ctx.quadraticCurveTo(115, 80, 160, 22);
    ctx.closePath();
    ctx.fill();
    // Window
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(160, 96, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(155, 91, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (sample === "cat") {
    ctx.fillStyle = "#090b12";
    ctx.fillRect(0, 0, 320, 240);
    // Ears
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(95, 100);
    ctx.lineTo(82, 28);
    ctx.lineTo(145, 70);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(225, 100);
    ctx.lineTo(238, 28);
    ctx.lineTo(175, 70);
    ctx.closePath();
    ctx.fill();
    // Inner ears
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(104, 88);
    ctx.lineTo(95, 45);
    ctx.lineTo(134, 72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(216, 88);
    ctx.lineTo(225, 45);
    ctx.lineTo(186, 72);
    ctx.closePath();
    ctx.fill();
    // Head
    const headGrad = ctx.createRadialGradient(160, 125, 20, 160, 135, 90);
    headGrad.addColorStop(0, "#ffffff");
    headGrad.addColorStop(0.75, "#cbd5e1");
    headGrad.addColorStop(1, "#64748b");
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(160, 138, 84, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = "#090b12";
    ctx.beginPath();
    ctx.ellipse(126, 126, 15, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(194, 126, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(121, 120, 5, 0, Math.PI * 2);
    ctx.arc(189, 120, 5, 0, Math.PI * 2);
    ctx.fill();
    // Nose & whiskers
    ctx.fillStyle = "#090b12";
    ctx.beginPath();
    ctx.moveTo(150, 152);
    ctx.lineTo(170, 152);
    ctx.lineTo(160, 164);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 4;
    for (const [x1, y1, x2, y2] of [
      [32, 138, 92, 146], [30, 158, 92, 158], [38, 178, 94, 170],
      [288, 138, 228, 146], [290, 158, 228, 158], [282, 178, 226, 170],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else if (sample === "mountain") {
    const sky = ctx.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#111827");
    sky.addColorStop(0.55, "#475569");
    sky.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 240);
    // Sun
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(225, 76, 36, 0, Math.PI * 2);
    ctx.fill();
    // Distant mountain
    ctx.fillStyle = "#64748b";
    ctx.beginPath();
    ctx.moveTo(0, 185);
    ctx.lineTo(95, 72);
    ctx.lineTo(190, 185);
    ctx.closePath();
    ctx.fill();
    // Foreground peaks
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(60, 240);
    ctx.lineTo(165, 88);
    ctx.lineTo(275, 240);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(0, 240);
    ctx.lineTo(70, 118);
    ctx.lineTo(155, 240);
    ctx.closePath();
    ctx.fill();
    // Snow cap
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(165, 88);
    ctx.lineTo(190, 124);
    ctx.lineTo(170, 118);
    ctx.lineTo(155, 130);
    ctx.lineTo(143, 120);
    ctx.closePath();
    ctx.fill();
  } else {
    // Ringed planet
    ctx.fillStyle = "#06080f";
    ctx.fillRect(0, 0, 320, 240);
    // Back ring
    ctx.save();
    ctx.translate(160, 120);
    ctx.rotate(-0.32);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 124, 34, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    // Planet sphere
    const sphere = ctx.createRadialGradient(132, 92, 12, 160, 120, 66);
    sphere.addColorStop(0, "#ffffff");
    sphere.addColorStop(0.55, "#94a3b8");
    sphere.addColorStop(1, "#1e293b");
    ctx.fillStyle = sphere;
    ctx.beginPath();
    ctx.arc(160, 120, 62, 0, Math.PI * 2);
    ctx.fill();
    // Front ring
    ctx.save();
    ctx.translate(160, 120);
    ctx.rotate(-0.32);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, 124, 34, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  return canvas;
}
