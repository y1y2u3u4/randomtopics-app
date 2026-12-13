export type WitchStyleId = "gothic" | "herbal" | "celestial" | "cozy" | "sea" | "ancient";
export type WitchGender = "any" | "feminine" | "masculine" | "neutral";

export interface WitchStyleMeta {
  id: WitchStyleId;
  label: string;
  short: string;
  emoji: string;
}

export const WITCH_STYLES: readonly WitchStyleMeta[] = [
  { id: "gothic", label: "🖤 Gothic & Dark", short: "Gothic", emoji: "🖤" },
  { id: "herbal", label: "🌿 Green & Herbal", short: "Green Witch", emoji: "🌿" },
  { id: "celestial", label: "🌙 Celestial & Moon", short: "Celestial", emoji: "🌙" },
  { id: "cozy", label: "🕯️ Cozy & Cottage", short: "Cozy", emoji: "🕯️" },
  { id: "sea", label: "🌊 Sea & Storm", short: "Sea Witch", emoji: "🌊" },
  { id: "ancient", label: "📜 Ancient & Folklore", short: "Folklore", emoji: "📜" },
];

export const WITCH_GENDERS: readonly { id: WitchGender; label: string }[] = [
  { id: "any", label: "Any gender" },
  { id: "feminine", label: "Feminine" },
  { id: "masculine", label: "Masculine" },
  { id: "neutral", label: "Gender-neutral" },
];

interface FirstNameEntry {
  name: string;
  gender: Exclude<WitchGender, "any">;
}

const FIRST_NAMES: Record<WitchStyleId, readonly FirstNameEntry[]> = {
  gothic: [
    { name: "Morgana", gender: "feminine" }, { name: "Vespera", gender: "feminine" },
    { name: "Lilith", gender: "feminine" }, { name: "Morwenna", gender: "feminine" },
    { name: "Ravena", gender: "feminine" }, { name: "Carmilla", gender: "feminine" },
    { name: "Drusilla", gender: "feminine" }, { name: "Lenore", gender: "feminine" },
    { name: "Severina", gender: "feminine" }, { name: "Belladonna", gender: "feminine" },
    { name: "Isolde", gender: "feminine" }, { name: "Sabina", gender: "feminine" },
    { name: "Corvus", gender: "masculine" }, { name: "Lucien", gender: "masculine" },
    { name: "Malakor", gender: "masculine" }, { name: "Damien", gender: "masculine" },
    { name: "Alaric", gender: "masculine" }, { name: "Bram", gender: "masculine" },
    { name: "Nyx", gender: "neutral" }, { name: "Noctis", gender: "neutral" },
    { name: "Salem", gender: "neutral" }, { name: "Sable", gender: "neutral" },
    { name: "Onyx", gender: "neutral" }, { name: "Vesper", gender: "neutral" },
  ],
  herbal: [
    { name: "Willow", gender: "feminine" }, { name: "Hazel", gender: "feminine" },
    { name: "Fern", gender: "feminine" }, { name: "Ivy", gender: "feminine" },
    { name: "Marigold", gender: "feminine" }, { name: "Rosemary", gender: "feminine" },
    { name: "Laurel", gender: "feminine" }, { name: "Clover", gender: "feminine" },
    { name: "Tansy", gender: "feminine" }, { name: "Linnea", gender: "feminine" },
    { name: "Alder", gender: "masculine" }, { name: "Silvan", gender: "masculine" },
    { name: "Hawthorn", gender: "masculine" }, { name: "Cedar", gender: "masculine" },
    { name: "Bramble", gender: "masculine" }, { name: "Forrest", gender: "masculine" },
    { name: "Sage", gender: "neutral" }, { name: "Rowan", gender: "neutral" },
    { name: "Briar", gender: "neutral" }, { name: "Juniper", gender: "neutral" },
    { name: "Sorrel", gender: "neutral" }, { name: "Yarrow", gender: "neutral" },
    { name: "Wren", gender: "neutral" }, { name: "Moss", gender: "neutral" },
  ],
  celestial: [
    { name: "Luna", gender: "feminine" }, { name: "Celeste", gender: "feminine" },
    { name: "Astra", gender: "feminine" }, { name: "Lyra", gender: "feminine" },
    { name: "Aurora", gender: "feminine" }, { name: "Solene", gender: "feminine" },
    { name: "Estelle", gender: "feminine" }, { name: "Cressida", gender: "feminine" },
    { name: "Selene", gender: "feminine" }, { name: "Cassiopeia", gender: "feminine" },
    { name: "Orion", gender: "masculine" }, { name: "Altair", gender: "masculine" },
    { name: "Caelum", gender: "masculine" }, { name: "Helios", gender: "masculine" },
    { name: "Castor", gender: "masculine" }, { name: "Sirius", gender: "masculine" },
    { name: "Nova", gender: "neutral" }, { name: "Vega", gender: "neutral" },
    { name: "Halley", gender: "neutral" }, { name: "Solstice", gender: "neutral" },
    { name: "Zenith", gender: "neutral" }, { name: "Aether", gender: "neutral" },
  ],
  cozy: [
    { name: "Agatha", gender: "feminine" }, { name: "Tabitha", gender: "feminine" },
    { name: "Winifred", gender: "feminine" }, { name: "Beatrix", gender: "feminine" },
    { name: "Matilda", gender: "feminine" }, { name: "Esmeralda", gender: "feminine" },
    { name: "Maeve", gender: "feminine" }, { name: "Sybil", gender: "feminine" },
    { name: "Cordelia", gender: "feminine" }, { name: "Ophelia", gender: "feminine" },
    { name: "Millicent", gender: "feminine" }, { name: "Zelda", gender: "feminine" },
    { name: "Barnaby", gender: "masculine" }, { name: "Ambrose", gender: "masculine" },
    { name: "Gideon", gender: "masculine" }, { name: "Percival", gender: "masculine" },
    { name: "Fletcher", gender: "masculine" }, { name: "Jasper", gender: "masculine" },
    { name: "Pippin", gender: "neutral" }, { name: "Lark", gender: "neutral" },
    { name: "Clove", gender: "neutral" }, { name: "Bramble", gender: "neutral" },
    { name: "Cinder", gender: "neutral" }, { name: "Thimble", gender: "neutral" },
  ],
  sea: [
    { name: "Nerissa", gender: "feminine" }, { name: "Marina", gender: "feminine" },
    { name: "Ondine", gender: "feminine" }, { name: "Thalassa", gender: "feminine" },
    { name: "Coralie", gender: "feminine" }, { name: "Pelagia", gender: "feminine" },
    { name: "Maren", gender: "feminine" }, { name: "Isla", gender: "feminine" },
    { name: "Nixie", gender: "feminine" }, { name: "Pearl", gender: "feminine" },
    { name: "Caspian", gender: "masculine" }, { name: "Nereus", gender: "masculine" },
    { name: "Triton", gender: "masculine" }, { name: "Dorian", gender: "masculine" },
    { name: "Ronan", gender: "masculine" }, { name: "Dylan", gender: "masculine" },
    { name: "Tempest", gender: "neutral" }, { name: "Gale", gender: "neutral" },
    { name: "Waverly", gender: "neutral" }, { name: "Azure", gender: "neutral" },
    { name: "Kestrel", gender: "neutral" }, { name: "Cove", gender: "neutral" },
  ],
  ancient: [
    { name: "Circe", gender: "feminine" }, { name: "Medea", gender: "feminine" },
    { name: "Rhiannon", gender: "feminine" }, { name: "Cerridwen", gender: "feminine" },
    { name: "Nimue", gender: "feminine" }, { name: "Freya", gender: "feminine" },
    { name: "Morrigan", gender: "feminine" }, { name: "Brigid", gender: "feminine" },
    { name: "Aine", gender: "feminine" }, { name: "Sybilla", gender: "feminine" },
    { name: "Kassandra", gender: "feminine" }, { name: "Hecate", gender: "feminine" },
    { name: "Merlin", gender: "masculine" }, { name: "Taliesin", gender: "masculine" },
    { name: "Gwydion", gender: "masculine" }, { name: "Belenus", gender: "masculine" },
    { name: "Odin", gender: "masculine" }, { name: "Arawn", gender: "masculine" },
    { name: "Morgan", gender: "neutral" }, { name: "Tamsin", gender: "neutral" },
    { name: "Wyrd", gender: "neutral" }, { name: "Rune", gender: "neutral" },
    { name: "Fable", gender: "neutral" }, { name: "Bryn", gender: "neutral" },
  ],
};

const SURNAMES: Record<WitchStyleId, readonly string[]> = {
  gothic: [
    "Nightshade", "Blackthorn", "Crowfeather", "Ashveil", "Shadowmere", "Ravenwood",
    "Gravehollow", "Duskwalker", "Bloodmoor", "Thornfield", "Mourning", "Umbra",
    "Grimshaw", "Holloway", "Hexley", "Darkwater",
  ],
  herbal: [
    "Rootweaver", "Mossbrook", "Dewdrop", "Ferngrove", "Wildbloom", "Nettleton",
    "Sunleaf", "Thornberry", "Meadowsweet", "Woodbine", "Oakenshield", "Honeydew",
    "Bramblewood", "Greenbough", "Cloverfield", "Willowisp",
  ],
  celestial: [
    "Starweaver", "Moonwhisper", "Dawncaster", "Silvermoon", "Cometfall", "Nightsky",
    "Twilight", "Skydancer", "Solstice", "Astralwind", "Lunaris", "Eclipse",
    "Stargazer", "Suncrest", "Nebula", "Starborn",
  ],
  cozy: [
    "Kettlewell", "Candlewick", "Tealeaf", "Hearthstone", "Broomfield", "Cobwebb",
    "Buttonwood", "Pipkin", "Thimbleton", "Appleby", "Crumb", "Gingerroot",
    "Honeywell", "Lantern", "Puddleduck", "Warmhearth",
  ],
  sea: [
    "Tidecaller", "Saltwind", "Wavecrest", "Stormborn", "Seafroth", "Driftwood",
    "Deepwater", "Reefsong", "Brineheart", "Kelpweaver", "Foamrunner", "Squall",
    "Mistwalker", "Shellbourne", "Galeheart", "Shoalwater",
  ],
  ancient: [
    "Runekeeper", "Spellbinder", "Hexweaver", "Fatebringer", "Omenkeeper", "Bonecarver",
    "of the Hollow", "of the Mist", "of the Bog", "the Elder", "Oakmother", "Wyrdweaver",
    "Grimoire", "Soulward", "Ashborn", "Thornwraith",
  ],
};

const FAMILIARS: Record<WitchStyleId, readonly string[]> = {
  gothic: ["Black Raven", "Velvet Bat", "Obsidian Cat", "Shadow Hound", "Death's-Head Moth"],
  herbal: ["Mossy Toad", "Red Fox", "Bumblebee Swarm", "Spotted Barn Owl", "Garden Hedgehog"],
  celestial: ["Silver Owl", "White Moth", "Starling", "Albino Hare", "Lunar Lynx"],
  cozy: ["Calico Cat", "Teacup Mouse", "Plump Toad", "Ginger Tabby", "Sleepy Hedgehog"],
  sea: ["Storm Petrel", "Blue Crab", "Harbor Seal", "Tidepool Octopus", "Silver Gull"],
  ancient: ["Three-Eyed Crow", "White Stag", "Bog Viper", "Ancient Tortoise", "Dire Wolf"],
};

const CRAFTS: Record<WitchStyleId, readonly string[]> = {
  gothic: ["Shadow Wards", "Candle Necromancy", "Curse Breaking", "Mirror Scrying"],
  herbal: ["Potion Brewing", "Root Alchemy", "Forest Glamour", "Healing Salves"],
  celestial: ["Lunar Divination", "Astrology & Tarot", "Dreamwalking", "Starlight Charms"],
  cozy: ["Kitchen Enchantments", "Tea-Leaf Reading", "Hearth Blessings", "Baked Spells"],
  sea: ["Weather Calling", "Tide Divination", "Knot Magic", "Bottle Spells"],
  ancient: ["Rune Carving", "Bloodline Hexes", "Folklore Riddles", "Spirit Binding"],
};

export interface WitchNameItem {
  id: string;
  name: string;
  styleId: WitchStyleId;
  styleLabel: string;
  meta: string;
  hook: string;
}

function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function witchPoolSize(styles: WitchStyleId[], gender: WitchGender = "any"): number {
  const active = styles.length > 0 ? styles : WITCH_STYLES.map((s) => s.id);
  return active.reduce((sum, id) => {
    const firsts =
      gender === "any" ? FIRST_NAMES[id] : FIRST_NAMES[id].filter((f) => f.gender === gender);
    return sum + firsts.length * SURNAMES[id].length;
  }, 0);
}

export function generateWitchNames(
  styles: WitchStyleId[],
  gender: WitchGender,
  count: number,
  seed: number,
  excludeNames: ReadonlySet<string> = new Set(),
): WitchNameItem[] {
  const active = styles.length > 0 ? styles : WITCH_STYLES.map((s) => s.id);
  const rng = mulberry32(seed);
  const results: WitchNameItem[] = [];
  const seen = new Set<string>(excludeNames);
  const safeCount = Math.max(1, Math.min(20, count));

  let attempts = 0;
  const maxAttempts = safeCount * 40;
  while (results.length < safeCount && attempts < maxAttempts) {
    attempts++;
    const styleId = active[Math.floor(rng() * active.length)];
    const pool =
      gender === "any"
        ? FIRST_NAMES[styleId]
        : FIRST_NAMES[styleId].filter((f) => f.gender === gender);
    if (pool.length === 0) continue;

    const first = pool[Math.floor(rng() * pool.length)];
    const surnames = SURNAMES[styleId];
    const surname = surnames[Math.floor(rng() * surnames.length)];
    const name = `${first.name} ${surname}`;
    if (seen.has(name)) continue;
    seen.add(name);

    const styleMeta = WITCH_STYLES.find((s) => s.id === styleId)!;
    const familiar = FAMILIARS[styleId][Math.floor(rng() * FAMILIARS[styleId].length)];
    const craft = CRAFTS[styleId][Math.floor(rng() * CRAFTS[styleId].length)];

    results.push({
      id: `${styleId}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name,
      styleId,
      styleLabel: styleMeta.label,
      meta: `Familiar: ${familiar}`,
      hook: `Specialty: ${craft}`,
    });
  }

  return results;
}
