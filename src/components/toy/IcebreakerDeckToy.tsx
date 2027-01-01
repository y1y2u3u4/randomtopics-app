"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { topics } from "@/data/topics";
import { CATEGORIES, type Category, type Depth, type Topic } from "@/data/types";
import { drawUnseen } from "@/lib/topicPool";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import { launchToyConfetti, prefersReducedMotion } from "@/lib/toy/confetti";
import { playToyClick, playToyFlip, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { playToyCountdownPip, playToyTimerChime } from "@/lib/toy/partySfx";
import { exportToyCardBlob } from "@/lib/toy/shareCard";
import { renderIcebreakerTimerCardBlob } from "@/lib/toy/batch9ShareCards";

type SettingId = "all" | "work" | "party" | "classroom" | "virtual";
type TimerPreset = 30 | 60 | 90;

const ICEBREAKER_POOL: readonly Topic[] = topics.filter((t) => t.modes.includes("icebreaker"));

const SETTINGS: readonly {
  id: SettingId;
  label: string;
  emoji: string;
  categories?: readonly Category[];
  depths?: readonly Depth[];
}[] = [
  { id: "all", label: "All", emoji: "🌐" },
  {
    id: "work",
    label: "Work",
    emoji: "💼",
    categories: ["business", "technology", "psychology", "science", "health", "food-travel"],
  },
  {
    id: "party",
    label: "Party",
    emoji: "🎉",
    categories: ["weird-fun", "entertainment", "sports", "food-travel", "relationships"],
  },
  {
    id: "classroom",
    label: "Classroom",
    emoji: "🎓",
    categories: ["education", "science", "history", "art-culture", "nature", "philosophy", "weird-fun"],
  },
  {
    id: "virtual",
    label: "Virtual",
    emoji: "💻",
    depths: ["light", "medium"],
    categories: ["food-travel", "entertainment", "business", "weird-fun", "relationships", "psychology"],
  },
];

const TIMER_PRESETS: readonly TimerPreset[] = [30, 60, 90];

function filterBySetting(setting: SettingId): Topic[] {
  const cfg = SETTINGS.find((s) => s.id === setting);
  if (!cfg || setting === "all") return [...ICEBREAKER_POOL];
  const matched = ICEBREAKER_POOL.filter((t) => {
    const catOk = !cfg.categories || cfg.categories.includes(t.category);
    const depthOk = !cfg.depths || cfg.depths.includes(t.depth);
    return catOk && depthOk;
  });
  return matched.length ? matched : [...ICEBREAKER_POOL];
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface HistoryRound {
  round: number;
  settingLabel: string;
  topic: Topic;
}

interface IcebreakerDeckToyProps {
  title: string;
  subtitle?: string;
}

export default function IcebreakerDeckToy({ title, subtitle }: IcebreakerDeckToyProps) {
  const [setting, setSetting] = useState<SettingId>("all");
  const [current, setCurrent] = useState<Topic>(() => ICEBREAKER_POOL[0]);
  const [used, setUsed] = useState<Set<string>>(() => new Set(ICEBREAKER_POOL[0] ? [ICEBREAKER_POOL[0].id] : []));
  const [roundNumber, setRoundNumber] = useState<number>(1);
  const [flipKey, setFlipKey] = useState<number>(0);
  const [rollingPreview, setRollingPreview] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryRound[]>(() =>
    ICEBREAKER_POOL[0] ? [{ round: 1, settingLabel: "All", topic: ICEBREAKER_POOL[0] }] : [],
  );
  const [copied, setCopied] = useState<boolean>(false);
  const [cardBusy, setCardBusy] = useState<boolean>(false);
  const [cardMsg, setCardMsg] = useState<string>("");

  // Optional built-in countdown timer (30s / 60s / 90s)
  const [duration, setDuration] = useState<TimerPreset>(60);
  const [remaining, setRemaining] = useState<number>(60);
  const [running, setRunning] = useState<boolean>(false);
  const [timerDone, setTimerDone] = useState<boolean>(false);

  const rafRef = useRef<number>(0);

  const pool = useMemo(() => filterBySetting(setting), [setting]);
  const activeSetting = SETTINGS.find((s) => s.id === setting) ?? SETTINGS[0];
  const categoryInfo = useMemo(
    () => CATEGORIES.find((c) => c.id === current.category),
    [current.category],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setTimerDone(true);
          playToyTimerChime();
          if (!prefersReducedMotion()) {
            launchToyConfetti({
              originX: 0.5,
              originY: 0.42,
              count: 34,
              colors: ["#00e5ff", "#34d399", "#fde047"],
            });
          }
          track("toy_play_complete", {
            tool_type: "icebreaker_generator",
            action: "timer_complete",
            seconds: duration,
            locale: "en",
          });
          return 0;
        }
        const next = prev - 1;
        if (next <= 3) playToyCountdownPip();
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, duration]);

  const drawNextCard = useCallback(
    (nextSetting: SettingId = setting) => {
      const targetPool = filterBySetting(nextSetting);
      if (!targetPool.length) return;
      playToyClick();
      track("generate_start", {
        tool_type: "topic_generator",
        generator_mode: "icebreaker",
        generator_category: nextSetting,
        requested_count: 1,
        content_source: "icebreaker_deck_toy",
        locale: "en",
      });

      const drawn = drawUnseen(targetPool, used, (item) => item.id, 1);
      const picked = drawn.picked[0];
      if (!picked) return;

      const nextRound = roundNumber + 1;
      const settingLabel = SETTINGS.find((s) => s.id === nextSetting)?.label ?? "All";

      setUsed(drawn.used);
      setCurrent(picked);
      setRoundNumber(nextRound);
      setFlipKey((k) => k + 1);
      setCopied(false);
      setCardMsg("");
      // Reset timer cleanly to selected preset when drawing a new card
      setRunning(false);
      setTimerDone(false);
      setRemaining(duration);

      setHistory((prev) =>
        [{ round: nextRound, settingLabel, topic: picked }, ...prev.filter((h) => h.topic.id !== picked.id)].slice(
          0,
          8,
        ),
      );

      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }

      if (prefersReducedMotion() || typeof window === "undefined" || targetPool.length < 2) {
        setRollingPreview(null);
        playToyFlip();
      } else {
        const start = performance.now();
        let lastTick = 0;
        const step = (now: number) => {
          const raw = Math.min(1, (now - start) / 280);
          if (raw < 1) {
            if (now - lastTick >= 55) {
              lastTick = now;
              const decoy = targetPool[Math.floor(Math.random() * targetPool.length)];
              setRollingPreview(decoy.text);
              playToyTick(raw);
            }
            rafRef.current = window.requestAnimationFrame(step);
          } else {
            rafRef.current = 0;
            setRollingPreview(null);
            playToyWin();
          }
        };
        rafRef.current = window.requestAnimationFrame(step);
      }

      track("generate_success", {
        tool_type: "topic_generator",
        generator_mode: "icebreaker",
        generator_category: nextSetting,
        requested_count: 1,
        result_count: 1,
        result_source: "curated_pool",
        generation_policy: "curated_v1",
        provider_requests: 0,
        content_source: "icebreaker_deck_toy",
        locale: "en",
      });
      track("toy_play_complete", {
        tool_type: "icebreaker_generator",
        action: "card_draw",
        generator_category: nextSetting,
        locale: "en",
      });
    },
    [duration, roundNumber, setting, used],
  );

  const selectPreset = (sec: TimerPreset) => {
    playToyClick();
    setDuration(sec);
    setRemaining(sec);
    setRunning(false);
    setTimerDone(false);
    track("timer_set", { tool_type: "icebreaker_generator", seconds: sec, locale: "en" });
  };

  const toggleTimer = () => {
    playToyClick();
    if (remaining === 0) {
      setRemaining(duration);
      setTimerDone(false);
      setRunning(true);
      return;
    }
    setTimerDone(false);
    setRunning((r) => !r);
  };

  const resetTimer = () => {
    playToyClick();
    setRunning(false);
    setTimerDone(false);
    setRemaining(duration);
  };

  const handleCopy = async () => {
    playToyClick();
    if (await copyText(current.text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      track("copy_result", {
        tool_type: "icebreaker_generator",
        content_source: "icebreaker_deck_toy",
        locale: "en",
      });
    }
  };

  const handleExportPng = async () => {
    if (cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = await renderIcebreakerTimerCardBlob({
        question: current.text,
        settingLabel: `${activeSetting.emoji} ${activeSetting.label}`,
        categoryLabel: categoryInfo ? `${categoryInfo.emoji} ${categoryInfo.label}` : current.category,
        depthLabel: current.depth[0].toUpperCase() + current.depth.slice(1),
        timerSeconds: duration,
        roundNumber,
        talkingPoints: current.talkingPoints,
      });
      const res = await exportToyCardBlob(
        blob,
        `icebreaker-round-${roundNumber}-1080x1350.png`,
        current.text,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(res.status === "copied_and_downloaded" ? "PNG copied & saved ✓" : "1080×1350 PNG saved ✓");
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", {
          tool_type: "icebreaker_generator",
          share_method: res.status,
          locale: "en",
        });
      }
    } finally {
      setCardBusy(false);
    }
  };

  const pct = duration > 0 ? Math.max(0, Math.min(100, (remaining / duration) * 100)) : 0;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct / 100);

  return (
    <div data-icebreaker-deck-studio="true" className="mx-auto max-w-4xl px-4 sm:px-6">
      {/* Keep EXACT H1 and subtitle */}
      <div className="pt-12 pb-8 text-center sm:pt-20 sm:pb-10">
        <h1 className="section-heading mb-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mx-auto max-w-xl text-base leading-relaxed text-[#cbd5e1] sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>

      <div className="glass-card mb-6 border-[var(--neon-cyan)]/25 p-5 sm:p-8">
        {/* Top HUD */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-[#0b1526]/95 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] px-3 py-1 text-xs font-extrabold tracking-wide text-[#67e8f9]">
              <span aria-hidden="true">🧊</span>
              <span>Deck Draw + Timer</span>
            </span>
            <span
              data-icebreaker-round="true"
              className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold tabular-nums text-[#eef2ff]"
            >
              Round #{roundNumber} · {pool.length} cards
            </span>
          </div>
          <ToySoundToggle toolType="icebreaker_generator" />
        </div>

        {/* Group Setting Filter Pills */}
        <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Group setting filter">
          {SETTINGS.map((opt) => {
            const active = setting === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-icebreaker-setting={opt.id}
                aria-pressed={active}
                onClick={() => {
                  setSetting(opt.id);
                  track("filter_select", {
                    tool_type: "icebreaker_generator",
                    filter_name: "group_setting",
                    filter_value: opt.id,
                    locale: "en",
                  });
                  drawNextCard(opt.id);
                }}
                className={`toy-press inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#67e8f9]"
                    : "border-white/15 bg-[#101a2e] text-[#cbd5e1] hover:border-white/30 hover:text-[#eef2ff]"
                }`}
              >
                <span aria-hidden="true">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Two-column tactile stage: Left = Deck Card Flip, Right = Countdown Timer */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.45fr_1fr]">
          {/* Drawn Icebreaker Card */}
          <div
            key={flipKey}
            data-icebreaker-card="true"
            className={`${flipKey > 0 ? "toy-card-flip" : ""} flex min-h-[240px] flex-col justify-between rounded-2xl border border-[var(--neon-cyan)]/30 bg-[#0d192e] p-5 sm:p-6`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-[#e2e8f0]">
                <span aria-hidden="true">{categoryInfo?.emoji ?? "💬"}</span>
                <span>{categoryInfo?.label ?? current.category}</span>
              </span>
              <span className="inline-flex items-center rounded-full border border-[#34d399]/45 bg-[rgba(52,211,153,0.12)] px-2.5 py-1 text-xs font-bold capitalize text-[#6ee7b7]">
                {current.depth} · {activeSetting.label}
              </span>
            </div>

            <p
              data-icebreaker-prompt="true"
              className="my-5 text-xl font-extrabold leading-snug text-[#f8fafc] sm:text-2xl break-words"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {rollingPreview ?? current.text}
            </p>

            {current.talkingPoints.length > 0 && !rollingPreview && (
              <div className="rounded-xl border border-white/10 bg-[#091223] p-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#67e8f9]">
                  Quick Follow-Up Angles
                </p>
                <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#cbd5e1]">
                  {current.talkingPoints.slice(0, 2).map((pt) => (
                    <li key={pt}>• {pt}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Built-in Optional Countdown Timer (30s / 60s / 90s) */}
          <div
            data-icebreaker-timer="true"
            className="flex min-h-[240px] flex-col justify-between rounded-2xl border border-white/15 bg-[#0e1629] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#fde047]">
                ⏱️ Speaker Timer
              </span>
              <div className="flex items-center gap-1" role="group" aria-label="Timer preset">
                {TIMER_PRESETS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    data-icebreaker-timer-preset={sec}
                    aria-pressed={duration === sec}
                    onClick={() => selectPreset(sec)}
                    className={`toy-press min-h-8 rounded-lg border px-2.5 py-1 text-xs font-extrabold tabular-nums transition-colors ${
                      duration === sec
                        ? "border-[#fde047] bg-[#fde047] text-[#08080f]"
                        : "border-white/15 bg-[#152038] text-[#cbd5e1] hover:border-white/35"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            {/* Ring + Readout */}
            <div className="my-3 flex items-center justify-center gap-4">
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="7"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="none"
                    stroke={timerDone ? "#fb7185" : remaining <= 10 ? "#fde047" : "#00e5ff"}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{ transition: "stroke-dashoffset 250ms linear, stroke 200ms ease" }}
                  />
                </svg>
                <span
                  data-icebreaker-timer-display="true"
                  className="absolute text-xl font-black tabular-nums text-[#f8fafc]"
                >
                  {formatClock(remaining)}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p
                  aria-live="polite"
                  className={`text-sm font-bold ${
                    timerDone
                      ? "text-[#fda4af]"
                      : running
                        ? "text-[#67e8f9]"
                        : "text-[#e2e8f0]"
                  }`}
                >
                  {timerDone
                    ? "Time's up! Next speaker →"
                    : running
                      ? "Speaking round live…"
                      : `Ready · ${duration}s per person`}
                </p>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      background: timerDone ? "#fb7185" : remaining <= 10 ? "#fde047" : "#00e5ff",
                      transition: "width 250ms linear",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Start / Pause / Reset */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-icebreaker-timer-toggle="true"
                onClick={toggleTimer}
                className={`toy-press flex-1 min-h-11 rounded-xl px-4 py-2 text-sm font-extrabold transition-colors ${
                  running
                    ? "border border-[#fde047]/65 bg-[rgba(253,224,71,0.16)] text-[#fde047]"
                    : "bg-[#00e5ff] text-[#08080f] hover:bg-[#38ecff]"
                }`}
              >
                {running ? "⏸ Pause" : remaining === 0 ? "▶ Restart" : "▶ Start Timer"}
              </button>
              <button
                type="button"
                data-icebreaker-timer-reset="true"
                onClick={resetTimer}
                className="toy-press min-h-11 rounded-xl border border-white/20 bg-white/[0.06] px-3.5 py-2 text-sm font-bold text-[#e2e8f0] hover:border-white/35"
              >
                ↺ Reset
              </button>
            </div>
          </div>
        </div>

        {/* Primary Action Row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            data-icebreaker-draw="true"
            onClick={() => drawNextCard()}
            className="btn-generate toy-press min-h-12 text-base"
          >
            <span aria-hidden="true">🧊</span> Draw Next Card
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="toy-press inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-[#121c33] px-4 py-2.5 text-sm font-bold text-[#eef2ff] hover:border-[var(--neon-cyan)]/60"
          >
            <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
            <span>{copied ? "Copied" : "Copy Prompt"}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleExportPng()}
            disabled={cardBusy}
            data-toy-share-card="icebreaker_generator"
            className="toy-press inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--neon-cyan)]/50 bg-[#0f1d33] px-4 py-2.5 text-sm font-bold text-[#67e8f9] transition-colors hover:bg-[#152847] disabled:opacity-60"
          >
            <span aria-hidden="true">📸</span>
            <span>{cardBusy ? "Rendering…" : cardMsg || "Save 1080×1350 PNG"}</span>
          </button>
        </div>

        {/* Round History Strip */}
        <div
          data-icebreaker-history="true"
          className="mt-5 rounded-xl border border-white/10 bg-[#091223] p-3.5"
        >
          <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#cbd5e1]">
            Round History ({history.length}) — tap any card to replay
          </p>
          <div className="flex flex-wrap gap-2">
            {history.map((item) => {
              const active = item.topic.id === current.id;
              return (
                <button
                  key={`${item.round}-${item.topic.id}`}
                  type="button"
                  onClick={() => {
                    playToyClick();
                    setCurrent(item.topic);
                    setFlipKey((k) => k + 1);
                  }}
                  className={`toy-press max-w-[260px] truncate rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[#67e8f9]"
                      : "border-white/15 bg-[#121d33] text-[#e2e8f0] hover:border-[var(--neon-cyan)]/50"
                  }`}
                >
                  #{item.round} · {item.topic.text}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mb-8">
        <ToyPlayNextBar
          from="/icebreaker"
          toolType="icebreaker_generator"
          items={TOY_PLAY_NEXT["/icebreaker"]}
          heading="Play Next · More Group & Icebreaker Toys"
        />
      </div>
    </div>
  );
}
