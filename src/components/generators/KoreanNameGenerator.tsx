"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { newSeed } from "@/lib/randomGenerators";
import { track } from "@/lib/track";
import {
  KO_MEANING_TAGS,
  generateKoreanNameFromInput,
  generateRandomKoreanNames,
  type KoreanGender,
  type KoreanMeaningTag,
  type KoreanNameResult,
} from "@/lib/generators/korean";
import { downloadNameShareCard, speakText } from "@/lib/generators/nameCardCanvas";

export interface KoreanNameStrings {
  modeRandom: string;
  modeFromName: string;
  nameLabel: string;
  namePlaceholder: string;
  nameRequiredHint: string;
  genderLabel: string;
  all: string;
  genders: Record<KoreanGender, string>;
  meaningLabel: string;
  generateBtn: string;
  againBtn: string;
  listenBtn: string;
  noVoiceHint: string;
  downloadBtn: string;
  copyBtn: string;
  copiedBtn: string;
  surnameTag: string;
  givenTag: string;
  cardBadge: string;
  deterministicHint: string;
}

export const KOREAN_STRINGS_EN: KoreanNameStrings = {
  modeRandom: "Random names",
  modeFromName: "From your name",
  nameLabel: "Your name",
  namePlaceholder: "e.g. Emma, Noah, Siti",
  nameRequiredHint: "Enter your name to generate your Korean name.",
  genderLabel: "Gender",
  all: "All",
  genders: { m: "Male", f: "Female", n: "Neutral" },
  meaningLabel: "Filter by meaning",
  generateBtn: "Generate",
  againBtn: "Roll again",
  listenBtn: "Listen",
  noVoiceHint: "No Korean voice installed on this device — use the romanization above.",
  downloadBtn: "Download image",
  copyBtn: "Copy",
  copiedBtn: "Copied ✓",
  surnameTag: "Family name",
  givenTag: "Given name",
  cardBadge: "Korean Name",
  deterministicHint: "Same name + filters always return the same Korean name.",
};

export const KOREAN_STRINGS_ID: KoreanNameStrings = {
  modeRandom: "Nama acak",
  modeFromName: "Dari namamu",
  nameLabel: "Namamu",
  namePlaceholder: "cth. Rina, Budi, Dinda",
  nameRequiredHint: "Masukkan namamu dulu untuk mendapatkan nama Korea.",
  genderLabel: "Jenis kelamin",
  all: "Semua",
  genders: { m: "Laki-laki", f: "Perempuan", n: "Netral" },
  meaningLabel: "Nama Korea berdasarkan arti",
  generateBtn: "Buat nama",
  againBtn: "Acak lagi",
  listenBtn: "Dengar bacaan",
  noVoiceHint: "Perangkat ini belum punya suara Korea — ikuti romanisasi di atas.",
  downloadBtn: "Unduh gambar",
  copyBtn: "Salin",
  copiedBtn: "Tersalin ✓",
  surnameTag: "Marga",
  givenTag: "Nama depan",
  cardBadge: "Nama Korea",
  deterministicHint: "Nama + filter yang sama selalu menghasilkan nama Korea yang sama.",
};

interface Props {
  locale: "en" | "id";
  strings?: KoreanNameStrings;
}

export default function KoreanNameGenerator({ locale, strings }: Props) {
  const s = strings ?? (locale === "id" ? KOREAN_STRINGS_ID : KOREAN_STRINGS_EN);
  const [mode, setMode] = useState<"random" | "name">("random");
  const [inputName, setInputName] = useState("");
  const [gender, setGender] = useState<KoreanGender | "all">("all");
  const [tag, setTag] = useState<KoreanMeaningTag | "all">("all");
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<KoreanNameResult[]>(() =>
    generateRandomKoreanNames({ count: 5, gender: "all", tag: "all", seed: 1 }),
  );
  const [error, setError] = useState("");
  const [voiceWarningKey, setVoiceWarningKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const meaningOf = (item: { meaning_en: string; meaning_id: string }) =>
    locale === "id" ? item.meaning_id : item.meaning_en;

  const runRandom = (nextGender: KoreanGender | "all" = gender, nextTag: KoreanMeaningTag | "all" = tag) => {
    setError("");
    setVoiceWarningKey(null);
    const list = generateRandomKoreanNames({ count: 5, gender: nextGender, tag: nextTag, seed: newSeed() });
    setResults(list);
    track("generate_success", {
      tool_type: "korean_name_generator",
      result_count: list.length,
      result_source: "editorial_pool",
      locale,
    });
  };

  const runFromName = (nextAttempt: number) => {
    const trimmed = inputName.trim();
    if (!trimmed) {
      setError(s.nameRequiredHint);
      return;
    }
    setError("");
    setVoiceWarningKey(null);
    setAttempt(nextAttempt);
    const out = generateKoreanNameFromInput({ name: trimmed, gender, tag, attempt: nextAttempt });
    setResults([out]);
    track("generate_success", {
      tool_type: "korean_name_generator",
      result_count: 1,
      result_source: "editorial_pool",
      locale,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "name") {
      runFromName(0);
    } else {
      runRandom();
    }
  };

  const handleListen = (r: KoreanNameResult, key: string) => {
    const res = speakText(r.hangulFull, "ko-KR", 0.85);
    setVoiceWarningKey(res.ok ? null : key);
  };

  const handleDownload = (r: KoreanNameResult) => {
    downloadNameShareCard({
      badge: s.cardBadge,
      nativeName: r.hangulFull,
      romanized: r.rrFull,
      subline: r.hanjaFull ? `Hanja: ${r.hanjaFull}` : undefined,
      meanings: [
        {
          label: `${r.surname.hangul} (${r.surname.rr} · ${r.surname.hanja}) — ${s.surnameTag}`,
          text: meaningOf(r.surname),
        },
        {
          label: `${r.given.hangul} (${r.given.rr}${r.given.hanja ? ` · ${r.given.hanja}` : ""}) — ${s.givenTag}`,
          text: meaningOf(r.given),
        },
      ],
      filename: `korean-name-${r.rrFull.toLowerCase().replace(/\s+/g, "-")}.png`,
    });
    track("share_click", { tool_type: "korean_name_generator", locale });
  };

  const handleCopy = async (r: KoreanNameResult, key: string) => {
    const text = `${r.hangulFull} (${r.rrFull})${r.hanjaFull ? ` [${r.hanjaFull}]` : ""} — ${meaningOf(r.given)} · ${r.surname.rr}: ${meaningOf(r.surname)}`;
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
    track("copy_result", { tool_type: "korean_name_generator", locale });
  };

  const chip = (active: boolean) =>
    `text-sm px-3.5 py-1.5 rounded-lg border transition-all ${
      active
        ? "border-[var(--neon-cyan)] text-[var(--neon-cyan)] bg-[rgba(0,229,255,0.08)]"
        : "border-[rgba(255,255,255,0.08)] text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/40"
    }`;

  return (
    <section id="tool" className="max-w-4xl mx-auto px-4 sm:px-6 scroll-mt-20">
      <div className="glass-card p-5 sm:p-8">
        <div className="flex flex-wrap gap-2 mb-5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "random"}
            onClick={() => {
              setMode("random");
              setError("");
            }}
            className={chip(mode === "random")}
          >
            🎲 {s.modeRandom}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "name"}
            onClick={() => {
              setMode("name");
              setError("");
            }}
            className={chip(mode === "name")}
          >
            ✨ {s.modeFromName}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "name" && (
            <label className="block">
              <span className="block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">
                {s.nameLabel} *
              </span>
              <input
                type="text"
                value={inputName}
                onChange={(e) => {
                  setInputName(e.target.value);
                  if (error) setError("");
                }}
                placeholder={s.namePlaceholder}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
                required
              />
            </label>
          )}

          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{s.genderLabel}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGender("all")}
                className={chip(gender === "all")}
                aria-pressed={gender === "all"}
              >
                {s.all}
              </button>
              {(["m", "f", "n"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={chip(gender === g)}
                  aria-pressed={gender === g}
                >
                  {s.genders[g]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{s.meaningLabel}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTag("all")}
                className={chip(tag === "all")}
                aria-pressed={tag === "all"}
              >
                {s.all}
              </button>
              {KO_MEANING_TAGS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTag(t.id)}
                  className={chip(tag === t.id)}
                  aria-pressed={tag === t.id}
                >
                  {locale === "id" ? t.idLabel : t.en}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button type="submit" className="btn-generate">
              <span aria-hidden="true">🇰🇷</span> {s.generateBtn}
            </button>
            {mode === "name" && results.length > 0 && inputName.trim() && (
              <button
                type="button"
                onClick={() => runFromName(attempt + 1)}
                className="px-5 py-2.5 rounded-xl text-sm border border-white/15 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60 transition-colors"
              >
                🎲 {s.againBtn}
              </button>
            )}
          </div>
          {mode === "name" && <p className="text-xs text-[var(--text-muted)] text-center">{s.deterministicHint}</p>}
        </form>

        <ul aria-live="polite" className="mt-6 divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.02]">
          {results.map((r, idx) => {
            const key = `${r.hangulFull}-${idx}`;
            return (
              <li key={key} className="px-4 sm:px-5 py-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-2xl font-bold text-[var(--text-primary)]" lang="ko">
                    {r.hangulFull}
                  </span>
                  <span className="text-lg font-semibold gradient-text" style={{ fontFamily: "var(--font-display)" }}>
                    {r.rrFull}
                  </span>
                  {r.hanjaFull && (
                    <span className="text-xs text-[var(--neon-cyan)]">{r.hanjaFull}</span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  <strong className="text-[var(--text-primary)]">{r.given.rr}:</strong> {meaningOf(r.given)} ·{" "}
                  <strong className="text-[var(--text-primary)]">{r.surname.rr} ({r.surname.hanja}):</strong> {meaningOf(r.surname)}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleListen(r, key)}
                    className="rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    ▶ {s.listenBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(r)}
                    className="rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    🖼️ {s.downloadBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(r, key)}
                    className="rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
                  >
                    {copiedKey === key ? s.copiedBtn : s.copyBtn}
                  </button>
                  {voiceWarningKey === key && (
                    <span className="text-xs text-[var(--text-muted)]">{s.noVoiceHint}</span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
