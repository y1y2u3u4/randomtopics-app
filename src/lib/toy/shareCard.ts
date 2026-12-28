// Pure client-side HTML5 Canvas 2D shareable result card exporters (1080x1350 4:5 PNG).
// Zero external fonts, zero external images, crisp brand watermark for social/chat sharing.

export const TOY_CARD_WIDTH = 1080;
export const TOY_CARD_HEIGHT = 1350;

export type ExportCardResult =
  | { status: "native" | "downloaded" | "copied_and_downloaded" }
  | { status: "aborted" | "failed" };

function roundRectPath(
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

export function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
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
        current = [current, ...words.slice(i + 1)].join(" ");
        break;
      }
    }
  }
  lines.push(current);
  if (lines.length > maxLines) lines.length = maxLines;

  const lastIdx = lines.length - 1;
  if (ctx.measureText(lines[lastIdx]).width > maxWidth) {
    let trimmed = lines[lastIdx];
    while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[lastIdx] = `${trimmed}…`;
  }
  return lines;
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}

function drawBrandBadge(
  ctx: CanvasRenderingContext2D,
  label: string,
  darkMode: boolean,
): void {
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  ctx.save();
  roundRectPath(ctx, 84, h - 148, w - 168, 76, 38);
  ctx.fillStyle = darkMode ? "rgba(255,255,255,0.07)" : "#17130d";
  ctx.fill();
  ctx.strokeStyle = darkMode ? "rgba(0,229,255,0.35)" : "#17130d";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = darkMode ? "#eef2ff" : "#f7f0dc";
  ctx.font = "800 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(label, w / 2, h - 110);
  ctx.restore();
}

export interface WheelWinnerCardInput {
  winner: string;
  entries: readonly string[];
  spinCount: number;
  locale?: "en" | "es";
}

export async function renderWheelWinnerCardBlob(input: WheelWinnerCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isEs = input.locale === "es";

  // Deep arcade backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#080915");
  bg.addColorStop(0.5, "#141033");
  bg.addColorStop(1, "#090b18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft celebratory glow behind mini wheel
  const glow = ctx.createRadialGradient(w / 2, 430, 30, w / 2, 430, 360);
  glow.addColorStop(0, "rgba(255, 45, 120, 0.34)");
  glow.addColorStop(0.55, "rgba(0, 229, 255, 0.14)");
  glow.addColorStop(1, "rgba(8, 9, 21, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 40, w, 780);

  // Outer rounded frame
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top label
  ctx.textAlign = "center";
  ctx.fillStyle = "#00e5ff";
  ctx.font = "800 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(isEs ? "RULETA DE NOMBRES  ·  GANADOR" : "WHEEL OF NAMES  ·  WINNER", w / 2, 122);

  // Stylized mini wheel emblem
  const cx = w / 2;
  const cy = 408;
  const r = 196;
  const palette = ["#00b8d9", "#ff4fa3", "#ffb020", "#7c5cff", "#2ec27e", "#ff6b4a", "#4fc3f7", "#c05cff"];
  const sliceCount = Math.max(4, Math.min(12, input.entries.length || 8));
  const step = (Math.PI * 2) / sliceCount;

  ctx.save();
  for (let i = 0; i < sliceCount; i++) {
    const start = -Math.PI / 2 + i * step;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + step);
    ctx.closePath();
    ctx.fillStyle = palette[i % palette.length];
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Outer rim + center hub
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#141033";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Top pointer triangle
  ctx.beginPath();
  ctx.moveTo(cx, cy - r + 24);
  ctx.lineTo(cx - 26, cy - r - 26);
  ctx.lineTo(cx + 26, cy - r - 26);
  ctx.closePath();
  ctx.fillStyle = "#ff2d78";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Winner spotlight panel
  roundRectPath(ctx, 84, 668, w - 168, 380, 34);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,226,52,0.5)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffe234";
  ctx.font = "800 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(isEs ? "🏆 GANADOR SELECCIONADO" : "🏆 PICKED WINNER", w / 2, 742);

  ctx.fillStyle = "#ffffff";
  const fontSize = input.winner.length > 18 ? 64 : input.winner.length > 12 ? 78 : 92;
  ctx.font = `900 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const lines = wrapCanvasLines(ctx, input.winner, w - 240, 2);
  const startY = lines.length === 1 ? 865 : 832;
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * (fontSize + 14));
  });

  // Meta pill
  const entryCount = Math.max(1, input.entries.length);
  const metaText = isEs
    ? `1 de ${entryCount} opciones  ·  Giro #${Math.max(1, input.spinCount)}`
    : `1 of ${entryCount} entries  ·  Spin #${Math.max(1, input.spinCount)}`;
  ctx.fillStyle = "#9ca9c9";
  ctx.font = "700 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(metaText, w / 2, 1004);

  // Subtle decorative confetti dots
  const dotCoords = [
    [140, 210, "#ffe234"], [930, 225, "#ff2d78"], [165, 550, "#00e5ff"],
    [910, 540, "#00ff88"], [230, 290, "#b14eff"], [850, 310, "#ff6b35"],
  ] as const;
  for (const [dx, dy, color] of dotCoords) {
    ctx.beginPath();
    ctx.arc(dx, dy, 10, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  drawBrandBadge(ctx, "randomtopics.app/wheel-of-names", true);
  return canvasToPngBlob(canvas);
}

export interface MarvelCardCharacter {
  name: string;
  realName?: string;
  side: "hero" | "villain" | "anti";
  debut: number;
  eraLabel: string;
  abilities: string;
  teams: readonly string[];
  bio: string;
  mcu?: boolean;
}

const MARVEL_SIDE_ACCENT: Record<MarvelCardCharacter["side"], string> = {
  hero: "#2f6bff",
  villain: "#ff3b4e",
  anti: "#a855f7",
};
const MARVEL_SIDE_LABEL: Record<MarvelCardCharacter["side"], string> = {
  hero: "HERO",
  villain: "VILLAIN",
  anti: "ANTI-HERO",
};

export async function renderMarvelResultCardBlob(
  characters: readonly MarvelCardCharacter[],
  heading = "MY MARVEL ROLL",
): Promise<Blob | null> {
  if (typeof document === "undefined" || !characters.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const primary = characters[0];
  const accent = MARVEL_SIDE_ACCENT[primary.side];
  const ink = "#17130d";
  const paper = "#f7f0dc";

  // Dark outer comic backdrop + offset color drop shadow
  ctx.fillStyle = "#0b0b12";
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = accent;
  ctx.fillRect(88, 88, w - 140, h - 140);

  ctx.fillStyle = paper;
  ctx.fillRect(64, 64, w - 140, h - 140);
  ctx.lineWidth = 10;
  ctx.strokeStyle = ink;
  ctx.strokeRect(64, 64, w - 140, h - 140);

  // Halftone corner dots
  ctx.fillStyle = `${ink}1f`;
  for (let y = 84; y < 440; y += 20) {
    for (let x = w - 410 + (((y - 84) / 20) % 2) * 10; x < w - 92; x += 20) {
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top comic ribbon
  ctx.fillStyle = accent;
  ctx.fillRect(112, 118, 430, 62);
  ctx.lineWidth = 4;
  ctx.strokeStyle = ink;
  ctx.strokeRect(112, 118, 430, 62);

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(heading.toUpperCase(), 134, 150);

  if (characters.length === 1) {
    // Single hero spotlight layout
    ctx.fillStyle = ink;
    ctx.font = "italic 900 84px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const nameLines = wrapCanvasLines(ctx, primary.name.toUpperCase(), w - 240, 2);
    let y = 285;
    for (const line of nameLines) {
      ctx.fillText(line, 112, y);
      y += 92;
    }

    if (primary.realName && !primary.name.includes(primary.realName)) {
      ctx.fillStyle = `${ink}b8`;
      ctx.font = "700 36px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(primary.realName, 112, y - 14);
      y += 44;
    }

    // Yellow debut tag
    const tag = `${MARVEL_SIDE_LABEL[primary.side]}  ·  FIRST SEEN ${primary.debut}  ·  ${primary.eraLabel.toUpperCase()}`;
    ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const tagW = Math.min(w - 230, ctx.measureText(tag).width + 44);
    ctx.fillStyle = "#ffe14a";
    ctx.fillRect(112, y + 6, tagW, 56);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(112, y + 6, tagW, 56);
    ctx.fillStyle = ink;
    ctx.fillText(tag, 134, y + 35);

    // Bio
    ctx.fillStyle = ink;
    ctx.font = "600 38px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const bioLines = wrapCanvasLines(ctx, primary.bio, w - 240, 4);
    let bioY = y + 125;
    for (const line of bioLines) {
      ctx.fillText(line, 112, bioY);
      bioY += 54;
    }

    // Powers & teams box
    const boxY = Math.max(bioY + 26, 825);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(112, boxY, w - 240, 230);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(112, boxY, w - 240, 230);

    ctx.fillStyle = accent;
    ctx.font = "900 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("POWERS", 140, boxY + 46);
    ctx.fillStyle = ink;
    ctx.font = "600 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const powLines = wrapCanvasLines(ctx, primary.abilities, w - 300, 2);
    powLines.forEach((line, idx) => ctx.fillText(line, 140, boxY + 86 + idx * 38));

    ctx.fillStyle = accent;
    ctx.font = "900 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("TEAMS", 140, boxY + 174);
    ctx.fillStyle = ink;
    ctx.font = "600 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const teamText = primary.teams.length ? primary.teams.join(", ") : "Solo";
    ctx.fillText(wrapCanvasLines(ctx, teamText, w - 300, 1)[0] ?? teamText, 260, boxY + 174);
  } else {
    // Squad card layout (up to 5 featured cards + remainder count)
    ctx.fillStyle = ink;
    ctx.font = "italic 900 66px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(`SQUAD OF ${characters.length}`, 112, 248);

    const shown = characters.slice(0, 5);
    const rowH = shown.length <= 3 ? 210 : 152;
    let y = 310;
    for (const ch of shown) {
      const chAccent = MARVEL_SIDE_ACCENT[ch.side];
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(112, y, w - 240, rowH - 22);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(112, y, w - 240, rowH - 22);

      // Left color stripe
      ctx.fillStyle = chAccent;
      ctx.fillRect(112, y, 18, rowH - 22);

      ctx.fillStyle = ink;
      ctx.font = "italic 900 40px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(wrapCanvasLines(ctx, ch.name.toUpperCase(), w - 450, 1)[0] ?? ch.name, 152, y + 46);

      // Side badge right
      ctx.fillStyle = chAccent;
      ctx.fillRect(w - 300, y + 20, 150, 40);
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 22px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(MARVEL_SIDE_LABEL[ch.side], w - 225, y + 41);
      ctx.textAlign = "left";

      ctx.fillStyle = `${ink}cc`;
      ctx.font = "600 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
      const sub = `${ch.debut} · ${ch.abilities}`;
      const subLines = wrapCanvasLines(ctx, sub, w - 300, shown.length <= 3 ? 2 : 1);
      subLines.forEach((line, idx) => ctx.fillText(line, 152, y + 96 + idx * 34));
      y += rowH;
    }

    if (characters.length > shown.length) {
      ctx.fillStyle = ink;
      ctx.font = "800 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(`+ ${characters.length - shown.length} more rolled in this squad`, 112, y + 18);
    }
  }

  drawBrandBadge(ctx, "randomtopics.app/random-marvel-character-generator", false);
  return canvasToPngBlob(canvas);
}

export interface QotdShareCardInput {
  question: string;
  badge: string;
  categoryLabel?: string;
  answer?: string;
  agreedPct?: number | null;
  streakDays?: number;
}

export async function renderQotdShareCardBlob(input: QotdShareCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Neon twilight backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1026");
  bg.addColorStop(0.55, "#1d1145");
  bg.addColorStop(1, "#350d3a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.82, h * 0.14, 10, w * 0.82, h * 0.14, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.28)");
  glow.addColorStop(1, "rgba(0,229,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  roundRectPath(ctx, 46, 46, w - 92, h - 92, 44);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top eyebrow
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#00e5ff";
  ctx.font = "800 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(input.badge.toUpperCase(), 92, 152);

  // Category pill
  if (input.categoryLabel) {
    ctx.font = "700 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const pillW = Math.min(w - 184, ctx.measureText(input.categoryLabel).width + 54);
    roundRectPath(ctx, 92, 184, pillW, 56, 28);
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#eef2ff";
    ctx.fillText(input.categoryLabel, 118, 222);
  }

  // Big quote panel
  roundRectPath(ctx, 84, 286, w - 168, input.answer ? 510 : 690, 36);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  const qFontSize = input.question.length > 95 ? 54 : input.question.length > 60 ? 64 : 72;
  ctx.font = `800 ${qFontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const qLines = wrapCanvasLines(ctx, input.question, w - 256, 6);
  const lineH = Math.round(qFontSize * 1.28);
  const panelTop = 286;
  const panelH = input.answer ? 510 : 690;
  const blockH = qLines.length * lineH;
  const startY = panelTop + Math.max(96, (panelH - blockH) / 2 + qFontSize * 0.72);
  qLines.forEach((line, idx) => {
    ctx.fillText(line, 128, startY + idx * lineH);
  });

  if (input.answer) {
    const ansTop = 838;
    roundRectPath(ctx, 84, ansTop, w - 168, 210, 30);
    ctx.fillStyle = "rgba(0,229,255,0.09)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.4)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = "700 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("MY ANSWER", 128, ansTop + 58);

    ctx.fillStyle = "#ffe234";
    ctx.font = "800 50px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(wrapCanvasLines(ctx, input.answer, w - 256, 1)[0] ?? input.answer, 128, ansTop + 130);

    const facts = [
      input.agreedPct !== null && input.agreedPct !== undefined ? `${input.agreedPct}% answered the same` : "",
      input.streakDays && input.streakDays > 1 ? `🔥 ${input.streakDays}-day streak` : "",
    ]
      .filter(Boolean)
      .join("   ·   ");
    if (facts) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(facts, 128, ansTop + 182);
    }
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "600 34px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("Drop your answer in the group chat ↓", 92, 1068);
  }

  drawBrandBadge(ctx, "randomtopics.app/question-of-the-day", true);
  return canvasToPngBlob(canvas);
}

/**
 * Exports a 1080x1350 PNG card with one click:
 * - Mobile Web Share API with file when available
 * - Otherwise downloads the PNG and best-effort copies image to clipboard
 */
export async function exportToyCardBlob(
  blob: Blob | null,
  filename: string,
  shareText: string,
): Promise<ExportCardResult> {
  if (!blob || typeof window === "undefined" || typeof document === "undefined") {
    return { status: "failed" };
  }
  const file = new File([blob], filename, { type: "image/png" });

  try {
    if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text: shareText });
      return { status: "native" };
    }
  } catch (err) {
    if ((err as Error)?.name === "AbortError") return { status: "aborted" };
  }

  let copiedImage = false;
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== "undefined"
    ) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      copiedImage = true;
    }
  } catch {
    /* clipboard image write is optional; download still succeeds */
  }

  try {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return { status: copiedImage ? "copied_and_downloaded" : "downloaded" };
  } catch {
    return { status: "failed" };
  }
}
