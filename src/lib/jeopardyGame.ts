// Pure browser-local domain logic for /jeopardy-game-maker.
// Zero React, zero DOM, zero network/AI dependencies.
// Handles 5x5 & 6x5 boards, $100-$500 & $200-$1000 scales, 4 instant 6x5 presets (120 clues),
// Daily Double wager rules, 2-6 team scoreboard + 50-step Undo, JSON export/import,
// localStorage sanitization, and compact URL-encoded read-only share links.

export type JeopardyCols = 5 | 6;
export type JeopardyScale = 100 | 200;

export const JEOPARDY_ROWS = 5;
export const MIN_TEAMS = 2;
export const MAX_TEAMS = 6;
export const MAX_UNDO_HISTORY = 50;
export const MAX_TITLE_LEN = 60;
export const MAX_CATEGORY_LEN = 32;
export const MAX_CLUE_LEN = 240;
export const MAX_ANSWER_LEN = 160;
export const MAX_TEAM_NAME_LEN = 24;
export const MIN_SCORE = -99999;
export const MAX_SCORE = 999999;
export const MIN_WAGER = 5;
export const MAX_SHARE_TOKEN_LEN = 24000;
export const SHARE_HASH_PREFIX = "#board=";

export interface JeopardyClue {
  clue: string;
  answer: string;
  dailyDouble?: boolean;
}

export interface JeopardyCategory {
  title: string;
  clues: JeopardyClue[];
}

export interface JeopardyTeamPalette {
  id: string;
  label: string;
  accent: string;
  surface: string;
  swatch: string;
}

export interface JeopardyTeam {
  id: string;
  name: string;
  score: number;
  colorId: string;
}

export interface RankedJeopardyTeam extends JeopardyTeam {
  rank: number;
  isLeader: boolean;
  isTiedLeader: boolean;
}

export interface JeopardyPreset {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  defaultCols: JeopardyCols;
  defaultScale: JeopardyScale;
  categories: readonly JeopardyCategory[];
}

export interface JeopardyBoardData {
  title: string;
  presetId: string | null;
  cols: JeopardyCols;
  scale: JeopardyScale;
  categories: JeopardyCategory[];
}

export interface JeopardyUndoSnapshot {
  teams: JeopardyTeam[];
  answered: Record<string, boolean>;
  label: string;
}

export interface JeopardyPersistedState extends JeopardyBoardData {
  teams: JeopardyTeam[];
  answered: Record<string, boolean>;
}

export const JEOPARDY_TEAM_PALETTES: readonly JeopardyTeamPalette[] = [
  { id: "gold", label: "Championship Gold", accent: "#ffd84d", surface: "rgba(255, 216, 77, 0.13)", swatch: "#ffd84d" },
  { id: "cyan", label: "Electric Cyan", accent: "#38e8ff", surface: "rgba(56, 232, 255, 0.12)", swatch: "#38e8ff" },
  { id: "rose", label: "Stage Rose", accent: "#ff66a6", surface: "rgba(255, 102, 166, 0.13)", swatch: "#ff66a6" },
  { id: "emerald", label: "Quiz Emerald", accent: "#34d399", surface: "rgba(52, 211, 153, 0.12)", swatch: "#34d399" },
  { id: "violet", label: "Studio Violet", accent: "#c084fc", surface: "rgba(192, 132, 252, 0.13)", swatch: "#c084fc" },
  { id: "orange", label: "Buzzer Orange", accent: "#fb923c", surface: "rgba(251, 146, 60, 0.13)", swatch: "#fb923c" },
] as const;

export const JEOPARDY_PRESETS: readonly JeopardyPreset[] = [
  {
    id: "general-knowledge",
    name: "General Knowledge",
    emoji: "🌍",
    tagline: "World capitals, everyday science, books, food & inventions",
    defaultCols: 5,
    defaultScale: 100,
    categories: [
      {
        title: "World Capitals",
        clues: [
          { clue: "The Eiffel Tower overlooks the Seine River in this European capital.", answer: "What is Paris?" },
          { clue: "This Japanese metropolis became the nation's imperial capital in 1868, replacing Kyoto.", answer: "What is Tokyo?" },
          { clue: "Built on a high plateau, Canberra—not Sydney or Melbourne—is the capital of this country.", answer: "What is Australia?" },
          { clue: "This Canadian capital sits on the Rideau Canal in southeastern Ontario.", answer: "What is Ottawa?", dailyDouble: true },
          { clue: "Reykjavik, the world's northernmost capital of a sovereign state, is located on this island nation.", answer: "What is Iceland?" },
        ],
      },
      {
        title: "Everyday Science",
        clues: [
          { clue: "Water freezes at 32 degrees Fahrenheit or this temperature on the Celsius scale.", answer: "What is 0 degrees Celsius?" },
          { clue: "Plants convert sunlight, water, and carbon dioxide into glucose through this process.", answer: "What is photosynthesis?" },
          { clue: "This gas makes up roughly 78 percent of Earth's atmosphere.", answer: "What is nitrogen?" },
          { clue: "Sound travels faster through steel than through air because solids have more tightly packed versions of these.", answer: "What are molecules (or atoms)?" },
          { clue: "Measured on the Mohs scale from 1 to 10, this naturally occurring mineral is the hardest at 10.", answer: "What is diamond?" },
        ],
      },
      {
        title: "Books & Myths",
        clues: [
          { clue: "In Greek mythology, this king of the gods ruled from Mount Olympus and wielded a thunderbolt.", answer: "Who is Zeus?" },
          { clue: "Mary Shelley published this famous 1818 gothic novel about a scientist who creates life.", answer: "What is Frankenstein?" },
          { clue: "Sherlock Holmes and Dr. John Watson shared an apartment at 221B on this London street.", answer: "What is Baker Street?" },
          { clue: "In Homer's Odyssey, Odysseus devised this hollow wooden gift to enter the city of Troy.", answer: "What is the Trojan Horse?" },
          { clue: "George Orwell's dystopian novel 1984 introduced this watchful authoritarian figure.", answer: "Who is Big Brother?" },
        ],
      },
      {
        title: "World Food",
        clues: [
          { clue: "Guacamole's signature creamy green base comes from this mashed fruit.", answer: "What is avocado?" },
          { clue: "This Italian pasta shape's name translates literally to 'little strings.'", answer: "What is spaghetti?" },
          { clue: "Saffron, the world's most expensive spice by weight, is harvested from the threads of this flower.", answer: "What is the crocus?" },
          { clue: "Traditional Japanese miso soup gets its savory umami flavor from a fermented paste of this legume.", answer: "What is soybean?" },
          { clue: "This French culinary term describes chopping and prepping all ingredients before cooking begins.", answer: "What is mise en place?" },
        ],
      },
      {
        title: "Inventions",
        clues: [
          { clue: "In 1440s Mainz, Johannes Gutenberg revolutionized literacy with a movable-type version of this machine.", answer: "What is the printing press?" },
          { clue: "Alexander Graham Bell was awarded the first U.S. patent for this communication device in 1876.", answer: "What is the telephone?" },
          { clue: "In 1928, Scottish scientist Alexander Fleming accidentally discovered this pioneering antibiotic.", answer: "What is penicillin?" },
          { clue: "Tim Berners-Lee invented this global information system in 1989 while working at CERN.", answer: "What is the World Wide Web?" },
          { clue: "Inspired by burdock burrs sticking to his dog's fur in 1941, George de Mestral invented this hook-and-loop fastener.", answer: "What is Velcro?" },
        ],
      },
      {
        title: "Famous Firsts",
        clues: [
          { clue: "In 1903 at Kitty Hawk, North Carolina, Orville and Wilbur Wright achieved the first powered flight in one of these.", answer: "What is an airplane?" },
          { clue: "This American aviator became the first woman to fly solo nonstop across the Atlantic Ocean in 1932.", answer: "Who is Amelia Earhart?" },
          { clue: "In 1953, Edmund Hillary and Tenzing Norgay became the first confirmed climbers to reach this summit.", answer: "What is Mount Everest?", dailyDouble: true },
          { clue: "Marie Curie was the first person to win Nobel Prizes in two different sciences: physics and this field.", answer: "What is chemistry?" },
          { clue: "Launched by the Soviet Union in October 1957, this basketball-sized sphere was Earth's first artificial satellite.", answer: "What is Sputnik 1?" },
        ],
      },
    ],
  },
  {
    id: "science-space",
    name: "Science & Space",
    emoji: "🚀",
    tagline: "Solar system, human body, periodic table, Earth & space missions",
    defaultCols: 5,
    defaultScale: 100,
    categories: [
      {
        title: "Solar System",
        clues: [
          { clue: "Iron oxide dust on its rocky surface gives this fourth planet from the Sun its rusty red hue.", answer: "What is Mars?" },
          { clue: "This gas giant is the largest planet in our solar system and hosts the Great Red Spot.", answer: "What is Jupiter?" },
          { clue: "Although Mercury is closest to the Sun, a thick greenhouse atmosphere makes this neighboring planet the hottest.", answer: "What is Venus?" },
          { clue: "Titan, the only moon known to have a dense atmosphere and liquid surface lakes, orbits this ringed planet.", answer: "What is Saturn?", dailyDouble: true },
          { clue: "Rotating on its side at roughly a 98-degree axial tilt, this ice giant rolls around the Sun.", answer: "What is Uranus?" },
        ],
      },
      {
        title: "Human Body",
        clues: [
          { clue: "This four-chambered muscular organ pumps blood throughout the human circulatory system.", answer: "What is the heart?" },
          { clue: "Weighing around 3 pounds in adults, this organ controls thought, memory, and balance.", answer: "What is the brain?" },
          { clue: "Located in the thigh, this is the longest and strongest bone in the human skeleton.", answer: "What is the femur?" },
          { clue: "These iron-rich blood cells carry oxygen from the lungs to tissues across the body.", answer: "What are red blood cells?" },
          { clue: "Covering the entire exterior of the body, this is the human body's largest organ by both area and weight.", answer: "What is the skin?" },
        ],
      },
      {
        title: "Elements & Atoms",
        clues: [
          { clue: "With atomic number 1, this lightest element fuels stars like our Sun.", answer: "What is hydrogen?" },
          { clue: "On the periodic table, the chemical symbol Au stands for this precious metal.", answer: "What is gold?" },
          { clue: "This noble gas with symbol He is lighter than air and commonly fills party balloons.", answer: "What is helium?" },
          { clue: "Liquid at standard room temperature, this silvery metal has the chemical symbol Hg.", answer: "What is mercury?" },
          { clue: "Table salt is a crystalline compound made from chlorine and this reactive alkali metal (Na).", answer: "What is sodium?" },
        ],
      },
      {
        title: "Earth & Weather",
        clues: [
          { clue: "Covering about 30 percent of Earth's surface, this is the world's largest and deepest ocean.", answer: "What is the Pacific Ocean?" },
          { clue: "Meteorologists measure atmospheric air pressure with this scientific instrument.", answer: "What is a barometer?" },
          { clue: "This molten rock is called magma underground and takes a different four-letter name once it erupts.", answer: "What is lava?" },
          { clue: "Stratospheric ozone protects life on Earth by absorbing most of this high-energy solar radiation.", answer: "What is ultraviolet (UV) radiation?" },
          { clue: "The boundary region circling the Pacific Ocean known for frequent earthquakes and volcanoes bears this fiery nickname.", answer: "What is the Ring of Fire?" },
        ],
      },
      {
        title: "Animal Kingdom",
        clues: [
          { clue: "Capable of sprinting up to 60–70 mph in short bursts, this big cat is the fastest land mammal.", answer: "What is the cheetah?" },
          { clue: "This clever marine cephalopod has three hearts, blue copper-based blood, and eight arms.", answer: "What is an octopus?" },
          { clue: "Measured at up to 100 feet long, this ocean giant is the largest animal ever known to have lived.", answer: "What is the blue whale?" },
          { clue: "Found naturally only in Australia, this egg-laying mammal is famous for its duck-like bill.", answer: "What is the platypus?" },
          { clue: "These social insects communicate the distance and direction of nectar sources through a figure-eight 'waggle dance.'", answer: "What are honeybees?" },
        ],
      },
      {
        title: "Space Missions",
        clues: [
          { clue: "In July 1969, Apollo 11 landed Neil Armstrong and Buzz Aldrin on this dusty celestial body.", answer: "What is the Moon?" },
          { clue: "Launched in 1990 into low Earth orbit, this iconic NASA space telescope revolutionized deep-space photography.", answer: "What is the Hubble Space Telescope?" },
          { clue: "Launched in 1977, this twin NASA spacecraft became the first human-made object to enter interstellar space.", answer: "What is Voyager 1?", dailyDouble: true },
          { clue: "In 2021, NASA's Perseverance rover carried Ingenuity—the first aircraft to make a powered flight on Mars—which was this type of vehicle.", answer: "What is a helicopter (rotorcraft)?" },
          { clue: "Stationed a million miles from Earth at Lagrange Point 2, this infrared observatory succeeded Hubble in 2022.", answer: "What is the James Webb Space Telescope?" },
        ],
      },
    ],
  },
  {
    id: "pop-culture-movies",
    name: "Pop Culture & Movies",
    emoji: "🎬",
    tagline: "Cinema classics, music icons, animation, gaming & TV hits",
    defaultCols: 5,
    defaultScale: 200,
    categories: [
      {
        title: "Classic Cinema",
        clues: [
          { clue: "Dorothy clicks her ruby slippers three times to return to Kansas in this 1939 MGM classic.", answer: "What is The Wizard of Oz?" },
          { clue: "Steven Spielberg's 1993 dinosaur blockbuster is set on the fictional island of Isla Nublar.", answer: "What is Jurassic Park?" },
          { clue: "In Back to the Future, Doc Brown turns this gull-wing stainless-steel sports car into a time machine.", answer: "What is a DeLorean?" },
          { clue: "In 2020, Bong Joon-ho's dark thriller became the first non-English-language film to win Best Picture at the Oscars.", answer: "What is Parasite?", dailyDouble: true },
          { clue: "Orson Welles's 1941 masterpiece opens with newspaper magnate Charles Foster Kane whispering this single word.", answer: "What is Rosebud?" },
        ],
      },
      {
        title: "Music Legends",
        clues: [
          { clue: "John, Paul, George, and Ringo formed this legendary British rock band from Liverpool.", answer: "Who are The Beatles?" },
          { clue: "Released in 1982, Michael Jackson's album featuring 'Billie Jean' and 'Beat It' remains one of the best-selling ever.", answer: "What is Thriller?" },
          { clue: "Queen's operatic six-minute 1975 rock anthem opens with 'Is this the real life? Is this just fantasy?'", answer: "What is Bohemian Rhapsody?" },
          { clue: "Known for her album Eras tour, this singer-songwriter released '1989,' 'Folklore,' and 'Midnights.'", answer: "Who is Taylor Swift?" },
          { clue: "In 1973, Pink Floyd released this landmark progressive rock album with a prism refracting light on its cover.", answer: "What is The Dark Side of the Moon?" },
        ],
      },
      {
        title: "Animated Worlds",
        clues: [
          { clue: "Woody the cowboy and Buzz Lightyear come to life when Andy leaves the room in this 1995 Pixar debut.", answer: "What is Toy Story?" },
          { clue: "Elsa accidentally freezes the kingdom of Arendelle in this 2013 Disney musical featuring 'Let It Go.'", answer: "What is Frozen?" },
          { clue: "Hayao Miyazaki's Studio Ghibli won an Academy Award for this 2001 fantasy about young Chihiro in a spirit bathhouse.", answer: "What is Spirited Away?" },
          { clue: "Miles Morales learns to leap into the multiverse alongside Peter B. Parker in this acclaimed 2018 Sony animated feature.", answer: "What is Spider-Man: Into the Spider-Verse?" },
          { clue: "A Parisian rat named Remy dreams of becoming a gourmet chef in this 2007 Pixar film.", answer: "What is Ratatouille?" },
        ],
      },
      {
        title: "Video Games",
        clues: [
          { clue: "Nintendo's red-capped plumber frequently leaps across the Mushroom Kingdom to rescue Princess Peach.", answer: "Who is Mario?" },
          { clue: "Players mine blocks, craft tools, and dodge green Creepers in this bestselling sandbox game created by Mojang.", answer: "What is Minecraft?" },
          { clue: "In The Legend of Zelda series, players typically control this green-tunic hero—not the princess in the title.", answer: "Who is Link?" },
          { clue: "Created by Alexey Pajitnov in 1984, this falling-tetromino puzzle game became a Game Boy pack-in phenomenon.", answer: "What is Tetris?" },
          { clue: "In this classic 1980 arcade maze game, four colorful ghosts named Blinky, Pinky, Inky, and Clyde chase a yellow circle.", answer: "What is Pac-Man?" },
        ],
      },
      {
        title: "TV Favorites",
        clues: [
          { clue: "Six Manhattan roommates and pals hang out at the Central Perk coffeehouse across ten seasons of this sitcom.", answer: "What is Friends?" },
          { clue: "Michael Scott manages the Scranton, Pennsylvania branch of Dunder Mifflin Paper Company in this mockumentary.", answer: "What is The Office?" },
          { clue: "Set in 1980s Hawkins, Indiana, this Netflix sci-fi hit pits kids against the Upside Down.", answer: "What is Stranger Things?" },
          { clue: "This long-running animated family from Springfield includes Homer, Marge, Bart, Lisa, and Maggie.", answer: "Who are The Simpsons?" },
          { clue: "High school chemistry teacher Walter White partners with Jesse Pinkman in this acclaimed AMC drama set in Albuquerque.", answer: "What is Breaking Bad?" },
        ],
      },
      {
        title: "Awards & Records",
        clues: [
          { clue: "Performers who win an Emmy, Grammy, Oscar, and Tony earn this four-letter entertainment acronym.", answer: "What is EGOT?" },
          { clue: "Named for its gleaming golden statuette, this annual Hollywood ceremony honors excellence in film.", answer: "What are the Academy Awards (Oscars)?" },
          { clue: "James Cameron directed both 1997's Titanic and this 2009 Pandora sci-fi blockbuster that topped the global box office.", answer: "What is Avatar?", dailyDouble: true },
          { clue: "Broadway's top annual honors are named after actress and producer Antoinette Perry, better known by this nickname.", answer: "What are the Tony Awards?" },
          { clue: "This prestigious annual French film festival awards the Palme d'Or on the Riviera.", answer: "What is the Cannes Film Festival?" },
        ],
      },
    ],
  },
  {
    id: "history-world",
    name: "History & World",
    emoji: "🏛️",
    tagline: "Ancient civilizations, landmarks, explorers, geography & thinkers",
    defaultCols: 5,
    defaultScale: 100,
    categories: [
      {
        title: "Ancient Worlds",
        clues: [
          { clue: "The Great Pyramid of Giza was built as a monumental tomb for Pharaoh Khufu in this civilization.", answer: "What is Ancient Egypt?" },
          { clue: "Gladiators fought before tens of thousands of spectators inside this oval amphitheater in Rome.", answer: "What is the Colosseum?" },
          { clue: "Stretching thousands of miles across northern hills, this massive fortification protected Chinese dynasties.", answer: "What is the Great Wall of China?" },
          { clue: "Carved into the Andes mountains of Peru in the 15th century, Machu Picchu was a royal estate of this empire.", answer: "What is the Inca Empire?", dailyDouble: true },
          { clue: "Discovered in 1799 with three scripts inscribed on basalt, this stone unlocked Egyptian hieroglyphics.", answer: "What is the Rosetta Stone?" },
        ],
      },
      {
        title: "World Landmarks",
        clues: [
          { clue: "Gifted by France in 1886, this copper monument greets visitors entering New York Harbor.", answer: "What is the Statue of Liberty?" },
          { clue: "Emperor Shah Jahan commissioned this ivory-white marble mausoleum in Agra, India.", answer: "What is the Taj Mahal?" },
          { clue: "Its white sail-shaped shells make this performing arts center the architectural icon of Sydney Harbor.", answer: "What is the Sydney Opera House?" },
          { clue: "Standing on Salisbury Plain in England, this prehistoric ring of towering stones aligns with the solstices.", answer: "What is Stonehenge?" },
          { clue: "Carved directly into rose-red sandstone cliffs in southern Jordan, Al-Khazneh ('The Treasury') anchors this ancient city.", answer: "What is Petra?" },
        ],
      },
      {
        title: "Explorers & Maps",
        clues: [
          { clue: "The Venetian merchant whose 13th-century travels along the Silk Road inspired European maps of Asia.", answer: "Who is Marco Polo?" },
          { clue: "In 1519–1522, this Portuguese navigator's expedition completed the first circumnavigation of the globe.", answer: "Who is Ferdinand Magellan?" },
          { clue: "In 1911, Norwegian explorer Roald Amundsen led the first expedition to reach this icy southern point.", answer: "What is the South Pole?" },
          { clue: "Shoshone guide Sacagawea aided Meriwether Lewis and William Clark on their 1804–1806 journey across this region.", answer: "What is the Louisiana Purchase (American West)?" },
          { clue: "Moroccan scholar Ibn Battuta traveled over 70,000 miles across Africa, Asia, and Europe during this century.", answer: "What is the 14th century?" },
        ],
      },
      {
        title: "Modern Milestones",
        clues: [
          { clue: "Signed in 1215 by King John of England, this charter limited royal power and shaped constitutional law.", answer: "What is the Magna Carta?" },
          { clue: "Falling on November 9, 1989, this concrete barrier had divided a European capital for 28 years.", answer: "What is the Berlin Wall?" },
          { clue: "Opened in 1914 across Central America, this 50-mile waterway links the Atlantic and Pacific oceans.", answer: "What is the Panama Canal?" },
          { clue: "Ratified in 1920, the 19th Amendment to the U.S. Constitution guaranteed voting rights to this group.", answer: "Who are women?" },
          { clue: "Founded in October 1945 after World War II, this international body is headquartered in New York City.", answer: "What is the United Nations?" },
        ],
      },
      {
        title: "World Geography",
        clues: [
          { clue: "Flowing northward through northeastern Africa into the Mediterranean, this river was the lifeblood of ancient Egypt.", answer: "What is the Nile River?" },
          { clue: "This South American rainforest basin produces immense biodiversity and holds the largest river by volume.", answer: "What is the Amazon?" },
          { clue: "Spreading across North Africa, this is the world's largest hot desert.", answer: "What is the Sahara Desert?" },
          { clue: "Located inside Rome, this 0.17-square-mile city-state is the smallest independent country on Earth.", answer: "What is Vatican City?" },
          { clue: "This mountain range runs along the border between Europe and Asia through western Russia.", answer: "What are the Ural Mountains?" },
        ],
      },
      {
        title: "Great Thinkers",
        clues: [
          { clue: "Known for E = mc², this German-born physicist developed the theory of relativity.", answer: "Who is Albert Einstein?" },
          { clue: "After observing falling objects and planetary orbits, this English scientist published the laws of motion in 1687.", answer: "Who is Isaac Newton?" },
          { clue: "This 19th-century English mathematician wrote what is widely considered the first algorithm for a computing machine.", answer: "Who is Ada Lovelace?", dailyDouble: true },
          { clue: "This Renaissance polymath painted the Mona Lisa and sketched flying machines in mirror-script notebooks.", answer: "Who is Leonardo da Vinci?" },
          { clue: "Sailing aboard HMS Beagle, this naturalist published On the Origin of Species in 1859.", answer: "Who is Charles Darwin?" },
        ],
      },
    ],
  },
] as const;

export function tileKey(col: number, row: number): string {
  return `${col}-${row}`;
}

export function getTileValue(row: number, scale: JeopardyScale): number {
  const safeRow = Math.max(0, Math.min(JEOPARDY_ROWS - 1, Math.floor(row)));
  return (safeRow + 1) * scale;
}

export function getMaxWager(teamScore: number, scale: JeopardyScale): number {
  const boardMax = scale * JEOPARDY_ROWS;
  return Math.max(boardMax, Math.floor(teamScore));
}

export function clampWager(raw: number, teamScore: number, scale: JeopardyScale): number {
  const maxWager = getMaxWager(teamScore, scale);
  if (!Number.isFinite(raw)) return Math.min(scale * 2, maxWager);
  return Math.max(MIN_WAGER, Math.min(maxWager, Math.round(raw)));
}

export function formatCurrency(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  const abs = Math.abs(safe).toLocaleString("en-US");
  return safe < 0 ? `-$${abs}` : `$${abs}`;
}

export function getTeamPalette(colorId: string): JeopardyTeamPalette {
  return JEOPARDY_TEAM_PALETTES.find((p) => p.id === colorId) ?? JEOPARDY_TEAM_PALETTES[0];
}

export function cloneCategories(categories: readonly JeopardyCategory[]): JeopardyCategory[] {
  return categories.map((cat) => ({
    title: cat.title,
    clues: cat.clues.map((c) => ({
      clue: c.clue,
      answer: c.answer,
      ...(c.dailyDouble ? { dailyDouble: true } : {}),
    })),
  }));
}

export function createBoardFromPreset(
  presetId: string,
  colsOverride?: JeopardyCols,
  scaleOverride?: JeopardyScale,
): JeopardyBoardData {
  const preset = JEOPARDY_PRESETS.find((p) => p.id === presetId) ?? JEOPARDY_PRESETS[0];
  return {
    title: `${preset.name} Jeopardy`,
    presetId: preset.id,
    cols: colsOverride ?? preset.defaultCols,
    scale: scaleOverride ?? preset.defaultScale,
    categories: cloneCategories(preset.categories),
  };
}

export function createBlankBoard(
  cols: JeopardyCols = 5,
  scale: JeopardyScale = 100,
): JeopardyBoardData {
  const categories: JeopardyCategory[] = Array.from({ length: 6 }, (_, cIdx) => ({
    title: `Category ${cIdx + 1}`,
    clues: Array.from({ length: JEOPARDY_ROWS }, (_, rIdx) => ({
      clue: `Enter clue for Category ${cIdx + 1} (${formatCurrency(getTileValue(rIdx, scale))})`,
      answer: `What is answer ${cIdx + 1}-${rIdx + 1}?`,
      ...(cIdx === 2 && rIdx === 3 ? { dailyDouble: true } : {}),
    })),
  }));
  return {
    title: "Custom Classroom Board",
    presetId: null,
    cols,
    scale,
    categories,
  };
}

export function createDefaultTeams(count = 3): JeopardyTeam[] {
  const safeCount = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, count));
  return Array.from({ length: safeCount }, (_, idx) => ({
    id: `team-${idx + 1}`,
    name: `Team ${idx + 1}`,
    score: 0,
    colorId: JEOPARDY_TEAM_PALETTES[idx % JEOPARDY_TEAM_PALETTES.length].id,
  }));
}

export function createInitialGameState(): JeopardyPersistedState {
  const board = createBoardFromPreset("general-knowledge", 5, 100);
  return {
    ...board,
    teams: createDefaultTeams(3),
    answered: {},
  };
}

export function addTeam(teams: readonly JeopardyTeam[]): JeopardyTeam[] {
  if (teams.length >= MAX_TEAMS) return [...teams];
  const usedIds = new Set(teams.map((t) => t.id));
  const usedColors = new Set(teams.map((t) => t.colorId));
  let nextNum = teams.length + 1;
  while (usedIds.has(`team-${nextNum}`)) nextNum += 1;
  const nextPalette =
    JEOPARDY_TEAM_PALETTES.find((p) => !usedColors.has(p.id)) ??
    JEOPARDY_TEAM_PALETTES[teams.length % JEOPARDY_TEAM_PALETTES.length];
  return [
    ...teams,
    {
      id: `team-${nextNum}`,
      name: `Team ${nextNum}`,
      score: 0,
      colorId: nextPalette.id,
    },
  ];
}

export function removeTeam(teams: readonly JeopardyTeam[], teamId: string): JeopardyTeam[] {
  if (teams.length <= MIN_TEAMS) return [...teams];
  return teams.filter((t) => t.id !== teamId);
}

export function renameTeam(
  teams: readonly JeopardyTeam[],
  teamId: string,
  nextName: string,
): JeopardyTeam[] {
  const clean = nextName.slice(0, MAX_TEAM_NAME_LEN);
  return teams.map((t) => (t.id === teamId ? { ...t, name: clean } : t));
}

export function finalizeTeamName(teams: readonly JeopardyTeam[], teamId: string): JeopardyTeam[] {
  return teams.map((t, idx) => {
    if (t.id !== teamId) return t;
    const trimmed = t.name.trim();
    return { ...t, name: trimmed || `Team ${idx + 1}` };
  });
}

export function applyTeamScoreDelta(
  teams: readonly JeopardyTeam[],
  teamId: string,
  delta: number,
): JeopardyTeam[] {
  const safeDelta = Number.isFinite(delta) ? Math.round(delta) : 0;
  return teams.map((t) => {
    if (t.id !== teamId) return t;
    const next = Math.max(MIN_SCORE, Math.min(MAX_SCORE, t.score + safeDelta));
    return { ...t, score: next };
  });
}

export function resetScoresOnly(teams: readonly JeopardyTeam[]): JeopardyTeam[] {
  return teams.map((t) => ({ ...t, score: 0 }));
}

export function createUndoSnapshot(
  teams: readonly JeopardyTeam[],
  answered: Readonly<Record<string, boolean>>,
  label: string,
): JeopardyUndoSnapshot {
  return {
    teams: teams.map((t) => ({ ...t })),
    answered: { ...answered },
    label,
  };
}

export function pushUndoSnapshot(
  stack: readonly JeopardyUndoSnapshot[],
  snapshot: JeopardyUndoSnapshot,
): JeopardyUndoSnapshot[] {
  const next = [...stack, snapshot];
  if (next.length > MAX_UNDO_HISTORY) {
    return next.slice(next.length - MAX_UNDO_HISTORY);
  }
  return next;
}

export function popUndoSnapshot(stack: readonly JeopardyUndoSnapshot[]): {
  snapshot: JeopardyUndoSnapshot | null;
  remaining: JeopardyUndoSnapshot[];
} {
  if (!stack.length) return { snapshot: null, remaining: [] };
  return {
    snapshot: stack[stack.length - 1],
    remaining: stack.slice(0, -1),
  };
}

export function rankJeopardyTeams(teams: readonly JeopardyTeam[]): RankedJeopardyTeam[] {
  const indexed = teams.map((t, idx) => ({ t, idx }));
  indexed.sort((a, b) => b.t.score - a.t.score || a.idx - b.idx);
  const topScore = indexed[0]?.t.score ?? 0;
  const topCount = indexed.filter((item) => item.t.score === topScore).length;
  const hasAnyPoints = indexed.some((item) => item.t.score !== 0);

  let currentRank = 1;
  return indexed.map((item, pos) => {
    if (pos > 0 && item.t.score < indexed[pos - 1].t.score) {
      currentRank = pos + 1;
    }
    const isTop = hasAnyPoints && item.t.score === topScore;
    return {
      ...item.t,
      rank: currentRank,
      isLeader: isTop && topCount === 1,
      isTiedLeader: isTop && topCount > 1,
    };
  });
}

export function getBoardProgress(
  answered: Readonly<Record<string, boolean>>,
  cols: JeopardyCols,
): { answeredCount: number; totalCount: number; percent: number; isComplete: boolean } {
  const totalCount = cols * JEOPARDY_ROWS;
  let answeredCount = 0;
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
      if (answered[tileKey(c, r)]) answeredCount += 1;
    }
  }
  const percent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;
  return {
    answeredCount,
    totalCount,
    percent,
    isComplete: answeredCount === totalCount && totalCount > 0,
  };
}

export function shuffleDailyDoubles(
  categories: readonly JeopardyCategory[],
  cols: JeopardyCols,
  rng: () => number = Math.random,
): JeopardyCategory[] {
  const next = cloneCategories(categories);
  // Clear existing Daily Doubles in active columns
  for (let c = 0; c < next.length; c += 1) {
    for (let r = 0; r < next[c].clues.length; r += 1) {
      delete next[c].clues[r].dailyDouble;
    }
  }
  const targetCount = cols === 6 ? 2 : 1;
  const chosenCols = new Set<number>();
  let guard = 0;
  while (chosenCols.size < targetCount && guard < 40) {
    guard += 1;
    const col = Math.floor(rng() * cols);
    if (chosenCols.has(col)) continue;
    chosenCols.add(col);
    // Rows 1..4 ($200-$500 or $400-$1000) feel authentic for Daily Doubles
    const row = 1 + Math.floor(rng() * (JEOPARDY_ROWS - 1));
    if (next[col]?.clues[row]) {
      next[col].clues[row].dailyDouble = true;
    }
  }
  return next;
}

export function getDailyDoubleIndices(
  categories: readonly JeopardyCategory[],
  cols: JeopardyCols,
): number[] {
  const out: number[] = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
      if (categories[c]?.clues[r]?.dailyDouble) {
        out.push(c * JEOPARDY_ROWS + r);
      }
    }
  }
  return out;
}

function ensureSixCategories(
  input: readonly JeopardyCategory[],
  fallbackPresetId: string | null,
): JeopardyCategory[] {
  const fallback = createBoardFromPreset(fallbackPresetId ?? "general-knowledge").categories;
  const out: JeopardyCategory[] = [];
  for (let c = 0; c < 6; c += 1) {
    const src = input[c];
    const fb = fallback[c];
    const title =
      typeof src?.title === "string" && src.title.trim()
        ? src.title.trim().slice(0, MAX_CATEGORY_LEN)
        : fb.title;
    const clues: JeopardyClue[] = [];
    for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
      const srcClue = src?.clues?.[r];
      const fbClue = fb.clues[r];
      const clueText =
        typeof srcClue?.clue === "string" && srcClue.clue.trim()
          ? srcClue.clue.trim().slice(0, MAX_CLUE_LEN)
          : fbClue.clue;
      const answerText =
        typeof srcClue?.answer === "string" && srcClue.answer.trim()
          ? srcClue.answer.trim().slice(0, MAX_ANSWER_LEN)
          : fbClue.answer;
      clues.push({
        clue: clueText,
        answer: answerText,
        ...(srcClue?.dailyDouble ? { dailyDouble: true } : {}),
      });
    }
    out.push({ title, clues });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Pure-TypeScript UTF-8 Base64URL + LZ77 byte compressor for compact share links
// Deterministic, synchronous, zero external deps, works identically in Node & Browser.
// ---------------------------------------------------------------------------

const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const B64_LOOKUP = new Int16Array(128).fill(-1);
for (let i = 0; i < B64_ALPHABET.length; i += 1) {
  B64_LOOKUP[B64_ALPHABET.charCodeAt(i)] = i;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let out = "";
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b0 = bytes[i];
    const has1 = i + 1 < len;
    const has2 = i + 2 < len;
    const b1 = has1 ? bytes[i + 1] : 0;
    const b2 = has2 ? bytes[i + 2] : 0;
    const n = (b0 << 16) | (b1 << 8) | b2;
    out += B64_ALPHABET[(n >>> 18) & 63];
    out += B64_ALPHABET[(n >>> 12) & 63];
    if (has1) out += B64_ALPHABET[(n >>> 6) & 63];
    if (has2) out += B64_ALPHABET[n & 63];
  }
  return out;
}

function base64UrlToBytes(input: string): Uint8Array | null {
  if (!input || input.length > MAX_SHARE_TOKEN_LEN) return null;
  const rem = input.length % 4;
  if (rem === 1) return null;
  const outLen = Math.floor((input.length * 3) / 4);
  const out = new Uint8Array(outLen);
  let outIdx = 0;
  for (let i = 0; i < input.length; i += 4) {
    const c0 = input.charCodeAt(i);
    const c1 = input.charCodeAt(i + 1);
    const c2 = i + 2 < input.length ? input.charCodeAt(i + 2) : -1;
    const c3 = i + 3 < input.length ? input.charCodeAt(i + 3) : -1;
    const v0 = c0 < 128 ? B64_LOOKUP[c0] : -1;
    const v1 = c1 < 128 ? B64_LOOKUP[c1] : -1;
    const v2 = c2 === -1 ? 0 : c2 < 128 ? B64_LOOKUP[c2] : -1;
    const v3 = c3 === -1 ? 0 : c3 < 128 ? B64_LOOKUP[c3] : -1;
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) return null;
    const n = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3;
    out[outIdx++] = (n >>> 16) & 255;
    if (c2 !== -1) out[outIdx++] = (n >>> 8) & 255;
    if (c3 !== -1) out[outIdx++] = n & 255;
  }
  return out;
}

const LZ_MAX_WINDOW = 4095;
const LZ_MIN_MATCH = 4;
const LZ_MAX_MATCH = 19; // 4 + 15 (4-bit length field)
const LZ_MAX_DECOMPRESSED = 64000;

function lzCompress(src: Uint8Array): Uint8Array {
  const out: number[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const flagIndex = out.length;
    out.push(0);
    let flags = 0;
    for (let bit = 0; bit < 8 && i < n; bit += 1) {
      let bestLen = 0;
      let bestOff = 0;
      const winStart = Math.max(0, i - LZ_MAX_WINDOW);
      const maxLen = Math.min(LZ_MAX_MATCH, n - i);
      if (maxLen >= LZ_MIN_MATCH) {
        const b0 = src[i];
        const b1 = src[i + 1];
        const b2 = src[i + 2];
        for (let j = i - 1; j >= winStart; j -= 1) {
          if (src[j] === b0 && src[j + 1] === b1 && src[j + 2] === b2) {
            let matchLen = 3;
            while (matchLen < maxLen && src[j + matchLen] === src[i + matchLen]) {
              matchLen += 1;
            }
            if (matchLen > bestLen) {
              bestLen = matchLen;
              bestOff = i - j;
              if (bestLen === maxLen) break;
            }
          }
        }
      }
      if (bestLen >= LZ_MIN_MATCH) {
        flags |= 1 << bit;
        const token = ((bestOff & 0xfff) << 4) | ((bestLen - LZ_MIN_MATCH) & 0xf);
        out.push((token >>> 8) & 0xff, token & 0xff);
        i += bestLen;
      } else {
        out.push(src[i]);
        i += 1;
      }
    }
    out[flagIndex] = flags;
  }
  return new Uint8Array(out);
}

function lzDecompress(src: Uint8Array): Uint8Array | null {
  const out: number[] = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const flags = src[i++];
    for (let bit = 0; bit < 8 && i < n; bit += 1) {
      if ((flags & (1 << bit)) !== 0) {
        if (i + 1 >= n) return null;
        const hi = src[i++];
        const lo = src[i++];
        const token = (hi << 8) | lo;
        const off = token >>> 4;
        const len = (token & 0xf) + LZ_MIN_MATCH;
        if (off <= 0 || off > out.length) return null;
        if (out.length + len > LZ_MAX_DECOMPRESSED) return null;
        for (let k = 0; k < len; k += 1) {
          out.push(out[out.length - off]);
        }
      } else {
        if (out.length + 1 > LZ_MAX_DECOMPRESSED) return null;
        out.push(src[i++]);
      }
    }
  }
  return new Uint8Array(out);
}

function matchesPresetContent(board: JeopardyBoardData): JeopardyPreset | null {
  if (!board.presetId) return null;
  const preset = JEOPARDY_PRESETS.find((p) => p.id === board.presetId);
  if (!preset) return null;
  for (let c = 0; c < board.cols; c += 1) {
    const cat = board.categories[c];
    const pCat = preset.categories[c];
    if (!cat || !pCat || cat.title !== pCat.title) return null;
    for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
      const clue = cat.clues[r];
      const pClue = pCat.clues[r];
      if (!clue || !pClue || clue.clue !== pClue.clue || clue.answer !== pClue.answer) {
        return null;
      }
    }
  }
  return preset;
}

export function encodeBoardToShareToken(board: JeopardyBoardData): string {
  const encoder = new TextEncoder();
  const dd = getDailyDoubleIndices(board.categories, board.cols);
  const matchingPreset = matchesPresetContent(board);

  if (matchingPreset) {
    const presetPayload = JSON.stringify({
      p: matchingPreset.id,
      t: board.title.trim().slice(0, MAX_TITLE_LEN),
      c: board.cols,
      s: board.scale,
      d: dd,
    });
    return `p1.${bytesToBase64Url(encoder.encode(presetPayload))}`;
  }

  const activeCats = board.categories.slice(0, board.cols);
  const compactTuple = [
    1,
    board.title.trim().slice(0, MAX_TITLE_LEN),
    board.cols,
    board.scale,
    dd,
    activeCats.map((c) => c.title.trim().slice(0, MAX_CATEGORY_LEN)),
    activeCats.flatMap((c) =>
      c.clues.slice(0, JEOPARDY_ROWS).map((q) => [
        q.clue.trim().slice(0, MAX_CLUE_LEN),
        q.answer.trim().slice(0, MAX_ANSWER_LEN),
      ]),
    ),
  ];

  const rawBytes = encoder.encode(JSON.stringify(compactTuple));
  const compressedBytes = lzCompress(rawBytes);
  const rawToken = `j1.${bytesToBase64Url(rawBytes)}`;
  const lzToken = `j2.${bytesToBase64Url(compressedBytes)}`;
  return lzToken.length < rawToken.length ? lzToken : rawToken;
}

export function decodeBoardFromShareToken(token: string): JeopardyBoardData | null {
  if (typeof token !== "string") return null;
  const trimmed = token.trim();
  if (!trimmed || trimmed.length > MAX_SHARE_TOKEN_LEN) return null;
  const dot = trimmed.indexOf(".");
  if (dot !== 2) return null;
  const prefix = trimmed.slice(0, 2);
  const body = trimmed.slice(3);
  const decodedBytes = base64UrlToBytes(body);
  if (!decodedBytes) return null;

  const decoder = new TextDecoder();

  try {
    if (prefix === "p1") {
      const parsed = JSON.parse(decoder.decode(decodedBytes)) as {
        p?: unknown;
        t?: unknown;
        c?: unknown;
        s?: unknown;
        d?: unknown;
      };
      if (typeof parsed.p !== "string") return null;
      const preset = JEOPARDY_PRESETS.find((pr) => pr.id === parsed.p);
      if (!preset) return null;
      const cols: JeopardyCols = parsed.c === 6 ? 6 : 5;
      const scale: JeopardyScale = parsed.s === 200 ? 200 : 100;
      const title =
        typeof parsed.t === "string" && parsed.t.trim()
          ? parsed.t.trim().slice(0, MAX_TITLE_LEN)
          : `${preset.name} Jeopardy`;
      const categories = cloneCategories(preset.categories);
      if (Array.isArray(parsed.d)) {
        for (let c = 0; c < categories.length; c += 1) {
          for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
            delete categories[c].clues[r].dailyDouble;
          }
        }
        for (const rawIdx of parsed.d) {
          if (typeof rawIdx !== "number" || !Number.isInteger(rawIdx)) continue;
          const c = Math.floor(rawIdx / JEOPARDY_ROWS);
          const r = rawIdx % JEOPARDY_ROWS;
          if (c >= 0 && c < cols && r >= 0 && r < JEOPARDY_ROWS) {
            categories[c].clues[r].dailyDouble = true;
          }
        }
      }
      return { title, presetId: preset.id, cols, scale, categories };
    }

    let jsonBytes: Uint8Array | null = null;
    if (prefix === "j1") {
      jsonBytes = decodedBytes;
    } else if (prefix === "j2") {
      jsonBytes = lzDecompress(decodedBytes);
    } else {
      return null;
    }
    if (!jsonBytes) return null;

    const tuple = JSON.parse(decoder.decode(jsonBytes));
    if (!Array.isArray(tuple) || tuple.length < 7 || tuple[0] !== 1) return null;
    const [, rawTitle, rawCols, rawScale, rawDd, rawCatTitles, rawClues] = tuple;
    const cols: JeopardyCols = rawCols === 6 ? 6 : rawCols === 5 ? 5 : 5;
    if (rawCols !== 5 && rawCols !== 6) return null;
    const scale: JeopardyScale = rawScale === 200 ? 200 : 100;
    if (!Array.isArray(rawCatTitles) || rawCatTitles.length !== cols) return null;
    if (!Array.isArray(rawClues) || rawClues.length !== cols * JEOPARDY_ROWS) return null;

    const ddSet = new Set<number>();
    if (Array.isArray(rawDd)) {
      for (const idx of rawDd) {
        if (typeof idx === "number" && Number.isInteger(idx) && idx >= 0 && idx < cols * JEOPARDY_ROWS) {
          ddSet.add(idx);
        }
      }
    }

    const categories: JeopardyCategory[] = [];
    for (let c = 0; c < cols; c += 1) {
      const catTitle =
        typeof rawCatTitles[c] === "string" && rawCatTitles[c].trim()
          ? rawCatTitles[c].trim().slice(0, MAX_CATEGORY_LEN)
          : `Category ${c + 1}`;
      const clues: JeopardyClue[] = [];
      for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
        const flatIdx = c * JEOPARDY_ROWS + r;
        const pair = rawClues[flatIdx];
        if (!Array.isArray(pair) || pair.length < 2) return null;
        const clueText =
          typeof pair[0] === "string" && pair[0].trim()
            ? pair[0].trim().slice(0, MAX_CLUE_LEN)
            : `Clue ${c + 1}-${r + 1}`;
        const answerText =
          typeof pair[1] === "string" && pair[1].trim()
            ? pair[1].trim().slice(0, MAX_ANSWER_LEN)
            : "Answer";
        clues.push({
          clue: clueText,
          answer: answerText,
          ...(ddSet.has(flatIdx) ? { dailyDouble: true } : {}),
        });
      }
      categories.push({ title: catTitle, clues });
    }

    return {
      title:
        typeof rawTitle === "string" && rawTitle.trim()
          ? rawTitle.trim().slice(0, MAX_TITLE_LEN)
          : "Shared Jeopardy Board",
      presetId: null,
      cols,
      scale,
      categories: ensureSixCategories(categories, null),
    };
  } catch {
    return null;
  }
}

export function extractShareTokenFromHash(hash: string): string | null {
  if (typeof hash !== "string") return null;
  if (!hash.startsWith(SHARE_HASH_PREFIX)) return null;
  const token = hash.slice(SHARE_HASH_PREFIX.length).trim();
  return token || null;
}

export function buildShareUrl(origin: string, board: JeopardyBoardData): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const token = encodeBoardToShareToken(board);
  return `${cleanOrigin}/jeopardy-game-maker${SHARE_HASH_PREFIX}${token}`;
}

// ---------------------------------------------------------------------------
// JSON Export / Import & localStorage Sanitizer
// ---------------------------------------------------------------------------

export function exportBoardJson(board: JeopardyBoardData, teams?: readonly JeopardyTeam[]): string {
  return JSON.stringify(
    {
      schema: "randomtopics-jeopardy-v1",
      title: board.title,
      cols: board.cols,
      scale: board.scale,
      categories: board.categories.slice(0, board.cols).map((cat) => ({
        title: cat.title,
        clues: cat.clues.slice(0, JEOPARDY_ROWS).map((q) => ({
          clue: q.clue,
          answer: q.answer,
          ...(q.dailyDouble ? { dailyDouble: true } : {}),
        })),
      })),
      ...(teams?.length ? { teamNames: teams.map((t) => t.name) } : {}),
    },
    null,
    2,
  );
}

export function parseBoardJson(rawText: string): {
  board: JeopardyBoardData;
  teamNames?: string[];
} | null {
  try {
    const parsed = JSON.parse(rawText) as {
      title?: unknown;
      cols?: unknown;
      scale?: unknown;
      categories?: unknown;
      teamNames?: unknown;
    };
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.categories)) return null;
    if (parsed.categories.length < 5) return null;
    const cols: JeopardyCols = parsed.cols === 6 || parsed.categories.length >= 6 ? 6 : 5;
    const scale: JeopardyScale = parsed.scale === 200 ? 200 : 100;
    const validCategories: JeopardyCategory[] = [];
    for (let c = 0; c < Math.min(6, parsed.categories.length); c += 1) {
      const cat = parsed.categories[c] as { title?: unknown; clues?: unknown };
      if (!cat || typeof cat !== "object" || !Array.isArray(cat.clues) || cat.clues.length < JEOPARDY_ROWS) {
        return null;
      }
      const title =
        typeof cat.title === "string" && cat.title.trim()
          ? cat.title.trim().slice(0, MAX_CATEGORY_LEN)
          : `Category ${c + 1}`;
      const clues: JeopardyClue[] = [];
      for (let r = 0; r < JEOPARDY_ROWS; r += 1) {
        const q = cat.clues[r] as { clue?: unknown; answer?: unknown; dailyDouble?: unknown };
        if (!q || typeof q !== "object") return null;
        const clueText =
          typeof q.clue === "string" && q.clue.trim()
            ? q.clue.trim().slice(0, MAX_CLUE_LEN)
            : `Clue ${c + 1}-${r + 1}`;
        const answerText =
          typeof q.answer === "string" && q.answer.trim()
            ? q.answer.trim().slice(0, MAX_ANSWER_LEN)
            : "Answer";
        clues.push({
          clue: clueText,
          answer: answerText,
          ...(q.dailyDouble === true ? { dailyDouble: true } : {}),
        });
      }
      validCategories.push({ title, clues });
    }

    const teamNames = Array.isArray(parsed.teamNames)
      ? parsed.teamNames
          .filter((n): n is string => typeof n === "string" && Boolean(n.trim()))
          .slice(0, MAX_TEAMS)
          .map((n) => n.trim().slice(0, MAX_TEAM_NAME_LEN))
      : undefined;

    return {
      board: {
        title:
          typeof parsed.title === "string" && parsed.title.trim()
            ? parsed.title.trim().slice(0, MAX_TITLE_LEN)
            : "Imported Jeopardy Board",
        presetId: null,
        cols,
        scale,
        categories: ensureSixCategories(validCategories, null),
      },
      ...(teamNames && teamNames.length >= MIN_TEAMS ? { teamNames } : {}),
    };
  } catch {
    return null;
  }
}

export function sanitizePersistedState(raw: unknown): JeopardyPersistedState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.categories) || obj.categories.length < 5) return null;
  if (!Array.isArray(obj.teams) || obj.teams.length < MIN_TEAMS) return null;

  const cols: JeopardyCols = obj.cols === 6 ? 6 : 5;
  const scale: JeopardyScale = obj.scale === 200 ? 200 : 100;
  const presetId =
    typeof obj.presetId === "string" && JEOPARDY_PRESETS.some((p) => p.id === obj.presetId)
      ? obj.presetId
      : null;

  const title =
    typeof obj.title === "string" && obj.title.trim()
      ? obj.title.trim().slice(0, MAX_TITLE_LEN)
      : "General Knowledge Jeopardy";

  const categories = ensureSixCategories(obj.categories as JeopardyCategory[], presetId);

  const seenIds = new Set<string>();
  const teams: JeopardyTeam[] = [];
  for (let i = 0; i < Math.min(MAX_TEAMS, obj.teams.length); i += 1) {
    const item = obj.teams[i] as Record<string, unknown> | null;
    if (!item || typeof item !== "object") continue;
    const rawId = typeof item.id === "string" && item.id.trim() ? item.id.trim() : `team-${i + 1}`;
    const id = seenIds.has(rawId) ? `team-${i + 1}-${teams.length}` : rawId;
    seenIds.add(id);
    const name =
      typeof item.name === "string" && item.name.trim()
        ? item.name.trim().slice(0, MAX_TEAM_NAME_LEN)
        : `Team ${teams.length + 1}`;
    const score =
      typeof item.score === "number" && Number.isFinite(item.score)
        ? Math.max(MIN_SCORE, Math.min(MAX_SCORE, Math.round(item.score)))
        : 0;
    const colorId =
      typeof item.colorId === "string" && JEOPARDY_TEAM_PALETTES.some((p) => p.id === item.colorId)
        ? item.colorId
        : JEOPARDY_TEAM_PALETTES[teams.length % JEOPARDY_TEAM_PALETTES.length].id;
    teams.push({ id, name, score, colorId });
  }
  if (teams.length < MIN_TEAMS) return null;

  const answered: Record<string, boolean> = {};
  if (obj.answered && typeof obj.answered === "object") {
    for (const [k, v] of Object.entries(obj.answered as Record<string, unknown>)) {
      if (v === true && /^[0-5]-[0-4]$/.test(k)) {
        answered[k] = true;
      }
    }
  }

  return { title, presetId, cols, scale, categories, teams, answered };
}
