"use client";

import ToyNameStudio from "./ToyNameStudio";
import { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { gnomeFilters, gnomeGenerator } from "@/lib/generators/gnome";

export default function GnomeNameGenerator() {
  return (
    <ToyNameStudio
      toolType="gnome_name_generator"
      playNextRoute="/gnome-name-generator"
      playNextHeading="Roll another fantasy lineage"
      theme="gnome"
      badgeEmoji="🍄"
      badgeLabel="Gnome Name Studio · Zero-Watermark PNG"
      strings={GENERATOR_STRINGS_EN}
      filters={gnomeFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={10}
      poolSize={gnomeGenerator.poolSize}
      generate={gnomeGenerator.generate}
      resolve={gnomeGenerator.resolve}
    />
  );
}
