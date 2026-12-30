// 100% Browser-Local Watermark-Free 1080x1350 PNG Share Card Exporter for /random-job-generator.
// Zero server uploads, zero external fonts, zero AI, zero watermarks.

import {
  type CharacterJobProfile,
  type JobEntry,
  formatJobPay,
  BLS_PAY_SOURCE,
  getEducationMeta,
  getIndustryMeta,
} from "./randomJobs";

export const JOB_SHARE_CARD_WIDTH = 1080;
export const JOB_SHARE_CARD_HEIGHT = 1350;

export type JobShareCardPayload =
  | { kind: "spotlight"; job: JobEntry; badge: string }
  | { kind: "batch"; jobs: readonly JobEntry[]; filterSummary: string }
  | { kind: "character"; profile: CharacterJobProfile };

export function buildJobCardFilename(payload: JobShareCardPayload): string {
  const slugify = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "random-job";

  if (payload.kind === "spotlight") {
    return `random-job-${slugify(payload.job.title)}.png`;
  }
  if (payload.kind === "character") {
    return `character-job-${slugify(payload.profile.job.title)}.png`;
  }
  return `random-jobs-${payload.jobs.length}-list.png`;
}

export function triggerPngDownload(blob: Blob, filename: string): void {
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

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, -1)}…` : `${last}…`;
  }
  return lines;
}

function drawBackdrop(ctx: CanvasRenderingContext2D, accent: string): void {
  const w = JOB_SHARE_CARD_WIDTH;
  const h = JOB_SHARE_CARD_HEIGHT;

  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, "#080914");
  bgGrad.addColorStop(0.5, "#10142a");
  bgGrad.addColorStop(1, "#090b18");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const haloTop = ctx.createRadialGradient(w * 0.25, h * 0.16, 20, w * 0.25, h * 0.16, 520);
  haloTop.addColorStop(0, `${accent}26`);
  haloTop.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haloTop;
  ctx.fillRect(0, 0, w, h);

  const haloBot = ctx.createRadialGradient(w * 0.8, h * 0.82, 20, w * 0.8, h * 0.82, 480);
  haloBot.addColorStop(0, "rgba(255, 45, 120, 0.14)");
  haloBot.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = haloBot;
  ctx.fillRect(0, 0, w, h);

  // Outer card frame
  roundRect(ctx, 44, 44, w - 88, h - 88, 36);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent: string,
): number {
  ctx.font = "700 22px system-ui, -apple-system, sans-serif";
  const textW = ctx.measureText(text).width;
  const padX = 22;
  const pillW = textW + padX * 2;
  const pillH = 46;
  roundRect(ctx, x, y, pillW, pillH, 23);
  ctx.fillStyle = `${accent}22`;
  ctx.fill();
  ctx.strokeStyle = `${accent}80`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f1f5ff";
  ctx.textAlign = "left";
  ctx.fillText(text, x + padX, y + 30);
  return pillW;
}

/**
 * Renders a crisp, watermark-free 1080×1350 PNG Blob strictly in the browser.
 */
export async function renderJobShareCardBlob(
  payload: JobShareCardPayload,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = JOB_SHARE_CARD_WIDTH;
  canvas.height = JOB_SHARE_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = JOB_SHARE_CARD_WIDTH;
  const accent =
    payload.kind === "spotlight"
      ? getIndustryMeta(payload.job.industry).accent
      : payload.kind === "character"
        ? getIndustryMeta(payload.profile.job.industry).accent
        : "#00e5ff";

  drawBackdrop(ctx, accent);

  if (payload.kind === "spotlight") {
    const { job, badge } = payload;
    const ind = getIndustryMeta(job.industry);
    const edu = getEducationMeta(job.education);

    // Top badge
    ctx.textAlign = "center";
    ctx.fillStyle = accent;
    ctx.font = "800 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(badge.toUpperCase(), w / 2, 134);

    // Giant tactile emoji medallion
    roundRect(ctx, w / 2 - 96, 186, 192, 192, 48);
    ctx.fillStyle = `${accent}20`;
    ctx.fill();
    ctx.strokeStyle = `${accent}70`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.font = "96px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(job.emoji, w / 2, 314);

    // Job Title
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 62px system-ui, -apple-system, sans-serif";
    const titleLines = wrapLines(ctx, job.title, w - 180, 2);
    let y = 468;
    for (const line of titleLines) {
      ctx.fillText(line, w / 2, y);
      y += 74;
    }

    // Salary & Education Panel
    const panelY = Math.max(580, y + 18);
    roundRect(ctx, 92, panelY, w - 184, 176, 28);
    ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(`US MEDIAN PAY · ${BLS_PAY_SOURCE.shortName} ${BLS_PAY_SOURCE.period.toUpperCase()}`, 136, panelY + 50);

    ctx.fillStyle = "#00e5ff";
    ctx.font = "800 44px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(formatJobPay(job), 136, panelY + 110);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${ind.emoji} ${ind.label}   ·   🎓 ${edu.label}`, 136, panelY + 150);

    // Day-to-Day Summary Panel
    const descY = panelY + 212;
    roundRect(ctx, 92, descY, w - 184, 240, 28);
    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    ctx.fill();
    ctx.strokeStyle = `${accent}44`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.font = "700 20px system-ui, -apple-system, sans-serif";
    ctx.fillText("WHAT THEY DO EVERY DAY", 136, descY + 48);

    ctx.fillStyle = "#f1f5ff";
    ctx.font = "600 32px system-ui, -apple-system, sans-serif";
    const summaryLines = wrapLines(ctx, job.summary, w - 272, 4);
    summaryLines.forEach((line, idx) => {
      ctx.fillText(line, 136, descY + 102 + idx * 44);
    });

    // Workplace & Prop footer line
    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Signature Prop: ${job.signatureProp}`, w / 2, 1236);
  } else if (payload.kind === "character") {
    const { profile } = payload;
    const { job } = profile;
    const ind = getIndustryMeta(job.industry);
    const edu = getEducationMeta(job.education);

    ctx.textAlign = "left";
    ctx.fillStyle = accent;
    ctx.font = "800 22px system-ui, -apple-system, sans-serif";
    ctx.fillText("CHARACTER OCCUPATION DOSSIER", 92, 126);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 54px system-ui, -apple-system, sans-serif";
    const nameLines = wrapLines(ctx, profile.characterName, w - 184, 1);
    ctx.fillText(nameLines[0] ?? "Character Profile", 92, 194);

    // Job Banner
    roundRect(ctx, 92, 228, w - 184, 168, 28);
    ctx.fillStyle = `${accent}18`;
    ctx.fill();
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = "72px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(job.emoji, 132, 336);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 42px system-ui, -apple-system, sans-serif";
    ctx.fillText(wrapLines(ctx, job.title, w - 340, 1)[0] ?? job.title, 232, 300);

    ctx.fillStyle = "#00e5ff";
    ctx.font = "700 28px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(`${formatJobPay(job)}  ·  ${edu.shortLabel}`, 232, 344);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(ind.label, 232, 378);

    // Structured Dossier Rows
    const blocks: readonly [string, string][] = [
      ["DAY-TO-DAY ROLE", job.summary],
      ["EXPERIENCE & WORKPLACE", `${profile.experienceLevel} — ${profile.workplace}`],
      ["SIGNATURE PROP & QUIRK", `${profile.signatureProp} · ${profile.workQuirk}`],
      ["HIDDEN CAREER CONFLICT", profile.hiddenConflict],
      ["SCENE OPENING SPARK", profile.openingSpark],
    ];

    let curY = 424;
    for (const [label, body] of blocks) {
      const boxH = label === "SCENE OPENING SPARK" ? 184 : 148;
      roundRect(ctx, 92, curY, w - 184, boxH, 22);
      ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = label === "HIDDEN CAREER CONFLICT" ? "#ff6b9d" : accent;
      ctx.font = "800 18px system-ui, -apple-system, sans-serif";
      ctx.fillText(label, 124, curY + 38);

      ctx.fillStyle = "#f1f5ff";
      ctx.font = "600 24px system-ui, -apple-system, sans-serif";
      const lines = wrapLines(ctx, body, w - 248, label === "SCENE OPENING SPARK" ? 4 : 3);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 124, curY + 74 + idx * 33);
      });
      curY += boxH + 18;
    }
  } else {
    // Batch list card (shows up to 6 jobs cleanly)
    const shown = payload.jobs.slice(0, 6);
    ctx.textAlign = "left";
    ctx.fillStyle = "#00e5ff";
    ctx.font = "800 22px system-ui, -apple-system, sans-serif";
    ctx.fillText("RANDOM JOB GENERATOR · ROLLED LIST", 92, 126);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 48px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      payload.jobs.length > 6
        ? `${payload.jobs.length} Rolled Jobs (Top 6 Shown)`
        : `${payload.jobs.length} Rolled Random ${payload.jobs.length === 1 ? "Job" : "Jobs"}`,
      92,
      188,
    );

    drawPill(ctx, 92, 212, payload.filterSummary, "#00e5ff");

    let curY = 288;
    const rowH = 152;
    for (const job of shown) {
      const ind = getIndustryMeta(job.industry);
      roundRect(ctx, 92, curY, w - 184, rowH, 22);
      ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      ctx.fill();
      ctx.strokeStyle = `${ind.accent}44`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "44px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(job.emoji, 122, curY + 64);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 30px system-ui, -apple-system, sans-serif";
      ctx.fillText(wrapLines(ctx, job.title, 480, 1)[0] ?? job.title, 188, curY + 56);

      ctx.textAlign = "right";
      ctx.fillStyle = "#00e5ff";
      ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText(formatJobPay(job), w - 122, curY + 54);

      ctx.textAlign = "left";
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 22px system-ui, -apple-system, sans-serif";
      const lines = wrapLines(ctx, job.summary, w - 310, 2);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 188, curY + 94 + idx * 30);
      });

      curY += rowH + 16;
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Pay: ${BLS_PAY_SOURCE.shortName} US annual median wage, ${BLS_PAY_SOURCE.period}`, w / 2, 1256);
  }

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}
