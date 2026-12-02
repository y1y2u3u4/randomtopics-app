// Draws the Friends Wrapped story cards (1080×1920) on a canvas. The on-page
// preview IS this canvas, so what people see is exactly what they download.
// System fonts only — web fonts aren't guaranteed to be loaded at draw time.

import { THEMES, TAG_LABELS, type Theme } from "@/data/generators/friendsWrapped";
import {
  awardsFor, fmt, isDuo, personalityFor, stats, type Slide, type WrappedState,
} from "@/lib/generators/friendsWrapped";
import { wrapLines } from "@/lib/shareImage";

export const CARD_W = 1080;
export const CARD_H = 1920;
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const PAD = 90;

type Ctx = CanvasRenderingContext2D;

const font = (ctx: Ctx, weight: number, size: number) => { ctx.font = `${weight} ${size}px ${SANS}`; };

/** Largest size (step 4px) at which `text` fits on one line. */
function fit(ctx: Ctx, text: string, maxW: number, weight: number, max: number, min: number): number {
  for (let size = max; size > min; size -= 4) {
    font(ctx, weight, size);
    if (ctx.measureText(text).width <= maxW) return size;
  }
  font(ctx, weight, min);
  return min;
}

/** Wrapped text block; returns the y after the last line. */
function para(ctx: Ctx, text: string, x: number, y: number, maxW: number, weight: number, size: number, lineH: number, maxLines: number): number {
  font(ctx, weight, size);
  const lines = wrapLines(ctx, text, maxW);
  const shown = lines.slice(0, maxLines);
  if (lines.length > maxLines) shown[maxLines - 1] = `${shown[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  shown.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
  return y + shown.length * lineH;
}

function themeOf(s: WrappedState): Theme {
  return THEMES.find((t) => t.id === s.theme) ?? THEMES[0];
}

function backdrop(ctx: Ctx, t: Theme, slide: Slide, seed: number) {
  const g = ctx.createLinearGradient(0, 0, CARD_W * 0.6, CARD_H);
  g.addColorStop(0, t.a); g.addColorStop(1, t.b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, CARD_W, CARD_H);
  // Big soft shapes, placed differently per slide so the deck doesn't look copy-pasted.
  const i = ["cover", "numbers", "awards", "soundtrack", "moment", "personality", "summary"].indexOf(slide) + (seed % 3);
  ctx.save();
  ctx.globalAlpha = 0.18; ctx.fillStyle = t.accent;
  ctx.beginPath(); ctx.arc(i % 2 ? 980 : 120, 260 + (i % 3) * 120, 360, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.12;
  ctx.beginPath(); ctx.arc(i % 2 ? 80 : 1000, 1650 - (i % 4) * 60, 420, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.1; ctx.lineWidth = 44; ctx.strokeStyle = t.ink;
  ctx.beginPath(); ctx.arc(CARD_W / 2, CARD_H / 2 + (i % 2 ? 300 : -300), 640, (i * 0.7) % 6, (i * 0.7) % 6 + 1.6); ctx.stroke();
  ctx.restore();
}

function chrome(ctx: Ctx, t: Theme, s: WrappedState, page: number) {
  ctx.fillStyle = t.ink; ctx.textAlign = "left";
  font(ctx, 800, 30);
  ctx.fillText(`FRIENDS WRAPPED ${s.year}`.split("").join(" "), PAD, 110);
  ctx.textAlign = "right";
  font(ctx, 700, 30);
  ctx.globalAlpha = 0.7; ctx.fillText(`${page}/7`, CARD_W - PAD, 110); ctx.globalAlpha = 1;
  ctx.textAlign = "center";
  font(ctx, 700, 32);
  ctx.globalAlpha = 0.85; ctx.fillText("randomtopics.app/friends-wrapped", CARD_W / 2, CARD_H - 70); ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

function pill(ctx: Ctx, text: string, x: number, y: number, bg: string, fg: string, size = 40): number {
  font(ctx, 800, size);
  const w = ctx.measureText(text).width + size * 1.3;
  const h = size * 1.75;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.fillText(text, x + size * 0.65, y + h * 0.68);
  return w;
}

/** Flowing row of pills that wraps; returns the y below them. */
function pills(ctx: Ctx, items: string[], y: number, bg: string, fg: string, size = 40): number {
  let x = PAD; const gap = 18; const h = size * 1.75;
  for (const it of items) {
    font(ctx, 800, size);
    const w = ctx.measureText(it).width + size * 1.3;
    if (x + w > CARD_W - PAD && x > PAD) { x = PAD; y += h + gap; }
    pill(ctx, it, x, y, bg, fg, size);
    x += w + gap;
  }
  return y + h;
}

const label = (ctx: Ctx, t: Theme, text: string, x: number, y: number) => {
  ctx.fillStyle = t.ink; ctx.globalAlpha = 0.75; font(ctx, 800, 34);
  ctx.fillText(text.toUpperCase(), x, y); ctx.globalAlpha = 1;
};

const W = CARD_W - PAD * 2;

export function drawSlide(canvas: HTMLCanvasElement, slide: Slide, s: WrappedState): HTMLCanvasElement {
  canvas.width = CARD_W; canvas.height = CARD_H;
  const ctx = canvas.getContext("2d")!;
  const t = themeOf(s);
  const duo = isDuo(s);
  const page = ["cover", "numbers", "awards", "soundtrack", "moment", "personality", "summary"].indexOf(slide) + 1;
  backdrop(ctx, t, slide, s.seed);
  chrome(ctx, t, s, page);
  ctx.fillStyle = t.ink;

  if (slide === "cover") {
    font(ctx, 800, 56); ctx.fillText(duo ? "Our year as best friends" : "Our year together", PAD, 420);
    ctx.fillStyle = t.accent; font(ctx, 900, 380); ctx.fillText(String(s.year), PAD - 14, 760);
    ctx.fillStyle = t.ink; font(ctx, 900, 128);
    ctx.fillText("Friends", PAD, 920); ctx.fillText("Wrapped", PAD, 1050);
    ctx.globalAlpha = 0.9; const gs = fit(ctx, s.group, W, 800, 72, 40); font(ctx, 800, gs);
    ctx.fillText(s.group, PAD, 1200); ctx.globalAlpha = 1;
    pills(ctx, s.names, 1270, t.ink, t.ink === "#ffffff" ? t.b : t.a, s.names.length > 5 ? 36 : 44);
  }

  if (slide === "numbers") {
    const st = stats(s);
    font(ctx, 800, 60); ctx.fillText("This year we hung out", PAD, 340);
    ctx.fillStyle = t.accent; const hs = fit(ctx, fmt(s.hangouts), W, 900, 360, 160); font(ctx, 900, hs);
    ctx.fillText(fmt(s.hangouts), PAD - 10, 340 + hs * 0.95);
    ctx.fillStyle = t.ink; font(ctx, 800, 72); ctx.fillText("times.", PAD, 340 + hs * 0.95 + 100);
    let y = 340 + hs * 0.95 + 200;
    font(ctx, 600, 40); ctx.globalAlpha = 0.9;
    ctx.fillText(`≈ ${fmt(st.hours)} hours together · ${st.perWeek} a week`, PAD, y); ctx.globalAlpha = 1;
    y += 150;
    label(ctx, t, duo ? "Messages between us" : "Messages in the group chat", PAD, y);
    ctx.fillStyle = t.ink; font(ctx, 900, 170); ctx.fillText(fmt(s.messages), PAD - 6, y + 175);
    font(ctx, 600, 40); ctx.globalAlpha = 0.9; ctx.fillText(`≈ ${fmt(st.perDay)} a day. Every day.`, PAD, y + 250); ctx.globalAlpha = 1;
    if (s.spot) {
      y += 380; label(ctx, t, "Top spot", PAD, y);
      ctx.fillStyle = t.ink; para(ctx, s.spot, PAD, y + 90, W, 900, 76, 86, 2);
    }
  }

  if (slide === "awards") {
    font(ctx, 900, 96); ctx.fillText(`The ${s.year}`, PAD, 300); ctx.fillStyle = t.accent; ctx.fillText("Awards 🏆", PAD, 410);
    const list = awardsFor(s);
    const top = 500, bottom = CARD_H - 170;
    const rowH = Math.min(200, (bottom - top) / list.length);
    const big = rowH >= 170;
    list.forEach(({ name, award }, i) => {
      const y = top + i * rowH;
      ctx.fillStyle = t.ink; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.roundRect(PAD - 20, y, W + 40, rowH - 16, 28); ctx.fill(); ctx.globalAlpha = 1;
      font(ctx, 400, big ? 76 : 56); ctx.fillText(award.emoji, PAD + 4, y + rowH * 0.6);
      const x = PAD + (big ? 120 : 96);
      ctx.fillStyle = t.accent; const ts = fit(ctx, award.title.toUpperCase(), W - (x - PAD) - 10, 800, big ? 30 : 26, 20); font(ctx, 800, ts);
      ctx.fillText(award.title.toUpperCase(), x, y + (big ? 52 : 40));
      ctx.fillStyle = t.ink; const ns = fit(ctx, name, W - (x - PAD) - 10, 900, big ? 64 : 48, 32); font(ctx, 900, ns);
      ctx.fillText(name, x, y + (big ? 118 : 88));
      if (big || rowH >= 150) { ctx.globalAlpha = 0.8; font(ctx, 500, 28); ctx.fillText(award.line, x, y + (big ? 160 : 126)); ctx.globalAlpha = 1; }
    });
  }

  if (slide === "soundtrack") {
    font(ctx, 800, 60); ctx.fillText("Song of the year", PAD, 340);
    // "Now playing" card
    const cy = 400;
    ctx.fillStyle = t.ink; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.roundRect(PAD, cy, W, 560, 40); ctx.fill(); ctx.globalAlpha = 1;
    const art = 300;
    const ag = ctx.createLinearGradient(PAD + 50, cy + 50, PAD + 50 + art, cy + 50 + art);
    ag.addColorStop(0, t.accent); ag.addColorStop(1, t.a);
    ctx.fillStyle = ag; ctx.beginPath(); ctx.roundRect(PAD + 50, cy + 50, art, art, 24); ctx.fill();
    ctx.fillStyle = t.b; font(ctx, 400, 150); ctx.textAlign = "center"; ctx.fillText("🎧", PAD + 50 + art / 2, cy + 50 + art * 0.66); ctx.textAlign = "left";
    ctx.fillStyle = t.ink; font(ctx, 800, 30); ctx.globalAlpha = 0.75; ctx.fillText("ON REPEAT", PAD + 400, cy + 110); ctx.globalAlpha = 1;
    para(ctx, s.song || "Add your song", PAD + 400, cy + 190, W - 450, 900, 64, 72, 3);
    // progress bar
    ctx.globalAlpha = 0.35; ctx.fillRect(PAD + 50, cy + 430, W - 100, 10); ctx.globalAlpha = 1;
    ctx.fillStyle = t.accent; ctx.fillRect(PAD + 50, cy + 430, (W - 100) * 0.68, 10);
    ctx.beginPath(); ctx.arc(PAD + 50 + (W - 100) * 0.68, cy + 435, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = t.ink; font(ctx, 600, 28); ctx.globalAlpha = 0.8;
    ctx.fillText("2:26", PAD + 50, cy + 500); ctx.textAlign = "right"; ctx.fillText(`played ${fmt(s.hangouts * 2 + 40)}×`, PAD + W - 50, cy + 500); ctx.textAlign = "left"; ctx.globalAlpha = 1;

    label(ctx, t, "Inside joke of the year", PAD, 1140);
    ctx.fillStyle = t.accent; font(ctx, 900, 200); ctx.fillText("“", PAD - 10, 1320);
    ctx.fillStyle = t.ink;
    para(ctx, (s.joke || "Add your inside joke").replace(/^[“"]|[”"]$/g, ""), PAD + 20, 1330, W - 20, 900, 84, 96, 4);
  }

  if (slide === "moment") {
    font(ctx, 800, 60); ctx.fillText("Moment of the year", PAD, 340);
    ctx.fillStyle = t.accent; font(ctx, 400, 200); ctx.fillText("✨", PAD - 10, 580);
    ctx.fillStyle = t.ink;
    let y = para(ctx, s.moment || "Add your moment of the year", PAD, 720, W, 900, 104, 116, 4);
    y += 120;
    label(ctx, t, duo ? "Next year we're finally going to" : `${s.year + 1}, we're finally going to`, PAD, y);
    ctx.fillStyle = t.ink; ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.roundRect(PAD - 20, y + 40, W + 40, 300, 32); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = t.accent;
    para(ctx, s.goal || "Add a goal", PAD + 20, y + 140, W - 40, 900, 70, 80, 3);
  }

  if (slide === "personality") {
    const p = personalityFor(s);
    font(ctx, 800, 56); ctx.fillText(duo ? "Your friendship personality is" : "Your friend group personality is", PAD, 340);
    ctx.textAlign = "center"; font(ctx, 400, 300); ctx.fillText(p.emoji, CARD_W / 2, 730); ctx.textAlign = "left";
    ctx.fillStyle = t.accent;
    let y = para(ctx, p.name, PAD, 920, W, 900, 112, 120, 3);
    ctx.fillStyle = t.ink;
    y = para(ctx, p.blurb, PAD, y + 50, W, 500, 50, 66, 5);
    if (s.tags.length) pills(ctx, s.tags.map((x) => TAG_LABELS[x]), y + 60, t.accent, t.ink === "#ffffff" ? t.b : t.ink, 36);
  }

  if (slide === "summary") {
    const p = personalityFor(s);
    const gs = fit(ctx, s.group, W, 900, 104, 52); font(ctx, 900, gs); ctx.fillText(s.group, PAD, 290);
    ctx.fillStyle = t.accent; font(ctx, 800, 48); ctx.fillText(`${s.year} Wrapped`, PAD, 370);
    // Two columns: the crew + awards
    const colW = (W - 40) / 2;
    ctx.fillStyle = t.ink; label(ctx, t, duo ? "The duo" : "The crew", PAD, 490);
    label(ctx, t, "Awards", PAD + colW + 40, 490);
    const aw = awardsFor(s);
    const rows = Math.min(s.names.length, 6);
    const rh = rows > 4 ? 70 : 86;
    for (let i = 0; i < rows; i++) {
      ctx.fillStyle = t.ink;
      const n = `${i + 1}  ${s.names[i]}`; const ns = fit(ctx, n, colW, 800, 52, 30); font(ctx, 800, ns); ctx.fillText(n, PAD, 570 + i * rh);
      const a = `${aw[i].award.emoji} ${aw[i].award.title}`; const as = fit(ctx, a, colW, 600, 36, 22); font(ctx, 600, as); ctx.fillText(a, PAD + colW + 40, 566 + i * rh);
    }
    if (s.names.length > rows) { font(ctx, 600, 32); ctx.globalAlpha = 0.8; ctx.fillText(`+ ${s.names.length - rows} more`, PAD, 570 + rows * rh); ctx.globalAlpha = 1; }
    let y = 570 + 6 * 70 + 60;
    // Stats row
    const box = (x: number, w: number, head: string, value: string) => {
      ctx.fillStyle = t.ink; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.roundRect(x, y, w, 230, 30); ctx.fill(); ctx.globalAlpha = 1;
      label(ctx, t, head, x + 36, y + 70);
      ctx.fillStyle = t.ink; const vs = fit(ctx, value, w - 72, 900, 96, 40); font(ctx, 900, vs); ctx.fillText(value, x + 36, y + 180);
    };
    const bw = (W - 30) / 2;
    box(PAD, bw, "Hangouts", fmt(s.hangouts));
    box(PAD + bw + 30, bw, "Messages", fmt(s.messages));
    y += 270;
    box(PAD, W, "Song of the year", s.song || "—");
    y += 340;
    label(ctx, t, "We are", PAD, y);
    ctx.fillStyle = t.accent; const ps = fit(ctx, `${p.emoji} ${p.name}`, W, 900, 76, 40); font(ctx, 900, ps);
    ctx.fillText(`${p.emoji} ${p.name}`, PAD, y + 90);
  }

  return canvas;
}

export function renderSlide(slide: Slide, s: WrappedState): HTMLCanvasElement {
  return drawSlide(document.createElement("canvas"), slide, s);
}

export const slideFileName = (s: WrappedState, slide: Slide) =>
  `friends-wrapped-${s.year}-${slide}-${s.group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "friends"}.png`;
