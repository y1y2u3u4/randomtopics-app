// Friends Wrapped (2026-12-02): copy banks for the year-in-review cards.
// Everything is hand-written; the tool only picks, fills and draws.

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

/** Tap-to-fill suggestions for the free-text fields. */
export const SUGGESTIONS = {
  spot: ["Our usual booth", "Someone's couch", "The group chat", "That one taco place", "The beach", "The park bench", "Karaoke room 4", "The 24h diner"],
  song: ["Espresso", "APT.", "Birds of a Feather", "Die With A Smile", "Mr. Brightside", "Pink Pony Club", "Abracadabra", "Dancing Queen"],
  joke: ["“It's giving… nothing”", "The parking lot incident", "“Who invited Kevin?”", "Five minutes away", "The cursed group photo", "“We are NOT doing that again”", "The duck", "Fries before guys"],
  moment: ["The road trip that went sideways", "Someone's birthday chaos", "Surviving a group camping trip", "The concert we screamed through", "Graduation day", "The 3am diner run", "Moving in together", "The surprise party that almost failed"],
  goal: ["Actually take the trip", "Monthly dinner, no excuses", "One photo with everyone in it", "Stop saying “we should hang out”", "A friend-group holiday", "Learn one TikTok dance together", "Finish the group chat backlog", "More beach days"],
};

export const GROUP_NAMES = ["The Group Chat", "The Usual Suspects", "Besties Inc.", "The Core Four", "The Gang", "Chaos Crew", "The Council", "The Squad"];

export interface Theme {
  id: string;
  label: string;
  /** Two gradient stops, an accent and a text colour on top. */
  a: string;
  b: string;
  accent: string;
  ink: string;
}

export const THEMES: Theme[] = [
  { id: "neon", label: "Neon", a: "#1db954", b: "#0b3d2e", accent: "#c6ff4a", ink: "#ffffff" },
  { id: "sunset", label: "Sunset", a: "#ff5c8a", b: "#ff9a3d", accent: "#fff2a8", ink: "#ffffff" },
  { id: "berry", label: "Berry", a: "#7b2ff7", b: "#f107a3", accent: "#ffd6f5", ink: "#ffffff" },
  { id: "ocean", label: "Ocean", a: "#0b4fff", b: "#00c2d1", accent: "#d8fbff", ink: "#ffffff" },
  { id: "cream", label: "Cream", a: "#fff1dc", b: "#ffd7b5", accent: "#e2463b", ink: "#2a1720" },
];

/** Example groups for the "examples" section and the first paint. */
export const EXAMPLE_GROUPS = [
  {
    id: "college",
    label: "College roommates",
    state: {
      group: "Apartment 4B", year: 2026, theme: "berry", names: ["Maya", "Jordan", "Priya", "Sam"],
      hangouts: 112, messages: 18400, spot: "Someone's couch", song: "APT.", joke: "“Who invited Kevin?”",
      moment: "Moving in together", goal: "Actually take the trip", tags: ["chill", "online"] as Tag[], seed: 7,
    },
  },
  {
    id: "bestie",
    label: "Best friends",
    state: {
      group: "Us Two", year: 2026, theme: "sunset", names: ["Lena", "Ava"],
      hangouts: 64, messages: 9200, spot: "The 24h diner", song: "Birds of a Feather", joke: "Five minutes away",
      moment: "The 3am diner run", goal: "A friend-group holiday", tags: ["deep", "night"] as Tag[], seed: 21,
    },
  },
  {
    id: "squad",
    label: "Big friend group",
    state: {
      group: "Chaos Crew", year: 2026, theme: "neon", names: ["Leo", "Nia", "Marcus", "Zoe", "Ben", "Isla"],
      hangouts: 41, messages: 36500, spot: "Karaoke room 4", song: "Mr. Brightside", joke: "The parking lot incident",
      moment: "The road trip that went sideways", goal: "One photo with everyone in it", tags: ["chaos", "travel"] as Tag[], seed: 3,
    },
  },
];
