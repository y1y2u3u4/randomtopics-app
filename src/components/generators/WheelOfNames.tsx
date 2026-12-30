"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import SpinWheel from "./SpinWheel";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { parseNames } from "@/lib/randomGenerators";
import { secureInt, weightedIndex } from "@/lib/generators/secure";
import { buildWheelShareParams, effectiveWeight, parseWheelShareParams, resolveImportedWeights } from "@/lib/wheelWeights";
import { launchToyConfetti } from "@/lib/toy/confetti";
import { playToyClick, playToyTick, playToyWin } from "@/lib/toy/sfx";
import { exportToyCardBlob, renderRuletaLetrasCardBlob, renderWheelWinnerCardBlob } from "@/lib/toy/shareCard";
import ToySoundToggle from "@/components/toy/ToySoundToggle";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  EMPTY_ATTENDANCE,
  getAttendanceSummary,
  markPickedStudent,
  restoreFullClass,
  toggleAbsentStudent,
  type ClassAttendanceState,
  type ClassRosterEntry,
} from "@/lib/wheelAttendance";

const SAMPLE = "Alex\nBlake\nCasey\nDana\nEllis\nFinn\nGray\nHarper";
const SAMPLE_ES = "Ana\nLuis\nCarmen\nDiego\nElena\nMateo\nLucía\nHugo";
const MAX = 200;
const SAVED_KEY = "rt_picker_lists_v1";
const SAVED_KEY_ES = "rt_picker_lists_es_v1";
const LAST_KEY = "rt_picker_last_v1";
const LAST_KEY_ES = "rt_picker_last_es_v1";
const MAX_SAVED = 20;
type Saved = { name: string; text: string; weights?: Record<string, number> };
type WheelLocale = "en" | "es";
const QUICK: { label: string; text: string }[] = [
  { label: "Yes / No", text: "Yes\nNo" },
  { label: "Dinner", text: "Pizza\nTacos\nSushi\nBurgers\nPasta\nCurry\nSalad\nStir fry" },
  { label: "Truth or dare", text: "Truth\nDare" },
  { label: "1 to 10", text: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10" },
  { label: "Who goes first", text: "Player 1\nPlayer 2\nPlayer 3\nPlayer 4" },
];
const RANDOM_WHEEL_PRESETS: { id: string; emoji: string; label: string; text: string }[] = [
  { id: "yes-no", emoji: "⚖️", label: "Yes / No", text: "Yes\nNo" },
  { id: "dinner", emoji: "🍜", label: "Dinner", text: "Pizza\nTacos\nSushi\nBurgers\nPasta\nCurry\nRamen\nSalad" },
  { id: "movie", emoji: "🎬", label: "Movie", text: "Comedy\nSci-Fi\nThriller\nAction\nDrama\nAnimation\nHorror\nDocumentary" },
  { id: "classroom", emoji: "🏫", label: "Classroom", text: "Team Alpha\nTeam Bravo\nTeam Charlie\nTeam Delta\nTeam Echo\nTeam Foxtrot\nBonus Question\nWildcard" },
  { id: "1-12", emoji: "🔢", label: "1 to 12", text: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12" },
];
const QUICK_ES: { label: string; text: string }[] = [
  { label: "Sí / No", text: "Sí\nNo" },
  { label: "Cena", text: "Pizza\nTacos\nSushi\nHamburguesa\nPasta\nCurry\nEnsalada\nSalteado" },
  { label: "Verdad o reto", text: "Verdad\nReto" },
  { label: "Del 1 al 10", text: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10" },
  { label: "Quién empieza", text: "Jugador 1\nJugador 2\nJugador 3\nJugador 4" },
];

const WHEEL_UI = {
  en: {
    aria: (n: number) => `Wheel with ${n} names`,
    needTwo: "Add at least two names to spin the wheel",
    spinning: "Spinning…",
    winner: "Winner",
    pressSpin: "Press Spin to pick a name",
    spinAgain: "Spin again",
    spin: "Spin the wheel",
    namesExtended: "Names or choices on the wheel (",
    names: "Names on the wheel (",
    placeholder: "One name per line\n(or separate with commas)",
    shuffle: "Shuffle",
    sort: "Sort A–Z",
    reset: "Reset",
    clear: "Clear",
    linkCopied: "Link copied ✓",
    copyLink: "Copy link to this wheel",
    saveCard: "Save winner card",
    cardSaved: "1080×1350 card saved ✓",
    cardCopiedSaved: "Card copied & saved ✓",
    cardBusy: "Rendering…",
    savedLists: "Saved lists (kept in this browser)",
    nameThis: "Name this list",
    listName: "List name",
    saved: "Saved ✓",
    save: "Save list",
    delete: (name: string) => `Delete ${name}`,
    quick: "Quick lists",
    import: "Import CSV or TXT",
    importHint: "First column = name, optional second column = weight. Read in your browser, never uploaded.",
    tooBig: "That file is too large (1 MB max).",
    tooFew: "Found fewer than two names in that file.",
    imported: (n: number, file: string) => `Imported ${n} entries from ${file}.`,
    weights: "Give entries different odds (weights)",
    entryWeights: "Entry weights",
    weightFor: (n: string) => `Weight for ${n}`,
    shortcut: "Shortcut: press Ctrl+Enter (Cmd+Enter on Mac) to spin.",
    remove: "Remove the winner after each spin",
    history: (n: number) => `Spin history · ${n} ${n === 1 ? "spin" : "spins"}`,
    clearHistory: "Clear history",
    latest: "Latest first:",
    past: "Past winners: ",
    privacyExtended: "Your lists never leave your browser.",
    privacy: "Your names never leave your browser.",
    fair: " The winner is chosen with your device's secure random generator before the wheel starts turning, so every name has the same chance.",
    defaultList: (n: number) => `List ${n}`,
    skipAbsentTitle: "Skip absent students for this class",
    skipAbsentHint: "Tap a student to skip them today. Your saved roster order and weights stay intact.",
    restoreFullClass: "Restore full class",
    absentTag: "Absent",
    pickedTag: "Picked",
    allAbsentTitle: "All students are marked absent",
    allAbsentHint: "Restore the full class or unmark someone to spin the wheel.",
    allPickedTitle: "Everyone present has been picked",
    allPickedHint: "Restore the full class to start another round with the original order and weights.",
    attendanceStatus: (active: number, absent: number, picked: number) =>
      `${active} in${absent > 0 ? ` · ${absent} absent` : ""}${picked > 0 ? ` · ${picked} picked` : ""}`,
  },
  es: {
    aria: (n: number) => `Ruleta con ${n} opciones`,
    needTwo: "Añade al menos dos nombres para girar la ruleta",
    spinning: "Girando…",
    winner: "Ganador",
    pressSpin: "Pulsa Girar para elegir un nombre",
    spinAgain: "Girar otra vez",
    spin: "Girar la ruleta",
    namesExtended: "Nombres u opciones en la ruleta (",
    names: "Nombres en la ruleta (",
    placeholder: "Un nombre por línea\n(o sepáralos con comas)",
    shuffle: "Mezclar",
    sort: "Ordenar A–Z",
    reset: "Restablecer",
    clear: "Vaciar",
    linkCopied: "Enlace copiado ✓",
    copyLink: "Copiar enlace de esta ruleta",
    saveCard: "Guardar tarjeta PNG",
    cardSaved: "Tarjeta 1080×1350 guardada ✓",
    cardCopiedSaved: "Tarjeta copiada y guardada ✓",
    cardBusy: "Creando…",
    savedLists: "Listas guardadas (se quedan en este navegador)",
    nameThis: "Ponle nombre a la lista",
    listName: "Nombre de la lista",
    saved: "Guardada ✓",
    save: "Guardar lista",
    delete: (name: string) => `Eliminar ${name}`,
    quick: "Listas rápidas",
    import: "Importar CSV o TXT",
    importHint: "La primera columna es el nombre y la segunda, opcional, el peso. Se lee en tu navegador y no se sube.",
    tooBig: "Ese archivo es demasiado grande (máximo 1 MB).",
    tooFew: "En ese archivo hay menos de dos nombres.",
    imported: (n: number, file: string) => `Se importaron ${n} entradas de ${file}.`,
    weights: "Dar distinta probabilidad a cada opción (pesos)",
    entryWeights: "Pesos de las opciones",
    weightFor: (n: string) => `Peso de ${n}`,
    shortcut: "Atajo: pulsa Ctrl+Enter (Cmd+Enter en Mac) para girar.",
    remove: "Quitar al ganador después de cada giro",
    history: (n: number) => `Historial · ${n} ${n === 1 ? "giro" : "giros"}`,
    clearHistory: "Borrar historial",
    latest: "Lo más reciente primero:",
    past: "Ganadores anteriores: ",
    privacyExtended: "Tus listas no salen de tu navegador.",
    privacy: "Tus nombres no salen de tu navegador.",
    fair: " El ganador se elige con el generador aleatorio seguro de tu dispositivo antes de que la ruleta empiece a girar, así que cada nombre tiene la misma probabilidad.",
    defaultList: (n: number) => `Lista ${n}`,
    skipAbsentTitle: "Omitir estudiantes ausentes en esta clase",
    skipAbsentHint: "Toca un nombre para omitirlo hoy. El orden y los pesos originales se conservan.",
    restoreFullClass: "Restaurar clase completa",
    absentTag: "Ausente",
    pickedTag: "Elegido",
    allAbsentTitle: "Todos los estudiantes están marcados como ausentes",
    allAbsentHint: "Restaura la clase completa o desmarca a alguien para girar la ruleta.",
    allPickedTitle: "Todos los presentes ya fueron elegidos",
    allPickedHint: "Restaura la clase completa para empezar otra ronda con el orden y los pesos originales.",
    attendanceStatus: (active: number, absent: number, picked: number) =>
      `${active} activos${absent > 0 ? ` · ${absent} ausentes` : ""}${picked > 0 ? ` · ${picked} elegidos` : ""}`,
  },
} as const;

export type WheelOfNamesOptions = {
  /** Event prefix: fires {pageId}_use on every spin and {pageId}_share on share. */
  pageId: string;
  /** Adds import (CSV/TXT), per-entry weights, spin counts and Ctrl+Enter to spin. */
  pro?: boolean;
  /** Preloaded entries for a template page. Skips the "last list" restore and save. */
  preset?: string;
  /** Start with "remove the winner after each spin" ticked (raffles, roll calls). */
  removeDefault?: boolean;
  /** Spanish chrome and sample names. English is the default. */
  locale?: WheelLocale;
  /** Replaces the quick-list buttons. Omit to use the locale defaults. */
  quick?: { label: string; text: string }[];
  /** Enables pre-class "Skip for this class (Absent)" and "Restore full class" controls. */
  classroomAttendance?: boolean;
  /** Replaces the idle "Press Spin to pick a name" line (e.g. question or letter wheels). */
  hint?: string;
};

export default function WheelOfNames({ extended }: { extended?: WheelOfNamesOptions } = {}) {
  const locale: WheelLocale = extended?.locale === "es" ? "es" : "en";
  const letterWheel = extended?.pageId === "ruleta_de_letras";
  const isRandomWheel = extended?.pageId === "random_wheel";
  const baseUi = letterWheel
    ? { ...WHEEL_UI.es, pressSpin: "Pulsa Girar para elegir una letra", namesExtended: "Letras en la ruleta (", placeholder: "Una letra por línea" }
    : WHEEL_UI[locale];
  const ui = extended?.hint ? { ...baseUi, pressSpin: extended.hint } : baseUi;
  const starter = extended?.preset ?? (locale === "es" ? SAMPLE_ES : SAMPLE);
  const quick = extended?.quick ?? (locale === "es" ? QUICK_ES : QUICK);
  const savedKey = locale === "es" ? SAVED_KEY_ES : SAVED_KEY;
  const lastKey = locale === "es" ? LAST_KEY_ES : LAST_KEY;
  const ev = { tool_type: extended ? extended.pageId : "wheel_of_names", locale };
  const [saved, setSaved] = useState<Saved[]>([]);
  const [listName, setListName] = useState("");
  const ready = useRef(false);
  const pro = Boolean(extended?.pro);
  const classroomAttendance = Boolean(extended?.classroomAttendance);
  const preset = extended?.preset;
  const [text, setText] = useState(starter);
  const [weights, setWeights] = useState<Record<string, number>>({});
  const [useWeights, setUseWeights] = useState(false);
  const [attendance, setAttendance] = useState<ClassAttendanceState>(EMPTY_ATTENDANCE);
  const [spins, setSpins] = useState(0);
  const [importMsg, setImportMsg] = useState("");
  const spinRef = useRef<() => void>(() => {});
  const [removeWinner, setRemoveWinner] = useState(Boolean(extended?.removeDefault));
  const [target, setTarget] = useState<{ index: number; nonce: number } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [tally, setTally] = useState<Record<string, number>>({});
  const [flash, setFlash] = useState("");
  const [cardBusy, setCardBusy] = useState(false);
  const [cardMsg, setCardMsg] = useState("");
  const names = useMemo(() => parseNames(text).slice(0, MAX), [text]);
  const summary = useMemo(() => getAttendanceSummary(names, attendance), [names, attendance]);
  const activeEntries = useMemo<ClassRosterEntry[]>(
    () => (classroomAttendance ? summary.active : names.map((name, index) => ({ index, name }))),
    [classroomAttendance, summary.active, names]
  );
  // The wheel shows the list as it was when the spin started.
  const [frozen, setFrozen] = useState<ClassRosterEntry[] | null>(null);
  const shownEntries = frozen ?? activeEntries;
  const canSpin = !spinning && (classroomAttendance ? (names.length >= 2 && activeEntries.length >= 1) : names.length >= 2);

  useEffect(() => {
    const shared = parseWheelShareParams(window.location.search);
    if (shared) {
      void Promise.resolve().then(() => {
        setText(shared.text);
        setWeights(shared.weights);
        setUseWeights(shared.useWeights);
        if (shared.removeWinner) setRemoveWinner(true);
      });
    } else if (extended && !preset) {
      try {
        const last = localStorage.getItem(lastKey);
        if (last && parseNames(last).length >= 2) void Promise.resolve().then(() => setText(last.slice(0, 8000)));
      } catch { /* optional */ }
    }
    if (extended) {
      try {
        const raw = JSON.parse(localStorage.getItem(savedKey) || "[]");
        if (Array.isArray(raw)) {
          const validSaved: Saved[] = raw
            .filter((x) => x && typeof x.name === "string" && typeof x.text === "string")
            .slice(0, MAX_SAVED)
            .map((x) => {
              const savedWeights =
                x.weights && typeof x.weights === "object" && !Array.isArray(x.weights)
                  ? Object.fromEntries(
                      Object.entries(x.weights).filter(
                        ([k, v]) => typeof k === "string" && typeof v === "number" && Number.isFinite(v) && v >= 1 && v <= 100
                      )
                    )
                  : undefined;
              return savedWeights && Object.keys(savedWeights).length > 0
                ? { name: x.name, text: x.text, weights: savedWeights as Record<string, number> }
                : { name: x.name, text: x.text };
            });
          void Promise.resolve().then(() => setSaved(validSaved));
        }
      } catch { /* optional */ }
    }
    void Promise.resolve().then(() => { ready.current = true; });
  }, [extended, preset, lastKey, savedKey]);

  useEffect(() => {
    if (!extended || preset || !ready.current) return;
    try { localStorage.setItem(lastKey, text.slice(0, 8000)); } catch { /* optional */ }
  }, [text, extended, preset, lastKey]);
  const persist = (next: Saved[]) => { setSaved(next); try { localStorage.setItem(savedKey, JSON.stringify(next)); } catch { /* optional */ } };
  const saveList = () => {
    const name = listName.trim().slice(0, 40) || ui.defaultList(saved.length + 1);
    if (names.length < 2) return;
    const savedWeights = pro && useWeights
      ? Object.fromEntries(
          [...new Set(names)].map((n) => [n, effectiveWeight(n, weights, true)])
        )
      : undefined;
    const entry: Saved = savedWeights && Object.keys(savedWeights).length > 0
      ? { name, text, weights: savedWeights }
      : { name, text };
    persist([entry, ...saved.filter((x) => x.name !== name)].slice(0, MAX_SAVED));
    setListName("");
    flashMsg("saved");
  };

  const weightOf = (n: string) => effectiveWeight(n, weights, useWeights);
  const replaceRoster = (nextText: string, importedWeights: Record<string, number> = {}) => {
    const next = resolveImportedWeights(importedWeights);
    setText(nextText);
    setWeights(next.weights);
    setUseWeights(next.useWeights);
    setAttendance(restoreFullClass());
    setTarget(null);
  };
  const restoreClass = () => {
    setAttendance(restoreFullClass());
    setTarget(null);
  };
  const spin = () => {
    if (!canSpin) return;
    playToyClick();
    const index = useWeights
      ? weightedIndex(activeEntries.map((e) => weightOf(e.name)))
      : secureInt(activeEntries.length);
    setFrozen(activeEntries);
    setWinner("");
    setCardMsg("");
    setSpinning(true);
    setTarget({ index, nonce: Date.now() });
  };
  const done = (index: number) => {
    const entry = (frozen ?? activeEntries)[index];
    if (!entry) {
      setSpinning(false);
      setFrozen(null);
      return;
    }
    const name = entry.name;
    setWinner(name);
    setHistory((h) => [name, ...h].slice(0, pro ? 200 : 15));
    setTally((t) => ({ ...t, [name]: (t[name] ?? 0) + 1 }));
    setSpins((n) => n + 1);
    setSpinning(false);
    setFrozen(null);
    playToyWin();
    launchToyConfetti({ originY: 0.34 });
    if (removeWinner) {
      if (classroomAttendance) {
        setAttendance((prev) => markPickedStudent(prev, entry.index, names.length));
      } else {
        setText(parseNames(text).filter((n, i) => !(i === index && n === name)).join("\n"));
      }
    }
    track("generate_success", { ...ev, result_count: 1, entries: activeEntries.length });
    if (extended) track(`${extended.pageId}_use`, { ...ev, result_count: 1, entries: activeEntries.length });
    if (letterWheel) track("toy_play_complete", { ...ev, action: "letter_spin" });
    if (isRandomWheel) track("toy_play_complete", { ...ev, action: "random_wheel_spin" });
  };
  const flashMsg = (m: string) => { setFlash(m); window.setTimeout(() => setFlash(""), 1500); };
  const copyWinnerLetter = async () => {
    if (!winner) return;
    playToyClick();
    if (await copyText(`Letra ganadora: ${winner} — Basta / Stop`)) {
      flashMsg("winner");
      track("copy_result", { ...ev, result_type: "letter" });
    }
  };
  const saveWinnerCard = async () => {
    if (!winner || cardBusy) return;
    playToyClick();
    setCardBusy(true);
    try {
      const blob = letterWheel
        ? await renderRuletaLetrasCardBlob({
            letter: winner,
            spinCount: Math.max(1, spins),
            remainingCount: names.length,
            modeLabel: names.length <= 5 ? "Vocales" : names.length <= 21 ? "Sin letras difíciles" : "Abecedario con Ñ",
          })
        : await renderWheelWinnerCardBlob({
            winner,
            entries: names,
            spinCount: Math.max(1, spins),
            locale,
            ...(isRandomWheel
              ? {
                  badgeLabel: "RANDOM WHEEL  ·  WINNER",
                  brandLabel: "randomtopics.app/random-wheel",
                }
              : {}),
          });
      const res = await exportToyCardBlob(
        blob,
        letterWheel
          ? `ruleta-letra-${winner.toLowerCase()}-${Date.now()}.png`
          : isRandomWheel
            ? `random-wheel-winner-${Date.now()}.png`
            : `wheel-winner-${Date.now()}.png`,
        letterWheel
          ? `🎡 Ruleta de Letras · Letra ganadora: ${winner}`
          : isRandomWheel
            ? `🎡 Random Wheel winner: ${winner} — https://randomtopics.app/random-wheel`
            : `🎡 Wheel of Names winner: ${winner} — https://randomtopics.app/wheel-of-names`,
      );
      if (res.status === "native" || res.status === "downloaded" || res.status === "copied_and_downloaded") {
        setCardMsg(
          letterWheel
            ? "PNG guardada ✓"
            : res.status === "copied_and_downloaded"
              ? ui.cardCopiedSaved
              : ui.cardSaved,
        );
        window.setTimeout(() => setCardMsg(""), 2400);
        track("toy_share_card", { ...ev, share_method: res.status });
      }
    } finally {
      setCardBusy(false);
    }
  };
  const share = async () => {
    playToyClick();
    const url = `${window.location.origin}${window.location.pathname}${buildWheelShareParams(names, { pro, useWeights, weights, removeWinner })}`;
    if (await copyText(url)) { flashMsg("link"); track("copy_result", ev); if (extended) track(`${extended.pageId}_share`, { ...ev, share_method: "link" }); }
  };

  const segments = shownEntries.map((entry) => ({ label: entry.name, weight: weightOf(entry.name) }));
  useEffect(() => { spinRef.current = spin; });
  useEffect(() => {
    if (!pro) return;
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); spinRef.current(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pro]);
  const importFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 1_000_000) { setImportMsg(ui.tooBig); return; }
    const { parseWheelFile } = await import("@/lib/wheelImport");
    const res = parseWheelFile(await file.text(), MAX);
    if (res.names.length < 2) { setImportMsg(ui.tooFew); return; }
    replaceRoster(res.names.join("\n"), res.weights);
    setImportMsg(ui.imported(res.names.length, file.name.slice(0, 40)));
  };
  const tallyRows = Object.entries(tally).sort((a, b) => b[1] - a[1]);
  const btn = "toy-press px-3 py-1.5 rounded-lg text-xs border border-white/10 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors";
  const showPlayNext = extended?.pageId === "wheel_of_names";

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6">
      <div className="glass-card p-4 sm:p-8 grid md:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col">
          {letterWheel && (
            <p className="mb-3 min-h-[28px] text-center text-sm text-[var(--text-secondary)]">
              {text === starter && !winner && !spins && !spinning ? (
                <>Letra para empezar: <strong className="text-[var(--text-primary)]">M</strong> · Marta, mono, mesa.</>
              ) : (
                <>Ronda activa · {names.length} letras en la ruleta</>
              )}
            </p>
          )}
          {(classroomAttendance ? names.length >= 2 && shownEntries.length >= 1 : shownEntries.length >= 2) ? (
            <div className="order-2 w-full max-w-[250px] sm:max-w-[320px] mx-auto">
            <SpinWheel segments={segments} target={target} onDone={done} onTick={playToyTick} onWheelClick={canSpin ? spin : undefined} ariaLabel={ui.aria(shownEntries.length)} />
            </div>
          ) : classroomAttendance && summary.allAbsent ? (
            <div data-all-absent-state className="order-2 aspect-square w-full max-w-[250px] sm:max-w-[320px] mx-auto rounded-full border-2 border-dashed border-amber-400/50 bg-amber-500/5 flex flex-col items-center justify-center text-center p-6 sm:p-8 gap-3">
              <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">{ui.allAbsentTitle}</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-[220px]">{ui.allAbsentHint}</p>
              <button
                type="button"
                data-restore-full-class-empty
                disabled={spinning}
                onClick={restoreClass}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--neon-cyan)] text-[#08101c] hover:opacity-90 transition-opacity"
              >
                {ui.restoreFullClass}
              </button>
            </div>
          ) : classroomAttendance && summary.allPresentPicked ? (
            <div data-all-picked-state className={`${extended ? "order-2 " : ""}aspect-square w-full max-w-[250px] sm:max-w-[360px] md:max-w-none mx-auto rounded-full border-2 border-dashed border-[var(--neon-cyan)]/40 bg-[var(--neon-cyan)]/5 flex flex-col items-center justify-center text-center p-6 sm:p-8 gap-3`}>
              <p className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">{ui.allPickedTitle}</p>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-[220px]">{ui.allPickedHint}</p>
              <button
                type="button"
                data-restore-full-class-empty
                disabled={spinning}
                onClick={restoreClass}
                className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--neon-cyan)] text-[#08101c] hover:opacity-90 transition-opacity"
              >
                {ui.restoreFullClass}
              </button>
            </div>
          ) : (
            <div className={`${extended ? "order-2 " : ""}aspect-square max-w-[360px] mx-auto rounded-full border-2 border-dashed border-white/15 flex items-center justify-center text-center p-8 text-[var(--text-muted)]`}>{ui.needTwo}</div>
          )}
          <div className={`text-center order-3 mt-3 ${letterWheel ? "min-h-[184px]" : "min-h-[116px]"} flex flex-col items-center justify-center`} aria-live="polite">
            {spinning ? <p className="text-xl font-semibold text-[var(--neon-cyan)] animate-pulse">{ui.spinning}</p>
              : winner ? (
                <div key={`${winner}-${spins}`} className="toy-reveal toy-winner-glow w-full rounded-2xl border border-[var(--neon-cyan)]/35 bg-[rgba(0,229,255,0.06)] px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--neon-yellow)]">🏆 {ui.winner} · #{spins}</p>
                  <p className="mt-0.5 text-3xl sm:text-4xl font-extrabold gradient-text break-words" style={{ fontFamily: "var(--font-display)" }} data-wheel-winner>{winner}</p>
                  <div className={letterWheel ? "mt-2.5 grid grid-cols-2 gap-2 w-full max-w-[320px] mx-auto" : "mt-2.5 flex flex-wrap items-center justify-center gap-2"}>
                    <button
                      type="button"
                      onClick={saveWinnerCard}
                      disabled={cardBusy}
                      data-toy-share-card={letterWheel ? "ruleta_de_letras" : isRandomWheel ? "random_wheel" : "wheel_of_names"}
                      className="toy-press inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--neon-cyan)]/45 bg-[rgba(0,229,255,0.12)] px-3 py-1.5 text-xs font-bold text-[var(--neon-cyan)] hover:bg-[rgba(0,229,255,0.2)] disabled:opacity-60 whitespace-nowrap"
                    >
                      <span aria-hidden="true">📸</span>
                      <span>{cardBusy ? ui.cardBusy : cardMsg || (letterWheel ? "Tarjeta PNG" : isRandomWheel ? "Save 1080×1350 PNG" : ui.saveCard)}</span>
                    </button>
                    {letterWheel && (
                      <button
                        type="button"
                        onClick={copyWinnerLetter}
                        className="toy-press inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--neon-yellow)]/60 whitespace-nowrap"
                      >
                        <span aria-hidden="true">📋</span>
                        <span>{flash === "winner" ? "Copiada ✓" : "Copiar letra"}</span>
                      </button>
                    )}
                  </div>
                </div>
              )
              : <p className="text-[var(--text-muted)]">{ui.pressSpin}</p>}
          </div>
          {/* Keep Spin CTA at top of wheel column on both mobile & desktop so bottom adhesion ads never occlude it. */}
          <div className="flex justify-center order-1 mb-3">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button type="button" className="btn-generate toy-press" disabled={!canSpin} onClick={spin}>🎡 {winner ? ui.spinAgain : ui.spin}</button>
              <ToySoundToggle toolType={ev.tool_type} locale={locale} />
            </div>
          </div>
          {isRandomWheel && (
            <div
              role="group"
              aria-label="Quick wheel presets"
              data-random-wheel-presets
              className="order-1 mb-3 flex flex-wrap items-center justify-center gap-1.5"
            >
              {RANDOM_WHEEL_PRESETS.map((p) => {
                const active = text.trim() === p.text.trim();
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={spinning}
                    aria-pressed={active}
                    data-wheel-preset={p.id}
                    onClick={() => {
                      playToyClick();
                      replaceRoster(p.text);
                      setWinner("");
                      setCardMsg("");
                    }}
                    className={`toy-press inline-flex min-h-8 items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold transition-colors disabled:opacity-50 ${
                      active
                        ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.16)] text-[var(--neon-cyan)]"
                        : "border-white/15 bg-white/[0.04] text-[#c5cfe6] hover:border-[var(--neon-cyan)]/50 hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <span aria-hidden="true">{p.emoji}</span>
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div>
          <label htmlFor="wheel-names" className="block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-1">{extended ? ui.namesExtended : ui.names}{names.length}{names.length >= MAX ? `, max ${MAX}` : ""})</label>
          <textarea id="wheel-names" value={text} onChange={(e) => setText(e.target.value)} disabled={spinning} rows={10} spellCheck={false}
            className="w-full bg-[var(--bg-secondary)] border border-white/10 rounded-xl px-3 py-2 text-[var(--text-primary)] text-base leading-relaxed" placeholder={ui.placeholder} />
          <div className="flex flex-wrap gap-2 mt-2">
            <button type="button" className={btn} disabled={spinning} onClick={() => { setText(names.map((n) => [secureInt(1e9), n] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("\n")); if (classroomAttendance) setAttendance(restoreFullClass()); }}>{ui.shuffle}</button>
            <button type="button" className={btn} disabled={spinning} onClick={() => { setText([...names].sort((a, b) => a.localeCompare(b, locale === "es" ? "es" : "en")).join("\n")); if (classroomAttendance) setAttendance(restoreFullClass()); }}>{ui.sort}</button>
            <button type="button" className={btn} disabled={spinning} onClick={() => replaceRoster(starter)}>{ui.reset}</button>
            <button type="button" className={btn} disabled={spinning} onClick={() => { replaceRoster(""); setWinner(""); }}>{ui.clear}</button>
            <button type="button" className={btn} onClick={share} disabled={names.length === 0}>{flash === "link" ? ui.linkCopied : ui.copyLink}</button>
          </div>
          {classroomAttendance && names.length > 0 && (
            <div className="mt-3 rounded-xl border border-white/10 p-3" data-classroom-attendance>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">{ui.skipAbsentTitle}</p>
                  <p className="text-xs text-[var(--text-secondary)]" data-attendance-status>
                    {ui.attendanceStatus(summary.activeCount, summary.absentCount, summary.pickedCount)}
                  </p>
                </div>
                <button
                  type="button"
                  data-restore-full-class
                  disabled={spinning || !summary.hasSessionChanges}
                  onClick={restoreClass}
                  className={`${btn} ${summary.hasSessionChanges ? "border-[var(--neon-cyan)]/60 text-[var(--neon-cyan)]" : "opacity-50 cursor-not-allowed"}`}
                >
                  {ui.restoreFullClass}
                </button>
              </div>
              <p className="text-xs text-[var(--text-muted)] mb-2">{ui.skipAbsentHint}</p>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1" role="group" aria-label={ui.skipAbsentTitle}>
                {names.map((name, idx) => {
                  const isAbsent = summary.absent.includes(idx);
                  const isPicked = summary.picked.includes(idx);
                  return (
                    <button
                      key={`${idx}-${name}`}
                      type="button"
                      disabled={spinning}
                      aria-pressed={isAbsent}
                      data-absent-toggle={name}
                      data-absent-index={idx}
                      onClick={() => { setAttendance((prev) => toggleAbsentStudent(prev, idx, names.length)); setTarget(null); }}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                        isAbsent
                          ? "border-amber-400/60 bg-amber-500/15 text-amber-200 line-through"
                          : isPicked
                            ? "border-white/10 bg-white/5 text-[var(--text-muted)]"
                            : "border-white/15 bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60"
                      }`}
                    >
                      {name}
                      {isAbsent ? ` · ${ui.absentTag}` : isPicked ? ` · ${ui.pickedTag}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {extended && (
            <div className="mt-3 rounded-xl border border-white/10 p-3" data-picker-lists>
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{ui.savedLists}</p>
              <div className="flex gap-2">
                <input value={listName} onChange={(e) => setListName(e.target.value)} maxLength={40} placeholder={ui.nameThis} aria-label={ui.listName}
                  className="min-w-0 flex-1 bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-3 py-1.5 text-base text-[var(--text-primary)]" />
                <button type="button" className={btn} disabled={names.length < 2} onClick={saveList}>{flash === "saved" ? ui.saved : ui.save}</button>
              </div>
              {saved.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {saved.map((l) => (
                    <li key={l.name} className="inline-flex items-center rounded-lg border border-white/10 text-xs">
                      <button type="button" className="px-2.5 py-1.5 hover:text-[var(--neon-cyan)]" disabled={spinning} onClick={() => replaceRoster(l.text, l.weights ?? {})}>{l.name} · {parseNames(l.text).length}</button>
                      <button type="button" aria-label={ui.delete(l.name)} className="px-2 py-1.5 text-[var(--text-muted)] hover:text-white" onClick={() => persist(saved.filter((x) => x.name !== l.name))}>×</button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mt-3 mb-2">{ui.quick}</p>
              <div className="flex flex-wrap gap-2">
                {quick.map((q) => <button key={q.label} type="button" className={btn} disabled={spinning} onClick={() => replaceRoster(q.text)}>{q.label}</button>)}
              </div>
            </div>
          )}
          {pro && (
            <div className="mt-3 rounded-xl border border-white/10 p-3 space-y-3" data-wheel-pro>
              <div className="flex flex-wrap items-center gap-2">
                <label className={`${btn} cursor-pointer`}>
                  {ui.import}
                  <input type="file" accept=".txt,.csv,text/plain,text/csv" className="sr-only" disabled={spinning} onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                <span className="text-xs text-[var(--text-muted)]">{ui.importHint}</span>
              </div>
              {importMsg && <p className="text-xs text-[var(--neon-cyan)]" role="status">{importMsg}</p>}
              <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={useWeights} disabled={spinning} onChange={(e) => setUseWeights(e.target.checked)} /> {ui.weights}</label>
              {useWeights && (
                <ul className="max-h-48 overflow-y-auto space-y-1 pr-1" aria-label={ui.entryWeights}>
                  {[...new Set(names)].map((n) => (
                    <li key={n} className="flex items-center gap-2 text-sm">
                      <span className="min-w-0 flex-1 truncate text-[var(--text-secondary)]">{n}</span>
                      <input type="number" min={1} max={100} value={weights[n] ?? 1} disabled={spinning} aria-label={ui.weightFor(n)}
                        onChange={(e) => setWeights((w) => ({ ...w, [n]: Math.max(1, Math.min(100, Math.round(Number(e.target.value)) || 1)) }))}
                        className="w-16 bg-[var(--bg-secondary)] border border-white/10 rounded-lg px-2 py-1 text-base text-[var(--text-primary)]" />
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-[var(--text-muted)]">{ui.shortcut}</p>
            </div>
          )}
          <label className="flex items-center gap-2 mt-3 text-sm text-[var(--text-secondary)]"><input type="checkbox" checked={removeWinner} onChange={(e) => setRemoveWinner(e.target.checked)} /> {ui.remove}</label>
          {pro && (spins > 0 || letterWheel) && (
            <div className="mt-3 min-h-[80px] rounded-xl border border-white/10 p-3 text-sm text-[var(--text-secondary)]" data-wheel-history>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">{ui.history(spins)}</span>
                {spins > 0 && (
                  <button type="button" className="text-xs text-[var(--text-muted)] hover:text-white" onClick={() => { setHistory([]); setTally({}); setSpins(0); }}>{ui.clearHistory}</button>
                )}
              </div>
              {spins > 0 ? (
                <>
                  <p>{tallyRows.map(([n, c]) => `${n} ×${c}`).join(" · ")}</p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{ui.latest} {history.slice(0, 10).join(" → ")}</p>
                </>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">Las letras que salgan aparecerán aquí para llevar la cuenta de la partida.</p>
              )}
            </div>
          )}
          {!pro && history.length > 0 && <p className="text-sm text-[var(--text-secondary)] mt-3"><span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">{ui.past}</span>{history.join(" · ")}</p>}
          <p className="text-xs text-[var(--text-muted)] mt-3">{extended ? ui.privacyExtended : ui.privacy}{ui.fair}</p>
        </div>
      </div>
      {showPlayNext && (
        <ToyPlayNextBar
          from="/wheel-of-names"
          toolType="wheel_of_names"
          items={TOY_PLAY_NEXT["/wheel-of-names"]}
          heading="Play Next · More Crowd Favorites"
          locale={locale}
        />
      )}
      {isRandomWheel && (
        <ToyPlayNextBar
          from="/random-wheel"
          toolType="random_wheel"
          items={TOY_PLAY_NEXT["/random-wheel"]}
          heading="Play Next · Spin Another Toy"
          locale="en"
        />
      )}
      {letterWheel && (
        <ToyPlayNextBar
          from="/es/ruleta-de-letras"
          toolType="ruleta_de_letras"
          items={TOY_PLAY_NEXT["/es/ruleta-de-letras"]}
          heading="Play Next · Más Juegos en Español"
          locale="es"
        />
      )}
    </section>
  );
}
