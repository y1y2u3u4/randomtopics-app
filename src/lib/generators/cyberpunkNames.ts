import type { FilterGroup } from "@/components/generators/GeneratorUI";
import { comboGenerator, pick } from "./core";

export const CYBERPUNK_STYLES = [
  {
    id: "street", label: "Street samurai / merc", vibe: "Close quarters, rooftop jobs and favors paid in cash",
    prefixes: "Ghost Cinder Shiv Vanta Scar Bruise Ember Flint Blade Ash Razor Riven Flintlock Soot Brawl Shard Hex Vex Rift Prowl Rattle Tarnish Fen",
    suffixes: "Wire Pike Step Edge Claw Knell Spur Nail Guard Lash Fist Mark Reach Vow Slash Trail Shade Bane Grip Spike Scuff Strike",
    hooks: [
      "Carries a blade stamped with a defunct transit logo",
      "Takes protection jobs for night-shift couriers",
      "Tracks an old partner by the repairs on their sword",
      "Keeps a rooftop garden above the old sparring ring",
      "Knows which service lifts can carry a getaway bike",
      "Uses a laundromat locker as a dead drop",
    ],
  },
  {
    id: "netrunner", label: "Netrunner / hacker", vibe: "Network ghosts, stolen keys and abandoned protocols",
    prefixes: "Null Cipher Static Proxy Glitch Cache Echo Bit Packet Logic Query Kernel Ping Buffer Hash Phase Circuit Vector Byte Clock Root Socket Quantum",
    suffixes: "Thread Loop Gate Wake Trace Lock Veil Byte Shell Array Stack Fork Node Mesh Link Port Core Key Branch Clock Vault Stream",
    hooks: [
      "Hides stolen credentials in elevator hold music",
      "Rebuilds dead networks from secondhand routers",
      "Maps a corporate firewall from its error chimes",
      "Logs in from a payphone that officially never existed",
      "Runs a ghost archive of erased neighborhood records",
      "Keeps a backup identity inside a broken weather station",
    ],
  },
  {
    id: "corpo", label: "Corpo", vibe: "Boardroom polish, sealed contracts and carefully buried liabilities",
    prefixes: "Sterling Ivory Quartz Velvet Onyx Cobalt Meridian Vault Gilt Argent Satin Chrome Apex Summit Bronze Regent Bullion Platinum Raven Marble Mosaic Prestige Arc",
    suffixes: "Ledger Clause Proxy Seal Index Bond Crest Rank Quota Asset Accord Trust Yield Share Office Charter Audit Dividend Decree Patent Market Fund",
    hooks: [
      "Can tell which director edited a memo by its punctuation",
      "Signs labor contracts with a decommissioned security badge",
      "Books boardrooms on floors erased from the directory",
      "Keeps copies of every deal on thermal receipt paper",
      "Reroutes severance payments to a tenants’ defense fund",
      "Negotiates acquisitions through a remote-controlled mannequin",
    ],
  },
  {
    id: "fixer", label: "Fixer", vibe: "Neutral ground, discreet introductions and debts called in late",
    prefixes: "Quiet Brass Copper Tally Slate Hush Nickel Sable Blind Silk Tin Cedar Smoke Cotton Spare Amber Paper Chalk Wick Wax Ring Finch Docket",
    suffixes: "Market Key Counter Token Bell Margin Deal Rook Slot Trade Toll Rate Stamp Favor Bid Desk Note Pick Tab Purse Count Booth",
    hooks: [
      "Trades introductions from a booth at a closed noodle stand",
      "Knows who buys broken delivery drones by the kilo",
      "Sends job offers folded into clean takeaway boxes",
      "Brokers truces in the laundry room of a condemned tower",
      "Collects payment in prepaid train tickets",
      "Keeps a call sheet on the back of a diner menu",
    ],
  },
  {
    id: "nomad", label: "Nomad", vibe: "Convoys, dust roads and mechanical nicknames",
    prefixes: "Dust Axle Diesel Mesa Gravel Salt Fuse Tread Dune Clay Basin Gully Rime Winch Thermo Rusk Flare Spoke Piston Crank Wrench Fallow Ridge",
    suffixes: "Run Drift Track Roam Brake Span Haul Route Mile Trail Relay Pass Camp Yard Hitch Road Rim Path Dust Bluff Wash Crew",
    hooks: [
      "Uses truck stop receipts to chart unmonitored highways",
      "Carries spare tires for vehicles that vanished years ago",
      "Builds convoy maps around seasonal floodplains",
      "Ferries families across the dry canal at night",
      "Hears an impending breakdown through the steering column",
      "Barters for diesel with boxes of city-grown mushrooms",
    ],
  },
  {
    id: "tech", label: "Ripperdoc / tech", vibe: "After-hours repairs, salvage parts and improvised clinics",
    prefixes: "Patch Suture Splice Solder Relay Gauge Pulse Volt Coil Anode Laser Med Flux Servo Alloy Scope Optic Probe Nerve Torque Bench Resistor Tungsten",
    suffixes: "Socket Graft Stitch Mesh Port Rotor Splint Tendon Joint Latch Pin Clamp Circuit Plug Lens Plate Fuse Valve Switch Seam Needle Gear",
    hooks: [
      "Repairs prosthetic hands with parts from old turnstiles",
      "Makes replacement eye lenses in a former photo lab",
      "Calibrates implants to the timing of a pocket metronome",
      "Runs a night clinic behind a vending machine depot",
      "Buys salvage from the city's last analog dental office",
      "Keeps a shelf of spare voices for damaged speech modules",
    ],
  },
  {
    id: "media", label: "Idol / media", vibe: "Pirate broadcasts, stage names and street-level reporting",
    prefixes: "Lumen Prism Glitter Neon Aura Bloom Pixel Dusk Holo Vivid Sugar Opal Strobe Shimmer Spectra Verse Tempo Rhythm Fable Halo Chroma Coral Fizz",
    suffixes: "Reel Signal Frame Cut Cast Tone Chorus Flicker Tape Light Stage Vox Wire Lens Clip Beat Chime Glare Shot Spark Wave Show",
    hooks: [
      "Sews microphone wire into secondhand stage jackets",
      "Runs a pirate radio station from an empty swimming pool",
      "Records protest chants on discontinued cassette stock",
      "Sells tickets to shows that move between freight elevators",
      "Cuts concert footage to reveal hidden patrol routes",
      "Publishes corrections through the encore’s lighting cues",
    ],
  },
] as const;

const FIRST = {
  female: ["Mara", "Amina", "Yuna", "Leela", "Inés", "Nika", "Sora", "Zuri", "Nadia", "Yasmin"],
  male: ["Idris", "Kenji", "Mateo", "Samir", "Arjun", "Luka", "Thiago", "Tariq", "Pavel", "Minh"],
  neutral: ["Ren", "Adi", "Noor", "Rio", "Sol", "Kit", "Ari", "Quinn", "Auden", "Jules"],
};
const LAST = ["Okafor", "Tanaka", "Rivera", "Haddad", "Rao", "Kovač", "Park", "Diallo", "Almeida", "Nguyễn", "Silva", "Reyes"];
const ENDINGS = [
  "while living under an expired transit permit",
  "but never takes work on the last Sunday of the month",
  "with help from a neighbor who demands payment in coffee",
  "and keeps the evidence in a broken kitchen timer",
  "while a former client waits outside with an offer",
  "and has promised to stop when the rain finally clears",
  "though the city's new curfew keeps getting in the way",
];
const FORMATS = ["full", "handle"] as const;
const LEET: Record<string, string> = { a: "4", e: "3", i: "1", o: "0", s: "5" };
const items = CYBERPUNK_STYLES.flatMap((style) => style.prefixes.split(" ").flatMap((prefix) =>
  style.suffixes.split(" ").map((suffix) => ({ style, handle: prefix + suffix })),
));

type Extra = { format: string; first: string; last: string; hook: number; ending: number; leet: boolean };
const firstNames = Object.values(FIRST).flat();
const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const cyberpunkFilters: FilterGroup[] = [
  { id: "style", label: "Archetype", multi: true, options: CYBERPUNK_STYLES.map(({ id, label }) => ({ value: id, label })) },
  { id: "gender", label: "Gender", options: ["all", ...Object.keys(FIRST)].map((value) => ({ value, label: titleCase(value) })) },
  { id: "format", label: "Format", options: [{ value: "full", label: "Full name + handle" }, { value: "handle", label: "Handle only" }] },
];

export const cyberpunkGenerator = comboGenerator<(typeof items)[number], Extra>({
  items,
  baseKey: ({ handle }) => handle,
  facets: { style: ({ style }) => [style.id] },
  extra: (item, rng, filters) => {
    const gender = filters.gender?.[0] as keyof typeof FIRST;
    return {
      format: filters.format?.[0] === "handle" ? "handle" : "full",
      first: pick(Object.hasOwn(FIRST, gender) ? FIRST[gender] : firstNames, rng),
      last: pick(LAST, rng),
      hook: Math.floor(rng() * item.style.hooks.length),
      ending: Math.floor(rng() * ENDINGS.length),
      leet: rng() < 0.15,
    };
  },
  extraKey: ({ format, first, last, hook, ending, leet }) =>
    [format, firstNames.indexOf(first), LAST.indexOf(last), hook, ending, Number(leet)].join("."),
  extraFromKey: (item, key) => {
    const [format, f, l, h, e, leet, ...rest] = key.split(".");
    if (rest.length || !FORMATS.some((value) => value === format) || ![f, l, h, e].every((value) => /^\d+$/.test(value ?? ""))) return null;
    const first = firstNames[Number(f)];
    const last = LAST[Number(l)];
    if (!first || !last || !item.style.hooks[Number(h)] || !ENDINGS[Number(e)] || (leet !== "0" && leet !== "1")) return null;
    return { format, first, last, hook: Number(h), ending: Number(e), leet: leet === "1" };
  },
  toResult: ({ style, handle }, { format, first, last, hook, ending, leet }) => {
    const alias = leet ? handle.replace(/[aeios]/, (letter) => LEET[letter]) : handle;
    return {
      title: format === "full" ? `${first} "${alias}" ${last}` : alias,
      subtitle: style.label,
      detail: `${style.hooks[hook]} ${ENDINGS[ending]}.`,
    };
  },
});

