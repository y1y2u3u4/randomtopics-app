// Pure browser-local HTML5 Canvas 2D 1080x1350 (4:5) Online Scoreboard Match Report Card.
// Zero external fonts, zero external images, crisp scoreboard aesthetic with minimal footer.

import {
  formatClockMs,
  getPaletteById,
  rankTeams,
  type PeriodLabel,
  type ScoreboardTeam,
} from "@/lib/onlineScoreboard";

export const SCOREBOARD_POSTER_WIDTH = 1080;
export const SCOREBOARD_POSTER_HEIGHT = 1350;

export interface ScoreboardPosterInput {
  title: string;
  teams: readonly ScoreboardTeam[];
  period: number;
  periodLabel: PeriodLabel;
  clockRemainingMs?: number;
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

export function renderScoreboardPosterBlob(input: ScoreboardPosterInput): Promise<Blob | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  const w = SCOREBOARD_POSTER_WIDTH;
  const h = SCOREBOARD_POSTER_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const fontSans = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  // Arena backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#070914");
  bg.addColorStop(0.5, "#0e142a");
  bg.addColorStop(1, "#080a16");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle corner glows
  const glowTop = ctx.createRadialGradient(210, 140, 20, 210, 140, 460);
  glowTop.addColorStop(0, "rgba(0, 229, 255, 0.16)");
  glowTop.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, w, 620);

  const glowBot = ctx.createRadialGradient(w - 180, h - 180, 20, w - 180, h - 180, 460);
  glowBot.addColorStop(0, "rgba(255, 79, 147, 0.15)");
  glowBot.addColorStop(1, "rgba(255, 79, 147, 0)");
  ctx.fillStyle = glowBot;
  ctx.fillRect(0, h - 620, w, 620);

  // Outer card frame
  roundRect(ctx, 38, 38, w - 76, h - 76, 36);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top neon accent bar
  const bar = ctx.createLinearGradient(76, 0, w - 76, 0);
  bar.addColorStop(0, "#00e5ff");
  bar.addColorStop(0.5, "#c084fc");
  bar.addColorStop(1, "#ff4f93");
  roundRect(ctx, 76, 72, w - 152, 7, 3.5);
  ctx.fillStyle = bar;
  ctx.fill();

  const ranked = rankTeams(input.teams);
  const title = input.title.trim() || "Game Night Scoreboard";
  const clockPart =
    typeof input.clockRemainingMs === "number"
      ? `  ·  CLOCK ${formatClockMs(input.clockRemainingMs)}`
      : "";

  // Header metadata
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 23px ${fontMono}`;
  ctx.fillText(
    `FINAL SCOREBOARD  ·  ${input.periodLabel.toUpperCase()} ${input.period}${clockPart}`,
    w / 2,
    126,
  );

  ctx.fillStyle = "#f8fafc";
  ctx.font = `900 54px ${fontSans}`;
  ctx.fillText(fitText(ctx, title, w - 156), w / 2, 198);

  // Leader / status pill
  const top = ranked[0];
  let statusBanner = `${ranked.length} TEAMS · MATCH IN PROGRESS`;
  let statusColor = "#cbd5e1";
  if (top?.isLeader) {
    statusBanner = `🏆 LEADER: ${top.name.toUpperCase()} (${top.score} PTS)`;
    statusColor = "#ffd84d";
  } else if (top?.isTiedLeader) {
    const tiedNames = ranked
      .filter((t) => t.isTiedLeader)
      .slice(0, 3)
      .map((t) => t.name)
      .join(" & ");
    statusBanner = `TIED AT ${top.score}: ${tiedNames.toUpperCase()}`;
    statusColor = "#00e5ff";
  }

  ctx.font = `800 22px ${fontMono}`;
  const pillW = Math.min(w - 168, Math.max(400, ctx.measureText(statusBanner).width + 64));
  roundRect(ctx, (w - pillW) / 2, 224, pillW, 50, 25);
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fill();
  ctx.strokeStyle = top?.isLeader ? "rgba(255, 216, 77, 0.45)" : "rgba(0, 229, 255, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textBaseline = "middle";
  ctx.fillStyle = statusColor;
  ctx.fillText(fitText(ctx, statusBanner, pillW - 40), w / 2, 249);

  // Main scoreboard area
  if (input.teams.length === 2) {
    // Dramatic head-to-head split-flap tiles for 2 teams
    const cardY = 326;
    const cardW = 434;
    const cardH = 660;
    const gap = 48;
    const leftX = (w - (cardW * 2 + gap)) / 2;

    input.teams.forEach((team, idx) => {
      const x = leftX + idx * (cardW + gap);
      const pal = getPaletteById(team.colorId);
      const rankInfo = ranked.find((r) => r.id === team.id);
      const isWinner = Boolean(rankInfo?.isLeader);

      roundRect(ctx, x, cardY, cardW, cardH, 34);
      ctx.fillStyle = "rgba(15, 22, 46, 0.94)";
      ctx.fill();
      ctx.strokeStyle = isWinner ? pal.accent : "rgba(255, 255, 255, 0.16)";
      ctx.lineWidth = isWinner ? 4 : 2;
      ctx.stroke();

      // Top team stripe
      roundRect(ctx, x + 28, cardY + 28, cardW - 56, 12, 6);
      ctx.fillStyle = pal.swatch;
      ctx.fill();

      // Team name
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 42px ${fontSans}`;
      ctx.fillText(fitText(ctx, team.name, cardW - 56), x + cardW / 2, cardY + 104);

      // Flip-card score well
      const wellX = x + 32;
      const wellY = cardY + 168;
      const wellW = cardW - 64;
      const wellH = 360;
      roundRect(ctx, wellX, wellY, wellW, wellH, 28);
      ctx.fillStyle = "#080d1d";
      ctx.fill();
      ctx.strokeStyle = `${pal.accent}66`;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Mechanical split-flap center seam
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wellX + 12, wellY + wellH / 2);
      ctx.lineTo(wellX + wellW - 12, wellY + wellH / 2);
      ctx.stroke();

      // Giant high-contrast score digits
      const scoreStr = String(team.score);
      const digitSize = scoreStr.length >= 4 ? 116 : scoreStr.length === 3 ? 156 : 196;
      ctx.fillStyle = pal.digit;
      ctx.font = `900 ${digitSize}px ${fontMono}`;
      ctx.fillText(scoreStr, x + cardW / 2, wellY + wellH / 2 + 6);

      // Bottom rank tag
      ctx.fillStyle = isWinner ? "#ffd84d" : "#94a3b8";
      ctx.font = `800 26px ${fontMono}`;
      const badge = isWinner
        ? "★ 1ST PLACE"
        : rankInfo?.isTiedLeader
          ? "TIED #1"
          : `RANK #${rankInfo?.rank ?? idx + 1}`;
      ctx.fillText(badge, x + cardW / 2, cardY + cardH - 58);
    });

    // Center VS badge
    ctx.beginPath();
    ctx.arc(w / 2, cardY + cardH / 2, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#111730";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#eef2ff";
    ctx.font = `900 28px ${fontMono}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VS", w / 2, cardY + cardH / 2 + 1);
  } else {
    // Clean ranked leaderboard cards for 3–8 teams
    const boardX = 76;
    const boardY = 308;
    const boardW = w - 152;
    const availableH = h - boardY - 178;
    const rowGap = ranked.length <= 4 ? 22 : ranked.length <= 6 ? 16 : 12;
    const rowH = Math.min(144, Math.floor((availableH - rowGap * (ranked.length - 1)) / ranked.length));

    ranked.forEach((team, idx) => {
      const y = boardY + idx * (rowH + rowGap);
      const pal = getPaletteById(team.colorId);
      const isWinner = team.isLeader;

      roundRect(ctx, boardX, y, boardW, rowH, 24);
      ctx.fillStyle = isWinner ? "rgba(18, 30, 58, 0.96)" : "rgba(14, 20, 42, 0.90)";
      ctx.fill();
      ctx.strokeStyle = isWinner ? pal.accent : "rgba(255, 255, 255, 0.13)";
      ctx.lineWidth = isWinner ? 3 : 1.75;
      ctx.stroke();

      // Left team color stripe
      roundRect(ctx, boardX + 16, y + 16, 12, rowH - 32, 6);
      ctx.fillStyle = pal.swatch;
      ctx.fill();

      // Rank badge
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isWinner ? "#ffd84d" : "#94a3b8";
      ctx.font = `900 ${rowH > 110 ? 34 : 28}px ${fontMono}`;
      ctx.fillText(`#${team.rank}`, boardX + 48, y + rowH / 2);

      // Team name
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 ${rowH > 110 ? 40 : 32}px ${fontSans}`;
      ctx.fillText(fitText(ctx, team.name, boardW - 350), boardX + 136, y + rowH / 2);

      // Right flip-card score box
      const scoreBoxW = 176;
      const scoreBoxH = rowH - 24;
      const scoreBoxX = boardX + boardW - scoreBoxW - 18;
      const scoreBoxY = y + 12;
      roundRect(ctx, scoreBoxX, scoreBoxY, scoreBoxW, scoreBoxH, 16);
      ctx.fillStyle = "#080d1d";
      ctx.fill();
      ctx.strokeStyle = `${pal.accent}55`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.10)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(scoreBoxX + 10, scoreBoxY + scoreBoxH / 2);
      ctx.lineTo(scoreBoxX + scoreBoxW - 10, scoreBoxY + scoreBoxH / 2);
      ctx.stroke();

      const scoreText = String(team.score);
      const digitFont =
        scoreText.length >= 4 ? Math.min(44, rowH * 0.44) : Math.min(62, rowH * 0.54);
      ctx.textAlign = "center";
      ctx.fillStyle = pal.digit;
      ctx.font = `900 ${Math.round(digitFont)}px ${fontMono}`;
      ctx.fillText(scoreText, scoreBoxX + scoreBoxW / 2, scoreBoxY + scoreBoxH / 2 + 2);
    });
  }

  // Minimal clean footer
  const footY = h - 116;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 22px ${fontMono}`;
  ctx.fillText("randomtopics.app", w / 2, footY + 18);

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}
