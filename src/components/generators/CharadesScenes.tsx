"use client";

import { useState } from "react";
import { shuffle } from "@/lib/randomGenerators";

interface Props {
  starts: string[];
  twists: string[];
  connector: string;
  spanish?: boolean;
}

export default function CharadesScenes({ starts, twists, connector, spanish }: Props) {
  const [deck, setDeck] = useState<number[]>([]);
  const [hidden, setHidden] = useState(false);
  const total = starts.length * twists.length;
  const current = deck[0] ?? 0;

  function deal() {
    const rest = deck.slice(1);
    if (!rest.length) {
      const other = Array.from({ length: total }, (_, i) => i).filter(i => i !== current);
      rest.push(...shuffle(other, Math.random));
      if (deck.length) rest.splice(1 + Math.floor(Math.random() * rest.length), 0, current);
    }
    setDeck(rest);
    setHidden(false);
  }

  return (
    <div className="glass-card mx-auto max-w-lg p-4 text-center">
      <div aria-live="polite" className="flex min-h-36 flex-col justify-center text-xl font-bold">
        {hidden ? (spanish ? "Pasa el móvil" : "Pass the phone") : (
          <>
            <p>{starts[Math.floor(current / twists.length)]}</p>
            <p className="my-1 text-sm text-[var(--neon-cyan)]">{connector}</p>
            <p>{twists[current % twists.length]}</p>
          </>
        )}
      </div>
      <div className="mt-3 flex gap-2">
        <button className="min-h-12 flex-1 rounded-xl border" onClick={() => setHidden(!hidden)}>
          {spanish ? (hidden ? "Mostrar" : "Ocultar") : (hidden ? "Reveal" : "Hide")}
        </button>
        <button className="min-h-12 flex-1 rounded-xl bg-[var(--neon-cyan)] font-bold text-black" onClick={deal}>
          {spanish ? "Otra escena" : "Next scene"}
        </button>
      </div>
    </div>
  );
}
