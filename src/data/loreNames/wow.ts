import { ANY, GENDER_FILTER, pick, pickGender, type FilterDef, type Filters, type LoreName, type Rng } from "./engine";

export type Faction = "Alliance" | "Horde" | "Either";
interface Race {
  race: string; faction: Faction; sound: string;
  starts: string[]; Female: string[]; Male: string[];
  lastA: string[]; lastB: string[]; hooks: string[];
}
const w = (s: string) => s.split(" ");
const race = (name: string, faction: Faction, sound: string, starts: string, female: string, male: string, lastA: string, lastB: string, hooks: string): Race =>
  ({ race: name, faction, sound, starts: w(starts), Female: w(female), Male: w(male), lastA: w(lastA), lastB: w(lastB), hooks: hooks.split("|") });

// Every part list is our own. Race names appear only to say who a name suits.
export const races: Race[] = [
  race("Human", "Alliance", "Plain medieval first names, place or trade surnames",
    "Al Ed Ro Wil Mar Ger Hal Cor Bren Tho Ber Os Cal Dar Eli Gar",
    "lena wyn sa ietta anne ina essa eth ora ily", "ric mund bert win ton den fred las mer ard",
    "Ash Mill Stone Fair West Oak Wheat North River Bright", "ford field gate well wick brook moor worth ham bury",
    "Keeps a militia badge that was never returned|Sends half of every payday home to the farm|Can name every inn on the road south|Learned swordplay from a retired guard"),
  race("Dwarf", "Alliance", "Short, heavy syllables and hammer-and-stone surnames",
    "Bar Dur Thor Grim Bram Dag Kaz Mor Hel Bal Gar Run Bro Dol Krag Mag",
    "dris lin ga da na wynn hild rra issa nora", "gan din rik nar dan grum min dek bur lok",
    "Copper Iron Anvil Granite Coal Barrel Deep Flint Ember Bronze", "beard hammer brow fist keg forge pick mantle vein brace",
    "Judges a tavern by its cellar|Names every hammer after an aunt|Will not trust a door made of wood|Owes three favors and a barrel"),
  race("Night Elf", "Alliance", "Long vowels, soft endings, moon and leaf surnames",
    "Sha Ely Tha Lor Ny Ae Syl Fae Ka Ma Ili Ari Del My Va Cy",
    "ria nessa lindra lasa riel nara shea thea lune saria", "lan rion thas dris ndal reth nor lorn vian dor",
    "Moon Leaf Star Dusk Silver Dew Night Wild Fern Mist", "whisper glade song bloom stride shade fall petal water bough",
    "Remembers this forest as a sapling|Walks barefoot, even in snow|Speaks to owls before speaking to people|Has slept through two wars"),
  race("Gnome", "Alliance", "Quick, clicking sounds and gadget surnames",
    "Fiz Tink Bin Wiz Pip Nib Gim Cog Tog Mek Zin Kel Dab Lil Spin Tock",
    "zy sie la wick nie elle ibelle ette kie ina", "zle gle ble kin wick bert ton ock us nik",
    "Spark Cog Sprocket Gear Copper Whistle Tinker Bolt Fuse Dial", "spin whirl spring pop turn click wrench snap fizz nut",
    "Has a patent on the wrong kind of ladder|Carries a spare for the spare|Counts explosions as progress|Only sleeps on moving vehicles"),
  race("Draenei", "Alliance", "Open vowels with -aar, -uun and -ra endings",
    "Ve Na Aru Ish Ka Mu Re Ha Tu Sha Ora Ju Do Ne Zu Lu",
    "laana maara raya resh shaa mira duna neera laya sura", "ruun maar shuun daan raad koor laar tuus vaan druun",
    "Light Crystal Hope Dawn Star Faith Gleam Oath Prism Vow", "bearer weaver keeper mender seeker warden singer chaser binder walker",
    "Hums the same prayer before every fight|Polishes a crystal that no longer glows|Still counts the homes left behind|Tells jokes nobody can translate"),
  race("Worgen", "Alliance", "Old-country first names and sharp, wild surnames",
    "Al Cro Hen Vin Lor Per Wal Des Mor Ge Tris Hol Em Sil Ro Bar",
    "ina ella wen etta ine mira andra elle issa ora", "ley cent ton wick mond ric bert gar man more",
    "Grey Black Thorn Rook Crow Fog Hollow Briar Marsh Raven", "mane wood fang croft shaw claw howl moor lock hurst",
    "Still wears a waistcoat after the change|Knows which neighbors kept the secret|Never dines on the night of a full moon|Can smell rain an hour early"),
  race("Void Elf", "Alliance", "Elven sounds with a dark, hushed edge",
    "Al Ve Xa Zyr Sel Il Um Ny Cae Thal Mor Ela Ry Or Vae Dy",
    "nara lith essa rae vira dria lyn ithra anna syn", "dris ren var thas lorn eth zian ros nis dan",
    "Void Dusk Shadow Star Null Umbral Rift Night Gloom Veil", "gazer whisper weaver bound walker shard song rend drift bloom",
    "Answers questions nobody asked aloud|Keeps a diary in two handwritings|Finds silence louder than battle|Was a scholar before the whispers"),
  race("Orc", "Horde", "Hard consonants, short names, deeds as surnames",
    "Gor Mok Dra Kar Zug Rok Gar Ur Kro Mag Nag Thok Bra Og Var Gru",
    "ka sha ra gra na tha kra zha la mira", "gash mak dar tar nak goth rok gan zul gor",
    "Blood Skull Iron Axe War Storm Rage Bone Ember Wolf", "fist howl tusk render cleaver maw drum breaker rider scar",
    "Earned a name at the second attempt|Carves one notch per honest fight|Raised by wolves and proud of the manners|Refuses to fight before breakfast"),
  race("Undead", "Horde", "Faded human names and graveyard surnames",
    "Mor Cad Wil Ner Vic Ed Hor Lu Des Bar Mal Ag Ec Fen Sel Tom",
    "ella atha rina issa ora ina essa ette wen ilda", "bert mund ric tor ace den gar wick man ley",
    "Grave Pale Rot Bleak Hollow Dust Crypt Worm Ash Mourn", "well digger bone shade ward stitch rattle worth veil marrow",
    "Forgot a last name and picked a new one|Keeps a spare jaw, just in case|Writes letters to a widow who moved on|Has excellent posture for a corpse"),
  race("Tauren", "Horde", "Broad, calm syllables and nature surnames",
    "Ta Ha Mu Ka Tor Na Bo Wa Ma Ra Hu Ko Pa Ya Cho Ho",
    "wena lani mara nata yala hona shae leya kia sawa", "ruk hato mun gan wok kar tonga len dan rok",
    "Thunder Plains Cloud Wind River Sky Stone Grass Dawn Eagle", "hoof horn mane strider walker totem step runner chaser song",
    "Asks permission before picking herbs|Tells long stories with no moral|Has never once hurried|Weaves a braid for every lost friend"),
  race("Troll", "Horde", "Two beats, z and j sounds, no apostrophes",
    "Zul Jin Raz Vol Zen Tas Ji Rok Mal Kaj Sen Zal Hak Wun Bom Tza",
    "ji zara laya mina sha nali aja ziri uma jara", "jin jani rek bo dar ko jaka zan rath tan",
    "Voodoo Hex Jungle Spirit Shell Mojo Raptor Tide Bone Drum", "tusk caller hunter eye fang dancer chanter mask spear hide",
    "Bargains with spirits and usually wins|Can brew a cure and the thing it cures|Wears a mask for bad news|Bets on everything, pays every debt"),
  race("Blood Elf", "Horde", "Bright elven sounds and sun or fire surnames",
    "Kae Sol Ael Lia Tyr Vel Sae Cel Ory Ther Lor Qua Syn Ely Bel Dae",
    "ria nara lynn thea lissa ndra vienne sira elle mae", "ron thas lian dril reth van dis mir ros nel",
    "Sun Dawn Gold Flame Bright Ember Phoenix Noon Spell Scarlet", "blade weaver spire feather glare ward crest strike flare song",
    "Travels with three mirrors|Lost a tower and still pays its taxes|Corrects spells mid-battle|Never admits the cloak is borrowed"),
  race("Goblin", "Horde", "Snappy names and money or machine surnames",
    "Gaz Riz Nix Boz Krez Mog Viz Fex Zak Snag Bix Grik Taz Jax Druz Koz",
    "zi xie la ina etta zy ita ika elle sy", "zle wick bo rik nik gut lo zak it bang",
    "Cash Boom Coin Gold Quick Blast Grease Fast Profit Rocket", "wrench pocket fuse grin snatch spark grab bolt deal burn",
    "Sells insurance against own inventions|Reads the fine print for fun|Has been banned from two auction houses|Tips well, invoices better"),
  race("Nightborne", "Horde", "Elegant, layered syllables and starlight surnames",
    "Tha Ly Oc Vic Sil Ela Arc Mer Lu Cy Aru Val Es Cor Ny Syr",
    "lyssa andra ette isse oriel anne yelle ina aine lira", "rien dric tane mond laire ras vane thys leth dor",
    "Star Mana Dusk Vine Moon Silk Astral Night Velvet Arc", "vintner gleam binder thread spire dancer glass quill lace tide",
    "Has opinions on every vintage|Saw the sky again after centuries inside|Duels only by appointment|Bows lower than necessary, on purpose"),
  race("Vulpera", "Horde", "Tiny, quick names and caravan surnames",
    "Ki Ni Sa Vu Mi Ro Ta Zi Fe Ri Pa Du Ke Ja Lo Sho",
    "ri shi pa nea zi lia ka mi rra sha", "ko do ro kku zo rek to jo lo van",
    "Sand Dune Cart Wagon Salt Spice Trail Sun Bandit Burrow", "paw tail runner trader ear dash finder whisker packer skip",
    "Knows a shortcut and what lives on it|Packs a cart in four minutes|Trades stories for water|Has never paid full price"),
  race("Pandaren", "Either", "Gentle names of two short beats",
    "Li Chen Mei Shu Jin Bao Ha Lan Min Tao Yu Fen Ru Shi Wen Zu",
    "lin mei na hua ying lan xia li yue fei", "gan bo shan wei long feng jun peng ho kai",
    "Storm Brew Mist Jade Lotus Bamboo Cloud Honey Still Plum", "paw brew step stout kettle palm leaf barrel breeze bloom",
    "Settles arguments with soup|Walks the long way for the view|Has a recipe for every regret|Naps through thunderstorms"),
  race("Dracthyr", "Either", "Draconic hisses with sharp endings",
    "Az Vry Ser Kor Eth Sar Vor Zy Ny Ael Tyr Ix Ca Ryth Em Sca",
    "restra dria xia lith ressa yndra strasa nira thea vira", "ion gos drax thus rion zar kos vian rax dros",
    "Scale Ember Wing Sky Frost Bronze Storm Azure Cinder Talon", "flight breath claw spire guard crest forge wake sworn glide",
    "Woke up to a world with new maps|Folds wings carefully in taverns|Hoards buttons, not gold|Practices a mortal smile"),
  race("Skyborne", "Either", "Light, windy sounds of our own invention",
    "Ae Zeph Cir Al Wy Sora Ey Ha Ny Sel Cae Io Ery Vel Ay Lu",
    "ria lune selle wyn thea risa belle nara lia vienne", "ros rian dan len vane tor ren lor thos rik",
    "Gale Cloud Sky High Feather Wind Zephyr Dawn Storm Drift", "shaper rider crest wing song caller spire dancer reach fall",
    "Reads weather like a letter|Uneasy with ceilings|Left the isle with one good rope|Whistles to steer the wind"),
];

// Fits any race, so a batch for one race still has ten different hooks.
const travelerHooks = [
  "Owes money at two flight points", "Fishes when nervous", "Never leaves a dungeon without a souvenir",
  "Keeps a list of people who said thanks", "Always volunteers for first watch", "Mails letters to an old mentor",
  "Tames strays and names them badly", "Will trade anything for a hot meal", "Lost a duel once and still brings it up",
  "Knows a song for every road",
];

// Lore figures the game blocks or players will report, plus accidental English.
export const BLOCKED = new Set(w(
  "thrall arthas sylvanas jaina anduin varian tyrande malfurion illidan garrosh voljin baine cairne " +
  "gallywix khadgar medivh velen genn magni muradin brann durotan orgrim grommash grom kaelthas lorthemar " +
  "rokhan zuljin talanji alleria turalyon vereesa rhonin uther tirion bolvar nathanos calia kiljaeden " +
  "archimonde sargeras azshara xavius chen lili taran aysa ji ebonhorn thalyssra kael rexxar draka aggra " +
  "marrow gorgoth " +
  "karen marina marissa halman woman human barman morgan boston rotten sadist nazi maggot " +
  // Real words the syllables can spell by accident.
  "roily wilily calmer garden manor maria fizzy fizzle pipette nibble gimble toggle coggle dabble bingle alley almond " +
  "barley percent descent barton gazelle octane cadette malella morella bogan bombo pagan hogan perine sado kilo papa sari taro pato kakar vincent victor"));
export const BLOCKED_LAST = new Set(w("stormrage whisperwind windrunner proudmoore hellscream bloodhoof stormstout sunstrider sunwalker lightbringer bronzebeard wildhammer doomhammer shadowsong greymane feathermoon staghelm fordragon menethil bloodfist sunblade stormwing"));

export const MAX_LETTERS = 12;
export function legal(part: string): boolean {
  return /^[A-Z][a-z]{1,11}$/.test(part) && !/(.)\1\1/i.test(part)
    && !BLOCKED.has(part.toLowerCase()) && !BLOCKED_LAST.has(part.toLowerCase());
}

export const wowFilters: FilterDef[] = [
  { id: "mode", label: "Name format", options: [
    { value: "full", label: "First + last (WoW Forever)" },
    { value: "first", label: "First name only (Retail, Classic)" },
  ] },
  { id: "race", label: "Race", options: [
    { value: ANY, label: "Any race" },
    { value: "Alliance", label: "All Alliance races" },
    { value: "Horde", label: "All Horde races" },
    ...races.map(r => ({ value: r.race, label: r.race, group: r.faction === "Either" ? "Either faction" : r.faction })),
  ] },
  GENDER_FILTER,
];

export function drawWow(filters: Filters, random: Rng): LoreName {
  const chosen = filters.race;
  const pool = chosen === ANY ? races
    : chosen === "Alliance" || chosen === "Horde" ? races.filter(r => r.faction === chosen || r.faction === "Either")
    : races.filter(r => r.race === chosen);
  const home = pick(pool, random);
  const gender = pickGender(filters, random);
  const make = (a: string[], b: string[]) => {
    let part: string;
    do {
      const [head, tail] = [pick(a, random), pick(b, random)];
      part = head.toLowerCase() === tail ? "" : head + tail;
    } while (!legal(part));
    return part;
  };
  const first = make(home.starts, home[gender]);
  const last = filters.mode === "full" ? make(home.lastA, home.lastB) : "";
  const side = home.faction !== "Either" ? home.faction : chosen === "Alliance" || chosen === "Horde" ? chosen : "Either faction";
  const hook = pick([...home.hooks, ...travelerHooks], random);
  return {
    hook, note: hook,
    name: last ? `${first} ${last}` : first,
    tag: `${home.race} · ${side} · ${last ? `${first.length} + ${last.length}` : first.length} letters`,
    tone: side === "Alliance" ? 0 : side === "Horde" ? 1 : 2,
  };
}
