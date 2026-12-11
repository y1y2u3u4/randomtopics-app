// Client-side helpers shared by the Chinese, Japanese and Korean name generators:
// 1. SpeechSynthesis pronunciation with graceful fallback when a voice is missing.
// 2. 1080×1350 PNG share card rendered on an offscreen HTMLCanvasElement.

export interface SpeakResult {
  ok: boolean;
  reason?: "unsupported" | "no_voice";
}

/** Speak text in the given BCP-47 language (e.g. "zh-CN", "ja-JP", "ko-KR"). */
export function speakText(text: string, lang: string, rate = 0.9): SpeakResult {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
    return { ok: false, reason: "unsupported" };
  }
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const prefix = lang.split("-")[0].toLowerCase();
  const match =
    voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`) || v.lang.toLowerCase() === prefix);

  // Some browsers populate voices asynchronously (empty array on first call).
  // If voices are loaded and none match the target language, inform the user cleanly.
  if (voices.length > 0 && !match) {
    return { ok: false, reason: "no_voice" };
  }

  try {
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    if (match) utterance.voice = match;
    synth.speak(utterance);
    return { ok: true };
  } catch {
    return { ok: false, reason: "unsupported" };
  }
}

export interface NameShareCardSpec {
  badge: string;
  nativeName: string;
  romanized: string;
  subline?: string;
  meanings: { label: string; text: string }[];
  accentStart?: string;
  accentEnd?: string;
  filename: string;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Render a 1080×1350 PNG share card and trigger a browser download. */
export function downloadNameShareCard(spec: NameShareCardSpec): void {
  if (typeof document === "undefined") return;
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const accentStart = spec.accentStart ?? "#00e5ff";
  const accentEnd = spec.accentEnd ?? "#ff3cac";

  // Dark gradient background matching site aesthetic.
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#0b0b18");
  bg.addColorStop(0.55, "#12132a");
  bg.addColorStop(1, "#0a0d1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow orbs.
  const glow1 = ctx.createRadialGradient(220, 260, 20, 220, 260, 420);
  glow1.addColorStop(0, "rgba(0, 229, 255, 0.16)");
  glow1.addColorStop(1, "rgba(0, 229, 255, 0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(880, 1060, 20, 880, 1060, 440);
  glow2.addColorStop(0, "rgba(255, 60, 172, 0.16)");
  glow2.addColorStop(1, "rgba(255, 60, 172, 0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // Framed glass card.
  const pad = 72;
  const cardX = pad;
  const cardY = 96;
  const cardW = width - pad * 2;
  const cardH = height - 220;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 40);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  borderGrad.addColorStop(0, accentStart);
  borderGrad.addColorStop(1, accentEnd);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Top badge.
  ctx.textAlign = "center";
  ctx.fillStyle = accentStart;
  ctx.font = "600 30px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.badge.toUpperCase(), width / 2, cardY + 96);

  // Native script (big centerpiece).
  ctx.fillStyle = "#ffffff";
  const nativeLen = spec.nativeName.replace(/\s+/g, "").length;
  const nativeSize = nativeLen <= 3 ? 164 : nativeLen <= 5 ? 132 : 104;
  ctx.font = `700 ${nativeSize}px "PingFang SC", "Hiragino Sans", "Apple SD Gothic Neo", "Noto Sans CJK SC", system-ui, sans-serif`;
  ctx.fillText(spec.nativeName, width / 2, cardY + 310);

  // Romanization / Pinyin.
  const romGrad = ctx.createLinearGradient(width / 2 - 260, 0, width / 2 + 260, 0);
  romGrad.addColorStop(0, accentStart);
  romGrad.addColorStop(1, accentEnd);
  ctx.fillStyle = romGrad;
  ctx.font = "700 54px system-ui, -apple-system, sans-serif";
  ctx.fillText(spec.romanized, width / 2, cardY + 410);

  // Optional subline (e.g. hiragana or original name).
  let y = cardY + 478;
  if (spec.subline) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.font = "500 34px system-ui, -apple-system, sans-serif";
    ctx.fillText(spec.subline, width / 2, y);
    y += 58;
  }

  // Divider.
  ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 80, y + 10);
  ctx.lineTo(cardX + cardW - 80, y + 10);
  ctx.stroke();
  y += 74;

  // Meanings list.
  ctx.textAlign = "left";
  const textX = cardX + 76;
  const textMaxW = cardW - 152;
  for (const item of spec.meanings.slice(0, 4)) {
    ctx.fillStyle = accentStart;
    ctx.font = "700 34px system-ui, -apple-system, sans-serif";
    ctx.fillText(item.label, textX, y);
    y += 44;

    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.font = "400 30px system-ui, -apple-system, sans-serif";
    const lines = wrapLines(ctx, item.text, textMaxW);
    for (const line of lines.slice(0, 2)) {
      ctx.fillText(line, textX, y);
      y += 40;
    }
    y += 26;
    if (y > cardY + cardH - 110) break;
  }

  // Watermark footer.
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
  ctx.font = "600 30px system-ui, -apple-system, sans-serif";
  ctx.fillText("randomtopics.app", width / 2, height - 56);

  const link = document.createElement("a");
  link.download = spec.filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
