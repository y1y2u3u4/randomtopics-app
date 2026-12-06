"use client";

import TextResultCard from "./TextResultCard";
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
      actionsFirst
      renderListItem={({ title, subtitle, detail }) => (
        <TextResultCard label={subtitle ?? "Cyberpunk name"} text={title} copyLabel={title}>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">{detail}</p>
        </TextResultCard>
      )}
    />
  );
}
