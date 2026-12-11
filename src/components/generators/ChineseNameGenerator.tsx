"use client";

import { useState } from "react";
import { copyText } from "@/lib/clipboard";
import { track } from "@/lib/track";
import {
  generateChineseName,
  type ChineseGender,
  type ChineseNameResult,
} from "@/lib/generators/chinese";
import { downloadNameShareCard, speakText } from "@/lib/generators/nameCardCanvas";

export interface ChineseNameStrings {
  nameLabel: string;
  namePlaceholder: string;
  surnameLabel: string;
  surnamePlaceholder: string;
  genderLabel: string;
  genders: Record<ChineseGender, string>;
  generateBtn: string;
  againBtn: string;
  listenBtn: string;
  noVoiceHint: string;
  downloadBtn: string;
  copyBtn: string;
  copiedBtn: string;
  nameRequiredHint: string;
  surnameTag: string;
  givenCharTag: string;
  matchedSurnameNote: string;
  cardBadge: string;
  previewHint: string;
}

export const CHINESE_STRINGS_EN: ChineseNameStrings = {
  nameLabel: "Your first name",
  namePlaceholder: "e.g. Rina, Alex, Maya",
  surnameLabel: "Family name / Marga (optional)",
  surnamePlaceholder: "e.g. Tan, Lim, Wijaya, Chen",
  genderLabel: "Gender style",
  genders: { m: "Male", f: "Female", n: "Neutral" },
  generateBtn: "Generate",
  againBtn: "Roll again",
  listenBtn: "Listen",
  noVoiceHint: "No Mandarin voice installed on this device — read the pinyin tones above.",
  downloadBtn: "Download image",
  copyBtn: "Copy",
  copiedBtn: "Copied ✓",
  nameRequiredHint: "Enter your first name to generate a Chinese name.",
  surnameTag: "Surname",
  givenCharTag: "Given character",
  matchedSurnameNote: "Matched from surname table",
  cardBadge: "Chinese Name",
  previewHint: "Same name + surname + gender always gives the same Chinese name.",
};

export const CHINESE_STRINGS_ID: ChineseNameStrings = {
  nameLabel: "Nama depan kamu",
  namePlaceholder: "cth. Rina, Budi, Dewi",
  surnameLabel: "Marga / nama belakang (opsional)",
  surnamePlaceholder: "cth. Tan, Lim, Salim, Wijaya",
  genderLabel: "Jenis kelamin",
  genders: { m: "Laki-laki", f: "Perempuan", n: "Netral" },
  generateBtn: "Buat nama",
  againBtn: "Acak lagi",
  listenBtn: "Dengar bacaan",
  noVoiceHint: "Perangkat ini belum punya suara Mandarin — ikuti nada pinyin di atas.",
  downloadBtn: "Unduh gambar",
  copyBtn: "Salin",
  copiedBtn: "Tersalin ✓",
  nameRequiredHint: "Masukkan nama depan dulu untuk membuat nama Mandarin.",
  surnameTag: "Marga",
  givenCharTag: "Arti aksara",
  matchedSurnameNote: "Cocok dengan tabel marga",
  cardBadge: "Nama Mandarin",
  previewHint: "Nama + marga + jenis kelamin yang sama selalu menghasilkan nama Mandarin yang sama.",
};

interface Props {
  locale: "en" | "id";
  strings?: ChineseNameStrings;
}

export default function ChineseNameGenerator({ locale, strings }: Props) {
  const s = strings ?? (locale === "id" ? CHINESE_STRINGS_ID : CHINESE_STRINGS_EN);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [gender, setGender] = useState<ChineseGender>("n");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ChineseNameResult | null>(null);
  const [error, setError] = useState("");
  const [voiceHint, setVoiceHint] = useState("");
  const [copied, setCopied] = useState(false);

  const runGenerate = (nextAttempt: number) => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError(s.nameRequiredHint);
      return;
    }
    setError("");
    setVoiceHint("");
    setAttempt(nextAttempt);
    const out = generateChineseName({ name: trimmed, surname, gender, attempt: nextAttempt });
    setResult(out);
    track("generate_success", {
      tool_type: "chinese_name_generator",
      result_count: 1,
      result_source: "editorial_pool",
      locale,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGenerate(0);
  };

  const handleListen = () => {
    if (!result) return;
    const res = speakText(result.hanziFull, "zh-CN", 0.8);
    if (!res.ok) {
      setVoiceHint(s.noVoiceHint);
    } else {
      setVoiceHint("");
    }
  };

  const meaningOf = (item: { meaning_en: string; meaning_id: string }) =>
    locale === "id" ? item.meaning_id : item.meaning_en;

  const handleDownload = () => {
    if (!result) return;
    downloadNameShareCard({
      badge: s.cardBadge,
      nativeName: result.hanziFull,
      romanized: result.pinyinFull,
      subline: name.trim() ? `${name.trim()}${surname.trim() ? ` ${surname.trim()}` : ""}` : undefined,
      meanings: [
        {
          label: `${result.surname.hanzi} (${result.surname.pinyin}) — ${s.surnameTag}`,
          text: meaningOf(result.surname),
        },
        ...result.givenChars.map((c) => ({
          label: `${c.hanzi} (${c.pinyin})`,
          text: meaningOf(c),
        })),
      ],
      filename: `chinese-name-${result.hanziFull}.png`,
    });
    track("share_click", { tool_type: "chinese_name_generator", locale });
  };

  const handleCopy = async () => {
    if (!result) return;
    const breakdown = [
      `${result.surname.hanzi} (${result.surname.pinyin}): ${meaningOf(result.surname)}`,
      ...result.givenChars.map((c) => `${c.hanzi} (${c.pinyin}): ${meaningOf(c)}`),
    ].join(" · ");
    const ok = await copyText(`${result.hanziFull} (${result.pinyinFull}) — ${breakdown}`);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    track("copy_result", { tool_type: "chinese_name_generator", locale });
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">
                {s.nameLabel} *
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                placeholder={s.namePlaceholder}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
                required
              />
            </label>
            <label className="block">
              <span className="block text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">
                {s.surnameLabel}
              </span>
              <input
                type="text"
                value={surname}
                onChange={(e) => setSurname(e.target.value)}
                placeholder={s.surnamePlaceholder}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--neon-cyan)] focus:outline-none"
              />
            </label>
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[var(--text-muted)] mb-2">{s.genderLabel}</p>
            <div className="flex flex-wrap gap-2">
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

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button type="submit" className="btn-generate">
              <span aria-hidden="true">🏮</span> {s.generateBtn}
            </button>
            {result && (
              <button
                type="button"
                onClick={() => runGenerate(attempt + 1)}
                className="px-5 py-2.5 rounded-xl text-sm border border-white/15 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/60 transition-colors"
              >
                🎲 {s.againBtn}
              </button>
            )}
          </div>
          <p className="text-xs text-[var(--text-muted)] text-center">{s.previewHint}</p>
        </form>

        {result && (
          <div aria-live="polite" className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
            <p
              className="text-5xl sm:text-6xl font-extrabold text-[var(--text-primary)] tracking-wider"
              lang="zh-Hans"
            >
              {result.hanziFull}
            </p>
            <p className="text-xl sm:text-2xl font-semibold gradient-text mt-2" style={{ fontFamily: "var(--font-display)" }}>
              {result.pinyinFull}
            </p>
            {result.matchedSurname && (
              <p className="text-xs text-[var(--neon-cyan)] mt-1">{s.matchedSurnameNote}</p>
            )}

            <ul className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
              <li className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">{s.surnameTag}</p>
                <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                  <span lang="zh-Hans">{result.surname.hanzi}</span>{" "}
                  <span className="text-sm font-normal text-[var(--neon-cyan)]">{result.surname.pinyin}</span>
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-1">{meaningOf(result.surname)}</p>
              </li>
              {result.givenChars.map((c, idx) => (
                <li key={`${c.hanzi}-${idx}`} className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)]">{s.givenCharTag}</p>
                  <p className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                    <span lang="zh-Hans">{c.hanzi}</span>{" "}
                    <span className="text-sm font-normal text-[var(--neon-cyan)]">{c.pinyin}</span>
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">{meaningOf(c)}</p>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
              <button
                type="button"
                onClick={handleListen}
                className="px-4 py-2 rounded-xl text-sm border border-white/15 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                ▶ {s.listenBtn}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="px-4 py-2 rounded-xl text-sm border border-white/15 text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                🖼️ {s.downloadBtn}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl text-sm border border-white/15 text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
              >
                {copied ? s.copiedBtn : s.copyBtn}
              </button>
            </div>
            {voiceHint && <p className="text-xs text-[var(--text-muted)] mt-3">{voiceHint}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
