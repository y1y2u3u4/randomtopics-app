export const BIRD_CATEGORIES = [
  "Songbirds",
  "Raptors",
  "Waterbirds",
  "Tropical",
  "Owls & Night Birds",
  "Flightless & Ground",
] as const;

export type BirdCategory = (typeof BIRD_CATEGORIES)[number];

export const BIRD_HABITATS = [
  "Woodland & Forest",
  "Rainforest",
  "Wetlands & Coast",
  "Grassland & Savanna",
  "Mountains & Cliffs",
  "Desert & Arid",
  "Polar & Tundra",
] as const;

export type BirdHabitat = (typeof BIRD_HABITATS)[number];

export type BirdSize = "Tiny" | "Small" | "Medium" | "Large";

export type BirdSpecies = {
  id: string;
  name: string;
  scientificName: string;
  category: BirdCategory;
  habitat: BirdHabitat;
  size: BirdSize;
  plumage: string;
  wingspan: string;
  funFact: string;
};

export type BirdFilters = {
  category: BirdCategory | "all";
  habitat: BirdHabitat | "all";
};

function bird(
  id: string,
  name: string,
  scientificName: string,
  category: BirdCategory,
  habitat: BirdHabitat,
  size: BirdSize,
  plumage: string,
  wingspan: string,
  funFact: string,
): BirdSpecies {
  return { id, name, scientificName, category, habitat, size, plumage, wingspan, funFact };
}

export const BIRD_SPECIES: readonly BirdSpecies[] = [
  // Songbirds (20)
  bird("sb-01", "Northern Cardinal", "Cardinalis cardinalis", "Songbirds", "Woodland & Forest", "Small", "Vivid crimson male with black face mask; tawny-brown female with red crest", "25–31 cm", "Both males and females sing year-round, and mated pairs duet to coordinate nest feeding."),
  bird("sb-02", "European Robin", "Erithacus rubecula", "Songbirds", "Woodland & Forest", "Small", "Bright orange-red breast and face edged in cool blue-gray over olive-brown wings", "20–22 cm", "Uses a quantum compass in its eyes to sense Earth's magnetic field during migration."),
  bird("sb-03", "Superb Fairywren", "Malurus cyaneus", "Songbirds", "Woodland & Forest", "Tiny", "Iridescent cobalt-blue crown and cheeks over velvety black during breeding season", "14–16 cm", "Males pluck yellow flower petals and present them to females as courtship gifts."),
  bird("sb-04", "Eastern Bluebird", "Sialia sialis", "Songbirds", "Grassland & Savanna", "Small", "Royal blue upperparts with a warm terracotta breast and clean white belly", "25–32 cm", "Can spot a single caterpillar moving in the grass from more than 20 meters away."),
  bird("sb-05", "Cedar Waxwing", "Bombycilla cedrorum", "Songbirds", "Woodland & Forest", "Small", "Silky fawn-brown plumage, sleek crest, black mask, and red wax-like wingtips", "22–30 cm", "Flocks pass berries beak-to-beak down a branch until one bird eats the treat."),
  bird("sb-06", "Barn Swallow", "Hirundo rustica", "Songbirds", "Grassland & Savanna", "Small", "Glossy steel-blue back, chestnut throat, and deeply forked streamer tail", "32–34 cm", "Drinks water and catches insects on the fly, skimming ponds without landing."),
  bird("sb-07", "American Goldfinch", "Spinus tristis", "Songbirds", "Grassland & Savanna", "Tiny", "Electric lemon-yellow summer plumage with a jet-black cap and white-striped wings", "19–22 cm", "Waits until midsummer to nest so thistledown and seeds peak for its chicks."),
  bird("sb-08", "Lilac-breasted Roller", "Coracias caudatus", "Songbirds", "Grassland & Savanna", "Medium", "Pastel lilac throat, turquoise belly, chestnut mantle, and cobalt flight feathers", "50–58 cm", "Named for its acrobatic rolling dives during territorial courtship displays."),
  bird("sb-09", "Common Nightingale", "Luscinia megarhynchos", "Songbirds", "Woodland & Forest", "Small", "Unassuming warm brown upperparts with a pale buff belly and rufous tail", "23–26 cm", "Produces more than 1,000 distinct melodic phrases, singing loudest after dark."),
  bird("sb-10", "Western Meadowlark", "Sturnella neglecta", "Songbirds", "Grassland & Savanna", "Medium", "Sunny yellow breast banded by a crisp black V and camouflaged streaky back", "37–41 cm", "Its flute-like song can travel across half a mile of open prairie at dawn."),
  bird("sb-11", "Gouldian Finch", "Chloebia gouldiae", "Songbirds", "Grassland & Savanna", "Tiny", "Patchwork of emerald green, violet breast, gold belly, and red or black head", "14–16 cm", "Chicks sport glowing luminous beads near their beaks to guide parents in dark nests."),
  bird("sb-12", "Black-capped Chickadee", "Poecile atricapillus", "Songbirds", "Woodland & Forest", "Tiny", "Crisp black cap and bib, white cheeks, slate-gray wings, and warm buff flanks", "16–21 cm", "Shrinks and regrows its hippocampus each autumn to remember thousands of hidden seeds."),
  bird("sb-13", "Painted Bunting", "Passerina ciris", "Songbirds", "Woodland & Forest", "Tiny", "Cobalt head, neon-green back, and scarlet chest painted like a stained-glass window", "21–23 cm", "Its French nickname 'nonpareil' translates literally to 'without equal.'"),
  bird("sb-14", "Eurasian Magpie", "Pica pica", "Songbirds", "Woodland & Forest", "Medium", "High-contrast black and white plumage flashing iridescent violet-green tail sheen", "52–62 cm", "One of the few non-mammals to pass the mirror test for visual self-recognition."),
  bird("sb-15", "Alpine Chough", "Pyrrhocorax graculus", "Songbirds", "Mountains & Cliffs", "Medium", "Sleek glossy black feathers paired with a bright yellow bill and coral-red legs", "75–85 cm", "Nested at 6,500 meters on Mount Everest, the highest confirmed bird nest ever recorded."),
  bird("sb-16", "Cactus Wren", "Campylorhynchus brunneicapillus", "Songbirds", "Desert & Arid", "Small", "Spotted brown-and-cream body with bold white eyebrow stripes and barred tail", "28–30 cm", "Builds football-shaped nests directly inside prickly cholla cacti for predator defense."),
  bird("sb-17", "Snow Bunting", "Plectrophenax nivalis", "Songbirds", "Polar & Tundra", "Small", "Clean snow-white body contrasted with jet-black wingtips and mantle in summer", "32–38 cm", "Known as the 'snowflake' because flocks swirl down out of Arctic squalls."),
  bird("sb-18", "Bowerbird (Satin)", "Ptilonorhynchus violaceus", "Songbirds", "Rainforest", "Medium", "Glossy blue-black satin plumage paired with strikingly bright violet-blue eyes", "40–44 cm", "Males weave twig avenues and decorate them meticulously with blue bottle caps and berries."),
  bird("sb-19", "Northern Mockingbird", "Mimus polyglottos", "Songbirds", "Desert & Arid", "Small", "Slender slate-gray body with pale underparts and vivid white wing flashes in flight", "31–35 cm", "Can learn over 200 different songs, including car alarms, frogs, and squeaky gates."),
  bird("sb-20", "Red-winged Blackbird", "Agelaius phoeniceus", "Songbirds", "Wetlands & Coast", "Small", "Jet-black male carrying fiery scarlet-and-gold shoulder epaulets", "31–40 cm", "Flares its red shoulder patches like neon billboards to warn rivals away from reeds."),

  // Raptors (20)
  bird("rp-01", "Peregrine Falcon", "Falco peregrinus", "Raptors", "Mountains & Cliffs", "Medium", "Slate-blue back, black mustache helmet, and finely barred cream underparts", "100–115 cm", "Fastest animal on Earth, reaching hunting stoop speeds over 320 km/h (200 mph)."),
  bird("rp-02", "Bald Eagle", "Haliaeetus leucocephalus", "Raptors", "Wetlands & Coast", "Large", "Snow-white head and tail contrasting against dark chocolate wings and golden beak", "180–230 cm", "Builds the largest tree nests of any North American bird, sometimes exceeding a ton."),
  bird("rp-03", "Harpy Eagle", "Harpia harpyja", "Raptors", "Rainforest", "Large", "Slate-black chest, silver facial disc with double crest feathers, and barred legs", "176–224 cm", "Its curved rear talons can match the length of a grizzly bear's claws."),
  bird("rp-04", "Golden Eagle", "Aquila chrysaetos", "Raptors", "Mountains & Cliffs", "Large", "Deep umber body crowned with shimmering amber-gold feathers across the nape", "185–220 cm", "Hunts across vast mountain territories spanning up to 200 square kilometers."),
  bird("rp-05", "Secretarybird", "Sagittarius serpentarius", "Raptors", "Grassland & Savanna", "Large", "Ash-gray body, black quill-like head crest, orange face mask, and stilt-long legs", "190–215 cm", "Stomps venomous snakes with forces five times its own body weight in milliseconds."),
  bird("rp-06", "Osprey", "Pandion haliaetus", "Raptors", "Wetlands & Coast", "Large", "Dark brown upperparts, bright white belly, and sharp dark bandit stripe through the eye", "150–180 cm", "Rotates caught fish head-first in its reversible toes to cut aerodynamic drag."),
  bird("rp-07", "American Kestrel", "Falco sparverius", "Raptors", "Grassland & Savanna", "Small", "Rufous back, slate-blue wings, dual vertical face stripes, and delicate dark spotting", "51–61 cm", "Can see ultraviolet light, spotting glowing rodent urine trails across open fields."),
  bird("rp-08", "Andean Condor", "Vultur gryphus", "Raptors", "Mountains & Cliffs", "Large", "Velvety black body ringed by a crisp fluffy white neck ruff and broad white wing panels", "270–320 cm", "Glides for up to five hours without flapping once by riding high mountain thermals."),
  bird("rp-09", "Red-tailed Hawk", "Buteo jamaicensis", "Raptors", "Woodland & Forest", "Large", "Rich brown back, pale speckled belly band, and signature brick-red fan tail", "110–145 cm", "Its piercing scream is Hollywood's go-to dubbed sound effect for bald eagles."),
  bird("rp-10", "Gyrfalcon", "Falco rusticolus", "Raptors", "Polar & Tundra", "Large", "Ranges from snowy arctic white with sparse speckles to dusky charcoal gray", "110–135 cm", "Largest falcon species in the world, thriving year-round across frozen tundra cliffs."),
  bird("rp-11", "Harris's Hawk", "Parabuteo unicinctus", "Raptors", "Desert & Arid", "Medium", "Deep espresso body brightened by chestnut shoulders, thighs, and white-tipped tail", "100–120 cm", "Hunts cooperatively in family packs, even stacking on one another to flush prey."),
  bird("rp-12", "Lammergeier (Bearded Vulture)", "Gypaetus barbatus", "Raptors", "Mountains & Cliffs", "Large", "Rust-orange breast stained deliberately with iron-rich mud, charcoal wings, and black beard", "235–280 cm", "Drops large bones from high cliffs onto rocks to shatter them and eat the marrow."),
  bird("rp-13", "Northern Goshawk", "Accipiter gentilis", "Raptors", "Woodland & Forest", "Large", "Blue-gray upperparts, finely penciled silver chest, and fierce bold white eyebrow", "98–127 cm", "Weaves through dense forest trunks at top speed like a feathered fighter jet."),
  bird("rp-14", "King Vulture", "Sarcoramphus papa", "Raptors", "Rainforest", "Large", "Cream-white torso, black flight feathers, and kaleidoscope orange-yellow-purple head", "120–170 cm", "Uses its powerful hooked beak to open tough carcasses for smaller forest vultures."),
  bird("rp-15", "Martial Eagle", "Polemaetus bellicosus", "Raptors", "Grassland & Savanna", "Large", "Dark slate hood and chest giving way to a snowy white belly flecked with dark spots", "188–260 cm", "Can spot prey from over 6 kilometers away across sun-drenched African savannas."),
  bird("rp-16", "Steller's Sea Eagle", "Haliaeetus pelagicus", "Raptors", "Wetlands & Coast", "Large", "Coal-black plumage offset by crisp white shoulders, tail, and oversized golden bill", "195–245 cm", "Heaviest eagle on Earth, weighing up to 9 kg (20 lb) during coastal salmon runs."),
  bird("rp-17", "Swallow-tailed Kite", "Elanoides forficatus", "Raptors", "Wetlands & Coast", "Large", "Clean white head and underbody paired with glossy ink-black forked tail and wings", "115–135 cm", "Eats flying insects, snakes, and lizards directly on the wing without stopping."),
  bird("rp-18", "Bateleur", "Terathopius ecaudatus", "Raptors", "Grassland & Savanna", "Large", "Jet-black torso, chestnut back, scarlet face and legs, and ultra-short wedge tail", "168–190 cm", "Its name means 'tightrope walker' because it tilts wing-to-wing as it glides low."),
  bird("rp-19", "Prairie Falcon", "Falco mexicanus", "Raptors", "Desert & Arid", "Medium", "Sandy brown upperparts, pale streaked belly, and dark armpit patches visible in flight", "90–113 cm", "Nests directly in shadowed cliff crevices carved out of dry canyon walls."),
  bird("rp-20", "Philippine Eagle", "Pithecophaga jefferyi", "Raptors", "Rainforest", "Large", "Shaggy lion-like cream crest feathers framing pale blue-gray eyes and massive bill", "184–220 cm", "Critically endangered forest monarch that mates for life and raises one chick every two years."),

  // Waterbirds (20)
  bird("wb-01", "Atlantic Puffin", "Fratercula arctica", "Waterbirds", "Polar & Tundra", "Small", "Crisp black-and-white tuxedo plumage with a tri-colored orange, yellow, and blue beak", "47–63 cm", "Holds up to 60 slippery sand eels crosswise in its spiky-tongued bill at once."),
  bird("wb-02", "Greater Flamingo", "Phoenicopterus roseus", "Waterbirds", "Wetlands & Coast", "Large", "Blush-pink body with scarlet wing coverts, black primary tips, and curved two-tone bill", "140–170 cm", "Gets its pink glow from carotenoid pigments in the algae and brine shrimp it filters."),
  bird("wb-03", "Mandarin Duck", "Aix galericulata", "Waterbirds", "Wetlands & Coast", "Medium", "Ornate copper cheek sails, emerald-violet crest, orange wing fans, and crisp striping", "68–74 cm", "Long celebrated across East Asia as an enduring symbol of partnership and fidelity."),
  bird("wb-04", "Wandering Albatross", "Diomedea exulans", "Waterbirds", "Polar & Tundra", "Large", "Porcelain-white body and head with slender ink-black wing edges and rosy pink bill", "250–350 cm", "Possesses the widest wingspan of any living bird and sleeps while gliding at sea."),
  bird("wb-05", "Great Blue Heron", "Ardea herodias", "Waterbirds", "Wetlands & Coast", "Large", "Slate-blue wings, sweeping black crown plumes, pale neck, and dagger-yellow bill", "167–201 cm", "Freezes like a statue for minutes before striking fish with lightning precision."),
  bird("wb-06", "Common Kingfisher", "Alcedo atthis", "Waterbirds", "Wetlands & Coast", "Small", "Electric cobalt-turquoise back flashing against a vivid burnt-orange chest", "24–26 cm", "Its dazzling blue color comes from light-scattering feather structures, not pigment."),
  bird("wb-07", "Roseate Spoonbill", "Platalea ajaja", "Waterbirds", "Wetlands & Coast", "Large", "Cotton-candy pink plumage, bright carmine shoulders, and flat paddle-shaped bill", "120–130 cm", "Sweeps its sensitive spoon bill side to side through murky shallows to snap up shrimp."),
  bird("wb-08", "Wood Duck", "Aix sponsa", "Waterbirds", "Woodland & Forest", "Medium", "Iridescent green-and-purple helmet crest with crisp white stripes and chestnut breast", "66–73 cm", "Day-old ducklings leap bravely from tree cavities up to 15 meters high onto forest moss."),
  bird("wb-09", "Shoebill", "Balaeniceps rex", "Waterbirds", "Wetlands & Coast", "Large", "Tall matte blue-gray plumage crowned by an oversized wooden-shoe-shaped bill", "230–260 cm", "Stands completely motionless in papyrus swamps, then bows and clatters its giant bill."),
  bird("wb-10", "Blue-footed Booby", "Sula nebouxii", "Waterbirds", "Wetlands & Coast", "Medium", "Chocolate-brown back, snowy chest, and shockingly bright turquoise webbed feet", "150–160 cm", "Males high-step clumsily during courtship to show off how bright blue their feet are."),
  bird("wb-11", "Brown Pelican", "Pelecanus occidentalis", "Waterbirds", "Wetlands & Coast", "Large", "Silvery-brown body, pale golden crown, and expandable slate-gray throat pouch", "200–230 cm", "Plunge-dives from 20 meters up, scooping up to three times more water than its stomach holds."),
  bird("wb-12", "Common Loon", "Gavia immer", "Waterbirds", "Wetlands & Coast", "Medium", "Checkered black-and-white cloak, iridescent emerald collar, and ruby-red eyes", "104–131 cm", "Heavy solid bones help it dive deep underwater, but force a long water runway to take off."),
  bird("wb-13", "American Avocet", "Recurvirostra americana", "Waterbirds", "Wetlands & Coast", "Medium", "Bold black-and-white wings, sleek upturned needle bill, and cinnamon summer head", "68–76 cm", "Moves in synchronized lines sweeping bills side-to-side like underwater scythes."),
  bird("wb-14", "Muted Swan", "Cygnus olor", "Waterbirds", "Wetlands & Coast", "Large", "Pristine snow-white plumage paired with a bright orange bill and black basal knob", "200–240 cm", "Curves its S-shaped neck gracefully and carries cygnets warm among its back feathers."),
  bird("wb-15", "Arctic Tern", "Sterna paradisaea", "Waterbirds", "Polar & Tundra", "Small", "Pearl-gray wings, crisp black cap, forked white tail, and coral-red pointed bill", "76–85 cm", "Flies roughly 70,000 km annually between poles, experiencing two summers every year."),
  bird("wb-16", "Black Skimmer", "Rynchops niger", "Waterbirds", "Wetlands & Coast", "Medium", "Velvety black crown and wings over white belly with a two-tone red-and-black lower bill", "107–127 cm", "Its lower mandible is longer than the upper so it can slice the ocean surface for fish."),
  bird("wb-17", "Inca Tern", "Larosterna inca", "Waterbirds", "Wetlands & Coast", "Medium", "Smoky slate-gray body accented by dramatic curled white handlebar-mustache plumes", "76–82 cm", "Longer white mustache feathers signal healthier, more experienced mates in coastal cliffs."),
  bird("wb-18", "Anhinga", "Anhinga anhinga", "Waterbirds", "Wetlands & Coast", "Large", "Glossy black wings slashed with silver plumes and a long serpentine neck", "108–121 cm", "Swims nearly submerged with only its narrow neck sticking up, earning the name 'snakebird.'"),
  bird("wb-19", "Pied Kingfisher", "Ceryle rudis", "Waterbirds", "Wetlands & Coast", "Small", "High-contrast dappled black-and-white feathers with a sleek tufted crest", "42–48 cm", "The largest bird capable of true sustained hovering directly over choppy water."),
  bird("wb-20", "Red-crowned Crane", "Grus japonensis", "Waterbirds", "Wetlands & Coast", "Large", "Snow-white body, obsidian neck and secondary plumes, and vivid crimson crown patch", "220–250 cm", "Pairs leap and toss sticks together in choreographed winter dances across snowy marshes."),

  // Tropical (20)
  bird("tr-01", "Scarlet Macaw", "Ara macao", "Tropical", "Rainforest", "Large", "Fiery scarlet body transitioning cleanly to canary-yellow and electric cobalt wing bands", "100–120 cm", "Visits riverbank clay licks in loud flocks to neutralize toxins from unripe forest seeds."),
  bird("tr-02", "Resplendent Quetzal", "Pharomachrus mocinno", "Tropical", "Rainforest", "Medium", "Shimmering emerald-gold cape, crimson belly, and twin ribbon-like tail streamers", "64–74 cm", "Its iridescent tail plumes can grow nearly a meter long—twice the length of its body."),
  bird("tr-03", "Toco Toucan", "Ramphastos toco", "Tropical", "Rainforest", "Medium", "Glossy black torso, crisp white throat, and massive bright tangerine-orange bill", "100–115 cm", "Uses its lightweight honeycomb bill as a built-in radiator to dump excess body heat."),
  bird("tr-04", "Victoria Crowned Pigeon", "Goura victoria", "Tropical", "Rainforest", "Large", "Powder-blue velvet plumage topped by a lace-like white-tipped royal fan crest", "100–110 cm", "The largest living pigeon on Earth, booming softly like a distant drum on the forest floor."),
  bird("tr-05", "Wilson's Bird-of-Paradise", "Cicinnurus respublica", "Tropical", "Rainforest", "Small", "Turquoise bare skull cap, crimson cape, emerald breast shield, and curled wire tail", "22–25 cm", "Clears leaves off a sunlit dance stage so females see its glowing blue crown clearly."),
  bird("tr-06", "Hyacinth Macaw", "Anodorhynchus hyacinthinus", "Tropical", "Rainforest", "Large", "Head-to-tail saturated cobalt blue accented by sunny yellow eye rings and jaw skin", "120–140 cm", "Largest flying parrot species, strong enough to crack hard macaw palm nuts with ease."),
  bird("tr-07", "Sun Conure", "Aratinga solstitialis", "Tropical", "Rainforest", "Small", "Blazing gradient of lemon gold, tangerine orange, lime wing tips, and deep blue flight feathers", "42–48 cm", "Social parrots that greet sunrise with synchronized ear-splitting contact calls."),
  bird("tr-08", "Hoatzin", "Opisthocomus hoazin", "Tropical", "Wetlands & Coast", "Medium", "Rusty-brown plumage, spiky mohawk crest, electric blue face, and ruby eyes", "65–72 cm", "Chicks hatch with tiny clawed fingers on their wings to climb back up swamp branches."),
  bird("tr-09", "Rainbow Lorikeet", "Trichoglossus moluccanus", "Tropical", "Rainforest", "Small", "Indigo head, lime-green back, fiery orange chest, and sunlit yellow collar", "40–45 cm", "Sports a brush-tipped tongue built specifically to lap nectar and pollen from blossoms."),
  bird("tr-10", "Violet-backed Starling", "Cinnyricinclus leucogaster", "Tropical", "Grassland & Savanna", "Small", "Dazzling ultraviolet-violet glossy back over a stark snow-white belly in males", "26–30 cm", "Called the amethyst starling because sunlight turns its feathers from purple to royal blue."),
  bird("tr-11", "Green Honeycreeper", "Chlorophanes spiza", "Tropical", "Rainforest", "Tiny", "Saturated turquoise-emerald male with ink-black hood and bright yellow bill", "20–23 cm", "Nips small nectar holes at the base of flowers and shares fruit trees with tanagers."),
  bird("tr-12", "Ruby-throated Hummingbird", "Archilochus colubris", "Tropical", "Woodland & Forest", "Tiny", "Glittering emerald upperparts and a metallic ruby throat patch flashing black in shade", "8–11 cm", "Flaps over 50 times per second and crosses the entire Gulf of Mexico nonstop."),
  bird("tr-13", "Keel-billed Toucan", "Ramphastos sulfuratus", "Tropical", "Rainforest", "Medium", "Coal-black body, canary-yellow bib, and rainbow green-orange-blue-red beak", "90–105 cm", "Sleeps tucked into a tight feathery ball inside tree hollows to save space with its flock."),
  bird("tr-14", "Cock-of-the-rock (Guianan)", "Rupicola rupicola", "Tropical", "Rainforest", "Medium", "Day-glow tangerine plumage crowned by a half-moon crest hiding the upper bill", "48–54 cm", "Males gather at communal forest leks, bouncing on mossy perches in orange spotlights."),
  bird("tr-15", "Sword-billed Hummingbird", "Ensifera ensifera", "Tropical", "Mountains & Cliffs", "Small", "Metallic bronze-green body carrying a straight black needle bill longer than its torso", "15–17 cm", "The only bird whose beak is longer than its body—it preens its feathers using its feet."),
  bird("tr-16", "Turquoise-browed Motmot", "Eumomota superciliosa", "Tropical", "Rainforest", "Medium", "Olive-and-cinnamon torso, electric blue eyebrow stripes, and racket-tipped tail", "36–40 cm", "Swings its pendulum tail side-to-side to signal alertness whenever predators approach."),
  bird("tr-17", "Red-eyed Vireo (Jungle)", "Vireo olivaceus", "Tropical", "Rainforest", "Tiny", "Smooth olive back, crisp gray cap, dark eye line, and warm pale underparts", "23–25 cm", "One of the most tireless singers in the canopy, logging over 20,000 songs in a single day."),
  bird("tr-18", "Bee Hummingbird", "Mellisuga helenae", "Tropical", "Rainforest", "Tiny", "Iridescent sky-blue back with shimmering magenta-red throat scales on males", "7–8 cm", "The smallest living bird on Earth—lighter than a single U.S. dime coin."),
  bird("tr-19", "Golden Pheasant", "Chrysolophus pictus", "Tropical", "Mountains & Cliffs", "Medium", "Spun-gold crest, striped orange ruff cape, crimson chest, and long spotted tail", "65–75 cm", "Despite neon feathers, it melts seamlessly into bamboo shadows until startled."),
  bird("tr-20", "Blue-and-gold Macaw", "Ara ararauna", "Tropical", "Rainforest", "Large", "Vibrant azure wings and tail balanced by a sunlit saffron chest and black chin strap", "104–114 cm", "Uses its strong lower jaw and nimble tongue like a third hand to peel fruit."),

  // Owls & Night Birds (20)
  bird("ow-01", "Snowy Owl", "Bubo scandiacus", "Owls & Night Birds", "Polar & Tundra", "Large", "Bright arctic-white feathers subtly barred in slate brown with piercing gold eyes", "125–150 cm", "Unlike most owls, it actively hunts in broad daylight during endless Arctic summers."),
  bird("ow-02", "Barn Owl", "Tyto alba", "Owls & Night Birds", "Grassland & Savanna", "Medium", "Ivory heart-shaped facial disc, speckled golden-buff mantle, and ghost-white belly", "80–95 cm", "Can locate and strike a mouse hidden under snow using sound alone with 1° accuracy."),
  bird("ow-03", "Great Horned Owl", "Bubo virginianus", "Owls & Night Birds", "Woodland & Forest", "Large", "Mottled bark-brown plumage, crisp white throat patch, and prominent ear tufts", "101–145 cm", "One of the few predators willing to hunt skunks because it has virtually no sense of smell."),
  bird("ow-04", "Burrowing Owl", "Athene cunicularia", "Owls & Night Birds", "Desert & Arid", "Small", "Sandy-brown speckled feathers, bright white eyebrow bars, and long stilt legs", "50–61 cm", "Lives underground in prairie dog tunnels and mimics a rattlesnake hiss to scare intruders."),
  bird("ow-05", "Spectacled Owl", "Pulsatrix perspicillata", "Owls & Night Birds", "Rainforest", "Medium", "Rich espresso head ringed by bright white 'glasses' above a warm ochre chest", "76–91 cm", "Chicks hatch snowy white with dark brown masks—the exact inverse of adult colors."),
  bird("ow-06", "Elf Owl", "Micrathene whitneyi", "Owls & Night Birds", "Desert & Arid", "Tiny", "Soft gray-brown mottled feathers, bright white eyebrows, and tiny rounded wings", "27–33 cm", "Smallest owl in the world, nesting snugly inside abandoned woodpecker holes in saguaro cacti."),
  bird("ow-07", "Great Grey Owl", "Strix nebulosa", "Owls & Night Birds", "Woodland & Forest", "Large", "Swirling silver-gray concentric facial rings, soft white bow-tie collar, and thick down", "134–152 cm", "Its huge dish-shaped face funnels sound so sharply it hears voles beneath 60 cm of snow."),
  bird("ow-08", "Tawny Frogmouth", "Podargus strigoides", "Owls & Night Birds", "Woodland & Forest", "Medium", "Cryptic bark-gray and silver-streaked plumage paired with a wide flat frog-like bill", "82–100 cm", "Not an owl at all—it freezes head-up with shut eyes to impersonate a broken dead branch."),
  bird("ow-09", "Common Potoo", "Nyctibius griseus", "Owls & Night Birds", "Rainforest", "Medium", "Mottled lichen-gray feathers and enormous amber eyes hidden behind notched eyelids", "70–80 cm", "Peeks out through tiny 'magic eye' slits in its closed lids so it can spot danger while disguised."),
  bird("ow-10", "Northern Saw-whet Owl", "Aegolius acadicus", "Owls & Night Birds", "Woodland & Forest", "Small", "Chocolate-brown back, cinnamon-striped chest, oversized round head, and gold eyes", "42–48 cm", "Named after its repetitive high-pitched call that sounds like a saw being sharpened."),
  bird("ow-11", "Eurasian Eagle-Owl", "Bubo bubo", "Owls & Night Birds", "Mountains & Cliffs", "Large", "Warm tawny feathers streaked with soot-black and glowing tangerine-orange irises", "138–180 cm", "Comb-like leading wing edges shred air turbulence so it glides in near-total silence."),
  bird("ow-12", "Oilbird", "Steatornis caripensis", "Owls & Night Birds", "Mountains & Cliffs", "Medium", "Reddish-brown plumage peppered with crisp white spots and stiff whisker bristles", "90–100 cm", "The only nocturnal fruit-eating flying bird—it echolocates with clicks inside pitch-black caves."),
  bird("ow-13", "Eastern Whip-poor-will", "Antrostomus vociferus", "Owls & Night Birds", "Woodland & Forest", "Small", "Leaf-litter camouflage of grays, russets, and black bars with wide bristled mouth", "45–48 cm", "Its looping nocturnal call can repeat over 1,000 times in a row on moonlit summer nights."),
  bird("ow-14", "Long-eared Owl", "Asio otus", "Owls & Night Birds", "Woodland & Forest", "Medium", "Slender bark-brown body, vivid orange facial disc, and tall upright feather tufts", "86–100 cm", "Compresses its feathers tight to look like a thin vertical twig whenever spotted."),
  bird("ow-15", "Short-eared Owl", "Asio flammeus", "Owls & Night Birds", "Grassland & Savanna", "Medium", "Warm buff-and-chocolate streaking with kohl-rimmed bright yellow eyes", "85–103 cm", "Often floats low over open meadows and marshes like a moth at dusk and dawn."),
  bird("ow-16", "Blakiston's Fish Owl", "Bubo blakistoni", "Owls & Night Birds", "Wetlands & Coast", "Large", "Shaggy pale-brown cloak, horizontal scruffy ear tufts, and broad heavy legs", "178–190 cm", "The heaviest and largest owl species on Earth, wading into icy streams for salmon."),
  bird("ow-17", "Malay Fish Owl", "Ketupa ketupu", "Owls & Night Birds", "Rainforest", "Medium", "Cinnamon-ochre breast with dark shafts, spiky tufts, and bare scaly gripping toes", "95–110 cm", "Lacks soft leg feathers so it can plunge its feet straight into jungle rivers cleanly."),
  bird("ow-18", "Barred Owl", "Strix varia", "Owls & Night Birds", "Woodland & Forest", "Medium", "Soft cream chest crossed by horizontal neck bars and vertical belly stripes with dark eyes", "96–125 cm", "Famous for asking the woods, 'Who cooks for you? Who cooks for you-all?'"),
  bird("ow-19", "Common Nighthawk", "Chordeiles minor", "Owls & Night Birds", "Desert & Arid", "Small", "Mottled gray-brown plumage accented by a crisp white stripe across each pointed wing", "53–61 cm", "Males dive fast over city rooftops and pull up sharply, creating a booming air roar."),
  bird("ow-20", "Kakapo", "Strigops habroptilus", "Owls & Night Birds", "Woodland & Forest", "Large", "Moss-green mossy feathers stippled with yellow-black and a whiskered owl-like face", "80–90 cm", "World's only flightless nocturnal parrot—it climbs tall trees and parachutes down."),

  // Flightless & Ground (20)
  bird("fg-01", "Emperor Penguin", "Aptenodytes forsteri", "Flightless & Ground", "Polar & Tundra", "Large", "Sleek slate-black back, crisp snow chest, and glowing saffron-gold ear patches", "76–89 cm (flippers)", "Dives over 500 meters deep and holds its breath for more than 20 minutes under sea ice."),
  bird("fg-02", "North Island Brown Kiwi", "Apteryx mantelli", "Flightless & Ground", "Woodland & Forest", "Medium", "Shaggy hair-like auburn feathers, tiny hidden wings, and slender curved ivory bill", "Flightless (vestigial)", "The only bird with nostrils at the very tip of its beak to sniff worms underground."),
  bird("fg-03", "Southern Cassowary", "Casuarius casuarius", "Flightless & Ground", "Rainforest", "Large", "Glossy black hair-like feathers, electric blue neck, red wattles, and tall helmet casque", "Flightless (vestigial)", "Disperses dozens of rainforest tree species by swallowing huge whole fruits intact."),
  bird("fg-04", "Common Ostrich", "Struthio camelus", "Flightless & Ground", "Grassland & Savanna", "Large", "Fluffy black-and-white male plumes or sandy-brown female feathers on towering pink legs", "200 cm (display)", "Sprints at 70 km/h (43 mph) and owns the largest eye of any land vertebrate."),
  bird("fg-05", "Emu", "Dromaius novaehollandiae", "Flightless & Ground", "Desert & Arid", "Large", "Double-shafted shaggy gray-brown feathers over long bluish neck skin and sturdy legs", "Flightless (vestigial)", "Males incubate the emerald-green eggs for eight weeks almost without eating or drinking."),
  bird("fg-06", "Indian Peafowl (Peacock)", "Pavo cristatus", "Flightless & Ground", "Woodland & Forest", "Large", "Iridescent cobalt neck, fan crest, and emerald train studded with glowing eyespots", "130–160 cm", "Shakes its massive train at 26 beats per second to trigger hypnotic shimmering ripples."),
  bird("fg-07", "Willow Ptarmigan", "Lagopus lagopus", "Flightless & Ground", "Polar & Tundra", "Small", "Molts from mottled russet-brown in summer to pure unbroken snow-white in winter", "55–66 cm", "Grows dense fluffy feathers across its toes to act like built-in Arctic snowshoes."),
  bird("fg-08", "Greater Roadrunner", "Geococcyx californianus", "Flightless & Ground", "Desert & Arid", "Medium", "Streaked brown-and-white camouflage, shaggy crest, long tail, and blue-red eye patch", "43–61 cm", "Prefers dashing across desert scrub at 32 km/h, steering tight turns with its tail."),
  bird("fg-09", "Little Blue Penguin", "Eudyptula minor", "Flightless & Ground", "Wetlands & Coast", "Small", "Indigo-blue upper feathers gleaming in sunlight over a clean chalk-white belly", "30–35 cm (flippers)", "Smallest penguin species, marching ashore after sunset in synchronized coastal parades."),
  bird("fg-10", "Kori Bustard", "Ardeotis kori", "Flightless & Ground", "Grassland & Savanna", "Large", "Fine gray-and-black vermiculated body, thick neck ruff, and white-edged dark wing tips", "230–275 cm", "Among the heaviest flying birds on Earth, yet spends almost all day striding on foot."),
  bird("fg-11", "Wild Turkey", "Meleagris gallopavo", "Flightless & Ground", "Woodland & Forest", "Large", "Metallic bronze-copper body feathers, barred flight plumes, and bold red-blue head", "125–144 cm", "Flushes off the ground up to 85 km/h for short sprints and roosts high in winter trees."),
  bird("fg-12", "Macaroni Penguin", "Eudyptes chrysolophus", "Flightless & Ground", "Polar & Tundra", "Medium", "Coal-black head and back topped by flamboyant swept-back golden-orange eyebrow plumes", "40–45 cm (flippers)", "Swallows small stones deliberately to help grind krill and adjust buoyancy underwater."),
  bird("fg-13", "Greater Sage-Grouse", "Centrocercus urophasianus", "Flightless & Ground", "Desert & Arid", "Medium", "Mottled sage-gray plumage, crisp white chest ruff, and spiky starburst tail feathers", "90–110 cm", "Males inflate bright yellow air sacs to produce popping sounds heard 3 km away."),
  bird("fg-14", "Takahe", "Porphyrio hochstetteri", "Flightless & Ground", "Mountains & Cliffs", "Medium", "Saturated turquoise-blue chest, olive-green back, and oversized scarlet beak shield", "Flightless (vestigial)", "Thought extinct for 50 years until rediscovered high in New Zealand's tussock mountains."),
  bird("fg-15", "Himalayan Monal", "Lophophorus impejanus", "Flightless & Ground", "Mountains & Cliffs", "Medium", "Kaleidoscope emerald crest, iridescent copper nape, sapphire back, and cinnamon tail", "85–100 cm", "Digs through thick Himalayan snow with its stout curved bill looking for tubers and grubs."),
  bird("fg-16", "Greater Rhea", "Rhea americana", "Flightless & Ground", "Grassland & Savanna", "Large", "Soft misty gray-brown plumage with broad billowy wings held out like rudders", "150–170 cm (display)", "Uses its wide wings like sailboat rudders to zigzag abruptly when escaping predators."),
  bird("fg-17", "Ring-necked Pheasant", "Phasianus colchicus", "Flightless & Ground", "Grassland & Savanna", "Medium", "Metallic bronze breast, crisp white collar ring, scarlet cheek skin, and copper tail", "70–88 cm", "Takes off almost vertically with loud rattling wingbeats to startle approaching predators."),
  bird("fg-18", "Galapagos Flightless Cormorant", "Nannopterum harrisi", "Flightless & Ground", "Wetlands & Coast", "Large", "Charcoal-brown waterproof plumage, stubby tattered wings, and glowing turquoise eyes", "Flightless (vestigial)", "The world's only flightless cormorant, trading airy wings for dense diving power."),
  bird("fg-19", "Rock Ptarmigan", "Lagopus muta", "Flightless & Ground", "Mountains & Cliffs", "Small", "Cryptic mottled stone-gray in summer shifting to icy white with a black tail in winter", "54–60 cm", "Burrows straight down into dry powder snowdrifts to stay warm during alpine blizzards."),
  bird("fg-20", "California Quail", "Callipepla californica", "Flightless & Ground", "Desert & Arid", "Small", "Plump blue-gray chest, scaled creamy belly, and charming comma-shaped head plume", "31–36 cm", "Moves in friendly 'coveys' of up to 75 birds posting a lookout sentinel on high rocks."),
];

export const INITIAL_RANDOM_BIRDS: readonly BirdSpecies[] = [
  BIRD_SPECIES[0],   // Northern Cardinal
  BIRD_SPECIES[20],  // Peregrine Falcon
  BIRD_SPECIES[40],  // Atlantic Puffin
  BIRD_SPECIES[60],  // Scarlet Macaw
  BIRD_SPECIES[80],  // Snowy Owl
  BIRD_SPECIES[100], // Emperor Penguin
];

export function getRandomBirdTotalCount(): number {
  return BIRD_SPECIES.length;
}

export function getMatchingBirds(filters: BirdFilters): BirdSpecies[] {
  return BIRD_SPECIES.filter((entry) => {
    const matchCategory = filters.category === "all" || entry.category === filters.category;
    const matchHabitat = filters.habitat === "all" || entry.habitat === filters.habitat;
    return matchCategory && matchHabitat;
  });
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

export function generateRandomBirdBatch(
  filters: BirdFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: BirdSpecies[]; nextUsed: string[] } {
  const pool = getMatchingBirds(filters);
  const safePool = pool.length > 0 ? pool : [...BIRD_SPECIES];
  const target = Math.max(1, Math.min(12, Math.floor(count)));

  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: BirdSpecies[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let candidates = noRepeat
      ? safePool.filter((b) => !usedSet.has(b.name.toLowerCase()))
      : safePool;

    if (candidates.length === 0) {
      // Reset tracking when the filtered pool is exhausted
      usedSet.clear();
      candidates = safePool.filter((b) => !drawn.some((d) => d.id === b.id));
      if (candidates.length === 0) candidates = safePool;
    }

    const picked = candidates[pickIndex(candidates.length, rng)];
    drawn.push(picked);
    const key = picked.name.toLowerCase();
    usedSet.add(key);
    nextUsed.push(key);
  }

  return { drawn, nextUsed };
}

export function formatRandomBirdCopyText(birds: readonly BirdSpecies[]): string {
  return birds
    .map(
      (b) =>
        `${b.name} (${b.scientificName}) — ${b.category} · ${b.habitat} · Wingspan: ${b.wingspan} | Plumage: ${b.plumage} | Fact: ${b.funFact}`,
    )
    .join("\n");
}
