"use client";

import { NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { useCallback, useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES, Category, Mode } from "@/data/types";
import { getLocalizedTopics } from "@/data/topics.es";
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

export default function WheelGenerator({ mode = null, title, subtitle, directAnswer, locale = defaultLocale }: WheelGeneratorProps) {
  const t = getDict(locale);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Topic | null>(null);
  const [landedCat, setLandedCat] = useState<Category | null>(null);
  const usedTopics = useRef(new Set<string>());
  const pendingWinner = useRef<number | null>(null);
  const sessionScope = `${locale}:wheel:${mode ?? "all"}`;
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const topics = getLocalizedTopics(locale);
      const previous = readTopicResult(sessionScope, topics);
      if (!previous || previous.mode !== mode || previous.topicIds.length !== 1) return;
      const topic = topics.find(topic => topic.id === previous.topicIds[0])!;
      setResult(topic); setLandedCat(topic.category);
      // Restore the selected segment without replaying the spin or its events.
      setRotation((360 - (CATEGORIES.findIndex(category => category.id === topic.category) * SEG + SEG / 2)) % 360);
      usedTopics.current = new Set(previous.usedIds);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [locale, mode, sessionScope]);

  const spin = useCallback(() => {
    if (spinning || pendingWinner.current !== null) return;
    track("spin_start", {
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
  }, [rotation, spinning, mode, locale]);

  const onComplete = useCallback(() => {
    const winner = pendingWinner.current;
    if (winner === null) return;
    pendingWinner.current = null;
    const cat = CATEGORIES[winner].id;
    setLandedCat(cat);

    const localized = getLocalizedTopics(locale);
    let pool = localized.filter((t) => t.category === cat);
    if (mode) pool = pool.filter((t) => t.modes.includes(mode));
    if (pool.length === 0) pool = localized.filter((t) => t.category === cat);
    const draw = drawUnseen(pool, usedTopics.current, topic => topic.id);
    usedTopics.current = draw.used;
    const picked = draw.picked[0] || null;

    setResult(picked);
    if (picked) {
      recordRecentTopics([picked]);
      saveTopicResult(sessionScope, { topicIds: [picked.id], usedIds: [...usedTopics.current], mode, category: cat, depth: null, count: 1 });
    }
    setSpinning(false);
    if (picked) window.dispatchEvent(new Event(NEXT_GENERATOR_RESULT_EVENT));
    track(picked ? "spin_success" : "spin_error", {
      tool_type: "topic_wheel",
      generator_mode: mode ?? "any",
      result_category: cat,
      result_count: picked ? 1 : 0,
      result_source: "editorial_pool",
      locale,
    });
  }, [mode, locale, sessionScope]);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-7">
      <div className="text-center mb-4 sm:mb-6">
        <h1
          className="section-heading text-3xl sm:text-5xl font-extrabold mb-2.5"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title || t.wheel.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl mx-auto">
          {subtitle || t.wheel.subtitle}
        </p>
        {directAnswer ? (
          <p className="mt-2.5 text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
            {directAnswer}
          </p>
        ) : null}
      </div>

      {locale === "en" && !mode && !result && <SelectedTopicPractice returnSource="wheel" />}
      <div className="glass-card p-5 sm:p-6 flex flex-col items-center">
        {/* Wheel + pointer — sized so both the wheel and Spin CTA stay above the fold and clear of bottom adhesion bars */}
        <div className="relative" style={{ width: "min(100%, 260px, 32vh)" }}>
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
            transition={{ duration: spinning ? 4.2 : 0, ease: [0.16, 1, 0.3, 1] }}
            onAnimationComplete={() => {
              if (spinning) onComplete();
            }}
            style={{ transformOrigin: "50% 50%" }}
          >
            <svg viewBox="0 0 340 340" width="100%" role="img" aria-label="Topic category wheel">
              {CATEGORIES.map((cat, i) => {
                const hue = (i * 42) % 360;
                const fill = `hsl(${hue}, 60%, ${i % 2 === 0 ? 26 : 20}%)`;
                const mid = pointOnCircle(i * SEG + SEG / 2, R * 0.66);
                return (
                  <g key={cat.id}>
                    <path d={segmentPath(i)} fill={fill} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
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

        <button onClick={spin} disabled={spinning} className="btn-generate mt-4 disabled:opacity-70">
          <span>🎡</span> {spinning ? t.wheel.spinning : result ? t.wheel.spinAgain : t.wheel.spin}
        </button>

        {landedCat && !spinning && (
          <p className="text-xs text-[var(--text-muted)] mt-4">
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
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
