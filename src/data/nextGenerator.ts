// "Play another generator" row shown under the result after a visitor generates
// (pages per visit, 2026-11-29). Targets favour the pages with the highest
// AdSense page RPM over 11/01–11/27: question-of-the-day 3.76, this-or-that 2.75,
// debate 2.22, conversation 1.97.

/** Fired by tools that do not report generate_success (the wheel reports spin_success). */
export const NEXT_GENERATOR_RESULT_EVENT = "rt:result";

export type NextGeneratorCard = { href: string; label: string; emoji: string };

const card = (href: string, label: string, emoji: string): NextGeneratorCard => ({ href, label, emoji });
const QOTD = card("/question-of-the-day", "Question of the Day", "☀️");
const THIS_OR_THAT = card("/this-or-that", "This or That", "⚖️");
const DEBATE = card("/debate", "Debate Topics", "⚔️");
const CONVERSATION = card("/conversation", "Conversation Starters", "💬");
const WYR = card("/would-you-rather", "Would You Rather", "🤔");
const MARVEL = card("/random-marvel-character-generator", "Marvel Characters", "🦸");
const SUPERPOWER = card("/random-superpower-generator", "Random Superpowers", "⚡");
const CHARACTER = card("/random-character-generator", "Random Character", "🎭");
const CHARACTER_NAME = card("/character-name-generator", "Character Names", "✒️");
const RANDOM_NAME = card("/random-name-generator", "Random Names", "🪪");
const RANDOM_CITY = card("/random-city-generator", "Random Cities", "🏙️");
const WRITING = card("/writing", "Writing Prompts", "✍️");
const RANDOM_LETTER = card("/random-letter-generator", "Random Letters", "🔤");
const CHARADES = card("/charades", "Charades Words", "🎭");
const CHARADES_GEN = card("/charades-generator", "Charades Generator", "🎭");
const IMPOSTER_GAME = card("/imposter-game", "Imposter Word Game", "🕵️");
const WAVELENGTH_GAME = card("/wavelength-game", "Wavelength Spectrum Game", "📡");
const ICEBREAKER_QUESTIONS = card("/icebreaker-questions", "Icebreaker Questions", "🧊");
const CHRISTMAS_NAME = card("/christmas-name-generator", "Christmas Name Generator", "🎄");
const RANDOM_BIBLE_VERSE = card("/random-bible-verse-generator", "Random Bible Verse", "📖");
const RANDOM_QUOTE = card("/random-quote-generator", "Random Quote Generator", "💬");
const RANDOM_SENTENCE = card("/random-sentence-generator", "Random Sentences", "✍️");
const RANDOM_STRING = card("/random-string-generator", "Random String Generator", "🔑");
const USERNAME_GEN = card("/username-generator", "Username Generator", "🎮");
const AESTHETIC_USERNAME = card("/aesthetic-username-generator", "Aesthetic Usernames", "✨");
const FANTASY_WORLD = card("/fantasy-world-generator", "Fantasy World Generator", "🌍");
const RANDOM_NUMBER = card("/random-number-generator", "Random Number Generator", "🔢");
const RANDOM_NFL_TEAM = card("/random-nfl-team-generator", "Random NFL Team", "🏈");
const MY_9_ALBUMS = card("/my-9-albums", "My 9 Albums", "💿");
const MIXTAPE = card("/mixtape-for-you", "Mixtape for You", "📼");
const RANDOM_MOVIE = card("/random-movie-generator", "Random Movie Generator", "🎬");
const RANDOM_NOUN = card("/random-noun-generator", "Random Nouns", "📦");
const MAGIC_8_BALL = card("/magic-8-ball", "Magic 8 Ball", "🎱");
const DICE_ROLLER = card("/dice-roller", "Dice Roller", "🎲");
const COIN_FLIP = card("/coin-flip", "3D Coin Flip", "🪙");
const COUNTDOWN_TIMER = card("/countdown-timer", "Online Countdown Timer", "⏱️");
const STOPWATCH = card("/stopwatch", "Online Stopwatch", "⏲️");
const PERCENTAGE_CALC = card("/percentage-calculator", "Percentage Calculator", "📊");
const AGE_CALC = card("/age-calculator", "Exact Age Calculator", "🎂");
const TIP_CALC = card("/tip-calculator", "Tip Calculator", "💵");
const CASE_CONVERTER = card("/case-converter", "Case Converter", "🔤");
const COMPOUND_INTEREST_CALC = card("/compound-interest-calculator", "Compound Interest Calculator", "📈");
const LOAN_CALC = card("/loan-calculator", "Loan Calculator", "🏦");
const MORTGAGE_CALC = card("/mortgage-calculator", "Mortgage Calculator", "🏠");
const SALARY_CALC = card("/salary-calculator", "Salary Calculator", "💼");
const BMI_CALC = card("/bmi-calculator", "BMI Calculator", "⚖️");
const DATE_CALC = card("/date-calculator", "Date Calculator", "🗓️");
const CALORIE_CALC = card("/calorie-calculator", "Calorie & TDEE Calculator", "🔥");
const DISCOUNT_CALC = card("/discount-calculator", "Discount Calculator", "🏷️");
const SALES_TAX_CALC = card("/sales-tax-calculator", "Sales Tax Calculator", "🧾");
const TIME_DURATION_CALC = card("/time-duration-calculator", "Time Duration Calculator", "🕒");
const GPA_CALC = card("/gpa-calculator", "GPA Calculator", "🎓");
const UNIT_CONVERTER = card("/unit-converter", "Unit Converter", "📏");
const PACE_CALC = card("/pace-calculator", "Running Pace Calculator", "🏃");
const AUTO_LOAN_CALC = card("/auto-loan-calculator", "Auto Loan Calculator", "🚗");
const SAVINGS_CALC = card("/savings-calculator", "Savings Calculator", "💰");
const RETIREMENT_CALC = card("/retirement-calculator", "Retirement Calculator", "🏖️");
const FRACTION_CALC = card("/fraction-calculator", "Fraction Calculator", "➗");
const INCHES_CALC = card("/inches-calculator", "Inches Calculator", "📐");
const HOURS_FROM_NOW_CALC = card("/hours-from-now-calculator", "Hours From Now Calculator", "⏰");
const TIME_ZONE_CONVERTER = card("/time-zone-converter", "Time Zone Converter", "🌐");
const UTC_TO_PST = card("/utc-to-pst", "UTC to PST Converter", "🕗");
const EST_TO_PST = card("/est-to-pst", "EST to PST Converter", "🕘");
const IST_TO_EST = card("/ist-to-est", "IST to EST Converter", "🕣");
const CREDIT_CARD_PAYOFF_CALC = card("/credit-card-payoff-calculator", "Credit Card Payoff Calculator", "💳");
const BUDGET_CALC = card("/budget-calculator", "50/30/20 Budget Calculator", "📊");
const INVESTMENT_CALC = card("/investment-calculator", "Investment Calculator", "📈");
const PAYCHECK_CALC = card("/paycheck-calculator", "US Paycheck Calculator", "💵");
const RANDOM_PARAGRAPH = card("/random-paragraph-generator", "Random Paragraph Generator", "📄");
const RANDOM_GROUP = card("/random-group-generator", "Random Group Generator", "🧩");
const YES_OR_NO_WHEEL = card("/yes-or-no-wheel", "Yes or No Wheel", "🎡");
const DECISION_MAKER = card("/decision-maker", "Decision Maker", "🧭");
const TRIVIA = card("/trivia-questions", "Trivia Questions", "❓");
const WHEEL_OF_NAMES = card("/wheel-of-names", "Wheel of Names", "🎡");
const RANDOM_NAME_PICKER = card("/random-name-picker", "Random Name Picker", "🎩");
const RANDOM_DRAWING = card("/random-drawing-generator", "Random Drawing", "✏️");
const RANDOM_THEME = card("/random-theme-generator", "Random Themes", "🎨");
const RANDOM_WORD = card("/random-word-generator", "Random Words", "🔠");
const SCATTERGORIES = card("/scattergories-list-generator", "Scattergories Lists", "🎲");
const HEADS_OR_TAILS = card("/heads-or-tails", "Heads or Tails", "🪙");
const MY_9_ANIME = card("/my-9-anime", "My 9 Anime", "🎬");
const RANDOM_COUNTRY = card("/random-country-generator", "Random Countries", "🌍");
const RANDOM_DATE = card("/random-date-generator", "Random Dates", "📅");
const RANDOM_NBA_TEAM = card("/random-nba-team-generator", "Random NBA Team", "🏀");
const RANDOM_MLB_TEAM = card("/random-mlb-team-generator", "Random MLB Team", "⚾");
const SUPER_BOWL_SQUARES = card("/super-bowl-squares", "Super Bowl Squares", "🏈");
const BRACKET_MAKER = card("/bracket-maker", "Bracket Maker", "🏆");
const PICTIONARY_WORD = card("/pictionary-word-generator", "Pictionary Words", "✏️");
const FAMILY_FEUD = card("/family-feud-game-maker", "Family Feud Maker", "🛎️");
const RANDOM_NBA_PLAYER = card("/random-nba-player-generator", "Random NBA Player", "⛹️");
const RANDOM_TEAM = card("/random-team-generator", "Random Team Maker", "👥");
const TOWN_NAME = card("/town-name-generator", "Town Name Generator", "🏘️");
const VILLAGE_NAME = card("/village-name-generator", "Village Name Generator", "🏡");
const WITCH_NAME = card("/witch-name-generator", "Witch Name Generator", "🧙‍♀️");
const CITY_NAME = card("/city-name-generator", "City Name Generator", "🏙️");
const WIZARD_NAME = card("/wizard-name-generator", "Wizard Name Generator", "🧙");
const FREAKY_FONT = card("/freaky-font-generator", "Freaky Font Generator", "𝓕");
const INSTAGRAM_FONT = card("/instagram-font-generator", "Instagram Font Generator", "✨");
const FANCY_TEXT = card("/fancy-text-generator", "Fancy Text Generator", "✍️");
const PIXEL_FONT = card("/pixel-font-generator", "Pixel Font Generator", "👾");
const ROBLOX_FONT = card("/roblox-font-generator", "Roblox Font Generator", "🎮");
const DND_CHARACTER = card("/dnd-character-generator", "D&D Character Generator", "🐉");
const DND_NAME = card("/dnd-name-generator", "D&D Name Generator", "⚔️");
const ELF_NAME = card("/elf-name-generator", "Elf Name Generator", "🧝");
const PALADIN_NAME = card("/paladin-name-generator", "Paladin Name Generator", "🛡️");
const WESTERN_BABY = card("/western-baby-name-generator", "Baby Name Generator", "👶");
const NICKNAME_GEN = card("/nickname-generator", "Nickname Generator", "💫");
const LAST_NAME = card("/last-name-generator", "Last Name Generator", "🏷️");
const SURNAME_GEN = card("/surname-generator", "Surname Generator", "🏛️");
const FRENCH_NAME = card("/french-name-generator", "French Name Generator", "🇫🇷");
const GERMAN_NAME = card("/german-name-generator", "German Name Generator", "🇩🇪");
const VIKING_NAME = card("/viking-name-generator", "Viking Name Generator", "🛡️");
const CYBERPUNK_NAME = card("/cyberpunk-name-generator", "Cyberpunk Name Generator", "⚡");
const PLANET_NAME = card("/planet-name-generator", "Planet Name Generator", "🪐");
const STORY_PROMPT = card("/story-prompt-generator", "Story Prompt Generator", "📖");
const SHIP_DYNAMIC = card("/ship-dynamic-template", "Ship Dynamic Template", "💘");
const RANDOM_IDEA = card("/random-idea-generator", "Random Idea Generator", "💡");
const RANDOM_LEARN = card("/random-learning-topic-generator", "Random Learning Topics", "🧠");
const RANDOM_OBJECT = card("/random-object-generator", "Random Object Generator", "🎲");
const FOOD_WHEEL = card("/food-wheel", "Food Wheel Spinner", "🎡");
const RANDOM_RECIPE = card("/random-recipe-generator", "Random Recipe Generator", "🍳");
const RANDOM_DESSERT = card("/random-dessert-generator", "Random Dessert Generator", "🍰");
const FANTASY_CITY = card("/fantasy-city-name-generator", "Fantasy City Names", "🏰");
const VAMPIRE_NAME = card("/vampire-name-generator", "Vampire Name Generator", "🧛");
const DRAGON_NAME = card("/dragon-name-generator", "Dragon Name Generator", "🐲");
const OTP_PROMPT = card("/otp-prompt-generator", "OTP Prompt Generator", "💘");
const DISCORD_NAME = card("/discord-name-generator", "Discord Name Generator", "💬");
const CHINESE_NAME = card("/chinese-name-generator", "Chinese Name Generator", "🏮");
const KOREAN_NAME = card("/korean-name-generator", "Korean Name Generator", "🇰🇷");
const RANDOM_PASSWORD = card("/random-password-generator", "Random Password Generator", "🔐");
const YO_MAMA = card("/yo-mama-randomizer", "Yo Mama Randomizer", "😂");
const MOST_LIKELY_TO = card("/most-likely-to", "Most Likely To", "👉");
const INCORRECT_QUOTE = card("/incorrect-quote-generator", "Incorrect Quote Generator", "💬");
const ES_WYR = card("/es/would-you-rather", "¿Qué Prefieres?", "🤔");
const ES_TRUTH_OR_DARE = card("/es/truth-or-dare", "Verdad o Reto", "🔥");
const ES_THIS_OR_THAT = card("/es/this-or-that", "Esto o Aquello", "⚖️");
const ES_LAST_NAME = card("/es/generador-de-apellidos", "Generador de Apellidos", "🏷️");
const ES_RANDOM_TEAM = card("/es/generador-de-equipos-aleatorios", "Generador de Equipos", "👥");
const ES_WHEEL_OF_NAMES = card("/es/ruleta-de-nombres", "Ruleta de Nombres", "🎡");

/** Top 3 generators launched 2026-11-29 (+9.3% PV/sess); expanded 2026-12-02 to 5 more high-traffic tools; Wave-3 2026-12-05 adds 4 pages; Wave-4 2026-12-10 adds 4 pages. */
export const NEXT_GENERATORS: Record<string, NextGeneratorCard[]> = {
  "/this-or-that": [QOTD, WYR, CONVERSATION],
  "/spin-the-wheel": [THIS_OR_THAT, QOTD, DEBATE],
  "/conversation": [QOTD, THIS_OR_THAT, DEBATE],
  "/debate": [QOTD, THIS_OR_THAT, CONVERSATION],
  "/speech": [DEBATE, QOTD, CONVERSATION],
  "/random-marvel-character-generator": [SUPERPOWER, CHARACTER, CHARACTER_NAME],
  "/random-superpower-generator": [MARVEL, CHARACTER, CHARACTER_NAME],
  "/random-theme-generator": [WRITING, CHARACTER, THIS_OR_THAT],
  "/question-of-the-day": [THIS_OR_THAT, DEBATE, CONVERSATION],
  "/random-country-generator": [RANDOM_CITY, RANDOM_DATE, QOTD],
  "/last-name-generator": [CHARACTER_NAME, RANDOM_NAME, WRITING],
  "/es/topics/most-likely-to-questions": [ES_WYR, ES_TRUTH_OR_DARE, ES_THIS_OR_THAT],
  "/random-word-generator": [RANDOM_LETTER, CHARADES, WRITING],
  "/yes-or-no-wheel": [MAGIC_8_BALL, DECISION_MAKER, THIS_OR_THAT],
  "/bingo-card-generator": [TRIVIA, CHARADES, WHEEL_OF_NAMES],
  "/scattergories-list-generator": [CHARADES, TRIVIA, RANDOM_LETTER],
  "/christmas-name-generator": [SCATTERGORIES, QOTD, WHEEL_OF_NAMES],
  "/random-color-generator": [RANDOM_DRAWING, RANDOM_THEME, RANDOM_WORD],
  "/heads-or-tails": [DECISION_MAKER, WHEEL_OF_NAMES, SCATTERGORIES],
  "/my-9-manga": [MY_9_ANIME, WHEEL_OF_NAMES, QOTD],
  "/decision-maker": [HEADS_OR_TAILS, WHEEL_OF_NAMES, SCATTERGORIES],
  "/random-date-generator": [RANDOM_COUNTRY, DECISION_MAKER, WHEEL_OF_NAMES],
  "/family-feud-game-maker": [SCATTERGORIES, QOTD, WHEEL_OF_NAMES],
  "/random-nba-team-generator": [RANDOM_MLB_TEAM, RANDOM_NBA_PLAYER, WHEEL_OF_NAMES],
  "/random-mlb-team-generator": [RANDOM_NBA_TEAM, RANDOM_TEAM, WHEEL_OF_NAMES],
  "/town-name-generator": [VILLAGE_NAME, CITY_NAME, WITCH_NAME],
  "/village-name-generator": [TOWN_NAME, CITY_NAME, WITCH_NAME],
  "/witch-name-generator": [WIZARD_NAME, VILLAGE_NAME, TOWN_NAME],
  "/freaky-font-generator": [INSTAGRAM_FONT, FANCY_TEXT, ROBLOX_FONT],
  "/instagram-font-generator": [FREAKY_FONT, FANCY_TEXT, ROBLOX_FONT],
  "/charades-generator": [PICTIONARY_WORD, FAMILY_FEUD, SCATTERGORIES],
  "/icebreaker-questions": [QOTD, WYR, CHARADES_GEN],
  "/team-name-generator": [ICEBREAKER_QUESTIONS, FAMILY_FEUD, RANDOM_NFL_TEAM],
  "/random-bible-verse-generator": [QOTD, ICEBREAKER_QUESTIONS, CHRISTMAS_NAME],
  "/random-aesthetic-generator": [INSTAGRAM_FONT, FREAKY_FONT, WITCH_NAME],
  "/random-quote-generator": [RANDOM_BIBLE_VERSE, QOTD, ICEBREAKER_QUESTIONS],
  "/random-paragraph-generator": [RANDOM_QUOTE, RANDOM_SENTENCE, WRITING],
  "/random-password-generator": [RANDOM_STRING, USERNAME_GEN, RANDOM_NUMBER],
  "/coin-flip": [DICE_ROLLER, DECISION_MAKER, YES_OR_NO_WHEEL],
  "/countdown-timer": [COIN_FLIP, DICE_ROLLER, WHEEL_OF_NAMES],
  "/stopwatch": [COUNTDOWN_TIMER, COIN_FLIP, DICE_ROLLER],
  "/percentage-calculator": [COUNTDOWN_TIMER, STOPWATCH, RANDOM_NUMBER],
  "/imposter-game": [WAVELENGTH_GAME, CHARADES_GEN, FAMILY_FEUD],
  "/wavelength-game": [IMPOSTER_GAME, FAMILY_FEUD, ICEBREAKER_QUESTIONS],
  "/seating-chart-generator": [RANDOM_GROUP, WHEEL_OF_NAMES, COUNTDOWN_TIMER],
  "/age-calculator": [DATE_CALC, COUNTDOWN_TIMER, PERCENTAGE_CALC],
  "/tip-calculator": [PERCENTAGE_CALC, AGE_CALC, COIN_FLIP],
  "/case-converter": [RANDOM_PARAGRAPH, FREAKY_FONT, RANDOM_WORD],
  "/bmi-calculator": [CALORIE_CALC, AGE_CALC, TIP_CALC],
  "/character-counter": [CASE_CONVERTER, RANDOM_PARAGRAPH, FREAKY_FONT],
  "/compound-interest-calculator": [MORTGAGE_CALC, SALARY_CALC, LOAN_CALC],
  "/loan-calculator": [MORTGAGE_CALC, COMPOUND_INTEREST_CALC, SALARY_CALC],
  "/mortgage-calculator": [LOAN_CALC, COMPOUND_INTEREST_CALC, PERCENTAGE_CALC],
  "/salary-calculator": [MORTGAGE_CALC, COMPOUND_INTEREST_CALC, PERCENTAGE_CALC],
  "/date-calculator": [HOURS_FROM_NOW_CALC, AGE_CALC, COUNTDOWN_TIMER],
  "/calorie-calculator": [BMI_CALC, AGE_CALC, PERCENTAGE_CALC],
  "/discount-calculator": [SALES_TAX_CALC, PERCENTAGE_CALC, TIP_CALC],
  "/sales-tax-calculator": [DISCOUNT_CALC, PERCENTAGE_CALC, TIP_CALC],
  "/time-duration-calculator": [DATE_CALC, SALARY_CALC, GPA_CALC],
  "/gpa-calculator": [PERCENTAGE_CALC, FRACTION_CALC, TIME_DURATION_CALC],
  "/unit-converter": [PACE_CALC, PERCENTAGE_CALC, BMI_CALC],
  "/pace-calculator": [UNIT_CONVERTER, STOPWATCH, CALORIE_CALC],
  "/auto-loan-calculator": [LOAN_CALC, SAVINGS_CALC, MORTGAGE_CALC],
  "/savings-calculator": [COMPOUND_INTEREST_CALC, RETIREMENT_CALC, AUTO_LOAN_CALC],
  "/retirement-calculator": [COMPOUND_INTEREST_CALC, SAVINGS_CALC, BUDGET_CALC],
  "/fraction-calculator": [INCHES_CALC, PERCENTAGE_CALC, UNIT_CONVERTER],
  "/inches-calculator": [FRACTION_CALC, UNIT_CONVERTER, PERCENTAGE_CALC],
  "/hours-from-now-calculator": [TIME_ZONE_CONVERTER, DATE_CALC, TIME_DURATION_CALC],
  "/time-zone-converter": [HOURS_FROM_NOW_CALC, EST_TO_PST, IST_TO_EST],
  "/utc-to-pst": [TIME_ZONE_CONVERTER, EST_TO_PST, HOURS_FROM_NOW_CALC],
  "/est-to-pst": [TIME_ZONE_CONVERTER, UTC_TO_PST, IST_TO_EST],
  "/ist-to-est": [TIME_ZONE_CONVERTER, EST_TO_PST, HOURS_FROM_NOW_CALC],
  "/credit-card-payoff-calculator": [BUDGET_CALC, LOAN_CALC, SAVINGS_CALC],
  "/budget-calculator": [PAYCHECK_CALC, CREDIT_CARD_PAYOFF_CALC, INVESTMENT_CALC],
  "/investment-calculator": [RETIREMENT_CALC, COMPOUND_INTEREST_CALC, PAYCHECK_CALC],
  "/paycheck-calculator": [SALARY_CALC, BUDGET_CALC, INVESTMENT_CALC],
  "/random-nfl-team-generator": [RANDOM_NBA_TEAM, RANDOM_MLB_TEAM, SUPER_BOWL_SQUARES],
  "/random-nhl-team-generator": [RANDOM_NFL_TEAM, RANDOM_NBA_TEAM, RANDOM_MLB_TEAM],
  "/random-album-generator": [MY_9_ALBUMS, MIXTAPE, RANDOM_MOVIE],
  "/random-adjective-generator": [RANDOM_WORD, RANDOM_NOUN, RANDOM_SENTENCE],
  "/superhero-name-generator": [SUPERPOWER, MARVEL, CHARACTER_NAME],
  "/planet-name-generator": [FANTASY_WORLD, CITY_NAME, CHARACTER_NAME],
  "/nickname-generator": [USERNAME_GEN, AESTHETIC_USERNAME, RANDOM_NAME],
  "/free-fire-name-generator": [ROBLOX_FONT, USERNAME_GEN, FANCY_TEXT],
  "/es/nombres-de-free-fire": [ES_LAST_NAME, ES_RANDOM_TEAM, ES_WHEEL_OF_NAMES],
  "/dnd-loot-generator": [DND_CHARACTER, DND_NAME, DICE_ROLLER],
  "/surname-generator": [FRENCH_NAME, LAST_NAME, CHARACTER_NAME],
  "/french-name-generator": [SURNAME_GEN, GERMAN_NAME, CHARACTER_NAME],
  "/random-website-generator": [RANDOM_IDEA, RANDOM_LEARN, RANDOM_OBJECT],
  "/instagram-giveaway-picker": [WHEEL_OF_NAMES, RANDOM_NAME_PICKER, INSTAGRAM_FONT],
  "/random-celebrity-generator": [CHARADES_GEN, PICTIONARY_WORD, MARVEL],
  "/star-wars-name-generator": [PLANET_NAME, CYBERPUNK_NAME, CHARACTER_NAME],
  "/roman-name-generator": [VIKING_NAME, SURNAME_GEN, CHARACTER_NAME],
  "/fantasy-city-name-generator": [CITY_NAME, FANTASY_WORLD, TOWN_NAME],
  "/otp-prompt-generator": [STORY_PROMPT, SHIP_DYNAMIC, CHARACTER],
  "/middle-name-generator": [WESTERN_BABY, SURNAME_GEN, RANDOM_NAME],
  "/druid-name-generator": [DND_NAME, ELF_NAME, PALADIN_NAME],
  "/discord-name-generator": [USERNAME_GEN, AESTHETIC_USERNAME, NICKNAME_GEN],
  "/fantasy-world-name-generator": [FANTASY_WORLD, FANTASY_CITY, PLANET_NAME],
  "/demon-name-generator": [DND_NAME, VAMPIRE_NAME, DRAGON_NAME],
  "/art-prompt-generator": [RANDOM_DRAWING, STORY_PROMPT, OTP_PROMPT],
  "/drag-name-generator": [NICKNAME_GEN, CHARACTER_NAME, RANDOM_NAME],
  "/italian-name-generator": [FRENCH_NAME, SURNAME_GEN, RANDOM_NAME],
  "/random-thing-generator": [RANDOM_OBJECT, RANDOM_IDEA, STORY_PROMPT],
  "/random-bird-generator": [RANDOM_DRAWING, RANDOM_WORD, RANDOM_IDEA],
  "/podcast-name-generator": [RANDOM_IDEA, RANDOM_NAME, NICKNAME_GEN],
  "/random-flower-generator": [RANDOM_DRAWING, RANDOM_WORD, RANDOM_IDEA],
  "/bakery-name-generator": [RANDOM_IDEA, RANDOM_NAME, NICKNAME_GEN],
  "/random-dessert-generator": [RANDOM_IDEA, RANDOM_WORD, RANDOM_DRAWING],
  "/random-cocktail-generator": [RANDOM_IDEA, RANDOM_WORD, RANDOM_DRAWING],
  "/random-recipe-generator": [RANDOM_IDEA, RANDOM_WORD, RANDOM_DRAWING],
  "/hunger-games-district-quiz": [CHARACTER_NAME, CHARACTER, STORY_PROMPT],
  "/hunger-games-name-generator": [CHARACTER_NAME, CHARACTER, STORY_PROMPT],
  "/wow-name-generator": [DND_NAME, CHARACTER_NAME, FANTASY_WORLD],
  "/ship-name-generator": [OTP_PROMPT, SHIP_DYNAMIC, CHARACTER],
  "/poe2-name-generator": [DND_NAME, CHARACTER_NAME, FANTASY_WORLD],
  "/medieval-name-generator": [CHARACTER_NAME, FANTASY_WORLD, STORY_PROMPT],
  "/tiefling-name-generator": [DND_NAME, CHARACTER, STORY_PROMPT],
  "/greek-name-generator": [CHARACTER_NAME, RANDOM_NAME, STORY_PROMPT],
  "/random-person-generator": [CHARACTER, CHARACTER_NAME, SUPERPOWER],
  "/march-madness-bracket-generator": [BRACKET_MAKER, RANDOM_NBA_TEAM, SUPER_BOWL_SQUARES],
  "/spin-the-bottle": [WYR, WHEEL_OF_NAMES, THIS_OR_THAT],
  "/random-food-generator": [FOOD_WHEEL, RANDOM_RECIPE, RANDOM_DESSERT],
  "/catchphrase-generator": [CHARACTER_NAME, SUPERPOWER, USERNAME_GEN],
  "/username-generator": [NICKNAME_GEN, AESTHETIC_USERNAME, DISCORD_NAME],
  "/japanese-name-generator": [CHINESE_NAME, KOREAN_NAME, CHARACTER_NAME],
  "/god-name-generator": [FANTASY_WORLD, DND_NAME, WIZARD_NAME],
  "/random-4-digit-number-generator": [RANDOM_NUMBER, RANDOM_PASSWORD, DICE_ROLLER],
  "/roast-me-in-one-sentence": [YO_MAMA, MOST_LIKELY_TO, INCORRECT_QUOTE],
  "/ascii-art-generator": [PIXEL_FONT, FANCY_TEXT, CASE_CONVERTER],
  "/end-of-year-questions": [CONVERSATION, ICEBREAKER_QUESTIONS, QOTD],
};
