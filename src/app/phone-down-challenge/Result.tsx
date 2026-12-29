import Link from "next/link";
import { useState } from "react";
import { formatSurvived, pickPenalty, shareText } from "@/lib/phone-down/logic";
import { copyText } from "@/lib/clipboard";
import { exportToyCardBlob, TOY_CARD_HEIGHT, TOY_CARD_WIDTH } from "@/lib/toy/shareCard";
import { track } from "@/lib/track";

const labels = {
  hidden: "Switched apps or screen locked",
  motion: "Picked up",
  disconnect: "Lost connection",
  finish: "Focus complete",
};

function card(time: string, line: string) {
  const canvas = document.createElement("canvas");
  canvas.width = TOY_CARD_WIDTH;
  canvas.height = TOY_CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#07151c";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.fillStyle = "#73f8e7";
  ctx.font = "bold 44px system-ui";
  ctx.fillText("PHONE DOWN CHALLENGE", 540, 180);
  ctx.beginPath();
  ctx.arc(540, 446, 26, 0, 2 * Math.PI);
  ctx.fill();
  ctx.font = "bold 128px monospace";
  ctx.fillText(time, 540, 675, 960);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 66px system-ui";
  ctx.fillText(line, 540, 835, 950);
  ctx.font = "40px system-ui";
  ctx.fillText("randomtopics.app/phone-down-challenge", 540, 1200);
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
}

type Props = {
  survivedMs: number;
  loserName?: string;
  reason: keyof typeof labels;
  replay: React.MouseEventHandler<HTMLButtonElement>;
};

export default function Result({ survivedMs, loserName, reason, replay }: Props) {
  const [penalty, setPenalty] = useState<ReturnType<typeof pickPenalty>>();
  const [status, setStatus] = useState("");
  const mode = loserName ? "table" : "solo";
  const time = formatSurvived(survivedMs);
  async function share() {
    const text = shareText({ mode, survivedMs, loserName }) + "\n" + location.origin + "/phone-down-challenge?from=share";
    try {
      const blob = await card(time, loserName ? loserName + " lost." : "Phone-free focus");
      const { status } = await exportToyCardBlob(blob, "phone-down.png", text);
      if (status === "aborted") return;
      if (status === "native") setStatus("Shared!");
      else {
        const copied = await copyText(text);
        setStatus((status === "failed" ? "" : "Card downloaded. ") + (copied ? "Text copied." : text));
        if (!copied && status === "failed") return;
      }
      track("phone_down_share", { mode });
    } catch { setStatus(text); }
  }
  return <div className="space-y-3 wrap-anywhere">
    <h2 className="text-2xl font-bold">{loserName ? loserName + " touched their phone first" : "You lasted " + time}</h2>
    {loserName && <p className="font-mono text-3xl text-[var(--neon-cyan)]">{time}</p>}
    <p>{labels[reason]}</p>
    {loserName && <button className="min-h-11 w-full rounded-xl bg-white/10" onClick={() => setPenalty(pickPenalty(Math.floor(Math.random() * 30)))}>Draw a penalty</button>}
    {penalty && <p className="rounded-xl bg-amber-100 p-3 text-slate-950">{penalty.text} {penalty.href && <Link prefetch={false} className="underline" href={penalty.href}>Get a prompt</Link>}</p>}
    <div className="flex gap-2">
      <button className="min-h-11 flex-1 rounded-xl border border-white/30" onClick={replay}>Play again</button>
      <button className="min-h-11 flex-1 rounded-xl bg-[var(--neon-cyan)] font-bold text-black" onClick={share}>Share</button>
    </div>
    <p role="status" className="text-sm">{status}</p>
  </div>;
}
