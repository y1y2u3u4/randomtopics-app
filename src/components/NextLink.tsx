"use client";

import type { ReactNode } from "react";
import { sessionGenerateCount, track } from "@/lib/track";

export type NextEvent = "next_card_click" | "next_result_click" | "next_locale_click" | "keep_playing_click";

// Internal link that reports which recommendation card sent the visit. One event
// family (next_*) with the same props everywhere: slot, from, target_path.
// Native <a> on purpose (Item #1482): full-page navigation so Mediavine scans the
// new document and runs a fresh auction instead of staying in an SPA soft transition.
export default function NextLink({ event, from, href, slot, className, children }: {
  event: NextEvent; from: string; href: string; slot: string; className?: string; children: ReactNode;
}) {
  return (
    <a href={href} data-next-slot={slot} className={className}
      onClick={() => track(event, { slot, from, target_path: href, generations: sessionGenerateCount() })}>
      {children}
    </a>
  );
}
