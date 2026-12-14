"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/track";

// Internal link to a related tool; logs which strip sent the visit (pages per visit, 10/24).
// Native <a> on purpose (Item #1482): triggers a full document load so Mediavine scans
// the destination page and runs a fresh ad auction on 2nd/3rd page views.
export default function RelatedToolLink({ from, href, slot, className, children }: {
  from: string; href: string; slot: "try_next" | "keep_playing" | "switch_category"; className?: string; children: ReactNode;
}) {
  return (
    <a href={href} data-related-slot={slot} className={className}
      onClick={() => track("related_tool_click", { page_path: from, target_path: href, slot })}>
      {children}
    </a>
  );
}
