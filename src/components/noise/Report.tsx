import { useEffect, useRef, useState } from "react";

export type Result = { date: string; percent: number; count: number; streak: number };

export default function Report({ result, es }: { result: Result; es: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [notice, setNotice] = useState("");
  const title = es ? "Nuestra clase" : "Our class";
  const summary = `${result.percent}% ${es ? "en calma" : "quiet time"}`;
  const stats = es ? `${result.count} personajes   ·   Racha de ${result.streak} días`
    : `${result.count} characters   ·   ${result.streak}-day streak`;

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#102740";
    ctx.fillRect(0, 0, 960, 480);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(title + "   ·   " + result.date, 480, 90);
    ctx.font = "bold 88px sans-serif";
    ctx.fillStyle = "#8ff4d8";
    ctx.fillText(summary, 480, 227);
    ctx.fillStyle = "#fff";
    ctx.font = "38px sans-serif";
    ctx.fillText(stats, 480, 323);
    ctx.font = "25px sans-serif";
    ctx.fillText("randomtopics.app", 480, 435);
  }, [title, result.date, summary, stats]);

  async function share() {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: [result.date, summary, stats].join(" · "), url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice(es ? "Enlace copiado" : "Link copied");
    } catch {
      setNotice(url);
    }
  }

  function download() {
    if (!canvas.current) return;
    const link = document.createElement("a");
    link.download = `class-${result.date}.png`;
    link.href = canvas.current.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="space-y-3 text-center">
      <canvas ref={canvas} width={960} height={480} role="img" aria-label={[result.date, summary, stats].join(", ")}
        className="w-full max-w-lg mx-auto rounded-xl" />
      <button type="button" className="underline mx-3" onClick={download}>{es ? "Descargar PNG" : "Download PNG"}</button>
      <button type="button" className="underline mx-3" onClick={share}>{es ? "Compartir" : "Share"}</button>
      <p role="status" className="break-all">{notice}</p>
    </div>
  );
}
