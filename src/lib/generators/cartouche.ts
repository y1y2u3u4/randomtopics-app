import { signs } from "./hieroglyphs";

export const themes = {
  Papyrus: ["#f7e3b6", "#452c19", "#995321"],
  Gold: ["#102b34", "#ffe198", "#d3a14e"],
  Stone: ["#d5d7cf", "#203237", "#536665"],
};
export type Theme = keyof typeof themes;

export async function drawCartouche(text: string, vertical: boolean, theme: Theme) {
  const font = '88px "Cartouche Signs"';
  const faces = await document.fonts.load(font, signs.map(s => s.glyph).join(""));
  if (!faces.length) throw new Error("Missing sign font");
  await document.fonts.ready;

  const chars = Array.from(text);
  const span = Math.min(12, chars.length);
  const lines = Math.ceil(chars.length / span);
  const canvas = document.createElement("canvas");
  const w = canvas.width = (vertical ? lines : span) * 120 + 200;
  const h = canvas.height = (vertical ? span : lines) * 120 + 220;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const [paper, ink, rope] = themes[theme];
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = rope;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.roundRect(42, 36, w - 84, h - 108, 120);
  ctx.stroke();
  ctx.strokeStyle = paper;
  ctx.lineWidth = 9;
  ctx.setLineDash([3, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = rope;
  ctx.fillRect(w / 2 - 84, h - 48, 168, 14);
  for (let i = -2; i <= 2; i++) ctx.fillRect(w / 2 + i * 10 - 4, h - 84, 8, 34);

  ctx.font = font + ", sans-serif";
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  chars.forEach((ch, i) => {
    const line = Math.floor(i / span);
    const size = Math.min(span, chars.length - line * span);
    const along = (i % span - (size - 1) / 2) * 120;
    const across = (line - (lines - 1) / 2) * 120;
    const x = w / 2 + (vertical ? across : along);
    const y = h / 2 - 18 + (vertical ? along : across);
    const m = ctx.measureText(ch);
    ctx.fillText(ch, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2, 110);
  });
  return canvas.toDataURL("image/png");
}
