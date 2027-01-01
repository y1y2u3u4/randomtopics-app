"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { dndFilters, dndGenerator } from "@/lib/generators/dnd";

export default function DndNameGenerator() {
  return (
    <ToyNameStudio
      toolType="dnd_name_generator"
      playNextRoute="/dnd-name-generator"
      playNextHeading="Play Next · Tabletop & RPG Tools"
      theme="dnd"
      badgeEmoji="🐉"
      badgeLabel="D&D Tabletop Ledger"
      strings={GENERATOR_STRINGS_EN}
      filters={dndFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={dndGenerator.poolSize}
      generate={dndGenerator.generate}
      resolve={dndGenerator.resolve}
    />
  );
}
