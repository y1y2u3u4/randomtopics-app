// Pure deterministic data and engine for /random-thing-generator.
// Zero server-side AI calls; runs 100% locally in the browser.

export const THING_CATEGORIES = [
  "Everyday Objects",
  "Weird",
  "Drawing",
  "Writing",
  "Party",
] as const;
export type ThingCategory = (typeof THING_CATEGORIES)[number];

export interface RandomThingResult {
  id: string;
  thing: string;
  category: ThingCategory;
  twist: string;
  fullText: string;
}

export interface RandomThingFilters {
  category: ThingCategory | "all";
  includeTwist: boolean;
}

export const THINGS_BY_CATEGORY: Record<ThingCategory, readonly string[]> = {
  "Everyday Objects": [
    "Ceramic coffee mug", "Brass house key", "Worn leather wallet", "Stainless steel thermos",
    "Folding umbrella", "Wooden clothespins", "Spiral notebook", "Desk lamp",
    "Cast-iron skillet", "Tape measure", "Glass water pitcher", "Kitchen timer",
    "Wool blanket", "Canvas tote bag", "Toothbrush holder", "Ballpoint pen",
    "Alarm clock", "Pair of sunglasses", "Cork coaster", "Paperclip chain",
    "Salt shaker", "Hand mirror", "Shoehorn", "Charging cable",
    "Sticky note pad", "Tea infuser", "Laundry basket", "Doorstop wedge",
    "Bookmark ribbon", "Pocket comb", "Whisk", "Oven mitt",
    "Keychain flashlight", "Thermometer", "Scissors", "Stapler",
    "Luggage tag", "Bath towel", "Pencil sharpener", "Watering can",
    "Cutting board", "Spice jar", "Extension cord", "Candle lighter",
    "Reading glasses", "Shoe brush", "Bottle opener", "Coin jar",
    "Mail opener", "Rubber band ball",
  ],
  Weird: [
    "Taxidermy squirrel wearing goggles", "Glow-in-the-dark bowling pin",
    "Accordion that only plays minor chords", "Canned air from 1998",
    "Inflatable cactus with a bow tie", "Pocket-sized fog machine",
    "Single left-footed roller skate", "Talking plastic trout",
    "Velvet painting of a raccoon king", "Miniature shopping cart",
    "Scented eraser shaped like broccoli", "Teapot with two spouts",
    "Disco ball helmet", "Rubber chicken wearing a crown",
    "Upside-down hourglass", "Yodeling pickle",
    "Ceramic frog playing a saxophone", "Solar-powered waving cat",
    "Bananaphone landline", "Telescope filled with glitter",
    "Square bowling ball", "Invisible ink stamp pad",
    "Accordion-fold top hat", "Cheese grater shaped like a guitar",
    "Clock that runs counterclockwise", "Glowing mushroom nightlight",
    "Sock puppet with sunglasses", "Wind-up chattering teeth",
    "Brass monocle on a shoelace", "Feather duster made of neon yarn",
    "Tiny umbrella for a houseplant", "Giant novelty paperclip",
    "Porcelain duck wearing boots", "Kazoo orchestra set",
    "Magnetic poetry fridge magnet", "Kaleidoscope full of tiny dice",
    "Squeaky rubber lobster", "Holographic fanny pack",
    "Mini traffic cone", "Cuckoo clock with a pigeon",
    "Floating bathtub duck admiral", "Flamingo lawn ornament",
    "Crystal ball paperweight", "Novelty mustache comb",
    "Inflatable crown", "Retro lava lamp",
    "Plastic dinosaur holding a teacup", "Singing birthday candle",
    "Giant foam finger", "Pocket sundial",
  ],
  Drawing: [
    "Vintage brass compass on a sea map", "Overgrown greenhouse with cracked glass",
    "Cat curled inside a ceramic ramen bowl", "Floating lantern over misty water",
    "Antique typewriter sprouting wildflowers", "Glass bottle holding a tiny storm cloud",
    "Steampunk owl with clockwork wings", "Stack of worn hardcover books",
    "Half-peeled tangerine on linen cloth", "Old bicycle leaning against a stone wall",
    "Lighthouse beam cutting through fog", "Koi fish swimming around a sunken teacup",
    "Paper crane perched on an inkwell", "Spiral staircase inside a hollow tree",
    "Melting candle dripping over a brass candlestick", "Train ticket half-tucked in a suitcase",
    "Potted monstera in morning window light", "Fox sleeping beside a mossy lantern",
    "Victorian apothecary shelf of glowing vials", "Hot air balloon drifting over patchwork hills",
    "Vintage camera surrounded by polaroids", "Bonsai tree growing from an open book",
    "Crumpled paper boat on rain puddles", "Glass terrarium with tiny mushrooms",
    "Ornate skeleton key tied with red string", "Sailboat inside a curved glass sphere",
    "Croissant and espresso on a café marble table", "Pocket watch with exposed golden gears",
    "Crow holding a silver thimble", "Ramen street cart glowing at midnight",
    "Cactus blooming in a painted terracotta pot", "Dragonfly resting on a crystal prism",
    "Windmill turning above lavender fields", "Acoustic guitar covered in travel stickers",
    "Pair of ballet slippers on a wooden floor", "Snow globe with a miniature lighthouse",
    "Teacup overflowing with stars", "Origami fox on a sunlit windowsill",
    "Wooden bridge over a koi pond", "Stack of colorful macarons",
    "Mason jar full of fireflies", "Antique globe on a velvet table",
    "Jellyfish drifting past a crescent moon", "Cottage chimney puffing heart-shaped smoke",
    "Tangled headphones shaped like a treble clef", "Basket of fresh figs and honeycomb",
    "Feather quill beside a wax-sealed envelope", "Old-fashioned rotary telephone",
    "Stained-glass rose window", "Snail carrying a tiny library on its shell",
  ],
  Writing: [
    "Unopened letter postmarked thirty years ago", "Train pass to a station that no longer exists",
    "Silver locket with the photo scratched out", "Hotel room key with no room number",
    "Map where one island has been erased", "Pocket watch stopped at 3:14 AM",
    "Voicemail recording from a stranger", "Library book with urgent margin notes",
    "Brass ring that grows warm near lies", "Torn concert stub from a canceled show",
    "Locked music box missing its crank", "Polaroid showing an extra shadow",
    "Handwritten recipe missing the final ingredient", "Suitcase left on an empty ferry",
    "Diary whose last page is dated tomorrow", "Compass pointing toward the nearest secret",
    "Postcard written in a code you half-remember", "Keycard that opens a hidden elevator floor",
    "Glass marble containing a tiny swirling galaxy", "Vintage cassette tape labeled 'Do Not Play'",
    "Silver coin that always lands on its edge", "Faded theater playbill with one name circled",
    "Telescope aimed at a lit apartment window", "Envelope stuffed with foreign bus tickets",
    "Broken umbrella left on a sunny afternoon", "Chipped porcelain mask from a masquerade",
    "Notebook listing five impossible promises", "Brass bell that makes no sound",
    "Gold cufflink dropped outside a locked vault", "Receipt for something nobody remembers buying",
    "Mirror that reflects the room five minutes ago", "Pressed flower inside a court summons",
    "Passport stamped by a fictional country", "Lantern that only burns in total silence",
    "Message in a bottle found in a desert", "Single white chess knight on a park bench",
    "Antique binoculars with cracked lenses", "Velvet pouch of mismatched house keys",
    "Shattered hourglass with frozen sand", "Typewritten confession left on a train seat",
    "Ticket to a midnight auction", "Dog-eared atlas with red pins across the sea",
    "Silver whistle that only dogs and ghosts hear", "Wax-sealed contract signed in green ink",
    "Empty picture frame hung crookedly", "Tarnished trophy for an unknown competition",
    "Folded paper star with a phone number inside", "Chalk outline of a door on a brick wall",
    "Old radio broadcasting weather from 1974", "Pair of muddy boots outside a spotless house",
  ],
  Party: [
    "Karaoke microphone", "Giant Jenga tower", "Pinata shaped like a llama",
    "Glow-stick necklace bundle", "Confetti cannon", "Spinning prize wheel",
    "Polaroid instant camera", "Mystery grab bag", "Neon sunglasses pack",
    "Cardboard photo booth frame", "Air horn", "Deck of trivia cards",
    "Inflatable beach ball", "Bucket of sidewalk chalk", "Plastic trophy cup",
    "Paper crown set", "Board game hourglass", "Temporary tattoo sheet",
    "Disco projector bulb", "Giant foam dice", "Silly string can",
    "Limbo pole", "Kazoo party pack", "Sparkler fountain",
    "Bingo cage", "Buzzer button", "Inflatable air guitar",
    "Blindfold scarf", "Whiteboard and dry-erase marker", "Cup stacking pyramid",
    "Party horn blower", "Velvet VIP rope", "Neon body paint tube",
    "Balloon animal pump", "Scratch-off dare card", "Bubble machine",
    "Foam sword duel pair", "Feather boa", "Oversized bow tie",
    "LED coaster set", "Fortune cookie bowl", "Trivia bell",
    "Hula hoop", "Ping-pong cup set", "Sticker sheet roll",
    "Spinning top", "Paper airplane kit", "Mini basketball hoop",
    "Scented marker pack", "Glow-in-the-dark frisbee",
  ],
};

const TWISTS_BY_CATEGORY: Record<ThingCategory, readonly string[]> = {
  "Everyday Objects": [
    "Explain how you would use it to survive on a desert island.",
    "Pitch it as a $500 luxury gadget in 15 seconds.",
    "Describe it without using its name or main verb.",
    "Imagine it is twice as heavy and made of solid glass.",
    "Pair it with the next item to invent a brand-new household tool.",
    "Give it a secret compartment and decide what is hidden inside.",
  ],
  Weird: [
    "You must defend owning it during airport security screening.",
    "Turn it into the centerpiece of a serious museum exhibit.",
    "Give it an overly dramatic infomercial slogan.",
    "Make it the magical artifact in an epic fantasy quest.",
    "Explain why it is banned in three neighboring towns.",
    "Convince a friend to trade their car for it.",
  ],
  Drawing: [
    "Draw it with only two colors plus white.",
    "Render it in dramatic rim lighting at golden hour.",
    "Sketch it in 90 seconds without lifting your pen.",
    "Reimagine it as a cozy miniature diorama.",
    "Draw it from a worm's-eye perspective looking straight up.",
    "Add an unexpected tiny creature interacting with it.",
  ],
  Writing: [
    "Open a 100-word scene with your protagonist finding it.",
    "Two strangers argue over who it truly belongs to.",
    "It must disappear before sunrise—explain why.",
    "Reveal a character's biggest secret through how they hold it.",
    "Write a one-paragraph mystery where this is the only clue.",
    "Someone paid a fortune to keep it hidden—until today.",
  ],
  Party: [
    "Act it out in 20 seconds of silent charades.",
    "Give everyone 30 seconds to name the funniest use for it.",
    "Use it as the secret word in a round of Taboo or Password.",
    "Draw it on a napkin with your non-dominant hand.",
    "Make it the grand prize of a 1-minute mini challenge.",
    "Build a two-sentence improv skit around it with the person to your left.",
  ],
};

function pick<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function getRandomThingComboCount(): number {
  let total = 0;
  for (const cat of THING_CATEGORIES) {
    total += THINGS_BY_CATEGORY[cat].length * TWISTS_BY_CATEGORY[cat].length;
  }
  return total;
}

export function getRandomThingTotalItems(): number {
  return THING_CATEGORIES.reduce((sum, cat) => sum + THINGS_BY_CATEGORY[cat].length, 0);
}

export function generateRandomThingBatch(
  filters: RandomThingFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: RandomThingResult[]; nextUsed: string[] } {
  const catPool: readonly ThingCategory[] =
    filters.category === "all" ? THING_CATEGORIES : [filters.category];

  const usedSet = new Set(noRepeat ? usedKeys : []);
  const drawn: RandomThingResult[] = [];
  const nextUsed = [...usedKeys];

  let attempts = 0;
  const maxAttempts = Math.max(count * 35, 160);

  while (drawn.length < count && attempts < maxAttempts) {
    attempts++;
    const category = pick(catPool, rng);
    const thing = pick(THINGS_BY_CATEGORY[category], rng);
    const key = thing.toLowerCase();

    if (noRepeat && usedSet.has(key)) continue;

    const twist = pick(TWISTS_BY_CATEGORY[category], rng);
    const fullText = filters.includeTwist ? `${thing} — ${twist}` : thing;

    usedSet.add(key);
    nextUsed.push(key);
    drawn.push({
      id: `${key.replace(/[^a-z0-9]+/g, "-")}-${drawn.length}`,
      thing,
      category,
      twist,
      fullText,
    });
  }

  while (drawn.length < count) {
    const category = pick(catPool, rng);
    const thing = pick(THINGS_BY_CATEGORY[category], rng);
    const twist = pick(TWISTS_BY_CATEGORY[category], rng);
    drawn.push({
      id: `fallback-${drawn.length}-${Math.floor(rng() * 10000)}`,
      thing,
      category,
      twist,
      fullText: filters.includeTwist ? `${thing} — ${twist}` : thing,
    });
  }

  return { drawn, nextUsed };
}

export function formatRandomThingCopyText(
  items: readonly RandomThingResult[],
  includeTwist: boolean,
): string {
  return items
    .map((item) => (includeTwist ? `${item.thing} — ${item.twist}` : item.thing))
    .join("\n");
}

export const INITIAL_RANDOM_THINGS: readonly RandomThingResult[] = [
  {
    id: "ceramic-coffee-mug-0",
    thing: "Ceramic coffee mug",
    category: "Everyday Objects",
    twist: TWISTS_BY_CATEGORY["Everyday Objects"][0],
    fullText: `Ceramic coffee mug — ${TWISTS_BY_CATEGORY["Everyday Objects"][0]}`,
  },
  {
    id: "disco-ball-helmet-1",
    thing: "Disco ball helmet",
    category: "Weird",
    twist: TWISTS_BY_CATEGORY.Weird[0],
    fullText: `Disco ball helmet — ${TWISTS_BY_CATEGORY.Weird[0]}`,
  },
  {
    id: "antique-typewriter-sprouting-wildflowers-2",
    thing: "Antique typewriter sprouting wildflowers",
    category: "Drawing",
    twist: TWISTS_BY_CATEGORY.Drawing[1],
    fullText: `Antique typewriter sprouting wildflowers — ${TWISTS_BY_CATEGORY.Drawing[1]}`,
  },
  {
    id: "train-pass-to-a-station-that-no-longer-exists-3",
    thing: "Train pass to a station that no longer exists",
    category: "Writing",
    twist: TWISTS_BY_CATEGORY.Writing[0],
    fullText: `Train pass to a station that no longer exists — ${TWISTS_BY_CATEGORY.Writing[0]}`,
  },
  {
    id: "confetti-cannon-4",
    thing: "Confetti cannon",
    category: "Party",
    twist: TWISTS_BY_CATEGORY.Party[0],
    fullText: `Confetti cannon — ${TWISTS_BY_CATEGORY.Party[0]}`,
  },
  {
    id: "cat-curled-inside-a-ceramic-ramen-bowl-5",
    thing: "Cat curled inside a ceramic ramen bowl",
    category: "Drawing",
    twist: TWISTS_BY_CATEGORY.Drawing[3],
    fullText: `Cat curled inside a ceramic ramen bowl — ${TWISTS_BY_CATEGORY.Drawing[3]}`,
  },
];
