"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { cyberpunkFilters, cyberpunkGenerator } from "@/lib/generators/cyberpunkNames";

export default function CyberpunkNameGenerator() {
  return (
    <ToyNameStudio
      toolType="cyberpunk_name_generator"
      playNextRoute="/cyberpunk-name-generator"
      playNextHeading="Try another alias generator"
      theme="cyberpunk"
      badgeEmoji="⚡"
      badgeLabel="Cyberpunk Handle Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={cyberpunkFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={cyberpunkGenerator.poolSize}
      generate={cyberpunkGenerator.generate}
      resolve={cyberpunkGenerator.resolve}
    />
  );
}
