import type { FilterGroup } from "@/components/generators/GeneratorUI";
import { listGenerator } from "./core";

type Family = "red" | "orange" | "yellow" | "green" | "blue" | "purple" | "pink" | "brown" | "neutral" | "metal";
type BalladName = { name: string; ballad: string; gender: "fem" | "masc" | "neutral"; titleColor?: string };

export const BALLAD_NAMES: BalladName[] = [
  { name: "Annie", ballad: "Fair Annie", gender: "fem" },
  { name: "Isabel", ballad: "Lady Isabel and the Elf Knight", gender: "fem" },
  { name: "Margaret", ballad: "Proud Lady Margaret", gender: "fem" },
  { name: "Janet", ballad: "Fair Janet", gender: "fem" },
  { name: "Maisry", ballad: "Lady Maisry", gender: "fem" },
  { name: "Ellen", ballad: "Burd Ellen and Young Tamlane", gender: "fem" },
  { name: "Allison", ballad: "Allison Gross", gender: "fem" },
  { name: "Jean", ballad: "The King's Dochter Lady Jean", gender: "fem" },
  { name: "Barb", ballad: "Barbara Allen", gender: "fem" },
  { name: "Maude", ballad: "Maude Clare", gender: "fem" },
  { name: "Lucy", ballad: "Lucy Gray", gender: "fem" },
  { name: "Lenore", ballad: "The Raven", gender: "fem" },
  { name: "Mary", ballad: "Mary Hamilton", gender: "fem" },
  { name: "Lizzie", ballad: "Lizzie Wan", gender: "fem" },
  { name: "Ellender", ballad: "Lord Thomas and Fair Ellender", gender: "fem" },
  { name: "Polly", ballad: "Pretty Polly", gender: "fem" },
  { name: "Clementine", ballad: "Oh My Darling, Clementine", gender: "fem" },
  { name: "Molly", ballad: "Molly Malone", gender: "fem" },
  { name: "Peggy", ballad: "Pretty Peggy-O", gender: "fem" },
  { name: "Susanna", ballad: "Oh! Susanna", gender: "fem" },
  { name: "Dinah", ballad: "I've Been Working on the Railroad", gender: "fem" },
  { name: "Betsy", ballad: "Sweet Betsy from Pike", gender: "fem" },
  { name: "Maggie", ballad: "When You and I Were Young, Maggie", gender: "fem" },
  { name: "Nellie", ballad: "Nellie Bly", gender: "fem" },
  { name: "Jeanie", ballad: "Jeanie with the Light Brown Hair", gender: "fem", titleColor: "Brown" },
  { name: "Susan", ballad: "Black-Eyed Susan", gender: "fem", titleColor: "Black" },
  { name: "Susie", ballad: "Black-Eyed Susie", gender: "fem", titleColor: "Black" },
  { name: "Emily", ballad: "The White Doe of Rylstone", gender: "fem" },
  { name: "Annabel", ballad: "Annabel Lee", gender: "fem" },
  { name: "Bess", ballad: "The Highwayman", gender: "fem" },
  { name: "Elaine", ballad: "Lancelot and Elaine", gender: "fem" },
  { name: "Mariana", ballad: "Mariana", gender: "fem" },
  { name: "Evangeline", ballad: "Evangeline", gender: "fem" },
  { name: "Minnehaha", ballad: "The Song of Hiawatha", gender: "fem" },
  { name: "Christabel", ballad: "Christabel", gender: "fem" },
  { name: "Isabella", ballad: "Isabella, or the Pot of Basil", gender: "fem" },
  { name: "Tam", ballad: "Tam Lin", gender: "masc" },
  { name: "Tom", ballad: "Tom Dooley", gender: "masc" },
  { name: "Randal", ballad: "Lord Randal", gender: "masc" },
  { name: "Patrick", ballad: "Sir Patrick Spens", gender: "masc" },
  { name: "Henry", ballad: "Henry Martin", gender: "masc" },
  { name: "Thomas", ballad: "Thomas Rymer", gender: "masc" },
  { name: "Geordie", ballad: "Geordie", gender: "masc" },
  { name: "Edward", ballad: "Edward", gender: "masc" },
  { name: "Lionel", ballad: "Sir Lionel", gender: "masc" },
  { name: "Arthur", ballad: "King Arthur and King Cornwall", gender: "masc" },
  { name: "Gawain", ballad: "The Marriage of Sir Gawain", gender: "masc" },
  { name: "Andrew", ballad: "Young Andrew", gender: "masc" },
  { name: "John", ballad: "John Henry", gender: "masc" },
  { name: "Stephen", ballad: "St. Stephen and Herod", gender: "masc" },
  { name: "Orfeo", ballad: "King Orfeo", gender: "masc" },
  { name: "Gil", ballad: "Gil Brenton", gender: "masc" },
  { name: "Lazarus", ballad: "Dives and Lazarus", gender: "masc" },
  { name: "Ingram", ballad: "Lord Ingram and Chiel Wyet", gender: "masc" },
  { name: "Adam", ballad: "Brown Adam", gender: "masc", titleColor: "Brown" },
  { name: "Davey", ballad: "Black Jack Davey", gender: "masc", titleColor: "Black" },
  { name: "Jack", ballad: "Black Jack Davey", gender: "masc", titleColor: "Black" },
  { name: "William", ballad: "Sweet William's Ghost", gender: "masc" },
  { name: "Lamkin", ballad: "Lamkin", gender: "masc" },
  { name: "James", ballad: "James Harris (The Daemon Lover)", gender: "masc" },
  { name: "Peter", ballad: "Peter Bell", gender: "masc" },
  { name: "Richard", ballad: "Richard Cory", gender: "masc" },
  { name: "Paul", ballad: "Paul Revere's Ride", gender: "masc" },
  { name: "Enoch", ballad: "Enoch Arden", gender: "masc" },
  { name: "Horatius", ballad: "Horatius", gender: "masc" },
  { name: "Ulysses", ballad: "Ulysses", gender: "masc" },
  { name: "Roland", ballad: "Childe Roland to the Dark Tower Came", gender: "masc" },
  { name: "Robin", ballad: "Robin Hood and the Golden Arrow", gender: "neutral", titleColor: "Golden" },
  { name: "Robyn", ballad: "Brown Robyn's Confession", gender: "neutral", titleColor: "Brown" },
  { name: "Matty", ballad: "Matty Groves", gender: "neutral" },
  { name: "Willie", ballad: "Willie's Lady", gender: "neutral" },
  { name: "Casey", ballad: "Casey at the Bat", gender: "neutral" },
  { name: "Jesse", ballad: "Jesse James", gender: "neutral" },
  { name: "Frankie", ballad: "Frankie and Johnny", gender: "neutral" },
  { name: "Sam", ballad: "The Cremation of Sam McGee", gender: "neutral" },
  { name: "Jamie", ballad: "Jamie Douglas", gender: "neutral" },
  { name: "Kay", ballad: "Kempy Kay", gender: "neutral" },
  { name: "Lee", ballad: "Annabel Lee", gender: "neutral" },
  { name: "Lou", ballad: "Skip to My Lou", gender: "neutral" },
];

export const BALLAD_COUNT = new Set(BALLAD_NAMES.map((entry) => entry.ballad)).size;
export const CANON = [
  ["Lucy Gray", "Lucy Gray", "William Wordsworth"],
  ["Barb Azure", "Barbara Allen", "Traditional ballad"],
  ["Maude Ivory", "Maude Clare", "Christina Rossetti"],
  ["Lenore Dove", "The Raven", "Edgar Allan Poe"],
  ["Tam Amber", "Tam Lin", "Traditional ballad"],
  ["Clerk Carmine", "Unspecified", "Unspecified"],
  ["Billy Taupe", "Unspecified", "Unspecified"],
];
const canonNames = new Set(CANON.map(([name]) => name));

const families: Record<Family, string[]> = {
  red: ["Carmine", "Scarlet", "Crimson", "Ruby", "Garnet", "Claret", "Cherry", "Vermilion", "Wine", "Maroon"],
  orange: ["Amber", "Tangerine", "Apricot", "Persimmon", "Pumpkin", "Rust", "Ginger", "Peach", "Papaya", "Orange"],
  yellow: ["Saffron", "Golden", "Lemon", "Honey", "Canary", "Buttercup", "Ochre", "Flax", "Maize", "Yellow"],
  green: ["Juniper", "Fern", "Jade", "Emerald", "Olive", "Mint", "Moss", "Pine", "Sage", "Green"],
  blue: ["Azure", "Cerulean", "Indigo", "Cobalt", "Navy", "Sky", "Sapphire", "Teal", "Denim", "Blue"],
  purple: ["Violet", "Lilac", "Lavender", "Plum", "Amethyst", "Orchid", "Mauve", "Iris", "Mulberry", "Purple"],
  pink: ["Rose", "Blush", "Coral", "Salmon", "Fuchsia", "Flamingo", "Magenta", "Carnation", "Raspberry", "Pink"],
  brown: ["Russet", "Chestnut", "Hazel", "Umber", "Sepia", "Cinnamon", "Sienna", "Walnut", "Cocoa", "Brown"],
  neutral: ["Ivory", "Taupe", "Dove", "Gray", "Sable", "Slate", "Ash", "Pearl", "White", "Black"],
  metal: ["Pewter", "Silver", "Gold", "Bronze", "Copper", "Brass", "Steel", "Platinum", "Chrome", "Titanium"],
};

export const COLORS = Object.entries(families).flatMap(([family, words]) => words.map((name) => ({ name, family })));

export const coveyFilters: FilterGroup[] = [
  { id: "gender", label: "Gender", options: [
    { value: "any", label: "Any" }, { value: "fem", label: "Feminine" },
    { value: "masc", label: "Masculine" }, { value: "neutral", label: "Neutral" },
  ] },
  { id: "family", label: "Color family", multi: true, options: Object.keys(families).map((value) => ({
    value, label: value[0].toUpperCase() + value.slice(1),
  })) },
  { id: "style", label: "Lucy Gray style", options: [
    { value: "off", label: "Off" }, { value: "on", label: "On · same title" },
  ] },
];

export const coveyGenerator = listGenerator({
  items: BALLAD_NAMES.flatMap((entry) => COLORS.map((color) => ({
    entry, color, title: `${entry.name} ${color.name}`,
  })).filter(({ title }) => !canonNames.has(title))),
  key: ({ title }) => title,
  facets: {
    gender: ({ entry }) => ["any", entry.gender],
    family: ({ color }) => [color.family],
    style: ({ entry, color }) => entry.titleColor === color.name ? ["off", "on"] : ["off"],
  },
  toResult: ({ title, entry }) => ({ key: title, title, subtitle: `from ‘${entry.ballad}’` }),
});

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const MONTH_NAMES = ["Annie", "Patrick", "Robin", "Janet", "Matty", "Isabel", "Henry", "Jesse", "Peggy", "Arthur", "Casey", "Ellen"];
export const DAY_COLORS = Array.from({ length: 31 }, (_, i) => COLORS[(i % 10) * 10 + Math.floor(i / 10)].name);

export function birthdayName(month: number, day: number) {
  if (!MONTH_NAMES[month - 1] || !DAY_COLORS[day - 1] || day > MONTH_DAYS[month - 1]) return null;
  return `${MONTH_NAMES[month - 1]} ${DAY_COLORS[day - 1]}`;
}
