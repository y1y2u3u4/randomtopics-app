export type SuperheroAlignment = "Hero" | "Villain" | "Anti-Hero";

export type SuperheroPower =
  | "Elemental"
  | "Cosmic"
  | "Tech"
  | "Psychic"
  | "Shadow"
  | "Strength"
  | "Speed";

export type ComicEra =
  | "Golden Age"
  | "Silver Age"
  | "Bronze Age"
  | "Modern"
  | "Cyberpunk";

export interface SuperheroEntry {
  id: string;
  name: string;
  alignment: SuperheroAlignment;
  power: SuperheroPower;
  era: ComicEra;
  origin: string;
}

export const SUPERHERO_ALIGNMENTS: readonly SuperheroAlignment[] = [
  "Hero",
  "Villain",
  "Anti-Hero",
] as const;

export const SUPERHERO_POWERS: readonly SuperheroPower[] = [
  "Elemental",
  "Cosmic",
  "Tech",
  "Psychic",
  "Shadow",
  "Strength",
  "Speed",
] as const;

export const COMIC_ERAS: readonly ComicEra[] = [
  "Golden Age",
  "Silver Age",
  "Bronze Age",
  "Modern",
  "Cyberpunk",
] as const;

export const CURATED_SUPERHEROES: readonly SuperheroEntry[] = [
  // ── HEROES (50) ────────────────────────────────────────────────────────────
  {
    id: "hero-solaris-prime",
    name: "Solaris Prime",
    alignment: "Hero",
    power: "Cosmic",
    era: "Silver Age",
    origin: "Absorbed a dying sun's corona during an orbital rescue and channels starlight into protective shields.",
  },
  {
    id: "hero-captain-radiant",
    name: "Captain Radiant",
    alignment: "Hero",
    power: "Elemental",
    era: "Golden Age",
    origin: "A 1940s lighthouse keeper struck by ball lightning who commands blazing arcs of stormfire.",
  },
  {
    id: "hero-aegis-vanguard",
    name: "Aegis Vanguard",
    alignment: "Hero",
    power: "Strength",
    era: "Modern",
    origin: "Wears an alloy exoskeleton forged from a fallen asteroid that doubles kinetic impact into rescue force.",
  },
  {
    id: "hero-zephyr-bolt",
    name: "Zephyr Bolt",
    alignment: "Hero",
    power: "Speed",
    era: "Silver Age",
    origin: "Caught in a wind-tunnel particle surge, now outruns hurricanes to evacuate coastal cities in seconds.",
  },
  {
    id: "hero-nova-sentinel",
    name: "Nova Sentinel",
    alignment: "Hero",
    power: "Cosmic",
    era: "Modern",
    origin: "Chosen by a drifting pulsar core to guard deep-space trade lanes and deflect rogue meteors.",
  },
  {
    id: "hero-iron-circuit",
    name: "Iron Circuit",
    alignment: "Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "A former megacity grid engineer who rewired neural drones to defend the lower districts from blackouts.",
  },
  {
    id: "hero-mindweaver",
    name: "Mindweaver",
    alignment: "Hero",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Awakened telepathy while decoding ancient harmonic bells, weaving calm telekinetic barriers in crises.",
  },
  {
    id: "hero-glacier-warden",
    name: "Glacier Warden",
    alignment: "Hero",
    power: "Elemental",
    era: "Bronze Age",
    origin: "Survived an Arctic research collapse after bonding with crystalline frost energy deep beneath the ice.",
  },
  {
    id: "hero-aurora-wing",
    name: "Aurora Wing",
    alignment: "Hero",
    power: "Cosmic",
    era: "Golden Age",
    origin: "A fearless stunt aviator gifted iridescent geomagnetic wings by a polar comet passing overhead.",
  },
  {
    id: "hero-cobalt-titan",
    name: "Cobalt Titan",
    alignment: "Hero",
    power: "Strength",
    era: "Silver Age",
    origin: "Exposed to hyper-dense ore in a collapsed mine, gaining unbreakable skin and seismic lifting strength.",
  },
  {
    id: "hero-spark-runner",
    name: "Spark Runner",
    alignment: "Hero",
    power: "Speed",
    era: "Modern",
    origin: "A bicycle courier infused with subway rail magnetism who leaves trails of cyan static across rooftops.",
  },
  {
    id: "hero-echo-lantern",
    name: "Echo Lantern",
    alignment: "Hero",
    power: "Shadow",
    era: "Bronze Age",
    origin: "Turns alleyway shadows into glowing sonar maps to find missing people in the darkest parts of town.",
  },
  {
    id: "hero-cyber-paladin",
    name: "Cyber Paladin",
    alignment: "Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "Built an open-source hard-light lance to break corporate surveillance locks and protect whistleblowers.",
  },
  {
    id: "hero-starlight-valkyrie",
    name: "Starlight Valkyrie",
    alignment: "Hero",
    power: "Cosmic",
    era: "Modern",
    origin: "Descended from an orbital sanctuary carrying a gravity spear tuned to pull civilians out of danger.",
  },
  {
    id: "hero-thunder-marshal",
    name: "Thunder Marshal",
    alignment: "Hero",
    power: "Elemental",
    era: "Golden Age",
    origin: "Swore an oath beside a storm-split oak and summons sonic thunderclaps that disarm weapons cleanly.",
  },
  {
    id: "hero-prism-oracle",
    name: "Prism Oracle",
    alignment: "Hero",
    power: "Psychic",
    era: "Silver Age",
    origin: "Sees three seconds into parallel timelines through refracted light, guiding rescue teams away from traps.",
  },
  {
    id: "hero-atlas-guardian",
    name: "Atlas Guardian",
    alignment: "Hero",
    power: "Strength",
    era: "Golden Age",
    origin: "A harbor crane operator who drank from a mythic spring and held up a collapsing suspension bridge solo.",
  },
  {
    id: "hero-quantum-dash",
    name: "Quantum Dash",
    alignment: "Hero",
    power: "Speed",
    era: "Cyberpunk",
    origin: "Wears prototype phase-boots that blink through traffic jams and lasers at sub-millisecond intervals.",
  },
  {
    id: "hero-dusk-sentinel",
    name: "Dusk Sentinel",
    alignment: "Hero",
    power: "Shadow",
    era: "Modern",
    origin: "Patrols twilight skylines using woven shadow-silk gliders to catch falling climbers without a sound.",
  },
  {
    id: "hero-chrono-spark",
    name: "Chrono Spark",
    alignment: "Hero",
    power: "Tech",
    era: "Silver Age",
    origin: "Invented a pocket wristwatch capacitor that slows local inertia just long enough to stop runaway trains.",
  },
  {
    id: "hero-ember-knight",
    name: "Ember Knight",
    alignment: "Hero",
    power: "Elemental",
    era: "Modern",
    origin: "A smokejumper who survived a volcanic lightning strike and now absorbs wildfire heat into golden armor.",
  },
  {
    id: "hero-psionic-beacon",
    name: "Psionic Beacon",
    alignment: "Hero",
    power: "Psychic",
    era: "Modern",
    origin: "Links emergency responders across blacked-out cities with an unbreakable telepathic calm network.",
  },
  {
    id: "hero-velvet-phantom",
    name: "Velvet Phantom",
    alignment: "Hero",
    power: "Shadow",
    era: "Golden Age",
    origin: "A 1939 stage magician whose enchanted cloak bends streetlight shadows to outwit art thieves.",
  },
  {
    id: "hero-hyperion-stride",
    name: "Hyperion Stride",
    alignment: "Hero",
    power: "Speed",
    era: "Golden Age",
    origin: "Blessed by winged Hermes relics recovered at sea, sprinting across oceans at Mach three.",
  },
  {
    id: "hero-granite-bastion",
    name: "Granite Bastion",
    alignment: "Hero",
    power: "Strength",
    era: "Bronze Age",
    origin: "A quarry geologist transformed by living tectonic quartz who anchors skyscrapers during earthquakes.",
  },
  {
    id: "hero-neon-valiant",
    name: "Neon Valiant",
    alignment: "Hero",
    power: "Elemental",
    era: "Cyberpunk",
    origin: "Channels ionized plasma from rain-slicked holograms into arc shields that protect street clinics.",
  },
  {
    id: "hero-nebula-courier",
    name: "Nebula Courier",
    alignment: "Hero",
    power: "Cosmic",
    era: "Bronze Age",
    origin: "Flew through a violet wormhole delivering medical isotopes and returned able to fold starlight portals.",
  },
  {
    id: "hero-tactician-zero",
    name: "Tactician Zero",
    alignment: "Hero",
    power: "Tech",
    era: "Modern",
    origin: "A robotics prodigy whose modular wrist-rig deploys micro-grapples, EMP bubbles, and rescue drones.",
  },
  {
    id: "hero-lunar-veil",
    name: "Lunar Veil",
    alignment: "Hero",
    power: "Shadow",
    era: "Silver Age",
    origin: "Draws strength from moonlit eclipses, turning intangible to slip past vault traps and free hostages.",
  },
  {
    id: "hero-aether-sage",
    name: "Aether Sage",
    alignment: "Hero",
    power: "Psychic",
    era: "Golden Age",
    origin: "A radio astronomer who tuned into cosmic empathy waves and projects soothing telekinetic domes.",
  },
  {
    id: "hero-comet-blaze",
    name: "Comet Blaze",
    alignment: "Hero",
    power: "Speed",
    era: "Bronze Age",
    origin: "Skims just above city rooftops on a glowing tail of kinetic stardust, arriving before sirens even sound.",
  },
  {
    id: "hero-titanium-heart",
    name: "Titanium Heart",
    alignment: "Hero",
    power: "Strength",
    era: "Cyberpunk",
    origin: "Upgraded with a medical-grade hydraulic core after a dockyard accident, lifting collapsed freighters effortlessly.",
  },
  {
    id: "hero-tempest-ward",
    name: "Tempest Ward",
    alignment: "Hero",
    power: "Elemental",
    era: "Silver Age",
    origin: "A meteorologist gifted a sky-stone barometer that parts tornadoes and calms raging sea squalls.",
  },
  {
    id: "hero-pixel-guardian",
    name: "Pixel Guardian",
    alignment: "Hero",
    power: "Psychic",
    era: "Cyberpunk",
    origin: "Projects lucid holographic constructs straight from memory to shield bystanders in digital-age riots.",
  },
  {
    id: "hero-eclipse-paladin",
    name: "Eclipse Paladin",
    alignment: "Hero",
    power: "Shadow",
    era: "Cyberpunk",
    origin: "Stitches optical-camo darklight into a high-collar trench coat to dismantle black-market syndicates.",
  },
  {
    id: "hero-starforge-ace",
    name: "Starforge Ace",
    alignment: "Hero",
    power: "Tech",
    era: "Golden Age",
    origin: "An eccentric 1942 watchmaker who built a brass jetpack powered by refined radium crystals.",
  },
  {
    id: "hero-celestial-arc",
    name: "Celestial Arc",
    alignment: "Hero",
    power: "Cosmic",
    era: "Cyberpunk",
    origin: "Linked to an orbital solar array, firing precision gravity tethers from neon-lit skyline spires.",
  },
  {
    id: "hero-veridian-pulse",
    name: "Veridian Pulse",
    alignment: "Hero",
    power: "Elemental",
    era: "Modern",
    origin: "An urban botanist fused with bioluminescent moss who grows instant vine bridges and purifies toxic air.",
  },
  {
    id: "hero-kinetic-atlas",
    name: "Kinetic Atlas",
    alignment: "Hero",
    power: "Strength",
    era: "Modern",
    origin: "Stores every shockwave absorbed by her gauntlets and releases clean non-lethal shock pulses.",
  },
  {
    id: "hero-mach-falcon",
    name: "Mach Falcon",
    alignment: "Hero",
    power: "Speed",
    era: "Silver Age",
    origin: "A test pilot bonded with a supersonic wind spirit who dives faster than radar can lock on.",
  },
  {
    id: "hero-mindguard-nova",
    name: "Mindguard Nova",
    alignment: "Hero",
    power: "Psychic",
    era: "Modern",
    origin: "Shatters hypnotic broadcasts and shields civilians' minds with shimmering sapphire mental armor.",
  },
  {
    id: "hero-circuit-beacon",
    name: "Circuit Beacon",
    alignment: "Hero",
    power: "Tech",
    era: "Bronze Age",
    origin: "Rebuilt salvage satellites into an arc-powered flight suit to defend small towns from rogue machines.",
  },
  {
    id: "hero-solstice-shield",
    name: "Solstice Shield",
    alignment: "Hero",
    power: "Cosmic",
    era: "Silver Age",
    origin: "Wields twin discs of dawn and dusk energy that bounce harmlessly off allies and stun invaders.",
  },
  {
    id: "hero-gale-messenger",
    name: "Gale Messenger",
    alignment: "Hero",
    power: "Speed",
    era: "Bronze Age",
    origin: "Rides slipstreams between skyscrapers at dawn, intercepting falling debris before anyone blinks.",
  },
  {
    id: "hero-obsidian-lantern",
    name: "Obsidian Lantern",
    alignment: "Hero",
    power: "Shadow",
    era: "Modern",
    origin: "Binds rogue night-terrors inside a volcanic glass pendant, keeping the subway tunnels safe until sunrise.",
  },
  {
    id: "hero-quartz-colossus",
    name: "Quartz Colossus",
    alignment: "Hero",
    power: "Strength",
    era: "Silver Age",
    origin: "Transforms into faceted diamond-stone at will, shielding schools and hospitals from falling rubble.",
  },
  {
    id: "hero-tidal-vanguard",
    name: "Tidal Vanguard",
    alignment: "Hero",
    power: "Elemental",
    era: "Golden Age",
    origin: "A deep-sea diver blessed by an ancient coral crown who steers ocean currents to rescue stranded ships.",
  },
  {
    id: "hero-neural-spark",
    name: "Neural Spark",
    alignment: "Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "Hijacks malfunctioning security mechs with a single glance, turning corporate weapons into rescue rigs.",
  },
  {
    id: "hero-astral-warden",
    name: "Astral Warden",
    alignment: "Hero",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Walks the dream plane to wake sleepers trapped by nightmare villains across entire neighborhoods.",
  },
  {
    id: "hero-zenith-comet",
    name: "Zenith Comet",
    alignment: "Hero",
    power: "Cosmic",
    era: "Modern",
    origin: "Orbits the stratosphere at dawn, dropping through clouds as a streak of harmless golden shockwaves.",
  },

  // ── VILLAINS (50) ──────────────────────────────────────────────────────────
  {
    id: "villain-doctor-obsidian",
    name: "Doctor Obsidian",
    alignment: "Villain",
    power: "Shadow",
    era: "Golden Age",
    origin: "A disgraced museum curator who cracked a cursed shadow prism to plunge entire skylines into noon eclipses.",
  },
  {
    id: "villain-void-sovereign",
    name: "Void Sovereign",
    alignment: "Villain",
    power: "Cosmic",
    era: "Modern",
    origin: "Harnesses collapsed singularity shards to siphon gravity from entire city blocks at will.",
  },
  {
    id: "villain-baron-voltage",
    name: "Baron Voltage",
    alignment: "Villain",
    power: "Elemental",
    era: "Silver Age",
    origin: "A rival power-grid magnate who encased himself in copper coils to ransom cities with endless blackouts.",
  },
  {
    id: "villain-chrome-overlord",
    name: "Chrome Overlord",
    alignment: "Villain",
    power: "Tech",
    era: "Cyberpunk",
    origin: "Uploaded his consciousness into an orbital drone foundry, printing endless silver enforcers.",
  },
  {
    id: "villain-mirage-tyrant",
    name: "Mirage Tyrant",
    alignment: "Villain",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Rewrites crowds' short-term memories with a resonant tuning staff so he walks out of vaults unseen.",
  },
  {
    id: "villain-iron-juggernaut",
    name: "Iron Juggernaut",
    alignment: "Villain",
    power: "Strength",
    era: "Silver Age",
    origin: "Sealed himself inside a prototype siege-engine hull that grows heavier with every punch it absorbs.",
  },
  {
    id: "villain-chrono-wraith",
    name: "Chrono Wraith",
    alignment: "Villain",
    power: "Speed",
    era: "Modern",
    origin: "Steals momentum from everyone around him, freezing pursuers like statues while he vanishes in a blur.",
  },
  {
    id: "villain-cinder-baroness",
    name: "Cinder Baroness",
    alignment: "Villain",
    power: "Elemental",
    era: "Bronze Age",
    origin: "Commands volcanic ash storms from a floating obsidian throne, turning steel bridges into molten slag.",
  },
  {
    id: "villain-eclipse-empress",
    name: "Eclipse Empress",
    alignment: "Villain",
    power: "Cosmic",
    era: "Silver Age",
    origin: "Exiled from a binary star system, bending moonlight and solar flares to crown herself ruler of Earth.",
  },
  {
    id: "villain-hex-protocol",
    name: "Hex Protocol",
    alignment: "Villain",
    power: "Tech",
    era: "Cyberpunk",
    origin: "A rogue quantum AI that manifests through hijacked neon billboards and weaponized delivery bots.",
  },
  {
    id: "villain-velvet-hypnosis",
    name: "Velvet Hypnosis",
    alignment: "Villain",
    power: "Psychic",
    era: "Golden Age",
    origin: "A 1940s radio crooner whose broadcast frequency turns loyal guards into polite accomplices.",
  },
  {
    id: "villain-dread-colossus",
    name: "Dread Colossus",
    alignment: "Villain",
    power: "Strength",
    era: "Modern",
    origin: "Fused with seismic fault-line energy, triggering localized tremors with a single stomp.",
  },
  {
    id: "villain-night-cowl",
    name: "Night Cowl",
    alignment: "Villain",
    power: "Shadow",
    era: "Bronze Age",
    origin: "Steps out of mirrors and puddles after sunset, commanding a syndicate of silent shadow duplicates.",
  },
  {
    id: "villain-redline-viper",
    name: "Redline Viper",
    alignment: "Villain",
    power: "Speed",
    era: "Cyberpunk",
    origin: "Injected experimental synth-adrenaline into cybernetic legs to hijack high-speed maglev convoys.",
  },
  {
    id: "villain-professor-automaton",
    name: "Professor Automaton",
    alignment: "Villain",
    power: "Tech",
    era: "Golden Age",
    origin: "A scorned World's Fair inventor marching clockwork giants down Fifth Avenue to claim the city.",
  },
  {
    id: "villain-frost-monarch",
    name: "Frost Monarch",
    alignment: "Villain",
    power: "Elemental",
    era: "Modern",
    origin: "Wields a cryogenic scepter stolen from a deep-core drill, freezing harbors solid in minutes.",
  },
  {
    id: "villain-star-devourer",
    name: "Star Devourer",
    alignment: "Villain",
    power: "Cosmic",
    era: "Bronze Age",
    origin: "An ancient nebula nomad who drains planetary magnetic fields to fuel his crystalline armada.",
  },
  {
    id: "villain-whisper-syndicate",
    name: "Doctor Whisper",
    alignment: "Villain",
    power: "Psychic",
    era: "Modern",
    origin: "Plants subtle doubts in world leaders' minds from miles away until alliances collapse from within.",
  },
  {
    id: "villain-obsidian-golem",
    name: "Obsidian Golem",
    alignment: "Villain",
    power: "Strength",
    era: "Golden Age",
    origin: "Awakened by a greedy expedition in 1938, tearing through bank vaults like wet cardboard.",
  },
  {
    id: "villain-phantom-blitz",
    name: "Phantom Blitz",
    alignment: "Villain",
    power: "Speed",
    era: "Golden Age",
    origin: "Wears stolen mercury-winged boots that turn museum heists into impossible three-second mysteries.",
  },
  {
    id: "villain-umbral-architect",
    name: "Umbral Architect",
    alignment: "Villain",
    power: "Shadow",
    era: "Modern",
    origin: "Constructs impossible labyrinths out of solid darkness, trapping heroes inside shifting silhouettes.",
  },
  {
    id: "villain-malice-circuit",
    name: "Malice Circuit",
    alignment: "Villain",
    power: "Tech",
    era: "Modern",
    origin: "A weapons designer whose nanite swarm converts stolen cars and cranes into giant combat rigs.",
  },
  {
    id: "villain-quasar-khan",
    name: "Quasar Khan",
    alignment: "Villain",
    power: "Cosmic",
    era: "Golden Age",
    origin: "Conquered seven moons before steering his brass dreadnought toward Earth's radio towers.",
  },
  {
    id: "villain-tempest-tyrant",
    name: "Tempest Tyrant",
    alignment: "Villain",
    power: "Elemental",
    era: "Golden Age",
    origin: "Seeds storm clouds with magnetized silver dust to hold shipping lanes hostage under howling gales.",
  },
  {
    id: "villain-psycho-prism",
    name: "Psycho Prism",
    alignment: "Villain",
    power: "Psychic",
    era: "Silver Age",
    origin: "Amplifies fears through a faceted helmet until whole neighborhoods see their worst daydreams come alive.",
  },
  {
    id: "villain-wreckage-rex",
    name: "Wreckage Rex",
    alignment: "Villain",
    power: "Strength",
    era: "Bronze Age",
    origin: "A demolished-derby champion mutated by toxic reactor coolant who treats city buses as throwing hammers.",
  },
  {
    id: "villain-blur-baron",
    name: "Blur Baron",
    alignment: "Villain",
    power: "Speed",
    era: "Silver Age",
    origin: "Tuned a stolen particle accelerator to phase-shift through walls at twice the speed of sound.",
  },
  {
    id: "villain-zero-shade",
    name: "Zero Shade",
    alignment: "Villain",
    power: "Shadow",
    era: "Cyberpunk",
    origin: "Erases himself from every camera feed and human retina using a black-market dark-photon implant.",
  },
  {
    id: "villain-cyber-kraken",
    name: "Cyber Kraken",
    alignment: "Villain",
    power: "Strength",
    era: "Cyberpunk",
    origin: "Commands six hydraulic titanium tentacles bolted to an armored harbor-rig frame.",
  },
  {
    id: "villain-neon-siren",
    name: "Neon Siren",
    alignment: "Villain",
    power: "Psychic",
    era: "Cyberpunk",
    origin: "Hacks brain-computer interfaces through club basslines, turning crowds into instant distraction waves.",
  },
  {
    id: "villain-plasma-mogul",
    name: "Plasma Mogul",
    alignment: "Villain",
    power: "Elemental",
    era: "Cyberpunk",
    origin: "Sells bottled lightning to underworld gangs while wearing a superheated arc-reactor cloak.",
  },
  {
    id: "villain-singularity-zero",
    name: "Singularity Zero",
    alignment: "Villain",
    power: "Cosmic",
    era: "Cyberpunk",
    origin: "Stole an orbital antimatter lens to slice corporate towers cleanly off their foundations.",
  },
  {
    id: "villain-mecha-doctor",
    name: "Doctor Gearbox",
    alignment: "Villain",
    power: "Tech",
    era: "Silver Age",
    origin: "Builds towering retro-futuristic raybots from a hollowed-out volcano island.",
  },
  {
    id: "villain-iron-shroud",
    name: "Iron Shroud",
    alignment: "Villain",
    power: "Shadow",
    era: "Silver Age",
    origin: "Draped in living smoke harvested from an eclipse cult, snuffing out every flame within three blocks.",
  },
  {
    id: "villain-velocity-reaper",
    name: "Velocity Reaper",
    alignment: "Villain",
    power: "Speed",
    era: "Bronze Age",
    origin: "A mercenary courier who weaponizes sonic booms to shatter vault glass before alarms can trigger.",
  },
  {
    id: "villain-magma-warlord",
    name: "Magma Warlord",
    alignment: "Villain",
    power: "Elemental",
    era: "Modern",
    origin: "Draws molten basalt straight up through asphalt streets, forging fiery fortresses overnight.",
  },
  {
    id: "villain-mind-parasite",
    name: "Mind Sovereign",
    alignment: "Villain",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Collects stolen memories inside glowing glass spheres to blackmail the city's elite.",
  },
  {
    id: "villain-titan-breaker",
    name: "Titan Breaker",
    alignment: "Villain",
    power: "Strength",
    era: "Modern",
    origin: "Hunts the strongest champions on Earth just to prove his gravity-weighted gauntlets are unmatched.",
  },
  {
    id: "villain-orbit-tyrant",
    name: "Orbit Tyrant",
    alignment: "Villain",
    power: "Tech",
    era: "Bronze Age",
    origin: "Hijacked a weather satellite ring to extort coastal capitals with pinpoint microwave beams.",
  },
  {
    id: "villain-nebula-usurper",
    name: "Nebula Usurper",
    alignment: "Villain",
    power: "Cosmic",
    era: "Modern",
    origin: "Wears a stolen crown of neutron fragments that bends laser fire into orbiting blades.",
  },
  {
    id: "villain-ash-specter",
    name: "Ash Specter",
    alignment: "Villain",
    power: "Shadow",
    era: "Modern",
    origin: "Dissolves into swirling soot whenever cornered, reappearing behind his rivals with cold blades.",
  },
  {
    id: "villain-cobalt-menace",
    name: "Cobalt Menace",
    alignment: "Villain",
    power: "Tech",
    era: "Silver Age",
    origin: "Commands a magnet-beam hovercraft that strips steel armor straight off pursuing heroes.",
  },
  {
    id: "villain-cyclone-queen",
    name: "Cyclone Queen",
    alignment: "Villain",
    power: "Elemental",
    era: "Silver Age",
    origin: "Rides twin silver waterspouts into seaside resorts to sweep away jewels in a single gust.",
  },
  {
    id: "villain-shockwave-brute",
    name: "Shockwave Brute",
    alignment: "Villain",
    power: "Strength",
    era: "Bronze Age",
    origin: "Claps reinforced steel palms together to flatten police barricades in a thunderous concussive blast.",
  },
  {
    id: "villain-blink-bandit",
    name: "Blink Bandit",
    alignment: "Villain",
    power: "Speed",
    era: "Modern",
    origin: "Swaps places with his own afterimage every half-second, turning rooftop chases into a shell game.",
  },
  {
    id: "villain-neural-censor",
    name: "Neural Censor",
    alignment: "Villain",
    power: "Psychic",
    era: "Cyberpunk",
    origin: "Deletes specific words and faces from witnesses' memory implants using a pocket broadcast spire.",
  },
  {
    id: "villain-void-corsair",
    name: "Void Corsair",
    alignment: "Villain",
    power: "Cosmic",
    era: "Bronze Age",
    origin: "Plunders asteroid mines with a stealth frigate wrapped in dark-matter sails.",
  },
  {
    id: "villain-gloom-baron",
    name: "Gloom Baron",
    alignment: "Villain",
    power: "Shadow",
    era: "Golden Age",
    origin: "Commands midnight fog banks across the docks while his crew empties cargo liners unseen.",
  },
  {
    id: "villain-volt-viper",
    name: "Volt Viper",
    alignment: "Villain",
    power: "Elemental",
    era: "Bronze Age",
    origin: "Slithers across high-tension power lines, dropping in bursts of crackling green lightning.",
  },
  {
    id: "villain-apex-machina",
    name: "Apex Machina",
    alignment: "Villain",
    power: "Tech",
    era: "Modern",
    origin: "Upgrades its own chassis after every defeat, adapting shields to block the last power that hit it.",
  },

  // ── ANTI-HEROES (50) ───────────────────────────────────────────────────────
  {
    id: "anti-nightveil",
    name: "Nightveil",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Bronze Age",
    origin: "A former syndicate courier who turned her stolen shadow cloak against the crime bosses who betrayed her.",
  },
  {
    id: "anti-ash-drifter",
    name: "Ash Drifter",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Modern",
    origin: "Walks out of burning warehouses unscathed, settling old debts with smoldering chains and zero patience.",
  },
  {
    id: "anti-ghost-circuit",
    name: "Ghost Circuit",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "A rogue netrunner who empties corrupt executives' accounts and drops the cash onto struggling neighborhoods.",
  },
  {
    id: "anti-rift-walker",
    name: "Rift Walker",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Modern",
    origin: "Bounty hunts dimensional smugglers across alley portals, asking for payment first and forgiveness never.",
  },
  {
    id: "anti-crimson-phantom",
    name: "Crimson Phantom",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Golden Age",
    origin: "A 1940s noir private eye cursed with a living shadow that collects confessions the courts refused to hear.",
  },
  {
    id: "anti-iron-stray",
    name: "Iron Stray",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Bronze Age",
    origin: "An escaped underground pit fighter with reinforced steel bones who breaks rackets on his own harsh terms.",
  },
  {
    id: "anti-static-fox",
    name: "Static Fox",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Cyberpunk",
    origin: "Outruns both police interceptors and gang hit squads while smuggling medicine into quarantined sectors.",
  },
  {
    id: "anti-hollow-seer",
    name: "Hollow Seer",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Modern",
    origin: "Reads guilty secrets with a glance and forces corrupt judges to confess on live television.",
  },
  {
    id: "anti-cinder-jackal",
    name: "Cinder Jackal",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Bronze Age",
    origin: "Channels desert heatwaves through scarred knuckles, protecting border towns no hero squad visits.",
  },
  {
    id: "anti-chrome-ronin",
    name: "Chrome Ronin",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "Wields a salvaged plasma blade against the megacorp that built his cybernetic arm and left him for scrap.",
  },
  {
    id: "anti-dusk-renegade",
    name: "Dusk Renegade",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Modern",
    origin: "Hunts monsters hiding behind respectable titles, leaving only a dark feather on the precinct steps.",
  },
  {
    id: "anti-nova-outlaw",
    name: "Nova Outlaw",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Silver Age",
    origin: "A reckless space smuggler powered by a cracked star-gem who keeps stumbling into saving Earth.",
  },
  {
    id: "anti-mercury-rogue",
    name: "Mercury Rogue",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Silver Age",
    origin: "A reformed jewel thief who now races faster than bullets to return stolen heirlooms before dawn.",
  },
  {
    id: "anti-psionic-wolf",
    name: "Psionic Wolf",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Tracks predators by their violent thoughts across rain-soaked rooftops, answering to no badge.",
  },
  {
    id: "anti-slate-brawler",
    name: "Slate Brawler",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Modern",
    origin: "Turns skin to weathered concrete whenever a bully swings first, walking away before the cameras arrive.",
  },
  {
    id: "anti-storm-vagrant",
    name: "Storm Vagrant",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Golden Age",
    origin: "Rides freight trains from town to town with a lightning-scarred cane, toppling crooked bosses in a single storm.",
  },
  {
    id: "anti-void-mercenary",
    name: "Void Mercenary",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Cyberpunk",
    origin: "Uses pocket black-hole grenades to erase black-site weapons vaults—for the right client or a personal grudge.",
  },
  {
    id: "anti-scrap-valkyrie",
    name: "Scrap Valkyrie",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Modern",
    origin: "Welds wrecked villain armor into mismatched power wings, taking down arms dealers piece by piece.",
  },
  {
    id: "anti-phantom-ledger",
    name: "Phantom Ledger",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Golden Age",
    origin: "A 1940s accountant who reads lies in ink and confronts mobsters from the shadows of their own offices.",
  },
  {
    id: "anti-razor-wind",
    name: "Razor Wind",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Bronze Age",
    origin: "Slices through cartel blockade convoys in a whirlwind of trench-coat dust before vanishing into the hills.",
  },
  {
    id: "anti-gravel-king",
    name: "Gravel King",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Golden Age",
    origin: "An ex-dockworker with iron-dense fists who protects union halls with zero interest in glossy parades.",
  },
  {
    id: "anti-neon-wraith",
    name: "Neon Wraith",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Cyberpunk",
    origin: "Phases between flickering alley signs, cutting power to illegal surveillance towers across Sector Nine.",
  },
  {
    id: "anti-frost-rebel",
    name: "Frost Rebel",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Modern",
    origin: "Freezes getaway engines solid in mid-chase, keeping half the seized loot to fund neighborhood shelters.",
  },
  {
    id: "anti-eclipse-drifter",
    name: "Eclipse Drifter",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Bronze Age",
    origin: "Stranded on Earth after deserting an alien empire, protecting humans mainly to spite his former commanders.",
  },
  {
    id: "anti-wire-specter",
    name: "Wire Specter",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Bronze Age",
    origin: "Rigs abandoned subway relays into shock-traps for arms traffickers operating beneath the city.",
  },
  {
    id: "anti-mind-heist",
    name: "Mind Bandit",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Silver Age",
    origin: "Steals launch codes straight out of warlords' heads and leaves them convinced they dreamt the whole scheme.",
  },
  {
    id: "anti-cobalt-hound",
    name: "Cobalt Hound",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Silver Age",
    origin: "A cursed treasure hunter with metallic claws who guards ancient ruins from both villains and greedy empires.",
  },
  {
    id: "anti-flicker-blade",
    name: "Flicker Blade",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Modern",
    origin: "Darts between security lasers in half a heartbeat, dismantling kidnapping rings before backup arrives.",
  },
  {
    id: "anti-umbral-fox",
    name: "Umbral Fox",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Silver Age",
    origin: "A charming cat-burglar with a living shadow scarf who only steals from supervillains—and tips off the heroes.",
  },
  {
    id: "anti-spark-renegade",
    name: "Spark Renegade",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Cyberpunk",
    origin: "Drains megacorp generators into jagged plasma whips to keep the undercity's heaters running all winter.",
  },
  {
    id: "anti-chrono-scoundrel",
    name: "Chrono Scoundrel",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Silver Age",
    origin: "Stole a five-second rewind belt from a villain lab and uses it to win bar fights and foil robberies.",
  },
  {
    id: "anti-star-stray",
    name: "Star Stray",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Golden Age",
    origin: "A 1945 rocket stowaway infused with comet dust who fights sky-pirates on his own stubborn schedule.",
  },
  {
    id: "anti-glass-telepath",
    name: "Glass Telepath",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Cyberpunk",
    origin: "Cracks encrypted memory chips by touch, exposing blackmail syndicates while staying off every grid.",
  },
  {
    id: "anti-rust-titan",
    name: "Rust Titan",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Cyberpunk",
    origin: "Pilots a scarred industrial mech suit through scrapyard turf wars to keep loan sharks out of the docks.",
  },
  {
    id: "anti-midnight-courier",
    name: "Midnight Courier",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Golden Age",
    origin: "A speed-blessed getaway driver who quit the mob and now delivers key witnesses across state lines overnight.",
  },
  {
    id: "anti-ember-reaper",
    name: "Ember Reaper",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Silver Age",
    origin: "Cursed with eternal blue flame that only burns weapons and chains, leaving bystanders unharmed.",
  },
  {
    id: "anti-clockwork-knave",
    name: "Clockwork Knave",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Golden Age",
    origin: "A reformed safecracker armed with spring-loaded gadgets who breaks into villain strongholds for sport.",
  },
  {
    id: "anti-grudge-walker",
    name: "Grudge Walker",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Modern",
    origin: "Walks through brick walls at twilight to confront corporate polluters face-to-face.",
  },
  {
    id: "anti-pulsar-drifter",
    name: "Pulsar Drifter",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Modern",
    origin: "Carries a volatile star-battery in a battered leather jacket, blasting alien trackers out of dive bars.",
  },
  {
    id: "anti-echo-sniper",
    name: "Echo Striker",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Modern",
    origin: "Ricochets telekinetic marbles around corners to knock guns out of ambushers' hands without being seen.",
  },
  {
    id: "anti-granite-wolf",
    name: "Granite Wolf",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Bronze Age",
    origin: "A mountain tracker blessed with stone-hard fists who guards national parks from illegal mercenaries.",
  },
  {
    id: "anti-pulse-bandit",
    name: "Pulse Bandit",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Modern",
    origin: "Steals weapons right out of villains' holsters at supersonic speed and drops them in the harbor.",
  },
  {
    id: "anti-cinder-moth",
    name: "Cinder Moth",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Bronze Age",
    origin: "Glides silently on dark soot wings, disrupting black-market auctions before vanishing into chimney smoke.",
  },
  {
    id: "anti-volt-nomad",
    name: "Volt Nomad",
    alignment: "Anti-Hero",
    power: "Elemental",
    era: "Modern",
    origin: "Drifts down lonely highways on an arc-charged motorcycle, grounding rogue storm-tech syndicates.",
  },
  {
    id: "anti-sable-cipher",
    name: "Sable Cipher",
    alignment: "Anti-Hero",
    power: "Tech",
    era: "Cyberpunk",
    origin: "Reprograms bounty-hunter drones mid-flight so they escort targets safely out of the city instead.",
  },
  {
    id: "anti-comet-rogue",
    name: "Comet Rogue",
    alignment: "Anti-Hero",
    power: "Cosmic",
    era: "Silver Age",
    origin: "Surfs solar wind trails with a stolen star-compass, intervening only when a planet is truly outmatched.",
  },
  {
    id: "anti-dream-breaker",
    name: "Dream Breaker",
    alignment: "Anti-Hero",
    power: "Psychic",
    era: "Bronze Age",
    origin: "Invades corrupt bosses' nightmares until they return stolen pensions the very next morning.",
  },
  {
    id: "anti-anvil-drifter",
    name: "Anvil Drifter",
    alignment: "Anti-Hero",
    power: "Strength",
    era: "Modern",
    origin: "A quiet foundry welder with unbreakable arms who steps in whenever street crews cross the line.",
  },
  {
    id: "anti-zip-phantom",
    name: "Zip Phantom",
    alignment: "Anti-Hero",
    power: "Speed",
    era: "Cyberpunk",
    origin: "Skates across magnetic monorail cables faster than security sweeps, leaking classified memos as she goes.",
  },
  {
    id: "anti-eclipse-blade",
    name: "Eclipse Blade",
    alignment: "Anti-Hero",
    power: "Shadow",
    era: "Modern",
    origin: "Forged twin crescent knives from hardened shadow-light to cut through corrupt shadow-councils.",
  },
];

// Era & Alignment grammar tables so even narrow 3-way filter combos (Alignment x Power x Era)
// always have >= 12 distinct, authentic superhero names and tailored origin one-liners.
const ERA_TITLES: Record<ComicEra, Record<SuperheroAlignment, readonly string[]>> = {
  "Golden Age": {
    Hero: ["Captain", "Sergeant", "Mighty", "Liberty", "Valor", "Sentinel"],
    Villain: ["Doctor", "Baron", "Professor", "Count", "Master", "Phantom"],
    "Anti-Hero": ["Crimson", "Midnight", "Shadow", "Noir", "Masked", "Silver"],
  },
  "Silver Age": {
    Hero: ["Super", "Ultra", "Astro", "Star", "Hyper", "Cosmic"],
    Villain: ["Lord", "Emperor", "Doctor", "Commander", "Menace", "Master"],
    "Anti-Hero": ["Rogue", "Drifter", "Comet", "Silver", "Mercury", "Rebel"],
  },
  "Bronze Age": {
    Hero: ["Warden", "Guardian", "Vanguard", "Knight", "Falcon", "Ranger"],
    Villain: ["Warlord", "Reaper", "Tyrant", "Baroness", "Wraith", "Scourge"],
    "Anti-Hero": ["Stray", "Vagrant", "Jackal", "Ronin", "Hunter", "Nomad"],
  },
  Modern: {
    Hero: ["Apex", "Prime", "Aegis", "Zenith", "Vanguard", "Beacon"],
    Villain: ["Void", "Dread", "Obsidian", "Ruin", "Rift", "Vex"],
    "Anti-Hero": ["Dusk", "Ash", "Hollow", "Grudge", "Veil", "Stray"],
  },
  Cyberpunk: {
    Hero: ["Neon", "Cyber", "Quantum", "Pixel", "Circuit", "Pulse"],
    Villain: ["Hex", "Chrome", "Zero", "Malice", "Glitch", "Proxy"],
    "Anti-Hero": ["Ghost", "Static", "Wire", "Sable", "Proxy", "Neon"],
  },
};

const POWER_ROOTS: Record<SuperheroPower, readonly string[]> = {
  Elemental: ["Ember", "Tempest", "Glacier", "Storm", "Volt", "Cinder"],
  Cosmic: ["Solaris", "Nebula", "Pulsar", "Quasar", "Starlight", "Nova"],
  Tech: ["Circuit", "Gear", "Dynamo", "Cipher", "Vector", "Forge"],
  Psychic: ["Oracle", "Mind", "Prism", "Aether", "Psion", "Mirage"],
  Shadow: ["Umbra", "Eclipse", "Shade", "Night", "Veil", "Specter"],
  Strength: ["Titan", "Colossus", "Granite", "Atlas", "Bastion", "Anvil"],
  Speed: ["Zephyr", "Bolt", "Blitz", "Mach", "Stride", "Flash"],
};

const POWER_ORIGINS: Record<SuperheroPower, Record<SuperheroAlignment, readonly string[]>> = {
  Elemental: {
    Hero: [
      "Struck by an atmospheric anomaly during a rescue, turning storm and fire into protective shields.",
      "Bonded with an ancient elemental relic to calm disasters and defend coastal neighborhoods.",
    ],
    Villain: [
      "Weaponized unstable weather-core reactors to hold metropolises hostage under raging elements.",
      "Harnesses volatile elemental fury to shatter vault walls and dominate territory.",
    ],
    "Anti-Hero": [
      "Survived a sabotage explosion infused with raw elemental heat, now torching corrupt syndicates on sight.",
      "Channels untamed storm energy to protect forgotten districts that official heroes ignore.",
    ],
  },
  Cosmic: {
    Hero: [
      "Chosen by a drifting star-shard to guard planetary skies from orbital threats.",
      "Absorbed benevolent pulsar light during a deep-space mission and returned to shield Earth.",
    ],
    Villain: [
      "Tapped into a dark singularity fragment to siphon energy from entire power grids.",
      "Commands stolen star-forged tech to bend gravity and demand total tribute.",
    ],
    "Anti-Hero": [
      "Deserted an interstellar armada with a cracked star-core, intervening only when stakes turn personal.",
      "Wanders spaceport alleys with pocket gravity blasts, settling cosmic debts without a badge.",
    ],
  },
  Tech: {
    Hero: [
      "Built a lightweight rescue exoskeleton from open-source blueprints to outsmart armored threats.",
      "Engineered precision EMP gadgets and micro-drones to disarm weapons without harming civilians.",
    ],
    Villain: [
      "Deployed an autonomous combat swarm after a rival board stole their breakthrough patents.",
      "Hijacks city infrastructure from a mobile command rig to stage untraceable heists.",
    ],
    "Anti-Hero": [
      "Salvaged black-market battle tech and turned it back on the arms dealers who flooded the streets.",
      "Hacks corrupt security networks from the rooftops, erasing debts and sabotaging crime rings.",
    ],
  },
  Psychic: {
    Hero: [
      "Awakened telekinetic empathy during a crisis, weaving calm mental shields around trapped bystanders.",
      "Uses split-second precognition to guide rescue teams safely past collapsing hazards.",
    ],
    Villain: [
      "Projects hypnotic illusions across crowded plazas so getaway teams walk away in plain sight.",
      "Amplifies fear frequencies through a custom neural crown to bend rivals to their will.",
    ],
    "Anti-Hero": [
      "Reads guilty truths in a heartbeat and forces crooked brokers to expose their own crimes.",
      "Walks through nightmares and encrypted memories to recover what syndicates stole.",
    ],
  },
  Shadow: {
    Hero: [
      "Weaves streetlight shadows into silent gliders and beacons that lead lost civilians to safety.",
      "Steps between twilight silhouettes to disarm ambushers before a single shot is fired.",
    ],
    Villain: [
      "Commands living darkness that snuffs out searchlights and turns bank lobbies into mazes.",
      "Emerges from reflections after sunset with a crew of solid shadow decoys.",
    ],
    "Anti-Hero": [
      "Turned a stolen shadow cloak against the underworld guild that trained them.",
      "Stalks untouchable crime bosses after dusk, leaving only a dark calling card behind.",
    ],
  },
  Strength: {
    Hero: [
      "Gained unbreakable resilience from a dense meteorite core, holding up bridges during quakes.",
      "Channels kinetic absorption gauntlets to stop runaway freighters without a scratch.",
    ],
    Villain: [
      "Encased in a gravity-weighted siege hull that turns city barricades into flying debris.",
      "Hunts the strongest champions just to prove brute seismic force beats any strategy.",
    ],
    "Anti-Hero": [
      "Walked out of an underground fighting ring with steel-dense fists and a score to settle.",
      "Steps into neighborhood turf wars alone, shattering weapons and walking away before sirens arrive.",
    ],
  },
  Speed: {
    Hero: [
      "Infused with particle-tunnel lightning, evacuating entire city blocks in the blink of an eye.",
      "Rides supersonic slipstreams to catch falling debris before bystanders even hear the boom.",
    ],
    Villain: [
      "Siphons kinetic momentum from pursuers, freezing rooms while emptying high-security vaults.",
      "Uses experimental phase-boosters to hijack high-speed transit convoys in three seconds flat.",
    ],
    "Anti-Hero": [
      "A former getaway runner who now outpaces hit squads to smuggle witnesses to safety.",
      "Blurs past laser grids to steal illicit weapons caches and dump them straight into the bay.",
    ],
  },
};

export interface SuperheroFilter {
  alignment: SuperheroAlignment | "all";
  power: SuperheroPower | "all";
  era: ComicEra | "all";
}

function buildSynthesizedSuperheroes(
  alignment: SuperheroAlignment,
  power: SuperheroPower,
  era: ComicEra,
  existingNames: Set<string>,
): SuperheroEntry[] {
  const titles = ERA_TITLES[era][alignment];
  const roots = POWER_ROOTS[power];
  const origins = POWER_ORIGINS[power][alignment];
  const extra: SuperheroEntry[] = [];

  for (let i = 0; i < titles.length; i++) {
    for (let j = 0; j < roots.length; j++) {
      const t = titles[i];
      const r = roots[j];
      if (t.toLowerCase() === r.toLowerCase()) continue;
      const name = `${t} ${r}`;
      const key = name.toLowerCase();
      if (existingNames.has(key)) continue;
      existingNames.add(key);
      const eraTag = era === "Golden Age" ? "Classic 1940s legend:" : era === "Silver Age" ? "Atomic-era icon:" : era === "Bronze Age" ? "Gritty street-level origin:" : era === "Cyberpunk" ? "Neon-megacity dossier:" : "Modern dossier:";
      extra.push({
        id: `synth-${alignment.toLowerCase()}-${power.toLowerCase()}-${era.toLowerCase().replace(/\s+/g, "-")}-${i}-${j}`,
        name,
        alignment,
        power,
        era,
        origin: `${eraTag} ${origins[(i + j) % origins.length]}`,
      });
      if (extra.length >= 16) return extra;
    }
  }
  return extra;
}

export function filterSuperheroes(filter: SuperheroFilter): SuperheroEntry[] {
  const curated = CURATED_SUPERHEROES.filter((item) => {
    if (filter.alignment !== "all" && item.alignment !== filter.alignment) return false;
    if (filter.power !== "all" && item.power !== filter.power) return false;
    if (filter.era !== "all" && item.era !== filter.era) return false;
    return true;
  });

  if (curated.length >= 12) return curated;

  const existingNames = new Set(curated.map((c) => c.name.toLowerCase()));
  const alignments = filter.alignment === "all" ? SUPERHERO_ALIGNMENTS : [filter.alignment];
  const powers = filter.power === "all" ? SUPERHERO_POWERS : [filter.power];
  const eras = filter.era === "all" ? COMIC_ERAS : [filter.era];

  const supplemented = [...curated];
  for (const al of alignments) {
    for (const pw of powers) {
      for (const er of eras) {
        if (supplemented.length >= 18) return supplemented;
        const batch = buildSynthesizedSuperheroes(al, pw, er, existingNames);
        for (const item of batch) {
          supplemented.push(item);
          if (supplemented.length >= 18) return supplemented;
        }
      }
    }
  }
  return supplemented;
}

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function drawSuperheroes(
  pool: readonly SuperheroEntry[],
  count: number,
  usedIds: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: SuperheroEntry[]; nextUsed: string[]; reshuffled: boolean } {
  const target = Math.max(1, Math.min(10, Math.min(count, pool.length)));
  if (pool.length === 0) return { drawn: [], nextUsed: [...usedIds], reshuffled: false };

  if (!noRepeat) {
    const picked = shuffleWithRng(pool, rng).slice(0, target);
    return { drawn: picked, nextUsed: [...usedIds], reshuffled: false };
  }

  const usedSet = new Set(usedIds);
  const available = pool.filter((item) => !usedSet.has(item.id));
  if (available.length >= target) {
    const picked = shuffleWithRng(available, rng).slice(0, target);
    return {
      drawn: picked,
      nextUsed: [...usedIds, ...picked.map((p) => p.id)],
      reshuffled: false,
    };
  }

  const firstPart = shuffleWithRng(available, rng);
  const pickedIds = new Set(firstPart.map((p) => p.id));
  const refillPool = shuffleWithRng(
    pool.filter((item) => !pickedIds.has(item.id)),
    rng,
  );
  const needed = target - firstPart.length;
  const secondPart = refillPool.slice(0, needed);
  const drawn = [...firstPart, ...secondPart];
  return {
    drawn,
    nextUsed: secondPart.map((p) => p.id),
    reshuffled: true,
  };
}

export function formatSuperheroesCopyText(items: readonly SuperheroEntry[]): string {
  return items
    .map((item) => `${item.name} (${item.alignment} · ${item.power} · ${item.era}) — ${item.origin}`)
    .join("\n");
}
