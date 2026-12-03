"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { resolutionFilters, resolutionGenerator } from "@/lib/generators/resolutions";

export default function ResolutionGenerator() {
  return (
    <GeneratorUI
      toolType="new_years_resolution_generator"
      locale="en"
      strings={GENERATOR_STRINGS_EN}
      filters={resolutionFilters}
      counts={[1, 3, 5, 10]}
      defaultCount={5}
      poolSize={resolutionGenerator.poolSize}
      generate={resolutionGenerator.generate}
      resolve={resolutionGenerator.resolve}
      layout="list"
    />
  );
}
