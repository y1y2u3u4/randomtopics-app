"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { fantasyFilters, fantasyNames } from "@/lib/generators/fantasy";

export default function FantasyNameGenerator() {
  return (
    <ToyNameStudio
      toolType="fantasy_name_generator"
      playNextRoute="/fantasy-name-generator"
      playNextHeading="Play Next · Fantasy & Worldbuilding"
      theme="fantasy"
      badgeEmoji="🏰"
      badgeLabel="Fantasy Name Folio"
      strings={GENERATOR_STRINGS_EN}
      filters={fantasyFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={fantasyNames.poolSize}
      generate={fantasyNames.generate}
      resolve={fantasyNames.resolve}
    />
  );
}
