import { themes, type Card } from "./goals2027";

export function exportCard(card: Card, print: boolean, template: boolean) {
  const [paper, accent, ink, tile, font] = themes[card.theme];
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1600, 1920);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, 1528, 1848);
  ctx.fillStyle = accent;
  ctx.font = "bold 116px " + font;
  ctx.fillText("2027 Bingo", 800, 148);
  for (const x of [305, 1295]) {
    for (const [offset, y, radius] of [[0, 148, 50], [-58, 95, 15], [62, 188, 19]]) {
      const cx = x + offset;
      ctx.beginPath();
      ctx.moveTo(cx, y - radius);
      ctx.quadraticCurveTo(cx, y, cx + radius, y);
      ctx.quadraticCurveTo(cx, y, cx, y + radius);
      ctx.quadraticCurveTo(cx, y, cx - radius, y);
      ctx.quadraticCurveTo(cx, y, cx, y - radius);
      ctx.fill();
    }
  }
  ctx.font = "bold 34px " + font;
  ctx.fillText("M Y   N E W   Y E A R   G O A L S", 800, 255);
  const step = 1440 / card.size;
  card.cells.forEach(({ text, done }, i) => {
    const x = 80 + (i % card.size) * step + step / 2;
    const y = 320 + Math.floor(i / card.size) * step + step / 2;
    ctx.fillStyle = done ? accent : tile;
    ctx.beginPath();
    ctx.roundRect(x - step / 2 + 5, y - step / 2 + 5, step - 10, step - 10, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = done ? paper : ink;
    if (done) {
      const top = y - step / 2;
      ctx.save();
      ctx.strokeStyle = paper;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 14, top + 32);
      ctx.lineTo(x - 4, top + 42);
      ctx.lineTo(x + 15, top + 21);
      ctx.stroke();
      ctx.restore();
    }
    if (!text) return;
    const words = text.trim().split(/\s+/);
    for (let size = Math.floor(step / 7); size >= 12; size--) {
      ctx.font = "bold " + size + "px " + font;
      const rows: string[] = [];
      let row = "";
      if (size > 20 && words.some((word) => ctx.measureText(word).width > step - 36)) continue;
      for (const word of words) {
        if (row && ctx.measureText(row + " " + word).width > step - 36) {
          rows.push(row);
          row = "";
        }
        if (row) row += " ";
        for (const char of word) {
          if (ctx.measureText(row + char).width > step - 36) {
            rows.push(row);
            row = "";
          }
          row += char;
        }
      }
      rows.push(row);
      if (rows.length * size * 1.13 <= step - (done ? 70 : 32)) {
        rows.forEach((line, j) =>
          ctx.fillText(line, x, y + (done ? 17 : 0) + (j - (rows.length - 1) / 2) * size * 1.13),
        );
        break;
      }
    }
  });
  ctx.fillStyle = accent;
  ctx.font = "bold 32px " + font;
  ctx.fillText(
    template
      ? "ONE SQUARE AT A TIME"
      : card.cells.filter((c) => c.done).length + " / " + card.cells.length + "   SQUARES MARKED",
    800,
    1820,
  );
  if (print) {
    canvas.id = "print-goals";
    document.getElementById(canvas.id)?.remove();
    document.body.append(canvas);
    window.addEventListener("afterprint", () => canvas.remove(), { once: true });
    window.print();
  } else {
    const link = document.createElement("a");
    link.download = template ? "2027-bingo-template.png" : "2027-bingo.png";
    link.href = canvas.toDataURL();
    link.click();
  }
}
