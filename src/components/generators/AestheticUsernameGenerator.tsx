"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { aestheticFilters, aestheticGenerator } from "@/lib/generators/aestheticUsername";

export default function AestheticUsernameGenerator() {
  return (
    <ToyNameStudio
      toolType="aesthetic_username_generator"
      playNextRoute="/aesthetic-username-generator"
      playNextHeading="Play Next · Fonts, Handles & Bio Studios"
      theme="aesthetic_username"
      badgeEmoji="✨"
      badgeLabel="Aesthetic Handle Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={aestheticFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={aestheticGenerator.poolSize}
      generate={aestheticGenerator.generate}
      resolve={aestheticGenerator.resolve}
    />
  );
}
