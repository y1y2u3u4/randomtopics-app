// Pure client-side HTML5 Canvas 2D exporter for 1080x1350 Vintage Brass Telegraph PNG cards.
// Zero external fonts, zero server uploads, zero AI.
import { clampFrequency, clampWpm, textToMorse } from "./morseCode";

export const MORSE_CARD_WIDTH = 1080;
export const MORSE_CARD_HEIGHT = 1350;

export interface MorseCardInput {
  text: string;
  morse?: string;
  wpm: number;
  frequency: number;
}

export interface MorseCardLayout {
  width: number;
  height: number;
  displayText: string;
  displayMorse: string;
  wpm: number;
  frequency: number;
  symbolCount: number;
}

export function computeMorseCardLayout(input: MorseCardInput): MorseCardLayout {
  const cleanText = input.text.replace(/\s+/g, " ").trim().toUpperCase() || "SOS";
  const encoded = textToMorse(cleanText);
  const displayMorse = (input.morse?.trim() || encoded.morse || "... --- ...").slice(0, 320);
  return {
    width: MORSE_CARD_WIDTH,
    height: MORSE_CARD_HEIGHT,
    displayText: cleanText.slice(0, 140),
    displayMorse,
    wpm: clampWpm(input.wpm),
    frequency: clampFrequency(input.frequency),
    symbolCount: encoded.ditCount + encoded.dahCount,
  };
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

function wrapTextLines(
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

  const last = lines.length - 1;
  if (ctx.measureText(lines[last]).width > maxWidth) {
    let trimmed = lines[last];
    while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    lines[last] = `${trimmed}…`;
  }
  return lines;
}

/** Render a crisp 1080x1350 Vintage Brass Telegraph Dispatch PNG card locally in Canvas 2D. */
export async function renderMorseTelegramCardBlob(input: MorseCardInput): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const layout = computeMorseCardLayout(input);
  const canvas = document.createElement("canvas");
  canvas.width = layout.width;
  canvas.height = layout.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const w = layout.width;
  const h = layout.height;

  // 1. Deep vintage obsidian-brass cabinet backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#100d0a");
  bg.addColorStop(0.5, "#19130c");
  bg.addColorStop(1, "#0b0d14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Warm radial lantern glow behind telegraph desk
  const glow = ctx.createRadialGradient(w / 2, 340, 40, w / 2, 420, 620);
  glow.addColorStop(0, "rgba(245, 179, 66, 0.20)");
  glow.addColorStop(0.55, "rgba(245, 179, 66, 0.06)");
  glow.addColorStop(1, "rgba(245, 179, 66, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // 2. Outer vintage brass double border + corner rivets
  const brassGrad = ctx.createLinearGradient(44, 44, w - 44, h - 44);
  brassGrad.addColorStop(0, "#f6d379");
  brassGrad.addColorStop(0.45, "#c58d2d");
  brassGrad.addColorStop(1, "#f3c969");

  roundRect(ctx, 44, 44, w - 88, h - 88, 36);
  ctx.strokeStyle = brassGrad;
  ctx.lineWidth = 4;
  ctx.stroke();

  roundRect(ctx, 64, 64, w - 128, h - 128, 26);
  ctx.strokeStyle = "rgba(246, 211, 121, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();

  for (const [rx, ry] of [
    [94, 94],
    [w - 94, 94],
    [94, h - 94],
    [w - 94, h - 94],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fillStyle = brassGrad;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx - 2, ry - 2, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#fff3c4";
    ctx.fill();
  }

  // 3. Vintage Telegram Header
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f6d379";
  ctx.font = "800 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("INTERNATIONAL WIRELESS TELEGRAPH", w / 2, 134);

  ctx.fillStyle = "#fff7dc";
  ctx.font = "900 58px Georgia, 'Times New Roman', serif";
  ctx.fillText("MORSE DISPATCH", w / 2, 198);

  // Brass ornamental divider line with center dot-dash emblem
  ctx.strokeStyle = "rgba(246, 211, 121, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 250);
  ctx.lineTo(440, 250);
  ctx.moveTo(w - 440, 250);
  ctx.lineTo(w - 140, 250);
  ctx.stroke();

  ctx.fillStyle = "#f6d379";
  ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("· — ·", w / 2, 250);

  // 4. Aged Cream Telegram Paper Slip for Decoded Message
  roundRect(ctx, 104, 294, w - 208, 340, 24);
  const paper = ctx.createLinearGradient(104, 294, 104, 634);
  paper.addColorStop(0, "#f9f1dc");
  paper.addColorStop(1, "#eee0bc");
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.strokeStyle = "#c58d2d";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#7c5416";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("DECODED MESSAGE", w / 2, 344);

  const textSize =
    layout.displayText.length <= 16
      ? 68
      : layout.displayText.length <= 42
        ? 52
        : 40;
  ctx.fillStyle = "#1a140d";
  ctx.font = `800 ${textSize}px Georgia, 'Times New Roman', serif`;
  const textLines = wrapTextLines(ctx, layout.displayText, w - 290, 4);
  const lineH = textSize * 1.24;
  const textBlockH = textLines.length * lineH;
  const textStartY = 486 - textBlockH / 2 + lineH / 2;
  textLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, textStartY + idx * lineH);
  });

  // 5. Dark Brass Oscilloscope / Morse Tape Strip
  roundRect(ctx, 104, 672, w - 208, 390, 24);
  ctx.fillStyle = "#0a0d16";
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 211, 121, 0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#fbbf24";
  ctx.font = "700 22px ui-monospace, SFMono-Regular, Menlo, monospace";
  ctx.fillText("MORSE CODE SIGNAL TAPE", w / 2, 722);

  const morseSize =
    layout.displayMorse.length <= 36
      ? 48
      : layout.displayMorse.length <= 96
        ? 38
        : 30;
  ctx.fillStyle = "#fef08a";
  ctx.font = `700 ${morseSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  const morseLines = wrapTextLines(ctx, layout.displayMorse, w - 280, 6);
  const morseLineH = morseSize * 1.38;
  const morseBlockH = morseLines.length * morseLineH;
  const morseStartY = 890 - morseBlockH / 2 + morseLineH / 2;
  morseLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, morseStartY + idx * morseLineH);
  });

  // 6. Signal Telemetry Stamps (WPM · Hz · Elements)
  const badges = [
    `${layout.wpm} WPM`,
    `${layout.frequency} HZ CW`,
    `${layout.symbolCount} ELEMENTS`,
  ];
  const badgeW = 266;
  const badgeGap = 36;
  const startX = (w - (badgeW * 3 + badgeGap * 2)) / 2;
  badges.forEach((label, i) => {
    const bx = startX + i * (badgeW + badgeGap);
    roundRect(ctx, bx, 1102, badgeW, 64, 16);
    ctx.fillStyle = "rgba(246, 211, 121, 0.10)";
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 211, 121, 0.45)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#f6d379";
    ctx.font = "700 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(label, bx + badgeW / 2, 1135);
  });

  // 7. Clean Vintage Station Footer
  ctx.fillStyle = "rgba(246, 211, 121, 0.88)";
  ctx.font = "700 26px ui-sans-serif, system-ui, -apple-system, sans-serif";
  ctx.fillText("randomtopics.app/morse-code-generator", w / 2, 1226);

  return await new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}
