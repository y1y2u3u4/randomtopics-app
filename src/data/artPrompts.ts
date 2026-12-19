export type ArtTheme =
  | "Character"
  | "Landscape"
  | "Creature"
  | "Architecture"
  | "Still Life"
  | "Sci-Fi & Cyberpunk";

export type ArtMedium =
  | "Digital Painting"
  | "Watercolor"
  | "Ink & Lineart"
  | "Oil Paint"
  | "Charcoal Sketch"
  | "Pixel Art";

export type ArtLighting =
  | "Golden Hour"
  | "Neon Noir"
  | "Moonlit"
  | "Chiaroscuro"
  | "Overcast Soft"
  | "Bioluminescent";

export type ArtDifficulty =
  | "Quick Sketch (15m)"
  | "Study (1h)"
  | "Portfolio Piece";

export interface ArtPromptResult {
  id: string;
  title: string;
  prompt: string;
  theme: ArtTheme;
  medium: ArtMedium;
  lighting: ArtLighting;
  difficulty: ArtDifficulty;
  palette: string;
  compositionTip: string;
}

export interface ArtPromptFilters {
  theme: ArtTheme | "all";
  medium: ArtMedium | "all";
  lighting: ArtLighting | "all";
  difficulty: ArtDifficulty | "all";
  includeTips: boolean;
}

export const ART_THEMES: readonly ArtTheme[] = [
  "Character",
  "Landscape",
  "Creature",
  "Architecture",
  "Still Life",
  "Sci-Fi & Cyberpunk",
];

export const ART_MEDIA: readonly ArtMedium[] = [
  "Digital Painting",
  "Watercolor",
  "Ink & Lineart",
  "Oil Paint",
  "Charcoal Sketch",
  "Pixel Art",
];

export const ART_LIGHTINGS: readonly ArtLighting[] = [
  "Golden Hour",
  "Neon Noir",
  "Moonlit",
  "Chiaroscuro",
  "Overcast Soft",
  "Bioluminescent",
];

export const ART_DIFFICULTIES: readonly ArtDifficulty[] = [
  "Quick Sketch (15m)",
  "Study (1h)",
  "Portfolio Piece",
];

interface SubjectSeed {
  title: string;
  subject: string;
}

const SUBJECTS_BY_THEME: Record<ArtTheme, readonly SubjectSeed[]> = {
  Character: [
    { title: "Clockwork Cartographer", subject: "A weary clockwork cartographer charting star-routes with brass dividers" },
    { title: "Rain-Soaked Courier", subject: "A rooftop courier pausing under an awning with a glowing sealed satchel" },
    { title: "Botanical Alchemist", subject: "An eccentric herbalist tending floating terrariums in a cramped attic" },
    { title: "Retired Knight", subject: "An aging knight repairing a dented pauldron beside a kettle on a hearth" },
    { title: "Street Violinist", subject: "A street violinist playing in an empty subway tunnel while moths gather" },
    { title: "Tide-Caller", subject: "A coastal mage lifting a ribbon of seawater and sea-glass into the air" },
    { title: "Porcelain Puppeteer", subject: "A masked puppeteer adjusting silk strings on a tiny wooden automaton" },
    { title: "Desert Astronomer", subject: "A nomad astronomer peering through a collapsible brass telescope on a dune" },
  ],
  Landscape: [
    { title: "Sunken Bell-Tower", subject: "A flooded valley where only the mossy stone spires of an old abbey rise above mirror-still water" },
    { title: "Terraced Cloud-Farms", subject: "Steep emerald rice terraces carved into a cliffside above a sea of drifting clouds" },
    { title: "Shattered Glacier Pass", subject: "A narrow caravan trail winding between towering blue ice walls and prayer flags" },
    { title: "Autumn Lantern Gorge", subject: "A misty canyon bridged by red wooden walkways lined with paper lanterns" },
    { title: "Salt-Flat Mirage", subject: "An endless white salt desert reflecting twin crescent moons and a lone monolith" },
    { title: "Windmill Archipelago", subject: "Tiny rocky sea-stacks connected by rope bridges and turning canvas windmills" },
    { title: "Petrified Giant Forest", subject: "Crystalline fossilized tree trunks towering over a carpet of crimson ferns" },
    { title: "Volcanic Hot-Springs", subject: "Steaming turquoise pools terraced across black basalt slopes in winter snow" },
  ],
  Creature: [
    { title: "Lantern-Antler Stag", subject: "A towering forest stag whose branching antlers cradle tiny glowing paper-wasp lanterns" },
    { title: "Porcelain Fox", subject: "A nine-tailed fox with hairline kintsugi gold seams across its ivory fur" },
    { title: "Abyssal Manta", subject: "A colossal sky-manta gliding through thunderheads with jellyfish trailing its fins" },
    { title: "Moss-Shell Tortoise", subject: "An ancient snapping tortoise carrying a miniature shrine and bonsai pine on its shell" },
    { title: "Clockwork Owl", subject: "A barn owl crafted from tarnished copper feathers and amber glass lenses" },
    { title: "Coral Reef Wyvern", subject: "A sea-wyvern with translucent fin-wings and anemones blooming along its spine" },
    { title: "Cinder-Mane Lion", subject: "A mountain lion whose mane smolders like banked fireplace embers in falling snow" },
    { title: "Cloud-Spore Whale", subject: "A gentle levitating whale grazing on floating dandelion seeds above a meadow" },
  ],
  Architecture: [
    { title: "Spiral Book-Tower", subject: "An impossibly tall circular library with rolling ladders and stained-glass oculi" },
    { title: "Cliffside Teahouse", subject: "A cantilevered cedar teahouse clinging to a waterfall-drenched granite cliff" },
    { title: "Greenhouse Train Station", subject: "A Victorian iron-and-glass railway terminal overgrown with hanging wisteria" },
    { title: "Observatory Bridge", subject: "An arched stone aqueduct crowned with rotating bronze domes and astrolabes" },
    { title: "Subterranean Bathhouse", subject: "A cavernous Roman-inspired bathhouse lit by shafts of light from ceiling grates" },
    { title: "Floating Market Canal", subject: "Narrow timber canal-houses leaning over crowded boats strung with cloth awnings" },
    { title: "Sunken Cathedral", subject: "Gothic vaulted ribs half-submerged in clear tidewater with koi swimming through pews" },
    { title: "Desert Wind-Catchers", subject: "Mud-brick courtyard towers with geometric lattice screens catching evening breezes" },
  ],
  "Still Life": [
    { title: "Alchemist's Workbench", subject: "Cut-glass apothecary vials, dried lavender bundles, brass scales, and a half-melted beeswax candle" },
    { title: "Rainy Café Table", subject: "A steaming ceramic mug, a half-eaten croissant, fountain pen, and wet spectacles by a fogged window" },
    { title: "Sailor's Keepsakes", subject: "A tarnished pocket compass, coiled hemp rope, sea-glass shards, and a rolled nautical chart" },
    { title: "Painter's Corner", subject: "Squeezed oil paint tubes, turpentine jars, worn hog-bristle brushes, and a sliced pomegranate" },
    { title: "Midnight Tea Tray", subject: "A cast-iron teapot, two porcelain cups, candied ginger, and a folded origami crane" },
    { title: "Watchmaker's Mat", subject: "Tiny brass gears, jewelers' loupes, tweezers, and an open silver pocket watch" },
    { title: "Autumn Harvest Basket", subject: "Heirloom figs, speckled pears, walnut shells, and an embroidered linen cloth" },
    { title: "Collector's Curiosity Shelf", subject: "Pressed butterflies under glass domes, quartz clusters, antique keys, and a skull candle" },
  ],
  "Sci-Fi & Cyberpunk": [
    { title: "Rainy Noodle Kiosk", subject: "A cramped cyber-alley ramen stand steaming beneath holographic kanji signs and tangled cables" },
    { title: "Orbital Salvage Yard", subject: "An EVA mechanic welding a cracked freighter hull with a ringed gas giant filling the backdrop" },
    { title: "Android Repair Shop", subject: "A cluttered workbench where a technician calibrates a translucent synthetic hand" },
    { title: "Monorail Overpass", subject: "A sleek maglev train slicing through neon fog between brutalist megablock towers" },
    { title: "Terraforming Dome", subject: "A cracked geodesic biosphere on red Martian dust protecting a single blooming cherry tree" },
    { title: "Hologram Arcade", subject: "A subterranean retro-futuristic arcade packed with CRT cabinets and glowing arcade tokens" },
    { title: "Desert Mech Graveyard", subject: "Half-buried colossal bipedal mechs repurposed as shaded market stalls by desert scavengers" },
    { title: "Deep-Sea Research Pod", subject: "A pressurized glass habitat tethered to a hydrothermal vent surrounded by glowing tube worms" },
  ],
};

const LIGHTING_DETAILS: Record<ArtLighting, readonly string[]> = {
  "Golden Hour": [
    "drenched in long amber sunset shadows and warm rim-lighting",
    "bathed in honey-gold late-afternoon sunbeams catching drifting dust",
    "backlit by a low apricot sun with cool violet bounce light in the shadows",
  ],
  "Neon Noir": [
    "lit by slick magenta-and-cyan neon reflections on rain-soaked surfaces",
    "sliced by harsh electric signage and deep ink-black alley shadows",
    "glowing with humid teal streetlamps and ruby brake-light trails",
  ],
  Moonlit: [
    "washed in crisp silver-blue moonlight and long gossamer shadows",
    "under a luminous full moon with faint mist pooling near the ground",
    "lit by cool lunar highlights contrasted against a single warm lantern",
  ],
  Chiaroscuro: [
    "carved by a single dramatic directional light source against velvety darkness",
    "with high-contrast theatrical shadows and razor-sharp specular highlights",
    "emerging from deep umber shadow with a focused beam across the focal point",
  ],
  "Overcast Soft": [
    "under diffused, painterly silver-gray clouds with gentle ambient occlusion",
    "in soft rainy-day light that makes muted textures and subtle hues sing",
    "wrapped in calm misty daylight with zero harsh shadow edges",
  ],
  Bioluminescent: [
    "illuminated by pulsing cyan-and-emerald organic glow from surrounding flora",
    "lit from below by drifting luminous spores and radiant teal reflections",
    "bathed in eerie deep-sea phosphorescence against midnight indigo shadows",
  ],
};

const MEDIUM_NOTES: Record<ArtMedium, readonly string[]> = {
  "Digital Painting": [
    "rendered with bold textured brushwork and atmospheric depth",
    "painted with crisp shape design and subtle chromatic aberration",
  ],
  Watercolor: [
    "executed in loose wet-on-wet washes with delicate granulation and white paper highlights",
    "layered in transparent glazes with expressive ink accents and blooming edges",
  ],
  "Ink & Lineart": [
    "drawn with confident dip-pen crosshatching and bold graphic black silhouettes",
    "illustrated in clean fineliner contours with stippled shadow gradients",
  ],
  "Oil Paint": [
    "built with rich impasto strokes, scumbled transitions, and warm glazing",
    "painted alla prima with visible palette-knife texture and deep tonal richness",
  ],
  "Charcoal Sketch": [
    "captured in expressive willow-charcoal tonal masses and kneaded-eraser highlights",
    "drawn with smoky blended midtones and crisp compressed-charcoal accents",
  ],
  "Pixel Art": [
    "crafted on a tight 16-bit canvas with deliberate dithering and crisp silhouettes",
    "styled as an atmospheric indie-game scene with a restricted 16-color palette",
  ],
};

const DIFFICULTY_SCOPE: Record<ArtDifficulty, readonly string[]> = {
  "Quick Sketch (15m)": [
    "Focus on a clear silhouette, 3 value groups, and loose gesture lines.",
    "Keep it tight to a single focal cluster and suggest background shapes with minimal marks.",
  ],
  "Study (1h)": [
    "Push material contrast (matte vs. glossy) and nail the core shadow & bounce light.",
    "Block in accurate perspective, then refine the primary focal area to crisp detail.",
  ],
  "Portfolio Piece": [
    "Build foreground, midground, and background depth with storytelling props and atmospheric haze.",
    "Polish lighting temperature shifts, micro-textures, and edge control to finished-illustration quality.",
  ],
};

const PALETTES_BY_LIGHTING: Record<ArtLighting, readonly string[]> = {
  "Golden Hour": [
    "Burnt Sienna, Honey Ochre, Slate Violet, Warm Ivory",
    "Apricot Gold, Terracotta, Deep Indigo, Cream",
  ],
  "Neon Noir": [
    "Electric Magenta, Cyan Glow, Rain-Wet Charcoal, Acid Lime",
    "Hot Coral, Deep Teal, Midnight Navy, Chrome Silver",
  ],
  Moonlit: [
    "Moonstone Blue, Prussian Indigo, Silver Mist, Warm Amber Accent",
    "Cool Periwinkle, Charcoal Pine, Pearl White, Copper Glow",
  ],
  Chiaroscuro: [
    "Raw Umber, Warm Alabaster, Crimson Ochre, Lamp Black",
    "Burnt Umber, Candle Gold, Espresso Shadow, Muted Rose",
  ],
  "Overcast Soft": [
    "Sage Mist, Dove Gray, Dusty Rose, Muted Ochre",
    "Foggy Slate, Soft Olive, Warm Taupe, Chalk White",
  ],
  Bioluminescent: [
    "Abyssal Indigo, Electric Aqua, Emerald Spore, Violet Mist",
    "Midnight Teal, Phosphor Cyan, Deep Plum, Luminous Mint",
  ],
};

const COMPOSITION_TIPS: readonly string[] = [
  "Use a low-angle 3/4 camera to amplify scale and silhouette drama.",
  "Frame the focal point on the upper-left rule-of-thirds intersection with leading lines.",
  "Place a dark foreground silhouette along one edge to create instant depth.",
  "Try a tight square crop with radial balance pulling the eye to the center.",
  "Use a wide cinematic 2.39:1 aspect ratio so negative space tells half the story.",
  "Contrast a busy, high-detail focal cluster against a calm, low-frequency backdrop.",
];

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function getArtPromptComboCount(): number {
  let subjects = 0;
  for (const t of ART_THEMES) subjects += SUBJECTS_BY_THEME[t].length;
  const lightings = ART_LIGHTINGS.length * 3;
  const media = ART_MEDIA.length * 2;
  const diffs = ART_DIFFICULTIES.length * 2;
  return subjects * lightings * media * diffs;
}

export function generateArtPromptBatch(
  filters: ArtPromptFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: ArtPromptResult[]; nextUsed: string[] } {
  const themes = filters.theme === "all" ? ART_THEMES : [filters.theme];
  const media = filters.medium === "all" ? ART_MEDIA : [filters.medium];
  const lightings = filters.lighting === "all" ? ART_LIGHTINGS : [filters.lighting];
  const difficulties = filters.difficulty === "all" ? ART_DIFFICULTIES : [filters.difficulty];

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: ArtPromptResult[] = [];
  let attempts = 0;
  const maxAttempts = Math.max(count * 30, 120);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts += 1;
    const theme = pick(themes, rng);
    const medium = pick(media, rng);
    const lighting = pick(lightings, rng);
    const difficulty = pick(difficulties, rng);
    const seed = pick(SUBJECTS_BY_THEME[theme], rng);

    const key = `${seed.title.toLowerCase()}|${medium}|${lighting}`;
    if (usedSet.has(key)) continue;
    usedSet.add(key);

    const lightDetail = pick(LIGHTING_DETAILS[lighting], rng);
    const mediumNote = pick(MEDIUM_NOTES[medium], rng);
    const diffScope = pick(DIFFICULTY_SCOPE[difficulty], rng);
    const palette = pick(PALETTES_BY_LIGHTING[lighting], rng);
    const compositionTip = pick(COMPOSITION_TIPS, rng);

    const prompt = `${seed.subject}, ${lightDetail}, ${mediumNote}. ${diffScope}`;

    drawn.push({
      id: `${seed.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${drawn.length}`,
      title: seed.title,
      prompt,
      theme,
      medium,
      lighting,
      difficulty,
      palette,
      compositionTip,
    });
  }

  return { drawn, nextUsed: Array.from(usedSet) };
}

export function formatArtPromptCopyText(
  items: readonly ArtPromptResult[],
  includeTips: boolean,
): string {
  return items
    .map((item) => {
      const base = `${item.title} [${item.theme} · ${item.medium} · ${item.lighting} · ${item.difficulty}]\n${item.prompt}`;
      if (!includeTips) return base;
      return `${base}\nPalette: ${item.palette} | Tip: ${item.compositionTip}`;
    })
    .join("\n\n");
}

export const INITIAL_ART_PROMPTS: readonly ArtPromptResult[] = [
  {
    id: "clockwork-cartographer-0",
    title: "Clockwork Cartographer",
    prompt:
      "A weary clockwork cartographer charting star-routes with brass dividers, bathed in honey-gold late-afternoon sunbeams catching drifting dust, rendered with bold textured brushwork and atmospheric depth. Push material contrast (matte vs. glossy) and nail the core shadow & bounce light.",
    theme: "Character",
    medium: "Digital Painting",
    lighting: "Golden Hour",
    difficulty: "Study (1h)",
    palette: "Burnt Sienna, Honey Ochre, Slate Violet, Warm Ivory",
    compositionTip: "Frame the focal point on the upper-left rule-of-thirds intersection with leading lines.",
  },
  {
    id: "rainy-noodle-kiosk-1",
    title: "Rainy Noodle Kiosk",
    prompt:
      "A cramped cyber-alley ramen stand steaming beneath holographic kanji signs and tangled cables, lit by slick magenta-and-cyan neon reflections on rain-soaked surfaces, crafted on a tight 16-bit canvas with deliberate dithering and crisp silhouettes. Build foreground, midground, and background depth with storytelling props and atmospheric haze.",
    theme: "Sci-Fi & Cyberpunk",
    medium: "Pixel Art",
    lighting: "Neon Noir",
    difficulty: "Portfolio Piece",
    palette: "Electric Magenta, Cyan Glow, Rain-Wet Charcoal, Acid Lime",
    compositionTip: "Place a dark foreground silhouette along one edge to create instant depth.",
  },
  {
    id: "lantern-antler-stag-2",
    title: "Lantern-Antler Stag",
    prompt:
      "A towering forest stag whose branching antlers cradle tiny glowing paper-wasp lanterns, washed in crisp silver-blue moonlight and long gossamer shadows, executed in loose wet-on-wet washes with delicate granulation and white paper highlights. Focus on a clear silhouette, 3 value groups, and loose gesture lines.",
    theme: "Creature",
    medium: "Watercolor",
    lighting: "Moonlit",
    difficulty: "Quick Sketch (15m)",
    palette: "Moonstone Blue, Prussian Indigo, Silver Mist, Warm Amber Accent",
    compositionTip: "Use a low-angle 3/4 camera to amplify scale and silhouette drama.",
  },
  {
    id: "sunken-bell-tower-3",
    title: "Sunken Bell-Tower",
    prompt:
      "A flooded valley where only the mossy stone spires of an old abbey rise above mirror-still water, under diffused, painterly silver-gray clouds with gentle ambient occlusion, built with rich impasto strokes, scumbled transitions, and warm glazing. Block in accurate perspective, then refine the primary focal area to crisp detail.",
    theme: "Landscape",
    medium: "Oil Paint",
    lighting: "Overcast Soft",
    difficulty: "Study (1h)",
    palette: "Sage Mist, Dove Gray, Dusty Rose, Muted Ochre",
    compositionTip: "Use a wide cinematic 2.39:1 aspect ratio so negative space tells half the story.",
  },
  {
    id: "spiral-book-tower-4",
    title: "Spiral Book-Tower",
    prompt:
      "An impossibly tall circular library with rolling ladders and stained-glass oculi, carved by a single dramatic directional light source against velvety darkness, drawn with confident dip-pen crosshatching and bold graphic black silhouettes. Polish lighting temperature shifts, micro-textures, and edge control to finished-illustration quality.",
    theme: "Architecture",
    medium: "Ink & Lineart",
    lighting: "Chiaroscuro",
    difficulty: "Portfolio Piece",
    palette: "Raw Umber, Warm Alabaster, Crimson Ochre, Lamp Black",
    compositionTip: "Contrast a busy, high-detail focal cluster against a calm, low-frequency backdrop.",
  },
  {
    id: "alchemists-workbench-5",
    title: "Alchemist's Workbench",
    prompt:
      "Cut-glass apothecary vials, dried lavender bundles, brass scales, and a half-melted beeswax candle, illuminated by pulsing cyan-and-emerald organic glow from surrounding flora, captured in expressive willow-charcoal tonal masses and kneaded-eraser highlights. Keep it tight to a single focal cluster and suggest background shapes with minimal marks.",
    theme: "Still Life",
    medium: "Charcoal Sketch",
    lighting: "Bioluminescent",
    difficulty: "Quick Sketch (15m)",
    palette: "Abyssal Indigo, Electric Aqua, Emerald Spore, Violet Mist",
    compositionTip: "Try a tight square crop with radial balance pulling the eye to the center.",
  },
];
