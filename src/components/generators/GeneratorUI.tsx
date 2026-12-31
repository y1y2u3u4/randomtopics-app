"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { newSeed } from "@/lib/randomGenerators";
import { decodeShareKeys, encodeShareKeys } from "@/lib/generators/shareKeys";
import { mergeLockedResults } from "@/lib/generators/lockedResults";
import type { GeneratorResult } from "@/lib/generators/types";
import { typingTarget, usePreset } from "./QuickSet";

export type { GeneratorResult };

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterGroup {
  id: string;
  label: string;
  options: FilterOption[];
  /** Multi-select chips (empty = all) vs a single choice (first option = default). */
  multi?: boolean;
}

export type FilterState = Record<string, string[]>;

export interface GeneratorStrings {
  generate: string;
  again: string;
  copy: string;
  copied: string;
  share: string;
  shared: string;
  all: string;
  howMany: string;
  empty: string;
  poolSize: (n: number) => string;
  noMatch: string;
}

export const GENERATOR_STRINGS_EN: GeneratorStrings = {
  generate: "Generate",
  again: "Generate again",
  copy: "Copy results",
  copied: "Copied ✓",
  share: "Copy share link",
  shared: "Link copied ✓",
  all: "All",
  howMany: "How many",
  empty: "Pick your filters (or leave them on All) and press Generate.",
  poolSize: (n) => `${n.toLocaleString("en-US")} possible results · no repeats until you've seen them all`,
  noMatch: "Nothing matches these filters — clear one to see results.",
};

export const GENERATOR_STRINGS_ES: GeneratorStrings = {
  generate: "Generar",
  again: "Generar otra vez",
  copy: "Copiar resultados",
  copied: "Copiado ✓",
  share: "Copiar enlace",
  shared: "Enlace copiado ✓",
  all: "Todos",
  howMany: "Cuántos",
  empty: "Elige tus filtros (o déjalos en Todos) y pulsa Generar.",
  poolSize: (n) => `${n.toLocaleString("es-ES")} resultados posibles · sin repetir hasta verlos todos`,
  noMatch: "Ningún resultado coincide con estos filtros — quita alguno.",
};

export const GENERATOR_STRINGS_ID: GeneratorStrings = {
  generate: "Buat nama",
  again: "Acak lagi",
  copy: "Salin hasil",
  copied: "Tersalin ✓",
  share: "Salin tautan",
  shared: "Tautan tersalin ✓",
  all: "Semua",
  howMany: "Jumlah",
  empty: "Pilih filter (atau biarkan Semua) lalu tekan Buat nama.",
  poolSize: (n) => `${n.toLocaleString("id-ID")} kemungkinan hasil · tanpa duplikat hingga semua tampil`,
  noMatch: "Tidak ada hasil yang cocok dengan filter ini — hapus salah satu.",
};

export interface GeneratorUIProps {
  toolType: string;
  locale: "en" | "es" | "id";
  strings: GeneratorStrings;
  filters: FilterGroup[];
  counts: number[];
  defaultCount: number;
  /** Number of distinct results for the current filters (for the hint line). */
  poolSize: (filters: FilterState) => number;
  generate: (filters: FilterState, count: number, used: string[], seed: number) => { results: GeneratorResult[]; used: string[] };
  resolve: (key: string, filters: FilterState) => GeneratorResult | null;
  /** Bigger cards with images (animals) vs compact name rows. */
  layout?: "cards" | "list" | "tiles" | "words";
  /** Optional extra action rendered next to Copy, e.g. a link to a related tool. */
  footer?: React.ReactNode;
  /** Optional per-item action buttons rendered under each list result. */
  renderItemActions?: (result: GeneratorResult) => React.ReactNode;
  lockable?: boolean;
  /** Also send the shared tool_use event when results are generated. */
  trackToolUse?: boolean;
  /** Fires {pageId}_use on every draw and {pageId}_share on copy-link, and enables history, keyboard and QuickSet presets. */
  pageId?: string;
  /** Quick buttons above the filters; also reachable from QuickSet buttons in the page copy (tool "letters"). */
  presets?: { id: string; label: string; filters: FilterState; count: number }[];
  /** Optional listener notified whenever generated or reset results change (used by toy share-card wrappers). */
  onResultsChange?: (results: GeneratorResult[]) => void;
}

function readUrlState(search: string, filters: FilterGroup[], counts: number[], defaultCount: number) {
  const params = new URLSearchParams(search);
  const state: FilterState = {};
  for (const g of filters) {
    const allowed = new Set(g.options.map((o) => o.value));
    const raw = (params.get(g.id) ?? "").split(",").filter((v) => allowed.has(v));
    state[g.id] = g.multi ? raw : raw.slice(0, 1);
  }
  const n = Number(params.get("n"));
  const count = counts.includes(n) ? n : defaultCount;
  const keys = decodeShareKeys(params.get("r") ?? "");
  return { state, count, keys };
}

const readSearch = () => window.location.search;
const emptySearch = () => "";
function subscribeSearch(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

export default function GeneratorUI(props: GeneratorUIProps) {
  const { toolType, locale, strings, filters, counts, defaultCount, poolSize, generate, resolve, layout = "list", trackToolUse = false, pageId, presets, lockable, renderItemActions, onResultsChange } = props;
  const search = useSyncExternalStore(subscribeSearch, readSearch, emptySearch);
  const restored = useMemo(() => readUrlState(search, filters, counts, defaultCount), [search, filters, counts, defaultCount]);
  const shared = useMemo(() => restored.keys.map((key) => resolve(key, restored.state)).filter((r): r is GeneratorResult => !!r), [restored, resolve]);
  const [stateDraft, setState] = useState<FilterState>();
  const [countDraft, setCount] = useState<number>();
  const [resultDraft, setResults] = useState<GeneratorResult[]>();
  const [usedDraft, setUsed] = useState<string[]>();
  const [lockedKeys, setLockedKeys] = useState<string[]>([]);
  const [flash, setFlash] = useState<"" | "copy" | "share">("");
  const [history, setHistory] = useState<string[]>([]);
  const state = stateDraft ?? restored.state;
  const count = countDraft ?? restored.count;
  const results = resultDraft ?? shared;
  const used = useMemo(() => usedDraft ?? shared.map(({ key }) => key), [usedDraft, shared]);
  const locked = useMemo(() => results.filter(({ key }) => lockedKeys.includes(key)), [results, lockedKeys]);

  const size = useMemo(() => poolSize(state), [poolSize, state]);

  const writeUrl = useCallback(
    (nextState: FilterState, nextCount: number, nextResults: GeneratorResult[]) => {
      const params = new URLSearchParams();
      for (const g of filters) if (nextState[g.id]?.length) params.set(g.id, nextState[g.id].join(","));
      if (nextCount !== defaultCount) params.set("n", String(nextCount));
      if (nextResults.length) params.set("r", encodeShareKeys(nextResults.map((r) => r.key)));
      const qs = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    },
    [filters, defaultCount],
  );

  const runWith = useCallback((st: FilterState, n: number, prevUsed: string[], source: string) => {
    if (poolSize(st) === 0) return;
    track("generate_start", { tool_type: toolType, requested_count: n, locale });
    const out = generate(st, n, lockedKeys.length ? [...prevUsed, ...lockedKeys] : prevUsed, newSeed());
    const nextResults = lockable ? mergeLockedResults(locked, out.results, n) : out.results;
    setResults(nextResults);
    setUsed(out.used);
    writeUrl(st, n, nextResults);
    onResultsChange?.(nextResults);
    track("generate_success", { tool_type: toolType, result_count: nextResults.length, result_source: "editorial_pool", locale });
    if (trackToolUse) track("tool_use", { tool_type: toolType, action: "generate", locale });
    if (pageId) {
      track(`${pageId}_use`, { tool_type: toolType, result_count: nextResults.length, content_source: source, locale });
      setHistory((h) => [out.results.map((r) => r.title).join(" "), ...h].slice(0, 12));
    }
  }, [poolSize, toolType, locale, generate, writeUrl, onResultsChange, trackToolUse, pageId, locked, lockedKeys, lockable]);
  const run = useCallback(() => runWith(state, count, used, "button"), [runWith, state, count, used]);

  const applyPreset = useCallback((id: string, source: string) => {
    const p = presets?.find((x) => x.id === id);
    if (!p) return;
    const st = Object.fromEntries(filters.map((g) => [g.id, p.filters[g.id] ?? []]));
    setState(st); setCount(p.count); setUsed([]);
    runWith(st, p.count, [], `${source}_${id}`);
  }, [presets, filters, runWith]);
  usePreset("letters", (id) => applyPreset(id, "section"));

  // Space or Enter draws again when focus is not in a field.
  const keyRef = useRef<() => void>(() => {});
  useEffect(() => { keyRef.current = () => runWith(state, count, used, "keyboard"); });
  useEffect(() => {
    if (!pageId) return;
    const on = (e: KeyboardEvent) => {
      if ((e.key === " " || e.key === "Enter") && !typingTarget(e.target) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); keyRef.current(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [pageId]);

  const toggle = useCallback(
    (group: FilterGroup, value: string) => {
      const current = state[group.id] ?? [];
      const nextValues = value === ""
        ? []
        : group.multi
          ? current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
          : [value];
      const next = { ...state, [group.id]: nextValues };
      setState(next);
      writeUrl(next, count, locked);
      setUsed([]);
      setResults(locked);
      onResultsChange?.(locked);
      track("filter_select", { tool_type: toolType, filter_name: group.id, filter_value: value || "all", locale });
    },
    [state, count, writeUrl, toolType, locale, locked, onResultsChange],
  );

  // Letters and words are copied bare, one per line, ready to paste into a game.
  const resultText = results
    .map((r) => (layout === "tiles" || layout === "words" ? r.title : [r.title, r.subtitle, r.detail].filter(Boolean).join(" — ")))
    .join("\n");

  const doCopy = async (what: "copy" | "share") => {
    const ok = await copyText(what === "copy" ? resultText : window.location.href);
    if (!ok) return;
    setFlash(what);
    setTimeout(() => setFlash(""), 1500);
    track(what === "copy" ? "copy_result" : "share_click", { tool_type: toolType, locale });
    if (what === "share" && pageId) track(`${pageId}_share`, { tool_type: toolType, share_method: "link", locale });
  };

  // Keep a deterministic preview for SSR/no-JS readers: the first results of seed 1.
  const preview = useMemo(() => {
    const empty = Object.fromEntries(filters.map((g) => [g.id, [] as string[]]));
    return generate(empty, Math.min(defaultCount, 3), [], 1).results;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chip = (active: boolean) =>
    `text-sm px-3.5 py-1.5 rounded-lg border transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
        : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
    }`;

  const previewFirst = locale === "en" && (toolType === "last_name_generator" || toolType === "random_country_generator");
  const shown = results.length ? results : [];

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8 flex flex-col">
        {/* Primary action stays first so Generate / Generate again is always above the fold and clear of bottom adhesion bars on mobile & desktop. */}
        <div className="order-1">
          <div className="flex flex-wrap items-center justify-center gap-3 flex-row">
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              {strings.howMany}
              <select
                value={count}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setCount(next);
                  writeUrl(state, next, results);
                }}
                className="bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1.5 text-[var(--text-primary)]"
              >
                {counts.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <button type="button" onClick={run} disabled={size === 0} className="btn-generate disabled:opacity-40">
              <span aria-hidden="true">🎲</span> {results.length ? strings.again : strings.generate}
            </button>
          </div>
          <p className="text-xs text-[var(--text-muted)] text-center mt-2.5">
            {size === 0 ? strings.noMatch : strings.poolSize(size)}
          </p>
        </div>

        <div aria-live="polite" className={shown.length > 0 || previewFirst ? "order-2 mt-5" : "order-4 mt-5"} data-generator-results>
          {shown.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
              <p className="text-[var(--text-muted)] text-sm mb-3">{strings.empty}</p>
              {preview.length > 0 && (
                <ul className="text-left max-w-md mx-auto space-y-2 opacity-70">
                  {preview.map((r) => (
                    <li key={r.key} className="text-sm text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">{previewFirst && r.emoji ? r.emoji + " " : ""}{r.title}</strong>
                      {r.subtitle ? ` · ${r.subtitle}` : ""}
                      {previewFirst && toolType === "last_name_generator" && r.detail ? ` — ${r.detail}` : ""}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : layout === "words" ? (
            <ul className="flex flex-wrap justify-center gap-3">
              {shown.map((r) => (
                <li key={r.key} className="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-center">
                  <span className="block text-2xl sm:text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>{r.title}</span>
                  {r.subtitle && <span className="block text-[11px] text-[var(--text-muted)] mt-0.5">{r.subtitle}</span>}
                </li>
              ))}
            </ul>
          ) : layout === "tiles" ? (
            <ul className="flex flex-wrap justify-center gap-3">
              {shown.map((r) => (
                <li key={r.key} className={`${shown.length === 1 ? "w-44 h-52 sm:w-52 sm:h-60" : "w-24 h-28 sm:w-28 sm:h-32"} rounded-2xl border border-white/10 bg-white/[0.03] flex flex-col items-center justify-center`}>
                  <span className={`${shown.length === 1 ? "text-8xl sm:text-9xl" : "text-5xl sm:text-6xl"} font-extrabold gradient-text`} style={{ fontFamily: "var(--font-display)" }}>{r.title}</span>
                  {r.subtitle && <span className="text-[11px] text-[var(--text-muted)] mt-1">{r.subtitle}</span>}
                </li>
              ))}
            </ul>
          ) : layout === "cards" ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {shown.map((r) => (
                <li key={r.key} className="rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden flex flex-col">
                  {r.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image} alt={r.title} width={512} height={512} loading="lazy" className="w-full aspect-square object-cover bg-[#f3efe6]" />
                  ) : (
                    <div className="w-full aspect-[2/1] flex items-center justify-center text-6xl bg-white/[0.03]" aria-hidden="true">
                      {r.emoji ?? "🐾"}
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>{r.title}</p>
                    {r.subtitle && <p className="text-xs text-[var(--neon-cyan)] mt-0.5">{r.subtitle}</p>}
                    {r.detail && <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">{r.detail}</p>}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02]">
              {shown.map((r) => (
                <li key={r.key} className="px-4 sm:px-5 py-3">
                  <p className="text-lg font-semibold text-[var(--text-primary)]" style={{ fontFamily: "var(--font-display)" }}>
                    {r.emoji ? <span aria-hidden="true">{r.emoji} </span> : null}
                    {r.title}
                    {r.subtitle && <span className="text-xs font-normal text-[var(--neon-cyan)] ml-2 align-middle">{r.subtitle}</span>}
                  </p>
                  {r.detail && <p className="text-sm text-[var(--text-secondary)] mt-0.5 whitespace-pre-line">{r.detail}</p>}
                  {renderItemActions && <div className="mt-2 flex flex-wrap items-center gap-2">{renderItemActions(r)}</div>}
                  {lockable && <button type="button" className="mt-2 rounded-lg border border-white/15 px-3 py-1 text-xs"
                    aria-pressed={lockedKeys.includes(r.key)}
                    onClick={() => setLockedKeys(lockedKeys.includes(r.key) ? lockedKeys.filter((key) => key !== r.key) : [...lockedKeys, r.key])}>
                    {lockedKeys.includes(r.key) ? "Unlock" : "Lock"}
                  </button>}
                </li>
              ))}
            </ul>
          )}

          {pageId && <p className="text-xs text-center text-[var(--text-muted)] mt-3">Press Space or Enter to draw again.</p>}
          {history.length > 1 && <p className="text-sm text-[var(--text-secondary)] mt-3 text-center"><span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">History: </span>{history.slice(1, 9).join(" · ")}</p>}

          {shown.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
              <button type="button" onClick={() => doCopy("copy")} className="px-5 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors">
                {flash === "copy" ? strings.copied : strings.copy}
              </button>
              <button type="button" onClick={() => doCopy("share")} className="px-5 py-2.5 rounded-xl text-sm border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors">
                {flash === "share" ? strings.shared : strings.share}
              </button>
              {props.footer}
            </div>
          )}
        </div>

        {(Boolean(presets?.length) || filters.length > 0) && (
          <div className="order-3 mt-5 pt-5 border-t border-white/5">
            {presets && presets.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="Quick picks">
                {presets.map((p) => (
                  <button key={p.id} type="button" onClick={() => applyPreset(p.id, "chip")} className={chip(false)}>{p.label}</button>
                ))}
              </div>
            )}
            {filters.map((group) => (
              <div key={group.id} className="mb-4 last:mb-0">
                <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{group.label}</p>
                <div className="flex flex-wrap gap-2">
                  {group.multi && (
                    <button type="button" onClick={() => toggle(group, "")} className={chip((state[group.id] ?? []).length === 0)}>
                      {strings.all}
                    </button>
                  )}
                  {group.options.map((o) => {
                    const active = group.multi
                      ? (state[group.id] ?? []).includes(o.value)
                      : (state[group.id]?.[0] ?? group.options[0].value) === o.value;
                    return (
                      <button key={o.value} type="button" onClick={() => toggle(group, o.value)} className={chip(active)} aria-pressed={active}>
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
