// Browser-local Canvas PNG exporter for Text & Image ASCII Art (zero uploads).

export type AsciiThemeId = "cyber" | "matrix" | "amber" | "paper" | "transparent";

export interface AsciiTheme {
  id: AsciiThemeId;
  label: string;
  bg: string | null; // null = transparent
  fg: string;
  accent: string;
  border: string;
}

export interface AsciiPngLayout {
  width: number;
  height: number;
  fontSize: number;
  lineHeight: number;
  paddingX: number;
  paddingY: number;
  maxCols: number;
  lineCount: number;
}

export const ASCII_THEMES: readonly AsciiTheme[] = [
  {
    id: "cyber",
    label: "Cyber Dark",
    bg: "#0b1020",
    fg: "#67e8f9",
    accent: "#a78bfa",
    border: "rgba(103, 232, 249, 0.25)",
  },
  {
    id: "matrix",
    label: "Matrix Green",
    bg: "#050d08",
    fg: "#4ade80",
    accent: "#86efac",
    border: "rgba(74, 222, 128, 0.25)",
  },
  {
    id: "amber",
    label: "Amber CRT",
    bg: "#140d04",
    fg: "#fbbf24",
    accent: "#fcd34d",
    border: "rgba(251, 191, 36, 0.28)",
  },
  {
    id: "paper",
    label: "Classic Light",
    bg: "#ffffff",
    fg: "#0f172a",
    accent: "#334155",
    border: "rgba(15, 23, 42, 0.16)",
  },
  {
    id: "transparent",
    label: "Transparent",
    bg: null,
    fg: "#eef2ff",
    accent: "#67e8f9",
    border: "rgba(238, 242, 255, 0.22)",
  },
] as const;

export function getAsciiTheme(id: AsciiThemeId): AsciiTheme {
  return ASCII_THEMES.find((t) => t.id === id) ?? ASCII_THEMES[0];
}

export function computeAsciiPngLayout(art: string): AsciiPngLayout {
  const lines = art.split("\n");
  const lineCount = Math.max(1, lines.length);
  const maxCols = Math.max(1, ...lines.map((l) => [...l].length));

  // Scale font size dynamically so both short banners and 160-col image art export crisply
  const idealFontSize = maxCols <= 40 ? 24 : maxCols <= 80 ? 18 : maxCols <= 120 ? 14 : 11;
  const fontSize = Math.max(10, Math.min(26, idealFontSize));
  const charWidth = fontSize * 0.62;
  const lineHeight = Math.round(fontSize * 1.18);
  const paddingX = Math.round(fontSize * 1.8);
  const paddingY = Math.round(fontSize * 1.6);
  const footerHeight = 28;

  const rawWidth = Math.ceil(maxCols * charWidth + paddingX * 2);
  const rawHeight = Math.ceil(lineCount * lineHeight + paddingY * 2 + footerHeight);

  return {
    width: Math.max(320, Math.min(2400, rawWidth)),
    height: Math.max(180, Math.min(2400, rawHeight)),
    fontSize,
    lineHeight,
    paddingX,
    paddingY,
    maxCols,
    lineCount,
  };
}

export function renderAsciiToCanvas(
  art: string,
  themeId: AsciiThemeId,
): HTMLCanvasElement {
  const theme = getAsciiTheme(themeId);
  const layout = computeAsciiPngLayout(art);
  const lines = art.split("\n");

  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (theme.bg) {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, layout.width, layout.height);

    // Subtle inset frame
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, layout.width - 20, layout.height - 20);
  } else {
    ctx.clearRect(0, 0, layout.width, layout.height);
  }

  ctx.font = `600 ${layout.fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace`;
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.fg;

  // Measure actual monospace advance width so text centers cleanly inside canvas
  const longestLine = lines.reduce((a, b) => ([...b].length > [...a].length ? b : a), "");
  const measuredW = ctx.measureText(longestLine).width;
  const startX = Math.max(layout.paddingX, Math.floor((layout.width - measuredW) / 2));

  lines.forEach((line, idx) => {
    ctx.fillText(line, startX, layout.paddingY + idx * layout.lineHeight);
  });

  // Clean subtle watermark in bottom-right corner
  ctx.font = "500 12px system-ui, -apple-system, sans-serif";
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.72;
  ctx.textAlign = "right";
  ctx.fillText("randomtopics.app/ascii-art-generator", layout.width - 22, layout.height - 24);
  ctx.globalAlpha = 1;

  return canvas;
}

export async function exportAsciiPngBlob(
  art: string,
  themeId: AsciiThemeId,
): Promise<Blob | null> {
  const canvas = renderAsciiToCanvas(art, themeId);
  return await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}
