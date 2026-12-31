"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { CHARGES, CHARGE_GROUPS, CHARGE_IDS, RANDOM_POOLS, TOPS, TOP_IDS, chargeById } from "@/data/coatOfArms/catalog";
import {
  DIVISIONS, MOTTOES, MOTTO_MAX, ORDINARIES, SEED_MAX, SHIELDS, TINCTURES,
  blazon, canCounterchange, clashes, cleanMotto, countsFor, decodeCoat, encodeCoat, parseSeed, randomCoat, renderCoat, tincture,
  type ChargeGroup, type CoatArt, type CoatConfig, type FigureArt, type TinctureId,
} from "@/lib/coatOfArms";

const TOOL = "coat_of_arms_maker";
const TABS = ["Shield", "Colors", "Bands", "Symbol", "Crest", "Motto"] as const;
type Tab = (typeof TABS)[number];
const BACKGROUNDS = [
  { id: "none", label: "Transparent", color: undefined },
  { id: "white", label: "White", color: "#ffffff" },
  { id: "parchment", label: "Parchment", color: "#f1e4c6" },
] as const;

const art: CoatArt = { figures: {}, glyphs: {} };
const pending = new Map<string, Promise<void>>();
/** Figures are fetched one by one when a design first needs them, then kept for the session. */
function loadFigure(id: string): Promise<void> {
  if (art.figures[id]) return Promise.resolve();
  const running = pending.get(id);
  if (running) return running;
  const job = fetch(`/coat-of-arms/${id}.json`)
    .then((r) => { if (!r.ok) throw new Error(`figure ${id}: ${r.status}`); return r.json() as Promise<FigureArt>; })
    .then((f) => { art.figures[id] = f; })
    .finally(() => pending.delete(id));
  pending.set(id, job);
  return job;
}
async function loadArt(c: CoatConfig): Promise<void> {
  const glyphs = Object.keys(art.glyphs).length ? null : import("@/data/coatOfArms/glyphs.json").then((m) => { art.glyphs = m.default as unknown as CoatArt["glyphs"]; });
  await Promise.all([glyphs, ...[c.charge, c.top].filter((id) => id !== "none").map(loadFigure)]);
}

const newSeed = () => 1 + Math.floor(Math.random() * SEED_MAX);
const fileBase = (c: CoatConfig) => `coat-of-arms-${c.motto.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || c.charge}`;

function DownloadLink({ blob, name }: { blob: Blob; name: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const a = link.current!;
    const url = URL.createObjectURL(blob);
    a.href = url;
    if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) a.click();
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <a ref={link} download={name} target="_blank" rel="noopener" aria-label={`Save ${name}`} className="ml-2 inline-flex min-h-11 items-center rounded-full border border-[var(--neon-cyan)] px-4 text-sm font-semibold">Save file</a>;
}

async function toPng(svg: string): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const canvas = document.createElement("canvas");
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error("svg")); img.src = url; });
    canvas.width = 2400;
    canvas.height = Math.round(canvas.width * img.naturalHeight / img.naturalWidth);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("png"))), "image/png"));
  } finally {
    canvas.width = canvas.height = 0;
    URL.revokeObjectURL(url);
  }
}

function Swatches({ label, value, onPick }: { label: string; value: TinctureId; onPick: (t: TinctureId) => void }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <span className="w-20 shrink-0 text-xs text-[var(--text-muted)]">{label}</span>
      <span className="flex flex-wrap gap-1.5">
        {TINCTURES.map((t) => (
          <button key={t.id} type="button" aria-label={`${label}: ${t.label}`} aria-pressed={value === t.id} title={`${t.label} (${t.blazon})`} onClick={() => onPick(t.id)}
            className={`h-9 w-9 rounded-full border-2 transition-transform ${value === t.id ? "scale-110 border-[var(--neon-cyan)] ring-2 ring-[var(--neon-cyan)]/40" : "border-white/25 hover:scale-105"}`} style={{ background: t.hex }} />
        ))}
      </span>
    </div>
  );
}
function Tile({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} aria-pressed={active} title={label} onClick={onClick}
      className={`flex w-[4.6rem] flex-col items-center gap-1 rounded-xl border p-1.5 text-[11px] leading-tight transition-colors ${active ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.1)] text-[#e0faff]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/45"}`}>
      {children}
      <span className="w-full truncate text-center">{label}</span>
    </button>
  );
}
const mini = "h-12 w-10";

export default function CoatOfArmsMaker({ initialSvg, initialSeed }: { initialSvg: string; initialSeed: number }) {
  const [design, setDesign] = useState<{ c: CoatConfig; seed: number | null }>(() => ({ c: randomCoat(initialSeed, RANDOM_POOLS), seed: initialSeed }));
  const [preview, setPreview] = useState({ config: design.c, svg: initialSvg });
  const [retry, setRetry] = useState(0);
  const [file, setFile] = useState<{ blob: Blob; name: string } | null>(null);
  const [manualLink, setManualLink] = useState("");
  const action = useRef(0);
  const [tab, setTab] = useState<Tab>("Symbol");
  const [group, setGroup] = useState<ChargeGroup | "all">("all");
  const [background, setBackground] = useState<(typeof BACKGROUNDS)[number]["id"]>("none");
  const [status, setStatus] = useState("");
  const [sheet, setSheet] = useState<{ svg: string; title: string } | null>(null);
  const [past, setPast] = useState<{ c: CoatConfig; seed: number | null }[]>([]);
  const touched = useRef(false);
  const { c, seed } = design;

  useEffect(() => {
    let live = true;
    const restore = () => {
      if (!live || touched.current) return;
      const params = new URLSearchParams(window.location.search);
      const s = parseSeed(params.get("seed"));
      const custom = decodeCoat(params, { charges: CHARGE_IDS, tops: TOP_IDS });
      if (custom) setDesign({ c: custom, seed: null });
      else if (s) setDesign({ c: randomCoat(s, RANDOM_POOLS), seed: s });
      else return;
      touched.current = true;
    };
    void Promise.resolve().then(restore);
    return () => { live = false; action.current = -1; };
  }, []);

  // The first design arrives as server-rendered SVG, so nothing is fetched until it changes.
  useEffect(() => {
    if (!touched.current) return;
    let live = true;
    loadArt(c)
      .then(() => {
        if (!live) return;
        const svg = renderCoat(c, art, { idPrefix: "stage", title: blazon(c, chargeById(c.charge)) });
        setPreview({ config: c, svg });
      })
      .catch(() => { if (live) setPreview({ config: c, svg: "" }); });
    return () => { live = false; };
  }, [c, retry]);

  useEffect(() => {
    if (!status) return;
    const id = window.setTimeout(() => setStatus(""), 4000);
    return () => window.clearTimeout(id);
  }, [status]);

  const resetActions = useCallback(() => {
    action.current += 1;
    setStatus("");
    setManualLink("");
    setSheet(null);
    setFile(null);
  }, []);

  const show = useCallback((next: { c: CoatConfig; seed: number | null }) => {
    touched.current = true;
    resetActions();
    setDesign(next);
  }, [resetActions]);

  const query = seed ? `seed=${seed}` : encodeCoat(c);
  useEffect(() => {
    if (!touched.current) return;
    const id = window.setTimeout(() => {
      window.history.replaceState(null, "", `${window.location.pathname}?${query}`);
    }, 350);
    return () => window.clearTimeout(id);
  }, [query]);

  const change = (patch: Partial<CoatConfig>) => {
    const next = { ...c, ...patch };
    if (!countsFor(next.ordinary).includes(next.count)) next.count = countsFor(next.ordinary).find((n) => n > 1) ?? 1;
    if (encodeCoat(next) === encodeCoat(c)) return;
    setPast((p) => [...p.slice(-29), design]);
    show({ c: next, seed: null });
  };
  const randomize = () => {
    const s = newSeed();
    setPast((p) => [...p.slice(-29), design]);
    show({ c: randomCoat(s, RANDOM_POOLS), seed: s });
    track("generate_success", { tool_type: TOOL, locale: "en" });
  };
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    setPast((p) => p.slice(0, -1));
    show(last);
  };

  const download = async (kind: "png" | "svg") => {
    resetActions();
    const request = action.current;
    try {
      await loadArt(c);
      if (request !== action.current) return;
      const svg = renderCoat(c, art, {
        width: kind === "png" ? 2400 : 1200,
        background: BACKGROUNDS.find((b) => b.id === background)?.color,
        title: blazon(c, chargeById(c.charge)),
      });
      const blob = kind === "png" ? await toPng(svg) : new Blob([svg], { type: "image/svg+xml" });
      if (request !== action.current) return;
      setFile({ blob, name: `${fileBase(c)}.${kind}` });
      setStatus(kind === "png" ? "PNG ready, 2400 px wide." : "SVG ready.");
      track("download_result", { tool_type: TOOL, locale: "en" });
      track("coat_of_arms_maker_download", { reason: kind });
    } catch { if (request === action.current) setStatus("That download didn't work. Please try again."); }
  };
  const print = async (blank: boolean) => {
    resetActions();
    const request = action.current;
    try {
      if (!blank) await loadArt(c);
      if (request !== action.current) return;
      const design: CoatConfig = blank ? { ...c, division: "plain", ordinary: "none", charge: "none", top: "none", motto: "" } : c;
      setSheet({ svg: renderCoat(design, art, { mode: "outline", idPrefix: "sheet" }), title: blank ? "Design your own coat of arms" : "Color this coat of arms" });
      track("coat_of_arms_maker_download", { reason: blank ? "print_blank" : "print_outline" });
    } catch { if (request === action.current) setStatus("Couldn't prepare the page. Please try again."); }
  };
  useEffect(() => {
    if (!sheet) return;
    const done = () => setSheet(null);
    window.addEventListener("afterprint", done);
    const id = window.requestAnimationFrame(() => window.print());
    return () => { window.cancelAnimationFrame(id); window.removeEventListener("afterprint", done); };
  }, [sheet]);
  const share = async () => {
    resetActions();
    const request = action.current;
    const url = `${window.location.origin}${window.location.pathname}?${query}`;
    const copied = await copyText(url);
    if (request !== action.current) return;
    if (!copied) {
      setManualLink(url);
      setStatus("Select and copy the link below.");
      return;
    }
    setStatus("Link copied. It opens this exact design.");
    track("share_result", { tool_type: TOOL, share_method: "link", locale: "en" });
  };

  const clash = clashes(c);
  const charges = useMemo(() => (group === "all" ? CHARGES : CHARGES.filter((x) => x.group === group)), [group]);
  const ghost = "min-h-11 px-4 py-2 rounded-xl text-sm border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 hover:text-[#e0faff] transition-colors disabled:opacity-40";
  const chip = (on: boolean) => `min-h-9 px-3 rounded-lg border text-sm transition-colors ${on ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.1)] text-[#e0faff]" : "border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"}`;
  const meaning = MOTTOES.find(([latin]) => latin === c.motto)?.[1];

  return (
    <section className="max-w-5xl mx-auto px-3 sm:px-6" data-coat-of-arms>
      <div className="glass-card p-3 sm:p-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-7">
          <div className="min-w-0">
            <div className="relative rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_38%,#efe3c8_0%,#d5c096_62%,#ab8f5f_100%)] p-3 sm:p-5">
              <div data-coat-stage className="mx-auto h-[min(43svh,340px)] lg:h-[430px] [&>svg]:mx-auto [&>svg]:block [&>svg]:h-full [&>svg]:max-w-full [&>svg]:drop-shadow-[0_10px_18px_rgba(40,24,4,0.35)]" dangerouslySetInnerHTML={{ __html: preview.config === c ? preview.svg : "" }} />
              {preview.config !== c ? (
                <p role="status" className="absolute inset-0 grid place-items-center text-black">Loading design…</p>
              ) : !preview.svg && (
                <div role="alert" className="absolute inset-0 grid place-content-center text-center text-black">
                  Couldn&apos;t load that figure. Check your connection.
                  <button type="button" className="min-h-11 underline" onClick={() => setRetry((n) => n + 1)}>Retry preview</button>
                </div>
              )}
            </div>
            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2 sm:flex sm:flex-wrap sm:justify-center">
              <button type="button" onClick={randomize} className="btn-generate min-h-12"><span aria-hidden="true">🎲</span> Random coat of arms</button>
              <button type="button" onClick={undo} disabled={!past.length} className={ghost} aria-label="Undo">↶ Undo</button>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <button type="button" aria-label="Download PNG" onClick={() => void download("png")} className={ghost}>PNG ↓</button>
              <button type="button" aria-label="Download SVG" onClick={() => void download("svg")} className={ghost}>SVG ↓</button>
              <button type="button" onClick={() => void share()} className={ghost}>Copy link</button>
            </div>
            <p role="status" aria-live="polite" className="mt-2 min-h-5 text-center text-xs text-[var(--neon-cyan)]">{status} {file && <DownloadLink {...file} />}</p>
            {manualLink && <input aria-label="Design link" readOnly className="w-full" onFocus={(e) => e.target.select()} value={manualLink} />}
          </div>

          <div className="min-w-0">
            <div className="flex gap-1.5 overflow-x-auto pb-2" role="tablist" aria-label="Parts of the coat of arms">
              {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`${chip(tab === t)} shrink-0`}>{t}</button>)}
            </div>
            <div role="tabpanel" aria-label={tab} className="mt-2 space-y-4">
              {tab === "Shield" && (
                <div className="flex flex-wrap gap-2">
                  {SHIELDS.map((s) => <Tile key={s.id} label={s.label} active={c.shield === s.id} onClick={() => change({ shield: s.id })}><svg viewBox="-12 -12 424 504" className={mini} aria-hidden="true"><path d={s.d} fill={tincture(c.field).hex} stroke="#e9dfc7" strokeWidth="14" /></svg></Tile>)}
                </div>
              )}
              {tab === "Colors" && (
                <>
                  <Swatches label="Field" value={c.field} onPick={(field) => change({ field })} />
                  {c.division !== "plain" && <Swatches label="2nd color" value={c.field2} onPick={(field2) => change({ field2 })} />}
                  <div className="flex flex-wrap gap-2">
                    {DIVISIONS.map((d) => <Tile key={d.id} label={d.label} active={c.division === d.id} onClick={() => change({ division: d.id })}><svg viewBox="0 0 400 480" className={`${mini} rounded`} aria-hidden="true"><rect width="400" height="480" fill={tincture(c.field).hex} /><path d={d.region} fill={tincture(c.field2 === c.field ? (c.field === "argent" ? "gules" : "argent") : c.field2).hex} /></svg></Tile>)}
                  </div>
                </>
              )}
              {tab === "Bands" && (
                <>
                  {c.ordinary !== "none" && <Swatches label="Band color" value={c.ordinaryColor} onPick={(ordinaryColor) => change({ ordinaryColor })} />}
                  <div className="flex flex-wrap gap-2">
                    {ORDINARIES.map((o) => <Tile key={o.id} label={o.label} active={c.ordinary === o.id} onClick={() => change({ ordinary: o.id })}><svg viewBox="0 0 400 480" className={`${mini} rounded`} aria-hidden="true"><rect width="400" height="480" fill="#33415c" />{o.id === "bordure" ? <rect width="400" height="480" fill="none" stroke="#f0bd2f" strokeWidth="110" /> : <path d={o.d} fill="#f0bd2f" />}</svg></Tile>)}
                  </div>
                </>
              )}
              {tab === "Symbol" && (
                <>
                  <Swatches label="Color" value={c.chargeColor} onPick={(chargeColor) => change({ chargeColor, counterchange: false })} />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="w-20 shrink-0 text-xs text-[var(--text-muted)]">How many</span>
                    {countsFor(c.ordinary).map((n) => <button key={n} type="button" aria-pressed={c.count === n} aria-label={`${n} on the shield`} onClick={() => change({ count: n })} className={`${chip(c.count === n)} min-w-10`}>{n}</button>)}
                    {canCounterchange(c) && <button type="button" aria-pressed={c.counterchange} onClick={() => change({ counterchange: !c.counterchange })} className={chip(c.counterchange)}>Swap colors at the split</button>}
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {CHARGE_GROUPS.map((g) => <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)} className={`${chip(group === g.id)} shrink-0`}>{g.label}</button>)}
                  </div>
                  <div className="flex max-h-[19rem] flex-wrap gap-2 overflow-y-auto pr-1">
                    {group === "all" && <Tile label="None" active={c.charge === "none"} onClick={() => change({ charge: "none" })}><span className="grid h-12 w-12 place-items-center text-xl" aria-hidden="true">∅</span></Tile>}
                    {charges.map((x) => (
                      <Tile key={x.id} label={x.label} active={c.charge === x.id} onClick={() => change({ charge: x.id })}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- 96 px pre-sized WebP thumbnails */}
                        <img src={`/coat-of-arms/${x.id}.webp`} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 rounded-lg bg-[#efe3c8] object-contain p-0.5" />
                      </Tile>
                    ))}
                  </div>
                </>
              )}
              {tab === "Crest" && (
                <>
                  {c.top !== "none" && <Swatches label="Color" value={c.topColor} onPick={(topColor) => change({ topColor })} />}
                  <div className="flex flex-wrap gap-2">
                    <Tile label="None" active={c.top === "none"} onClick={() => change({ top: "none" })}><span className="grid h-12 w-12 place-items-center text-xl" aria-hidden="true">∅</span></Tile>
                    {TOPS.map((x) => (
                      <Tile key={x.id} label={x.label} active={c.top === x.id} onClick={() => change({ top: x.id })}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- 96 px pre-sized WebP thumbnails */}
                        <img src={`/coat-of-arms/${x.id}.webp`} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-12 w-12 rounded-lg bg-[#efe3c8] object-contain p-0.5" />
                      </Tile>
                    ))}
                  </div>
                </>
              )}
              {tab === "Motto" && (
                <>
                  <label className="block text-sm text-[var(--text-secondary)]">
                    Motto or family name
                    <input value={c.motto} maxLength={MOTTO_MAX} onChange={(e) => change({ motto: cleanMotto(e.target.value) })} placeholder="Leave empty for no scroll"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-base text-[#eef2ff] outline-none focus:border-[var(--neon-cyan)]" />
                  </label>
                  <Swatches label="Scroll" value={c.ribbon} onPick={(ribbon) => change({ ribbon })} />
                  <div className="flex flex-wrap gap-1.5">
                    {MOTTOES.map(([latin, english]) => <button key={latin} type="button" title={english} aria-pressed={c.motto === latin} onClick={() => change({ motto: latin })} className={chip(c.motto === latin)}>{latin}</button>)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 border-t border-white/10 pt-4 text-sm">
          <p className="text-[var(--text-primary)]"><span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">In heraldic words</span><br /><em data-blazon>{blazon(c, chargeById(c.charge))}</em>{meaning ? <span className="text-[var(--text-muted)]"> Motto: “{meaning}.”</span> : null}</p>
          {clash.length > 0 && <p className="mt-1.5 text-xs text-[#ffd98a]" data-clash>{clash[0]} is hard to see from a distance. Heraldry pairs gold or silver with a color.</p>}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Background</span>
            {BACKGROUNDS.map((b) => <button key={b.id} type="button" aria-pressed={background === b.id} onClick={() => { resetActions(); setBackground(b.id); }} className={chip(background === b.id)}>{b.label}</button>)}
            <button type="button" aria-pressed={c.shine} onClick={() => change({ shine: !c.shine })} className={chip(c.shine)}>Shading</button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Coloring page</span>
            <button type="button" onClick={() => void print(false)} className={chip(false)}>Print this design</button>
            <button type="button" onClick={() => void print(true)} className={chip(false)}>Print a blank shield</button>
            <Link prefetch={false} href="/classroom-packs" onClick={() => track("coat_of_arms_maker_pack", { slot: "print" })} className="text-xs text-[var(--text-muted)] underline underline-offset-4 hover:text-[var(--neon-cyan)]">Teaching? See the printable classroom packs</Link>
          </div>
          <p className="mt-3 text-xs text-[var(--text-muted)]">{seed ? `Design #${seed}. The same number always gives the same arms. ` : ""}This is your own design, not a record of a historical family crest or an official grant of arms.</p>
        </div>
      </div>
      {sheet && createPortal(
        <div data-coat-print className="hidden">
          <h1>{sheet.title}</h1>
          <p>Name: <span /></p>
          <div dangerouslySetInnerHTML={{ __html: sheet.svg }} />
          <p>My colors and symbols mean: <span /></p>
          <p><span /></p>
        </div>, document.body)}
    </section>
  );
}
