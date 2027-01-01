"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { orcFilters, orcGenerator } from "@/lib/generators/orc";

export default function OrcNameGenerator() {
  return (
    <ToyNameStudio
      toolType="orc_name_generator"
      playNextRoute="/orc-name-generator"
      playNextHeading="Play Next · Fantasy Ancestries"
      theme="orc"
      badgeEmoji="🪓"
      badgeLabel="Orc Warband Sheet"
      strings={GENERATOR_STRINGS_EN}
      filters={orcFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={orcGenerator.poolSize}
      generate={orcGenerator.generate}
      resolve={orcGenerator.resolve}
    />
  );
}
