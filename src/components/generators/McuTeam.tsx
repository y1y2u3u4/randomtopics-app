"use client";

import { useState } from "react";

export const roles = [
  { label: "Lead", names: ["Captain America", "Black Panther", "Star-Lord", "Valkyrie", "Captain Marvel", "Falcon"] },
  { label: "Tech", names: ["Shuri", "Iron Man", "Rocket Raccoon", "Ironheart", "War Machine", "Phastos"] },
  { label: "Field", names: ["Black Widow", "Shang-Chi", "Hawkeye", "Gamora", "Spider-Man", "Daredevil"] },
];

export default function McuTeam() {
  const [team, setTeam] = useState(roles.map(() => 0));
  const [locked, setLocked] = useState<boolean[]>(roles.map(() => false));
  function draw() {
    setTeam(team.map((index, i) => locked[i] ? index :
      (index + 1 + Math.floor(Math.random() * (roles[i].names.length - 1))) % roles[i].names.length));
  }
  return (
    <div className="glass-card mx-auto max-w-lg p-4">
      <div aria-live="polite">
        {roles.map(({ label, names }, i) => (
          <label key={label} className="flex min-h-12 items-center gap-2 text-sm">
            <span className="w-10 text-[var(--neon-cyan)]">{label}</span>
            <strong className="flex-1">{names[team[i]]}</strong>
            <input type="checkbox" checked={locked[i]} onChange={() => setLocked(locked.map((v, j) => j === i ? !v : v))} />
            Keep
          </label>
        ))}
      </div>
      <button className="mt-3 min-h-12 w-full rounded-xl bg-[var(--neon-cyan)] font-bold text-black disabled:opacity-60"
        disabled={locked.every(Boolean)} onClick={draw}>
        {locked.every(Boolean) ? "Uncheck Keep to redraw" : "Draw MCU team"}
      </button>
    </div>
  );
}
