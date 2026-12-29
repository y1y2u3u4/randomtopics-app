"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GeneratedResultActions from "@/components/GeneratedResultActions";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderYoMamaCardBlob } from "@/lib/toy/shareCard";
import {
  cleanJokePool,
  remixPool,
  pickUnseenJoke,
  YO_MAMA_THEMES,
  type CleanJoke,
  type YoMamaRemix,
  type YoMamaFilter,
} from "@/data/yoMama";
import { track } from "@/lib/track";

type Style = "remix" | "clean";
type Action = "both" | "setup" | "ending" | "theme" | "style" | "new_round";

interface HistoryEntry {
  id: string;
  text: string;
  style: Style;
  themeLabel: string;
  themeEmoji: string;
  item: CleanJoke | YoMamaRemix;
}

const TOOL = "yo_mama_randomizer";
const SHUFFLE_MS = 320;
const starter = cleanJokePool("all")[0];
const starterTheme = YO_MAMA_THEMES.find((t) => t.id === starter.theme) ?? YO_MAMA_THEMES[0];
const smallButton =
  "toy-press min-h-11 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold hover:border-[var(--neon-cyan)]/60 disabled:cursor-not-allowed disabled:opacity-45";

function themeMetaFor(item: CleanJoke | YoMamaRemix): { label: string; emoji: string } {
  const themeId = "setup" in item ? item.setup.theme : item.theme;
  const found = YO_MAMA_THEMES.find((t) => t.id === themeId);
  return found ? { label: found.label, emoji: found.emoji } : { label: "All themes", emoji: "😂" };
}

export default function YoMamaRandomizer() {
  const [style, setStyle] = useState<Style>("clean");
  const [theme, setTheme] = useState<YoMamaFilter>("all");
  const [remix, setRemix] = useState<YoMamaRemix>();
  const [clean, setClean] = useState<CleanJoke | undefined>(starter);
  const [revision, setRevision] = useState(0);
  const [generated, setGenerated] = useState(false);
  const [rollingText, setRollingText] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [recentHistory, setRecentHistory] = useState<HistoryEntry[]>([
    {
      id: starter.id,
      text: starter.text,
      style: "clean",
      themeLabel: starterTheme.label,
      themeEmoji: starterTheme.emoji,
      item: starter,
    },
  ]);
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const [seen, setSeen] = useState(() => ({ remix: new Set<string>(), clean: new Set([starter.id]) }));
  const history = useRef(seen);
  const rafRef = useRef<number>(0);

  const cancelRoll = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => cancelRoll, [cancelRoll]);

  const current = style === "remix" ? remix : clean;
  const pool = style === "remix" ? remixPool(theme) : cleanJokePool(theme);
  const remaining = pool.filter((item) => !seen[style].has(item.id)).length;
  const setupRemaining = remix
    ? remixPool(theme, { ending: remix.ending.id }).some((item) => !seen.remix.has(item.id))
    : false;
  const endingRemaining = remix
    ? remixPool(theme, { setup: remix.setup.id }).some((item) => !seen.remix.has(item.id))
    : false;

  const animateShuffle = useCallback(
    (candidates: readonly (CleanJoke | YoMamaRemix)[], finalItem: CleanJoke | YoMamaRemix, nextStreak: number) => {
      cancelRoll();
      if (prefersReducedMotion() || typeof window === "undefined" || candidates.length < 2) {
        setRollingText(null);
        playToyFlip();
        return;
      }
      const start = performance.now();
      let lastTick = 0;
      const step = (now: number) => {
        const raw = Math.min(1, (now - start) / SHUFFLE_MS);
        if (raw < 1) {
          if (now - lastTick >= 55) {
            lastTick = now;
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            setRollingText(pick.text);
            playToyTick(raw);
          }
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          setRollingText(null);
          playToyWin();
          if (nextStreak === 1 || nextStreak % 3 === 0) {
            launchToyConfetti({
              originX: 0.5,
              originY: 0.36,
              count: 38,
              colors: ["#ff2d78", "#00e5ff", "#ffe234", "#ffffff"],
            });
          }
        }
      };
      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelRoll],
  );

  function draw(action: Action, nextStyle = style, nextTheme = theme) {
    const used = new Set(action === "new_round" ? [] : history.current[nextStyle]);
    const candidates =
      nextStyle === "clean"
        ? cleanJokePool(nextTheme)
        : remixPool(
            nextTheme,
            action === "setup" && remix
              ? { ending: remix.ending.id }
              : action === "ending" && remix
                ? { setup: remix.setup.id }
                : undefined,
          );
    const result = pickUnseenJoke<CleanJoke | YoMamaRemix>(candidates, used);
    if (!result) {
      cancelRoll();
      setRollingText(null);
      if (action === "theme" || action === "style") {
        if (nextStyle === "clean") setClean(undefined);
        else setRemix(undefined);
      }
      return;
    }
    const params = {
      tool_type: TOOL,
      content_source: TOOL,
      action_surface: "yo_mama_tool",
      result_type: "joke",
      output_style: nextStyle,
      category: nextTheme,
      generation_action: action,
    };
    playToyClick();
    track("generate_start", params);
    used.add(result.id);
    history.current = { ...history.current, [nextStyle]: used };
    setSeen(history.current);
    if ("setup" in result) setRemix(result);
    else setClean(result);
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setRevision((value) => value + 1);
    setGenerated(true);
    setCardMsg("");
    const meta = themeMetaFor(result);
    setRecentHistory((prev) => [
      { id: result.id, text: result.text, style: nextStyle, themeLabel: meta.label, themeEmoji: meta.emoji, item: result },
      ...prev.filter((entry) => entry.id !== result.id),
    ].slice(0, 8));
    animateShuffle(candidates, result, nextStreak);
    track("generate_success", { ...params, result_count: 1 });
    track("toy_play_complete", { tool_type: TOOL, action: `joke_${nextStyle}`, locale: "en" });
  }

  const restoreHistoryItem = (entry: HistoryEntry) => {
    cancelRoll();
    setRollingText(null);
    playToyClick();
    setStyle(entry.style);
    if ("setup" in entry.item) setRemix(entry.item);
    else setClean(entry.item);
    setRevision((v) => v + 1);
    setCardMsg("");
  };

  const saveShareCard = async () => {
    if (!current || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const meta = themeMetaFor(current);
      const blob = await renderYoMamaCardBlob({
        joke: current.text,
        themeLabel: meta.label,
        themeEmoji: meta.emoji,
        style,
        rollNumber: Math.max(1, streak + 1),
      });
      const res = await exportToyCardBlob(
        blob,
        `yo-mama-joke-${Date.now()}.png`,
        `${current.text}`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { tool_type: TOOL, share_method: res.status, locale: "en" });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const currentMeta = current ? themeMetaFor(current) : null;

  return (
    <>
      <section className="glass-card p-4 sm:p-6 scroll-mt-24" id="yo-mama-tool" aria-label="Yo Mama text randomizer">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="grid flex-1 min-w-[200px] grid-cols-2 gap-2" role="group" aria-label="Joke style">
            {(["clean", "remix"] as const).map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={style === value}
                className={`${smallButton} ${
                  style === value ? "border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)]" : ""
                }`}
                onClick={() => {
                  if (style === value) return;
                  setStyle(value);
                  track("filter_change", { tool_type: TOOL, filter_name: "style", filter_value: value });
                  draw("style", value);
                }}
              >
                {value === "remix" ? "Absurd remix" : "Clean jokes"}
              </button>
            ))}
          </div>
          <ToySoundToggle toolType={TOOL} locale="en" />
        </div>

        <div
          key={rollingText ? "rolling" : `${style}-${revision}`}
          className={`mt-2 h-[228px] sm:h-[188px] overflow-hidden rounded-xl border border-[var(--neon-pink)]/30 bg-[var(--neon-pink)]/5 p-4 sm:p-5 flex flex-col justify-center ${
            !rollingText && generated ? "toy-card-flip" : ""
          }`}
          aria-live="polite"
          aria-atomic="true"
        >
          {current ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                  {generated ? (style === "remix" ? "Your text remix" : "Your clean joke") : "A starter joke"}
                  {currentMeta ? ` · ${currentMeta.emoji} ${currentMeta.label}` : ""}
                </p>
                {streak > 0 && (
                  <span className="rounded-full border border-[var(--neon-cyan)]/35 bg-[var(--neon-cyan)]/10 px-2.5 py-0.5 text-[11px] font-bold text-[var(--neon-cyan)]">
                    Roll #{streak}
                  </span>
                )}
              </div>
              <p
                className={`mt-2 text-lg sm:text-2xl font-bold leading-snug break-words transition-opacity ${
                  rollingText ? "opacity-70 line-clamp-3" : "opacity-100"
                }`}
                data-yo-mama-result={current.id}
              >
                {rollingText ?? current.text}
              </p>
            </>
          ) : (
            <p className="text-sm">
              You have seen every {style === "remix" ? "remix" : "joke"} in this theme. Try another theme, or start a new round.
            </p>
          )}
        </div>

        <div className="mt-4">
          <button
            type="button"
            className="btn-generate toy-press w-full min-h-12"
            onClick={() => draw(remaining ? "both" : "new_round")}
          >
            {remaining ? (style === "remix" ? "Remix both" : "Another joke") : "Start a new round"}
          </button>
          {style === "remix" && remix && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" className={smallButton} disabled={!setupRemaining} onClick={() => draw("setup")}>
                New setup
              </button>
              <button type="button" className={smallButton} disabled={!endingRemaining} onClick={() => draw("ending")}>
                New ending
              </button>
            </div>
          )}
        </div>

        {current && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex-1 min-w-[200px]">
              <GeneratedResultActions
                key={`${style}-${revision}`}
                text={current.text}
                shareTitle="Yo Mama Randomizer"
                copyLabel="Copy joke"
                toolType={TOOL}
                resultType="joke"
                contentSource={TOOL}
                actionSurface={`yo_mama_${style}_result`}
                isPostGenerate={generated}
                compact
              />
            </div>
            <button
              type="button"
              onClick={saveShareCard}
              disabled={cardBusy}
              data-toy-share-card={TOOL}
              className="toy-press inline-flex min-h-11 min-w-[196px] justify-center items-center gap-1.5 rounded-xl border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-4 py-2 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] disabled:opacity-60 whitespace-nowrap"
            >
              <span aria-hidden="true">📸</span>
              <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
            </button>
          </div>
        )}

        <label className="mt-3 flex flex-col sm:flex-row sm:items-center gap-2 text-sm font-semibold">
          Theme
          <select
            aria-label="Joke theme"
            value={theme}
            className="min-h-11 w-full sm:w-auto flex-1 rounded-xl border border-white/20 bg-[var(--bg-primary)] px-3 py-2"
            onChange={(event) => {
              const value = event.target.value as YoMamaFilter;
              setTheme(value);
              track("filter_change", { tool_type: TOOL, filter_name: "theme", filter_value: value });
              draw("theme", style, value);
            }}
          >
            <option value="all">All themes{style === "remix" ? " · mix everything" : ""}</option>
            {YO_MAMA_THEMES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        {recentHistory.length > 1 && (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-3" data-yo-mama-history>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
              Recent rolls · tap to replay ({recentHistory.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {recentHistory.map((entry, idx) => (
                <button
                  key={`${entry.id}-${idx}`}
                  type="button"
                  onClick={() => restoreHistoryItem(entry)}
                  className={`toy-press max-w-[210px] truncate rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                    current?.id === entry.id
                      ? "border-[var(--neon-pink)]/60 bg-[var(--neon-pink)]/15 text-[var(--text-primary)]"
                      : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50"
                  }`}
                >
                  {entry.themeEmoji} {entry.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="mt-2 text-xs text-[var(--text-secondary)]" role="status" data-yo-mama-remaining={remaining}>
          {remaining} of {pool.length} {style === "remix" ? "remixes" : "jokes"} unseen in this theme.{" "}
          {remaining === 0 ? "A new round resets this style across all themes." : "Changing themes keeps your progress."}
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          {style === "remix"
            ? "Keep the setup, swap the ending, or remix both. A disabled part has no unseen matches left; try Remix both or another theme."
            : "Complete, gently silly one-liners. The humor stays on imaginary situations and everyday habits."}
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          No repeats within this visit. The starter counts; reloading starts a fresh round.
        </p>
      </section>

      <ToyPlayNextBar
        from="/yo-mama-randomizer"
        toolType={TOOL}
        items={TOY_PLAY_NEXT["/yo-mama-randomizer"]}
        heading="Play Next · More Clean Laughs"
        locale="en"
      />
    </>
  );
}
