export const FLOWER_CATEGORIES = [
  "Garden & Classic",
  "Wildflowers",
  "Tropical & Exotic",
  "Bulbs & Spring",
  "Succulents & Desert",
  "Climbing & Vines",
] as const;

export type FlowerCategory = (typeof FLOWER_CATEGORIES)[number];

export const FLOWER_COLORS = [
  "Pink & Rose",
  "Red & Coral",
  "Yellow & Gold",
  "Blue & Purple",
  "White & Cream",
  "Orange & Peach",
  "Multicolor & Green",
] as const;

export type FlowerColor = (typeof FLOWER_COLORS)[number];

export const FLOWER_SEASONS = ["Spring", "Summer", "Fall", "Winter"] as const;

export type FlowerSeason = (typeof FLOWER_SEASONS)[number];

export type FlowerScent = "Light" | "Sweet" | "Rich" | "Earthy" | "Subtle";

export type FlowerSpecies = {
  id: string;
  name: string;
  scientificName: string;
  category: FlowerCategory;
  color: FlowerColor;
  season: FlowerSeason;
  scent: FlowerScent;
  symbolism: string;
  careHint: string;
};

export type FlowerFilters = {
  category: FlowerCategory | "all";
  color: FlowerColor | "all";
  season: FlowerSeason | "all";
};

function flower(
  id: string,
  name: string,
  scientificName: string,
  category: FlowerCategory,
  color: FlowerColor,
  season: FlowerSeason,
  scent: FlowerScent,
  symbolism: string,
  careHint: string,
): FlowerSpecies {
  return {
    id,
    name,
    scientificName,
    category,
    color,
    season,
    scent,
    symbolism,
    careHint,
  };
}

export const FLOWER_SPECIES: readonly FlowerSpecies[] = [
  // Garden & Classic (20)
  flower("gc-01", "Garden Rose", "Rosa × hybrida", "Garden & Classic", "Red & Coral", "Summer", "Rich", "Love, devotion, and timeless beauty", "Full sun, deep weekly watering, and deadhead spent blooms for repeat flushes."),
  flower("gc-02", "Peony", "Paeonia lactiflora", "Garden & Classic", "Pink & Rose", "Spring", "Sweet", "Prosperity, romance, and happy marriage", "Plant eyes shallowly in full sun and leave undisturbed for decades."),
  flower("gc-03", "Hydrangea", "Hydrangea macrophylla", "Garden & Classic", "Blue & Purple", "Summer", "Subtle", "Gratitude, grace, and heartfelt emotion", "Morning sun with afternoon shade; keep soil evenly moist without sogginess."),
  flower("gc-04", "English Lavender", "Lavandula angustifolia", "Garden & Classic", "Blue & Purple", "Summer", "Earthy", "Calm, devotion, and serenity", "Full sun and gritty, fast-draining soil; prune lightly after peak bloom."),
  flower("gc-05", "Shasta Daisy", "Leucanthemum × superbum", "Garden & Classic", "White & Cream", "Summer", "Subtle", "Innocence, purity, and new beginnings", "Thrives in full sun with moderate water; divide clumps every few years."),
  flower("gc-06", "Zinnia", "Zinnia elegans", "Garden & Classic", "Orange & Peach", "Summer", "Subtle", "Endurance, daily remembrance, and friendship", "Direct-sow in warm sun and snip stems often to multiply flower production."),
  flower("gc-07", "Dahlia", "Dahlia pinnata", "Garden & Classic", "Multicolor & Green", "Fall", "Subtle", "Dignity, inner strength, and lasting bond", "Plant tubers after frost in full sun; stake tall varieties before midsummer."),
  flower("gc-08", "Chrysanthemum", "Chrysanthemum × morifolium", "Garden & Classic", "Yellow & Gold", "Fall", "Earthy", "Optimism, longevity, and joyful rest", "Pinch tips early in summer for fuller mounds and bright autumn color."),
  flower("gc-09", "Camellia", "Camellia japonica", "Garden & Classic", "Pink & Rose", "Winter", "Light", "Admiration, perfection, and deep longing", "Prefers acidic soil, dappled shade, and shelter from harsh winter wind."),
  flower("gc-10", "Snapdragon", "Antirrhinum majus", "Garden & Classic", "Orange & Peach", "Spring", "Light", "Grace under pressure and quiet strength", "Cool-season favorite; deadhead fading spikes to keep flowers coming longer."),
  flower("gc-11", "Carnation", "Dianthus caryophyllus", "Garden & Classic", "Pink & Rose", "Summer", "Sweet", "Affection, distinction, and motherly love", "Give bright sun, airy spacing, and let soil dry slightly between waterings."),
  flower("gc-12", "Sweet William", "Dianthus barbatus", "Garden & Classic", "Red & Coral", "Spring", "Sweet", "Gallantry, finesse, and warm wishes", "Compact biennial that blooms freely in cool spring borders and pots."),
  flower("gc-13", "Marigold", "Tagetes erecta", "Garden & Classic", "Orange & Peach", "Summer", "Earthy", "Warmth, creativity, and sunlit energy", "Heat-loving annual that thrives on neglect and draws helpful pollinators."),
  flower("gc-14", "Delphinium", "Delphinium elatum", "Garden & Classic", "Blue & Purple", "Summer", "Subtle", "Open heart, aspiration, and lightness", "Rich moist soil and sturdy staking help tall spires stand through breezes."),
  flower("gc-15", "Hollyhock", "Alcea rosea", "Garden & Classic", "Pink & Rose", "Summer", "Subtle", "Ambition, fruitfulness, and cottage charm", "Place along sunny fences and water at the base to keep foliage clean."),
  flower("gc-16", "Lisianthus", "Eustoma grandiflorum", "Garden & Classic", "White & Cream", "Summer", "Light", "Appreciation, charisma, and lifelong bond", "Needs steady moisture, bright sun, and patience—excellent long vase life."),
  flower("gc-17", "Gardenia", "Gardenia jasminoides", "Garden & Classic", "White & Cream", "Summer", "Rich", "Secret love, purity, and gentle joy", "Loves acidic soil, warm humidity, and bright indirect or morning sun."),
  flower("gc-18", "Ranunculus", "Ranunculus asiaticus", "Garden & Classic", "Yellow & Gold", "Spring", "Subtle", "Charm, radiance, and dazzling allure", "Pre-soak corms before planting in cool spring weather for papery layers."),
  flower("gc-19", "Pansy", "Viola × wittrockiana", "Garden & Classic", "Multicolor & Green", "Winter", "Light", "Thoughtfulness, fond memories, and wit", "Shrugs off light frosts; pinch faded blooms to stay lush until late spring."),
  flower("gc-20", "Hellebore", "Helleborus orientalis", "Garden & Classic", "White & Cream", "Winter", "Subtle", "Peace, serenity, and quiet resilience", "Shade-tolerant winter bloomer; trim old leaves in late winter to showcase flowers."),

  // Wildflowers (20)
  flower("wf-01", "Cornflower", "Centaurea cyanus", "Wildflowers", "Blue & Purple", "Summer", "Subtle", "Hope, devotion, and summer meadows", "Direct-sow in poor sunny soil and let a few seedheads dry to self-seed."),
  flower("wf-02", "California Poppy", "Eschscholzia californica", "Wildflowers", "Orange & Peach", "Spring", "Subtle", "Peace, golden dreams, and resilience", "Full blazing sun and dry soil; petals fold closed on cloudy evenings."),
  flower("wf-03", "Black-Eyed Susan", "Rudbeckia hirta", "Wildflowers", "Yellow & Gold", "Summer", "Subtle", "Encouragement, justice, and bright spirit", "Drought-hardy prairie star; leave dried cones over winter for songbirds."),
  flower("wf-04", "Purple Coneflower", "Echinacea purpurea", "Wildflowers", "Pink & Rose", "Summer", "Earthy", "Strength, healing, and steady courage", "Sun-loving native perennial that shrugs off heat and invites butterflies."),
  flower("wf-05", "Bluebonnet", "Lupinus texensis", "Wildflowers", "Blue & Purple", "Spring", "Light", "Bravery, pride, and open skies", "Needs crisp full sun and well-drained soil; avoid heavy nitrogen fertilizer."),
  flower("wf-06", "Wild Bergamot", "Monarda fistulosa", "Wildflowers", "Blue & Purple", "Summer", "Earthy", "Protection, warmth, and lively energy", "Give good airflow in sunny borders to keep fragrant leaves fresh."),
  flower("wf-07", "Queen Anne's Lace", "Daucus carota", "Wildflowers", "White & Cream", "Summer", "Earthy", "Sanctuary, delicate fantasy, and grace", "Thrives in open sunny meadows; harvest when lacy umbrellas flatten out."),
  flower("wf-08", "Common Yarrow", "Achillea millefolium", "Wildflowers", "Yellow & Gold", "Summer", "Earthy", "Healing, courage, and lasting health", "Zero-fuss perennial in lean dry soil; shear back after first bloom."),
  flower("wf-09", "Meadowsweet", "Filipendula ulmaria", "Wildflowers", "White & Cream", "Summer", "Sweet", "Peacefulness, harmony, and quiet bliss", "Enjoys consistently damp meadow soil and partial to full sunlight."),
  flower("wf-10", "Red Clover", "Trifolium pratense", "Wildflowers", "Pink & Rose", "Summer", "Sweet", "Good fortune, industry, and promise", "Fixes nitrogen naturally in sunny turf and feeds bumblebees all season."),
  flower("wf-11", "Goldenrod", "Solidago canadensis", "Wildflowers", "Yellow & Gold", "Fall", "Light", "Encouragement, luck, and late abundance", "Fall pollinator magnet; not the cause of seasonal ragweed allergies."),
  flower("wf-12", "New England Aster", "Symphyotrichum novae-angliae", "Wildflowers", "Blue & Purple", "Fall", "Subtle", "Patience, wisdom, and autumn devotion", "Pinch lightly in early summer to keep late-season stems compact and upright."),
  flower("wf-13", "Fireweed", "Chamaenerion angustifolium", "Wildflowers", "Pink & Rose", "Summer", "Light", "Rebirth, renewal, and fresh starts", "Cool-climate pioneer that glows magenta along sunny open roadsides."),
  flower("wf-14", "Forget-Me-Not", "Myosotis sylvatica", "Wildflowers", "Blue & Purple", "Spring", "Subtle", "True love, loyalty, and lasting memory", "Prefers cool moist spots with morning sun; freely self-seeds in spring."),
  flower("wf-15", "Scarlet Pimpernel", "Lysimachia arvensis", "Wildflowers", "Red & Coral", "Spring", "Subtle", "Change, keen observation, and surprise", "Low sunny groundcover whose tiny blooms close ahead of approaching rain."),
  flower("wf-16", "Chicory", "Cichorium intybus", "Wildflowers", "Blue & Purple", "Summer", "Subtle", "Frugality, fidelity, and clear sight", "Hardy roadside perennial opening sky-blue blossoms each bright morning."),
  flower("wf-17", "Foxglove", "Digitalis purpurea", "Wildflowers", "Pink & Rose", "Spring", "Subtle", "Creativity, intuition, and woodland wonder", "Dappled woodland shade and humus-rich soil produce tall spotted spires."),
  flower("wf-18", "Coreopsis", "Coreopsis lanceolata", "Wildflowers", "Yellow & Gold", "Summer", "Light", "Cheerfulness, brightness, and easy joy", "Thrives in hot sunny beds with occasional deep soaking and quick deadheading."),
  flower("wf-19", "Meadow Rue", "Thalictrum aquilegiifolium", "Wildflowers", "Multicolor & Green", "Spring", "Subtle", "Grace, airy lightness, and soft charm", "Partial shade and moist soil turn its fluffy clouds into garden mist."),
  flower("wf-20", "Joe-Pye Weed", "Eutrochium purpureum", "Wildflowers", "Pink & Rose", "Fall", "Sweet", "Community, generosity, and late harvest", "Back-of-border giant that welcomes sun, moisture, and migrating monarchs."),

  // Tropical & Exotic (20)
  flower("te-01", "Hibiscus", "Hibiscus rosa-sinensis", "Tropical & Exotic", "Red & Coral", "Summer", "Subtle", "Warmth, hospitality, and vivid joy", "Bright sun, rich soil, and consistent watering fuel bold saucer-sized blooms."),
  flower("te-02", "Bird of Paradise", "Strelitzia reginae", "Tropical & Exotic", "Orange & Peach", "Summer", "Subtle", "Freedom, joy, and tropical splendor", "High light and slightly snug pots encourage mature plants to send up flowers."),
  flower("te-03", "Plumeria (Frangipani)", "Plumeria rubra", "Tropical & Exotic", "White & Cream", "Summer", "Rich", "Grace, positivity, and new chapters", "Needs blazing sun, sandy drainage, and a dry rest during cool winter months."),
  flower("te-04", "Moth Orchid", "Phalaenopsis amabilis", "Tropical & Exotic", "Pink & Rose", "Winter", "Subtle", "Refinement, love, and quiet elegance", "Bright filtered light and airy bark mix; soak roots once weekly and drain well."),
  flower("te-05", "Anthurium", "Anthurium andraeanum", "Tropical & Exotic", "Red & Coral", "Winter", "Subtle", "Hospitality, abundance, and warmth", "High humidity and indirect light keep glossy spathes vibrant for months."),
  flower("te-06", "Protea", "Protea cynaroides", "Tropical & Exotic", "Pink & Rose", "Fall", "Subtle", "Diversity, courage, and bold change", "Demands full sun, sharp acidic drainage, and zero high-phosphorus fertilizer."),
  flower("te-07", "Ginger Lily", "Hedychium coronarium", "Tropical & Exotic", "White & Cream", "Summer", "Rich", "Purity, celebration, and sweet breeze", "Moist organic soil and morning sun reward gardeners with evening perfume."),
  flower("te-08", "Heliconia", "Heliconia rostrata", "Tropical & Exotic", "Red & Coral", "Summer", "Subtle", "Youthfulness, flair, and lively energy", "Rich soil, warmth, and steady moisture power pendulous lobster-claw bracts."),
  flower("te-09", "Lotus", "Nelumbo nucifera", "Tropical & Exotic", "Pink & Rose", "Summer", "Sweet", "Purity, enlightenment, and calm rise", "Full sun over warm still water in heavy clay soil produces iconic floating blooms."),
  flower("te-10", "Water Lily", "Nymphaea odorata", "Tropical & Exotic", "White & Cream", "Summer", "Sweet", "Peace, balance, and serene reflection", "Needs at least 5 hours of direct sun and calm pond water to open daily."),
  flower("te-11", "Passion Flower", "Passiflora incarnata", "Tropical & Exotic", "Blue & Purple", "Summer", "Sweet", "Wonder, devotion, and intricate beauty", "Give a sturdy trellis in full sun and keep roots cool with light mulch."),
  flower("te-12", "Bougainvillea", "Bougainvillea glabra", "Tropical & Exotic", "Pink & Rose", "Summer", "Subtle", "Passion, welcome, and sunlit color", "Full sun and lean watering trigger heavier papery bract flushes."),
  flower("te-13", "Ylang-Ylang", "Cananga odorata", "Tropical & Exotic", "Yellow & Gold", "Summer", "Rich", "Romance, relaxation, and sweet air", "Tropical warmth and generous light unlock star-shaped perfumed petals."),
  flower("te-14", "Ixora", "Ixora coccinea", "Tropical & Exotic", "Orange & Peach", "Summer", "Subtle", "Vitality, warmth, and festive cheer", "Acidic soil, bright light, and warm nights sustain dense coral flower domes."),
  flower("te-15", "Kangaroo Paw", "Anigozanthos flavidus", "Tropical & Exotic", "Multicolor & Green", "Spring", "Subtle", "Curiosity, flair, and standout spirit", "Full sun, gritty soil, and trim old stalks low after blooms fade."),
  flower("te-16", "Vanda Orchid", "Vanda coerulea", "Tropical & Exotic", "Blue & Purple", "Fall", "Light", "Rare beauty, admiration, and strength", "Thrives bare-root in warm humid light with daily misting or root soaking."),
  flower("te-17", "Torch Ginger", "Etlingera elatior", "Tropical & Exotic", "Red & Coral", "Summer", "Earthy", "Bold pride, abundance, and warmth", "Partial shade, rich compost, and deep watering mimic its rainforest floor."),
  flower("te-18", "Bells of Ireland", "Moluccella laevis", "Tropical & Exotic", "Multicolor & Green", "Summer", "Light", "Good luck, fresh air, and bright hope", "Cool start in full sun; iconic apple-green calyxes dry beautifully upright."),
  flower("te-19", "Torch Lily (Kniphofia)", "Kniphofia uvaria", "Tropical & Exotic", "Orange & Peach", "Summer", "Subtle", "Warmth, beacon light, and energy", "Sun-drenched border plant with razor-clean drainage that hummingbirds adore."),
  flower("te-20", "Medinilla", "Medinilla magnifica", "Tropical & Exotic", "Pink & Rose", "Spring", "Subtle", "Elegance, poise, and lush generosity", "Bright indirect light and steady warmth keep cascading rose lanterns glowing."),

  // Bulbs & Spring (20)
  flower("bs-01", "Tulip", "Tulipa gesneriana", "Bulbs & Spring", "Red & Coral", "Spring", "Subtle", "Perfect love, joy, and bright rebirth", "Plant bulbs in crisp autumn soil with sun and let foliage yellow naturally."),
  flower("bs-02", "Daffodil", "Narcissus pseudonarcissus", "Bulbs & Spring", "Yellow & Gold", "Spring", "Light", "New beginnings, hope, and spring cheer", "Easy perennial bulb for full sun or light shade; deer and rodents skip them."),
  flower("bs-03", "Hyacinth", "Hyacinthus orientalis", "Bulbs & Spring", "Blue & Purple", "Spring", "Rich", "Playfulness, sincerity, and spring joy", "Chilly winter dormancy yields tightly packed, intensely perfumed spikes."),
  flower("bs-04", "Crocus", "Crocus vernus", "Bulbs & Spring", "Blue & Purple", "Spring", "Subtle", "Cheerfulness, youth, and early promise", "Tuck corms into sunny lawns or borders for the first color after snowmelt."),
  flower("bs-05", "Snowdrop", "Galanthus nivalis", "Bulbs & Spring", "White & Cream", "Winter", "Light", "Hope, consolation, and winter's end", "Divide clumps gently right after flowering while leaves are still green."),
  flower("bs-06", "Grape Hyacinth", "Muscari armeniacum", "Bulbs & Spring", "Blue & Purple", "Spring", "Sweet", "Trust, calm, and quiet spring rhythm", "Naturalizes effortlessly in sunny beds and pairs cleanly with golden daffodils."),
  flower("bs-07", "Allium", "Allium giganteum", "Bulbs & Spring", "Blue & Purple", "Spring", "Subtle", "Unity, patience, and good fortune", "Full sun and well-drained soil produce architectural spheres bees adore."),
  flower("bs-08", "Freesia", "Freesia × hybrida", "Bulbs & Spring", "Yellow & Gold", "Spring", "Rich", "Friendship, trust, and sweet innocence", "Cool bright conditions and light support keep fragrant arched stems tidy."),
  flower("bs-09", "Fritillaria", "Fritillaria meleagris", "Bulbs & Spring", "Multicolor & Green", "Spring", "Subtle", "Wonder, modesty, and rare charm", "Moist meadow soil and partial shade highlight its checkered lantern bells."),
  flower("bs-10", "Anemone", "Anemone coronaria", "Bulbs & Spring", "Red & Coral", "Spring", "Subtle", "Anticipation, protection, and delight", "Soak tubers briefly before cool planting for crisp jewel-toned blooms."),
  flower("bs-11", "Siberian Squill", "Scilla siberica", "Bulbs & Spring", "Blue & Purple", "Spring", "Subtle", "Loyalty, forgiveness, and crisp blue", "Hardy carpet-forming bulb that blooms under deciduous trees before leaf-out."),
  flower("bs-12", "Lily of the Valley", "Convallaria majalis", "Bulbs & Spring", "White & Cream", "Spring", "Rich", "Sweetness, humility, and returning joy", "Thrives in cool shady spots with rich woodland soil; blooms softly in May."),
  flower("bs-13", "Bluebell", "Hyacinthoides non-scripta", "Bulbs & Spring", "Blue & Purple", "Spring", "Sweet", "Humility, constancy, and ancient woods", "Loves leaf-mold shade and undisturbed spring beds with moist drainage."),
  flower("bs-14", "Bearded Iris", "Iris germanica", "Bulbs & Spring", "Blue & Purple", "Spring", "Sweet", "Wisdom, faith, and bright inspiration", "Plant rhizomes slightly exposed at the soil surface facing full sun."),
  flower("bs-15", "Calla Lily", "Zantedeschia aethiopica", "Bulbs & Spring", "White & Cream", "Spring", "Subtle", "Purity, elegance, and magnificent poise", "Bright light and moist soil during growth; let rest briefly after flowering."),
  flower("bs-16", "Amaryllis", "Hippeastrum × hybridum", "Bulbs & Spring", "Red & Coral", "Winter", "Subtle", "Pride, determination, and radiant spirit", "Bright window light and turn the pot weekly so tall stalks grow straight."),
  flower("bs-17", "Paperwhite", "Narcissus papyraceus", "Bulbs & Spring", "White & Cream", "Winter", "Rich", "Clarity, pure joy, and indoor warmth", "Forces easily indoors on pebbles and water in bright cool rooms."),
  flower("bs-18", "Gladiolus", "Gladiolus × hortulanus", "Bulbs & Spring", "Orange & Peach", "Summer", "Subtle", "Strength of character and remembrance", "Stagger corm planting every two weeks for continuous vertical color."),
  flower("bs-19", "Canna Lily", "Canna indica", "Bulbs & Spring", "Red & Coral", "Summer", "Subtle", "Warmth, abundance, and bold confidence", "Loves full sun, rich damp soil, and lifts easily before hard freezes."),
  flower("bs-20", "Autumn Crocus", "Colchicum autumnale", "Bulbs & Spring", "Pink & Rose", "Fall", "Subtle", "Reflection, renewal, and late surprise", "Plant dry corms in late summer for crisp lavender goblets each fall."),

  // Succulents & Desert (20)
  flower("sd-01", "Desert Rose", "Adenium obesum", "Succulents & Desert", "Pink & Rose", "Summer", "Subtle", "Grace in adversity and warm resilience", "Blazing sun, chunky cactus mix, and water deeply only when completely dry."),
  flower("sd-02", "Prickly Pear Blossom", "Opuntia engelmannii", "Succulents & Desert", "Yellow & Gold", "Spring", "Light", "Endurance, grit, and bright optimism", "Full desert sun and minimal watering produce silky golden saucer petals."),
  flower("sd-03", "Christmas Cactus", "Schlumbergera bridgesii", "Succulents & Desert", "Pink & Rose", "Winter", "Subtle", "Joy, warmth, and long-lived friendship", "Bright indirect light, cool autumn nights, and gentle watering spark blooms."),
  flower("sd-04", "Aloe Bloom", "Aloe vera", "Succulents & Desert", "Orange & Peach", "Winter", "Subtle", "Healing, protection, and quiet vigor", "Bright sunny sill and gritty soil encourage tall coral flower spikes."),
  flower("sd-05", "Echeveria Rosette", "Echeveria elegans", "Succulents & Desert", "Multicolor & Green", "Spring", "Subtle", "Timeless affection and steady beauty", "High light keeps compact rosettes; water the soil, not the waxy leaves."),
  flower("sd-06", "Kalanchoe", "Kalanchoe blossfeldiana", "Succulents & Desert", "Red & Coral", "Winter", "Subtle", "Persistence, cheer, and easy affection", "Bright light and sparse watering keep dense crimson clusters going for weeks."),
  flower("sd-07", "Jade Flower", "Crassula ovata", "Succulents & Desert", "White & Cream", "Winter", "Light", "Prosperity, luck, and steady growth", "Mature plants flower with cool nights, short days, and bright dry sun."),
  flower("sd-08", "Living Stone Flower", "Lithops lesliei", "Succulents & Desert", "Yellow & Gold", "Fall", "Subtle", "Patience, mystery, and hidden bloom", "Ultra-fast mineral soil and strict seasonal watering coax daisy-like petals."),
  flower("sd-09", "Desert Marigold", "Baileya multiradiata", "Succulents & Desert", "Yellow & Gold", "Spring", "Subtle", "Cheerful stamina and sunlit spirit", "Full dry sun and airy gravel soil keep silver leaves topped with gold."),
  flower("sd-10", "Ocotillo Bloom", "Fouquieria splendens", "Succulents & Desert", "Red & Coral", "Spring", "Light", "Resilience, spark, and desert flame", "Needs wide open sun and seasonal rainfall to burst with scarlet tips."),
  flower("sd-11", "Saguaro Blossom", "Carnegiea gigantea", "Succulents & Desert", "White & Cream", "Spring", "Sweet", "Strength, sanctuary, and endurance", "Iconic waxy night-opening crown blossom favored by desert bats and bees."),
  flower("sd-12", "Yucca Flower", "Yucca filamentosa", "Succulents & Desert", "White & Cream", "Summer", "Sweet", "Protection, purity, and bold resolve", "Full sun and tough dry soil yield towering ivory bell chandeliers."),
  flower("sd-13", "Portulaca (Moss Rose)", "Portulaca grandiflora", "Succulents & Desert", "Orange & Peach", "Summer", "Subtle", "Confession, brightness, and easy fun", "Heat-proof groundcover that blooms hardest in poor dry sunny beds."),
  flower("sd-14", "Ice Plant", "Delosperma cooperi", "Succulents & Desert", "Pink & Rose", "Summer", "Subtle", "Sparkle, joy, and bright persistence", "Full sun and crisp drainage turn succulent mats into neon pink carpets."),
  flower("sd-15", "Red Yucca", "Hesperaloe parviflora", "Succulents & Desert", "Red & Coral", "Summer", "Subtle", "Energy, grace, and desert hospitality", "Drought champion sending slender coral spikes for hummingbirds all summer."),
  flower("sd-16", "Crown of Thorns", "Euphorbia milii", "Succulents & Desert", "Red & Coral", "Winter", "Subtle", "Courage, loyalty, and year-round bloom", "Warm sunny window and infrequent soaking deliver nonstop ruby bracts."),
  flower("sd-17", "Globemallow", "Sphaeralcea ambigua", "Succulents & Desert", "Orange & Peach", "Spring", "Subtle", "Warmth, resilience, and desert glow", "Full sun and lean dry soil keep apricot cups opening week after week."),
  flower("sd-18", "Easter Lily Cactus", "Echinopsis oxygona", "Succulents & Desert", "Pink & Rose", "Summer", "Sweet", "Surprise, short-lived splendor, and awe", "Cool dry winter rest triggers dramatic trumpet blooms after sunset."),
  flower("sd-19", "Agave Stalk Bloom", "Agave parryi", "Succulents & Desert", "Yellow & Gold", "Summer", "Earthy", "Grand finale, strength, and legacy", "Sculptural desert rosette that sends up a dramatic golden candelabra once."),
  flower("sd-20", "Stonecrop (Sedum)", "Hylotelephium spectabile", "Succulents & Desert", "Pink & Rose", "Fall", "Subtle", "Tranquility, balance, and autumn charm", "Sun-loving clump succulent whose rosy domes darken cleanly into fall."),

  // Climbing & Vines (20)
  flower("cv-01", "Wisteria", "Wisteria sinensis", "Climbing & Vines", "Blue & Purple", "Spring", "Rich", "Longevity, romance, and sweeping grace", "Provide heavy-duty pergola support, full sun, and disciplined twice-yearly pruning."),
  flower("cv-02", "Star Jasmine", "Trachelospermum jasminoides", "Climbing & Vines", "White & Cream", "Summer", "Rich", "Sweet affection, elegance, and calm", "Full sun to light shade and steady moisture deliver pinwheel evening scent."),
  flower("cv-03", "Clematis", "Clematis × jackmanii", "Climbing & Vines", "Blue & Purple", "Summer", "Subtle", "Ingenuity, ambition, and bright spirit", "Keep its vine head in full sun and shade the cool roots with mulch."),
  flower("cv-04", "Morning Glory", "Ipomoea tricolor", "Climbing & Vines", "Blue & Purple", "Summer", "Subtle", "Fleeting joy, affection, and fresh dawn", "Direct-sow near sunny trellises; lean soil produces more cobalt trumpets."),
  flower("cv-05", "Sweet Pea", "Lathyrus odoratus", "Climbing & Vines", "Pink & Rose", "Spring", "Rich", "Blissful pleasure, gratitude, and farewell", "Cool spring sun and frequent bouquet picking keep perfume vines blooming."),
  flower("cv-06", "Honeysuckle", "Lonicera periclymenum", "Climbing & Vines", "Orange & Peach", "Summer", "Rich", "Sweetness, devotion, and lasting bond", "Morning sun, moist base, and sturdy fence framing bring hummingbirds daily."),
  flower("cv-07", "Climbing Rose", "Rosa 'New Dawn'", "Climbing & Vines", "Pink & Rose", "Summer", "Sweet", "Grace, romance, and gentle triumph", "Train canes horizontally along arches to encourage blooms along every branch."),
  flower("cv-08", "Trumpet Vine", "Campsis radicans", "Climbing & Vines", "Orange & Peach", "Summer", "Subtle", "Vitality, energy, and bold welcome", "Sun-loving vigorous climber; give solid structural support and room to sprawl."),
  flower("cv-09", "Moonflower", "Ipomoea alba", "Climbing & Vines", "White & Cream", "Summer", "Rich", "Night magic, dreams, and quiet peace", "Nick seeds before warm sowing for dinner-plate white blossoms opening at dusk."),
  flower("cv-10", "Black-Eyed Susan Vine", "Thunbergia alata", "Climbing & Vines", "Yellow & Gold", "Summer", "Subtle", "Cheerfulness, charm, and sunny climb", "Fast annual twiner for obelisks and hanging baskets with regular watering."),
  flower("cv-11", "Mandevilla", "Mandevilla sanderi", "Climbing & Vines", "Pink & Rose", "Summer", "Subtle", "Warm hospitality, flair, and vibrancy", "Bright sun, tropical warmth, and light feeding fuel glossy trumpet waves."),
  flower("cv-12", "Coral Vine", "Antigonon leptopus", "Climbing & Vines", "Pink & Rose", "Fall", "Subtle", "Joy, abundance, and late-season charm", "Thrives in hot sunny climates with minimal care and drapes fences in rose."),
  flower("cv-13", "Nasturtium Vine", "Tropaeolum majus", "Climbing & Vines", "Orange & Peach", "Summer", "Earthy", "Victory, boldness, and playful spirit", "Lean sunny soil keeps trailing peppery blossoms ahead of excess leaves."),
  flower("cv-14", "Hyacinth Bean", "Lablab purpureus", "Climbing & Vines", "Blue & Purple", "Fall", "Light", "Abundance, curiosity, and vivid contrast", "Heat-loving climber pairing lilac blossoms with glossy plum seed pods."),
  flower("cv-15", "Carolina Jessamine", "Gelsemium sempervirens", "Climbing & Vines", "Yellow & Gold", "Spring", "Sweet", "Cheer, early welcome, and southern calm", "Evergreen twiner bursting with sunny bells in late winter and early spring."),
  flower("cv-16", "Crossvine", "Bignonia capreolata", "Climbing & Vines", "Red & Coral", "Spring", "Subtle", "Steadfastness, warmth, and woodland spark", "Tough native climber gripping brick and fences lightly with spring trumpets."),
  flower("cv-17", "Passion Vine (Bluecrown)", "Passiflora caerulea", "Climbing & Vines", "Multicolor & Green", "Summer", "Light", "Fascination, harmony, and creative spark", "Bright warm wall and airy soil support intricate haloed ring petals."),
  flower("cv-18", "Stephanotis", "Stephanotis floribunda", "Climbing & Vines", "White & Cream", "Summer", "Rich", "Marital happiness and timeless devotion", "Bright indirect indoor light and steady warmth yield waxy star bouquets."),
  flower("cv-19", "Climbing Hydrangea", "Hydrangea anomala petiolaris", "Climbing & Vines", "White & Cream", "Summer", "Light", "Patience, gratitude, and architectural poise", "Excels on cool north-facing walls with steady moisture and patience to establish."),
  flower("cv-20", "Flame Vine", "Pyrostegia venusta", "Climbing & Vines", "Orange & Peach", "Winter", "Subtle", "Passion, glowing warmth, and winter fire", "Sun-soaked mild-winter climber draping roofs in bright tangerine cascades."),
];

export const INITIAL_RANDOM_FLOWERS: readonly FlowerSpecies[] = [
  FLOWER_SPECIES[0],   // Garden Rose
  FLOWER_SPECIES[20],  // Cornflower
  FLOWER_SPECIES[40],  // Hibiscus
  FLOWER_SPECIES[60],  // Tulip
  FLOWER_SPECIES[80],  // Desert Rose
  FLOWER_SPECIES[100], // Wisteria
];

export function getRandomFlowerTotalCount(): number {
  return FLOWER_SPECIES.length;
}

export function getMatchingFlowers(filters: FlowerFilters): FlowerSpecies[] {
  return FLOWER_SPECIES.filter((entry) => {
    const matchCategory = filters.category === "all" || entry.category === filters.category;
    const matchColor = filters.color === "all" || entry.color === filters.color;
    const matchSeason = filters.season === "all" || entry.season === filters.season;
    return matchCategory && matchColor && matchSeason;
  });
}

function pickIndex(len: number, rng: () => number): number {
  return Math.floor(rng() * len);
}

export function generateRandomFlowerBatch(
  filters: FlowerFilters,
  count: number,
  usedKeys: readonly string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: FlowerSpecies[]; nextUsed: string[] } {
  const pool = getMatchingFlowers(filters);
  const safePool = pool.length > 0 ? pool : [...FLOWER_SPECIES];
  const target = Math.max(1, Math.min(12, Math.floor(count)));

  const usedSet = new Set(usedKeys.map((k) => k.toLowerCase()));
  const drawn: FlowerSpecies[] = [];
  const nextUsed = [...usedKeys];

  for (let i = 0; i < target; i++) {
    let candidates = noRepeat
      ? safePool.filter((f) => !usedSet.has(f.name.toLowerCase()))
      : safePool;

    if (candidates.length === 0) {
      usedSet.clear();
      candidates = safePool.filter((f) => !drawn.some((d) => d.id === f.id));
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

export function formatRandomFlowerCopyText(flowers: readonly FlowerSpecies[]): string {
  return flowers
    .map(
      (f) =>
        `${f.name} (${f.scientificName}) — ${f.category} · ${f.color} · ${f.season} · Scent: ${f.scent} | Meaning: ${f.symbolism} | Care: ${f.careHint}`,
    )
    .join("\n");
}
