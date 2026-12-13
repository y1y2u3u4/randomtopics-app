"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import { PASSPHRASE_WORDS } from "@/data/passphraseWords";
import {
  BATCH_SIZES,
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_RANDOM_OPTIONS,
  MAX_PASSPHRASE_WORDS,
  MAX_PASSWORD_LENGTH,
  MIN_PASSPHRASE_WORDS,
  MIN_PASSWORD_LENGTH,
  PASSPHRASE_SEPARATORS,
  evaluatePasswordStrength,
  generatePasswordBatch,
  type BatchSize,
  type PassphraseOptions,
  type PassphraseSeparator,
  type PasswordMode,
  type RandomPasswordOptions,
  type StrengthLevel,
} from "@/lib/generators/randomPassword";

interface HistoryEntry {
  id: number;
  value: string;
  mode: PasswordMode;
  entropyBits: number;
  label: string;
}

const LENGTH_PRESETS = [12, 16, 24, 32] as const;
const WORD_PRESETS = [3, 4, 5, 6, 8] as const;
const MAX_HISTORY_ITEMS = 20;
const EMPTY_PASSWORDS: readonly string[] = [];

let cachedInitialPasswords: readonly string[] | null = null;

function subscribeNoop(): () => void {
  return () => {};
}

function getServerInitialPasswords(): readonly string[] {
  return EMPTY_PASSWORDS;
}

function getClientInitialPasswords(): readonly string[] {
  if (cachedInitialPasswords === null) {
    try {
      cachedInitialPasswords = generatePasswordBatch(
        "random",
        DEFAULT_RANDOM_OPTIONS,
        DEFAULT_PASSPHRASE_OPTIONS,
        1,
      );
    } catch {
      cachedInitialPasswords = EMPTY_PASSWORDS;
    }
  }
  return cachedInitialPasswords;
}

const STRENGTH_STYLES: Record<
  StrengthLevel,
  { badge: string; bar: string; width: string }
> = {
  weak: {
    badge: "border-rose-400/40 bg-rose-500/15 text-rose-300",
    bar: "bg-rose-400",
    width: "25%",
  },
  fair: {
    badge: "border-amber-400/40 bg-amber-500/15 text-amber-300",
    bar: "bg-amber-400",
    width: "52%",
  },
  strong: {
    badge: "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
    bar: "bg-emerald-400",
    width: "78%",
  },
  "very-strong": {
    badge: "border-[var(--neon-cyan)]/50 bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]",
    bar: "bg-gradient-to-r from-[var(--neon-cyan)] to-emerald-400",
    width: "100%",
  },
};

function renderHighlightedPassword(password: string) {
  return Array.from(password).map((ch, idx) => {
    if (ch >= "0" && ch <= "9") {
      return (
        <span key={idx} className="text-[var(--neon-cyan)]">
          {ch}
        </span>
      );
    }
    if ((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z") || ch === " ") {
      return <span key={idx}>{ch}</span>;
    }
    return (
      <span key={idx} className="text-[var(--neon-pink)]">
        {ch}
      </span>
    );
  });
}

export default function RandomPasswordGenerator() {
  const initialPasswords = useSyncExternalStore(
    subscribeNoop,
    getClientInitialPasswords,
    getServerInitialPasswords,
  );

  const [mode, setMode] = useState<PasswordMode>("random");
  const [batchSize, setBatchSize] = useState<BatchSize>(1);
  const [randomOpts, setRandomOpts] = useState<RandomPasswordOptions>(
    DEFAULT_RANDOM_OPTIONS,
  );
  const [passphraseOpts, setPassphraseOpts] = useState<PassphraseOptions>(
    DEFAULT_PASSPHRASE_OPTIONS,
  );
  const [generated, setGenerated] = useState<readonly string[] | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [initialHistoryCleared, setInitialHistoryCleared] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const nextIdRef = useRef(1);
  const copyTimerRef = useRef<number | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const passwords = generated ?? initialPasswords;

  const strength = useMemo(
    () => evaluatePasswordStrength(mode, randomOpts, passphraseOpts),
    [mode, randomOpts, passphraseOpts],
  );

  const initialStrength = useMemo(
    () =>
      evaluatePasswordStrength(
        "random",
        DEFAULT_RANDOM_OPTIONS,
        DEFAULT_PASSPHRASE_OPTIONS,
      ),
    [],
  );

  const sessionHistory = useMemo<HistoryEntry[]>(() => {
    if (initialHistoryCleared || initialPasswords.length === 0) {
      return history;
    }
    const existing = new Set(history.map((item) => item.value));
    const seedEntries: HistoryEntry[] = initialPasswords
      .filter((val) => !existing.has(val))
      .map((val, index) => ({
        id: -(index + 1),
        value: val,
        mode: "random",
        entropyBits: initialStrength.entropyBits,
        label: initialStrength.label,
      }));
    return [...history, ...seedEntries].slice(0, MAX_HISTORY_ITEMS);
  }, [history, initialHistoryCleared, initialPasswords, initialStrength]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 2400);
  }, []);

  const runGenerate = useCallback(
    (
      nextMode: PasswordMode,
      nextRandom: RandomPasswordOptions,
      nextPassphrase: PassphraseOptions,
      nextBatch: BatchSize,
      emitTrack: boolean,
    ) => {
      try {
        const batch = generatePasswordBatch(
          nextMode,
          nextRandom,
          nextPassphrase,
          nextBatch,
        );
        const metric = evaluatePasswordStrength(
          nextMode,
          nextRandom,
          nextPassphrase,
        );
        setGenerated(batch);
        setError(null);
        setHistory((prev) => {
          const freshEntries: HistoryEntry[] = batch.map((val) => ({
            id: nextIdRef.current++,
            value: val,
            mode: nextMode,
            entropyBits: metric.entropyBits,
            label: metric.label,
          }));
          return [...freshEntries, ...prev].slice(0, MAX_HISTORY_ITEMS);
        });
        if (emitTrack) {
          // Never send password strings to analytics — only non-sensitive counts/mode.
          track("generate_success", {
            generator: "random-password-generator",
            mode: nextMode,
            count: batch.length,
          });
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not generate password in this browser.",
        );
      }
    },
    [],
  );

  const handleCopy = useCallback(
    async (value: string, key: string, message: string, count = 1) => {
      const ok = await copyText(value);
      if (ok) {
        setCopiedKey(key);
        showFeedback(message);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
        track("copy_result", {
          generator: "random-password-generator",
          mode,
          count,
        });
      } else {
        showFeedback("Clipboard blocked — select and copy manually.");
      }
    },
    [mode, showFeedback],
  );

  const handleModeChange = (nextMode: PasswordMode) => {
    setMode(nextMode);
    runGenerate(nextMode, randomOpts, passphraseOpts, batchSize, true);
  };

  const handleBatchChange = (nextBatch: BatchSize) => {
    setBatchSize(nextBatch);
    runGenerate(mode, randomOpts, passphraseOpts, nextBatch, true);
  };

  const updateRandomOpts = (patch: Partial<RandomPasswordOptions>) => {
    const next = { ...randomOpts, ...patch };
    const enabledCount = [
      next.uppercase,
      next.lowercase,
      next.numbers,
      next.symbols,
    ].filter(Boolean).length;
    if (enabledCount === 0) {
      showFeedback("Keep at least one character set enabled.");
      return;
    }
    setRandomOpts(next);
    runGenerate("random", next, passphraseOpts, batchSize, true);
  };

  const updatePassphraseOpts = (patch: Partial<PassphraseOptions>) => {
    const next = { ...passphraseOpts, ...patch };
    setPassphraseOpts(next);
    runGenerate("passphrase", randomOpts, next, batchSize, true);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setInitialHistoryCleared(true);
    showFeedback("Cleared in-memory session history.");
  };

  const strengthStyle = STRENGTH_STYLES[strength.level];
  const enabledCharsetCount = [
    randomOpts.uppercase,
    randomOpts.lowercase,
    randomOpts.numbers,
    randomOpts.symbols,
  ].filter(Boolean).length;

  return (
    <section
      aria-label="Random password generator"
      className="max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-5"
    >
      <div className="glass-card p-4 sm:p-7 space-y-5">
        {/* 1. Mode Switcher */}
        <div
          className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-[var(--bg-secondary)] p-1.5"
          role="group"
          aria-label="Password generation mode"
        >
          <button
            type="button"
            data-password-mode="random"
            aria-pressed={mode === "random"}
            onClick={() => handleModeChange("random")}
            className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              mode === "random"
                ? "bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40"
                : "text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)]"
            }`}
          >
            🔐 Random Characters
          </button>
          <button
            type="button"
            data-password-mode="passphrase"
            aria-pressed={mode === "passphrase"}
            onClick={() => handleModeChange("passphrase")}
            className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold transition-all ${
              mode === "passphrase"
                ? "bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)] border border-[var(--neon-cyan)]/40"
                : "text-[var(--text-secondary)] border border-transparent hover:text-[var(--text-primary)]"
            }`}
          >
            🧠 Memorable Passphrase
          </button>
        </div>

        {/* 2. Primary Password Display + Quick Actions */}
        <div className="rounded-2xl border border-white/15 bg-[#080912]/90 p-4 sm:p-5 space-y-4">
          {passwords.length <= 1 ? (
            <div className="space-y-3">
              <div
                data-password-output
                className="min-h-[3.25rem] flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3"
              >
                <code className="min-w-0 flex-1 font-mono text-base sm:text-xl font-bold tracking-wide text-[var(--text-primary)] break-all select-all">
                  {passwords[0]
                    ? renderHighlightedPassword(passwords[0])
                    : "Generating locally via Web Crypto…"}
                </code>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  data-copy-primary
                  disabled={!passwords[0]}
                  onClick={() =>
                    passwords[0] &&
                    handleCopy(
                      passwords[0],
                      "primary",
                      "Password copied to clipboard!",
                      1,
                    )
                  }
                  className="flex-1 sm:flex-none rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-5 py-2.5 text-sm font-bold text-[#07070c] shadow-lg hover:opacity-95 active:scale-[0.99] transition-all disabled:opacity-50"
                >
                  {copiedKey === "primary" ? "✓ Copied!" : "📋 Copy Password"}
                </button>
                <button
                  type="button"
                  data-generate-password
                  onClick={() =>
                    runGenerate(mode, randomOpts, passphraseOpts, batchSize, true)
                  }
                  className="flex-1 sm:flex-none rounded-xl border border-white/20 bg-[var(--bg-secondary)] px-4 py-2.5 text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                >
                  ↻ Generate New
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                  {passwords.length} Generated{" "}
                  {mode === "random" ? "Passwords" : "Passphrases"}
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-copy-all
                    onClick={() =>
                      handleCopy(
                        passwords.join("\n"),
                        "copy-all",
                        `Copied all ${passwords.length} passwords!`,
                        passwords.length,
                      )
                    }
                    className="rounded-xl bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-pink)] px-4 py-2 text-xs sm:text-sm font-bold text-[#07070c] shadow-lg hover:opacity-95 transition-all"
                  >
                    {copiedKey === "copy-all"
                      ? `✓ Copied All (${passwords.length})`
                      : `📋 Copy All (${passwords.length})`}
                  </button>
                  <button
                    type="button"
                    data-generate-password
                    onClick={() =>
                      runGenerate(
                        mode,
                        randomOpts,
                        passphraseOpts,
                        batchSize,
                        true,
                      )
                    }
                    className="rounded-xl border border-white/20 bg-[var(--bg-secondary)] px-3.5 py-2 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    ↻ Regenerate {passwords.length}
                  </button>
                </div>
              </div>

              <ul
                data-password-batch-list
                className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]"
              >
                {passwords.map((pwd, idx) => {
                  const key = `batch-${idx}`;
                  return (
                    <li
                      key={`${idx}-${pwd}`}
                      className="flex items-center justify-between gap-2.5 px-3 py-2.5 min-w-0"
                    >
                      <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <code
                        data-password-item
                        className="min-w-0 flex-1 font-mono text-xs sm:text-sm font-semibold text-[var(--text-primary)] break-all select-all"
                      >
                        {renderHighlightedPassword(pwd)}
                      </code>
                      <button
                        type="button"
                        data-copy-item
                        aria-label={`Copy password ${idx + 1}`}
                        onClick={() =>
                          handleCopy(pwd, key, `Copied password #${idx + 1}!`, 1)
                        }
                        className="shrink-0 rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                      >
                        {copiedKey === key ? "✓" : "Copy"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Strength Bar + Live Metrics */}
          <div className="space-y-2.5 pt-1" data-password-metrics>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-300 ${strengthStyle.bar}`}
                style={{ width: strengthStyle.width }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Strength
                </p>
                <span
                  data-strength-badge
                  className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold ${strengthStyle.badge}`}
                >
                  {strength.label}
                </span>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Entropy
                </p>
                <p
                  data-entropy-bits
                  className="mt-0.5 text-sm sm:text-base font-extrabold text-[var(--neon-cyan)] tabular-nums"
                >
                  {strength.entropyBits.toFixed(1)} bits
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Offline Crack
                </p>
                <p
                  data-crack-time
                  className="mt-0.5 text-sm sm:text-base font-extrabold text-[var(--text-primary)] tabular-nums"
                >
                  {strength.crackTime}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  {mode === "random" ? "Char Pool" : "Wordlist"}
                </p>
                <p className="mt-0.5 text-sm sm:text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                  {mode === "random"
                    ? `${strength.poolSize} chars`
                    : `${PASSPHRASE_WORDS.length} words`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Mode-Specific Controls */}
        {mode === "random" ? (
          <div className="space-y-4">
            {/* Length Slider + Quick Presets */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="password-length-slider"
                  className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]"
                >
                  Password Length
                </label>
                <div className="flex items-center gap-1.5">
                  {LENGTH_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      data-length-preset={preset}
                      aria-pressed={randomOpts.length === preset}
                      onClick={() => updateRandomOpts({ length: preset })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-colors tabular-nums ${
                        randomOpts.length === preset
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                  <span
                    data-length-value
                    className="ml-1 rounded-lg border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-2.5 py-1 text-sm font-extrabold text-[var(--neon-cyan)] tabular-nums"
                  >
                    {randomOpts.length}
                  </span>
                </div>
              </div>

              <input
                id="password-length-slider"
                data-length-slider
                type="range"
                min={MIN_PASSWORD_LENGTH}
                max={MAX_PASSWORD_LENGTH}
                step={1}
                value={randomOpts.length}
                onChange={(e) =>
                  updateRandomOpts({ length: Number(e.target.value) })
                }
                className="w-full accent-[var(--neon-cyan)] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
                <span>{MIN_PASSWORD_LENGTH} chars</span>
                <span>Recommended: 16–24</span>
                <span>{MAX_PASSWORD_LENGTH} chars</span>
              </div>
            </div>

            {/* Character Set Toggles */}
            <fieldset className="space-y-2.5">
              <legend className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Character Sets (each enabled set guaranteed at least once)
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {(
                  [
                    {
                      key: "uppercase",
                      label: "Uppercase (A–Z)",
                      sample: "ABC",
                      checked: randomOpts.uppercase,
                    },
                    {
                      key: "lowercase",
                      label: "Lowercase (a–z)",
                      sample: "abc",
                      checked: randomOpts.lowercase,
                    },
                    {
                      key: "numbers",
                      label: "Numbers (0–9)",
                      sample: "123",
                      checked: randomOpts.numbers,
                    },
                    {
                      key: "symbols",
                      label: "Symbols (!@#$...)",
                      sample: "!@#",
                      checked: randomOpts.symbols,
                    },
                  ] as const
                ).map((opt) => {
                  const locked = opt.checked && enabledCharsetCount === 1;
                  return (
                    <label
                      key={opt.key}
                      className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                        opt.checked
                          ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] text-[var(--text-primary)]"
                          : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          data-toggle={opt.key}
                          checked={opt.checked}
                          disabled={locked}
                          onChange={(e) =>
                            updateRandomOpts({ [opt.key]: e.target.checked })
                          }
                          className="h-4 w-4 accent-[var(--neon-cyan)]"
                        />
                        <span className="font-semibold">{opt.label}</span>
                      </span>
                      <span className="font-mono text-xs text-[var(--text-muted)]">
                        {opt.sample}
                      </span>
                    </label>
                  );
                })}
              </div>

              <label
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                  randomOpts.excludeAmbiguous
                    ? "border-[var(--neon-pink)]/45 bg-[rgba(255,45,149,0.08)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    data-toggle="excludeAmbiguous"
                    checked={randomOpts.excludeAmbiguous}
                    onChange={(e) =>
                      updateRandomOpts({ excludeAmbiguous: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--neon-pink)]"
                  />
                  <span className="font-semibold">
                    Exclude Ambiguous Characters
                  </span>
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  0 O 1 l I
                </span>
              </label>
            </fieldset>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Word Count Slider + Quick Presets */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="passphrase-words-slider"
                  className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]"
                >
                  Word Count ({PASSPHRASE_WORDS.length}-word list)
                </label>
                <div className="flex items-center gap-1.5">
                  {WORD_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      data-word-preset={preset}
                      aria-pressed={passphraseOpts.wordCount === preset}
                      onClick={() => updatePassphraseOpts({ wordCount: preset })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition-colors tabular-nums ${
                        passphraseOpts.wordCount === preset
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.14)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                  <span
                    data-word-count-value
                    className="ml-1 rounded-lg border border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] px-2.5 py-1 text-sm font-extrabold text-[var(--neon-cyan)] tabular-nums"
                  >
                    {passphraseOpts.wordCount}
                  </span>
                </div>
              </div>

              <input
                id="passphrase-words-slider"
                data-word-count-slider
                type="range"
                min={MIN_PASSPHRASE_WORDS}
                max={MAX_PASSPHRASE_WORDS}
                step={1}
                value={passphraseOpts.wordCount}
                onChange={(e) =>
                  updatePassphraseOpts({ wordCount: Number(e.target.value) })
                }
                className="w-full accent-[var(--neon-cyan)] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
                <span>{MIN_PASSPHRASE_WORDS} words</span>
                <span>Recommended: 5–7 words</span>
                <span>{MAX_PASSPHRASE_WORDS} words</span>
              </div>
            </div>

            {/* Separator Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Word Separator
              </span>
              <div
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                role="group"
                aria-label="Passphrase word separator"
              >
                {PASSPHRASE_SEPARATORS.map((sep) => {
                  const active = passphraseOpts.separator === sep.value;
                  return (
                    <button
                      key={sep.value}
                      type="button"
                      data-separator={sep.value === " " ? "space" : sep.value}
                      aria-pressed={active}
                      onClick={() =>
                        updatePassphraseOpts({
                          separator: sep.value as PassphraseSeparator,
                        })
                      }
                      className={`rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold border transition-colors ${
                        active
                          ? "border-[var(--neon-cyan)] bg-[rgba(0,229,255,0.12)] text-[var(--neon-cyan)]"
                          : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                      }`}
                    >
                      {sep.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Capitalize & Trailing Number Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                  passphraseOpts.capitalize
                    ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    data-toggle="capitalize"
                    checked={passphraseOpts.capitalize}
                    onChange={(e) =>
                      updatePassphraseOpts({ capitalize: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--neon-cyan)]"
                  />
                  <span className="font-semibold">Capitalize Words</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  Title
                </span>
              </label>

              <label
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                  passphraseOpts.includeNumber
                    ? "border-[var(--neon-cyan)]/40 bg-[rgba(0,229,255,0.08)] text-[var(--text-primary)]"
                    : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    data-toggle="includeNumber"
                    checked={passphraseOpts.includeNumber}
                    onChange={(e) =>
                      updatePassphraseOpts({ includeNumber: e.target.checked })
                    }
                    className="h-4 w-4 accent-[var(--neon-cyan)]"
                  />
                  <span className="font-semibold">Add Number at End</span>
                </span>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  0–9
                </span>
              </label>
            </div>
          </div>
        )}

        {/* 4. Batch Size Selector (1 / 5 / 10) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Password batch count"
          >
            <span className="text-xs font-bold uppercase tracking-widest text-[var(--text-muted)] mr-1">
              Batch:
            </span>
            {BATCH_SIZES.map((size) => {
              const active = batchSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  data-batch-size={size}
                  aria-pressed={active}
                  onClick={() => handleBatchChange(size)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-semibold border transition-all tabular-nums ${
                    active
                      ? "border-[var(--neon-pink)] bg-[rgba(255,45,149,0.14)] text-[var(--text-primary)]"
                      : "border-white/10 bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-white/25"
                  }`}
                >
                  {size === 1 ? "1 Password" : `${size} Passwords`}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-[var(--text-muted)]">
            Color key: letters ·{" "}
            <span className="text-[var(--neon-cyan)]">digits</span> ·{" "}
            <span className="text-[var(--neon-pink)]">symbols</span>
          </span>
        </div>

        {/* 5. Zero-Transmission Privacy Notice */}
        <div
          data-privacy-badge
          className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-xs text-emerald-200/90 flex items-start gap-2"
        >
          <span aria-hidden="true" className="shrink-0">
            🛡️
          </span>
          <p>
            <strong>100% Private &amp; Local:</strong>{" "}
            {"Generated locally via Web Crypto — never sent over network or saved to disk."}
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
          >
            {error}
          </p>
        )}

        <p
          role="status"
          aria-live="polite"
          className="min-h-[1.25rem] text-xs font-semibold text-[var(--neon-cyan)]"
        >
          {feedback ?? ""}
        </p>
      </div>

      {/* 6. In-Memory Session History */}
      <div
        className="glass-card p-4 sm:p-6 space-y-3"
        data-session-history
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Session History ({sessionHistory.length})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Kept in temporary tab memory only — never written to localStorage
              or sent to any server.
            </p>
          </div>
          {sessionHistory.length > 0 && (
            <button
              type="button"
              data-clear-history
              onClick={handleClearHistory}
              className="rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-white/30 transition-colors"
            >
              Clear History
            </button>
          )}
        </div>

        {sessionHistory.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-white/[0.02] px-3.5 py-4 text-xs text-[var(--text-muted)] text-center">
            No passwords in session history yet. Generate a password above to
            see it here temporarily.
          </p>
        ) : (
          <ul className="max-h-64 overflow-y-auto divide-y divide-white/10 rounded-xl border border-white/10 bg-white/[0.02]">
            {sessionHistory.map((item) => {
              const key = `hist-${item.id}`;
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 min-w-0"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <code className="block font-mono text-xs sm:text-sm text-[var(--text-primary)] break-all select-all">
                      {renderHighlightedPassword(item.value)}
                    </code>
                    <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                      {item.mode === "random" ? "Random" : "Passphrase"} ·{" "}
                      {item.entropyBits.toFixed(1)} bits ({item.label})
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Copy password from history"
                    onClick={() =>
                      handleCopy(
                        item.value,
                        key,
                        "Copied password from history!",
                        1,
                      )
                    }
                    className="shrink-0 rounded-lg border border-white/15 bg-[var(--bg-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === key ? "✓" : "Copy"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
