"use client";

import { useMemo } from "react";
import GeneratorUI, { GENERATOR_STRINGS_EN, GENERATOR_STRINGS_ES } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { lastNameFilters, lastNameGenerator } from "@/lib/generators/lastNames";

export default function LastNameGenerator({ locale = "en" }: { locale?: "en" | "es" }) {
  const gen = useMemo(() => lastNameGenerator(locale), [locale]);
  const filters = useMemo(() => lastNameFilters(locale), [locale]);

  if (locale === "en") {
    return (
      <ToyNameStudio
        toolType="last_name_generator"
        playNextRoute="/last-name-generator"
        playNextHeading="Play Next · Build Full Character Names"
        theme="last_name"
        badgeEmoji="📜"
        badgeLabel="485 Real Surnames · 22 Origins"
        strings={GENERATOR_STRINGS_EN}
        filters={filters}
        counts={[1, 5, 10, 20]}
        defaultCount={10}
        poolSize={gen.poolSize}
        generate={gen.generate}
        resolve={gen.resolve}
      />
    );
  }

  return (
    <GeneratorUI
      toolType="last_name_generator"
      locale={locale}
      strings={GENERATOR_STRINGS_ES}
      filters={filters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={gen.poolSize}
      generate={gen.generate}
      resolve={gen.resolve}
    />
  );
}
