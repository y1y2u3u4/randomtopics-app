"use client";

import LoreNameTool from "@/components/generators/LoreNameTool";
import { drawMedieval, medievalFilters } from "@/data/loreNames/medieval";

export default function MedievalNameGenerator() {
  return <LoreNameTool tool="medieval_name_generator" theme="medieval" filters={medievalFilters} draw={drawMedieval} seed={8} />;
}
