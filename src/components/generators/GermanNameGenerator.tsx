"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { germanFilters, germanGenerator } from "@/lib/generators/germanNames";

export default function GermanNameGenerator() {
  return (
    <ToyNameStudio
      toolType="german_name_generator"
      playNextRoute="/german-name-generator"
      playNextHeading="Play Next · More Historical & European Name Tools"
      theme="german"
      badgeEmoji="🏰"
      badgeLabel="German Era Name Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={germanFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={germanGenerator.poolSize}
      generate={germanGenerator.generate}
      resolve={germanGenerator.resolve}
    />
  );
}
