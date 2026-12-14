"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { coveyFilters, coveyGenerator } from "@/lib/generators/covey";

export default function CoveyNameGenerator() {
  return (
    <GeneratorUI
      toolType="covey_name_generator"
      locale="en"
      strings={GENERATOR_STRINGS_EN}
      filters={coveyFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={coveyGenerator.poolSize}
      generate={coveyGenerator.generate}
      resolve={coveyGenerator.resolve}
      layout="list"
    />
  );
}
