import { shareCanvasPng, wrapLines } from "@/lib/shareImage";

export async function shareWheelCard(text: string, category: string, turn: string, spanish: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const background = ctx.createLinearGradient(0, 0, 1080, 1080);
  background.addColorStop(0, "#301943");
  background.addColorStop(1, "#081b28");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1080, 1080);
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    ctx.arc(930, 148, 76, i * Math.PI / 8, (i + 0.92) * Math.PI / 8);
    ctx.lineWidth = 34;
    ctx.strokeStyle = `hsl(${i * 42}, 85%, 65%)`;
    ctx.stroke();
  }
  ctx.fillStyle = "#77f8eb";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(category, 80, 145, 710);
  ctx.fillStyle = "#ffc3e4";
  ctx.font = "36px sans-serif";
  ctx.fillText(turn, 80, 208, 710);
  ctx.fillStyle = "white";
  let size = 76;
  let lines: string[];
  do {
    ctx.font = `bold ${size}px sans-serif`;
    lines = wrapLines(ctx, text, 920);
    if (lines.length * size * 1.2 <= 610) break;
    size -= 4;
  } while (size >= 32);
  lines.forEach((line, i) => ctx.fillText(line, 80, 590 + (i - (lines.length - 1) / 2) * size * 1.2, 920));
  ctx.font = "bold 36px sans-serif";
  ctx.fillStyle = "#77f8eb";
  const path = spanish ? "/es/spin-the-wheel" : "/spin-the-wheel";
  ctx.fillText("randomtopics.app" + path, 80, 990);
  return shareCanvasPng(canvas, "randomtopics.png", category, "https://randomtopics.app" + path);
}
