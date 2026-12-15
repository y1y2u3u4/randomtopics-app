export const SURNAME_ORIGINS = [
  "English",
  "Irish & Scottish",
  "French",
  "German",
  "Italian",
  "Spanish & Portuguese",
  "Nordic",
  "Slavic",
  "Greek",
  "Middle Eastern",
  "East Asian",
  "South Asian",
] as const;

export type SurnameOrigin = (typeof SURNAME_ORIGINS)[number];

export const SURNAME_RARITIES = ["Common", "Uncommon", "Rare"] as const;

export type SurnameRarity = (typeof SURNAME_RARITIES)[number];

export type SurnameType =
  | "Occupational"
  | "Topographic"
  | "Patronymic"
  | "Descriptive"
  | "Noble";

export const SURNAME_LETTERS = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z",
] as const;

export type SurnameLetter = (typeof SURNAME_LETTERS)[number];

export interface SurnameEntry {
  id: string;
  surname: string;
  origin: SurnameOrigin;
  letter: SurnameLetter;
  rarity: SurnameRarity;
  type: SurnameType;
  meaning: string;
}

type RawSurname = [
  surname: string,
  origin: SurnameOrigin,
  rarity: SurnameRarity,
  type: SurnameType,
  meaning: string,
];

const RAW_SURNAMES: RawSurname[] = [
  // ── English (28) ──────────────────────────────────────────────────────────
  ["Aldridge", "English", "Uncommon", "Patronymic", "Old ruler or wise counselor"],
  ["Ashworth", "English", "Rare", "Topographic", "Homestead surrounded by ash trees"],
  ["Bennett", "English", "Common", "Patronymic", "Blessed; medieval form of Benedict"],
  ["Blackwood", "English", "Uncommon", "Topographic", "Dweller near a dark forest"],
  ["Carter", "English", "Common", "Occupational", "Transporter of goods by cart"],
  ["Chambers", "English", "Uncommon", "Occupational", "Attendant in a lord's private chamber"],
  ["Cooper", "English", "Common", "Occupational", "Maker and repairer of wooden barrels"],
  ["Davenport", "English", "Rare", "Topographic", "Market town on the River Dane in Cheshire"],
  ["Ellington", "English", "Rare", "Topographic", "Settlement of Ella's people"],
  ["Fletcher", "English", "Common", "Occupational", "Arrow maker who fitted feathers to shafts"],
  ["Galloway", "English", "Uncommon", "Topographic", "From the historic Galloway borderlands"],
  ["Harrington", "English", "Uncommon", "Topographic", "Stony estate on high ground"],
  ["Holloway", "English", "Uncommon", "Topographic", "Path worn deep into a hillside"],
  ["Ironside", "English", "Rare", "Descriptive", "Resilient fighter with ironclad resolve"],
  ["Jarvis", "English", "Uncommon", "Patronymic", "Spear servant; from Old French Gervais"],
  ["Kingsley", "English", "Uncommon", "Topographic", "King's woodland clearing"],
  ["Langley", "English", "Uncommon", "Topographic", "Long meadow or pasture"],
  ["Mercer", "English", "Uncommon", "Occupational", "Merchant dealing in fine textiles and silk"],
  ["Nightingale", "English", "Rare", "Descriptive", "Sweet singer, named for the nocturnal songbird"],
  ["Oakley", "English", "Common", "Topographic", "Clearing in an oak wood"],
  ["Parker", "English", "Common", "Occupational", "Keeper of a deer park or wooded estate"],
  ["Quigley", "English", "Rare", "Descriptive", "Unkempt hair; also carried into northern England"],
  ["Radcliffe", "English", "Uncommon", "Topographic", "Red cliff or sandstone ridge"],
  ["Sterling", "English", "Uncommon", "Descriptive", "Genuine quality or small star emblem"],
  ["Thatcher", "English", "Uncommon", "Occupational", "Craftsperson who thatched roofs with reeds"],
  ["Underwood", "English", "Rare", "Topographic", "Dweller beneath the shelter of the woods"],
  ["Whitaker", "English", "Uncommon", "Topographic", "White wheat field"],
  ["Yardley", "English", "Rare", "Topographic", "Enclosed clearing with timber spars"],

  // ── Irish & Scottish (26) ─────────────────────────────────────────────────
  ["Abernathy", "Irish & Scottish", "Rare", "Topographic", "Mouth of the River Nethy in Perthshire"],
  ["Baird", "Irish & Scottish", "Uncommon", "Occupational", "Poet, minstrel, or traveling storyteller"],
  ["Brennan", "Irish & Scottish", "Common", "Patronymic", "Descendant of Braonán, meaning teardrop or sorrow"],
  ["Byrne", "Irish & Scottish", "Common", "Patronymic", "Descendant of Bran, meaning raven"],
  ["Callahan", "Irish & Scottish", "Common", "Patronymic", "Bright-headed or lover of churches"],
  ["Campbell", "Irish & Scottish", "Common", "Descriptive", "Crooked or wry mouth in Scottish Gaelic"],
  ["Donnelly", "Irish & Scottish", "Common", "Patronymic", "Brown-haired valor or brave dark chief"],
  ["Drummond", "Irish & Scottish", "Uncommon", "Topographic", "Ridge or high place in Stirlingshire"],
  ["Farrell", "Irish & Scottish", "Common", "Patronymic", "Man of valor and great courage"],
  ["Finnegan", "Irish & Scottish", "Uncommon", "Descriptive", "Fair-haired or bright-featured"],
  ["Gallagher", "Irish & Scottish", "Common", "Patronymic", "Foreign helper or eager ally"],
  ["Innes", "Irish & Scottish", "Rare", "Topographic", "Island or river meadow in Moray"],
  ["Kavanagh", "Irish & Scottish", "Uncommon", "Patronymic", "Follower of Saint Kevin of Glendalough"],
  ["Kerrigan", "Irish & Scottish", "Rare", "Descriptive", "Dark-haired descendant of Ciar"],
  ["Lennox", "Irish & Scottish", "Uncommon", "Topographic", "Field of elm trees north of Glasgow"],
  ["MacAllister", "Irish & Scottish", "Uncommon", "Patronymic", "Son of Alasdair, defender of people"],
  ["MacLeod", "Irish & Scottish", "Common", "Patronymic", "Son of Leod, from Old Norse for unpretentious"],
  ["McBride", "Irish & Scottish", "Uncommon", "Patronymic", "Devotee of Saint Brigid"],
  ["Murphy", "Irish & Scottish", "Common", "Patronymic", "Sea warrior; Ireland's most widespread surname"],
  ["Nolan", "Irish & Scottish", "Common", "Descriptive", "Noble, famous, or champion"],
  ["O'Connor", "Irish & Scottish", "Common", "Patronymic", "Lover of hounds; royal clan of Connacht"],
  ["O'Sullivan", "Irish & Scottish", "Common", "Descriptive", "Dark-eyed or hawk-eyed one"],
  ["Quinn", "Irish & Scottish", "Common", "Patronymic", "Descendant of Conn, meaning wisdom or chief"],
  ["Sinclair", "Irish & Scottish", "Uncommon", "Noble", "From Saint-Clair in Normandy, settled in Scotland"],
  ["Urquhart", "Irish & Scottish", "Rare", "Topographic", "By the rowan wood; historic Highland clan"],
  ["Wallace", "Irish & Scottish", "Common", "Descriptive", "Foreigner or Briton from Strathclyde"],

  // ── French (24) ───────────────────────────────────────────────────────────
  ["Archambault", "French", "Rare", "Patronymic", "Genuine and bold; Old Germanic root via France"],
  ["Beaumont", "French", "Uncommon", "Noble", "Beautiful mountain or scenic hill"],
  ["Bernard", "French", "Common", "Patronymic", "Brave and strong as a bear"],
  ["Chevalier", "French", "Uncommon", "Noble", "Knight or mounted horseman"],
  ["Delacroix", "French", "Uncommon", "Topographic", "Of the cross; dweller by a crossroads shrine"],
  ["Dufresne", "French", "Uncommon", "Topographic", "Of the ash tree"],
  ["Fontaine", "French", "Common", "Topographic", "Natural spring or village fountain"],
  ["Gauthier", "French", "Common", "Patronymic", "Ruler of the army"],
  ["Hennequin", "French", "Rare", "Patronymic", "Little John; northern French medieval form"],
  ["Jourdain", "French", "Rare", "Topographic", "Jordan River; brought back by pilgrims"],
  ["Laurent", "French", "Common", "Descriptive", "Crowned with laurel leaves"],
  ["Lefevre", "French", "Common", "Occupational", "Blacksmith or metalworker"],
  ["Marchand", "French", "Common", "Occupational", "Trader or town merchant"],
  ["Montclair", "French", "Rare", "Noble", "Bright mountain peak"],
  ["Moreau", "French", "Common", "Descriptive", "Dark-complexioned or dark-haired"],
  ["Noel", "French", "Common", "Descriptive", "Born on or associated with Christmas Day"],
  ["Pelletier", "French", "Uncommon", "Occupational", "Furrier or leather merchant"],
  ["Quentin", "French", "Uncommon", "Patronymic", "Fifth-born; from Latin Quintinus"],
  ["Rousseau", "French", "Common", "Descriptive", "Little red-haired one"],
  ["Saint-Clair", "French", "Rare", "Noble", "Bright, clear sanctuary in Normandy"],
  ["Thibault", "French", "Uncommon", "Patronymic", "Bold among the people"],
  ["Valois", "French", "Rare", "Noble", "From the historic Valois valley north of Paris"],
  ["Vasseur", "French", "Rare", "Noble", "Vassal or feudal tenant"],
  ["Xavier", "French", "Rare", "Topographic", "New house; Basque-French noble lineage"],

  // ── German (24) ───────────────────────────────────────────────────────────
  ["Adler", "German", "Uncommon", "Descriptive", "Eagle; often from a house sign or crest"],
  ["Bauer", "German", "Common", "Occupational", "Farmer or neighboring cultivator"],
  ["Becker", "German", "Common", "Occupational", "Village baker"],
  ["Dietrich", "German", "Uncommon", "Patronymic", "Ruler of the people"],
  ["Eisenberg", "German", "Rare", "Topographic", "Iron mountain or mining town"],
  ["Fischer", "German", "Common", "Occupational", "Fisherman along river or coast"],
  ["Gruber", "German", "Common", "Topographic", "Dweller in a hollow or valley pit"],
  ["Hoffmann", "German", "Common", "Occupational", "Steward of a manor farm"],
  ["Jaeger", "German", "Uncommon", "Occupational", "Hunter or gamekeeper"],
  ["Keller", "German", "Common", "Occupational", "Cellar master or wine steward"],
  ["Lindemann", "German", "Uncommon", "Topographic", "Man living by the linden tree"],
  ["Mueller", "German", "Common", "Occupational", "Grain miller; Germany's most common surname"],
  ["Neumann", "German", "Common", "Descriptive", "Newcomer to a town or parish"],
  ["Osterhaus", "German", "Rare", "Topographic", "Eastern house or homestead"],
  ["Pfeiffer", "German", "Uncommon", "Occupational", "Piper or town fife player"],
  ["Richter", "German", "Common", "Occupational", "Village judge or magistrate"],
  ["Schneider", "German", "Common", "Occupational", "Tailor who cut cloth"],
  ["Ullrich", "German", "Uncommon", "Patronymic", "Prosperous heritage ruler"],
  ["Vogel", "German", "Common", "Occupational", "Bird catcher or cheerful singer"],
  ["Wagner", "German", "Common", "Occupational", "Wagon maker or wheelwright"],
  ["Weber", "German", "Common", "Occupational", "Loom weaver of linen and wool"],
  ["Ziegler", "German", "Uncommon", "Occupational", "Brick and roof-tile maker"],
  ["Zimmermann", "German", "Common", "Occupational", "Timber carpenter"],
  ["Zorn", "German", "Rare", "Descriptive", "Fiery temper or fierce spirit"],

  // ── Italian (22) ──────────────────────────────────────────────────────────
  ["Abate", "Italian", "Uncommon", "Occupational", "Abbot or steward of an abbey"],
  ["Bellini", "Italian", "Uncommon", "Descriptive", "Little handsome or charming one"],
  ["Bianchi", "Italian", "Common", "Descriptive", "White or fair-haired"],
  ["Castellano", "Italian", "Uncommon", "Noble", "Governor or keeper of a castle"],
  ["Conti", "Italian", "Common", "Noble", "Count or member of a noble household"],
  ["De Luca", "Italian", "Common", "Patronymic", "Son or descendant of Luke"],
  ["Esposito", "Italian", "Common", "Descriptive", "Foundling placed in care; classic Neapolitan name"],
  ["Ferrari", "Italian", "Common", "Occupational", "Ironworker or blacksmith"],
  ["Gallo", "Italian", "Common", "Descriptive", "Rooster; proud or early riser"],
  ["Innocenti", "Italian", "Rare", "Descriptive", "Innocent, pure-hearted"],
  ["Lombardi", "Italian", "Common", "Topographic", "Person from Lombardy in northern Italy"],
  ["Marchetti", "Italian", "Uncommon", "Patronymic", "Little Mark; descendant of Marco"],
  ["Moretti", "Italian", "Common", "Descriptive", "Little dark-haired one"],
  ["Neri", "Italian", "Uncommon", "Descriptive", "Dark-haired or swarthy"],
  ["Orsini", "Italian", "Rare", "Noble", "Little bear; historic Roman noble house"],
  ["Pellegrini", "Italian", "Common", "Descriptive", "Pilgrim or traveler from afar"],
  ["Quattrochi", "Italian", "Rare", "Descriptive", "Four eyes; playful nickname for spectacles"],
  ["Rinaldi", "Italian", "Uncommon", "Patronymic", "Wise ruler; from Germanic Raginwald"],
  ["Romano", "Italian", "Common", "Topographic", "Citizen of Rome"],
  ["Rossi", "Italian", "Common", "Descriptive", "Red-haired; Italy's most frequent surname"],
  ["Valenti", "Italian", "Uncommon", "Descriptive", "Strong, vigorous, and healthy"],
  ["Zamboni", "Italian", "Rare", "Patronymic", "Good John; northern Italian compound"],

  // ── Spanish & Portuguese (24) ─────────────────────────────────────────────
  ["Alvarez", "Spanish & Portuguese", "Common", "Patronymic", "Son of Álvaro, meaning guardian of all"],
  ["Barbosa", "Spanish & Portuguese", "Common", "Topographic", "Bearded or overgrown with thorny shrubs"],
  ["Castillo", "Spanish & Portuguese", "Common", "Topographic", "Dweller near a fortified castle"],
  ["Delgado", "Spanish & Portuguese", "Common", "Descriptive", "Slender or graceful in build"],
  ["Escobar", "Spanish & Portuguese", "Uncommon", "Topographic", "Place abundant in broom shrubs"],
  ["Fernandez", "Spanish & Portuguese", "Common", "Patronymic", "Son of Fernando, daring journeyer"],
  ["Garcia", "Spanish & Portuguese", "Common", "Patronymic", "Young or bear; Basque-origin Hispanic classic"],
  ["Guerrero", "Spanish & Portuguese", "Common", "Occupational", "Warrior or soldier"],
  ["Herrera", "Spanish & Portuguese", "Common", "Occupational", "Ironworks or smithy"],
  ["Ibarra", "Spanish & Portuguese", "Uncommon", "Topographic", "River valley in Basque"],
  ["Jimenez", "Spanish & Portuguese", "Common", "Patronymic", "Son of Jimeno, meaning one who hears"],
  ["Lopes", "Spanish & Portuguese", "Common", "Patronymic", "Son of Lopo, meaning wolf"],
  ["Mendoza", "Spanish & Portuguese", "Common", "Topographic", "Cold mountain in Basque"],
  ["Navarro", "Spanish & Portuguese", "Common", "Topographic", "Native of Navarre in northern Spain"],
  ["Oliveira", "Spanish & Portuguese", "Common", "Topographic", "Olive tree grove"],
  ["Pereira", "Spanish & Portuguese", "Common", "Topographic", "Pear tree orchard"],
  ["Quevedo", "Spanish & Portuguese", "Rare", "Topographic", "Enclosed clearing in Cantabria"],
  ["Ribeiro", "Spanish & Portuguese", "Common", "Topographic", "Small brook or riverside"],
  ["Salazar", "Spanish & Portuguese", "Uncommon", "Noble", "Old hall in Basque; historic noble line"],
  ["Teixeira", "Spanish & Portuguese", "Uncommon", "Topographic", "Place of yew trees"],
  ["Urrutia", "Spanish & Portuguese", "Rare", "Topographic", "Far side of the river in Basque"],
  ["Vargas", "Spanish & Portuguese", "Common", "Topographic", "Steep pasture or flooded meadow"],
  ["Ximenez", "Spanish & Portuguese", "Rare", "Patronymic", "Archaic Castilian spelling of Jiménez"],
  ["Zamora", "Spanish & Portuguese", "Uncommon", "Topographic", "From the walled city of Zamora"],

  // ── Nordic (20) ───────────────────────────────────────────────────────────
  ["Ahlstrom", "Nordic", "Rare", "Topographic", "Alder tree stream in Swedish"],
  ["Bergstrom", "Nordic", "Uncommon", "Topographic", "Mountain stream"],
  ["Dahl", "Nordic", "Common", "Topographic", "Valley or dale"],
  ["Eklund", "Nordic", "Uncommon", "Topographic", "Oak grove"],
  ["Forsberg", "Nordic", "Uncommon", "Topographic", "Waterfall mountain"],
  ["Gustafsson", "Nordic", "Common", "Patronymic", "Son of Gustaf, staff of the Goths"],
  ["Halvorsen", "Nordic", "Common", "Patronymic", "Son of Halvor, rock defender"],
  ["Isaksson", "Nordic", "Uncommon", "Patronymic", "Son of Isaac, meaning laughter"],
  ["Johansen", "Nordic", "Common", "Patronymic", "Son of Johan; Norway's leading surname"],
  ["Kjellberg", "Nordic", "Rare", "Topographic", "Spring or kettle-shaped hill"],
  ["Lindqvist", "Nordic", "Common", "Topographic", "Linden tree twig"],
  ["Nystrom", "Nordic", "Uncommon", "Topographic", "New river or fresh current"],
  ["Olsen", "Nordic", "Common", "Patronymic", "Son of Ole, ancestral heir"],
  ["Qvist", "Nordic", "Rare", "Topographic", "Branch or twig in Danish and Swedish"],
  ["Rasmussen", "Nordic", "Common", "Patronymic", "Son of Rasmus, meaning beloved"],
  ["Sandberg", "Nordic", "Common", "Topographic", "Sandy hill or dune"],
  ["Solberg", "Nordic", "Common", "Topographic", "Sunny mountain"],
  ["Ulrichsen", "Nordic", "Rare", "Patronymic", "Son of Ulrik, noble heritage"],
  ["Viklund", "Nordic", "Rare", "Topographic", "Bay grove along a fjord"],
  ["Westergaard", "Nordic", "Rare", "Topographic", "Western farmstead in Danish"],

  // ── Slavic (20) ───────────────────────────────────────────────────────────
  ["Antonov", "Slavic", "Common", "Patronymic", "Descendant of Anton, priceless"],
  ["Bogdanov", "Slavic", "Common", "Patronymic", "Gift of God"],
  ["Chernov", "Slavic", "Uncommon", "Descriptive", "Dark-haired or dark-eyed"],
  ["Dvorak", "Slavic", "Common", "Occupational", "Keeper of a manor courtyard in Czech"],
  ["Fedorov", "Slavic", "Common", "Patronymic", "Son of Fyodor, divine gift"],
  ["Gorski", "Slavic", "Uncommon", "Topographic", "From the mountains in Polish"],
  ["Ivanov", "Slavic", "Common", "Patronymic", "Son of Ivan, gracious gift"],
  ["Jankovic", "Slavic", "Common", "Patronymic", "Son of Janko in Serbian and Croatian"],
  ["Kowalski", "Slavic", "Common", "Occupational", "Blacksmith's family; classic Polish surname"],
  ["Lukasik", "Slavic", "Rare", "Patronymic", "Descendant of Łukasz"],
  ["Morozov", "Slavic", "Common", "Descriptive", "Frost; born during winter freeze"],
  ["Novak", "Slavic", "Common", "Descriptive", "Newcomer or pioneer across Czech, Slovak & Polish"],
  ["Orlov", "Slavic", "Uncommon", "Noble", "Of the eagle; famed Russian noble name"],
  ["Petrov", "Slavic", "Common", "Patronymic", "Son of Pyotr, meaning rock"],
  ["Sokolov", "Slavic", "Common", "Descriptive", "Of the falcon; swift and sharp-eyed"],
  ["Tarasov", "Slavic", "Uncommon", "Patronymic", "Son of Taras, restless or bold"],
  ["Uvarov", "Slavic", "Rare", "Noble", "Historic Russian noble lineage"],
  ["Volkov", "Slavic", "Common", "Descriptive", "Of the wolf"],
  ["Wisniewski", "Slavic", "Common", "Topographic", "From the cherry orchard in Polish"],
  ["Zajac", "Slavic", "Uncommon", "Descriptive", "Hare; agile and quick-footed"],

  // ── Greek (18) ────────────────────────────────────────────────────────────
  ["Alexiou", "Greek", "Common", "Patronymic", "Son of Alexios, defender"],
  ["Christodoulou", "Greek", "Common", "Descriptive", "Servant of Christ"],
  ["Dimitriou", "Greek", "Common", "Patronymic", "Follower of Demeter, earth goddess"],
  ["Economou", "Greek", "Common", "Occupational", "Household steward or manager"],
  ["Fotopoulos", "Greek", "Uncommon", "Patronymic", "Son of light"],
  ["Georgiou", "Greek", "Common", "Patronymic", "Son of George, farmer of the earth"],
  ["Ioannidis", "Greek", "Common", "Patronymic", "Descendant of Ioannis"],
  ["Kalogeropoulos", "Greek", "Rare", "Descriptive", "Son of the good elder or monk"],
  ["Laskaris", "Greek", "Rare", "Noble", "Historic Byzantine imperial family name"],
  ["Markopoulos", "Greek", "Uncommon", "Patronymic", "Son of Markos"],
  ["Nikolaou", "Greek", "Common", "Patronymic", "Victory of the people"],
  ["Papadopoulos", "Greek", "Common", "Occupational", "Son of a parish priest; Greece's top surname"],
  ["Raptis", "Greek", "Uncommon", "Occupational", "Tailor"],
  ["Stavros", "Greek", "Uncommon", "Descriptive", "Cross; symbol of faith"],
  ["Theodorou", "Greek", "Common", "Patronymic", "Gift of God"],
  ["Vassiliou", "Greek", "Common", "Noble", "Royal or kingly"],
  ["Xanthopoulos", "Greek", "Rare", "Descriptive", "Son of the golden-haired one"],
  ["Zervos", "Greek", "Rare", "Descriptive", "Left-handed"],

  // ── Middle Eastern (18) ───────────────────────────────────────────────────
  ["Abbasi", "Middle Eastern", "Common", "Noble", "Descendant of the Abbasid lineage; stern lion"],
  ["Al-Mansoor", "Middle Eastern", "Uncommon", "Descriptive", "The victorious or divinely aided"],
  ["Barakat", "Middle Eastern", "Common", "Descriptive", "Blessings and abundance"],
  ["Darwish", "Middle Eastern", "Uncommon", "Descriptive", "Humble spiritual seeker"],
  ["El-Sayed", "Middle Eastern", "Common", "Noble", "Master, lord, or respected elder"],
  ["Farouk", "Middle Eastern", "Uncommon", "Descriptive", "One who distinguishes truth from falsehood"],
  ["Haddad", "Middle Eastern", "Common", "Occupational", "Blacksmith; widespread across the Levant"],
  ["Ibrahim", "Middle Eastern", "Common", "Patronymic", "Father of many nations"],
  ["Jaber", "Middle Eastern", "Uncommon", "Descriptive", "Comforter or restorer"],
  ["Khoury", "Middle Eastern", "Common", "Occupational", "Parish priest in Levantine Arabic"],
  ["Mansour", "Middle Eastern", "Common", "Descriptive", "Triumphant and protected"],
  ["Nassar", "Middle Eastern", "Common", "Descriptive", "Helper and supporter of victory"],
  ["Qureshi", "Middle Eastern", "Uncommon", "Noble", "Belonging to the historic Quraysh tribe"],
  ["Rashid", "Middle Eastern", "Common", "Descriptive", "Rightly guided and wise"],
  ["Sabbagh", "Middle Eastern", "Rare", "Occupational", "Dyer of fine cloth"],
  ["Taha", "Middle Eastern", "Uncommon", "Descriptive", "Pure; revered Quranic opening letters"],
  ["Youssef", "Middle Eastern", "Common", "Patronymic", "God increases; Arabic form of Joseph"],
  ["Zayed", "Middle Eastern", "Uncommon", "Descriptive", "Growing in abundance and generosity"],

  // ── East Asian (22) ───────────────────────────────────────────────────────
  ["Aoki", "East Asian", "Common", "Topographic", "Blue or green tree in Japanese"],
  ["Chen", "East Asian", "Common", "Topographic", "Ancient state of Chen; one of China's largest surnames"],
  ["Fujimoto", "East Asian", "Uncommon", "Topographic", "Base of the wisteria tree in Japanese"],
  ["Han", "East Asian", "Common", "Topographic", "Great river or historic Korean & Chinese state"],
  ["Hoshino", "East Asian", "Rare", "Topographic", "Starry field in Japanese"],
  ["Ito", "East Asian", "Common", "Topographic", "Wisteria of Ise province in Japanese"],
  ["Jung", "East Asian", "Common", "Descriptive", "Upright, virtuous, or ancient state of Zheng"],
  ["Kim", "East Asian", "Common", "Descriptive", "Gold or metal; Korea's most common surname"],
  ["Kobayashi", "East Asian", "Common", "Topographic", "Small forest in Japanese"],
  ["Liang", "East Asian", "Common", "Topographic", "Bridge or ridge beam in Chinese"],
  ["Morita", "East Asian", "Uncommon", "Topographic", "Forest rice paddy in Japanese"],
  ["Nakamura", "East Asian", "Common", "Topographic", "Middle village in Japanese"],
  ["Oshiro", "East Asian", "Rare", "Topographic", "Great castle; Okinawan heritage"],
  ["Park", "East Asian", "Common", "Descriptive", "Radiant gourd; legendary Korean founder surname"],
  ["Qian", "East Asian", "Uncommon", "Occupational", "Treasurer or coin keeper in Chinese"],
  ["Sato", "East Asian", "Common", "Topographic", "Helpful wisteria; Japan's most frequent surname"],
  ["Takahashi", "East Asian", "Common", "Topographic", "High bridge in Japanese"],
  ["Ueda", "East Asian", "Uncommon", "Topographic", "Upper rice field in Japanese"],
  ["Wu", "East Asian", "Common", "Topographic", "Historic Wu kingdom in eastern China"],
  ["Xu", "East Asian", "Common", "Descriptive", "Calm, unhurried, and composed in Chinese"],
  ["Yamamoto", "East Asian", "Common", "Topographic", "Base of the mountain in Japanese"],
  ["Zhang", "East Asian", "Common", "Occupational", "Master bowmaker in Chinese"],

  // ── South Asian (20) ──────────────────────────────────────────────────────
  ["Agarwal", "South Asian", "Common", "Topographic", "Descendant of the ancient city of Agroha"],
  ["Banerjee", "South Asian", "Common", "Occupational", "Respected scholar-teacher of Bengal"],
  ["Chatterjee", "South Asian", "Common", "Occupational", "Learned mentor from Chatta village"],
  ["Desai", "South Asian", "Common", "Occupational", "District leader or regional administrator"],
  ["Gill", "South Asian", "Common", "Descriptive", "Prosperity and moisture; major Punjabi surname"],
  ["Iyer", "South Asian", "Common", "Noble", "Revered elder or scholar in South India"],
  ["Joshi", "South Asian", "Common", "Occupational", "Astronomer or Vedic astrologer"],
  ["Kapoor", "South Asian", "Common", "Descriptive", "Camphor; fragrant purity"],
  ["Kulkarni", "South Asian", "Common", "Occupational", "Village accountant and record keeper"],
  ["Malhotra", "South Asian", "Common", "Patronymic", "Protected lineage of Mehra"],
  ["Nair", "South Asian", "Common", "Noble", "Leader or guide in Kerala"],
  ["Patel", "South Asian", "Common", "Occupational", "Village headman or land steward in Gujarat"],
  ["Qadir", "South Asian", "Rare", "Descriptive", "Capable, mighty, and resourceful"],
  ["Rao", "South Asian", "Common", "Noble", "King, prince, or chief"],
  ["Sengupta", "South Asian", "Rare", "Noble", "Protected warrior-scholar of Bengal"],
  ["Sharma", "South Asian", "Common", "Descriptive", "Joy, shelter, and comfort"],
  ["Upadhyay", "South Asian", "Rare", "Occupational", "Preceptor or master teacher"],
  ["Verma", "South Asian", "Common", "Descriptive", "Shield, armor, and protector"],
  ["Yadav", "South Asian", "Common", "Patronymic", "Descendant of the ancient Yadu dynasty"],
  ["Zaveri", "South Asian", "Rare", "Occupational", "Jeweler and gem merchant"],
];

function normalizeInitial(surname: string): SurnameLetter {
  const clean = surname
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z]/g, "")
    .toUpperCase();
  const ch = clean.charAt(0) as SurnameLetter;
  return SURNAME_LETTERS.includes(ch) ? ch : "A";
}

function slugifyId(surname: string, origin: string): string {
  return `${surname}-${origin}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const SURNAME_CATALOG: SurnameEntry[] = RAW_SURNAMES.map(
  ([surname, origin, rarity, type, meaning]) => ({
    id: slugifyId(surname, origin),
    surname,
    origin,
    letter: normalizeInitial(surname),
    rarity,
    type,
    meaning,
  }),
);

export interface SurnameFilterOptions {
  origin: SurnameOrigin | "all";
  letter: SurnameLetter | "all";
  rarity: SurnameRarity | "all";
}

export function filterSurnames(filters: SurnameFilterOptions): SurnameEntry[] {
  return SURNAME_CATALOG.filter((entry) => {
    if (filters.origin !== "all" && entry.origin !== filters.origin) return false;
    if (filters.letter !== "all" && entry.letter !== filters.letter) return false;
    if (filters.rarity !== "all" && entry.rarity !== filters.rarity) return false;
    return true;
  });
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawSurnames(
  pool: SurnameEntry[],
  count: number,
  usedIds: string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: SurnameEntry[]; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) {
    return { drawn: [], nextUsed: usedIds, reshuffled: false };
  }
  const target = Math.max(1, Math.min(20, count, pool.length));
  if (!noRepeat) {
    const drawn = shuffleWithRng(pool, rng).slice(0, target);
    return { drawn, nextUsed: usedIds, reshuffled: false };
  }

  const usedSet = new Set(usedIds);
  const available = pool.filter((item) => !usedSet.has(item.id));
  if (available.length >= target) {
    const drawn = shuffleWithRng(available, rng).slice(0, target);
    return {
      drawn,
      nextUsed: [...usedIds, ...drawn.map((d) => d.id)],
      reshuffled: false,
    };
  }

  const firstPart = shuffleWithRng(available, rng);
  const pickedIds = new Set(firstPart.map((d) => d.id));
  const refill = shuffleWithRng(
    pool.filter((item) => !pickedIds.has(item.id)),
    rng,
  ).slice(0, target - firstPart.length);
  const drawn = [...firstPart, ...refill];
  const poolIdSet = new Set(pool.map((p) => p.id));
  const retainedOtherIds = usedIds.filter((id) => !poolIdSet.has(id));
  return {
    drawn,
    nextUsed: [...retainedOtherIds, ...drawn.map((d) => d.id)],
    reshuffled: true,
  };
}

export function formatSurnamesCopyText(items: SurnameEntry[]): string {
  return items
    .map((item) => `${item.surname} (${item.origin}, ${item.rarity}) — ${item.meaning}`)
    .join("\n");
}
