"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderWuTangCardBlob } from "@/lib/toy/shareCard";
import {
  MAX_INPUT_LENGTH,
  WU_FIRST,
  WU_SECOND,
  nameFor,
  pairKey,
  randomName,
  readShareParams,
  shareUrl,
  type WuName,
} from "@/lib/generators/wuTang";

const TOOL = "wu_tang_name_generator";
const RECENT = 60;
const REEL_MS = 380;

type Shown = { result: WuName; input: string | null };

function fileName(result: WuName): string {
  return `${result.full.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-wu-name-1080x1350.png`;
}

export default function WuTangNameGenerator() {
  const [input, setInput] = useState("");
  const [shown, setShown] = useState<Shown | null>(null);
  const [rollingPreview, setRollingPreview] = useState<{ first: string; second: string } | null>(null);
  const [rollCount, setRollCount] = useState(0);
  const [rollHistory, setRollHistory] = useState<Shown[]>([]);
  const [flash, setFlash] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const [fallback, setFallback] = useState("");
  const recent = useRef<string[]>([]);
  const rafRef = useRef<number>(0);

  const cancelReel = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelReel, [cancelReel]);

  const remember = (r: WuName) => {
    recent.current = [pairKey(r), ...recent.current].slice(0, RECENT);
  };

  const writeUrl = (next: Shown) => {
    try {
      const url = shareUrl(window.location.origin, next.input ? { name: next.input } : { code: next.result.code });
      window.history.replaceState(window.history.state, "", url.slice(window.location.origin.length));
    } catch {
      /* URL sync is best-effort */
    }
  };

  // Restore a shared result after mount (the server HTML stays canonical).
  useEffect(() => {
    const restored = readShareParams(window.location.search);
    if (!restored) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from the share URL
    setShown(restored);
    if (restored.input) setInput(restored.input);
    remember(restored.result);
    setRollHistory([restored]);
    track("shared_result_open", { tool_type: TOOL, result_type: restored.input ? "name" : "random" });
  }, []);

  const flashMsg = (what: string) => {
    setFlash(what);
    window.setTimeout(() => setFlash(""), 1800);
  };

  const animateReel = useCallback(() => {
    cancelReel();
    if (prefersReducedMotion() || typeof window === "undefined") {
      setRollingPreview(null);
      playToyFlip();
      return;
    }
    const start = performance.now();
    let lastTick = 0;
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / REEL_MS);
      if (raw < 1) {
        if (now - lastTick >= 55) {
          lastTick = now;
          const f = WU_FIRST[Math.floor(Math.random() * WU_FIRST.length)];
          const s = WU_SECOND[Math.floor(Math.random() * WU_SECOND.length)];
          setRollingPreview({ first: f, second: s });
          playToyTick(raw);
        }
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        setRollingPreview(null);
        playToyWin();
        launchToyConfetti({
          originX: 0.5,
          originY: 0.36,
          count: 46,
          colors: ["#f5c518", "#ffe234", "#ffffff", "#ff6b35"],
        });
      }
    };
    rafRef.current = window.requestAnimationFrame(step);
  }, [cancelReel]);

  const commitResult = (next: Shown, source: "name_hash" | "random") => {
    playToyClick();
    setShown(next);
    setCardMsg("");
    setRollCount((n) => n + 1);
    setRollHistory((prev) => [next, ...prev.filter((x) => x.result.full !== next.result.full)].slice(0, 8));
    remember(next.result);
    writeUrl(next);
    animateReel();
    track("generate_success", { tool_type: TOOL, result_count: 1, result_source: source, locale: "en" });
    track("toy_play_complete", { tool_type: TOOL, action: source, locale: "en" });
  };

  const fromName = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = input.replace(/\s+/g, " ").trim();
    const result = nameFor(clean);
    if (!result) return;
    commitResult({ result, input: clean }, "name_hash");
  };

  const fromRandom = () => {
    const result = randomName(Math.random, new Set(recent.current));
    commitResult({ result, input: null }, "random");
  };

  const restoreHistory = (item: Shown) => {
    cancelReel();
    setRollingPreview(null);
    playToyClick();
    setShown(item);
    setCardMsg("");
    if (item.input) setInput(item.input);
    writeUrl(item);
  };

  const link = useCallback(() => {
    if (!shown) return "";
    return shareUrl("https://randomtopics.app", shown.input ? { name: shown.input } : { code: shown.result.code });
  }, [shown]);

  const copyName = async () => {
    if (!shown) return;
    playToyClick();
    if (await copyText(`My Wu-Tang name is ${shown.result.full} — ${link()}`)) {
      flashMsg("copy");
      track("copy_result", { tool_type: TOOL, locale: "en" });
    }
  };

  const copyLink = async () => {
    if (!shown) return;
    playToyClick();
    if (await copyText(link())) {
      flashMsg("link");
      track("share_result", { tool_type: TOOL, result_type: shown.input ? "name" : "random", share_method: "copy_link" });
    } else setFallback(link());
  };

  const shareCard = async () => {
    if (!shown || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderWuTangCardBlob({
        first: shown.result.first,
        second: shown.result.second,
        flourish: shown.result.flourish,
        origin: shown.result.origin,
        inputName: shown.input,
        rollNumber: Math.max(1, rollCount),
      });
      const res = await exportToyCardBlob(
        blob,
        fileName(shown.result),
        `My Wu-Tang style name is ${shown.result.full}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg("PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("share_result", { tool_type: TOOL, result_type: "card", share_method: res.status });
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const btn =
    "toy-press min-h-11 px-4 py-2 rounded-xl text-sm font-semibold border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-yellow)]/60 hover:text-[var(--text-primary)] transition-colors";

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-5 sm:p-8">
        <form onSubmit={fromName} className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="wu-name-input" className="sr-only">
            Your name
          </label>
          <input
            id="wu-name-input"
            type="text"
            value={input}
            maxLength={MAX_INPUT_LENGTH}
            autoComplete="given-name"
            placeholder="Type your name (e.g. Alex)"
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 min-w-0 bg-[var(--bg-secondary)] border border-white/15 rounded-xl px-4 py-3 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--neon-yellow)]"
          />
          <button type="submit" disabled={!input.trim()} className="btn-generate toy-press disabled:opacity-40 !px-6">
            Get my Wu name
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-3 text-xs text-[var(--text-secondary)]">
          <span>Same name, same result — every time.</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={fromRandom}
            className="toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[var(--neon-yellow)]/50 bg-[var(--neon-yellow)]/12 px-3.5 py-1.5 text-xs font-bold text-[var(--neon-yellow)] hover:bg-[var(--neon-yellow)]/20 transition-colors whitespace-nowrap"
          >
            🎲 Instant random Wu name
          </button>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        <div aria-live="polite" className="mt-6 h-[440px] sm:h-[384px] flex flex-col justify-center">
          {shown ? (
            <div
              key={rollingPreview ? "rolling" : `${shown.result.full}-${rollCount}`}
              className={`rounded-2xl border border-[var(--neon-yellow)]/40 bg-black/45 p-5 sm:p-7 text-center h-full flex flex-col justify-between overflow-hidden ${
                !rollingPreview ? "toy-card-flip toy-winner-glow" : ""
              }`}
              data-wu-result
            >
              <div>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <p className="text-xs uppercase tracking-widest text-[var(--text-secondary)] truncate">
                    {shown.input ? (
                      <>
                        Wu-Tang name for <span className="text-[var(--text-primary)] font-bold">{shown.input}</span>
                      </>
                    ) : (
                      "Random Wu-Tang name"
                    )}
                  </p>
                  {rollCount > 0 && (
                    <span className="shrink-0 rounded-full border border-[var(--neon-yellow)]/40 bg-[var(--neon-yellow)]/10 px-2 py-0.5 text-[11px] font-bold text-[var(--neon-yellow)]">
                      #{rollCount}
                    </span>
                  )}
                </div>

                <p
                  className={`h-[108px] sm:h-[132px] flex flex-col justify-center text-3xl sm:text-5xl font-extrabold leading-tight overflow-hidden transition-opacity ${
                    rollingPreview ? "opacity-70" : "opacity-100"
                  }`}
                  style={{ fontFamily: "var(--font-display)", contain: "layout paint" }}
                  data-wu-alias={shown.result.full}
                >
                  <span
                    key={`f-${rollingPreview ? rollingPreview.first : shown.result.first}`}
                    className="block w-full truncate text-[var(--neon-yellow)]"
                  >
                    {rollingPreview ? rollingPreview.first : shown.result.first}
                  </span>
                  <span
                    key={`s-${rollingPreview ? rollingPreview.second : shown.result.second}`}
                    className="block w-full truncate text-[var(--text-primary)]"
                  >
                    {rollingPreview ? rollingPreview.second : shown.result.second}
                  </span>
                </p>

                <p className="text-base sm:text-lg text-[var(--neon-yellow)] mt-1 font-semibold h-[26px] truncate">
                  {!rollingPreview && shown.result.flourish ? shown.result.flourish : "\u00A0"}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] italic mt-2 max-w-md mx-auto line-clamp-2 min-h-[40px]">
                  {shown.result.origin}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
                <button
                  type="button"
                  onClick={shareCard}
                  disabled={cardBusy}
                  data-toy-share-card={TOOL}
                  className="toy-press inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--neon-yellow)]/55 bg-[var(--neon-yellow)]/15 px-3 py-2 text-xs sm:text-sm font-bold text-[var(--neon-yellow)] hover:bg-[var(--neon-yellow)]/25 disabled:opacity-60 whitespace-nowrap"
                >
                  <span>📸</span>
                  <span>{cardBusy ? "Rendering…" : cardMsg || "Save PNG"}</span>
                </button>
                <button type="button" onClick={copyName} className={`${btn} !px-3 whitespace-nowrap`}>
                  {flash === "copy" ? "Copied ✓" : "📋 Copy name"}
                </button>
                <button type="button" onClick={copyLink} className={`${btn} !px-3 whitespace-nowrap`}>
                  {flash === "link" ? "Link copied ✓" : "🔗 Copy link"}
                </button>
                <button type="button" onClick={fromRandom} className={`${btn} !px-3 whitespace-nowrap`}>
                  🎲 Roll again
                </button>
              </div>

              {fallback && (
                <input
                  readOnly
                  value={fallback}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Share link"
                  className="mt-2 w-full bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-3 py-2 text-xs text-[var(--text-secondary)]"
                />
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 text-center text-sm text-[var(--text-secondary)] h-full flex flex-col items-center justify-center gap-3">
              <p className="text-base font-semibold text-[var(--text-primary)]">
                Enter your name to reveal your classic Wu-Tang alias — or spin a random one.
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Includes an instant origin legend, 1-click copy, and a clean 1080×1350 PNG poster card.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 min-h-[72px] rounded-xl border border-white/10 bg-white/[0.02] p-3" data-wu-history>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            Crew roll history{rollHistory.length > 0 ? ` · tap to view (${rollHistory.length})` : ""}
          </p>
          {rollHistory.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {rollHistory.map((item, idx) => (
                <button
                  key={`${item.result.code}-${idx}`}
                  type="button"
                  onClick={() => restoreHistory(item)}
                  className={`toy-press rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    shown?.result.full === item.result.full
                      ? "border-[var(--neon-yellow)]/60 bg-[var(--neon-yellow)]/15 text-[var(--neon-yellow)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-yellow)]/45"
                  }`}
                >
                  {item.result.full}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              Your recent typed and random Wu aliases appear here for quick replay.
            </p>
          )}
        </div>
      </div>

      <ToyPlayNextBar
        from="/wu-tang-name-generator"
        toolType={TOOL}
        items={TOY_PLAY_NEXT["/wu-tang-name-generator"]}
        heading="Play Next · More Name Toys"
        locale="en"
      />
      <p className="text-[11px] text-center text-[var(--text-muted)] mt-3">
        Unofficial fan tool. Not affiliated with Wu-Tang Clan.
      </p>
    </section>
  );
}
