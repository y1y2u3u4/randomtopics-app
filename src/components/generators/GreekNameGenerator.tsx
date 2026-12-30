"use client";

import LoreNameTool from "@/components/generators/LoreNameTool";
import { drawGreek, greekFilters } from "@/data/loreNames/greek";

export default function GreekNameGenerator() {
  return <LoreNameTool tool="greek_name_generator" theme="greek" filters={greekFilters} draw={drawGreek} seed={14} />;
}
