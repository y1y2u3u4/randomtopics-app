"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { characterFilters, randomCharacterGenerator } from "@/lib/generators/characters";

export default function RandomCharacterGenerator() {
  return (
    <ToyNameStudio
      toolType="random_character_generator"
      playNextRoute="/random-character-generator"
      playNextHeading="Keep crafting your next character"
      theme="random_character"
      badgeEmoji="🎭"
      badgeLabel="Character Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={characterFilters}
      counts={[1, 3, 5, 10, 20]}
      defaultCount={3}
      poolSize={randomCharacterGenerator.poolSize}
      generate={randomCharacterGenerator.generate}
      resolve={randomCharacterGenerator.resolve}
    />
  );
}
