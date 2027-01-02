import type { ToyPlayNextItem } from "@/components/toy/ToyPlayNextBar";

// Curated 3-card "Play Next" toy recommendations for upgraded doodles.toys tools.
// Every target is an active, high-RPM US English interactive tool (zero banned routes).
export type ToyPlayNextRoute =
  | "/wheel-of-names"
  | "/random-marvel-character-generator"
  | "/question-of-the-day"
  | "/random-movie-generator"
  | "/random-country-generator"
  | "/aesthetic-bio-maker"
  | "/morse-code-generator"
  | "/yo-mama-randomizer"
  | "/speech"
  | "/es/conversation"
  | "/wu-tang-name-generator"
  | "/es/ruleta-de-letras"
  | "/tier-list-maker"
  | "/raffle-ticket-maker"
  | "/ambigram-generator"
  | "/number-randomizer"
  | "/random-number-generator"
  | "/last-name-generator"
  | "/oc-name-generator"
  | "/woman-name-generator"
  | "/random-nba-player-generator"
  | "/random-theme-generator"
  | "/warrior-cat-name-generator"
  | "/debate"
  | "/cursed-text-generator"
  | "/english-name-generator"
  | "/random-object-generator"
  | "/random-state-generator"
  | "/random-job-generator"
  | "/random-song-generator"
  | "/mixtape-for-you"
  | "/my-9-songs"
  | "/band-name-generator"
  | "/random-album-generator"
  | "/random-wheel"
  | "/random-pokemon-generator"
  | "/random-animal-generator"
  | "/random-city-generator"
  | "/random-name-generator"
  | "/round-robin-generator"
  | "/online-scoreboard"
  | "/nickname-generator"
  | "/german-name-generator"
  | "/random-word-generator"
  | "/random-person-generator"
  | "/city-name-generator"
  | "/creepy-text-generator"
  | "/acronym-generator"
  | "/random-place-generator"
  | "/japanese-name-converter"
  | "/dice-roller"
  | "/random-emoji-generator"
  | "/team-name-generator"
  | "/french-name-generator"
  | "/wizard-name-generator"
  | "/pirate-name-generator"
  | "/random-color-generator"
  | "/random-letter-generator"
  | "/bingo-caller"
  | "/aesthetic-username-generator"
  | "/surname-generator"
  | "/italian-name-generator"
  | "/vampire-name-generator"
  | "/fantasy-name-generator"
  | "/dnd-name-generator"
  | "/elf-name-generator"
  | "/character-name-generator"
  | "/orc-name-generator"
  | "/dwarf-name-generator"
  | "/dragonborn-name-generator"
  | "/viking-name-generator"
  | "/gnome-name-generator"
  | "/paladin-name-generator"
  | "/cyberpunk-name-generator"
  | "/western-baby-name-generator"
  | "/business-name-generator"
  | "/megacorp-name-generator"
  | "/covey-name-generator"
  | "/random-character-generator"
  | "/topics/two-truths-and-a-lie-ideas"
  | "/country-name-generator"
  | "/random-date-generator"
  | "/paranoia-questions"
  | "/icebreaker"
  | "/jeopardy-game-maker";

export const TOY_PLAY_NEXT: Record<ToyPlayNextRoute, readonly ToyPlayNextItem[]> = {
  "/wheel-of-names": [
    {
      href: "/coin-flip",
      emoji: "🪙",
      title: "3D Coin Flip",
      tagline: "50/50 physics toss + streak",
      accent: "#ffe234",
    },
    {
      href: "/random-team-generator",
      emoji: "👥",
      title: "Random Team Picker",
      tagline: "Split names into fair teams",
      accent: "#00e5ff",
    },
    {
      href: "/charades",
      emoji: "🎭",
      title: "Charades Generator",
      tagline: "621 party words + timer",
      accent: "#ff2d78",
    },
  ],
  "/random-marvel-character-generator": [
    {
      href: "/superhero-character-builder",
      emoji: "🛡️",
      title: "Superhero Builder",
      tagline: "Custom OC + suit crest card",
      accent: "#2f6bff",
    },
    {
      href: "/random-superpower-generator",
      emoji: "⚡",
      title: "Superpower Generator",
      tagline: "Roll powers & weaknesses",
      accent: "#ffe234",
    },
    {
      href: "/random-pokemon-generator",
      emoji: "🔮",
      title: "Random Pokémon",
      tagline: "Roll a 6-Pokémon squad",
      accent: "#ff3b4e",
    },
  ],
  "/question-of-the-day": [
    {
      href: "/this-or-that",
      emoji: "⚖️",
      title: "This or That",
      tagline: "182 rapid-fire group picks",
      accent: "#ff2d78",
    },
    {
      href: "/speech",
      emoji: "🎤",
      title: "Speech Topics",
      tagline: "296 prompts + live timer",
      accent: "#00e5ff",
    },
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Spin to pick who answers",
      accent: "#ffe234",
    },
  ],
  "/random-movie-generator": [
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Spin who picks tonight's film",
      accent: "#ffe234",
    },
    {
      href: "/question-of-the-day",
      emoji: "✨",
      title: "Question of the Day",
      tagline: "Daily poll & warm-up debate",
      accent: "#00e5ff",
    },
    {
      href: "/my-9-movies",
      emoji: "🎞️",
      title: "My 9 Movies Grid",
      tagline: "Build & share your 3×3 favorites",
      accent: "#ff2d78",
    },
  ],
  "/random-country-generator": [
    {
      href: "/random-city-generator",
      emoji: "🏙️",
      title: "Random City Picker",
      tagline: "World cities with flags & maps",
      accent: "#00e5ff",
    },
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Spin a bucket-list trip wheel",
      accent: "#ffe234",
    },
    {
      href: "/question-of-the-day",
      emoji: "✨",
      title: "Question of the Day",
      tagline: "Daily poll & instant streak",
      accent: "#ff2d78",
    },
  ],
  "/aesthetic-bio-maker": [
    {
      href: "/aesthetic-username-generator",
      emoji: "🌸",
      title: "Aesthetic Usernames",
      tagline: "Soft & cute handles for IG/TikTok",
      accent: "#ff2d78",
    },
    {
      href: "/fancy-text-generator",
      emoji: "🔤",
      title: "Fancy Text Fonts",
      tagline: "40+ copy-paste Unicode styles",
      accent: "#00e5ff",
    },
    {
      href: "/question-of-the-day",
      emoji: "💬",
      title: "Question of the Day",
      tagline: "Daily prompt for stories & bios",
      accent: "#ffe234",
    },
  ],
  "/morse-code-generator": [
    {
      href: "/pixel-font-generator",
      emoji: "👾",
      title: "Pixel Font Generator",
      tagline: "8-bit bitmap PNG & copy text",
      accent: "#00e5ff",
    },
    {
      href: "/fancy-text-generator",
      emoji: "✨",
      title: "Fancy Text Generator",
      tagline: "34 copy-paste Unicode fonts",
      accent: "#ff2d78",
    },
    {
      href: "/case-converter",
      emoji: "🔠",
      title: "Case Converter",
      tagline: "8 instant text case formats",
      accent: "#ffe234",
    },
  ],
  "/yo-mama-randomizer": [
    {
      href: "/funny-question-of-the-day",
      emoji: "😂",
      title: "Funny QOTD",
      tagline: "Daily clean laugh + live poll",
      accent: "#ff2d78",
    },
    {
      href: "/this-or-that",
      emoji: "⚖️",
      title: "This or That",
      tagline: "182 rapid-fire group picks",
      accent: "#00e5ff",
    },
    {
      href: "/hot-seat-questions",
      emoji: "🔥",
      title: "Hot Seat Questions",
      tagline: "Fast party rapid-fire rounds",
      accent: "#ffe234",
    },
  ],
  "/speech": [
    {
      href: "/table-topics-generator",
      emoji: "🎙️",
      title: "Table Topics",
      tagline: "Toastmasters 1–2 min drills",
      accent: "#00e5ff",
    },
    {
      href: "/1-minute-speech-topics",
      emoji: "⏱️",
      title: "1-Minute Speech",
      tagline: "60-second warm-up timer",
      accent: "#ffe234",
    },
    {
      href: "/presentation-topic-generator",
      emoji: "📊",
      title: "Presentation Ideas",
      tagline: "Slide-ready angles by group",
      accent: "#ff2d78",
    },
  ],
  "/es/conversation": [
    {
      href: "/es/icebreaker",
      emoji: "🧊",
      title: "Rompehielos",
      tagline: "Preguntas para amigos o equipo",
      accent: "#00e5ff",
    },
    {
      href: "/es/preguntas-profundas",
      emoji: "🌊",
      title: "Preguntas Profundas",
      tagline: "Charlas largas en pareja o cita",
      accent: "#ff2d78",
    },
    {
      href: "/es/this-or-that",
      emoji: "⚖️",
      title: "Esto o Aquello",
      tagline: "Dilemas rápidos en 1 clic",
      accent: "#ffe234",
    },
  ],
  "/wu-tang-name-generator": [
    {
      href: "/nickname-generator",
      emoji: "🏷️",
      title: "Nickname Generator",
      tagline: "Cool handles for games & chat",
      accent: "#ffe234",
    },
    {
      href: "/band-name-generator",
      emoji: "🎸",
      title: "Band Name Generator",
      tagline: "Instant rock, indie & rap names",
      accent: "#ff2d78",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ fantasy & story aliases",
      accent: "#00e5ff",
    },
  ],
  "/es/ruleta-de-letras": [
    {
      href: "/es/ruleta-de-nombres",
      emoji: "🎡",
      title: "Ruleta de Nombres",
      tagline: "Sortea participantes sin repetir",
      accent: "#ff2d78",
    },
    {
      href: "/es/ruleta-de-numeros",
      emoji: "🔢",
      title: "Ruleta de Números",
      tagline: "Sorteos rápidos del 1 al 100",
      accent: "#00e5ff",
    },
    {
      href: "/es/generador-de-palabras-aleatorias",
      emoji: "🔤",
      title: "Palabras Aleatorias",
      tagline: "Ideas para Basta y Pictionary",
      accent: "#ffe234",
    },
  ],
  "/tier-list-maker": [
    {
      href: "/bracket-maker",
      emoji: "🏆",
      title: "Bracket Maker",
      tagline: "2–64 team head-to-head showdown",
      accent: "#ffe234",
    },
    {
      href: "/ship-tier-list",
      emoji: "💞",
      title: "Ship Tier List",
      tagline: "Rank fandom ships & romance tropes",
      accent: "#ff2d78",
    },
    {
      href: "/my-9-movies",
      emoji: "🎞️",
      title: "My 9 Movies Grid",
      tagline: "Build a 3×3 poster collage free",
      accent: "#00e5ff",
    },
  ],
  "/raffle-ticket-maker": [
    {
      href: "/raffle-wheel",
      emoji: "🎡",
      title: "Raffle Wheel",
      tagline: "Spin to draw winning ticket #",
      accent: "#ffe234",
    },
    {
      href: "/wheel-of-names",
      emoji: "🎯",
      title: "Wheel of Names",
      tagline: "Random winner picker wheel",
      accent: "#ff2d78",
    },
    {
      href: "/random-number-generator",
      emoji: "🔢",
      title: "Random Number Picker",
      tagline: "Draw sequential ticket numbers",
      accent: "#00e5ff",
    },
  ],
  "/ambigram-generator": [
    {
      href: "/ascii-art-generator",
      emoji: "⌨️",
      title: "ASCII Art Generator",
      tagline: "8 FIGlet fonts & photo-to-ASCII",
      accent: "#00e5ff",
    },
    {
      href: "/morse-code-generator",
      emoji: "📡",
      title: "Morse Code Generator",
      tagline: "Brass key, audio & flashlight",
      accent: "#ffe234",
    },
    {
      href: "/pixel-font-generator",
      emoji: "👾",
      title: "Pixel Font Generator",
      tagline: "Crisp 8-bit bitmap PNG letters",
      accent: "#ff2d78",
    },
  ],
  "/number-randomizer": [
    {
      href: "/1-or-2",
      emoji: "⚖️",
      title: "1 or 2 Picker",
      tagline: "Instant 50/50 & Best-of rounds",
      accent: "#00e5ff",
    },
    {
      href: "/random-name-picker",
      emoji: "🎯",
      title: "Random Name Picker",
      tagline: "Draw winners with no repeats",
      accent: "#ff2d78",
    },
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "Dice Roller",
      tagline: "Roll d4–d100 dice with totals",
      accent: "#ffe234",
    },
  ],
  "/random-number-generator": [
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "Dice Roller",
      tagline: "Roll d6, d20 & multi-dice sums",
      accent: "#ffe234",
    },
    {
      href: "/coin-flip",
      emoji: "🪙",
      title: "3D Coin Flip",
      tagline: "50/50 physics toss + streak",
      accent: "#00e5ff",
    },
    {
      href: "/random-letter-generator",
      emoji: "🔤",
      title: "Random Letter Picker",
      tagline: "A–Z draws for games & raffles",
      accent: "#ff2d78",
    },
  ],
  "/last-name-generator": [
    {
      href: "/random-name-generator",
      emoji: "🪪",
      title: "Full Name Generator",
      tagline: "Pair first + last names fast",
      accent: "#00e5ff",
    },
    {
      href: "/middle-name-generator",
      emoji: "✨",
      title: "Middle Name Generator",
      tagline: "Smooth middle names by style",
      accent: "#ffe234",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG aliases",
      accent: "#ff2d78",
    },
  ],
  "/oc-name-generator": [
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG aliases",
      accent: "#00e5ff",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "🐉",
      title: "Fantasy Names",
      tagline: "Elves, realms & epic surnames",
      accent: "#ff2d78",
    },
    {
      href: "/random-person-generator",
      emoji: "🎭",
      title: "Random Person",
      tagline: "Full profile, job & secret",
      accent: "#ffe234",
    },
  ],
  "/woman-name-generator": [
    {
      href: "/last-name-generator",
      emoji: "📜",
      title: "Last Name Generator",
      tagline: "485 real surnames + meanings",
      accent: "#00e5ff",
    },
    {
      href: "/oc-name-generator",
      emoji: "🎨",
      title: "OC Name Generator",
      tagline: "Original names, quirks & palettes",
      accent: "#ff2d78",
    },
    {
      href: "/middle-name-generator",
      emoji: "✨",
      title: "Middle Name Generator",
      tagline: "Pair smooth middle names fast",
      accent: "#ffe234",
    },
  ],
  "/random-nba-player-generator": [
    {
      href: "/random-nba-team-generator",
      emoji: "🏀",
      title: "Random NBA Team",
      tagline: "Spin any of the 30 franchises",
      accent: "#ff6b35",
    },
    {
      href: "/random-mlb-team-generator",
      emoji: "⚾",
      title: "Random MLB Team",
      tagline: "Pick a pro baseball club fast",
      accent: "#00e5ff",
    },
    {
      href: "/bracket-maker",
      emoji: "🏆",
      title: "Bracket Maker",
      tagline: "Run a 2–64 team showdown",
      accent: "#ffe234",
    },
  ],
  "/random-theme-generator": [
    {
      href: "/random-color-generator",
      emoji: "🎨",
      title: "Random Color Picker",
      tagline: "Instant hex swatches & palettes",
      accent: "#ff2d78",
    },
    {
      href: "/random-drawing-generator",
      emoji: "✏️",
      title: "Drawing Ideas",
      tagline: "Fresh sketch prompts in 1 click",
      accent: "#00e5ff",
    },
    {
      href: "/art-prompt-generator",
      emoji: "🖼️",
      title: "Art Prompt Studio",
      tagline: "Scene, mood & style combos",
      accent: "#ffe234",
    },
  ],
  "/warrior-cat-name-generator": [
    {
      href: "/dragon-name-generator",
      emoji: "🐉",
      title: "Dragon Names",
      tagline: "Mythic drakes & fire-clan titles",
      accent: "#ff6b35",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ fantasy & story aliases",
      accent: "#00e5ff",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "⚔️",
      title: "Fantasy Names",
      tagline: "Elves, realms & epic surnames",
      accent: "#b14eff",
    },
  ],
  "/debate": [
    {
      href: "/debate/motions",
      emoji: "🏛️",
      title: "Debate Motions",
      tagline: "100+ This House Would rounds",
      accent: "#00e5ff",
    },
    {
      href: "/argument-generator",
      emoji: "⚖️",
      title: "Argument Generator",
      tagline: "Draw a side & build your case",
      accent: "#ff2d78",
    },
    {
      href: "/pro-and-con-debate-topics",
      emoji: "📋",
      title: "Pro & Con Topics",
      tagline: "100 balanced classroom lists",
      accent: "#ffe234",
    },
  ],
  "/cursed-text-generator": [
    {
      href: "/creepy-text-generator",
      emoji: "👻",
      title: "Creepy Text",
      tagline: "10 eerie & dripping styles",
      accent: "#ff2d78",
    },
    {
      href: "/glitch-text-generator",
      emoji: "⚡",
      title: "Glitch Text",
      tagline: "9 corrupted signal fonts",
      accent: "#00e5ff",
    },
    {
      href: "/weird-text-generator",
      emoji: "🌀",
      title: "Weird Text",
      tagline: "15 rune & alternating styles",
      accent: "#ffe234",
    },
  ],
  "/english-name-generator": [
    {
      href: "/french-name-generator",
      emoji: "⚜️",
      title: "French Names",
      tagline: "Classic & modern French picks",
      accent: "#00e5ff",
    },
    {
      href: "/surname-generator",
      emoji: "📜",
      title: "Surname Generator",
      tagline: "Global last names + meanings",
      accent: "#ffe234",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG aliases",
      accent: "#ff2d78",
    },
  ],
  "/random-object-generator": [
    {
      href: "/random-drawing-generator",
      emoji: "✏️",
      title: "Drawing Ideas",
      tagline: "Instant sketch & art prompts",
      accent: "#ff2d78",
    },
    {
      href: "/pictionary-word-generator",
      emoji: "🎨",
      title: "Pictionary Words",
      tagline: "Fast draw-and-guess rounds",
      accent: "#00e5ff",
    },
    {
      href: "/random-animal-generator",
      emoji: "🦊",
      title: "Random Animal",
      tagline: "Spin wildlife & creature ideas",
      accent: "#ffe234",
    },
  ],
  "/random-state-generator": [
    {
      href: "/random-city-generator",
      emoji: "🏙️",
      title: "Random City",
      tagline: "World cities with flags & maps",
      accent: "#00e5ff",
    },
    {
      href: "/random-zip-code-generator",
      emoji: "📮",
      title: "Random ZIP Code",
      tagline: "Real US ZIP codes by state",
      accent: "#ffe234",
    },
    {
      href: "/random-place-generator",
      emoji: "🧭",
      title: "Random Place",
      tagline: "Spin real-world destinations",
      accent: "#ff2d78",
    },
  ],
  "/random-job-generator": [
    {
      href: "/random-character-generator",
      emoji: "🎭",
      title: "Random Character",
      tagline: "Full OC name, traits & secret",
      accent: "#00e5ff",
    },
    {
      href: "/random-person-generator",
      emoji: "🪪",
      title: "Random Person",
      tagline: "Instant profiles, age & habits",
      accent: "#ffe234",
    },
    {
      href: "/story-prompt-generator",
      emoji: "📖",
      title: "Story Prompts",
      tagline: "Original plots by genre & age",
      accent: "#ff2d78",
    },
  ],
  "/random-song-generator": [
    {
      href: "/random-album-generator",
      emoji: "💿",
      title: "Random Album",
      tagline: "A classic record by decade",
      accent: "#00e5ff",
    },
    {
      href: "/my-9-songs",
      emoji: "🎵",
      title: "My 9 Songs",
      tagline: "Your favorites in a 3×3 grid",
      accent: "#ffe234",
    },
    {
      href: "/band-name-generator",
      emoji: "🎸",
      title: "Band Names",
      tagline: "Name your band in one click",
      accent: "#ff2d78",
    },
  ],
  "/mixtape-for-you": [
    {
      href: "/random-song-generator",
      emoji: "🎧",
      title: "Random Song Picker",
      tagline: "Draw 1–10 hits by decade & mood",
      accent: "#00e5ff",
    },
    {
      href: "/my-9-songs",
      emoji: "🎵",
      title: "My 9 Songs Grid",
      tagline: "3×3 vinyl sleeve cover art card",
      accent: "#ffe234",
    },
    {
      href: "/random-album-generator",
      emoji: "💿",
      title: "Random Album Spinner",
      tagline: "128 classic records by era",
      accent: "#ff2d78",
    },
  ],
  "/my-9-songs": [
    {
      href: "/random-song-generator",
      emoji: "🎧",
      title: "Random Song Picker",
      tagline: "Spin 1–10 songs & lyric words",
      accent: "#00e5ff",
    },
    {
      href: "/mixtape-for-you",
      emoji: "📼",
      title: "Mixtape for You",
      tagline: "Flip-side cassette playlist card",
      accent: "#ff2d78",
    },
    {
      href: "/random-album-generator",
      emoji: "💿",
      title: "Random Album Spinner",
      tagline: "128 classic vinyl sleeves",
      accent: "#ffe234",
    },
  ],
  "/band-name-generator": [
    {
      href: "/random-song-generator",
      emoji: "🎧",
      title: "Random Song Picker",
      tagline: "Draw hits & songwriting words",
      accent: "#00e5ff",
    },
    {
      href: "/mixtape-for-you",
      emoji: "📼",
      title: "Mixtape for You",
      tagline: "Custom cassette tape for a friend",
      accent: "#ffe234",
    },
    {
      href: "/random-album-generator",
      emoji: "💿",
      title: "Random Album Spinner",
      tagline: "128 classic vinyl records by era",
      accent: "#ff2d78",
    },
  ],
  "/random-album-generator": [
    {
      href: "/random-song-generator",
      emoji: "🎧",
      title: "Random Song Picker",
      tagline: "Draw 1–10 hits by genre & mood",
      accent: "#00e5ff",
    },
    {
      href: "/my-9-songs",
      emoji: "🎵",
      title: "My 9 Songs Grid",
      tagline: "3×3 cover art & vinyl flip card",
      accent: "#ffe234",
    },
    {
      href: "/mixtape-for-you",
      emoji: "📼",
      title: "Mixtape for You",
      tagline: "Flip-side cassette playlist card",
      accent: "#ff2d78",
    },
  ],
  "/random-wheel": [
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Custom names, weights & CSV import",
      accent: "#00e5ff",
    },
    {
      href: "/coin-flip",
      emoji: "🪙",
      title: "3D Coin Flip",
      tagline: "50/50 physics toss + streak counter",
      accent: "#ffe234",
    },
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "Dice Roller",
      tagline: "Roll d4–d100 dice with instant totals",
      accent: "#ff2d78",
    },
  ],
  "/random-pokemon-generator": [
    {
      href: "/random-marvel-character-generator",
      emoji: "🦸",
      title: "Marvel Character",
      tagline: "Spin 100+ heroes, villains & cards",
      accent: "#ff2d78",
    },
    {
      href: "/random-animal-generator",
      emoji: "🦊",
      title: "Random Animal",
      tagline: "380+ illustrated wildlife cards",
      accent: "#00e5ff",
    },
    {
      href: "/random-superpower-generator",
      emoji: "⚡",
      title: "Superpower Picker",
      tagline: "Roll powers, limits & hero combos",
      accent: "#ffe234",
    },
  ],
  "/random-animal-generator": [
    {
      href: "/random-pokemon-generator",
      emoji: "🔮",
      title: "Random Pokémon",
      tagline: "Roll a 6-Pokémon dream squad",
      accent: "#ffe234",
    },
    {
      href: "/random-bird-generator",
      emoji: "🦜",
      title: "Random Bird",
      tagline: "Wild birds with habitats & facts",
      accent: "#00e5ff",
    },
    {
      href: "/random-drawing-generator",
      emoji: "✏️",
      title: "Drawing Ideas",
      tagline: "Instant sketch & character prompts",
      accent: "#ff2d78",
    },
  ],
  "/random-city-generator": [
    {
      href: "/time-zone-converter",
      emoji: "🕒",
      title: "Time Zone Converter",
      tagline: "Compare local times across cities",
      accent: "#00e5ff",
    },
    {
      href: "/random-country-generator",
      emoji: "🌍",
      title: "Random Country",
      tagline: "195 UN nations & flag quiz mode",
      accent: "#ffe234",
    },
    {
      href: "/random-state-generator",
      emoji: "🗺️",
      title: "Random US State",
      tagline: "50 states, capitals & quick trivia",
      accent: "#ff2d78",
    },
  ],
  "/random-name-generator": [
    {
      href: "/last-name-generator",
      emoji: "📜",
      title: "Last Name Generator",
      tagline: "485 real surnames + meanings",
      accent: "#00e5ff",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG character aliases",
      accent: "#ff2d78",
    },
    {
      href: "/random-city-generator",
      emoji: "🏙️",
      title: "Random City",
      tagline: "339 world cities & boarding pass",
      accent: "#ffe234",
    },
  ],
  "/round-robin-generator": [
    {
      href: "/bracket-maker",
      emoji: "🏆",
      title: "Bracket Maker",
      tagline: "Single & double elimination trees",
      accent: "#ffe234",
    },
    {
      href: "/random-team-generator",
      emoji: "👥",
      title: "Random Team Generator",
      tagline: "Split players into balanced squads",
      accent: "#00e5ff",
    },
    {
      href: "/random-wheel",
      emoji: "🎡",
      title: "Random Wheel",
      tagline: "Spin to draw seeds or tiebreakers",
      accent: "#ff2d78",
    },
  ],
  "/online-scoreboard": [
    {
      href: "/round-robin-generator",
      emoji: "🔄",
      title: "Round Robin Generator",
      tagline: "Build fair 2–32 team league schedules",
      accent: "#ffe234",
    },
    {
      href: "/countdown-timer",
      emoji: "⏱️",
      title: "Countdown Timer",
      tagline: "Fullscreen & multi-timer game clocks",
      accent: "#00e5ff",
    },
    {
      href: "/random-team-generator",
      emoji: "👥",
      title: "Random Team Generator",
      tagline: "Split players into balanced squads",
      accent: "#ff2d78",
    },
  ],
  "/nickname-generator": [
    {
      href: "/username-generator",
      emoji: "🎮",
      title: "Username Generator",
      tagline: "Clean handles for socials & games",
      accent: "#00e5ff",
    },
    {
      href: "/aesthetic-username-generator",
      emoji: "🌸",
      title: "Aesthetic Usernames",
      tagline: "Soft & cute handles for IG/TikTok",
      accent: "#ff2d78",
    },
    {
      href: "/random-name-generator",
      emoji: "🪪",
      title: "Random Name Picker",
      tagline: "First & last names from 24 countries",
      accent: "#ffe234",
    },
  ],
  "/german-name-generator": [
    {
      href: "/french-name-generator",
      emoji: "⚜️",
      title: "French Name Generator",
      tagline: "Classic & modern French names + meanings",
      accent: "#00e5ff",
    },
    {
      href: "/english-name-generator",
      emoji: "👑",
      title: "English Name Studio",
      tagline: "British & American names by era",
      accent: "#ffe234",
    },
    {
      href: "/viking-name-generator",
      emoji: "🪓",
      title: "Viking Name Generator",
      tagline: "Old Norse clans, warriors & sagas",
      accent: "#ff2d78",
    },
  ],
  "/random-word-generator": [
    {
      href: "/random-letter-generator",
      emoji: "🔤",
      title: "Random Letter Picker",
      tagline: "Spin A–Z tiles for word games",
      accent: "#ffe234",
    },
    {
      href: "/charades",
      emoji: "🎭",
      title: "Charades Generator",
      tagline: "621 act-out prompts + live timer",
      accent: "#ff2d78",
    },
    {
      href: "/scattergories-list-generator",
      emoji: "📋",
      title: "Scattergories Lists",
      tagline: "12 categories + letter & countdown",
      accent: "#00e5ff",
    },
  ],
  "/random-person-generator": [
    {
      href: "/random-character-generator",
      emoji: "🎭",
      title: "Random Character",
      tagline: "Full story sheet with flaw & arc",
      accent: "#00e5ff",
    },
    {
      href: "/nickname-generator",
      emoji: "✨",
      title: "Nickname Generator",
      tagline: "150+ cute, funny & cool nicknames",
      accent: "#ff2d78",
    },
    {
      href: "/oc-name-generator",
      emoji: "🎨",
      title: "OC Name Studio",
      tagline: "Original names, quirks & palettes",
      accent: "#ffe234",
    },
  ],
  "/city-name-generator": [
    {
      href: "/fantasy-city-name-generator",
      emoji: "🏰",
      title: "Fantasy City Names",
      tagline: "Kingdom capitals & lore hooks",
      accent: "#b14eff",
    },
    {
      href: "/planet-name-generator",
      emoji: "🪐",
      title: "Planet Name Generator",
      tagline: "Sci-fi & cosmic worlds in 1 tap",
      accent: "#00e5ff",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG townsfolk",
      accent: "#ffe234",
    },
  ],
  "/creepy-text-generator": [
    {
      href: "/cursed-text-generator",
      emoji: "👁️",
      title: "Cursed & Zalgo Text",
      tagline: "10 chaotic dripping font styles",
      accent: "#ff2d78",
    },
    {
      href: "/glitch-text-generator",
      emoji: "⚡",
      title: "Glitch Text Fonts",
      tagline: "9 corrupted signal & static fonts",
      accent: "#00e5ff",
    },
    {
      href: "/scary-text-generator",
      emoji: "☠️",
      title: "Scary Horror Fonts",
      tagline: "Skulls, bloody drips & dark runes",
      accent: "#ffe234",
    },
  ],
  "/acronym-generator": [
    {
      href: "/random-word-generator",
      emoji: "🎲",
      title: "Random Word Deck",
      tagline: "Draw 1–50 words by type & letter",
      accent: "#ffe234",
    },
    {
      href: "/band-name-generator",
      emoji: "🎸",
      title: "Band Name Generator",
      tagline: "Instant rock, indie & rap names",
      accent: "#ff2d78",
    },
    {
      href: "/username-generator",
      emoji: "🎮",
      title: "Username Generator",
      tagline: "Clean handles for clubs & games",
      accent: "#00e5ff",
    },
  ],
  "/random-place-generator": [
    {
      href: "/random-city-generator",
      emoji: "🏙️",
      title: "Random World City",
      tagline: "Real cities & boarding pass card",
      accent: "#00e5ff",
    },
    {
      href: "/random-country-generator",
      emoji: "🌍",
      title: "Random Country",
      tagline: "195 nations, maps & flag quiz",
      accent: "#ffe234",
    },
    {
      href: "/fantasy-world-generator",
      emoji: "🗺️",
      title: "Fantasy World Builder",
      tagline: "Realms, lore & magic systems",
      accent: "#ff2d78",
    },
  ],
  "/japanese-name-converter": [
    {
      href: "/japanese-name-generator",
      emoji: "⛩️",
      title: "Japanese Name Picker",
      tagline: "Authentic kanji names & meanings",
      accent: "#ff2d78",
    },
    {
      href: "/chinese-name-generator",
      emoji: "🏮",
      title: "Chinese Name Picker",
      tagline: "Hanzi names, pinyin & meanings",
      accent: "#ffe234",
    },
    {
      href: "/korean-name-generator",
      emoji: "🌸",
      title: "Korean Name Picker",
      tagline: "Hangul names, romaja & traits",
      accent: "#00e5ff",
    },
  ],
  "/dice-roller": [
    {
      href: "/coin-flip",
      emoji: "🪙",
      title: "3D Coin Flip",
      tagline: "50/50 physics toss & streak",
      accent: "#ffe234",
    },
    {
      href: "/random-number-generator",
      emoji: "🔢",
      title: "Random Number Picker",
      tagline: "Draw custom ranges with no repeats",
      accent: "#00e5ff",
    },
    {
      href: "/online-scoreboard",
      emoji: "🏆",
      title: "Online Scoreboard",
      tagline: "Flip scores & countdown buzzer",
      accent: "#ff2d78",
    },
  ],
  "/random-emoji-generator": [
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Spin names with tactile sound",
      accent: "#ffe234",
    },
    {
      href: "/fancy-text-generator",
      emoji: "✨",
      title: "Fancy Text Fonts",
      tagline: "34+ copy-paste Unicode styles",
      accent: "#00e5ff",
    },
    {
      href: "/pictionary-word-generator",
      emoji: "🎨",
      title: "Pictionary Words",
      tagline: "Fast draw-and-guess rounds",
      accent: "#ff2d78",
    },
  ],
  "/team-name-generator": [
    {
      href: "/round-robin-generator",
      emoji: "📋",
      title: "Round Robin Scheduler",
      tagline: "Auto matchups & live standings",
      accent: "#00e5ff",
    },
    {
      href: "/online-scoreboard",
      emoji: "🏆",
      title: "Online Scoreboard",
      tagline: "2–8 team flip scores & timer",
      accent: "#ffe234",
    },
    {
      href: "/bracket-maker",
      emoji: "⚡",
      title: "Bracket Maker",
      tagline: "2–64 team knockout showdown",
      accent: "#ff2d78",
    },
  ],
  "/french-name-generator": [
    {
      href: "/german-name-generator",
      emoji: "🥨",
      title: "German Name Picker",
      tagline: "Classic & modern German names",
      accent: "#ffe234",
    },
    {
      href: "/english-name-generator",
      emoji: "👑",
      title: "English Name Picker",
      tagline: "Timeless British & modern picks",
      accent: "#00e5ff",
    },
    {
      href: "/character-name-generator",
      emoji: "🧙",
      title: "Character Names",
      tagline: "432+ story & RPG aliases",
      accent: "#ff2d78",
    },
  ],
  "/wizard-name-generator": [
    {
      href: "/pirate-name-generator",
      emoji: "🏴‍☠️",
      title: "Pirate Name Picker",
      tagline: "Captains, nicknames & ships",
      accent: "#ffe234",
    },
    {
      href: "/fantasy-world-generator",
      emoji: "🗺️",
      title: "Fantasy World Maker",
      tagline: "Build kingdoms, lore & factions",
      accent: "#00e5ff",
    },
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "RPG Dice Roller",
      tagline: "Roll d4 to d100 with modifiers",
      accent: "#ff2d78",
    },
  ],
  "/pirate-name-generator": [
    {
      href: "/wizard-name-generator",
      emoji: "🪄",
      title: "Wizard Name Picker",
      tagline: "Arcane titles & spellcaster names",
      accent: "#b14eff",
    },
    {
      href: "/random-place-generator",
      emoji: "🧭",
      title: "Random Place Picker",
      tagline: "Spin a destination for the voyage",
      accent: "#00e5ff",
    },
    {
      href: "/team-name-generator",
      emoji: "⚔️",
      title: "Team Name Picker",
      tagline: "Name your crew or guild fast",
      accent: "#ffe234",
    },
  ],
  "/random-color-generator": [
    {
      href: "/random-emoji-generator",
      emoji: "✨",
      title: "Random Emoji Picker",
      tagline: "Roll expressive emoji combos",
      accent: "#ffe234",
    },
    {
      href: "/aesthetic-bio-maker",
      emoji: "🎨",
      title: "Aesthetic Bio Maker",
      tagline: "Match vibes with copy-paste bios",
      accent: "#ff2d78",
    },
    {
      href: "/random-letter-generator",
      emoji: "🔤",
      title: "Random Letter Picker",
      tagline: "Draw A–Z tiles with no repeats",
      accent: "#00e5ff",
    },
  ],
  "/random-letter-generator": [
    {
      href: "/random-word-generator",
      emoji: "📖",
      title: "Random Word Picker",
      tagline: "Draw fresh vocabulary decks",
      accent: "#ffe234",
    },
    {
      href: "/acronym-generator",
      emoji: "🧩",
      title: "Acronym Generator",
      tagline: "Turn letters into punchy names",
      accent: "#00e5ff",
    },
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "Dice Roller",
      tagline: "Roll tabletop dice with SFX",
      accent: "#ff2d78",
    },
  ],
  "/bingo-caller": [
    {
      href: "/bingo-card-generator",
      emoji: "🎱",
      title: "Bingo Card Generator",
      tagline: "Print up to 500 unique cards free",
      accent: "#00e5ff",
    },
    {
      href: "/online-scoreboard",
      emoji: "🔢",
      title: "Online Scoreboard",
      tagline: "Fullscreen 2–8 team flip scores",
      accent: "#ffe234",
    },
    {
      href: "/wheel-of-names",
      emoji: "🎡",
      title: "Wheel of Names",
      tagline: "Spin prizes & tie-breaker picks",
      accent: "#ff2d78",
    },
  ],
  "/aesthetic-username-generator": [
    {
      href: "/stylish-name-generator",
      emoji: "✨",
      title: "Stylish Name Generator",
      tagline: "44 copy-paste fancy font styles",
      accent: "#ff6ba8",
    },
    {
      href: "/username-generator",
      emoji: "🎮",
      title: "Username Generator",
      tagline: "Gaming, clean & rare handles",
      accent: "#00e5ff",
    },
    {
      href: "/aesthetic-bio-maker",
      emoji: "🦋",
      title: "Aesthetic Bio Maker",
      tagline: "Soft, coquette & Y2K bio templates",
      accent: "#b14eff",
    },
  ],
  "/surname-generator": [
    {
      href: "/last-name-generator",
      emoji: "📖",
      title: "Last Name Generator",
      tagline: "Global family names with origins",
      accent: "#ffe234",
    },
    {
      href: "/random-name-generator",
      emoji: "🎲",
      title: "Random Name Generator",
      tagline: "Full first & last name combos",
      accent: "#00e5ff",
    },
    {
      href: "/english-name-generator",
      emoji: "🇬🇧",
      title: "English Name Generator",
      tagline: "Classic & modern British names",
      accent: "#34d399",
    },
  ],
  "/italian-name-generator": [
    {
      href: "/french-name-generator",
      emoji: "🇫🇷",
      title: "French Name Generator",
      tagline: "Classic & modern French names",
      accent: "#38bdf8",
    },
    {
      href: "/german-name-generator",
      emoji: "🇩🇪",
      title: "German Name Generator",
      tagline: "Regional names & meanings",
      accent: "#ffe234",
    },
    {
      href: "/surname-generator",
      emoji: "🏛️",
      title: "Surname Generator",
      tagline: "Filter 12 origins & rarity tiers",
      accent: "#34d399",
    },
  ],
  "/vampire-name-generator": [
    {
      href: "/wizard-name-generator",
      emoji: "🪄",
      title: "Wizard Name Generator",
      tagline: "Arcane titles & spellbook names",
      accent: "#b14eff",
    },
    {
      href: "/pirate-name-generator",
      emoji: "🏴‍☠️",
      title: "Pirate Name Generator",
      tagline: "High-seas crew & captain aliases",
      accent: "#ffe234",
    },
    {
      href: "/creepy-text-generator",
      emoji: "🩸",
      title: "Creepy Text Generator",
      tagline: "Zalgo & gothic glitch typography",
      accent: "#ff2d78",
    },
  ],
  "/fantasy-name-generator": [
    {
      href: "/dnd-name-generator",
      emoji: "🐉",
      title: "D&D Name Generator",
      tagline: "Ancestry, class & campaign names",
      accent: "#ffe234",
    },
    {
      href: "/elf-name-generator",
      emoji: "🧝",
      title: "Elf Name Generator",
      tagline: "High, wood & dark elven names",
      accent: "#34d399",
    },
    {
      href: "/wizard-name-generator",
      emoji: "🪄",
      title: "Wizard Name Generator",
      tagline: "Arcane titles & spellbook names",
      accent: "#b14eff",
    },
  ],
  "/dnd-name-generator": [
    {
      href: "/elf-name-generator",
      emoji: "🧝",
      title: "Elf Name Generator",
      tagline: "Elven names with meanings & lore",
      accent: "#34d399",
    },
    {
      href: "/dice-roller",
      emoji: "🎲",
      title: "Dice Roller",
      tagline: "Roll d20 & tabletop dice with SFX",
      accent: "#ffe234",
    },
    {
      href: "/dnd-character-generator",
      emoji: "🛡️",
      title: "D&D Character Builder",
      tagline: "Roll stats, traits & backstory hooks",
      accent: "#ff2d78",
    },
  ],
  "/elf-name-generator": [
    {
      href: "/fantasy-name-generator",
      emoji: "🏰",
      title: "Fantasy Name Generator",
      tagline: "Heroes, mages & mythic surnames",
      accent: "#b14eff",
    },
    {
      href: "/wizard-name-generator",
      emoji: "🪄",
      title: "Wizard Name Generator",
      tagline: "Arcane titles & spellbook names",
      accent: "#00e5ff",
    },
    {
      href: "/dnd-name-generator",
      emoji: "🐉",
      title: "D&D Name Generator",
      tagline: "Tabletop names by ancestry",
      accent: "#ffe234",
    },
  ],
  "/character-name-generator": [
    {
      href: "/oc-name-generator",
      emoji: "✨",
      title: "OC Name Generator",
      tagline: "Original character names & palettes",
      accent: "#ff2d78",
    },
    {
      href: "/random-person-generator",
      emoji: "🧑‍🎨",
      title: "Random Person Generator",
      tagline: "Full identity, bio & traits",
      accent: "#00e5ff",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "🏰",
      title: "Fantasy Name Generator",
      tagline: "Heroes, mages & mythic realms",
      accent: "#ffe234",
    },
  ],
  "/orc-name-generator": [
    {
      href: "/dwarf-name-generator",
      emoji: "⛏️",
      title: "Dwarf Name Generator",
      tagline: "Clan names, holds & forge titles",
      accent: "#f59e0b",
    },
    {
      href: "/dragonborn-name-generator",
      emoji: "🔥",
      title: "Dragonborn Name Generator",
      tagline: "Draconic clans & breath lineages",
      accent: "#f97316",
    },
    {
      href: "/wow-name-generator",
      emoji: "⚔️",
      title: "WoW Name Generator",
      tagline: "12-letter RPG hero names & lore",
      accent: "#84cc16",
    },
  ],
  "/dwarf-name-generator": [
    {
      href: "/orc-name-generator",
      emoji: "🪓",
      title: "Orc Name Generator",
      tagline: "Warband names & iron-clan epithets",
      accent: "#84cc16",
    },
    {
      href: "/elf-name-generator",
      emoji: "🧝",
      title: "Elf Name Generator",
      tagline: "High, wood & dark elven lineages",
      accent: "#34d399",
    },
    {
      href: "/dnd-name-generator",
      emoji: "🐉",
      title: "D&D Name Generator",
      tagline: "Tabletop names by ancestry & class",
      accent: "#ffe234",
    },
  ],
  "/dragonborn-name-generator": [
    {
      href: "/dragon-name-generator",
      emoji: "🐉",
      title: "Dragon Name Generator",
      tagline: "Ancient wyrms & elemental titles",
      accent: "#f97316",
    },
    {
      href: "/dnd-name-generator",
      emoji: "🎲",
      title: "D&D Name Generator",
      tagline: "Campaign-ready fantasy names",
      accent: "#ffe234",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "🏰",
      title: "Fantasy Name Generator",
      tagline: "Heroes, realms & mythic surnames",
      accent: "#b14eff",
    },
  ],
  "/viking-name-generator": [
    {
      href: "/old-norse-translator",
      emoji: "ᚠ",
      title: "Old Norse Translator",
      tagline: "Younger Futhark runes & epithets",
      accent: "#38bdf8",
    },
    {
      href: "/german-name-generator",
      emoji: "🦅",
      title: "German Name Generator",
      tagline: "Classic & modern heritage names",
      accent: "#f59e0b",
    },
    {
      href: "/roman-name-generator",
      emoji: "🏛️",
      title: "Roman Name Generator",
      tagline: "Tria nomina & legionary titles",
      accent: "#e2e8f0",
    },
  ],
  "/gnome-name-generator": [
    {
      href: "/dwarf-name-generator",
      emoji: "⛏️",
      title: "Dwarf Name Generator",
      tagline: "Clan names, holds & forge titles",
      accent: "#f59e0b",
    },
    {
      href: "/elf-name-generator",
      emoji: "🧝",
      title: "Elf Name Generator",
      tagline: "High, wood & dark elven lineages",
      accent: "#34d399",
    },
    {
      href: "/dnd-name-generator",
      emoji: "🎲",
      title: "D&D Name Generator",
      tagline: "Tabletop names by ancestry & class",
      accent: "#ffe234",
    },
  ],
  "/paladin-name-generator": [
    {
      href: "/dnd-name-generator",
      emoji: "🐉",
      title: "D&D Name Generator",
      tagline: "Campaign-ready fantasy names",
      accent: "#ffe234",
    },
    {
      href: "/medieval-name-generator",
      emoji: "⚔️",
      title: "Medieval Name Generator",
      tagline: "Knights, nobles & old-world titles",
      accent: "#38bdf8",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "🏰",
      title: "Fantasy Name Generator",
      tagline: "Heroes, mages & mythic surnames",
      accent: "#b14eff",
    },
  ],
  "/cyberpunk-name-generator": [
    {
      href: "/megacorp-name-generator",
      emoji: "🏙️",
      title: "Megacorp Name Generator",
      tagline: "Sci-fi corporations & tech brands",
      accent: "#00e5ff",
    },
    {
      href: "/aesthetic-username-generator",
      emoji: "✨",
      title: "Aesthetic Usernames",
      tagline: "Clean handles for socials & games",
      accent: "#ff6ba8",
    },
    {
      href: "/username-generator",
      emoji: "🎮",
      title: "Username Generator",
      tagline: "Instant gamertags & online aliases",
      accent: "#ffe234",
    },
  ],
  "/western-baby-name-generator": [
    {
      href: "/english-name-generator",
      emoji: "📖",
      title: "English Name Generator",
      tagline: "Timeless classics & meanings",
      accent: "#34d399",
    },
    {
      href: "/middle-name-generator",
      emoji: "🌿",
      title: "Middle Name Generator",
      tagline: "Balanced pairings & flow checks",
      accent: "#ffe234",
    },
    {
      href: "/last-name-generator",
      emoji: "🪪",
      title: "Last Name Generator",
      tagline: "Surnames by region & vibe",
      accent: "#38bdf8",
    },
  ],
  "/business-name-generator": [
    {
      href: "/megacorp-name-generator",
      emoji: "🏢",
      title: "Megacorp Name Generator",
      tagline: "Sci-fi corporations, tickers & slogans",
      accent: "#00e5ff",
    },
    {
      href: "/podcast-name-generator",
      emoji: "🎙️",
      title: "Podcast Name Generator",
      tagline: "Catchy show titles & taglines",
      accent: "#ffe234",
    },
    {
      href: "/team-name-generator",
      emoji: "🏆",
      title: "Team Name Generator",
      tagline: "Clubs, trivia crews & squads",
      accent: "#34d399",
    },
  ],
  "/megacorp-name-generator": [
    {
      href: "/cyberpunk-name-generator",
      emoji: "⚡",
      title: "Cyberpunk Name Generator",
      tagline: "Netrunner handles & street aliases",
      accent: "#00e5ff",
    },
    {
      href: "/business-name-generator",
      emoji: "💼",
      title: "Business Name Generator",
      tagline: "Clean startup & brand names",
      accent: "#34d399",
    },
    {
      href: "/planet-name-generator",
      emoji: "🪐",
      title: "Planet Name Generator",
      tagline: "Sci-fi worlds & star systems",
      accent: "#b14eff",
    },
  ],
  "/covey-name-generator": [
    {
      href: "/hunger-games-name-generator",
      emoji: "🔥",
      title: "Hunger Games Names",
      tagline: "District tributes & Capitol styles",
      accent: "#f97316",
    },
    {
      href: "/warrior-cat-name-generator",
      emoji: "🐾",
      title: "Warrior Cat Names",
      tagline: "Clan prefixes, ranks & ceremonies",
      accent: "#34d399",
    },
    {
      href: "/fantasy-name-generator",
      emoji: "🏰",
      title: "Fantasy Name Generator",
      tagline: "Heroes, mages & mythic surnames",
      accent: "#b14eff",
    },
  ],
  "/random-character-generator": [
    {
      href: "/character-name-generator",
      emoji: "✍️",
      title: "Character Name Generator",
      tagline: "Fresh names for novels & scripts",
      accent: "#00e5ff",
    },
    {
      href: "/oc-name-generator",
      emoji: "🎨",
      title: "OC Name Generator",
      tagline: "Original character sheets & vibes",
      accent: "#ff6ba8",
    },
    {
      href: "/superhero-character-builder",
      emoji: "🦸",
      title: "Superhero Builder",
      tagline: "Powers, crests & hero dossiers",
      accent: "#ffe234",
    },
  ],
  "/topics/two-truths-and-a-lie-ideas": [
    {
      href: "/two-truths-and-a-lie",
      emoji: "🎭",
      title: "Two Truths Theme Picker",
      tagline: "30 themed categories & card prompts",
      accent: "#00e5ff",
    },
    {
      href: "/paranoia-questions",
      emoji: "🤫",
      title: "Paranoia Questions",
      tagline: "Whisper prompts + 3D coin flip reveal",
      accent: "#ff2d78",
    },
    {
      href: "/most-likely-to",
      emoji: "👉",
      title: "Most Likely To",
      tagline: "Point-and-vote party superlatives",
      accent: "#ffe234",
    },
  ],
  "/country-name-generator": [
    {
      href: "/random-country-generator",
      emoji: "🌍",
      title: "Real Country Picker",
      tagline: "Spin 195 real nations, flags & capitals",
      accent: "#00e5ff",
    },
    {
      href: "/fantasy-world-generator",
      emoji: "🗺️",
      title: "Fantasy World Builder",
      tagline: "Realms, climates & lore hooks",
      accent: "#b14eff",
    },
    {
      href: "/city-name-generator",
      emoji: "🏰",
      title: "City Name Generator",
      tagline: "Fantasy, sci-fi & real town names",
      accent: "#ffe234",
    },
  ],
  "/random-date-generator": [
    {
      href: "/date-calculator",
      emoji: "🧮",
      title: "Date Calculator",
      tagline: "Days between dates & countdowns",
      accent: "#00e5ff",
    },
    {
      href: "/date-ideas-generator",
      emoji: "✨",
      title: "Date Ideas Generator",
      tagline: "Fun date-night picks by vibe",
      accent: "#ff2d78",
    },
    {
      href: "/random-number-generator",
      emoji: "🔢",
      title: "Random Number Picker",
      tagline: "Custom range draws with no repeats",
      accent: "#ffe234",
    },
  ],
  "/paranoia-questions": [
    {
      href: "/most-likely-to",
      emoji: "👉",
      title: "Most Likely To",
      tagline: "Loudest cousin of Paranoia game",
      accent: "#ffe234",
    },
    {
      href: "/hot-seat-questions",
      emoji: "🔥",
      title: "Hot Seat Questions",
      tagline: "Fast rapid-fire party spotlight",
      accent: "#ff2d78",
    },
    {
      href: "/truth-or-dare",
      emoji: "🎲",
      title: "Truth or Dare",
      tagline: "Clean group truths & dares",
      accent: "#00e5ff",
    },
  ],
  "/icebreaker": [
    {
      href: "/question-of-the-day",
      emoji: "☀️",
      title: "Question of the Day",
      tagline: "Daily team poll & instant streak",
      accent: "#ffe234",
    },
    {
      href: "/this-or-that",
      emoji: "⚖️",
      title: "This or That",
      tagline: "182 rapid-fire group picks",
      accent: "#00e5ff",
    },
    {
      href: "/charades",
      emoji: "🎭",
      title: "Charades Generator",
      tagline: "621 party words + countdown timer",
      accent: "#ff2d78",
    },
  ],
  "/jeopardy-game-maker": [
    {
      href: "/trivia-questions",
      emoji: "🧠",
      title: "Trivia Questions",
      tagline: "250+ ready Q&As across 6 categories",
      accent: "#00e5ff",
    },
    {
      href: "/online-scoreboard",
      emoji: "🔢",
      title: "Online Scoreboard",
      tagline: "Fullscreen 2–8 team flip scores & buzzer",
      accent: "#ffe234",
    },
    {
      href: "/countdown-timer",
      emoji: "⏱️",
      title: "Countdown Timer",
      tagline: "Fullscreen classroom timer & buzzer",
      accent: "#ff2d78",
    },
  ],
};
