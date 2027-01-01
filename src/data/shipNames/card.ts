import type { Candidate } from "./engine";

export const inks = ["#ba3931", "#4046aa", "#00664c", "#915400"];
export const paper = "#fffcf5";

export function ink(sources: number[]) {
  const colors = sources.map(i => inks[i]);
  if (colors.length < 2) return colors[0] ?? "#222638";
  return 'linear-gradient(to bottom, ' + colors.map((color,i) =>
    color + " " + i * 100 / colors.length + "% " + (i + 1) * 100 / colors.length + "%"
  ).join(", ") + ")";
}

export async function downloadCard(row: Candidate, names: string[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";
  await document.fonts.load("800 128px " + family);
  await document.fonts.ready;

  ctx.textBaseline = "middle";
  const margin = 72;
  const available = canvas.width - 2 * margin;
  const bandHeight = 420;
  const bandTop = (canvas.height - bandHeight) / 2;

  function line(parts: Candidate["parts"], y: number, max: number, original = false) {
    const width = () => parts.reduce((w,p) => w + ctx.measureText(p.text).width, 0);
    ctx.font = "800 " + max + "px " + family;
    const size = Math.min(max, max * available / width());
    ctx.font = "800 " + size + "px " + family;
    let x = original ? margin : (canvas.width - width()) / 2;
    for (const {text,sources} of parts) {
      if (sources.length > 1) {
        const gradient = ctx.createLinearGradient(0, y - size * .32, 0, y + size * .32);
        sources.forEach((source,i) => {
          gradient.addColorStop(i / sources.length, inks[source]);
          gradient.addColorStop((i+1) / sources.length, inks[source]);
        });
        ctx.fillStyle = gradient;
      } else ctx.fillStyle = original ? paper : inks[sources[0]] ?? "#222638";
      ctx.fillText(text, x, y);
      x += ctx.measureText(text).width;
    }
  }
  const above = Math.ceil(names.length / 2);
  names.forEach((text,i) => {
    const top = i < above;
    const height = bandTop / (top ? above : names.length - above);
    const y = top ? i * height : bandTop + bandHeight + (i - above) * height;
    ctx.fillStyle = inks[i];
    ctx.fillRect(0, y, canvas.width, height);
    line([{ text, sources: [] }], y + height / 2, Math.floor(height * .67), true);
  });
  ctx.fillStyle = paper;
  ctx.fillRect(0, bandTop, canvas.width, bandHeight);
  line(row.parts, canvas.height / 2, 360);

  const link = document.createElement("a");
  link.download = "ship-name-card.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
