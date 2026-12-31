// Pure browser-local HTML5 Canvas 2D 1080x1350 (4:5) Round Robin Schedule & Standings Poster.
// STRICTLY ZERO WATERMARK, zero external fonts, zero external images.

import {
  countScoredMatches,
  parseScoreValue,
  type RoundRobinSchedule,
  type ScoreMap,
  type StandingsRow,
} from "@/lib/roundRobin";

export const RR_POSTER_WIDTH = 1080;
export const RR_POSTER_HEIGHT = 1350;

export interface RoundRobinPosterInput {
  title: string;
  teams: readonly string[];
  schedule: RoundRobinSchedule;
  scores: ScoreMap;
  standings: readonly StandingsRow[];
  focusRound?: number | null;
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

export function renderRoundRobinPosterBlob(input: RoundRobinPosterInput): Promise<Blob | null> {
  if (typeof document === "undefined") return Promise.resolve(null);
  const w = RR_POSTER_WIDTH;
  const h = RR_POSTER_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);

  const fontSans = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const fontMono = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "#070914");
  bgGrad.addColorStop(0.55, "#0d1226");
  bgGrad.addColorStop(1, "#090b18");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Ambient subtle top/bottom glow accents
  const glowTop = ctx.createRadialGradient(220, 120, 10, 220, 120, 420);
  glowTop.addColorStop(0, "rgba(0, 229, 255, 0.16)");
  glowTop.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glowTop;
  ctx.fillRect(0, 0, w, 540);

  const glowBot = ctx.createRadialGradient(w - 180, h - 180, 10, w - 180, h - 180, 460);
  glowBot.addColorStop(0, "rgba(255, 45, 120, 0.13)");
  glowBot.addColorStop(1, "rgba(255, 45, 120, 0)");
  ctx.fillStyle = glowBot;
  ctx.fillRect(0, h - 560, w, 560);

  // Outer frame
  roundRect(ctx, 36, 36, w - 72, h - 72, 32);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top accent bar
  const barGrad = ctx.createLinearGradient(72, 0, w - 72, 0);
  barGrad.addColorStop(0, "#ff2d78");
  barGrad.addColorStop(0.5, "#b14eff");
  barGrad.addColorStop(1, "#00e5ff");
  roundRect(ctx, 72, 68, w - 144, 6, 3);
  ctx.fillStyle = barGrad;
  ctx.fill();

  const { title, teams, schedule, scores, standings } = input;
  const scoredCount = countScoredMatches(schedule.rounds, scores);
  const formatText = schedule.format === "double" ? "DOUBLE ROUND ROBIN" : "SINGLE ROUND ROBIN";

  // Header badge + Title
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#00e5ff";
  ctx.font = `800 22px ${fontMono}`;
  ctx.fillText(
    `${formatText}  ·  ${schedule.teamCount} TEAMS  ·  ${schedule.totalRounds} ROUNDS${schedule.isOdd ? "  ·  AUTO BYE" : ""}`,
    72,
    120,
  );

  ctx.fillStyle = "#eef2ff";
  ctx.font = `800 50px ${fontSans}`;
  ctx.fillText(fitText(ctx, title || "Round Robin Schedule", w - 144), 72, 184);

  // Section 1: Standings Card
  const tableX = 72;
  const tableY = 216;
  const tableW = w - 144;
  const visibleStandings = standings.slice(0, 8);
  const rowH = 48;
  const tableH = 98 + visibleStandings.length * rowH + (standings.length > 8 ? 30 : 10);

  roundRect(ctx, tableX, tableY, tableW, tableH, 24);
  ctx.fillStyle = "rgba(14, 18, 36, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.24)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#eef2ff";
  ctx.font = `800 24px ${fontSans}`;
  ctx.fillText("STANDINGS TABLE", tableX + 28, tableY + 42);

  ctx.textAlign = "right";
  ctx.fillStyle = "#a8b3cf";
  ctx.font = `700 20px ${fontMono}`;
  ctx.fillText(`${scoredCount}/${schedule.totalMatches} PLAYED`, tableX + tableW - 28, tableY + 42);

  // Table column headers
  const colRank = tableX + 32;
  const colTeam = tableX + 94;
  const colP = tableX + 540;
  const colWDL = tableX + 660;
  const colGD = tableX + 792;
  const colPts = tableX + tableW - 28;

  const headY = tableY + 80;
  ctx.textAlign = "left";
  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 18px ${fontMono}`;
  ctx.fillText("#", colRank, headY);
  ctx.fillText("TEAM", colTeam, headY);
  ctx.textAlign = "right";
  ctx.fillText("P", colP, headY);
  ctx.fillText("W-D-L", colWDL, headY);
  ctx.fillText("GD", colGD, headY);
  ctx.fillText("PTS", colPts, headY);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tableX + 24, headY + 12);
  ctx.lineTo(tableX + tableW - 24, headY + 12);
  ctx.stroke();

  visibleStandings.forEach((row, idx) => {
    const ry = headY + 46 + idx * rowH;
    if (idx === 0 && scoredCount > 0) {
      roundRect(ctx, tableX + 16, ry - 30, tableW - 32, 42, 12);
      ctx.fillStyle = "rgba(0, 229, 255, 0.11)";
      ctx.fill();
    } else if (idx % 2 === 1) {
      roundRect(ctx, tableX + 16, ry - 30, tableW - 32, 42, 10);
      ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
      ctx.fill();
    }

    ctx.textAlign = "left";
    ctx.fillStyle = idx === 0 && scoredCount > 0 ? "#ffe234" : "#cbd5e1";
    ctx.font = `800 22px ${fontMono}`;
    ctx.fillText(String(row.rank), colRank, ry);

    ctx.fillStyle = "#eef2ff";
    ctx.font = `700 23px ${fontSans}`;
    ctx.fillText(fitText(ctx, row.team, 380), colTeam, ry);

    ctx.textAlign = "right";
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 21px ${fontMono}`;
    ctx.fillText(String(row.played), colP, ry);
    ctx.fillText(`${row.won}-${row.drawn}-${row.lost}`, colWDL, ry);
    ctx.fillStyle = row.gd > 0 ? "#6ee7b7" : row.gd < 0 ? "#fda4af" : "#cbd5e1";
    ctx.fillText(row.gd > 0 ? `+${row.gd}` : String(row.gd), colGD, ry);

    ctx.fillStyle = idx === 0 && scoredCount > 0 ? "#00e5ff" : "#eef2ff";
    ctx.font = `800 23px ${fontMono}`;
    ctx.fillText(String(row.pts), colPts, ry);
  });

  if (standings.length > 8) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#a8b3cf";
    ctx.font = `600 18px ${fontSans}`;
    ctx.fillText(
      `+${standings.length - 8} more teams in full schedule`,
      tableX + tableW / 2,
      tableY + tableH - 12,
    );
  }

  // Section 2: Schedule Preview Card
  const schedY = tableY + tableH + 26;
  const footerH = 84;
  const schedH = Math.max(240, h - schedY - footerH - 54);

  roundRect(ctx, tableX, schedY, tableW, schedH, 24);
  ctx.fillStyle = "rgba(14, 18, 36, 0.88)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Select up to 2 rounds to feature cleanly in a 2-column grid (starting at focusRound or Round 1)
  const startIdx =
    input.focusRound && input.focusRound >= 1 && input.focusRound <= schedule.rounds.length
      ? input.focusRound - 1
      : 0;
  const featuredRounds = schedule.rounds.slice(startIdx, startIdx + 2);
  if (featuredRounds.length === 1 && startIdx > 0) {
    featuredRounds.unshift(schedule.rounds[startIdx - 1]);
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#eef2ff";
  ctx.font = `800 24px ${fontSans}`;
  const roundRangeLabel =
    featuredRounds.length === 2
      ? `SCHEDULE · ROUNDS ${featuredRounds[0].round}–${featuredRounds[1].round} OF ${schedule.totalRounds}`
      : `SCHEDULE · ROUND ${featuredRounds[0]?.round ?? 1} OF ${schedule.totalRounds}`;
  ctx.fillText(roundRangeLabel, tableX + 28, schedY + 42);

  const colGap = 24;
  const colW = featuredRounds.length === 2 ? (tableW - 56 - colGap) / 2 : tableW - 56;
  const maxMatchesPerCol = Math.max(3, Math.floor((schedH - 122) / 48));

  featuredRounds.forEach((rd, colIdx) => {
    const cx = tableX + 28 + colIdx * (colW + colGap);
    let cy = schedY + 82;

    // Round subheader
    ctx.textAlign = "left";
    ctx.fillStyle = "#00e5ff";
    ctx.font = `800 20px ${fontMono}`;
    const legTag = schedule.format === "double" ? ` · LEG ${rd.leg}` : "";
    ctx.fillText(`ROUND ${rd.round}${legTag}`, cx, cy);

    if (rd.bye !== null) {
      ctx.textAlign = "right";
      ctx.fillStyle = "#fde68a";
      ctx.font = `700 17px ${fontSans}`;
      ctx.fillText(fitText(ctx, `BYE: ${teams[rd.bye] ?? ""}`, colW * 0.56), cx + colW, cy);
    }

    cy += 16;
    const shown = rd.matches.slice(0, maxMatchesPerCol);
    shown.forEach((m) => {
      roundRect(ctx, cx, cy, colW, 40, 10);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const sc = scores[m.id];
      const hs = sc ? parseScoreValue(sc.home) : null;
      const as = sc ? parseScoreValue(sc.away) : null;
      const hasScore = hs !== null && as !== null;
      const midText = hasScore ? `${hs} - ${as}` : "vs";

      const halfNameW = (colW - 96) / 2;
      ctx.textBaseline = "middle";
      ctx.textAlign = "right";
      ctx.fillStyle = hasScore && hs > as ? "#6ee7b7" : "#eef2ff";
      ctx.font = `700 19px ${fontSans}`;
      ctx.fillText(fitText(ctx, teams[m.home] ?? "", halfNameW), cx + colW / 2 - 40, cy + 20);

      ctx.textAlign = "center";
      ctx.fillStyle = hasScore ? "#00e5ff" : "#94a3b8";
      ctx.font = `800 18px ${fontMono}`;
      ctx.fillText(midText, cx + colW / 2, cy + 20);

      ctx.textAlign = "left";
      ctx.fillStyle = hasScore && as > hs ? "#6ee7b7" : "#eef2ff";
      ctx.font = `700 19px ${fontSans}`;
      ctx.fillText(fitText(ctx, teams[m.away] ?? "", halfNameW), cx + colW / 2 + 40, cy + 20);

      ctx.textBaseline = "alphabetic";
      cy += 48;
    });

    if (rd.matches.length > shown.length) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#a8b3cf";
      ctx.font = `600 16px ${fontSans}`;
      ctx.fillText(`+${rd.matches.length - shown.length} more matches`, cx + colW / 2, cy + 16);
    }
  });

  // Zero-watermark clean stats footer pill
  const footY = h - 118;
  roundRect(ctx, 110, footY, w - 220, 56, 28);
  ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#eef2ff";
  ctx.font = `800 20px ${fontMono}`;
  const leader = scoredCount > 0 && standings[0] ? `  ·  LEADER: ${standings[0].team.toUpperCase()}` : "";
  ctx.fillText(
    fitText(ctx, `CIRCLE-METHOD SCHEDULE  ·  ${schedule.totalMatches} MATCHES${leader}`, w - 260),
    w / 2,
    footY + 28,
  );

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}
