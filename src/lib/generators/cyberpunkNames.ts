// Cyberpunk name generator: street mercs, netrunner/hacker handles, megacorp names,
// and chrome fixer aliases. Every result combines a curated first + last part of the same style.
import { comboGenerator, pick } from "./core";
import type { FilterGroup } from "@/components/generators/GeneratorUI";

export type CyberpunkStyle = "street" | "hacker" | "corp" | "fixer";

export const CYBERPUNK_STYLES: { id: CyberpunkStyle; label: string; short: string; use: string }[] = [
  { id: "street", label: "⚡ Street Merc", short: "Street Merc", use: "cyberpunk RPG characters, solos and edgerunners" },
  { id: "hacker", label: "💻 Netrunner / Hacker", short: "Netrunner", use: "terminal handles, gamer tags and coder aliases" },
  { id: "corp", label: "🏢 Megacorp", short: "Megacorp", use: "dystopian corporations, biotech labs and syndicates" },
  { id: "fixer", label: "🕶️ Fixer / Alias", short: "Fixer Alias", use: "underworld brokers, NPCs and noir sci-fi leads" },
];

interface Part {
  name: string;
  style: CyberpunkStyle;
}

const parts = (style: CyberpunkStyle, names: string) =>
  names.split(",").map((n) => ({ name: n.trim(), style }));

export const CYBERPUNK_FIRST: Part[] = [
  ...parts(
    "street",
    "Vex, Jax, Nyx, Kael, Nova, Zeke, Kira, Raze, Echo, Rook, Soren, Talia, Axel, Vale, Wren, Jett, Lyra, Cross, Drift, Ash, Flint, Sable, Orion, Vega, Knox, Mara",
  ),
  ...parts(
    "hacker",
    "Zero, Null, Proxy, Cipher, Glitch, Daemon, Ghost, Hex, Bit, Root, Vector, Static, Pulse, Byte, Shadow, Synth, Trace, Kernel, Stack, Phreak, Ping, Node, Overclock, Mirror",
  ),
  ...parts(
    "corp",
    "Arasaka, Omni, Helion, Kurosawa, Aether, Nexa, Vektor, Solaris, Cryo, Neuro, Orbital, Apex, Zenith, Stratos, BioCore, Quantum, Synthetix, Tyrell, Hyperion, Veridian, Chronos, Kinetix",
  ),
  ...parts(
    "fixer",
    "Chrome, Neon, Velvet, Iron, Silver, Cobalt, Midnight, Razor, Acid, Glass, Copper, Smoke, Crimson, Ember, Hollow, Pale, Cold, Silk, Rust, Onyx",
  ),
];

export const CYBERPUNK_LAST: Part[] = [
  ...parts(
    "street",
    "Vance, Sterling, Mercer, Voss, Kade, Thorne, Drake, Reyes, Sato, Novak, Brandt, Calder, Steele, Cross, Wilder, Kovacs, Takahashi, Frost, Decker, Ward",
  ),
  ...parts(
    "hacker",
    "0x, _exe, .sys, Runner, Ghost, Wire, Protocol, Drift, Break, Shift, Burn, Lock, Mesh, Spark, Void, Flux, Shell, Core, Link, Pulse",
  ),
  ...parts(
    "corp",
    "Dynamics, Systems, Biotech, Industries, Corp, Robotics, Labs, Group, Holdings, Cybernetics, Solutions, Technologies, Defense, Heavy, Ventures, Networks, Syndicate, Orbital",
  ),
  ...parts(
    "fixer",
    "Jack, Vulture, Lotus, Viper, Baron, Fox, Jackal, Crow, Saint, Ghost, Hound, Queen, Broker, Shark, Moth, Specter, Wolf, King",
  ),
];

const lastBy = new Map(CYBERPUNK_LAST.map((p) => [`${p.style}:${p.name}`, p]));

export const cyberpunkFilters: FilterGroup[] = [
  {
    id: "style",
    label: "Name style",
    multi: true,
    options: CYBERPUNK_STYLES.map((s) => ({ value: s.id, label: s.label })),
  },
];

interface Extra {
  last: Part;
}

function formatName(first: Part, last: Part): string {
  if (first.style === "hacker" && (last.name.startsWith("_") || last.name.startsWith(".") || last.name === "0x")) {
    return last.name === "0x" ? `0x${first.name}` : `${first.name}${last.name}`;
  }
  return `${first.name} ${last.name}`;
}

export const cyberpunkGenerator = comboGenerator<Part, Extra>({
  items: CYBERPUNK_FIRST,
  baseKey: (f) => `${f.style}:${f.name}`,
  facets: { style: (f) => [f.style] },
  extra: (f, rng) => ({ last: pick(CYBERPUNK_LAST.filter((l) => l.style === f.style), rng) }),
  extraKey: (e) => e.last.name,
  extraFromKey: (f, key) => {
    const last = lastBy.get(`${f.style}:${key}`);
    return last ? { last } : null;
  },
  toResult: (f, { last }) => {
    const s = CYBERPUNK_STYLES.find((x) => x.id === f.style)!;
    return {
      title: formatName(f, last),
      subtitle: `${s.short}`,
      detail: `Best for: ${s.use}`,
    };
  },
  variety: () => Math.floor(CYBERPUNK_LAST.length / CYBERPUNK_STYLES.length),
});
