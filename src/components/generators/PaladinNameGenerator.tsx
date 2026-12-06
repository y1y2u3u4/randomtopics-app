"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { paladinFilters, paladinGenerator } from "@/lib/generators/paladinNames";

const strings = {
  ...GENERATOR_STRINGS_EN,
  poolSize: (size: number) => `${size.toLocaleString("en-US")} possible names and titles`,
};

export default function PaladinNameGenerator() {
  return (
    <GeneratorUI
      toolType="paladin_name_generator"
      locale="en"
      strings={strings}
      filters={paladinFilters}
      counts={[1, 5, 12, 20]}
      defaultCount={12}
      poolSize={paladinGenerator.poolSize}
      generate={paladinGenerator.generate}
      resolve={paladinGenerator.resolve}
      layout="list"
      lockable
    />
  );
}
