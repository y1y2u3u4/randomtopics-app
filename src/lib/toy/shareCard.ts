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
  badgeLabel?: string;
  brandLabel?: string;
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
  ctx.fillText(
    input.badgeLabel ?? (isEs ? "RULETA DE NOMBRES  ·  GANADOR" : "WHEEL OF NAMES  ·  WINNER"),
    w / 2,
    122,
  );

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

  drawBrandBadge(ctx, input.brandLabel ?? "randomtopics.app/wheel-of-names", true);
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

export interface MoviePosterCardInput {
  title: string;
  year: number;
  runtimeLabel: string;
  director: string;
  genreEmoji: string;
  genreAccent: string;
  genres: readonly string[];
  bandLabel: string;
  audienceLabel: string;
  originalLabel?: string | null;
  premise: string;
  similarTitles: readonly string[];
  pickCount?: number;
}

export async function renderMoviePosterCardBlob(input: MoviePosterCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const accent = input.genreAccent || "#00e5ff";

  // Deep cinema-noir midnight gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090a16");
  bg.addColorStop(0.5, "#15122b");
  bg.addColorStop(1, "#080912");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Genre-tinted theatrical spotlight glow
  const glow = ctx.createRadialGradient(w * 0.5, 290, 20, w * 0.5, 290, 480);
  glow.addColorStop(0, `${accent}52`);
  glow.addColorStop(0.55, `${accent}18`);
  glow.addColorStop(1, "rgba(9, 10, 22, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 780);

  // Subtle film-strip sprocket holes on left & right edges
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  for (let sy = 84; sy < h - 84; sy += 66) {
    roundRectPath(ctx, 18, sy, 22, 34, 6);
    ctx.fill();
    roundRectPath(ctx, w - 40, sy, 22, 34, 6);
    ctx.fill();
  }

  // Outer cinema poster ticket frame
  roundRectPath(ctx, 56, 48, w - 112, h - 96, 40);
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top cinema header ribbon
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pickTag = input.pickCount && input.pickCount > 0 ? `  ·  PICK #${input.pickCount}` : "";
  ctx.fillText(`MOVIE NIGHT POSTER  ·  TONIGHT'S FEATURE${pickTag}`, w / 2, 112);

  // Genre emblem medallion
  roundRectPath(ctx, w / 2 - 74, 158, 148, 148, 36);
  ctx.fillStyle = `${accent}24`;
  ctx.fill();
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = "84px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(input.genreEmoji || "🎬", w / 2, 238);

  // Movie Title + Year
  ctx.fillStyle = "#ffffff";
  const titleSize = input.title.length > 26 ? 56 : input.title.length > 16 ? 66 : 76;
  ctx.font = `900 ${titleSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const titleLines = wrapCanvasLines(ctx, input.title, w - 210, 2);
  let y = 374;
  for (const line of titleLines) {
    ctx.fillText(line, w / 2, y);
    y += titleSize + 12;
  }

  // Year · Runtime · Director
  ctx.fillStyle = "#c8d1e8";
  ctx.font = "700 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const metaLine = `${input.year}  ·  ${input.runtimeLabel}  ·  Dir. ${input.director}`;
  ctx.fillText(wrapCanvasLines(ctx, metaLine, w - 200, 1)[0] ?? metaLine, w / 2, y + 12);
  y += 66;

  // Pills row (genres + reception + audience)
  const badges = [
    ...input.genres.slice(0, 2),
    `★ ${input.bandLabel}`,
    input.audienceLabel,
    ...(input.originalLabel ? [input.originalLabel] : []),
  ].slice(0, 4);
  ctx.font = "700 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillWidths = badges.map((b) => ctx.measureText(b).width + 38);
  const gap = 14;
  const totalW = pillWidths.reduce((a, b) => a + b, 0) + gap * Math.max(0, badges.length - 1);
  let px = (w - Math.min(totalW, w - 180)) / 2;
  for (let i = 0; i < badges.length; i++) {
    const pw = pillWidths[i];
    if (px + pw > w - 84) break;
    roundRectPath(ctx, px, y - 22, pw, 44, 22);
    ctx.fillStyle = i === badges.length - 2 || badges[i].startsWith("★") ? `${accent}26` : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = badges[i].startsWith("★") ? `${accent}99` : "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = badges[i].startsWith("★") ? "#ffffff" : "#dde5fa";
    ctx.fillText(badges[i], px + pw / 2, y + 1);
    px += pw + gap;
  }

  // Perforated cinema ticket divider
  const divY = Math.max(y + 58, 610);
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(96, divY);
  ctx.lineTo(w - 96, divY);
  ctx.stroke();
  ctx.restore();

  // Premise spotlight card
  const boxY = divY + 34;
  roundRectPath(ctx, 92, boxY, w - 184, 286, 30);
  ctx.fillStyle = "rgba(255,255,255,0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = accent;
  ctx.font = "800 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("SPOILER-FREE PREMISE", 132, boxY + 48);

  ctx.fillStyle = "#f4f7ff";
  ctx.font = "600 36px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const premLines = wrapCanvasLines(ctx, input.premise, w - 264, 4);
  premLines.forEach((line, idx) => {
    ctx.fillText(line, 132, boxY + 108 + idx * 48);
  });

  // Similar double-feature marquee strip
  if (input.similarTitles.length > 0) {
    const simY = boxY + 322;
    ctx.textAlign = "center";
    ctx.fillStyle = "#95a3c4";
    ctx.font = "800 22px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("DOUBLE FEATURE IDEAS", w / 2, simY);

    ctx.fillStyle = "#e2e8fa";
    ctx.font = "700 27px ui-sans-serif, system-ui, -apple-system, sans-serif";
    const simText = input.similarTitles.slice(0, 3).join("   ·   ");
    ctx.fillText(wrapCanvasLines(ctx, simText, w - 190, 1)[0] ?? simText, w / 2, simY + 46);
  }

  drawBrandBadge(ctx, "randomtopics.app/random-movie-generator", true);
  return canvasToPngBlob(canvas);
}

export interface CountryPassportEntry {
  iso: string;
  name: string;
  flag: string;
  capital: string;
  continent: string;
  populationLabel: string;
}

export interface CountryPassportCardInput {
  countries: readonly CountryPassportEntry[];
  rollCount?: number;
}

const CONTINENT_ACCENT: Record<string, string> = {
  Africa: "#f59e0b",
  Asia: "#ff4d6d",
  Europe: "#38bdf8",
  "North America": "#34d399",
  "South America": "#a78bfa",
  Oceania: "#00e5ff",
};

export async function renderCountryPassportCardBlob(input: CountryPassportCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.countries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const primary = input.countries[0];
  const accent = CONTINENT_ACCENT[primary.continent] ?? "#00e5ff";

  // Deep passport navy outer cover with parchment inner visa page
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b152a");
  bg.addColorStop(0.55, "#112240");
  bg.addColorStop(1, "#091122");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative latitude/longitude compass arcs
  ctx.save();
  ctx.strokeStyle = "rgba(242, 211, 136, 0.08)";
  ctx.lineWidth = 2;
  for (const r of [240, 360, 480]) {
    ctx.beginPath();
    ctx.arc(w / 2, 460, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Gold-foil passport outer border
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 42);
  ctx.strokeStyle = "rgba(242, 211, 136, 0.42)";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Inner passport header
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f2d388";
  ctx.font = "800 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const stampTag = input.rollCount && input.rollCount > 0 ? `  ·  STAMP #${input.rollCount}` : "";
  ctx.fillText(`WORLD TRAVEL PASSPORT${stampTag}`, w / 2, 114);

  if (input.countries.length === 1) {
    // Single hero passport visa page card
    roundRectPath(ctx, 86, 174, w - 172, 956, 36);
    ctx.fillStyle = "#f9f4e6";
    ctx.fill();
    ctx.strokeStyle = "#d9c89e";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Subtle visa grid lines inside parchment
    ctx.strokeStyle = "rgba(23, 37, 68, 0.06)";
    ctx.lineWidth = 1.5;
    for (let gy = 250; gy < 1090; gy += 64) {
      ctx.beginPath();
      ctx.moveTo(116, gy);
      ctx.lineTo(w - 116, gy);
      ctx.stroke();
    }

    // Tilted circular customs stamp in top-right corner
    ctx.save();
    ctx.translate(w - 234, 314);
    ctx.rotate(-0.18);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.strokeStyle = `${accent}cc`;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#162447";
    ctx.font = "900 22px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("ADMITTED", 0, -28);
    ctx.font = "900 44px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(primary.iso.toUpperCase(), 0, 12);
    ctx.font = "800 18px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("WORLD DRAW", 0, 48);
    ctx.restore();

    // Flag medallion
    roundRectPath(ctx, 134, 224, 180, 180, 36);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#d7c9a6";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "110px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(primary.flag, 224, 322);

    // Destination label + Country Name
    ctx.textAlign = "left";
    ctx.fillStyle = "#6b7280";
    ctx.font = "800 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("DESTINATION COUNTRY", 134, 466);

    ctx.fillStyle = "#0f172a";
    const nameSize = primary.name.length > 22 ? 58 : primary.name.length > 14 ? 70 : 82;
    ctx.font = `900 ${nameSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
    const nameLines = wrapCanvasLines(ctx, primary.name, w - 268, 2);
    let ny = 542;
    for (const line of nameLines) {
      ctx.fillText(line, 134, ny);
      ny += nameSize + 10;
    }

    // Passport data grid (Capital / Continent / Population)
    const gridY = Math.max(ny + 36, 700);
    const fields = [
      ["CAPITAL CITY", primary.capital],
      ["CONTINENT", primary.continent],
      ["POPULATION BAND", primary.populationLabel],
    ] as const;

    fields.forEach(([k, v], idx) => {
      const rowY = gridY + idx * 108;
      roundRectPath(ctx, 134, rowY, w - 268, 86, 20);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#e3d8bc";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "800 20px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(k, 162, rowY + 28);

      ctx.fillStyle = "#0f172a";
      ctx.font = "800 32px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(wrapCanvasLines(ctx, v, w - 330, 1)[0] ?? v, 162, rowY + 62);
    });

    // Machine-readable passport footer line
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
    const mrz = `P<${primary.iso.toUpperCase()}${primary.name.toUpperCase().replace(/[^A-Z]/g, "<").slice(0, 18).padEnd(18, "<")}<<<RANDOMTOPICS<<<<`;
    ctx.fillText(mrz, w / 2, 1094);
  } else {
    // Multi-country itinerary passport stamp sheet (up to 5 featured + remainder)
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 62px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(`WORLD ITINERARY · ${input.countries.length} STOPS`, w / 2, 200);

    const shown = input.countries.slice(0, 5);
    const rowH = shown.length <= 3 ? 216 : 162;
    let ry = 278;
    for (const c of shown) {
      const cAccent = CONTINENT_ACCENT[c.continent] ?? "#00e5ff";
      roundRectPath(ctx, 88, ry, w - 176, rowH - 22, 26);
      ctx.fillStyle = "#f9f4e6";
      ctx.fill();
      ctx.strokeStyle = "#d9c89e";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Left continent stripe
      roundRectPath(ctx, 88, ry, 18, rowH - 22, 10);
      ctx.fillStyle = cAccent;
      ctx.fill();

      ctx.textAlign = "center";
      ctx.font = "68px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(c.flag, 174, ry + (rowH - 22) / 2 + 4);

      ctx.textAlign = "left";
      ctx.fillStyle = "#0f172a";
      ctx.font = "900 42px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(wrapCanvasLines(ctx, c.name, w - 450, 1)[0] ?? c.name, 238, ry + 54);

      ctx.fillStyle = "#475569";
      ctx.font = "700 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
      const sub = `Capital: ${c.capital}  ·  ${c.continent}`;
      ctx.fillText(wrapCanvasLines(ctx, sub, w - 420, 1)[0] ?? sub, 238, ry + 102);

      // Stamp chip on right
      roundRectPath(ctx, w - 216, ry + (rowH - 22) / 2 - 26, 98, 52, 16);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#f2d388";
      ctx.font = "900 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(c.iso.toUpperCase(), w - 167, ry + (rowH - 22) / 2 + 2);

      ry += rowH;
    }

    if (input.countries.length > shown.length) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#f2d388";
      ctx.font = "800 30px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(`+ ${input.countries.length - shown.length} more countries stamped in this trip`, w / 2, ry + 26);
    }
  }

  drawBrandBadge(ctx, "randomtopics.app/random-country-generator", true);
  return canvasToPngBlob(canvas);
}

export interface BioPreviewCardInput {
  bioText: string;
  vibeId: "soft" | "dark" | "y2k" | "minimal" | "kawaii" | "celestial";
  vibeLabel: string;
  vibeEmoji: string;
  fontLabel: string;
  platformLabel: string;
  charCount: number;
  charLimit: number;
  handle?: string;
}

const BIO_CARD_PALETTES: Record<
  BioPreviewCardInput["vibeId"],
  { stops: [string, string, string]; accent: string; cardBg: string; text: string; muted: string; darkBadge: boolean }
> = {
  soft: {
    stops: ["#2c1d3d", "#4c2c57", "#231a34"],
    accent: "#f9a8d4",
    cardBg: "rgba(255, 245, 250, 0.09)",
    text: "#fff6fb",
    muted: "#f3c7df",
    darkBadge: true,
  },
  dark: {
    stops: ["#07080e", "#171428", "#08090f"],
    accent: "#c084fc",
    cardBg: "rgba(255, 255, 255, 0.055)",
    text: "#f8fafc",
    muted: "#94a3b8",
    darkBadge: true,
  },
  y2k: {
    stops: ["#0b102c", "#2d0e4b", "#072a3a"],
    accent: "#00e5ff",
    cardBg: "rgba(0, 229, 255, 0.08)",
    text: "#ffffff",
    muted: "#a5f3fc",
    darkBadge: true,
  },
  minimal: {
    stops: ["#11131a", "#1e2230", "#0e1017"],
    accent: "#e2e8f0",
    cardBg: "rgba(255, 255, 255, 0.065)",
    text: "#ffffff",
    muted: "#cbd5e1",
    darkBadge: true,
  },
  kawaii: {
    stops: ["#3b1636", "#5a1d4c", "#2b1332"],
    accent: "#ff7ac6",
    cardBg: "rgba(255, 196, 232, 0.1)",
    text: "#fff7fc",
    muted: "#fbcfe8",
    darkBadge: true,
  },
  celestial: {
    stops: ["#090c26", "#1d174d", "#0b1936"],
    accent: "#fde68a",
    cardBg: "rgba(253, 230, 138, 0.075)",
    text: "#fefce8",
    muted: "#cbd5f5",
    darkBadge: true,
  },
};

export async function renderBioPreviewCardBlob(input: BioPreviewCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const pal = BIO_CARD_PALETTES[input.vibeId] ?? BIO_CARD_PALETTES.soft;

  // Vibe-matched dreamy gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, pal.stops[0]);
  bg.addColorStop(0.5, pal.stops[1]);
  bg.addColorStop(1, pal.stops[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft dual ambient glow orbs
  const g1 = ctx.createRadialGradient(220, 240, 20, 220, 240, 420);
  g1.addColorStop(0, `${pal.accent}42`);
  g1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, w, h);

  const g2 = ctx.createRadialGradient(w - 200, h - 340, 20, w - 200, h - 340, 400);
  g2.addColorStop(0, `${pal.accent}2e`);
  g2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  roundRectPath(ctx, 48, 48, w - 96, h - 96, 44);
  ctx.strokeStyle = `${pal.accent}55`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top eyebrow
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = pal.accent;
  ctx.font = "800 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(`AESTHETIC BIO CARD  ·  ${input.platformLabel.toUpperCase()}`, w / 2, 122);

  // Mock social profile phone card
  roundRectPath(ctx, 96, 188, w - 192, 860, 42);
  ctx.fillStyle = pal.cardBg;
  ctx.fill();
  ctx.strokeStyle = `${pal.accent}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Profile avatar ring + vibe emoji
  const avX = w / 2;
  const avY = 328;
  ctx.beginPath();
  ctx.arc(avX, avY, 78, 0, Math.PI * 2);
  ctx.fillStyle = `${pal.accent}26`;
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.font = "74px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(input.vibeEmoji || "✨", avX, avY + 6);

  // Profile handle + vibe pill
  const cleanHandle = (input.handle || "your.vibe").trim().replace(/^@+/, "");
  ctx.fillStyle = pal.text;
  ctx.font = "800 40px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(wrapCanvasLines(ctx, `@${cleanHandle}`, w - 280, 1)[0] ?? `@${cleanHandle}`, w / 2, 452);

  // Vibe + Font chip
  const pillLabel = `${input.vibeLabel}  ·  ${input.fontLabel}`;
  ctx.font = "700 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillW = Math.min(w - 280, ctx.measureText(pillLabel).width + 52);
  roundRectPath(ctx, (w - pillW) / 2, 492, pillW, 48, 24);
  ctx.fillStyle = "rgba(255,255,255,0.09)";
  ctx.fill();
  ctx.strokeStyle = `${pal.accent}55`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = pal.muted;
  ctx.fillText(pillLabel, w / 2, 517);

  // Bio text panel inside phone card
  roundRectPath(ctx, 144, 584, w - 288, 344, 28);
  ctx.fillStyle = "rgba(8, 10, 20, 0.45)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const rawLines = input.bioText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const renderedLines: string[] = [];
  const bioFontSize = rawLines.join(" ").length > 110 ? 36 : 44;
  ctx.font = `600 ${bioFontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  for (const rl of rawLines) {
    const wrapped = wrapCanvasLines(ctx, rl, w - 356, 2);
    renderedLines.push(...wrapped);
    if (renderedLines.length >= 5) break;
  }
  const finalLines = renderedLines.slice(0, 5);
  const lineH = Math.round(bioFontSize * 1.42);
  const blockH = finalLines.length * lineH;
  const startY = 584 + Math.max(66, (344 - blockH) / 2 + bioFontSize * 0.42);
  ctx.fillStyle = pal.text;
  finalLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineH);
  });

  // Character limit status footer inside phone card
  const fits = input.charCount <= input.charLimit;
  ctx.fillStyle = fits ? "#6ee7b7" : "#fca5a5";
  ctx.font = "700 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${fits ? "✓ Fits" : "Over limit"} · ${input.charCount} / ${input.charLimit} chars on ${input.platformLabel}`,
    w / 2,
    986,
  );

  // Subtle decorative stars
  ctx.fillStyle = `${pal.accent}aa`;
  ctx.font = "34px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("✦", 142, 240);
  ctx.fillText("✧", w - 146, 250);
  ctx.fillText("⊹", 148, 1006);
  ctx.fillText("✦", w - 144, 1002);

  drawBrandBadge(ctx, "randomtopics.app/aesthetic-bio-maker", pal.darkBadge);
  return canvasToPngBlob(canvas);
}

export interface YoMamaCardInput {
  joke: string;
  themeLabel: string;
  themeEmoji: string;
  style: "clean" | "remix";
  rollNumber: number;
}

/**
 * Clean, family-friendly, watermark-free 1080x1350 PNG comedy stage card for /yo-mama-randomizer.
 */
export async function renderYoMamaCardBlob(input: YoMamaCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#140b26");
  bg.addColorStop(0.52, "#1c1138");
  bg.addColorStop(1, "#0b1224");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glowA = ctx.createRadialGradient(w * 0.24, 240, 20, w * 0.24, 240, 480);
  glowA.addColorStop(0, "rgba(255, 45, 120, 0.28)");
  glowA.addColorStop(1, "rgba(255, 45, 120, 0)");
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, w, h);

  const glowB = ctx.createRadialGradient(w * 0.78, h - 280, 20, w * 0.78, h - 280, 500);
  glowB.addColorStop(0, "rgba(0, 229, 255, 0.22)");
  glowB.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  roundRectPath(ctx, 56, 56, w - 112, h - 112, 46);
  ctx.fillStyle = "rgba(12, 16, 34, 0.74)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top theme pill
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const pill = `${input.themeEmoji || "😂"}  ${input.themeLabel.toUpperCase()}  ·  ${
    input.style === "remix" ? "ABSURD REMIX" : "CLEAN JOKE"
  }`;
  ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillW = Math.min(w - 180, ctx.measureText(pill).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 132, pillW, 64, 32);
  ctx.fillStyle = "rgba(255, 45, 120, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.52)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd1e3";
  ctx.fillText(pill, w / 2, 164);

  // Center quote panel
  roundRectPath(ctx, 108, 260, w - 216, 780, 38);
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.30)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Oversized playful quotation mark
  ctx.fillStyle = "rgba(255, 226, 52, 0.28)";
  ctx.font = "900 140px Georgia, serif";
  ctx.fillText("“", 184, 368);

  const fontSize = input.joke.length > 125 ? 46 : input.joke.length > 85 ? 54 : 62;
  ctx.font = `800 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const lines = wrapCanvasLines(ctx, input.joke, w - 320, 7);
  const lineH = Math.round(fontSize * 1.36);
  const blockH = lines.length * lineH;
  const startY = 260 + (780 - blockH) / 2 + fontSize * 0.45;
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineH);
  });

  // Clean bottom stage chip (zero watermark)
  const footerText = `ROUND #${Math.max(1, input.rollNumber)}  ·  100% CLEAN & FAMILY-FRIENDLY`;
  roundRectPath(ctx, 132, h - 220, w - 264, 78, 39);
  ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#b8f6ff";
  ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(footerText, w / 2, h - 181);

  return canvasToPngBlob(canvas);
}

export interface SpeechTopicCardInput {
  topic: string;
  categoryLabel: string;
  categoryEmoji: string;
  depthLabel: string;
  talkingPoints?: readonly string[];
  drawNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 PNG presenter cue card for /speech.
 */
export async function renderSpeechTopicCardBlob(input: SpeechTopicCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#071424");
  bg.addColorStop(0.55, "#0d2038");
  bg.addColorStop(1, "#08101c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 310, 30, w / 2, 340, 560);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.24)");
  glow.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 44);
  ctx.fillStyle = "rgba(9, 18, 34, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const badge = `${input.categoryEmoji || "🎤"}  ${input.categoryLabel.toUpperCase()}  ·  ${input.depthLabel.toUpperCase()}`;
  ctx.font = "800 25px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillW = Math.min(w - 180, ctx.measureText(badge).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 126, pillW, 62, 31);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#8bf2ff";
  ctx.fillText(badge, w / 2, 157);

  // Prompt heading box
  const hasPoints = Boolean(input.talkingPoints && input.talkingPoints.length > 0);
  const promptBoxH = hasPoints ? 410 : 720;
  roundRectPath(ctx, 104, 232, w - 208, promptBoxH, 34);
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const topicSize = input.topic.length > 105 ? 44 : input.topic.length > 70 ? 50 : 58;
  ctx.font = `800 ${topicSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const topicLines = wrapCanvasLines(ctx, input.topic, w - 300, 5);
  const topicLineH = Math.round(topicSize * 1.32);
  const topicBlockH = topicLines.length * topicLineH;
  const topicStartY = 232 + (promptBoxH - topicBlockH) / 2 + topicSize * 0.44;
  ctx.fillStyle = "#ffffff";
  topicLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, topicStartY + idx * topicLineH);
  });

  // 3-point outline cards
  if (hasPoints && input.talkingPoints) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffe234";
    ctx.font = "800 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText("3-POINT SPEAKING OUTLINE", 112, 694);

    input.talkingPoints.slice(0, 3).forEach((pt, idx) => {
      const cardY = 728 + idx * 124;
      roundRectPath(ctx, 104, cardY, w - 208, 104, 24);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(0, 229, 255, 0.24)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Number circle
      ctx.beginPath();
      ctx.arc(154, cardY + 52, 24, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 229, 255, 0.20)";
      ctx.fill();
      ctx.textAlign = "center";
      ctx.fillStyle = "#00e5ff";
      ctx.font = "900 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
      ctx.fillText(String(idx + 1), 154, cardY + 53);

      ctx.textAlign = "left";
      ctx.fillStyle = "#eef4ff";
      ctx.font = "600 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
      const ptLines = wrapCanvasLines(ctx, pt, w - 340, 2);
      const ptY = ptLines.length === 1 ? cardY + 53 : cardY + 38;
      ptLines.forEach((l, li) => {
        ctx.fillText(l, 202, ptY + li * 34);
      });
    });
  }

  ctx.textAlign = "center";
  roundRectPath(ctx, 148, h - 206, w - 296, 74, 37);
  ctx.fillStyle = "rgba(255, 226, 52, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 226, 52, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fff1a8";
  ctx.font = "800 25px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(`SPEECH CUE #${Math.max(1, input.drawNumber)}  ·  1–5 MIN PRACTICE`, w / 2, h - 169);

  return canvasToPngBlob(canvas);
}

export interface ConversationEsCardInput {
  topic: string;
  categoryLabel: string;
  categoryEmoji: string;
  depthLabel: string;
  drawNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 PNG Spanish conversation prompt card for /es/conversation.
 */
export async function renderConversationEsCardBlob(input: ConversationEsCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#190d29");
  bg.addColorStop(0.55, "#23123a");
  bg.addColorStop(1, "#0d1629");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, 420, 40, w * 0.5, 420, 580);
  glow.addColorStop(0, "rgba(255, 79, 163, 0.25)");
  glow.addColorStop(1, "rgba(255, 79, 163, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 46);
  ctx.fillStyle = "rgba(13, 14, 30, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.36)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const badge = `${input.categoryEmoji || "💬"}  ${input.categoryLabel.toUpperCase()}  ·  ${input.depthLabel.toUpperCase()}`;
  ctx.font = "800 25px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const pillW = Math.min(w - 180, ctx.measureText(badge).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 136, pillW, 64, 32);
  ctx.fillStyle = "rgba(255, 79, 163, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 79, 163, 0.48)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd2ea";
  ctx.fillText(badge, w / 2, 168);

  roundRectPath(ctx, 104, 268, w - 208, 760, 38);
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(0, 229, 255, 0.30)";
  ctx.font = "900 120px Georgia, serif";
  ctx.fillText("¿?", w / 2, 368);

  const fontSize = input.topic.length > 105 ? 46 : input.topic.length > 70 ? 54 : 62;
  ctx.font = `800 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  const lines = wrapCanvasLines(ctx, input.topic, w - 300, 6);
  const lineH = Math.round(fontSize * 1.35);
  const blockH = lines.length * lineH;
  const startY = 430 + (540 - blockH) / 2 + fontSize * 0.44;
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineH);
  });

  roundRectPath(ctx, 148, h - 220, w - 296, 76, 38);
  ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#b8f6ff";
  ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(`CARTA #${Math.max(1, input.drawNumber)}  ·  TEMA DE CONVERSACIÓN`, w / 2, h - 182);

  return canvasToPngBlob(canvas);
}

export interface WuTangCardInput {
  first: string;
  second: string;
  flourish?: string | null;
  origin: string;
  inputName?: string | null;
  rollNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 4:5 black-and-gold poster PNG card for /wu-tang-name-generator.
 */
export async function renderWuTangCardBlob(input: WuTangCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gold = "#f5c518";
  const family = "Impact, 'Arial Black', 'Helvetica Neue', Arial, sans-serif";

  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, h * 0.42, 40, w / 2, h * 0.42, w * 0.72);
  glow.addColorStop(0, "rgba(245, 197, 24, 0.24)");
  glow.addColorStop(1, "rgba(245, 197, 24, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle diagonal gold bands
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 20;
  for (let x = -h; x < w + h; x += 78) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h, h);
    ctx.stroke();
  }
  ctx.restore();

  // Double gold poster border
  ctx.strokeStyle = gold;
  ctx.lineWidth = 10;
  ctx.strokeRect(44, 44, w - 88, h - 88);
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 68, w - 136, h - 136);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Kicker
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.font = `700 32px ${family}`;
  const rawKicker = input.inputName
    ? `${input.inputName.toUpperCase()} IS NOW KNOWN AS`
    : `RANDOM WU-STYLE ALIAS  ·  #${Math.max(1, input.rollNumber)}`;
  ctx.fillText(rawKicker.length > 42 ? "MY WU-STYLE ALIAS IS" : rawKicker, w / 2, 198);

  // Fit 2-line display name
  const maxW = w - 200;
  const firstText = input.first.toUpperCase();
  const secondText = input.second.toUpperCase();
  let size = 186;
  ctx.font = `900 ${size}px ${family}`;
  while (
    size > 56 &&
    (ctx.measureText(firstText).width > maxW || ctx.measureText(secondText).width > maxW)
  ) {
    size -= 4;
    ctx.font = `900 ${size}px ${family}`;
  }

  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 24;
  ctx.fillStyle = gold;
  ctx.fillText(firstText, w / 2, 446);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(secondText, w / 2, 446 + size * 1.06);
  ctx.shadowBlur = 0;

  let y = 446 + size * 1.06 + size * 0.74;
  if (input.flourish) {
    ctx.fillStyle = gold;
    ctx.font = `700 50px ${family}`;
    ctx.fillText(input.flourish.toUpperCase(), w / 2, y);
    y += 88;
  }

  // Origin legend card
  const legendY = Math.max(y, 840);
  roundRectPath(ctx, 112, legendY - 36, w - 224, 210, 26);
  ctx.fillStyle = "rgba(245, 197, 24, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 197, 24, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = "italic 400 34px Georgia, 'Times New Roman', serif";
  const originLines = wrapCanvasLines(ctx, input.origin, w - 290, 3);
  const originStart = legendY + 70 - ((originLines.length - 1) * 46) / 2;
  originLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, originStart + idx * 46);
  });

  // Clean gold footer bar (zero watermark)
  ctx.fillStyle = gold;
  ctx.fillRect(68, h - 186, w - 136, 118);
  ctx.fillStyle = "#09090b";
  ctx.font = `900 40px ${family}`;
  ctx.fillText("90s KUNG-FU RAP ALIAS CARD", w / 2, h - 144);
  ctx.font = `700 24px ${family}`;
  ctx.fillText(`CLASSIC EDITION  ·  ROLL #${Math.max(1, input.rollNumber)}`, w / 2, h - 98);

  return canvasToPngBlob(canvas);
}

export interface RuletaLetrasCardInput {
  letter: string;
  spinCount: number;
  remainingCount: number;
  modeLabel?: string;
}

/**
 * Clean, watermark-free 1080x1350 PNG Spanish letter-wheel card for /es/ruleta-de-letras.
 */
export async function renderRuletaLetrasCardBlob(input: RuletaLetrasCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1028");
  bg.addColorStop(0.5, "#16143a");
  bg.addColorStop(1, "#0a182b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 560, 40, w / 2, 560, 460);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.28)");
  glow.addColorStop(0.6, "rgba(255, 79, 163, 0.14)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 46);
  ctx.fillStyle = "rgba(10, 14, 30, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top Spanish round badge
  const topLabel = `🎡  RULETA DE LETRAS  ·  RONDA #${Math.max(1, input.spinCount)}`;
  ctx.font = "800 27px ui-sans-serif, system-ui, -apple-system, sans-serif";
  const topW = Math.min(w - 180, ctx.measureText(topLabel).width + 68);
  roundRectPath(ctx, (w - topW) / 2, 132, topW, 66, 33);
  ctx.fillStyle = "rgba(255, 79, 163, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 79, 163, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd2ea";
  ctx.fillText(topLabel, w / 2, 165);

  // Giant glowing letter medallion
  ctx.beginPath();
  ctx.arc(w / 2, 560, 250, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 226, 52, 0.58)";
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(w / 2, 560, 224, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  const letterText = input.letter.trim().toUpperCase() || "A";
  const letterFont = letterText.length > 2 ? 150 : 280;
  ctx.fillStyle = "#ffe234";
  ctx.font = `900 ${letterFont}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  ctx.shadowColor = "rgba(255, 226, 52, 0.35)";
  ctx.shadowBlur = 28;
  ctx.fillText(letterText, w / 2, 574);
  ctx.shadowBlur = 0;

  // Quick Basta / Stop categories cue
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 28px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("BASTA  ·  STOP  ·  TUTTI FRUTTI", w / 2, 900);

  const cats = ["Nombre", "Animal", "Cosa", "Fruta", "País"];
  const chipW = 158;
  const gap = 18;
  const totalW = cats.length * chipW + (cats.length - 1) * gap;
  const startX = (w - totalW) / 2;
  cats.forEach((cat, i) => {
    const cx = startX + i * (chipW + gap);
    roundRectPath(ctx, cx, 954, chipW, 60, 20);
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 24px ui-sans-serif, system-ui, -apple-system, sans-serif";
    ctx.fillText(cat, cx + chipW / 2, 985);
  });

  // Clean bottom info pill (zero watermark)
  roundRectPath(ctx, 132, h - 220, w - 264, 78, 39);
  ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#b8f6ff";
  ctx.font = "800 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `${(input.modeLabel || "ABECEDARIO CON Ñ").toUpperCase()}  ·  ${Math.max(0, input.remainingCount)} LETRAS EN RULETA`,
    w / 2,
    h - 181,
  );

  return canvasToPngBlob(canvas);
}

export interface NumberDrawCardInput {
  numbers: readonly number[];
  min: number;
  max: number;
  unique: boolean;
  sorted: boolean;
  excludedCount: number;
  drawNumber: number;
  variant: "randomizer" | "generator";
}

/**
 * Clean, watermark-free 1080x1350 PNG mechanical flip-card for
 * /number-randomizer and /random-number-generator.
 */
export async function renderNumberDrawCardBlob(input: NumberDrawCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isGen = input.variant === "generator";
  const accent = isGen ? "#ffe234" : "#00e5ff";
  const accentSoft = isGen ? "rgba(255, 226, 52, 0.22)" : "rgba(0, 229, 255, 0.22)";
  const accentBorder = isGen ? "rgba(255, 226, 52, 0.55)" : "rgba(0, 229, 255, 0.55)";
  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Deep vault gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#070914");
  bg.addColorStop(0.5, isGen ? "#14112c" : "#0c1630");
  bg.addColorStop(1, "#080b18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Radial glow
  const glow = ctx.createRadialGradient(w / 2, 540, 40, w / 2, 540, 460);
  glow.addColorStop(0, accentSoft);
  glow.addColorStop(0.55, "rgba(255, 45, 120, 0.10)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Outer frame
  roundRectPath(ctx, 52, 52, w - 104, h - 104, 44);
  ctx.fillStyle = "rgba(10, 14, 28, 0.80)";
  ctx.fill();
  ctx.strokeStyle = accentBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top mode pill
  const headerLabel = isGen
    ? `RANDOM NUMBER GENERATOR  ·  ROLL #${Math.max(1, input.drawNumber)}`
    : `NUMBER RANDOMIZER  ·  DRAW #${Math.max(1, input.drawNumber)}`;
  ctx.font = `800 26px ${family}`;
  const pillW = Math.min(w - 170, ctx.measureText(headerLabel).width + 68);
  roundRectPath(ctx, (w - pillW) / 2, 118, pillW, 64, 32);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.strokeStyle = accentBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(headerLabel, w / 2, 150);

  // Range subtitle
  const fmtNum = (n: number) => n.toLocaleString("en-US");
  const rangeMeta = `RANGE ${fmtNum(input.min)} – ${fmtNum(input.max)}  ·  ${
    input.unique ? "NO REPEATS" : "REPEATS ON"
  }${input.sorted ? "  ·  SORTED" : ""}`;
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 25px ${family}`;
  ctx.fillText(rangeMeta, w / 2, 232);

  // Main display stage
  const nums = input.numbers.length ? input.numbers : [0];
  if (nums.length === 1) {
    // Mechanical split-flap display card
    const fx = 136;
    const fy = 310;
    const fw = w - 272;
    const fh = 520;
    roundRectPath(ctx, fx, fy, fw, fh, 42);
    const flapBg = ctx.createLinearGradient(0, fy, 0, fy + fh);
    flapBg.addColorStop(0, "#181d38");
    flapBg.addColorStop(0.49, "#11152c");
    flapBg.addColorStop(0.51, "#0d1124");
    flapBg.addColorStop(1, "#161b34");
    ctx.fillStyle = flapBg;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Giant numeral
    const valStr = fmtNum(nums[0]);
    let fontSize = 260;
    ctx.font = `900 ${fontSize}px ${family}`;
    while (fontSize > 72 && ctx.measureText(valStr).width > fw - 96) {
      fontSize -= 8;
      ctx.font = `900 ${fontSize}px ${family}`;
    }
    ctx.shadowColor = accentSoft;
    ctx.shadowBlur = 32;
    ctx.fillStyle = accent;
    ctx.fillText(valStr, w / 2, fy + fh / 2 + 8);
    ctx.shadowBlur = 0;

    // Mechanical split-flap horizontal hinge
    ctx.fillStyle = "rgba(4, 6, 16, 0.72)";
    ctx.fillRect(fx + 10, fy + fh / 2 - 3, fw - 20, 6);
    // Side hinge pins
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    roundRectPath(ctx, fx - 6, fy + fh / 2 - 22, 16, 44, 6);
    ctx.fill();
    roundRectPath(ctx, fx + fw - 10, fy + fh / 2 - 22, 16, 44, 6);
    ctx.fill();
  } else {
    // Batch raffle tile grid (up to 16 tiles shown cleanly)
    const shown = nums.slice(0, 16);
    const cols = shown.length <= 4 ? 2 : shown.length <= 9 ? 3 : 4;
    const rows = Math.ceil(shown.length / cols);
    const padX = 112;
    const gap = 22;
    const gridW = w - padX * 2;
    const cellW = (gridW - gap * (cols - 1)) / cols;
    const cellH = Math.min(168, Math.floor((580 - gap * (rows - 1)) / rows));
    const totalH = rows * cellH + (rows - 1) * gap;
    const startY = 300 + Math.max(0, (580 - totalH) / 2);

    shown.forEach((n, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = padX + c * (cellW + gap);
      const y = startY + r * (cellH + gap);
      roundRectPath(ctx, x, y, cellW, cellH, 24);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? accentBorder : "rgba(255,255,255,0.16)";
      ctx.lineWidth = idx === 0 ? 3 : 2;
      ctx.stroke();

      const label = fmtNum(n);
      let fs = Math.min(72, Math.floor(cellH * 0.48));
      ctx.font = `800 ${fs}px ${family}`;
      while (fs > 26 && ctx.measureText(label).width > cellW - 28) {
        fs -= 4;
        ctx.font = `800 ${fs}px ${family}`;
      }
      ctx.fillStyle = idx === 0 ? accent : "#f8fafc";
      ctx.fillText(label, x + cellW / 2, y + cellH / 2 + 2);
    });

    if (nums.length > shown.length) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `700 28px ${family}`;
      ctx.fillText(`+ ${nums.length - shown.length} MORE NUMBERS IN FULL DRAW`, w / 2, 926);
    }
  }

  // Stats metadata strip
  const statsY = 986;
  const statItems = [
    `${nums.length} ${nums.length === 1 ? "NUMBER DRAWN" : "NUMBERS DRAWN"}`,
    input.excludedCount > 0 ? `${fmtNum(input.excludedCount)} EXCLUDED` : "FULL RANGE POOL",
    "UNBIASED RNG",
  ];
  const sW = 286;
  const sGap = 20;
  const sStart = (w - (sW * 3 + sGap * 2)) / 2;
  statItems.forEach((st, i) => {
    const sx = sStart + i * (sW + sGap);
    roundRectPath(ctx, sx, statsY, sW, 64, 18);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `700 21px ${family}`;
    ctx.fillText(st, sx + sW / 2, statsY + 32);
  });

  // Clean bottom footer pill (zero watermark)
  roundRectPath(ctx, 118, h - 208, w - 236, 86, 43);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.strokeStyle = accentBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 28px ${family}`;
  ctx.fillText(
    isGen ? "INSTANT RANGE & DICE RESULT CARD" : "FAIR UNBIASED NUMBER DRAW CARD",
    w / 2,
    h - 165,
  );

  return canvasToPngBlob(canvas);
}

export interface NameCardEntry {
  title: string;
  subtitle?: string;
  detail?: string;
}

export interface NameStudioCardInput {
  entries: readonly NameCardEntry[];
  isShortlist: boolean;
  filterLabel?: string;
  rollNumber: number;
}

function resolveColorHex(word: string): string {
  const s = word.toLowerCase();
  if (s.includes("sakura") || s.includes("strawberry") || s.includes("rose") || s.includes("pink")) return "#ff6ba8";
  if (s.includes("coral") || s.includes("peach")) return "#ff8566";
  if (s.includes("crimson") || s.includes("blood") || s.includes("wine") || s.includes("red")) return "#e11d48";
  if (s.includes("amber") || s.includes("mustard") || s.includes("honey") || s.includes("gold") || s.includes("yellow") || s.includes("lemon") || s.includes("butter")) return "#fbbf24";
  if (s.includes("orange") || s.includes("ember") || s.includes("rust") || s.includes("bronze")) return "#f97316";
  if (s.includes("mint") || s.includes("matcha") || s.includes("lime") || s.includes("sage") || s.includes("moss") || s.includes("olive") || s.includes("green")) return "#34d399";
  if (s.includes("teal") || s.includes("cyan") || s.includes("sky") || s.includes("ice") || s.includes("powder") || s.includes("baby blue")) return "#38bdf8";
  if (s.includes("navy") || s.includes("midnight") || s.includes("space") || s.includes("denim") || s.includes("blue")) return "#3b82f6";
  if (s.includes("lilac") || s.includes("lavender") || s.includes("violet") || s.includes("purple") || s.includes("plum")) return "#a855f7";
  if (s.includes("silver") || s.includes("chrome") || s.includes("metal") || s.includes("ash") || s.includes("steel") || s.includes("grey") || s.includes("gray") || s.includes("graphite")) return "#94a3b8";
  if (s.includes("cream") || s.includes("ivory") || s.includes("bone") || s.includes("parchment") || s.includes("pearl") || s.includes("sand") || s.includes("white")) return "#f1f5f9";
  if (s.includes("tan") || s.includes("brown") || s.includes("driftwood")) return "#b48a64";
  if (s.includes("black") || s.includes("charcoal") || s.includes("ink")) return "#1e293b";
  return "#00e5ff";
}

/**
 * Clean, watermark-free 1080x1350 PNG card for /last-name-generator.
 */
export async function renderLastNameCardBlob(input: NameStudioCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#080b18");
  bg.addColorStop(0.5, "#11182f");
  bg.addColorStop(1, "#0a0d1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 360, 40, w / 2, 360, 440);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.22)");
  glow.addColorStop(0.6, "rgba(255, 226, 52, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 52, 52, w - 104, h - 104, 44);
  ctx.fillStyle = "rgba(10, 14, 28, 0.82)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const topLabel = input.isShortlist
    ? `SURNAME SHORTLIST  ·  ${input.entries.length} SAVED`
    : `SURNAME ROLL #${Math.max(1, input.rollNumber)}  ·  ${(input.filterLabel || "22 ORIGINS").toUpperCase()}`;
  ctx.font = `800 25px ${family}`;
  const pillW = Math.min(w - 170, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 114, pillW, 62, 31);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.48)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#b8f6ff";
  ctx.fillText(topLabel, w / 2, 145);

  const list = input.entries.length ? input.entries : [{ title: "Hawthorne", subtitle: "English", detail: "dweller by the hawthorn hedge" }];
  const lead = list[0];

  // Featured lead surname
  let leadSize = 128;
  ctx.font = `900 ${leadSize}px ${serif}`;
  while (leadSize > 56 && ctx.measureText(lead.title).width > w - 200) {
    leadSize -= 6;
    ctx.font = `900 ${leadSize}px ${serif}`;
  }
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(lead.title, w / 2, 294);

  if (lead.subtitle) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `700 32px ${family}`;
    ctx.fillText(lead.subtitle.toUpperCase(), w / 2, 384);
  }

  if (lead.detail) {
    roundRectPath(ctx, 116, 426, w - 232, 118, 24);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `italic 400 30px ${serif}`;
    const lines = wrapCanvasLines(ctx, lead.detail, w - 300, 2);
    const startY = 485 - ((lines.length - 1) * 40) / 2;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * 40));
  }

  // Additional surnames in 2-column ledger (up to 6 more)
  const rest = list.slice(1, 7);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(input.isShortlist ? "MORE SAVED SURNAMES" : "MORE FROM THIS ROLL", w / 2, 606);

    const padX = 104;
    const gap = 22;
    const cardW = (w - padX * 2 - gap) / 2;
    const cardH = 128;
    rest.forEach((entry, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = padX + col * (cardW + gap);
      const y = 644 + row * (cardH + gap);

      roundRectPath(ctx, x, y, cardW, cardH, 22);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 34px ${serif}`;
      ctx.fillText(wrapCanvasLines(ctx, entry.title, cardW - 44, 1)[0] || entry.title, x + 24, y + 40);

      if (entry.subtitle) {
        ctx.fillStyle = "#00e5ff";
        ctx.font = `700 20px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.subtitle, cardW - 44, 1)[0] || entry.subtitle, x + 24, y + 74);
      }
      if (entry.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `400 20px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.detail, cardW - 44, 1)[0] || entry.detail, x + 24, y + 104);
      }
    });
    ctx.textAlign = "center";
  }

  // Clean footer bar (zero watermark)
  roundRectPath(ctx, 118, h - 196, w - 236, 82, 41);
  ctx.fillStyle = "rgba(255, 226, 52, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 226, 52, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fef08a";
  ctx.font = `800 26px ${family}`;
  ctx.fillText("REAL SURNAMES & ETYMOLOGY  ·  WRITER'S CARD", w / 2, h - 155);

  return canvasToPngBlob(canvas);
}

/**
 * Clean, watermark-free 1080x1350 PNG OC Character Sheet card for /oc-name-generator.
 */
export async function renderOcCardBlob(input: NameStudioCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const list = input.entries.length
    ? input.entries
    : [{ title: "Haruka Hoshikawa", subtitle: "Anime · female · fiercely loyal", detail: "Quirk: hums when concentrating · Palette: sakura pink, cream, navy · Signature item: a crescent moon hairpin" }];
  const lead = list[0];

  // Parse OC detail fields cleanly
  const segments = (lead.detail || "").split(" · ").map((s) => s.trim()).filter(Boolean);
  const quirk = segments.find((s) => s.startsWith("Quirk:"))?.replace(/^Quirk:\s*/i, "") ?? "";
  const paletteRaw = segments.find((s) => s.startsWith("Palette:"))?.replace(/^Palette:\s*/i, "") ?? "";
  const sigItem = segments.find((s) => s.startsWith("Signature item:"))?.replace(/^Signature item:\s*/i, "") ?? "";
  const meanings = segments.filter((s) => !s.startsWith("Quirk:") && !s.startsWith("Palette:") && !s.startsWith("Signature item:"));
  const swatches = paletteRaw ? paletteRaw.split(",").map((c) => c.trim()).filter(Boolean).slice(0, 3) : [];

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#10081f");
  bg.addColorStop(0.5, "#1a1036");
  bg.addColorStop(1, "#0b1124");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 340, 30, w / 2, 340, 440);
  glow.addColorStop(0, "rgba(255, 45, 120, 0.28)");
  glow.addColorStop(0.55, "rgba(0, 229, 255, 0.14)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 52, 52, w - 104, h - 104, 44);
  ctx.fillStyle = "rgba(11, 12, 26, 0.84)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.48)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const topLabel = input.isShortlist
    ? `OC CHARACTER SHEET  ·  ${list.length} SHORTLISTED`
    : `ORIGINAL CHARACTER SHEET  ·  ROLL #${Math.max(1, input.rollNumber)}`;
  ctx.font = `800 25px ${family}`;
  const pillW = Math.min(w - 170, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 112, pillW, 60, 30);
  ctx.fillStyle = "rgba(255, 45, 120, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.52)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd6e7";
  ctx.fillText(topLabel, w / 2, 142);

  // Giant OC name
  let nameSize = 108;
  ctx.font = `900 ${nameSize}px ${family}`;
  while (nameSize > 48 && ctx.measureText(lead.title).width > w - 180) {
    nameSize -= 5;
    ctx.font = `900 ${nameSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.title, w / 2, 272);

  if (lead.subtitle) {
    ctx.fillStyle = "#00e5ff";
    ctx.font = `700 28px ${family}`;
    const subLine = wrapCanvasLines(ctx, lead.subtitle, w - 200, 1)[0] || lead.subtitle;
    ctx.fillText(subLine, w / 2, 350);
  }

  // Color palette swatch strip
  if (swatches.length > 0) {
    roundRectPath(ctx, 108, 400, w - 216, 136, 26);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 20px ${family}`;
    ctx.fillText("SIGNATURE COLOR PALETTE", w / 2, 430);

    const swW = (w - 280) / swatches.length;
    swatches.forEach((colorName, idx) => {
      const cx = 140 + swW * idx + swW / 2;
      ctx.beginPath();
      ctx.arc(cx, 476, 22, 0, Math.PI * 2);
      ctx.fillStyle = resolveColorHex(colorName);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 21px ${family}`;
      const cLabel = wrapCanvasLines(ctx, colorName, swW - 18, 1)[0] || colorName;
      ctx.fillText(cLabel, cx, 515);
    });
  }

  // Quirk & Signature Item cards
  const boxY = 564;
  const boxes = [
    { label: "CHARACTER QUIRK", value: quirk || "A memorable habit that reveals who they really are", accent: "#ffe234" },
    { label: "SIGNATURE ITEM", value: sigItem || "A keepsake they never leave behind", accent: "#00e5ff" },
    { label: "NAME MEANING", value: meanings.join("  ·  ") || "Original character name seed", accent: "#ff6ba8" },
  ];
  boxes.forEach((b, idx) => {
    const y = boxY + idx * 140;
    roundRectPath(ctx, 108, y, w - 216, 120, 24);
    ctx.fillStyle = "rgba(255,255,255,0.045)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = b.accent;
    ctx.font = `800 20px ${family}`;
    ctx.fillText(b.label, 140, y + 34);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = `600 26px ${family}`;
    const lines = wrapCanvasLines(ctx, b.value, w - 280, 2);
    lines.forEach((ln, li) => ctx.fillText(ln, 140, y + 68 + li * 30));
  });
  ctx.textAlign = "center";

  // Cast strip if additional saved/drawn OCs exist
  const extraNames = list.slice(1, 5).map((e) => e.title);
  if (extraNames.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `700 21px ${family}`;
    ctx.fillText(
      `CAST SHORTLIST:  ${wrapCanvasLines(ctx, extraNames.join("  ·  "), w - 260, 1)[0] || ""}`,
      w / 2,
      1038,
    );
  }

  // Clean footer bar (zero watermark)
  roundRectPath(ctx, 118, h - 200, w - 236, 82, 41);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#b8f6ff";
  ctx.font = `800 26px ${family}`;
  ctx.fillText("OC DESIGN SEED  ·  ART & STORY SHEET", w / 2, h - 159);

  return canvasToPngBlob(canvas);
}

/**
 * Clean, watermark-free 1080x1350 PNG card for /woman-name-generator.
 */
export async function renderWomanNameCardBlob(input: NameStudioCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#120a1f");
  bg.addColorStop(0.5, "#1d1236");
  bg.addColorStop(1, "#0b0e1e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 350, 30, w / 2, 350, 440);
  glow.addColorStop(0, "rgba(255, 107, 168, 0.24)");
  glow.addColorStop(0.6, "rgba(177, 78, 255, 0.12)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 52, 52, w - 104, h - 104, 44);
  ctx.fillStyle = "rgba(12, 10, 26, 0.84)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 107, 168, 0.44)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const topLabel = input.isShortlist
    ? `CHARACTER NAME SHORTLIST  ·  ${input.entries.length} SAVED`
    : `WOMAN & GIRL NAME ROLL #${Math.max(1, input.rollNumber)}  ·  15 CULTURES`;
  ctx.font = `800 25px ${family}`;
  const pillW = Math.min(w - 170, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 114, pillW, 62, 31);
  ctx.fillStyle = "rgba(255, 107, 168, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 107, 168, 0.48)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd6e7";
  ctx.fillText(topLabel, w / 2, 145);

  const list = input.entries.length ? input.entries : [{ title: "Astrid Lindqvist", subtitle: "Scandinavian · classic", detail: 'Astrid: Old Norse, "divinely beautiful"' }];
  const lead = list[0];

  let leadSize = 104;
  ctx.font = `900 ${leadSize}px ${serif}`;
  while (leadSize > 48 && ctx.measureText(lead.title).width > w - 180) {
    leadSize -= 5;
    ctx.font = `900 ${leadSize}px ${serif}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.title, w / 2, 286);

  if (lead.subtitle) {
    ctx.fillStyle = "#ffd166";
    ctx.font = `700 28px ${family}`;
    ctx.fillText(lead.subtitle.toUpperCase(), w / 2, 370);
  }

  if (lead.detail) {
    roundRectPath(ctx, 116, 414, w - 232, 120, 24);
    ctx.fillStyle = "rgba(255,255,255,0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f1f5f9";
    ctx.font = `italic 400 30px ${serif}`;
    const lines = wrapCanvasLines(ctx, lead.detail, w - 300, 2);
    const startY = 474 - ((lines.length - 1) * 40) / 2;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * 40));
  }

  // Additional names (up to 6 more)
  const rest = list.slice(1, 7);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(input.isShortlist ? "MORE FAVORITE NAMES" : "MORE FROM THIS ROLL", w / 2, 598);

    const padX = 104;
    const gap = 22;
    const cardW = (w - padX * 2 - gap) / 2;
    const cardH = 128;
    rest.forEach((entry, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = padX + col * (cardW + gap);
      const y = 638 + row * (cardH + gap);

      roundRectPath(ctx, x, y, cardW, cardH, 22);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 30px ${serif}`;
      ctx.fillText(wrapCanvasLines(ctx, entry.title, cardW - 44, 1)[0] || entry.title, x + 24, y + 40);

      if (entry.subtitle) {
        ctx.fillStyle = "#ff85b3";
        ctx.font = `700 19px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.subtitle, cardW - 44, 1)[0] || entry.subtitle, x + 24, y + 74);
      }
      if (entry.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `400 19px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.detail, cardW - 44, 1)[0] || entry.detail, x + 24, y + 104);
      }
    });
    ctx.textAlign = "center";
  }

  // Clean footer bar (zero watermark)
  roundRectPath(ctx, 118, h - 196, w - 236, 82, 41);
  ctx.fillStyle = "rgba(255, 107, 168, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 107, 168, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd6e7";
  ctx.font = `800 26px ${family}`;
  ctx.fillText("237 REAL FEMALE NAMES  ·  15 CULTURES", w / 2, h - 155);

  return canvasToPngBlob(canvas);
}

export interface NbaDraftCardPlayer {
  name: string;
  pos: string;
  number: number | null;
  teams: readonly string[];
  years: string;
  honors: readonly string[];
  active: boolean;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
}

export interface NbaDraftCardInput {
  players: readonly NbaDraftCardPlayer[];
  filterLabel?: string;
  rollNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 PNG card for /random-nba-player-generator.
 * Unofficial jersey-inspired draft board with zero official logos or domain watermarks.
 */
export async function renderNbaDraftCardBlob(input: NbaDraftCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

  const list = input.players.length
    ? input.players
    : [
        {
          name: "Random Draft Lineup",
          pos: "PG",
          number: 23,
          teams: ["All-Time Pool"],
          years: "1950–Present",
          honors: ["Draft Pick"],
          active: true,
          primaryColor: "#ff6b35",
          secondaryColor: "#ffe234",
          textColor: "#ffffff",
        },
      ];
  const lead = list[0];

  // Hardwood stadium backdrop tinted by lead player's jersey accent
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0d17");
  bg.addColorStop(0.5, "#151126");
  bg.addColorStop(1, "#090c14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 340, 20, w / 2, 340, 440);
  glow.addColorStop(0, `${lead.primaryColor}55`);
  glow.addColorStop(0.6, `${lead.secondaryColor}20`);
  glow.addColorStop(1, "rgba(11,13,23,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 820);

  // Subtle court center-circle arc motif
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(w / 2, 330, 230, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer card frame
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(255, 107, 53, 0.36)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top header pill
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const topLabel = input.filterLabel
    ? `NBA DRAFT ROLL #${Math.max(1, input.rollNumber)}  ·  ${input.filterLabel.toUpperCase()}`
    : `NBA DRAFT ROLL #${Math.max(1, input.rollNumber)}  ·  ${list.length} ${list.length === 1 ? "PICK" : "PICKS"}`;
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 160, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 102, pillW, 58, 29);
  ctx.fillStyle = "rgba(255, 107, 53, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 107, 53, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd9c7";
  ctx.fillText(topLabel, w / 2, 131);

  // Lead spotlight player banner
  roundRectPath(ctx, 88, 196, w - 176, 310, 32);
  const spotGrad = ctx.createLinearGradient(88, 196, w - 88, 506);
  spotGrad.addColorStop(0, `${lead.primaryColor}48`);
  spotGrad.addColorStop(1, "rgba(15, 20, 36, 0.94)");
  ctx.fillStyle = spotGrad;
  ctx.fill();
  ctx.strokeStyle = lead.secondaryColor;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Stylized jersey badge on left side of spotlight
  const jx = 128;
  const jy = 236;
  const jw = 186;
  const jh = 226;
  roundRectPath(ctx, jx, jy, jw, jh, 28);
  ctx.fillStyle = lead.primaryColor;
  ctx.fill();
  ctx.strokeStyle = lead.secondaryColor;
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = lead.textColor;
  ctx.font = `900 ${lead.number !== null ? 92 : 64}px ${family}`;
  ctx.fillText(lead.number !== null ? `#${lead.number}` : lead.pos, jx + jw / 2, jy + jh / 2 - 8);
  ctx.font = `800 24px ${mono}`;
  ctx.fillText(lead.pos, jx + jw / 2, jy + jh - 32);

  // Lead player details on right side
  ctx.textAlign = "left";
  const tx = 346;
  const maxTextW = w - tx - 116;

  let nameSize = 54;
  ctx.font = `900 ${nameSize}px ${family}`;
  while (nameSize > 34 && ctx.measureText(lead.name).width > maxTextW) {
    nameSize -= 3;
    ctx.font = `900 ${nameSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.name, tx, 266);

  ctx.fillStyle = "#ffe234";
  ctx.font = `700 24px ${mono}`;
  ctx.fillText(`${lead.active ? "ACTIVE" : "RETIRED"}  ·  ${lead.years}`, tx, 322);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `600 25px ${family}`;
  const teamLine = wrapCanvasLines(ctx, lead.teams.join(" · "), maxTextW, 1)[0] || "";
  ctx.fillText(teamLine, tx, 368);

  if (lead.honors.length > 0) {
    ctx.fillStyle = "#f8fafc";
    ctx.font = `700 22px ${family}`;
    const honorsLine = wrapCanvasLines(ctx, lead.honors.slice(0, 3).join("  •  "), maxTextW, 2);
    honorsLine.forEach((line, idx) => {
      ctx.fillText(line, tx, 424 + idx * 32);
    });
  }

  // Remaining lineup roster rows (up to 4 additional picks for Starting Five look)
  ctx.textAlign = "center";
  const rest = list.slice(1, 5);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(list.length === 5 ? "FULL STARTING FIVE LINEUP" : "REST OF THIS DRAW", w / 2, 558);

    const rowX = 88;
    const rowW = w - 176;
    const rowH = 122;
    const gap = 18;
    rest.forEach((p, idx) => {
      const y = 594 + idx * (rowH + gap);
      roundRectPath(ctx, rowX, y, rowW, rowH, 22);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = `${p.primaryColor}80`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Position & number chip
      roundRectPath(ctx, rowX + 20, y + 22, 96, 78, 16);
      ctx.fillStyle = p.primaryColor;
      ctx.fill();
      ctx.strokeStyle = p.secondaryColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = p.textColor;
      ctx.font = `900 30px ${mono}`;
      ctx.fillText(p.number !== null ? `#${p.number}` : p.pos, rowX + 68, y + 52);
      ctx.font = `800 18px ${mono}`;
      ctx.fillText(p.pos, rowX + 68, y + 82);

      // Name + teams
      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 32px ${family}`;
      const fittedName = wrapCanvasLines(ctx, p.name, rowW - 340, 1)[0] || p.name;
      ctx.fillText(fittedName, rowX + 138, y + 46);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 22px ${family}`;
      const sub = `${p.teams.slice(0, 2).join(" · ")}  ·  ${p.years}`;
      ctx.fillText(wrapCanvasLines(ctx, sub, rowW - 340, 1)[0] || sub, rowX + 138, y + 86);

      // Top honor pill on right
      if (p.honors[0]) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffe234";
        ctx.font = `700 20px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, p.honors[0], 200, 1)[0] || p.honors[0], rowX + rowW - 26, y + 62);
      }
    });
  } else {
    // Single-player extended bio box
    roundRectPath(ctx, 88, 566, w - 176, 490, 30);
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe234";
    ctx.font = `800 26px ${family}`;
    ctx.fillText("CAREER SNAPSHOT", w / 2, 640);

    ctx.fillStyle = "#f8fafc";
    ctx.font = `700 34px ${family}`;
    const franchiseLines = wrapCanvasLines(ctx, `Franchises: ${lead.teams.join(", ")}`, w - 280, 2);
    franchiseLines.forEach((l, i) => ctx.fillText(l, w / 2, 725 + i * 48));

    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 30px ${family}`;
    const honorStr = lead.honors.length ? lead.honors.join("  ·  ") : "Curated NBA Draft Pool";
    const honorLines = wrapCanvasLines(ctx, honorStr, w - 280, 3);
    honorLines.forEach((l, i) => ctx.fillText(l, w / 2, 865 + i * 46));
  }

  // Clean watermark-free footer bar
  ctx.textAlign = "center";
  roundRectPath(ctx, 108, h - 186, w - 216, 78, 39);
  ctx.fillStyle = "rgba(255, 107, 53, 0.15)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 107, 53, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffd9c7";
  ctx.font = `800 23px ${family}`;
  ctx.fillText("UNOFFICIAL FAN DRAFT CARD  ·  ALL 30 FRANCHISES", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface ThemeMoodboardEntry {
  title: string;
  subtitle?: string;
  detail?: string;
  swatches: readonly string[];
}

export interface ThemeMoodboardCardInput {
  entries: readonly ThemeMoodboardEntry[];
  isShortlist?: boolean;
  filterLabel?: string;
  rollNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 PNG creative moodboard card for /random-theme-generator.
 */
export async function renderThemeMoodboardCardBlob(input: ThemeMoodboardCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const list = input.entries.length
    ? input.entries
    : [
        {
          title: "Neon Jungle",
          subtitle: "Party · Bold & loud",
          detail: "Glow sticks, leafy table runners and animal-print outfits under blacklights.",
          swatches: ["#ff2d78", "#00e5ff", "#ffe234", "#00ff88"],
        },
      ];
  const lead = list[0];
  const swatches = lead.swatches.length ? lead.swatches : ["#ff2d78", "#00e5ff", "#ffe234", "#b14eff"];

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090c18");
  bg.addColorStop(0.5, "#151232");
  bg.addColorStop(1, "#0b1120");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 310, 24, w / 2, 310, 460);
  glow.addColorStop(0, `${swatches[0]}45`);
  glow.addColorStop(0.6, `${swatches[1] ?? "#00e5ff"}1a`);
  glow.addColorStop(1, "rgba(9,12,24,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 780);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = `${swatches[0]}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const topLabel = input.isShortlist
    ? `THEME MOODBOARD  ·  ${list.length} SAVED`
    : input.filterLabel
      ? `THEME ROLL #${Math.max(1, input.rollNumber)}  ·  ${input.filterLabel.toUpperCase()}`
      : `CREATIVE THEME MOODBOARD  ·  ROLL #${Math.max(1, input.rollNumber)}`;
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 160, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 106, pillW, 60, 30);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = `${swatches[0]}88`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(topLabel, w / 2, 136);

  // Mood color palette strip
  const swatchCount = Math.min(4, swatches.length);
  const swW = 186;
  const swGap = 20;
  const totalSwW = swatchCount * swW + (swatchCount - 1) * swGap;
  const swStartX = (w - totalSwW) / 2;
  for (let i = 0; i < swatchCount; i++) {
    const sx = swStartX + i * (swW + swGap);
    roundRectPath(ctx, sx, 206, swW, 74, 20);
    ctx.fillStyle = swatches[i];
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Lead theme title
  let leadSize = 86;
  ctx.font = `900 ${leadSize}px ${serif}`;
  while (leadSize > 44 && ctx.measureText(lead.title).width > w - 180) {
    leadSize -= 4;
    ctx.font = `900 ${leadSize}px ${serif}`;
  }
  ctx.fillStyle = "#ffffff";
  const titleLines = wrapCanvasLines(ctx, lead.title, w - 180, 2);
  const titleStartY = titleLines.length === 1 ? 366 : 344;
  titleLines.forEach((line, idx) => ctx.fillText(line, w / 2, titleStartY + idx * (leadSize + 10)));

  if (lead.subtitle) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `800 26px ${family}`;
    ctx.fillText(lead.subtitle.toUpperCase(), w / 2, titleLines.length === 1 ? 452 : 482);
  }

  // Starter idea panel
  if (lead.detail) {
    roundRectPath(ctx, 102, 514, w - 204, 152, 26);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `500 30px ${family}`;
    const ideaLines = wrapCanvasLines(ctx, lead.detail, w - 270, 3);
    const ideaStartY = 590 - ((ideaLines.length - 1) * 40) / 2;
    ideaLines.forEach((line, idx) => ctx.fillText(line, w / 2, ideaStartY + idx * 40));
  }

  // Bonus themes grid (up to 4 more)
  const rest = list.slice(1, 5);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(input.isShortlist ? "MORE SHORTLISTED THEMES" : "MORE IDEAS FROM THIS ROLL", w / 2, 718);

    const rowX = 102;
    const rowW = w - 204;
    const rowH = 92;
    const gap = 16;
    rest.forEach((entry, idx) => {
      const y = 752 + idx * (rowH + gap);
      roundRectPath(ctx, rowX, y, rowW, rowH, 20);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tiny color dot
      ctx.beginPath();
      ctx.arc(rowX + 36, y + rowH / 2, 12, 0, Math.PI * 2);
      ctx.fillStyle = entry.swatches[0] ?? "#00e5ff";
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 28px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, entry.title, rowW - 110, 1)[0] || entry.title, rowX + 68, y + 34);

      if (entry.subtitle || entry.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `500 20px ${family}`;
        const sub = entry.detail || entry.subtitle || "";
        ctx.fillText(wrapCanvasLines(ctx, sub, rowW - 110, 1)[0] || sub, rowX + 68, y + 66);
      }
      ctx.textAlign = "center";
    });
  }

  // Clean watermark-free footer bar
  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#d8f8ff";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("CURATED CREATIVE THEMES  ·  NO REPEATS", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface WarriorCatCardEntry {
  title: string;
  subtitle?: string;
  detail?: string;
  accent?: string;
}

export interface WarriorCatCardInput {
  entries: readonly WarriorCatCardEntry[];
  isShortlist?: boolean;
  filterLabel?: string;
  rollNumber: number;
}

/**
 * Clean, watermark-free 1080x1350 PNG clan warrior card for /warrior-cat-name-generator.
 */
export async function renderWarriorCatCardBlob(input: WarriorCatCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const list = input.entries.length
    ? input.entries
    : [
        {
          title: "Emberclaw",
          subtitle: "Warrior · Fire & embers",
          detail: "Ember: glowing orange tabby · -claw: fierce hunter",
          accent: "#ff6b35",
        },
      ];
  const lead = list[0];
  const accent = lead.accent || "#00ff88";

  // Starlit forest night sky backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#071019");
  bg.addColorStop(0.5, "#101e2b");
  bg.addColorStop(1, "#090f1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 310, 20, w / 2, 310, 440);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(0.6, "rgba(0, 229, 255, 0.12)");
  glow.addColorStop(1, "rgba(7, 16, 25, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 780);

  // Subtle starfield dots
  const stars = [
    [136, 178, 4], [248, 140, 3], [842, 164, 5], [936, 228, 3],
    [172, 412, 3], [912, 396, 4], [790, 260, 3], [295, 250, 4],
  ] as const;
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 232, 145, 0.65)";
    ctx.fill();
  }

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const topLabel = input.isShortlist
    ? `CLAN SHORTLIST  ·  ${list.length} WARRIOR CATS`
    : input.filterLabel
      ? `CLAN NAMING ROLL #${Math.max(1, input.rollNumber)}  ·  ${input.filterLabel.toUpperCase()}`
      : `CLAN NAMING CEREMONY  ·  ROLL #${Math.max(1, input.rollNumber)}`;
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 160, ctx.measureText(topLabel).width + 64);
  roundRectPath(ctx, (w - pillW) / 2, 108, pillW, 60, 30);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = `${accent}88`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2fdf5";
  ctx.fillText(topLabel, w / 2, 138);

  // Crescent & star clan crest medallion
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, 238, 44, 0, Math.PI * 2);
  ctx.fillStyle = `${accent}26`;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 44px ${family}`;
  ctx.fillText("✦", w / 2, 240);
  ctx.restore();

  // Lead warrior name
  let leadSize = 96;
  ctx.font = `900 ${leadSize}px ${serif}`;
  while (leadSize > 44 && ctx.measureText(lead.title).width > w - 170) {
    leadSize -= 4;
    ctx.font = `900 ${leadSize}px ${serif}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.title, w / 2, 356);

  if (lead.subtitle) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `800 26px ${family}`;
    ctx.fillText(lead.subtitle.replace(/^[^\w]+/, "").toUpperCase(), w / 2, 434);
  }

  // Lore breakdown box
  if (lead.detail) {
    roundRectPath(ctx, 102, 476, w - 204, 160, 26);
    ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `italic 400 28px ${serif}`;
    const loreLines = wrapCanvasLines(ctx, lead.detail, w - 270, 3);
    const loreStartY = 556 - ((loreLines.length - 1) * 38) / 2;
    loreLines.forEach((line, idx) => ctx.fillText(line, w / 2, loreStartY + idx * 38));
  }

  // Additional clan cats (up to 6 more in 2x3 grid)
  const rest = list.slice(1, 7);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(input.isShortlist ? "MORE CLAN FAVORITES" : "CLANMATES FROM THIS ROLL", w / 2, 684);

    const padX = 100;
    const gap = 20;
    const cardW = (w - padX * 2 - gap) / 2;
    const cardH = 122;
    rest.forEach((entry, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = padX + col * (cardW + gap);
      const y = 716 + row * (cardH + gap);

      roundRectPath(ctx, x, y, cardW, cardH, 20);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 28px ${serif}`;
      ctx.fillText(wrapCanvasLines(ctx, entry.title, cardW - 42, 1)[0] || entry.title, x + 22, y + 38);

      if (entry.subtitle) {
        ctx.fillStyle = "#ffe234";
        ctx.font = `700 18px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.subtitle.replace(/^[^\w]+/, ""), cardW - 42, 1)[0] || entry.subtitle, x + 22, y + 70);
      }
      if (entry.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `400 18px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.detail, cardW - 42, 1)[0] || entry.detail, x + 22, y + 98);
      }
    });
    ctx.textAlign = "center";
  }

  // Clean watermark-free footer bar
  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = `${accent}22`;
  ctx.fill();
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("ORIGINAL CLAN CAT NAMES  ·  KIT TO LEADER", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface DebateTopicCardInput {
  topic: string;
  categoryLabel: string;
  categoryEmoji?: string;
  depthLabel: string;
  talkingPoints?: readonly string[];
  drawNumber: number;
}

/**
 * Watermark-free 1080x1350 Debate Motion Cue Card with Pro/Con talking points.
 */
export async function renderDebateTopicCardBlob(input: DebateTopicCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090d1f");
  bg.addColorStop(0.5, "#151133");
  bg.addColorStop(1, "#0b1326");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glowLeft = ctx.createRadialGradient(220, 320, 20, 220, 320, 420);
  glowLeft.addColorStop(0, "rgba(0, 229, 255, 0.22)");
  glowLeft.addColorStop(1, "rgba(9, 13, 31, 0)");
  ctx.fillStyle = glowLeft;
  ctx.fillRect(0, 0, w, h);

  const glowRight = ctx.createRadialGradient(w - 220, 920, 20, w - 220, 920, 420);
  glowRight.addColorStop(0, "rgba(255, 45, 120, 0.22)");
  glowRight.addColorStop(1, "rgba(9, 13, 31, 0)");
  ctx.fillStyle = glowRight;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(`DEBATE MOTION  ·  ROUND #${Math.max(1, input.drawNumber)}`, w / 2, 118);

  // Category & depth pill
  const pillText = `${input.categoryLabel.toUpperCase()}  ·  ${input.depthLabel.toUpperCase()}`;
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 180, ctx.measureText(pillText).width + 80);
  roundRectPath(ctx, (w - pillW) / 2, 158, pillW, 56, 28);
  ctx.fillStyle = "rgba(255, 45, 120, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffe4ef";
  ctx.fillText(pillText, w / 2, 186);

  // Motion box
  roundRectPath(ctx, 92, 258, w - 184, 380, 32);
  ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  let fontSize = 56;
  ctx.font = `900 ${fontSize}px ${family}`;
  let motionLines = wrapCanvasLines(ctx, input.topic, w - 260, 5);
  while (motionLines.length > 4 && fontSize > 38) {
    fontSize -= 4;
    ctx.font = `900 ${fontSize}px ${family}`;
    motionLines = wrapCanvasLines(ctx, input.topic, w - 260, 5);
  }
  const lineH = Math.round(fontSize * 1.24);
  const startY = 448 - ((motionLines.length - 1) * lineH) / 2;
  ctx.fillStyle = "#ffffff";
  motionLines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * lineH));

  // Talking points (Pro / Con / Framing)
  const pts = (input.talkingPoints ?? []).filter(Boolean).slice(0, 3);
  if (pts.length > 0) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `800 24px ${family}`;
    ctx.fillText("PRO & CON TALKING POINTS", w / 2, 696);

    pts.forEach((pt, idx) => {
      const y = 738 + idx * 126;
      roundRectPath(ctx, 92, y, w - 184, 108, 22);
      ctx.fillStyle = idx === 0 ? "rgba(0, 229, 255, 0.08)" : idx === 1 ? "rgba(255, 45, 120, 0.08)" : "rgba(255, 226, 52, 0.08)";
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? "rgba(0, 229, 255, 0.35)" : idx === 1 ? "rgba(255, 45, 120, 0.35)" : "rgba(255, 226, 52, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();

      const tag = idx === 0 ? "PRO" : idx === 1 ? "CON" : "ANGLE";
      ctx.textAlign = "left";
      ctx.fillStyle = idx === 0 ? "#00e5ff" : idx === 1 ? "#ff6ba8" : "#ffe234";
      ctx.font = `900 20px ${family}`;
      ctx.fillText(tag, 122, y + 32);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 24px ${family}`;
      const pLines = wrapCanvasLines(ctx, pt, w - 256, 2);
      pLines.forEach((line, li) => ctx.fillText(line, 122, y + 62 + li * 30));
      ctx.textAlign = "center";
    });
  }

  // Clean watermark-free footer bar
  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("CLASSROOM & CLUB DEBATE CUE CARD", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface CursedTextCardInput {
  styledText: string;
  plainText: string;
  styleLabel: string;
  strength: number;
  rollCount: number;
}

/**
 * Watermark-free 1080x1350 Cursed / Zalgo Glitch Poster PNG Card.
 */
export async function renderCursedTextCardBlob(input: CursedTextCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090612");
  bg.addColorStop(0.5, "#190826");
  bg.addColorStop(1, "#080b16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle CRT scanlines
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  for (let y = 50; y < h - 50; y += 12) {
    ctx.fillRect(44, y, w - 88, 2);
  }

  const glow = ctx.createRadialGradient(w / 2, 540, 30, w / 2, 540, 440);
  glow.addColorStop(0, "rgba(255, 45, 120, 0.28)");
  glow.addColorStop(0.55, "rgba(0, 229, 255, 0.12)");
  glow.addColorStop(1, "rgba(9, 6, 18, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(255, 45, 120, 0.4)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ff4d94";
  ctx.font = `800 26px ${mono}`;
  ctx.fillText(`ZALGO & CURSED TEXT  ·  CHAOS ${input.strength}/10`, w / 2, 120);

  // Style pill
  const styleTag = input.styleLabel.toUpperCase();
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 200, ctx.measureText(styleTag).width + 80);
  roundRectPath(ctx, (w - pillW) / 2, 162, pillW, 56, 28);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e0fbff";
  ctx.fillText(styleTag, w / 2, 190);

  // Main cursed display frame
  roundRectPath(ctx, 84, 272, w - 168, 560, 32);
  ctx.fillStyle = "rgba(10, 8, 22, 0.85)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const rawDisplay = (input.styledText || input.plainText || "Cursed Text").slice(0, 180);
  let fontSize = rawDisplay.length > 48 ? 44 : 62;
  ctx.font = `800 ${fontSize}px ${family}`;
  let lines = wrapCanvasLines(ctx, rawDisplay, w - 240, 4);
  while (lines.length > 3 && fontSize > 34) {
    fontSize -= 4;
    ctx.font = `800 ${fontSize}px ${family}`;
    lines = wrapCanvasLines(ctx, rawDisplay, w - 240, 4);
  }
  const lh = Math.round(fontSize * 1.45);
  const startY = 552 - ((lines.length - 1) * lh) / 2;

  // Chromatic aberration echo for poster vibe
  ctx.fillStyle = "rgba(0, 229, 255, 0.45)";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2 - 3, startY + idx * lh));
  ctx.fillStyle = "rgba(255, 45, 120, 0.45)";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2 + 3, startY + idx * lh));
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * lh));

  // Chaos strength meter (10 blocks)
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 22px ${mono}`;
  ctx.fillText("CHAOS INTENSITY METER", w / 2, 888);

  const barCount = 10;
  const barW = 62;
  const barGap = 14;
  const totalBarW = barCount * barW + (barCount - 1) * barGap;
  const barStartX = (w - totalBarW) / 2;
  for (let i = 0; i < barCount; i++) {
    const active = i < input.strength;
    roundRectPath(ctx, barStartX + i * (barW + barGap), 918, barW, 28, 8);
    ctx.fillStyle = active ? (i >= 7 ? "#ff2d78" : i >= 4 ? "#ffe234" : "#00e5ff") : "rgba(255, 255, 255, 0.1)";
    ctx.fill();
  }

  // Plain source phrase caption
  if (input.plainText) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `600 26px ${family}`;
    const caption = wrapCanvasLines(ctx, `“${input.plainText.slice(0, 90)}”`, w - 200, 2);
    caption.forEach((line, idx) => ctx.fillText(line, w / 2, 1004 + idx * 36));
  }

  // Clean watermark-free footer bar
  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(255, 45, 120, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${mono}`;
  ctx.fillText(`UNICODE GLITCH POSTER  ·  EDIT #${Math.max(1, input.rollCount)}`, w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

/**
 * Watermark-free 1080x1350 English Name Era Crest Card.
 */
export async function renderEnglishNameCardBlob(input: NameStudioCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const list = input.entries.slice(0, 7);
  if (!list.length) return null;

  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const accent = "#34d399";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#08141c");
  bg.addColorStop(0.5, "#0d2228");
  bg.addColorStop(1, "#09101a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 340, 20, w / 2, 340, 440);
  glow.addColorStop(0, "rgba(52, 211, 153, 0.24)");
  glow.addColorStop(0.55, "rgba(255, 226, 52, 0.1)");
  glow.addColorStop(1, "rgba(8, 20, 28, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    input.isShortlist
      ? `ENGLISH NAME SHORTLIST  ·  ${list.length} SAVED`
      : `ENGLISH NAME GENERATOR  ·  ROLL #${Math.max(1, input.rollNumber)}`,
    w / 2,
    118,
  );

  if (input.filterLabel) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `700 22px ${family}`;
    ctx.fillText(input.filterLabel.toUpperCase(), w / 2, 162);
  }

  const lead = list[0];
  let leadSize = 86;
  ctx.font = `900 ${leadSize}px ${serif}`;
  while (leadSize > 42 && ctx.measureText(lead.title).width > w - 170) {
    leadSize -= 4;
    ctx.font = `900 ${leadSize}px ${serif}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.title, w / 2, 294);

  if (lead.subtitle) {
    ctx.fillStyle = "#ffe234";
    ctx.font = `800 26px ${family}`;
    ctx.fillText(lead.subtitle.toUpperCase(), w / 2, 370);
  }

  if (lead.detail) {
    roundRectPath(ctx, 100, 418, w - 200, 154, 24);
    ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
    ctx.fill();
    ctx.strokeStyle = "rgba(52, 211, 153, 0.28)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `italic 400 26px ${serif}`;
    const lines = wrapCanvasLines(ctx, lead.detail, w - 260, 3);
    const startY = 495 - ((lines.length - 1) * 36) / 2;
    lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * 36));
  }

  const rest = list.slice(1, 7);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(input.isShortlist ? "MORE SAVED ENGLISH NAMES" : "MORE NAMES FROM THIS ROLL", w / 2, 626);

    const padX = 100;
    const gap = 20;
    const cardW = (w - padX * 2 - gap) / 2;
    const cardH = 132;
    rest.forEach((entry, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = padX + col * (cardW + gap);
      const y = 660 + row * (cardH + gap);

      roundRectPath(ctx, x, y, cardW, cardH, 20);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 28px ${serif}`;
      ctx.fillText(wrapCanvasLines(ctx, entry.title, cardW - 42, 1)[0] || entry.title, x + 22, y + 40);

      if (entry.subtitle) {
        ctx.fillStyle = "#ffe234";
        ctx.font = `700 18px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.subtitle, cardW - 42, 1)[0] || entry.subtitle, x + 22, y + 74);
      }
      if (entry.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `400 18px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, entry.detail, cardW - 42, 1)[0] || entry.detail, x + 22, y + 104);
      }
    });
    ctx.textAlign = "center";
  }

  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(52, 211, 153, 0.15)";
  ctx.fill();
  ctx.strokeStyle = "rgba(52, 211, 153, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("MODERN · VICTORIAN · OLD ENGLISH NAMES", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface RandomObjectCardInput {
  items: readonly { name: string; group: string; detail?: string }[];
  rollNumber: number;
}

/**
 * Watermark-free 1080x1350 Random Object Sketch & Pictionary Challenge PNG Card.
 */
export async function renderRandomObjectCardBlob(input: RandomObjectCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const list = input.items.slice(0, 6);
  if (!list.length) return null;

  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1024");
  bg.addColorStop(0.5, "#191538");
  bg.addColorStop(1, "#0b1626");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 420, 30, w / 2, 420, 440);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.25)");
  glow.addColorStop(0.55, "rgba(255, 226, 52, 0.12)");
  glow.addColorStop(1, "rgba(11, 16, 36, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(0, 229, 255, 0.32)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(`RANDOM OBJECT CHALLENGE  ·  DRAW #${Math.max(1, input.rollNumber)}`, w / 2, 118);

  const lead = list[0];
  const pillText = lead.group.toUpperCase();
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 200, ctx.measureText(pillText).width + 80);
  roundRectPath(ctx, (w - pillW) / 2, 162, pillW, 56, 28);
  ctx.fillStyle = "rgba(255, 226, 52, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 226, 52, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fef08a";
  ctx.fillText(pillText, w / 2, 190);

  // Lead object card
  roundRectPath(ctx, 92, 266, w - 184, 340, 32);
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  let titleSize = 86;
  ctx.font = `900 ${titleSize}px ${family}`;
  while (titleSize > 44 && ctx.measureText(lead.name).width > w - 250) {
    titleSize -= 4;
    ctx.font = `900 ${titleSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(lead.name, w / 2, 396);

  if (lead.detail) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 28px ${family}`;
    const dLines = wrapCanvasLines(ctx, lead.detail, w - 260, 2);
    dLines.forEach((line, idx) => ctx.fillText(line, w / 2, 488 + idx * 38));
  }

  // Remaining items in batch OR sketch prompt ideas
  const rest = list.slice(1, 6);
  if (rest.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(`MORE OBJECTS IN THIS BATCH (${list.length} TOTAL)`, w / 2, 666);

    rest.forEach((item, idx) => {
      const y = 706 + idx * 82;
      roundRectPath(ctx, 108, y, w - 216, 68, 18);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 28px ${family}`;
      ctx.fillText(item.name, 138, y + 34);

      ctx.textAlign = "right";
      ctx.fillStyle = "#00e5ff";
      ctx.font = `700 20px ${family}`;
      ctx.fillText(item.group.toUpperCase(), w - 138, y + 34);
      ctx.textAlign = "center";
    });
  } else {
    roundRectPath(ctx, 108, 668, w - 216, 250, 28);
    ctx.fillStyle = "rgba(255, 45, 120, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 45, 120, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ff6ba8";
    ctx.font = `800 24px ${family}`;
    ctx.fillText("60-SECOND SKETCH / PICTIONARY MODE", w / 2, 728);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `600 28px ${family}`;
    const promptLines = wrapCanvasLines(
      ctx,
      `Draw “${lead.name}” in 60 seconds without letters or numbers — or build a 3-sentence story around it!`,
      w - 280,
      3,
    );
    promptLines.forEach((line, idx) => ctx.fillText(line, w / 2, 792 + idx * 42));
  }

  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("72 EVERYDAY OBJECTS  ·  NO REPEATS", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

export interface RandomStateCardInput {
  stateName: string;
  abbr: string;
  region: string;
  capital?: string;
  includeCapital: boolean;
  rollNumber: number;
  extras?: readonly { name: string; abbr: string }[];
}

/**
 * Watermark-free 1080x1350 US State Road-Trip & Capital Quiz Postcard PNG.
 */
export async function renderRandomStateCardBlob(input: RandomStateCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0a1228");
  bg.addColorStop(0.5, "#142042");
  bg.addColorStop(1, "#0b1324");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 370, 20, w / 2, 370, 420);
  glow.addColorStop(0, "rgba(255, 107, 74, 0.25)");
  glow.addColorStop(0.55, "rgba(0, 229, 255, 0.14)");
  glow.addColorStop(1, "rgba(10, 18, 40, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(255, 226, 52, 0.36)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(`US STATE ROAD-TRIP DRAW  ·  STOP #${Math.max(1, input.rollNumber)}`, w / 2, 118);

  // USPS Stamp emblem
  roundRectPath(ctx, w / 2 - 124, 178, 248, 210, 32);
  ctx.fillStyle = "rgba(255, 107, 74, 0.18)";
  ctx.fill();
  ctx.strokeStyle = "#ff6b4a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 116px ${family}`;
  ctx.fillText(input.abbr.toUpperCase(), w / 2, 286);

  // State name
  let nameSize = 86;
  ctx.font = `900 ${nameSize}px ${family}`;
  while (nameSize > 44 && ctx.measureText(input.stateName).width > w - 160) {
    nameSize -= 4;
    ctx.font = `900 ${nameSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(input.stateName, w / 2, 476);

  // Region pill
  const regionTag = `${input.region.toUpperCase()} REGION  ·  USA`;
  ctx.font = `800 24px ${family}`;
  const rW = Math.min(w - 180, ctx.measureText(regionTag).width + 80);
  roundRectPath(ctx, (w - rW) / 2, 540, rW, 56, 28);
  ctx.fillStyle = "rgba(0, 229, 255, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e0fbff";
  ctx.fillText(regionTag, w / 2, 568);

  // Capital box (either revealed or quiz prompt)
  roundRectPath(ctx, 112, 650, w - 224, 186, 28);
  ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#ffe234";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.includeCapital && input.capital ? "STATE CAPITAL" : "CAPITAL QUIZ CHALLENGE", w / 2, 706);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${family}`;
  ctx.fillText(
    input.includeCapital && input.capital ? input.capital : "Can you name the capital?",
    w / 2,
    770,
  );

  // Extra states in batch if multi-draw
  const extras = (input.extras ?? []).slice(0, 4);
  if (extras.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 22px ${family}`;
    ctx.fillText("ALSO DRAWN IN THIS ROUND", w / 2, 886);
    const pillGap = 18;
    const cols = 2;
    const boxW = (w - 224 - pillGap) / cols;
    extras.forEach((st, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 112 + col * (boxW + pillGap);
      const y = 920 + row * 84;
      roundRectPath(ctx, x, y, boxW, 68, 18);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = `700 26px ${family}`;
      ctx.fillText(`${st.name} (${st.abbr})`, x + boxW / 2, y + 34);
    });
  }

  roundRectPath(ctx, 118, h - 186, w - 236, 78, 39);
  ctx.fillStyle = "rgba(255, 226, 52, 0.15)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 226, 52, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("ALL 50 US STATES  ·  NO REPEATS", w / 2, h - 147);

  return canvasToPngBlob(canvas);
}

// ═══════════════════════════════════════════════════════════════════════════════
/* ═══════════════════════════════════════════════════════════════════════
   Batch 7: 1080×1350 PNG Share Cards
   - Pokemon Dream Team Card
   - Spirit Animal Card
   - City Passport Ticket Card
   - Character Name Card
   ═══════════════════════════════════════════════════════════════════════ */

export interface PokemonDreamTeamSlot {
  dex: number;
  name: string;
  gen: number;
  types: readonly string[];
  primaryBg: string;
  secondaryBg: string;
  primaryText: string;
  locked?: boolean;
  special?: string;
}

export interface PokemonDreamTeamCardInput {
  slots: readonly PokemonDreamTeamSlot[];
  mode: "random" | "team";
  filterLabel: string;
  typeCount: number;
}

export async function renderPokemonDreamTeamCardBlob(
  input: PokemonDreamTeamCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Deep starry Pokédex backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0d1e");
  bg.addColorStop(0.5, "#151336");
  bg.addColorStop(1, "#091322");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative Pokéball ring watermark in background
  ctx.save();
  ctx.strokeStyle = "rgba(255,226,52,0.08)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(w / 2, 540, 340, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(w / 2 - 340, 540);
  ctx.lineTo(w / 2 - 74, 540);
  ctx.moveTo(w / 2 + 74, 540);
  ctx.lineTo(w / 2 + 340, 540);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, 540, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer frame
  roundRectPath(ctx, 40, 40, w - 80, h - 80, 44);
  ctx.strokeStyle = "rgba(255,226,52,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    input.mode === "team" ? "DREAM TEAM CARD  ·  6-SLOT SQUAD" : "POKÉMON DRAW CARD  ·  RANDOM SQUAD",
    w / 2,
    108,
  );
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 58px ${family}`;
  ctx.fillText(input.mode === "team" ? "My Pokémon Dream Team" : "Random Pokémon Pull", w / 2, 174);

  ctx.fillStyle = "#b8c3e0";
  ctx.font = `600 24px ${family}`;
  const subText = `${input.slots.length} species · ${input.typeCount} types covered · ${input.filterLabel}`;
  const subLine = wrapCanvasLines(ctx, subText, w - 160, 1)[0] ?? subText;
  ctx.fillText(subLine, w / 2, 222);

  // Up to 6 spotlight tiles in 2×3 grid
  const shown = input.slots.slice(0, 6);
  const cols = shown.length <= 2 ? 1 : 2;
  const rows = Math.max(1, Math.ceil(shown.length / cols));
  const padX = 76;
  const gap = 26;
  const tileW = (w - padX * 2 - gap * (cols - 1)) / cols;
  const tileH = rows <= 2 ? 320 : 254;
  const startY = 262;

  shown.forEach((p, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const x = padX + col * (tileW + gap);
    const y = startY + row * (tileH + gap);

    // Card surface
    roundRectPath(ctx, x, y, tileW, tileH, 28);
    ctx.fillStyle = "#12162b";
    ctx.fill();
    ctx.strokeStyle = p.locked ? "#ffe234" : `${p.primaryBg}aa`;
    ctx.lineWidth = p.locked ? 4 : 2.5;
    ctx.stroke();

    // Top dual-type accent strip
    ctx.save();
    roundRectPath(ctx, x, y, tileW, tileH, 28);
    ctx.clip();
    const bar = ctx.createLinearGradient(x, y, x + tileW, y);
    bar.addColorStop(0, p.primaryBg);
    bar.addColorStop(1, p.secondaryBg);
    ctx.fillStyle = bar;
    ctx.fillRect(x, y, tileW, 18);
    ctx.restore();

    // Dex + Gen + Lock row
    ctx.textAlign = "left";
    ctx.fillStyle = "#9aa7c7";
    ctx.font = `700 24px ${family}`;
    const dex = `#${String(p.dex).padStart(4, "0")}`;
    ctx.fillText(dex, x + 26, y + 60);

    ctx.textAlign = "right";
    ctx.fillStyle = p.locked ? "#ffe234" : "#b8c3e0";
    ctx.font = `700 21px ${family}`;
    ctx.fillText(`${p.locked ? "🔒 " : ""}Gen ${p.gen}`, x + tileW - 26, y + 60);

    // Pokémon Name
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4f7ff";
    let nameSize = cols === 1 ? 56 : 44;
    ctx.font = `900 ${nameSize}px ${family}`;
    while (ctx.measureText(p.name).width > tileW - 52 && nameSize > 26) {
      nameSize -= 2;
      ctx.font = `900 ${nameSize}px ${family}`;
    }
    ctx.fillText(p.name, x + 26, y + Math.round(tileH * 0.56));

    // Type pills
    let pillX = x + 26;
    const pillY = y + tileH - 64;
    p.types.forEach((t, tIdx) => {
      ctx.font = `800 22px ${family}`;
      const tw = ctx.measureText(t).width;
      const pw = tw + 34;
      const bgHex = tIdx === 0 ? p.primaryBg : p.secondaryBg;
      roundRectPath(ctx, pillX, pillY, pw, 40, 20);
      ctx.fillStyle = bgHex;
      ctx.fill();
      ctx.fillStyle = tIdx === 0 ? p.primaryText : "#ffffff";
      if (tIdx > 0) {
        const r = parseInt(bgHex.slice(1, 3), 16) || 0;
        const g = parseInt(bgHex.slice(3, 5), 16) || 0;
        const b = parseInt(bgHex.slice(5, 7), 16) || 0;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        ctx.fillStyle = lum > 0.55 ? "#12131c" : "#ffffff";
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t, pillX + pw / 2, pillY + 20);
      ctx.textBaseline = "alphabetic";
      pillX += pw + 12;
    });
  });

  // Unofficial fan tool note
  ctx.textAlign = "center";
  ctx.fillStyle = "#8d98b8";
  ctx.font = `500 20px ${family}`;
  ctx.fillText(
    "Unofficial fan tool · Not affiliated with Nintendo, Game Freak or The Pokémon Company",
    w / 2,
    h - 178,
  );

  drawBrandBadge(ctx, "randomtopics.app/random-pokemon-generator", true);
  return canvasToPngBlob(canvas);
}

export interface AnimalSpiritCardInput {
  name: string;
  animalClass: string;
  habitats: readonly string[];
  dietEmoji: string;
  dietLabel: string;
  fact: string;
  imageUrl?: string;
  rollCount: number;
}

function loadLocalImage(src: string, timeoutMs = 1400): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    let done = false;
    const finish = (val: HTMLImageElement | null) => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve(val);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

export async function renderAnimalSpiritCardBlob(
  input: AnimalSpiritCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Emerald-midnight botanical backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#091815");
  bg.addColorStop(0.5, "#0f2329");
  bg.addColorStop(1, "#09101c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm ambient glow behind portrait
  const glow = ctx.createRadialGradient(w / 2, 430, 40, w / 2, 430, 340);
  glow.addColorStop(0, "rgba(52, 211, 153, 0.28)");
  glow.addColorStop(0.6, "rgba(0, 229, 255, 0.10)");
  glow.addColorStop(1, "rgba(9, 16, 28, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 80, w, 700);

  // Outer botanical border
  roundRectPath(ctx, 42, 42, w - 84, h - 84, 44);
  ctx.strokeStyle = "rgba(52, 211, 153, 0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top badge
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#34d399";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    `SPIRIT ANIMAL CARD  ·  FIELD GUIDE #${Math.max(1, input.rollCount)}`,
    w / 2,
    114,
  );

  // Portrait frame (408×408 centered)
  const imgSize = 408;
  const imgX = (w - imgSize) / 2;
  const imgY = 152;
  roundRectPath(ctx, imgX - 10, imgY - 10, imgSize + 20, imgSize + 20, 44);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(52,211,153,0.48)";
  ctx.lineWidth = 3;
  ctx.stroke();

  const loaded = input.imageUrl ? await loadLocalImage(input.imageUrl) : null;
  ctx.save();
  roundRectPath(ctx, imgX, imgY, imgSize, imgSize, 36);
  ctx.clip();
  if (loaded) {
    ctx.fillStyle = "#f3efe6";
    ctx.fillRect(imgX, imgY, imgSize, imgSize);
    ctx.drawImage(loaded, imgX, imgY, imgSize, imgSize);
  } else {
    const fallback = ctx.createLinearGradient(imgX, imgY, imgX + imgSize, imgY + imgSize);
    fallback.addColorStop(0, "#16353a");
    fallback.addColorStop(1, "#0d1f26");
    ctx.fillStyle = fallback;
    ctx.fillRect(imgX, imgY, imgSize, imgSize);
    ctx.font = "160px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🐾", w / 2, imgY + imgSize / 2 + 8);
  }
  ctx.restore();

  // Animal title
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  let titleSize = 72;
  ctx.font = `900 ${titleSize}px ${family}`;
  while (ctx.measureText(input.name).width > w - 160 && titleSize > 38) {
    titleSize -= 2;
    ctx.font = `900 ${titleSize}px ${family}`;
  }
  ctx.fillText(input.name, w / 2, 656);

  // Micro badges row (Class · Diet · Primary Habitat)
  const badges = [
    input.animalClass,
    `${input.dietEmoji} ${input.dietLabel}`,
    ...input.habitats.slice(0, 2),
  ];
  ctx.font = `700 24px ${family}`;
  const pillWidths = badges.map((b) => ctx.measureText(b).width + 40);
  const totalW = pillWidths.reduce((a, b) => a + b, 0) + (badges.length - 1) * 14;
  let bx = Math.max(72, (w - totalW) / 2);
  const by = 690;
  badges.forEach((b, i) => {
    const pw = pillWidths[i];
    if (bx + pw > w - 64) return;
    roundRectPath(ctx, bx, by, pw, 48, 24);
    ctx.fillStyle = i === 1 ? "rgba(52,211,153,0.18)" : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = i === 1 ? "rgba(52,211,153,0.65)" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i === 1 ? "#6ee7b7" : "#eef2ff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(b, bx + pw / 2, by + 24);
    bx += pw + 14;
  });

  // Fun fact panel
  roundRectPath(ctx, 84, 782, w - 168, 360, 32);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("✦ WILD FACT", 124, 838);

  ctx.fillStyle = "#e6eefc";
  ctx.font = `600 34px ${family}`;
  const factLines = wrapCanvasLines(ctx, input.fact, w - 248, 5);
  factLines.forEach((line, idx) => {
    ctx.fillText(line, 124, 900 + idx * 48);
  });

  drawBrandBadge(ctx, "randomtopics.app/random-animal-generator", true);
  return canvasToPngBlob(canvas);
}

export interface CityPassportCardInput {
  city: string;
  country: string;
  continent: string;
  flag: string;
  capital: boolean;
  code: string;
  rollCount: number;
  wishlistCount: number;
  extraCities?: readonly { name: string; flag: string; country: string }[];
}

export async function renderCityPassportCardBlob(
  input: CityPassportCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Midnight passport navy backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0a1124");
  bg.addColorStop(0.55, "#111b3a");
  bg.addColorStop(1, "#090d1b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Outer champagne-gold frame
  roundRectPath(ctx, 42, 42, w - 84, h - 84, 44);
  ctx.strokeStyle = "rgba(242,211,136,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top header
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#f2d388";
  ctx.font = `800 26px ${family}`;
  ctx.fillText("BOARDING PASS  ·  WORLD PASSPORT", 92, 114);

  ctx.textAlign = "right";
  ctx.fillStyle = "#94a3c4";
  ctx.font = `700 24px ${family}`;
  ctx.fillText(`STAMP #${Math.max(1, input.rollCount)}`, w - 92, 114);

  // Cream ticket card body
  const tx = 84;
  const ty = 154;
  const tw = w - 168;
  const th = 970;
  roundRectPath(ctx, tx, ty, tw, th, 36);
  ctx.fillStyle = "#f7f2e4";
  ctx.fill();
  ctx.strokeStyle = "#d8c494";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Ticket navy top ribbon
  ctx.save();
  roundRectPath(ctx, tx, ty, tw, th, 36);
  ctx.clip();
  ctx.fillStyle = "#122146";
  ctx.fillRect(tx, ty, tw, 128);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = "#f2d388";
  ctx.font = `800 24px ${family}`;
  ctx.fillText("RANDOMTOPICS AIRLINES", tx + 42, ty + 54);
  ctx.fillStyle = "#dce6ff";
  ctx.font = `700 30px ${family}`;
  ctx.fillText(`${input.flag}  ${input.continent.toUpperCase()}`, tx + 42, ty + 98);

  // Circular visa stamp on right
  ctx.save();
  ctx.translate(tx + tw - 110, ty + 206);
  ctx.rotate(-0.18);
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(185, 28, 28, 0.72)";
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(185, 28, 28, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "rgba(185, 28, 28, 0.85)";
  ctx.textAlign = "center";
  ctx.font = `900 22px ${family}`;
  ctx.fillText("STAMPED", 0, -4);
  ctx.font = `800 18px ${family}`;
  ctx.fillText(input.code, 0, 22);
  ctx.restore();

  // Giant IATA-style 3-letter city code
  ctx.textAlign = "left";
  ctx.fillStyle = "#6c7693";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("DESTINATION CODE", tx + 46, ty + 188);
  ctx.fillStyle = "#0e172f";
  ctx.font = `900 112px ${family}`;
  ctx.fillText(input.code, tx + 42, ty + 294);

  // City Name
  ctx.fillStyle = "#0e172f";
  let citySize = 72;
  ctx.font = `900 ${citySize}px ${family}`;
  while (ctx.measureText(input.city).width > tw - 92 && citySize > 38) {
    citySize -= 2;
    ctx.font = `900 ${citySize}px ${family}`;
  }
  ctx.fillText(input.city, tx + 44, ty + 392);

  // Country & Flag
  ctx.fillStyle = "#2b3b63";
  ctx.font = `700 36px ${family}`;
  ctx.fillText(`${input.flag}  ${input.country}`, tx + 44, ty + 452);

  // Capital + Continent badges
  let badgeX = tx + 44;
  const badgeY = ty + 488;
  const cityBadges = [
    input.continent,
    ...(input.capital ? ["★ National Capital"] : ["Major World City"]),
    ...(input.wishlistCount > 0 ? [`♥ ${input.wishlistCount} Saved`] : []),
  ];
  ctx.font = `800 22px ${family}`;
  for (const label of cityBadges) {
    const bw = ctx.measureText(label).width + 36;
    roundRectPath(ctx, badgeX, badgeY, bw, 46, 23);
    ctx.fillStyle = label.startsWith("★") ? "#122146" : "#e9dfc6";
    ctx.fill();
    ctx.fillStyle = label.startsWith("★") ? "#f2d388" : "#1f2b48";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, badgeX + bw / 2, badgeY + 23);
    ctx.textBaseline = "alphabetic";
    badgeX += bw + 14;
  }

  // Perforated tear line with side notches
  const tearY = ty + 608;
  ctx.save();
  ctx.strokeStyle = "#c5b58c";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(tx + 28, tearY);
  ctx.lineTo(tx + tw - 28, tearY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#0e1630";
  ctx.beginPath();
  ctx.arc(tx, tearY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(tx + tw, tearY, 24, 0, Math.PI * 2);
  ctx.fill();

  // Lower ticket section: itinerary or flight details + faux barcode
  ctx.textAlign = "left";
  ctx.fillStyle = "#5c6682";
  ctx.font = `800 22px ${family}`;
  if (input.extraCities && input.extraCities.length > 0) {
    ctx.fillText("ALSO ON THIS ITINERARY", tx + 44, tearY + 58);
    input.extraCities.slice(0, 3).forEach((c, idx) => {
      ctx.fillStyle = "#162244";
      ctx.font = `700 28px ${family}`;
      ctx.fillText(`${c.flag}  ${c.name}, ${c.country}`, tx + 44, tearY + 106 + idx * 44);
    });
  } else {
    ctx.fillText("FLIGHT GATE", tx + 44, tearY + 58);
    ctx.fillStyle = "#0e172f";
    ctx.font = `900 44px ${family}`;
    ctx.fillText(`G-${String((input.rollCount % 28) + 1).padStart(2, "0")}`, tx + 44, tearY + 114);

    ctx.fillStyle = "#5c6682";
    ctx.font = `800 22px ${family}`;
    ctx.fillText("SEAT", tx + 290, tearY + 58);
    ctx.fillStyle = "#0e172f";
    ctx.font = `900 44px ${family}`;
    ctx.fillText("14A", tx + 290, tearY + 114);

    ctx.fillStyle = "#5c6682";
    ctx.font = `800 22px ${family}`;
    ctx.fillText("CLASS", tx + 500, tearY + 58);
    ctx.fillStyle = "#0e172f";
    ctx.font = `900 44px ${family}`;
    ctx.fillText("EXPLORER", tx + 500, tearY + 114);
  }

  // Stylized ticket barcode strip
  const barY = ty + th - 116;
  const barPattern = [4, 2, 6, 3, 2, 5, 2, 8, 3, 4, 2, 6, 2, 3, 7, 2, 4, 5, 2, 3, 6, 2, 4, 8, 2, 5, 3, 4, 2, 6, 3, 4];
  let barX = tx + 44;
  ctx.fillStyle = "#162244";
  for (let i = 0; i < barPattern.length * 3 && barX < tx + tw - 54; i++) {
    const bw = barPattern[i % barPattern.length] * 1.9;
    if (i % 2 === 0) ctx.fillRect(barX, barY, bw, 68);
    barX += bw + 4;
  }

  drawBrandBadge(ctx, "randomtopics.app/random-city-generator", true);
  return canvasToPngBlob(canvas);
}

export interface RandomNameCardEntry {
  name: string;
  origin: string;
  meaning?: string;
  locked?: boolean;
}

export interface RandomNameCardInput {
  names: readonly RandomNameCardEntry[];
  filterLabel: string;
  rollCount: number;
}

export async function renderRandomNameCardBlob(
  input: RandomNameCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Neon editorial casting backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0a1b");
  bg.addColorStop(0.5, "#151233");
  bg.addColorStop(1, "#0b1224");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Accent corner glow
  const glow = ctx.createRadialGradient(w - 160, 180, 20, w - 160, 180, 360);
  glow.addColorStop(0, "rgba(0, 229, 255, 0.22)");
  glow.addColorStop(1, "rgba(11, 10, 27, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 600);

  roundRectPath(ctx, 42, 42, w - 84, h - 84, 44);
  ctx.strokeStyle = "rgba(0,229,255,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(`CHARACTER NAME CARD  ·  CAST #${Math.max(1, input.rollCount)}`, w / 2, 114);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 58px ${family}`;
  ctx.fillText("Random Name Shortlist", w / 2, 182);

  ctx.fillStyle = "#b4bfd8";
  ctx.font = `600 25px ${family}`;
  const sub = wrapCanvasLines(ctx, input.filterLabel || "24 Countries · Real Surnames & Meanings", w - 180, 1)[0] ?? "";
  ctx.fillText(sub, w / 2, 228);

  // Up to 5 character name cards
  const list = input.names.slice(0, 5);
  const padX = 84;
  const cardW = w - padX * 2;
  const gap = 22;
  const cardH = list.length <= 3 ? 256 : 162;
  const startY = list.length <= 3 ? 290 : 268;
  const accents = ["#00e5ff", "#ff2d78", "#ffe234", "#34d399", "#b14eff"];

  list.forEach((entry, idx) => {
    const y = startY + idx * (cardH + gap);
    const accent = entry.locked ? "#ffe234" : accents[idx % accents.length];

    roundRectPath(ctx, padX, y, cardW, cardH, 26);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = entry.locked ? "rgba(255,226,52,0.75)" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = entry.locked ? 3 : 2;
    ctx.stroke();

    // Left neon stripe
    roundRectPath(ctx, padX + 18, y + 22, 8, cardH - 44, 4);
    ctx.fillStyle = accent;
    ctx.fill();

    // Index / Lock tag
    ctx.textAlign = "right";
    ctx.fillStyle = entry.locked ? "#ffe234" : "#9aa7c7";
    ctx.font = `800 22px ${family}`;
    ctx.fillText(entry.locked ? "🔒 LOCKED" : `#0${idx + 1}`, padX + cardW - 28, y + 48);

    // Name
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    let fontSize = list.length <= 3 ? 56 : 44;
    ctx.font = `900 ${fontSize}px ${family}`;
    while (ctx.measureText(entry.name).width > cardW - 220 && fontSize > 28) {
      fontSize -= 2;
      ctx.font = `900 ${fontSize}px ${family}`;
    }
    ctx.fillText(entry.name, padX + 48, y + (list.length <= 3 ? 96 : 68));

    // Origin
    ctx.fillStyle = "#00e5ff";
    ctx.font = `700 ${list.length <= 3 ? 28 : 23}px ${family}`;
    ctx.fillText(entry.origin, padX + 48, y + (list.length <= 3 ? 148 : 106));

    // Meaning
    if (entry.meaning) {
      ctx.fillStyle = "#c5cfe6";
      ctx.font = `500 ${list.length <= 3 ? 25 : 21}px ${family}`;
      const mLine = wrapCanvasLines(ctx, entry.meaning, cardW - 92, list.length <= 3 ? 2 : 1);
      mLine.forEach((line, lIdx) => {
        ctx.fillText(line, padX + 48, y + (list.length <= 3 ? 194 + lIdx * 34 : 138));
      });
    }
  });

  drawBrandBadge(ctx, "randomtopics.app/random-name-generator", true);
  return canvasToPngBlob(canvas);
}


// Pool A Music Matrix (Item #2521) — 4 Watermark-Free 1080×1350 PNG Share Cards
// ═══════════════════════════════════════════════════════════════════════════════

export interface MixtapeCardInput {
  title: string;
  to: string;
  from: string;
  note: string;
  shellColor: string;
  stripeColor: string;
  accentColor: string;
  stickerLabel: string;
  side: "A" | "B";
  cassetteSvgMarkup: string;
  sideATracks: readonly { title: string; artist: string }[];
  sideBTracks: readonly { title: string; artist: string }[];
}

/**
 * Watermark-free 1080×1350 Cassette Mixtape Share Card PNG.
 */
export async function renderMixtapeCardBlob(input: MixtapeCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-rounded, 'Trebuchet MS', 'Segoe UI', system-ui, sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#12111d");
  bg.addColorStop(0.55, "#191529");
  bg.addColorStop(1, "#0b0b12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ambient cassette shell glow
  const glow = ctx.createRadialGradient(w * 0.8, 170, 30, w * 0.8, 170, 420);
  glow.addColorStop(0, `${input.shellColor}55`);
  glow.addColorStop(0.6, `${input.stripeColor}1c`);
  glow.addColorStop(1, "rgba(11,11,18,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Clean outer editorial border
  roundRectPath(ctx, 40, 40, w - 80, h - 80, 40);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top header pills
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 22px ${family}`;
  const headerTag = [
    `SIDE ${input.side} EDITION`,
    input.stickerLabel.toUpperCase(),
    input.to ? `FOR ${input.to.toUpperCase()}` : "",
  ].filter(Boolean).join("  ·  ");
  ctx.fillText(headerTag, w / 2, 92);

  // Draw cassette SVG artwork
  const img = new Image();
  img.decoding = "async";
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(input.cassetteSvgMarkup)}`;
  try {
    await img.decode();
    ctx.drawImage(img, 140, 124, 800, 506);
  } catch {
    roundRectPath(ctx, 140, 124, 800, 506, 32);
    ctx.fillStyle = input.shellColor;
    ctx.fill();
  }

  let y = 668;
  if (input.note.trim()) {
    const noteLines = wrapCanvasLines(ctx, `“${input.note.trim()}”`, 840, 2);
    ctx.font = `italic 600 30px ${family}`;
    const boxH = noteLines.length * 42 + 34;
    roundRectPath(ctx, 84, y - 18, w - 168, boxH, 22);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = `${input.stripeColor}66`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#f7eed8";
    ctx.textAlign = "center";
    noteLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, y + 18 + idx * 40);
    });
    y += boxH + 22;
  } else {
    y += 14;
  }

  const colW = 440;
  const drawSide = (label: string, list: readonly { title: string; artist: string }[], x: number, start: number) => {
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = input.stripeColor;
    ctx.font = `800 26px ${family}`;
    ctx.fillText(label, x, y);
    let yy = y + 44;
    list.slice(0, 6).forEach((tr, i) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 25px ${family}`;
      const prefix = `${start + i}. `;
      let titleText = tr.title || tr.artist;
      while (ctx.measureText(prefix + titleText).width > colW - 8 && titleText.length > 4) {
        titleText = `${titleText.slice(0, -2)}…`;
      }
      ctx.fillText(prefix + titleText, x, yy);
      if (tr.title && tr.artist) {
        ctx.fillStyle = "#b7bdd4";
        ctx.font = `500 20px ${family}`;
        let artistText = tr.artist;
        while (ctx.measureText(artistText).width > colW - 40 && artistText.length > 4) {
          artistText = `${artistText.slice(0, -2)}…`;
        }
        ctx.fillText(artistText, x + 32, yy + 27);
      }
      yy += 66;
    });
  };

  drawSide("SIDE A", input.sideATracks, 88, 1);
  if (input.sideBTracks.length > 0) {
    drawSide("SIDE B", input.sideBTracks, 560, input.sideATracks.length + 1);
  }

  // Zero-watermark analog cassette footer badge
  const totalTracks = input.sideATracks.length + input.sideBTracks.length;
  const fromLine = input.from ? `CURATED BY ${input.from.toUpperCase()}  ·  ` : "";
  roundRectPath(ctx, 110, h - 134, w - 220, 64, 32);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText(`${fromLine}${totalTracks} TRACKS  ·  C-60 STEREO MIXTAPE`, w / 2, h - 102);

  return canvasToPngBlob(canvas);
}

export type BandPosterThemeId = "risograph" | "vinyl" | "synthwave" | "velvet";

export interface BandTourPosterCardInput {
  bandName: string;
  styleLabel: string;
  tagline: string;
  tourTitle: string;
  cities: readonly string[];
  theme: BandPosterThemeId;
}

const BAND_POSTER_THEMES: Record<
  BandPosterThemeId,
  { bg1: string; bg2: string; accent: string; secondary: string; ink: string; muted: string; paper: string }
> = {
  risograph: { bg1: "#18101c", bg2: "#2d1122", accent: "#ff3b6b", secondary: "#ffe234", ink: "#fff8f0", muted: "#f2c6d4", paper: "rgba(255,59,107,0.18)" },
  vinyl: { bg1: "#12151f", bg2: "#1c2438", accent: "#f5b841", secondary: "#38e8ff", ink: "#f7f3e8", muted: "#cbd5e1", paper: "rgba(245,184,65,0.16)" },
  synthwave: { bg1: "#0d0a24", bg2: "#24104a", accent: "#00e5ff", secondary: "#ff2d78", ink: "#eef2ff", muted: "#c4d0f5", paper: "rgba(0,229,255,0.15)" },
  velvet: { bg1: "#121c18", bg2: "#1b2e26", accent: "#4ade80", secondary: "#facc15", ink: "#f4faf6", muted: "#c7e2d1", paper: "rgba(74,222,128,0.15)" },
};

/**
 * Watermark-free 1080×1350 Band Tour Poster Preview Card PNG.
 */
export async function renderBandTourPosterCardBlob(input: BandTourPosterCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const t = BAND_POSTER_THEMES[input.theme] ?? BAND_POSTER_THEMES.risograph;
  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, t.bg1);
  bg.addColorStop(1, t.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Stage spotlight rays
  const spot = ctx.createRadialGradient(w / 2, 340, 40, w / 2, 340, 520);
  spot.addColorStop(0, `${t.accent}44`);
  spot.addColorStop(0.55, `${t.secondary}18`);
  spot.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);

  // Poster double-frame border
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 34);
  ctx.strokeStyle = t.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  roundRectPath(ctx, 64, 64, w - 128, h - 128, 24);
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top tour header pill
  const tourLabel = (input.tourTitle.trim() || "LIVE CLUB TOUR").toUpperCase();
  ctx.font = `900 24px ${family}`;
  const pillW = Math.min(w - 200, ctx.measureText(tourLabel).width + 88);
  roundRectPath(ctx, (w - pillW) / 2, 106, pillW, 56, 28);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.fillStyle = "#0b0b12";
  ctx.fillText(tourLabel, w / 2, 134);

  // Stylized graphic vinyl/amp sunburst emblem
  ctx.save();
  ctx.translate(w / 2, 315);
  for (let r = 104; r >= 44; r -= 20) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = r === 104 ? t.secondary : "rgba(255,255,255,0.22)";
    ctx.lineWidth = r === 104 ? 4 : 2;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fillStyle = t.accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = t.bg1;
  ctx.fill();
  ctx.restore();

  // Headliner Band Name (auto-fit up to 2 lines)
  let nameSize = 98;
  ctx.font = `900 ${nameSize}px ${family}`;
  while (nameSize > 48 && ctx.measureText(input.bandName).width > w - 190 * 1.45) {
    nameSize -= 6;
    ctx.font = `900 ${nameSize}px ${family}`;
  }
  const nameLines = wrapCanvasLines(ctx, input.bandName.toUpperCase(), w - 180, 2);
  ctx.fillStyle = t.ink;
  const startY = nameLines.length === 1 ? 520 : 492;
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * (nameSize * 1.08));
  });

  // Genre + Sound tagline box
  const boxY = 670;
  roundRectPath(ctx, 110, boxY, w - 220, 168, 26);
  ctx.fillStyle = t.paper;
  ctx.fill();
  ctx.strokeStyle = `${t.secondary}66`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = t.secondary;
  ctx.font = `800 24px ${family}`;
  ctx.fillText(`SOUND  ·  ${input.styleLabel.toUpperCase()}`, w / 2, boxY + 46);

  ctx.fillStyle = t.ink;
  ctx.font = `600 28px ${family}`;
  const tagLines = wrapCanvasLines(ctx, input.tagline, w - 280, 2);
  tagLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, boxY + 98 + idx * 38);
  });

  // Tour stops section
  ctx.fillStyle = t.muted;
  ctx.font = `800 22px ${family}`;
  ctx.fillText("FEATURING NIGHTS IN", w / 2, 912);

  const stops = input.cities.slice(0, 6);
  const row1 = stops.slice(0, 3).join("   ·   ");
  const row2 = stops.slice(3, 6).join("   ·   ");
  ctx.fillStyle = t.ink;
  ctx.font = `900 34px ${family}`;
  ctx.fillText(row1.toUpperCase(), w / 2, 968);
  if (row2) {
    ctx.fillStyle = t.secondary;
    ctx.font = `800 30px ${family}`;
    ctx.fillText(row2.toUpperCase(), w / 2, 1020);
  }

  // Perforated concert stub divider
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(96, 1110);
  ctx.lineTo(w - 96, 1110);
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Stub footer (zero prices, zero fake metrics, zero watermark)
  ctx.fillStyle = t.ink;
  ctx.font = `800 25px ${family}`;
  ctx.fillText("ALL AGES  ·  DOORS OPEN AT DUSK  ·  LIVE ON STAGE", w / 2, 1178);
  ctx.fillStyle = t.muted;
  ctx.font = `700 20px ${family}`;
  ctx.fillText("OFFICIAL TOUR POSTER CONCEPT  ·  SPECIAL EDITION", w / 2, 1222);

  return canvasToPngBlob(canvas);
}

export interface RandomAlbumCardInput {
  album: {
    title: string;
    artist: string;
    year: number;
    decade: string;
    genre: string;
    highlight: string;
    accent: string;
    badge: string;
  };
  extras?: readonly { title: string; artist: string; year: number }[];
  listenedCount: number;
  totalCatalog: number;
  isListened: boolean;
}

/**
 * Watermark-free 1080×1350 Vinyl Sleeve Album Discovery Card PNG.
 */
export async function renderRandomAlbumCardBlob(input: RandomAlbumCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const accent = input.album.accent || "#00e5ff";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0d17");
  bg.addColorStop(0.5, "#14182b");
  bg.addColorStop(1, "#090b12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.56, 400, 30, w * 0.56, 400, 440);
  glow.addColorStop(0, `${accent}44`);
  glow.addColorStop(1, "rgba(9,11,18,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 42, 42, w - 84, h - 84, 40);
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = `800 24px ${family}`;
  ctx.fillText(`VINYL CRATE PICK  ·  ${input.album.decade.toUpperCase()}  ·  33⅓ RPM`, w / 2, 102);

  // Peeking 12" vinyl disc on right of sleeve
  const discCx = 682;
  const discCy = 392;
  const discR = 205;
  ctx.save();
  ctx.beginPath();
  ctx.arc(discCx, discCy, discR, 0, Math.PI * 2);
  ctx.fillStyle = "#111217";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let r = 186; r >= 88; r -= 16) {
    ctx.beginPath();
    ctx.arc(discCx, discCy, r, 0, Math.PI * 2);
    ctx.strokeStyle = r % 32 === 0 ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(discCx, discCy, 66, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(discCx, discCy, 14, 0, Math.PI * 2);
  ctx.fillStyle = "#0b0d17";
  ctx.fill();
  ctx.restore();

  // Square vinyl sleeve jacket
  const sleeveX = 166;
  const sleeveY = 174;
  const sleeveSize = 436;
  ctx.save();
  roundRectPath(ctx, sleeveX, sleeveY, sleeveSize, sleeveSize, 24);
  const sleeveGrad = ctx.createLinearGradient(sleeveX, sleeveY, sleeveX + sleeveSize, sleeveY + sleeveSize);
  sleeveGrad.addColorStop(0, "#1c2238");
  sleeveGrad.addColorStop(1, "#0f1322");
  ctx.fillStyle = sleeveGrad;
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Spine crease + top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(sleeveX + 24, sleeveY + 28, 120, 10);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(sleeveX + 18, sleeveY + 18, 3, sleeveSize - 36);

  // Sleeve typography
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.album.badge.toUpperCase(), sleeveX + 34, sleeveY + 82);

  let titleSize = 46;
  ctx.font = `900 ${titleSize}px ${family}`;
  const sleeveTitleLines = wrapCanvasLines(ctx, input.album.title, sleeveSize - 68, 3);
  if (sleeveTitleLines.length === 3) {
    titleSize = 38;
    ctx.font = `900 ${titleSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  sleeveTitleLines.forEach((line, idx) => {
    ctx.fillText(line, sleeveX + 34, sleeveY + 158 + idx * (titleSize + 10));
  });

  ctx.fillStyle = accent;
  ctx.font = `800 28px ${family}`;
  const artistLines = wrapCanvasLines(ctx, input.album.artist, sleeveSize - 68, 2);
  artistLines.forEach((line, idx) => {
    ctx.fillText(line, sleeveX + 34, sleeveY + sleeveSize - 92 + idx * 34);
  });

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 22px ${family}`;
  ctx.fillText(`${input.album.year}  ·  ${input.album.genre.toUpperCase()}`, sleeveX + 34, sleeveY + sleeveSize - 28);
  ctx.restore();

  // Liner notes highlight card
  const notesY = 664;
  roundRectPath(ctx, 88, notesY, w - 176, 250, 28);
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isListened ? "LINER NOTES  ·  LISTENED ✓" : "LINER NOTES  ·  NOW SPINNING", 126, notesY + 46);

  ctx.fillStyle = "#f1f5f9";
  ctx.font = `600 30px ${family}`;
  const highlightLines = wrapCanvasLines(ctx, input.album.highlight, w - 252, 4);
  highlightLines.forEach((line, idx) => {
    ctx.fillText(line, 126, notesY + 104 + idx * 40);
  });

  // Optional 3-album crate extras
  const extras = (input.extras ?? []).slice(0, 2);
  if (extras.length > 0) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `800 21px ${family}`;
    ctx.fillText("ALSO IN THIS 3-ALBUM CRATE", w / 2, 964);
    extras.forEach((ex, idx) => {
      const y = 996 + idx * 78;
      roundRectPath(ctx, 88, y, w - 176, 62, 18);
      ctx.fillStyle = "rgba(255,255,255,0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 24px ${family}`;
      ctx.fillText(`${ex.title} — ${ex.artist} (${ex.year})`, w / 2, y + 31);
    });
  }

  // Zero-watermark listening challenge footer badge
  roundRectPath(ctx, 110, h - 146, w - 220, 70, 35);
  ctx.fillStyle = `${accent}22`;
  ctx.fill();
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 24px ${family}`;
  ctx.fillText(`LISTENING CHALLENGE  ·  ${input.listenedCount} / ${input.totalCatalog} LISTENED`, w / 2, h - 111);

  return canvasToPngBlob(canvas);
}

export interface My9SongsCardInput {
  title: string;
  byline?: string;
  light: boolean;
  captions: boolean;
  slots: readonly ({ title: string; subtitle?: string; image: string } | null)[];
}

function loadCorsImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Watermark-free 1080×1350 My 9 Songs Vinyl-Framed 3×3 Grid Share Card PNG.
 */
export async function renderMy9SongsCardBlob(input: My9SongsCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const light = input.light;
  const ink = light ? "#141824" : "#f8fafc";
  const muted = light ? "#475569" : "#cbd5e1";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (light) {
    bg.addColorStop(0, "#f8f4ea");
    bg.addColorStop(1, "#ede6d6");
  } else {
    bg.addColorStop(0, "#0b0d17");
    bg.addColorStop(0.55, "#131729");
    bg.addColorStop(1, "#090b12");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 36, 36, w - 72, h - 72, 36);
  ctx.strokeStyle = light ? "rgba(20,24,36,0.16)" : "rgba(0,229,255,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = light ? "#0e7490" : "#00e5ff";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("VINYL SLEEVE EDITION  ·  3×3 TRACKLIST", w / 2, 92);

  ctx.fillStyle = ink;
  ctx.font = `900 58px ${family}`;
  const headerTitle = input.title.trim() || "My 9 Songs";
  ctx.fillText(wrapCanvasLines(ctx, headerTitle, w - 160, 1)[0] ?? headerTitle, w / 2, 152);

  if (input.byline?.trim()) {
    ctx.fillStyle = muted;
    ctx.font = `600 26px ${family}`;
    ctx.fillText(wrapCanvasLines(ctx, input.byline.trim(), w - 180, 1)[0] ?? "", w / 2, 202);
  }

  const images = await Promise.all(
    input.slots.slice(0, 9).map((s) => (s?.image ? loadCorsImage(s.image) : Promise.resolve(null))),
  );

  const tileW = 264;
  const tileH = 264;
  const gapX = 56;
  const gapY = input.captions ? 68 : 30;
  const startX = Math.round((w - (tileW * 3 + gapX * 2)) / 2) - 10;
  const startY = input.byline?.trim() ? 242 : 226;

  const vinylColors = ["#ff2d78", "#00e5ff", "#ffe234", "#b14eff", "#00ff88", "#ff6b35", "#38bdf8", "#f472b6", "#facc15"];

  for (let i = 0; i < 9; i++) {
    const slot = input.slots[i];
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = startX + col * (tileW + gapX);
    const y = startY + row * (tileH + gapY);

    // Peeking grooved vinyl disc behind filled sleeves
    if (slot) {
      const discCx = x + tileW - 18;
      const discCy = y + tileH / 2;
      const discR = tileH * 0.44;
      ctx.save();
      ctx.beginPath();
      ctx.arc(discCx, discCy, discR, 0, Math.PI * 2);
      ctx.fillStyle = "#11131a";
      ctx.fill();
      ctx.strokeStyle = light ? "rgba(20,24,36,0.22)" : "rgba(255,255,255,0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(discCx, discCy, discR * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = vinylColors[i % vinylColors.length];
      ctx.fill();
      ctx.restore();
    }

    // Sleeve frame
    ctx.save();
    roundRectPath(ctx, x, y, tileW, tileH, 16);
    ctx.fillStyle = light ? "#e3dccb" : "#1a1f33";
    ctx.fill();
    ctx.clip();

    const img = images[i];
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      const scale = Math.max(tileW / img.naturalWidth, tileH / img.naturalHeight);
      const sw = tileW / scale;
      const sh = tileH / scale;
      const sx = (img.naturalWidth - sw) / 2;
      const sy = (img.naturalHeight - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh, x, y, tileW, tileH);
    } else if (slot) {
      // Crisp vector vinyl fallback if remote cover failed CORS
      ctx.fillStyle = "#161b2e";
      ctx.fillRect(x, y, tileW, tileH);
      ctx.beginPath();
      ctx.arc(x + tileW / 2, y + tileH / 2, 74, 0, Math.PI * 2);
      ctx.fillStyle = "#0b0d14";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + tileW / 2, y + tileH / 2, 26, 0, Math.PI * 2);
      ctx.fillStyle = vinylColors[i % vinylColors.length];
      ctx.fill();
    } else {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = muted;
      ctx.font = `800 44px ${family}`;
      ctx.fillText(String(i + 1), x + tileW / 2, y + tileH / 2);
    }
    ctx.restore();

    roundRectPath(ctx, x, y, tileW, tileH, 16);
    ctx.strokeStyle = light ? "rgba(20,24,36,0.18)" : "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (input.captions && slot) {
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = ink;
      ctx.font = `700 21px ${family}`;
      const tLine = wrapCanvasLines(ctx, slot.title, tileW + 20, 1)[0] ?? slot.title;
      ctx.fillText(tLine, x + tileW / 2, y + tileH + 27);
      if (slot.subtitle) {
        ctx.fillStyle = muted;
        ctx.font = `500 17px ${family}`;
        const sLine = wrapCanvasLines(ctx, slot.subtitle, tileW + 20, 1)[0] ?? slot.subtitle;
        ctx.fillText(sLine, x + tileW / 2, y + tileH + 49);
      }
    }
  }

  // Zero-watermark footer pill
  const filledCount = input.slots.filter(Boolean).length;
  roundRectPath(ctx, 136, h - 122, w - 272, 58, 29);
  ctx.fillStyle = light ? "rgba(20,24,36,0.08)" : "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = light ? "rgba(20,24,36,0.18)" : "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = `800 21px ${family}`;
  ctx.fillText(`${filledCount} / 9 TRACKS  ·  45 RPM VINYL COLLECTION`, w / 2, h - 93);

  return canvasToPngBlob(canvas);
}

// ═════════════════════════════════════════════════════════════════════════════
// Pool A High-Impression Retention Upgrade (Item #2595)
// 100% Zero-Watermark 1080x1350 Vertical PNG Cards for:
//   1. /nickname-generator
//   2. /german-name-generator
//   3. /random-word-generator
//   4. /random-person-generator
// ═════════════════════════════════════════════════════════════════════════════

export interface NicknameCardEntry {
  nickname: string;
  style: string;
  vibe: string;
  note?: string;
}

export interface NicknameShareCardInput {
  entries: readonly NicknameCardEntry[];
  baseName?: string;
  isShortlist?: boolean;
  styleLabel?: string;
  rollNumber?: number;
}

const NICKNAME_STYLE_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  Cute: { bg: "rgba(244,114,182,0.18)", border: "#f472b6", text: "#fbcfe8" },
  Funny: { bg: "rgba(251,191,36,0.18)", border: "#fbbf24", text: "#fef08a" },
  Gaming: { bg: "rgba(167,139,250,0.18)", border: "#a78bfa", text: "#ddd6fe" },
  Cool: { bg: "rgba(56,189,248,0.18)", border: "#38bdf8", text: "#bae6fd" },
  "Best Friend": { bg: "rgba(52,211,153,0.18)", border: "#34d399", text: "#a7f3d0" },
};

export async function renderNicknameCardBlob(input: NicknameShareCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.entries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090a18");
  bg.addColorStop(0.5, "#171133");
  bg.addColorStop(1, "#0b1326");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.78, 220, 20, w * 0.78, 220, 480);
  glow.addColorStop(0, "rgba(0,229,255,0.24)");
  glow.addColorStop(0.55, "rgba(255,45,120,0.14)");
  glow.addColorStop(1, "rgba(9,10,24,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 26px ${family}`;
  const eyebrow = input.isShortlist
    ? "SAVED NICKNAME SHORTLIST"
    : input.baseName
      ? `CUSTOM NICKNAMES FOR ${input.baseName.toUpperCase()}`
      : `NICKNAME FORGE  ·  ROLL #${Math.max(1, input.rollNumber ?? 1)}`;
  ctx.fillText(eyebrow, w / 2, 118);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 62px ${family}`;
  const titleText = input.baseName ? `${input.baseName}'s Top Picks` : "Top Nickname Picks";
  ctx.fillText(wrapCanvasLines(ctx, titleText, w - 180, 1)[0] ?? titleText, w / 2, 194);

  const shown = input.entries.slice(0, 5);
  const rowGap = 20;
  const rowH = shown.length <= 4 ? 196 : 162;
  let y = 266;

  for (const item of shown) {
    const palette = NICKNAME_STYLE_COLORS[item.style] ?? NICKNAME_STYLE_COLORS.Cool;
    roundRectPath(ctx, 84, y, w - 168, rowH, 28);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent bar left
    roundRectPath(ctx, 84, y, 14, rowH, 10);
    ctx.fillStyle = palette.border;
    ctx.fill();

    // Style pill right
    ctx.font = `800 22px ${family}`;
    const pillW = Math.min(220, ctx.measureText(item.style).width + 36);
    roundRectPath(ctx, w - 110 - pillW, y + 26, pillW, 40, 20);
    ctx.fillStyle = palette.bg;
    ctx.fill();
    ctx.strokeStyle = palette.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = palette.text;
    ctx.fillText(item.style, w - 110 - pillW / 2, y + 47);

    // Nickname headline
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${item.nickname.length > 20 ? 38 : 44}px ${family}`;
    const nickLine = wrapCanvasLines(ctx, item.nickname, w - 260 - pillW, 1)[0] ?? item.nickname;
    ctx.fillText(nickLine, 124, y + 54);

    // Vibe + note
    ctx.fillStyle = "#00e5ff";
    ctx.font = `700 24px ${family}`;
    const subLine = item.note ? `${item.vibe}  ·  ${item.note}` : item.vibe;
    const wrapped = wrapCanvasLines(ctx, subLine, w - 240, shown.length <= 4 ? 2 : 1);
    wrapped.forEach((line, idx) => {
      ctx.fillStyle = idx === 0 ? "#cbd5e1" : "#94a3b8";
      ctx.fillText(line, 124, y + 108 + idx * 34);
    });

    y += rowH + rowGap;
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 22px ${family}`;
  const footerLabel = `${input.entries.length} ${input.entries.length === 1 ? "NICKNAME" : "NICKNAMES"}  ·  ${(input.styleLabel ?? "ALL STYLES").toUpperCase()}`;
  ctx.fillText(footerLabel, w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

export interface StudioListCardInput {
  entries: readonly { title: string; subtitle?: string; detail?: string }[];
  isShortlist?: boolean;
  filterLabel?: string;
  rollNumber?: number;
}

export async function renderGermanNameCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.entries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1120");
  bg.addColorStop(0.5, "#151e34");
  bg.addColorStop(1, "#0d1322");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm Prussian gold & crimson ambient accent
  const glow = ctx.createRadialGradient(w * 0.5, 220, 20, w * 0.5, 220, 460);
  glow.addColorStop(0, "rgba(250,204,21,0.22)");
  glow.addColorStop(0.6, "rgba(244,63,94,0.10)");
  glow.addColorStop(1, "rgba(11,17,32,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Subtle heraldic gold frame + tricolor top stripe
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 42);
  ctx.strokeStyle = "rgba(250,204,21,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.fillRect(280, 74, 174, 10);
  ctx.fillStyle = "#e11d48";
  ctx.fillRect(454, 74, 174, 10);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(628, 74, 174, 10);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#facc15";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    input.isShortlist ? "GERMAN NAME SHORTLIST" : `GERMAN ERA NAME STUDIO  ·  ROLL #${Math.max(1, input.rollNumber ?? 1)}`,
    w / 2,
    132,
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 58px ${family}`;
  ctx.fillText(input.filterLabel ? input.filterLabel : "Authentic German Names", w / 2, 204);

  const shown = input.entries.slice(0, 5);
  const rowGap = 20;
  const rowH = shown.length <= 4 ? 192 : 160;
  let y = 274;

  for (const item of shown) {
    roundRectPath(ctx, 84, y, w - 168, rowH, 26);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = "rgba(250,204,21,0.24)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 42px ${family}`;
    const nameLine = wrapCanvasLines(ctx, item.title, w - 240, 1)[0] ?? item.title;
    ctx.fillText(nameLine, 122, y + 52);

    if (item.subtitle) {
      ctx.fillStyle = "#fde047";
      ctx.font = `700 24px ${family}`;
      const sub = wrapCanvasLines(ctx, item.subtitle, w - 240, 1)[0] ?? item.subtitle;
      ctx.fillText(sub, 122, y + 96);
    }
    if (item.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 23px ${family}`;
      const det = wrapCanvasLines(ctx, item.detail, w - 240, 1)[0] ?? item.detail;
      ctx.fillText(det, 122, y + 134);
    }
    y += rowH + rowGap;
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 140, h - 130, w - 280, 62, 31);
  ctx.fillStyle = "rgba(250,204,21,0.10)";
  ctx.fill();
  ctx.strokeStyle = "rgba(250,204,21,0.36)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#fef08a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(`${input.entries.length} AUTHENTIC GERMAN NAMES  ·  WITH MEANINGS`, w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

export async function renderRandomPersonCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.entries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090e1c");
  bg.addColorStop(0.5, "#111c33");
  bg.addColorStop(1, "#0a1020");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.2, 220, 20, w * 0.2, 220, 500);
  glow.addColorStop(0, "rgba(0,229,255,0.22)");
  glow.addColorStop(0.6, "rgba(177,78,255,0.12)");
  glow.addColorStop(1, "rgba(9,14,28,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 42);
  ctx.strokeStyle = "rgba(0,229,255,0.36)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    input.isShortlist
      ? "CHARACTER CAST SHORTLIST"
      : `CHARACTER DOSSIER  ·  FILE #${Math.max(1, input.rollNumber ?? 1)}`,
    w / 2,
    118,
  );

  if (input.entries.length === 1 || !input.isShortlist) {
    // Spotlight primary character dossier + compact roster hint if >1
    const lead = input.entries[0];
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${lead.title.length > 22 ? 56 : 66}px ${family}`;
    ctx.fillText(wrapCanvasLines(ctx, lead.title, w - 180, 1)[0] ?? lead.title, w / 2, 200);

    if (lead.subtitle) {
      ctx.fillStyle = "#ffe234";
      ctx.font = `700 30px ${family}`;
      const subLines = wrapCanvasLines(ctx, lead.subtitle, w - 190, 2);
      subLines.forEach((line, idx) => ctx.fillText(line, w / 2, 274 + idx * 40));
    }

    // Parse detail lines (Look / Goal / Secret / Habit)
    const detailLines = (lead.detail ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
    const accents = ["#00e5ff", "#34d399", "#ff2d78", "#fbbf24"];
    let y = 376;
    const cardH = 166;
    for (let i = 0; i < Math.min(detailLines.length, 4); i++) {
      const raw = detailLines[i];
      const colonIdx = raw.indexOf(":");
      const label = colonIdx > 0 ? raw.slice(0, colonIdx).toUpperCase() : "DETAIL";
      const body = colonIdx > 0 ? raw.slice(colonIdx + 1).trim() : raw;
      const accent = accents[i % accents.length];

      roundRectPath(ctx, 84, y, w - 168, cardH, 26);
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      ctx.fill();
      ctx.strokeStyle = `${accent}55`;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      roundRectPath(ctx, 84, y, 14, cardH, 10);
      ctx.fillStyle = accent;
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = accent;
      ctx.font = `900 24px ${family}`;
      ctx.fillText(label, 122, y + 40);

      ctx.fillStyle = "#eef2ff";
      ctx.font = `600 31px ${family}`;
      const wrapped = wrapCanvasLines(ctx, body, w - 250, 2);
      wrapped.forEach((line, lIdx) => ctx.fillText(line, 122, y + 86 + lIdx * 40));

      y += cardH + 22;
    }
  } else {
    // Shortlist cast roster (up to 4 characters)
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 56px ${family}`;
    ctx.fillText(`Saved Cast (${input.entries.length})`, w / 2, 194);

    const shown = input.entries.slice(0, 4);
    let y = 266;
    const rowH = 216;
    for (const item of shown) {
      roundRectPath(ctx, 84, y, w - 168, rowH, 26);
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      ctx.fill();
      ctx.strokeStyle = "rgba(0,229,255,0.28)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 40px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, item.title, w - 240, 1)[0] ?? item.title, 122, y + 48);

      if (item.subtitle) {
        ctx.fillStyle = "#ffe234";
        ctx.font = `700 25px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, item.subtitle, w - 240, 1)[0] ?? item.subtitle, 122, y + 94);
      }
      if (item.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `600 23px ${family}`;
        const lines = wrapCanvasLines(ctx, item.detail.replace(/\n+/g, " · "), w - 240, 2);
        lines.forEach((line, lIdx) => ctx.fillText(line, 122, y + 138 + lIdx * 32));
      }
      y += rowH + 22;
    }
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 22px ${family}`;
  const footer = input.filterLabel
    ? `${input.entries.length} PROFILE${input.entries.length === 1 ? "" : "S"}  ·  ${input.filterLabel.toUpperCase()}`
    : `${input.entries.length} CHARACTER PROFILE${input.entries.length === 1 ? "" : "S"}  ·  DOSSIER CARD`;
  ctx.fillText(footer, w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

export interface WordDeckCardEntry {
  word: string;
  subtitle?: string;
}

export interface WordDeckCardInput {
  words: readonly WordDeckCardEntry[];
  modeLabel?: string;
  isShortlist?: boolean;
  rollNumber?: number;
}

export async function renderRandomWordCardBlob(input: WordDeckCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.words.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090a18");
  bg.addColorStop(0.5, "#151234");
  bg.addColorStop(1, "#0a1426");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, 250, 20, w * 0.5, 250, 520);
  glow.addColorStop(0, "rgba(255,226,52,0.18)");
  glow.addColorStop(0.55, "rgba(0,229,255,0.12)");
  glow.addColorStop(1, "rgba(9,10,24,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 44);
  ctx.strokeStyle = "rgba(255,226,52,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 26px ${family}`;
  ctx.fillText(
    input.isShortlist
      ? "PINNED WORD DECK"
      : `WORD DECK STUDIO  ·  DRAW #${Math.max(1, input.rollNumber ?? 1)}`,
    w / 2,
    118,
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 60px ${family}`;
  ctx.fillText(input.modeLabel ? input.modeLabel : "Random Word Deck", w / 2, 194);

  const shown = input.words.slice(0, 10);
  const tileAccents = ["#00e5ff", "#ff2d78", "#ffe234", "#34d399", "#b14eff", "#ff6b35"];

  if (shown.length <= 4) {
    // Big bold single-column tiles for 1-4 words (great for 3-word stories / Pictionary!)
    const rowH = shown.length <= 3 ? 258 : 202;
    const gap = 24;
    let y = 278;
    shown.forEach((item, idx) => {
      const accent = tileAccents[idx % tileAccents.length];
      roundRectPath(ctx, 92, y, w - 184, rowH, 32);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fill();
      ctx.strokeStyle = `${accent}80`;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = `800 24px ${family}`;
      ctx.fillText(`WORD #${idx + 1}`, w / 2, y + 52);

      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${item.word.length > 12 ? 62 : 76}px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, item.word, w - 260, 1)[0] ?? item.word, w / 2, y + rowH * 0.54);

      if (item.subtitle) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `700 26px ${family}`;
        ctx.fillText(item.subtitle, w / 2, y + rowH - 42);
      }
      y += rowH + gap;
    });
  } else {
    // 2-column crisp arcade tile grid for 5-10 words
    const cols = 2;
    const gapX = 24;
    const gapY = 22;
    const tileW = (w - 168 - gapX) / cols;
    const rows = Math.ceil(shown.length / cols);
    const tileH = Math.min(184, Math.floor((860 - gapY * (rows - 1)) / rows));
    const startY = 278;

    shown.forEach((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = 84 + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const accent = tileAccents[idx % tileAccents.length];

      roundRectPath(ctx, x, y, tileW, tileH, 26);
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fill();
      ctx.strokeStyle = `${accent}70`;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${item.word.length > 11 ? 38 : 46}px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, item.word, tileW - 44, 1)[0] ?? item.word, x + tileW / 2, y + tileH * 0.44);

      if (item.subtitle) {
        ctx.fillStyle = accent;
        ctx.font = `700 22px ${family}`;
        ctx.fillText(item.subtitle, x + tileW / 2, y + tileH * 0.76);
      }
    });
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,226,52,0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 22px ${family}`;
  const extra = input.words.length > shown.length ? ` (+${input.words.length - shown.length} MORE)` : "";
  ctx.fillText(`${input.words.length} WORD${input.words.length === 1 ? "" : "S"}${extra}  ·  WORD DECK CARD`, w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

// ═════════════════════════════════════════════════════════════════════════════
// Batch 8 Uncooled High-Impression Upgrade
// 100% Zero-Watermark 1080x1350 Vertical PNG Cards for:
//   1. /city-name-generator
//   2. /creepy-text-generator
//   3. /acronym-generator
//   4. /random-place-generator
//   5. /japanese-name-converter
// ═════════════════════════════════════════════════════════════════════════════

export interface CityNameCardEntry {
  title: string;
  subtitle?: string;
  detail?: string;
  locked?: boolean;
  saved?: boolean;
}

export interface CityNameCardInput {
  entries: readonly CityNameCardEntry[];
  isShortlist?: boolean;
  filterLabel?: string;
  rollNumber?: number;
}

/**
 * Watermark-free 1080x1350 Worldbuilding City Atlas Card PNG.
 */
export async function renderCityNameCardBlob(input: CityNameCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.entries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  // Midnight cartographer backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#080d1a");
  bg.addColorStop(0.5, "#111b33");
  bg.addColorStop(1, "#090e1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm compass gold glow + arcane cyan mist
  const glow1 = ctx.createRadialGradient(w * 0.82, 200, 20, w * 0.82, 200, 440);
  glow1.addColorStop(0, "rgba(242,211,136,0.22)");
  glow1.addColorStop(1, "rgba(8,13,26,0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, w, h);

  const glow2 = ctx.createRadialGradient(w * 0.16, 1080, 20, w * 0.16, 1080, 420);
  glow2.addColorStop(0, "rgba(0,229,255,0.16)");
  glow2.addColorStop(1, "rgba(8,13,26,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, w, h);

  // Subtle cartography latitude/longitude hairlines
  ctx.save();
  ctx.strokeStyle = "rgba(242,211,136,0.06)";
  ctx.lineWidth = 1.5;
  for (let x = 140; x < w; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 56);
    ctx.lineTo(x, h - 56);
    ctx.stroke();
  }
  for (let y = 160; y < h; y += 160) {
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(w - 56, y);
    ctx.stroke();
  }
  ctx.restore();

  // Gilded double border
  roundRectPath(ctx, 42, 42, w - 84, h - 84, 42);
  ctx.strokeStyle = "rgba(242,211,136,0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRectPath(ctx, 60, 60, w - 120, h - 120, 32);
  ctx.strokeStyle = "rgba(0,229,255,0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Compass rose emblem top-right
  ctx.save();
  ctx.translate(w - 134, 146);
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(242,211,136,0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 34);
  ctx.lineTo(-9, 0);
  ctx.closePath();
  ctx.fillStyle = "#f2d388";
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(0, 9);
  ctx.lineTo(34, 0);
  ctx.lineTo(0, -9);
  ctx.closePath();
  ctx.fillStyle = "rgba(0,229,255,0.75)";
  ctx.fill();
  ctx.restore();

  // Eyebrow header
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f2d388";
  ctx.font = `800 24px ${family}`;
  ctx.fillText(
    input.isShortlist
      ? "WORLDBUILDING ATLAS  ·  SAVED CITIES"
      : `WORLDBUILDING ATLAS  ·  CHARTER #${Math.max(1, input.rollNumber ?? 1)}`,
    92,
    120,
  );
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 22px ${family}`;
  ctx.fillText(input.filterLabel ? input.filterLabel.toUpperCase() : "SETTLEMENT & STORY HOOK CARD", 92, 158);

  // Featured Lead City Charter Card
  const lead = input.entries[0];
  const heroY = 210;
  const heroH = input.entries.length === 1 ? 820 : 374;
  roundRectPath(ctx, 84, heroY, w - 168, heroH, 32);
  const heroGrad = ctx.createLinearGradient(84, heroY, w - 84, heroY + heroH);
  heroGrad.addColorStop(0, "rgba(242,211,136,0.12)");
  heroGrad.addColorStop(1, "rgba(0,229,255,0.08)");
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(242,211,136,0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 22px ${family}`;
  const leadBadge = lead.locked ? "🔒 LOCKED CAPITAL PICK" : lead.saved ? "★ FAVORITE SETTLEMENT" : "FEATURED SETTLEMENT";
  ctx.fillText(leadBadge, w / 2, heroY + 54);

  // Hero City Name
  ctx.fillStyle = "#ffffff";
  let titleSize = lead.title.length > 18 ? 60 : 76;
  ctx.font = `900 ${titleSize}px ${serif}`;
  while (ctx.measureText(lead.title).width > w - 240 && titleSize > 38) {
    titleSize -= 4;
    ctx.font = `900 ${titleSize}px ${serif}`;
  }
  ctx.fillText(lead.title, w / 2, heroY + (input.entries.length === 1 ? 210 : 138));

  // Style / Size / Population pill
  if (lead.subtitle) {
    ctx.font = `700 26px ${family}`;
    const pillText = wrapCanvasLines(ctx, lead.subtitle, w - 260, 1)[0] ?? lead.subtitle;
    const pillW = Math.min(w - 230, ctx.measureText(pillText).width + 64);
    const pillY = heroY + (input.entries.length === 1 ? 290 : 196);
    roundRectPath(ctx, (w - pillW) / 2, pillY, pillW, 50, 25);
    ctx.fillStyle = "rgba(15,23,42,0.78)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e0f7ff";
    ctx.fillText(pillText, w / 2, pillY + 25);
  }

  // Story hook
  if (lead.detail) {
    ctx.fillStyle = "#f8ecd0";
    ctx.font = `italic 600 ${input.entries.length === 1 ? 38 : 30}px ${serif}`;
    const hookLines = wrapCanvasLines(ctx, `“${lead.detail}”`, w - 260, input.entries.length === 1 ? 4 : 2);
    const hookStartY = heroY + (input.entries.length === 1 ? 440 : 288);
    hookLines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, hookStartY + idx * (input.entries.length === 1 ? 52 : 38));
    });
  }

  // Additional settlements roster (up to 4)
  const rest = input.entries.slice(1, 5);
  if (rest.length > 0) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#f2d388";
    ctx.font = `800 22px ${family}`;
    ctx.fillText("COMPANION SETTLEMENTS ON THIS MAP", 92, 634);

    const rowGap = 18;
    const rowH = rest.length <= 3 ? 164 : 124;
    let y = 664;
    rest.forEach((item, idx) => {
      roundRectPath(ctx, 84, y, w - 168, rowH, 22);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = item.locked ? "rgba(255,226,52,0.55)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = item.locked ? 2.5 : 1.5;
      ctx.stroke();

      roundRectPath(ctx, 84, y, 12, rowH, 8);
      ctx.fillStyle = item.locked ? "#ffe234" : idx % 2 === 0 ? "#00e5ff" : "#b14eff";
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${rest.length <= 3 ? 36 : 32}px ${serif}`;
      ctx.fillText(wrapCanvasLines(ctx, item.title, w - 340, 1)[0] ?? item.title, 118, y + (rest.length <= 3 ? 44 : 36));

      ctx.textAlign = "right";
      ctx.fillStyle = item.locked ? "#ffe234" : item.saved ? "#f2d388" : "#94a3b8";
      ctx.font = `800 20px ${family}`;
      ctx.fillText(item.locked ? "🔒 LOCKED" : item.saved ? "★ SAVED" : `#0${idx + 2}`, w - 112, y + 38);

      ctx.textAlign = "left";
      if (item.subtitle) {
        ctx.fillStyle = "#00e5ff";
        ctx.font = `700 21px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, item.subtitle, w - 240, 1)[0] ?? item.subtitle, 118, y + (rest.length <= 3 ? 86 : 70));
      }
      if (item.detail) {
        ctx.fillStyle = "#cbd5e1";
        ctx.font = `500 20px ${family}`;
        ctx.fillText(wrapCanvasLines(ctx, item.detail, w - 240, 1)[0] ?? item.detail, 118, y + (rest.length <= 3 ? 126 : 102));
      }
      y += rowH + rowGap;
    });
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(242,211,136,0.10)";
  ctx.fill();
  ctx.strokeStyle = "rgba(242,211,136,0.38)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#f8ecd0";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(
    `${input.entries.length} ${input.entries.length === 1 ? "SETTLEMENT" : "SETTLEMENTS"}  ·  WORLDBUILDING MAP CARD`,
    w / 2,
    h - 99,
  );

  return canvasToPngBlob(canvas);
}

export interface CreepyTextCardInput {
  styledText: string;
  plainText: string;
  styleLabel: string;
  tierLabel: string;
  strength: number;
  favoriteCount: number;
  rollCount: number;
}

/**
 * Watermark-free 1080x1350 Dark Haunted Glitch Art Poster PNG Card.
 */
export async function renderCreepyTextCardBlob(input: CreepyTextCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

  // Obsidian haunted CRT backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#05030a");
  bg.addColorStop(0.48, "#16071d");
  bg.addColorStop(1, "#050912");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // CRT scanlines + horizontal glitch bars
  ctx.fillStyle = "rgba(255, 255, 255, 0.028)";
  for (let y = 52; y < h - 52; y += 10) {
    ctx.fillRect(46, y, w - 92, 2);
  }
  const slices = [
    { x: 90, y: 244, sw: 310, sh: 6, color: "rgba(255,45,120,0.45)" },
    { x: 640, y: 266, sw: 290, sh: 4, color: "rgba(0,229,255,0.4)" },
    { x: 140, y: 848, sw: 420, sh: 5, color: "rgba(0,229,255,0.35)" },
    { x: 580, y: 866, sw: 320, sh: 6, color: "rgba(255,45,120,0.4)" },
  ];
  for (const s of slices) {
    ctx.fillStyle = s.color;
    ctx.fillRect(s.x, s.y, s.sw, s.sh);
  }

  // Eerie crimson + spectral cyan fog glow
  const glow = ctx.createRadialGradient(w / 2, 540, 24, w / 2, 540, 480);
  glow.addColorStop(0, "rgba(255, 45, 120, 0.28)");
  glow.addColorStop(0.55, "rgba(177, 78, 255, 0.14)");
  glow.addColorStop(1, "rgba(5, 3, 10, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Outer haunted frame
  roundRectPath(ctx, 42, 42, w - 84, h - 84, 40);
  ctx.strokeStyle = "rgba(255, 45, 120, 0.48)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ff4d94";
  ctx.font = `800 24px ${mono}`;
  ctx.fillText(`HAUNTED SIGNAL  ·  ${input.tierLabel.toUpperCase()} (${input.strength}/10)`, w / 2, 114);

  // Style badge pill
  const styleTag = input.styleLabel.toUpperCase();
  ctx.font = `800 24px ${family}`;
  const pillW = Math.min(w - 200, ctx.measureText(styleTag).width + 80);
  roundRectPath(ctx, (w - pillW) / 2, 156, pillW, 54, 27);
  ctx.fillStyle = "rgba(0, 229, 255, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e0fbff";
  ctx.fillText(styleTag, w / 2, 183);

  // Main glitch art stage frame
  roundRectPath(ctx, 84, 286, w - 168, 536, 30);
  ctx.fillStyle = "rgba(8, 5, 18, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const rawDisplay = (input.styledText || input.plainText || "something is watching").slice(0, 180);
  let fontSize = rawDisplay.length > 48 ? 44 : 62;
  ctx.font = `800 ${fontSize}px ${family}`;
  let lines = wrapCanvasLines(ctx, rawDisplay, w - 240, 4);
  while (lines.length > 3 && fontSize > 34) {
    fontSize -= 4;
    ctx.font = `800 ${fontSize}px ${family}`;
    lines = wrapCanvasLines(ctx, rawDisplay, w - 240, 4);
  }
  const lh = Math.round(fontSize * 1.46);
  const startY = 554 - ((lines.length - 1) * lh) / 2;

  // RGB chromatic glitch echo
  ctx.fillStyle = "rgba(0, 229, 255, 0.5)";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2 - 4, startY + idx * lh));
  ctx.fillStyle = "rgba(255, 45, 120, 0.5)";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2 + 4, startY + idx * lh));
  ctx.fillStyle = "#ffffff";
  lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * lh));

  // Creepiness intensity bar (10 segments)
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 22px ${mono}`;
  ctx.fillText("CREEPINESS DRIP LEVEL", w / 2, 904);

  const barCount = 10;
  const barW = 62;
  const barGap = 14;
  const totalBarW = barCount * barW + (barCount - 1) * barGap;
  const barStartX = (w - totalBarW) / 2;
  for (let i = 0; i < barCount; i++) {
    const active = i < input.strength;
    roundRectPath(ctx, barStartX + i * (barW + barGap), 934, barW, 28, 8);
    ctx.fillStyle = active ? (i >= 7 ? "#ff2d78" : i >= 4 ? "#b14eff" : "#00e5ff") : "rgba(255, 255, 255, 0.1)";
    ctx.fill();
  }

  // Plain source phrase whisper
  if (input.plainText) {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 26px ${family}`;
    const caption = wrapCanvasLines(ctx, `“${input.plainText.slice(0, 90)}”`, w - 200, 2);
    caption.forEach((line, idx) => ctx.fillText(line, w / 2, 1020 + idx * 36));
  }

  // Zero-watermark footer badge
  roundRectPath(ctx, 118, h - 166, w - 236, 72, 36);
  ctx.fillStyle = "rgba(255, 45, 120, 0.15)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 45, 120, 0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 23px ${mono}`;
  const favBit = input.favoriteCount > 0 ? `  ·  ★ ${input.favoriteCount} SAVED` : "";
  ctx.fillText(`DARK GLITCH ART POSTER  ·  TAKE #${Math.max(1, input.rollCount)}${favBit}`, w / 2, h - 130);

  return canvasToPngBlob(canvas);
}

export interface AcronymPosterWord {
  letter: string;
  word: string;
  pinned?: boolean;
}

export interface AcronymPosterCardInput {
  acronym: string;
  words: readonly AcronymPosterWord[];
  mode: "acronym" | "backronym";
  themeLabel?: string;
  rollCount?: number;
}

/**
 * Watermark-free 1080x1350 Acronym / Backronym Quote Poster PNG Card.
 */
export async function renderAcronymPosterCardBlob(input: AcronymPosterCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.words.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";

  // Vibrant poster gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0a0a1a");
  bg.addColorStop(0.5, "#171236");
  bg.addColorStop(1, "#0b1428");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.25, 220, 20, w * 0.25, 220, 500);
  glow.addColorStop(0, "rgba(0,229,255,0.22)");
  glow.addColorStop(0.55, "rgba(255,45,120,0.14)");
  glow.addColorStop(1, "rgba(10,10,26,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 44, 44, w - 88, h - 88, 42);
  ctx.strokeStyle = "rgba(0,229,255,0.38)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Header eyebrow + Giant Acronym Hero
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 24px ${family}`;
  const eyebrow =
    input.mode === "backronym"
      ? `${(input.themeLabel ?? "BACKRONYM").toUpperCase()} POSTER  ·  BUILD #${Math.max(1, input.rollCount ?? 1)}`
      : "ACRONYM QUOTE POSTER";
  ctx.fillText(eyebrow, w / 2, 114);

  const acroDisplay = input.acronym.toUpperCase();
  let acroSize = acroDisplay.length > 8 ? 72 : acroDisplay.length > 5 ? 92 : 118;
  ctx.font = `900 ${acroSize}px ${family}`;
  while (ctx.measureText(acroDisplay).width > w - 180 && acroSize > 48) {
    acroSize -= 6;
    ctx.font = `900 ${acroSize}px ${family}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(acroDisplay, w / 2, 212);

  // Stacked vertical acronym word tiles (supports up to 10 letters cleanly)
  const items = input.words.slice(0, 10);
  const availH = 850;
  const gap = items.length > 6 ? 12 : 18;
  const rowH = Math.min(132, Math.floor((availH - gap * (items.length - 1)) / items.length));
  const blockH = items.length * rowH + (items.length - 1) * gap;
  let y = 304 + Math.max(0, Math.floor((availH - blockH) / 2));
  const accents = ["#00e5ff", "#ff2d78", "#ffe234", "#34d399", "#b14eff", "#ff6b35"];

  items.forEach((item, idx) => {
    const accent = item.pinned ? "#ffe234" : accents[idx % accents.length];
    roundRectPath(ctx, 88, y, w - 176, rowH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = item.pinned ? "rgba(255,226,52,0.72)" : `${accent}55`;
    ctx.lineWidth = item.pinned ? 3 : 2;
    ctx.stroke();

    // Letter badge square
    const badgeSize = Math.min(rowH - 20, 88);
    const badgeY = y + (rowH - badgeSize) / 2;
    roundRectPath(ctx, 106, badgeY, badgeSize, badgeSize, 18);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#08080f";
    ctx.font = `900 ${Math.round(badgeSize * 0.56)}px ${family}`;
    ctx.fillText(item.letter.toUpperCase(), 106 + badgeSize / 2, y + rowH / 2 + 2);

    // Expanded word (first letter highlighted)
    ctx.textAlign = "left";
    const wordFont = rowH >= 100 ? 48 : rowH >= 78 ? 38 : 30;
    ctx.font = `800 ${wordFont}px ${family}`;
    ctx.fillStyle = "#ffffff";
    const wordText = wrapCanvasLines(ctx, item.word, w - 340 - badgeSize, 1)[0] ?? item.word;
    ctx.fillText(wordText, 128 + badgeSize, y + rowH / 2 + 1);

    if (item.pinned) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffe234";
      ctx.font = `800 20px ${family}`;
      ctx.fillText("📌 PINNED", w - 114, y + rowH / 2);
    }

    y += rowH + gap;
  });

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 22px ${family}`;
  const pinnedCount = items.filter((x) => x.pinned).length;
  const suffix = pinnedCount > 0 ? `  ·  ${pinnedCount} PINNED` : "  ·  ACRONYM POSTER";
  ctx.fillText(`${items.length} LETTER${items.length === 1 ? "" : "S"}${suffix}`, w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

export interface PlacePostcardEntry {
  name: string;
  categoryLabel: string;
  mood: string;
  description: string;
  saved?: boolean;
}

export interface PlacePostcardInput {
  lead: PlacePostcardEntry;
  itinerary?: readonly { name: string; categoryLabel: string; mood: string }[];
  wishlistCount: number;
  rollCount: number;
}

const PLACE_MOOD_COLORS: Record<string, { accent: string; soft: string; badge: string }> = {
  cozy: { accent: "#fbbf24", soft: "rgba(251,191,36,0.16)", badge: "☕ COZY" },
  eerie: { accent: "#b14eff", soft: "rgba(177,78,255,0.18)", badge: "🌫️ EERIE" },
  busy: { accent: "#ff6b35", soft: "rgba(255,107,53,0.16)", badge: "🚦 BUSY" },
  awe: { accent: "#00e5ff", soft: "rgba(0,229,255,0.16)", badge: "✨ AWE-INSPIRING" },
};

/**
 * Watermark-free 1080x1350 Destination Check-In Postcard PNG Card.
 */
export async function renderPlacePostcardBlob(input: PlacePostcardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const palette = PLACE_MOOD_COLORS[input.lead.mood] ?? PLACE_MOOD_COLORS.awe;

  // Deep midnight travel desk backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0a1022");
  bg.addColorStop(0.55, "#141d38");
  bg.addColorStop(1, "#090d1b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Vintage airmail diagonal border frame around cream postcard
  const px = 64;
  const py = 84;
  const pw = w - 128;
  const ph = h - 220;

  roundRectPath(ctx, px, py, pw, ph, 38);
  ctx.fillStyle = "#faf3e3";
  ctx.fill();
  ctx.strokeStyle = "#e6d8b9";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top & bottom airmail barber-pole stripes inside card clip
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 38);
  ctx.clip();
  for (let x = px - 40; x < px + pw + 40; x += 56) {
    ctx.fillStyle = (Math.floor((x - px) / 56) % 2 === 0) ? "#d9384a" : "#1f4e99";
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.lineTo(x + 28, py);
    ctx.lineTo(x + 14, py + 22);
    ctx.lineTo(x - 14, py + 22);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, py + ph - 22);
    ctx.lineTo(x + 28, py + ph - 22);
    ctx.lineTo(x + 14, py + ph);
    ctx.lineTo(x - 14, py + ph);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Postage stamp + circular postmark top-right
  const stampX = px + pw - 196;
  const stampY = py + 58;
  roundRectPath(ctx, stampX, stampY, 138, 158, 14);
  ctx.fillStyle = "#162344";
  ctx.fill();
  ctx.strokeStyle = "#c9b68c";
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = palette.accent;
  ctx.font = `900 44px ${family}`;
  ctx.fillText("★", stampX + 69, stampY + 62);
  ctx.fillStyle = "#faf3e3";
  ctx.font = `800 18px ${family}`;
  ctx.fillText("AIR MAIL", stampX + 69, stampY + 112);
  ctx.fillStyle = "#c8d6f0";
  ctx.font = `700 16px ${family}`;
  ctx.fillText(`STOP #${Math.max(1, input.rollCount)}`, stampX + 69, stampY + 136);

  // Circular postmark cancellation
  ctx.save();
  ctx.translate(stampX - 44, stampY + 112);
  ctx.rotate(-0.2);
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(185, 28, 28, 0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "rgba(185, 28, 28, 0.72)";
  ctx.font = `900 18px ${family}`;
  ctx.fillText("WISHLIST", 0, -8);
  ctx.font = `800 16px ${family}`;
  ctx.fillText("CHECK-IN", 0, 14);
  ctx.restore();

  // Left postcard header
  ctx.textAlign = "left";
  ctx.fillStyle = "#1f4e99";
  ctx.font = `900 26px ${family}`;
  ctx.fillText("GREETINGS FROM", px + 54, py + 94);

  // Category & Mood badges
  const catText = input.lead.categoryLabel.toUpperCase();
  ctx.font = `800 21px ${family}`;
  const catW = ctx.measureText(catText).width + 36;
  roundRectPath(ctx, px + 54, py + 126, catW, 44, 22);
  ctx.fillStyle = "#162344";
  ctx.fill();
  ctx.fillStyle = "#faf3e3";
  ctx.textAlign = "center";
  ctx.fillText(catText, px + 54 + catW / 2, py + 148);

  const moodText = palette.badge;
  const moodW = ctx.measureText(moodText).width + 36;
  roundRectPath(ctx, px + 68 + catW, py + 126, moodW, 44, 22);
  ctx.fillStyle = "#e8dcc1";
  ctx.fill();
  ctx.fillStyle = "#162344";
  ctx.fillText(moodText, px + 68 + catW + moodW / 2, py + 148);

  // Destination Hero Title
  ctx.textAlign = "left";
  ctx.fillStyle = "#111827";
  const nameSize = input.lead.name.length > 28 ? 50 : 62;
  ctx.font = `900 ${nameSize}px ${serif}`;
  const nameLines = wrapCanvasLines(ctx, input.lead.name, pw - 110, 3);
  const nameStartY = py + 266;
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, px + 54, nameStartY + idx * (nameSize * 1.16));
  });

  // Scene description quote box
  const descY = nameStartY + nameLines.length * (nameSize * 1.16) + 28;
  roundRectPath(ctx, px + 50, descY, pw - 100, 214, 24);
  ctx.fillStyle = "#f0e5cc";
  ctx.fill();
  ctx.strokeStyle = "#d5c49f";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#22304d";
  ctx.font = `italic 600 32px ${serif}`;
  const descLines = wrapCanvasLines(ctx, `“${input.lead.description}”`, pw - 168, 4);
  descLines.forEach((line, idx) => {
    ctx.fillText(line, px + 84, descY + 56 + idx * 42);
  });

  // Postcard divider + Wishlist / Itinerary lines
  const divY = descY + 252;
  ctx.strokeStyle = "#cfc09f";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px + 54, divY);
  ctx.lineTo(px + pw - 54, divY);
  ctx.stroke();

  ctx.fillStyle = "#617090";
  ctx.font = `800 21px ${family}`;
  const extraStops = (input.itinerary ?? []).slice(0, 3);
  ctx.fillText(extraStops.length > 0 ? "NEXT ON THIS ITINERARY" : "TRAVEL NOTES", px + 54, divY + 42);

  if (extraStops.length > 0) {
    extraStops.forEach((stop, idx) => {
      const sy = divY + 86 + idx * 46;
      ctx.fillStyle = "#162344";
      ctx.font = `700 26px ${family}`;
      const line = `${idx + 2}. ${stop.name}  ·  ${stop.categoryLabel}`;
      ctx.fillText(wrapCanvasLines(ctx, line, pw - 110, 1)[0] ?? line, px + 54, sy);
    });
  } else {
    ctx.fillStyle = "#334155";
    ctx.font = `600 26px ${family}`;
    ctx.fillText("Save places to build your dream travel or story itinerary.", px + 54, divY + 92);
  }

  // Zero-watermark footer pill on dark desk margin
  roundRectPath(ctx, 136, h - 102, w - 272, 58, 29);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fill();
  ctx.strokeStyle = `${palette.accent}66`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#f1f5f9";
  ctx.font = `800 21px ${family}`;
  const wishSuffix = input.wishlistCount > 0 ? `  ·  ♥ ${input.wishlistCount} WISHLIST` : "";
  ctx.fillText(`DESTINATION POSTCARD${wishSuffix}`, w / 2, h - 73);

  return canvasToPngBlob(canvas);
}

export interface JapaneseWafuKanjiChar {
  kanji: string;
  reading: string;
  meaning: string;
}

export interface JapaneseWafuCardInput {
  englishName: string;
  katakana: string;
  romaji: string;
  hiragana: string;
  orderLabel: string;
  kanjiString: string;
  kanjiChars: readonly JapaneseWafuKanjiChar[];
}

/**
 * Watermark-free 1080x1350 Japanese Wafu Name Card (Meishi & Hanko Seal) PNG.
 */
export async function renderJapaneseWafuCardBlob(input: JapaneseWafuCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.katakana) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "ui-sans-serif, system-ui, -apple-system, 'Hiragino Kaku Gothic ProN', 'Yu Gothic', sans-serif";
  const serif = "'Hiragino Mincho ProN', 'Yu Mincho', Georgia, serif";

  // Deep indigo aizome washi backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1020");
  bg.addColorStop(0.5, "#151a30");
  bg.addColorStop(1, "#0c0f1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle seigaiha (wave) geometric arcs along top & bottom
  ctx.save();
  ctx.strokeStyle = "rgba(245,230,200,0.065)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 2; row++) {
    const cy = row === 0 ? 96 : h - 96;
    for (let cx = 60; cx <= w - 40; cx += 116) {
      for (const r of [24, 42, 60]) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Vermilion sun glow behind header
  const glow = ctx.createRadialGradient(w / 2, 340, 20, w / 2, 340, 420);
  glow.addColorStop(0, "rgba(225, 29, 72, 0.24)");
  glow.addColorStop(0.6, "rgba(245, 230, 200, 0.06)");
  glow.addColorStop(1, "rgba(11, 16, 32, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Traditional double gold-ivory washi frame
  roundRectPath(ctx, 44, 44, w - 88, h - 88, 36);
  ctx.strokeStyle = "rgba(245, 230, 200, 0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();
  roundRectPath(ctx, 64, 64, w - 128, h - 128, 26);
  ctx.strokeStyle = "rgba(225, 29, 72, 0.42)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Vermilion circular Hanko stamp top-right
  const sealChar = Array.from(input.kanjiString.replace(/[・\s]/g, "") || input.katakana)[0] ?? "名";
  ctx.save();
  ctx.translate(w - 144, 154);
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(225, 29, 72, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "#e11d48";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fb7185";
  ctx.font = `900 44px ${serif}`;
  ctx.fillText(sealChar, 0, 3);
  ctx.restore();

  // Top label + English name
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f5e6c8";
  ctx.font = `800 24px ${family}`;
  ctx.fillText(`WAFU NAME CARD  ·  ${input.orderLabel.toUpperCase()}`, 96, 126);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 32px ${family}`;
  ctx.fillText(wrapCanvasLines(ctx, input.englishName, w - 320, 1)[0] ?? input.englishName, 96, 174);

  // Centerpiece Katakana + Romaji + Hiragana Comparison Box
  roundRectPath(ctx, 88, 236, w - 176, 360, 30);
  ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 230, 200, 0.34)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#fb7185";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("KATAKANA  ·  カタカナ", w / 2, 286);

  let kataSize = input.katakana.length > 10 ? 64 : 84;
  ctx.font = `900 ${kataSize}px ${serif}`;
  while (ctx.measureText(input.katakana).width > w - 240 && kataSize > 40) {
    kataSize -= 4;
    ctx.font = `900 ${kataSize}px ${serif}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(input.katakana, w / 2, 386);

  // Romaji & Hiragana comparison pills side-by-side
  const halfW = (w - 248) / 2;
  const pillY = 472;
  roundRectPath(ctx, 112, pillY, halfW, 92, 20);
  ctx.fillStyle = "rgba(0, 229, 255, 0.10)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.38)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 18px ${family}`;
  ctx.fillText("ROMAJI PRONUNCIATION", 112 + halfW / 2, pillY + 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 28px ${family}`;
  ctx.fillText(wrapCanvasLines(ctx, input.romaji, halfW - 36, 1)[0] ?? input.romaji, 112 + halfW / 2, pillY + 64);

  roundRectPath(ctx, 136 + halfW, pillY, halfW, 92, 20);
  ctx.fillStyle = "rgba(245, 230, 200, 0.09)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 230, 200, 0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f5e6c8";
  ctx.font = `800 18px ${family}`;
  ctx.fillText("HIRAGANA  ·  ひらがな", 136 + halfW + halfW / 2, pillY + 28);
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 26px ${serif}`;
  ctx.fillText(wrapCanvasLines(ctx, input.hiragana, halfW - 36, 1)[0] ?? input.hiragana, 136 + halfW + halfW / 2, pillY + 64);

  // Selected Ateji Kanji & Meanings Grid
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5e6c8";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("ATEJI KANJI SPELLING & CHARACTER MEANINGS", w / 2, 650);

  if (input.kanjiString) {
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${input.kanjiString.length > 8 ? 52 : 66}px ${serif}`;
    ctx.fillText(wrapCanvasLines(ctx, input.kanjiString, w - 200, 1)[0] ?? input.kanjiString, w / 2, 722);
  }

  const chars = input.kanjiChars.slice(0, 6);
  if (chars.length > 0) {
    const cols = chars.length <= 3 ? chars.length : 3;
    const rows = Math.ceil(chars.length / cols);
    const gapX = 20;
    const gapY = 20;
    const tileW = Math.floor((w - 176 - gapX * (cols - 1)) / cols);
    const tileH = rows === 1 ? 260 : 184;
    const startY = rows === 1 ? 820 : 792;

    chars.forEach((c, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const tx = 88 + col * (tileW + gapX);
      const ty = startY + row * (tileH + gapY);

      roundRectPath(ctx, tx, ty, tileW, tileH, 24);
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      ctx.fill();
      ctx.strokeStyle = "rgba(225,29,72,0.42)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${rows === 1 ? 82 : 60}px ${serif}`;
      ctx.fillText(c.kanji, tx + tileW / 2, ty + (rows === 1 ? 92 : 62));

      ctx.fillStyle = "#00e5ff";
      ctx.font = `800 22px ${family}`;
      ctx.fillText(c.reading.toUpperCase(), tx + tileW / 2, ty + (rows === 1 ? 168 : 114));

      ctx.fillStyle = "#f5e6c8";
      ctx.font = `600 22px ${family}`;
      const meanLine = wrapCanvasLines(ctx, c.meaning, tileW - 32, 1)[0] ?? c.meaning;
      ctx.fillText(meanLine, tx + tileW / 2, ty + (rows === 1 ? 212 : 150));
    });
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 130, w - 272, 62, 31);
  ctx.fillStyle = "rgba(225, 29, 72, 0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 230, 200, 0.36)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#f5e6c8";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("KATAKANA  ·  ROMAJI  ·  ATEJI KANJI  ·  WAFU EDITION", w / 2, h - 99);

  return canvasToPngBlob(canvas);
}

/* -------------------------------------------------------------------------- */
/* Item #2611 — 4 uncooled evergreen tools zero-watermark 1080×1350 PNG cards */
/* -------------------------------------------------------------------------- */

export interface DiceRollCardInput {
  dice: number[];
  sides: number;
  mod: number;
  total: number;
  notation: string;
  isCriticalMax?: boolean;
}

/**
 * Pure client-side 1080×1350 zero-watermark Dice Roller summary PNG card.
 */
export async function renderDiceRollCardBlob(input: DiceRollCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const accent = input.isCriticalMax ? "#ffe234" : "#00e5ff";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1020");
  bg.addColorStop(0.55, "#111830");
  bg.addColorStop(1, "#090d1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle glow orb
  const orb = ctx.createRadialGradient(w / 2, h * 0.36, 40, w / 2, h * 0.36, 440);
  orb.addColorStop(0, input.isCriticalMax ? "rgba(255,226,52,0.22)" : "rgba(0,229,255,0.18)");
  orb.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  roundRectPath(ctx, 56, 56, w - 112, h - 112, 42);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fill();
  ctx.strokeStyle = input.isCriticalMax ? "rgba(255,226,52,0.48)" : "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top label pill
  roundRectPath(ctx, w / 2 - 190, 114, 380, 56, 28);
  ctx.fillStyle = input.isCriticalMax ? "rgba(255,226,52,0.16)" : "rgba(0,229,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isCriticalMax ? "NATURAL MAX ROLL" : "TABLETOP DICE ROLL", w / 2, 142);

  // Notation heading
  ctx.fillStyle = "#b4bfd8";
  ctx.font = `800 34px ${family}`;
  ctx.fillText(input.notation.toUpperCase(), w / 2, 232);

  // Big total
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 184px ${family}`;
  ctx.fillText(String(input.total), w / 2, 392);

  ctx.fillStyle = "#b4bfd8";
  ctx.font = `700 28px ${family}`;
  const rawSum = input.dice.reduce((a, b) => a + b, 0);
  const breakdown =
    input.mod === 0
      ? `TOTAL OF ${input.dice.length} × D${input.sides}`
      : `${rawSum} ${input.mod > 0 ? "+" : "−"} ${Math.abs(input.mod)} MODIFIER`;
  ctx.fillText(breakdown, w / 2, 514);

  // Dice tiles grid
  const count = input.dice.length;
  const cols = count <= 2 ? count : count <= 4 ? 2 : count <= 6 ? 3 : 5;
  const rows = Math.ceil(count / cols);
  const gap = 24;
  const maxTileW = cols <= 2 ? 220 : cols === 3 ? 210 : 156;
  const tileW = Math.min(maxTileW, Math.floor((w - 200 - gap * (cols - 1)) / cols));
  const tileH = rows <= 2 ? 180 : 148;
  const totalW = cols * tileW + (cols - 1) * gap;
  const startX = (w - totalW) / 2;
  const gridHeight = rows * tileH + (rows - 1) * gap;
  const startY = 600 + Math.max(0, (440 - gridHeight) / 2);

  input.dice.forEach((val, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const tx = startX + c * (tileW + gap);
    const ty = startY + r * (tileH + gap);

    roundRectPath(ctx, tx, ty, tileW, tileH, 28);
    ctx.fillStyle = val === input.sides ? "#fff9db" : "#ffffff";
    ctx.fill();
    ctx.strokeStyle = val === input.sides ? "#ffe234" : "#dbeafe";
    ctx.lineWidth = val === input.sides ? 5 : 2;
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.font = `900 ${cols >= 5 ? 58 : 74}px ${family}`;
    ctx.fillText(String(val), tx + tileW / 2, ty + tileH / 2 - 6);

    ctx.fillStyle = "#475569";
    ctx.font = `700 20px ${family}`;
    ctx.fillText(`d${input.sides}`, tx + tileW / 2, ty + tileH - 26);
  });

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 134, w - 272, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(180,191,216,0.34)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("FAIR RANDOM ROLL  ·  D4 TO D100  ·  TABLETOP EDITION", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export interface EmojiComboCardInput {
  items: { char: string; name: string }[];
  categoryLabel: string;
}

/**
 * Pure client-side 1080×1350 zero-watermark Emoji Drop PNG card.
 */
export async function renderEmojiComboCardBlob(input: EmojiComboCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#140b24");
  bg.addColorStop(0.5, "#1a1136");
  bg.addColorStop(1, "#0b1224");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const orb1 = ctx.createRadialGradient(240, 280, 20, 240, 280, 420);
  orb1.addColorStop(0, "rgba(255,45,120,0.22)");
  orb1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(w - 220, h - 320, 20, w - 220, h - 320, 420);
  orb2.addColorStop(0, "rgba(0,229,255,0.18)");
  orb2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 42);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top badge
  roundRectPath(ctx, w / 2 - 200, 118, 400, 56, 28);
  ctx.fillStyle = "rgba(255,45,120,0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,45,120,0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ff9fc4";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.categoryLabel.toUpperCase(), w / 2, 146);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 46px ${family}`;
  ctx.fillText(input.items.length === 1 ? "RANDOM EMOJI DROP" : `${input.items.length}-EMOJI COMBO DROP`, w / 2, 238);

  if (input.items.length === 1) {
    const single = input.items[0];
    roundRectPath(ctx, 180, 340, w - 360, 520, 56);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.4)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = `240px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", ${family}`;
    ctx.fillText(single.char, w / 2, 575);

    ctx.fillStyle = "#ffffff";
    ctx.font = `800 44px ${family}`;
    const nameLines = wrapCanvasLines(ctx, single.name.toUpperCase(), w - 260, 2);
    nameLines.forEach((line, i) => {
      ctx.fillText(line, w / 2, 955 + i * 54);
    });
  } else {
    const visible = input.items.slice(0, 20);
    const cols = visible.length <= 5 ? visible.length : visible.length <= 10 ? 5 : 5;
    const rows = Math.ceil(visible.length / cols);
    const gap = 22;
    const tileW = Math.min(180, Math.floor((w - 192 - gap * (cols - 1)) / cols));
    const tileH = rows === 1 ? 220 : rows === 2 ? 200 : 148;
    const totalW = cols * tileW + (cols - 1) * gap;
    const startX = (w - totalW) / 2;
    const gridH = rows * tileH + (rows - 1) * gap;
    const startY = 330 + Math.max(0, (700 - gridH) / 2);

    visible.forEach((e, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const tx = startX + c * (tileW + gap);
      const ty = startY + r * (tileH + gap);

      roundRectPath(ctx, tx, ty, tileW, tileH, 28);
      ctx.fillStyle = "rgba(255,255,255,0.065)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `${rows <= 2 ? 84 : 66}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", ${family}`;
      ctx.fillText(e.char, tx + tileW / 2, ty + tileH / 2 + 4);
    });
  }

  // Zero-watermark footer pill
  roundRectPath(ctx, 136, h - 134, w - 272, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.4)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("EMOJI DROP  ·  ZERO-REPEAT DECK  ·  SHARE CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export interface TeamNamesCardInput {
  names: { name: string; categoryLabel: string; emoji: string; vibe: string }[];
  title: string;
}

/**
 * Pure client-side 1080×1350 zero-watermark Team Name Roster PNG card.
 */
export async function renderTeamNamesCardBlob(input: TeamNamesCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#09131d");
  bg.addColorStop(0.55, "#0d1f2d");
  bg.addColorStop(1, "#09111b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 42);
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  roundRectPath(ctx, w / 2 - 190, 112, 380, 54, 27);
  ctx.fillStyle = "rgba(255,226,52,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,226,52,0.6)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffe234";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("TEAM ROSTER PICKS", w / 2, 139);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 44px ${family}`;
  const titleLines = wrapCanvasLines(ctx, input.title.toUpperCase(), w - 180, 2);
  titleLines.forEach((line, i) => ctx.fillText(line, w / 2, 224 + i * 50));

  const items = input.names.slice(0, 10);
  const startY = titleLines.length > 1 ? 330 : 300;
  const maxListH = h - 170 - startY;
  const gap = items.length > 6 ? 14 : 20;
  const rowH = Math.min(items.length === 1 ? 360 : 124, Math.floor((maxListH - gap * Math.max(0, items.length - 1)) / Math.max(1, items.length)));

  if (items.length === 1) {
    const it = items[0];
    roundRectPath(ctx, 116, 400, w - 232, 420, 40);
    ctx.fillStyle = "rgba(0,229,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0,229,255,0.5)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#00e5ff";
    ctx.font = `800 28px ${family}`;
    ctx.fillText(`${it.emoji}  ${it.categoryLabel.toUpperCase()}`, w / 2, 505);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 66px ${family}`;
    const lines = wrapCanvasLines(ctx, it.name, w - 300, 2);
    lines.forEach((line, i) => ctx.fillText(line, w / 2, 608 + i * 74));

    ctx.fillStyle = "#b4bfd8";
    ctx.font = `700 26px ${family}`;
    ctx.fillText(it.vibe.toUpperCase(), w / 2, 756);
  } else {
    items.forEach((it, idx) => {
      const y = startY + idx * (rowH + gap);
      roundRectPath(ctx, 104, y, w - 208, rowH, 22);
      ctx.fillStyle = "rgba(255,255,255,0.055)";
      ctx.fill();
      ctx.strokeStyle = idx === 0 ? "rgba(255,226,52,0.5)" : "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.fillStyle = "#00e5ff";
      ctx.font = `900 ${rowH < 84 ? 26 : 32}px ${family}`;
      ctx.fillText(String(idx + 1).padStart(2, "0"), 136, y + rowH / 2);

      ctx.fillStyle = "#ffffff";
      ctx.font = `800 ${rowH < 84 ? 30 : 38}px ${family}`;
      const nameLine = wrapCanvasLines(ctx, it.name, w - 470, 1)[0] ?? it.name;
      ctx.fillText(nameLine, 198, y + rowH / 2 - (rowH < 84 ? 0 : 12));

      if (rowH >= 84) {
        ctx.fillStyle = "#b4bfd8";
        ctx.font = `600 22px ${family}`;
        ctx.fillText(`${it.categoryLabel}  ·  ${it.vibe}`, 198, y + rowH / 2 + 24);
      }

      ctx.textAlign = "right";
      ctx.fillStyle = "#ffe234";
      ctx.font = `800 22px ${family}`;
      ctx.fillText(it.emoji, w - 136, y + rowH / 2);
    });
  }

  ctx.textAlign = "center";
  roundRectPath(ctx, 136, h - 134, w - 272, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.36)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("TEAM ROSTER  ·  TRIVIA, SPORTS & GAME NIGHT", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export interface FrenchNamesCardInput {
  items: {
    fullName: string;
    pronunciation: string;
    gender: string;
    style: string;
    meaning: string;
  }[];
  subtitle: string;
}

/**
 * Pure client-side 1080×1350 zero-watermark French Name editorial PNG card.
 */
export async function renderFrenchNamesCardBlob(input: FrenchNamesCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1024");
  bg.addColorStop(0.55, "#151a34");
  bg.addColorStop(1, "#1e1222");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Tricolor top accent strip
  const stripY = 56;
  const stripW = (w - 112) / 3;
  ctx.fillStyle = "#3b82f6";
  ctx.fillRect(56, stripY, stripW, 10);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(56 + stripW, stripY, stripW, 10);
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(56 + stripW * 2, stripY, stripW, 10);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#93c5fd";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("NOMS FRANÇAIS", w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("French Name Shortlist", w / 2, 192);

  ctx.fillStyle = "#b4bfd8";
  ctx.font = `700 24px ${family}`;
  ctx.fillText(input.subtitle, w / 2, 246);

  const visible = input.items.slice(0, 6);
  const startY = 304;
  const gap = 22;
  const availableH = h - 170 - startY;
  const cardH = Math.min(240, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 102, y, w - 204, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(147,197,253,0.34)" : "rgba(252,165,165,0.32)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${cardH >= 150 ? 42 : 34}px ${serif}`;
    ctx.fillText(wrapCanvasLines(ctx, it.fullName, w - 420, 1)[0] ?? it.fullName, 138, y + (cardH >= 150 ? 46 : 36));

    ctx.fillStyle = "#00e5ff";
    ctx.font = `700 22px ${family}`;
    ctx.fillText(`[${it.pronunciation}]`, 138, y + (cardH >= 150 ? 88 : 70));

    ctx.fillStyle = "#cbd5e1";
    ctx.font = `500 22px ${family}`;
    const mean = wrapCanvasLines(ctx, it.meaning, w - 280, 1)[0] ?? it.meaning;
    ctx.fillText(mean, 138, y + (cardH >= 150 ? 126 : 100));

    ctx.textAlign = "right";
    ctx.fillStyle = "#fde68a";
    ctx.font = `800 20px ${family}`;
    ctx.fillText(`${it.gender.toUpperCase()}  ·  ${it.style.toUpperCase()}`, w - 138, y + (cardH >= 150 ? 46 : 36));
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 136, h - 134, w - 272, 62, 31);
  ctx.fillStyle = "rgba(147,197,253,0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.28)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("FRENCH NAMES  ·  MEANINGS & PRONUNCIATION GUIDE", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export interface ColorPaletteCardInput {
  modeLabel: string;
  colors: { hex: string; rgb: string; ink: string }[];
}

export interface RandomLettersCardInput {
  letters: string[];
  subtitle: string;
}

/**
 * Pure client-side 1080×1350 zero-watermark Wizard Name spellbook PNG card.
 */
export async function renderWizardNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#120b2d");
  bg.addColorStop(0.55, "#1f1248");
  bg.addColorStop(1, "#0d1630");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle arcane glow
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.28, 30, w * 0.5, h * 0.28, 480);
  glow.addColorStop(0, "rgba(177,78,255,0.28)");
  glow.addColorStop(0.55, "rgba(255,226,52,0.08)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(250,204,21,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "ARCANE SHORTLIST" : `ROLL #${input.rollNumber}  ·  SPELLBOOK ARCHIVE`, w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Wizard Name Folio", w / 2, 194);

  ctx.fillStyle = "#c4b5fd";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Traditions & Ranks").toUpperCase(), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 102, y, w - 204, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(196,181,253,0.38)" : "rgba(253,230,138,0.32)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${cardH >= 150 ? 40 : 32}px ${serif}`;
    ctx.fillText(wrapCanvasLines(ctx, it.title, w - 280, 1)[0] ?? it.title, 138, y + (cardH >= 150 ? 50 : 40));

    if (it.subtitle) {
      ctx.fillStyle = "#fde68a";
      ctx.font = `700 22px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, it.subtitle, w - 280, 1)[0] ?? it.subtitle, 138, y + (cardH >= 150 ? 94 : 78));
    }
    if (it.detail && cardH >= 120) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `500 21px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, it.detail, w - 280, 1)[0] ?? it.detail, 138, y + (cardH >= 150 ? 132 : 108));
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 146, h - 134, w - 292, 62, 31);
  ctx.fillStyle = "rgba(177,78,255,0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(253,230,138,0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("WIZARD NAMES  ·  ARCANE TITLES & EPITHETS", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Pirate Name nautical PNG card.
 */
export async function renderPirateNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#071822");
  bg.addColorStop(0.55, "#0f2a38");
  bg.addColorStop(1, "#1b1c22");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(245,158,11,0.45)";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  roundRectPath(ctx, 74, 74, w - 148, h - 148, 28);
  ctx.strokeStyle = "rgba(56,189,248,0.22)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fcd34d";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "CREW ROSTER" : `VOYAGE #${input.rollNumber}  ·  HIGH SEAS LOG`, w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Pirate Crew Manifest", w / 2, 194);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Captains, Nicknames & Ships").toUpperCase(), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 102, y, w - 204, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(252,211,77,0.34)" : "rgba(56,189,248,0.32)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${cardH >= 150 ? 40 : 32}px ${serif}`;
    ctx.fillText(wrapCanvasLines(ctx, it.title, w - 280, 1)[0] ?? it.title, 138, y + (cardH >= 150 ? 50 : 40));

    if (it.subtitle) {
      ctx.fillStyle = "#7dd3fc";
      ctx.font = `700 22px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, it.subtitle, w - 280, 1)[0] ?? it.subtitle, 138, y + (cardH >= 150 ? 94 : 78));
    }
    if (it.detail && cardH >= 120) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `500 21px ${family}`;
      ctx.fillText(wrapCanvasLines(ctx, it.detail, w - 280, 1)[0] ?? it.detail, 138, y + (cardH >= 150 ? 132 : 108));
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 146, h - 134, w - 292, 62, 31);
  ctx.fillStyle = "rgba(245,158,11,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(252,211,77,0.38)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fef3c7";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("PIRATE NAMES  ·  CAPTAINS, EPITHETS & SHIPS", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Color Palette poster PNG card.
 */
export async function renderColorPaletteCardBlob(input: ColorPaletteCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const mono = "ui-monospace, SFMono-Regular, Menlo, monospace";

  ctx.fillStyle = "#0b1020";
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("COLOR PALETTE POSTER", w / 2, 126);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${family}`;
  ctx.fillText(`${input.modeLabel} Palette`, w / 2, 190);

  ctx.fillStyle = "#b4bfd8";
  ctx.font = `700 23px ${family}`;
  ctx.fillText(`${input.colors.length} SWATCH${input.colors.length === 1 ? "" : "ES"}  ·  HEX & RGB`, w / 2, 244);

  const visible = input.colors.slice(0, 10);
  const startY = 296;
  const gap = visible.length > 6 ? 12 : 18;
  const availableH = h - 166 - startY;
  const rowH = Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length));

  visible.forEach((c, idx) => {
    const y = startY + idx * (rowH + gap);
    roundRectPath(ctx, 102, y, w - 204, rowH, Math.min(26, Math.floor(rowH * 0.25)));
    ctx.fillStyle = c.hex;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = c.ink;
    ctx.font = `900 ${Math.max(24, Math.min(44, Math.floor(rowH * 0.42)))}px ${mono}`;
    ctx.fillText(c.hex.toUpperCase(), 142, y + rowH / 2);

    ctx.textAlign = "right";
    ctx.font = `700 ${Math.max(18, Math.min(26, Math.floor(rowH * 0.26)))}px ${family}`;
    ctx.fillText(c.rgb, w - 142, y + rowH / 2);
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 166, h - 134, w - 332, 62, 31);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 20px ${family}`;
  ctx.fillText("RANDOM COLOR PALETTE  ·  HEX / RGB / HSL", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Random Letter draw PNG card.
 */
export async function renderRandomLettersCardBlob(input: RandomLettersCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1224");
  bg.addColorStop(0.55, "#11223d");
  bg.addColorStop(1, "#0d1a2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 22px ${family}`;
  ctx.fillText("ALPHABET DRAW", w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${family}`;
  ctx.fillText("Random Letter Pick", w / 2, 192);

  ctx.fillStyle = "#b4bfd8";
  ctx.font = `700 24px ${family}`;
  ctx.fillText(input.subtitle.toUpperCase(), w / 2, 246);

  const list = input.letters.length ? input.letters.slice(0, 26) : ["A"];
  if (list.length === 1) {
    roundRectPath(ctx, 210, 350, w - 420, 620, 48);
    ctx.fillStyle = "rgba(0,229,255,0.12)";
    ctx.fill();
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 380px ${family}`;
    ctx.fillText(list[0], w / 2, 675);
  } else {
    const cols = list.length <= 4 ? list.length : list.length <= 10 ? 5 : 6;
    const rows = Math.ceil(list.length / cols);
    const padX = 110;
    const startY = 330;
    const gridW = w - padX * 2;
    const gridH = h - 520;
    const gap = 18;
    const tileW = Math.floor((gridW - gap * (cols - 1)) / cols);
    const tileH = Math.min(220, Math.floor((gridH - gap * (rows - 1)) / rows));
    const offsetY = startY + Math.floor((gridH - (tileH * rows + gap * (rows - 1))) / 2);

    list.forEach((ch, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = padX + col * (tileW + gap);
      const y = offsetY + row * (tileH + gap);
      roundRectPath(ctx, x, y, tileW, tileH, 24);
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,229,255,0.14)" : "rgba(255,226,52,0.14)";
      ctx.fill();
      ctx.strokeStyle = i % 2 === 0 ? "rgba(0,229,255,0.5)" : "rgba(255,226,52,0.5)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.max(42, Math.min(120, Math.floor(tileH * 0.62)))}px ${family}`;
      ctx.fillText(ch, x + tileW / 2, y + tileH / 2 + 4);
    });
  }

  ctx.textAlign = "center";
  roundRectPath(ctx, 166, h - 134, w - 332, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.12)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("RANDOM LETTER DRAW  ·  NO REPEATS UNTIL RESET", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Aesthetic Username PNG card.
 */
export async function renderAestheticUsernameCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1c102e");
  bg.addColorStop(0.5, "#2b123f");
  bg.addColorStop(1, "#0f1c3a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.24, 30, w * 0.5, h * 0.24, 520);
  glow.addColorStop(0, "rgba(255,107,168,0.28)");
  glow.addColorStop(0.55, "rgba(0,229,255,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(255,107,168,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fbcfe8";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED HANDLE BOARD" : `ROLL #${input.rollNumber}  ·  HANDLE STUDIO`, w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${family}`;
  ctx.fillText("Aesthetic Usernames", w / 2, 194);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Vibes & Styles").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.065)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(255,107,168,0.45)" : "rgba(0,229,255,0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${family}`;
    ctx.fillText(it.title.slice(0, 34), 134, y + cardH * 0.38);

    const sub = [it.subtitle, it.detail].filter(Boolean).join("  ·  ").slice(0, 60);
    if (sub) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 21px ${family}`;
      ctx.fillText(sub, 134, y + cardH * 0.72);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(255,107,168,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK HANDLE CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Vampire Name PNG card.
 */
export async function renderVampireNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#14070e");
  bg.addColorStop(0.55, "#260919");
  bg.addColorStop(1, "#0d0918");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.25, 30, w * 0.5, h * 0.25, 480);
  glow.addColorStop(0, "rgba(225,29,72,0.32)");
  glow.addColorStop(0.55, "rgba(177,78,255,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(251,113,133,0.4)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fda4af";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "NIGHTCOURT SHORTLIST" : `ROLL #${input.rollNumber}  ·  BLOODLINE LEDGER`, w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Vampire Name Ledger", w / 2, 194);

  ctx.fillStyle = "#d8b4fe";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Clans & Eras").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(251,113,133,0.42)" : "rgba(216,180,254,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.38);

    const sub = [it.subtitle, it.detail].filter(Boolean).join("  ·  ").slice(0, 60);
    if (sub) {
      ctx.fillStyle = "#e2e8f0";
      ctx.font = `600 21px ${family}`;
      ctx.fillText(sub, 134, y + cardH * 0.72);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(225,29,72,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK NIGHTCOURT CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Surname Catalog PNG card.
 */
export async function renderSurnamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1426");
  bg.addColorStop(0.55, "#10203a");
  bg.addColorStop(1, "#0a1f24");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.25, 30, w * 0.5, h * 0.25, 500);
  glow.addColorStop(0, "rgba(0,229,255,0.24)");
  glow.addColorStop(0.55, "rgba(52,211,153,0.12)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(52,211,153,0.38)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#6ee7b7";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED FAMILY NAMES" : `ROLL #${input.rollNumber}  ·  ORIGIN CATALOG`, w / 2, 128);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Surname Shortlist", w / 2, 194);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "12 Origins · All Rarity Tiers").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(52,211,153,0.4)" : "rgba(0,229,255,0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(52,211,153,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK SURNAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Italian Name PNG card.
 */
export async function renderItalianNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1a16");
  bg.addColorStop(0.5, "#112432");
  bg.addColorStop(1, "#241118");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle tricolore accent bar at top
  const barW = (w - 192) / 3;
  ctx.fillStyle = "rgba(52,211,153,0.85)";
  ctx.fillRect(96, 76, barW, 8);
  ctx.fillStyle = "rgba(248,250,252,0.85)";
  ctx.fillRect(96 + barW, 76, barW, 8);
  ctx.fillStyle = "rgba(251,113,133,0.85)";
  ctx.fillRect(96 + barW * 2, 76, barW, 8);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(248,250,252,0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#a7f3d0";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED ITALIAN SHORTLIST" : `ROLL #${input.rollNumber}  ·  REGIONAL ARCHIVE`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Italian Name Folio", w / 2, 196);

  ctx.fillStyle = "#fde68a";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Regions & Styles").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(52,211,153,0.4)" : "rgba(251,191,36,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(52,211,153,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK ITALIAN NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Fantasy Name PNG card.
 */
export async function renderFantasyNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#100a24");
  bg.addColorStop(0.5, "#1b1440");
  bg.addColorStop(1, "#0b1a2a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(177,78,255,0.24)");
  glow.addColorStop(1, "rgba(177,78,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(177,78,255,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED FANTASY SHORTLIST" : `ROLL #${input.rollNumber}  ·  REALM LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Fantasy Name Folio", w / 2, 196);

  ctx.fillStyle = "#c4b5fd";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Realms & Styles").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(177,78,255,0.42)" : "rgba(0,229,255,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(177,78,255,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK FANTASY NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark D&D Name PNG card.
 */
export async function renderDndNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1c0b10");
  bg.addColorStop(0.52, "#24131c");
  bg.addColorStop(1, "#121324");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(251,191,36,0.22)");
  glow.addColorStop(1, "rgba(251,191,36,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(251,191,36,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fca5a5";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED PARTY ROSTER" : `ROLL #${input.rollNumber}  ·  TABLETOP LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("D&D Character Names", w / 2, 196);

  ctx.fillStyle = "#fde68a";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Ancestries & Classes").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(251,191,36,0.42)" : "rgba(248,113,113,0.38)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fde68a";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(251,191,36,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK D&D NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Elf Name PNG card.
 */
export async function renderElfNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#081c18");
  bg.addColorStop(0.5, "#0f2c2a");
  bg.addColorStop(1, "#121a30");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(52,211,153,0.22)");
  glow.addColorStop(1, "rgba(52,211,153,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(52,211,153,0.4)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#a7f3d0";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED ELVEN SHORTLIST" : `ROLL #${input.rollNumber}  ·  ELVEN ARCHIVE`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Elf Name Chronicle", w / 2, 196);

  ctx.fillStyle = "#fde68a";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Elven Realms").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(52,211,153,0.42)" : "rgba(56,189,248,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#6ee7b7";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(52,211,153,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK ELF NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Character Name PNG card.
 */
export async function renderCharacterNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1426");
  bg.addColorStop(0.5, "#15233c");
  bg.addColorStop(1, "#1e1230");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.2)");
  glow.addColorStop(1, "rgba(0,229,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(0,229,255,0.4)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#67e8f9";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED CAST SHORTLIST" : `ROLL #${input.rollNumber}  ·  STORY CAST SHEET`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Character Name Sheet", w / 2, 196);

  ctx.fillStyle = "#f9a8d4";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Genres & Archetypes").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(0,229,255,0.4)" : "rgba(255,45,120,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK CHARACTER CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Orc Name PNG card.
 */
export async function renderOrcNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#12170a");
  bg.addColorStop(0.5, "#1f2611");
  bg.addColorStop(1, "#1c120d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(132,204,22,0.24)");
  glow.addColorStop(1, "rgba(132,204,22,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(163,230,53,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde047";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED WARBAND SHORTLIST" : `ROLL #${input.rollNumber}  ·  WARBAND LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Orc Warband Sheet", w / 2, 196);

  ctx.fillStyle = "#bef264";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Clans & Styles").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(163,230,53,0.42)" : "rgba(249,115,22,0.36)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fdba74";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(132,204,22,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK ORC NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Dwarf Name PNG card.
 */
export async function renderDwarfNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1c1309");
  bg.addColorStop(0.5, "#2b1d0d");
  bg.addColorStop(1, "#121821");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(245,158,11,0.26)");
  glow.addColorStop(1, "rgba(245,158,11,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(251,191,36,0.44)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED CLAN SHORTLIST" : `ROLL #${input.rollNumber}  ·  FORGE LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Dwarf Clan Forge", w / 2, 196);

  ctx.fillStyle = "#fcd34d";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Holds & Clans").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(251,191,36,0.44)" : "rgba(148,163,184,0.36)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fde68a";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(245,158,11,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK DWARF NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Dragonborn Name PNG card.
 */
export async function renderDragonbornNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1f0b0d");
  bg.addColorStop(0.5, "#331214");
  bg.addColorStop(1, "#18100c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(249,115,22,0.28)");
  glow.addColorStop(1, "rgba(249,115,22,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(249,115,22,0.46)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde047";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED LINEAGE SHORTLIST" : `ROLL #${input.rollNumber}  ·  DRACONIC SCROLL`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Dragonborn Lineage", w / 2, 196);

  ctx.fillStyle = "#fdba74";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Clans & Elements").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(249,115,22,0.46)" : "rgba(253,224,71,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fde68a";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(249,115,22,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK DRAGONBORN CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Viking Name PNG card.
 */
export async function renderVikingNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#09131f");
  bg.addColorStop(0.5, "#102338");
  bg.addColorStop(1, "#0b1721");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(56,189,248,0.24)");
  glow.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(56,189,248,0.44)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED SAGA SHORTLIST" : `ROLL #${input.rollNumber}  ·  LONGSHIP LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Viking Longship Saga", w / 2, 196);

  ctx.fillStyle = "#bae6fd";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Norse Styles & Bynames").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(56,189,248,0.44)" : "rgba(245,158,11,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#7dd3fc";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(56,189,248,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK VIKING NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Gnome Name PNG card.
 */
export async function renderGnomeNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1712");
  bg.addColorStop(0.5, "#14291f");
  bg.addColorStop(1, "#0d1a14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(52,211,153,0.24)");
  glow.addColorStop(1, "rgba(52,211,153,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(52,211,153,0.46)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED BURROW SHORTLIST" : `ROLL #${input.rollNumber}  ·  TINKER LEDGER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Gnome Name Ledger", w / 2, 196);

  ctx.fillStyle = "#a7f3d0";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Forest, Rock & Tinker Gnomes").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(52,211,153,0.44)" : "rgba(251,191,36,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#6ee7b7";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(52,211,153,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK GNOME NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Paladin Name PNG card.
 */
export async function renderPaladinNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#17140d");
  bg.addColorStop(0.5, "#241d11");
  bg.addColorStop(1, "#12101a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(250,204,21,0.24)");
  glow.addColorStop(1, "rgba(250,204,21,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(250,204,21,0.48)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde047";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED OATH SHORTLIST" : `ROLL #${input.rollNumber}  ·  SACRED ORDER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 52px ${serif}`;
  ctx.fillText("Paladin Oath Roll", w / 2, 196);

  ctx.fillStyle = "#fef08a";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "All Sacred Oaths & Orders").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(250,204,21,0.46)" : "rgba(56,189,248,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fde047";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(250,204,21,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK PALADIN NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Cyberpunk Name PNG card.
 */
export async function renderCyberpunkNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const mono = "'SFMono-Regular', ui-monospace, Menlo, monospace";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090b1a");
  bg.addColorStop(0.5, "#150b2b");
  bg.addColorStop(1, "#081421");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.24)");
  glow.addColorStop(1, "rgba(255,45,120,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(0,229,255,0.48)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ff85b3";
  ctx.font = `800 22px ${mono}`;
  ctx.fillText(input.isShortlist ? "SAVED HANDLE SHORTLIST" : `ROLL #${input.rollNumber}  ·  NETRUNNER INDEX`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${family}`;
  ctx.fillText("Cyberpunk Handles", w / 2, 196);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Street Runners, Fixers & Net Aliases").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(0,229,255,0.46)" : "rgba(255,45,120,0.42)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${family}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${mono}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.14)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK CYBERPUNK CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

/**
 * Pure client-side 1080×1350 zero-watermark Western Baby Name PNG card.
 */
export async function renderWesternBabyNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1c120d");
  bg.addColorStop(0.5, "#2b1b12");
  bg.addColorStop(1, "#16100c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(245,158,11,0.24)");
  glow.addColorStop(1, "rgba(245,158,11,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(245,158,11,0.46)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED FRONTIER SHORTLIST" : `ROLL #${input.rollNumber}  ·  BABY NAME PICKS`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("Western Baby Names", w / 2, 196);

  ctx.fillStyle = "#fcd34d";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Country, Cowboy & Frontier Styles").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(245,158,11,0.44)" : "rgba(251,191,36,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#fcd34d";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(245,158,11,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK WESTERN NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export async function renderBusinessNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b1320");
  bg.addColorStop(0.5, "#102033");
  bg.addColorStop(1, "#09111c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(52,211,153,0.22)");
  glow.addColorStop(1, "rgba(52,211,153,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(52,211,153,0.44)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#a7f3d0";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED BRAND SHORTLIST" : `ROLL #${input.rollNumber}  ·  BRAND NAME PICKS`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("Business Names", w / 2, 196);

  ctx.fillStyle = "#6ee7b7";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Startup, Studio & Shop Ideas").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(52,211,153,0.44)" : "rgba(56,189,248,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#6ee7b7";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(52,211,153,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK BUSINESS NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export async function renderMegacorpNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#090d16");
  bg.addColorStop(0.5, "#111b2d");
  bg.addColorStop(1, "#070a12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.22)");
  glow.addColorStop(1, "rgba(0,229,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(0,229,255,0.44)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#a5f3fc";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED MEGACORP SHORTLIST" : `ROLL #${input.rollNumber}  ·  CORPORATE DOSSIER`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("Megacorp Names", w / 2, 196);

  ctx.fillStyle = "#67e8f9";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Cyberpunk, Space & Dystopian Corps").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(0,229,255,0.44)" : "rgba(177,78,255,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#67e8f9";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(0,229,255,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK MEGACORP NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export async function renderCoveyNamesCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1c1026");
  bg.addColorStop(0.5, "#2b1638");
  bg.addColorStop(1, "#140b1d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(244,114,182,0.24)");
  glow.addColorStop(1, "rgba(244,114,182,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(244,114,182,0.46)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fbcfe8";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED COVEY SHORTLIST" : `ROLL #${input.rollNumber}  ·  BALLAD & COLOR PICKS`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("Covey Names", w / 2, 196);

  ctx.fillStyle = "#f9a8d4";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Ballad First Name + Color Surname").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(244,114,182,0.44)" : "rgba(253,224,71,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#f9a8d4";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(244,114,182,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK COVEY NAME CARD", w / 2, h - 103);

  return canvasToPngBlob(canvas);
}

export async function renderRandomCharacterCardBlob(input: StudioListCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const family = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  const serif = "Georgia, 'Times New Roman', serif";
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#121024");
  bg.addColorStop(0.5, "#1f1938");
  bg.addColorStop(1, "#0d0b1a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 260, 40, w / 2, 260, 520);
  glow.addColorStop(0, "rgba(177,78,255,0.24)");
  glow.addColorStop(1, "rgba(177,78,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  roundRectPath(ctx, 56, 56, w - 112, h - 112, 36);
  ctx.strokeStyle = "rgba(177,78,255,0.46)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e9d5ff";
  ctx.font = `800 22px ${family}`;
  ctx.fillText(input.isShortlist ? "SAVED CHARACTER SHORTLIST" : `ROLL #${input.rollNumber}  ·  CHARACTER DOSSIERS`, w / 2, 132);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 50px ${serif}`;
  ctx.fillText("Random Characters", w / 2, 196);

  ctx.fillStyle = "#d8b4fe";
  ctx.font = `700 23px ${family}`;
  ctx.fillText((input.filterLabel || "Original Prompts, Traits & Hooks").toUpperCase().slice(0, 48), w / 2, 248);

  const visible = input.entries.slice(0, 6);
  const startY = 304;
  const gap = 20;
  const availableH = h - 170 - startY;
  const cardH = Math.min(220, Math.floor((availableH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((it, idx) => {
    const y = startY + idx * (cardH + gap);
    roundRectPath(ctx, 96, y, w - 192, cardH, 24);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = idx % 2 === 0 ? "rgba(177,78,255,0.44)" : "rgba(0,229,255,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.min(40, Math.max(28, Math.floor(cardH * 0.34)))}px ${serif}`;
    ctx.fillText(it.title.slice(0, 32), 134, y + cardH * 0.36);

    if (it.subtitle) {
      ctx.fillStyle = "#d8b4fe";
      ctx.font = `700 21px ${family}`;
      ctx.fillText(it.subtitle.slice(0, 56), 134, y + cardH * 0.62);
    }
    if (it.detail) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 19px ${family}`;
      ctx.fillText(it.detail.slice(0, 62), 134, y + cardH * 0.84);
    }
  });

  ctx.textAlign = "center";
  roundRectPath(ctx, 180, h - 134, w - 360, 62, 31);
  ctx.fillStyle = "rgba(177,78,255,0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 21px ${family}`;
  ctx.fillText("ZERO-WATERMARK CHARACTER CARD", w / 2, h - 103);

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
  options: { preferDownload?: boolean } = {},
): Promise<ExportCardResult> {
  if (!blob || typeof window === "undefined" || typeof document === "undefined") {
    return { status: "failed" };
  }
  const file = new File([blob], filename, { type: "image/png" });

  if (!options.preferDownload) {
    try {
      if (typeof navigator !== "undefined" && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText });
        return { status: "native" };
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return { status: "aborted" };
    }
  }

  let copiedImage = false;
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== "undefined"
    ) {
      copiedImage = await Promise.race([
        navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(() => true),
        new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 600)),
      ]);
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
