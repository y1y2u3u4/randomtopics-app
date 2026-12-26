export type NewYearTriviaCategoryId =
  | "traditions"
  | "history"
  | "world"
  | "fun-facts";

export type NewYearTriviaCategoryFilter = "mixed" | NewYearTriviaCategoryId;

export type NewYearTriviaDifficulty = "easy" | "medium" | "hard";

export type NewYearTriviaDifficultyFilter = "all" | NewYearTriviaDifficulty;

export type NewYearTriviaCount = 1 | 5 | 10;

export interface NewYearTriviaQuestion {
  id: string;
  question: string;
  answer: string;
  distractors: [string, string, string];
  category: NewYearTriviaCategoryId;
  difficulty: NewYearTriviaDifficulty;
  explanation: string;
}

export interface NewYearTriviaCategoryMeta {
  id: NewYearTriviaCategoryId;
  label: string;
  fullTitle: string;
  emoji: string;
  description: string;
}

export const NEW_YEAR_TRIVIA_CATEGORIES: readonly NewYearTriviaCategoryMeta[] = [
  {
    id: "traditions",
    label: "Traditions",
    fullTitle: "New Year Traditions Around the World",
    emoji: "🌍",
    description:
      "Lucky foods, symbolic outfits, midnight customs, and festive rituals from every continent.",
  },
  {
    id: "history",
    label: "History",
    fullTitle: "History of New Year's Eve",
    emoji: "🕰️",
    description:
      "Ancient calendars, Times Square milestones, parades, broadcasts, and centuries-old celebrations.",
  },
  {
    id: "world",
    label: "World",
    fullTitle: "World Countdowns, Pop Culture & Milestones",
    emoji: "🎆",
    description:
      "Global city drops, classic New Year movies, TV episodes, iconic songs, and memorable midnight moments.",
  },
  {
    id: "fun-facts",
    label: "Fun Facts",
    fullTitle: "Resolutions, Science & Fun Facts",
    emoji: "✨",
    description:
      "Astronomy, fireworks chemistry, Champagne physics, time-zone quirks, and resolution psychology.",
  },
] as const;

export const NEW_YEAR_TRIVIA_CATEGORY_FILTERS: readonly NewYearTriviaCategoryFilter[] =
  ["mixed", "traditions", "history", "world", "fun-facts"] as const;

export const NEW_YEAR_TRIVIA_DIFFICULTIES: readonly NewYearTriviaDifficulty[] = [
  "easy",
  "medium",
  "hard",
] as const;

export const NEW_YEAR_TRIVIA_CATEGORY_MAP: Record<
  NewYearTriviaCategoryId,
  NewYearTriviaCategoryMeta
> = {
  traditions: NEW_YEAR_TRIVIA_CATEGORIES[0],
  history: NEW_YEAR_TRIVIA_CATEGORIES[1],
  world: NEW_YEAR_TRIVIA_CATEGORIES[2],
  "fun-facts": NEW_YEAR_TRIVIA_CATEGORIES[3],
};

export const NEW_YEAR_TRIVIA_QUESTIONS: readonly NewYearTriviaQuestion[] = [
  // =========================================================================
  // 1. TRADITIONS (30 questions: 10 Easy, 10 Medium, 10 Hard)
  // =========================================================================
  {
    id: "tr-e1",
    category: "traditions",
    difficulty: "easy",
    question:
      "In the Philippines, what circular clothing pattern is popularly worn on New Year's Eve to symbolize coins and good fortune?",
    answer: "Polka dots",
    distractors: ["Plaid checks", "Vertical stripes", "Paisley swirls"],
    explanation:
      "Round shapes represent coins and prosperity in Filipino New Year tradition, so many people wear polka-dot outfits and display round fruits.",
  },
  {
    id: "tr-e2",
    category: "traditions",
    difficulty: "easy",
    question:
      "In Germany and Austria, which sweet almond-paste animal figurine is commonly exchanged as a New Year's good-luck charm?",
    answer: "A marzipan pig",
    distractors: ["A marzipan owl", "A marzipan fox", "A marzipan swan"],
    explanation:
      "Called a Glücksschwein (lucky pig), pigs have symbolized abundance and good fortune in German-speaking countries for centuries.",
  },
  {
    id: "tr-e3",
    category: "traditions",
    difficulty: "easy",
    question:
      "In many Latin American countries, wearing yellow underwear on New Year's Eve is traditionally believed to attract what?",
    answer: "Prosperity and good luck",
    distractors: ["Long-distance travel", "Quiet sleep", "Good weather"],
    explanation:
      "Yellow symbolizes gold and luck in countries like Mexico, Peru, and Colombia, while red is chosen by those hoping for romance.",
  },
  {
    id: "tr-e4",
    category: "traditions",
    difficulty: "easy",
    question:
      "Which Pennsylvania Dutch New Year's Day dinner pairs a meat symbolizing forward progress with shredded fermented cabbage?",
    answer: "Pork and sauerkraut",
    distractors: ["Roast duck and beets", "Lamb and barley", "Turkey and cranberries"],
    explanation:
      "Pigs root forward with their snouts—unlike chickens that scratch backward—making pork and sauerkraut a classic New Year's Day lucky meal.",
  },
  {
    id: "tr-e5",
    category: "traditions",
    difficulty: "easy",
    question:
      "In Japan, what festive gift do adults give children in small decorated envelopes called pochibukuro during the New Year?",
    answer: "Lucky gift money (Otoshidama)",
    distractors: ["Origami paper cranes", "Wooden spinning tops", "Sweet rice crackers"],
    explanation:
      "Otoshidama is a cherished Japanese custom in which parents and relatives present crisp new bills in decorative envelopes to children.",
  },
  {
    id: "tr-e6",
    category: "traditions",
    difficulty: "easy",
    question:
      "Which golden-crusted jelly doughnut, known as Berliner or Pfannkuchen, is a staple New Year's Eve treat across Germany?",
    answer: "A jam-filled doughnut",
    distractors: ["A cinnamon pretzel", "An apple strudel", "A honey waffle"],
    explanation:
      "Bakeries across Germany sell millions of jam-filled Berliners on Silvester, sometimes sneaking one filled with mustard as a playful prank.",
  },
  {
    id: "tr-e7",
    category: "traditions",
    difficulty: "easy",
    question:
      "In South Korea, eating a bowl of sliced rice cake soup called tteokguk on New Year's Day traditionally marks what milestone?",
    answer: "Growing a year older",
    distractors: ["Finishing winter school", "Starting spring planting", "Naming a new house"],
    explanation:
      "In traditional Korean custom, finishing a bowl of tteokguk with coin-shaped rice cakes symbolized turning one year older and welcoming abundance.",
  },
  {
    id: "tr-e8",
    category: "traditions",
    difficulty: "easy",
    question:
      "In many Western homes, what custom encourages people to open their front and back doors right at midnight on December 31?",
    answer: "Letting the old year out and the new year in",
    distractors: ["Cooling down party rooms", "Listening for passing carolers", "Testing winter drafts"],
    explanation:
      "Opening doors at midnight is an old British and Irish folk tradition meant to sweep out bad luck from the past year and welcome fresh fortune.",
  },
  {
    id: "tr-e9",
    category: "traditions",
    difficulty: "easy",
    question:
      "In Italy, what color of clothing or underwear is traditionally worn on New Year's Eve for good luck and passion?",
    answer: "Red",
    distractors: ["Silver", "Emerald green", "Navy blue"],
    explanation:
      "Wearing red on La Festa di San Silvestro dates back to Roman times, when red fabric symbolized vitality, protection, and good fortune.",
  },
  {
    id: "tr-e10",
    category: "traditions",
    difficulty: "easy",
    question:
      "In traditional European folklore, why do some families avoid doing laundry on New Year's Day?",
    answer: "To avoid washing away good luck",
    distractors: ["Because soap was taxed in January", "To keep pipes from freezing", "Because linen needed winter sun"],
    explanation:
      "An old superstition warns that washing clothes or sweeping on January 1 might symbolically wash or sweep away the household's luck for the year.",
  },
  {
    id: "tr-m1",
    category: "traditions",
    difficulty: "medium",
    question:
      "In the Czech Republic, cutting which fruit crosswise on New Year's Eve reveals a star-shaped core believed to predict good health?",
    answer: "An apple",
    distractors: ["A pear", "A quince", "A pomegranate"],
    explanation:
      "When sliced horizontally across the middle, an apple's seed pockets form a five-pointed star, viewed as a cheerful omen for the coming year.",
  },
  {
    id: "tr-m2",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Greece, which pungent kitchen vegetable is traditionally hung outside the front door on New Year's Day as a symbol of rebirth?",
    answer: "An onion",
    distractors: ["A garlic braid", "A fennel bulb", "A turnip"],
    explanation:
      "Because sea onions and regular onions sprout new shoots even without soil, Greeks hang one on the door and tap children gently with it on January 1.",
  },
  {
    id: "tr-m3",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Norway and Denmark, what towering conical New Year's Eve cake is built from 18 concentric rings of almond pastry?",
    answer: "Kransekake",
    distractors: ["Kugelhopf", "Stollen", "Pavlova"],
    explanation:
      "Kransekake (wreath cake) is decorated with icing and small flags, and hosts often place a bottle of sparkling wine right inside its hollow center.",
  },
  {
    id: "tr-m4",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Japan, what stacked pair of round rice cakes topped with a bitter orange (daidai) is displayed as a New Year decoration?",
    answer: "Kagami mochi",
    distractors: ["Taiyaki", "Mitarashi dango", "Dorayaki"],
    explanation:
      "Kagami mochi means 'mirror rice cake' and is traditionally broken and eaten on January 11 during Kagami Biraki for good health.",
  },
  {
    id: "tr-m5",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Scottish Hogmanay first-footing, what black household item is traditionally carried as a gift to wish the host a warm hearth?",
    answer: "A lump of coal",
    distractors: ["An iron horseshoe", "A cast-iron kettle", "A black feather"],
    explanation:
      "First-footers traditionally brought symbolic gifts such as coal for warmth, shortbread for food, salt for flavor, and whisky for good cheer.",
  },
  {
    id: "tr-m6",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Belgium, what do children traditionally read aloud to their parents and godparents on New Year's morning?",
    answer: "A handwritten New Year's letter (Nieuwjaarsbrief)",
    distractors: ["A book of winter riddles", "A calendar poem in Latin", "A list of household chores"],
    explanation:
      "Children decorate and practice reading their Nieuwjaarsbrief at school, then recite their wishes to family members on January 1 in exchange for small gifts.",
  },
  {
    id: "tr-m7",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Japanese retail culture, what mystery grab bags sold during the first days of January promise goods worth more than their price?",
    answer: "Fukubukuro (lucky bags)",
    distractors: ["Bento boxes", "Furoshiki wraps", "Omamori charms"],
    explanation:
      "Department stores and boutiques across Japan sell sealed fukubukuro starting January 1 or 2, drawing eager queues of bargain hunters.",
  },
  {
    id: "tr-m8",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Sweden and Finland, what single surprise item hidden inside holiday rice pudding promises good luck or marriage in the new year?",
    answer: "A whole blanched almond",
    distractors: ["A cinnamon stick", "A dried fig", "A silver thimble"],
    explanation:
      "Whoever scoops up the single hidden almond in the pot of rice porridge (risgrynsgröt) is said to enjoy special luck in the year ahead.",
  },
  {
    id: "tr-m9",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Bulgaria, what flaky cheese-filled pastry called banitsa is baked with paper fortunes and a coin tucked inside for New Year's Eve?",
    answer: "Banitsa with kusmeti (luck charms)",
    distractors: ["Baklava with cloves", "Borek with walnuts", "Strudel with cherries"],
    explanation:
      "Families spin the banitsa tray three times before each person takes the slice in front of them to reveal their fortune (kusmet) for the year.",
  },
  {
    id: "tr-m10",
    category: "traditions",
    difficulty: "medium",
    question:
      "In Italy, what rich spiced pork sausage is classically sliced and served atop New Year's Eve lentils?",
    answer: "Cotechino (or Zampone)",
    distractors: ["Bresaola", "Prosciutto crudo", "Mortadella"],
    explanation:
      "Cotechino con lenticchie pairs hearty pork sausage (abundance) with coin-shaped lentils (prosperity) on Italian New Year's Eve tables.",
  },
  {
    id: "tr-h1",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Cape Town, South Africa, what exuberant January 2 street carnival grew out of the one day enslaved workers were historically granted off?",
    answer: "Tweede Nuwe Jaar (Kaapse Klopse)",
    distractors: ["Ubuntu Day Parade", "Table Mountain Lantern March", "Cape Good Hope Regatta"],
    explanation:
      "Celebrated on January 2 ('Second New Year'), the Cape Town Minstrel Carnival features thousands of brightly costumed musicians and dancers.",
  },
  {
    id: "tr-h2",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Appenzell, Switzerland, costumed mummers called Silvesterkläuse celebrate New Year's Eve twice—on December 31 and on which Julian-calendar date?",
    answer: "January 13",
    distractors: ["January 6", "January 20", "February 2"],
    explanation:
      "Appenzell preserves both Gregorian New Year's Eve and the Old Julian New Year's Eve (Alter Silvester) on January 13 with intricate headdresses and yodeling.",
  },
  {
    id: "tr-h3",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Japan, what term describes the auspicious first sunrise of the New Year that crowds hike mountains or visit beaches to watch?",
    answer: "Hatsuhinode",
    distractors: ["Hanami", "Tsukimi", "Momijigari"],
    explanation:
      "Hatsuhinode literally means 'first sunrise'; viewing the dawn on January 1 is believed to invite health and clarity for the entire year.",
  },
  {
    id: "tr-h4",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Wales, what ancient New Year's Day custom involves children carrying a decorated apple pierced with cloves and oats while singing door to door?",
    answer: "Calennig",
    distractors: ["Mari Lwyd", "Eisteddfod", "Nos Galan"],
    explanation:
      "Calennig (meaning 'New Year's gift') features a skewered apple on tripod twigs dusted with flour and greenery, offered in exchange for coins or sweets.",
  },
  {
    id: "tr-h5",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Brazil, followers of Afro-Brazilian traditions cast white flowers and tiny wooden boats into the Atlantic at midnight to honor which sea deity?",
    answer: "Iemanjá (Yemọja)",
    distractors: ["Oxalá", "Tupã", "Pachamama"],
    explanation:
      "Iemanjá is revered as the Queen of the Sea; if the waves pull the flowers out to sea, the wish is believed to be accepted.",
  },
  {
    id: "tr-h6",
    category: "traditions",
    difficulty: "hard",
    question:
      "In the Mexican and Puerto Rican tradition of tossing a bucket of water out the window on New Year's Eve, what does the splash symbolize?",
    answer: "Driving away stale energy and past troubles",
    distractors: ["Blessing the neighborhood pavement", "Forecasting spring rainfall", "Cooling down fireworks embers"],
    explanation:
      "Throwing out water symbolizes cleansing the home of old worries so the household starts January 1 refreshed.",
  },
  {
    id: "tr-h7",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Japan, what is the traditional first calligraphy writing session of the year, held on January 2 to express one's hopes in ink?",
    answer: "Kakizome",
    distractors: ["Kintsugi", "Ikebana", "Origami"],
    explanation:
      "During kakizome ('first writing'), people brush auspicious kanji or short poems onto paper using fresh ink.",
  },
  {
    id: "tr-h8",
    category: "traditions",
    difficulty: "hard",
    question:
      "In Spain, what traditional midnight pastry ring—often shared through the Epiphany week—hides both a small king figurine and a dry fava bean?",
    answer: "Roscón de Reyes",
    distractors: ["Churro relleno", "Tarta de Santiago", "Polvorón"],
    explanation:
      "Popular across Spain's New Year season leading into January 6, finding the king crowns you for the day while finding the fava bean means you buy next year's cake.",
  },
  {
    id: "tr-h9",
    category: "traditions",
    difficulty: "hard",
    question:
      "In the Netherlands, what bracing New Year's Day tradition draws tens of thousands of orange-hatted swimmers into the North Sea at Scheveningen?",
    answer: "Nieuwjaarsduik (New Year's Dive)",
    distractors: ["Elfstedentocht", "Koningsdag Plunge", "Tulip Splash"],
    explanation:
      "Started in 1960, the Dutch Nieuwjaarsduik sends swimmers sprinting into icy winter surf before warming up with bowls of thick pea soup (erwtensoep).",
  },
  {
    id: "tr-h10",
    category: "traditions",
    difficulty: "hard",
    question:
      "In northern England's Allendale, Northumberland, what flaming New Year's Eve parade sees locals called Guisers carry blazing tar barrels on their heads?",
    answer: "The Allendale Tar Bar'l",
    distractors: ["The Yorkshire Lantern Walk", "The Durham Torch Run", "The Cumbria Ember Festival"],
    explanation:
      "Dating back over 160 years, 45 costumed Guisers march through Allendale carrying half-barrels of burning tar to ignite the midnight ceremonial bonfire.",
  },

  // =========================================================================
  // 2. HISTORY (30 questions: 10 Easy, 10 Medium, 10 Hard)
  // =========================================================================
  {
    id: "hi-e1",
    category: "history",
    difficulty: "easy",
    question:
      "Before Times Square got its current name in 1904 after The New York Times moved there, what was the Manhattan intersection called?",
    answer: "Longacre Square",
    distractors: ["Herald Square", "Union Square", "Madison Square"],
    explanation:
      "Longacre Square was renamed Times Square in April 1904, and publisher Adolph Ochs celebrated the newspaper's new tower with a New Year's Eve fireworks show.",
  },
  {
    id: "hi-e2",
    category: "history",
    difficulty: "easy",
    question:
      "Before New York's Times Square celebration began in 1904, where did crowds gather in Lower Manhattan to hear midnight bells on New Year's Eve?",
    answer: "Trinity Church",
    distractors: ["Central Park Bethesda Fountain", "Brooklyn Bridge Promenade", "Ellis Island"],
    explanation:
      "For decades in the 19th century, New Yorkers packed Broadway outside Trinity Church to listen to its chimes ring in the New Year.",
  },
  {
    id: "hi-e3",
    category: "history",
    difficulty: "easy",
    question:
      "Approximately how much did the very first 1907 Times Square New Year's Eve Ball weigh?",
    answer: "700 pounds",
    distractors: ["75 pounds", "2,500 pounds", "12,000 pounds"],
    explanation:
      "Built from iron and wood and studded with 100 incandescent bulbs, the 1907 ball measured 5 feet across and weighed about 700 pounds.",
  },
  {
    id: "hi-e4",
    category: "history",
    difficulty: "easy",
    question:
      "Which American broadcast host took over as the primary face of 'New Year's Rockin' Eve' in Times Square after Dick Clark?",
    answer: "Ryan Seacrest",
    distractors: ["Carson Daly", "Anderson Cooper", "Jimmy Fallon"],
    explanation:
      "Ryan Seacrest joined the broadcast as co-host in December 2005 and became its lead host following Dick Clark's passing in 2012.",
  },
  {
    id: "hi-e5",
    category: "history",
    difficulty: "easy",
    question:
      "In what year did Pasadena's very first Tournament of Roses Parade roll down the streets of California?",
    answer: "1890",
    distractors: ["1850", "1920", "1946"],
    explanation:
      "Members of Pasadena's Valley Hunt Club decorated horse-drawn carriages with fresh winter flowers on January 1, 1890, to showcase California's mild climate.",
  },
  {
    id: "hi-e6",
    category: "history",
    difficulty: "easy",
    question:
      "Which lightweight metal replaced wrought iron for the Times Square New Year's Eve Ball in 1955, trimming its weight to just 150 pounds?",
    answer: "Aluminum",
    distractors: ["Titanium", "Copper", "Brass"],
    explanation:
      "The 1955 aluminum ball weighed only 150 pounds and served for more than four decades—including its famous 'Big Apple' makeover in the 1980s.",
  },
  {
    id: "hi-e7",
    category: "history",
    difficulty: "easy",
    question:
      "During the 1980s (1981–1988), what famous New York City emblem was the Times Square New Year's Eve Ball decorated to resemble?",
    answer: "A glowing red apple (The Big Apple)",
    distractors: ["The Statue of Liberty's torch", "A yellow taxi cab", "A baseball"],
    explanation:
      "To support New York's 'I Love NY' tourism campaign, red bulbs and a green stem transformed the ball into a giant glowing apple for seven years.",
  },
  {
    id: "hi-e8",
    category: "history",
    difficulty: "easy",
    question:
      "In ancient Egypt, the arrival of the New Year was linked to the annual flooding of which river?",
    answer: "The Nile",
    distractors: ["The Tigris", "The Euphrates", "The Jordan"],
    explanation:
      "Ancient Egyptians began their year (Wepet Renpet) in mid-summer when the Nile's annual flood returned life-giving silt to farmland.",
  },
  {
    id: "hi-e9",
    category: "history",
    difficulty: "easy",
    question:
      "What iconic New Year's Eve symbol—representing the brand-new year in a diaper and sash—was popularized on 'Saturday Evening Post' magazine covers?",
    answer: "Baby New Year",
    distractors: ["The Midnight Owl", "Captain Calendar", "Jack Frost"],
    explanation:
      "Illustrator J.C. Leyendecker painted dozens of beloved Baby New Year covers for The Saturday Evening Post starting in 1907.",
  },
  {
    id: "hi-e10",
    category: "history",
    difficulty: "easy",
    question:
      "Which century-old Coney Island swimming club, founded in 1903, hosts one of America's oldest New Year's Day ocean plunges?",
    answer: "The Coney Island Polar Bear Club",
    distractors: ["The Atlantic Walrus Society", "The Brighton Beach Seals", "The Brooklyn Frost Club"],
    explanation:
      "Physical-culture pioneer Bernarr Macfadden founded the Coney Island Polar Bear Club in 1903, believing winter sea dips boosted vigor.",
  },
  {
    id: "hi-m1",
    category: "history",
    difficulty: "medium",
    question:
      "Why did New York City ban rooftop fireworks at One Times Square in 1907, directly prompting the invention of the glowing Ball Drop?",
    answer: "Hot ashes and debris rained onto spectators below",
    distractors: ["Fireworks factories went on strike", "Subway tunnels shook too violently", "Newspapers refused to sponsor gunpowder"],
    explanation:
      "After blazing embers fell into the packed crowd below, city officials banned rooftop pyrotechnics, so Adolph Ochs commissioned an electric time ball instead.",
  },
  {
    id: "hi-m2",
    category: "history",
    difficulty: "medium",
    question:
      "What ancient Babylonian spring festival, lasting 11 to 12 days around the vernal equinox, marked their New Year?",
    answer: "Akitu",
    distractors: ["Saturnalia", "Lupercalia", "Beltane"],
    explanation:
      "During Akitu, Babylonians reaffirmed loyalty to the king and made solemn promises to return borrowed farm tools—an early ancestor of New Year's resolutions.",
  },
  {
    id: "hi-m3",
    category: "history",
    difficulty: "medium",
    question:
      "Which French king issued the Edict of Roussillon in 1564, decreeing January 1 as the official start of the year across France?",
    answer: "King Charles IX",
    distractors: ["King Louis XIV", "King Henry IV", "King Francis I"],
    explanation:
      "Before 1564, different French provinces started the year on Easter, Christmas, or March 25; the Edict of Roussillon unified the kingdom on January 1.",
  },
  {
    id: "hi-m4",
    category: "history",
    difficulty: "medium",
    question:
      "In the first-ever Rose Bowl football game on January 1, 1902, which university defeated Stanford 49–0?",
    answer: "Michigan",
    distractors: ["Yale", "Harvard", "Notre Dame"],
    explanation:
      "Michigan's dominant 49–0 victory led Tournament of Roses organizers to replace football with Roman-style chariot races until football returned in 1916.",
  },
  {
    id: "hi-m5",
    category: "history",
    difficulty: "medium",
    question:
      "In 1752, when Great Britain and its colonies switched from the Julian to the Gregorian calendar, how many days were skipped in September?",
    answer: "11 days",
    distractors: ["3 days", "7 days", "21 days"],
    explanation:
      "Wednesday, September 2, 1752, was immediately followed by Thursday, September 14, 1752, aligning the British calendar with continental Europe.",
  },
  {
    id: "hi-m6",
    category: "history",
    difficulty: "medium",
    question:
      "What historic New Year's Eve church gathering on December 31, 1862, saw Black communities await the signing of the Emancipation Proclamation?",
    answer: "Freedom's Eve (Watch Night)",
    distractors: ["Jubilee Bell Night", "Liberty Lantern Vigil", "The Midnight Covenant"],
    explanation:
      "Known as Freedom's Eve, congregations prayed through the night until January 1, 1863, when the Emancipation Proclamation officially took effect.",
  },
  {
    id: "hi-m7",
    category: "history",
    difficulty: "medium",
    question:
      "In what year did the Times Square New Year's Eve Ball switch to energy-efficient LED lighting for its 100th-anniversary celebration?",
    answer: "2007",
    distractors: ["1995", "2000", "2015"],
    explanation:
      "For its centennial drop welcoming 2008 on December 31, 2007, the ball debuted 9,576 LEDs capable of producing more than 16 million colors.",
  },
  {
    id: "hi-m8",
    category: "history",
    difficulty: "medium",
    question:
      "At which two Manhattan hotels did bandleader Guy Lombardo famously broadcast his New Year's Eve radio and TV shows for nearly 50 years?",
    answer: "The Roosevelt Hotel and the Waldorf-Astoria",
    distractors: ["The Plaza and the Algonquin", "The St. Regis and the Pierre", "The Biltmore and the Chelsea"],
    explanation:
      "From 1929 to 1976, Guy Lombardo and His Royal Canadians beamed 'Auld Lang Syne' live from the Roosevelt Grill and later the Waldorf-Astoria.",
  },
  {
    id: "hi-m9",
    category: "history",
    difficulty: "medium",
    question:
      "In ancient Rome, why was January 1 chosen in 153 BCE as the official date for new civil leaders to take office?",
    answer: "To allow consuls time to organize spring military campaigns",
    distractors: ["To match the winter solstice", "To honor the founding of Rome", "To align with Egyptian harvests"],
    explanation:
      "Moving consul inaugurations from March 15 to January 1 gave Rome's newly elected leaders extra winter months to raise troops and march to distant provinces.",
  },
  {
    id: "hi-m10",
    category: "history",
    difficulty: "medium",
    question:
      "During medieval Europe, what dramatic chivalric New Year promise did knights swear upon a roasted bird at Christmas and New Year feasts?",
    answer: "The Peacock Vow",
    distractors: ["The Falcon Oath", "The Swan Pledge", "The Raven Decree"],
    explanation:
      "Knights placed their hands on a ceremonial peacock at year-end banquets to renew their vows of courage, honor, and loyalty.",
  },
  {
    id: "hi-h1",
    category: "history",
    difficulty: "hard",
    question:
      "Which bright star's pre-dawn rising on the eastern horizon signaled the ancient Egyptian New Year (Wepet Renpet)?",
    answer: "Sirius (Sopdet)",
    distractors: ["Polaris", "Betelgeuse", "Vega"],
    explanation:
      "After disappearing behind the Sun's glare for 70 days, the heliacal rising of Sirius coincided closely with the annual Nile inundation.",
  },
  {
    id: "hi-h2",
    category: "history",
    difficulty: "hard",
    question:
      "How many handcrafted Waterford crystal triangles cover the permanent 11,875-pound Times Square New Year's Eve Ball installed in 2008?",
    answer: "2,688",
    distractors: ["504", "1,000", "5,120"],
    explanation:
      "The 12-foot geodesic sphere carries 2,688 triangular crystal panels illuminated by 32,256 LEDs, perched atop One Times Square year-round.",
  },
  {
    id: "hi-h3",
    category: "history",
    difficulty: "hard",
    question:
      "Which NBC radio and television announcer became the first voice to narrate the Times Square Ball Drop live on television?",
    answer: "Ben Grauer",
    distractors: ["Walter Cronkite", "Edward R. Murrow", "Ed Sullivan"],
    explanation:
      "Ben Grauer anchored NBC's Times Square New Year's Eve broadcasts for decades, bringing the countdown into living rooms starting in the early TV era.",
  },
  {
    id: "hi-h4",
    category: "history",
    difficulty: "hard",
    question:
      "In 1740, which English founder of Methodism held one of the earliest formal Christian 'Watch Night' services to reflect on the turn of the year?",
    answer: "John Wesley",
    distractors: ["Martin Luther", "John Calvin", "George Fox"],
    explanation:
      "John Wesley introduced late-night Covenant Renewal and Watch Night services as a reflective alternative to rowdy tavern revelry.",
  },
  {
    id: "hi-h5",
    category: "history",
    difficulty: "hard",
    question:
      "Which ancient Greek god of wine and renewal was carried in a winnowing basket at winter festivals, inspiring the modern image of Baby New Year?",
    answer: "Dionysus",
    distractors: ["Apollo", "Hermes", "Poseidon"],
    explanation:
      "Around 600 BCE, Athenians paraded an infant figure symbolizing Dionysus's yearly rebirth—a visual motif that evolved into Baby New Year.",
  },
  {
    id: "hi-h6",
    category: "history",
    difficulty: "hard",
    question:
      "Which astronomer from Alexandria advised Julius Caesar on designing the 365.25-day Julian calendar in 46 BCE?",
    answer: "Sosigenes of Alexandria",
    distractors: ["Eratosthenes", "Ptolemy", "Aristarchus"],
    explanation:
      "Caesar consulted the Alexandrian astronomer Sosigenes to replace Rome's drifting lunar-solar calendar with a stable solar year and quadrennial leap day.",
  },
  {
    id: "hi-h7",
    category: "history",
    difficulty: "hard",
    question:
      "In what year did the very first 'New Year's Rockin' Eve' air on NBC (originally hosted by Three Dog Night before Dick Clark stepped onstage)?",
    answer: "1972",
    distractors: ["1964", "1979", "1984"],
    explanation:
      "Dick Clark created the show to offer a rock-and-pop alternative to Guy Lombardo's big band; its premiere aired on December 31, 1972.",
  },
  {
    id: "hi-h8",
    category: "history",
    difficulty: "hard",
    question:
      "In what year did London first light up the newly built London Eye (Millennium Wheel) as the focal point of its Thames New Year's Eve celebration?",
    answer: "1999 (welcoming 2000)",
    distractors: ["1990", "2005", "2012"],
    explanation:
      "Constructed for the Millennium celebrations, the London Eye opened ceremonially on December 31, 1999, and soon became Britain's signature NYE fireworks backdrop.",
  },
  {
    id: "hi-h9",
    category: "history",
    difficulty: "hard",
    question:
      "In 1999, before the year 2000 began, what nickname was given to the small 1907-to-1999 transition when New York's ball drop moved from manual ropes to computer-synced precision?",
    answer: "The Millennium Ball (first Waterford crystal ball)",
    distractors: ["The Apollo Sphere", "The Diamond Beacon", "The Century Orb"],
    explanation:
      "Unveiled for December 31, 1999, the 6-foot Millennium Ball weighed 1,070 pounds and introduced Waterford crystal triangles and computerized light choreography.",
  },
  {
    id: "hi-h10",
    category: "history",
    difficulty: "hard",
    question:
      "What year marked the first time New York's Times Square New Year's Eve celebration was closed to the general public due to a global pandemic?",
    answer: "2020 (welcoming 2021)",
    distractors: ["1918", "1957", "2009"],
    explanation:
      "On December 31, 2020, only a small invited group of essential workers and their families attended inside Times Square while millions watched virtually.",
  },

  // =========================================================================
  // 3. WORLD & POP CULTURE (30 questions: 10 Easy, 10 Medium, 10 Hard)
  // =========================================================================
  {
    id: "wo-e1",
    category: "world",
    difficulty: "easy",
    question:
      "Which towering Dubai skyscraper stages one of the world's largest synchronized LED and fireworks shows every New Year's Eve?",
    answer: "Burj Khalifa",
    distractors: ["Burj Al Arab", "Petronas Towers", "Shanghai Tower"],
    explanation:
      "At 828 meters (2,717 feet) tall, the Burj Khalifa turns its entire facade into a giant countdown screen surrounded by choreographed pyrotechnics.",
  },
  {
    id: "wo-e2",
    category: "world",
    difficulty: "easy",
    question:
      "Which major New Zealand city is the first large metropolis on Earth to launch New Year's Eve fireworks from its iconic Sky Tower?",
    answer: "Auckland",
    distractors: ["Wellington", "Sydney", "Melbourne"],
    explanation:
      "Sitting at UTC+13 during Southern Hemisphere daylight saving time, Auckland rings in the New Year two hours ahead of Sydney.",
  },
  {
    id: "wo-e3",
    category: "world",
    difficulty: "easy",
    question:
      "Which Paris boulevard and triumphal monument host massive light projections and midnight crowds every December 31?",
    answer: "Champs-Élysées and the Arc de Triomphe",
    distractors: ["Montmartre and Sacré-Cœur", "Rue de Rivoli and the Pantheon", "Place Vendôme and Notre-Dame"],
    explanation:
      "Hundreds of thousands of revelers gather along the Champs-Élysées to watch a video-mapping countdown projected across the Arc de Triomphe.",
  },
  {
    id: "wo-e4",
    category: "world",
    difficulty: "easy",
    question:
      "In the 2006 Disney Channel movie 'High School Musical', which song do Troy and Gabriella sing together at a New Year's Eve karaoke party?",
    answer: "Start of Something New",
    distractors: ["Breaking Free", "We're All in This Together", "Bop to the Top"],
    explanation:
      "Their accidental New Year's Eve duet at a ski lodge kicks off the entire High School Musical story.",
  },
  {
    id: "wo-e5",
    category: "world",
    difficulty: "easy",
    question:
      "Which 1982 Prince synth-pop anthem urges listeners to 'party like it's' the final year of the 20th century?",
    answer: "1999",
    distractors: ["Purple Rain", "Kiss", "Raspberry Beret"],
    explanation:
      "Released in 1982, Prince's '1999' became a perennial New Year's Eve dance-floor classic—especially during the countdown to 2000.",
  },
  {
    id: "wo-e6",
    category: "world",
    difficulty: "easy",
    question:
      "In the sitcom 'Friends', which siblings perform their childhood dance called 'The Routine' on the set of Dick Clark's New Year's Rockin' Eve?",
    answer: "Ross and Monica Geller",
    distractors: ["Joey and Chandler", "Rachel and Phoebe", "Monica and Rachel"],
    explanation:
      "In the Season 6 episode 'The One with the Routine', Ross and Monica bust out their synchronized middle-school dance to get on camera.",
  },
  {
    id: "wo-e7",
    category: "world",
    difficulty: "easy",
    question:
      "In the animated sci-fi series 'Futurama', on what exact holiday is delivery boy Philip J. Fry accidentally cryogenically frozen for 1,000 years?",
    answer: "New Year's Eve 1999",
    distractors: ["Halloween 1999", "Christmas Eve 1999", "July 4, 1999"],
    explanation:
      "Fry falls into a cryogenic tube seconds before midnight on December 31, 1999, waking up just in time for New Year's Eve 2999.",
  },
  {
    id: "wo-e8",
    category: "world",
    difficulty: "easy",
    question:
      "Which U.S. state capital rings in the New Year by dropping a giant glowing spud in its famous 'Idaho Potato Drop'?",
    answer: "Boise",
    distractors: ["Des Moines", "Omaha", "Helena"],
    explanation:
      "Boise's GlowTato drops in front of the Idaho State Capitol every December 31 in a playful nod to the state's signature crop.",
  },
  {
    id: "wo-e9",
    category: "world",
    difficulty: "easy",
    question:
      "In the 1994 classic 'Forrest Gump', which character sits solemnly beside Forrest in a New York bar on New Year's Eve 1971 while confetti rains down?",
    answer: "Lieutenant Dan Taylor",
    distractors: ["Bubba Blue", "Jenny Curran", "Elvis Presley"],
    explanation:
      "Lieutenant Dan's bittersweet toast on New Year's Eve 1971 leads directly to his sarcastic promise to become Forrest's first mate on a shrimp boat.",
  },
  {
    id: "wo-e10",
    category: "world",
    difficulty: "easy",
    question:
      "Which iconic Broadway musical asks 'How do you measure, measure a year?' in its opening anthem 'Seasons of Love'?",
    answer: "Rent",
    distractors: ["Hamilton", "Wicked", "Les Misérables"],
    explanation:
      "Jonathan Larson's 'Seasons of Love' memorably counts out the 525,600 minutes in a standard 365-day year.",
  },
  {
    id: "wo-m1",
    category: "world",
    difficulty: "medium",
    question:
      "Which bamboo-inspired skyscraper in Taiwan erupts with dramatic spire-to-base fireworks every New Year's Eve?",
    answer: "Taipei 101",
    distractors: ["Lotte World Tower", "Tokyo Skytree", "Marina Bay Sands"],
    explanation:
      "Once the world's tallest building, Taipei 101 fires thousands of pyrotechnic bursts directly off its eight segmented tiers at midnight.",
  },
  {
    id: "wo-m2",
    category: "world",
    difficulty: "medium",
    question:
      "In the 2001 romantic comedy 'Bridget Jones's Diary', what annual New Year's Day family tradition brings Bridget face-to-face with Mark Darcy?",
    answer: "Her parents' turkey curry buffet",
    distractors: ["A neighborhood ice-skating contest", "A Boxing Day pub quiz", "A Thames boat cruise"],
    explanation:
      "Bridget vows to start a resolution diary right after enduring her mother's turkey curry buffet and Mark Darcy's reindeer jumper.",
  },
  {
    id: "wo-m3",
    category: "world",
    difficulty: "medium",
    question:
      "In 'Ghostbusters II' (1989), which colossal New York landmark do the Ghostbusters pilot through Manhattan on New Year's Eve to defeat Vigo?",
    answer: "The Statue of Liberty",
    distractors: ["The Empire State Building", "The Chrysler Spire", "The Brooklyn Bridge"],
    explanation:
      "Fueled by positively charged slime and Jackie Wilson's 'Higher and Higher', Lady Liberty strides through the city to save New Year's Eve.",
  },
  {
    id: "wo-m4",
    category: "world",
    difficulty: "medium",
    question:
      "In Mobile, Alabama, what beloved Southern marshmallow-and-chocolate snack is lowered as a 600-pound illuminated replica at midnight?",
    answer: "A MoonPie",
    distractors: ["A pecan pie", "A glazed beignet", "A peach cobbler"],
    explanation:
      "Mobile's MoonPie Over Mobile celebration also features the cutting of a massive real MoonPie for the downtown crowd.",
  },
  {
    id: "wo-m5",
    category: "world",
    difficulty: "medium",
    question:
      "In the classic 'Seinfeld' episode 'The Millennium', what rival name does Newman give his planned New Year's Eve 1999 party to compete with Kramer?",
    answer: "The Newmanium",
    distractors: ["Newman's Midnight", "The Postal Ball", "Year of the Newman"],
    explanation:
      "Newman accidentally books the party for December 31, 2000—one year late—while Kramer plans his competing 'Kramennium'.",
  },
  {
    id: "wo-m6",
    category: "world",
    difficulty: "medium",
    question:
      "Which classic 1947 jazz standard—covered by Ella Fitzgerald, Orioles, and Zooey Deschanel—asks a romantic question about December 31 plans?",
    answer: "What Are You Doing New Year's Eve?",
    distractors: ["Midnight in Manhattan", "Kiss Me at Twelve", "Winter Moon Waltz"],
    explanation:
      "Written by Broadway composer Frank Loesser in 1947, the song playfully asks for a New Year's Eve date months in advance.",
  },
  {
    id: "wo-m7",
    category: "world",
    difficulty: "medium",
    question:
      "Which Pennsylvania city—home to candy maker Just Born—celebrates New Year's Eve by dropping a giant 400-pound glowing marshmallow Peeps Chick?",
    answer: "Bethlehem, Pennsylvania",
    distractors: ["Lancaster, Pennsylvania", "Pittsburgh, Pennsylvania", "Scranton, Pennsylvania"],
    explanation:
      "Bethlehem's PeepsFest drops the 4-foot-9 illuminated yellow chick early in the evening so families with kids can join the countdown.",
  },
  {
    id: "wo-m8",
    category: "world",
    difficulty: "medium",
    question:
      "In Scotland's Edinburgh area, what cheeky nickname is given to the freezing New Year's Day costume swim in the Firth of Forth?",
    answer: "The Loony Dook",
    distractors: ["The Tartan Splash", "The Loch Ness Dip", "The Thistle Plunge"],
    explanation:
      "Combining 'loony' (crazy) and the Scots word 'dook' (dip/bathe), the Loony Dook began in 1987 as a joke hangover cure.",
  },
  {
    id: "wo-m9",
    category: "world",
    difficulty: "medium",
    question:
      "Which 1960 Rat Pack heist caper starring Frank Sinatra and Dean Martin takes place during a Las Vegas New Year's Eve blackout?",
    answer: "Ocean's 11",
    distractors: ["The Italian Job", "The Sting", "Guys and Dolls"],
    explanation:
      "Danny Ocean's crew times their simultaneous robbery of five Las Vegas casinos to the stroke of midnight as 'Auld Lang Syne' plays.",
  },
  {
    id: "wo-m10",
    category: "world",
    difficulty: "medium",
    question:
      "In Reykjavik, Iceland, what two community traditions light up the Arctic winter darkness across nearly every neighborhood on New Year's Eve?",
    answer: "Community bonfires (brennur) and citizen fireworks",
    distractors: ["Ice-lantern parades and glacier sleds", "Floating harbor torches and brass bands", "Northern lights projections and bell towers"],
    explanation:
      "Icelanders gather at neighborhood bonfires, watch the annual satirical TV comedy 'Áramótaskaupið', and then launch huge waves of fireworks at midnight.",
  },
  {
    id: "wo-h1",
    category: "world",
    difficulty: "hard",
    question:
      "In Charlie Chaplin's 1925 silent classic 'The Gold Rush', what iconic comedy bit does the Tramp perform in his dream of hosting a New Year's Eve dinner?",
    answer: "The dancing dinner rolls on forks",
    distractors: ["Juggling melting icicles", "Skating on frying pans", "Conducting tin cans"],
    explanation:
      "Known as the Oceana Roll dance, Chaplin sticks two forks into bread rolls to make tiny tap-dancing feet—one of silent cinema's most beloved scenes.",
  },
  {
    id: "wo-h2",
    category: "world",
    difficulty: "hard",
    question:
      "Which coastal Maine town—the easternmost city in the continental United States—celebrates midnight by dropping an 8-foot painted sardine?",
    answer: "Eastport, Maine",
    distractors: ["Bar Harbor, Maine", "Portland, Maine", "Kennebunkport, Maine"],
    explanation:
      "Eastport honors its historic sardine-canning heritage with the Great Sardine and Maple Leaf Drop, celebrating both Atlantic and Eastern midnight.",
  },
  {
    id: "wo-h3",
    category: "world",
    difficulty: "hard",
    question:
      "In Madrid's Puerta del Sol, what historic building's clock tower chimes the four warning quarters (cuartos) before the 12 midnight strokes?",
    answer: "Real Casa de Correos",
    distractors: ["Palacio Real", "Museo del Prado", "Plaza Mayor Town Hall"],
    explanation:
      "Built in the 18th century, the Real Casa de Correos clock's ball drops first, followed by four double chimes before the 12 grape-eating strokes begin.",
  },
  {
    id: "wo-h4",
    category: "world",
    difficulty: "hard",
    question:
      "Which 1942 musical starring Bing Crosby and Fred Astaire features a hotel that only opens on holidays, including a memorable New Year's Eve number?",
    answer: "Holiday Inn",
    distractors: ["White Christmas", "Top Hat", "Meet Me in St. Louis"],
    explanation:
      "Written with songs by Irving Berlin, Holiday Inn follows a Connecticut inn that celebrates each major calendar holiday with a themed revue.",
  },
  {
    id: "wo-h5",
    category: "world",
    difficulty: "hard",
    question:
      "In Flagstaff, Arizona, what giant 70-pound metal forest symbol has been lowered from the Weatherford Hotel every New Year's Eve since 1999?",
    answer: "A Great Pinecone",
    distractors: ["A Saguaro Cactus", "A Turquoise Star", "A Copper Acorn"],
    explanation:
      "Surrounded by the world's largest contiguous ponderosa pine forest, Flagstaff drops its illuminated Great Pinecone at 10 p.m. and again at midnight.",
  },
  {
    id: "wo-h6",
    category: "world",
    difficulty: "hard",
    question:
      "Which indie rock band opened their 2003 album 'Transatlanticism' with the wistful New Year's track 'The New Year' ('So this is the new year, and I don't feel any different')?",
    answer: "Death Cab for Cutie",
    distractors: ["The Shins", "Modest Mouse", "Arcade Fire"],
    explanation:
      "Ben Gibbard's understated lyrics made 'The New Year' an enduring anthem for quiet January reflections.",
  },
  {
    id: "wo-h7",
    category: "world",
    difficulty: "hard",
    question:
      "In Key West, Florida, what quirky coastal object is lowered at Sloppy Joe's Bar while a giant red high heel descends nearby on Duval Street?",
    answer: "A giant Conch Shell",
    distractors: ["A neon Key Lime", "A brass Anchor", "A wooden Flamingo"],
    explanation:
      "Key West celebrates its 'Conch Republic' nickname with multiple eccentric midnight drops, including the Conch Shell and the iconic red shoe.",
  },
  {
    id: "wo-h8",
    category: "world",
    difficulty: "hard",
    question:
      "Which 1993 romantic comedy features Sam Baldwin calling a national radio show and receiving hundreds of letters, including a pivotal New Year's Eve radio moment?",
    answer: "Sleepless in Seattle",
    distractors: ["You've Got Mail", "Four Weddings and a Funeral", "Notting Hill"],
    explanation:
      "Annie hears Sam's heartfelt story while driving on Christmas Eve and obsessively replays it across the New Year's holiday.",
  },
  {
    id: "wo-h9",
    category: "world",
    difficulty: "hard",
    question:
      "In Las Cruces, New Mexico, what 19-foot illuminated chrome-and-LED local crop descends at midnight on New Year's Eve?",
    answer: "A giant Chile Pepper",
    distractors: ["A Golden Sunburst", "A Painted Roadrunner", "A Pecan Nut"],
    explanation:
      "Celebrated as the Chile Drop, the glowing pepper shifts between red and green LEDs—reflecting New Mexico's famous 'red or green?' chile question.",
  },
  {
    id: "wo-h10",
    category: "world",
    difficulty: "hard",
    question:
      "In Billy Wilder's 1950 film noir masterpiece 'Sunset Boulevard', what lavish holiday party does Norma Desmond throw for just herself and Joe Gillis?",
    answer: "A private New Year's Eve party with a hired orchestra",
    distractors: ["A silent-film Oscars banquet", "A Valentine's masquerade ball", "A Midsummer garden gala"],
    explanation:
      "The empty ballroom filled with live tango music on New Year's Eve underscores Norma Desmond's haunting isolation.",
  },

  // =========================================================================
  // 4. FUN FACTS, RESOLUTIONS & SCIENCE (30 questions: 10 Easy, 10 Medium, 10 Hard)
  // =========================================================================
  {
    id: "ff-e1",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "What day of the week does January 1, 2027 fall on in the Gregorian calendar?",
    answer: "Friday",
    distractors: ["Thursday", "Saturday", "Monday"],
    explanation:
      "2027 is a common 365-day year beginning on a Friday, giving many people a three-day weekend right out of the gate.",
  },
  {
    id: "ff-e2",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "How many total minutes are in a standard 365-day non-leap year?",
    answer: "525,600 minutes",
    distractors: ["365,000 minutes", "480,200 minutes", "612,400 minutes"],
    explanation:
      "365 days × 24 hours × 60 minutes equals 525,600 minutes (a leap year adds 1,440 more, reaching 527,040).",
  },
  {
    id: "ff-e3",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "About how many pounds of colorful paper confetti are dropped over Times Square at midnight on New Year's Eve?",
    answer: "About 3,000 pounds (1.5 tons)",
    distractors: ["About 150 pounds", "About 500 pounds", "About 25 tons"],
    explanation:
      "Volunteers hand-release roughly 3,000 pounds—around 30 million pieces—of confetti from rooftops, including thousands of handwritten wishes from the Wishing Wall.",
  },
  {
    id: "ff-e4",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "In early January each year, is Earth at its closest point or its farthest point from the Sun in its orbit?",
    answer: "Its closest point (perihelion)",
    distractors: ["Its farthest point (aphelion)", "Its exact average distance", "It changes every leap year"],
    explanation:
      "Earth reaches perihelion around January 2–5 at roughly 147 million km from the Sun; Northern Hemisphere winter is caused by axial tilt, not distance.",
  },
  {
    id: "ff-e5",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "Why do you see the bright burst of a midnight firework slightly before you hear its boom?",
    answer: "Light travels vastly faster than sound",
    distractors: ["Sound is delayed by cold winter clouds", "Fireworks ignite their whistle second", "Human eyes process color slower than ears"],
    explanation:
      "Light arrives almost instantaneously (~300,000 km/s), while sound travels around 343 meters per second—about 3 seconds per kilometer.",
  },
  {
    id: "ff-e6",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "Which chemical element creates the bright yellow and golden bursts seen in New Year's Eve fireworks?",
    answer: "Sodium",
    distractors: ["Cobalt", "Mercury", "Zinc"],
    explanation:
      "Heated sodium compounds emit an intense yellow glow so bright it can easily overpower other firework colors if mixed carelessly.",
  },
  {
    id: "ff-e7",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "Does chilling a bottle of sparkling wine make the cork pop harder or gentler when opened?",
    answer: "Gentler (less explosive)",
    distractors: ["Much harder", "Exactly the same", "It freezes the cork shut"],
    explanation:
      "Colder liquid holds dissolved carbon dioxide more tightly, lowering gas pressure inside the bottle neck and reducing foam-overs.",
  },
  {
    id: "ff-e8",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "What is the total number of hours it takes for every single time zone on Earth to ring in January 1, from the first island to the last?",
    answer: "26 hours",
    distractors: ["24 hours", "18 hours", "30 hours"],
    explanation:
      "Because time zones stretch from UTC+14 (Line Islands) to UTC-12 (Baker & Howland Islands), New Year's celebrations span 26 full hours!",
  },
  {
    id: "ff-e9",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "Which everyday household metal—also found in beverage cans—produces dazzling bright white and silver sparks in fireworks?",
    answer: "Aluminum",
    distractors: ["Lead", "Nickel", "Tin"],
    explanation:
      "Fine flakes of aluminum, magnesium, or titanium burn at ultra-high temperatures to create crisp silver and white sparkler trails.",
  },
  {
    id: "ff-e10",
    category: "fun-facts",
    difficulty: "easy",
    question:
      "What do behavioral psychologists call the boost in motivation people feel to start fresh habits on January 1, birthdays, or Mondays?",
    answer: "The Fresh Start Effect",
    distractors: ["The Calendar Illusion", "The Midnight Reset Rule", "The Resolution Halo"],
    explanation:
      "Coined by Wharton researchers Hengchen Dai, Katherine Milkman, and Jason Riis, the Fresh Start Effect shows how temporal landmarks separate our past self from a new chapter.",
  },
  {
    id: "ff-m1",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Aboard the International Space Station, roughly how many times can astronauts cross into the New Year over a 24-hour orbit?",
    answer: "16 times",
    distractors: ["4 times", "8 times", "24 times"],
    explanation:
      "Orbiting Earth every ~90 minutes at 17,500 mph, the ISS sees 16 sunrises and crosses time-zone boundaries roughly 16 times in a single day.",
  },
  {
    id: "ff-m2",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "According to beverage physicist Gérard Liger-Belair, approximately how many bubbles are contained inside a standard 750 mL bottle of Champagne?",
    answer: "About 49 million",
    distractors: ["About 500,000", "About 4 million", "About 500 million"],
    explanation:
      "Around 5 liters of dissolved carbon dioxide sit inside a standard bottle, capable of nucleating roughly 49 million tiny bubbles when poured.",
  },
  {
    id: "ff-m3",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "In a 2020 Stockholm University study of over 1,000 New Year's resolvers, which style of goal had a significantly higher 1-year success rate?",
    answer: "Approach goals ('start doing X')",
    distractors: ["Avoidance goals ('stop doing X')", "Secret goals told to no one", "Ten simultaneous goals"],
    explanation:
      "People who framed positive approach goals (like 'eat fruit with lunch') succeeded at 58.9%, beating avoidance goals ('quit sweets') at 47.1%.",
  },
  {
    id: "ff-m4",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Why is January 1 consistently one of the least common actual human birthdays in the United States?",
    answer: "Fewer elective inductions and C-sections are scheduled on holidays",
    distractors: ["Cold weather slows hospital reporting", "Hospitals log midnight births on January 2", "Leap years skew birth records"],
    explanation:
      "Because doctors rarely schedule planned deliveries on major holidays, Christmas Day and New Year's Day sit near the very bottom of U.S. birth-date charts.",
  },
  {
    id: "ff-m5",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Which two firework color elements are carefully blended by pyrotechnicians to create violet or purple bursts?",
    answer: "Strontium (red) and copper (blue)",
    distractors: ["Sodium (yellow) and barium (green)", "Calcium (orange) and iron (gold)", "Lithium (pink) and zinc (white)"],
    explanation:
      "Purple is tricky because copper chloride breaks down at high heat, requiring precise temperature control alongside red-emitting strontium.",
  },
  {
    id: "ff-m6",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Why was the year 2000 a leap year in the Gregorian calendar even though century years like 1900 and 2100 are not?",
    answer: "Because 2000 is evenly divisible by 400",
    distractors: ["Because it began a new millennium by UN vote", "Because Earth slowed down in 1999", "Because of the Y2K software patch"],
    explanation:
      "Gregorian century years skip February 29 unless divisible by 400—making 1600 and 2000 leap years, while 1900 and 2100 have 365 days.",
  },
  {
    id: "ff-m7",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "At roughly what speed can a popped Champagne cork launch out of an unrestrained bottle?",
    answer: "25 to 40 mph (40–65 km/h)",
    distractors: ["5 to 8 mph", "90 to 120 mph", "200 mph"],
    explanation:
      "With 5 to 6 atmospheres of pressure behind it, a stray Champagne cork can reach ~25–40 mph—which is why sommeliers keep a thumb over the cork and twist the bottle.",
  },
  {
    id: "ff-m8",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Which chemical element gives fireworks their warm, fiery orange glow?",
    answer: "Calcium",
    distractors: ["Magnesium", "Potassium", "Silver"],
    explanation:
      "Calcium salts such as calcium chloride deepen red tones and radiate vivid orange light in aerial shells.",
  },
  {
    id: "ff-m9",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "How many distinct yearly calendar layouts can ever exist in the Gregorian calendar (accounting for all 7 starting weekdays and leap years)?",
    answer: "14",
    distractors: ["7", "12", "28"],
    explanation:
      "There are 7 possible starting days of the week for common years and 7 for leap years, creating exactly 14 unique Gregorian calendar templates.",
  },
  {
    id: "ff-m10",
    category: "fun-facts",
    difficulty: "medium",
    question:
      "Every December, where can visitors to New York City write their hopes on colorful confetti squares that flutter over Times Square at midnight?",
    answer: "The Times Square Wishing Wall",
    distractors: ["The Broadway Dream Board", "The Midtown Resolution Tree", "The Central Park Hope Arch"],
    explanation:
      "People submit wishes in person at the Times Square plaza or online; all notes are mixed into the midnight confetti drop.",
  },
  {
    id: "ff-h1",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "To four decimal places, how many solar days long is one true tropical (seasonal) Earth year?",
    answer: "365.2422 days",
    distractors: ["365.2500 days", "365.1840 days", "365.3125 days"],
    explanation:
      "A tropical year measures about 365 days, 5 hours, 48 minutes, and 45 seconds—just ~11 minutes shorter than 365.25 days, which is why the Gregorian rule skips 3 leap days every 400 years.",
  },
  {
    id: "ff-h2",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "Which remote New Zealand archipelago welcomes the New Year 45 minutes ahead of mainland New Zealand in the unusual UTC+13:45 summer time zone?",
    answer: "The Chatham Islands",
    distractors: ["The Cook Islands", "Norfolk Island", "Stewart Island"],
    explanation:
      "Located ~800 km east of New Zealand's South Island, the Chatham Islands observe one of only three 45-minute offset time zones on Earth.",
  },
  {
    id: "ff-h3",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "Why does Earth actually travel slightly faster along its orbit around New Year's Day than it does in July?",
    answer: "Kepler's Second Law (stronger solar gravity near perihelion)",
    distractors: ["Winter jet streams push the atmosphere", "The Moon aligns directly behind Earth", "Daylight saving shifts orbital speed"],
    explanation:
      "Near early-January perihelion, Earth moves at ~30.29 km/s compared with ~29.29 km/s at July aphelion—roughly 3.4% faster!",
  },
  {
    id: "ff-h4",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "What microscopic features inside a Champagne flute are actually responsible for forming those neat vertical streams of rising bubbles?",
    answer: "Tiny cellulose fibers or micro-scratches on the glass",
    distractors: ["Gravity wells in the glass stem", "Microscopic yeast left in the wine", "Static electricity from polishing"],
    explanation:
      "Pure smooth glass rarely nucleates bubbles on its own; microscopic towel lint fibers or laser-etched dots at the bottom trap tiny air pockets that release steady bubble trains.",
  },
  {
    id: "ff-h5",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "Because it lies in UTC+5:45, at what unusual minute past the UTC hour does Nepal celebrate midnight on New Year's Eve?",
    answer: "15 minutes past the UTC hour (18:15 UTC)",
    distractors: ["30 minutes past the UTC hour", "45 minutes past the UTC hour", "10 minutes past the UTC hour"],
    explanation:
      "When Kathmandu's clocks strike 00:00 on January 1, it is 18:15 UTC—15 minutes ahead of neighboring India's UTC+5:30.",
  },
  {
    id: "ff-h6",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "What wire cage secured over a Champagne cork keeps it from popping prematurely under pressure, and how many half-twists typically loosen it?",
    answer: "A muselet — always 6 half-twists",
    distractors: ["A collar — 4 half-twists", "A bridle — 10 half-twists", "A crown — 3 half-twists"],
    explanation:
      "Standardized in the 19th century, every Champagne muselet wire cage is twisted exactly six half-turns by bottling machines.",
  },
  {
    id: "ff-h7",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "In the 2027 calendar, which exact past year shares the identical day-of-week calendar layout as 2027 (meaning you could reuse a wall calendar from that year)?",
    answer: "2021",
    distractors: ["2024", "2020", "2023"],
    explanation:
      "Common years starting on Friday repeat in a 6-11-11 year cycle: 2010, 2021, and 2027 all share the exact same 365-day calendar!",
  },
  {
    id: "ff-h8",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "In firework shell design, what are the small chemical pellets arranged in geometric patterns inside a shell to produce hearts, rings, or smiley faces in the sky?",
    answer: "Stars",
    distractors: ["Sparks", "Pearls", "Flares"],
    explanation:
      "Pyrotechnicians pack pea-to-marble-sized 'stars' in exact 2D patterns on cardboard dividers inside spherical shells so the burst expands symmetrically.",
  },
  {
    id: "ff-h9",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "On which Pacific atoll—famous for having towns named London, Paris, Banana, and Poland—does New Year's Day arrive first on Earth?",
    answer: "Kiritimati (Christmas Island), Kiribati",
    distractors: ["Bora Bora", "Tahiti", "Midway Atoll"],
    explanation:
      "Located in Kiribati's Line Islands at UTC+14, Kiritimati welcomes January 1 a full 19 hours before New York City.",
  },
  {
    id: "ff-h10",
    category: "fun-facts",
    difficulty: "hard",
    question:
      "Which behavioral trick—pairing a goal with an existing daily routine like 'after I brush my teeth, I will stretch for 2 minutes'—is widely used to make New Year habits stick?",
    answer: "Habit stacking (implementation intentions)",
    distractors: ["Reverse anchoring", "Sunk-cost batching", "Cold-turkey mirroring"],
    explanation:
      "Popularized by habit researchers and psychologist Peter Gollwitzer's 'if-then' implementation intentions, tying a tiny new habit to an existing cue dramatically boosts follow-through.",
  },
] as const;

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function filterNewYearTrivia(
  category: NewYearTriviaCategoryFilter,
  difficulty: NewYearTriviaDifficultyFilter,
): NewYearTriviaQuestion[] {
  return NEW_YEAR_TRIVIA_QUESTIONS.filter((q) => {
    if (category !== "mixed" && q.category !== category) return false;
    if (difficulty !== "all" && q.difficulty !== difficulty) return false;
    return true;
  });
}

export interface DrawNewYearTriviaResult {
  questions: NewYearTriviaQuestion[];
  nextSeenIds: string[];
  recycled: boolean;
  poolSize: number;
  remainingAfter: number;
}

export function drawNewYearTrivia(opts: {
  category: NewYearTriviaCategoryFilter;
  difficulty: NewYearTriviaDifficultyFilter;
  count: NewYearTriviaCount;
  seenIds?: readonly string[];
  rng?: () => number;
}): DrawNewYearTriviaResult {
  const rng = opts.rng ?? Math.random;
  const pool = filterNewYearTrivia(opts.category, opts.difficulty);
  const poolIds = new Set(pool.map((q) => q.id));
  const targetCount = Math.min(opts.count, pool.length);
  const seenSet = new Set(opts.seenIds ?? []);

  const unseen = pool.filter((q) => !seenSet.has(q.id));
  let picked: NewYearTriviaQuestion[] = [];
  let recycled = false;

  const pickBalanced = (
    candidates: readonly NewYearTriviaQuestion[],
    needed: number,
  ): NewYearTriviaQuestion[] => {
    if (opts.category !== "mixed" || needed < 4) {
      return shuffleArray(candidates, rng).slice(0, needed);
    }
    const byCat = new Map<NewYearTriviaCategoryId, NewYearTriviaQuestion[]>();
    for (const cat of NEW_YEAR_TRIVIA_CATEGORIES) {
      byCat.set(
        cat.id,
        shuffleArray(
          candidates.filter((q) => q.category === cat.id),
          rng,
        ),
      );
    }
    const catOrder = shuffleArray(
      NEW_YEAR_TRIVIA_CATEGORIES.map((c) => c.id),
      rng,
    );
    const chosen: NewYearTriviaQuestion[] = [];
    const chosenIds = new Set<string>();
    // Round-robin across categories for balanced Mixed sets
    let addedInPass = true;
    while (chosen.length < needed && addedInPass) {
      addedInPass = false;
      for (const catId of catOrder) {
        if (chosen.length >= needed) break;
        const list = byCat.get(catId);
        if (list && list.length > 0) {
          const item = list.shift()!;
          if (!chosenIds.has(item.id)) {
            chosen.push(item);
            chosenIds.add(item.id);
            addedInPass = true;
          }
        }
      }
    }
    return shuffleArray(chosen, rng);
  };

  if (unseen.length >= targetCount) {
    picked = pickBalanced(unseen, targetCount);
  } else {
    // Use all remaining unseen first, then recycle the rest of the filtered pool without duplicates
    recycled = true;
    const firstPart = shuffleArray(unseen, rng);
    const pickedIds = new Set(firstPart.map((q) => q.id));
    const refillPool = pool.filter((q) => !pickedIds.has(q.id));
    const needed = targetCount - firstPart.length;
    const secondPart = pickBalanced(refillPool, needed);
    picked = [...firstPart, ...secondPart];
  }

  // Update seen IDs: preserve unseen tracking for other filters; if recycled, reset current pool's seen IDs to just `picked`
  const nextSeen = new Set<string>();
  for (const id of seenSet) {
    if (recycled && poolIds.has(id)) continue;
    nextSeen.add(id);
  }
  for (const q of picked) {
    nextSeen.add(q.id);
  }

  const remainingAfter = pool.filter((q) => !nextSeen.has(q.id)).length;

  return {
    questions: picked,
    nextSeenIds: [...nextSeen],
    recycled,
    poolSize: pool.length,
    remainingAfter,
  };
}

export function getShuffledChoices(
  question: NewYearTriviaQuestion,
  seedOffset = 0,
): string[] {
  let hash = 2166136261 ^ seedOffset;
  for (let i = 0; i < question.id.length; i++) {
    hash ^= question.id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rng = createSeededRng(hash >>> 0);
  return shuffleArray([question.answer, ...question.distractors], rng);
}

export function formatTriviaCopyText(opts: {
  questions: readonly NewYearTriviaQuestion[];
  includeAnswers: boolean;
  title?: string;
}): string {
  const header = opts.title?.trim() || "New Year Trivia Quiz";
  const lines: string[] = [header, ""];

  opts.questions.forEach((q, idx) => {
    const catLabel = NEW_YEAR_TRIVIA_CATEGORY_MAP[q.category].label;
    lines.push(`${idx + 1}. [${q.difficulty.toUpperCase()} · ${catLabel}] ${q.question}`);
    const choices = getShuffledChoices(q, 0);
    const letters = ["A", "B", "C", "D"];
    lines.push(
      `   ${choices.map((c, i) => `${letters[i]}) ${c}`).join("   ")}`,
    );
    lines.push("");
  });

  if (opts.includeAnswers) {
    lines.push("--- ANSWER KEY ---");
    opts.questions.forEach((q, idx) => {
      lines.push(`${idx + 1}. ${q.answer} — ${q.explanation}`);
    });
    lines.push("");
  }

  lines.push("Generated free at https://randomtopics.app/new-year-trivia-generator");
  return lines.join("\n");
}
