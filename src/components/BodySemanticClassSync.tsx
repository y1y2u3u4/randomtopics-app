"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { getPageSemanticInfo } from "@/lib/semanticClasses";

/**
 * Keeps `document.body` semantic classes in sync across client-side App Router
 * navigations. On initial load, SSR (`src/app/layout.tsx`) already rendered the
 * exact same classes on `<body>`, so the first effect pass is a no-op with zero
 * layout shift. On subsequent client transitions, only the managed semantic
 * tokens are swapped — Tailwind utilities and any classes added by Mediavine or
 * other scripts remain untouched.
 */
export default function BodySemanticClassSync({
  initialClasses,
}: {
  initialClasses: string[];
}) {
  const pathname = usePathname();
  const appliedRef = useRef<string[]>(initialClasses);

  useEffect(() => {
    const info = getPageSemanticInfo(pathname || "/");
    const next = info.bodyClasses;
    const prev = appliedRef.current;

    const same =
      prev.length === next.length && prev.every((cls, index) => cls === next[index]);
    if (same) {
      if (document.body.dataset.mvTemplate !== info.template) {
        document.body.dataset.mvTemplate = info.template;
      }
      return;
    }

    const nextSet = new Set(next);
    for (const cls of prev) {
      if (!nextSet.has(cls)) {
        document.body.classList.remove(cls);
      }
    }
    for (const cls of next) {
      document.body.classList.add(cls);
    }
    document.body.dataset.mvTemplate = info.template;
    appliedRef.current = next;
  }, [pathname]);

  return null;
}
