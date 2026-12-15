"use client";

import { useCallback, useMemo, useState } from "react";
import { track } from "@/lib/track";
import type { Locale } from "@/i18n/config";
import type { Category, Depth, Mode, Topic } from "@/data/types";
import GeneratedResultActions from "@/components/GeneratedResultActions";
import { recordRecentTopics } from "@/lib/topicLibrary";
import { drawUnseen } from "@/lib/topicPool";

interface InlineQuestionGeneratorProps {
  items: string[];
  title: string;
  description: string;
  source: string;
  locale?: Locale;
  actionLabel?: string;
  groups?: { label: string; items: string[] }[];
  library?: { category: Category; modes: Mode[]; depth?: Depth };
  support?: { title: string; items: string[] };
  itemSupport?: { prompt: string; title: string; items: string[] }[];
}

export default function InlineQuestionGenerator({
  items,
  title,
  description,
  source,
  locale = "en",
  actionLabel,
  groups = [],
  library,
  support,
  itemSupport = [],
}: InlineQuestionGeneratorProps) {
  const isSpanish = locale === "es";
  const [activeGroup, setActiveGroup] = useState("all");
  const [current, setCurrent] = useState<string | null>(null);
  const [used, setUsed] = useState<Set<string>>(new Set());
  const supportByItem = useMemo(() => new Map(itemSupport.map((item) => [item.prompt, item])), [itemSupport]);
  const currentSupport = (current ? supportByItem.get(current) : undefined) ?? support;
  const pool = useMemo(
    () => activeGroup === "all"
      ? items
      : groups.find((group) => group.label === activeGroup)?.items ?? items,
    [activeGroup, groups, items],
  );
  const currentGroup = current
    ? groups.find((group) => group.items.includes(current))?.label
    : null;
  const saveTopic: Topic | undefined = current && library
    ? {
        id: `inline-${source}-${items.indexOf(current)}`,
        text: current,
        category: library.category,
        modes: library.modes,
        depth: library.depth ?? "medium",
        talkingPoints: currentSupport?.items ?? [],
      }
    : undefined;

  const generate = useCallback(() => {
    if (pool.length === 0) return;
    const eventParams = {
      tool_type: "inline_question_generator",
      content_source: source,
      requested_count: 1,
      generator_category: activeGroup,
      locale,
    };
    if (current) track("repeat_generate", eventParams);
    track("generate_start", eventParams);

    const draw = drawUnseen(pool, used, (item) => item);
    const nextItem = draw.picked[0];
    const nextSupport = supportByItem.get(nextItem) ?? support;
    setUsed(draw.used);
    setCurrent(nextItem);
    if (library) {
      recordRecentTopics([{
        id: `inline-${source}-${items.indexOf(nextItem)}`,
        text: nextItem,
        category: library.category,
        modes: library.modes,
        depth: library.depth ?? "medium",
        talkingPoints: nextSupport?.items ?? [],
      }]);
    }
    track("generate_success", {
      ...eventParams,
      result_count: 1,
      result_source: "article_collection",
      result_category: groups.find((group) => group.items.includes(nextItem))?.label ?? "all",
    });
  }, [activeGroup, current, groups, items, library, locale, pool, source, support, supportByItem, used]);

  const changeGroup = useCallback((group: string) => {
    setActiveGroup(group);
    setCurrent(null);
    track("filter_select", {
      tool_type: "inline_question_generator",
      content_source: source,
      filter_name: "collection_section",
      filter_value: group,
      locale,
    });
  }, [locale, source]);

  return (
    <div id={`generator-${source}`} className="glass-card scroll-mt-24 p-5 sm:p-8 border-[var(--neon-cyan)]/20 bg-gradient-to-br from-[rgba(0,229,255,0.05)] to-[rgba(255,45,120,0.04)] flex flex-col">
      <div className="order-1 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">
          {isSpanish ? "Generador incluido" : "Built-in generator"}
        </p>
        <h2 className="mt-1.5 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{description}</p>
      </div>

      {/* Keep primary CTA and live prompt above category chips so mobile & desktop stay above the fold and clear of bottom adhesion bars. */}
      <div className="order-2 mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button type="button" data-generate-button onClick={generate} disabled={!pool.length} className="btn-generate">
          <span aria-hidden="true">🎲</span> {current
            ? (isSpanish ? "Siguiente pregunta" : "Next Prompt")
            : (actionLabel ?? (isSpanish ? "Sacar una pregunta" : "Pick a Random Prompt"))}
        </button>
      </div>

      <div className="order-3 mt-4 min-h-[6.5rem] rounded-2xl border border-white/10 bg-black/10 px-5 py-6 text-center" aria-live="polite">
        <div className="flex min-h-[3.5rem] flex-col items-center justify-center">
          {currentGroup ? <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">{currentGroup}</p> : null}
          <p className={`leading-relaxed ${current ? "text-xl sm:text-2xl font-semibold text-[var(--text-primary)]" : "text-sm text-[var(--text-muted)]"}`}>
            {current ?? (isSpanish ? "Pulsa el botón para sacar una pregunta al azar." : "Choose a random prompt from the complete collection.")}
          </p>
        </div>
        {current && currentSupport ? (
          <div className="mx-auto mt-4 max-w-xl rounded-xl border border-white/10 p-4 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">{currentSupport.title}</h3>
            <ol className="mt-2 space-y-1.5 pl-5 text-sm text-[var(--text-secondary)] list-decimal">
              {currentSupport.items.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </div>
        ) : null}
      </div>

      {current ? (
        <div className="order-4 mt-3">
          <GeneratedResultActions
            key={current}
            text={current}
            copyValue={currentSupport ? `${current}\n${currentSupport.title}:\n${currentSupport.items.map((item, index) => `${index + 1}. ${item}`).join("\n")}` : current}
            copyLabel={currentSupport
              ? (isSpanish ? "Copiar pregunta + guía" : "Copy prompt + framework")
              : (isSpanish ? "Copiar pregunta" : "Copy prompt")}
            shareTitle={title}
            saveTopic={saveTopic}
            locale={locale}
            toolType="inline_question_generator"
            contentSource={source}
            actionSurface="article_inline_result"
            showMessageCopy
            isPostGenerate
          />
        </div>
      ) : null}

      <p className="order-5 mt-3 text-center text-xs text-[var(--text-muted)]">
        {pool.length} {isSpanish ? "opciones en este filtro · sin repeticiones hasta completar la lista" : "prompts in this filter · no repeats until the collection is complete"}
      </p>

      {groups.length > 1 ? (
        <fieldset className="order-6 mt-4 pt-4 border-t border-white/5">
          <legend className="sr-only">{isSpanish ? "Filtrar por categoría" : "Filter by category"}</legend>
          {groups.length > 5 ? (
            <label className="mx-auto block max-w-xl text-sm text-[var(--text-secondary)]">
              {isSpanish ? "Elige una categoría" : "Choose a category"}
              <select value={activeGroup} onChange={(event) => changeGroup(event.target.value)}
                className="mt-2 block min-h-11 w-full min-w-0 max-w-full rounded-xl border border-white/20 bg-[#11111f] px-3 py-3 text-sm text-[var(--text-primary)] focus:outline-2 focus:outline-[var(--neon-cyan)]">
                <option value="all">{isSpanish ? "Todas las categorías" : "All categories"}</option>
                {groups.map((group) => <option key={group.label} value={group.label}>{group.label}</option>)}
              </select>
            </label>
          ) : <div className="flex flex-wrap justify-center gap-2">
            {[{ label: "all", items }, ...groups].map((group) => (
              <button
                key={group.label}
                type="button"
                aria-pressed={activeGroup === group.label}
                onClick={() => changeGroup(group.label)}
                className={`min-h-11 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                  activeGroup === group.label
                    ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.1)] text-[var(--neon-cyan)]"
                    : "border-white/10 text-[var(--text-muted)] hover:border-white/20 hover:text-[var(--text-primary)]"
                }`}
              >
                {group.label === "all" ? (isSpanish ? "Todas" : "All") : group.label}
              </button>
            ))}
          </div>}
        </fieldset>
      ) : null}
    </div>
  );
}
