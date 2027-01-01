"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { vikingFilters, vikingGenerator } from "@/lib/generators/viking";

export default function VikingNameGenerator() {
  return (
    <ToyNameStudio
      toolType="viking_name_generator"
      playNextRoute="/viking-name-generator"
      playNextHeading="Play Next · Norse & Historic Lore"
      theme="viking"
      badgeEmoji="🛡️"
      badgeLabel="Viking Longship Saga"
      strings={GENERATOR_STRINGS_EN}
      filters={vikingFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={vikingGenerator.poolSize}
      generate={vikingGenerator.generate}
      resolve={vikingGenerator.resolve}
    />
  );
}
