"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { cyberpunkFilters, cyberpunkGenerator } from "@/lib/generators/cyberpunkNames";

export default function CyberpunkNameGenerator() {
  return (
    <GeneratorUI
      toolType="cyberpunk_name_generator"
      locale="en"
      strings={GENERATOR_STRINGS_EN}
      filters={cyberpunkFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={cyberpunkGenerator.poolSize}
      generate={cyberpunkGenerator.generate}
      resolve={cyberpunkGenerator.resolve}
      layout="list"
    />
  );
}
