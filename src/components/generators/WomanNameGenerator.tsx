"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { womanFilters, womanGenerator } from "@/lib/generators/womanNames";

export default function WomanNameGenerator() {
  return (
    <ToyNameStudio
      toolType="woman_name_generator"
      playNextRoute="/woman-name-generator"
      playNextHeading="Play Next · Pair Surnames & OCs"
      theme="woman"
      badgeEmoji="✨"
      badgeLabel="237 Real Female Names · 15 Cultures"
      strings={GENERATOR_STRINGS_EN}
      filters={womanFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={womanGenerator.poolSize}
      generate={womanGenerator.generate}
      resolve={womanGenerator.resolve}
    />
  );
}
