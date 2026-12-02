"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText, shareText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { shareCanvasPng } from "@/lib/shareImage";
import { AWARDS, EXAMPLE_GROUPS, GROUP_NAMES, SUGGESTIONS, TAG_LABELS, THEMES, type Tag } from "@/data/generators/friendsWrapped";
import {
  MAX_FRIENDS, MAX_TAGS, MIN_FRIENDS, NAME_MAX, SLIDES, SLIDE_LABELS, TEXT_MAX,
  awardsFor, cycleAward, decodeState, encodeState, personalityFor, sanitize, summaryText, type Slide, type WrappedState,
} from "@/lib/generators/friendsWrapped";
import { drawSlide, renderSlide, slideFileName } from "@/lib/friendsWrappedCanvas";

const PAGE_ID = "friends_wrapped";
export const DEFAULT_STATE: WrappedState = { ...EXAMPLE_GROUPS[0].state, tags: [...EXAMPLE_GROUPS[0].state.tags] };
type TextKey = "spot" | "song" | "joke" | "moment" | "goal";

const FIELDS: { key: TextKey; label: string; placeholder: string }[] = [
  { key: "spot", label: "📍 Top spot", placeholder: "Where you hung out most" },
  { key: "song", label: "🎧 Song of the year", placeholder: "The one you all screamed" },
  { key: "joke", label: "😂 Inside joke", placeholder: "Nobody else gets it" },
  { key: "moment", label: "✨ Moment of the year", placeholder: "The night everyone still talks about" },
  { key: "goal", label: "🎯 Next year we'll finally…", placeholder: "Take the trip, obviously" },
];

const input = "w-full rounded-xl bg-black/25 border border-white/10 px-3 py-2.5 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#1db954]";
const small = "text-[11px] uppercase tracking-widest text-[var(--text-muted)]";

function pickOther(list: string[], current: string): string {
  const pool = list.filter((x) => x !== current);
  return pool[Math.floor(Math.random() * pool.length)] ?? current;
}

export default function FriendsWrapped() {
  const [s, setS] = useState<WrappedState>(DEFAULT_STATE);
  const [slide, setSlide] = useState<Slide>("cover");
  const [draftName, setDraftName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [edited, setEdited] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const flash = (text: string) => { setMsg(text); window.setTimeout(() => setMsg(""), 2000); };

  // Restore a shared wrapped from #w=… once on the client.
  /* eslint-disable react-hooks/set-state-in-effect -- one-time restore of a shared link after hydration */
  useEffect(() => {
    const code = new URLSearchParams(window.location.hash.slice(1)).get("w");
    const shared = decodeState(code, DEFAULT_STATE);
    if (shared) { setS(shared); setSlide("cover"); track(`${PAGE_ID}_use`, { tool_type: PAGE_ID, content_source: "shared_link", locale: "en" }); }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */


  const firstEdit = useRef(false);
  const update = useCallback((patch: Partial<WrappedState>, field?: string) => {
    // Merge only; the drawn/shared version is sanitized below so half-typed names don't vanish.
    setS((prev) => ({ ...prev, ...patch }));
    setEdited(true);
    if (!firstEdit.current) {
      firstEdit.current = true;
      track("generate_start", { tool_type: PAGE_ID, requested_count: 7, locale: "en" });
    }
    if (field) track("filter_select", { tool_type: PAGE_ID, filter_name: field, filter_value: "edit", locale: "en" });
  }, []);

  const addName = () => {
    const n = draftName.trim().slice(0, NAME_MAX);
    if (!n || s.names.length >= MAX_FRIENDS) return;
    update({ names: [...s.names, n], awards: undefined }, "names");
    setDraftName("");
  };
  const removeName = (i: number) => {
    if (s.names.length <= MIN_FRIENDS) { flash(`Keep at least ${MIN_FRIENDS} friends`); return; }
    update({ names: s.names.filter((_, k) => k !== i), awards: undefined }, "names");
  };
  const renameAt = (i: number, v: string) => {
    const names = s.names.slice(); names[i] = v.slice(0, NAME_MAX);
    // Allow a momentarily empty name while typing; sanitize would drop it, so patch state directly.
    setS((prev) => ({ ...prev, names }));
    setEdited(true);
  };
  const toggleTag = (t: Tag) => {
    const has = s.tags.includes(t);
    if (!has && s.tags.length >= MAX_TAGS) { flash(`Pick up to ${MAX_TAGS}`); return; }
    update({ tags: has ? s.tags.filter((x) => x !== t) : [...s.tags, t] }, "vibe");
  };
  const fillRest = () => {
    const patch: Partial<WrappedState> = {};
    for (const f of FIELDS) if (!s[f.key]) patch[f.key] = pickOther(SUGGESTIONS[f.key], "");
    if (!Object.keys(patch).length) for (const f of FIELDS) patch[f.key] = pickOther(SUGGESTIONS[f.key], s[f.key]);
    update(patch, "fill_random");
  };
  const loadExample = (id: string) => {
    const ex = EXAMPLE_GROUPS.find((e) => e.id === id);
    if (!ex) return;
    setS({ ...ex.state, tags: [...ex.state.tags] });
    setSlide("cover");
    track(`${PAGE_ID}_use`, { tool_type: PAGE_ID, content_source: `example_${id}`, locale: "en" });
    document.getElementById("tool")?.scrollIntoView({ behavior: "smooth" });
  };
  const startBlank = () => {
    setS({ ...DEFAULT_STATE, group: "", names: ["", ""], spot: "", song: "", joke: "", moment: "", goal: "", tags: [], hangouts: 50, messages: 5000, seed: newSeed() });
    setEdited(true);
  };

  // A valid state for drawing even while names are mid-edit.
  const ready = s.names.filter((n) => n.trim()).length >= MIN_FRIENDS && s.group.trim().length > 0;
  const view = sanitize({ ...s, group: s.group || "Our Group Chat", names: s.names.map((n, i) => n.trim() || `Friend ${i + 1}`) }, DEFAULT_STATE);

  useEffect(() => {
    if (canvasRef.current) drawSlide(canvasRef.current, slide, view);
  });

  const link = () => `${window.location.origin}${window.location.pathname}#w=${encodeState(view)}`;
  const idx = SLIDES.indexOf(slide);
  const go = (d: number) => setSlide(SLIDES[(idx + d + SLIDES.length) % SLIDES.length]);

  const success = (method: string) => {
    track("generate_success", { tool_type: PAGE_ID, result_count: 7, result_source: "user_input", locale: "en" });
    track("share_result", { tool_type: PAGE_ID, share_method: method, locale: "en" });
  };

  const saveOne = async () => {
    const canvas = renderSlide(slide, view);
    const how = await shareCanvasPng(canvas, slideFileName(view, slide), `${view.group} — ${view.year} Friends Wrapped`, link());
    flash(how === "shared" ? "Card shared ✓" : "Card saved ✓");
    success(`png_${slide}_${how}`);
  };

  const saveAll = async () => {
    setBusy(true);
    try {
      const files: File[] = [];
      for (const sl of SLIDES) {
        const c = renderSlide(sl, view);
        const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/png"));
        if (blob) files.push(new File([blob], slideFileName(view, sl), { type: "image/png" }));
      }
      const touch = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;
      if (touch && typeof navigator.canShare === "function" && navigator.canShare({ files })) {
        try { await navigator.share({ files, title: `${view.group} — ${view.year} Friends Wrapped` }); flash("Shared ✓"); success("png_all_shared"); return; }
        catch (e) { if ((e as Error).name === "AbortError") return; }
      }
      for (const f of files) {
        const href = URL.createObjectURL(f);
        const a = document.createElement("a"); a.href = href; a.download = f.name;
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(href), 4000);
        await new Promise((r) => window.setTimeout(r, 350));
      }
      flash("7 cards saved ✓");
      success("png_all_downloaded");
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    if (await copyText(link())) { flash("Link copied ✓"); track("share_click", { tool_type: PAGE_ID, share_method: "link", locale: "en" }); }
  };
  const sendText = async () => {
    const r = await shareText({ title: `${view.group} — ${view.year} Friends Wrapped`, text: summaryText(view), url: link() });
    if (r.status === "shared") { flash(r.method === "native" ? "Sent ✓" : "Copied ✓"); track("share_click", { tool_type: PAGE_ID, share_method: r.method, locale: "en" }); track(`${PAGE_ID}_share`, { tool_type: PAGE_ID, share_method: r.method, locale: "en" }); }
  };

  const awards = awardsFor(view);
  const personality = personalityFor(view);

  return (
    <section id="tool" className="max-w-5xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-4 sm:p-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* Preview first on mobile: the card is the hook. */}
        <div className="order-1 lg:order-2 flex flex-col items-center">
          <div className="relative w-full max-w-[340px]">
            <canvas ref={canvasRef} width={1080} height={1920} aria-label={`${SLIDE_LABELS[slide]} card preview`}
              className="w-full h-auto rounded-[22px] shadow-2xl shadow-black/40 bg-[#1db954]" />
            <button type="button" aria-label="Previous card" onClick={() => go(-1)} className="absolute left-0 top-0 h-full w-1/3" />
            <button type="button" aria-label="Next card" onClick={() => go(1)} className="absolute right-0 top-0 h-full w-1/3" />
          </div>
          <div className="mt-3 flex items-center gap-1.5" role="tablist" aria-label="Cards">
            {SLIDES.map((sl) => (
              <button key={sl} type="button" role="tab" aria-selected={sl === slide} aria-label={SLIDE_LABELS[sl]} onClick={() => setSlide(sl)}
                className={`h-2 rounded-full transition-all ${sl === slide ? "w-7 bg-[#1db954]" : "w-2 bg-white/25 hover:bg-white/50"}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{idx + 1}/7 · {SLIDE_LABELS[slide]} — tap the sides to flip</p>
          <div className="mt-3 grid grid-cols-2 gap-2 w-full max-w-[340px]">
            <button type="button" onClick={saveAll} disabled={busy || !ready}
              className="col-span-2 px-5 py-3.5 rounded-xl text-base font-bold text-black bg-[#1db954] hover:bg-[#1ed760] transition-transform active:scale-95 disabled:opacity-40">
              {busy ? "Making your cards…" : "⬇ Save all 7 cards"}
            </button>
            <button type="button" onClick={saveOne} disabled={!ready} className="px-3 py-2.5 rounded-xl text-sm font-semibold border border-white/15 hover:border-[#1db954] disabled:opacity-40">Save this card</button>
            <button type="button" onClick={copyLink} disabled={!ready} className="px-3 py-2.5 rounded-xl text-sm font-semibold border border-white/15 hover:border-[#1db954] disabled:opacity-40">Copy link</button>
            <button type="button" onClick={sendText} disabled={!ready} className="col-span-2 px-3 py-2.5 rounded-xl text-sm font-semibold border border-white/15 hover:border-[#1db954] disabled:opacity-40">💬 Send the recap to the group chat</button>
          </div>
          <p className="mt-2 h-5 text-sm text-[#1ed760]" aria-live="polite">{msg || (!ready ? "Add a group name and at least 2 friends" : "")}</p>
        </div>

        <div className="order-2 lg:order-1 space-y-5">
          {!edited && (
            <div className="rounded-xl border border-[#1db954]/30 bg-[#1db954]/10 px-4 py-3 text-sm text-[var(--text-secondary)] flex flex-wrap items-center gap-2 justify-between">
              <span>This is an example. Swap in your friends — the cards update as you type.</span>
              <button type="button" onClick={startBlank} className="font-semibold text-[#1ed760] hover:underline">Start blank</button>
            </div>
          )}

          <div className="grid sm:grid-cols-[1fr_110px] gap-3">
            <label className="block">
              <span className={small}>Group name</span>
              <div className="mt-1 flex gap-2">
                <input className={input} value={s.group} maxLength={TEXT_MAX} placeholder="The Group Chat"
                  onChange={(e) => { setS((p) => ({ ...p, group: e.target.value.slice(0, TEXT_MAX) })); setEdited(true); }} />
                <button type="button" title="Random group name" onClick={() => update({ group: pickOther(GROUP_NAMES, s.group) }, "group")}
                  className="shrink-0 px-3 rounded-xl border border-white/10 hover:border-[#1db954]">🎲</button>
              </div>
            </label>
            <label className="block">
              <span className={small}>Year</span>
              <input className={`${input} mt-1`} type="number" inputMode="numeric" min={2000} max={2100} value={s.year}
                onChange={(e) => update({ year: Number(e.target.value) || 2026 }, "year")} />
            </label>
          </div>

          <div>
            <span className={small}>Friends ({s.names.length}/{MAX_FRIENDS}) — 2 makes it a best-friend wrapped</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {s.names.map((n, i) => (
                <span key={i} className="flex items-center rounded-full border border-white/15 bg-black/25 pl-3 pr-1">
                  <input aria-label={`Friend ${i + 1}`} value={n} maxLength={NAME_MAX} placeholder={`Friend ${i + 1}`} onChange={(e) => renameAt(i, e.target.value)}
                    className="bg-transparent w-24 py-1.5 text-sm focus:outline-none" />
                  <button type="button" aria-label={`Remove ${n || `friend ${i + 1}`}`} onClick={() => removeName(i)} className="h-7 w-7 rounded-full text-[var(--text-muted)] hover:text-white hover:bg-white/10">×</button>
                </span>
              ))}
              {s.names.length < MAX_FRIENDS && (
                <form onSubmit={(e) => { e.preventDefault(); addName(); }} className="flex items-center rounded-full border border-dashed border-white/25 pl-3 pr-1">
                  <input aria-label="Add a friend" value={draftName} maxLength={NAME_MAX} placeholder="Add friend" onChange={(e) => setDraftName(e.target.value)}
                    className="bg-transparent w-24 py-1.5 text-sm focus:outline-none" />
                  <button type="submit" className="h-7 px-2 rounded-full text-sm font-bold text-[#1ed760] hover:bg-white/10">+ Add</button>
                </form>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={small}>Times we hung out</span>
              <input className={`${input} mt-1`} type="number" inputMode="numeric" min={0} max={9999} value={s.hangouts}
                onChange={(e) => update({ hangouts: Number(e.target.value) }, "hangouts")} />
            </label>
            <label className="block">
              <span className={small}>Messages (rough guess)</span>
              <input className={`${input} mt-1`} type="number" inputMode="numeric" min={0} max={9999999} step={100} value={s.messages}
                onChange={(e) => update({ messages: Number(e.target.value) }, "messages")} />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className={small}>The highlights</span>
              <button type="button" onClick={fillRest} className="text-sm font-semibold text-[#1ed760] hover:underline">🎲 Fill the rest for me</button>
            </div>
            {FIELDS.map((f) => (
              <label key={f.key} className="block">
                <span className="text-sm text-[var(--text-secondary)]">{f.label}</span>
                <input className={`${input} mt-1`} value={s[f.key]} maxLength={TEXT_MAX} placeholder={f.placeholder}
                  onChange={(e) => update({ [f.key]: e.target.value } as Partial<WrappedState>, f.key)}
                  onFocus={() => setSlide(f.key === "spot" ? "numbers" : f.key === "song" || f.key === "joke" ? "soundtrack" : "moment")} />
                <span className="mt-1 flex flex-wrap gap-1">
                  {SUGGESTIONS[f.key].slice(0, 4).map((x) => (
                    <button key={x} type="button" onClick={() => { update({ [f.key]: x } as Partial<WrappedState>, f.key); setSlide(f.key === "spot" ? "numbers" : f.key === "song" || f.key === "joke" ? "soundtrack" : "moment"); }}
                      className="text-xs px-2 py-0.5 rounded-full border border-white/10 text-[var(--text-muted)] hover:border-[#1db954]/60 hover:text-[var(--text-secondary)]">{x}</button>
                  ))}
                </span>
              </label>
            ))}
          </div>

          <div>
            <span className={small}>Your vibe this year (up to {MAX_TAGS}) → {personality.emoji} {personality.name}</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {(Object.keys(TAG_LABELS) as Tag[]).map((t) => (
                <button key={t} type="button" aria-pressed={s.tags.includes(t)} onClick={() => { toggleTag(t); setSlide("personality"); }}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-all ${s.tags.includes(t) ? "border-[#1db954] text-[#c6ffd9] bg-[#1db954]/15" : "border-white/10 text-[var(--text-secondary)] hover:border-[#1db954]/50"}`}>
                  {TAG_LABELS[t]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className={small}>Awards — tap one to change it</span>
              <button type="button" onClick={() => { update({ seed: newSeed(), awards: undefined }, "shuffle_awards"); setSlide("awards"); }} className="text-sm font-semibold text-[#1ed760] hover:underline">🔀 Shuffle awards</button>
            </div>
            <ul className="mt-1.5 grid sm:grid-cols-2 gap-1.5">
              {awards.map((a, i) => (
                <li key={i}>
                  <button type="button" onClick={() => { update({ awards: cycleAward(view, i) }, "award"); setSlide("awards"); }}
                    className="w-full text-left rounded-xl border border-white/10 bg-black/20 px-3 py-2 hover:border-[#1db954]/60">
                    <span className="text-sm text-[var(--text-primary)] font-semibold">{a.award.emoji} {a.name || `Friend ${i + 1}`}</span>
                    <span className="block text-xs text-[var(--text-muted)]">{a.award.title}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-[var(--text-muted)]">{AWARDS.length} awards to hand out — from Group Therapist to Group Chat Ghost.</p>
          </div>

          <div>
            <span className={small}>Colours</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button key={t.id} type="button" aria-pressed={s.theme === t.id} aria-label={`${t.label} colours`} onClick={() => update({ theme: t.id }, "theme")}
                  className={`h-9 w-9 rounded-full border-2 ${s.theme === t.id ? "border-white scale-110" : "border-transparent"}`}
                  style={{ background: `linear-gradient(135deg, ${t.a}, ${t.b})` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <ExamplesStrip onPick={loadExample} />
    </section>
  );
}

function ExamplesStrip({ onPick }: { onPick: (id: string) => void }) {
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  useEffect(() => {
    EXAMPLE_GROUPS.forEach((ex, i) => {
      const c = refs.current[i];
      if (c) drawSlide(c, "summary", { ...ex.state, tags: [...ex.state.tags] });
    });
  }, []);
  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold text-[var(--text-primary)] mb-3">Examples — tap one to remix it</h2>
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {EXAMPLE_GROUPS.map((ex, i) => (
          <button key={ex.id} type="button" onClick={() => onPick(ex.id)} className="text-left group">
            <canvas ref={(el) => { refs.current[i] = el; }} width={1080} height={1920} aria-label={`${ex.label} Friends Wrapped summary card`}
              className="w-full h-auto rounded-2xl shadow-lg shadow-black/30 group-hover:scale-[1.02] transition-transform" />
            <span className="mt-1.5 block text-sm font-semibold text-[var(--text-primary)]">{ex.label}</span>
            <span className="block text-xs text-[var(--text-muted)]">{ex.state.names.length} friends · {ex.state.group}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
