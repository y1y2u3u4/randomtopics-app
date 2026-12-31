"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { wizardFilters, wizardGenerator } from "@/lib/generators/wizard";

export default function WizardNameGenerator() {
  return (
    <ToyNameStudio
      toolType="wizard_name_generator"
      playNextRoute="/wizard-name-generator"
      playNextHeading="Play Next · More Fantasy & RPG Toybox"
      theme="wizard"
      badgeEmoji="🪄"
      badgeLabel="Arcane Name Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={wizardFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={wizardGenerator.poolSize}
      generate={wizardGenerator.generate}
      resolve={wizardGenerator.resolve}
    />
  );
}
