import { buildCards, type Card } from "./bingoCards";
import { secureInt } from "./generators/secure";

export const prompts = {
  Game: [
    "50+ yard field goal", "Coach challenges", "One-handed catch", "False start", "QB scramble",
    "Sack on third down", "Punt inside the 10", "Flag on a return", "Play under review", "Goal line stand",
    "Pass tipped", "First down by inches", "Touchdown dance", "Timeout before a kick", "Sideline catch",
    "Fourth down try", "Run up the middle", "Screen pass", "Holding call", "Pass knocked away",
    "Red zone trip", "Receiver in motion", "Blitz", "Kickoff touchback", "Two-minute warning",
    "Crowd wave", "QB sneak", "Tackle for a loss", "Extra point good", "Deep ball",
  ],
  Commercials: [
    "Talking pet", "Celebrity cameo", "Car on a cliff", "Retro song", "Movie trailer",
    "Slow-mo snack", "Unexpected duet", "Robot helper", "Baby close-up", "Big family dinner",
    "QR code", "Drink on ice", "Sports legend", "Phone upgrade", "Doorbell rings",
    "Dancing mascot", "Space travel", "Plot twist", "Tiny disclaimer", "Catchy jingle",
    "Food delivery", "Old sitcom cast", "Fake news desk", "Dog in clothes", "Beach getaway",
    "Crunch sound", "Animated food", "Superhero pose", "Logo in the sky", "Car chase",
  ],
  "Halftime Show": [
    "Stage lights dim", "Guest singer", "Outfit change", "Dance solo", "Fireworks",
    "Crowd sings along", "Guitar riff", "Drum break", "Moving stage", "Spotlight solo",
    "Smoke jets", "Stadium wide shot", "Dancers in a line", "Singer points up", "Beat drops",
    "Matching jackets", "Song mashup", "Close-up on shoes", "Hands in the air", "Laser beams",
    "Glittery outfit", "Mic held to crowd", "Band on screen", "Dance circle", "Fans filming",
    "Stage turns red", "High note", "Overhead shot", "Big group pose", "Singer waves",
  ],
  Party: [
    "Someone yells at TV", "Dip runs low", "Seat swap", "Group selfie", "Drink refill",
    "Pizza arrives", "Remote goes missing", "First double dip", "Someone stands up", "Rules question",
    "Snack spill", "Late arrival", "Score prediction", "High five", "Ad gets a laugh",
    "Host checks oven", "Jersey sighting", "Someone sings", "Second helping", "Door opens",
    "Phone buzzes", "Replay request", "Loud groan", "Empty plate", "Someone claps",
    "Volume goes up", "Chips bag opens", "Ref gets blamed", "New napkins", "Who is winning?",
  ],
};
export type Category = "Mixed" | keyof typeof prompts;
export const categories = ["Mixed", ...Object.keys(prompts)] as Category[];
export const idPattern = /^[a-f0-9]{32}$/;

export function nickname(value: string) {
  return Array.from(value.replace(/\p{Cc}/gu, " ").trim()).slice(0, 24).join("");
}

export function deal(category: Category, count: number): Card[] {
  const words = category === "Mixed" ? Object.values(prompts).flat() : prompts[category];
  const cards = buildCards("words", 5, true, words, count, secureInt);
  const keys = cards.map(card => JSON.stringify(card.cells));
  if (new Set(keys).size !== count) throw new Error("Could not shuffle distinct cards.");
  return cards;
}
