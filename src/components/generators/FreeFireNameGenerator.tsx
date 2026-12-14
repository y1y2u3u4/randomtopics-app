"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/clipboard";
import {
  FF_STYLES,
  STYLE_IDEAS,
  formatFreeFireFavoritesCopyText,
  freeFireNames,
  graphemeCount,
  type FreeFireStyle,
} from "@/lib/generators/freeFireNames";
import { MAX_SOCIAL_FONT_LENGTH } from "@/lib/generators/socialFonts";
import { track } from "@/lib/track";

type Props = { locale: "en" | "es" };

const STORAGE_KEY = "rt_free_fire_favorites_v1";
const STORAGE_CHANGE_EVENT = "rt:free-fire-favorites-change";

function subscribeFavorites(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(STORAGE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(STORAGE_CHANGE_EVENT, callback);
  };
}

function getFavoritesSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerFavoritesSnapshot(): string {
  return "[]";
}

function writeFavorites(next: string[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORAGE_CHANGE_EVENT));
  } catch {
    // Ignore storage restrictions
  }
}

function parseFavorites(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0);
  } catch {
    return [];
  }
}

const SPANISH_STYLE_LABELS: Record<FreeFireStyle, string> = {
  Pro: "Pro",
  Clan: "Clan",
  Girl: "Chica",
  Boy: "Chico",
  Sweaty: "Tryhard",
  Royal: "Real",
  Dark: "Oscuro",
  Cute: "Tierno",
  Anime: "Anime",
  Esports: "Competitivo",
  Clean: "Simple",
};

function CopyButton({
  text,
  locale,
  source = "list",
}: Props & { text: string; source?: string }) {
  const es = locale === "es";
  const [feedback, setFeedback] = useState("");
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(""), 1800);
    return () => clearTimeout(timer);
  }, [feedback]);
  async function copy() {
    const ok = await copyText(text);
    setFeedback(ok ? (es ? "Copiado" : "Copied") : (es ? "Copia a mano" : "Copy manually"));
    if (ok) {
      track("copy_result", {
        tool_type: "free_fire_name_generator",
        locale,
        source,
      });
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="min-h-10 min-w-16 shrink-0 cursor-pointer rounded-lg bg-cyan-300/10 px-3 text-sm font-bold text-cyan-200 hover:bg-cyan-300/20"
    >
      {feedback || (es ? "Copiar" : "Copy")}
    </button>
  );
}

const SYMBOL_ROWS = [
  { symbol: "꧁༒", en: "Left pro frame", es: "Marco pro izquierdo" },
  { symbol: "༒꧂", en: "Right pro frame", es: "Marco pro derecho" },
  { symbol: "꧁", en: "Left wing border", es: "Ala izquierda" },
  { symbol: "꧂", en: "Right wing border", es: "Ala derecha" },
  { symbol: "亗", en: "Crown / boss badge", es: "Corona / jefe" },
  { symbol: "么", en: "Clan divider", es: "Separador de clan" },
  { symbol: "★", en: "Star accent", es: "Estrella" },
  { symbol: "×͜×", en: "Sweaty face mark", es: "Marca tryhard" },
  { symbol: "ツ", en: "Smiley suffix", es: "Sonrisa japonesa" },
  { symbol: "彡", en: "Speed slash", es: "Rayas rápidas" },
  { symbol: "⚡", en: "Lightning bolt", es: "Rayo" },
  { symbol: "♡", en: "Heart accent", es: "Corazón" },
];

export function FreeFireSymbols({ locale }: Props) {
  const es = locale === "es";
  return (
    <table className="w-full text-left [&_tr]:border-b [&_tr]:border-white/10 [&_td]:py-1.5">
      <thead>
        <tr>
          <th>{es ? "Símbolo" : "Symbol"}</th>
          <th>{es ? "Uso" : "Best for"}</th>
          <th className="text-right">{es ? "Acción" : "Action"}</th>
        </tr>
      </thead>
      <tbody>
        {SYMBOL_ROWS.map((row) => (
          <tr key={row.symbol}>
            <td className="select-all text-xl">{row.symbol}</td>
            <td className="text-sm text-[var(--text-muted)]">{es ? row.es : row.en}</td>
            <td className="text-right">
              <CopyButton text={row.symbol} locale={locale} source="symbol_table" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function FreeFireNameGenerator({ locale }: Props) {
  const es = locale === "es";
  const [input, setInput] = useState("Shadow");
  const [vibe, setVibe] = useState<FreeFireStyle>("Pro");
  const [shuffle, setShuffle] = useState(0);
  const [selected, setSelected] = useState(0);
  const [copiedAllSaved, setCopiedAllSaved] = useState(false);

  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getServerFavoritesSnapshot,
  );
  const favorites = useMemo(() => parseFavorites(rawFavorites), [rawFavorites]);
  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const names = useMemo(() => freeFireNames(input, vibe, shuffle), [input, vibe, shuffle]);
  const preview = names[selected] ?? names[0];
  const label = es ? "Tu nombre" : "Your name";

  useEffect(() => {
    if (!copiedAllSaved) return;
    const timer = setTimeout(() => setCopiedAllSaved(false), 1800);
    return () => clearTimeout(timer);
  }, [copiedAllSaved]);

  const update = useCallback((value: string) => {
    setInput(value);
    setSelected(0);
  }, []);

  const suggest = useCallback(() => {
    const pool = STYLE_IDEAS[vibe][locale];
    const options = pool.filter((word) => word.toLowerCase() !== input.trim().toLowerCase());
    const next = options[Math.floor(Math.random() * options.length)] ?? pool[0];
    setInput(next);
    setShuffle((prev) => prev + 1);
    setSelected(0);
    track("generate_success", {
      tool_type: "free_fire_name_generator",
      locale,
      style: vibe,
      action: "random_idea",
    });
  }, [vibe, locale, input]);

  const handleStyleChange = useCallback(
    (nextStyle: FreeFireStyle) => {
      setVibe(nextStyle);
      setSelected(0);
      track("generate_success", {
        tool_type: "free_fire_name_generator",
        locale,
        style: nextStyle,
        action: "style_filter",
      });
    },
    [locale],
  );

  const handleShuffle = useCallback(() => {
    setShuffle((prev) => prev + 1);
    setSelected(0);
    track("generate_success", {
      tool_type: "free_fire_name_generator",
      locale,
      style: vibe,
      action: "shuffle",
    });
  }, [locale, vibe]);

  const toggleFavorite = useCallback(
    (name: string) => {
      const next = favoriteSet.has(name)
        ? favorites.filter((item) => item !== name)
        : [name, ...favorites].slice(0, 50);
      writeFavorites(next);
    },
    [favorites, favoriteSet],
  );

  const copyAllSaved = useCallback(async () => {
    if (favorites.length === 0) return;
    const ok = await copyText(formatFreeFireFavoritesCopyText(favorites));
    if (ok) {
      setCopiedAllSaved(true);
      track("copy_result", {
        tool_type: "free_fire_name_generator",
        locale,
        source: "favorites_all",
        count: favorites.length,
      });
    }
  }, [favorites, locale]);

  const clearSaved = useCallback(() => {
    writeFavorites([]);
  }, []);

  return (
    <section aria-label={es ? "Estilos de nombre" : "Name styles"} className="mx-auto max-w-4xl space-y-3 px-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
        <label htmlFor="ff-name">{label}</label>
        <button
          type="button"
          onClick={suggest}
          data-ff-random-btn="true"
          className="cursor-pointer rounded-lg border border-cyan-300/35 bg-cyan-300/10 px-3 py-1.5 text-cyan-200 transition-colors hover:bg-cyan-300/20"
        >
          🎲 {es ? "Generar nombre al azar" : "Random FF name"}
        </button>
      </div>
      <div className="relative">
        <input
          id="ff-name"
          value={input}
          maxLength={MAX_SOCIAL_FONT_LENGTH}
          placeholder={es ? "Escribe tu apodo (ej. Sombra, Lobo...)" : "Type your nickname (e.g. Shadow, Viper...)"}
          onChange={(event) => update(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border border-white/20 bg-white/5 py-3 pl-4 pr-20 text-base font-semibold focus:outline-cyan-300"
        />
        <span className="absolute top-3 right-4 font-mono text-slate-300">{graphemeCount(input.trim())}/12</span>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={es ? "Filtrar por estilo" : "Filter by style"}>
        {FF_STYLES.map((item) => (
          <button
            key={item}
            type="button"
            data-ff-style={item}
            aria-pressed={item === vibe}
            onClick={() => handleStyleChange(item)}
            className="min-h-9 grow cursor-pointer rounded-full border border-white/15 px-3 text-sm font-semibold transition-colors hover:border-cyan-300 aria-pressed:border-cyan-300 aria-pressed:bg-cyan-300 aria-pressed:text-slate-950"
          >
            {es ? SPANISH_STYLE_LABELS[item] : item}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 overflow-hidden rounded-xl border-l-4 border-amber-300 bg-linear-to-r from-indigo-950 via-violet-900/60 to-amber-400/15 p-4 shadow-lg sm:flex-nowrap sm:gap-4 sm:px-6">
        <div
          aria-hidden="true"
          className="grid size-10 shrink-0 rotate-45 place-items-center rounded-md border-2 border-amber-300 bg-amber-400/15 shadow-[0_0_18px_#fbbf2444]"
        >
          <span className="-rotate-45 text-2xl text-amber-300">★</span>
        </div>
        <div className="min-w-0 flex-1 pl-1">
          <p className="text-[10px] font-bold tracking-widest text-amber-200 uppercase">
            {es ? "Vista previa en la sala" : "Lobby preview"}
          </p>
          <p aria-live="polite" className="text-xl font-bold wrap-anywhere text-white sm:text-3xl">
            {preview || label}
          </p>
        </div>
        {preview && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-amber-100">{graphemeCount(preview)}/12</span>
            <button
              type="button"
              onClick={() => toggleFavorite(preview)}
              aria-pressed={favoriteSet.has(preview)}
              className={`min-h-9 cursor-pointer rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                favoriteSet.has(preview)
                  ? "border-amber-300 bg-amber-300/20 text-amber-200"
                  : "border-white/20 bg-white/5 text-slate-200 hover:border-amber-300/60"
              }`}
            >
              {favoriteSet.has(preview)
                ? (es ? "★ Guardado" : "★ Saved")
                : (es ? "☆ Guardar" : "☆ Save")}
            </button>
          </div>
        )}
        <div aria-hidden="true" className="hidden h-10 w-3 -skew-x-20 border-x-4 border-amber-300 sm:block" />
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <p className="text-slate-300">
          {es ? "Toca un nombre para verlo en la sala" : "Tap a name to preview it"}
        </p>
        <button
          type="button"
          disabled={!preview}
          onClick={handleShuffle}
          data-ff-shuffle-btn="true"
          className="min-h-10 cursor-pointer rounded-lg border border-white/20 px-3 font-semibold whitespace-nowrap hover:border-cyan-300 disabled:opacity-40"
        >
          ↻ {es ? "Mezclar" : "Shuffle"}
        </button>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2 sm:gap-3" data-ff-results="true">
        {names.map((name, index) => {
          const count = graphemeCount(name);
          const fits = count <= 12;
          const isSaved = favoriteSet.has(name);
          return (
            <li
              key={name}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                name === preview ? "border-cyan-300/70 bg-cyan-300/5" : "border-white/10 bg-white/4"
              }`}
            >
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={name === preview}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                <bdi className="block select-all text-lg wrap-anywhere">{name}</bdi>
                <span className="mr-2 font-mono text-xs text-slate-300">{count}/12</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-xs ${
                    fits ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"
                  }`}
                >
                  {fits ? (es ? "Hasta 12" : "Fits 12") : (es ? "Más de 12" : "Over 12")}
                </span>
              </button>
              <button
                type="button"
                data-ff-save-btn="true"
                onClick={() => toggleFavorite(name)}
                aria-pressed={isSaved}
                aria-label={isSaved ? (es ? `Quitar ${name} de favoritos` : `Remove ${name} from saved`) : (es ? `Guardar ${name} en favoritos` : `Save ${name} to favorites`)}
                className={`min-h-10 min-w-10 shrink-0 cursor-pointer rounded-lg border px-2 text-sm font-bold transition-colors ${
                  isSaved
                    ? "border-amber-300/60 bg-amber-300/15 text-amber-200"
                    : "border-white/15 bg-white/5 text-slate-300 hover:border-amber-300/50 hover:text-amber-200"
                }`}
              >
                {isSaved ? "★" : "☆"}
              </button>
              <CopyButton text={name} locale={locale} />
            </li>
          );
        })}
      </ul>

      <div
        data-ff-favorites="true"
        className="rounded-xl border border-white/12 bg-white/[0.03] p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              ★ {es ? "Favoritos guardados" : "Saved favorites"}
            </h2>
            <span className="rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-xs font-bold text-amber-200">
              {favorites.length}
            </span>
          </div>
          {favorites.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyAllSaved}
                className="min-h-8 cursor-pointer rounded-lg border border-cyan-300/35 bg-cyan-300/10 px-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-300/20"
              >
                {copiedAllSaved
                  ? (es ? "Lista copiada" : "Copied list")
                  : (es ? "Copiar favoritos" : "Copy all saved")}
              </button>
              <button
                type="button"
                onClick={clearSaved}
                className="min-h-8 cursor-pointer rounded-lg border border-white/15 px-2.5 text-xs font-semibold text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
              >
                {es ? "Limpiar" : "Clear"}
              </button>
            </div>
          )}
        </div>
        {favorites.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            {es
              ? "Toca ☆ en cualquier apodo para guardarlo en tu lista local y comparar tus favoritos antes de cambiar tu nombre."
              : "Tap ☆ on any styled nickname to pin it to your local shortlist and compare picks before spending a name-change card."}
          </p>
        ) : (
          <ul className="grid gap-2 sm:grid-cols-2">
            {favorites.map((savedName) => (
              <li
                key={savedName}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/25 bg-amber-400/5 px-3 py-2"
              >
                <span className="min-w-0 flex-1 truncate text-base font-semibold text-white">
                  {savedName}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <CopyButton text={savedName} locale={locale} source="favorite_item" />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(savedName)}
                    aria-label={es ? `Eliminar ${savedName}` : `Remove ${savedName}`}
                    className="min-h-10 min-w-9 cursor-pointer rounded-lg border border-white/15 px-2 text-xs text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
                  >
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="text-sm text-slate-300">
        {es
          ? "Los nombres de Free Fire suelen tener un límite de 12 caracteres. Compruébalo en el juego antes de pagar por el cambio de nombre."
          : "Free Fire nicknames are commonly limited to 12 characters — check in-game before paying for a name change."}
      </p>
    </section>
  );
}
