"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { englishFilters, englishGenerator } from "@/lib/generators/englishNames";

export default function EnglishNameGenerator() {
  return (
    <ToyNameStudio
      toolType="english_name_generator"
      playNextRoute="/english-name-generator"
      playNextHeading="Play Next · More Historical & Character Name Tools"
      theme="english"
      badgeEmoji="👑"
      badgeLabel="English Era Name Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={englishFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={englishGenerator.poolSize}
      generate={englishGenerator.generate}
      resolve={englishGenerator.resolve}
    />
  );
}
