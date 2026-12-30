"use client";

import LoreNameTool from "@/components/generators/LoreNameTool";
import { drawTiefling, tieflingFilters } from "@/data/loreNames/tiefling";

export default function TieflingNameGenerator() {
  return <LoreNameTool tool="tiefling_name_generator" theme="tiefling" filters={tieflingFilters} draw={drawTiefling} seed={5} />;
}
