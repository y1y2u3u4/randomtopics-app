import { createRng } from "@/lib/randomGenerators";
import { pick } from "./core";
import { dndGenerator, RACES } from "./dnd";
import { ABILITIES, modifier, POINT_BUY_PRESETS, totalCost, POINT_BUDGET } from "./pointBuy";

export const CHARACTER_RACES = RACES.filter(({ id }) => id !== "aasimar");
export const CLASSES = [
  ["Barbarian", 12, "STR DEX CON WIS CHA INT", "hide armor", "greataxe", "A frontline bruiser"],
  ["Bard", 8, "CHA DEX CON WIS INT STR", "leather armor", "rapier and lute", "A performer who supports allies"],
  ["Cleric", 8, "WIS STR CON CHA DEX INT", "scale mail and shield", "mace and holy symbol", "A divine caster who protects allies"],
  ["Druid", 8, "WIS DEX CON INT CHA STR", "leather armor and wooden shield", "quarterstaff and druidic focus", "A nature caster"],
  ["Fighter", 10, "STR CON DEX WIS CHA INT", "chain mail and shield", "longsword", "An adaptable weapons specialist"],
  ["Monk", 8, "DEX WIS CON STR INT CHA", "travel clothes", "shortsword", "A mobile martial artist"],
  ["Paladin", 10, "STR CHA CON WIS DEX INT", "chain mail and shield", "longsword and holy symbol", "An armored protector"],
  ["Ranger", 10, "DEX WIS CON STR INT CHA", "leather armor", "longbow and arrows", "A scout and ranged combatant"],
  ["Rogue", 8, "DEX INT CON CHA WIS STR", "leather armor", "rapier and thieves' tools", "A stealth and skills specialist"],
  ["Sorcerer", 6, "CHA CON DEX WIS INT STR", "travel clothes", "daggers and arcane focus", "A caster with innate magic"],
  ["Warlock", 8, "CHA CON DEX WIS INT STR", "leather armor", "light crossbow and arcane focus", "A caster empowered by a pact"],
  ["Wizard", 6, "INT DEX CON WIS CHA STR", "travel clothes", "quarterstaff, component pouch and spellbook", "A scholar with a wide spell selection"],
] as const;
export const BACKGROUNDS = ["Acolyte", "Criminal", "Folk Hero", "Noble", "Sage", "Soldier", "Artisan", "Hermit", "Sailor", "Entertainer"];
const ALIGNMENTS = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral", "Lawful Evil", "Neutral Evil", "Chaotic Evil"];
export const PERSONALITY = {
  trait: [
    "I count footsteps when I am nervous.", "I name every campsite.", "I keep notes in the margins of maps.", "I greet dogs before their owners.",
    "I ask cooks about their knives.", "I practice introductions before entering a room.", "I can never pass a noticeboard.", "I draw little doors beside unfinished tasks.",
    "I save the ends of candles.", "I test every chair before I sit.", "I copy interesting signatures.", "I hum when checking a lock.",
    "I mend my clothes while talking.", "I ask strangers what the weather was like yesterday.", "I take the longest way around a market.",
    "I keep a running list of things I owe people.", "I learn the names of ferries.", "I pack breakfast before bedding.",
    "I sketch the skyline of every town.", "I talk to my boots when they get wet.",
  ],
  ideal: [
    "A debt should have an end date.", "Good maps belong to everyone.", "Keep the wells open in a siege.", "A title should come with a shift on watch.",
    "Give apprentices work they can sign.", "Someone must record what the victors omit.", "Every traveler deserves a usable road.",
    "Keep escape routes open for both sides.", "Always leave the land able to feed the next family.", "No promise should bind a child.",
    "Trade should leave both tables fuller.", "Return tools sharper than you borrowed them.", "A vote means little without a safe way to dissent.",
    "The person who takes the risk deserves a say.", "Build things that neighbors can repair.", "Pay the people who clean up after celebrations.",
    "A meal is a better opening offer than a threat.", "Let people keep the names they choose.", "A good archive includes ordinary lives.", "Mercy needs someone willing to do the paperwork.",
  ],
  bond: [
    "My sister has the other half of my compass.", "I owe my first teacher a finished coat.", "A ferryman saw me home every winter for free.",
    "The village bakery still keeps my key.", "My grandfather's last letter is missing its second page.", "I promised to bring clean water to a quarry camp.",
    "My old crew left our flags with me.", "I tend an apple tree for a friend who never came back.", "My neighbor's child sends me questions by post.",
    "A retiring guard taught me how to read.", "I pay for repairs to a bridge I once cut down.", "I carry an address nobody recognizes.",
    "My aunt is trying to reopen her theater.", "A potter holds my only surviving portrait.", "I keep a stone from a house now under water.",
    "My mother keeps an empty shelf for my souvenirs.", "I am the last witness to a private wedding.", "A young rival still asks for my advice.",
    "I learned a song from a prisoner who never gave a name.", "Someone at the inn still sets my place.",
  ],
  flaw: [
    "I assume the best table is reserved for someone else.", "I keep receipts for favors.", "I volunteer before I hear the job.", "I cannot resist reading an unsealed letter.",
    "I turn small disagreements into formal debates.", "I trust people who share my handwriting style.", "I hold grudges over bad repairs.",
    "I hide injuries to avoid losing my turn.", "I overlook directions from people I dislike.", "I would rather get lost than ask twice.",
    "I pocket supplies that others may need more.", "I make promises to end awkward silence.", "I speak for friends who can speak for themselves.",
    "I take on debts I cannot pay.", "I postpone farewells until people have left.", "I choose the elegant plan when the simple one works.",
    "I mistake quietness for agreement.", "I insist on finishing tasks the way I started them.", "I leave clues where only I know to look.",
    "I rehearse apologies instead of delivering them.",
  ],
};

const STARTS = ["A lockbox turned up inside a storm drain.", "A surveyor left a marked map at the last inn.", "A courier mistook them for someone with the same name.", "A bell rang under the floorboards during a meal.", "A shopkeeper paid them with a coin dated next year.", "A stranger returned a tool they had never owned."];
const ENDS = ["The only witness asked to travel with them.", "Their first lead is a letter that arrived before the incident.", "The evidence points to a place their family refuses to discuss.", "The next delivery is due before sunrise.", "They must choose which of two rival guilds to tell.", "A second clue is waiting at a bridge scheduled for demolition."];
export const METHODS = { roll: "4d6 drop lowest", array: "Standard array", buy: "27-point buy" } as const;
export type StatMethod = keyof typeof METHODS;
export const FIELDS = ["race", "class", "background", "scores", "name", "backstory"] as const;
export type Field = typeof FIELDS[number];
export type CharacterOptions = { race?: string; classIndex?: number; method?: StatMethod };

type Recipe = { seeds: number[]; race: number; classIndex: number; nameRace: number; scoreClass: number; method: StatMethod };
const BUY_ARRAYS = POINT_BUY_PRESETS.filter(({ scores }) => totalCost(scores) === POINT_BUDGET);
const rollDie = (rng: ReturnType<typeof createRng>) => 1 + Math.floor(rng() * 6);

function createRecipe(seed: number, options: CharacterOptions): Recipe {
  const rng = createRng(seed);
  const seeds = FIELDS.map(() => Math.floor(rng() * 0x1_0000_0000));
  const race = CHARACTER_RACES.findIndex(({ id }) => id === options.race);
  const raceIndex = race >= 0 ? race : Math.floor(createRng(seeds[0])() * CHARACTER_RACES.length);
  const classIndex = CLASSES[options.classIndex ?? -1] ? options.classIndex! : Math.floor(createRng(seeds[1])() * CLASSES.length);
  return { seeds, race: raceIndex, classIndex, nameRace: raceIndex, scoreClass: classIndex, method: options.method ?? "roll" };
}

function sheet(recipe: Recipe) {
  const { seeds, race, classIndex, nameRace, scoreClass, method } = recipe;
  const rng = createRng(seeds[3]);
  const dice = method === "roll" ? ABILITIES.map(() => Array.from({ length: 4 }, () => rollDie(rng))) : null;
  const priority = CLASSES[scoreClass][2].split(" ");
  const sorted = method === "buy" ? [...pick(BUY_ARRAYS, rng).scores].sort((a, b) => b - a) : POINT_BUY_PRESETS[0].scores;
  const scores = ABILITIES.map((ability, i) => dice
    ? [...dice[i]].sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0)
    : sorted[priority.indexOf(ability)]);
  const mods = scores.map(modifier);
  const [job, hitDie, , armor, weapon] = CLASSES[classIndex];
  const dex = mods[1];
  const acByArmor: Record<string, number> = {
    "hide armor": 12 + Math.min(2, dex),
    "leather armor": 11 + dex,
    "leather armor and wooden shield": 13 + dex,
    "scale mail and shield": 16 + Math.min(2, dex),
    "chain mail and shield": 18,
  };
  const ac = job === "Monk" ? 10 + dex + mods[4] : acByArmor[armor] ?? 10 + dex;
  const story = createRng(seeds[5]);
  return {
    recipe, race: CHARACTER_RACES[race], job, hitDie, classIndex, scores, mods, dice, method,
    hp: Math.max(1, hitDie + mods[2]), ac, proficiency: 2,
    name: dndGenerator.generate({ race: [CHARACTER_RACES[nameRace].id] }, 1, [], seeds[4]).results[0].title,
    background: pick(BACKGROUNDS, createRng(seeds[2])),
    alignment: pick(ALIGNMENTS, story),
    gear: [armor, weapon, "Explorer's supplies and a bedroll"],
    trait: pick(PERSONALITY.trait, story), ideal: pick(PERSONALITY.ideal, story),
    bond: pick(PERSONALITY.bond, story), flaw: pick(PERSONALITY.flaw, story),
    backstory: `${pick(STARTS, story)} ${pick(ENDS, story)}`,
  };
}

export type Character = ReturnType<typeof sheet>;
export const generateCharacter = (seed: number, options: CharacterOptions = {}) => sheet(createRecipe(seed, options));

export function rerollCharacter(current: Character, seed: number, options: CharacterOptions, locks: readonly Field[]) {
  const next = createRecipe(seed, options);
  const old = current.recipe;
  next.seeds = next.seeds.map((value, i) => locks.includes(FIELDS[i]) ? old.seeds[i] : value);
  if (locks.includes("race")) next.race = old.race;
  if (locks.includes("class")) next.classIndex = old.classIndex;
  next.nameRace = locks.includes("name") ? old.nameRace : next.race;
  next.scoreClass = locks.includes("scores") ? old.scoreClass : next.classIndex;
  if (locks.includes("scores")) next.method = old.method;
  return sheet(next);
}

// URL tokens contain only the seeds and generation choices needed to rebuild a sheet.
export const characterKey = ({ recipe: r }: Character) =>
  [...r.seeds, r.race, r.classIndex, r.nameRace, r.scoreClass, Object.keys(METHODS).indexOf(r.method)].map((n) => n.toString(36)).join(".");

export function characterFromKey(key: string): Character | null {
  const parts = key.split(".");
  if (parts.length !== 11 || parts.some((part) => !/^[0-9a-z]{1,7}$/.test(part))) return null;
  const values = parts.map((part) => Number.parseInt(part, 36));
  const [race, classIndex, nameRace, scoreClass, methodIndex] = values.slice(6);
  const method = (Object.keys(METHODS) as StatMethod[])[methodIndex];
  if (values.slice(0, 6).some((seed) => seed > 0xffffffff) || !method
    || !CHARACTER_RACES[race] || !CHARACTER_RACES[nameRace] || !CLASSES[classIndex] || !CLASSES[scoreClass]) return null;
  return sheet({ seeds: values.slice(0, 6), race, classIndex, nameRace, scoreClass, method });
}
