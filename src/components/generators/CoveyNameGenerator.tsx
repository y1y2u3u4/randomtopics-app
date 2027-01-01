"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { coveyFilters, coveyGenerator } from "@/lib/generators/covey";

export default function CoveyNameGenerator() {
  return (
    <ToyNameStudio
      toolType="covey_name_generator"
      playNextRoute="/covey-name-generator"
      playNextHeading="Spin another fandom name studio"
      theme="covey"
      badgeEmoji="🎶"
      badgeLabel="Covey Name Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={coveyFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={coveyGenerator.poolSize}
      generate={coveyGenerator.generate}
      resolve={coveyGenerator.resolve}
    />
  );
}
