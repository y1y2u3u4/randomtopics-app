"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { megacorpFilters, megacorpGenerator } from "@/lib/generators/megacorpNames";

export default function MegacorpNameGenerator() {
  return (
    <ToyNameStudio
      toolType="megacorp_name_generator"
      playNextRoute="/megacorp-name-generator"
      playNextHeading="Keep building your sci-fi world"
      theme="megacorp"
      badgeEmoji="🏢"
      badgeLabel="Megacorp Name Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={megacorpFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={megacorpGenerator.poolSize}
      generate={megacorpGenerator.generate}
      resolve={megacorpGenerator.resolve}
    />
  );
}
