// Pure browser HTML5 Canvas 2D renderer for 1080x1350 (4:5 portrait) Spin the Bottle party cards.
// Zero network requests, zero external fonts, guaranteed high-contrast typography.

import {
  BOTTLE_THEMES,
  SECTOR_COLORS,
  SPIN_PACKS,
  type BottleThemeId,
  type SpinPrompt,
} from "@/data/spinTheBottle";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export interface SpinPartyCardPayload {
  playerName: string;
  playerIndex: number;
  players: readonly string[];
  bottleAngle: number;
  prompt: SpinPrompt;
  roundNumber: number;
  bottleThemeId: BottleThemeId;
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
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        current = rest;
        break;
      }
    }
  }
  lines.push(current);
  if (lines.length > maxLines) lines.length = maxLines;

  const last = lines.length - 1;
  if (ctx.measureText(lines[last]).width > maxWidth) {
    let trimmed = lines[last];
    while (trimmed.length > 4 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[last] = `${trimmed}…`;
  }
  return lines;
}

export function renderSpinPartyCardDataUrl(payload: SpinPartyCardPayload): string {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const packMeta = SPIN_PACKS.find((p) => p.id === payload.prompt.pack) ?? SPIN_PACKS[0];
  const theme = BOTTLE_THEMES[payload.bottleThemeId] ?? BOTTLE_THEMES.emerald;
  const accent = SECTOR_COLORS[payload.playerIndex % SECTOR_COLORS.length];

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  bg.addColorStop(0, "#0b1020");
  bg.addColorStop(0.55, "#111830");
  bg.addColorStop(1, "#090d1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Radial celebratory glow behind mini wheel
  const glow = ctx.createRadialGradient(CARD_WIDTH / 2, 415, 24, CARD_WIDTH / 2, 415, 320);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, "rgba(11,16,32,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 80, CARD_WIDTH, 660);

  // Outer card frame
  drawRoundedRect(ctx, 42, 42, CARD_WIDTH - 84, CARD_HEIGHT - 84, 42);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header brand badge
  ctx.textAlign = "center";
  ctx.fillStyle = "#38bdf8";
  ctx.font = "700 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("RANDOMTOPICS.APP  ·  SPIN THE BOTTLE", CARD_WIDTH / 2, 118);

  // Pack pill
  const packBadge = `${packMeta.label.toUpperCase()}  ·  ROUND #${payload.roundNumber}`;
  ctx.font = "700 22px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillW = Math.min(760, ctx.measureText(packBadge).width + 64);
  drawRoundedRect(ctx, (CARD_WIDTH - pillW) / 2, 144, pillW, 50, 25);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = `${packMeta.accent}99`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(packBadge, CARD_WIDTH / 2, 177);

  // Mini tabletop wheel illustration
  const cx = CARD_WIDTH / 2;
  const cy = 415;
  const radius = 175;
  const count = Math.max(2, payload.players.length);
  const spanRad = (Math.PI * 2) / count;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 14, 0, Math.PI * 2);
  ctx.fillStyle = "#0f172a";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 4;
  ctx.stroke();

  for (let i = 0; i < count; i++) {
    const startAngle = -Math.PI / 2 + i * spanRad - spanRad / 2;
    const endAngle = startAngle + spanRad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle =
      i === payload.playerIndex
        ? `${SECTOR_COLORS[i % SECTOR_COLORS.length]}66`
        : "rgba(255,255,255,0.04)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Seat dot
    const mid = -Math.PI / 2 + i * spanRad;
    const dx = cx + Math.cos(mid) * (radius - 26);
    const dy = cy + Math.sin(mid) * (radius - 26);
    ctx.beginPath();
    ctx.arc(dx, dy, i === payload.playerIndex ? 14 : 8, 0, Math.PI * 2);
    ctx.fillStyle = SECTOR_COLORS[i % SECTOR_COLORS.length];
    ctx.fill();
    if (i === payload.playerIndex) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // Stylized bottle pointing at winning angle
  ctx.translate(cx, cy);
  ctx.rotate((payload.bottleAngle * Math.PI) / 180);
  // Bottle body
  drawRoundedRect(ctx, -24, -18, 48, 108, 18);
  const bottleGrad = ctx.createLinearGradient(-24, -100, 24, 90);
  bottleGrad.addColorStop(0, theme.bodyStart);
  bottleGrad.addColorStop(0.55, theme.bodyMid);
  bottleGrad.addColorStop(1, theme.bodyEnd);
  ctx.fillStyle = bottleGrad;
  ctx.fill();
  ctx.strokeStyle = theme.neckStroke;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Bottle neck
  drawRoundedRect(ctx, -11, -104, 22, 92, 9);
  ctx.fillStyle = bottleGrad;
  ctx.fill();
  ctx.stroke();
  // Metallic cap
  drawRoundedRect(ctx, -13, -116, 26, 16, 5);
  ctx.fillStyle = theme.capFill;
  ctx.fill();
  // Center bottle emblem
  drawRoundedRect(ctx, -17, 14, 34, 42, 6);
  ctx.fillStyle = theme.labelBg;
  ctx.fill();
  ctx.restore();

  // Winner spotlight
  ctx.textAlign = "center";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("THE BOTTLE POINTED AT", CARD_WIDTH / 2, 672);

  ctx.fillStyle = "#ffffff";
  ctx.font = "800 72px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const displayWinner = payload.playerName.slice(0, 18);
  ctx.fillText(displayWinner, CARD_WIDTH / 2, 756);

  // Colored underline accent
  drawRoundedRect(ctx, CARD_WIDTH / 2 - 110, 778, 220, 8, 4);
  ctx.fillStyle = accent;
  ctx.fill();

  // Prompt card container
  const boxX = 84;
  const boxY = 824;
  const boxW = CARD_WIDTH - 168;
  const boxH = 368;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 30);
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Optional Truth/Dare pill inside card
  let promptStartY = boxY + 112;
  if (payload.prompt.kind) {
    const kindLabel = payload.prompt.kind === "truth" ? "CLEAN TRUTH" : "CLEAN DARE";
    const kindColor = payload.prompt.kind === "truth" ? "#38bdf8" : "#f472b6";
    drawRoundedRect(ctx, CARD_WIDTH / 2 - 110, boxY + 34, 220, 42, 21);
    ctx.fillStyle = `${kindColor}28`;
    ctx.fill();
    ctx.strokeStyle = kindColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 20px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(kindLabel, CARD_WIDTH / 2, boxY + 62);
    promptStartY = boxY + 132;
  }

  // Wrapped prompt text
  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 38px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const lines = wrapLines(ctx, payload.prompt.text, boxW - 88, 5);
  const lineHeight = 52;
  const totalTextHeight = lines.length * lineHeight;
  const centeredStartY =
    payload.prompt.kind
      ? Math.max(promptStartY, boxY + 96 + (boxH - 116 - totalTextHeight) / 2 + 34)
      : boxY + (boxH - totalTextHeight) / 2 + 34;

  lines.forEach((line, idx) => {
    ctx.fillText(line, CARD_WIDTH / 2, centeredStartY + idx * lineHeight);
  });

  // Footer metadata
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 22px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${payload.players.length} Players  ·  100% Clean All-Ages Party Edition  ·  randomtopics.app/spin-the-bottle`,
    CARD_WIDTH / 2,
    1264,
  );

  return canvas.toDataURL("image/png");
}
