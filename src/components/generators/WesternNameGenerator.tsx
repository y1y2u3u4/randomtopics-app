"use client";

import { useMemo } from "react";
import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { westernFilters, westernNameGenerator } from "@/lib/generators/westernNames";

export default function WesternNameGenerator() {
  const gen = useMemo(() => westernNameGenerator(), []);
  const filters = useMemo(() => westernFilters(), []);
  return (
    <ToyNameStudio
      toolType="western_baby_name_generator"
      playNextRoute="/western-baby-name-generator"
      playNextHeading="Explore more baby & classic names"
      theme="western_baby"
      badgeEmoji="🤠"
      badgeLabel="Western Name Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={filters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={gen.poolSize}
      generate={gen.generate}
      resolve={gen.resolve}
    />
  );
}
