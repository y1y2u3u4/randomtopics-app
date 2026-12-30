"use client";

import LoreNameTool from "@/components/generators/LoreNameTool";
import { drawWow, wowFilters } from "@/data/loreNames/wow";

export default function WowNameGenerator() {
  return <LoreNameTool tool="wow_name_generator" theme="wow" filters={wowFilters} draw={drawWow} seed={21} />;
}
