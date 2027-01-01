"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { elfFilters, elfGenerator } from "@/lib/generators/elf";

export default function ElfNameGenerator() {
  return (
    <ToyNameStudio
      toolType="elf_name_generator"
      playNextRoute="/elf-name-generator"
      playNextHeading="Play Next · Elven & Fantasy Makers"
      theme="elf"
      badgeEmoji="🧝"
      badgeLabel="Elven Archive"
      strings={GENERATOR_STRINGS_EN}
      filters={elfFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={elfGenerator.poolSize}
      generate={elfGenerator.generate}
      resolve={elfGenerator.resolve}
    />
  );
}
