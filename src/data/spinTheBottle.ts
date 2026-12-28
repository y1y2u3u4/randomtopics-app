// 100% Brand-Safe (Mediavine-compliant) curated prompt bank for /spin-the-bottle.
// Zero adult, romantic/kissing, explicit, vulgar, or alcohol/drinking prompts.
// 4 themed packs × 32 original non-duplicate prompts = 128 total prompts.

export type SpinPackId = "party" | "truth-or-dare" | "nye-2027" | "classroom";
export type SpinModeId = "all" | SpinPackId;
export type BottleThemeId = "emerald" | "gold" | "cobalt";

export interface SpinPrompt {
  id: string;
  pack: SpinPackId;
  kind?: "truth" | "dare";
  text: string;
}

export interface SpinPackMeta {
  id: SpinPackId;
  label: string;
  shortLabel: string;
  emoji: string;
  accent: string;
  description: string;
}

export interface BottleTheme {
  id: BottleThemeId;
  label: string;
  bodyStart: string;
  bodyMid: string;
  bodyEnd: string;
  neckStroke: string;
  capFill: string;
  labelBg: string;
  labelInk: string;
  tipGlow: string;
}

export const BOTTLE_THEMES: Record<BottleThemeId, BottleTheme> = {
  emerald: {
    id: "emerald",
    label: "Classic Emerald",
    bodyStart: "#34d399",
    bodyMid: "#059669",
    bodyEnd: "#064e3b",
    neckStroke: "#a7f3d0",
    capFill: "#f59e0b",
    labelBg: "#fef3c7",
    labelInk: "#064e3b",
    tipGlow: "#34d399",
  },
  gold: {
    id: "gold",
    label: "NYE Midnight Gold",
    bodyStart: "#fde68a",
    bodyMid: "#d97706",
    bodyEnd: "#78350f",
    neckStroke: "#fef08a",
    capFill: "#38bdf8",
    labelBg: "#0f172a",
    labelInk: "#fde68a",
    tipGlow: "#fbbf24",
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt Soda",
    bodyStart: "#60a5fa",
    bodyMid: "#2563eb",
    bodyEnd: "#1e3a8a",
    neckStroke: "#bfdbfe",
    capFill: "#f472b6",
    labelBg: "#f8fafc",
    labelInk: "#1e3a8a",
    tipGlow: "#38bdf8",
  },
};

export const SPIN_PACKS: SpinPackMeta[] = [
  {
    id: "party",
    label: "Clean Party & Friends",
    shortLabel: "Clean Party",
    emoji: "🎉",
    accent: "#38bdf8",
    description: "Lighthearted stories, quick laughs, and zero-awkwardness group challenges for friends and family game nights.",
  },
  {
    id: "truth-or-dare",
    label: "Clean Truth or Dare",
    shortLabel: "Truth or Dare",
    emoji: "🎭",
    accent: "#f472b6",
    description: "16 wholesome truths and 16 harmless, silly dares designed for mixed ages, sleepovers, and living-room hangouts.",
  },
  {
    id: "nye-2027",
    label: "New Year's Eve 2027 Party",
    shortLabel: "NYE 2027",
    emoji: "🎆",
    accent: "#fbbf24",
    description: "2026 favorite memories, funny year-in-review moments, and bold 2027 wishes for countdown tables.",
  },
  {
    id: "classroom",
    label: "Classroom & Icebreaker",
    shortLabel: "Classroom",
    emoji: "🏫",
    accent: "#34d399",
    description: "Teacher-approved warm-ups, student get-to-know-you questions, and upbeat team-building prompts.",
  },
];

export const PLAYER_PRESETS: { id: string; label: string; names: string[] }[] = [
  {
    id: "friends-6",
    label: "6 Friends",
    names: ["Maya", "Liam", "Sofia", "Noah", "Chloe", "Ethan"],
  },
  {
    id: "nye-8",
    label: "8 NYE Table",
    names: ["Maya", "Liam", "Sofia", "Noah", "Chloe", "Ethan", "Priya", "Lucas"],
  },
  {
    id: "family-4",
    label: "4 Family",
    names: ["Jordan", "Riley", "Avery", "Taylor"],
  },
  {
    id: "class-12",
    label: "12 Classroom",
    names: ["Alex", "Blake", "Casey", "Dana", "Ellis", "Finn", "Harper", "Jamie", "Kai", "Morgan", "Quinn", "Sam"],
  },
];

// High-contrast, color-distinct wedge palette for up to 16 seats around the tabletop.
export const SECTOR_COLORS: readonly string[] = [
  "#0ea5e9",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#06b6d4",
  "#6366f1",
  "#84cc16",
  "#f97316",
  "#14b8a6",
  "#a855f7",
  "#eab308",
  "#3b82f6",
  "#22c55e",
  "#f43f5e",
  "#2dd4bf",
];

export const SPIN_PROMPTS: SpinPrompt[] = [
  // =========================================================================
  // Pack 1: Clean Party & Friends (32 prompts)
  // =========================================================================
  { id: "party-01", pack: "party", text: "Name the song that instantly puts you in a good mood, and hum three seconds of it for the table." },
  { id: "party-02", pack: "party", text: "Share the funniest harmless typo or autocorrect message you have ever sent to a friend or family chat." },
  { id: "party-03", pack: "party", text: "You can teleport anywhere on Earth for a two-hour snack break right now. Where are you going and what are you ordering?" },
  { id: "party-04", pack: "party", text: "Give a 15-second glowing movie review of the last show or film you watched without naming its title." },
  { id: "party-05", pack: "party", text: "What everyday chore would you happily trade for washing dishes forever if someone else handled it?" },
  { id: "party-06", pack: "party", text: "Tell the group about a hobby or niche skill you spent a weekend trying and still laugh about today." },
  { id: "party-07", pack: "party", text: "If your friend group had a sitcom theme song, what genre would it be and what would the show be called?" },
  { id: "party-08", pack: "party", text: "Pick one fictional house, spaceship, or castle you would love to rent for a long weekend with everyone here." },
  { id: "party-09", pack: "party", text: "What is the most oddly specific comfort snack combo you genuinely swear by?" },
  { id: "party-10", pack: "party", text: "In ten seconds, name five things in this room that start with the first letter of your name." },
  { id: "party-11", pack: "party", text: "Describe your dream road trip in three stops: one natural landmark, one diner, and one goofy roadside attraction." },
  { id: "party-12", pack: "party", text: "What board game, card game, or video game brings out your most competitive side?" },
  { id: "party-13", pack: "party", text: "Give a genuine, specific compliment to the person sitting directly across the circle from you." },
  { id: "party-14", pack: "party", text: "If you had to cook a three-course meal for this table using only five pantry ingredients, what is on the menu?" },
  { id: "party-15", pack: "party", text: "What movie quote or catchphrase do you accidentally repeat at least once a week?" },
  { id: "party-16", pack: "party", text: "Share a childhood belief you held for way too long before someone gently corrected you." },
  { id: "party-17", pack: "party", text: "If you could shrink any wild animal to the size of a house cat so it stayed friendly and safe, which animal would you pick?" },
  { id: "party-18", pack: "party", text: "Name one small life upgrade under twenty dollars that secretly feels like a luxury." },
  { id: "party-19", pack: "party", text: "Pitch a brand-new Olympic event that everyone at this table could realistically compete in tonight." },
  { id: "party-20", pack: "party", text: "What is the best live concert, sports match, or neighborhood event you have ever attended?" },
  { id: "party-21", pack: "party", text: "Tell the story of the luckiest timing you have ever had—catching a train, finding a parking spot, or winning a raffle." },
  { id: "party-22", pack: "party", text: "If you could instantly master any musical instrument before tomorrow morning, which one would you choose?" },
  { id: "party-23", pack: "party", text: "What unpopular but completely harmless food opinion will you happily defend right now?" },
  { id: "party-24", pack: "party", text: "Choose one person at the table to be your trivia teammate and name your team on the spot." },
  { id: "party-25", pack: "party", text: "What app, bookmark, or notebook note on your phone would confuse an alien the most?" },
  { id: "party-26", pack: "party", text: "Describe your ideal rainy Sunday in four words." },
  { id: "party-27", pack: "party", text: "If a museum opened an exhibit about your daily routine, what three everyday objects would sit inside the glass case?" },
  { id: "party-28", pack: "party", text: "What is the most memorable gift—handmade or store-bought—you have ever received?" },
  { id: "party-29", pack: "party", text: "Invent a cheerful superpower that is mildly convenient rather than world-saving, and explain how you would use it." },
  { id: "party-30", pack: "party", text: "Name a movie sequel, book series, or game remaster you still hope gets made someday." },
  { id: "party-31", pack: "party", text: "Share the funniest misunderstanding you have ever had while traveling or visiting a new neighborhood." },
  { id: "party-32", pack: "party", text: "Pick one classic cartoon character to host tonight's hangout and explain why they would keep everyone entertained." },

  // =========================================================================
  // Pack 2: Clean Truth or Dare (32 prompts: 16 Truths + 16 Dares)
  // =========================================================================
  { id: "tod-01", pack: "truth-or-dare", kind: "truth", text: "What is a popular movie or TV series you have still never seen even though everyone quotes it?" },
  { id: "tod-02", pack: "truth-or-dare", kind: "truth", text: "Have you ever waved back enthusiastically at someone who was actually waving at the person behind you?" },
  { id: "tod-03", pack: "truth-or-dare", kind: "truth", text: "What is the longest streak you have ever kept for a game, puzzle, or daily habit?" },
  { id: "tod-04", pack: "truth-or-dare", kind: "truth", text: "Which fictional character's wardrobe would you raid first if it magically fit you?" },
  { id: "tod-05", pack: "truth-or-dare", kind: "truth", text: "What is the silliest reason you have ever laughed in a quiet room when you were supposed to stay serious?" },
  { id: "tod-06", pack: "truth-or-dare", kind: "truth", text: "What song on your playlist do you know every single lyric to without looking?" },
  { id: "tod-07", pack: "truth-or-dare", kind: "truth", text: "If you could redo one harmless fashion choice from five years ago, which outfit would it be?" },
  { id: "tod-08", pack: "truth-or-dare", kind: "truth", text: "What is the most random trivia fact permanently taking up space in your brain?" },
  { id: "tod-09", pack: "truth-or-dare", kind: "truth", text: "Have you ever pretended to understand a board game's rules and just hoped for the best on turn one?" },
  { id: "tod-10", pack: "truth-or-dare", kind: "truth", text: "What is one kitchen experiment you made that looked questionable yet tasted surprisingly good?" },
  { id: "tod-11", pack: "truth-or-dare", kind: "truth", text: "Who at this table would survive the longest in a friendly survival-craft video game, and why?" },
  { id: "tod-12", pack: "truth-or-dare", kind: "truth", text: "What is the most dramatic overreaction you have ever had to spotting a harmless bug?" },
  { id: "tod-13", pack: "truth-or-dare", kind: "truth", text: "What childhood snack do you still secretly reach for at the grocery store?" },
  { id: "tod-14", pack: "truth-or-dare", kind: "truth", text: "Have you ever rehearsed a polite conversation in the mirror before making a simple phone call?" },
  { id: "tod-15", pack: "truth-or-dare", kind: "truth", text: "What is the nicest surprise a friend or coworker has ever pulled off for you?" },
  { id: "tod-16", pack: "truth-or-dare", kind: "truth", text: "If you had to give a surprise five-minute slideshow with zero prep, what topic could you nail effortlessly?" },
  { id: "tod-17", pack: "truth-or-dare", kind: "dare", text: "Deliver the next 20 seconds of conversation in your best booming movie-trailer narrator voice." },
  { id: "tod-18", pack: "truth-or-dare", kind: "dare", text: "Act out your favorite animal without making a single sound until someone at the table guesses it." },
  { id: "tod-19", pack: "truth-or-dare", kind: "dare", text: "Say a classic tongue twister three times fast—like 'red lorry, yellow lorry'—without stumbling." },
  { id: "tod-20", pack: "truth-or-dare", kind: "dare", text: "Balance a folded napkin, coaster, or light book on your head for ten full seconds while smiling." },
  { id: "tod-21", pack: "truth-or-dare", kind: "dare", text: "Give a 15-second enthusiastic sports play-by-play commentary of the person to your left sitting in their chair." },
  { id: "tod-22", pack: "truth-or-dare", kind: "dare", text: "Spell your own first and last name backward out loud on the first try." },
  { id: "tod-23", pack: "truth-or-dare", kind: "dare", text: "Create an original 3-move victory handshake with the player on your right and perform it together." },
  { id: "tod-24", pack: "truth-or-dare", kind: "dare", text: "Speak only in questions until the bottle finishes its next spin." },
  { id: "tod-25", pack: "truth-or-dare", kind: "dare", text: "Strike a superhero pose and hold it completely still like a statue for ten seconds while everyone rates it." },
  { id: "tod-26", pack: "truth-or-dare", kind: "dare", text: "Sing the chorus of a nursery rhyme or classic pop song like it is a dramatic opera finale." },
  { id: "tod-27", pack: "truth-or-dare", kind: "dare", text: "Draw an imaginary object in the air with your finger and let the table guess what it is in 15 seconds." },
  { id: "tod-28", pack: "truth-or-dare", kind: "dare", text: "Give an acceptance speech thanking three random household objects as if you just won a major award." },
  { id: "tod-29", pack: "truth-or-dare", kind: "dare", text: "Name six countries in twelve seconds while tapping a steady beat on the table." },
  { id: "tod-30", pack: "truth-or-dare", kind: "dare", text: "Do your best robot walk across the room and back to your seat in slow motion." },
  { id: "tod-31", pack: "truth-or-dare", kind: "dare", text: "Tell a clean dad joke with a completely straight face—if you laugh first, spin one bonus round." },
  { id: "tod-32", pack: "truth-or-dare", kind: "dare", text: "Pitch a plain glass of water to the table like you are a hyped tech keynote presenter unveiling the future." },

  // =========================================================================
  // Pack 3: New Year's Eve 2027 Party (32 prompts)
  // =========================================================================
  { id: "nye-01", pack: "nye-2027", text: "Sum up your entire 2026 in a three-word movie title and tell the table what genre it would be." },
  { id: "nye-02", pack: "nye-2027", text: "What was the most unexpectedly joyful afternoon you had in 2026?" },
  { id: "nye-03", pack: "nye-2027", text: "Share one fun skill, recipe, or hobby you genuinely want to learn before December 2027." },
  { id: "nye-04", pack: "nye-2027", text: "What song from 2026 deserves to play right before the midnight countdown begins?" },
  { id: "nye-05", pack: "nye-2027", text: "Name one tiny everyday habit from 2026 that you are definitely carrying forward into 2027." },
  { id: "nye-06", pack: "nye-2027", text: "Make one bold, lighthearted prediction about something fun that will happen to this group in 2027." },
  { id: "nye-07", pack: "nye-2027", text: "What was the best meal, dessert, or coffee treat you discovered during 2026?" },
  { id: "nye-08", pack: "nye-2027", text: "Pick a single Word of the Year for 2027 and explain in one sentence why it fits your vibe." },
  { id: "nye-09", pack: "nye-2027", text: "Give a warm shout-out to one person—in this room or far away—who made your 2026 brighter." },
  { id: "nye-10", pack: "nye-2027", text: "What is one cluttered habit, old tab, or procrastination loop you are happily leaving behind in 2026?" },
  { id: "nye-11", pack: "nye-2027", text: "If you could put three souvenirs from 2026 into a time capsule to open in 2037, what goes inside?" },
  { id: "nye-12", pack: "nye-2027", text: "What book, podcast, movie, or game was your standout favorite of 2026?" },
  { id: "nye-13", pack: "nye-2027", text: "Choose one destination—near or far—you would love to visit for a weekend getaway in 2027." },
  { id: "nye-14", pack: "nye-2027", text: "Share the funniest photo memory on your camera roll from 2026 (describe it in vivid detail!)." },
  { id: "nye-15", pack: "nye-2027", text: "What is one wildly unrealistic yet hilarious resolution you could invent for 2027?" },
  { id: "nye-16", pack: "nye-2027", text: "Lead the whole table in a cheerful five-second countdown practice—complete with celebratory jazz hands at zero." },
  { id: "nye-17", pack: "nye-2027", text: "What moment in 2026 made you proud of yourself, even if nobody else noticed?" },
  { id: "nye-18", pack: "nye-2027", text: "If 2027 had a signature color palette for your year ahead, what two colors would you choose?" },
  { id: "nye-19", pack: "nye-2027", text: "Name one new group hangout or tradition you want everyone here to try together in 2027." },
  { id: "nye-20", pack: "nye-2027", text: "What was the biggest plot twist of your 2026 that ended up working out better than expected?" },
  { id: "nye-21", pack: "nye-2027", text: "Pick one square you would definitely put in the center of your 2027 Goal Bingo Card." },
  { id: "nye-22", pack: "nye-2027", text: "Share a New Year's wish for the player sitting to your left—keep it sincere and specific." },
  { id: "nye-23", pack: "nye-2027", text: "What is one cozy winter ritual you look forward to every January?" },
  { id: "nye-24", pack: "nye-2027", text: "Describe the best laugh you had in 2026—where were you and what kicked it off?" },
  { id: "nye-25", pack: "nye-2027", text: "If you could host a midnight fireworks show anywhere in the world for 2027, which skyline gets the stage?" },
  { id: "nye-26", pack: "nye-2027", text: "What is one small kindness a stranger showed you in 2026 that you still remember?" },
  { id: "nye-27", pack: "nye-2027", text: "Name a creative project—writing, building, cooking, or crafting—you want to finish in 2027." },
  { id: "nye-28", pack: "nye-2027", text: "Which month of 2026 deserves the MVP trophy for you, and why?" },
  { id: "nye-29", pack: "nye-2027", text: "Invent a brand-new lucky midnight snack tradition for 2027 and explain the superstition behind it." },
  { id: "nye-30", pack: "nye-2027", text: "What piece of advice would January-2027 You send back to January-2026 You?" },
  { id: "nye-31", pack: "nye-2027", text: "Pick a celebratory entrance song that plays every time you walk into a room during 2027." },
  { id: "nye-32", pack: "nye-2027", text: "Share one thing you are genuinely excited to see happen in the first 30 days of 2027." },

  // =========================================================================
  // Pack 4: Classroom & Icebreaker (32 prompts)
  // =========================================================================
  { id: "cls-01", pack: "classroom", text: "Share two truths and one lighthearted fib about your week, and let the group guess the fib." },
  { id: "cls-02", pack: "classroom", text: "If you could add one fun elective class to every school or office schedule, what would it teach?" },
  { id: "cls-03", pack: "classroom", text: "What is a book, documentary, or article that changed how you look at an everyday topic?" },
  { id: "cls-04", pack: "classroom", text: "Are you an early-morning starter or a late-afternoon sprinter, and what is your go-to focus snack?" },
  { id: "cls-05", pack: "classroom", text: "If our group were launching a tiny neighborhood cafe together, what job would you volunteer for first?" },
  { id: "cls-06", pack: "classroom", text: "Name one historical inventor, artist, or explorer you would invite to speak to this room for ten minutes." },
  { id: "cls-07", pack: "classroom", text: "What is the most interesting place you have visited on a field trip, vacation, or weekend walk?" },
  { id: "cls-08", pack: "classroom", text: "Share one productivity tip or study trick that actually works for you when deadlines approach." },
  { id: "cls-09", pack: "classroom", text: "If you could speak any new language fluently overnight, which one would you choose and why?" },
  { id: "cls-10", pack: "classroom", text: "What mascot would best represent this class or team, and what would its motto be?" },
  { id: "cls-11", pack: "classroom", text: "Describe your favorite season of the year using only sensory details—sounds, smells, and weather." },
  { id: "cls-12", pack: "classroom", text: "What is a puzzle, brainteaser, or school subject you surprisingly enjoy solving?" },
  { id: "cls-13", pack: "classroom", text: "If you had to teach a 3-minute mini-workshop tomorrow on any hobby you know, what is the lesson title?" },
  { id: "cls-14", pack: "classroom", text: "What is one small win from this past week that you want to celebrate with the room?" },
  { id: "cls-15", pack: "classroom", text: "Would you rather explore the deepest ocean trench or walk on the surface of Mars, and why?" },
  { id: "cls-16", pack: "classroom", text: "Pick one desk item or backpack essential you never leave home without." },
  { id: "cls-17", pack: "classroom", text: "What is a favorite family recipe or local dish from your hometown you think everyone should try once?" },
  { id: "cls-18", pack: "classroom", text: "If you could time-travel for one afternoon purely as an observer, which century would you visit?" },
  { id: "cls-19", pack: "classroom", text: "Share a skill someone in this room—or in your life—inspired you to practice." },
  { id: "cls-20", pack: "classroom", text: "What instrumental soundtrack, lo-fi genre, or background sound helps you concentrate best?" },
  { id: "cls-21", pack: "classroom", text: "Name three things you have in common with the person next to you—take 20 seconds to discover them!" },
  { id: "cls-22", pack: "classroom", text: "What invention from the last hundred years do you appreciate most on a busy weekday?" },
  { id: "cls-23", pack: "classroom", text: "If you could design a brand-new national holiday, what would people celebrate and how?" },
  { id: "cls-24", pack: "classroom", text: "What is one question you have always wanted to ask an astronaut, chef, or wildlife biologist?" },
  { id: "cls-25", pack: "classroom", text: "Tell the group about a memorable team project where everything clicked at the finish line." },
  { id: "cls-26", pack: "classroom", text: "Which emoji best matches your energy level right now, and why?" },
  { id: "cls-27", pack: "classroom", text: "If you had a magic whiteboard that made any doodle real for ten minutes, what would you sketch?" },
  { id: "cls-28", pack: "classroom", text: "What is the best piece of practical advice a teacher, coach, or mentor has ever given you?" },
  { id: "cls-29", pack: "classroom", text: "Choose one fictional mentor or leader you would love to have on your group project." },
  { id: "cls-30", pack: "classroom", text: "Name a simple outdoor activity that instantly resets your mood after a long day." },
  { id: "cls-31", pack: "classroom", text: "If you could shadow any profession for a single day just out of curiosity, which job would you pick?" },
  { id: "cls-32", pack: "classroom", text: "Finish this sentence for the room: 'One thing I am curious to learn more about this month is…'" },
];
