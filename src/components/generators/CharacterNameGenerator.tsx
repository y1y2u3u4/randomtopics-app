"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { characterFilters, characterNameGenerator } from "@/lib/generators/characters";

export default function CharacterNameGenerator() {
  return (
    <ToyNameStudio
      toolType="character_name_generator"
      playNextRoute="/character-name-generator"
      playNextHeading="Play Next · Character & Story Tools"
      theme="character"
      badgeEmoji="🎭"
      badgeLabel="Character Cast Sheet"
      strings={GENERATOR_STRINGS_EN}
      filters={characterFilters}
      counts={[1, 3, 5, 10, 20]}
      defaultCount={10}
      poolSize={characterNameGenerator.poolSize}
      generate={characterNameGenerator.generate}
      resolve={characterNameGenerator.resolve}
    />
  );
}
