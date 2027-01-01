"use client";

import { useCallback, useMemo, useState } from "react";
import { track } from "@/lib/track";
import { motion, AnimatePresence } from "framer-motion";
import PrintButton from "./PrintButton";
import GeneratedResultActions from "./GeneratedResultActions";
import ParanoiaCoinToy from "@/components/toy/ParanoiaCoinToy";
import { drawUnseen } from "@/lib/topicPool";
import { Locale, defaultLocale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";

interface PartyGeneratorProps {
  questions: string[];
  title: string;
  subtitle: string;
  emoji: string;
  locale?: Locale;
  filters?: { id: string; label: string; prefix: string }[];
}

/**
 * Lightweight generator for fixed question lists (Would You Rather,
 * Never Have I Ever). Cycles without repeats until the pool is exhausted.
 */
export default function PartyGenerator({ questions, title, subtitle, emoji, locale = defaultLocale, filters = [] }: PartyGeneratorProps) {
  const t = getDict(locale);
  const [current, setCurrent] = useState<string | null>(null);
  const [used, setUsed] = useState<Set<string>>(new Set());
  const source = `party_${title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
  const [activeFilter, setActiveFilter] = useState("all");
  const activeQuestions = useMemo(() => {
    if (activeFilter === "all") return questions;
    const prefix = filters.find((filter) => filter.id === activeFilter)?.prefix;
    return prefix ? questions.filter((question) => question.startsWith(prefix)) : questions;
  }, [activeFilter, filters, questions]);

  const generate = useCallback(() => {
    if (!activeQuestions.length) return;
    if (current) track("repeat_generate", { tool_type: "party_question_generator", content_source: source, locale });
    track("generate_start", {
      tool_type: "party_question_generator",
      content_source: source,
      generator_name: title,
      generator_filter: activeFilter,
      requested_count: 1,
      locale,
    });
    const draw = drawUnseen(activeQuestions, used, (question) => question);
    setUsed(draw.used);
    setCurrent(draw.picked[0]);
    track("generate_success", {
      tool_type: "party_question_generator",
      content_source: source,
      generator_name: title,
      generator_filter: activeFilter,
      result_count: 1,
      result_source: "editorial_pool",
      locale,
    });
  }, [activeQuestions, title, used, activeFilter, locale, current, source]);

  function changeFilter(id: string) {
    setActiveFilter(id);
    setCurrent(null);
    track("filter_select", {
      tool_type: "party_question_generator",
      content_source: source,
      generator_name: title,
      filter_name: "question_type",
      filter_value: id,
      locale,
    });
  }

  if (locale === "en" && title === "Paranoia Questions Generator") {
    return (
      <ParanoiaCoinToy
        questions={questions}
        title={title}
        subtitle={subtitle}
        emoji={emoji}
      />
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20">
      <div className="text-center mb-10">
        <h1
          className="section-heading text-4xl sm:text-6xl font-extrabold mb-4"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </h1>
        <p className="text-[var(--text-muted)] max-w-xl mx-auto">{subtitle}</p>
      </div>

      <div className="glass-card p-8 sm:p-10 text-center">
        {filters.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-6" aria-label={`${title} filters`}>
            {[{ id: "all", label: "Mix" }, ...filters].map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => changeFilter(filter.id)}
                aria-pressed={activeFilter === filter.id}
                className={`min-h-11 text-xs font-semibold px-4 py-2 rounded-full border transition-all ${
                  activeFilter === filter.id
                    ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.1)] text-[var(--neon-cyan)]"
                    : "border-white/10 text-[var(--text-muted)] hover:border-white/20 hover:text-[var(--text-primary)]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        )}
        <AnimatePresence mode="wait">
          {current ? (
            <motion.p
              key={current}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="text-xl sm:text-2xl font-semibold text-[var(--text-primary)] min-h-[4rem] flex items-center justify-center"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {current}
            </motion.p>
          ) : (
            <p className="text-lg text-[var(--text-muted)] min-h-[4rem] flex items-center justify-center">
              {t.party.firstPrompt} {emoji}
            </p>
          )}
        </AnimatePresence>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
          <button onClick={generate} disabled={!activeQuestions.length} className="btn-generate disabled:opacity-50">
            <span>{emoji}</span> {current ? t.party.next : t.party.generate}
          </button>
          <PrintButton
            heading={title}
            items={activeQuestions}
            intro={t.print.footerNote(activeQuestions.length)}
            label={t.party.printDeck}
            locale={locale}
          />
        </div>
        {current ? <div className="mt-4">
          <GeneratedResultActions key={current} text={current} copyLabel={t.party.copy} shareTitle={title}
            saveTopic={{ id: `${locale}-${source}-${questions.indexOf(current)}`, text: current, category: "relationships", modes: ["icebreaker", "conversation"], depth: "light", talkingPoints: [] }}
            locale={locale} toolType="party_question_generator" contentSource={source} isPostGenerate showMessageCopy />
        </div> : null}
        <p className="text-xs text-[var(--text-muted)] mt-4">
          {activeQuestions.length} {t.party.deckInfo}
        </p>
      </div>
    </section>
  );
}
