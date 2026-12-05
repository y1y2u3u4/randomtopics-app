"use client";

import { useEffect, useState } from "react";
import { NEXT_GENERATORS, NEXT_GENERATOR_RESULT_EVENT } from "@/data/nextGenerator";
import { track } from "@/lib/track";

// Appears after the first result on this page view. Plain <a> on purpose: the
// target opens as a new document, so its ads are requested once by a normal page
// load. Nothing here touches ad slots on the current page.
export default function NextGenerator({ path }: { path: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const show = () => setShown(true);
    const signals = ["rt:generate", NEXT_GENERATOR_RESULT_EVENT];
    signals.forEach((name) => window.addEventListener(name, show));
    return () => signals.forEach((name) => window.removeEventListener(name, show));
  }, []);
  const cards = NEXT_GENERATORS[path];
  if (!shown || !cards) return null;
  const heading = path.startsWith("/es/") ? "Prueba otro generador" : "Play another generator";
  return (
    <nav aria-label={heading} data-next-generator className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 print:hidden">
      <p className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-[var(--text-muted)]">{heading}</p>
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {cards.map((c, i) => (
          <a key={c.href} href={c.href}
            onClick={() => track("next_generator_click", { from: path, target_path: c.href, slot: `result_${i + 1}` })}
            className="glass-card group flex min-h-[76px] flex-col items-center justify-center gap-1 px-2 py-3 text-center transition-all hover:border-[var(--neon-cyan)]/40">
            <span className="text-2xl" aria-hidden="true">{c.emoji}</span>
            <span className="text-xs sm:text-sm font-bold leading-tight text-[var(--text-primary)] group-hover:text-[var(--neon-cyan)]">{c.label}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
