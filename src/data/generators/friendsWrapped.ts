// Friends Wrapped ideas (2026-12-02): hand-written idea lists for /friends-wrapped.
// The generator itself lives on friendshipwrapped.com (branch friends-wrapped-generator-full).

export interface Award {
  id: string;
  title: string;
  emoji: string;
  /** One-line roast shown under the name. */
  line: string;
}

/** Superlatives handed out on the awards card. */
export const AWARDS: Award[] = [
  { id: "late", title: "Always Fashionably Late", emoji: "⏰", line: "“5 min away” (has not left the house)" },
  { id: "planner", title: "The Planner", emoji: "📋", line: "Made the group trip happen. Again." },
  { id: "therapist", title: "Group Therapist", emoji: "🛋️", line: "Free sessions, 2am availability" },
  { id: "dj", title: "Aux Cord Royalty", emoji: "🎧", line: "Nobody else is allowed near the speaker" },
  { id: "main", title: "Main Character", emoji: "🎬", line: "Every story somehow ends up about them" },
  { id: "ghost", title: "Group Chat Ghost", emoji: "👻", line: "Seen by everyone, replied by no one" },
  { id: "meme", title: "Meme Supplier", emoji: "📲", line: "Sent 40% of the chat's memes" },
  { id: "chef", title: "Snack Provider", emoji: "🍿", line: "Never shows up empty-handed" },
  { id: "photo", title: "Designated Photographer", emoji: "📸", line: "Is in zero of the photos" },
  { id: "chaos", title: "Agent of Chaos", emoji: "🌪️", line: "“Okay but hear me out…”" },
  { id: "mom", title: "Group Mom", emoji: "🧺", line: "Has a charger, a plaster and water" },
  { id: "hype", title: "Hype Person", emoji: "📣", line: "Your biggest fan, loudly" },
  { id: "sleepy", title: "First to Fall Asleep", emoji: "😴", line: "Gone by 10:30, every time" },
  { id: "storyteller", title: "Best Storyteller", emoji: "🎤", line: "Turns a trip to the shop into a saga" },
  { id: "budget", title: "Splits the Bill to the Cent", emoji: "🧾", line: "Venmo request incoming" },
  { id: "unhinged", title: "Most Unhinged Text", emoji: "💬", line: "We still screenshot it" },
];

/** The "friend group personality" card — Wrapped's listening-personality moment. */
export interface Personality {
  id: string;
  name: string;
  emoji: string;
  blurb: string;
  /** What tips the pick toward this one. */
  tags: Tag[];
}

export type Tag = "chill" | "chaos" | "food" | "travel" | "night" | "deep" | "games" | "online";

export const TAG_LABELS: Record<Tag, string> = {
  chill: "Cozy nights in",
  chaos: "Chaotic plans",
  food: "Eating our way through",
  travel: "Trips & side quests",
  night: "Late nights out",
  deep: "Deep talks",
  games: "Games & competition",
  online: "Living in the group chat",
};

export const PERSONALITIES: Personality[] = [
  { id: "side-quest", name: "The Side Quest Squad", emoji: "🗺️", blurb: "You never do the plan. You do the thing that happens on the way to the plan.", tags: ["travel", "chaos"] },
  { id: "brunch-board", name: "The Brunch Board", emoji: "🥞", blurb: "Every life decision this year was made over pancakes and a shared side of fries.", tags: ["food", "deep"] },
  { id: "blanket-council", name: "The Blanket Council", emoji: "🛋️", blurb: "Elite at staying in. Snacks, a show nobody is watching and three conversations at once.", tags: ["chill", "food"] },
  { id: "chaos-coalition", name: "The Chaos Coalition", emoji: "🌪️", blurb: "No plan survives contact with this group. Somehow it's always the best night of the month.", tags: ["chaos", "night"] },
  { id: "two-am-philosophers", name: "The 2am Philosophers", emoji: "🌙", blurb: "Came for a quick catch-up, stayed until sunrise solving everyone's life.", tags: ["deep", "night"] },
  { id: "group-chat-gods", name: "The Group Chat Gods", emoji: "📱", blurb: "Thousands of messages, hundreds of memes, about four actual plans.", tags: ["online", "chaos"] },
  { id: "game-night-rivals", name: "The Game Night Rivals", emoji: "🎲", blurb: "Friendship is temporary. The leaderboard is forever.", tags: ["games", "chill"] },
  { id: "passport-people", name: "The Passport People", emoji: "✈️", blurb: "If it involves a group booking and a 6am alarm, you're already in.", tags: ["travel", "food"] },
  { id: "night-shift", name: "The Night Shift", emoji: "🪩", blurb: "Never home before 2. Remembers about 60% of it. Talks about 100% of it.", tags: ["night", "chaos"] },
  { id: "soft-launch", name: "The Soft Launch Society", emoji: "🌷", blurb: "Low drama, high loyalty. The friends everyone else wishes they had.", tags: ["chill", "deep"] },
  { id: "meme-economy", name: "The Meme Economy", emoji: "🐸", blurb: "Your love language is sending a reel with no caption at 1am.", tags: ["online", "games"] },
  { id: "snack-cartel", name: "The Snack Cartel", emoji: "🍕", blurb: "Every hangout is secretly a food tour. Every food tour is secretly a hangout.", tags: ["food", "games"] },
];

/** Fill-in ideas for each highlight. */
export const SUGGESTIONS = {
  spot: ["Our usual booth", "Someone's couch", "The group chat", "That one taco place", "The beach", "The park bench", "Karaoke room 4", "The 24h diner"],
  song: ["Espresso", "APT.", "Birds of a Feather", "Die With A Smile", "Mr. Brightside", "Pink Pony Club", "Abracadabra", "Dancing Queen"],
  joke: ["“It's giving… nothing”", "The parking lot incident", "“Who invited Kevin?”", "Five minutes away", "The cursed group photo", "“We are NOT doing that again”", "The duck", "Fries before guys"],
  moment: ["The road trip that went sideways", "Someone's birthday chaos", "Surviving a group camping trip", "The concert we screamed through", "Graduation day", "The 3am diner run", "Moving in together", "The surprise party that almost failed"],
  goal: ["Actually take the trip", "Monthly dinner, no excuses", "One photo with everyone in it", "Stop saying “we should hang out”", "A friend-group holiday", "Learn one TikTok dance together", "Finish the group chat backlog", "More beach days"],
};

/** Where the "Make yours" button goes (the standalone generator site). */
export const WRAPPED_MAKER_URL = "https://friendshipwrapped.com/";

/** Slide/category ideas for a Friends Wrapped, in a good posting order. */
export const CATEGORIES: { name: string; emoji: string; what: string; example: string }[] = [
  { name: "Cover", emoji: "🎁", what: "Group name, the year and everyone's names", example: "Apartment 4B — 2026 Friends Wrapped" },
  { name: "By the numbers", emoji: "📊", what: "Times you hung out, messages in the group chat, hours on FaceTime", example: "112 hangouts · 18.4K messages" },
  { name: "Top spot", emoji: "📍", what: "Where you ended up most", example: "Someone's couch" },
  { name: "Awards", emoji: "🏆", what: "One superlative per friend", example: "Group Therapist — Priya" },
  { name: "Song of the year", emoji: "🎧", what: "The song the whole group screamed", example: "APT." },
  { name: "Inside joke of the year", emoji: "😂", what: "The one you'd have to explain to anyone outside the chat", example: "“Who invited Kevin?”" },
  { name: "Moment of the year", emoji: "✨", what: "The night everyone still talks about", example: "The road trip that went sideways" },
  { name: "Most-used emoji / word", emoji: "💬", what: "What your group chat says most", example: "💀 (used 1,204 times)" },
  { name: "Friend group personality", emoji: "🧭", what: "What kind of friend group you are", example: "The Side Quest Squad" },
  { name: "Next year's goal", emoji: "🎯", what: "The plan you'll actually do next year", example: "Actually take the trip" },
  { name: "Summary", emoji: "🗂️", what: "Everything on one card — the one people screenshot", example: "Crew, awards, stats, song, personality" },
];

/** Questions to send the group chat so everyone helps fill it in. */
export const QUESTIONS: string[] = [
  "What was our best night out this year?",
  "Which trip or day out would you redo tomorrow?",
  "What song will always remind you of us this year?",
  "What's the inside joke you'd never be able to explain to anyone else?",
  "Who was always late — and what was their best excuse?",
  "Who sent the most unhinged text of the year?",
  "Where did we end up the most?",
  "What's the funniest photo of us from this year?",
  "Who gave the best advice this year?",
  "What did we eat way too much of?",
  "What's one thing we said we'd do and never did?",
  "Who changed the most this year?",
  "Which group chat message did you screenshot?",
  "What was our most chaotic plan?",
  "Who's the most likely to plan next year's trip?",
  "What new tradition did we start?",
  "What's the best thing someone in the group did for you?",
  "Which show or game took over our hangouts?",
  "What's one word for our year?",
  "What should we finally do next year?",
];
