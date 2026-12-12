"use client";

import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES, Category, Mode } from "@/data/types";
import { topics as englishTopics } from "@/data/topics";
import TopicCard from "./TopicCard";
import { PracticeSelectedTopic, SelectedTopicPractice } from "./TopicHandoff";
import { drawUnseen } from "@/lib/topicPool";
import type { Topic } from "@/data/types";
import { Locale, defaultLocale } from "@/i18n/config";
import { getDict, CATEGORY_LABELS } from "@/i18n/dictionaries";
import { readTopicResult, saveTopicResult } from "@/lib/topicResultSession";
import { recordRecentTopics } from "@/lib/topicLibrary";

interface WheelGeneratorProps {
  /** Optional mode preset — when set, landed topics are filtered to this mode. */
  mode?: Mode | null;
  title?: string;
  subtitle?: string;
  /** Optional 40–80 word answer shown under the subtitle (GEO direct answer). */
  directAnswer?: string;
  locale?: Locale;
  topics?: Topic[];
}

const CX = 170;
const CY = 170;
const R = 150;
const SEG = 360 / CATEGORIES.length; // 22.5° for 16 categories

// Convert "degrees clockwise from top (12 o'clock)" → SVG coordinates.
function pointOnCircle(deg: number, radius: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: CX + radius * Math.cos(a), y: CY + radius * Math.sin(a) };
}

function segmentPath(i: number) {
  const p0 = pointOnCircle(i * SEG, R);
  const p1 = pointOnCircle((i + 1) * SEG, R);
  return `M ${CX} ${CY} L ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A ${R} ${R} 0 0 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} Z`;
}

export default function WheelGenerator({ mode = null, title, subtitle, directAnswer, locale = defaultLocale, topics = englishTopics }: WheelGeneratorProps) {
  const t = getDict(locale);
  const es = locale === "es";
  const [players, setPlayers] = useState(1);
  const [turns, setTurns] = useState(0);
  const [instant, setInstant] = useState(false);
  const turnLabel = (index: number) => es
    ? `Ronda ${Math.floor(index / players) + 1} · Jugador ${index % players + 1}`
    : `Round ${Math.floor(index / players) + 1} · Player ${index % players + 1}`;
  const resultTurn = players > 1 && turns ? turnLabel(turns - 1) : "";
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Topic | null>(null);
  const [landedCat, setLandedCat] = useState<Category | null>(null);
  const usedTopics = useRef(new Set<string>());
  const pendingWinner = useRef<number | null>(null);
  const sessionScope = `${locale}:wheel:${mode ?? "all"}`;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (pendingWinner.current !== null) return;
      const previous = readTopicResult(sessionScope, topics);
      if (!previous || previous.mode !== mode || previous.topicIds.length !== 1) return;
      const topic = topics.find(topic => topic.id === previous.topicIds[0])!;
      setResult(topic); setLandedCat(topic.category);
      // Restore the selected segment without replaying the spin or its events.
      setRotation((360 - (CATEGORIES.findIndex(category => category.id === topic.category) * SEG + SEG / 2)) % 360);
      usedTopics.current = new Set(previous.usedIds);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [topics, mode, sessionScope]);

  const spin = useCallback((quick: boolean) => {
    if (spinning || pendingWinner.current !== null) return;
    setInstant(quick || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    track("spin_start", {
      quick, players,
      tool_type: "topic_wheel",
      generator_mode: mode ?? "any",
      locale,
    });
    setResult(null);
    setSpinning(true);

    const winner = Math.floor(Math.random() * CATEGORIES.length);
    pendingWinner.current = winner;

    // Land the winning segment's centre under the top pointer, plus a small
    // in-segment jitter so it doesn't always stop dead-centre.
    const winnerCenter = winner * SEG + SEG / 2;
    const finalMod = (360 - (winnerCenter % 360)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    let delta = finalMod - currentMod;
    if (delta < 0) delta += 360;
    const jitter = (Math.random() - 0.5) * (SEG - 6);
    const total = delta + 360 * 5 + jitter;
    setRotation((r) => r + total);
  }, [rotation, spinning, mode, locale, players]);

  const onComplete = useCallback(() => {
    const winner = pendingWinner.current;
    if (winner === null) return;
    pendingWinner.current = null;
    const cat = CATEGORIES[winner].id;
    setLandedCat(cat);

    let pool = topics.filter((t) => t.category === cat);
    if (mode) pool = pool.filter((t) => t.modes.includes(mode));
    if (pool.length === 0) pool = topics.filter((t) => t.category === cat);
    const draw = drawUnseen(pool, usedTopics.current, topic => topic.id);
    usedTopics.current = draw.used;
    const picked = draw.picked[0] || null;

    setResult(picked);
    if (picked) {
      setTurns(n => n + 1);
      recordRecentTopics([picked]);
      saveTopicResult(sessionScope, { topicIds: [picked.id], usedIds: [...usedTopics.current], mode, category: cat, depth: null, count: 1 });
    }
    setSpinning(false);
    if (picked) window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    track(picked ? "spin_success" : "spin_error", {
      tool_type: "topic_wheel",
      generator_mode: mode ?? "any",
      players,
      result_category: cat,
      result_count: picked ? 1 : 0,
      result_source: "editorial_pool",
      locale,
    });
  }, [mode, locale, sessionScope, topics, players]);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8">
      <div className="text-center mb-4 sm:mb-6">
        <h1
          className="section-heading text-4xl sm:text-6xl font-extrabold mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title || t.wheel.title}
        </h1>
        <p className="text-[var(--text-muted)] max-w-xl mx-auto">
          {subtitle || t.wheel.subtitle}
        </p>
        {directAnswer ? (
          <p className="mt-4 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
            {directAnswer}
          </p>
        ) : null}
      </div>

      {locale === "en" && !mode && !result && <SelectedTopicPractice returnSource="wheel" />}
      <div className="glass-card px-4 py-5 sm:px-8 flex flex-col items-center">
        {/* Wheel + pointer */}
        <div className="relative" style={{ width: "min(100%, 340px, 32vh)" }}>
          {/* Pointer */}
          <div
            className="absolute left-1/2 -translate-x-1/2 z-10"
            style={{ top: "-6px" }}
            aria-hidden
          >
            <svg width="34" height="30" viewBox="0 0 34 30">
              <polygon points="17,30 2,0 32,0" fill="var(--neon-pink)" />
            </svg>
          </div>

          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: spinning && !instant ? 4.2 : 0, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => {
              if (spinning) onComplete();
            }}
            style={{ transformOrigin: "50% 50%" }}
          >
            <svg viewBox="0 0 340 340" width="100%" role="img" aria-label="Topic category wheel">
              {CATEGORIES.map((cat, i) => {
                const hue = (i * 42) % 360;
                const fill = `hsl(${hue}, 60%, ${i % 2 === 0 ? 26 : 20}%)`;
                const selected = !spinning && landedCat === cat.id;
                const mid = pointOnCircle(i * SEG + SEG / 2, R * 0.66);
                return (
                  <g key={cat.id}>
                    <path d={segmentPath(i)} fill={selected ? `hsl(${hue}, 75%, 43%)` : fill} stroke={selected ? "white" : "rgba(255,255,255,0.08)"} strokeWidth={selected ? 3 : 1} />
                    <text
                      x={mid.x}
                      y={mid.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="18"
                    >
                      {cat.emoji}
                    </text>
                  </g>
                );
              })}
              {/* Hub */}
              <circle cx={CX} cy={CY} r="26" fill="#0e0e1a" stroke="var(--neon-cyan)" strokeWidth="2" />
              <text x={CX} y={CY} textAnchor="middle" dominantBaseline="central" fontSize="22">
                🎲
              </text>
            </svg>
          </motion.div>
        </div>

        <button onClick={() => spin(false)} disabled={spinning} className="btn-generate mt-2 disabled:opacity-70">
          <span>🎡</span> {spinning ? t.wheel.spinning : result ? t.wheel.spinAgain : t.wheel.spin}
        </button>

        <div className="mt-2 flex items-center justify-center gap-4 text-sm">
          <button type="button" disabled={spinning} onClick={() => spin(true)}
            className="min-h-11 font-semibold text-[var(--neon-cyan)] disabled:opacity-50">
            {es ? "Sin animación" : "Quick pick"}
          </button>
          <select aria-label={es ? "Jugadores" : "Players"} value={players} disabled={spinning}
            className="min-h-11 rounded-xl border border-white/20 bg-[#12111e] px-3"
            onChange={event => { setPlayers(Number(event.target.value)); setTurns(0); }}>
            <option value={1}>{es ? "Individual" : "Solo"}</option>
            {[2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} {es ? "jugadores" : "players"}</option>)}
          </select>
        </div>
        {players > 1 && (
          <p className="mt-2 text-sm" role="status">
            {!spinning && turns > 0 && (es ? "Sigue: " : "Next: ")}{turnLabel(turns)}
          </p>
        )}

        {landedCat && !spinning && (
          <p role="status" className="text-sm text-[var(--text-muted)] mt-3">
            {resultTurn && <strong className="block text-center text-white">{resultTurn}</strong>}
            {t.wheel.landedOn}{" "}
            <span className="text-[var(--neon-cyan)] font-semibold">
              {CATEGORIES.find((c) => c.id === landedCat)?.emoji}{" "}
              {CATEGORY_LABELS[locale][landedCat].label}
            </span>
          </p>
        )}
      </div>

      {/* Result */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8"
          >
            <TopicCard topic={result} locale={locale} contentSource="topic_wheel" actionContext="spin_result" afterTitle={locale === "en" && !mode ? <PracticeSelectedTopic topic={result} source="wheel" /> : undefined} />
            <WheelCardButton key={resultTurn} result={result} locale={locale} resultTurn={resultTurn} players={players} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function WheelCardButton({ result, locale, resultTurn, players }: {
  result: Topic;
  locale: Locale;
  resultTurn: string;
  players: number;
}) {
  const es = locale === "es";
  const button = useRef<HTMLButtonElement>(null);
  const [card, setCard] = useState<"idle" | "busy" | "error" | "downloaded">("idle");

  async function shareCard() {
    if (card === "busy") return;
    setCard("busy");
    track("wheel_card_request", { locale, players });
    try {
      const { shareWheelCard } = await import("./wheel/topicCardImage");
      if (!button.current) return;
      const action = await shareWheelCard(result.text, CATEGORY_LABELS[locale][result.category].label, resultTurn, es);
      setCard(action === "downloaded" ? "downloaded" : "idle");
    } catch {
      setCard("error");
    }
  }

  return (
    <div className="mt-3 text-center">
      <button ref={button} type="button" className="min-h-11 rounded-full border border-white/20 px-5 text-sm font-semibold"
        disabled={card === "busy"} onClick={shareCard}>
        {card === "busy" ? "…" : es ? "Compartir tarjeta PNG" : "Share PNG card"}
      </button>
      <p role="status" className="text-sm">
        {card === "error" && (es ? "Inténtalo de nuevo o copia el texto." : "Try again or copy the text.")}
        {card === "downloaded" && (es ? "Descarga iniciada." : "Download started.")}
      </p>
    </div>
  );
}
