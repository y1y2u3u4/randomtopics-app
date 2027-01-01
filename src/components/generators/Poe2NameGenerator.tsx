"use client";

import LoreNameTool from "@/components/generators/LoreNameTool";
import { drawPoe2, poe2Filters } from "@/data/loreNames/poe2";

export default function Poe2NameGenerator() {
  return <LoreNameTool tool="poe2_name_generator" theme="exile" filters={poe2Filters} draw={drawPoe2} seed={27} />;
}
