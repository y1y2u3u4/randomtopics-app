// 100% Browser-Local Watermark-Free SVG, Transparent PNG, and 1080x1350 Share Card Exporter.
// Zero server uploads, zero external fonts, zero AI, zero watermarks.

import {
  type AmbigramStyleId,
  type AmbigramTheme,
  type ShadowStyleId,
  type StrokeWeightId,
  getStyleById,
  renderAmbigramSvg,
  sanitizeAmbigramWord,
} from "./ambigram";

export const SHARE_CARD_WIDTH = 1080;
export const SHARE_CARD_HEIGHT = 1350;

export interface ShareCardExportInput {
  top: string;
  bottom: string;
  style: AmbigramStyleId;
  theme: AmbigramTheme;
  strokeWeight: StrokeWeightId;
  shadowStyle: ShadowStyleId;
  ornaments: boolean;
}

export function buildAmbigramFilename(
  topRaw: string,
  bottomRaw: string,
  style: AmbigramStyleId,
  suffix: string,
  ext: "svg" | "png",
): string {
  const top = (sanitizeAmbigramWord(topRaw) || "swims").toLowerCase();
  const bottom = (sanitizeAmbigramWord(bottomRaw) || top).toLowerCase();
  const base = bottom !== top ? `${top}-${bottom}` : top;
  const tag = suffix ? `-${suffix}` : "";
  return `ambigram-${base}-${style}${tag}.${ext}`;
}

export function triggerDownload(blob: Blob, filename: string): void {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function buildCleanSvgBlob(svgMarkup: string): Blob {
  return new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
}

function loadSvgImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

/**
 * Exports a crisp, watermark-free transparent PNG directly from SVG markup.
 */
export async function renderTransparentPngBlob(
  svgMarkup: string,
  svgWidth: number,
  svgHeight: number,
  targetWidth = 1600,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const scale = targetWidth / Math.max(1, svgWidth);
  const outW = Math.round(svgWidth * scale);
  const outH = Math.round(svgHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, outW, outH);
  const img = await loadSvgImage(svgMarkup);
  ctx.drawImage(img, 0, 0, outW, outH);
  return canvasToPngBlob(canvas);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/**
 * Exports a crisp 1080x1350 social share card showing both Upright (0°)
 * and Flipped (180°) orientations of the exact same vector ambigram.
 * Strictly zero watermark.
 */
export async function renderAmbigramShareCardBlob(
  input: ShareCardExportInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const rendered = renderAmbigramSvg({
    top: input.top,
    bottom: input.bottom,
    style: input.style,
    inkColor: input.theme.ink,
    backgroundColor: "transparent",
    strokeWeight: input.strokeWeight,
    shadowStyle: input.shadowStyle,
    ornaments: input.ornaments,
  });

  const canvas = document.createElement("canvas");
  canvas.width = SHARE_CARD_WIDTH;
  canvas.height = SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = SHARE_CARD_WIDTH;
  const h = SHARE_CARD_HEIGHT;
  const { theme } = input;
  const stylePreset = getStyleById(input.style);
  const isLight = theme.id === "ivory-ink";

  // 1. Studio backdrop
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, theme.bg);
  bgGrad.addColorStop(0.5, theme.stageBg);
  bgGrad.addColorStop(1, theme.bg);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient radial halo
  const halo = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 620);
  halo.addColorStop(0, isLight ? "rgba(20, 18, 24, 0.05)" : `${theme.ink}22`);
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Outer studio frame
  roundRect(ctx, 44, 44, w - 88, h - 88, 36);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Header metadata
  ctx.textAlign = "center";
  ctx.fillStyle = theme.ink;
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("180° ROTATIONAL AMBIGRAM", w / 2, 118);

  ctx.fillStyle = theme.labelInk;
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  const subtitle = rendered.layout.isDual
    ? `${rendered.layout.top}  ↔  ${rendered.layout.bottom}  ·  ${stylePreset.name}`
    : `${rendered.layout.top}  ·  ${stylePreset.name}  ·  ${rendered.layout.symmetryScore}% Symmetry`;
  ctx.fillText(subtitle, w / 2, 162);

  // Load SVG artwork once and draw both 0° and 180° panels
  const img = await loadSvgImage(rendered.svg);
  const maxArtW = 860;
  const maxArtH = 310;
  const fitScale = Math.min(maxArtW / rendered.width, maxArtH / rendered.height);
  const drawW = rendered.width * fitScale;
  const drawH = rendered.height * fitScale;

  // Panel 1: Upright (0°)
  roundRect(ctx, 84, 210, w - 168, 430, 28);
  ctx.fillStyle = isLight ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.035)";
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.labelInk;
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(`0° UPRIGHT · READS “${rendered.layout.top}”`, w / 2, 260);
  ctx.drawImage(img, (w - drawW) / 2, 442 - drawH / 2, drawW, drawH);

  // Center flip divider pill
  roundRect(ctx, w / 2 - 190, 666, 380, 56, 28);
  ctx.fillStyle = isLight ? "#141218" : theme.ink;
  ctx.fill();
  ctx.fillStyle = isLight ? "#fbf8f2" : "#08080f";
  ctx.font = "800 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("↻  FLIPPED 180°  ↻", w / 2, 702);

  // Panel 2: Inverted (180°)
  roundRect(ctx, 84, 748, w - 168, 430, 28);
  ctx.fillStyle = isLight ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.035)";
  ctx.fill();
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.labelInk;
  ctx.font = "700 20px system-ui, -apple-system, sans-serif";
  ctx.fillText(`180° UPSIDE-DOWN · READS “${rendered.layout.bottom}”`, w / 2, 798);

  ctx.save();
  ctx.translate(w / 2, 980);
  ctx.rotate(Math.PI);
  ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  // Footer symmetry spec
  ctx.fillStyle = theme.labelInk;
  ctx.globalAlpha = 0.78;
  ctx.font = "600 21px system-ui, -apple-system, sans-serif";
  const pairStrip = rendered.layout.cells.map((c) => `${c.front}↔${c.back}`).join("   ");
  ctx.fillText(pairStrip, w / 2, 1244);
  ctx.globalAlpha = 1;

  return canvasToPngBlob(canvas);
}
