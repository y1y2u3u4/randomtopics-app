"use client";

import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import ToyNameStudio from "./ToyNameStudio";
import { personFilters, personGenerator } from "@/lib/generators/randomPerson";

export default function RandomPersonGenerator() {
  return (
    <ToyNameStudio
      toolType="random_person_generator"
      playNextRoute="/random-person-generator"
      playNextHeading="Play Next · Build & Name Your Full Cast"
      theme="person"
      badgeEmoji="🪪"
      badgeLabel="Character Dossier Studio"
      strings={GENERATOR_STRINGS_EN}
      filters={personFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={personGenerator.poolSize}
      generate={personGenerator.generate}
      resolve={personGenerator.resolve}
    />
  );
}
