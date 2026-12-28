// The "2026 in 7 questions" recap image (1080x1920, story size). The layout is pure so a test can
// prove that the longest allowed answers still fit; drawing only paints what the layout decided.
import { END_OF_YEAR, END_OF_YEAR_PATH } from "@/data/endOfYearQuestions";

export const CARD_W = 1080;
export const CARD_H = 1920;
export const ANSWER_MAX = 110;

export const PAPER = "#f7efdc";
export const INK = "#2a2118";
export const STAMP = "#b83a22";
export const MUTED = "#7a6a55";

const MARGIN = 96;
const TEXT_W = CARD_W - MARGIN * 2;
const BODY_TOP = 530;
const BODY_BOTTOM = CARD_H - 190;
const LABEL_H = 40;
const ROW_GAP = 30;
const MAX_LINES = 4;
const SIZES = [46, 42, 38, 34, 30, 26];

export interface CardEntry { label: string; answer: string }
export interface CardRow { label: string; lines: string[]; y: number }
export interface CardLayout { fontPx: number; lineHeight: number; rows: CardRow[]; bottom: number }
export type Measure = (text: string, fontPx: number) => number;

function breakWord(word: string, fontPx: number, measure: Measure): string[] {
  const parts: string[] = [];
  let part = "";
  for (const ch of word) {
    if (part && measure(part + ch, fontPx) > TEXT_W) { parts.push(part); part = ch; } else part += ch;
  }
  return [...parts, part];
}

export function wrapAnswer(text: string, fontPx: number, measure: Measure): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.trim().split(/\s+/).flatMap((w) => (measure(w, fontPx) > TEXT_W ? breakWord(w, fontPx, measure) : [w]))) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, fontPx) > TEXT_W) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > MAX_LINES) {
    const kept = lines.slice(0, MAX_LINES);
    kept[MAX_LINES - 1] = `${kept[MAX_LINES - 1].replace(/[\s.,;:!?-]+$/, "")}…`;
    return kept;
  }
  return lines;
}

/** Answered rows only (blank ones are skipped); picks the biggest font that fits the body area. */
export function layoutYearCard(entries: readonly CardEntry[], measure: Measure): CardLayout {
  const answered = entries.filter((e) => e.answer.trim());
  let fontPx = SIZES[SIZES.length - 1];
  let wrapped: string[][] = [];
  for (const size of SIZES) {
    wrapped = answered.map((e) => wrapAnswer(e.answer, size, measure));
    const height = wrapped.reduce((sum, lines) => sum + LABEL_H + lines.length * size * 1.3 + ROW_GAP, -ROW_GAP);
    fontPx = size;
    if (height <= BODY_BOTTOM - BODY_TOP) break;
  }
  const lineHeight = Math.round(fontPx * 1.3);
  const total = wrapped.reduce((sum, lines) => sum + LABEL_H + lines.length * lineHeight + ROW_GAP, -ROW_GAP);
  let y = BODY_TOP + Math.max(0, Math.min(40, (BODY_BOTTOM - BODY_TOP - total) / 2));
  const rows = answered.map((e, i) => {
    const row = { label: e.label, lines: wrapped[i], y };
    y += LABEL_H + wrapped[i].length * lineHeight + ROW_GAP;
    return row;
  });
  return { fontPx, lineHeight, rows, bottom: y - ROW_GAP };
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const SERIF = "Georgia, 'Times New Roman', serif";

export function drawYearCard(ctx: CanvasRenderingContext2D, entries: readonly CardEntry[], title: string): CardLayout {
  const layout = layoutYearCard(entries, (text, px) => { ctx.font = `${px}px ${SERIF}`; return ctx.measureText(text).width; });

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, CARD_W - 80, CARD_H - 80);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(54, 54, CARD_W - 108, CARD_H - 108);

  // Twelve months, every one crossed off: the year is done.
  const cell = (CARD_W - MARGIN * 2) / 12;
  ctx.textAlign = "center";
  ctx.font = `bold 22px ${SERIF}`;
  MONTHS.forEach((m, i) => {
    const cx = MARGIN + cell * i + cell / 2;
    ctx.fillStyle = INK;
    ctx.fillText(m, cx, 164);
    ctx.strokeStyle = STAMP;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 17, 94);
    ctx.lineTo(cx + 17, 134);
    ctx.moveTo(cx + 17, 94);
    ctx.lineTo(cx - 17, 134);
    ctx.stroke();
  });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(MARGIN, 196);
  ctx.lineTo(CARD_W - MARGIN, 196);
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = `bold 250px ${SERIF}`;
  ctx.fillText(String(END_OF_YEAR), CARD_W / 2, 410);
  ctx.fillStyle = STAMP;
  ctx.font = `italic 52px ${SERIF}`;
  ctx.fillText(title, CARD_W / 2, 480);

  ctx.textAlign = "left";
  for (const row of layout.rows) {
    ctx.fillStyle = STAMP;
    ctx.font = `bold 26px ${SERIF}`;
    const label = row.label.toUpperCase().split("").join(" ");
    ctx.fillText(label, MARGIN, row.y + 26);
    const labelWidth = ctx.measureText(label).width;
    ctx.strokeStyle = STAMP;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN + labelWidth + 20, row.y + 18);
    ctx.lineTo(CARD_W - MARGIN, row.y + 18);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `${layout.fontPx}px ${SERIF}`;
    row.lines.forEach((line, i) => ctx.fillText(line, MARGIN, row.y + LABEL_H + layout.fontPx + i * layout.lineHeight - 4));
  }

  ctx.save();
  ctx.translate(CARD_W - 250, CARD_H - 150);
  ctx.rotate(-0.12);
  ctx.strokeStyle = STAMP;
  ctx.fillStyle = STAMP;
  ctx.lineWidth = 5;
  ctx.strokeRect(-130, -42, 260, 84);
  ctx.textAlign = "center";
  ctx.font = `bold 34px ${SERIF}`;
  ctx.fillText(`FILED ${END_OF_YEAR}`, 0, 12);
  ctx.restore();

  ctx.textAlign = "left";
  ctx.fillStyle = MUTED;
  ctx.font = `28px ${SERIF}`;
  ctx.fillText(`randomtopics.app${END_OF_YEAR_PATH}`, MARGIN, CARD_H - 120);
  return layout;
}
