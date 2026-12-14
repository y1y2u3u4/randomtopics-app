"use client";

import GeneratorUI, { GENERATOR_STRINGS_EN } from "./GeneratorUI";
import { countryFilters, countryGenerator } from "@/lib/generators/geo";

export default function RandomCountryGenerator() {
  return (
    <GeneratorUI
      toolType="random_country_generator"
      locale="en"
      strings={GENERATOR_STRINGS_EN}
      filters={countryFilters}
      counts={[1, 5, 10, 20]}
      defaultCount={1}
      poolSize={countryGenerator.poolSize}
      generate={countryGenerator.generate}
      resolve={countryGenerator.resolve}
      layout="list"
      renderItemActions={(r) => (
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.title)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1 text-xs text-[var(--neon-cyan)] hover:border-[var(--neon-cyan)]/50 transition-colors"
        >
          🗺️ View on Map ↗
        </a>
      )}
    />
  );
}
