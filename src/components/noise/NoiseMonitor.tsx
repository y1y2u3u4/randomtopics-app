"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  addSession, ambient, classifyNoise, emptyDay, margins, relativeDb, score,
  type Day, type Sample,
} from "@/lib/noise-monitor";
import Scene from "./Scene";
import { themes, type Theme } from "@/data/noiseScenes";
import Report, { type Result } from "./Report";

const storageKey = "classroom-noise-v1";
const blank = { elapsed: 0, quiet: 0, loud: false, db: -90, calibration: 0 };
const button = "rounded-xl bg-white/10 px-4 py-2 hover:bg-white/20 disabled:opacity-40";
const select = "block w-full mt-1 bg-slate-800 text-white rounded-lg px-2 py-2 disabled:opacity-60";

function readDay(fallback: Day) {
  try {
    const day = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (typeof day?.date === "string" && Number.isFinite(day.quiet) &&
      Number.isInteger(day.streak) && typeof day.met === "boolean") return day as Day;
  } catch { /* Storage may be disabled in private windows. */ }
  return fallback;
}

function chime(ctx: AudioContext) {
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime;
  tone.frequency.value = 523;
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(0.055, at + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
  tone.connect(gain).connect(ctx.destination);
  tone.start(at);
  tone.stop(at + 0.65);
}

export default function NoiseMonitor({ es, alarm, initialTheme }: {
  es: boolean; alarm: boolean; initialTheme: Theme;
}) {
  const t = (en: string, spanish: string) => es ? spanish : en;
  const [theme, setTheme] = useState(initialTheme);
  const [goal, setGoal] = useState<keyof typeof margins>("whisper");
  const [duration, setDuration] = useState(300000);
  const [delay, setDelay] = useState(3000);
  const [baseline, setBaseline] = useState(-60);
  const [phase, setPhase] = useState<"idle" | "waiting" | "running">("idle");
  const [frame, setFrame] = useState(blank);
  const [day, setDay] = useState(emptyDay);
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState<"native" | "css" | null>(null);
  const [cueEnabled, setCueEnabled] = useState(alarm);
  const full = mode !== null;
  const [open, setOpen] = useState(false);
  const projecting = full && !result;
  const panel = useRef<HTMLDivElement>(null);
  const cue = useRef(alarm);
  const calibrating = useRef<number | null>(null);
  const release = useRef<(() => void) | null>(null);
  const finish = useRef<(() => void) | null>(null);
  const active = phase !== "idle";
  const threshold = baseline + margins[goal];
  const { count } = score(frame.quiet, frame.elapsed, duration);
  const seconds = Math.ceil((duration - frame.elapsed) / 1000);

  useEffect(() => {
    const refresh = () => {
      const stored = readDay(emptyDay);
      const now = new Date();
      setDay(prev => addSession(stored.date ? stored : prev, now, 0, false));
    };
    const sync = () => {
      setMode(document.fullscreenElement === panel.current ? "native" : null);
      setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.fullscreenElement) {
        setMode(null);
        setOpen(false);
      }
    };
    const leave = () => finish.current?.();
    const timer = window.setInterval(refresh, 30000);
    const first = window.setTimeout(refresh, 0);
    window.addEventListener("pagehide", leave);
    document.addEventListener("fullscreenchange", sync);
    document.addEventListener("keydown", escape);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      release.current?.();
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("fullscreenchange", sync);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  async function fullscreen() {
    setOpen(false);
    if (full) {
      if (document.fullscreenElement === panel.current) {
        try {
          await document.exitFullscreen();
        } catch {
          setMode(document.fullscreenElement === panel.current ? "native" : null);
        }
      } else {
        setMode(null);
      }
      return;
    }
    try {
      if (panel.current?.requestFullscreen) await panel.current.requestFullscreen();
      else setMode("css");
    } catch {
      setMode("css");
    }
  }

  async function start() {
    if (release.current) return;
    setMessage("");
    setFrame(blank);
    setResult(null);
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setMessage(t("Open this page over HTTPS in a browser with microphone support.", "Abre esta página por HTTPS en un navegador con micrófono."));
      return;
    }
    setPhase("waiting");
    let stream: MediaStream | undefined;
    let ctx: AudioContext | undefined;
    let timer: number | undefined;
    let closed = false;
    let elapsed = 0;
    let quiet = 0;
    const cleanup = () => {
      closed = true;
      clearInterval(timer);
      stream?.getTracks().forEach(track => track.stop());
      void ctx?.close();
      release.current = finish.current = null;
      calibrating.current = null;
    };
    release.current = cleanup;
    function stop() {
      if (closed) return;
      cleanup();
      setPhase("idle");
      if (!elapsed) return;
      const stats = score(quiet, elapsed, duration);
      const today = addSession(readDay(day), new Date(), quiet, stats.met);
      setDay(today);
      try {
        localStorage.setItem(storageKey, JSON.stringify(today));
      } catch {
        setMessage(t("This browser cannot save daily totals.", "Este navegador no puede guardar los totales diarios."));
      }
      setResult({ ...stats, date: today.date, streak: today.streak });
    }
    finish.current = stop;
    try {
      const audio = new AudioContext();
      ctx = audio;
      const resumed = audio.resume().then(() => true, () => false);
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: { autoGainControl: false, noiseSuppression: false, echoCancellation: false },
      });
      stream = mic;
      if (closed) {
        mic.getTracks().forEach(track => track.stop());
        return;
      }
      if (!(await resumed)) throw new Error("Audio unavailable");
      if (closed) return;
      const analyser = audio.createAnalyser();
      analyser.fftSize = 4096;
      audio.createMediaStreamSource(mic).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      mic.getAudioTracks()[0].onended = stop;
      let limit = threshold;
      const history: Sample[] = [];
      const levels: number[] = [];
      let previous = performance.now();
      let calibration = 0;
      let loud = false;
      setPhase("running");
      setOpen(false);
      timer = window.setInterval(() => {
        const now = performance.now();
        const interval = now - previous;
        previous = now;
        if (interval > 500 || audio.state !== "running" || mic.getAudioTracks()[0].muted) {
          history.length = levels.length = calibration = 0;
          if (calibrating.current !== null) calibrating.current = now;
          loud = false;
          return;
        }
        analyser.getFloatTimeDomainData(samples);
        const db = relativeDb(samples);
        if (calibrating.current !== null) {
          levels.push(db);
          calibration = now - calibrating.current;
          history.length = 0;
          loud = false;
          if (calibration >= 3000) {
            const base = ambient(levels);
            limit = base + margins[goal];
            setBaseline(base);
            calibrating.current = null;
            levels.length = calibration = 0;
          }
        } else {
          history.push({ at: now, db });
          while (history.length > 1 && history[1].at <= now - delay) history.shift();
          const over = classifyNoise(history, limit, delay);
          if (over && !loud && cue.current) chime(audio);
          loud = over;
          const dt = Math.min(interval, duration - elapsed);
          elapsed += dt;
          if (!over) quiet += dt;
        }
        setFrame({ elapsed, quiet, loud, db, calibration });
        if (elapsed >= duration) stop();
      }, 100);
    } catch (error) {
      if (closed) return;
      cleanup();
      setPhase("idle");
      setMessage(error instanceof Error && error.name === "NotAllowedError"
        ? t("Microphone permission denied. Allow microphone access in site settings and press Start again.", "Acceso denegado. Permite el micrófono en los ajustes del sitio y pulsa Iniciar de nuevo.")
        : t("Microphone unavailable. Check your input device and try again.", "Micrófono no disponible. Revisa el dispositivo e inténtalo de nuevo."));
    }
  }

  const status = phase === "waiting" ? t("Allow microphone access…", "Permite el acceso al micrófono…")
    : !active ? t("Ready to grow?", "¿Empezamos?")
    : frame.calibration ? t("Calibrating", "Calibrando") + " · " + Math.ceil((3000 - frame.calibration) / 1000) + " s"
    : frame.loud ? t("A little softer", "Un poco más bajo") : t("On target", "Dentro del límite");
  const position = (db: number) => (90 + db) / 0.9 + "%";

  const monitor = (
    <div ref={panel} data-projector className={full ? `noise-projector text-sm text-white${result ? " noise-report" : ""}` :
      "bg-[#10192f] text-white rounded-3xl p-4 sm:p-6 space-y-4"}>
      {!result && <>
        <div className={projecting ? "noise-clock" : "flex justify-between items-center gap-2 font-bold text-lg sm:text-2xl"}>
          <span role="status" className={projecting ? "sr-only" : frame.loud ? "text-amber-200" : "text-teal-200"}>{status}</span>
          <span className={projecting ? "tabular-nums" : "tabular-nums text-3xl"}>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
        </div>
        <Scene theme={theme} count={count} preview={!active} loud={frame.loud} />
        <div hidden={projecting} className="flex justify-between gap-2 text-slate-200">
          <span>{phase === "running" ? Math.round(frame.db) : "—"} dB · {t("Target", "Límite")} {Math.round(threshold)} dB</span>
          <span>{active ? count + " / 10" : t("Preview", "Vista previa")}</span>
        </div>
        <div className={projecting ? "noise-meter" : "relative bg-slate-600 rounded-full h-3"}>
          <div className={`h-full rounded-full ${frame.loud ? "bg-amber-300" : "bg-teal-300"}`} style={{ width: position(frame.db) }} />
          <div className="absolute -top-1 h-5 border-l-2 border-white" style={{ left: position(threshold) }} />
        </div>
      </>}
      {result && <Report result={result} es={es} />}
      {projecting && (
        <button type="button" className="noise-exit" onClick={fullscreen}>{t("Exit", "Salir")}</button>
      )}
      {projecting && (
        <button type="button" className="noise-toggle" aria-expanded={open}
          aria-label={t("Controls", "Controles")} onClick={() => setOpen(!open)}>
          {open ? "×" : "☰"}
        </button>
      )}
      <div hidden={projecting && !open} className={projecting ? "noise-options space-y-4" : "space-y-4"}>
        <div className="flex flex-wrap justify-center gap-2 items-center">
          <button type="button" className="rounded-xl bg-teal-200 text-slate-950 font-bold px-7 py-3" onClick={active ? () => finish.current?.() : start}>
            {!active ? t("Start", "Iniciar") : phase === "waiting" ? t("Cancel", "Cancelar") : t("Finish", "Terminar")}
          </button>
          <button type="button" className={button} disabled={phase !== "running" || !!frame.calibration} onClick={() => { calibrating.current = performance.now(); }}>
            {t("Calibrate", "Calibrar")} · 3 s
          </button>
          <button type="button" hidden={projecting} className={button} onClick={fullscreen}>
            {full ? t("Exit fullscreen", "Salir") : t("Fullscreen", "Pantalla completa")}
          </button>
          <label><input type="checkbox" checked={cueEnabled} onChange={e => {
            cue.current = e.target.checked;
            setCueEnabled(e.target.checked);
          }} /> {t("Gentle cue", "Aviso suave")}</label>
        </div>
        {message && <p role="alert" className="text-amber-200 text-center">{message}</p>}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label>{t("Goal", "Objetivo")}
            <select className={select} disabled={active} value={goal} onChange={e => setGoal(e.target.value as keyof typeof margins)}>
              <option value="silent">{t("Silent", "Silencio")}</option>
              <option value="whisper">{t("Whisper", "Susurros")}</option>
              <option value="group">{t("Group work", "Trabajo en grupo")}</option>
            </select>
          </label>
          <label>{t("Session", "Sesión")}
            <select className={select} disabled={active} value={duration} onChange={e => setDuration(Number(e.target.value))}>
              {[1, 3, 5, 10, 15, 20, 30, 45, 60].map(m => <option key={m} value={m * 60000}>{m} min</option>)}
            </select>
          </label>
          <label>{t("Loud after", "Avisar tras")}
            <select className={select} disabled={active} value={delay} onChange={e => setDelay(Number(e.target.value))}>
              {[3, 5, 10].map(s => <option key={s} value={s * 1000}>{s} s</option>)}
            </select>
          </label>
          <label>{t("Theme", "Tema")}
            <select className={select} value={theme} onChange={e => setTheme(e.target.value as Theme)}>
              {Object.entries(themes).map(([key, labels]) => <option key={key} value={key}>{labels[es ? 1 : 0]}</option>)}
            </select>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-3 text-sm">
      {mode === "css" ? createPortal(monitor, document.body) : monitor}
      <p className="text-center mt-4 font-semibold text-[var(--neon-cyan)]">
        {t("Quiet today", "Tiempo en calma hoy")} · {((day.quiet + (active ? frame.quiet : 0)) / 60000).toFixed(1)} min · {t("Streak", "Racha")} · {day.streak} {t("days", "días")}
      </p>
      <p className="text-center mt-1 text-[var(--text-secondary)]">
        {t("Finish a countdown at 80% quiet to earn a day. Saved in this browser.", "Completa una sesión con un 80 % de calma para sumar un día. Se guarda en este navegador.")}
      </p>
    </div>
  );
}
