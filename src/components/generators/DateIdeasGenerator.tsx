"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { copyText, shareText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { createRng, newSeed } from "@/lib/randomGenerators";
import { shareCanvasPng, wrapLines } from "@/lib/shareImage";
import { typingTarget } from "./QuickSet";
import { DATE_IDEAS, VIBE_LABELS, type DateIdea, type Vibe } from "@/data/generators/dateIdeas";
import {
  DEFAULT_FILTERS, WHERE_LABEL, costLabel, dailyIdea, drawIdea, filterIdeas, ideaById, partiesFor, planText, splitPlan, todayIso,
  type Budget, type DateFilters,
} from "@/lib/generators/dateIdeas";

type FilterKey = keyof DateFilters;

const BUDGET_LABEL: Record<Budget, string> = {
  any: "Any budget", free: "Free", "10": "Under $10", "20": "Under $20", "60": "Under $60", splurge: "Splurge",
};
const WHO_LABEL = { any: "Anyone", couple: "Just us two", double: "Double date", group: "Group date" } as const;
const WHERE_OPTIONS = [["any", "Anywhere"], ["home", "🏠 At home"], ["in", "🏙️ Indoors"], ["out", "🌳 Outdoors"]] as const;

export interface DateIdeasGeneratorProps {
  /** GA tool_type and the {pageId}_use event prefix. */
  pageId: string;
  preset?: Partial<DateFilters>;
  /** Filter rows to show, in order. */
  show: FilterKey[];
  budgets?: Budget[];
  /** Shown in the ticket before the first draw (server-rendered, so it must be fixed). */
  initialId: string;
  daily?: boolean;
  /** Group page: number of people to split the plan between. */
  groupSizes?: number[];
  ticketLabel?: string;
}

const PINK = "#ff5c8a";
const CORAL = "#ff9a62";
const CREAM = "#fff7ef";
const INK = "#2a1720";

export default function DateIdeasGenerator(props: DateIdeasGeneratorProps) {
  const { pageId, preset, show, budgets = ["any", "free", "20", "60", "splurge"], initialId, daily = false, groupSizes, ticketLabel = "Admit two" } = props;
  const [filters, setFilters] = useState<DateFilters>({ ...DEFAULT_FILTERS, ...preset });
  const [idea, setIdea] = useState<DateIdea>(() => ideaById(initialId) ?? filterIdeas({ ...DEFAULT_FILTERS, ...preset })[0]);
  const [seen, setSeen] = useState<string[]>([initialId]);
  const [draws, setDraws] = useState(0);
  const [groupSize, setGroupSize] = useState(groupSizes?.[1] ?? 4);
  const [today, setToday] = useState<DateIdea | null>(null);
  const [kept, setKept] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const [spin, setSpin] = useState(false);

  const pool = useMemo(() => filterIdeas(filters), [filters]);
  const parties = useMemo(() => partiesFor(filters.who, groupSize), [filters.who, groupSize]);
  const split = filters.who === "double" || filters.who === "group";

  const flash = (text: string) => { setMsg(text); window.setTimeout(() => setMsg(""), 1800); };

  const writeUrl = useCallback((f: DateFilters, id: string | null) => {
    const params = new URLSearchParams();
    for (const k of show) if (f[k] !== (preset?.[k] ?? DEFAULT_FILTERS[k])) params.set(k, String(f[k]));
    if (id) params.set("idea", id);
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [show, preset]);

  // Restore ?idea= and filters from a shared link; compute today's idea on the client (date-dependent).
  /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of filters / shared idea from the URL after hydration */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const restored = { ...DEFAULT_FILTERS, ...preset } as DateFilters;
    const allowed: Record<FilterKey, readonly string[]> = {
      budget: budgets, where: WHERE_OPTIONS.map(([v]) => v), who: Object.keys(WHO_LABEL), vibe: ["any", ...Object.keys(VIBE_LABELS)], crowd: ["adults", "teens"],
    };
    for (const k of show) {
      const v = params.get(k);
      if (v && allowed[k].includes(v)) (restored as unknown as Record<string, string>)[k] = v;
    }
    setFilters(restored);
    const shared = ideaById(params.get("idea"));
    if (shared) { setIdea(shared); setSeen([shared.id]); }
    if (daily) setToday(dailyIdea(todayIso(), preset));
    try {
      const saved = JSON.parse(localStorage.getItem("rt_date_shortlist") ?? "[]");
      if (Array.isArray(saved)) setKept(saved.filter((id) => typeof id === "string" && ideaById(id)).slice(0, 6));
    } catch { /* storage blocked: shortlist just starts empty */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const draw = useCallback((source: string, f: DateFilters = filters, history: string[] = seen) => {
    const p = filterIdeas(f);
    if (!p.length) return;
    track("generate_start", { tool_type: pageId, requested_count: 1, locale: "en" });
    const out = drawIdea(p, history, createRng(newSeed()));
    if (!out.idea) return;
    setIdea(out.idea);
    setSeen(out.seen);
    setDraws((n) => n + 1);
    setSpin(true);
    window.setTimeout(() => setSpin(false), 260);
    writeUrl(f, out.idea.id);
    track("generate_success", { tool_type: pageId, result_count: 1, result_source: "editorial_pool", locale: "en" });
    track(`${pageId}_use`, { tool_type: pageId, content_source: source, budget: f.budget, who: f.who, locale: "en" });
  }, [filters, seen, pageId, writeUrl]);

  const keyRef = useRef(() => {});
  useEffect(() => { keyRef.current = () => draw("keyboard"); });
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !typingTarget(e.target) && !e.metaKey && !e.ctrlKey && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault(); keyRef.current();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);

  const setFilter = <K extends FilterKey>(key: K, value: DateFilters[K]) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    track("filter_select", { tool_type: pageId, filter_name: key, filter_value: String(value), locale: "en" });
    // Draw straight away when the current idea no longer fits, so the card always matches the filters.
    if (!filterIdeas(next).some((i) => i.id === idea.id)) draw("filter", next, []);
    else { setSeen([idea.id]); writeUrl(next, idea.id); }
  };

  const url = () => `${window.location.origin}${window.location.pathname}?idea=${idea.id}`;

  const sendPlan = async () => {
    const r = await shareText({ title: `Date idea: ${idea.title}`, text: planText(idea, "", split ? parties : []).trim(), url: url() });
    if (r.status === "shared") { flash(r.method === "native" ? "Sent ✓" : "Plan copied ✓"); track("share_click", { tool_type: pageId, share_method: r.method, locale: "en" }); track(`${pageId}_share`, { tool_type: pageId, share_method: r.method, locale: "en" }); }
  };
  const copyLink = async () => {
    if (await copyText(url())) { flash("Link copied ✓"); track("share_click", { tool_type: pageId, share_method: "link", locale: "en" }); }
  };
  const saveCard = async () => {
    const canvas = drawCard(idea, split ? splitPlan(idea, parties) : null, ticketLabel);
    const how = await shareCanvasPng(canvas, `date-idea-${idea.id}.png`, `Date idea: ${idea.title}`, url());
    flash(how === "shared" ? "Card shared ✓" : "Card saved ✓");
    track("share_result", { tool_type: pageId, share_method: `png_${how}`, locale: "en" });
  };
  const toggleKeep = () => {
    const next = kept.includes(idea.id) ? kept.filter((k) => k !== idea.id) : [idea.id, ...kept].slice(0, 6);
    setKept(next);
    try { localStorage.setItem("rt_date_shortlist", JSON.stringify(next)); } catch { /* ignore */ }
  };

  const chip = (active: boolean) =>
    `text-sm px-3 py-1.5 rounded-full border transition-all ${active
      ? "border-[#ff8aa8] text-[#ffd1dc] bg-[rgba(255,92,138,0.14)]"
      : "border-white/10 text-[var(--text-secondary)] hover:border-[#ff8aa8]/50"}`;

  const row = (key: FilterKey) => {
    const opts: [string, string][] =
      key === "budget" ? budgets.map((b) => [b, BUDGET_LABEL[b]])
        : key === "where" ? WHERE_OPTIONS.map(([v, l]) => [v, l])
          : key === "who" ? (Object.entries(WHO_LABEL) as [string, string][])
            : key === "vibe" ? [["any", "Any vibe"], ...(Object.entries(VIBE_LABELS) as [string, string][])]
              : [["adults", "Adults"], ["teens", "Teens (no bars)"]];
    return (
      <div key={key} className="flex flex-wrap gap-1.5" role="group" aria-label={key}>
        {opts.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={filters[key] === v} className={chip(filters[key] === v)}
            onClick={() => setFilter(key, v as DateFilters[typeof key])}>{l}</button>
        ))}
      </div>
    );
  };

  return (
    <section id="tool" className="max-w-3xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-4 sm:p-7">
        {today && (
          <button type="button" onClick={() => { setIdea(today); writeUrl(filters, today.id); track(`${pageId}_use`, { tool_type: pageId, content_source: "daily", locale: "en" }); }}
            className="w-full mb-4 flex items-center gap-3 rounded-xl border border-[#ff8aa8]/30 bg-[rgba(255,92,138,0.07)] px-3 py-2 text-left hover:border-[#ff8aa8]/60 transition-colors">
            <span className="text-xl" aria-hidden="true">📅</span>
            <span className="text-sm">
              <span className="block text-[11px] uppercase tracking-widest text-[#ffb3c6]">Today&apos;s date idea</span>
              <span className="text-[var(--text-primary)] font-semibold">{today.title}</span>
              <span className="text-[var(--text-muted)]"> · {costLabel(today.usd)} — tap to open</span>
            </span>
          </button>
        )}

        <div className="space-y-2 mb-5">
          {show.map(row)}
          {groupSizes && (
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="group size">
              <span className="text-xs uppercase tracking-widest text-[var(--text-muted)] mr-1">People</span>
              {groupSizes.map((n) => (
                <button key={n} type="button" aria-pressed={groupSize === n} className={chip(groupSize === n)} onClick={() => setGroupSize(n)}>{n}{n === groupSizes[groupSizes.length - 1] ? "+" : ""}</button>
              ))}
            </div>
          )}
        </div>

        {/* The ticket */}
        <article aria-live="polite" data-date-idea={idea.id}
          className={`relative rounded-2xl overflow-hidden shadow-[0_18px_40px_-18px_rgba(255,92,138,0.55)] transition-transform duration-200 ${spin ? "scale-[0.98] -rotate-1" : ""}`}
          style={{ background: CREAM, color: INK }}>
          <div className="flex items-center justify-between px-5 py-2.5 text-white text-[11px] font-bold uppercase tracking-[0.25em]"
            style={{ background: `linear-gradient(90deg, ${PINK}, ${CORAL})` }}>
            <span>{ticketLabel}</span>
            <span>Idea No. {String(DATE_IDEAS.indexOf(idea) + 1).padStart(3, "0")}</span>
          </div>
          <div className="px-5 sm:px-7 pt-4 pb-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight" style={{ fontFamily: "var(--font-display)" }}>{idea.title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed opacity-80">{idea.pitch}</p>
            <ul className="mt-3 flex flex-wrap gap-1.5 text-xs font-semibold">
              <li className="rounded-full px-2.5 py-1" style={{ background: "#ffe1e9" }}>💸 {costLabel(idea.usd)}</li>
              <li className="rounded-full px-2.5 py-1" style={{ background: "#ffeede" }}>📍 {WHERE_LABEL[idea.where]}</li>
              {idea.vibes.slice(0, 2).map((v: Vibe) => <li key={v} className="rounded-full px-2.5 py-1" style={{ background: "#f3ecff" }}>{VIBE_LABELS[v]}</li>)}
              {idea.adultsOnly && <li className="rounded-full px-2.5 py-1" style={{ background: "#eee" }}>21+</li>}
            </ul>
          </div>
          <div className="relative border-t-2 border-dashed" style={{ borderColor: "#e8cfd6" }}>
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[var(--bg-primary,#0b0b12)]" aria-hidden="true" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[var(--bg-primary,#0b0b12)]" aria-hidden="true" />
          </div>
          <div className="px-5 sm:px-7 py-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-60 mb-2">{split ? "The plan · who does what" : "The plan"}</p>
            <ol className="space-y-1.5 text-sm">
              {(split ? splitPlan(idea, parties) : idea.plan.map((step) => ({ step, owner: "" }))).map((s, i) => (
                <li key={i} className="flex gap-2.5 items-start">
                  <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full text-[11px] font-bold text-white flex items-center justify-center" style={{ background: PINK }}>{i + 1}</span>
                  <span className="flex-1">{s.step}{s.owner && <span className="ml-1.5 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] font-semibold" style={{ background: "#ffe1e9", color: "#b0204b" }}>{s.owner}</span>}</span>
                </li>
              ))}
            </ol>
          </div>
        </article>

        <div className="mt-5 flex flex-col items-center gap-3">
          <button type="button" onClick={() => draw("button")} disabled={!pool.length}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-base font-bold text-white transition-transform active:scale-95 disabled:opacity-40"
            style={{ background: `linear-gradient(90deg, ${PINK}, ${CORAL})`, boxShadow: "0 6px 20px -6px rgba(255,92,138,.7)" }}>
            🎲 {draws ? "Another idea" : "Give me a date idea"}
          </button>
          <p className="text-xs text-[var(--text-muted)] text-center">
            {pool.length ? `${pool.length} ideas match · no repeats until you've seen them all · Space = next` : "Nothing matches — loosen a filter."}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={sendPlan} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-primary)] hover:border-[#ff8aa8]/60">💌 Send the plan</button>
            <button type="button" onClick={saveCard} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-primary)] hover:border-[#ff8aa8]/60">🖼️ Save card</button>
            <button type="button" onClick={copyLink} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-secondary)] hover:border-[#ff8aa8]/60">🔗 Copy link</button>
            <button type="button" onClick={toggleKeep} aria-pressed={kept.includes(idea.id)} className="px-4 py-2 rounded-lg text-sm border border-white/15 text-[var(--text-secondary)] hover:border-[#ff8aa8]/60">
              {kept.includes(idea.id) ? "♥ Kept" : "♡ Keep"}
            </button>
          </div>
          <p className="text-sm h-5 text-[#ffb3c6]" role="status">{msg}</p>
        </div>

        {kept.length > 0 && (
          <div className="mt-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <p className="text-[11px] uppercase tracking-widest text-[var(--text-muted)] mb-2">Your shortlist (saved in this browser)</p>
            <div className="flex flex-wrap gap-1.5">
              {kept.map((id) => { const k = ideaById(id)!; return (
                <button key={id} type="button" onClick={() => { setIdea(k); writeUrl(filters, k.id); }} className={chip(idea.id === id)}>{k.title}</button>
              ); })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** 1080×1350 share card, drawn without web fonts so it never renders tofu. */
export function drawCard(idea: DateIdea, steps: { step: string; owner: string }[] | null, label: string): HTMLCanvasElement {
  const w = 1080, h = 1350;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, PINK); bg.addColorStop(1, CORAL);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  const x = 80, y = 120, cw = w - 160, ch = h - 260;
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 36); ctx.fill();
  const sans = "system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = PINK; ctx.font = `800 30px ${sans}`;
  ctx.fillText(label.toUpperCase().split("").join(" "), x + 60, y + 80);
  ctx.fillStyle = INK; ctx.font = `800 76px ${sans}`;
  let cy = y + 180;
  for (const line of wrapLines(ctx, idea.title, cw - 120).slice(0, 3)) { ctx.fillText(line, x + 60, cy); cy += 86; }
  ctx.font = `400 38px ${sans}`; ctx.fillStyle = "#5a4450";
  cy += 10;
  for (const line of wrapLines(ctx, idea.pitch, cw - 120).slice(0, 3)) { ctx.fillText(line, x + 60, cy); cy += 50; }
  ctx.font = `700 32px ${sans}`; ctx.fillStyle = "#b0204b";
  cy += 20;
  ctx.fillText(`${costLabel(idea.usd)}  ·  ${WHERE_LABEL[idea.where]}`, x + 60, cy);
  cy += 50;
  ctx.setLineDash([14, 12]); ctx.strokeStyle = "#e8cfd6"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 30, cy); ctx.lineTo(x + cw - 30, cy); ctx.stroke(); ctx.setLineDash([]);
  cy += 70;
  ctx.fillStyle = INK;
  const list = steps ?? idea.plan.map((step) => ({ step, owner: "" }));
  list.forEach((s, i) => {
    ctx.fillStyle = PINK; ctx.beginPath(); ctx.arc(x + 82, cy - 12, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = `800 26px ${sans}`; ctx.textAlign = "center"; ctx.fillText(String(i + 1), x + 82, cy - 3); ctx.textAlign = "left";
    ctx.fillStyle = INK; ctx.font = `500 34px ${sans}`;
    const text = s.owner ? `${s.step} — ${s.owner}` : s.step;
    const lines = wrapLines(ctx, text, cw - 180).slice(0, 2);
    lines.forEach((l, j) => ctx.fillText(l, x + 125, cy + j * 44));
    cy += 44 * lines.length + 30;
  });
  ctx.fillStyle = "#fff"; ctx.font = `700 34px ${sans}`; ctx.textAlign = "center";
  ctx.fillText("randomtopics.app/date-ideas-generator", w / 2, h - 70);
  ctx.textAlign = "left";
  return c;
}
