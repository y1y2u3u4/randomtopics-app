"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ToyPlayNextBar from "@/components/toy/ToyPlayNextBar";
import { TOY_PLAY_NEXT } from "@/data/toyPlayNext";
import {
  buildMorseTimeline,
  clampFrequency,
  clampWpm,
  classifyTapDuration,
  DEFAULT_MORSE_HZ,
  DEFAULT_MORSE_WPM,
  dotUnitMs,
  MAX_MORSE_HZ,
  MAX_MORSE_WPM,
  MIN_MORSE_HZ,
  MIN_MORSE_WPM,
  MORSE_PRESETS,
  MORSE_TO_CHAR,
  morseToText,
  textToMorse,
} from "@/lib/generators/morseCode";
import { createMorseWavBlob } from "@/lib/generators/morseWav";
import { renderMorseTelegramCardBlob } from "@/lib/generators/morseCard";
import { track } from "@/lib/track";

const PATH = "/morse-code-generator";
const TOOL_TYPE = "morse_code_generator";

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  return new Ctor();
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function MorseCodeGeneratorTool() {
  const [textInput, setTextInput] = useState("HELLO WORLD");
  const [morseInput, setMorseInput] = useState(() => textToMorse("HELLO WORLD").morse);
  const [wpm, setWpm] = useState(DEFAULT_MORSE_WPM);
  const [frequency, setFrequency] = useState(DEFAULT_MORSE_HZ);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loopEnabled, setLoopEnabled] = useState(false);

  // Playback & beacon state
  const [isPlaying, setIsPlaying] = useState(false);
  const [signalOn, setSignalOn] = useState(false);
  const [activeTokenIndex, setActiveTokenIndex] = useState<number>(-1);
  const [playProgress, setPlayProgress] = useState(0);
  const [flashlightOpen, setFlashlightOpen] = useState(false);

  // Brass Telegraph Key manual keying state
  const [keyPressed, setKeyPressed] = useState(false);
  const [holdRatio, setHoldRatio] = useState(0); // 0..1 progress from dit to dah
  const [keyBuffer, setKeyBuffer] = useState("");
  const [keyDecodePreview, setKeyDecodePreview] = useState("");

  // Export & status feedback (reserved height -> 0 CLS)
  const [statusMessage, setStatusMessage] = useState("Ready — type text, paste Morse, or press the brass telegraph key.");
  const [copiedKind, setCopiedKind] = useState<"morse" | "text" | "link" | null>(null);
  const [exportingPng, setExportingPng] = useState(false);
  const [lastWavBytes, setLastWavBytes] = useState(0);
  const [lastPngBytes, setLastPngBytes] = useState(0);

  // Refs for Web Audio & timers
  const audioCtxRef = useRef<AudioContext | null>(null);
  const playbackOscRef = useRef<OscillatorNode | null>(null);
  const playbackGainRef = useRef<GainNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const playStartPerfRef = useRef<number>(0);

  const keyOscRef = useRef<OscillatorNode | null>(null);
  const keyGainRef = useRef<GainNode | null>(null);
  const keyDownAtRef = useRef<number | null>(null);
  const keyHoldRafRef = useRef<number | null>(null);
  const letterGapTimerRef = useRef<number | null>(null);
  const wordGapTimerRef = useRef<number | null>(null);
  const keyBufferRef = useRef<string>("");
  const morseInputRef = useRef<string>(morseInput);
  const loopRef = useRef<boolean>(loopEnabled);
  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const wpmRef = useRef<number>(wpm);
  const frequencyRef = useRef<number>(frequency);
  const trackedUseRef = useRef<boolean>(false);
  const startPlaybackRef = useRef<((customText?: string) => void) | null>(null);

  useEffect(() => {
    morseInputRef.current = morseInput;
  }, [morseInput]);
  useEffect(() => {
    loopRef.current = loopEnabled;
  }, [loopEnabled]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);
  useEffect(() => {
    wpmRef.current = wpm;
  }, [wpm]);
  useEffect(() => {
    frequencyRef.current = frequency;
  }, [frequency]);

  const encoded = useMemo(() => textToMorse(textInput), [textInput]);
  const timeline = useMemo(() => buildMorseTimeline(textInput, wpm), [textInput, wpm]);
  const activeToken =
    activeTokenIndex >= 0 ? encoded.tokens.find((t) => t.index === activeTokenIndex) ?? null : null;

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = getAudioContext();
    }
    const ctx = audioCtxRef.current;
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }, []);

  const markUsedOnce = useCallback((action: string) => {
    if (!trackedUseRef.current) {
      trackedUseRef.current = true;
      track("morse_code_generator_use", { tool_type: TOOL_TYPE, reason: action });
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (playbackOscRef.current) {
      try {
        playbackOscRef.current.stop();
        playbackOscRef.current.disconnect();
      } catch {
        // oscillator already stopped
      }
      playbackOscRef.current = null;
    }
    if (playbackGainRef.current) {
      try {
        playbackGainRef.current.disconnect();
      } catch {
        // ignore
      }
      playbackGainRef.current = null;
    }
    setIsPlaying(false);
    setSignalOn(false);
    setActiveTokenIndex(-1);
    setPlayProgress(0);
  }, []);

  // Cleanup all audio & animation handles on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
      if (keyHoldRafRef.current !== null) cancelAnimationFrame(keyHoldRafRef.current);
      if (letterGapTimerRef.current !== null) window.clearTimeout(letterGapTimerRef.current);
      if (wordGapTimerRef.current !== null) window.clearTimeout(wordGapTimerRef.current);
      if (keyOscRef.current) {
        try {
          keyOscRef.current.stop();
          keyOscRef.current.disconnect();
        } catch {
          // ignore
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [stopPlayback]);

  // Restore ?text=&wpm=&hz= share parameters on mount without triggering synchronous effect cascades
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sharedText = params.get("text");
    const sharedWpm = params.get("wpm");
    const sharedHz = params.get("hz");
    if (!sharedText && !sharedWpm && !sharedHz) return;
    const id = window.setTimeout(() => {
      if (sharedText && sharedText.trim()) {
        const safe = sharedText.slice(0, 300);
        setTextInput(safe);
        setMorseInput(textToMorse(safe).morse);
      }
      if (sharedWpm) setWpm(clampWpm(Number(sharedWpm)));
      if (sharedHz) setFrequency(clampFrequency(Number(sharedHz)));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Escape exits full-screen flashlight mode cleanly
  useEffect(() => {
    if (!flashlightOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFlashlightOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flashlightOpen]);

  const handleTextChange = useCallback(
    (nextText: string) => {
      stopPlayback();
      setTextInput(nextText);
      const res = textToMorse(nextText);
      setMorseInput(res.morse);
      markUsedOnce("text_input");
      setStatusMessage(
        res.tokens.length
          ? `${res.tokens.filter((t) => !t.isWordGap).length} characters · ${res.ditCount} dits · ${res.dahCount} dahs`
          : "Enter text or Morse code to translate.",
      );
    },
    [markUsedOnce, stopPlayback],
  );

  const handleMorseChange = useCallback(
    (nextMorse: string) => {
      stopPlayback();
      setMorseInput(nextMorse);
      const decoded = morseToText(nextMorse);
      setTextInput(decoded.text);
      markUsedOnce("morse_input");
      setStatusMessage(
        decoded.unknownCodes.length
          ? `Decoded with ${decoded.unknownCodes.length} unrecognized sequence(s) marked "?"`
          : decoded.text
            ? `Decoded "${decoded.text.slice(0, 40)}${decoded.text.length > 40 ? "…" : ""}"`
            : "Type dots (.), dashes (-), spaces between letters, and / between words.",
      );
    },
    [markUsedOnce, stopPlayback],
  );

  const startPlayback = useCallback(
    (customText?: string) => {
      stopPlayback();
      const sourceText = customText ?? textInput;
      const activeTimeline = buildMorseTimeline(sourceText, wpmRef.current);
      if (!activeTimeline.events.length || activeTimeline.totalDurationMs <= 0) {
        setStatusMessage("Type a message first to play audio or flash the signal lamp.");
        return;
      }

      markUsedOnce("play");
      const shouldPlayAudio = soundEnabledRef.current;

      if (shouldPlayAudio) {
        const ctx = ensureAudioContext();
        if (ctx) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(frequencyRef.current, ctx.currentTime);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);

          const startAudioAt = ctx.currentTime + 0.03;
          const ramp = 0.006;
          for (const ev of activeTimeline.events) {
            if (ev.signal !== "on") continue;
            const s = startAudioAt + ev.startMs / 1000;
            const e = startAudioAt + ev.endMs / 1000;
            const safeRamp = Math.min(ramp, (e - s) / 3);
            gain.gain.setValueAtTime(0.0001, Math.max(ctx.currentTime, s - 0.001));
            gain.gain.linearRampToValueAtTime(0.28, s + safeRamp);
            gain.gain.setValueAtTime(0.28, Math.max(s + safeRamp, e - safeRamp));
            gain.gain.linearRampToValueAtTime(0.0001, e);
          }

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startAudioAt);
          osc.stop(startAudioAt + activeTimeline.totalDurationMs / 1000 + 0.06);
          playbackOscRef.current = osc;
          playbackGainRef.current = gain;
        }
      }

      setIsPlaying(true);
      setStatusMessage(
        shouldPlayAudio
          ? `Transmitting at ${activeTimeline.wpm} WPM · ${frequencyRef.current} Hz`
          : `Flashing silent signal lamp at ${activeTimeline.wpm} WPM (Sound muted)`,
      );

      const startPerf = performance.now() + 30;
      playStartPerfRef.current = startPerf;

      const tick = (now: number) => {
        const elapsed = now - playStartPerfRef.current;
        if (elapsed < 0) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }
        if (elapsed >= activeTimeline.totalDurationMs) {
          if (loopRef.current && !customText) {
            startPlaybackRef.current?.();
          } else {
            stopPlayback();
            setStatusMessage("Transmission complete.");
          }
          return;
        }

        const pct = Math.min(100, Math.max(0, (elapsed / activeTimeline.totalDurationMs) * 100));
        setPlayProgress(pct);

        // Locate current timeline event
        let currentEv = activeTimeline.events[0];
        for (let i = 0; i < activeTimeline.events.length; i++) {
          const ev = activeTimeline.events[i];
          if (elapsed >= ev.startMs && elapsed < ev.endMs) {
            currentEv = ev;
            break;
          }
        }
        setSignalOn(currentEv.signal === "on");
        setActiveTokenIndex(customText ? -1 : currentEv.tokenIndex);

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [ensureAudioContext, markUsedOnce, stopPlayback, textInput],
  );

  useEffect(() => {
    startPlaybackRef.current = startPlayback;
  }, [startPlayback]);

  // =========================================================================
  // Brass Telegraph Key Live Sidetone + Dit/Dah Classifier + Auto-Decode
  // =========================================================================
  const clearKeyTimers = useCallback(() => {
    if (letterGapTimerRef.current !== null) {
      window.clearTimeout(letterGapTimerRef.current);
      letterGapTimerRef.current = null;
    }
    if (wordGapTimerRef.current !== null) {
      window.clearTimeout(wordGapTimerRef.current);
      wordGapTimerRef.current = null;
    }
  }, []);

  const commitKeyBuffer = useCallback(
    (appendWordGapAfter = false) => {
      const pending = keyBufferRef.current;
      let nextMorse = morseInputRef.current.trim();
      if (pending) {
        nextMorse = nextMorse ? `${nextMorse} ${pending}` : pending;
        keyBufferRef.current = "";
        setKeyBuffer("");
        setKeyDecodePreview("");
      }
      if (appendWordGapAfter && nextMorse && !nextMorse.endsWith("/")) {
        nextMorse = `${nextMorse} /`;
      }
      if (nextMorse !== morseInputRef.current.trim()) {
        setMorseInput(nextMorse);
        const decoded = morseToText(nextMorse);
        setTextInput(decoded.text);
        setStatusMessage(
          decoded.text
            ? `Telegraph decoded: "${decoded.text}"`
            : "Telegraph key ready.",
        );
      }
    },
    [],
  );

  const scheduleAutoGapCommit = useCallback(() => {
    clearKeyTimers();
    const u = dotUnitMs(wpmRef.current);
    const letterWait = Math.max(360, Math.min(620, Math.round(u * 4.2)));
    const wordWait = Math.max(950, Math.min(1450, Math.round(u * 9.5)));

    letterGapTimerRef.current = window.setTimeout(() => {
      commitKeyBuffer(false);
    }, letterWait);

    wordGapTimerRef.current = window.setTimeout(() => {
      commitKeyBuffer(true);
    }, wordWait);
  }, [clearKeyTimers, commitKeyBuffer]);

  const appendManualSymbol = useCallback(
    (sym: "." | "-") => {
      stopPlayback();
      markUsedOnce("telegraph_key");
      const nextBuf = `${keyBufferRef.current}${sym}`.slice(0, 8);
      keyBufferRef.current = nextBuf;
      setKeyBuffer(nextBuf);
      const preview =
        nextBuf === "...---..." ? "SOS" : MORSE_TO_CHAR[nextBuf] ?? "?";
      setKeyDecodePreview(preview);
      scheduleAutoGapCommit();
    },
    [markUsedOnce, scheduleAutoGapCommit, stopPlayback],
  );

  const startKeySidetone = useCallback(() => {
    if (!soundEnabledRef.current) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (keyOscRef.current) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequencyRef.current, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.006);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    keyOscRef.current = osc;
    keyGainRef.current = gain;
  }, [ensureAudioContext]);

  const stopKeySidetone = useCallback(() => {
    const ctx = audioCtxRef.current;
    const osc = keyOscRef.current;
    const gain = keyGainRef.current;
    keyOscRef.current = null;
    keyGainRef.current = null;
    if (!osc || !gain || !ctx) return;
    try {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.008);
      osc.stop(now + 0.015);
      window.setTimeout(() => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      }, 40);
    } catch {
      // ignore
    }
  }, []);

  const handleKeyPressDown = useCallback(() => {
    if (keyDownAtRef.current !== null) return;
    stopPlayback();
    clearKeyTimers();
    keyDownAtRef.current = performance.now();
    setKeyPressed(true);
    setSignalOn(true);
    startKeySidetone();

    const thresholdMs = Math.max(145, Math.min(310, dotUnitMs(wpmRef.current) * 2.1));
    const updateHold = () => {
      if (keyDownAtRef.current === null) return;
      const elapsed = performance.now() - keyDownAtRef.current;
      setHoldRatio(Math.min(1, elapsed / thresholdMs));
      keyHoldRafRef.current = requestAnimationFrame(updateHold);
    };
    keyHoldRafRef.current = requestAnimationFrame(updateHold);
  }, [clearKeyTimers, startKeySidetone, stopPlayback]);

  const handleKeyPressUp = useCallback(() => {
    if (keyDownAtRef.current === null) return;
    const pressMs = performance.now() - keyDownAtRef.current;
    keyDownAtRef.current = null;
    if (keyHoldRafRef.current !== null) {
      cancelAnimationFrame(keyHoldRafRef.current);
      keyHoldRafRef.current = null;
    }
    setKeyPressed(false);
    setSignalOn(false);
    setHoldRatio(0);
    stopKeySidetone();

    const symbol = classifyTapDuration(pressMs, wpmRef.current);
    appendManualSymbol(symbol);
  }, [appendManualSymbol, stopKeySidetone]);

  // Global Spacebar binding for the Brass Telegraph Key when not typing in an input/textarea
  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const active = document.activeElement;
      // Let non-telegraph buttons behave normally on Space
      if (active instanceof HTMLButtonElement && active.dataset.telegraphKey !== "true") return;
      e.preventDefault();
      handleKeyPressDown();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      if (keyDownAtRef.current !== null) {
        e.preventDefault();
        handleKeyPressUp();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [handleKeyPressDown, handleKeyPressUp]);

  // =========================================================================
  // Copy, Share, WAV Audio Export & 1080x1350 Vintage Telegram PNG Export
  // =========================================================================
  const handleCopy = useCallback(async (kind: "morse" | "text" | "link") => {
    let payload = "";
    if (kind === "morse") payload = morseInput;
    else if (kind === "text") payload = textInput;
    else {
      const origin = typeof window !== "undefined" ? window.location.origin : "https://randomtopics.app";
      const params = new URLSearchParams();
      if (textInput.trim()) params.set("text", textInput.trim().slice(0, 200));
      params.set("wpm", String(wpm));
      params.set("hz", String(frequency));
      payload = `${origin}${PATH}?${params.toString()}`;
    }

    if (!payload.trim()) {
      setStatusMessage("Nothing to copy yet — type a message first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(payload);
      setCopiedKind(kind);
      setStatusMessage(
        kind === "morse"
          ? "Morse code copied to clipboard."
          : kind === "text"
            ? "Plain text copied to clipboard."
            : "Shareable telegraph link copied.",
      );
      track("copy_result", { tool_type: TOOL_TYPE, share_method: kind });
      window.setTimeout(() => setCopiedKind(null), 1800);
    } catch {
      setStatusMessage("Copy blocked by browser — select the text box to copy manually.");
    }
  }, [frequency, morseInput, textInput, wpm]);

  const handleDownloadWav = useCallback(() => {
    const blob = createMorseWavBlob(textInput, { wpm, frequency });
    if (!blob || blob.size <= 44) {
      setStatusMessage("Enter playable text first to export WAV audio.");
      return;
    }
    setLastWavBytes(blob.size);
    triggerBlobDownload(blob, "morse-code.wav");
    setStatusMessage(`Exported clean WAV audio (${(blob.size / 1024).toFixed(1)} KB, ${wpm} WPM, ${frequency} Hz).`);
    track("morse_code_generator_download", { tool_type: TOOL_TYPE, share_method: "wav" });
    track("toy_play_complete", { tool_type: TOOL_TYPE, share_method: "wav" });
  }, [frequency, textInput, wpm]);

  const handleDownloadPng = useCallback(async () => {
    if (exportingPng) return;
    setExportingPng(true);
    try {
      const blob = await renderMorseTelegramCardBlob({
        text: textInput || "SOS",
        morse: morseInput,
        wpm,
        frequency,
      });
      if (!blob || blob.size <= 0) {
        setStatusMessage("Could not render PNG card in this browser.");
        return;
      }
      setLastPngBytes(blob.size);
      triggerBlobDownload(blob, "morse-telegram-card.png");
      setStatusMessage(`Exported 1080×1350 vintage telegraph PNG (${(blob.size / 1024).toFixed(1)} KB).`);
      track("morse_code_generator_download", { tool_type: TOOL_TYPE, share_method: "png" });
      track("toy_share_card", { tool_type: TOOL_TYPE, share_method: "png" });
    } finally {
      setExportingPng(false);
    }
  }, [exportingPng, frequency, morseInput, textInput, wpm]);

  const handleClearAll = useCallback(() => {
    stopPlayback();
    clearKeyTimers();
    keyBufferRef.current = "";
    setKeyBuffer("");
    setKeyDecodePreview("");
    setTextInput("");
    setMorseInput("");
    setStatusMessage("Cleared — ready for a new message.");
  }, [clearKeyTimers, stopPlayback]);

  const handleKeyBackspace = useCallback(() => {
    clearKeyTimers();
    if (keyBufferRef.current.length > 0) {
      const shortened = keyBufferRef.current.slice(0, -1);
      keyBufferRef.current = shortened;
      setKeyBuffer(shortened);
      setKeyDecodePreview(shortened ? MORSE_TO_CHAR[shortened] ?? "?" : "");
      return;
    }
    const parts = morseInputRef.current.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return;
    parts.pop();
    const nextMorse = parts.join(" ");
    setMorseInput(nextMorse);
    setTextInput(morseToText(nextMorse).text);
  }, [clearKeyTimers]);

  const totalSec = (timeline.totalDurationMs / 1000).toFixed(1);

  return (
    <section
      aria-label="Interactive Morse Code Generator and Brass Telegraph Key"
      className="max-w-4xl mx-auto px-3 sm:px-6 pb-4"
      data-morse-studio
      data-last-wav-bytes={lastWavBytes}
      data-last-png-bytes={lastPngBytes}
    >
      {/* Full-viewport Flashlight Beacon overlay (pure CSS fixed beacon, tap anywhere to close) */}
      {flashlightOpen && (
        <div
          role="region"
          aria-label="Full-screen Morse flashlight blinker"
          onClick={() => setFlashlightOpen(false)}
          className={`fixed inset-0 z-[60] flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-colors duration-75 ${
            signalOn ? "bg-[#fffbeb] text-[#090b12]" : "bg-[#05070e] text-[#f8fafc]"
          }`}
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.25em] opacity-80">
            Morse Flashlight Beacon · {wpm} WPM
          </p>
          <p className="mt-4 text-6xl sm:text-8xl font-black tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
            {activeToken ? (activeToken.isWordGap ? "SPACE" : activeToken.char) : signalOn ? "SIGNAL" : "READY"}
          </p>
          <p className="mt-3 font-mono text-3xl sm:text-5xl font-bold tracking-[0.2em]">
            {activeToken ? activeToken.morse : morseInput.slice(0, 32) || "... --- ..."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => (isPlaying ? stopPlayback() : startPlayback())}
              className="rounded-full border-2 border-amber-400 bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-[#090b12] shadow-lg"
            >
              {isPlaying ? "⏹ Stop Signal" : "▶ Flash Signal"}
            </button>
            <button
              type="button"
              onClick={() => setFlashlightOpen(false)}
              className="rounded-full border border-current/40 bg-black/25 px-5 py-2.5 text-sm font-bold"
            >
              Exit Flashlight (Esc)
            </button>
          </div>
          <p className="mt-6 text-xs opacity-75">Tap anywhere or press Esc to return to the telegraph studio</p>
        </div>
      )}

      {/* Main Vintage Brass + Neon Arcade Studio Shell */}
      <div className="rounded-3xl border border-amber-300/25 bg-[#0c0f1c]/95 p-4 sm:p-6 shadow-[0_20px_70px_rgba(0,0,0,0.55)]">
        {/* 1. Top Beacon Lamp + Playback & Signal Settings Deck */}
        <div className="grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] gap-4 items-stretch">
          {/* Synchronized Fresnel Signal Lamp */}
          <div className="flex flex-col items-center justify-between rounded-2xl border border-amber-300/25 bg-[#080a12] p-3.5 min-h-[156px]">
            <div className="flex w-full items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <span>Signal Lamp</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  signalOn
                    ? "bg-amber-300 text-[#090b12]"
                    : "bg-slate-800 text-slate-200"
                }`}
              >
                {signalOn ? "ON" : "IDLE"}
              </span>
            </div>

            {/* Glowing Fresnel Lamp Lens */}
            <div
              data-testid="morse-signal-lamp"
              data-signal-on={signalOn ? "true" : "false"}
              aria-label={signalOn ? "Signal lamp glowing" : "Signal lamp off"}
              className="my-2 flex h-16 w-16 items-center justify-center rounded-full border-4 border-amber-400/70 transition-all duration-75"
              style={{
                background: signalOn
                  ? "radial-gradient(circle, #ffffff 0%, #fde68a 42%, #f59e0b 80%, #92400e 100%)"
                  : "radial-gradient(circle, #2a2419 0%, #15120c 70%, #090806 100%)",
                boxShadow: signalOn
                  ? "0 0 28px 10px rgba(251, 191, 36, 0.72), 0 0 56px 18px rgba(254, 240, 138, 0.35), inset 0 0 12px #ffffff"
                  : "inset 0 4px 10px rgba(0,0,0,0.8)",
              }}
            >
              <span
                aria-hidden="true"
                className={`h-4 w-4 rounded-full transition-opacity duration-75 ${
                  signalOn ? "bg-white opacity-95" : "bg-amber-200/20 opacity-40"
                }`}
              />
            </div>

            <button
              type="button"
              onClick={() => setFlashlightOpen(true)}
              className="w-full rounded-xl border border-amber-300/35 bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-200 transition-colors hover:bg-amber-400/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              🔦 Flashlight Screen
            </button>
          </div>

          {/* Playback Controls + WPM / Hz Sliders */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/12 bg-[#0a0d18] p-3.5 sm:p-4 min-h-[156px]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="morse-play-btn"
                onClick={() => (isPlaying ? stopPlayback() : startPlayback())}
                className="toy-press inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#fbbf24] bg-gradient-to-r from-[#fcd34d] via-[#fbbf24] to-[#fde047] px-4 py-2 text-sm font-extrabold text-[#090b12] shadow-[0_6px_20px_rgba(245,158,11,0.3)] hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <span aria-hidden="true">{isPlaying ? "⏹" : "▶"}</span>
                <span>{isPlaying ? "Stop" : "Play Audio & Lamp"}</span>
              </button>

              <button
                type="button"
                aria-pressed={soundEnabled}
                data-testid="morse-sound-toggle"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (!next) {
                    stopKeySidetone();
                    if (isPlaying) stopPlayback();
                  }
                  track("toy_sfx_toggle", { tool_type: TOOL_TYPE, enabled: next, locale: "en" });
                }}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  soundEnabled
                    ? "border-cyan-300/50 bg-cyan-400/15 text-cyan-200"
                    : "border-white/20 bg-slate-900 text-slate-200 hover:border-white/35"
                }`}
              >
                <span aria-hidden="true">{soundEnabled ? "🔊" : "🔇"}</span>
                <span>{soundEnabled ? "Sound: ON" : "Sound: Muted"}</span>
              </button>

              <button
                type="button"
                aria-pressed={loopEnabled}
                onClick={() => setLoopEnabled((v) => !v)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                  loopEnabled
                    ? "border-amber-300/60 bg-amber-400/15 text-amber-200"
                    : "border-white/20 bg-slate-900 text-slate-200 hover:border-white/35"
                }`}
              >
                <span aria-hidden="true">🔁</span>
                <span>{loopEnabled ? "Loop: ON" : "Loop: OFF"}</span>
              </button>

              <span className="ml-auto text-xs font-semibold text-slate-300 tabular-nums">
                {totalSec}s · {encoded.ditCount}· / {encoded.dahCount}—
              </span>
            </div>

            {/* Sliders: WPM (5-35) & Frequency (400-900 Hz) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>Speed (WPM)</span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">{wpm} WPM</span>
                </span>
                <input
                  type="range"
                  min={MIN_MORSE_WPM}
                  max={MAX_MORSE_WPM}
                  step={1}
                  value={wpm}
                  onChange={(e) => {
                    stopPlayback();
                    setWpm(clampWpm(Number(e.target.value)));
                  }}
                  aria-label="Morse speed in words per minute"
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </label>

              <label className="block space-y-1">
                <span className="flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>Pitch Frequency</span>
                  <span className="font-mono font-bold text-cyan-300 tabular-nums">{frequency} Hz</span>
                </span>
                <input
                  type="range"
                  min={MIN_MORSE_HZ}
                  max={MAX_MORSE_HZ}
                  step={10}
                  value={frequency}
                  onChange={(e) => {
                    stopPlayback();
                    setFrequency(clampFrequency(Number(e.target.value)));
                  }}
                  aria-label="Morse tone frequency in Hertz"
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </label>
            </div>

            {/* Fixed-height Playback Progress Bar (0 CLS) */}
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-cyan-300 transition-[width] duration-75"
                style={{ width: `${playProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Instant Preset Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300 mr-1">
            Quick Presets:
          </span>
          {MORSE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleTextChange(preset.text)}
              className="rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-100 transition-colors hover:border-amber-300/60 hover:text-amber-200"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="ml-auto rounded-full border border-white/15 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-rose-400/60 hover:text-rose-200"
          >
            Clear
          </button>
        </div>

        {/* 3. Bidirectional Text <-> Morse Code Translators */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="min-w-0 rounded-2xl border border-white/15 bg-[#080b15] p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="morse-plain-text" className="text-xs font-extrabold uppercase tracking-wider text-amber-200">
                Plain Text (English)
              </label>
              <button
                type="button"
                onClick={() => handleCopy("text")}
                className="rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-100 hover:border-cyan-300/60 hover:text-cyan-200"
              >
                {copiedKind === "text" ? "✓ Copied" : "Copy Text"}
              </button>
            </div>
            <textarea
              id="morse-plain-text"
              data-testid="morse-text-input"
              value={textInput}
              onChange={(e) => handleTextChange(e.target.value)}
              rows={4}
              placeholder="Type any message (A–Z, 0–9, punctuation)..."
              className="min-h-[112px] w-full resize-y rounded-xl border border-white/15 bg-[#0d1222] p-3 text-base font-semibold text-[#f8fafc] placeholder:text-slate-400 focus:border-amber-300 focus:outline-none"
            />
          </div>

          <div className="min-w-0 rounded-2xl border border-amber-300/25 bg-[#080b15] p-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="morse-code-field" className="text-xs font-extrabold uppercase tracking-wider text-cyan-200">
                Morse Code (. - / )
              </label>
              <button
                type="button"
                data-testid="morse-copy-morse"
                onClick={() => handleCopy("morse")}
                className="rounded-lg border border-cyan-300/40 bg-cyan-400/15 px-2.5 py-1 text-xs font-bold text-cyan-100 hover:bg-cyan-400/25"
              >
                {copiedKind === "morse" ? "✓ Copied" : "Copy Morse"}
              </button>
            </div>
            <textarea
              id="morse-code-field"
              data-testid="morse-code-input"
              value={morseInput}
              onChange={(e) => handleMorseChange(e.target.value)}
              rows={4}
              spellCheck={false}
              placeholder=".... . .-.. .-.. --- / .-- --- .-. .-.. -.."
              className="min-h-[112px] w-full resize-y rounded-xl border border-white/15 bg-[#0d1222] p-3 font-mono text-base font-bold tracking-wider text-amber-200 placeholder:text-slate-400 focus:border-cyan-300 focus:outline-none"
            />
          </div>
        </div>

        {/* 4. Live Synchronized Character Highlight Strip (Fixed Min-Height -> 0 CLS) */}
        <div className="mt-3.5 rounded-2xl border border-white/12 bg-[#080b15] p-3 min-h-[86px]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
              Live Signal Strip · Click any tile to hear its letter
            </span>
            <span className="text-[11px] font-mono text-amber-200">
              {activeToken
                ? activeToken.isWordGap
                  ? "Playing: WORD GAP (/)"
                  : `Playing: ${activeToken.char} (${activeToken.morse})`
                : `${encoded.tokens.filter((t) => !t.isWordGap).length} chars`}
            </span>
          </div>
          <div
            data-testid="morse-token-strip"
            className="flex flex-wrap gap-1.5 min-h-[44px]"
          >
            {encoded.tokens.length === 0 ? (
              <span className="text-xs text-slate-300 self-center">
                Type text or tap the brass key below to see live Morse tiles.
              </span>
            ) : (
              encoded.tokens.slice(0, 64).map((tok) => {
                const isActive = tok.index === activeTokenIndex;
                if (tok.isWordGap) {
                  return (
                    <span
                      key={tok.index}
                      className={`inline-flex items-center justify-center rounded-lg px-2 py-1 font-mono text-xs font-bold ${
                        isActive
                          ? "bg-amber-300 text-[#090b12]"
                          : "bg-slate-800/80 text-slate-300"
                      }`}
                      title="Word separator"
                    >
                      /
                    </span>
                  );
                }
                return (
                  <button
                    key={tok.index}
                    type="button"
                    disabled={tok.isUnsupported}
                    onClick={() => startPlayback(tok.char)}
                    className={`inline-flex flex-col items-center justify-center rounded-lg border px-2 py-1 min-w-[38px] transition-colors ${
                      isActive
                        ? "border-amber-300 bg-amber-300 text-[#090b12] shadow-[0_0_16px_rgba(251,191,36,0.6)]"
                        : tok.isUnsupported
                          ? "border-rose-400/40 bg-rose-950/50 text-rose-200 cursor-not-allowed"
                          : "border-white/15 bg-slate-900/95 text-[#f8fafc] hover:border-amber-300/60"
                    }`}
                  >
                    <span className="text-xs font-extrabold leading-none">{tok.char}</span>
                    <span
                      className={`mt-1 font-mono text-[11px] font-bold leading-none ${
                        isActive ? "text-[#090b12]" : "text-amber-300"
                      }`}
                    >
                      {tok.morse}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* 5. Vintage Brass Telegraph Key Instrument Deck */}
        <div className="mt-4 rounded-2xl border border-amber-300/30 bg-gradient-to-b from-[#17120c] via-[#110d08] to-[#0b0d16] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-amber-200" style={{ fontFamily: "var(--font-display)" }}>
                Vintage Brass Telegraph Key
              </h2>
              <p className="text-xs text-slate-200">
                Click, touch-hold, or press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-amber-200 border border-white/15">Space</kbd> — short tap = <strong>dit (.)</strong>, long press = <strong>dah (-)</strong>. Auto-decodes on pause.
              </p>
            </div>
            <div className="min-h-[34px] flex items-center rounded-xl border border-amber-300/35 bg-[#080a12] px-3 py-1 font-mono text-xs font-bold text-amber-200">
              {keyBuffer ? (
                <span>
                  Keying: <span className="text-white tracking-widest">{keyBuffer}</span> →{" "}
                  <span className="text-cyan-300">{keyDecodePreview || "?"}</span>
                </span>
              ) : (
                <span className="text-slate-300">Buffer: ready</span>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center">
            {/* Tactile Interactive Brass Straight Key Button */}
            <button
              type="button"
              data-telegraph-key="true"
              data-testid="brass-telegraph-key"
              aria-label="Press and hold vintage brass telegraph key to send Morse code"
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                handleKeyPressDown();
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                handleKeyPressUp();
              }}
              onPointerCancel={handleKeyPressUp}
              onPointerLeave={() => {
                if (keyDownAtRef.current !== null) handleKeyPressUp();
              }}
              onContextMenu={(e) => e.preventDefault()}
              className="group relative w-full max-w-[440px] touch-none select-none rounded-2xl border border-amber-300/35 bg-[#0a0806] p-3 sm:p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300 cursor-pointer"
            >
              <svg
                viewBox="0 0 420 148"
                className="w-full h-auto block overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="brassBar" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="45%" stopColor="#d99b26" />
                    <stop offset="100%" stopColor="#8a5a10" />
                  </linearGradient>
                  <linearGradient id="mahoganyBase" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#4a2515" />
                    <stop offset="55%" stopColor="#2c140a" />
                    <stop offset="100%" stopColor="#180a05" />
                  </linearGradient>
                  <radialGradient id="contactSpark" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                    <stop offset="40%" stopColor="#fde047" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Mahogany base plate */}
                <rect x="24" y="106" width="372" height="30" rx="10" fill="url(#mahoganyBase)" stroke="#c58d2d" strokeWidth="2" />
                <circle cx="48" cy="121" r="5" fill="url(#brassBar)" />
                <circle cx="372" cy="121" r="5" fill="url(#brassBar)" />

                {/* Rear binding posts */}
                <rect x="316" y="76" width="22" height="30" rx="4" fill="url(#brassBar)" />
                <rect x="350" y="84" width="16" height="22" rx="3" fill="url(#brassBar)" />

                {/* Front contact anvil */}
                <rect x="132" y="86" width="28" height="20" rx="4" fill="url(#brassBar)" />
                <circle cx="146" cy="84" r="5" fill="#fef08a" />

                {/* Pivot trunnion stand */}
                <path d="M250 106 L262 66 L286 66 L298 106 Z" fill="url(#brassBar)" stroke="#6b4308" strokeWidth="1.5" />

                {/* Pivoting Brass Lever Arm + Bakelite Knob */}
                <g
                  style={{
                    transformOrigin: "274px 72px",
                    transform: keyPressed ? "rotate(-4.8deg) translateY(3px)" : "rotate(0deg)",
                    transition: "transform 55ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  {/* Brass arm */}
                  <rect x="86" y="61" width="242" height="16" rx="6" fill="url(#brassBar)" stroke="#713f12" strokeWidth="1.5" />
                  {/* Upper contact stud */}
                  <rect x="142" y="75" width="8" height="9" rx="2" fill="#fde68a" />
                  {/* Center pivot bolt */}
                  <circle cx="274" cy="69" r="9" fill="#fef08a" stroke="#78350f" strokeWidth="2" />
                  <circle cx="274" cy="69" r="3" fill="#78350f" />
                  {/* Tension spring screw */}
                  <rect x="296" y="42" width="14" height="20" rx="3" fill="url(#brassBar)" />
                  {/* Knob stem */}
                  <rect x="84" y="45" width="18" height="18" rx="3" fill="url(#brassBar)" />
                  {/* Knurled Bakelite finger knob */}
                  <ellipse cx="93" cy="40" rx="42" ry="13" fill="#18181b" stroke="#fbbf24" strokeWidth="2" />
                  <ellipse cx="93" cy="37" rx="34" ry="8" fill="#27272a" />
                </g>

                {/* Live Contact Spark Glow when pressed */}
                {keyPressed && (
                  <circle cx="146" cy="84" r="24" fill="url(#contactSpark)" />
                )}
              </svg>

              {/* Hold-duration indicator bar (Dit -> Dah threshold) */}
              <div className="mt-2 flex items-center gap-2 text-[11px] font-bold">
                <span className={!keyPressed ? "text-slate-300" : holdRatio < 1 ? "text-cyan-300" : "text-slate-300"}>
                  DIT (.)
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-colors ${
                      holdRatio >= 1 ? "bg-amber-400" : "bg-cyan-400"
                    }`}
                    style={{ width: `${Math.round(holdRatio * 100)}%` }}
                  />
                </div>
                <span className={holdRatio >= 1 ? "text-amber-300" : "text-slate-300"}>
                  DAH (-)
                </span>
              </div>
            </button>

            {/* Precision Mobile / Accessibility Tap Helpers */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => appendManualSymbol(".")}
                className="rounded-xl border border-cyan-300/40 bg-cyan-400/15 px-3.5 py-2 font-mono text-xs font-extrabold text-cyan-100 hover:bg-cyan-400/25"
              >
                + Dit (·)
              </button>
              <button
                type="button"
                onClick={() => appendManualSymbol("-")}
                className="rounded-xl border border-amber-300/45 bg-amber-400/15 px-3.5 py-2 font-mono text-xs font-extrabold text-amber-100 hover:bg-amber-400/25"
              >
                + Dah (—)
              </button>
              <button
                type="button"
                onClick={() => {
                  clearKeyTimers();
                  commitKeyBuffer(false);
                }}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 hover:border-white/35"
              >
                Next Letter
              </button>
              <button
                type="button"
                onClick={() => {
                  clearKeyTimers();
                  commitKeyBuffer(true);
                }}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 hover:border-white/35"
              >
                Word Gap (/)
              </button>
              <button
                type="button"
                onClick={handleKeyBackspace}
                className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-100 hover:border-rose-300/60"
              >
                ⌫ Undo
              </button>
            </div>
          </div>
        </div>

        {/* 6. 1-Click Zero-Upload Export Bar (WAV + 1080x1350 Vintage Telegram PNG + Share) */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="morse-export-wav"
            onClick={handleDownloadWav}
            className="toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-cyan-300/50 bg-cyan-400/20 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-cyan-100 hover:bg-cyan-400/30"
          >
            <span aria-hidden="true">🎵</span>
            <span>Download WAV Audio</span>
          </button>

          <button
            type="button"
            data-testid="morse-export-png"
            disabled={exportingPng}
            onClick={handleDownloadPng}
            className="toy-press inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-amber-300/55 bg-amber-400/20 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-amber-100 hover:bg-amber-400/30 disabled:opacity-60"
          >
            <span aria-hidden="true">📜</span>
            <span>{exportingPng ? "Rendering Card…" : "Download Telegraph PNG (1080×1350)"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy("link")}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-100 hover:border-white/40"
          >
            <span aria-hidden="true">🔗</span>
            <span>{copiedKind === "link" ? "✓ Link Copied" : "Share Link"}</span>
          </button>
        </div>

        {/* Fixed-height live status bar (0 CLS) */}
        <p
          role="status"
          aria-live="polite"
          data-testid="morse-status"
          className="mt-3 min-h-[22px] text-xs font-medium text-slate-200"
        >
          {statusMessage}
        </p>
      </div>

      {/* Bottom 3-Card "Play Next" Discovery Bar (Mediavine PV/visit boost, native <a href>, 0 CLS) */}
      <ToyPlayNextBar
        from={PATH}
        toolType={TOOL_TYPE}
        items={TOY_PLAY_NEXT[PATH]}
        heading="Play Next · More Free Zero-AI Tools"
      />
    </section>
  );
}
