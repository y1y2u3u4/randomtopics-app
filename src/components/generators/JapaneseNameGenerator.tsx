"use client";

import { useMemo, useState } from "react";
import GeneratorUI, {
  GENERATOR_STRINGS_EN,
  GENERATOR_STRINGS_ID,
  type FilterGroup,
  type GeneratorResult,
  type GeneratorStrings,
} from "./GeneratorUI";
import {
  japaneseFilters,
  japaneseFiltersId,
  japaneseNameGenerator,
  lookupJapaneseParts,
  withOrder,
} from "@/lib/generators/japanese";
import { downloadNameShareCard, speakText } from "@/lib/generators/nameCardCanvas";

export interface JapaneseActionStrings {
  listen: string;
  download: string;
  noVoice: string;
  cardBadge: string;
}

const ACTION_STRINGS: Record<"en" | "id", JapaneseActionStrings> = {
  en: {
    listen: "Listen",
    download: "Download image",
    noVoice: "No Japanese voice installed on this device — read the hiragana above.",
    cardBadge: "Japanese Name",
  },
  id: {
    listen: "Dengar bacaan",
    download: "Unduh gambar",
    noVoice: "Perangkat ini belum punya suara Jepang — ikuti bacaan hiragana di atas.",
    cardBadge: "Nama Jepang",
  },
};

interface Props {
  locale?: "en" | "id";
  strings?: GeneratorStrings;
  filters?: FilterGroup[];
  actionStrings?: JapaneseActionStrings;
}

export default function JapaneseNameGenerator({
  locale = "en",
  strings,
  filters,
  actionStrings,
}: Props = {}) {
  const gen = useMemo(() => withOrder(japaneseNameGenerator()), []);
  const [voiceWarningKey, setVoiceWarningKey] = useState<string | null>(null);
  const resolvedStrings = strings ?? (locale === "id" ? GENERATOR_STRINGS_ID : GENERATOR_STRINGS_EN);
  const resolvedFilters = filters ?? (locale === "id" ? japaneseFiltersId : japaneseFilters);
  const actions = actionStrings ?? ACTION_STRINGS[locale];

  const handleListen = (r: GeneratorResult) => {
    const parts = lookupJapaneseParts(r.key);
    const reading = parts ? `${parts.family.kana} ${parts.given.kana}` : r.title;
    const res = speakText(reading, "ja-JP", 0.85);
    setVoiceWarningKey(res.ok ? null : r.key);
  };

  const handleDownload = (r: GeneratorResult) => {
    const parts = lookupJapaneseParts(r.key);
    if (!parts) return;
    const { given, family } = parts;
    downloadNameShareCard({
      badge: actions.cardBadge,
      nativeName: `${family.kanji} ${given.kanji}`,
      romanized: r.title,
      subline: `${family.kana} ${given.kana}`,
      meanings: [
        { label: `${given.romaji} (${given.kanji} · ${given.kana})`, text: given.meaning },
        { label: `${family.romaji} (${family.kanji} · ${family.kana})`, text: family.meaning },
      ],
      filename: `japanese-name-${given.romaji.toLowerCase()}-${family.romaji.toLowerCase()}.png`,
    });
  };

  return (
    <GeneratorUI
      toolType="japanese_name_generator"
      locale={locale}
      strings={resolvedStrings}
      filters={resolvedFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={gen.poolSize}
      generate={gen.generate}
      resolve={gen.resolve}
      renderItemActions={(r) => (
        <>
          <button
            type="button"
            onClick={() => handleListen(r)}
            className="rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
          >
            ▶ {actions.listen}
          </button>
          <button
            type="button"
            onClick={() => handleDownload(r)}
            className="rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--neon-cyan)]/50 transition-colors"
          >
            🖼️ {actions.download}
          </button>
          {voiceWarningKey === r.key && (
            <span className="text-xs text-[var(--text-muted)]">{actions.noVoice}</span>
          )}
        </>
      )}
    />
  );
}
