"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { businessNameFilters, businessNameGenerator } from "@/lib/generators/businessNames";

export default function BusinessNameGenerator() {
  return (
    <ToyNameStudio
      toolType="business_name_generator"
      playNextRoute="/business-name-generator"
      playNextHeading="Explore more brand & team name tools"
      theme="business"
      badgeEmoji="💼"
      badgeLabel="Business Name Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={businessNameFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={businessNameGenerator.poolSize}
      generate={businessNameGenerator.generate}
      resolve={businessNameGenerator.resolve}
    />
  );
}
