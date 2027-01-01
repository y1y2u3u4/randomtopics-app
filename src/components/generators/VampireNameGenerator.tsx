"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { vampireFilters, vampireGenerator } from "@/lib/generators/vampire";

export default function VampireNameGenerator() {
  return (
    <ToyNameStudio
      toolType="vampire_name_generator"
      playNextRoute="/vampire-name-generator"
      playNextHeading="Play Next · Dark Fantasy & RPG Toybox"
      theme="vampire"
      badgeEmoji="🧛"
      badgeLabel="Nightcourt Name Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={vampireFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={vampireGenerator.poolSize}
      generate={vampireGenerator.generate}
      resolve={vampireGenerator.resolve}
    />
  );
}
