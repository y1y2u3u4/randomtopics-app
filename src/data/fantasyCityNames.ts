export type FantasyCityStyle =
  | "High Fantasy"
  | "Dark"
  | "Elven"
  | "Dwarven"
  | "Coastal"
  | "Desert";

export type FantasyCityScale = "Village" | "City" | "Capital";

export interface FantasyCityEntry {
  id: string;
  name: string;
  style: FantasyCityStyle;
  scale: FantasyCityScale;
  population: string;
  landmark: string;
  loreHook: string;
  rootNote: string;
}

export const FANTASY_CITY_STYLES: readonly FantasyCityStyle[] = [
  "High Fantasy",
  "Dark",
  "Elven",
  "Dwarven",
  "Coastal",
  "Desert",
] as const;

export const FANTASY_CITY_SCALES: readonly FantasyCityScale[] = [
  "Village",
  "City",
  "Capital",
] as const;

interface StyleBank {
  prefixes: readonly string[];
  suffixes: Record<FantasyCityScale, readonly string[]>;
  twoWordTitles: Record<FantasyCityScale, readonly string[]>;
  separator: "" | "-" | " ";
  landmarks: Record<FantasyCityScale, readonly string[]>;
  hooks: Record<FantasyCityScale, readonly string[]>;
}

const STYLE_BANKS: Record<FantasyCityStyle, StyleBank> = {
  "High Fantasy": {
    prefixes: [
      "Silver",
      "Gold",
      "Sun",
      "Crown",
      "Dawn",
      "Star",
      "Bright",
      "Val",
      "Aure",
      "Storm",
      "White",
      "Oath",
      "Falcon",
      "Amber",
      "Rose",
      "Crest",
      "Ever",
      "Sky",
      "Lion",
      "Grace",
      "High",
      "Crystal",
      "Wind",
      "Lumen",
      "Marble",
      "Royal",
      "Gild",
      "Azure",
      "Sovereign",
      "Radiant",
    ],
    suffixes: {
      Village: [
        "brook",
        "meadow",
        "stead",
        "wick",
        "glen",
        "field",
        "mill",
        "croft",
        "vale",
        "ford",
        "heath",
        "green",
      ],
      City: [
        "haven",
        "hold",
        "bridge",
        "watch",
        "gate",
        "keep",
        "crest",
        "reach",
        "hall",
        "market",
        "bell",
        "ward",
      ],
      Capital: [
        "spire",
        "crown",
        "throne",
        "citadel",
        "bastion",
        "palace",
        "sanctum",
        "dominion",
        "aegis",
        "majesty",
        "glory",
        "sovereign",
      ],
    },
    twoWordTitles: {
      Village: ["Vale of", "Little", "Old", "Upper"],
      City: ["New", "Fort", "Grand", "Saint"],
      Capital: ["High", "Imperial", "Royal", "Grand"],
    },
    separator: "",
    landmarks: {
      Village: [
        "Sun-Dial Inn",
        "Old Griffon Post",
        "Whitebridge Chapel",
        "Orchard Watchtower",
        "Silverbell Mill",
        "Bannerstone Square",
      ],
      City: [
        "Astral Guildhall",
        "Seven-Arch Viaduct",
        "Gilded Belltower",
        "Tournament Ward",
        "Marble Library",
        "Knight's Forum",
      ],
      Capital: [
        "Sunburst Spire",
        "Hall of Oaths",
        "Floating Observatory",
        "Crownbridge Citadel",
        "Radiant Basilica",
        "Sapphire Throne Room",
      ],
    },
    hooks: {
      Village: [
        "A peaceful crossroads hamlet where retired royal couriers still keep a secret relay of winged steeds.",
        "Every autumn, its apple-pressers brew a golden cider prized by nobles three kingdoms away.",
        "Built beside a healing spring whose waters glow faint silver on the night of every royal coronation.",
        "Local stonemasons swear the mossy arch in the village square is the last standing gate of an older empire.",
        "Traders pause here before the mountain pass, trading gossip for warm bread and blessed road-lanterns.",
        "A quiet valley settlement famous for training the kingdom's finest falconers and mapmakers.",
        "Its bronze curfew bell was forged from melted swords after a century-old peace treaty.",
      ],
      City: [
        "A walled river metropolis whose twin bridges collect tolls in silver coin, parchment, and sworn favors.",
        "Home to the premier arcane academy of the realm, where apprentice weather-mages accidentally turn market day snowy.",
        "Its tiered white-marble plazas ring with guild banners, cathedral chimes, and rival merchant bids.",
        "A proud fortress-city guarding the eastern pass, rebuilt three times and never once surrendered.",
        "Renowned for its glassblowers and clockwork streetlamps that stay lit from dusk until first bell.",
        "Pilgrims and adventurers crowd its inns each spring to register for the realm's Grand Charter Expeditions.",
        "Every noble house maintains a townhouse here, turning seasonal balls into quiet battlegrounds of diplomacy.",
      ],
      Capital: [
        "The radiant seat of the realm, crowned by terraced white towers and a sky-bridge lit by captured starlight.",
        "Seven concentric rings of gilded stone rise toward the High Citadel where ancient crown-oaths are still binding magic.",
        "Ambassadors from fourteen provinces navigate its canal-lined boulevards, grand libraries, and whispering court gardens.",
        "From its hilltop observatory, royal astronomers chart eclipses that legally decide tax years and royal decrees.",
        "An ancient imperial capital where griffon patrols circle marble spires and every guild charter bears the sovereign's wax.",
        "Its sunlit forum holds ten thousand citizens during royal festivals, while deep below sit vaults of forgotten treaties.",
        "The beating heart of a sprawling kingdom, powered by crystal aqueducts and guarded by an unbroken order of paladins.",
      ],
    },
  },
  Dark: {
    prefixes: [
      "Grim",
      "Ash",
      "Dread",
      "Raven",
      "Blight",
      "Cinder",
      "Mour",
      "Shadow",
      "Bleak",
      "Thorn",
      "Iron",
      "Crow",
      "Bane",
      "Dusk",
      "Vesper",
      "Gloom",
      "Night",
      "Wraith",
      "Ruin",
      "Sable",
      "Mire",
      "Hollow",
      "Frost",
      "Obsid",
      "Grave",
      "Hex",
      "Umbra",
      "Vile",
      "Scorn",
      "Mal",
    ],
    suffixes: {
      Village: [
        "moor",
        "fen",
        "hollow",
        "wick",
        "barrow",
        "marsh",
        "grave",
        "mire",
        "creek",
        "croft",
        "rot",
        "heath",
      ],
      City: [
        "crag",
        "scar",
        "hold",
        "watch",
        "gate",
        "keep",
        "fall",
        "chasm",
        "ridge",
        "wall",
        "lock",
        "forge",
      ],
      Capital: [
        "spire",
        "citadel",
        "throne",
        "bastion",
        "necropolis",
        "crypt",
        "dominion",
        "abyss",
        "crown",
        "sanctum",
        "dread",
        "vault",
      ],
    },
    twoWordTitles: {
      Village: ["Old", "Lower", "Black", "Cursed"],
      City: ["Fort", "Port", "Ashen", "Iron"],
      Capital: ["Obsidian", "Dread", "High", "Sable"],
    },
    separator: "",
    landmarks: {
      Village: [
        "Hangman's Lantern",
        "Sunken Chapel",
        "Blackthorn Well",
        "Crow-Perch Mill",
        "Ashen Causeway",
        "Weeping Cairn",
      ],
      City: [
        "Gallows Gate",
        "Cinder Foundry",
        "Oathbreaker's Bridge",
        "Bone-Market Arcade",
        "Iron Belltower",
        "Shroud Cathedral",
      ],
      Capital: [
        "Obsidian Monolith",
        "Throne of Cinders",
        "Catacomb Senate",
        "Eclipse Spire",
        "Bloodglass Basilica",
        "Citadel of Chains",
      ],
    },
    hooks: {
      Village: [
        "A fog-choked peat hamlet where villagers nail iron sprigs over every doorway before the moon rises.",
        "None of the lanterns here ever cast a shadow, and travelers are warned not to answer knocks after midnight.",
        "Built beside a bottomless bog that occasionally yields intact bronze weapons from a forgotten war.",
        "Every winter the crows gather on the chapel roof in silent rings whenever a stranger enters the valley.",
        "The locals mine pale salt from ancient barrows and never speak the name of the lord who owns the road.",
        "A shuttered crossroads settlement whose innkeeper accepts silver coin or a single honest confession.",
        "Moss-covered boundary stones ring the fields; stepping past them after dusk is forbidden by village law.",
      ],
      City: [
        "A soot-stained fortress city ringed by iron chains, where midnight markets trade relics no sunlit guild will touch.",
        "Built across a volcanic fissure whose rising ash turns midday skies amber and warms the lower tenements.",
        "Its watchmen carry hooded brass censers to ward off spectral mists rolling off the surrounding moors.",
        "A grim bastion of inquisitors and alchemists where every bridge toll is logged in a ledger of living debts.",
        "Ravens nest in the gargoyles above narrow cobbled alleys, and rival syndicates rule once the curfew horn blows.",
        "Carved into basalt cliffs above a black river, famed for blades quenched in mineral springs that never rust.",
        "Citizens paint silver crescents on their shutters each eclipse to keep an ancient pact with the hills intact.",
      ],
      Capital: [
        "A towering obsidian metropolis where an undying council governs from spire-top chambers shrouded in perpetual storm.",
        "Crowned by a fractured cathedral of black glass, this capital collects tribute in tithes, relics, and sworn years of service.",
        "Miles of lantern-lit catacombs run beneath its royal avenues, mirroring the upper city street for street.",
        "Ruled by a veiled regent whose decrees are read aloud by masked heralds beneath iron-ribbed arches.",
        "An imperial stronghold forged atop a dead volcano, where war-banners hang motionless in magically stilled air.",
        "From its central spire, bell-towers chime thirteen times at dusk to signal the opening of the Shadow Court.",
        "No invader has ever breached its triple basalt walls, though whispered rebellions simmer inside every guildhall.",
      ],
    },
  },
  Elven: {
    prefixes: [
      "Ael",
      "Syl",
      "Lyr",
      "Thal",
      "Elen",
      "Cael",
      "Vael",
      "Fae",
      "Lor",
      "Gal",
      "Ser",
      "Ili",
      "Mir",
      "Aure",
      "Bel",
      "Cal",
      "Ery",
      "Nae",
      "Olo",
      "Ryn",
      "Tael",
      "Vyr",
      "Yll",
      "Zel",
      "Ar",
      "Fin",
      "Ith",
      "Loth",
      "Nym",
      "Quen",
    ],
    suffixes: {
      Village: [
        "glade",
        "bough",
        "leaf",
        "wen",
        "lin",
        "brook",
        "dell",
        "fern",
        "moss",
        "song",
        "dew",
        "grove",
      ],
      City: [
        "dore",
        "lond",
        "thir",
        "veth",
        "riel",
        "nor",
        "sael",
        "mir",
        "dril",
        "ora",
        "enel",
        "anis",
      ],
      Capital: [
        "thalas",
        "elion",
        "astir",
        "ilorn",
        "yris",
        "velor",
        "sarion",
        "alor",
        "athien",
        "oriel",
        "valen",
        "ethir",
      ],
    },
    twoWordTitles: {
      Village: ["Glade of", "Grove of", "Sylvan", "Silver"],
      City: ["Loth", "Star", "Moon", "Canopy"],
      Capital: ["High", "Eternal", "Starlit", "Ancient"],
    },
    separator: "",
    landmarks: {
      Village: [
        "Woven Bridge",
        "Dewdrop Lantern Tree",
        "Singing Clearing",
        "Hollow-Oak Loom",
        "Moonpetal Pool",
        "Whispering Arch",
      ],
      City: [
        "Silverleaf Amphitheater",
        "Starlight Conservatory",
        "Canopy Skywalk",
        "Glass-Water Mirror",
        "Archivist's Pavilion",
        "Bough-Harbor Terrace",
      ],
      Capital: [
        "Star-Crown Sanctuary",
        "Hall of Ten Thousand Leaves",
        "Celestial Harp Spire",
        "Timeless Arboretum",
        "Crystalline Mirror-Lake",
        "Citadel of the First Dawn",
      ],
    },
    hooks: {
      Village: [
        "A canopy hamlet woven seamlessly into living silver-boughs, reachable only by rope-walks lowered for welcomed guests.",
        "Its wood-singers shape fallen branches into bows and instruments without ever touching an iron saw.",
        "Fireflies drift year-round through its lantern-lit glades, guiding wanderers back to the main forest path.",
        "Every house sits beside a braided stream whose murmur lulls even restless travelers into dreamless sleep.",
        "A quiet sanctuary of herbalists and star-watchers tending orchards that bloom twice every decade.",
        "Built around a single ancient willow whose roots shelter an open-air library of carved leaf-scrolls.",
        "Outsiders rarely stumble upon its mossy trail twice unless an elder gifts them a braided silver ribbon.",
      ],
      City: [
        "A graceful tiered city of pale stone and living terraces suspended above a misty emerald ravine.",
        "Renowned for its crystal weavers and moon-ink cartographers whose maps update when constellations shift.",
        "Bridges of braided white birch span waterfalls, connecting artisan ateliers with echoing music pavilions.",
        "A centuries-old woodland city where treaties are sung in three harmonies and remembered verbatim for millennia.",
        "Boats carved like swan-wings glide along bioluminescent canals beneath overarching boughs of golden leaf.",
        "Visitors must leave iron weapons at the outer vine-gate in exchange for ceremonial tokens of pale jade.",
        "Its twilight bazaars deal in star-silk, bottled moonlight, and rare seeds gathered from forgotten valleys.",
      ],
      Capital: [
        "The timeless jewel of the elven courts, where alabaster spires entwine with sky-scraping world-trees.",
        "Starlight is funneled down prism-towers to illuminate grand libraries containing ten thousand years of verse and law.",
        "Council chambers hover above a mirror-still lake that reflects the night sky even at high noon.",
        "An immortal capital whose gates open freely during solstice festivals yet vanish into mist during times of war.",
        "Here the elder dynasties keep the unbroken chronicle of the first age, guarded by blade-dancers in leaf-silver mail.",
        "Hanging gardens cascade down seven crystalline tiers, perfuming the air with night-blooming orchids and cedar.",
        "Every diplomatic pact in the realm is anchored to the sacred oath-tree rooted at the heart of its citadel.",
      ],
    },
  },
  Dwarven: {
    prefixes: [
      "Khaz",
      "Kar",
      "Grum",
      "Thar",
      "Bar",
      "Dur",
      "Kaz",
      "Brog",
      "Drak",
      "Gund",
      "Krag",
      "Mor",
      "Norn",
      "Ruk",
      "Skar",
      "Tor",
      "Urz",
      "Varn",
      "Zul",
      "Brim",
      "Dain",
      "Forn",
      "Harn",
      "Keld",
      "Thrum",
      "Vrak",
      "Borr",
      "Grom",
      "Stahl",
      "Orr",
    ],
    suffixes: {
      Village: [
        "delve",
        "shaft",
        "cairn",
        "ledge",
        "pick",
        "camp",
        "nook",
        "seam",
        "quarry",
        "hearth",
        "rock",
        "pit",
      ],
      City: [
        "hold",
        "forge",
        "gar",
        "heim",
        "peak",
        "anvil",
        "crag",
        "vorn",
        "grim",
        "gorge",
        "stone",
        "deep",
      ],
      Capital: [
        "dum",
        "barak",
        "kuld",
        "khaz",
        "vault",
        "hall",
        "throne",
        "bastion",
        "citadel",
        "karak",
        "crown",
        "heart",
      ],
    },
    twoWordTitles: {
      Village: ["Deep", "Iron", "Stone", "Upper"],
      City: ["Karak", "Khaz", "Mount", "Fort"],
      Capital: ["Great", "Grand", "High", "Under-"],
    },
    separator: "-",
    landmarks: {
      Village: [
        "Copper-Kettle Hearth",
        "Old Winch-Lift",
        "Runestone Marker",
        "Granite Brewery",
        "Mule-Track Gate",
        "Hammer-Rest Shrine",
      ],
      City: [
        "Magma-Channel Foundry",
        "Clockwork Lift-Shaft",
        "Runesmith's Arcade",
        "Grand Mithril Scales",
        "Echoing Ale-Hall",
        "Basalt Bridge of Clans",
      ],
      Capital: [
        "Great Ancestor Vault",
        "Throne of the Living Mountain",
        "Colossus Forge-Heart",
        "Hall of Ten Thousand Pillars",
        "Diamond-Cut Gate",
        "Crown-Anvil Citadel",
      ],
    },
    hooks: {
      Village: [
        "A cliffside mining outpost anchored by iron chains, famous for mushroom-stout and stubborn prospectors.",
        "Every dawn, ore-carts rumble down its switchback rails carrying raw garnet and quartz to the valley traders.",
        "Founded by three exile brothers who struck a rich vein of thunder-iron beneath a frozen waterfall.",
        "Its cozy stone longhouse stays warm year-round thanks to geothermal vents piped cleanly beneath the flagstones.",
        "A fortified quarry camp where apprentice stonemasons carve their first master-pillar before earning clan status.",
        "Mountain goats and armored pack-rams outnumber travelers along its steep, lantern-strung stone switchbacks.",
        "Locals guard an ancient sealed tunnel behind the brewery, insisting something metallic still knocks from within.",
      ],
      City: [
        "A terraced mountain fortress where water-powered trip-hammers echo day and night through vaulted granite halls.",
        "Connected by bronze steam-lifts spanning seven vertical levels of smithies, gem-cutters, and roaring taverns.",
        "Caravans from across the lowlands queue at its rune-carved gates to trade grain for peerless dwarf-forged steel.",
        "Its engineers diverted an underground river to cool the great blast-furnaces and power subterranean mills.",
        "Every bridge inside the cavern city is engraved with the deeds of the clan that built and swore to defend it.",
        "A booming trade-hold where contracts are chiseled onto brass tablets so neither side can ever claim a smudged ink-line.",
        "Master jewelers here cut deep-earth sapphires that hold hearth-light long after the torches have burned out.",
      ],
      Capital: [
        "The legendary under-mountain seat of the High Clans, hollowed inside an entire peak and lit by suspended magma-braziers.",
        "Its colossal diamond-inlaid gates take forty armored wardens and a counterweighted gear-train to swing open.",
        "Inside the Hall of Ancestors, mile-high pillars carry the unbroken lineage of every king back to the First Hammer.",
        "An impregnable subterranean empire linked to distant holds by miles of guarded rail-tunnels and subterranean canals.",
        "Here sits the Crown-Anvil, where legendary blades are forged once a generation under the watchful eyes of seven guildmasters.",
        "Treasuries carved from solid bedrock hold enough minted gold and star-steel to underwrite half the continent's commerce.",
        "During the Festival of the Hearth, booming choirs harmonize across the central cavern so loudly the mountain itself hums.",
      ],
    },
  },
  Coastal: {
    prefixes: [
      "Salt",
      "Tide",
      "Storm",
      "Pearl",
      "Coral",
      "Gale",
      "Drift",
      "Wave",
      "Siren",
      "Gull",
      "Brine",
      "Reef",
      "Foam",
      "Mist",
      "Shell",
      "Anchor",
      "Osprey",
      "Spray",
      "Beacon",
      "Azure",
      "Shoal",
      "Mar",
      "Kelp",
      "Harbor",
      "Kraken",
      "Sea",
      "Crescent",
      "Amber",
      "Wind",
      "Whale",
    ],
    suffixes: {
      Village: [
        "cove",
        "pier",
        "strand",
        "shoal",
        "rock",
        "inlet",
        "landing",
        "bay",
        "cliff",
        "bar",
        "shack",
        "creek",
      ],
      City: [
        "port",
        "haven",
        "wharf",
        "watch",
        "point",
        "tide",
        "reach",
        "sound",
        "quay",
        "helm",
        "mouth",
        "isle",
      ],
      Capital: [
        "harbor",
        "armada",
        "crown",
        "citadel",
        "spire",
        "bastion",
        "dominion",
        "republic",
        "throne",
        "sanctuary",
        "lighthouse",
        "trident",
      ],
    },
    twoWordTitles: {
      Village: ["Old", "Little", "Low", "Fog"],
      City: ["Port", "Cape", "New", "Saint"],
      Capital: ["Grand", "Free", "High", "Royal"],
    },
    separator: "",
    landmarks: {
      Village: [
        "Barnacle Pier",
        "Whalebone Arch",
        "Red-Lantern Boathouse",
        "Smuggler's Sea-Cave",
        "Salt-Curing Sheds",
        "Tide-Bell Rock",
      ],
      City: [
        "Brass Compass Exchange",
        "Drydock of Sails",
        "Sea-Chain Breakwater",
        "Navigator's Guildhall",
        "Coral-Tile Bazaar",
        "Twin-Flame Lighthouse",
      ],
      Capital: [
        "Colossus Beacon",
        "Admiralty Citadel",
        "Grand Canal Senate",
        "Floating Spice-Market",
        "Tide-Lock Palace",
        "Archipelago Vault",
      ],
    },
    hooks: {
      Village: [
        "A windswept fishing cove perched on sea-stacks, where every roof is weighted with smooth stones against autumn gales.",
        "At low tide, villagers walk a submerged causeway to harvest rare luminescent pearls from tide-pools.",
        "Its tavern is built from the inverted hull of a wrecked galleon and serves spiced chowder to passing smugglers.",
        "A quiet lighthouse hamlet whose keeper swears phantom sails still round the headland on fogbound nights.",
        "Local boatwrights craft narrow cedar skiffs fast enough to outrun any revenue cutter along the jagged coast.",
        "Salted cod, dried kelp, and sea-glass charms fund this cheerful cliffside village.",
        "Storm-bells tied to driftwood posts warn the cove whenever a deep-sea leviathan breaches offshore.",
      ],
      City: [
        "A bustling free-port built on crescent cliffs, guarded by a colossal iron chain raised across the harbor mouth at dusk.",
        "Spice carracks, whalers, and sky-clippers crowd its three-tiered wharves beneath the blazing green flame of its lighthouse.",
        "Merchant captains settle disputes at the Compass Exchange, where charts of uncharted islands fetch their weight in gold.",
        "Colorful stucco houses cascade down steep stone stairways lined with sailmakers, rope-walks, and noisy fish markets.",
        "Every spring tide floods its lower canals, turning the warehouse quarter into a maze of gondolas and floating stalls.",
        "A proud maritime city whose weather-witches sell bottled fair winds to captains bound for the outer archipelago.",
        "Privateers and royal admirals drink in separate wards, united only by an unspoken truce inside the Harbor Master's square.",
      ],
      Capital: [
        "The sovereign jewel of the sea-lanes, spanning seven bridged islands around a towering bronze beacon visible fifty miles offshore.",
        "From its marbled Admiralty Citadel, the Sea-Council commands a hundred-ship fleet and sets trade tariffs for half the ocean.",
        "Grand saltwater canals double as royal avenues where gilded barges carry ambassadors past domed spice exchanges.",
        "Its legendary drydocks can launch a warship in forty days, while its libraries house the world's most complete ocean atlases.",
        "Ruled by an elected Doge and guild admirals, this maritime capital welcomes every flag that pays the harbor tithe.",
        "Sunken ruins of an older sea-kingdom shimmer beneath its crystal lagoon, inspiring treasure hunters and court poets alike.",
        "A glittering oceanic metropolis where treaties are signed on waterproof vellum and sealed with blue coral wax.",
      ],
    },
  },
  Desert: {
    prefixes: [
      "Qar",
      "Sahr",
      "Zaf",
      "Khar",
      "Mir",
      "Sol",
      "Saff",
      "Dune",
      "Amber",
      "Siroc",
      "Taz",
      "Jaz",
      "Riy",
      "Mar",
      "Nad",
      "Sab",
      "Qad",
      "Harr",
      "Shams",
      "Vesh",
      "Zul",
      "Kesh",
      "Noor",
      "Oas",
      "Bahr",
      "Fajr",
      "Kal",
      "Ram",
      "Syr",
      "Zir",
    ],
    suffixes: {
      Village: [
        "well",
        "oasis",
        "tent",
        "spring",
        "dune",
        "palm",
        "camp",
        "shade",
        "rest",
        "sand",
        "cairn",
        "brook",
      ],
      City: [
        "abad",
        "esh",
        "mar",
        "rah",
        "kand",
        "zar",
        "mir",
        "qir",
        "suq",
        "gate",
        "tar",
        "sar",
      ],
      Capital: [
        "spire",
        "ara",
        "shad",
        "han",
        "dor",
        "citadel",
        "throne",
        "crown",
        "palace",
        "dominion",
        "sun",
        "sanctum",
      ],
    },
    twoWordTitles: {
      Village: ["Oasis of", "Well of", "Wadi", "Little"],
      City: ["Al", "Qasr", "Dar", "New"],
      Capital: ["Grand", "Golden", "Sunlit", "Imperial"],
    },
    separator: "-",
    landmarks: {
      Village: [
        "Seven-Palm Cistern",
        "Caravan Bell-Post",
        "Clay Wind-Catcher",
        "Saffron Tea-Pavilion",
        "Sand-Clock Well",
        "Star-Gazer's Dune",
      ],
      City: [
        "Canvas-Shaded Grand Suq",
        "Glass-Blower's Quarter",
        "Aqueduct of Mirrors",
        "Brass Astrolabe Tower",
        "Caravanserai of the Four Winds",
        "Ochre Citadel Gate",
      ],
      Capital: [
        "Palace of a Thousand Courtyards",
        "Sun-Mirror Observatory",
        "Hanging Date-Gardens",
        "Golden Cistern Basilica",
        "House of Star-Wisdom",
        "Emerald Oasis Throne",
      ],
    },
    hooks: {
      Village: [
        "A palm-shaded oasis settlement built around an artesian well whose cold water tastes faintly of desert mint.",
        "Nomad caravans pause here by starlight to trade frankincense, salt blocks, and desert-glass daggers.",
        "Tall mud-brick wind-catchers cool every home naturally, making the hamlet a beloved refuge from the midday glare.",
        "Its elders read approaching sandstorms in the flight of golden hawks and guide lost travelers to safety.",
        "Founded beside a half-buried stone obelisk whose carvings glow warm copper whenever rain is within a day's march.",
        "A tranquil wadi village famed for crimson carpets dyed from desert blossoms that bloom only once a year.",
        "Travelers leave three smooth pebbles at the eastern gate as thanks for clean water and unbroken shade.",
      ],
      City: [
        "A vibrant ochre trade-city cooled by subterranean qanat channels and shaded by miles of indigo bazaar awnings.",
        "Caravans bearing silk, saffron, and star-iron converge on its arched caravanserais from four compass directions.",
        "Master astronomers and alchemists share its lantern-lit courtyards, debating geometry over spiced cardamom coffee.",
        "Carved directly into rose-red sandstone cliffs, its fortified gates are nearly invisible to raiders until noon.",
        "Famous across the dunes for its mirror-glass artisans who fuse lightning-struck sand into exquisite lenses.",
        "At dusk, rooftop gardens come alive with oud music, cool misting fountains, and quiet negotiations between desert princes.",
        "Every drop of water in the city is measured by bronze clepsydras and guarded with the same reverence as gold.",
      ],
      Capital: [
        "A dazzling sun-baked imperial capital crowned by turquoise domes, cascading cistern-gardens, and mirrored sun-spires.",
        "Seated atop a vast underground sea, its marble aqueducts feed lush palace courtyards right in the heart of the red sands.",
        "Scholars travel thousands of miles to consult the House of Star-Wisdom, where brass astrolabes map both heaven and earth.",
        "Golden banners ripple over a labyrinthine Grand Bazaar where anything legal—and much that is whispered—can be commissioned.",
        "Protected by heat-shimmer wards and swift sand-skiff patrols, this capital has outlasted three invading empires.",
        "Its royal court convenes after sunset under starlit colonnades perfumed with cedar smoke, jasmine, and bitter orange.",
        "Treaties across the Great Wastes are sealed beneath its Emerald Dome, where water is poured over sworn hands.",
      ],
    },
  },
};

const POP_RANGES: Record<FantasyCityScale, [number, number]> = {
  Village: [140, 1450],
  City: [8500, 74000],
  Capital: [115000, 580000],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

function capitalize(word: string): string {
  return word ? word[0].toUpperCase() + word.slice(1) : word;
}

function joinCompound(prefix: string, suffix: string, separator: "" | "-" | " "): string {
  if (separator === "-") {
    return `${prefix}-${capitalize(suffix)}`;
  }
  if (separator === " ") {
    return `${prefix} ${capitalize(suffix)}`;
  }
  const pLower = prefix.toLowerCase();
  const sLower = suffix.toLowerCase();
  // Smooth triple-character or awkward identical boundary letters
  if (pLower.endsWith(sLower[0])) {
    return `${prefix}${suffix.slice(1)}`;
  }
  return `${prefix}${suffix}`;
}

function formatPopulation(scale: FantasyCityScale, rng: () => number): string {
  const [min, max] = POP_RANGES[scale];
  const raw = min + rng() * (max - min);
  const step = scale === "Village" ? 10 : scale === "City" ? 500 : 5000;
  const rounded = Math.round(raw / step) * step;
  const noun =
    scale === "Village"
      ? "residents"
      : scale === "City"
        ? "citizens"
        : "inhabitants";
  return `~${rounded.toLocaleString("en-US")} ${noun}`;
}

export function getFantasyCityPoolSize(
  style: FantasyCityStyle | "all" = "all",
  scale: FantasyCityScale | "all" = "all",
): number {
  const styles = style === "all" ? FANTASY_CITY_STYLES : [style];
  const scales = scale === "all" ? FANTASY_CITY_SCALES : [scale];
  let total = 0;
  for (const st of styles) {
    const bank = STYLE_BANKS[st];
    for (const sc of scales) {
      const baseCompounds = bank.prefixes.length * bank.suffixes[sc].length;
      const titledVariants = baseCompounds * bank.twoWordTitles[sc].length;
      total += baseCompounds + titledVariants;
    }
  }
  return total;
}

export function generateOneFantasyCity(
  style: FantasyCityStyle,
  scale: FantasyCityScale,
  rng: () => number = Math.random,
  excludeLower: Set<string> = new Set(),
): FantasyCityEntry {
  const bank = STYLE_BANKS[style];
  const suffixes = bank.suffixes[scale];
  const titles = bank.twoWordTitles[scale];

  let name = "";
  let rootNote = "";

  for (let attempt = 0; attempt < 40; attempt++) {
    const prefix = pick(bank.prefixes, rng);
    const suffix = pick(suffixes, rng);
    const useTitled = rng() < 0.24;
    const useHyphen = bank.separator === "-" && rng() < 0.45;
    const baseName = joinCompound(prefix, suffix, useHyphen ? "-" : "");

    let candidate = baseName;
    if (useTitled) {
      const title = pick(titles, rng);
      if (title.endsWith("-")) {
        candidate = `${title}${baseName}`;
      } else if (title.toLowerCase().endsWith("of")) {
        candidate = `${title} ${baseName}`;
      } else {
        candidate = `${title} ${baseName}`;
      }
      rootNote = `${title} + ${prefix} + ${suffix} (${style} · ${scale})`;
    } else {
      rootNote = `${prefix} + ${suffix} (${style} · ${scale})`;
    }

    const key = candidate.toLowerCase();
    if (!excludeLower.has(key) && prefix.toLowerCase() !== suffix.toLowerCase()) {
      name = candidate;
      break;
    }
  }

  if (!name) {
    const prefix = pick(bank.prefixes, rng);
    const suffix = pick(suffixes, rng);
    const title = pick(titles, rng);
    name = `${title} ${joinCompound(prefix, suffix, "")}`;
    rootNote = `${title} + ${prefix} + ${suffix} (${style} · ${scale})`;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return {
    id: `fcity-${style.toLowerCase().replace(/\s+/g, "-")}-${scale.toLowerCase()}-${slug}`,
    name,
    style,
    scale,
    population: formatPopulation(scale, rng),
    landmark: pick(bank.landmarks[scale], rng),
    loreHook: pick(bank.hooks[scale], rng),
    rootNote,
  };
}

export function generateFantasyCities(
  style: FantasyCityStyle | "all",
  scale: FantasyCityScale | "all",
  count: number,
  usedNames: string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: FantasyCityEntry[]; nextUsed: string[] } {
  const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
  const poolStyles = style === "all" ? [...FANTASY_CITY_STYLES] : [style];
  const poolScales = scale === "all" ? [...FANTASY_CITY_SCALES] : [scale];

  const exclude = new Set<string>(noRepeat ? usedNames.map((n) => n.toLowerCase()) : []);
  const drawn: FantasyCityEntry[] = [];
  const nextUsed = noRepeat ? [...usedNames] : [];

  for (let i = 0; i < safeCount; i++) {
    const pickedStyle =
      style === "all" ? poolStyles[i % poolStyles.length] : poolStyles[0];
    const pickedScale =
      scale === "all"
        ? poolScales[(i + Math.floor(rng() * poolScales.length)) % poolScales.length]
        : poolScales[0];

    const entry = generateOneFantasyCity(pickedStyle, pickedScale, rng, exclude);
    drawn.push(entry);
    const key = entry.name.toLowerCase();
    exclude.add(key);
    if (noRepeat) {
      nextUsed.push(key);
    }
  }

  return {
    drawn,
    nextUsed: nextUsed.slice(-600),
  };
}

export function formatFantasyCitiesCopyText(items: FantasyCityEntry[]): string {
  return items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} [${item.style} · ${item.scale} · ${item.population}] — ${item.loreHook} (Landmark: ${item.landmark})`,
    )
    .join("\n");
}
