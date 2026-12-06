"use client";

import { useEffect, useMemo, useState } from "react";
import GeneratedResultActions from "@/components/GeneratedResultActions";
import { drawUnseen } from "@/lib/topicPool";
import { track } from "@/lib/track";

interface EnglishPartyRoundProps {
  groups: { label: string; items: string[] }[];
}

interface Round {
  items: string[];
  groupId: string;
  groupLabel: string;
  index: number;
  skipped: number[];
}

const source = "most_likely_article";
const stageId = `${source}-stage`;
const eventParams = { tool_type: "inline_question_generator", content_source: source, locale: "en" };
const playRule = "Read each question out loud and point on the count of three. Anyone can skip without explaining.";
const secondaryButton = "inline-flex min-h-11 items-center justify-center rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40 hover:text-[var(--neon-cyan)] disabled:opacity-50";

/** A round stays intact while the host prepares the next set of filters. */
export default function EnglishPartyRound({ groups }: EnglishPartyRoundProps) {
  const allItems = useMemo(() => [...new Set(groups.flatMap((group) => group.items))], [groups]);
  const [activeGroup, setActiveGroup] = useState("all");
  const [size, setSize] = useState(5);
  const [used, setUsed] = useState<Set<string>>(() => new Set());
  const [round, setRound] = useState<Round | null>(null);
  const [categoryNotice, setCategoryNotice] = useState("");
  useEffect(() => {
    const selectCategory = (event: Event) => {
      const groupId = (event as CustomEvent<{ groupId?: string }>).detail?.groupId;
      const index = groups.findIndex((_, idx) => `group_${idx}` === groupId);
      if (index < 0) return;
      setActiveGroup(`group_${index}`);
      setCategoryNotice(`Selected category: ${groups[index].label}. Tap Deal a round to use it. Your current round stays intact until then.`);
    };
    window.addEventListener("rt:party-category", selectCategory);
    return () => window.removeEventListener("rt:party-category", selectCategory);
  }, [groups]);
  const groupById = (id: string) => groups.find((_, index) => `group_${index}` === id);
  const poolFor = (id: string) => [...new Set(groupById(id)?.items ?? allItems)];
  const pool = poolFor(activeGroup);
  const friendSets = groups.flatMap((group, index) => {
    if (/\bfor friends\b/i.test(group.label)) {
      return [{ id: `group_${index}`, funny: false }];
    }
    if (/^funny\b/i.test(group.label)) {
      return [{ id: `group_${index}`, funny: true }];
    }
    return [];
  });
  const roundItems = round?.items.filter((_, index) => !round.skipped.includes(index)) ?? [];
  const current = round?.items[round.index];
  const completed = !!round && !current;
  const roundId = `en-most-likely-round-${roundItems.map((item) => allItems.indexOf(item)).join("-")}`;
  const roundText = round ? `Most Likely To · ${round.groupLabel}\n${playRule}\n\n${roundItems.map((item, index) => `${index + 1}. ${item}`).join("\n")}` : "";

  function createRound(groupId = activeGroup, entryPoint = "round_button") {
    const roundPool = poolFor(groupId);
    if (!roundPool.length) return;
    const params = { ...eventParams, generator_category: groupId, requested_count: size, entry_point: entryPoint };
    setActiveGroup(groupId);
    if (round) track("repeat_generate", params);
    track("generate_start", params);
    setCategoryNotice("");
    const draw = drawUnseen(roundPool, used, (item) => item, size);
    setUsed(draw.used);
    setRound({ items: draw.picked, groupId, groupLabel: groupById(groupId)?.label ?? "All categories", index: 0, skipped: [] });
    track("generate_success", { ...params, result_count: draw.picked.length, result_source: "article_collection" });
  }

  // On a phone the question sits below the filters, so a one-tap start brings it into view.
  function startWithFriends(groupId: string) {
    createRound(groupId, "friends_quick_start");
    if (typeof document !== "undefined") {
      const behavior = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
      requestAnimationFrame(() => document.getElementById(stageId)?.scrollIntoView({ behavior, block: "start" }));
    }
  }

  function advance(skip: boolean) {
    if (!round || !current) return;
    const skipped = skip ? [...round.skipped, round.index] : round.skipped;
    const index = round.index + 1;
    setRound({ ...round, skipped, index });
    track(skip ? "party_round_skip" : "party_round_advance", {
      ...eventParams, generator_category: round.groupId, round_size: round.items.length, round_position: index,
    });
    if (index === round.items.length) track("party_round_complete", {
      ...eventParams, generator_category: round.groupId, round_size: round.items.length,
      played_count: round.items.length - skipped.length, skipped_count: skipped.length,
    });
  }

  return (
    <div id={`generator-${source}`} className="glass-card scroll-mt-24 p-5 sm:p-8 border-[var(--neon-cyan)]/20 bg-gradient-to-br from-[rgba(0,229,255,0.05)] to-[rgba(255,45,120,0.04)]">
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--neon-cyan)]">Quick Party Mode · Ready to Play</p>
        <h2 className="mt-2 text-xl sm:text-2xl font-bold text-[var(--text-primary)]">Play a Round of Most Likely To</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">Pick a category and deal 5 or 10 questions. Play one by one, skip any prompt, and copy your round for the group chat.</p>
      </div>

      {categoryNotice && <p role="status" className="mt-4 rounded-xl border border-[var(--neon-cyan)]/30 p-3 text-sm text-[var(--neon-cyan)]">{categoryNotice}</p>}
      {friendSets.length > 0 && <div className="mt-6 rounded-2xl border border-[var(--neon-cyan)]/30 bg-[rgba(0,229,255,0.06)] p-4 text-center">
        <h3 className="font-semibold text-[var(--text-primary)]">One-Tap Friends &amp; Party Round</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">One tap deals the first question. Finish the round and draw another with zero repeats.</p>
        <div className="mt-3 flex flex-col justify-center gap-2 sm:flex-row">
          {friendSets.map((set) => <button key={set.id} type="button" onClick={() => startWithFriends(set.id)}
            className={set.funny ? secondaryButton : "btn-generate max-w-full justify-center"}>
            <span aria-hidden="true" className="mr-1.5">{set.funny ? "😂" : "🎉"}</span>{set.funny ? "Funny Party Round" : "Play with Friends"}
          </button>)}
        </div>
      </div>}

      <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <label className="min-w-0 text-sm text-[var(--text-secondary)]">
          {round ? "Category for the next round" : "Choose a category"}
          <select value={activeGroup} onChange={(event) => {
            setActiveGroup(event.target.value);
            track("filter_select", { ...eventParams, filter_name: "collection_section", filter_value: event.target.value });
          }} className="mt-2 block min-h-11 w-full min-w-0 rounded-xl border border-white/20 bg-[#11111f] px-3 py-3 text-sm text-[var(--text-primary)] focus:outline-2 focus:outline-[var(--neon-cyan)]">
            <option value="all">All categories · {allItems.length}</option>
            {groups.map((group, index) => <option key={group.label} value={`group_${index}`}>{group.label} · {new Set(group.items).size}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="text-sm text-[var(--text-secondary)]">Questions per round</legend>
          <div className="mt-2 flex gap-2">
            {[5, 10].map((count) => <button key={count} type="button" aria-pressed={size === count} onClick={() => {
              setSize(count);
              track("filter_select", { ...eventParams, filter_name: "round_size", filter_value: count });
            }} className={`${secondaryButton} ${size === count ? "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.08)] text-[var(--neon-cyan)]" : ""}`}>{count}</button>)}
          </div>
        </fieldset>
      </div>
      <p className="mt-3 text-xs text-[var(--text-muted)]">{pool.length} questions available · no repeats until you finish the category.</p>
      <div className="mt-4 text-center">
        <button type="button" data-generate-button onClick={() => createRound()} disabled={!pool.length} className="btn-generate max-w-full disabled:opacity-50">
          <span aria-hidden="true">🎲</span> {round ? "Deal another round" : "Deal a round"}
        </button>
        {round ? <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">Filter changes apply on your next round. Copy or save this one before replacing it.</p> : null}
      </div>

      <div id={stageId} className="mt-6 scroll-mt-24 rounded-2xl border border-white/10 bg-black/10 px-4 py-6 sm:px-6" aria-live="polite">
        {!round ? <p className="py-4 text-center text-sm text-[var(--text-muted)]">Deal a round to see the first question, or browse all {allItems.length} prompts in the list below.</p> : <>
          <p className="text-center text-xs font-bold uppercase tracking-wider text-[var(--neon-cyan)]">
            {completed ? "Round complete" : `Question ${round.index + 1} of ${round.items.length}`}
          </p>
          <p className="mt-2 text-center text-xs text-[var(--text-muted)]">{round.groupLabel}</p>
          {current ? <>
            <p data-party-current className="mt-4 text-center text-xl font-semibold leading-relaxed text-[var(--text-primary)] sm:text-2xl">{current}</p>
            <p className="mt-4 text-center text-sm leading-relaxed text-[var(--text-muted)]">{playRule}</p>
            <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
              <button type="button" onClick={() => advance(false)} className={secondaryButton}>{round.index + 1 === round.items.length ? "Finish round" : "Played · Next question"}</button>
              <button type="button" onClick={() => advance(true)} className={secondaryButton}>Skip this question</button>
            </div>
            <div className="mt-4">
              <GeneratedResultActions key={current} text={current} copyLabel="Copy question" shareTitle="Most Likely To"
                saveTopic={{ id: `inline-${source}-${allItems.indexOf(current)}`, text: current, category: "relationships", modes: ["icebreaker", "conversation"], depth: "light", talkingPoints: [] }}
                locale="en" toolType="inline_question_generator" contentSource={source} actionSurface="party_round_question" isPostGenerate />
            </div>
          </> : <>
            <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">{round.items.length - round.skipped.length} played · {round.skipped.length} skipped. Share this recap or draw another round.</p>
            <div className="mt-4 text-center">
              <button type="button" onClick={() => createRound(round.groupId, "round_completed")} className="btn-generate max-w-full justify-center">Another round from this group</button>
            </div>
          </>}
        </>}
      </div>

      {round ? <div className="mt-5 rounded-2xl border border-white/10 p-4 sm:p-5">
        <h3 className="text-center font-semibold text-[var(--text-primary)]">Your round to share · {roundItems.length} {roundItems.length === 1 ? "question" : "questions"}</h3>
        <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-muted)]">Includes played and remaining questions. Skipped prompts are removed automatically.</p>
        {roundItems.length ? <>
          <details className="mt-3">
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[var(--neon-cyan)]">Review questions in this round</summary>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {roundItems.map((item) => <li key={item}>{item}</li>)}
            </ol>
          </details>
          <GeneratedResultActions key={roundId} text={`Most Likely To Round · ${round.groupLabel}`} copyValue={roundText}
            copyLabel="Copy round for group chat" copyAsGroupMessage shareTitle="Most Likely To Round"
            saveTopic={{ id: roundId, text: `Most Likely To Round · ${round.groupLabel}`, category: "relationships", modes: ["icebreaker", "conversation"], depth: "light", talkingPoints: [playRule, ...roundItems] }}
            locale="en" toolType="inline_question_generator" contentSource={source} actionSurface="party_round_collection" isPostGenerate />
        </> : <p className="mt-4 text-center text-sm text-[var(--text-muted)]">You skipped every question in this round. Deal another round to start fresh.</p>}
      </div> : null}
    </div>
  );
}
