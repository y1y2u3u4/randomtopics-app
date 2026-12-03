// Christmas name generator (2026-12-04): funny, cute, Secret Santa codename and
// reindeer/pet names. Every name is a first part + a last part of the same style.
import { comboGenerator, pick } from "./core";
import type { FilterGroup } from "@/components/generators/GeneratorUI";

export type XmasStyle = "funny" | "cute" | "codename" | "reindeer";

export const XMAS_STYLES: { id: XmasStyle; label: string; short: string; use: string }[] = [
  { id: "funny", label: "😂 Funny", short: "Funny", use: "ugly sweater party name tags, group chat names" },
  { id: "cute", label: "🧁 Cute", short: "Cute", use: "kids, elf names, Christmas cards" },
  { id: "codename", label: "🕵️ Secret Santa codename", short: "Secret Santa codename", use: "signing gift tags without giving yourself away" },
  { id: "reindeer", label: "🦌 Reindeer & pet", short: "Reindeer / pet", use: "your own reindeer, a festive pet or a stuffed toy" },
];

interface Part { name: string; style: XmasStyle }

const parts = (style: XmasStyle, names: string) => names.split(",").map((n) => ({ name: n.trim(), style }));

export const XMAS_FIRST: Part[] = [
  ...parts("funny", "Jingles, Tinsel, Figgy, Sprout, Nutmeg, Crumbs, Gingersnap, Pudding, Eggnog, Chestnut, Brussels, Mince, Cranberry, Fudge, Bauble, Garland, Sleighbell, Wrappy, Leftover, Turkey, Stuffing, Glitter, Tangles, Socksworth, Fruitcake, Humbug"),
  ...parts("cute", "Twinkle, Holly, Ivy, Noelle, Merry, Jolly, Snowdrop, Sugarplum, Cocoa, Peppermint, Candy, Cinnamon, Pip, Poppy, Juniper, Starla, Hazel, Marshmallow, Toffee, Clementine, Dash, Buttons, Snowy, Frosty"),
  ...parts("codename", "Agent, Captain, Sergeant, Professor, Duchess, Sir, Lady, Doctor, Inspector, Commander, Baron, Madame, Undercover, Midnight, Mystery, Silent, Shadow, Secret"),
  ...parts("reindeer", "Sprinkles, Moonbeam, Pinecone, Biscuit, Clover, Pepper, Velvet, Stardust, Tumble, Nibbles, Maple, Willow, Blizzard, Thistle, Acorn, Pumpernickel, Flurry, Bramble, Jasper, Mittens"),
];

export const XMAS_LAST: Part[] = [
  ...parts("funny", "McJingle, Von Tinselstein, Snowpants, Fruitcake, Sprinkleton, Wrapington, Puddingface, Sockfiller, Jinglebottom, McSprout, Fuzzyslippers, Overstuffed, Tangleworth, Mistletoe-Dodger, Regiftington, Leftoverson, Baublehead, Eggnogg, Tinselpants, Nappington"),
  ...parts("cute", "Snowberry, Frostwhistle, Starbright, Sugarsnap, Hollyberry, Jinglebell, Gingerbread, Snowflake, Candycane, Twinkletoes, Cocoabean, Peppermint, Mittenwood, Plumpudding, Merryweather, Frostfeather, Glimmer, Cozyhearth"),
  ...parts("codename", "Tinsel, Snowflake, Gingerbread, Candy Cane, Mistletoe, Sleighbell, Stocking, Bauble, Nutcracker, Snowglobe, Jingle, Wrapping Paper, Chimney, Sugarplum, Fruitcake, Eggnog, North Star, Yule Log"),
  ...parts("reindeer", "Swiftsleigh, Snowhoof, Frostantler, Glitterhoof, Moonantler, Starhoof, Velvetnose, Jingleheart, Frostmane, Cloudhopper, Sleighdancer, Northwind, Snowdrift, Hollyhoof, Twinkleantler, Pinehoof"),
];

// Some last names are shared by two styles, so look them up per style.
const lastBy = new Map(XMAS_LAST.map((p) => [`${p.style}:${p.name}`, p]));

export const christmasFilters: FilterGroup[] = [
  { id: "style", label: "Name style", multi: true, options: XMAS_STYLES.map((s) => ({ value: s.id, label: s.label })) },
];

interface Extra { last: Part }

export const christmasGenerator = comboGenerator<Part, Extra>({
  items: XMAS_FIRST,
  baseKey: (f) => f.name,
  facets: { style: (f) => [f.style] },
  extra: (f, rng) => ({ last: pick(XMAS_LAST.filter((l) => l.style === f.style), rng) }),
  extraKey: (e) => e.last.name,
  extraFromKey: (f, key) => {
    const last = lastBy.get(`${f.style}:${key}`);
    return last ? { last } : null;
  },
  toResult: (f, { last }) => {
    const s = XMAS_STYLES.find((x) => x.id === f.style)!;
    return { title: `${f.name} ${last.name}`, subtitle: `🎄 ${s.short}`, detail: `Good for: ${s.use}` };
  },
  variety: () => Math.floor(XMAS_LAST.length / XMAS_STYLES.length),
});

/** "Your Christmas name" chart: first letter of your first name + your birth month. */
export const LETTER_NAMES: Record<string, string> = {
  A: "Angel", B: "Buddy", C: "Cocoa", D: "Dasher", E: "Eggnog", F: "Frosty", G: "Gingersnap", H: "Holly", I: "Icicle", J: "Jingles", K: "Kringle",
  L: "Lollipop", M: "Merry", N: "Nutmeg", O: "Ornament", P: "Peppermint", Q: "Quilt", R: "Ribbon", S: "Sugarplum", T: "Tinsel", U: "Ugly Sweater",
  V: "Velvet", W: "Wreath", X: "Xmas", Y: "Yule", Z: "Zippy",
};
export const MONTH_NAMES = [
  "McSnowpants", "Fruitcake", "Jinglebottom", "Candycane", "Snowflake", "Twinkletoes",
  "Gumdrop", "Sleighbell", "Mistletoe", "Gingerbread", "Stockingstuffer", "Hollyberry",
] as const;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
