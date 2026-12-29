"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { ocFilters, ocGenerator } from "@/lib/generators/oc";

export default function OcNameGenerator() {
  return (
    <ToyNameStudio
      toolType="oc_name_generator"
      playNextRoute="/oc-name-generator"
      playNextHeading="Play Next · Expand Your OC Cast"
      theme="oc"
      badgeEmoji="🎨"
      badgeLabel="OC Studio · Names, Quirks & Palettes"
      strings={GENERATOR_STRINGS_EN}
      filters={ocFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={ocGenerator.poolSize}
      generate={ocGenerator.generate}
      resolve={ocGenerator.resolve}
    />
  );
}
