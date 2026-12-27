// Zero-AI, browser-local Old Norse (Old West Norse / Viking Age & Icelandic
// Saga era, c. 800–1350 CE) lexicon, phrase, and Younger Futhark runic engine.
// Based on normalized Old Icelandic / Old West Norse forms attested in
// public-domain lexicons (Geir T. Zoëga & Cleasby–Vigfússon).

import {
  createHistoricalTranslator,
  type LexiconEntry,
  type PhraseEntry,
} from "./historicalEngine";

export const OLD_NORSE_SPECIAL_CHARS = [
  { char: "þ", label: "thorn (th in thin)" },
  { char: "ð", label: "eth (th in this)" },
  { char: "æ", label: "ash (a in bat)" },
  { char: "ø", label: "slashed o (German ö)" },
  { char: "ǫ", label: "o-ogonek (aw in law)" },
  { char: "á", label: "long a (ah)" },
  { char: "é", label: "long e (ay)" },
  { char: "í", label: "long i (ee)" },
  { char: "ó", label: "long o (oh)" },
  { char: "ú", label: "long u (oo)" },
  { char: "ý", label: "long y (rounded ee)" },
] as const;

export const OLD_NORSE_PRESETS = [
  { label: "Saga greeting", text: "Hello, my friend! Welcome to the hall." },
  { label: "To Valhalla", text: "Victory or death! To Valhalla with sword and shield." },
  { label: "Winter & sea", text: "Winter is coming across the cold sea and fjord." },
  { label: "Mythology", text: "Odin and Thor watch over Midgard beneath the world tree." },
  { label: "Toast", text: "Cheers! Drink mead and sing the saga of the wolf and raven." },
  { label: "Reverse (ON → EN)", text: "Heill ok sæll, vinr minn! Til Valhallar!", direction: "toEnglish" as const },
];

export const OLD_NORSE_PHRASES: PhraseEntry[] = [
  { en: "good morning", target: "góðan morgin", pronunciation: "GOH-thahn MOR-gin", note: "Accusative morning greeting", category: "Greetings" },
  { en: "good day", target: "góðan dag", pronunciation: "GOH-thahn dahg", note: "Standard saga daytime greeting", category: "Greetings" },
  { en: "good evening", target: "góðan aptan", pronunciation: "GOH-thahn AHP-tahn", note: "Evening greeting", category: "Greetings" },
  { en: "good night", target: "góða nótt", pronunciation: "GOH-thah nohtt", note: "Feminine accusative parting", category: "Greetings" },
  { en: "thank you", target: "þakka þér", pronunciation: "THAHK-kah thayr", note: "Literally '(I) thank thee' (dative)", category: "Greetings" },
  { en: "my name is", target: "ek heiti", pronunciation: "ek HAY-tee", note: "From heita ('to be called')", category: "Greetings" },
  { en: "what is your name", target: "hvat heitir þú", pronunciation: "hvaht HAY-tir thoo", note: "Standard Old Norse introduction", category: "Greetings" },
  { en: "how are you", target: "hversu hefir þú", pronunciation: "HVER-soo HEH-vir thoo", note: "Literally 'how holdest thou?'", category: "Greetings" },
  { en: "i love you", target: "ek elska þik", pronunciation: "ek EL-skah thik", note: "First-person present + accusative", category: "Greetings" },
  { en: "hail and well met", enAliases: ["be well", "hail to you"], target: "heill ok sæll", pronunciation: "hayl ok saal", note: "Classic saga greeting ('whole and blessed')", category: "Greetings" },
  { en: "fare well", enAliases: ["fare thee well", "go well"], target: "far vel", pronunciation: "fahr vel", note: "Imperative farewell", category: "Greetings" },
  { en: "my friend", target: "vinr minn", pronunciation: "vin-r min", note: "Old Norse places possessives after the noun", category: "Greetings" },
  { en: "to valhalla", enAliases: ["until valhalla"], target: "til Valhallar", pronunciation: "til VAHL-hahl-lahr", note: "Genitive case after 'til'", category: "Battle & Myth" },
  { en: "by odin", target: "við Óðin", pronunciation: "vith OH-thin", note: "Oath formula", category: "Battle & Myth" },
  { en: "by thor", target: "við Þór", pronunciation: "vith thohr", note: "Oath formula", category: "Battle & Myth" },
  { en: "victory or death", target: "sigr eða dauði", pronunciation: "SI-gr EH-thah DOW-thee", note: "Battle cry", category: "Battle & Myth" },
  { en: "shield wall", target: "skjaldborg", pronunciation: "SKYAHLD-borg", note: "Literally 'shield-fortress'", category: "Battle & Myth" },
  { en: "shield maiden", target: "skjaldmær", pronunciation: "SKYAHLD-maar", note: "Compound noun from saga literature", category: "Battle & Myth" },
  { en: "world tree", target: "Yggdrasill", pronunciation: "IG-drah-sil", note: "Cosmic ash tree of Norse myth", category: "Battle & Myth" },
  { en: "twilight of the gods", enAliases: ["fate of the gods"], target: "Ragnarǫk", pronunciation: "RAHG-nah-rok", note: "Literally 'doom/fate of the powers'", category: "Battle & Myth" },
  { en: "sea king", target: "sækonungr", pronunciation: "SAA-koh-noon-gr", note: "Title of a Viking fleet chieftain", category: "Battle & Myth" },
  { en: "winter is coming", target: "vetr kemr", pronunciation: "VET-r KEM-r", note: "Present tense of koma ('to come')", category: "Nature" },
  { en: "do not fear", enAliases: ["fear not"], target: "óttask eigi", pronunciation: "OHT-tahsk AY-gee", note: "Reflexive negative imperative", category: "Battle & Myth" },
  { en: "stand fast", target: "stǫnd fast", pronunciation: "stond fahst", note: "Imperative battle stance", category: "Battle & Myth" },
  { en: "watch over", target: "vaka yfir", pronunciation: "VAH-kah EE-vir", note: "Literally 'keep vigil over'", category: "Verbs & Actions" },
  { en: "in the north", target: "í norðri", pronunciation: "ee NOR-three", note: "Dative directional phrase", category: "Nature" },
  { en: "across the sea", target: "yfir haf", pronunciation: "EE-vir hahv", note: "Accusative directional phrase", category: "Nature" },
  { en: "to the hall", target: "til hallar", pronunciation: "til HAHL-lahr", note: "Genitive after 'til'", category: "Battle & Myth" },
  { en: "in the hall", target: "í hǫllu", pronunciation: "ee HOL-loo", note: "Dative singular of hǫll", category: "Battle & Myth" },
  { en: "by the sword", target: "með sverði", pronunciation: "meth SVER-thee", note: "Instrumental dative", category: "Battle & Myth" },
  { en: "long ago", enAliases: ["in olden days"], target: "í fornǫld", pronunciation: "ee FORN-old", note: "Literally 'in the ancient age'", category: "Everyday & Qualities" },
  { en: "for ever", enAliases: ["forever and ever"], target: "æ ok æ", pronunciation: "aa ok aa", note: "Poetic reduplication for eternity", category: "Everyday & Qualities" },
  { en: "i am", target: "ek em", pronunciation: "ek em", note: "First-person singular present of vera", category: "Verbs & Actions" },
  { en: "you are", target: "þú ert", pronunciation: "thoo ert", note: "Second-person singular present", category: "Verbs & Actions" },
  { en: "we are", target: "vér erum", pronunciation: "vayr EH-room", note: "First-person plural present", category: "Verbs & Actions" },
  { en: "they are", target: "þeir eru", pronunciation: "thayr EH-roo", note: "Third-person plural present", category: "Verbs & Actions" },
  { en: "he is", target: "hann er", pronunciation: "hahn er", note: "Third-person masculine singular", category: "Verbs & Actions" },
  { en: "she is", target: "hon er", pronunciation: "hohn er", note: "Third-person feminine singular", category: "Verbs & Actions" },
  { en: "it is", target: "þat er", pronunciation: "thaht er", note: "Third-person neuter singular", category: "Verbs & Actions" },
  { en: "there is", target: "þar er", pronunciation: "thahr er", note: "Existential clause", category: "Verbs & Actions" },
  { en: "do not", target: "eigi", pronunciation: "AY-gee", note: "Standard Old Norse negation adverb", category: "Verbs & Actions" },
  { en: "does not", target: "eigi", pronunciation: "AY-gee", note: "Standard Old Norse negation adverb", category: "Verbs & Actions" },
  { en: "will not", target: "mun eigi", pronunciation: "moon AY-gee", note: "Future auxiliary + negation", category: "Verbs & Actions" },
  { en: "can not", target: "má eigi", pronunciation: "mow AY-gee", note: "Modal verb + negation", category: "Verbs & Actions" },
];

export const OLD_NORSE_LEXICON: LexiconEntry[] = [
  // Greetings & Interjections
  { en: "hello", enAliases: ["hi", "hail", "greetings"], target: "heill", targetAliases: ["heilir", "heil"], pronunciation: "hayl", pos: "interjection", category: "Greetings", note: "Literally 'whole / healthy'" },
  { en: "goodbye", enAliases: ["farewell", "bye"], target: "far vel", pronunciation: "fahr vel", pos: "interjection", category: "Greetings" },
  { en: "welcome", target: "velkominn", pronunciation: "VEL-koh-min", pos: "adjective", category: "Greetings" },
  { en: "cheers", enAliases: ["skol", "toast"], target: "skál", pronunciation: "skahl", pos: "interjection", category: "Greetings", note: "Literally 'bowl / drinking cup'" },
  { en: "thanks", enAliases: ["thank", "gratitude"], target: "þǫkk", pronunciation: "thok", pos: "noun (f.)", category: "Greetings" },
  { en: "please", target: "vinsamliga", pronunciation: "VIN-sahm-lee-gah", pos: "adverb", category: "Greetings" },
  { en: "sorry", target: "fyrirgef mér", pronunciation: "FEE-rir-gev mayr", pos: "phrase", category: "Greetings", note: "Literally 'forgive me'" },
  { en: "yes", enAliases: ["yea", "indeed"], target: "já", pronunciation: "yow", pos: "adverb", category: "Greetings" },
  { en: "no", enAliases: ["nay"], target: "nei", pronunciation: "nay", pos: "adverb", category: "Greetings" },
  { en: "listen", enAliases: ["hark"], target: "hlýð", pronunciation: "hleeth", pos: "verb (imp.)", category: "Greetings" },

  // Pronouns, Determiners, Conjunctions & Prepositions
  { en: "i", target: "ek", pronunciation: "ek", pos: "pronoun", category: "People & Kin" },
  { en: "me", target: "mik", targetAliases: ["mér"], pronunciation: "mik", pos: "pronoun", category: "People & Kin" },
  { en: "my", enAliases: ["mine"], target: "minn", targetAliases: ["mín", "mitt"], pronunciation: "min", pos: "determiner", category: "People & Kin" },
  { en: "you", enAliases: ["thou", "thee", "ye"], target: "þú", targetAliases: ["þik", "þér", "ér"], pronunciation: "thoo", pos: "pronoun", category: "People & Kin" },
  { en: "your", enAliases: ["thy", "thine"], target: "þinn", targetAliases: ["þín", "þitt"], pronunciation: "thin", pos: "determiner", category: "People & Kin" },
  { en: "he", target: "hann", pronunciation: "hahn", pos: "pronoun", category: "People & Kin" },
  { en: "him", target: "hann", targetAliases: ["honum"], pronunciation: "hahn", pos: "pronoun", category: "People & Kin" },
  { en: "his", target: "hans", pronunciation: "hahns", pos: "determiner", category: "People & Kin" },
  { en: "she", target: "hon", pronunciation: "hohn", pos: "pronoun", category: "People & Kin" },
  { en: "her", target: "hana", targetAliases: ["hennar", "henni"], pronunciation: "HAH-nah", pos: "pronoun", category: "People & Kin" },
  { en: "it", target: "þat", pronunciation: "thaht", pos: "pronoun", category: "Everyday & Qualities" },
  { en: "its", target: "þess", pronunciation: "thes", pos: "determiner", category: "Everyday & Qualities" },
  { en: "we", target: "vér", pronunciation: "vayr", pos: "pronoun", category: "People & Kin" },
  { en: "us", target: "oss", pronunciation: "os", pos: "pronoun", category: "People & Kin" },
  { en: "our", target: "várr", targetAliases: ["vár", "várt"], pronunciation: "vahrr", pos: "determiner", category: "People & Kin" },
  { en: "they", target: "þeir", targetAliases: ["þær", "þau"], pronunciation: "thayr", pos: "pronoun", category: "People & Kin" },
  { en: "them", target: "þá", targetAliases: ["þeim"], pronunciation: "thah", pos: "pronoun", category: "People & Kin" },
  { en: "their", target: "þeira", pronunciation: "THAY-rah", pos: "determiner", category: "People & Kin" },
  { en: "the", target: "inn", targetAliases: ["hin", "hit", "hinn"], pronunciation: "in", pos: "article", category: "Everyday & Qualities", note: "Free-standing article (often suffixed in Old Norse, e.g. úlfrinn)" },
  { en: "a", enAliases: ["an"], target: "einn", targetAliases: ["ein", "eitt"], pronunciation: "ayn", pos: "determiner", category: "Everyday & Qualities" },
  { en: "this", target: "þessi", targetAliases: ["þetta"], pronunciation: "THES-see", pos: "determiner", category: "Everyday & Qualities" },
  { en: "that", target: "sá", targetAliases: ["sú", "þat"], pronunciation: "sah", pos: "determiner", category: "Everyday & Qualities" },
  { en: "who", target: "hverr", pronunciation: "hverr", pos: "pronoun", category: "Everyday & Qualities" },
  { en: "what", target: "hvat", pronunciation: "hvaht", pos: "pronoun", category: "Everyday & Qualities" },
  { en: "where", target: "hvar", pronunciation: "hvahr", pos: "adverb", category: "Everyday & Qualities" },
  { en: "when", target: "hvenær", pronunciation: "HVEH-naar", pos: "adverb", category: "Everyday & Qualities" },
  { en: "why", target: "hví", pronunciation: "hvee", pos: "adverb", category: "Everyday & Qualities" },
  { en: "how", target: "hversu", pronunciation: "HVER-soo", pos: "adverb", category: "Everyday & Qualities" },
  { en: "and", target: "ok", pronunciation: "ok", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "or", target: "eða", pronunciation: "EH-thah", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "but", target: "en", pronunciation: "en", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "if", target: "ef", pronunciation: "ev", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "because", target: "því at", pronunciation: "thvee aht", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "not", target: "eigi", targetAliases: ["ekki"], pronunciation: "AY-gee", pos: "adverb", category: "Everyday & Qualities" },
  { en: "in", enAliases: ["into"], target: "í", pronunciation: "ee", pos: "preposition", category: "Everyday & Qualities" },
  { en: "on", enAliases: ["upon"], target: "á", pronunciation: "ah", pos: "preposition", category: "Everyday & Qualities" },
  { en: "of", enAliases: ["from"], target: "af", targetAliases: ["frá"], pronunciation: "ahv", pos: "preposition", category: "Everyday & Qualities" },
  { en: "to", target: "til", pronunciation: "til", pos: "preposition", category: "Everyday & Qualities" },
  { en: "for", target: "fyrir", pronunciation: "FEE-rir", pos: "preposition", category: "Everyday & Qualities" },
  { en: "with", target: "með", pronunciation: "meth", pos: "preposition", category: "Everyday & Qualities" },
  { en: "by", enAliases: ["against"], target: "við", pronunciation: "vith", pos: "preposition", category: "Everyday & Qualities" },
  { en: "at", target: "at", pronunciation: "aht", pos: "preposition", category: "Everyday & Qualities" },
  { en: "under", enAliases: ["beneath"], target: "undir", pronunciation: "OON-dir", pos: "preposition", category: "Everyday & Qualities" },
  { en: "over", enAliases: ["above", "across"], target: "yfir", pronunciation: "EE-vir", pos: "preposition", category: "Everyday & Qualities" },
  { en: "through", target: "gegnum", pronunciation: "GEG-noom", pos: "preposition", category: "Everyday & Qualities" },
  { en: "before", target: "áðr", pronunciation: "AH-thr", pos: "preposition", category: "Everyday & Qualities" },
  { en: "after", target: "eptir", pronunciation: "EP-tir", pos: "preposition", category: "Everyday & Qualities" },
  { en: "between", enAliases: ["among"], target: "milli", pronunciation: "MIL-lee", pos: "preposition", category: "Everyday & Qualities" },
  { en: "without", target: "án", pronunciation: "ahn", pos: "preposition", category: "Everyday & Qualities" },
  { en: "as", enAliases: ["like"], target: "sem", targetAliases: ["svá"], pronunciation: "sem", pos: "conjunction", category: "Everyday & Qualities" },
  { en: "then", target: "þá", pronunciation: "thah", pos: "adverb", category: "Everyday & Qualities" },
  { en: "all", enAliases: ["every"], target: "allr", targetAliases: ["allir", "allt"], pronunciation: "ahl-r", pos: "adjective", category: "Everyday & Qualities" },
  { en: "many", enAliases: ["much"], target: "margr", targetAliases: ["margir"], pronunciation: "MAHR-gr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "some", target: "nokkurr", pronunciation: "NOK-koorr", pos: "determiner", category: "Everyday & Qualities" },
  { en: "none", enAliases: ["nothing"], target: "engi", targetAliases: ["ekki"], pronunciation: "EN-gee", pos: "pronoun", category: "Everyday & Qualities" },
  { en: "only", target: "einn", pronunciation: "ayn", pos: "adverb", category: "Everyday & Qualities" },
  { en: "very", target: "mjǫk", pronunciation: "myok", pos: "adverb", category: "Everyday & Qualities" },

  // Numbers
  { en: "one", target: "einn", pronunciation: "ayn", pos: "numeral", category: "Everyday & Qualities" },
  { en: "two", target: "tveir", pronunciation: "tvayr", pos: "numeral", category: "Everyday & Qualities" },
  { en: "three", target: "þrír", pronunciation: "threer", pos: "numeral", category: "Everyday & Qualities" },
  { en: "four", target: "fjórir", pronunciation: "FYOH-rir", pos: "numeral", category: "Everyday & Qualities" },
  { en: "five", target: "fimm", pronunciation: "fim", pos: "numeral", category: "Everyday & Qualities" },
  { en: "six", target: "sex", pronunciation: "sex", pos: "numeral", category: "Everyday & Qualities" },
  { en: "seven", target: "sjau", pronunciation: "syow", pos: "numeral", category: "Everyday & Qualities" },
  { en: "eight", target: "átta", pronunciation: "AHT-tah", pos: "numeral", category: "Everyday & Qualities" },
  { en: "nine", target: "níu", pronunciation: "NEE-oo", pos: "numeral", category: "Everyday & Qualities" },
  { en: "ten", target: "tíu", pronunciation: "TEE-oo", pos: "numeral", category: "Everyday & Qualities" },
  { en: "hundred", target: "hundrað", pronunciation: "HOON-drahth", pos: "numeral", category: "Everyday & Qualities" },
  { en: "thousand", target: "þúsund", pronunciation: "THOO-soond", pos: "numeral", category: "Everyday & Qualities" },

  // Nature, Sea, Cosmos & Beasts
  { en: "sun", target: "sól", pronunciation: "sohl", pos: "noun (f.)", category: "Nature" },
  { en: "moon", target: "máni", pronunciation: "MAH-nee", pos: "noun (m.)", category: "Nature" },
  { en: "star", target: "stjarna", pronunciation: "STYAHR-nah", pos: "noun (f.)", category: "Nature" },
  { en: "sky", enAliases: ["heaven", "heavens"], target: "himinn", pronunciation: "HEE-min", pos: "noun (m.)", category: "Nature" },
  { en: "earth", enAliases: ["ground", "soil"], target: "jǫrð", pronunciation: "yorth", pos: "noun (f.)", category: "Nature" },
  { en: "world", target: "heimr", pronunciation: "HAYM-r", pos: "noun (m.)", category: "Nature" },
  { en: "sea", target: "sær", pronunciation: "saar", pos: "noun (m.)", category: "Nature" },
  { en: "ocean", target: "haf", pronunciation: "hahv", pos: "noun (n.)", category: "Nature" },
  { en: "fjord", target: "fjǫrðr", pronunciation: "FYOR-thr", pos: "noun (m.)", category: "Nature" },
  { en: "water", target: "vatn", pronunciation: "vahtn", pos: "noun (n.)", category: "Nature" },
  { en: "river", enAliases: ["stream"], target: "á", targetAliases: ["straumr"], pronunciation: "ah", pos: "noun (f.)", category: "Nature" },
  { en: "lake", target: "vatn", pronunciation: "vahtn", pos: "noun (n.)", category: "Nature" },
  { en: "wave", target: "bára", targetAliases: ["bylgja"], pronunciation: "BAH-rah", pos: "noun (f.)", category: "Nature" },
  { en: "fire", target: "eldr", pronunciation: "EL-dr", pos: "noun (m.)", category: "Nature" },
  { en: "flame", target: "logi", pronunciation: "LOH-gee", pos: "noun (m.)", category: "Nature" },
  { en: "wind", target: "vindr", pronunciation: "VIN-dr", pos: "noun (m.)", category: "Nature" },
  { en: "storm", enAliases: ["tempest"], target: "stormr", pronunciation: "STOR-mr", pos: "noun (m.)", category: "Nature" },
  { en: "thunder", target: "þruma", pronunciation: "THROO-mah", pos: "noun (f.)", category: "Nature" },
  { en: "lightning", target: "elding", pronunciation: "EL-ding", pos: "noun (f.)", category: "Nature" },
  { en: "cloud", target: "ský", pronunciation: "skee", pos: "noun (n.)", category: "Nature" },
  { en: "rain", target: "regn", pronunciation: "regn", pos: "noun (n.)", category: "Nature" },
  { en: "snow", target: "snær", targetAliases: ["snjór"], pronunciation: "snaar", pos: "noun (m.)", category: "Nature" },
  { en: "ice", target: "íss", pronunciation: "ees", pos: "noun (m.)", category: "Nature" },
  { en: "frost", target: "frost", pronunciation: "frost", pos: "noun (n.)", category: "Nature" },
  { en: "winter", target: "vetr", pronunciation: "VET-r", pos: "noun (m.)", category: "Nature" },
  { en: "summer", target: "sumar", pronunciation: "SOO-mahr", pos: "noun (n.)", category: "Nature" },
  { en: "spring", target: "vár", pronunciation: "vahr", pos: "noun (n.)", category: "Nature" },
  { en: "autumn", enAliases: ["harvest"], target: "haust", pronunciation: "howst", pos: "noun (n.)", category: "Nature" },
  { en: "day", target: "dagr", pronunciation: "DAH-gr", pos: "noun (m.)", category: "Nature" },
  { en: "night", target: "nótt", pronunciation: "nohtt", pos: "noun (f.)", category: "Nature" },
  { en: "morning", target: "morginn", pronunciation: "MOR-gin", pos: "noun (m.)", category: "Nature" },
  { en: "evening", enAliases: ["dusk"], target: "aptann", pronunciation: "AHP-tahn", pos: "noun (m.)", category: "Nature" },
  { en: "dawn", target: "dagan", pronunciation: "DAH-gahn", pos: "noun (f.)", category: "Nature" },
  { en: "light", target: "ljós", pronunciation: "lyohs", pos: "noun (n.)", category: "Nature" },
  { en: "darkness", enAliases: ["gloom"], target: "myrkr", pronunciation: "MEER-kr", pos: "noun (n.)", category: "Nature" },
  { en: "shadow", enAliases: ["shade"], target: "skuggi", pronunciation: "SKOOG-gee", pos: "noun (m.)", category: "Nature" },
  { en: "stone", enAliases: ["rock"], target: "steinn", pronunciation: "stayn", pos: "noun (m.)", category: "Nature" },
  { en: "mountain", enAliases: ["fell"], target: "fjall", pronunciation: "fyahll", pos: "noun (n.)", category: "Nature" },
  { en: "hill", target: "hóll", pronunciation: "hohll", pos: "noun (m.)", category: "Nature" },
  { en: "valley", enAliases: ["dale"], target: "dalr", pronunciation: "DAHL-r", pos: "noun (m.)", category: "Nature" },
  { en: "forest", enAliases: ["wood", "woods"], target: "skógr", pronunciation: "SKOH-gr", pos: "noun (m.)", category: "Nature" },
  { en: "tree", target: "tré", pronunciation: "tray", pos: "noun (n.)", category: "Nature" },
  { en: "oak", target: "eik", pronunciation: "ayk", pos: "noun (f.)", category: "Nature" },
  { en: "ash", target: "askr", pronunciation: "AH-skr", pos: "noun (m.)", category: "Nature" },
  { en: "leaf", target: "lauf", pronunciation: "lowv", pos: "noun (n.)", category: "Nature" },
  { en: "flower", enAliases: ["blossom"], target: "blóm", pronunciation: "blohm", pos: "noun (n.)", category: "Nature" },
  { en: "grass", target: "gras", pronunciation: "grahs", pos: "noun (n.)", category: "Nature" },
  { en: "field", target: "vǫllr", pronunciation: "VOL-lr", pos: "noun (m.)", category: "Nature" },
  { en: "land", enAliases: ["country", "realm", "kingdom"], target: "land", targetAliases: ["ríki"], pronunciation: "lahnd", pos: "noun (n.)", category: "Nature" },
  { en: "island", enAliases: ["isle"], target: "ey", pronunciation: "ay", pos: "noun (f.)", category: "Nature" },
  { en: "wolf", target: "úlfr", pronunciation: "OOL-vr", pos: "noun (m.)", category: "Nature" },
  { en: "bear", target: "bjǫrn", pronunciation: "byorn", pos: "noun (m.)", category: "Nature" },
  { en: "raven", target: "hrafn", pronunciation: "HRAH-vn", pos: "noun (m.)", category: "Nature" },
  { en: "eagle", target: "ǫrn", pronunciation: "orn", pos: "noun (m.)", category: "Nature" },
  { en: "hawk", target: "haukr", pronunciation: "HOW-kr", pos: "noun (m.)", category: "Nature" },
  { en: "boar", target: "gǫltr", pronunciation: "GOL-tr", pos: "noun (m.)", category: "Nature" },
  { en: "horse", enAliases: ["steed"], target: "hestr", pronunciation: "HES-tr", pos: "noun (m.)", category: "Nature" },
  { en: "dog", enAliases: ["hound"], target: "hundr", pronunciation: "HOON-dr", pos: "noun (m.)", category: "Nature" },
  { en: "cat", target: "kǫttr", pronunciation: "KOT-tr", pos: "noun (m.)", category: "Nature" },
  { en: "bird", target: "fugl", pronunciation: "foo-gl", pos: "noun (m.)", category: "Nature" },
  { en: "fish", target: "fiskr", pronunciation: "FIS-kr", pos: "noun (m.)", category: "Nature" },
  { en: "whale", target: "hvalr", pronunciation: "HVAHL-r", pos: "noun (m.)", category: "Nature" },
  { en: "dragon", target: "dreki", pronunciation: "DREH-kee", pos: "noun (m.)", category: "Nature" },
  { en: "serpent", enAliases: ["snake", "wyrm"], target: "ormr", pronunciation: "OR-mr", pos: "noun (m.)", category: "Nature" },
  { en: "gold", target: "gull", pronunciation: "gooll", pos: "noun (n.)", category: "Nature" },
  { en: "silver", target: "silfr", pronunciation: "SIL-vr", pos: "noun (n.)", category: "Nature" },
  { en: "iron", target: "járn", pronunciation: "yahrn", pos: "noun (n.)", category: "Nature" },
  { en: "blood", target: "blóð", pronunciation: "blohth", pos: "noun (n.)", category: "Nature" },
  { en: "bone", target: "bein", pronunciation: "bayn", pos: "noun (n.)", category: "Nature" },

  // Viking Age, Battle & Norse Mythology
  { en: "viking", enAliases: ["raider"], target: "víkingr", pronunciation: "VEE-kin-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "king", target: "konungr", pronunciation: "KOH-noon-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "queen", target: "dróttning", pronunciation: "DROHT-ning", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "lord", enAliases: ["chief", "master"], target: "dróttinn", pronunciation: "DROHT-tin", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "lady", target: "freyja", targetAliases: ["húsfreyja"], pronunciation: "FRAY-yah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "jarl", enAliases: ["earl", "nobleman"], target: "jarl", pronunciation: "yahrl", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "warrior", enAliases: ["fighter", "soldier"], target: "drengr", targetAliases: ["hermaðr"], pronunciation: "DREN-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "berserker", target: "berserkr", pronunciation: "BER-ser-kr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "hero", enAliases: ["champion"], target: "hetja", targetAliases: ["kappi"], pronunciation: "HET-yah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "enemy", enAliases: ["foe"], target: "fjándi", pronunciation: "FYAHN-dee", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "army", enAliases: ["host"], target: "herr", pronunciation: "herr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "battle", enAliases: ["combat"], target: "orrusta", pronunciation: "OR-roos-tah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "war", target: "stríð", pronunciation: "streeth", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "victory", enAliases: ["triumph"], target: "sigr", pronunciation: "SI-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "glory", enAliases: ["fame", "renown"], target: "frægð", targetAliases: ["tír"], pronunciation: "fraagth", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "honor", enAliases: ["honour"], target: "sæmð", targetAliases: ["heiðr"], pronunciation: "saamth", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "courage", enAliases: ["valor"], target: "hugr", pronunciation: "HOO-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "strength", enAliases: ["might"], target: "máttr", pronunciation: "MAHT-tr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "power", target: "veldi", pronunciation: "VEL-dee", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "fate", enAliases: ["destiny", "doom"], target: "ørlǫg", targetAliases: ["skǫp"], pronunciation: "OR-log", pos: "noun (n. pl.)", category: "Battle & Myth" },
  { en: "oath", enAliases: ["vow", "pledge"], target: "eiðr", pronunciation: "AY-thr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "peace", target: "friðr", pronunciation: "FRI-thr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "law", target: "lǫg", pronunciation: "log", pos: "noun (n. pl.)", category: "Battle & Myth" },
  { en: "hall", target: "hǫll", pronunciation: "holl", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "mead", target: "mjǫðr", pronunciation: "MYO-thr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "ale", enAliases: ["beer"], target: "ǫl", targetAliases: ["bjórr"], pronunciation: "ol", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "bread", target: "brauð", pronunciation: "brow-th", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "feast", enAliases: ["banquet"], target: "veizla", pronunciation: "VAYTS-lah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "song", enAliases: ["poem"], target: "kvæði", targetAliases: ["ljóð"], pronunciation: "KVAA-thee", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "saga", enAliases: ["story", "tale"], target: "saga", pronunciation: "SAH-gah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "skald", enAliases: ["poet", "bard"], target: "skáld", pronunciation: "skahld", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "sword", enAliases: ["blade"], target: "sverð", pronunciation: "sverth", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "spear", target: "spjót", targetAliases: ["geirr"], pronunciation: "spyoht", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "shield", target: "skjǫldr", pronunciation: "SKYOL-dr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "axe", enAliases: ["ax"], target: "øx", pronunciation: "ox", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "bow", target: "bogi", pronunciation: "BOH-gee", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "arrow", target: "ǫr", pronunciation: "or", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "helmet", enAliases: ["helm"], target: "hjalmr", pronunciation: "HYAHL-mr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "armor", enAliases: ["armour", "mail"], target: "brynja", pronunciation: "BREEN-yah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "ship", target: "skip", pronunciation: "skip", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "longship", target: "langskip", pronunciation: "LAHNG-skip", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "boat", target: "bátr", pronunciation: "BAH-tr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "sailcloth", target: "segl", pronunciation: "segl", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "oar", target: "ár", pronunciation: "ahr", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "banner", target: "merki", pronunciation: "MER-kee", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "crown", target: "kóróna", pronunciation: "KOH-roh-nah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "throne", target: "hásæti", pronunciation: "HAH-saa-tee", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "ring", target: "hringr", pronunciation: "HRIN-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "treasure", enAliases: ["wealth", "hoard"], target: "fé", targetAliases: ["auðr"], pronunciation: "fay", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "god", target: "guð", pronunciation: "gooth", pos: "noun (m./n.)", category: "Battle & Myth" },
  { en: "gods", target: "æsir", targetAliases: ["goð"], pronunciation: "AA-sir", pos: "noun (pl.)", category: "Battle & Myth" },
  { en: "odin", target: "Óðinn", targetAliases: ["Odinn"], pronunciation: "OH-thin", pos: "proper noun", category: "Battle & Myth" },
  { en: "thor", target: "Þórr", pronunciation: "thohrr", pos: "proper noun", category: "Battle & Myth" },
  { en: "loki", target: "Loki", pronunciation: "LOH-kee", pos: "proper noun", category: "Battle & Myth" },
  { en: "freyja", target: "Freyja", pronunciation: "FRAY-yah", pos: "proper noun", category: "Battle & Myth" },
  { en: "tyr", target: "Týr", pronunciation: "teer", pos: "proper noun", category: "Battle & Myth" },
  { en: "valhalla", target: "Valhǫll", targetAliases: ["Valhallar"], pronunciation: "VAHL-holl", pos: "proper noun", category: "Battle & Myth" },
  { en: "valkyrie", target: "valkyrja", pronunciation: "VAHL-keer-yah", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "midgard", target: "Miðgarðr", targetAliases: ["Midgardr"], pronunciation: "MITH-gahr-thr", pos: "proper noun", category: "Battle & Myth" },
  { en: "asgard", target: "Ásgarðr", targetAliases: ["Asgardr"], pronunciation: "AHS-gahr-thr", pos: "proper noun", category: "Battle & Myth" },
  { en: "hel", target: "Hel", pronunciation: "hel", pos: "proper noun", category: "Battle & Myth" },
  { en: "ragnarok", target: "Ragnarǫk", pronunciation: "RAHG-nah-rok", pos: "proper noun", category: "Battle & Myth" },
  { en: "allfather", target: "Alföðr", pronunciation: "AHL-fo-thr", pos: "proper noun", category: "Battle & Myth" },
  { en: "giant", target: "jǫtunn", pronunciation: "YO-toon", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "elf", target: "álfr", pronunciation: "AHL-vr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "dwarf", target: "dvergr", pronunciation: "DVER-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "troll", enAliases: ["monster"], target: "troll", pronunciation: "troll", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "rune", enAliases: ["secret", "mystery"], target: "rún", pronunciation: "roon", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "magic", enAliases: ["sorcery"], target: "seiðr", pronunciation: "SAY-thr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "soul", enAliases: ["spirit"], target: "ǫnd", targetAliases: ["sál"], pronunciation: "ond", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "ghost", target: "draugr", pronunciation: "DROW-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "death", target: "dauði", pronunciation: "DOW-thee", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "life", target: "líf", pronunciation: "leef", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "grave", enAliases: ["mound", "barrow"], target: "haugr", pronunciation: "HOW-gr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "wisdom", target: "vísdómr", pronunciation: "VEES-doh-mr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "truth", target: "sannleikr", pronunciation: "SAHN-lay-kr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "justice", enAliases: ["right"], target: "réttr", pronunciation: "RET-tr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "mercy", target: "miskunn", pronunciation: "MIS-koon", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "sorrow", enAliases: ["grief"], target: "sorg", pronunciation: "sorg", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "joy", enAliases: ["bliss", "delight"], target: "gleði", pronunciation: "GLEH-thee", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "love", target: "ást", pronunciation: "ahst", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "hate", enAliases: ["hatred"], target: "hatr", pronunciation: "HAH-tr", pos: "noun (n.)", category: "Battle & Myth" },
  { en: "fear", enAliases: ["dread", "terror"], target: "ótti", pronunciation: "OHT-tee", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "anger", enAliases: ["wrath", "rage"], target: "reiði", pronunciation: "RAY-thee", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "hope", target: "ván", pronunciation: "vahn", pos: "noun (f.)", category: "Battle & Myth" },
  { en: "dream", target: "draumr", pronunciation: "DROW-mr", pos: "noun (m.)", category: "Battle & Myth" },
  { en: "memory", target: "minni", pronunciation: "MIN-nee", pos: "noun (n.)", category: "Battle & Myth" },

  // People, Kin, Body & Places
  { en: "man", enAliases: ["person", "human"], target: "maðr", pronunciation: "MAH-thr", pos: "noun (m.)", category: "People & Kin" },
  { en: "men", target: "menn", pronunciation: "men", pos: "noun (pl.)", category: "People & Kin" },
  { en: "woman", enAliases: ["wife"], target: "kona", pronunciation: "KOH-nah", pos: "noun (f.)", category: "People & Kin" },
  { en: "child", enAliases: ["kid"], target: "barn", pronunciation: "bahrn", pos: "noun (n.)", category: "People & Kin" },
  { en: "boy", target: "sveinn", pronunciation: "svayn", pos: "noun (m.)", category: "People & Kin" },
  { en: "girl", enAliases: ["maiden"], target: "mær", pronunciation: "maar", pos: "noun (f.)", category: "People & Kin" },
  { en: "son", target: "sonr", pronunciation: "SOHN-r", pos: "noun (m.)", category: "People & Kin" },
  { en: "daughter", target: "dóttir", pronunciation: "DOHT-tir", pos: "noun (f.)", category: "People & Kin" },
  { en: "father", target: "faðir", pronunciation: "FAH-thir", pos: "noun (m.)", category: "People & Kin" },
  { en: "mother", target: "móðir", pronunciation: "MOH-thir", pos: "noun (f.)", category: "People & Kin" },
  { en: "brother", target: "bróðir", pronunciation: "BROH-thir", pos: "noun (m.)", category: "People & Kin" },
  { en: "sister", target: "systir", pronunciation: "SEES-tir", pos: "noun (f.)", category: "People & Kin" },
  { en: "friend", enAliases: ["companion"], target: "vinr", pronunciation: "VIN-r", pos: "noun (m.)", category: "People & Kin" },
  { en: "kin", enAliases: ["family", "clan", "tribe"], target: "ætt", targetAliases: ["kyn"], pronunciation: "aat", pos: "noun (f.)", category: "People & Kin" },
  { en: "people", enAliases: ["folk", "nation"], target: "fólk", targetAliases: ["þjóð"], pronunciation: "fohlk", pos: "noun (n.)", category: "People & Kin" },
  { en: "stranger", enAliases: ["guest"], target: "gestr", pronunciation: "GES-tr", pos: "noun (m.)", category: "People & Kin" },
  { en: "smith", enAliases: ["blacksmith"], target: "smiðr", pronunciation: "SMI-thr", pos: "noun (m.)", category: "People & Kin" },
  { en: "priest", target: "goði", pronunciation: "GOH-thee", pos: "noun (m.)", category: "People & Kin" },
  { en: "seer", enAliases: ["witch", "volva"], target: "vǫlva", pronunciation: "VOL-vah", pos: "noun (f.)", category: "People & Kin" },
  { en: "heart", target: "hjarta", pronunciation: "HYAHR-tah", pos: "noun (n.)", category: "People & Kin" },
  { en: "hand", target: "hǫnd", pronunciation: "hond", pos: "noun (f.)", category: "People & Kin" },
  { en: "head", target: "hǫfuð", pronunciation: "HO-vooth", pos: "noun (n.)", category: "People & Kin" },
  { en: "eye", target: "auga", pronunciation: "OW-gah", pos: "noun (n.)", category: "People & Kin" },
  { en: "mouth", target: "munnr", pronunciation: "MOON-nr", pos: "noun (m.)", category: "People & Kin" },
  { en: "voice", target: "rǫdd", pronunciation: "rod", pos: "noun (f.)", category: "People & Kin" },
  { en: "word", target: "orð", pronunciation: "orth", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "name", target: "nafn", pronunciation: "nahvn", pos: "noun (n.)", category: "People & Kin" },
  { en: "mind", enAliases: ["intellect"], target: "hugr", pronunciation: "HOO-gr", pos: "noun (m.)", category: "People & Kin" },
  { en: "book", target: "bók", pronunciation: "bohk", pos: "noun (f.)", category: "Everyday & Qualities" },
  { en: "home", target: "heim", targetAliases: ["heimili"], pronunciation: "haym", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "house", target: "hús", pronunciation: "hoos", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "village", enAliases: ["town", "farm"], target: "bær", targetAliases: ["garðr"], pronunciation: "baar", pos: "noun (m.)", category: "Everyday & Qualities" },
  { en: "city", enAliases: ["fortress", "stronghold"], target: "borg", pronunciation: "borg", pos: "noun (f.)", category: "Everyday & Qualities" },
  { en: "road", enAliases: ["way", "path"], target: "vegr", pronunciation: "VEH-gr", pos: "noun (m.)", category: "Everyday & Qualities" },
  { en: "bridge", target: "brú", pronunciation: "broo", pos: "noun (f.)", category: "Everyday & Qualities" },
  { en: "gate", target: "hlið", pronunciation: "hleeth", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "door", target: "dyrr", pronunciation: "deerr", pos: "noun (f. pl.)", category: "Everyday & Qualities" },
  { en: "wall", target: "veggr", pronunciation: "VEG-gr", pos: "noun (m.)", category: "Everyday & Qualities" },
  { en: "tower", target: "turn", pronunciation: "toorn", pos: "noun (m.)", category: "Everyday & Qualities" },
  { en: "time", target: "tíð", pronunciation: "teeth", pos: "noun (f.)", category: "Everyday & Qualities" },
  { en: "year", target: "ár", pronunciation: "ahr", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "food", target: "matr", pronunciation: "MAH-tr", pos: "noun (m.)", category: "Everyday & Qualities" },
  { en: "work", enAliases: ["deed"], target: "verk", pronunciation: "verk", pos: "noun (n.)", category: "Everyday & Qualities" },
  { en: "gift", target: "gjǫf", pronunciation: "gyov", pos: "noun (f.)", category: "Everyday & Qualities" },
  { en: "thing", target: "þing", pronunciation: "thing", pos: "noun (n.)", category: "Everyday & Qualities" },

  // Core Verbs
  { en: "be", target: "vera", pronunciation: "VEH-rah", pos: "verb", category: "Verbs & Actions" },
  { en: "am", target: "em", pronunciation: "em", pos: "verb", category: "Verbs & Actions" },
  { en: "is", target: "er", pronunciation: "er", pos: "verb", category: "Verbs & Actions" },
  { en: "are", target: "eru", targetAliases: ["ert", "erum"], pronunciation: "EH-roo", pos: "verb", category: "Verbs & Actions" },
  { en: "was", target: "var", pronunciation: "vahr", pos: "verb", category: "Verbs & Actions" },
  { en: "were", target: "váru", pronunciation: "VAH-roo", pos: "verb", category: "Verbs & Actions" },
  { en: "have", target: "hafa", pronunciation: "HAH-vah", pos: "verb", category: "Verbs & Actions" },
  { en: "has", target: "hefir", pronunciation: "HEH-vir", pos: "verb", category: "Verbs & Actions" },
  { en: "had", target: "hafði", pronunciation: "HAHV-thee", pos: "verb", category: "Verbs & Actions" },
  { en: "do", enAliases: ["make", "build"], target: "gera", pronunciation: "GEH-rah", pos: "verb", category: "Verbs & Actions" },
  { en: "does", target: "gerir", pronunciation: "GEH-rir", pos: "verb", category: "Verbs & Actions" },
  { en: "did", enAliases: ["made"], target: "gerði", pronunciation: "GER-thee", pos: "verb", category: "Verbs & Actions" },
  { en: "will", enAliases: ["shall"], target: "mun", targetAliases: ["skal"], pronunciation: "moon", pos: "verb", category: "Verbs & Actions" },
  { en: "would", enAliases: ["should"], target: "myndi", targetAliases: ["skyldi"], pronunciation: "MIN-dee", pos: "verb", category: "Verbs & Actions" },
  { en: "can", enAliases: ["may"], target: "má", pronunciation: "mah", pos: "verb", category: "Verbs & Actions" },
  { en: "must", target: "skal", pronunciation: "skahl", pos: "verb", category: "Verbs & Actions" },
  { en: "go", enAliases: ["walk"], target: "ganga", targetAliases: ["fara"], pronunciation: "GAHN-gah", pos: "verb", category: "Verbs & Actions" },
  { en: "went", target: "gekk", targetAliases: ["fór"], pronunciation: "gek", pos: "verb", category: "Verbs & Actions" },
  { en: "come", target: "koma", targetAliases: ["kemr"], pronunciation: "KOH-mah", pos: "verb", category: "Verbs & Actions" },
  { en: "came", target: "kom", pronunciation: "kom", pos: "verb", category: "Verbs & Actions" },
  { en: "see", enAliases: ["behold"], target: "sjá", pronunciation: "syah", pos: "verb", category: "Verbs & Actions" },
  { en: "saw", target: "sá", pronunciation: "sah", pos: "verb", category: "Verbs & Actions" },
  { en: "hear", target: "heyra", pronunciation: "HAY-rah", pos: "verb", category: "Verbs & Actions" },
  { en: "heard", target: "heyrði", pronunciation: "HAYR-thee", pos: "verb", category: "Verbs & Actions" },
  { en: "speak", target: "mæla", targetAliases: ["tala"], pronunciation: "MAA-lah", pos: "verb", category: "Verbs & Actions" },
  { en: "spoke", target: "mælti", pronunciation: "MAAL-tee", pos: "verb", category: "Verbs & Actions" },
  { en: "say", enAliases: ["tell"], target: "segja", pronunciation: "SEG-yah", pos: "verb", category: "Verbs & Actions" },
  { en: "said", enAliases: ["told"], target: "sagði", pronunciation: "SAHG-thee", pos: "verb", category: "Verbs & Actions" },
  { en: "know", target: "vita", targetAliases: ["kenna"], pronunciation: "VEE-tah", pos: "verb", category: "Verbs & Actions" },
  { en: "knew", target: "vissi", pronunciation: "VIS-see", pos: "verb", category: "Verbs & Actions" },
  { en: "think", target: "hyggja", pronunciation: "HIG-gyah", pos: "verb", category: "Verbs & Actions" },
  { en: "thought", target: "hugði", pronunciation: "HOOG-thee", pos: "verb", category: "Verbs & Actions" },
  { en: "give", target: "gefa", pronunciation: "GEH-vah", pos: "verb", category: "Verbs & Actions" },
  { en: "gave", target: "gaf", pronunciation: "gahv", pos: "verb", category: "Verbs & Actions" },
  { en: "take", target: "taka", pronunciation: "TAH-kah", pos: "verb", category: "Verbs & Actions" },
  { en: "took", target: "tók", pronunciation: "tohk", pos: "verb", category: "Verbs & Actions" },
  { en: "find", target: "finna", pronunciation: "FIN-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "found", target: "fann", pronunciation: "fahn", pos: "verb", category: "Verbs & Actions" },
  { en: "keep", enAliases: ["hold", "guard", "protect"], target: "halda", targetAliases: ["verja"], pronunciation: "HAHL-dah", pos: "verb", category: "Verbs & Actions" },
  { en: "stand", target: "standa", pronunciation: "STAHN-dah", pos: "verb", category: "Verbs & Actions" },
  { en: "stood", target: "stóð", pronunciation: "stohth", pos: "verb", category: "Verbs & Actions" },
  { en: "sit", target: "sitja", pronunciation: "SIT-yah", pos: "verb", category: "Verbs & Actions" },
  { en: "run", target: "hlaupa", pronunciation: "HLOW-pah", pos: "verb", category: "Verbs & Actions" },
  { en: "ride", target: "ríða", pronunciation: "REE-thah", pos: "verb", category: "Verbs & Actions" },
  { en: "sail", enAliases: ["sails"], target: "sigla", pronunciation: "SIG-lah", pos: "verb", category: "Verbs & Actions" },
  { en: "fight", target: "berjask", pronunciation: "BER-yahsk", pos: "verb", category: "Verbs & Actions" },
  { en: "fought", target: "barðisk", pronunciation: "BAHR-thisk", pos: "verb", category: "Verbs & Actions" },
  { en: "strike", enAliases: ["slay", "kill"], target: "slá", targetAliases: ["vega"], pronunciation: "slah", pos: "verb", category: "Verbs & Actions" },
  { en: "die", target: "deyja", pronunciation: "DAY-yah", pos: "verb", category: "Verbs & Actions" },
  { en: "died", target: "dó", pronunciation: "doh", pos: "verb", category: "Verbs & Actions" },
  { en: "live", enAliases: ["dwell"], target: "lifa", targetAliases: ["búa"], pronunciation: "LEE-vah", pos: "verb", category: "Verbs & Actions" },
  { en: "sleep", target: "sofa", pronunciation: "SOH-vah", pos: "verb", category: "Verbs & Actions" },
  { en: "wake", enAliases: ["awaken"], target: "vakna", pronunciation: "VAHK-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "eat", target: "eta", pronunciation: "EH-tah", pos: "verb", category: "Verbs & Actions" },
  { en: "drink", target: "drekka", pronunciation: "DREK-kah", pos: "verb", category: "Verbs & Actions" },
  { en: "sing", target: "syngja", targetAliases: ["kveða"], pronunciation: "SIN-gyah", pos: "verb", category: "Verbs & Actions" },
  { en: "sang", target: "sǫng", pronunciation: "song", pos: "verb", category: "Verbs & Actions" },
  { en: "write", enAliases: ["carve"], target: "rísta", targetAliases: ["rita"], pronunciation: "REES-tah", pos: "verb", category: "Verbs & Actions" },
  { en: "read", target: "lesa", pronunciation: "LEH-sah", pos: "verb", category: "Verbs & Actions" },
  { en: "learn", target: "nema", pronunciation: "NEH-mah", pos: "verb", category: "Verbs & Actions" },
  { en: "teach", target: "kenna", pronunciation: "KEN-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "help", target: "hjalpa", pronunciation: "HYAHL-pah", pos: "verb", category: "Verbs & Actions" },
  { en: "save", target: "bjarga", pronunciation: "BYAHR-gah", pos: "verb", category: "Verbs & Actions" },
  { en: "seek", enAliases: ["search"], target: "leita", pronunciation: "LAY-tah", pos: "verb", category: "Verbs & Actions" },
  { en: "follow", target: "fylgja", pronunciation: "FIL-gyah", pos: "verb", category: "Verbs & Actions" },
  { en: "wait", enAliases: ["bide"], target: "bíða", pronunciation: "BEE-thah", pos: "verb", category: "Verbs & Actions" },
  { en: "watch", target: "vaka", pronunciation: "VAH-kah", pos: "verb", category: "Verbs & Actions" },
  { en: "burn", target: "brenna", pronunciation: "BREN-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "shine", target: "skína", pronunciation: "SKEE-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "fall", target: "falla", pronunciation: "FAHL-lah", pos: "verb", category: "Verbs & Actions" },
  { en: "rise", target: "rísa", pronunciation: "REE-sah", pos: "verb", category: "Verbs & Actions" },
  { en: "open", target: "opna", pronunciation: "OP-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "bring", target: "færa", pronunciation: "FAA-rah", pos: "verb", category: "Verbs & Actions" },
  { en: "send", target: "senda", pronunciation: "SEN-dah", pos: "verb", category: "Verbs & Actions" },
  { en: "call", enAliases: ["shout"], target: "kalla", pronunciation: "KAHL-lah", pos: "verb", category: "Verbs & Actions" },
  { en: "ask", target: "spyrja", pronunciation: "SPEER-yah", pos: "verb", category: "Verbs & Actions" },
  { en: "answer", target: "svara", pronunciation: "SVAH-rah", pos: "verb", category: "Verbs & Actions" },
  { en: "remember", target: "muna", pronunciation: "MOO-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "forget", target: "gleyma", pronunciation: "GLAY-mah", pos: "verb", category: "Verbs & Actions" },
  { en: "bless", target: "bleza", pronunciation: "BLEH-zah", pos: "verb", category: "Verbs & Actions" },
  { en: "swear", target: "sverja", pronunciation: "SVER-yah", pos: "verb", category: "Verbs & Actions" },
  { en: "win", target: "vinna", pronunciation: "VIN-nah", pos: "verb", category: "Verbs & Actions" },
  { en: "let", target: "láta", pronunciation: "LAH-tah", pos: "verb", category: "Verbs & Actions" },

  // Adjectives & Adverbs
  { en: "good", enAliases: ["well"], target: "góðr", targetAliases: ["vel", "góð", "gott"], pronunciation: "GOH-thr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "bad", enAliases: ["evil", "wicked"], target: "illr", targetAliases: ["vándr"], pronunciation: "IL-lr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "great", enAliases: ["big", "mighty"], target: "mikill", targetAliases: ["stórr"], pronunciation: "MEE-kil", pos: "adjective", category: "Everyday & Qualities" },
  { en: "small", enAliases: ["little"], target: "lítill", pronunciation: "LEE-til", pos: "adjective", category: "Everyday & Qualities" },
  { en: "old", enAliases: ["ancient"], target: "gamall", targetAliases: ["forn"], pronunciation: "GAH-mahl", pos: "adjective", category: "Everyday & Qualities" },
  { en: "young", target: "ungr", pronunciation: "OON-gr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "new", target: "nýr", pronunciation: "neer", pos: "adjective", category: "Everyday & Qualities" },
  { en: "long", target: "langr", pronunciation: "LAHN-gr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "short", target: "skammr", pronunciation: "SKAHM-mr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "high", enAliases: ["tall"], target: "hár", pronunciation: "hahr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "deep", target: "djúpr", pronunciation: "DYOO-pr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "wide", enAliases: ["broad"], target: "breiðr", targetAliases: ["víðr"], pronunciation: "BRAY-thr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "strong", target: "sterkr", pronunciation: "STER-kr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "weak", target: "veikr", pronunciation: "VAY-kr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "brave", enAliases: ["bold", "fierce"], target: "hraustr", targetAliases: ["djarfr"], pronunciation: "HROWS-tr", pos: "adjective", category: "Battle & Myth" },
  { en: "wise", target: "víss", targetAliases: ["spakr"], pronunciation: "vees", pos: "adjective", category: "Everyday & Qualities" },
  { en: "true", enAliases: ["loyal", "faithful"], target: "sannr", targetAliases: ["tryggr"], pronunciation: "SAHN-nr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "false", target: "falskr", pronunciation: "FAHL-skr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "fair", enAliases: ["beautiful", "lovely"], target: "fagr", pronunciation: "FAH-gr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "bright", enAliases: ["shining"], target: "bjartr", pronunciation: "BYAHR-tr", pos: "adjective", category: "Nature" },
  { en: "dark", enAliases: ["dim"], target: "myrkr", targetAliases: ["døkkr"], pronunciation: "MEER-kr", pos: "adjective", category: "Nature" },
  { en: "cold", target: "kaldr", pronunciation: "KAHL-dr", pos: "adjective", category: "Nature" },
  { en: "warm", target: "varmr", pronunciation: "VAHR-mr", pos: "adjective", category: "Nature" },
  { en: "hot", target: "heitr", pronunciation: "HAY-tr", pos: "adjective", category: "Nature" },
  { en: "wild", target: "villr", pronunciation: "VIL-lr", pos: "adjective", category: "Nature" },
  { en: "free", target: "frjáls", pronunciation: "fryahls", pos: "adjective", category: "Everyday & Qualities" },
  { en: "dead", target: "dauðr", pronunciation: "DOW-thr", pos: "adjective", category: "Battle & Myth" },
  { en: "alive", enAliases: ["living"], target: "kvikr", pronunciation: "KVI-kr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "rich", enAliases: ["wealthy"], target: "auðigr", pronunciation: "OW-thee-gr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "poor", target: "fátækr", pronunciation: "FAH-taa-kr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "holy", enAliases: ["sacred"], target: "heilagr", pronunciation: "HAY-lah-gr", pos: "adjective", category: "Battle & Myth" },
  { en: "red", target: "rauðr", pronunciation: "ROW-thr", pos: "adjective", category: "Nature" },
  { en: "white", target: "hvítr", pronunciation: "HVEE-tr", pos: "adjective", category: "Nature" },
  { en: "black", target: "svartr", pronunciation: "SVAHR-tr", pos: "adjective", category: "Nature" },
  { en: "green", target: "grœnn", pronunciation: "groyn", pos: "adjective", category: "Nature" },
  { en: "blue", target: "blár", pronunciation: "blahr", pos: "adjective", category: "Nature" },
  { en: "golden", target: "gullinn", pronunciation: "GOOL-lin", pos: "adjective", category: "Nature" },
  { en: "grey", enAliases: ["gray"], target: "grár", pronunciation: "grahr", pos: "adjective", category: "Nature" },
  { en: "first", target: "fyrstr", pronunciation: "FEER-str", pos: "adjective", category: "Everyday & Qualities" },
  { en: "last", target: "síðastr", pronunciation: "SEE-thah-str", pos: "adjective", category: "Everyday & Qualities" },
  { en: "alone", target: "einn", pronunciation: "ayn", pos: "adjective", category: "Everyday & Qualities" },
  { en: "forever", enAliases: ["always", "ever"], target: "ævinliga", targetAliases: ["ávallt"], pronunciation: "AA-vin-lee-gah", pos: "adverb", category: "Everyday & Qualities" },
  { en: "never", target: "aldri", pronunciation: "AHL-dree", pos: "adverb", category: "Everyday & Qualities" },
  { en: "now", target: "nú", pronunciation: "noo", pos: "adverb", category: "Everyday & Qualities" },
  { en: "here", target: "hér", pronunciation: "hayr", pos: "adverb", category: "Everyday & Qualities" },
  { en: "there", target: "þar", pronunciation: "thahr", pos: "adverb", category: "Everyday & Qualities" },
  { en: "today", target: "í dag", pronunciation: "ee dahg", pos: "adverb", category: "Everyday & Qualities" },
  { en: "tomorrow", target: "á morgin", pronunciation: "ah MOR-gin", pos: "adverb", category: "Everyday & Qualities" },
  { en: "yesterday", target: "í gær", pronunciation: "ee gaar", pos: "adverb", category: "Everyday & Qualities" },
  { en: "swift", enAliases: ["fast", "quick"], target: "skjótr", pronunciation: "SKYO-tr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "far", target: "fjarri", pronunciation: "FYAHR-ree", pos: "adverb", category: "Everyday & Qualities" },
  { en: "full", target: "fullr", pronunciation: "FOOL-lr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "sweet", target: "sætr", pronunciation: "SAA-tr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "bitter", target: "bitr", pronunciation: "BI-tr", pos: "adjective", category: "Everyday & Qualities" },
  { en: "sharp", target: "hvass", pronunciation: "hvahs", pos: "adjective", category: "Battle & Myth" },
  { en: "north", target: "norðr", pronunciation: "NOR-thr", pos: "noun", category: "Nature" },
  { en: "south", target: "suðr", pronunciation: "SOO-thr", pos: "noun", category: "Nature" },
  { en: "east", target: "austr", pronunciation: "OW-str", pos: "noun", category: "Nature" },
  { en: "west", target: "vestr", pronunciation: "VES-tr", pos: "noun", category: "Nature" },
];

export function stripOldNorseDiacritics(s: string): string {
  return s
    .replace(/á/g, "a").replace(/Á/g, "A")
    .replace(/é/g, "e").replace(/É/g, "E")
    .replace(/í/g, "i").replace(/Í/g, "I")
    .replace(/ó/g, "o").replace(/Ó/g, "O")
    .replace(/ú/g, "u").replace(/Ú/g, "U")
    .replace(/ý/g, "y").replace(/Ý/g, "Y")
    .replace(/ǫ/g, "o").replace(/Ǫ/g, "O")
    .replace(/ø/g, "o").replace(/Ø/g, "O")
    .replace(/ö/g, "o").replace(/Ö/g, "O")
    .replace(/œ/g, "oe").replace(/Œ/g, "OE");
}

function normalizeOldNorseKey(s: string): string {
  return stripOldNorseDiacritics(s)
    .toLowerCase()
    .replace(/ð/g, "þ")
    .replace(/th/g, "þ")
    .replace(/ae/g, "æ")
    .replace(/’/g, "'");
}

export function pronounceOldNorseWord(word: string): string {
  return word
    .toLowerCase()
    .replace(/au/g, "ow")
    .replace(/ei|ey/g, "ay")
    .replace(/[þð]/g, "th")
    .replace(/æ/g, "aa")
    .replace(/[ǫøö]/g, "o")
    .replace(/á/g, "ah")
    .replace(/é/g, "ay")
    .replace(/í|ý/g, "ee")
    .replace(/ó/g, "oh")
    .replace(/ú/g, "oo")
    .replace(/j/g, "y");
}

/**
 * Phonetic transliteration from normalized Old Norse text to Younger Futhark
 * (Long-Branch / Danish 16-rune Viking Age alphabet).
 *
 * Historically, Younger Futhark has only 16 runes, so several sounds share a
 * single rune (k/g -> ᚴ, t/d -> ᛏ, p/b -> ᛒ, u/o/ø/ǫ/v/w/y -> ᚢ, i/e/j -> ᛁ)
 * and double consonants are collapsed to one rune.
 */
const YOUNGER_FUTHARK_MAP: Record<string, string> = {
  f: "ᚠ",
  u: "ᚢ", ú: "ᚢ", o: "ᚢ", ó: "ᚢ", ǫ: "ᚢ", ø: "ᚢ", ö: "ᚢ", v: "ᚢ", w: "ᚢ", y: "ᚢ", ý: "ᚢ",
  þ: "ᚦ", ð: "ᚦ",
  a: "ᛅ", á: "ᛅ", æ: "ᛅ",
  r: "ᚱ",
  k: "ᚴ", g: "ᚴ", c: "ᚴ", q: "ᚴ",
  h: "ᚼ",
  n: "ᚾ",
  i: "ᛁ", í: "ᛁ", e: "ᛁ", é: "ᛁ", j: "ᛁ",
  s: "ᛋ", z: "ᛋ",
  t: "ᛏ", d: "ᛏ",
  b: "ᛒ", p: "ᛒ",
  m: "ᛘ",
  l: "ᛚ",
};

export const YOUNGER_FUTHARK_TABLE = [
  { rune: "ᚠ", name: "Fé", sounds: "f, v (word-medial)", meaning: "wealth, cattle" },
  { rune: "ᚢ", name: "Úr", sounds: "u, o, ø, ǫ, y, v/w", meaning: "aurochs / drizzle" },
  { rune: "ᚦ", name: "Þurs", sounds: "þ, ð (th)", meaning: "giant" },
  { rune: "ᚬ", name: "Óss", sounds: "nasal a / o", meaning: "god (Áss) / estuary" },
  { rune: "ᚱ", name: "Reið", sounds: "r", meaning: "ride, journey" },
  { rune: "ᚴ", name: "Kaun", sounds: "k, g", meaning: "ulcer / torch" },
  { rune: "ᚼ", name: "Hagall", sounds: "h", meaning: "hail" },
  { rune: "ᚾ", name: "Nauðr", sounds: "n", meaning: "need, constraint" },
  { rune: "ᛁ", name: "Íss", sounds: "i, e, j", meaning: "ice" },
  { rune: "ᛅ", name: "Ár", sounds: "a, æ", meaning: "good year, harvest" },
  { rune: "ᛋ", name: "Sól", sounds: "s", meaning: "sun" },
  { rune: "ᛏ", name: "Týr", sounds: "t, d", meaning: "the god Týr" },
  { rune: "ᛒ", name: "Bjarkan", sounds: "b, p", meaning: "birch" },
  { rune: "ᛘ", name: "Maðr", sounds: "m", meaning: "man, human" },
  { rune: "ᛚ", name: "Lǫgr", sounds: "l", meaning: "water, lake" },
  { rune: "ᛦ", name: "Ýr", sounds: "final palatal -r (-R)", meaning: "yew" },
] as const;

export function toYoungerFuthark(text: string): string {
  if (!text.trim()) return "";
  const words = text.split(/(\s+)/);
  return words
    .map((chunk) => {
      if (/^\s+$/.test(chunk)) return " ᛫ ";
      const lower = chunk.toLowerCase().replace(/th/g, "þ").replace(/x/g, "ks");
      const chars = Array.from(lower);
      const runes: string[] = [];
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        // Nominative/palatal final -r after vowel/consonant historically often uses Ýr (ᛦ)
        if (ch === "r" && i === chars.length - 1 && chars.length > 2 && chars[i - 1] !== "r") {
          runes.push("ᛦ");
          continue;
        }
        // Nasalized a/o before n/m -> Óss (ᚬ)
        if ((ch === "o" || ch === "ó" || ch === "ǫ") && (chars[i + 1] === "n" || chars[i + 1] === "m")) {
          runes.push("ᚬ");
          continue;
        }
        const mapped = YOUNGER_FUTHARK_MAP[ch];
        if (mapped) {
          // Viking runestones avoid doubling identical consecutive runes
          if (runes[runes.length - 1] !== mapped) runes.push(mapped);
        } else if (/[!?.,:;]/.test(ch)) {
          // Keep punctuation out of runic inscription except sentence breaks
          if (ch === "." || ch === "!" || ch === "?") runes.push(" ᛬");
        }
      }
      return runes.join("");
    })
    .join("")
    .replace(/\s*᛫\s*᛬/g, " ᛬")
    .replace(/(?:\s*᛫\s*)+$/g, "")
    .trim();
}

const engine = createHistoricalTranslator({
  entries: OLD_NORSE_LEXICON,
  phrases: OLD_NORSE_PHRASES,
  normalizeHistorical: normalizeOldNorseKey,
  pronounceHistorical: pronounceOldNorseWord,
  stripDiacritics: stripOldNorseDiacritics,
});

export function translateOldNorse(
  input: string,
  direction: "toHistorical" | "toEnglish" = "toHistorical",
  opts: { stripDiacritics?: boolean } = {},
) {
  return engine.translate(input, direction, opts);
}

export const OLD_NORSE_STATS = engine.stats;
