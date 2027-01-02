// Pure browser-local HTML5 Canvas 2D 1080x1350 (4:5) Victory / Scoreboard Card for /jeopardy-game-maker.
// Zero watermarks, zero external fonts/images, classic blue-and-gold studio aesthetic with clean randomtopics.app footer.

import {
  formatCurrency,
  getBoardProgress,
  getTeamPalette,
  rankJeopardyTeams,
  type JeopardyCols,
  type JeopardyTeam,
} from "@/lib/jeopardyGame";

export const JEOPARDY_CARD_WIDTH = 1080;
export const JEOPARDY_CARD_HEIGHT = 1350;

export interface JeopardyVictoryCardInput {
  title: string;
  cols: JeopardyCols;
  categories: readonly string[];
  teams: readonly JeopardyTeam[];
  answered: Readonly<Record<string, boolean>>;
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

export function renderJeopardyVictoryCardBlob(
  input: JeopardyVictoryCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  const w = JEOPARDY_CARD_WIDTH;
  const h = JEOPARDY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const fontSans = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  // Classic royal navy & cobalt game-show backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#050b24");
  bg.addColorStop(0.45, "#0a1f6d");
  bg.addColorStop(1, "#060d2b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative board grid shimmer in top half
  ctx.strokeStyle = "rgba(255, 216, 77, 0.06)";
  ctx.lineWidth = 1.5;
  for (let gx = 80; gx < w - 60; gx += 180) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, 480);
    ctx.stroke();
  }
  for (let gy = 100; gy <= 460; gy += 90) {
    ctx.beginPath();
    ctx.moveTo(40, gy);
    ctx.lineTo(w - 40, gy);
    ctx.stroke();
  }

  // Stage spotlight radial glows
  const topGlow = ctx.createRadialGradient(w / 2, 160, 24, w / 2, 160, 520);
  topGlow.addColorStop(0, "rgba(255, 216, 77, 0.20)");
  topGlow.addColorStop(1, "rgba(255, 216, 77, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, 660);

  const bottomGlow = ctx.createRadialGradient(w / 2, h - 180, 20, w / 2, h - 180, 480);
  bottomGlow.addColorStop(0, "rgba(56, 232, 255, 0.14)");
  bottomGlow.addColorStop(1, "rgba(56, 232, 255, 0)");
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, h - 620, w, 620);

  // Outer studio gold double border
  roundRect(ctx, 36, 36, w - 72, h - 72, 36);
  ctx.strokeStyle = "rgba(255, 216, 77, 0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();

  roundRect(ctx, 48, 48, w - 96, h - 96, 28);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Top gold accent ribbon
  const ribbon = ctx.createLinearGradient(88, 0, w - 88, 0);
  ribbon.addColorStop(0, "#ffd84d");
  ribbon.addColorStop(0.5, "#fff3b0");
  ribbon.addColorStop(1, "#f59e0b");
  roundRect(ctx, 88, 76, w - 176, 8, 4);
  ctx.fillStyle = ribbon;
  ctx.fill();

  const progress = getBoardProgress(input.answered, input.cols);
  const ranked = rankJeopardyTeams(input.teams);
  const title = input.title.trim() || "Jeopardy-Style Quiz Board";

  // Top subtitle
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffd84d";
  ctx.font = `800 22px ${fontMono}`;
  ctx.fillText(
    `QUIZ BOARD SCOREBOARD  ·  ${input.cols}×5  ·  ${progress.answeredCount}/${progress.totalCount} CLUES PLAYED`,
    w / 2,
    132,
  );

  // Board Title
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 54px ${fontSans}`;
  ctx.fillText(fitText(ctx, title, w - 156), w / 2, 206);

  // Champion / Status spotlight banner
  const top = ranked[0];
  let bannerText = `${ranked.length} TEAMS · READY TO PLAY`;
  let bannerColor = "#dbeafe";
  let bannerBorder = "rgba(56, 232, 255, 0.45)";
  if (top?.isLeader) {
    bannerText = `★ CHAMPION: ${top.name.toUpperCase()} (${formatCurrency(top.score)})`;
    bannerColor = "#ffd84d";
    bannerBorder = "rgba(255, 216, 77, 0.72)";
  } else if (top?.isTiedLeader) {
    const tiedNames = ranked
      .filter((t) => t.isTiedLeader)
      .slice(0, 3)
      .map((t) => t.name)
      .join(" & ");
    bannerText = `TIED AT ${formatCurrency(top.score)}: ${tiedNames.toUpperCase()}`;
    bannerColor = "#7ef6ff";
    bannerBorder = "rgba(56, 232, 255, 0.65)";
  }

  ctx.font = `800 24px ${fontMono}`;
  const pillW = Math.min(w - 152, Math.max(460, ctx.measureText(bannerText).width + 72));
  roundRect(ctx, (w - pillW) / 2, 232, pillW, 56, 28);
  ctx.fillStyle = "rgba(5, 13, 45, 0.85)";
  ctx.fill();
  ctx.strokeStyle = bannerBorder;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.fillStyle = bannerColor;
  ctx.fillText(fitText(ctx, bannerText, pillW - 44), w / 2, 260);

  // Category chips row
  const activeCategories = input.categories.slice(0, input.cols);
  const chipGap = 12;
  const chipAreaW = w - 152;
  const chipW = (chipAreaW - chipGap * (activeCategories.length - 1)) / Math.max(1, activeCategories.length);
  const chipY = 316;
  const chipH = 54;
  activeCategories.forEach((catName, idx) => {
    const cx = 76 + idx * (chipW + chipGap);
    roundRect(ctx, cx, chipY, chipW, chipH, 12);
    ctx.fillStyle = "rgba(11, 34, 122, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 216, 77, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#eef4ff";
    ctx.font = `800 ${activeCategories.length === 6 ? 15 : 17}px ${fontSans}`;
    ctx.fillText(fitText(ctx, catName.toUpperCase(), chipW - 18), cx + chipW / 2, chipY + chipH / 2);
  });

  // Ranked team standings cards (2–6 teams)
  const boardX = 76;
  const boardY = 404;
  const boardW = w - 152;
  const availableH = h - boardY - 154;
  const rowGap = ranked.length <= 3 ? 28 : ranked.length === 4 ? 22 : 16;
  const rowH = Math.min(182, Math.floor((availableH - rowGap * (ranked.length - 1)) / ranked.length));

  ranked.forEach((team, idx) => {
    const y = boardY + idx * (rowH + rowGap);
    const pal = getTeamPalette(team.colorId);
    const isChamp = team.isLeader || team.isTiedLeader;

    roundRect(ctx, boardX, y, boardW, rowH, 26);
    ctx.fillStyle = isChamp ? "rgba(14, 36, 114, 0.96)" : "rgba(8, 20, 64, 0.90)";
    ctx.fill();
    ctx.strokeStyle = isChamp ? "#ffd84d" : "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = isChamp ? 3.5 : 1.75;
    ctx.stroke();

    // Left accent strip
    roundRect(ctx, boardX + 18, y + 18, 12, rowH - 36, 6);
    ctx.fillStyle = pal.swatch;
    ctx.fill();

    // Rank pill
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isChamp ? "#ffd84d" : "#a5b4d4";
    ctx.font = `900 ${rowH > 130 ? 38 : 30}px ${fontMono}`;
    ctx.fillText(`#${team.rank}`, boardX + 50, y + rowH / 2);

    // Team name
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${rowH > 130 ? 44 : 34}px ${fontSans}`;
    ctx.fillText(fitText(ctx, team.name, boardW - 430), boardX + 146, y + rowH / 2 - (isChamp && rowH > 125 ? 14 : 0));

    if (isChamp && rowH > 125) {
      ctx.fillStyle = "#ffd84d";
      ctx.font = `800 20px ${fontMono}`;
      ctx.fillText(team.isLeader ? "1ST PLACE WINNER" : "CO-CHAMPION", boardX + 146, y + rowH / 2 + 26);
    }

    // Score tile (classic blue & gold box)
    const scoreBoxW = 248;
    const scoreBoxH = rowH - 28;
    const scoreBoxX = boardX + boardW - scoreBoxW - 20;
    const scoreBoxY = y + 14;
    roundRect(ctx, scoreBoxX, scoreBoxY, scoreBoxW, scoreBoxH, 18);
    ctx.fillStyle = "#06113b";
    ctx.fill();
    ctx.strokeStyle = isChamp ? "rgba(255, 216, 77, 0.7)" : `${pal.accent}66`;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const scoreText = formatCurrency(team.score);
    const digitSize =
      scoreText.length >= 7
        ? Math.min(40, rowH * 0.36)
        : scoreText.length >= 6
          ? Math.min(48, rowH * 0.42)
          : Math.min(58, rowH * 0.48);
    ctx.textAlign = "center";
    ctx.fillStyle = team.score < 0 ? "#fda4af" : "#ffd84d";
    ctx.font = `900 ${Math.round(digitSize)}px ${fontMono}`;
    ctx.fillText(scoreText, scoreBoxX + scoreBoxW / 2, scoreBoxY + scoreBoxH / 2 + 2);
  });

  // Clean minimal footer (zero watermark)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText("randomtopics.app", w / 2, h - 88);

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}
