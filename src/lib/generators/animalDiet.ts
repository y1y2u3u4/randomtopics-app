import type { Animal } from "./animals";

export type AnimalDiet = "herbivore" | "carnivore" | "omnivore";

export interface AnimalDietBadge {
  diet: AnimalDiet;
  emoji: string;
  label: string;
  color: string;
}

const HERBIVORE_RE =
  /\b(cow|cattle|bull|ox|bison|buffalo|yak|deer|elk|moose|reindeer|caribou|antelope|gazelle|impala|gnu|wildebeest|oryx|kudu|okapi|giraffe|zebra|horse|pony|donkey|mule|tapir|rhino|rhinoceros|hippo|hippopotamus|elephant|camel|llama|alpaca|vicuna|guanaco|sheep|ram|lamb|goat|ibex|chamois|koala|kangaroo|wallaby|wombat|sloth|manatee|dugong|capybara|guinea|chinchilla|beaver|porcupine|rabbit|hare|pika|tortoise|iguana|panda|gorilla|orangutan|lemur|howler|butterfl|moth|bee|bumblebee|caterpillar|grasshopper|locust|cricket|cicada|aphid|beetle|termite|snail|slug|parrot|macaw|cockatoo|parakeet|budgie|hummingbird|dove|pigeon|swan|goose|duck|flamingo|toucan|koel|finch|canary|goldfinch|lovebird|lorikeet|ostrich|emu|cassowary|kiwi|alpaca|marmot|groundhog|prairie dog|squirrel|chipmunk|hamster|gerbil|mouse|vole|lemming|deer|stag|fawn|roe|chital|sambar|saiga|dik-dik|springbok|gerenuk|bongo|eland|nyala|gemsbok|hartebeest|waterbuck|kob|topi|przewalski|quokka|pademelon|tree-kangaroo|cuscus|duiker|chevrotain|muntjac|musk|saola|takin|muskox|gaur|banteng|anoa|babirusa|warthog|peccary|hyrax|dugong|sea cow|urchin|parrotfish|tang|surgeonfish|pleco|carp)\b/i;

const CARNIVORE_RE =
  /\b(lion|tiger|leopard|jaguar|cheetah|puma|cougar|panther|lynx|bobcat|caracal|serval|ocelot|margay|cat|wildcat|wolf|coyote|jackal|dingo|hyena|fox|dhole|weasel|stoat|ferret|mink|marten|fisher|wolverine|otter|mongoose|meerkat|fossa|civet|genet|seal|sea lion|walrus|orca|killer whale|dolphin|porpoise|sperm whale|beluga|narwhal|whale|shark|ray|stingray|manta|barracuda|piranha|pike|tuna|marlin|swordfish|sailfish|moray|eel|anglerfish|lionfish|scorpionfish|stonefish|grouper|snapper|salmon|trout|cod|halibut|octopus|squid|cuttlefish|nautilus|jellyfish|anemone|starfish|sea star|eagle|hawk|falcon|kestrel|osprey|kite|harrier|vulture|condor|owl|pelican|heron|egret|stork|kingfisher|albatross|puffin|penguin|gannet|cormorant|frigatebird|booby|gull|tern|skua|shrike|roadrunner|secretarybird|kookaburra|snake|python|boa|cobra|viper|mamba|rattlesnake|anaconda|adder|taipan|krait|asp|crocodile|alligator|caiman|gharial|komodo|monitor|gecko|chameleon|anole|skink|basilisk|gila|frog|toad|salamander|newt|axolotl|caecilian|spider|tarantula|scorpion|mantis|dragonfly|damselfly|centipede|wasp|hornet|assassin|ladybug|ladybird|lacewing|firefly|antlion|polar bear|tasmanian devil|quoll|numbat|anteater|aardvark|pangolin|echidna|platypus|shrew|mole|bat|vampire|tarsier|loris)\b/i;

const OMNIVORE_OVERRIDES = new Set([
  "brown-bear",
  "black-bear",
  "grizzly-bear",
  "sun-bear",
  "sloth-bear",
  "spectacled-bear",
  "raccoon",
  "badger",
  "honey-badger",
  "skunk",
  "opossum",
  "hedgehog",
  "pig",
  "wild-boar",
  "boar",
  "warthog",
  "chimpanzee",
  "bonobo",
  "baboon",
  "mandrill",
  "macaque",
  "capuchin",
  "marmoset",
  "tamarin",
  "rat",
  "crow",
  "raven",
  "magpie",
  "jay",
  "blue-jay",
  "starling",
  "sparrow",
  "robin",
  "chicken",
  "rooster",
  "turkey",
  "peacock",
  "peafowl",
  "pheasant",
  "quail",
  "crane",
  "sea-turtle",
  "turtle",
  "box-turtle",
  "terrapin",
  "crab",
  "hermit-crab",
  "lobster",
  "shrimp",
  "prawn",
  "crayfish",
  "ant",
  "cockroach",
  "earwig",
  "goldfish",
  "koi",
  "clownfish",
  "catfish",
  "guppy",
  "betta",
  "red-panda",
  "coatimundi",
  "coati",
  "kinkajou",
  "binturong",
  "fox",
  "red-fox",
  "arctic-fox",
  "fennec-fox",
  "coyote",
  "jackal",
  "dog",
  "ostrich",
  "emu",
  "cassowary",
]);

const BADGE_MAP: Record<AnimalDiet, AnimalDietBadge> = {
  herbivore: { diet: "herbivore", emoji: "🌿", label: "Herbivore", color: "#34d399" },
  carnivore: { diet: "carnivore", emoji: "🥩", label: "Carnivore", color: "#fb7185" },
  omnivore: { diet: "omnivore", emoji: "🍽️", label: "Omnivore", color: "#fbbf24" },
};

export function inferAnimalDiet(animal: Pick<Animal, "id" | "en" | "class" | "fact">): AnimalDietBadge {
  if (OMNIVORE_OVERRIDES.has(animal.id)) return BADGE_MAP.omnivore;
  const hay = `${animal.en} ${animal.id.replace(/-/g, " ")}`;
  if (HERBIVORE_RE.test(hay)) return BADGE_MAP.herbivore;
  if (CARNIVORE_RE.test(hay)) return BADGE_MAP.carnivore;
  const factText = animal.fact.en.toLowerCase();
  if (/\b(leaves|grass|plants|nectar|bamboo|algae|fruit|seeds|herbivor|graze)\b/.test(factText) && !/\b(hunt|prey|meat|fish|insects)\b/.test(factText)) {
    return BADGE_MAP.herbivore;
  }
  if (/\b(hunt|prey|venom|fangs|predator|carnivor|ambush|swallow.*whole)\b/.test(factText)) {
    return BADGE_MAP.carnivore;
  }
  if (animal.class === "amphibian" || animal.class === "reptile") return BADGE_MAP.carnivore;
  return BADGE_MAP.omnivore;
}

export const HABITAT_BADGE_MAP: Record<string, { emoji: string; label: string }> = {
  ocean: { emoji: "🌊", label: "Ocean" },
  farm: { emoji: "🚜", label: "Farm" },
  pet: { emoji: "🏠", label: "Pets" },
  jungle: { emoji: "🌴", label: "Jungle" },
  savanna: { emoji: "🦁", label: "Savanna" },
  forest: { emoji: "🌲", label: "Forest" },
  desert: { emoji: "🏜️", label: "Desert" },
  polar: { emoji: "❄️", label: "Polar" },
  freshwater: { emoji: "🏞️", label: "Freshwater" },
  mountain: { emoji: "⛰️", label: "Mountain" },
  grassland: { emoji: "🌾", label: "Grassland" },
  wetland: { emoji: "🪷", label: "Wetland" },
};
