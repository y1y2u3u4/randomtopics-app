"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { dragonbornFilters, dragonbornGenerator } from "@/lib/generators/dragonborn";

export default function DragonbornNameGenerator() {
  return (
    <ToyNameStudio
      toolType="dragonborn_name_generator"
      playNextRoute="/dragonborn-name-generator"
      playNextHeading="Play Next · D&D & Draconic Lore"
      theme="dragonborn"
      badgeEmoji="🔥"
      badgeLabel="Dragonborn Lineage"
      strings={GENERATOR_STRINGS_EN}
      filters={dragonbornFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={dragonbornGenerator.poolSize}
      generate={dragonbornGenerator.generate}
      resolve={dragonbornGenerator.resolve}
    />
  );
}
