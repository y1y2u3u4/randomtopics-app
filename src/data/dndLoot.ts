export type CrTier = "0-4" | "5-10" | "11-16" | "17+";
export type LootMode = "individual" | "hoard";
export type MagicRarity = "Common" | "Uncommon" | "Rare" | "Very Rare" | "Legendary";
export type MagicItemType =
  | "Potion"
  | "Scroll"
  | "Weapon"
  | "Armor"
  | "Wondrous Item"
  | "Ring"
  | "Wand"
  | "Staff";

export const CR_TIERS: readonly { id: CrTier; label: string; tierName: string; detail: string }[] = [
  { id: "0-4", label: "CR 0–4", tierName: "Tier 1 · Local Heroes", detail: "Goblin camps, bandit leaders & early dungeons" },
  { id: "5-10", label: "CR 5–10", tierName: "Tier 2 · Heroes of the Realm", detail: "Young dragons, warlords & regional vaults" },
  { id: "11-16", label: "CR 11–16", tierName: "Tier 3 · Masters of the Realm", detail: "Adult dragons, liches & planar strongholds" },
  { id: "17+", label: "CR 17+", tierName: "Tier 4 · Masters of the World", detail: "Ancient dragons, archfiends & mythic hoards" },
] as const;

export const LOOT_MODES: readonly { id: LootMode; label: string; blurb: string }[] = [
  { id: "hoard", label: "Treasure Hoard", blurb: "Boss chests & vaults: coins, gems, art objects & magic items" },
  { id: "individual", label: "Individual Treasure", blurb: "Pocket loot from a single defeated monster or NPC" },
] as const;

export const MAGIC_RARITIES: readonly MagicRarity[] = [
  "Common",
  "Uncommon",
  "Rare",
  "Very Rare",
  "Legendary",
] as const;

export interface CoinPile {
  cp: number;
  sp: number;
  ep: number;
  gp: number;
  pp: number;
}

export interface GemTemplate {
  name: string;
  gp: number;
  description: string;
}

export interface GemDrop {
  name: string;
  unitGp: number;
  quantity: number;
  totalGp: number;
  description: string;
}

export interface ArtTemplate {
  name: string;
  gp: number;
}

export interface ArtDrop {
  name: string;
  unitGp: number;
  quantity: number;
  totalGp: number;
}

export interface MagicItem {
  id: string;
  name: string;
  rarity: MagicRarity;
  type: MagicItemType;
  attunement: boolean;
  estGp: number;
  effect: string;
}

export interface LootBundle {
  id: string;
  cr: CrTier;
  mode: LootMode;
  coins: CoinPile;
  coinsGp: number;
  gems: GemDrop[];
  gemsGp: number;
  artObjects: ArtDrop[];
  artGp: number;
  magicItems: MagicItem[];
  magicItemsGp: number;
  liquidGp: number;
  totalGp: number;
}

export const GEMSTONES: readonly GemTemplate[] = [
  // 10 gp
  { name: "Azurite", gp: 10, description: "Opaque mottled deep blue stone" },
  { name: "Banded Agate", gp: 10, description: "Translucent striped brown and white stone" },
  { name: "Blue Quartz", gp: 10, description: "Transparent pale sky-blue crystal" },
  { name: "Lapis Lazuli", gp: 10, description: "Opaque dark blue stone with gold flecks" },
  { name: "Malachite", gp: 10, description: "Opaque striated light and dark green stone" },
  { name: "Obsidian", gp: 10, description: "Glossy volcanic black glass shard" },
  { name: "Tiger Eye", gp: 10, description: "Translucent brown stone with golden sheen" },
  { name: "Turquoise", gp: 10, description: "Opaque light blue-green stone" },
  // 50 gp
  { name: "Bloodstone", gp: 50, description: "Opaque dark gray stone with crimson flecks" },
  { name: "Carnelian", gp: 50, description: "Opaque orange-red banded stone" },
  { name: "Citrine", gp: 50, description: "Transparent pale yellow-brown crystal" },
  { name: "Jasper", gp: 50, description: "Polished opaque brick-red stone" },
  { name: "Moonstone", gp: 50, description: "Translucent milky white gem with pale blue glow" },
  { name: "Onyx", gp: 50, description: "Smooth jet-black stone with white bands" },
  { name: "Quartz", gp: 50, description: "Faceted smoky translucent crystal" },
  { name: "Zircon", gp: 50, description: "Transparent pale blue-green gem" },
  // 100 gp
  { name: "Amber", gp: 100, description: "Warm golden-honey fossilized resin" },
  { name: "Amethyst", gp: 100, description: "Transparent deep violet crystal" },
  { name: "Coral", gp: 100, description: "Polished opaque crimson sea coral" },
  { name: "Garnet", gp: 100, description: "Deep wine-red faceted gemstone" },
  { name: "Jade", gp: 100, description: "Translucent deep emerald-green carved stone" },
  { name: "Jet", gp: 100, description: "Velvety deep black polished gem" },
  { name: "Pearl", gp: 100, description: "Lustrous opaque white ocean pearl" },
  { name: "Tourmaline", gp: 100, description: "Transparent pale green elongated prism" },
  // 500 gp
  { name: "Alexandrite", gp: 500, description: "Color-shifting dark green to violet gem" },
  { name: "Aquamarine", gp: 500, description: "Crystal-clear pale sea-blue gem" },
  { name: "Black Pearl", gp: 500, description: "Rare iridescent midnight-black pearl" },
  { name: "Blue Spinel", gp: 500, description: "Transparent deep cobalt-blue crystal" },
  { name: "Peridot", gp: 500, description: "Rich olive-green faceted gemstone" },
  { name: "Topaz", gp: 500, description: "Brilliant golden-yellow clear crystal" },
  // 1,000 gp
  { name: "Black Opal", gp: 1000, description: "Dark green stone flashing with fiery gold veins" },
  { name: "Blue Sapphire", gp: 1000, description: "Radiant clear royal-blue gemstone" },
  { name: "Emerald", gp: 1000, description: "Vivid deep bright green faceted gem" },
  { name: "Fire Opal", gp: 1000, description: "Translucent fiery red gem with amber sparks" },
  { name: "Star Ruby", gp: 1000, description: "Crimson gem showing a six-pointed white star" },
  { name: "Yellow Sapphire", gp: 1000, description: "Luminous golden-yellow royal gem" },
  // 5,000 gp
  { name: "Black Sapphire", gp: 5000, description: "Lustrous obsidian-dark sapphire with glowing star" },
  { name: "Diamond", gp: 5000, description: "Flawless transparent blue-white brilliant-cut gem" },
  { name: "Jacinth", gp: 5000, description: "Blazing fiery orange sovereign gem" },
  { name: "Ruby", gp: 5000, description: "Clear blood-crimson imperial gemstone" },
];

export const ART_OBJECTS: readonly ArtTemplate[] = [
  // 25 gp
  { name: "Silver ewer etched with vines", gp: 25 },
  { name: "Carved bone statuette of an owl", gp: 25 },
  { name: "Small gold bracelet with knotwork", gp: 25 },
  { name: "Cloth-of-gold ceremonial vestments", gp: 25 },
  { name: "Black velvet mask stitched with silver thread", gp: 25 },
  { name: "Copper chalice with silver filigree", gp: 25 },
  { name: "Pair of engraved bone dice in a silk pouch", gp: 25 },
  { name: "Small mirror set in a painted wooden frame", gp: 25 },
  // 250 gp
  { name: "Gold ring set with bloodstones", gp: 250 },
  { name: "Carved ivory statuette of a rearing steed", gp: 250 },
  { name: "Silver necklace with a gemstone pendant", gp: 250 },
  { name: "Bronze crown inlaid with moonstone", gp: 250 },
  { name: "Silk robe with gold-thread embroidery", gp: 250 },
  { name: "Large well-made tapestry of a coastal siege", gp: 250 },
  { name: "Brass mug with jade inlay", gp: 250 },
  { name: "Box of turquoise animal figurines", gp: 250 },
  // 750 gp
  { name: "Silver chalice set with moonstones", gp: 750 },
  { name: "Silver-plated steel longsword with jet hilt", gp: 750 },
  { name: "Carved harp of exotic wood with ivory inlay", gp: 750 },
  { name: "Small solid-gold idol of a forgotten deity", gp: 750 },
  { name: "Gold dragon comb set with red garnets", gp: 750 },
  { name: "Bottle stopper cork embossed with gold leaf and amethysts", gp: 750 },
  { name: "Ceremonial electrum dagger with black pearl pommel", gp: 750 },
  { name: "Silver and gold brooch shaped like a phoenix", gp: 750 },
  // 2,500 gp
  { name: "Fine gold chain set with a fire opal", gp: 2500 },
  { name: "Old masterpiece oil painting in a gilt frame", gp: 2500 },
  { name: "Embroidered silk and velvet mantle set with moonstones", gp: 2500 },
  { name: "Platinum bracelet set with a sapphire", gp: 2500 },
  { name: "Embroidered glove set with jewel chips", gp: 2500 },
  { name: "Jeweled anklet of hammered electrum", gp: 2500 },
  { name: "Gold music box playing a courtly nocturne", gp: 2500 },
  { name: "Gold circlet set with four aquamarines", gp: 2500 },
  // 7,500 gp
  { name: "Jeweled gold crown of an ancient monarch", gp: 7500 },
  { name: "Jeweled platinum ring with flawless diamond", gp: 7500 },
  { name: "Small gold statuette set with rubies", gp: 7500 },
  { name: "Gold cup set with emeralds", gp: 7500 },
  { name: "Gold jewelry box with platinum filigree", gp: 7500 },
  { name: "Painted gold child's sarcophagus", gp: 7500 },
  { name: "Jade game board with solid gold playing pieces", gp: 7500 },
  { name: "Bejeweled ivory drinking horn with gold filigree", gp: 7500 },
];

export const MAGIC_ITEMS: readonly MagicItem[] = [
  // Common (16)
  { id: "c-healing", name: "Potion of Healing", rarity: "Common", type: "Potion", attunement: false, estGp: 50, effect: "Regain 2d4 + 2 hit points when consumed as an action." },
  { id: "c-climbing", name: "Potion of Climbing", rarity: "Common", type: "Potion", attunement: false, estGp: 50, effect: "Gain climbing speed equal to walking speed and advantage on Athletics climb checks for 1 hour." },
  { id: "c-scroll-1", name: "Spell Scroll (1st Level)", rarity: "Common", type: "Scroll", attunement: false, estGp: 75, effect: "Contains a ready-to-cast 1st-level spell (e.g. Shield, Magic Missile, or Cure Wounds)." },
  { id: "c-billowing", name: "Cloak of Billowing", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 60, effect: "Use a bonus action to make the cloak billow dramatically in phantom wind." },
  { id: "c-moontouched", name: "Moon-Touched Longsword", rarity: "Common", type: "Weapon", attunement: false, estGp: 80, effect: "Sheds bright moonlight in a 15-ft radius and dim light for another 15 ft when unsheathed." },
  { id: "c-smoldering", name: "Smoldering Armor", rarity: "Common", type: "Armor", attunement: false, estGp: 85, effect: "Harmless wisps of smoke curl off the armor while worn; counts as magical against rust." },
  { id: "c-gleaming", name: "Shield of Expression", rarity: "Common", type: "Armor", attunement: false, estGp: 70, effect: "Embossed face on the shield shifts expression on your bonus-action command." },
  { id: "c-torch", name: "Everbright Lantern", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 65, effect: "Sheds steady bright light in a 30-ft radius without oil, heat, or smoke." },
  { id: "c-compass", name: "Wayfarer's Brass Compass", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 55, effect: "Always points toward the nearest fresh water source within 1 mile when tapped." },
  { id: "c-candle", name: "Candle of the Deep", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 50, effect: "Flame cannot be extinguished by wind or water and burns cleanly underwater." },
  { id: "c-quill", name: "Charlatan's Ink Quill", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 60, effect: "Writes in any ink color without dipping; ink fades completely after 24 hours if commanded." },
  { id: "c-pipe", name: "Pipe of Smoke Monsters", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 50, effect: "Exhale harmless 1-ft smoke illusions shaped like dragons, wolves, or knights." },
  { id: "c-horn", name: "Horn of Silent Alarm", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 75, effect: "Sound carries silently to one chosen creature within 600 ft (4 charges, regains 1d4 at dawn)." },
  { id: "c-charm", name: "Ruby of the War Mage", rarity: "Common", type: "Wondrous Item", attunement: true, estGp: 90, effect: "Attach to a simple or martial weapon to use it as a spellcasting focus." },
  { id: "c-boots", name: "Boots of False Tracks", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 65, effect: "Leave behind footprints of any other humanoid species of your size." },
  { id: "c-rope", name: "Rope of Mending", rarity: "Common", type: "Wondrous Item", attunement: false, estGp: 55, effect: "50-ft hempen rope that rejoins cleanly into one strand if cut and held together for 1 minute." },

  // Uncommon (18)
  { id: "u-bag", name: "Bag of Holding", rarity: "Uncommon", type: "Wondrous Item", attunement: false, estGp: 400, effect: "Holds up to 500 lbs (64 cu ft) in an extradimensional space while always weighing 15 lbs." },
  { id: "u-greater-heal", name: "Potion of Greater Healing", rarity: "Uncommon", type: "Potion", attunement: false, estGp: 150, effect: "Regain 4d4 + 4 hit points when drunk as an action." },
  { id: "u-weapon-1", name: "+1 Weapon (Longsword or Rapier)", rarity: "Uncommon", type: "Weapon", attunement: false, estGp: 350, effect: "Grants +1 bonus to attack and damage rolls; overcomes resistance to nonmagical attacks." },
  { id: "u-shield-1", name: "+1 Shield", rarity: "Uncommon", type: "Armor", attunement: false, estGp: 350, effect: "Grants +1 bonus to AC in addition to a shield's normal +2 AC bonus." },
  { id: "u-cloak-prot", name: "Cloak of Protection", rarity: "Uncommon", type: "Wondrous Item", attunement: true, estGp: 450, effect: "Grants +1 bonus to AC and all saving throws while worn." },
  { id: "u-boots-elven", name: "Boots of Elvenkind", rarity: "Uncommon", type: "Wondrous Item", attunement: false, estGp: 350, effect: "Steps make no sound; advantage on Dexterity (Stealth) checks that rely on moving silently." },
  { id: "u-goggles", name: "Goggles of Night", rarity: "Uncommon", type: "Wondrous Item", attunement: false, estGp: 300, effect: "Grants 60-ft darkvision (or extends existing darkvision by +60 ft)." },
  { id: "u-wand-mm", name: "Wand of Magic Missiles", rarity: "Uncommon", type: "Wand", attunement: false, estGp: 400, effect: "7 charges; spend 1+ charges to cast Magic Missile without a spell slot (regains 1d6+1 at dawn)." },
  { id: "u-immovable", name: "Immovable Rod", rarity: "Uncommon", type: "Wondrous Item", attunement: false, estGp: 300, effect: "Press button to lock the iron rod in place in midair; holds up to 8,000 lbs (DC 30 Strength to move)." },
  { id: "u-gauntlets", name: "Gauntlets of Ogre Power", rarity: "Uncommon", type: "Wondrous Item", attunement: true, estGp: 450, effect: "Sets your Strength score to 19 while worn." },
  { id: "u-pearl", name: "Pearl of Power", rarity: "Uncommon", type: "Wondrous Item", attunement: true, estGp: 450, effect: "Once per dawn, speak command word as an action to regain one expended spell slot up to 3rd level." },
  { id: "u-broom", name: "Broom of Flying", rarity: "Uncommon", type: "Wondrous Item", attunement: false, estGp: 500, effect: "Command word grants a 50-ft flying speed (30 ft if carrying 200–400 lbs)." },
  { id: "u-invis", name: "Potion of Invisibility (Lesser Draught)", rarity: "Uncommon", type: "Potion", attunement: false, estGp: 250, effect: "Become invisible for 10 minutes; ends early if you attack or cast a spell." },
  { id: "u-mithral", name: "Mithral Half Plate", rarity: "Uncommon", type: "Armor", attunement: false, estGp: 500, effect: "Medium armor (AC 15 + Dex max 2) with no Stealth disadvantage and no Strength requirement." },
  { id: "u-ring-swim", name: "Ring of Swimming", rarity: "Uncommon", type: "Ring", attunement: false, estGp: 250, effect: "Grants a 40-ft swimming speed while worn." },
  { id: "u-scroll-3", name: "Spell Scroll (3rd Level)", rarity: "Uncommon", type: "Scroll", attunement: false, estGp: 300, effect: "Single-use 3rd-level spell (e.g. Fireball, Counterspell, or Revivify)." },
  { id: "u-winged", name: "Winged Boots", rarity: "Uncommon", type: "Wondrous Item", attunement: true, estGp: 500, effect: "Fly at your walking speed for up to 4 hours total; regains 2 hours per 12 hours unused." },
  { id: "u-sentinel", name: "Sentinel Shield", rarity: "Uncommon", type: "Armor", attunement: false, estGp: 400, effect: "Grants advantage on Initiative rolls and Wisdom (Perception) checks while held." },

  // Rare (18)
  { id: "r-flame-tongue", name: "Flame Tongue Sword", rarity: "Rare", type: "Weapon", attunement: true, estGp: 3200, effect: "Bonus action ignites blade for 40-ft bright light and +2d6 fire damage on every hit." },
  { id: "r-weapon-2", name: "+2 Weapon (Greatsword or Longbow)", rarity: "Rare", type: "Weapon", attunement: false, estGp: 2800, effect: "Grants +2 bonus to attack and damage rolls." },
  { id: "r-armor-1", name: "+1 Breastplate or Plate Armor", rarity: "Rare", type: "Armor", attunement: false, estGp: 2500, effect: "Grants +1 bonus to AC on top of the base armor class." },
  { id: "r-ring-prot", name: "Ring of Protection", rarity: "Rare", type: "Ring", attunement: true, estGp: 3000, effect: "Grants +1 bonus to AC and all saving throws while worn." },
  { id: "r-cloak-disp", name: "Cloak of Displacement", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 3800, effect: "Projects a shifting illusion giving attackers disadvantage on attacks against you until you take damage." },
  { id: "r-ring-spell", name: "Ring of Spell Storing", rarity: "Rare", type: "Ring", attunement: true, estGp: 3500, effect: "Stores up to 5 levels of spells cast into it; wearer can cast any stored spell using the caster's DC." },
  { id: "r-wand-fire", name: "Wand of Fireballs", rarity: "Rare", type: "Wand", attunement: true, estGp: 3200, effect: "7 charges; cast Fireball (DC 15, +1 slot level per extra charge). Regains 1d6+1 charges at dawn." },
  { id: "r-belt-hill", name: "Belt of Hill Giant Strength", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 3600, effect: "Sets your Strength score to 21 while worn." },
  { id: "r-amulet-health", name: "Amulet of Health", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 3200, effect: "Sets your Constitution score to 19 while worn." },
  { id: "r-sun-blade", name: "Sun Blade", rarity: "Rare", type: "Weapon", attunement: true, estGp: 4000, effect: "Finesse radiant +2 blade dealing radiant damage (+1d8 extra vs undead) and shedding true sunlight." },
  { id: "r-cape-mount", name: "Cape of the Mountebank", rarity: "Rare", type: "Wondrous Item", attunement: false, estGp: 2600, effect: "Once per dawn, cast Dimension Door in a dramatic puff of brimstone smoke." },
  { id: "r-sup-heal", name: "Potion of Superior Healing", rarity: "Rare", type: "Potion", attunement: false, estGp: 500, effect: "Regain 8d4 + 8 hit points when consumed as an action." },
  { id: "r-bracers-def", name: "Bracers of Defense", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 3000, effect: "Grants +2 bonus to AC while wearing no armor and using no shield." },
  { id: "r-boots-speed", name: "Boots of Speed", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 2800, effect: "Bonus action doubles walking speed and imposes disadvantage on opportunity attacks for up to 10 minutes." },
  { id: "r-staff-heal", name: "Staff of Healing", rarity: "Rare", type: "Staff", attunement: true, estGp: 3400, effect: "10 charges for Cure Wounds, Lesser Restoration, and Mass Cure Wounds (regains 1d6+4 at dawn)." },
  { id: "r-scroll-5", name: "Spell Scroll (5th Level)", rarity: "Rare", type: "Scroll", attunement: false, estGp: 1500, effect: "Single-use 5th-level spell (e.g. Wall of Force, Greater Restoration, or Cone of Cold)." },
  { id: "r-mantle", name: "Mantle of Spell Resistance", rarity: "Rare", type: "Wondrous Item", attunement: true, estGp: 3800, effect: "Grants advantage on all saving throws against spells." },
  { id: "r-vicious", name: "Vicious Warhammer", rarity: "Rare", type: "Weapon", attunement: false, estGp: 2200, effect: "Deals an extra 2d6 damage of the weapon's type whenever you roll a natural 20." },

  // Very Rare (16)
  { id: "vr-weapon-3", name: "+3 Weapon (Longsword, Greataxe or Bow)", rarity: "Very Rare", type: "Weapon", attunement: false, estGp: 18000, effect: "Grants +3 bonus to attack and damage rolls." },
  { id: "vr-armor-2", name: "+2 Plate or Studded Leather Armor", rarity: "Very Rare", type: "Armor", attunement: false, estGp: 16000, effect: "Grants +2 bonus to AC on top of the base armor class." },
  { id: "vr-staff-power", name: "Staff of Power", rarity: "Very Rare", type: "Staff", attunement: true, estGp: 28000, effect: "+2 quarterstaff, +2 AC, +2 saves, +2 spell attacks, and 20 charges of high-tier spells." },
  { id: "vr-ring-regen", name: "Ring of Regeneration", rarity: "Very Rare", type: "Ring", attunement: true, estGp: 20000, effect: "Regain 1d6 HP every 10 minutes while you have at least 1 HP; regrows lost limbs over days." },
  { id: "vr-belt-fire", name: "Belt of Fire Giant Strength", rarity: "Very Rare", type: "Wondrous Item", attunement: true, estGp: 24000, effect: "Sets your Strength score to 25 while worn." },
  { id: "vr-oathbow", name: "Oathbow", rarity: "Very Rare", type: "Weapon", attunement: true, estGp: 18500, effect: "Sworn Enemy takes +3d6 piercing damage, no cover below full, and advantage on all your attacks." },
  { id: "vr-carpet", name: "Carpet of Flying (5 ft × 7 ft)", rarity: "Very Rare", type: "Wondrous Item", attunement: false, estGp: 22000, effect: "Command word flies at 40 ft carrying up to 600 lbs (800 lbs at half speed)." },
  { id: "vr-frost-brand", name: "Frost Brand Greatsword", rarity: "Very Rare", type: "Weapon", attunement: true, estGp: 19000, effect: "+1d6 cold damage on hit, resistance to fire damage, and extinguishes nonmagical flames in 30 ft." },
  { id: "vr-sup-heal", name: "Potion of Supreme Healing", rarity: "Very Rare", type: "Potion", attunement: false, estGp: 2500, effect: "Regain 10d4 + 20 hit points when consumed as an action." },
  { id: "vr-shield-3", name: "+3 Shield", rarity: "Very Rare", type: "Armor", attunement: false, estGp: 18000, effect: "Grants +3 bonus to AC in addition to the shield's normal +2 AC (+5 AC total)." },
  { id: "vr-amulet-planes", name: "Amulet of the Planes", rarity: "Very Rare", type: "Wondrous Item", attunement: true, estGp: 25000, effect: "Pass a DC 15 Intelligence check to cast Plane Shift to a chosen destination plane." },
  { id: "vr-dancing", name: "Dancing Sword", rarity: "Very Rare", type: "Weapon", attunement: true, estGp: 17500, effect: "Bonus action tosses sword into the air to hover and strike foes up to 30 ft away for 4 rounds." },
  { id: "vr-robe-stars", name: "Robe of Stars", rarity: "Very Rare", type: "Wondrous Item", attunement: true, estGp: 24000, effect: "+1 to all saves, 6 detachable stars that cast 5th-level Magic Missile, and Astral Plane step." },
  { id: "vr-tome-clear", name: "Tome of Clear Thought", rarity: "Very Rare", type: "Wondrous Item", attunement: false, estGp: 30000, effect: "Study 48 hours over 6 days to permanently increase Intelligence score and max by +2." },
  { id: "vr-scroll-7", name: "Spell Scroll (7th Level)", rarity: "Very Rare", type: "Scroll", attunement: false, estGp: 10000, effect: "Single-use 7th-level spell (e.g. Teleport, Forcecage, or Resurrection)." },
  { id: "vr-cloak-arach", name: "Cloak of Arachnida", rarity: "Very Rare", type: "Wondrous Item", attunement: true, estGp: 20000, effect: "Poison resistance, spider climb on ceilings, web immunity, and daily Web spell." },

  // Legendary (14)
  { id: "l-vorpal", name: "Vorpal Sword", rarity: "Legendary", type: "Weapon", attunement: true, estGp: 75000, effect: "+3 slashing blade that ignores slashing resistance and beheads foes on a natural 20 (or +6d8 slashing)." },
  { id: "l-holy-avenger", name: "Holy Avenger", rarity: "Legendary", type: "Weapon", attunement: true, estGp: 85000, effect: "+3 sword, +2d10 radiant vs fiends/undead, and 10-ft (30-ft at lvl 17) aura granting advantage vs magic." },
  { id: "l-staff-magi", name: "Staff of the Magi", rarity: "Legendary", type: "Staff", attunement: true, estGp: 95000, effect: "+2 staff, 50 charges of archmage spells, spell absorption reaction, and Retributive Strike." },
  { id: "l-robe-arch", name: "Robe of the Archmagi", rarity: "Legendary", type: "Wondrous Item", attunement: true, estGp: 80000, effect: "Base AC 15 + Dex, advantage on saves vs spells, and +2 to spell save DC and spell attacks." },
  { id: "l-ring-invis", name: "Ring of Invisibility", rarity: "Legendary", type: "Ring", attunement: true, estGp: 65000, effect: "Turn invisible at will as an action until you remove the ring, attack, or cast a spell." },
  { id: "l-ring-three", name: "Ring of Three Wishes", rarity: "Legendary", type: "Ring", attunement: false, estGp: 120000, effect: "Contains 1d3 charges allowing the wearer to cast the 9th-level Wish spell." },
  { id: "l-armor-3", name: "+3 Plate Armor", rarity: "Legendary", type: "Armor", attunement: false, estGp: 70000, effect: "Heavy armor granting AC 21 total with supreme arcane reinforcement." },
  { id: "l-belt-storm", name: "Belt of Storm Giant Strength", rarity: "Legendary", type: "Wondrous Item", attunement: true, estGp: 90000, effect: "Sets your Strength score to 29 while worn." },
  { id: "l-cloak-invis", name: "Cloak of Invisibility", rarity: "Legendary", type: "Wondrous Item", attunement: true, estGp: 75000, effect: "Pull hood up to become invisible for up to 2 hours total; regains 1 hour per 12 hours unused." },
  { id: "l-luck-blade", name: "Luck Blade", rarity: "Legendary", type: "Weapon", attunement: true, estGp: 90000, effect: "+1 sword, +1 to all saves, daily reroll of any attack/check/save, plus 1d4–1 Wish charges." },
  { id: "l-ring-spell-turn", name: "Ring of Spell Turning", rarity: "Legendary", type: "Ring", attunement: true, estGp: 70000, effect: "Advantage on saves vs single-target spells; rolling a natural 20 reflects spells of 7th level or lower back." },
  { id: "l-scroll-9", name: "Spell Scroll (9th Level)", rarity: "Legendary", type: "Scroll", attunement: false, estGp: 50000, effect: "Single-use 9th-level spell (e.g. Meteor Swarm, True Resurrection, or Foresight)." },
  { id: "l-defender", name: "Defender Longsword", rarity: "Legendary", type: "Weapon", attunement: true, estGp: 68000, effect: "+3 sword; transfer any portion of its +3 bonus to your AC on your first attack each turn." },
  { id: "l-sphere", name: "Cubic Gate", rarity: "Legendary", type: "Wondrous Item", attunement: false, estGp: 72000, effect: "3 charges per dawn to cast Gate or Plane Shift across 6 keyed planes of existence." },
];

export function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function rollDice(count: number, sides: number, rng: () => number): number {
  let total = 0;
  for (let i = 0; i < count; i++) {
    total += Math.floor(rng() * sides) + 1;
  }
  return total;
}

function pickOne<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

export function coinsToGp(coins: CoinPile): number {
  const raw =
    coins.cp * 0.01 +
    coins.sp * 0.1 +
    coins.ep * 0.5 +
    coins.gp +
    coins.pp * 10;
  return Math.round(raw * 100) / 100;
}

function pickGemsByValue(unitGp: number, quantity: number, rng: () => number): GemDrop[] {
  if (quantity <= 0) return [];
  const pool = GEMSTONES.filter((g) => g.gp === unitGp);
  const grouped = new Map<string, GemDrop>();
  for (let i = 0; i < quantity; i++) {
    const gem = pickOne(pool, rng);
    const existing = grouped.get(gem.name);
    if (existing) {
      existing.quantity += 1;
      existing.totalGp = existing.quantity * existing.unitGp;
    } else {
      grouped.set(gem.name, {
        name: gem.name,
        unitGp: gem.gp,
        quantity: 1,
        totalGp: gem.gp,
        description: gem.description,
      });
    }
  }
  return [...grouped.values()];
}

function pickArtByValue(unitGp: number, quantity: number, rng: () => number): ArtDrop[] {
  if (quantity <= 0) return [];
  const pool = ART_OBJECTS.filter((a) => a.gp === unitGp);
  const grouped = new Map<string, ArtDrop>();
  for (let i = 0; i < quantity; i++) {
    const art = pickOne(pool, rng);
    const existing = grouped.get(art.name);
    if (existing) {
      existing.quantity += 1;
      existing.totalGp = existing.quantity * existing.unitGp;
    } else {
      grouped.set(art.name, {
        name: art.name,
        unitGp: art.gp,
        quantity: 1,
        totalGp: art.gp,
      });
    }
  }
  return [...grouped.values()];
}

function pickMagicItems(rarities: MagicRarity[], rng: () => number): MagicItem[] {
  const seen = new Set<string>();
  const picked: MagicItem[] = [];
  for (const rarity of rarities) {
    const pool = MAGIC_ITEMS.filter((m) => m.rarity === rarity && !seen.has(m.id));
    const fallback = MAGIC_ITEMS.filter((m) => m.rarity === rarity);
    const source = pool.length > 0 ? pool : fallback;
    const item = pickOne(source, rng);
    seen.add(item.id);
    picked.push(item);
  }
  return picked;
}

function rollIndividualCoins(cr: CrTier, rng: () => number): CoinPile {
  const d100 = rollDice(1, 100, rng);
  const coins: CoinPile = { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };

  if (cr === "0-4") {
    if (d100 <= 30) coins.cp = rollDice(5, 6, rng);
    else if (d100 <= 60) coins.sp = rollDice(4, 6, rng);
    else if (d100 <= 70) coins.ep = rollDice(3, 6, rng);
    else if (d100 <= 95) coins.gp = rollDice(3, 6, rng);
    else coins.pp = rollDice(1, 6, rng);
  } else if (cr === "5-10") {
    if (d100 <= 30) {
      coins.cp = rollDice(4, 6, rng) * 100;
      coins.ep = rollDice(1, 6, rng) * 10;
    } else if (d100 <= 60) {
      coins.sp = rollDice(6, 6, rng) * 10;
      coins.gp = rollDice(2, 6, rng) * 10;
    } else if (d100 <= 70) {
      coins.ep = rollDice(3, 6, rng) * 10;
      coins.gp = rollDice(2, 6, rng) * 10;
    } else if (d100 <= 95) {
      coins.gp = rollDice(4, 6, rng) * 10;
    } else {
      coins.gp = rollDice(2, 6, rng) * 10;
      coins.pp = rollDice(3, 6, rng);
    }
  } else if (cr === "11-16") {
    if (d100 <= 20) {
      coins.sp = rollDice(4, 6, rng) * 100;
      coins.gp = rollDice(1, 6, rng) * 100;
    } else if (d100 <= 35) {
      coins.ep = rollDice(1, 6, rng) * 100;
      coins.gp = rollDice(1, 6, rng) * 100;
    } else if (d100 <= 75) {
      coins.gp = rollDice(2, 6, rng) * 100;
      coins.pp = rollDice(1, 6, rng) * 10;
    } else {
      coins.gp = rollDice(2, 6, rng) * 100;
      coins.pp = rollDice(2, 6, rng) * 10;
    }
  } else {
    if (d100 <= 15) {
      coins.ep = rollDice(2, 6, rng) * 1000;
      coins.gp = rollDice(8, 6, rng) * 100;
    } else if (d100 <= 55) {
      coins.gp = rollDice(1, 6, rng) * 1000;
      coins.pp = rollDice(1, 6, rng) * 100;
    } else {
      coins.gp = rollDice(1, 6, rng) * 1000;
      coins.pp = rollDice(2, 6, rng) * 100;
    }
  }

  return coins;
}

export function generateDndLoot(
  cr: CrTier,
  mode: LootMode,
  rng: () => number = Math.random,
  idOverride?: string,
): LootBundle {
  const id = idOverride ?? `${cr}-${mode}-${Math.floor(rng() * 1e9).toString(36)}`;

  if (mode === "individual") {
    const coins = rollIndividualCoins(cr, rng);
    const coinsGp = coinsToGp(coins);
    const bonusRoll = rollDice(1, 100, rng);
    const gems: GemDrop[] =
      cr === "0-4"
        ? bonusRoll >= 75 ? pickGemsByValue(10, 1, rng) : []
        : cr === "5-10"
          ? bonusRoll >= 65 ? pickGemsByValue(50, rollDice(1, 2, rng), rng) : []
          : cr === "11-16"
            ? bonusRoll >= 55 ? pickGemsByValue(100, rollDice(1, 3, rng), rng) : []
            : bonusRoll >= 45 ? pickGemsByValue(500, rollDice(1, 3, rng), rng) : [];
    const magicItems: MagicItem[] =
      cr === "0-4"
        ? bonusRoll >= 85 ? pickMagicItems(["Common"], rng) : []
        : cr === "5-10"
          ? bonusRoll >= 80 ? pickMagicItems(["Uncommon"], rng) : []
          : cr === "11-16"
            ? bonusRoll >= 75 ? pickMagicItems(["Rare"], rng) : []
            : bonusRoll >= 70 ? pickMagicItems(["Very Rare"], rng) : [];
    const gemsGp = gems.reduce((s, g) => s + g.totalGp, 0);
    const magicItemsGp = magicItems.reduce((s, m) => s + m.estGp, 0);
    const liquidGp = Math.round((coinsGp + gemsGp) * 100) / 100;
    return {
      id,
      cr,
      mode,
      coins,
      coinsGp,
      gems,
      gemsGp,
      artObjects: [],
      artGp: 0,
      magicItems,
      magicItemsGp,
      liquidGp,
      totalGp: Math.round((liquidGp + magicItemsGp) * 100) / 100,
    };
  }

  // Treasure Hoard (5e DMG CR 0-4 / 5-10 / 11-16 / 17+ scales)
  let coins: CoinPile;
  let gems: GemDrop[];
  let artObjects: ArtDrop[];
  let magicRarities: MagicRarity[];

  if (cr === "0-4") {
    coins = {
      cp: rollDice(6, 6, rng) * 100,
      sp: rollDice(3, 6, rng) * 100,
      ep: 0,
      gp: rollDice(2, 6, rng) * 10,
      pp: 0,
    };
    const gemTier = rng() < 0.5 ? 10 : 50;
    gems = pickGemsByValue(gemTier, rollDice(2, 4, rng), rng);
    artObjects = pickArtByValue(25, rollDice(1, 4, rng), rng);
    magicRarities = rng() < 0.55 ? ["Common", "Uncommon"] : ["Common", "Common", "Uncommon"];
  } else if (cr === "5-10") {
    coins = {
      cp: rollDice(2, 6, rng) * 100,
      sp: rollDice(2, 6, rng) * 1000,
      ep: 0,
      gp: rollDice(6, 6, rng) * 100,
      pp: rollDice(3, 6, rng) * 10,
    };
    const gemTier = rng() < 0.5 ? 50 : 100;
    gems = pickGemsByValue(gemTier, rollDice(3, 4, rng), rng);
    artObjects = pickArtByValue(250, rollDice(2, 3, rng), rng);
    magicRarities = rng() < 0.5 ? ["Uncommon", "Uncommon", "Rare"] : ["Common", "Uncommon", "Rare"];
  } else if (cr === "11-16") {
    coins = {
      cp: 0,
      sp: 0,
      ep: 0,
      gp: rollDice(4, 6, rng) * 1000,
      pp: rollDice(5, 6, rng) * 100,
    };
    const gemTier = rng() < 0.5 ? 500 : 1000;
    gems = pickGemsByValue(gemTier, rollDice(3, 4, rng), rng);
    artObjects = pickArtByValue(rng() < 0.5 ? 750 : 2500, rollDice(2, 3, rng), rng);
    magicRarities = rng() < 0.5 ? ["Uncommon", "Rare", "Very Rare"] : ["Rare", "Rare", "Very Rare"];
  } else {
    coins = {
      cp: 0,
      sp: 0,
      ep: 0,
      gp: rollDice(12, 6, rng) * 1000,
      pp: rollDice(8, 6, rng) * 1000,
    };
    const gemTier = rng() < 0.45 ? 1000 : 5000;
    gems = pickGemsByValue(gemTier, rollDice(2, 6, rng), rng);
    artObjects = pickArtByValue(rng() < 0.5 ? 2500 : 7500, rollDice(1, 4, rng), rng);
    magicRarities =
      rng() < 0.5
        ? ["Rare", "Very Rare", "Legendary"]
        : ["Very Rare", "Very Rare", "Legendary"];
  }

  const magicItems = pickMagicItems(magicRarities, rng);
  const coinsGp = coinsToGp(coins);
  const gemsGp = gems.reduce((s, g) => s + g.totalGp, 0);
  const artGp = artObjects.reduce((s, a) => s + a.totalGp, 0);
  const magicItemsGp = magicItems.reduce((s, m) => s + m.estGp, 0);
  const liquidGp = Math.round((coinsGp + gemsGp + artGp) * 100) / 100;
  const totalGp = Math.round((liquidGp + magicItemsGp) * 100) / 100;

  return {
    id,
    cr,
    mode,
    coins,
    coinsGp,
    gems,
    gemsGp,
    artObjects,
    artGp,
    magicItems,
    magicItemsGp,
    liquidGp,
    totalGp,
  };
}

export function formatGp(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `${rounded.toLocaleString("en-US")} gp`;
}

export function formatCoinsSummary(coins: CoinPile): string {
  const parts: string[] = [];
  if (coins.pp > 0) parts.push(`${coins.pp.toLocaleString("en-US")} pp`);
  if (coins.gp > 0) parts.push(`${coins.gp.toLocaleString("en-US")} gp`);
  if (coins.ep > 0) parts.push(`${coins.ep.toLocaleString("en-US")} ep`);
  if (coins.sp > 0) parts.push(`${coins.sp.toLocaleString("en-US")} sp`);
  if (coins.cp > 0) parts.push(`${coins.cp.toLocaleString("en-US")} cp`);
  return parts.length > 0 ? parts.join(", ") : "0 gp";
}

export function formatLootCopyText(bundle: LootBundle, partySize = 4): string {
  const modeLabel = bundle.mode === "hoard" ? "Treasure Hoard" : "Individual Treasure";
  const lines: string[] = [
    `D&D 5e Loot — CR ${bundle.cr} (${modeLabel})`,
    `========================================`,
    `Coins (${formatGp(bundle.coinsGp)}): ${formatCoinsSummary(bundle.coins)}`,
  ];

  if (bundle.gems.length > 0) {
    lines.push("", `Gemstones (${formatGp(bundle.gemsGp)}):`);
    for (const g of bundle.gems) {
      lines.push(`- ${g.quantity}x ${g.name} (${formatGp(g.unitGp)} each = ${formatGp(g.totalGp)}) — ${g.description}`);
    }
  }

  if (bundle.artObjects.length > 0) {
    lines.push("", `Art Objects (${formatGp(bundle.artGp)}):`);
    for (const a of bundle.artObjects) {
      lines.push(`- ${a.quantity}x ${a.name} (${formatGp(a.unitGp)} each = ${formatGp(a.totalGp)})`);
    }
  }

  if (bundle.magicItems.length > 0) {
    lines.push("", `Magic Items (Est. ${formatGp(bundle.magicItemsGp)}):`);
    for (const m of bundle.magicItems) {
      const attune = m.attunement ? ", requires attunement" : "";
      lines.push(`- ${m.name} [${m.rarity} ${m.type}${attune}] (~${formatGp(m.estGp)}) — ${m.effect}`);
    }
  }

  const split = Math.max(1, Math.min(12, Math.floor(partySize)));
  lines.push(
    "",
    `Coin + Gems + Art Value: ${formatGp(bundle.liquidGp)} (${formatGp(bundle.liquidGp / split)} per player for ${split})`,
    `Total Hoard Value (incl. Magic Items): ${formatGp(bundle.totalGp)}`,
  );

  return lines.join("\n");
}

export const INITIAL_LOOT_BUNDLE: LootBundle = generateDndLoot(
  "5-10",
  "hoard",
  makeSeededRng(1490),
  "initial-cr5-10-hoard",
);
