"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { pirateFilters, pirateGenerator } from "@/lib/generators/pirate";

export default function PirateNameGenerator() {
  return (
    <ToyNameStudio
      toolType="pirate_name_generator"
      playNextRoute="/pirate-name-generator"
      playNextHeading="Play Next · High Seas & Crew Builders"
      theme="pirate"
      badgeEmoji="🏴‍☠️"
      badgeLabel="Pirate Crew Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={pirateFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={pirateGenerator.poolSize}
      generate={pirateGenerator.generate}
      resolve={pirateGenerator.resolve}
    />
  );
}
