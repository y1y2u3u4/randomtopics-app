export type NicknameStyle =
  | "Cute"
  | "Funny"
  | "Gaming"
  | "Cool"
  | "Best Friend";

export interface NicknameEntry {
  id: string;
  nickname: string;
  style: NicknameStyle;
  vibe: string;
  note: string;
  personalized?: boolean;
}

export const NICKNAME_STYLES: readonly NicknameStyle[] = [
  "Cute",
  "Funny",
  "Gaming",
  "Cool",
  "Best Friend",
] as const;

export const CURATED_NICKNAMES: readonly NicknameEntry[] = [
  // ── CUTE (30) ──────────────────────────────────────────────────────────────
  { id: "cute-mochi-bean", nickname: "Mochi Bean", style: "Cute", vibe: "Sweet & Soft", note: "Cozy, round, and instantly affectionate." },
  { id: "cute-honey-sprout", nickname: "Honey Sprout", style: "Cute", vibe: "Warm & Sunny", note: "Playful pet name with gentle cottagecore energy." },
  { id: "cute-peach-puff", nickname: "Peach Puff", style: "Cute", vibe: "Pastel Sweet", note: "Light, bubbly, and great for close chats." },
  { id: "cute-buttercup-pop", nickname: "Buttercup", style: "Cute", vibe: "Classic Sweet", note: "Bright, cheerful, and timeless." },
  { id: "cute-star-muffin", nickname: "Star Muffin", style: "Cute", vibe: "Dreamy Cozy", note: "Sweet bedtime-text energy." },
  { id: "cute-boba-bear", nickname: "Boba Bear", style: "Cute", vibe: "Kawaii Cozy", note: "Ideal for bubble-tea fans and plushie lovers." },
  { id: "cute-clover-bug", nickname: "Clover Bug", style: "Cute", vibe: "Lucky & Cute", note: "Tiny, upbeat, and full of good luck." },
  { id: "cute-sugar-cloud", nickname: "Sugar Cloud", style: "Cute", vibe: "Fluffy Soft", note: "Airy nickname for someone always smiling." },
  { id: "cute-sunbeam-pip", nickname: "Sunbeam", style: "Cute", vibe: "Radiant", note: "For the person who brightens every room." },
  { id: "cute-berry-blossom", nickname: "Berry Blossom", style: "Cute", vibe: "Springtime", note: "Fresh, sweet, and lively." },
  { id: "cute-waffle-cub", nickname: "Waffle Cub", style: "Cute", vibe: "Breakfast Cozy", note: "Warm weekend-morning comfort vibes." },
  { id: "cute-dandelion-puff", nickname: "Dandelion", style: "Cute", vibe: "Whimsical", note: "Lighthearted and charmingly dreamy." },
  { id: "cute-marshmallow-pip", nickname: "Marshy", style: "Cute", vibe: "Short & Soft", note: "Easy to say and super sweet." },
  { id: "cute-puddle-duck", nickname: "Puddle Duck", style: "Cute", vibe: "Playful", note: "Adorable for rainy-day adventurers." },
  { id: "cute-cinnamon-roll", nickname: "Cinnamon Roll", style: "Cute", vibe: "Wholesome", note: "Reserved for the purest soul in the group." },
  { id: "cute-noodle-bun", nickname: "Noodle Bun", style: "Cute", vibe: "Silly Sweet", note: "Cute with just a dash of goofy charm." },
  { id: "cute-daisy-bell", nickname: "Daisy Bell", style: "Cute", vibe: "Vintage Sweet", note: "Cheerful, melodic, and warm." },
  { id: "cute-snuggle-bug", nickname: "Snuggle Bug", style: "Cute", vibe: "Affectionate", note: "Classic cozy nickname for loved ones." },
  { id: "cute-pebble-pip", nickname: "Pebble", style: "Cute", vibe: "Minimal Cute", note: "Tiny, grounded, and endearing." },
  { id: "cute-cherry-spark", nickname: "Cherry Pop", style: "Cute", vibe: "Bubbly", note: "Bright energy and big laughs." },
  { id: "cute-luna-bun", nickname: "Luna Bun", style: "Cute", vibe: "Celestial Cute", note: "Soft night-owl charm." },
  { id: "cute-honeydew", nickname: "Honeydew", style: "Cute", vibe: "Sweet Fresh", note: "Crisp, gentle, and memorable." },
  { id: "cute-button-nose", nickname: "Button", style: "Cute", vibe: "Short & Sweet", note: "One crisp word that feels instantly warm." },
  { id: "cute-maple-drop", nickname: "Maple Drop", style: "Cute", vibe: "Autumn Cozy", note: "Sweater-weather warmth in two words." },
  { id: "cute-twinkle-toes", nickname: "Twinkle", style: "Cute", vibe: "Sparkly", note: "Playful name for someone light on their feet." },
  { id: "cute-cupcake-sprinkles", nickname: "Sprinkles", style: "Cute", vibe: "Festive Sweet", note: "Fun, colorful, and upbeat." },
  { id: "cute-acorn-pip", nickname: "Acorn", style: "Cute", vibe: "Woodland", note: "Small, sturdy, and full of potential." },
  { id: "cute-velvet-paw", nickname: "Velvet Paw", style: "Cute", vibe: "Gentle", note: "Soft and calming, great for cat lovers." },
  { id: "cute-pixie-plum", nickname: "Pixie Plum", style: "Cute", vibe: "Storybook", note: "Sprightly nickname with fairy-tale flair." },
  { id: "cute-butter-bean", nickname: "Butter Bean", style: "Cute", vibe: "Southern Cozy", note: "Heartwarming and impossible to say without smiling." },

  // ── FUNNY (30) ─────────────────────────────────────────────────────────────
  { id: "funny-captain-chaos", nickname: "Captain Chaos", style: "Funny", vibe: "Main Character", note: "For the friend whose simple plans turn into epics." },
  { id: "funny-noodle-boss", nickname: "Sir Noodles", style: "Funny", vibe: "Goofy Royal", note: "Ridiculously regal for zero reason." },
  { id: "funny-snack-bandit", nickname: "Snack Bandit", style: "Funny", vibe: "Foodie", note: "Always mysteriously holding the last fry." },
  { id: "funny-wifi-wizard", nickname: "Wi-Fi Wizard", style: "Funny", vibe: "Tech Meme", note: "Fixes the router by rebooting it once." },
  { id: "funny-ceo-of-naps", nickname: "CEO of Naps", style: "Funny", vibe: "Sleepy Legend", note: "Executive-level commitment to horizontal rest." },
  { id: "funny-disco-potato", nickname: "Disco Potato", style: "Funny", vibe: "Absurd Fun", note: "Half couch spud, half dance-floor icon." },
  { id: "funny-toast-bandit", nickname: "Count Cruncula", style: "Funny", vibe: "Punny", note: "Audible snacking on every voice call." },
  { id: "funny-drama-llama", nickname: "Drama Llama", style: "Funny", vibe: "Rhyme Classic", note: "Brings theatrical commentary to mild Tuesdays." },
  { id: "funny-giggle-goblin", nickname: "Giggle Goblin", style: "Funny", vibe: "Chaotic Joy", note: "Cannot keep a straight face for five seconds." },
  { id: "funny-professor-oops", nickname: "Professor Oops", style: "Funny", vibe: "Clumsy Charm", note: "Somehow drops keys and saves the day simultaneously." },
  { id: "funny-taco-senator", nickname: "Taco Senator", style: "Funny", vibe: "Food Politics", note: "Always lobbying the group chat for Mexican food." },
  { id: "funny-turbo-sloth", nickname: "Turbo Sloth", style: "Funny", vibe: "Oxymoron", note: "Moves slowly until dessert is announced." },
  { id: "funny-soggy-crouton", nickname: "Crispy Crouton", style: "Funny", vibe: "Random Wit", note: "Unexpectedly memorable in every group chat." },
  { id: "funny-baron-von-snacks", nickname: "Baron Von Snacks", style: "Funny", vibe: "Pantry Royalty", note: "Never arrives to a hangout empty-handed." },
  { id: "funny-caffeine-gremlin", nickname: "Espresso Gremlin", style: "Funny", vibe: "Coffee Powered", note: "Runs entirely on iced lattes and vibes." },
  { id: "funny-plot-twist", nickname: "Plot Twist", style: "Funny", vibe: "Unpredictable", note: "Shows up late with the wildest story." },
  { id: "funny-goose-commander", nickname: "Honk Commander", style: "Funny", vibe: "Meme Energy", note: "Peace was never an option on game night." },
  { id: "funny-nacho-libre", nickname: "Nacho Average", style: "Funny", vibe: "Dad Joke", note: "Cheesy pun energy at full power." },
  { id: "funny-grand-snoozer", nickname: "Snooze Button", style: "Funny", vibe: "Morning Struggles", note: "Sets seven alarms and negotiates with all of them." },
  { id: "funny-spaghetti-yeti", nickname: "Spaghetti Yeti", style: "Funny", vibe: "Silly Rhyme", note: "Fun to yell across a crowded parking lot." },
  { id: "funny-chuckle-captain", nickname: "Chuckle Knight", style: "Funny", vibe: "Lighthearted", note: "Defends the group's morale with terrible puns." },
  { id: "funny-waffle-ninja", nickname: "Waffle Ninja", style: "Funny", vibe: "Brunch Stealth", note: "Quietly secures the best table before anyone wakes up." },
  { id: "funny-pickle-wizard", nickname: "Pickle Wizard", style: "Funny", vibe: "Quirky", note: "Weirdly elite energy with zero explanation needed." },
  { id: "funny-couch-olympian", nickname: "Couch Olympian", style: "Funny", vibe: "Chill Humor", note: "Gold medalist in marathon streaming sessions." },
  { id: "funny-banter-boss", nickname: "Chief Banter", style: "Funny", vibe: "Quick Wit", note: "Always lands the punchline first." },
  { id: "funny-nugget-knight", nickname: "Sir Nuggets", style: "Funny", vibe: "Drive-Thru Hero", note: "Knows every dipping sauce tier by heart." },
  { id: "funny-burrito-bandit", nickname: "Burrito Blanket", style: "Funny", vibe: "Cozy Funny", note: "Permanently wrapped in a hoodie and fleece." },
  { id: "funny-glitter-raccoon", nickname: "Glitter Raccoon", style: "Funny", vibe: "Chaotic Cute", note: "Finds shiny treasures at 2 a.m." },
  { id: "funny-meme-librarian", nickname: "Meme Librarian", style: "Funny", vibe: "Group Chat Pro", note: "Has the exact reaction GIF ready in under two seconds." },
  { id: "funny-soup-duke", nickname: "Duke of Soup", style: "Funny", vibe: "Deadpan Funny", note: "Unreasonably dignified name for casual hangouts." },

  // ── GAMING (30) ────────────────────────────────────────────────────────────
  { id: "gaming-shadow-clutch", nickname: "ShadowClutch", style: "Gaming", vibe: "FPS / Ranked", note: "Sharp, readable on any scoreboard or kill feed." },
  { id: "gaming-pixel-viper", nickname: "PixelViper", style: "Gaming", vibe: "Retro / Esports", note: "Fast, punchy, and easy to call out on voice chat." },
  { id: "gaming-crit-phantom", nickname: "CritPhantom", style: "Gaming", vibe: "RPG / MOBA", note: "High-damage stealth energy for carries and rogues." },
  { id: "gaming-nova-striker", nickname: "NovaStriker", style: "Gaming", vibe: "Sci-Fi Arena", note: "Clean two-word tag that fits every console limit." },
  { id: "gaming-zero-latency", nickname: "ZeroPing", style: "Gaming", vibe: "Competitive", note: "Short, crisp, and confident in lobbies." },
  { id: "gaming-frost-kestrel", nickname: "FrostKestrel", style: "Gaming", vibe: "Tactical", note: "Cool-headed precision under final-circle pressure." },
  { id: "gaming-blitz-fox", nickname: "BlitzFox", style: "Gaming", vibe: "Fast & Clever", note: "Eight characters—works great on Xbox, Steam & Discord." },
  { id: "gaming-iron-rook", nickname: "IronRook", style: "Gaming", vibe: "Strategy / Tank", note: "Solid anchor energy for frontline mains." },
  { id: "gaming-neon-ronin", nickname: "NeonRonin", style: "Gaming", vibe: "Cyberpunk", note: "Sleek solo-queue warrior handle." },
  { id: "gaming-ghost-reload", nickname: "GhostReload", style: "Gaming", vibe: "Shooter", note: "Smooth tactical rhythm on Discord and Twitch." },
  { id: "gaming-cobalt-sniper", nickname: "CobaltSight", style: "Gaming", vibe: "Marksman", note: "Clean, calm long-range specialist tag." },
  { id: "gaming-pulse-raider", nickname: "PulseRaider", style: "Gaming", vibe: "Co-Op / Raid", note: "High-tempo tag for raid leaders and squad captains." },
  { id: "gaming-cyber-lynx", nickname: "CyberLynx", style: "Gaming", vibe: "Agile Stealth", note: "Short, memorable, and easy to pronounce." },
  { id: "gaming-ember-drift", nickname: "EmberDrift", style: "Gaming", vibe: "Racing / Action", note: "Sleek tag for drift sims and fast movers." },
  { id: "gaming-vortex-ace", nickname: "VortexAce", style: "Gaming", vibe: "All-Rounder", note: "Classic competitive cadence with bold flair." },
  { id: "gaming-glitch-knight", nickname: "GlitchKnight", style: "Gaming", vibe: "Indie / Tech", note: "Playful blend of retro fantasy and neon bugs." },
  { id: "gaming-lunar-warden", nickname: "LunarWarden", style: "Gaming", vibe: "MMO / Support", note: "Calm guardian presence for late-night queues." },
  { id: "gaming-volt-falcon", nickname: "VoltFalcon", style: "Gaming", vibe: "High-Speed", note: "Snappy callout for aggressive flankers." },
  { id: "gaming-obsidian-hex", nickname: "ObsidianHex", style: "Gaming", vibe: "Dark Fantasy", note: "Mysterious mage or warlock handle." },
  { id: "gaming-turbo-quest", nickname: "SpeedQuest", style: "Gaming", vibe: "Speedrunner", note: "Built for split timers and PB chasers." },
  { id: "gaming-drift-specter", nickname: "DriftSpecter", style: "Gaming", vibe: "Stealth / Sim", note: "Ghostly smooth across leaderboards." },
  { id: "gaming-apex-drifter", nickname: "ApexDrifter", style: "Gaming", vibe: "Battle Royale", note: "Confident handle for solo or trio drops." },
  { id: "gaming-chrono-blade", nickname: "ChronoBlade", style: "Gaming", vibe: "Action RPG", note: "Timeless gamer aesthetic with crisp syllables." },
  { id: "gaming-static-wolf", nickname: "StaticWolf", style: "Gaming", vibe: "Pack Leader", note: "Sharp, bold, and instantly recognizable." },
  { id: "gaming-prism-shot", nickname: "PrismShot", style: "Gaming", vibe: "Arcade / FPS", note: "Bright, modern, and clean for streams." },
  { id: "gaming-rogue-beacon", nickname: "RogueBeacon", style: "Gaming", vibe: "Survival", note: "Stands out in survival and extraction squads." },
  { id: "gaming-echo-valor", nickname: "EchoValor", style: "Gaming", vibe: "Team Captain", note: "Balanced, friendly, and heroic." },
  { id: "gaming-krypton-dash", nickname: "KryptonDash", style: "Gaming", vibe: "Platformer", note: "Energetic momentum for fast-paced games." },
  { id: "gaming-crimson-byte", nickname: "CrimsonByte", style: "Gaming", vibe: "Hacker / FPS", note: "Crisp tech edge without messy numbers." },
  { id: "gaming-astra-saber", nickname: "AstraSaber", style: "Gaming", vibe: "Sci-Fi Duelist", note: "Starlit competitive handle for arena fighters." },

  // ── COOL (30) ──────────────────────────────────────────────────────────────
  { id: "cool-ace-meridian", nickname: "Ace", style: "Cool", vibe: "Effortless Classic", note: "One sharp syllable that always sounds confident." },
  { id: "cool-velvet-echo", nickname: "Velvet Echo", style: "Cool", vibe: "Smooth & Artsy", note: "Laid-back late-night vinyl energy." },
  { id: "cool-maverick", nickname: "Maverick", style: "Cool", vibe: "Independent", note: "Bold trailblazer nickname with timeless punch." },
  { id: "cool-cobalt", nickname: "Cobalt", style: "Cool", vibe: "Sleek Modern", note: "Crisp metallic ring that feels effortlessly sharp." },
  { id: "cool-midnight-jazz", nickname: "Midnight", style: "Cool", vibe: "Mysterious", note: "Calm, composed, and quietly magnetic." },
  { id: "cool-nova-drift", nickname: "Nova", style: "Cool", vibe: "Bright & Minimal", note: "Short cosmic cool that fits any personality." },
  { id: "cool-onyx", nickname: "Onyx", style: "Cool", vibe: "Minimal Edge", note: "Polished, sleek, and understated." },
  { id: "cool-zephyr", nickname: "Zephyr", style: "Cool", vibe: "Breezy Smooth", note: "Effortless motion and relaxed confidence." },
  { id: "cool-silver-fox", nickname: "Silverline", style: "Cool", vibe: "Urban Sleek", note: "Clean architectural vibe." },
  { id: "cool-solstice", nickname: "Solstice", style: "Cool", vibe: "Atmospheric", note: "Memorable, poetic, and grounded." },
  { id: "cool-driftwood", nickname: "Drift", style: "Cool", vibe: "Chill Minimal", note: "Unbothered coast-highway calm." },
  { id: "cool-jetstream", nickname: "Jet", style: "Cool", vibe: "Fast & Clean", note: "Three letters of pure momentum." },
  { id: "cool-vesper", nickname: "Vesper", style: "Cool", vibe: "Evening Noir", note: "Sophisticated twilight energy." },
  { id: "cool-indigo-pulse", nickname: "Indigo", style: "Cool", vibe: "Creative Cool", note: "Artistic, vivid, and instantly memorable." },
  { id: "cool-kinetic", nickname: "Kino", style: "Cool", vibe: "Indie Film", note: "Short, stylish, and cosmopolitan." },
  { id: "cool-slate", nickname: "Slate", style: "Cool", vibe: "Grounded", note: "Clean, steady, and effortlessly composed." },
  { id: "cool-halo-spark", nickname: "Halo", style: "Cool", vibe: "Luminous", note: "Modern, striking, and easy to remember." },
  { id: "cool-cinder-gold", nickname: "Cinder", style: "Cool", vibe: "Smoldering", note: "Quietly intense with warm glow." },
  { id: "cool-mercury-flow", nickname: "Mercury", style: "Cool", vibe: "Quick Silver", note: "Fluid, sharp, and always moving." },
  { id: "cool-zenith", nickname: "Zenith", style: "Cool", vibe: "Peak Energy", note: "High-altitude ambition in two syllables." },
  { id: "cool-sable", nickname: "Sable", style: "Cool", vibe: "Refined", note: "Dark, smooth, and timelessly stylish." },
  { id: "cool-atlas", nickname: "Atlas", style: "Cool", vibe: "Worldly", note: "Strong traveler energy with classic weight." },
  { id: "cool-echo", nickname: "Echo", style: "Cool", vibe: "Minimalist", note: "Clean, resonant, and universally cool." },
  { id: "cool-kestrel", nickname: "Kestrel", style: "Cool", vibe: "Sharp Focus", note: "Swift, observant, and rare." },
  { id: "cool-phoenix", nickname: "Phoenix", style: "Cool", vibe: "Resilient", note: "Iconic comeback energy." },
  { id: "cool-quartz", nickname: "Quartz", style: "Cool", vibe: "Clear Edge", note: "Bright, modern, and crystalline." },
  { id: "cool-valkyrie", nickname: "Valkyrie", style: "Cool", vibe: "Bold Legend", note: "Commanding mythic presence." },
  { id: "cool-rio", nickname: "Rio", style: "Cool", vibe: "Sunlit Smooth", note: "Warm, rhythmic, and breezy." },
  { id: "cool-orion", nickname: "Orion", style: "Cool", vibe: "Stargazer", note: "Classic constellation cool." },
  { id: "cool-northstar", nickname: "North", style: "Cool", vibe: "Steady Guide", note: "Minimalist, directional, and memorable." },

  // ── BEST FRIEND (30) ───────────────────────────────────────────────────────
  { id: "bff-ride-or-die", nickname: "Ride-or-Die", style: "Best Friend", vibe: "Day-One Loyalty", note: "For the friend who shows up no matter the hour." },
  { id: "bff-partner-in-crime", nickname: "Partner in Crime", style: "Best Friend", vibe: "Classic Duo", note: "Always down for a spontaneous midnight drive." },
  { id: "bff-chief-hype", nickname: "Chief Hype", style: "Best Friend", vibe: "Biggest Fan", note: "Claps the loudest for every win, big or small." },
  { id: "bff-sunshine-twin", nickname: "Soul Twin", style: "Best Friend", vibe: "Same Braincell", note: "Finishes your sentences before you start them." },
  { id: "bff-coffee-copilot", nickname: "Coffee Copilot", style: "Best Friend", vibe: "Everyday Ritual", note: "Knows your exact cafe order by heart." },
  { id: "bff-safe-harbor", nickname: "Anchor", style: "Best Friend", vibe: "Steady Support", note: "Keeps you grounded when life gets loud." },
  { id: "bff-bestie-boss", nickname: "Bestie Boss", style: "Best Friend", vibe: "Upbeat Duo", note: "Equal parts cheerleader and honest advisor." },
  { id: "bff-roadtrip-dj", nickname: "Roadtrip DJ", style: "Best Friend", vibe: "Playlist Pro", note: "Always has the exact right song queued up." },
  { id: "bff-secret-keeper", nickname: "Vault Keeper", style: "Best Friend", vibe: "Trusted", note: "Every story is safe with them forever." },
  { id: "bff-late-night-owl", nickname: "2AM Bestie", style: "Best Friend", vibe: "Deep Talks", note: "Always awake for the most honest conversations." },
  { id: "bff-golden-buddy", nickname: "Golden Buddy", style: "Best Friend", vibe: "Pure Warmth", note: "Radiates dependable golden-retriever loyalty." },
  { id: "bff-wingmate", nickname: "Wingmate", style: "Best Friend", vibe: "Co-Pilot", note: "Has your back at every party and milestone." },
  { id: "bff-laughter-spark", nickname: "Spark Plug", style: "Best Friend", vibe: "High Energy", note: "Turns boring errands into unforgettable memories." },
  { id: "bff-day-one", nickname: "Day One", style: "Best Friend", vibe: "OG Friend", note: "Been there since the earliest chapters." },
  { id: "bff-cozy-crew", nickname: "Tea Twin", style: "Best Friend", vibe: "Catch-Up Queen/King", note: "Always ready for a two-hour recap session." },
  { id: "bff-compass", nickname: "North Star", style: "Best Friend", vibe: "Wise Friend", note: "Gives the clearest advice when you need it most." },
  { id: "bff-joy-captain", nickname: "Captain Joy", style: "Best Friend", vibe: "Optimist", note: "Makes every hangout feel like a holiday." },
  { id: "bff-snack-twin", nickname: "Snack Twin", style: "Best Friend", vibe: "Foodie Bestie", note: "Splits appetizers without a single debate." },
  { id: "bff-vibe-check", nickname: "Vibe Twin", style: "Best Friend", vibe: "In Sync", note: "One look across the room says everything." },
  { id: "bff-lucky-charm", nickname: "Lucky Charm", style: "Best Friend", vibe: "Good Fortune", note: "Everything goes better when they tag along." },
  { id: "bff-homie-prime", nickname: "Homie Prime", style: "Best Friend", vibe: "Top Tier", note: "Number one on speed dial, no contest." },
  { id: "bff-heart-buddy", nickname: "Heartmate", style: "Best Friend", vibe: "Deep Bond", note: "Chosen family in one heartfelt word." },
  { id: "bff-brunch-pal", nickname: "Brunch Buddy", style: "Best Friend", vibe: "Weekend Crew", note: "Never says no to pancakes and iced coffee." },
  { id: "bff-chaos-twin", nickname: "Chaos Twin", style: "Best Friend", vibe: "Fun Trouble", note: "Two good ideas away from a legendary story." },
  { id: "bff-hype-captain", nickname: "Hype Captain", style: "Best Friend", vibe: "Encourager", note: "Turns nervous moments into confident entrances." },
  { id: "bff-forever-pal", nickname: "Forever Pal", style: "Best Friend", vibe: "Timeless", note: "Distance and busy seasons never change a thing." },
  { id: "bff-sidekick-star", nickname: "Star Sidekick", style: "Best Friend", vibe: "Dynamic Duo", note: "Every hero needs a legendary co-star." },
  { id: "bff-memory-maker", nickname: "Memory Maker", style: "Best Friend", vibe: "Adventurer", note: "Takes the candid photos you treasure for years." },
  { id: "bff-chill-mate", nickname: "Chill Mate", style: "Best Friend", vibe: "Zero Pressure", note: "Even sitting in silence together feels great." },
  { id: "bff-sunshine-pal", nickname: "Pocket Sunshine", style: "Best Friend", vibe: "Warm & Bright", note: "Instant mood boost in a single text." },
];

export function sanitizeBaseName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9\s'-]/g, "").trim().slice(0, 24);
  if (!cleaned) return "";
  const firstToken = cleaned.split(/\s+/)[0] ?? "";
  if (!firstToken) return "";
  return firstToken.charAt(0).toUpperCase() + firstToken.slice(1);
}

function deriveShortStem(name: string): string {
  if (name.length <= 4) return name;
  const cut = name.slice(0, 4);
  return cut.replace(/[^a-zA-Z]/g, "") || name.slice(0, 3);
}

function makeCuteEnding(name: string): string {
  const stem = deriveShortStem(name);
  if (/[aeiouy]$/i.test(stem)) return `${stem}bug`;
  return `${stem}ie`;
}

export function generatePersonalizedNicknames(
  rawName: string,
  style: NicknameStyle | "all",
): NicknameEntry[] {
  const name = sanitizeBaseName(rawName);
  if (!name) return [];

  const stem = deriveShortStem(name);
  const cuteDim = makeCuteEnding(name);
  const initial = name.charAt(0).toUpperCase();
  const compact = name.replace(/[^a-zA-Z0-9]/g, "");

  const byStyle: Record<NicknameStyle, { nickname: string; vibe: string; note: string }[]> = {
    Cute: [
      { nickname: `${cuteDim} Pie`, vibe: "Sweet Classic", note: `Affectionate diminutive spun directly from ${name}.` },
      { nickname: `Mochi ${name}`, vibe: "Kawaii Soft", note: `Cozy, sweet pairing built around ${name}.` },
      { nickname: `${name} Bean`, vibe: "Tiny & Cute", note: `Warm everyday pet name for ${name}.` },
      { nickname: `Honey ${stem}`, vibe: "Sunny Warm", note: `Gentle shortened blend with golden warmth.` },
      { nickname: `${name} Puff`, vibe: "Pastel Cozy", note: `Playful and bubbly for close texts.` },
      { nickname: `Little ${initial}-Bug`, vibe: "Initial Cute", note: `Adorable initial-based nickname for ${name}.` },
      { nickname: `${stem}kins`, vibe: "Endearing", note: `Classic cozy suffix tailored to ${name}.` },
      { nickname: `Peach ${name}`, vibe: "Sweet & Bright", note: `Lighthearted cottagecore twist on ${name}.` },
      { nickname: `${name} Blossom`, vibe: "Springtime", note: `Soft floral vibe crafted for ${name}.` },
      { nickname: `Sunny ${stem}`, vibe: "Cheerful", note: `Bright nickname for someone who lights up the room.` },
    ],
    Funny: [
      { nickname: `Captain ${name}`, vibe: "Dramatic Fun", note: `Officially puts ${name} in charge of every bad idea.` },
      { nickname: `${name}-o-Saurus`, vibe: "Playful Dino", note: `Stomps into the group chat with big laughs.` },
      { nickname: `Sir ${name} of Snacks`, vibe: "Pantry Royalty", note: `Regal title for ${name}'s snack radar.` },
      { nickname: `Professor ${stem}`, vibe: "Goofy Smart", note: `For ${name}'s unrequested fun facts.` },
      { nickname: `${name} the Menace`, vibe: "Chaotic Joy", note: `Playful tease for the liveliest person in the room.` },
      { nickname: `Lil' ${initial}-Noodle`, vibe: "Silly Cute", note: `Absurd initial remix that sticks instantly.` },
      { nickname: `CEO of ${name}ing`, vibe: "Meme Format", note: `Turns ${name}'s signature habit into a job title.` },
      { nickname: `Turbo ${name}`, vibe: "High Energy", note: `Great for ${name} when caffeine hits.` },
      { nickname: `Count ${stem}ula`, vibe: "Punny Classic", note: `Silly late-night pun built from ${name}.` },
      { nickname: `${name} Supreme`, vibe: "Menu Joke", note: `Extra toppings, maximum personality.` },
    ],
    Gaming: [
      { nickname: `Shadow${compact}`, vibe: "FPS / Stealth", note: `Clean gamertag combining stealth flair with ${name}.` },
      { nickname: `${compact}Clutch`, vibe: "Competitive", note: `Built for last-second wins on voice chat.` },
      { nickname: `Pixel${compact}`, vibe: "Retro / Indie", note: `Crisp handle ready for Steam, Twitch & Discord.` },
      { nickname: `${compact}Viper`, vibe: "Fast Arena", note: `Sharp, snappy scoreboard tag for ${name}.` },
      { nickname: `Neon${compact}`, vibe: "Cyberpunk", note: `Glowing modern handle tailored to ${name}.` },
      { nickname: `Zero${compact}`, vibe: "Esports Clean", note: `Short, confident, and zero clutter.` },
      { nickname: `${stem}Blitz`, vibe: "High Tempo", note: `Ultra-short callout built from ${name}'s stem.` },
      { nickname: `Crit${compact}`, vibe: "RPG / MOBA", note: `High-damage carry tag personalized for ${name}.` },
      { nickname: `Frost${compact}`, vibe: "Tactical Cool", note: `Calm under pressure in ranked matches.` },
      { nickname: `${compact}Nova`, vibe: "Sci-Fi Squad", note: `Bright, memorable tag across any console.` },
    ],
    Cool: [
      { nickname: `Ace ${name}`, vibe: "Effortless", note: `Sharp, confident edge paired with ${name}.` },
      { nickname: `${initial}-Prime`, vibe: "Sleek Initial", note: `Minimalist signature tag from ${name}'s initial.` },
      { nickname: `${name} Noir`, vibe: "Smooth Classic", note: `Polished late-night coolness.` },
      { nickname: `Cobalt ${stem}`, vibe: "Modern Edge", note: `Crisp metallic tone built around ${stem}.` },
      { nickname: `${name} Drift`, vibe: "Laid-Back", note: "Smooth coast-road confidence." },
      { nickname: `Vesper ${name}`, vibe: "Twilight Chic", note: `Refined, atmospheric pairing for ${name}.` },
      { nickname: `${stem}X`, vibe: "Minimalist", note: `Ultra-short modern alias from ${name}.` },
      { nickname: `Maverick ${name}`, vibe: "Independent", note: `Bold trailblazer ring with timeless swagger.` },
      { nickname: `${name} Echo`, vibe: "Indie Cool", note: `Clean rhythmic cadence that stands out.` },
      { nickname: `Jet ${stem}`, vibe: "Fast & Sleek", note: `Punchy two-syllable cool.` },
    ],
    "Best Friend": [
      { nickname: `Bestie ${name}`, vibe: "Classic BFF", note: `Warm, instant top-tier friend title.` },
      { nickname: `${name} the Legend`, vibe: "Hype Squad", note: `Because ${name} always comes through.` },
      { nickname: `Day-One ${stem}`, vibe: "OG Loyalty", note: `Honors the friend who has been there since the start.` },
      { nickname: `Twin ${name}`, vibe: "Same Braincell", note: `For your unmistakable partner in everything.` },
      { nickname: `Captain ${stem}`, vibe: "Crew Leader", note: `Steers every group trip and hangout.` },
      { nickname: `${name} Star`, vibe: "Bright Support", note: `Your personal cheerleader and lucky charm.` },
      { nickname: `Chief ${name}`, vibe: "Trusted Voice", note: `First call for big news and honest advice.` },
      { nickname: `Soulmate ${stem}`, vibe: "Chosen Family", note: `Warm, heartfelt bond in two words.` },
      { nickname: `Hype ${name}`, vibe: "Biggest Fan", note: `Never lets you downplay a win.` },
      { nickname: `Ride-or-Die ${name}`, vibe: "Unbreakable", note: `Zero-hesitation loyalty for every adventure.` },
    ],
  };

  const styles = style === "all" ? NICKNAME_STYLES : [style];
  const results: NicknameEntry[] = [];
  for (const st of styles) {
    byStyle[st].forEach((item, idx) => {
      results.push({
        id: `custom-${st.toLowerCase().replace(/\s+/g, "-")}-${compact.toLowerCase()}-${idx}`,
        nickname: item.nickname,
        style: st,
        vibe: item.vibe,
        note: item.note,
        personalized: true,
      });
    });
  }
  return results;
}

export function getNicknamePool(
  style: NicknameStyle | "all",
  rawName = "",
): NicknameEntry[] {
  const custom = generatePersonalizedNicknames(rawName, style);
  if (custom.length > 0) return custom;
  if (style === "all") return [...CURATED_NICKNAMES];
  return CURATED_NICKNAMES.filter((n) => n.style === style);
}

function shuffleWithRng<T>(arr: readonly T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function drawNicknames(
  pool: readonly NicknameEntry[],
  count: number,
  usedIds: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: NicknameEntry[]; nextUsed: string[]; reshuffled: boolean } {
  const target = Math.max(1, Math.min(10, Math.min(count, pool.length)));
  if (pool.length === 0) return { drawn: [], nextUsed: [...usedIds], reshuffled: false };

  if (!noRepeat) {
    const picked = shuffleWithRng(pool, rng).slice(0, target);
    return { drawn: picked, nextUsed: [...usedIds], reshuffled: false };
  }

  const usedSet = new Set(usedIds);
  const available = pool.filter((n) => !usedSet.has(n.id));
  if (available.length >= target) {
    const picked = shuffleWithRng(available, rng).slice(0, target);
    return {
      drawn: picked,
      nextUsed: [...usedIds, ...picked.map((p) => p.id)],
      reshuffled: false,
    };
  }

  const firstPart = shuffleWithRng(available, rng);
  const pickedIds = new Set(firstPart.map((p) => p.id));
  const refillPool = shuffleWithRng(
    pool.filter((n) => !pickedIds.has(n.id)),
    rng,
  );
  const needed = target - firstPart.length;
  const secondPart = refillPool.slice(0, needed);
  const drawn = [...firstPart, ...secondPart];
  return {
    drawn,
    nextUsed: secondPart.map((p) => p.id),
    reshuffled: true,
  };
}

export function formatNicknamesCopyText(items: readonly NicknameEntry[]): string {
  return items.map((n) => `${n.nickname} (${n.style} · ${n.vibe})`).join("\n");
}
