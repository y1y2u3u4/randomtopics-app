// 100% browser-local HD PNG Tier List Exporter (zero uploads, zero watermarks).
// Uses HTML5 Canvas with crisp rounded tier badges, auto-contrasting inks,
// cover-cropped local photos, and stylized emoji/accent text cards.

import {
  getReadableInk,
  type TierBoardState,
  type TierExportTheme,
  type TierItem,
  type TierRow,
} from "./tierList";

export const TIER_EXPORT_WIDTH = 1600;
const OUTER_PAD = 36;
const HEADER_HEIGHT = 96;
const BOTTOM_PAD = 36;
const LABEL_WIDTH = 176;
const ROW_GAP = 8;
const TILE_SIZE = 148;
const TILE_GAP = 12;
const ROW_INNER_PAD = 14;
const BOARD_INNER_WIDTH = TIER_EXPORT_WIDTH - OUTER_PAD * 2;
const TRACK_WIDTH = BOARD_INNER_WIDTH - LABEL_WIDTH;
const TILES_PER_ROW = Math.max(
  1,
  Math.floor((TRACK_WIDTH - ROW_INNER_PAD * 2 + TILE_GAP) / (TILE_SIZE + TILE_GAP)),
);

const FONT_STACK = `"Plus Jakarta Sans", "Outfit", "Helvetica Neue", Arial, sans-serif`;

export interface TierExportRowRect {
  tier: TierRow;
  y: number;
  height: number;
  items: {
    item: TierItem;
    x: number;
    y: number;
    size: number;
  }[];
}

export interface TierExportLayout {
  width: number;
  height: number;
  title: string;
  theme: TierExportTheme;
  tilesPerRow: number;
  rows: TierExportRowRect[];
}

export function computeTierListExportLayout(state: TierBoardState): TierExportLayout {
  let cursorY = OUTER_PAD + HEADER_HEIGHT;
  const rows: TierExportRowRect[] = [];

  for (const tier of state.tiers) {
    const list = state.placements[tier.id] ?? [];
    const subRows = Math.max(1, Math.ceil(list.length / TILES_PER_ROW));
    const height = ROW_INNER_PAD * 2 + subRows * TILE_SIZE + (subRows - 1) * TILE_GAP;

    const positioned = list.map((item, idx) => {
      const col = idx % TILES_PER_ROW;
      const row = Math.floor(idx / TILES_PER_ROW);
      const x = OUTER_PAD + LABEL_WIDTH + ROW_INNER_PAD + col * (TILE_SIZE + TILE_GAP);
      const y = cursorY + ROW_INNER_PAD + row * (TILE_SIZE + TILE_GAP);
      return { item, x, y, size: TILE_SIZE };
    });

    rows.push({
      tier,
      y: cursorY,
      height,
      items: positioned,
    });
    cursorY += height + ROW_GAP;
  }

  const totalHeight = Math.max(420, cursorY - ROW_GAP + BOTTOM_PAD);

  return {
    width: TIER_EXPORT_WIDTH,
    height: totalHeight,
    title: (state.title || "Tier List").trim(),
    theme: state.exportTheme,
    tilesPerRow: TILES_PER_ROW,
    rows,
  };
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/.$/, "")}…`;
  }

  return lines.map((line) => {
    let trimmed = line;
    while (trimmed.length > 1 && ctx.measureText(trimmed).width > maxWidth) {
      trimmed = `${trimmed.slice(0, -2)}…`;
    }
    return trimmed;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
}

/**
 * Renders a crisp, high-resolution, strictly watermark-free PNG Blob locally via HTML5 Canvas.
 */
export async function renderTierListPngBlob(state: TierBoardState): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const layout = computeTierListExportLayout(state);

  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isLight = layout.theme === "light";
  const palette = isLight
    ? {
        bgTop: "#f8fafc",
        bgBottom: "#eef2ff",
        title: "#0f172a",
        rowBg: "#ffffff",
        rowBorder: "#cbd5e1",
        cardBg: "#f8fafc",
        cardBorder: "#cbd5e1",
        cardText: "#0f172a",
      }
    : {
        bgTop: "#0e101c",
        bgBottom: "#14182a",
        title: "#f8fafc",
        rowBg: "#191d30",
        rowBorder: "rgba(255,255,255,0.12)",
        cardBg: "#232842",
        cardBorder: "rgba(255,255,255,0.14)",
        cardText: "#f8fafc",
      };

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, layout.height);
  bgGrad.addColorStop(0, palette.bgTop);
  bgGrad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, layout.width, layout.height);

  // Header title (clean, zero watermark)
  ctx.fillStyle = palette.title;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `800 48px ${FONT_STACK}`;
  ctx.fillText(layout.title, layout.width / 2, OUTER_PAD + HEADER_HEIGHT / 2 - 4, BOARD_INNER_WIDTH);

  // Preload any local image cards in parallel
  const imageItems = layout.rows.flatMap((r) => r.items).filter((entry) => Boolean(entry.item.imageUrl));
  const loadedImages = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    imageItems.map(async (entry) => {
      const img = await loadImage(entry.item.imageUrl!);
      loadedImages.set(entry.item.id, img);
    }),
  );

  // Draw each tier row
  for (const row of layout.rows) {
    const rowX = OUTER_PAD;
    const rowY = row.y;
    const rowH = row.height;

    // Row container background
    ctx.save();
    drawRoundedRect(ctx, rowX, rowY, BOARD_INNER_WIDTH, rowH, 16);
    ctx.fillStyle = palette.rowBg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = palette.rowBorder;
    ctx.stroke();
    ctx.clip();

    // Left colored tier badge
    ctx.fillStyle = row.tier.color;
    ctx.fillRect(rowX, rowY, LABEL_WIDTH, rowH);

    // Subtle right divider on tier badge
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    ctx.fillRect(rowX + LABEL_WIDTH - 2, rowY, 2, rowH);

    // Auto-scaled tier label with WCAG AA >= 4.5:1 ink
    const ink = getReadableInk(row.tier.color);
    const labelText = row.tier.label.trim() || "?";
    const fontSize = labelText.length <= 2 ? 64 : labelText.length <= 6 ? 38 : 26;
    ctx.fillStyle = ink;
    ctx.font = `900 ${fontSize}px ${FONT_STACK}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const labelLines = wrapCanvasText(ctx, labelText, LABEL_WIDTH - 24, 3);
    const lineHeight = fontSize * 1.12;
    labelLines.forEach((line, idx) => {
      const ly = rowY + rowH / 2 + (idx - (labelLines.length - 1) / 2) * lineHeight;
      ctx.fillText(line, rowX + LABEL_WIDTH / 2, ly);
    });

    // Draw each placed tile
    for (const tile of row.items) {
      const { item, x, y, size } = tile;
      const img = loadedImages.get(item.id) ?? null;

      ctx.save();
      drawRoundedRect(ctx, x, y, size, size, 14);
      ctx.clip();

      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
        if (item.label) {
          ctx.fillStyle = "rgba(10, 12, 22, 0.76)";
          ctx.fillRect(x, y + size - 34, size, 34);
          ctx.fillStyle = "#ffffff";
          ctx.font = `700 16px ${FONT_STACK}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const caption = wrapCanvasText(ctx, item.label, size - 14, 1)[0] ?? "";
          ctx.fillText(caption, x + size / 2, y + size - 17);
        }
      } else {
        const accent = item.accent ?? "#4dabf7";
        ctx.fillStyle = palette.cardBg;
        ctx.fillRect(x, y, size, size);

        // Crisp top color bar on text cards
        ctx.fillStyle = accent;
        ctx.fillRect(x, y, size, 8);

        if (item.emoji) {
          ctx.font = `44px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(item.emoji, x + size / 2, y + 54);

          ctx.fillStyle = palette.cardText;
          ctx.font = `700 18px ${FONT_STACK}`;
          const lines = wrapCanvasText(ctx, item.label, size - 18, 2);
          lines.forEach((line, li) => {
            const ty = y + 106 + (li - (lines.length - 1) / 2) * 22;
            ctx.fillText(line, x + size / 2, ty);
          });
        } else {
          ctx.fillStyle = palette.cardText;
          ctx.font = `800 20px ${FONT_STACK}`;
          const lines = wrapCanvasText(ctx, item.label, size - 20, 4);
          lines.forEach((line, li) => {
            const ty = y + size / 2 + 4 + (li - (lines.length - 1) / 2) * 24;
            ctx.fillText(line, x + size / 2, ty);
          });
        }

        // Subtle card frame
        ctx.strokeStyle = palette.cardBorder;
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, x + 1, y + 1, size - 2, size - 2, 13);
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.restore();
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export function buildTierListFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "tier-list"}.png`;
}
