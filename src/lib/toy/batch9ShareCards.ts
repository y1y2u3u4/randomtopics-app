// Pure client-side HTML5 Canvas 2D shareable result card exporters (1080x1350 4:5 PNG)
// for Batch 9 upgraded party & utility toys.
// Zero external fonts, zero external images, zero intrusive watermark overlay, clean domain footer `randomtopics.app`.
import { TOY_CARD_HEIGHT, TOY_CARD_WIDTH, wrapCanvasLines } from "@/lib/toy/shareCard";

const SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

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

function toPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), "image/png");
    } catch {
      resolve(null);
    }
  });
}

function drawDomainFooter(ctx: CanvasRenderingContext2D, accentHex: string, subtitle?: string): void {
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  ctx.save();
  roundRect(ctx, 112, h - 134, w - 224, 64, 32);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = `${accentHex}66`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 24px ${SANS}`;
  const text = subtitle ? `${subtitle}  ·  randomtopics.app` : "randomtopics.app";
  ctx.fillText(text, w / 2, h - 102);
  ctx.restore();
}

/* ─── 1. /topics/two-truths-and-a-lie-ideas: 3-Card Blind Guess Flip ────────── */

export interface TwoTruthsCardInput {
  statements: readonly string[];
  categoryLabel: string;
  roundNumber: number;
  streak: number;
  score: number;
  totalRounds: number;
  revealed: boolean;
  lieIndex: number;
  guessedIndex: number | null;
}

export async function renderTwoTruthsCardBlob(input: TwoTruthsCardInput): Promise<Blob | null> {
  if (typeof document === "undefined" || input.statements.length < 3) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0d1e");
  bg.addColorStop(0.5, "#191233");
  bg.addColorStop(1, "#0b0d19");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, 220, 30, w * 0.5, 220, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.22)");
  glow.addColorStop(0.55, "rgba(255,45,120,0.12)");
  glow.addColorStop(1, "rgba(11,13,30,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 780);

  roundRect(ctx, 46, 46, w - 92, h - 92, 40);
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#67e8f9";
  ctx.font = `800 24px ${SANS}`;
  const headerTag = input.revealed
    ? `ROUND #${Math.max(1, input.roundNumber)}  ·  STREAK ${input.streak}  ·  SCORE ${input.score}/${Math.max(1, input.totalRounds)}`
    : `BLIND GUESS CHALLENGE  ·  ${input.categoryLabel.toUpperCase()}`;
  ctx.fillText(headerTag, w / 2, 118);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 58px ${SANS}`;
  ctx.fillText("Two Truths & a Lie", w / 2, 190);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 26px ${SANS}`;
  const subline = input.revealed
    ? input.guessedIndex === input.lieIndex
      ? "Spot on — caught the lie!"
      : `Card #${input.lieIndex + 1} was the hidden lie`
    : "Two are true. One is a lie. Can you spot it?";
  ctx.fillText(subline, w / 2, 248);

  const cards = input.statements.slice(0, 3);
  const startY = 308;
  const cardH = 260;
  const gap = 28;

  cards.forEach((stmt, idx) => {
    const y = startY + idx * (cardH + gap);
    const isLie = input.revealed && idx === input.lieIndex;
    const isTruth = input.revealed && idx !== input.lieIndex;
    const stroke = isLie ? "#fb7185" : isTruth ? "#34d399" : "rgba(255,255,255,0.2)";
    const fill = isLie
      ? "rgba(244,63,94,0.14)"
      : isTruth
        ? "rgba(16,185,129,0.12)"
        : "rgba(255,255,255,0.06)";

    roundRect(ctx, 84, y, w - 168, cardH, 28);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = isLie ? 4 : 2.5;
    ctx.stroke();

    // Card number pill
    roundRect(ctx, 116, y + 26, 134, 42, 21);
    ctx.fillStyle = isLie ? "#fb7185" : isTruth ? "#34d399" : "#00e5ff";
    ctx.fill();
    ctx.textAlign = "center";
    ctx.fillStyle = "#08080f";
    ctx.font = `900 22px ${SANS}`;
    ctx.fillText(`CARD ${idx + 1}`, 183, y + 48);

    // Status pill on right
    const statusText = isLie ? "THE LIE" : isTruth ? "TRUTH" : "GUESS?";
    const statusW = isLie ? 156 : isTruth ? 142 : 146;
    roundRect(ctx, w - 116 - statusW, y + 26, statusW, 42, 21);
    ctx.fillStyle = isLie
      ? "rgba(251,113,133,0.22)"
      : isTruth
        ? "rgba(52,211,153,0.22)"
        : "rgba(255,255,255,0.09)";
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = isLie ? "#fda4af" : isTruth ? "#6ee7b7" : "#e2e8f0";
    ctx.font = `800 21px ${SANS}`;
    ctx.fillText(statusText, w - 116 - statusW / 2, y + 48);

    // Statement body
    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc";
    ctx.font = `700 34px ${SANS}`;
    const lines = wrapCanvasLines(ctx, stmt, w - 248, 3);
    const lineH = 44;
    const textTop = y + 114 + Math.max(0, (3 - lines.length) * 16);
    lines.forEach((line, li) => {
      ctx.fillText(line, 118, textTop + li * lineH);
    });
  });

  drawDomainFooter(ctx, "#00e5ff", "Two Truths & a Lie");
  return toPngBlob(canvas);
}

/* ─── 2. /country-name-generator: Passport Stamp Flip + Lock Slots ──────────── */

export interface CountryStampCardEntry {
  displayName: string;
  code: string;
  styleLabel: string;
  detail: string;
  locked: boolean;
}

export interface CountryStampCardInput {
  entries: readonly CountryStampCardEntry[];
  styleFilterLabel: string;
  formLabel: string;
  stampNumber: number;
}

const STYLE_STAMP_COLOR: Record<string, string> = {
  Fantasy: "#c084fc",
  Modern: "#38bdf8",
  "Sci-fi": "#34d399",
};

export async function renderCountryPassportStampCardBlob(
  input: CountryStampCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined" || !input.entries.length) return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Deep passport cover + stitched inner visa border
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b162c");
  bg.addColorStop(0.55, "#122444");
  bg.addColorStop(1, "#091121");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle compass rings
  ctx.save();
  ctx.strokeStyle = "rgba(242,211,136,0.09)";
  ctx.lineWidth = 2;
  for (const r of [180, 310, 440]) {
    ctx.beginPath();
    ctx.arc(w / 2, 540, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  roundRect(ctx, 44, 44, w - 88, h - 88, 38);
  ctx.strokeStyle = "rgba(242,211,136,0.48)";
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f2d388";
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText(
    `FICTIONAL ATLAS PASSPORT  ·  STAMP #${Math.max(1, input.stampNumber)}`,
    w / 2,
    112,
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 54px ${SERIF}`;
  ctx.fillText("Country Names", w / 2, 180);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 23px ${SANS}`;
  ctx.fillText(
    `${input.styleFilterLabel.toUpperCase()}  ·  ${input.formLabel.toUpperCase()}`,
    w / 2,
    236,
  );

  const visible = input.entries.slice(0, 5);
  const startY = 286;
  const gap = 22;
  const availH = h - 168 - startY;
  const rowH = Math.min(240, Math.floor((availH - gap * Math.max(0, visible.length - 1)) / Math.max(1, visible.length)));

  visible.forEach((entry, idx) => {
    const y = startY + idx * (rowH + gap);
    const accent = STYLE_STAMP_COLOR[entry.styleLabel] ?? "#f2d388";

    roundRect(ctx, 84, y, w - 168, rowH, 26);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = entry.locked ? "#f2d388" : `${accent}80`;
    ctx.lineWidth = entry.locked ? 3.5 : 2;
    ctx.stroke();

    // Circular passport rubber stamp medallion on left
    const stampCx = 166;
    const stampCy = y + rowH / 2;
    const stampR = Math.min(54, Math.floor(rowH * 0.36));
    ctx.save();
    ctx.translate(stampCx, stampCy);
    ctx.rotate(idx % 2 === 0 ? -0.09 : 0.08);
    ctx.beginPath();
    ctx.arc(0, 0, stampR, 0, Math.PI * 2);
    ctx.fillStyle = `${accent}24`;
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, stampR - 7, 0, Math.PI * 2);
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.max(20, Math.floor(stampR * 0.48))}px ${MONO}`;
    ctx.fillText(entry.code, 0, 1);
    ctx.restore();

    // Country name + style + note
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";
    const nameSize = rowH >= 190 ? 44 : 36;
    ctx.font = `900 ${nameSize}px ${SERIF}`;
    const nameLine = wrapCanvasLines(ctx, entry.displayName, w - 420, 1)[0] ?? entry.displayName;
    ctx.fillText(nameLine, 248, y + rowH * 0.36);

    ctx.fillStyle = accent;
    ctx.font = `800 22px ${SANS}`;
    const meta = `${entry.styleLabel.toUpperCase()}${entry.locked ? "  ·  ★ LOCKED" : ""}`;
    ctx.fillText(meta, 248, y + rowH * 0.64);

    if (rowH >= 150) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = `600 20px ${SANS}`;
      const descLine = wrapCanvasLines(ctx, entry.detail, w - 360, 1)[0] ?? entry.detail;
      ctx.fillText(descLine, 248, y + rowH * 0.84);
    }
  });

  drawDomainFooter(ctx, "#f2d388", "Country Name Generator");
  return toPngBlob(canvas);
}

/* ─── 3. /random-date-generator: Flip-Calendar Roller ───────────────────────── */

export interface DateFlipCardSlot {
  monthShort: string;
  dayNum: string;
  yearStr: string;
  weekday: string;
  formatted: string;
  eraTag: string;
  locked: boolean;
}

export interface DateFlipCardInput {
  lead: DateFlipCardSlot;
  extras: readonly DateFlipCardSlot[];
  rangeLabel: string;
  formatLabel: string;
  rollCount: number;
}

export async function renderDateFlipCalendarCardBlob(
  input: DateFlipCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b101d");
  bg.addColorStop(0.5, "#151d33");
  bg.addColorStop(1, "#090d17");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 430, 30, w / 2, 430, 480);
  glow.addColorStop(0, "rgba(255,226,52,0.2)");
  glow.addColorStop(0.55, "rgba(0,229,255,0.1)");
  glow.addColorStop(1, "rgba(11,16,29,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 40, w, 780);

  roundRect(ctx, 44, 44, w - 88, h - 88, 40);
  ctx.strokeStyle = "rgba(255,226,52,0.38)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde047";
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText(`FLIP-CALENDAR DRAW  ·  ROLL #${Math.max(1, input.rollCount)}`, w / 2, 114);

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 54px ${SANS}`;
  ctx.fillText("Random Date", w / 2, 182);

  ctx.fillStyle = "#94a3b8";
  ctx.font = `700 24px ${MONO}`;
  ctx.fillText(`${input.rangeLabel}  ·  ${input.formatLabel}`, w / 2, 238);

  // Split-flap 3 mechanical tiles: MONTH | DAY | YEAR
  const tiles: readonly { label: string; value: string; tileW: number }[] = [
    { label: "MONTH", value: input.lead.monthShort.toUpperCase(), tileW: 250 },
    { label: "DAY", value: input.lead.dayNum, tileW: 220 },
    { label: "YEAR", value: input.lead.yearStr, tileW: 320 },
  ];
  const tileGap = 24;
  const totalTileW = tiles.reduce((s, t) => s + t.tileW, 0) + tileGap * 2;
  let tx = (w - totalTileW) / 2;
  const tileY = 304;
  const tileH = 264;

  for (const tile of tiles) {
    // Upper + lower housing
    roundRect(ctx, tx, tileY, tile.tileW, tileH, 28);
    ctx.fillStyle = "#0e1526";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Subtle upper highlight
    roundRect(ctx, tx + 3, tileY + 3, tile.tileW - 6, tileH / 2 - 4, 24);
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.fill();

    // Top small label
    ctx.fillStyle = "#67e8f9";
    ctx.font = `800 20px ${SANS}`;
    ctx.fillText(tile.label, tx + tile.tileW / 2, tileY + 38);

    // Big split-flap digits/letters
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 104px ${MONO}`;
    ctx.fillText(tile.value, tx + tile.tileW / 2, tileY + 150);

    // Mechanical horizontal hinge seam
    ctx.fillStyle = "#060912";
    ctx.fillRect(tx + 6, tileY + tileH / 2 + 10, tile.tileW - 12, 6);
    tx += tile.tileW + tileGap;
  }

  // Day-of-week + Era tag spotlight panel
  roundRect(ctx, 84, 614, w - 168, 224, 30);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#67e8f9";
  ctx.font = `800 28px ${SANS}`;
  ctx.fillText(`${input.lead.weekday.toUpperCase()}  ·  ${input.lead.eraTag.toUpperCase()}`, w / 2, 686);

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 44px ${SANS}`;
  const fmtLine = wrapCanvasLines(ctx, input.lead.formatted, w - 230, 1)[0] ?? input.lead.formatted;
  ctx.fillText(fmtLine, w / 2, 766);

  // Additional batch dates (if any)
  if (input.extras.length > 0) {
    const shownExtras = input.extras.slice(0, 4);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `800 22px ${SANS}`;
    ctx.fillText("ALSO IN THIS DRAW", w / 2, 892);

    const colW = (w - 196) / 2;
    shownExtras.forEach((slot, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const ex = 84 + col * (colW + 28);
      const ey = 924 + row * 114;
      roundRect(ctx, ex, ey, colW, 92, 20);
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = slot.locked ? "#fde047" : "rgba(255,255,255,0.16)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 26px ${MONO}`;
      ctx.fillText(slot.formatted.slice(0, 22), ex + colW / 2, ey + 34);
      ctx.fillStyle = slot.locked ? "#fde047" : "#94a3b8";
      ctx.font = `700 20px ${SANS}`;
      ctx.fillText(`${slot.weekday}${slot.locked ? " · LOCKED" : ""}`, ex + colW / 2, ey + 68);
    });
  } else {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 28px ${SANS}`;
    ctx.fillText("Whole-day uniform UTC draw · Zero timezone drift", w / 2, 980);
  }

  drawDomainFooter(ctx, "#fde047", "Random Date Generator");
  return toPngBlob(canvas);
}

/* ─── 4. /paranoia-questions: 3D Coin-Flip Reveal ───────────────────────────── */

export interface ParanoiaCoinCardInput {
  question: string;
  coinSide: "heads" | "tails" | null;
  levelLabel: string;
  roundNumber: number;
  headsCount: number;
  tailsCount: number;
}

export async function renderParanoiaCoinCardBlob(
  input: ParanoiaCoinCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const isHeads = input.coinSide === "heads";
  const isTails = input.coinSide === "tails";
  const accent = isHeads ? "#fde047" : isTails ? "#cbd5e1" : "#ff6ba8";

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#12091d");
  bg.addColorStop(0.5, "#1f1135");
  bg.addColorStop(1, "#0b0816");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w / 2, 360, 30, w / 2, 360, 440);
  glow.addColorStop(0, isHeads ? "rgba(253,224,71,0.28)" : "rgba(255,45,120,0.22)");
  glow.addColorStop(1, "rgba(18,9,29,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 780);

  roundRect(ctx, 44, 44, w - 88, h - 88, 40);
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = accent;
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText(
    `PARANOIA WHISPER GAME  ·  ROUND #${Math.max(1, input.roundNumber)}  ·  ${input.levelLabel.toUpperCase()}`,
    w / 2,
    114,
  );

  // Embossed Coin Emblem
  const cx = w / 2;
  const cy = 350;
  const r = 152;
  const coinGrad = ctx.createRadialGradient(cx - 45, cy - 45, 18, cx, cy, r);
  if (isTails) {
    coinGrad.addColorStop(0, "#f1f5f9");
    coinGrad.addColorStop(0.65, "#94a3b8");
    coinGrad.addColorStop(1, "#475569");
  } else {
    coinGrad.addColorStop(0, "#fef08a");
    coinGrad.addColorStop(0.65, "#eab308");
    coinGrad.addColorStop(1, "#a16207");
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = coinGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, r - 20, 0, Math.PI * 2);
  ctx.strokeStyle = isTails ? "rgba(15,23,42,0.4)" : "rgba(113,63,18,0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = isTails ? "#0f172a" : "#422006";
  ctx.font = `900 44px ${SANS}`;
  ctx.fillText(isHeads ? "HEADS" : isTails ? "TAILS" : "50 / 50", cx, cy - 12);
  ctx.font = `800 22px ${SANS}`;
  ctx.fillText(isHeads ? "REVEAL IT!" : isTails ? "TOP SECRET" : "FLIP TO DECIDE", cx, cy + 36);

  // Verdict Banner
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 42px ${SANS}`;
  ctx.fillText(
    isHeads
      ? "Say the Question Out Loud!"
      : isTails
        ? "Keep the Question Secret!"
        : "Whisper a Name, Flip the Coin",
    w / 2,
    562,
  );

  // Question / Secret Panel
  roundRect(ctx, 84, 622, w - 168, 430, 34);
  ctx.fillStyle = "rgba(255,255,255,0.065)";
  ctx.fill();
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (isTails) {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = `800 48px ${SANS}`;
    ctx.fillText("🤫 CLASSIFIED WHISPER", w / 2, 785);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `600 32px ${SANS}`;
    const secretLines = wrapCanvasLines(
      ctx,
      "The coin landed on Tails — the named person will never know why.",
      w - 260,
      3,
    );
    secretLines.forEach((line, idx) => ctx.fillText(line, w / 2, 875 + idx * 44));
  } else {
    ctx.fillStyle = "#fda4af";
    ctx.font = `800 24px ${SANS}`;
    ctx.fillText(isHeads ? "REVEALED QUESTION" : "WHISPER PROMPT", w / 2, 686);

    ctx.fillStyle = "#ffffff";
    const cleanQ = input.question.replace(/^🤫\s*/, "");
    const qSize = cleanQ.length > 85 ? 46 : 54;
    ctx.font = `800 ${qSize}px ${SANS}`;
    const lines = wrapCanvasLines(ctx, cleanQ, w - 256, 4);
    const lineH = Math.round(qSize * 1.3);
    const startY = 835 - ((lines.length - 1) * lineH) / 2;
    lines.forEach((line, idx) => ctx.fillText(line, w / 2, startY + idx * lineH));
  }

  // Round Tally
  ctx.fillStyle = "#cbd5e1";
  ctx.font = `700 26px ${SANS}`;
  ctx.fillText(
    `Heads: ${input.headsCount} Revealed   ·   Tails: ${input.tailsCount} Secrets Kept`,
    w / 2,
    1118,
  );

  drawDomainFooter(ctx, accent, "Paranoia Questions");
  return toPngBlob(canvas);
}

/* ─── 5. /icebreaker: Icebreaker Timer + Card Draw ──────────────────────────── */

export interface IcebreakerCardInput {
  question: string;
  settingLabel: string;
  categoryLabel: string;
  depthLabel: string;
  timerSeconds: number;
  roundNumber: number;
  talkingPoints: readonly string[];
}

export async function renderIcebreakerTimerCardBlob(
  input: IcebreakerCardInput,
): Promise<Blob | null> {
  if (typeof document === "undefined") return null;
  const w = TOY_CARD_WIDTH;
  const h = TOY_CARD_HEIGHT;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#081423");
  bg.addColorStop(0.5, "#0e223d");
  bg.addColorStop(1, "#07101d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.5, 260, 30, w * 0.5, 260, 520);
  glow.addColorStop(0, "rgba(0,229,255,0.24)");
  glow.addColorStop(0.6, "rgba(52,211,153,0.1)");
  glow.addColorStop(1, "rgba(8,20,35,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, 800);

  roundRect(ctx, 44, 44, w - 88, h - 88, 40);
  ctx.strokeStyle = "rgba(0,229,255,0.42)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#67e8f9";
  ctx.font = `800 24px ${SANS}`;
  ctx.fillText(
    `ICEBREAKER DECK  ·  ROUND #${Math.max(1, input.roundNumber)}  ·  ${input.timerSeconds}S TIMER`,
    w / 2,
    114,
  );

  // Pills row: Setting + Category + Depth
  const pills = [input.settingLabel, input.categoryLabel, `${input.depthLabel} depth`];
  ctx.font = `800 22px ${SANS}`;
  const pillWs = pills.map((p) => ctx.measureText(p).width + 44);
  const pillGap = 16;
  const totalPillW = pillWs.reduce((a, b) => a + b, 0) + pillGap * (pills.length - 1);
  let px = (w - totalPillW) / 2;
  pills.forEach((pill, i) => {
    const pw = pillWs[i];
    roundRect(ctx, px, 158, pw, 48, 24);
    ctx.fillStyle = i === 0 ? "rgba(0,229,255,0.16)" : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = i === 0 ? "#00e5ff" : "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i === 0 ? "#67e8f9" : "#e2e8f0";
    ctx.fillText(pill, px + pw / 2, 183);
    px += pw + pillGap;
  });

  // Main Spotlight Card
  roundRect(ctx, 84, 248, w - 168, 560, 36);
  ctx.fillStyle = "rgba(255,255,255,0.065)";
  ctx.fill();
  ctx.strokeStyle = "rgba(0,229,255,0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  const qSize = input.question.length > 95 ? 50 : input.question.length > 60 ? 58 : 66;
  ctx.font = `900 ${qSize}px ${SANS}`;
  const qLines = wrapCanvasLines(ctx, input.question, w - 256, 5);
  const lineH = Math.round(qSize * 1.28);
  const startY = 528 - ((qLines.length - 1) * lineH) / 2;
  qLines.forEach((line, idx) => {
    ctx.fillText(line, w / 2, startY + idx * lineH);
  });

  // Follow-up prompts box
  if (input.talkingPoints.length > 0) {
    roundRect(ctx, 84, 846, w - 168, 280, 28);
    ctx.fillStyle = "rgba(52,211,153,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(52,211,153,0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#6ee7b7";
    ctx.font = `800 22px ${SANS}`;
    ctx.fillText("QUICK FOLLOW-UPS", 124, 894);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = `600 28px ${SANS}`;
    input.talkingPoints.slice(0, 2).forEach((pt, idx) => {
      const ptLine = wrapCanvasLines(ctx, `• ${pt}`, w - 248, 2);
      ptLine.forEach((l, li) => {
        ctx.fillText(l, 124, 948 + idx * 82 + li * 34);
      });
    });
  } else {
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `700 30px ${SANS}`;
    ctx.fillText(`Everyone takes ${input.timerSeconds} seconds to share!`, w / 2, 990);
  }

  drawDomainFooter(ctx, "#00e5ff", "Icebreaker Questions");
  return toPngBlob(canvas);
}
