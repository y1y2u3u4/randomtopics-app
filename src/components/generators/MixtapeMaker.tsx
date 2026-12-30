"use client";

import { useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderMixtapeCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  STYLES, LABEL_STICKERS, EXAMPLES, MAX_TRACKS, MIN_SUGGESTED, MAX_SHARE_CODE_LENGTH, MOBILE_REORDER_BOARD_KEY, LIMITS, styleById, stickerById, blankMix, cloneMix, normalize,
  decodeMix, buildShareCode, shareCodeErrorMessage, rawMixCodeFromLocation,
  sides, moveTrack, searchLinks, cassetteSvg, safeMusicUrl, type Mixtape, type Track,
} from "@/lib/generators/mixtape";

const TOOL = "mixtape_for_you";
const PATH = "/mixtape-for-you";

const input = "w-full min-w-0 rounded-lg border border-white/15 bg-black/35 px-2.5 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-slate-400 outline-none focus:border-[var(--neon-cyan)]";

async function renderCard(m: Mixtape, side: "A" | "B"): Promise<Blob | null> {
  const n = normalize(m);
  const s = styleById(n.style);
  const st = stickerById(n.sticker);
  const customSticker = st.id !== "match";
  const [a, b] = sides(n.tracks);
  return renderMixtapeCardBlob({
    title: n.title || "A mixtape for you",
    to: n.to,
    from: n.from,
    note: n.note,
    shellColor: s.shell,
    stripeColor: customSticker ? st.stripe : s.stripe,
    accentColor: customSticker ? st.accent : s.accent,
    stickerLabel: customSticker ? st.label : s.label,
    side,
    cassetteSvgMarkup: cassetteSvg(n, { side }),
    sideATracks: a,
    sideBTracks: b,
  });
}

function CassetteDeck({
  mix,
  side,
  spin,
  onFlip,
  onToggleSpin,
}: {
  mix: Mixtape;
  side: "A" | "B";
  spin: boolean;
  onFlip: () => void;
  onToggleSpin: () => void;
}) {
  const n = normalize(mix);
  const [sideA, sideB] = sides(n.tracks);
  const flipped = side === "B";
  return (
    <div className="space-y-2.5" data-mixtape-cassette-deck>
      <div className="mx-auto w-full max-w-[22rem] sm:max-w-md music-flip-scene">
        <div
          role="button"
          tabIndex={0}
          onClick={onFlip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onFlip();
            }
          }}
          aria-label={`Flip cassette to Side ${flipped ? "A" : "B"}`}
          data-mixtape-flip-card
          data-flipped={flipped ? "true" : "false"}
          className="music-flip-card aspect-[600/380] w-full cursor-pointer drop-shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--neon-cyan)] rounded-[22px]"
        >
          <div
            className="music-flip-face h-full w-full"
            aria-hidden={flipped}
            dangerouslySetInnerHTML={{ __html: cassetteSvg(n, { spin, side: "A" }) }}
          />
          <div
            className="music-flip-back h-full w-full"
            aria-hidden={!flipped}
            dangerouslySetInnerHTML={{ __html: cassetteSvg(n, { spin, side: "B" }) }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onFlip}
          data-mixtape-flip-btn
          aria-pressed={flipped}
          className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.12)] px-3.5 py-1.5 text-xs font-bold text-[#d6fbff] hover:border-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)]"
        >
          <span aria-hidden="true">🔄</span>
          <span>{flipped ? `Side B (${sideB.length}) · Flip to Side A` : `Side A (${sideA.length}) · Flip to Side B`}</span>
        </button>
        <button
          type="button"
          onClick={onToggleSpin}
          data-mixtape-spin-btn
          aria-pressed={spin}
          className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
            spin
              ? "border-amber-300/60 bg-amber-300/15 text-amber-200"
              : "border-white/15 bg-white/[0.04] text-slate-200 hover:border-white/30"
          }`}
        >
          <span aria-hidden="true">{spin ? "⏸" : "▶"}</span>
          <span>{spin ? "Pause reels" : "Spin reels"}</span>
        </button>
        <ToySoundToggle toolType={TOOL} />
      </div>
    </div>
  );
}

function TrackList({ mix }: { mix: Mixtape }) {
  const n = normalize(mix);
  const [a, b] = sides(n.tracks);
  const row = (x: Track, i: number) => {
    const links = searchLinks(x);
    return (
      <li key={i} className="flex items-baseline justify-between gap-2 border-b border-white/5 py-1.5">
        <span className="min-w-0"><span className="font-semibold text-[var(--text-primary)]">{x.title || x.artist}</span>{x.title && x.artist && <span className="text-[var(--text-muted)]"> — {x.artist}</span>}</span>
        <span className="shrink-0 text-xs">
          {x.url ? (
            <a href={x.url} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--neon-cyan)] hover:underline">▶ Play</a>
          ) : (
            <>
              <a href={links.youtube} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--neon-cyan)] hover:underline">YouTube</a>
              <span className="text-[var(--text-muted)]"> · </span>
              <a href={links.spotify} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--neon-cyan)] hover:underline">Spotify</a>
            </>
          )}
        </span>
      </li>
    );
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2 text-sm">
      <div><p className="mb-1 text-xs font-bold tracking-widest text-[var(--neon-cyan)]">SIDE A</p><ol>{a.map((x, i) => row(x, i))}</ol></div>
      {b.length > 0 && <div><p className="mb-1 text-xs font-bold tracking-widest text-[var(--neon-cyan)]">SIDE B</p><ol>{b.map((x, i) => row(x, i + a.length))}</ol></div>}
    </div>
  );
}

export default function MixtapeMaker({ maxShareCodeLength = MAX_SHARE_CODE_LENGTH }: { maxShareCodeLength?: number } = {}) {
  const [mix, setMix] = useState<Mixtape>(() => cloneMix(EXAMPLES[0].mix));
  const [received, setReceived] = useState<Mixtape | null>(null);
  const [side, setSide] = useState<"A" | "B">("A");
  const [spin, setSpin] = useState(false);
  const [linkRows, setLinkRows] = useState<Record<number, boolean>>({});
  const [note, setNote] = useState("");
  const [noteTone, setNoteTone] = useState<"info" | "error">("info");
  const [busy, setBusy] = useState(false);

  const flipSide = () => {
    setSide((prev) => (prev === "A" ? "B" : "A"));
    playToyFlip();
    track("toy_play_complete", { tool_type: TOOL, action: "cassette_flip", locale: "en" });
  };

  const toggleSpin = () => {
    setSpin((prev) => !prev);
    playToyClick();
  };

  const flash = (text: string, ms = 2400, tone: "info" | "error" = "info") => {
    setNote(text);
    setNoteTone(tone);
    window.setTimeout(() => setNote((x) => (x === text ? "" : x)), ms);
  };

  useEffect(() => {
    const read = () => {
      const rawCode = rawMixCodeFromLocation(window.location.hash, window.location.search);
      if (!rawCode) return;
      const m = decodeMix(rawCode, maxShareCodeLength);
      if (m) {
        setReceived(m);
        track("tool_use", { tool_type: TOOL, locale: "en", action: "open_shared" });
      } else {
        setReceived(null);
        setNote("That mixtape link is too long or invalid to open.");
        setNoteTone("error");
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [maxShareCodeLength]);

  const set = <K extends keyof Mixtape>(k: K, v: Mixtape[K]) => setMix((m) => ({ ...m, [k]: v }));
  const setTrack = (i: number, patch: Partial<Track>) => setMix((m) => ({ ...m, tracks: m.tracks.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const move = (i: number, d: -1 | 1) => {
    const moved = moveTrack(mix.tracks, i, d);
    if (!moved) return;
    setMix((m) => {
      const res = moveTrack(m.tracks, i, d);
      return res ? { ...m, tracks: res.tracks } : m;
    });
    setLinkRows((r) => {
      const next = { ...r };
      const fromOpen = !!r[moved.fromIndex];
      const toOpen = !!r[moved.toIndex];
      if (toOpen) next[moved.fromIndex] = true;
      else delete next[moved.fromIndex];
      if (fromOpen) next[moved.toIndex] = true;
      else delete next[moved.toIndex];
      return next;
    });
    const isMobile = typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 639px)").matches;
    track("mixtape_track_reorder", {
      tool_type: TOOL,
      locale: "en",
      ...(isMobile ? { board_key: MOBILE_REORDER_BOARD_KEY } : {}),
      entry_point: isMobile ? "mobile_controls" : "desktop_controls",
      content_source: moved.crossedSideBoundary ? "cross_side" : "same_side",
      reason: moved.direction,
      from_index: moved.fromIndex + 1,
      to_index: moved.toIndex + 1,
      crossed_side: moved.crossedSideBoundary,
      track_count: mix.tracks.length,
    });
  };
  const remove = (i: number) => {
    setMix((m) => ({ ...m, tracks: m.tracks.filter((_, j) => j !== i) }));
    setLinkRows((r) => {
      const next: Record<number, boolean> = {};
      for (const [key, val] of Object.entries(r)) {
        const idx = Number(key);
        if (!val || idx === i) continue;
        next[idx > i ? idx - 1 : idx] = true;
      }
      return next;
    });
  };
  const add = () => setMix((m) => (m.tracks.length >= MAX_TRACKS ? m : { ...m, tracks: [...m.tracks, { title: "", artist: "" }] }));

  const applyExample = (id: string) => {
    const ex = EXAMPLES.find((e) => e.id === id);
    if (!ex) return;
    setMix(cloneMix(ex.mix)); setLinkRows({});
    track("filter_select", { tool_type: TOOL, locale: "en", filter: "example", value: id });
  };
  const startBlank = () => { setMix(blankMix()); setLinkRows({}); track("filter_select", { tool_type: TOOL, locale: "en", filter: "example", value: "blank" }); };

  const ready = (m: Mixtape) => normalize(m).tracks.length > 0;

  const copyLink = async () => {
    const share = buildShareCode(mix, maxShareCodeLength);
    if (!share.ok) {
      flash(shareCodeErrorMessage(share), share.reason === "too_long" ? 5000 : 2400, share.reason === "too_long" ? "error" : "info");
      return;
    }
    const url = `${window.location.origin}${PATH}#m=${share.code}`;
    window.history.replaceState(null, "", `${PATH}#m=${share.code}`);
    setReceived(null);
    if (await copyText(url)) {
      flash(share.mix.tracks.length < MIN_SUGGESTED ? `Link copied ✓ (tip: most mixtapes have ${MIN_SUGGESTED}–${MAX_TRACKS} songs)` : "Link copied ✓ — send it to them");
      track("copy_result", { tool_type: TOOL, locale: "en", result_count: share.mix.tracks.length });
    } else flash("Could not copy — the link is now in your address bar.");
  };

  const exportPng = async (m: Mixtape, mode: "download" | "share") => {
    if (!ready(m)) { flash("Add at least one song first."); return; }
    setBusy(true);
    const blob = await renderCard(m, side);
    setBusy(false);
    if (!blob) { flash("Could not create the image."); return; }
    const n = normalize(m);
    const name = `${(n.title || "mixtape-for-you").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mixtape-for-you"}-1080x1350.png`;
    track("generate_success", { tool_type: TOOL, generator_mode: mode, result_count: n.tracks.length, locale: "en" });
    track("toy_share_card", { tool_type: TOOL, mode, side, sticker: n.sticker ?? "match", locale: "en" });
    const res = await exportToyCardBlob(blob, name, n.title || "A mixtape for you", { preferDownload: mode === "download" });
    if (res.status === "failed") {
      flash("Could not save the PNG image.");
      return;
    }
    if (res.status !== "aborted") {
      playToyWin();
      if (!prefersReducedMotion()) {
        launchToyConfetti({ originY: 0.34, count: 44 });
      }
      flash(res.status === "copied_and_downloaded" ? "1080×1350 PNG saved & copied ✓ (no watermark)" : "1080×1350 PNG saved ✓ (no watermark)");
    }
  };

  const btn = "toy-press rounded-lg px-3.5 py-2 text-sm font-bold transition-colors disabled:opacity-60";
  const primary = `${btn} bg-[var(--neon-cyan)] text-[#0a0a12] hover:brightness-110`;
  const ghost = `${btn} border border-white/20 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60`;

  if (received) {
    const n = received;
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-6">
        <style>{`@keyframes mtspin{to{transform:rotate(360deg)}}.mt-reel{animation:mtspin 3.5s linear infinite}@media (prefers-reduced-motion:reduce){.mt-reel{animation:none}}`}</style>
        <div className="glass-card p-4 sm:p-7 space-y-4">
          <p className="text-center text-sm font-semibold text-[var(--neon-cyan)]">🎁 {n.from ? `${n.from} made you a mixtape` : "Someone made you a mixtape"}{n.to ? `, ${n.to}` : ""}</p>
          <CassetteDeck mix={n} side={side} spin={true} onFlip={flipSide} onToggleSpin={toggleSpin} />
          {n.note && <p className="text-center italic text-[var(--text-primary)]">“{n.note}”</p>}
          <TrackList mix={n} />
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button type="button" className={primary} onClick={() => { window.history.replaceState(null, "", PATH); setReceived(null); startBlank(); }}>Make one back</button>
            <button type="button" className={ghost} disabled={busy} onClick={() => exportPng(n, "download")}>🖼️ Save 1080×1350 PNG</button>
            <button type="button" className={ghost} onClick={() => { setMix(cloneMix(n)); window.history.replaceState(null, "", PATH); setReceived(null); }}>Edit a copy</button>
          </div>
          <p className={`min-h-4 text-center text-xs ${noteTone === "error" ? "text-amber-300" : "text-[var(--neon-cyan)]"}`} role={noteTone === "error" ? "alert" : "status"}>{note}</p>
          <ToyPlayNextBar
            from={PATH}
            toolType={TOOL}
            items={TOY_PLAY_NEXT[PATH]}
            heading="Play Next · Music Matrix Loop"
          />
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-6">
      <style>{`@keyframes mtspin{to{transform:rotate(360deg)}}.mt-reel{animation:mtspin 3.5s linear infinite}@media (prefers-reduced-motion:reduce){.mt-reel{animation:none}}`}</style>
      <div className="glass-card p-4 sm:p-7 space-y-4">
        <CassetteDeck mix={mix} side={side} spin={spin} onFlip={flipSide} onToggleSpin={toggleSpin} />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" className={primary} onClick={copyLink}>🔗 Copy share link</button>
          <button type="button" className={ghost} disabled={busy} data-mixtape-png-btn onClick={() => exportPng(mix, "download")}>🖼️ {busy ? "Rendering PNG…" : "Download 1080×1350 PNG"}</button>
          <button type="button" className={`${ghost} sm:hidden`} disabled={busy} onClick={() => exportPng(mix, "share")}>Share</button>
        </div>
        <p className={`min-h-4 text-center text-xs ${noteTone === "error" ? "text-amber-300" : "text-[var(--neon-cyan)]"}`} role={noteTone === "error" ? "alert" : "status"}>{note}</p>

        <div className="grid grid-cols-2 gap-2">
          <label className="col-span-2 block text-xs text-[var(--text-muted)]">Mixtape title
            <input className={input} value={mix.title} maxLength={LIMITS.title} placeholder="e.g. Songs for the drive" onChange={(e) => set("title", e.target.value)} />
          </label>
          <label className="block text-xs text-[var(--text-muted)]">For
            <input className={input} value={mix.to} maxLength={LIMITS.to} placeholder="Their name" onChange={(e) => set("to", e.target.value)} />
          </label>
          <label className="block text-xs text-[var(--text-muted)]">From
            <input className={input} value={mix.from} maxLength={LIMITS.from} placeholder="Your name" onChange={(e) => set("from", e.target.value)} />
          </label>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-[var(--text-secondary)]">Songs <span className="font-normal text-[var(--text-muted)]">· {normalize(mix).tracks.length}/{MAX_TRACKS} — first half is Side A, the rest Side B</span></p>
          <ol className="space-y-2 sm:space-y-1.5">
            {mix.tracks.map((x, i) => {
              const sideACount = Math.ceil(mix.tracks.length / 2);
              return (
                <li key={i} className="space-y-1.5 rounded-lg border border-white/10 bg-black/15 p-2 sm:space-y-1 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                  <div className="grid grid-cols-6 items-center gap-1.5 sm:flex sm:items-center sm:gap-1.5">
                    <span className="col-start-1 col-span-2 row-start-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)] sm:w-5 sm:shrink-0 sm:justify-end">
                      <span className="font-semibold sm:font-normal">{i + 1}</span>
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--neon-cyan)]/80 sm:hidden">
                        {i < sideACount ? "Side A" : "Side B"}
                      </span>
                    </span>
                    <input aria-label={`Song ${i + 1} title`} className={`${input} col-start-1 col-span-3 row-start-2 sm:flex-1`} value={x.title} maxLength={LIMITS.song} placeholder="Song" onChange={(e) => setTrack(i, { title: e.target.value })} />
                    <input aria-label={`Song ${i + 1} artist`} className={`${input} col-start-4 col-span-3 row-start-2 sm:flex-1`} value={x.artist} maxLength={LIMITS.artist} placeholder="Artist" onChange={(e) => setTrack(i, { artist: e.target.value })} />
                    <div className="col-start-3 col-span-4 row-start-1 flex items-center justify-self-end gap-1 sm:shrink-0 sm:gap-0.5">
                      <button
                        type="button"
                        title="Add a Spotify / YouTube link"
                        aria-label={`Add link for song ${i + 1}`}
                        aria-pressed={!!linkRows[i]}
                        onClick={() => setLinkRows((r) => ({ ...r, [i]: !r[i] }))}
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-sm transition-colors sm:h-7 sm:w-7 sm:border-transparent ${linkRows[i] || x.url ? "border-[var(--neon-cyan)]/40 text-[var(--neon-cyan)]" : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
                      >
                        🔗
                      </button>
                      <button
                        type="button"
                        title="Move up"
                        aria-label={`Move song ${i + 1} up`}
                        disabled={i === 0}
                        onClick={() => move(i, -1)}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-30 sm:h-7 sm:w-7 sm:border-transparent sm:text-[var(--text-muted)]"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        title="Move down"
                        aria-label={`Move song ${i + 1} down`}
                        disabled={i === mix.tracks.length - 1}
                        onClick={() => move(i, 1)}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-30 sm:h-7 sm:w-7 sm:border-transparent sm:text-[var(--text-muted)]"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        title="Remove song"
                        aria-label={`Remove song ${i + 1}`}
                        onClick={() => remove(i)}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 text-sm text-[var(--text-muted)] transition-colors hover:border-red-400/50 hover:text-red-400 sm:h-7 sm:w-7 sm:border-transparent"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  {(linkRows[i] || x.url) && (
                    <div className="sm:pl-6">
                      <input aria-label={`Song ${i + 1} link`} className={input} value={x.url ?? ""} maxLength={LIMITS.url} placeholder="https://open.spotify.com/track/… or a YouTube link (optional)" onChange={(e) => setTrack(i, { url: e.target.value })} />
                      {x.url && !safeMusicUrl(x.url) && <p className="mt-0.5 text-[11px] text-amber-300">Only Spotify, YouTube, Apple Music, SoundCloud, Deezer, Tidal and Bandcamp links are kept.</p>}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={ghost} disabled={mix.tracks.length >= MAX_TRACKS} onClick={add}>+ Add song</button>
            <button type="button" className={ghost} onClick={startBlank}>Start blank</button>
          </div>
        </div>

        <label className="block text-xs text-[var(--text-muted)]">Note for them (optional)
          <textarea className={`${input} resize-y`} rows={2} value={mix.note} maxLength={LIMITS.note} placeholder="Why you made this…" onChange={(e) => set("note", e.target.value)} />
        </label>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-200">Cassette shell</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
            {STYLES.map((s) => (
              <button key={s.id} type="button" aria-pressed={mix.style === s.id} onClick={() => { set("style", s.id); playToyClick(); }}
                className={`toy-press flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${mix.style === s.id ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.1)] text-[var(--text-primary)]" : "border-white/15 text-slate-200"}`}>
                <span className="h-3 w-3 rounded-full" style={{ background: s.shell, boxShadow: `inset 0 0 0 2px ${s.stripe}` }} />{s.label}
              </button>
            ))}
          </div>
        </div>

        <div data-mixtape-sticker-picker>
          <p className="mb-1.5 text-xs font-semibold text-slate-200">Handwritten label sticker palette</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
            {LABEL_STICKERS.map((st) => {
              const active = (mix.sticker ?? "match") === st.id;
              const swatchPaper = st.id === "match" ? styleById(mix.style).label2 : st.paper;
              const swatchStripe = st.id === "match" ? styleById(mix.style).stripe : st.stripe;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-mixtape-sticker={st.id}
                  aria-pressed={active}
                  onClick={() => {
                    set("sticker", st.id === "match" ? undefined : st.id);
                    playToyClick();
                  }}
                  className={`toy-press flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? "border-amber-300 bg-amber-300/15 text-amber-100"
                      : "border-white/15 text-slate-200 hover:border-white/30"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-sm border border-black/25"
                    style={{ background: swatchPaper, boxShadow: `inset 0 -3px 0 ${swatchStripe}` }}
                  />
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-xs font-semibold text-slate-200">Start from an example</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap">
            {EXAMPLES.map((e) => (
              <button key={e.id} type="button" onClick={() => { applyExample(e.id); playToyFlip(); }} className="toy-press shrink-0 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-[var(--neon-cyan)]/60">{e.label}</button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <p className="mb-2 text-xs font-semibold text-slate-200">What they will see</p>
          <TrackList mix={mix} />
        </div>

        <ToyPlayNextBar
          from={PATH}
          toolType={TOOL}
          items={TOY_PLAY_NEXT[PATH]}
          heading="Play Next · Music Matrix Loop"
        />
      </div>
    </section>
  );
}
