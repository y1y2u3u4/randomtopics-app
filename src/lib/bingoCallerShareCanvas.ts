// Pure browser-local HTML5 Canvas 2D 1080x1350 (4:5) Bingo Caller Game Summary Poster.
// Strictly watermark-free (zero URLs, zero domain stamps), zero external fonts, zero external images.

import {
  BINGO_LETTERS,
  BINGO_LETTER_STYLES,
  formatBallCall,
  getModeLabel,
  getModeRange,
  getRecentCalls,
  type BingoMode,
} from "@/lib/bingoCaller";

export const BINGO_POSTER_WIDTH = 1080;
export const BINGO_POSTER_HEIGHT = 1350;

export interface BingoCallerPosterInput {
  gameTitle: string;
  mode: BingoMode;
  customMin: number;
  customMax: number;
  called: readonly number[];
  showUkCalls?: boolean;
}

function roundRect(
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

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 2 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function drawGlossyBall(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  ringColor: string,
  letter: string | null,
  num: number,
  fontSans: string,
  fontMono: string,
): void {
  ctx.save();

  // Outer drop shadow glow
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.fillStyle = `${ringColor}33`;
  ctx.fill();

  // Glossy colored outer shell
  const grad = ctx.createRadialGradient(
    cx - radius * 0.32,
    cy - radius * 0.32,
    radius * 0.1,
    cx,
    cy,
    radius,
  );
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.18, ringColor);
  grad.addColorStop(1, "#0b1224");
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = Math.max(2, radius * 0.04);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.stroke();

  // High-contrast crisp white inner medallion
  const innerR = radius * 0.68;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (letter) {
    ctx.fillStyle = ringColor;
    ctx.font = `900 ${Math.round(radius * 0.34)}px ${fontSans}`;
    ctx.fillText(letter, cx, cy - radius * 0.25);
    ctx.fillStyle = "#090d1b";
    ctx.font = `900 ${Math.round(radius * 0.56)}px ${fontMono}`;
    ctx.fillText(String(num), cx, cy + radius * 0.16);
  } else {
    ctx.fillStyle = "#090d1b";
    ctx.font = `900 ${Math.round(radius * 0.64)}px ${fontMono}`;
    ctx.fillText(String(num), cx, cy + 2);
  }

  ctx.restore();
}

export function renderBingoCallerPosterBlob(
  input: BingoCallerPosterInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  const w = BINGO_POSTER_WIDTH;
  const h = BINGO_POSTER_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const fontSans = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  const range = getModeRange(input.mode, input.customMin, input.customMax);
  const modeLabel = getModeLabel(input.mode, range.min, range.max);
  const title = input.gameTitle.trim() || "Bingo Night";
  const calledSet = new Set(input.called);
  const latestNum = input.called.length > 0 ? input.called[input.called.length - 1] : null;
  const recentPrev = getRecentCalls(input.called, 5, true);

  // Arcade dark backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#070914");
  bg.addColorStop(0.5, "#0f152c");
  bg.addColorStop(1, "#080b18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ambient corner glows
  const glowA = ctx.createRadialGradient(220, 180, 20, 220, 180, 440);
  glowA.addColorStop(0, "rgba(0, 229, 255, 0.16)");
  glowA.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, w, 640);

  const glowB = ctx.createRadialGradient(w - 200, h - 220, 20, w - 200, h - 220, 460);
  glowB.addColorStop(0, "rgba(255, 45, 120, 0.14)");
  glowB.addColorStop(1, "rgba(255, 45, 120, 0)");
  ctx.fillStyle = glowB;
  ctx.fillRect(0, h - 640, w, 640);

  // Outer rounded frame
  roundRect(ctx, 38, 38, w - 76, h - 76, 36);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top neon accent strip
  const bar = ctx.createLinearGradient(76, 0, w - 76, 0);
  bar.addColorStop(0, "#00c8f0");
  bar.addColorStop(0.25, "#ff3b7f");
  bar.addColorStop(0.5, "#10b981");
  bar.addColorStop(0.75, "#f59e0b");
  bar.addColorStop(1, "#a855f7");
  roundRect(ctx, 76, 68, w - 152, 8, 4);
  ctx.fillStyle = bar;
  ctx.fill();

  // Header metadata
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 22px ${fontMono}`;
  ctx.fillText(`BINGO CALLER SUMMARY  ·  ${modeLabel.toUpperCase()}`, w / 2, 120);

  ctx.fillStyle = "#f8fafc";
  ctx.font = `900 52px ${fontSans}`;
  ctx.fillText(fitText(ctx, title, w - 160), w / 2, 186);

  // Hero latest ball + stats card
  roundRect(ctx, 76, 214, w - 152, 230, 28);
  ctx.fillStyle = "rgba(15, 22, 46, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (latestNum !== null) {
    const info = formatBallCall(latestNum, input.mode, {
      showUkCalls: input.showUkCalls,
      customMin: range.min,
    });
    drawGlossyBall(ctx, 210, 329, 86, info.style.ring, info.letter, info.number, fontSans, fontMono);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#94a3b8";
    ctx.font = `800 20px ${fontMono}`;
    ctx.fillText(`LATEST CALL · #${input.called.length} OF ${range.total}`, 332, 272);

    ctx.fillStyle = "#ffffff";
    ctx.font = `900 60px ${fontSans}`;
    ctx.fillText(info.fullLabel, 332, 338);

    if (input.mode === "90" && input.showUkCalls && info.nickname) {
      ctx.fillStyle = "#fde047";
      ctx.font = `700 24px ${fontSans}`;
      ctx.fillText(`“${info.nickname}”`, 332, 376);
    } else {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `700 24px ${fontSans}`;
      ctx.fillText(
        `${range.total - input.called.length} balls remaining in cage`,
        332,
        376,
      );
    }

    // Recent previous 5 balls row
    ctx.fillStyle = "#94a3b8";
    ctx.font = `700 18px ${fontMono}`;
    ctx.fillText("PREVIOUS:", 332, 420);
    if (recentPrev.length === 0) {
      ctx.fillStyle = "#64748b";
      ctx.font = `700 18px ${fontMono}`;
      ctx.fillText("First ball of the round", 456, 420);
    } else {
      recentPrev.forEach((n, idx) => {
        const prevInfo = formatBallCall(n, input.mode, { customMin: range.min });
        const px = 472 + idx * 96;
        roundRect(ctx, px - 36, 396, 82, 34, 17);
        ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
        ctx.fill();
        ctx.strokeStyle = prevInfo.style.ring;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f8fafc";
        ctx.font = `800 18px ${fontMono}`;
        ctx.fillText(prevInfo.shortLabel, px + 5, 413);
      });
    }
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#eef2ff";
    ctx.font = `800 36px ${fontSans}`;
    ctx.fillText("Ready to Call — 0 Balls Drawn", w / 2, 314);
    ctx.fillStyle = "#94a3b8";
    ctx.font = `700 22px ${fontMono}`;
    ctx.fillText(`${range.total} BALLS LOADED IN CAGE (${range.min}–${range.max})`, w / 2, 362);
  }

  // Master Flashboard Matrix
  const boardX = 76;
  const boardY = 472;
  const boardW = w - 152;
  const boardH = 714;
  roundRect(ctx, boardX, boardY, boardW, boardH, 28);
  ctx.fillStyle = "rgba(12, 18, 38, 0.94)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `800 19px ${fontMono}`;
  ctx.fillText("FLASHBOARD CALL SHEET", boardX + 28, boardY + 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "#00e5ff";
  ctx.fillText(`${input.called.length} CALLED · ${range.total - input.called.length} LEFT`, boardX + boardW - 28, boardY + 42);

  const innerX = boardX + 26;
  const innerY = boardY + 62;
  const innerW = boardW - 52;
  const innerH = boardH - 86;

  if (input.mode === "75") {
    // 5 rows (B-I-N-G-O) x 15 numbers per row, split cleanly as 1 header + 15 cells
    const rowGap = 14;
    const rowH = Math.floor((innerH - rowGap * 4) / 5);
    const headerW = 62;
    const cellGap = 6;
    const cellW = Math.floor((innerW - headerW - 12 - cellGap * 14) / 15);

    BINGO_LETTERS.forEach((letter, rowIdx) => {
      const y = innerY + rowIdx * (rowH + rowGap);
      const st = BINGO_LETTER_STYLES[letter];

      // Letter header tile
      roundRect(ctx, innerX, y, headerW, rowH, 14);
      ctx.fillStyle = st.badgeBg;
      ctx.fill();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 34px ${fontSans}`;
      ctx.fillText(letter, innerX + headerW / 2, y + rowH / 2 + 1);

      for (let col = 0; col < 15; col++) {
        const num = rowIdx * 15 + col + 1;
        const x = innerX + headerW + 12 + col * (cellW + cellGap);
        const isCalled = calledSet.has(num);
        const isLatest = num === latestNum;

        roundRect(ctx, x, y, cellW, rowH, 10);
        if (isLatest) {
          ctx.fillStyle = st.ring;
          ctx.fill();
          ctx.strokeStyle = "#fde047";
          ctx.lineWidth = 3;
          ctx.stroke();
        } else if (isCalled) {
          ctx.fillStyle = st.boardActiveBg;
          ctx.fill();
          ctx.strokeStyle = st.boardActiveBorder;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = isLatest ? "#060913" : isCalled ? "#ffffff" : "#475569";
        ctx.font = `800 21px ${fontMono}`;
        ctx.fillText(String(num), x + cellW / 2, y + rowH / 2 + 1);
      }
    });
  } else {
    // 90-ball (9x10) or Custom (auto-fit grid up to 200 cells)
    const count = range.total;
    const cols = count <= 40 ? 8 : count <= 100 ? 10 : 14;
    const rows = Math.ceil(count / cols);
    const gap = count > 100 ? 5 : 8;
    const cellW = Math.floor((innerW - gap * (cols - 1)) / cols);
    const cellH = Math.floor((innerH - gap * (rows - 1)) / rows);
    const fontSize = Math.max(14, Math.min(26, Math.floor(Math.min(cellW, cellH) * 0.44)));

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let i = 0; i < count; i++) {
      const num = range.min + i;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = innerX + col * (cellW + gap);
      const y = innerY + row * (cellH + gap);
      const isCalled = calledSet.has(num);
      const isLatest = num === latestNum;
      const info = formatBallCall(num, input.mode, { customMin: range.min });

      roundRect(ctx, x, y, cellW, cellH, count > 100 ? 7 : 11);
      if (isLatest) {
        ctx.fillStyle = info.style.ring;
        ctx.fill();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (isCalled) {
        ctx.fillStyle = info.style.boardActiveBg;
        ctx.fill();
        ctx.strokeStyle = info.style.boardActiveBorder;
        ctx.lineWidth = 1.75;
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = isLatest ? "#060913" : isCalled ? "#ffffff" : "#475569";
      ctx.font = `800 ${fontSize}px ${fontMono}`;
      ctx.fillText(String(num), x + cellW / 2, y + cellH / 2 + 1);
    }
  }

  // Clean watermark-free functional footer pill (zero domain URLs)
  roundRect(ctx, 136, h - 124, w - 272, 56, 28);
  ctx.fillStyle = "rgba(0, 229, 255, 0.10)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#e2e8f0";
  ctx.font = `800 20px ${fontMono}`;
  ctx.fillText(
    `${modeLabel.toUpperCase()}  ·  ${input.called.length} OF ${range.total} BALLS CALLED`,
    w / 2,
    h - 96,
  );

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}
