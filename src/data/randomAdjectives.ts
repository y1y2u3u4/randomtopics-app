export type AdjectiveCategory =
  | "Positive"
  | "Creative"
  | "Descriptive"
  | "Personality"
  | "Dark-Moody";

export type SyllableBucket = 1 | 2 | 3; // 3 represents 3+ syllables

export interface AdjectiveEntry {
  word: string;
  category: AdjectiveCategory;
  syllables: SyllableBucket;
  meaning: string;
}

export const ADJECTIVE_CATEGORIES: readonly AdjectiveCategory[] = [
  "Positive",
  "Creative",
  "Descriptive",
  "Personality",
  "Dark-Moody",
];

export const SYLLABLE_OPTIONS: readonly { value: SyllableBucket; label: string }[] = [
  { value: 1, label: "1 Syllable" },
  { value: 2, label: "2 Syllables" },
  { value: 3, label: "3+ Syllables" },
];

export const LETTERS_AZ: readonly string[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const ALL_ADJECTIVES: readonly AdjectiveEntry[] = [
  // ── Positive (52) ──────────────────────────────────────────────────────────
  { word: "affable", category: "Positive", syllables: 3, meaning: "warm, friendly, and easy to talk to" },
  { word: "amiable", category: "Positive", syllables: 3, meaning: "pleasant and good-natured in manner" },
  { word: "blissful", category: "Positive", syllables: 2, meaning: "filled with deep, quiet joy" },
  { word: "bright", category: "Positive", syllables: 1, meaning: "radiant, hopeful, or quick-minded" },
  { word: "buoyant", category: "Positive", syllables: 2, meaning: "cheerful and quick to bounce back" },
  { word: "charming", category: "Positive", syllables: 2, meaning: "delightful and naturally winning" },
  { word: "cheerful", category: "Positive", syllables: 2, meaning: "noticeably happy and upbeat" },
  { word: "cordial", category: "Positive", syllables: 2, meaning: "sincerely warm and welcoming" },
  { word: "dazzling", category: "Positive", syllables: 2, meaning: "impressively bright or admirable" },
  { word: "delightful", category: "Positive", syllables: 3, meaning: "bringing genuine pleasure and charm" },
  { word: "earnest", category: "Positive", syllables: 2, meaning: "sincere, heartfelt, and serious" },
  { word: "ecstatic", category: "Positive", syllables: 3, meaning: "overwhelmed with excitement or joy" },
  { word: "elated", category: "Positive", syllables: 3, meaning: "thrilled and lifted in spirits" },
  { word: "euphoric", category: "Positive", syllables: 3, meaning: "radiating intense happiness and wonder" },
  { word: "exuberant", category: "Positive", syllables: 3, meaning: "bursting with lively, joyful energy" },
  { word: "faithful", category: "Positive", syllables: 2, meaning: "loyal, steady, and trustworthy" },
  { word: "festive", category: "Positive", syllables: 2, meaning: "joyous and full of celebration" },
  { word: "gallant", category: "Positive", syllables: 2, meaning: "brave, noble, and courteous" },
  { word: "generous", category: "Positive", syllables: 3, meaning: "willing to give freely and kindly" },
  { word: "genial", category: "Positive", syllables: 2, meaning: "friendly, sunny, and welcoming" },
  { word: "glad", category: "Positive", syllables: 1, meaning: "pleased and grateful in the moment" },
  { word: "gleaming", category: "Positive", syllables: 2, meaning: "shining softly with polished warmth" },
  { word: "glorious", category: "Positive", syllables: 3, meaning: "worthy of admiration and wonder" },
  { word: "gracious", category: "Positive", syllables: 2, meaning: "kind, poised, and considerate" },
  { word: "grand", category: "Positive", syllables: 1, meaning: "impressive in scale or excellence" },
  { word: "grateful", category: "Positive", syllables: 2, meaning: "deeply appreciative of kindness" },
  { word: "halcyon", category: "Positive", syllables: 3, meaning: "peaceful, golden, and serene" },
  { word: "harmonious", category: "Positive", syllables: 3, meaning: "balanced and pleasantly united" },
  { word: "heartfelt", category: "Positive", syllables: 2, meaning: "deeply and genuinely felt" },
  { word: "hopeful", category: "Positive", syllables: 2, meaning: "optimistic about what comes next" },
  { word: "idyllic", category: "Positive", syllables: 3, meaning: "peacefully picturesque and untroubled" },
  { word: "jovial", category: "Positive", syllables: 3, meaning: "cheerful, hearty, and fun-loving" },
  { word: "joyful", category: "Positive", syllables: 2, meaning: "full of lively, open happiness" },
  { word: "jubilant", category: "Positive", syllables: 3, meaning: "celebrating a triumph with delight" },
  { word: "keen", category: "Positive", syllables: 1, meaning: "eager, sharp, and enthusiastic" },
  { word: "kind", category: "Positive", syllables: 1, meaning: "gentle, caring, and helpful" },
  { word: "lively", category: "Positive", syllables: 2, meaning: "energetic, animated, and spirited" },
  { word: "luminous", category: "Positive", syllables: 3, meaning: "glowing softly with inner clarity" },
  { word: "merry", category: "Positive", syllables: 2, meaning: "lighthearted and ready to laugh" },
  { word: "noble", category: "Positive", syllables: 2, meaning: "honorable in spirit and action" },
  { word: "optimistic", category: "Positive", syllables: 3, meaning: "expecting bright, favorable outcomes" },
  { word: "peaceful", category: "Positive", syllables: 2, meaning: "calm, steady, and free from strife" },
  { word: "radiant", category: "Positive", syllables: 3, meaning: "beaming with warmth and vitality" },
  { word: "resplendent", category: "Positive", syllables: 3, meaning: "splendid and richly impressive" },
  { word: "serene", category: "Positive", syllables: 2, meaning: "untroubled, clear, and tranquil" },
  { word: "sincere", category: "Positive", syllables: 2, meaning: "honest and free of pretense" },
  { word: "splendid", category: "Positive", syllables: 2, meaning: "magnificent and thoroughly pleasing" },
  { word: "stellar", category: "Positive", syllables: 2, meaning: "outstanding and impressively high quality" },
  { word: "sunny", category: "Positive", syllables: 2, meaning: "bright-spirited and warm" },
  { word: "thriving", category: "Positive", syllables: 2, meaning: "flourishing with strong momentum" },
  { word: "uplifting", category: "Positive", syllables: 3, meaning: "inspiring hope and higher spirits" },
  { word: "vibrant", category: "Positive", syllables: 2, meaning: "pulsing with color and life" },

  // ── Creative (52) ──────────────────────────────────────────────────────────
  { word: "abstract", category: "Creative", syllables: 2, meaning: "focused on form and idea over literal detail" },
  { word: "artful", category: "Creative", syllables: 2, meaning: "cleverly crafted with subtle skill" },
  { word: "artistic", category: "Creative", syllables: 3, meaning: "shaped by aesthetic taste and craft" },
  { word: "avant-garde", category: "Creative", syllables: 3, meaning: "boldly experimental and ahead of trends" },
  { word: "baroque", category: "Creative", syllables: 2, meaning: "ornate, dramatic, and richly detailed" },
  { word: "bohemian", category: "Creative", syllables: 3, meaning: "free-spirited and artistically unconventional" },
  { word: "cinematic", category: "Creative", syllables: 3, meaning: "sweeping and vivid like a film scene" },
  { word: "colorful", category: "Creative", syllables: 3, meaning: "lively, expressive, and full of flair" },
  { word: "cosmic", category: "Creative", syllables: 2, meaning: "vast, starry, and otherworldly" },
  { word: "crafty", category: "Creative", syllables: 2, meaning: "inventive and clever with solutions" },
  { word: "dreamy", category: "Creative", syllables: 2, meaning: "soft-edged, wistful, and imaginative" },
  { word: "dynamic", category: "Creative", syllables: 3, meaning: "full of motion, contrast, and drive" },
  { word: "eccentric", category: "Creative", syllables: 3, meaning: "charmingly quirky and offbeat" },
  { word: "eclectic", category: "Creative", syllables: 3, meaning: "blending ideas from many distinct sources" },
  { word: "electric", category: "Creative", syllables: 3, meaning: "charged with sudden creative spark" },
  { word: "enigmatic", category: "Creative", syllables: 3, meaning: "mysterious and intriguing to decode" },
  { word: "ephemeral", category: "Creative", syllables: 3, meaning: "fleeting, delicate, and briefly luminous" },
  { word: "ethereal", category: "Creative", syllables: 3, meaning: "airy, light, and almost unearthly" },
  { word: "evocative", category: "Creative", syllables: 3, meaning: "stirring vivid memories or feelings" },
  { word: "expressive", category: "Creative", syllables: 3, meaning: "conveying rich emotion effortlessly" },
  { word: "fanciful", category: "Creative", syllables: 3, meaning: "playfully imagined beyond everyday logic" },
  { word: "fantastic", category: "Creative", syllables: 3, meaning: "wildly imaginative or extraordinary" },
  { word: "fresh", category: "Creative", syllables: 1, meaning: "original, crisp, and newly conceived" },
  { word: "futuristic", category: "Creative", syllables: 3, meaning: "sleek and forward-looking in vision" },
  { word: "hypnotic", category: "Creative", syllables: 3, meaning: "drawing full, trancelike attention" },
  { word: "iconic", category: "Creative", syllables: 3, meaning: "instantly recognizable and era-defining" },
  { word: "imaginative", category: "Creative", syllables: 3, meaning: "rich in original ideas and stories" },
  { word: "ingenious", category: "Creative", syllables: 3, meaning: "brilliantly clever and inventive" },
  { word: "inspired", category: "Creative", syllables: 2, meaning: "sparked by sudden creative clarity" },
  { word: "inventive", category: "Creative", syllables: 3, meaning: "skilled at devising fresh concepts" },
  { word: "kaleidoscopic", category: "Creative", syllables: 3, meaning: "shifting in dazzling, complex patterns" },
  { word: "kinetic", category: "Creative", syllables: 3, meaning: "alive with rhythmic motion and pulse" },
  { word: "lyrical", category: "Creative", syllables: 3, meaning: "musical, flowing, and deeply poetic" },
  { word: "magical", category: "Creative", syllables: 3, meaning: "enchanting and full of quiet wonder" },
  { word: "melodic", category: "Creative", syllables: 3, meaning: "tuneful, smooth, and pleasing to hear" },
  { word: "mythic", category: "Creative", syllables: 2, meaning: "larger-than-life like an ancient legend" },
  { word: "novel", category: "Creative", syllables: 2, meaning: "freshly original and rarely seen" },
  { word: "offbeat", category: "Creative", syllables: 2, meaning: "refreshingly unusual and unexpected" },
  { word: "original", category: "Creative", syllables: 3, meaning: "firsthand, distinct, and uncopied" },
  { word: "ornate", category: "Creative", syllables: 2, meaning: "intricately decorated with flair" },
  { word: "playful", category: "Creative", syllables: 2, meaning: "lighthearted, witty, and spirited" },
  { word: "poetic", category: "Creative", syllables: 3, meaning: "gracefully rhythmic and evocative" },
  { word: "quixotic", category: "Creative", syllables: 3, meaning: "romantically idealistic and bold" },
  { word: "sculptural", category: "Creative", syllables: 3, meaning: "shaped with striking three-dimensional poise" },
  { word: "sleek", category: "Creative", syllables: 1, meaning: "streamlined, smooth, and modern" },
  { word: "surreal", category: "Creative", syllables: 2, meaning: "dreamlike, uncanny, and strange" },
  { word: "timeless", category: "Creative", syllables: 2, meaning: "classic and untouched by passing trends" },
  { word: "unconventional", category: "Creative", syllables: 3, meaning: "breaking comfortably from standard rules" },
  { word: "visionary", category: "Creative", syllables: 3, meaning: "imagining bold futures before others" },
  { word: "vivid", category: "Creative", syllables: 2, meaning: "intense, sharp, and immediately memorable" },
  { word: "whimsical", category: "Creative", syllables: 3, meaning: "playfully quaint and full of charm" },
  { word: "zesty", category: "Creative", syllables: 2, meaning: "snappy, lively, and full of spark" },

  // ── Descriptive (52) ───────────────────────────────────────────────────────
  { word: "amber", category: "Descriptive", syllables: 2, meaning: "warm golden-brown like fossilized resin" },
  { word: "ancient", category: "Descriptive", syllables: 2, meaning: "belonging to the very distant past" },
  { word: "arid", category: "Descriptive", syllables: 2, meaning: "parched and lacking moisture" },
  { word: "azure", category: "Descriptive", syllables: 2, meaning: "clear, vivid sky-blue in tone" },
  { word: "brisk", category: "Descriptive", syllables: 1, meaning: "crisp, invigorating, and quick" },
  { word: "brittle", category: "Descriptive", syllables: 2, meaning: "hard yet fragile and prone to snap" },
  { word: "bronze", category: "Descriptive", syllables: 1, meaning: "metallic warm copper-brown" },
  { word: "cavernous", category: "Descriptive", syllables: 3, meaning: "vast, hollow, and echoing inside" },
  { word: "cobalt", category: "Descriptive", syllables: 2, meaning: "deep, saturated royal blue" },
  { word: "compact", category: "Descriptive", syllables: 2, meaning: "neatly packed into a small space" },
  { word: "crisp", category: "Descriptive", syllables: 1, meaning: "clean, sharp, and refreshingly cool" },
  { word: "crystalline", category: "Descriptive", syllables: 3, meaning: "clear and sparkling like cut crystal" },
  { word: "dappled", category: "Descriptive", syllables: 2, meaning: "spotted with soft patches of light" },
  { word: "dense", category: "Descriptive", syllables: 1, meaning: "thickly packed and weighty" },
  { word: "dewy", category: "Descriptive", syllables: 2, meaning: "freshly glistening with morning moisture" },
  { word: "emerald", category: "Descriptive", syllables: 3, meaning: "rich, jewel-bright forest green" },
  { word: "feathery", category: "Descriptive", syllables: 3, meaning: "soft, airy, and weightless to the touch" },
  { word: "fluffy", category: "Descriptive", syllables: 2, meaning: "light, plush, and cloud-soft" },
  { word: "frosted", category: "Descriptive", syllables: 2, meaning: "lightly coated in icy shimmer" },
  { word: "gilded", category: "Descriptive", syllables: 2, meaning: "trimmed or brushed with bright gold" },
  { word: "glossy", category: "Descriptive", syllables: 2, meaning: "smooth, shiny, and light-reflecting" },
  { word: "gnarled", category: "Descriptive", syllables: 1, meaning: "knotted, twisted, and weather-worn" },
  { word: "golden", category: "Descriptive", syllables: 2, meaning: "glowing with warm yellow richness" },
  { word: "grainy", category: "Descriptive", syllables: 2, meaning: "textured with fine visible specks" },
  { word: "hazy", category: "Descriptive", syllables: 2, meaning: "softened by mist, heat, or distance" },
  { word: "iridescent", category: "Descriptive", syllables: 3, meaning: "shifting colors as the angle changes" },
  { word: "jagged", category: "Descriptive", syllables: 2, meaning: "rough-edged with sharp uneven points" },
  { word: "lush", category: "Descriptive", syllables: 1, meaning: "rich, abundant, and vibrantly green" },
  { word: "matte", category: "Descriptive", syllables: 1, meaning: "smooth and flat without glare" },
  { word: "metallic", category: "Descriptive", syllables: 3, meaning: "cool and gleaming like polished alloy" },
  { word: "misty", category: "Descriptive", syllables: 2, meaning: "veiled in soft drifting vapor" },
  { word: "mossy", category: "Descriptive", syllables: 2, meaning: "cushioned in damp velvet-green growth" },
  { word: "narrow", category: "Descriptive", syllables: 2, meaning: "slim in width with close sides" },
  { word: "ochre", category: "Descriptive", syllables: 2, meaning: "earthy, sunbaked yellow-orange" },
  { word: "opaque", category: "Descriptive", syllables: 2, meaning: "solid and impossible to see through" },
  { word: "pastel", category: "Descriptive", syllables: 2, meaning: "pale, soft, and gently muted in hue" },
  { word: "pebbled", category: "Descriptive", syllables: 2, meaning: "dotted with small rounded stones" },
  { word: "plush", category: "Descriptive", syllables: 1, meaning: "thick, velvety, and richly cushioned" },
  { word: "polished", category: "Descriptive", syllables: 2, meaning: "buffed to a refined, smooth sheen" },
  { word: "quaint", category: "Descriptive", syllables: 1, meaning: "attractively old-fashioned and cozy" },
  { word: "rugged", category: "Descriptive", syllables: 2, meaning: "rough, sturdy, and built to endure" },
  { word: "rustic", category: "Descriptive", syllables: 2, meaning: "charmingly simple and countryside-worn" },
  { word: "scarlet", category: "Descriptive", syllables: 2, meaning: "vivid, intense red with warm fire" },
  { word: "silky", category: "Descriptive", syllables: 2, meaning: "glidingly soft and fine in texture" },
  { word: "sprawling", category: "Descriptive", syllables: 2, meaning: "spreading wide in an open sweep" },
  { word: "stark", category: "Descriptive", syllables: 1, meaning: "bare, sharp, and strikingly plain" },
  { word: "tactile", category: "Descriptive", syllables: 2, meaning: "inviting touch with noticeable texture" },
  { word: "translucent", category: "Descriptive", syllables: 3, meaning: "letting soft diffused light pass through" },
  { word: "velvety", category: "Descriptive", syllables: 3, meaning: "deeply soft, rich, and smooth" },
  { word: "verdant", category: "Descriptive", syllables: 2, meaning: "freshly blanketed in bright greenery" },
  { word: "weathered", category: "Descriptive", syllables: 2, meaning: "shaped and softened by wind and time" },
  { word: "winding", category: "Descriptive", syllables: 2, meaning: "curving gracefully back and forth" },

  // ── Personality (52) ───────────────────────────────────────────────────────
  { word: "adaptable", category: "Personality", syllables: 3, meaning: "quick to adjust to changing situations" },
  { word: "ambitious", category: "Personality", syllables: 3, meaning: "driven by bold goals and determination" },
  { word: "analytical", category: "Personality", syllables: 3, meaning: "methodical in breaking down problems" },
  { word: "assertive", category: "Personality", syllables: 3, meaning: "confident and clear when stating needs" },
  { word: "astute", category: "Personality", syllables: 2, meaning: "perceptive and sharp in judgment" },
  { word: "bold", category: "Personality", syllables: 1, meaning: "fearless and ready to take initiative" },
  { word: "brave", category: "Personality", syllables: 1, meaning: "steady in the face of fear or risk" },
  { word: "calm", category: "Personality", syllables: 1, meaning: "composed and unshaken under pressure" },
  { word: "candid", category: "Personality", syllables: 2, meaning: "open, direct, and refreshingly honest" },
  { word: "charismatic", category: "Personality", syllables: 3, meaning: "naturally magnetic and inspiring to others" },
  { word: "clever", category: "Personality", syllables: 2, meaning: "quick-witted and sharp in thinking" },
  { word: "compassionate", category: "Personality", syllables: 3, meaning: "moved to care deeply for others" },
  { word: "confident", category: "Personality", syllables: 3, meaning: "assured in one's voice and abilities" },
  { word: "curious", category: "Personality", syllables: 3, meaning: "eager to ask questions and learn" },
  { word: "decisive", category: "Personality", syllables: 3, meaning: "able to choose firmly without stalling" },
  { word: "diligent", category: "Personality", syllables: 3, meaning: "careful, steady, and thorough in effort" },
  { word: "diplomatic", category: "Personality", syllables: 3, meaning: "tactful when navigating delicate moments" },
  { word: "empathetic", category: "Personality", syllables: 3, meaning: "tuned in to what others feel" },
  { word: "fearless", category: "Personality", syllables: 2, meaning: "unafraid to tackle tough challenges" },
  { word: "fierce", category: "Personality", syllables: 1, meaning: "passionate, intense, and unwavering" },
  { word: "focused", category: "Personality", syllables: 2, meaning: "locked in with clear attention" },
  { word: "frank", category: "Personality", syllables: 1, meaning: "straightforward and plainspoken" },
  { word: "gentle", category: "Personality", syllables: 2, meaning: "mild, tender, and patient with others" },
  { word: "grounded", category: "Personality", syllables: 2, meaning: "practical, steady, and down-to-earth" },
  { word: "humble", category: "Personality", syllables: 2, meaning: "modest and unpretentious about success" },
  { word: "independent", category: "Personality", syllables: 3, meaning: "self-reliant and comfortable leading oneself" },
  { word: "insightful", category: "Personality", syllables: 3, meaning: "able to spot deeper truths quickly" },
  { word: "intuitive", category: "Personality", syllables: 3, meaning: "guided by sharp instinct and perception" },
  { word: "loyal", category: "Personality", syllables: 2, meaning: "steadfastly devoted to people and values" },
  { word: "meticulous", category: "Personality", syllables: 3, meaning: "attentive to every small detail" },
  { word: "modest", category: "Personality", syllables: 2, meaning: "unassuming and quietly capable" },
  { word: "observant", category: "Personality", syllables: 3, meaning: "quick to notice subtle details" },
  { word: "outgoing", category: "Personality", syllables: 3, meaning: "sociable and energized by people" },
  { word: "patient", category: "Personality", syllables: 2, meaning: "willing to wait calmly without rushing" },
  { word: "perceptive", category: "Personality", syllables: 3, meaning: "keenly aware of nuances and moods" },
  { word: "persistent", category: "Personality", syllables: 3, meaning: "continuing steadily despite obstacles" },
  { word: "poised", category: "Personality", syllables: 1, meaning: "gracefully self-assured and balanced" },
  { word: "pragmatic", category: "Personality", syllables: 3, meaning: "focused on realistic, workable results" },
  { word: "reliable", category: "Personality", syllables: 3, meaning: "consistently dependable when it counts" },
  { word: "resilient", category: "Personality", syllables: 3, meaning: "strong enough to recover from setbacks" },
  { word: "resourceful", category: "Personality", syllables: 3, meaning: "good at finding smart ways forward" },
  { word: "sharp", category: "Personality", syllables: 1, meaning: "mentally alert and quick on the uptake" },
  { word: "spontaneous", category: "Personality", syllables: 3, meaning: "ready to embrace sudden adventures" },
  { word: "steadfast", category: "Personality", syllables: 2, meaning: "firmly loyal and unwavering in resolve" },
  { word: "stoic", category: "Personality", syllables: 2, meaning: "calmly enduring hardship without complaint" },
  { word: "tactful", category: "Personality", syllables: 2, meaning: "careful to speak with grace and sensitivity" },
  { word: "tenacious", category: "Personality", syllables: 3, meaning: "holding firmly to a goal until done" },
  { word: "thoughtful", category: "Personality", syllables: 2, meaning: "reflective and considerate of others" },
  { word: "witty", category: "Personality", syllables: 2, meaning: "clever and quick with smart humor" },
  { word: "xenial", category: "Personality", syllables: 3, meaning: "hospitable and warm toward guests" },
  { word: "youthful", category: "Personality", syllables: 2, meaning: "fresh-minded, agile, and full of vigor" },
  { word: "zealous", category: "Personality", syllables: 2, meaning: "intensely passionate and dedicated" },

  // ── Dark-Moody (52) ────────────────────────────────────────────────────────
  { word: "abyssal", category: "Dark-Moody", syllables: 3, meaning: "unfathomably deep and pitch-dark" },
  { word: "ashen", category: "Dark-Moody", syllables: 2, meaning: "pale gray and drained of warmth" },
  { word: "bleak", category: "Dark-Moody", syllables: 1, meaning: "cold, bare, and short on comfort" },
  { word: "brooding", category: "Dark-Moody", syllables: 2, meaning: "wrapped in heavy, quiet intensity" },
  { word: "chilling", category: "Dark-Moody", syllables: 2, meaning: "sending a sudden cold shiver" },
  { word: "cloaked", category: "Dark-Moody", syllables: 1, meaning: "hidden behind shadows or secrecy" },
  { word: "cryptic", category: "Dark-Moody", syllables: 2, meaning: "coded, shadowy, and hard to decipher" },
  { word: "cursed", category: "Dark-Moody", syllables: 1, meaning: "haunted by eerie misfortune" },
  { word: "dismal", category: "Dark-Moody", syllables: 2, meaning: "dreary, dim, and heavy-spirited" },
  { word: "dread", category: "Dark-Moody", syllables: 1, meaning: "charged with looming awe or unease" },
  { word: "dreary", category: "Dark-Moody", syllables: 2, meaning: "gray, monotonous, and overcast" },
  { word: "dusky", category: "Dark-Moody", syllables: 2, meaning: "dimmed to deep twilight tones" },
  { word: "eerie", category: "Dark-Moody", syllables: 2, meaning: "uncannily strange and spine-tingling" },
  { word: "eldritch", category: "Dark-Moody", syllables: 2, meaning: "weird, ancient, and otherworldly" },
  { word: "faded", category: "Dark-Moody", syllables: 2, meaning: "softly dimmed by age and memory" },
  { word: "fatal", category: "Dark-Moody", syllables: 2, meaning: "carrying decisive, irreversible weight" },
  { word: "feral", category: "Dark-Moody", syllables: 2, meaning: "untamed, raw, and wild-eyed" },
  { word: "forlorn", category: "Dark-Moody", syllables: 2, meaning: "lonely, forsaken, and quietly sad" },
  { word: "forsaken", category: "Dark-Moody", syllables: 3, meaning: "abandoned and left to silence" },
  { word: "frosty", category: "Dark-Moody", syllables: 2, meaning: "distant, chilly, and austere" },
  { word: "gaunt", category: "Dark-Moody", syllables: 1, meaning: "lean, hollow-cheeked, and stark" },
  { word: "ghostly", category: "Dark-Moody", syllables: 2, meaning: "pale, faint, and phantom-like" },
  { word: "gloomy", category: "Dark-Moody", syllables: 2, meaning: "dimly lit and weighted with shadow" },
  { word: "gothic", category: "Dark-Moody", syllables: 2, meaning: "darkly romantic and medieval in mood" },
  { word: "grave", category: "Dark-Moody", syllables: 1, meaning: "solemn, weighty, and deeply serious" },
  { word: "grim", category: "Dark-Moody", syllables: 1, meaning: "stern, unyielding, and severe" },
  { word: "haunted", category: "Dark-Moody", syllables: 2, meaning: "lingering with ghosts or old memories" },
  { word: "hollow", category: "Dark-Moody", syllables: 2, meaning: "empty inside with a muted echo" },
  { word: "inky", category: "Dark-Moody", syllables: 2, meaning: "jet-black and velvet-dark like ink" },
  { word: "lurid", category: "Dark-Moody", syllables: 2, meaning: "glaringly dramatic and unsettling" },
  { word: "macabre", category: "Dark-Moody", syllables: 3, meaning: "eerily fascinated with the grim" },
  { word: "melancholy", category: "Dark-Moody", syllables: 3, meaning: "tinged with poetic, lingering sadness" },
  { word: "midnight", category: "Dark-Moody", syllables: 2, meaning: "deeply nocturnal and pitch-blue" },
  { word: "mournful", category: "Dark-Moody", syllables: 2, meaning: "softly grieving and elegiac" },
  { word: "murky", category: "Dark-Moody", syllables: 2, meaning: "clouded, dim, and hard to read" },
  { word: "nocturnal", category: "Dark-Moody", syllables: 3, meaning: "alive and active in the dark hours" },
  { word: "obsidian", category: "Dark-Moody", syllables: 3, meaning: "glassy, sharp, and volcanic black" },
  { word: "ominous", category: "Dark-Moody", syllables: 3, meaning: "hinting that trouble waits ahead" },
  { word: "overcast", category: "Dark-Moody", syllables: 3, meaning: "blanketed under low storm clouds" },
  { word: "pale", category: "Dark-Moody", syllables: 1, meaning: "faintly lit and drained of color" },
  { word: "pensive", category: "Dark-Moody", syllables: 2, meaning: "lost in quiet, wistful thought" },
  { word: "phantom", category: "Dark-Moody", syllables: 2, meaning: "spectral, fleeting, and hard to grasp" },
  { word: "shadowy", category: "Dark-Moody", syllables: 3, meaning: "half-hidden in shifting dark outlines" },
  { word: "sinister", category: "Dark-Moody", syllables: 3, meaning: "menacing with quiet, hidden threat" },
  { word: "somber", category: "Dark-Moody", syllables: 2, meaning: "subdued, dark-toned, and solemn" },
  { word: "spectral", category: "Dark-Moody", syllables: 2, meaning: "shimmering like an apparition" },
  { word: "stormy", category: "Dark-Moody", syllables: 2, meaning: "turbulent, charged, and unpredictable" },
  { word: "sullen", category: "Dark-Moody", syllables: 2, meaning: "quietly resentful and overcast" },
  { word: "tempestuous", category: "Dark-Moody", syllables: 3, meaning: "fiercely emotional like a gale" },
  { word: "uncanny", category: "Dark-Moody", syllables: 3, meaning: "strangely familiar yet unsettling" },
  { word: "veiled", category: "Dark-Moody", syllables: 1, meaning: "obscured behind a thin layer of mystery" },
  { word: "wistful", category: "Dark-Moody", syllables: 2, meaning: "gently yearning for something distant" },
];

export interface AdjectiveFilter {
  category: AdjectiveCategory | "all";
  letter: string | "all";
  syllables: SyllableBucket | "all";
}

export function filterAdjectives(filter: AdjectiveFilter): AdjectiveEntry[] {
  const targetLetter = filter.letter === "all" ? null : filter.letter.toLowerCase();
  return ALL_ADJECTIVES.filter((entry) => {
    if (filter.category !== "all" && entry.category !== filter.category) return false;
    if (targetLetter && !entry.word.toLowerCase().startsWith(targetLetter)) return false;
    if (filter.syllables !== "all" && entry.syllables !== filter.syllables) return false;
    return true;
  });
}

export function drawAdjectives(
  pool: readonly AdjectiveEntry[],
  count: number,
  usedWords: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: AdjectiveEntry[]; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) return { drawn: [], nextUsed: [], reshuffled: false };
  const safeCount = Math.max(1, Math.min(20, Math.min(count, pool.length)));
  const usedSet = new Set(usedWords);
  let candidates = noRepeat ? pool.filter((a) => !usedSet.has(a.word)) : [...pool];
  let nextUsed = noRepeat ? [...usedWords] : [];
  let reshuffled = false;

  if (candidates.length < safeCount) {
    candidates = [...pool];
    nextUsed = [];
    reshuffled = noRepeat;
  }

  const copy = [...candidates];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const drawn = copy.slice(0, safeCount);
  if (noRepeat) {
    nextUsed = [...nextUsed, ...drawn.map((a) => a.word)];
  }
  return { drawn, nextUsed, reshuffled };
}
