"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText, shareText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import { shareCanvasPng, wrapLines } from "@/lib/shareImage";
import { typingTarget } from "./QuickSet";
import { costLabel, nightCost, nightFromKey, nightKey, rollNight, type DateNight, type NightSlot } from "@/lib/generators/dateIdeas";

const PAGE = "date_night_generator";
const CAPS: [string, number | null][] = [["Any budget", null], ["Under $30", 30], ["Under $60", 60], ["Under $100", 100]];
const SLOTS: { id: NightSlot; label: string; emoji: string }[] = [
  { id: "activity", label: "The plan", emoji: "🎟️" },
  { id: "food", label: "The food", emoji: "🍝" },
  { id: "twist", label: "The twist", emoji: "✨" },
];

export default function DateNightGenerator({ initialKey }: { initialKey: string }) {
  const [atHome, setAtHome] = useState(true);
  const [cap, setCap] = useState<number | null>(null);
  const [night, setNight] = useState<DateNight | null>(() => nightFromKey(initialKey));
  const [locked, setLocked] = useState<NightSlot[]>([]);
  const [rolls, setRolls] = useState(0);
  const [msg, setMsg] = useState("");
  const flash = (t: string) => { setMsg(t); window.setTimeout(() => setMsg(""), 1800); };

  const writeUrl = (n: DateNight | null, home: boolean, c: number | null) => {
    const p = new URLSearchParams();
    if (!home) p.set("out", "1");
    if (c) p.set("max", String(c));
    if (n) p.set("n", nightKey(n));
    window.history.replaceState(null, "", `${window.location.pathname}?${p.toString()}`);
  };

  /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of a shared date night from the URL after hydration */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const home = p.get("out") !== "1";
    const max = Number(p.get("max"));
    const c = CAPS.some(([, v]) => v === max) ? max : null;
    setAtHome(home); setCap(c);
    const shared = nightFromKey(p.get("n"));
    if (shared) setNight(shared);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const roll = useCallback((source: string, home = atHome, c = cap, lock = locked) => {
    track("generate_start", { tool_type: PAGE, requested_count: 1, locale: "en" });
    const next = rollNight(createRng(newSeed()), home, c, night, lock);
    if (!next) return;
    setNight(next); setRolls((r) => r + 1);
    writeUrl(next, home, c);
    track("generate_success", { tool_type: PAGE, result_count: 1, result_source: "editorial_pool", locale: "en" });
    track(`${PAGE}_use`, { tool_type: PAGE, content_source: source, at_home: home ? 1 : 0, locale: "en" });
  }, [atHome, cap, locked, night]);

  const keyRef = useRef(() => {});
  useEffect(() => { keyRef.current = () => roll("keyboard"); });
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !typingTarget(e.target) && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); keyRef.current(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const toggleLock = (s: NightSlot) => setLocked((l) => (l.includes(s) ? l.filter((x) => x !== s) : [...l, s]));
  const value = (n: DateNight, s: NightSlot) => (s === "activity" ? n.activity.title : s === "food" ? n.food.label : n.twist.label);
  const detail = (n: DateNight, s: NightSlot) => (s === "activity" ? n.activity.pitch : s === "food" ? (n.food.home ? "Cook or assemble at home" : "Out on the town") : "House rule for tonight");

  const text = (n: DateNight) => [
    "Date night plan 💞", `🎟️ ${n.activity.title} — ${n.activity.pitch}`, `🍝 ${n.food.label}`, `✨ ${n.twist.label}`, `Rough cost: ${costLabel(nightCost(n))}`,
  ].join("\n");
  const link = (n: DateNight) => `${window.location.origin}${window.location.pathname}?n=${nightKey(n)}`;

  const send = async () => {
    if (!night) return;
    const r = await shareText({ title: "Date night plan", text: text(night), url: link(night) });
    if (r.status === "shared") { flash(r.method === "native" ? "Sent ✓" : "Plan copied ✓"); track("share_click", { tool_type: PAGE, share_method: r.method, locale: "en" }); track(`${PAGE}_share`, { tool_type: PAGE, share_method: r.method, locale: "en" }); }
  };
  const save = async () => {
    if (!night) return;
    const how = await shareCanvasPng(drawNight(night), "date-night-plan.png", "Date night plan", link(night));
    flash(how === "shared" ? "Card shared ✓" : "Card saved ✓");
    track("share_result", { tool_type: PAGE, share_method: `png_${how}`, locale: "en" });
  };

  const chip = (active: boolean) => `text-sm px-3 py-1.5 rounded-full border transition-all ${active ? "border-[#ff8aa8] text-[#ffd1dc] bg-[rgba(255,92,138,0.14)]" : "border-white/10 text-[var(--text-secondary)] hover:border-[#ff8aa8]/50"}`;

  return (
    <section id="tool" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-4 sm:p-7">
        <div className="flex flex-wrap gap-1.5 mb-2" role="group" aria-label="where">
          {[["🏠 Night in", true], ["🌆 Night out", false]].map(([l, v]) => (
            <button key={String(v)} type="button" aria-pressed={atHome === v} className={chip(atHome === v)}
              onClick={() => { setAtHome(v as boolean); roll("filter", v as boolean, cap, []); setLocked([]); }}>{l as string}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 mb-5" role="group" aria-label="budget">
          {CAPS.map(([l, v]) => (
            <button key={l} type="button" aria-pressed={cap === v} className={chip(cap === v)} onClick={() => { setCap(v); roll("filter", atHome, v, []); setLocked([]); }}>{l}</button>
          ))}
        </div>

        {night && (
          <div className="grid gap-3 sm:grid-cols-3" aria-live="polite" data-date-night={nightKey(night)}>
            {SLOTS.map((s) => {
              const isLocked = locked.includes(s.id);
              return (
                <div key={s.id} className="relative rounded-2xl p-4 flex flex-col" style={{ background: "#fff7ef", color: "#2a1720", boxShadow: isLocked ? "0 0 0 3px #ff5c8a" : "0 14px 30px -18px rgba(255,92,138,.6)" }}>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b0204b]">{s.emoji} {s.label}</p>
                  <p className="mt-1.5 text-lg font-extrabold leading-snug" style={{ fontFamily: "var(--font-display)" }}>{value(night, s.id)}</p>
                  <p className="mt-1 text-[13px] opacity-70 flex-1">{detail(night, s.id)}</p>
                  <button type="button" onClick={() => toggleLock(s.id)} aria-pressed={isLocked}
                    className="mt-3 self-start rounded-full px-3 py-1 text-xs font-semibold" style={{ background: isLocked ? "#ff5c8a" : "#ffe1e9", color: isLocked ? "#fff" : "#b0204b" }}>
                    {isLocked ? "🔒 Locked" : "🔓 Keep this"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {night && <p className="mt-3 text-center text-sm text-[var(--text-secondary)]">Rough cost for two: <strong className="text-[var(--text-primary)]">{costLabel(nightCost(night))}</strong></p>}

        <div className="mt-5 flex flex-col items-center gap-3">
          <button type="button" onClick={() => roll("button")} className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-base font-bold text-white transition-transform active:scale-95"
            style={{ background: "linear-gradient(90deg,#ff5c8a,#ff9a62)", boxShadow: "0 6px 20px -6px rgba(255,92,138,.7)" }}>
            🎲 {rolls ? (locked.length ? "Re-roll the unlocked ones" : "Roll another date night") : "Roll a date night"}
          </button>
          <p className="text-xs text-[var(--text-muted)]">Lock what you like, re-roll the rest · Space = roll</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={send} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-primary)] hover:border-[#ff8aa8]/60">💌 Send the plan</button>
            <button type="button" onClick={save} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-primary)] hover:border-[#ff8aa8]/60">🖼️ Save card</button>
            <button type="button" onClick={async () => { if (night && await copyText(link(night))) flash("Link copied ✓"); }} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-secondary)] hover:border-[#ff8aa8]/60">🔗 Copy link</button>
          </div>
          <p className="text-sm h-5 text-[#ffb3c6]" role="status">{msg}</p>
        </div>
      </div>
    </section>
  );
}

function drawNight(n: DateNight): HTMLCanvasElement {
  const w = 1080, h = 1350;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#ff5c8a"); bg.addColorStop(1, "#ff9a62");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  const sans = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#fff"; ctx.font = `800 64px ${sans}`; ctx.textAlign = "center";
  ctx.fillText("Tonight's date night", w / 2, 150);
  ctx.textAlign = "left";
  const rows: [string, string][] = [["THE PLAN", n.activity.title], ["THE FOOD", n.food.label], ["THE TWIST", n.twist.label]];
  let y = 220;
  for (const [label, value] of rows) {
    ctx.fillStyle = "#fff7ef"; ctx.beginPath(); ctx.roundRect(80, y, w - 160, 270, 32); ctx.fill();
    ctx.fillStyle = "#b0204b"; ctx.font = `800 28px ${sans}`; ctx.fillText(label.split("").join(" "), 130, y + 70);
    ctx.fillStyle = "#2a1720"; ctx.font = `800 56px ${sans}`;
    wrapLines(ctx, value, w - 260).slice(0, 2).forEach((l, i) => ctx.fillText(l, 130, y + 150 + i * 64));
    y += 300;
  }
  ctx.fillStyle = "#fff"; ctx.font = `700 34px ${sans}`; ctx.textAlign = "center";
  ctx.fillText(`Rough cost: ${costLabel(nightCost(n))}`, w / 2, y + 30);
  ctx.fillText("randomtopics.app/date-night-generator", w / 2, h - 60);
  return c;
}
