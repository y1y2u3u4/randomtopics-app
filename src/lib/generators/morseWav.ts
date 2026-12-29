// Pure browser-local 16-bit PCM mono WAV synthesizer for International Morse Code.
// Zero watermarks, zero server uploads, zero external audio libraries.
import {
  buildMorseTimeline,
  clampFrequency,
  clampWpm,
  DEFAULT_MORSE_HZ,
  DEFAULT_MORSE_WPM,
} from "./morseCode";

export const DEFAULT_WAV_SAMPLE_RATE = 44100;
const MAX_WAV_DURATION_MS = 60_000;
const LEAD_SILENCE_MS = 120;
const TRAIL_SILENCE_MS = 180;
const RAMP_SECONDS = 0.005; // 5ms raised-cosine envelope eliminates clicks

export interface MorseWavOptions {
  wpm?: number;
  frequency?: number;
  sampleRate?: number;
  volume?: number;
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

/**
 * Synthesize a valid uncompressed 16-bit PCM mono WAV file directly into bytes.
 * Returns empty Uint8Array when the input produces no playable Morse symbols.
 */
export function encodeMorseToWavBytes(text: string, options: MorseWavOptions = {}): Uint8Array {
  const wpm = clampWpm(options.wpm ?? DEFAULT_MORSE_WPM);
  const frequency = clampFrequency(options.frequency ?? DEFAULT_MORSE_HZ);
  const sampleRate = Math.max(8000, Math.min(48000, Math.round(options.sampleRate ?? DEFAULT_WAV_SAMPLE_RATE)));
  const volume = Math.max(0.1, Math.min(0.95, options.volume ?? 0.65));

  const timeline = buildMorseTimeline(text, wpm);
  if (timeline.events.length === 0 || timeline.totalDurationMs <= 0) {
    return new Uint8Array(0);
  }

  const clampedContentMs = Math.min(timeline.totalDurationMs, MAX_WAV_DURATION_MS);
  const totalMs = LEAD_SILENCE_MS + clampedContentMs + TRAIL_SILENCE_MS;
  const totalSamples = Math.max(1, Math.ceil((totalMs / 1000) * sampleRate));
  const dataBytes = totalSamples * 2; // 16-bit mono
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  // Standard 44-byte RIFF WAVE PCM header
  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeAscii(view, 36, "data");
  view.setUint32(40, dataBytes, true);

  const rampSamples = Math.max(1, Math.floor(sampleRate * RAMP_SECONDS));
  const twoPiFreq = 2 * Math.PI * frequency;
  const maxAmp = 32767 * volume;

  for (const ev of timeline.events) {
    if (ev.signal !== "on") continue;
    if (ev.startMs >= clampedContentMs) break;

    const startSec = (LEAD_SILENCE_MS + ev.startMs) / 1000;
    const endSec = (LEAD_SILENCE_MS + Math.min(ev.endMs, clampedContentMs)) / 1000;
    const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
    const endIdx = Math.min(totalSamples, Math.ceil(endSec * sampleRate));
    const segLen = endIdx - startIdx;
    if (segLen <= 0) continue;

    const effRamp = Math.min(rampSamples, Math.floor(segLen / 2));
    for (let i = 0; i < segLen; i++) {
      let env = 1;
      if (i < effRamp) {
        env = 0.5 * (1 - Math.cos((Math.PI * i) / effRamp));
      } else if (i >= segLen - effRamp) {
        const tail = segLen - 1 - i;
        env = 0.5 * (1 - Math.cos((Math.PI * tail) / effRamp));
      }
      const t = i / sampleRate;
      const sample = Math.round(Math.sin(twoPiFreq * t) * maxAmp * env);
      view.setInt16(44 + (startIdx + i) * 2, sample, true);
    }
  }

  return new Uint8Array(buffer);
}

/** Create a browser Blob (`audio/wav`) ready for instant 1-click download. */
export function createMorseWavBlob(text: string, options: MorseWavOptions = {}): Blob | null {
  const bytes = encodeMorseToWavBytes(text, options);
  if (bytes.byteLength <= 44) return null;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: "audio/wav" });
}
