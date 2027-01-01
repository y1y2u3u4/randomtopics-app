"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { dwarfFilters, dwarfGenerator } from "@/lib/generators/dwarf";

export default function DwarfNameGenerator() {
  return (
    <ToyNameStudio
      toolType="dwarf_name_generator"
      playNextRoute="/dwarf-name-generator"
      playNextHeading="Play Next · Fantasy Ancestries"
      theme="dwarf"
      badgeEmoji="⛏️"
      badgeLabel="Dwarf Clan Forge"
      strings={GENERATOR_STRINGS_EN}
      filters={dwarfFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={dwarfGenerator.poolSize}
      generate={dwarfGenerator.generate}
      resolve={dwarfGenerator.resolve}
    />
  );
}
