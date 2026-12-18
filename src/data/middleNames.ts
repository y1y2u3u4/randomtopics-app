export type MiddleNameGender = "Girl" | "Boy" | "Gender-Neutral";
export type MiddleNameSyllables = 1 | 2 | 3;
export type MiddleNameStyle = "Classic" | "Vintage" | "Modern" | "Nature" | "Literary";

export interface MiddleNameEntry {
  id: string;
  name: string;
  gender: MiddleNameGender;
  syllables: MiddleNameSyllables;
  style: MiddleNameStyle;
  origin: string;
  meaning: string;
  startsWith: string;
  endsWith: string;
}

export const MIDDLE_NAME_GENDERS: readonly MiddleNameGender[] = [
  "Girl",
  "Boy",
  "Gender-Neutral",
];

export const MIDDLE_NAME_SYLLABLES: readonly MiddleNameSyllables[] = [1, 2, 3];

export const MIDDLE_NAME_STYLES: readonly MiddleNameStyle[] = [
  "Classic",
  "Vintage",
  "Modern",
  "Nature",
  "Literary",
];

export const MIDDLE_NAME_INITIALS: readonly string[] = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
];

type RawMiddle = readonly [
  name: string,
  gender: MiddleNameGender,
  syllables: MiddleNameSyllables,
  style: MiddleNameStyle,
  origin: string,
  meaning: string,
];

const RAW_MIDDLE_NAMES: readonly RawMiddle[] = [
  // Girl — 1 syllable (Classic, Vintage, Modern, Nature, Literary)
  ["Grace", "Girl", 1, "Classic", "Latin", "Elegance and goodwill"],
  ["Claire", "Girl", 1, "Classic", "French", "Bright and clear"],
  ["Rose", "Girl", 1, "Classic", "Latin", "Blossoming flower"],
  ["Anne", "Girl", 1, "Classic", "Hebrew", "Favored and graceful"],
  ["Jane", "Girl", 1, "Classic", "Hebrew", "God is gracious"],
  ["Kate", "Girl", 1, "Classic", "Greek", "Pure and clear"],
  ["Hope", "Girl", 1, "Classic", "English", "Optimism and trust"],
  ["Faith", "Girl", 1, "Classic", "Latin", "Steadfast devotion"],
  ["Joy", "Girl", 1, "Classic", "French", "Delight and gladness"],
  ["Mae", "Girl", 1, "Vintage", "English", "Pearl or spring month"],
  ["Pearl", "Girl", 1, "Vintage", "Latin", "Precious sea gem"],
  ["Faye", "Girl", 1, "Vintage", "English", "Fairy or loyalty"],
  ["June", "Girl", 1, "Vintage", "Latin", "Youthful summer month"],
  ["Ruth", "Girl", 1, "Vintage", "Hebrew", "Compassionate friend"],
  ["Joan", "Girl", 1, "Vintage", "Hebrew", "Gracious gift"],
  ["Bess", "Girl", 1, "Vintage", "Hebrew", "Pledged to devotion"],
  ["Nell", "Girl", 1, "Vintage", "Greek", "Shining light"],
  ["Sloane", "Girl", 1, "Modern", "Irish", "Raider or warrior"],
  ["Bryn", "Girl", 1, "Modern", "Welsh", "Hill or mound"],
  ["Skye", "Girl", 1, "Modern", "Scottish", "Cloudy isle"],
  ["Liv", "Girl", 1, "Modern", "Norse", "Life and shelter"],
  ["Elle", "Girl", 1, "Modern", "French", "Radiant she"],
  ["Tess", "Girl", 1, "Modern", "Greek", "To harvest"],
  ["Rae", "Girl", 1, "Modern", "Hebrew", "Ewe or beam of light"],
  ["Jade", "Girl", 1, "Nature", "Spanish", "Precious green stone"],
  ["Fern", "Girl", 1, "Nature", "English", "Woodland frond"],
  ["Lark", "Girl", 1, "Nature", "English", "Morning songbird"],
  ["Brooke", "Girl", 1, "Nature", "English", "Small forest stream"],
  ["Dawn", "Girl", 1, "Nature", "English", "First light of day"],
  ["Fleur", "Girl", 1, "Nature", "French", "Delicate blossom"],
  ["Blythe", "Girl", 1, "Literary", "English", "Carefree and joyous"],
  ["Niamh", "Girl", 1, "Literary", "Irish", "Radiant and bright"],
  ["Eve", "Girl", 1, "Literary", "Hebrew", "Living breath"],
  ["Belle", "Girl", 1, "Literary", "French", "Fair and lovely"],

  // Girl — 2 syllables
  ["Marie", "Girl", 2, "Classic", "French", "Star of the sea"],
  ["Louise", "Girl", 2, "Classic", "French", "Renowned warrior"],
  ["Alice", "Girl", 2, "Classic", "Germanic", "Noble and kind"],
  ["Helen", "Girl", 2, "Classic", "Greek", "Shining torch"],
  ["Sophie", "Girl", 2, "Classic", "Greek", "Wisdom"],
  ["Audrey", "Girl", 2, "Classic", "English", "Noble strength"],
  ["Hannah", "Girl", 2, "Classic", "Hebrew", "Grace and favor"],
  ["Rachel", "Girl", 2, "Classic", "Hebrew", "Gentle lamb"],
  ["Clara", "Girl", 2, "Vintage", "Latin", "Bright and famous"],
  ["Mabel", "Girl", 2, "Vintage", "Latin", "Lovable"],
  ["Hazel", "Girl", 2, "Vintage", "English", "Hazelnut tree"],
  ["Edith", "Girl", 2, "Vintage", "English", "Prosperous in strife"],
  ["Cora", "Girl", 2, "Vintage", "Greek", "Maiden of spring"],
  ["Sylvie", "Girl", 2, "Vintage", "French", "From the forest"],
  ["Margot", "Girl", 2, "Vintage", "French", "Luminous pearl"],
  ["Vera", "Girl", 2, "Vintage", "Slavic", "Truth and faith"],
  ["Noelle", "Girl", 2, "Modern", "French", "Winter celebration"],
  ["Maren", "Girl", 2, "Modern", "Danish", "Of the sea"],
  ["Zara", "Girl", 2, "Modern", "Arabic", "Blooming radiance"],
  ["Esme", "Girl", 2, "Modern", "French", "Beloved and esteemed"],
  ["Freya", "Girl", 2, "Modern", "Norse", "Noble lady"],
  ["Nora", "Girl", 2, "Modern", "Irish", "Honor and light"],
  ["Luna", "Girl", 2, "Nature", "Latin", "Silver moon"],
  ["Willow", "Girl", 2, "Nature", "English", "Graceful willow tree"],
  ["Iris", "Girl", 2, "Nature", "Greek", "Rainbow blossom"],
  ["Ivy", "Girl", 2, "Nature", "English", "Evergreen vine"],
  ["Olive", "Girl", 2, "Nature", "Latin", "Peaceful olive branch"],
  ["Laurel", "Girl", 2, "Nature", "Latin", "Bay tree crown"],
  ["Austen", "Girl", 2, "Literary", "Latin", "Great and venerable"],
  ["Bronte", "Girl", 2, "Literary", "Greek", "Thunderous spirit"],
  ["Isolde", "Girl", 2, "Literary", "Celtic", "Ice ruler"],
  ["Lyra", "Girl", 2, "Literary", "Greek", "Constellation harp"],

  // Girl — 3+ syllables
  ["Elizabeth", "Girl", 3, "Classic", "Hebrew", "Pledged to God"],
  ["Victoria", "Girl", 3, "Classic", "Latin", "Triumph and victory"],
  ["Catherine", "Girl", 3, "Classic", "Greek", "Pure and steadfast"],
  ["Caroline", "Girl", 3, "Classic", "French", "Free song of joy"],
  ["Eleanor", "Girl", 3, "Classic", "French", "Shining light"],
  ["Madeline", "Girl", 3, "Classic", "French", "High tower"],
  ["Genevieve", "Girl", 3, "Vintage", "French", "Tribe woman"],
  ["Josephine", "Girl", 3, "Vintage", "French", "May she prosper"],
  ["Beatrice", "Girl", 3, "Vintage", "Latin", "Bringer of joy"],
  ["Adelaide", "Girl", 3, "Vintage", "Germanic", "Noble natured"],
  ["Evangeline", "Girl", 3, "Vintage", "Greek", "Bearer of good news"],
  ["Rosalind", "Girl", 3, "Vintage", "Germanic", "Gentle rose"],
  ["Elodie", "Girl", 3, "Modern", "French", "Foreign riches"],
  ["Aurelia", "Girl", 3, "Modern", "Latin", "The golden one"],
  ["Naomi", "Girl", 3, "Modern", "Hebrew", "Pleasantness"],
  ["Sienna", "Girl", 3, "Modern", "Italian", "Warm reddish earth"],
  ["Amara", "Girl", 3, "Modern", "Igbo", "Grace and mercy"],
  ["Savannah", "Girl", 3, "Nature", "Spanish", "Open sunlit plain"],
  ["Magnolia", "Girl", 3, "Nature", "Latin", "Fragrant white bloom"],
  ["Marigold", "Girl", 3, "Nature", "English", "Golden flower"],
  ["Juniper", "Girl", 3, "Nature", "Latin", "Evergreen berry"],
  ["Clementine", "Girl", 3, "Nature", "French", "Mild and merciful"],
  ["Ophelia", "Girl", 3, "Literary", "Greek", "Helper and muse"],
  ["Cordelia", "Girl", 3, "Literary", "Celtic", "Daughter of the sea"],
  ["Penelope", "Girl", 3, "Literary", "Greek", "Clever weaver"],
  ["Juliet", "Girl", 3, "Literary", "French", "Youthful and spirited"],

  // Boy — 1 syllable
  ["James", "Boy", 1, "Classic", "Hebrew", "Steadfast supplanter"],
  ["Charles", "Boy", 1, "Classic", "Germanic", "Free man"],
  ["John", "Boy", 1, "Classic", "Hebrew", "Graced by God"],
  ["Paul", "Boy", 1, "Classic", "Latin", "Humble and steady"],
  ["Mark", "Boy", 1, "Classic", "Latin", "Dedicated to Mars"],
  ["George", "Boy", 1, "Classic", "Greek", "Tiller of the earth"],
  ["Luke", "Boy", 1, "Classic", "Greek", "Bringer of light"],
  ["Grant", "Boy", 1, "Classic", "Scottish", "Tall and great"],
  ["Dean", "Boy", 1, "Vintage", "English", "Valley dweller"],
  ["Hugh", "Boy", 1, "Vintage", "Germanic", "Heart and mind"],
  ["Ralph", "Boy", 1, "Vintage", "Norse", "Wolf counsel"],
  ["Clark", "Boy", 1, "Vintage", "English", "Scholar and scribe"],
  ["Clyde", "Boy", 1, "Vintage", "Scottish", "Warm river"],
  ["Roy", "Boy", 1, "Vintage", "Scottish", "Red-haired king"],
  ["Ward", "Boy", 1, "Vintage", "English", "Watchful guardian"],
  ["Miles", "Boy", 1, "Vintage", "Latin", "Gracious soldier"],
  ["Jude", "Boy", 1, "Modern", "Hebrew", "Praised"],
  ["Cole", "Boy", 1, "Modern", "English", "Victorious charcoal"],
  ["Hayes", "Boy", 1, "Modern", "English", "Hedged valley"],
  ["Brooks", "Boy", 1, "Modern", "English", "Of the stream"],
  ["Knox", "Boy", 1, "Modern", "Scottish", "Round hill"],
  ["Rhys", "Boy", 1, "Modern", "Welsh", "Ardor and enthusiasm"],
  ["Reid", "Boy", 1, "Modern", "Scottish", "Red-haired"],
  ["Zane", "Boy", 1, "Modern", "Hebrew", "Gracious gift"],
  ["Flint", "Boy", 1, "Nature", "English", "Sparking stone"],
  ["Glenn", "Boy", 1, "Nature", "Scottish", "Secluded valley"],
  ["Heath", "Boy", 1, "Nature", "English", "Moorland heather"],
  ["Stone", "Boy", 1, "Nature", "English", "Steadfast rock"],
  ["Wolf", "Boy", 1, "Nature", "Germanic", "Loyal wild spirit"],
  ["Bram", "Boy", 1, "Literary", "Dutch", "Father of many"],
  ["Poe", "Boy", 1, "Literary", "Germanic", "Peacock poet"],
  ["Keats", "Boy", 1, "Literary", "English", "Shedder of light"],
  ["Frost", "Boy", 1, "Literary", "English", "Winter verse"],

  // Boy — 2 syllables
  ["Thomas", "Boy", 2, "Classic", "Aramaic", "Twin"],
  ["Edward", "Boy", 2, "Classic", "English", "Wealthy guardian"],
  ["Henry", "Boy", 2, "Classic", "Germanic", "Home ruler"],
  ["William", "Boy", 2, "Classic", "Germanic", "Resolute protector"],
  ["Michael", "Boy", 2, "Classic", "Hebrew", "Who is like God"],
  ["David", "Boy", 2, "Classic", "Hebrew", "Beloved"],
  ["Joseph", "Boy", 2, "Classic", "Hebrew", "He will add"],
  ["Robert", "Boy", 2, "Classic", "Germanic", "Bright fame"],
  ["Arthur", "Boy", 2, "Vintage", "Celtic", "Noble bear"],
  ["Walter", "Boy", 2, "Vintage", "Germanic", "Ruler of the host"],
  ["Otis", "Boy", 2, "Vintage", "Germanic", "Fortunate"],
  ["Calvin", "Boy", 2, "Vintage", "Latin", "Calm scholar"],
  ["Oscar", "Boy", 2, "Vintage", "Irish", "Deer lover"],
  ["Felix", "Boy", 2, "Vintage", "Latin", "Lucky and cheerful"],
  ["Louis", "Boy", 2, "Vintage", "French", "Famed warrior"],
  ["Edwin", "Boy", 2, "Vintage", "English", "Prosperous friend"],
  ["Liam", "Boy", 2, "Modern", "Irish", "Strong-willed guardian"],
  ["Owen", "Boy", 2, "Modern", "Welsh", "Young warrior"],
  ["Soren", "Boy", 2, "Modern", "Danish", "Steadfast"],
  ["Arlo", "Boy", 2, "Modern", "English", "Fortified hill"],
  ["Milo", "Boy", 2, "Modern", "Germanic", "Merciful soldier"],
  ["Beckett", "Boy", 2, "Modern", "English", "Beehive cottage"],
  ["Callum", "Boy", 2, "Modern", "Scottish", "Dove of peace"],
  ["Jasper", "Boy", 2, "Nature", "Persian", "Spotted gemstone"],
  ["Forrest", "Boy", 2, "Nature", "English", "Woodsman"],
  ["Silas", "Boy", 2, "Nature", "Latin", "Man of the forest"],
  ["Linden", "Boy", 2, "Nature", "English", "Linden tree hill"],
  ["Canyon", "Boy", 2, "Nature", "Spanish", "Deep river gorge"],
  ["Byron", "Boy", 2, "Literary", "English", "Barn poet"],
  ["Dante", "Boy", 2, "Literary", "Italian", "Enduring"],
  ["Holden", "Boy", 2, "Literary", "English", "Hollow valley"],
  ["Orson", "Boy", 2, "Literary", "Latin", "Bear cub"],

  // Boy — 3+ syllables
  ["Alexander", "Boy", 3, "Classic", "Greek", "Defender of people"],
  ["Benjamin", "Boy", 3, "Classic", "Hebrew", "Son of the right hand"],
  ["Nicholas", "Boy", 3, "Classic", "Greek", "Victory of the people"],
  ["Theodore", "Boy", 3, "Classic", "Greek", "Divine gift"],
  ["Christopher", "Boy", 3, "Classic", "Greek", "Bearer of light"],
  ["Jonathan", "Boy", 3, "Classic", "Hebrew", "Given by God"],
  ["Nathaniel", "Boy", 3, "Vintage", "Hebrew", "Gift of heaven"],
  ["Sebastian", "Boy", 3, "Vintage", "Greek", "Venerable"],
  ["Gideon", "Boy", 3, "Vintage", "Hebrew", "Mighty warrior"],
  ["Frederick", "Boy", 3, "Vintage", "Germanic", "Peaceful ruler"],
  ["Harrison", "Boy", 3, "Vintage", "English", "Son of Harry"],
  ["Augustus", "Boy", 3, "Vintage", "Latin", "Exalted and great"],
  ["Julian", "Boy", 3, "Modern", "Latin", "Youthful and downy"],
  ["Elias", "Boy", 3, "Modern", "Greek", "Steadfast faith"],
  ["Gabriel", "Boy", 3, "Modern", "Hebrew", "Strength of God"],
  ["Oliver", "Boy", 3, "Modern", "Latin", "Olive tree planter"],
  ["Malachi", "Boy", 3, "Modern", "Hebrew", "Messenger"],
  ["Peregrine", "Boy", 3, "Nature", "Latin", "Wandering falcon"],
  ["Everest", "Boy", 3, "Nature", "English", "Highest peak"],
  ["Hawthorne", "Boy", 3, "Nature", "English", "Where hawthorns grow"],
  ["Orion", "Boy", 3, "Nature", "Greek", "Rising star hunter"],
  ["Atticus", "Boy", 3, "Literary", "Greek", "From Athens"],
  ["Emerson", "Boy", 3, "Literary", "English", "Brave and powerful"],
  ["Tennyson", "Boy", 3, "Literary", "English", "Laureate lineage"],
  ["Caspian", "Boy", 3, "Literary", "Persian", "White sea voyager"],

  // Gender-Neutral — 1 syllable
  ["Quinn", "Gender-Neutral", 1, "Classic", "Irish", "Wise counsel"],
  ["Lee", "Gender-Neutral", 1, "Classic", "English", "Sheltered meadow"],
  ["Blair", "Gender-Neutral", 1, "Classic", "Scottish", "Plain or field"],
  ["Drew", "Gender-Neutral", 1, "Classic", "Greek", "Wise and strong"],
  ["Blake", "Gender-Neutral", 1, "Classic", "English", "Fair-haired or dark"],
  ["Jules", "Gender-Neutral", 1, "Vintage", "French", "Youthful"],
  ["Lou", "Gender-Neutral", 1, "Vintage", "French", "Renowned light"],
  ["Kit", "Gender-Neutral", 1, "Vintage", "Greek", "Bearer of hope"],
  ["Dale", "Gender-Neutral", 1, "Vintage", "English", "Open valley"],
  ["Lynn", "Gender-Neutral", 1, "Vintage", "Welsh", "Clear lake"],
  ["Kai", "Gender-Neutral", 1, "Modern", "Hawaiian", "Ocean sea"],
  ["Grey", "Gender-Neutral", 1, "Modern", "English", "Silver-toned calm"],
  ["Reese", "Gender-Neutral", 1, "Modern", "Welsh", "Enthusiasm"],
  ["Tate", "Gender-Neutral", 1, "Modern", "Norse", "Cheerful"],
  ["Sloan", "Gender-Neutral", 1, "Modern", "Irish", "Spirited"],
  ["Lane", "Gender-Neutral", 1, "Modern", "English", "Quiet pathway"],
  ["Sage", "Gender-Neutral", 1, "Nature", "Latin", "Wise herb"],
  ["Wren", "Gender-Neutral", 1, "Nature", "English", "Small songbird"],
  ["Ash", "Gender-Neutral", 1, "Nature", "English", "Ash tree grove"],
  ["Vale", "Gender-Neutral", 1, "Nature", "Latin", "Green valley"],
  ["Lake", "Gender-Neutral", 1, "Nature", "English", "Still water"],
  ["Reed", "Gender-Neutral", 1, "Nature", "English", "Riverbank reed"],
  ["Poe", "Gender-Neutral", 1, "Literary", "English", "Poetic cadence"],
  ["Penn", "Gender-Neutral", 1, "Literary", "English", "Quill or enclosure"],
  ["Hart", "Gender-Neutral", 1, "Literary", "English", "Noble stag"],
  ["True", "Gender-Neutral", 1, "Literary", "English", "Genuine and loyal"],

  // Gender-Neutral — 2 syllables
  ["Morgan", "Gender-Neutral", 2, "Classic", "Welsh", "Sea-born"],
  ["Jordan", "Gender-Neutral", 2, "Classic", "Hebrew", "Flowing down"],
  ["Taylor", "Gender-Neutral", 2, "Classic", "English", "Crafted tailor"],
  ["Robin", "Gender-Neutral", 2, "Classic", "Germanic", "Bright fame"],
  ["Francis", "Gender-Neutral", 2, "Classic", "Latin", "Free spirit"],
  ["Sidney", "Gender-Neutral", 2, "Vintage", "English", "Wide meadow"],
  ["Hollis", "Gender-Neutral", 2, "Vintage", "English", "Near the holly trees"],
  ["Ellis", "Gender-Neutral", 2, "Vintage", "Welsh", "Benevolent"],
  ["Marlowe", "Gender-Neutral", 2, "Vintage", "English", "Driftwood lake"],
  ["Perry", "Gender-Neutral", 2, "Vintage", "English", "Pear tree"],
  ["Parker", "Gender-Neutral", 2, "Modern", "English", "Park keeper"],
  ["Hayden", "Gender-Neutral", 2, "Modern", "English", "Heather valley"],
  ["Riley", "Gender-Neutral", 2, "Modern", "Irish", "Courageous"],
  ["Logan", "Gender-Neutral", 2, "Modern", "Scottish", "Little hollow"],
  ["Sawyer", "Gender-Neutral", 2, "Modern", "English", "Woodcutter"],
  ["Rowan", "Gender-Neutral", 2, "Nature", "Scottish", "Little red-berry tree"],
  ["River", "Gender-Neutral", 2, "Nature", "English", "Flowing stream"],
  ["Briar", "Gender-Neutral", 2, "Nature", "English", "Wild rosebush"],
  ["Harbor", "Gender-Neutral", 2, "Nature", "English", "Safe haven"],
  ["Cedar", "Gender-Neutral", 2, "Nature", "Latin", "Evergreen cedar"],
  ["Arden", "Gender-Neutral", 2, "Literary", "English", "Eager valley"],
  ["Auden", "Gender-Neutral", 2, "Literary", "English", "Old friend"],
  ["Darcy", "Gender-Neutral", 2, "Literary", "French", "From the fortress"],
  ["Shelley", "Gender-Neutral", 2, "Literary", "English", "Clearing on a bank"],

  // Gender-Neutral — 3+ syllables
  ["Avery", "Gender-Neutral", 3, "Classic", "English", "Ruler of elves"],
  ["Cameron", "Gender-Neutral", 3, "Classic", "Scottish", "Bent river"],
  ["Evelyn", "Gender-Neutral", 3, "Classic", "English", "Wished-for child"],
  ["Meredith", "Gender-Neutral", 3, "Classic", "Welsh", "Sea protector"],
  ["Beverly", "Gender-Neutral", 3, "Vintage", "English", "Beaver stream"],
  ["Bellamy", "Gender-Neutral", 3, "Vintage", "French", "Fine friend"],
  ["Ellington", "Gender-Neutral", 3, "Vintage", "English", "Noble settlement"],
  ["Waverly", "Gender-Neutral", 3, "Vintage", "English", "Meadow of quaking aspens"],
  ["Emery", "Gender-Neutral", 3, "Modern", "Germanic", "Industrious leader"],
  ["Kennedy", "Gender-Neutral", 3, "Modern", "Irish", "Armored chief"],
  ["Elliot", "Gender-Neutral", 3, "Modern", "Hebrew", "Steadfast and lofty"],
  ["Remington", "Gender-Neutral", 3, "Modern", "English", "Raven town"],
  ["Dakota", "Gender-Neutral", 3, "Nature", "Sioux", "Friendly ally"],
  ["Sequoia", "Gender-Neutral", 3, "Nature", "Cherokee", "Giant redwood"],
  ["Peregrine", "Gender-Neutral", 3, "Nature", "Latin", "Soaring traveler"],
  ["Indigo", "Gender-Neutral", 3, "Nature", "Greek", "Deep twilight blue"],
  ["Addison", "Gender-Neutral", 3, "Literary", "English", "Essayist lineage"],
  ["Willoughby", "Gender-Neutral", 3, "Literary", "English", "Willow farmstead"],
  ["Sheridan", "Gender-Neutral", 3, "Literary", "Irish", "Seeker of lore"],
  ["Macaulay", "Gender-Neutral", 3, "Literary", "Scottish", "Righteous heir"],
];

export const MIDDLE_NAME_CATALOG: readonly MiddleNameEntry[] = RAW_MIDDLE_NAMES.map(
  ([name, gender, syllables, style, origin, meaning], idx) => {
    const clean = name.trim();
    return {
      id: `mn-${idx + 1}-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: clean,
      gender,
      syllables,
      style,
      origin,
      meaning,
      startsWith: clean[0].toUpperCase(),
      endsWith: clean[clean.length - 1].toUpperCase(),
    };
  },
);

export interface MiddleNameFilter {
  gender: MiddleNameGender | "all";
  syllables: MiddleNameSyllables | "all";
  style: MiddleNameStyle | "all";
  lastNameInitial: string | "all";
  avoidClashingEnding?: boolean;
}

const VOWELS = new Set(["A", "E", "I", "O", "U", "Y"]);

/**
 * Checks whether a middle name flows smoothly into a given last-name initial.
 * Avoids identical ending-to-starting consonant collisions (e.g., "Grace" + "C..." or "James" + "S...")
 * so full names sound crisp when spoken aloud.
 */
export function hasSmoothInitialFlow(entry: MiddleNameEntry, lastInitial: string): boolean {
  const target = lastInitial.trim().toUpperCase();
  if (!target || target === "ALL") return true;
  if (entry.endsWith === target) return false;
  // Soft C/S collision check (e.g., Grace + S or James + C)
  if ((entry.endsWith === "S" && target === "C") || (entry.endsWith === "E" && entry.name.toLowerCase().endsWith("ce") && target === "S")) {
    return false;
  }
  return true;
}

export function getFlowBadge(entry: MiddleNameEntry, lastInitial: string): string {
  const target = lastInitial.trim().toUpperCase();
  if (!target || target === "ALL") {
    return `${entry.syllables}-syllable ${entry.style.toLowerCase()}`;
  }
  if (entry.startsWith === target) {
    return `Alliterative with ${target}·`;
  }
  if (VOWELS.has(entry.endsWith) !== VOWELS.has(target)) {
    return `Crisp vowel-consonant bridge to ${target}`;
  }
  return `Smooth cadence before ${target}`;
}

export function filterMiddleNames(filter: MiddleNameFilter): MiddleNameEntry[] {
  const targetInitial = filter.lastNameInitial === "all" ? "all" : filter.lastNameInitial.toUpperCase();
  const avoidClash = filter.avoidClashingEnding ?? true;
  return MIDDLE_NAME_CATALOG.filter((entry) => {
    if (filter.gender !== "all" && entry.gender !== filter.gender) return false;
    if (filter.syllables !== "all" && entry.syllables !== filter.syllables) return false;
    if (filter.style !== "all" && entry.style !== filter.style) return false;
    if (targetInitial !== "all" && avoidClash && !hasSmoothInitialFlow(entry, targetInitial)) {
      return false;
    }
    return true;
  });
}

export function buildFullNamePreview(
  middleName: string,
  firstName: string,
  lastName: string,
  lastInitial: string | "all",
): { display: string; initials: string } {
  const first = firstName.trim();
  const last = lastName.trim();
  const effectiveLast = last || (lastInitial !== "all" ? `${lastInitial.toUpperCase()}.` : "");
  const parts = [first, middleName, effectiveLast].filter(Boolean);
  const display = parts.join(" ");
  const initials = parts
    .map((p) => p[0]?.toUpperCase() ?? "")
    .filter(Boolean)
    .join(".");
  return { display, initials: initials ? `${initials}.` : "" };
}

export function drawMiddleNames(
  pool: readonly MiddleNameEntry[],
  count: number,
  usedIds: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: MiddleNameEntry[]; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) return { drawn: [], nextUsed: [...usedIds], reshuffled: false };
  const usedSet = new Set(usedIds);
  let available = noRepeat ? pool.filter((e) => !usedSet.has(e.id)) : [...pool];
  let reshuffled = false;

  if (available.length < Math.min(count, pool.length)) {
    available = [...pool];
    reshuffled = noRepeat;
  }

  const copy = [...available];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  const drawn = copy.slice(0, Math.min(count, copy.length));
  const nextUsed = reshuffled
    ? drawn.map((d) => d.id)
    : [...usedIds, ...drawn.map((d) => d.id)];

  return { drawn, nextUsed, reshuffled };
}

export function formatMiddleNamesCopyText(
  entries: readonly MiddleNameEntry[],
  firstName = "",
  lastName = "",
  lastInitial: string | "all" = "all",
): string {
  return entries
    .map((e) => {
      const { display } = buildFullNamePreview(e.name, firstName, lastName, lastInitial);
      return `${display} — ${e.origin} (${e.syllables} syl, ${e.style}): ${e.meaning}`;
    })
    .join("\n");
}
