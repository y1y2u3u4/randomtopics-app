"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { christmasFilters, christmasGenerator } from "@/lib/generators/christmasNames";

export default function ChristmasNameGenerator() {
  return (
    <GeneratorUI
      toolType="christmas_name_generator"
      locale="en"
      strings={GENERATOR_STRINGS_EN}
      filters={christmasFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={christmasGenerator.poolSize}
      generate={christmasGenerator.generate}
      resolve={christmasGenerator.resolve}
      layout="list"
    />
  );
}
