// Modern name-spelling keys, Gardiner code, Unicode scalar, object and sound.
// The first key is the canonical reverse reading. E23 is a later use for L.
const rows = [
  ["A", "G1", 0x1313f, "Vulture", "ꜣ · a as in Anna"],
  ["B", "D58", 0x130c0, "Foot", "b as in boat"],
  ["K/C", "V31", 0x133a1, "Basket", "k as in cat"],
  ["D", "D46", 0x130a7, "Hand", "d as in day"],
  ["I/E", "M17", 0x131cb, "Reed", "i · ee as in see"],
  ["F/V", "I9", 0x13191, "Horned viper", "f as in fan"],
  ["G", "W11", 0x133bc, "Jar stand", "g as in go"],
  ["H", "O4", 0x13254, "Reed shelter", "h as in hat"],
  ["J", "I10", 0x13193, "Cobra", "ḏ · like j in jam"],
  ["L", "E23", 0x130ed, "Lion", "l as in Leo"],
  ["M", "G17", 0x13153, "Owl", "m as in moon"],
  ["N", "N35", 0x13216, "Water", "n as in Nile"],
  ["W/U/O", "G43", 0x13171, "Quail chick", "w as in win"],
  ["P", "Q3", 0x132aa, "Stool", "p as in pen"],
  ["Q", "N29", 0x1320e, "Hill slope", "q · deep k"],
  ["R", "D21", 0x1308b, "Mouth", "r as in red"],
  ["S", "S29", 0x132f4, "Folded cloth", "s as in sun"],
  ["T", "X1", 0x133cf, "Bread loaf", "t as in tea"],
  ["Y", "M17A", 0x131cc, "Double reed", "y as in yes"],
  ["Z", "O34", 0x13283, "Door bolt", "z as in zoo"],
  ["CH", "V13", 0x1337f, "Tether", "ṯ · like ch in chin"],
  ["SH", "N37", 0x13219, "Pool", "š · sh as in ship"],
  ["KH", "Aa1", 0x1340d, "Circular sign", "ḫ · ch in loch"],
  ["ʿ", "D36", 0x1309d, "Forearm", "ꜥ · throat sound"],
  ["ḥ", "V28", 0x1339b, "Twisted flax", "ḥ · deep h"],
  ["ẖ", "F32", 0x13121, "Animal belly", "ẖ · softer kh"],
] as const;

export const signs = rows.map(([letters, code, point, description, sound]) => ({
  letters, code, glyph: String.fromCodePoint(point), description, sound,
}));
const forward = new Map<string, string>();
const reverse = new Map<string, string>();
for (const { letters, glyph } of signs) {
  const keys = letters.split("/");
  reverse.set(glyph, keys[0]);
  for (const key of keys) forward.set(key.toUpperCase(), glyph);
}
forward.set("X", forward.get("K")! + forward.get("S")!);

export function toHieroglyphs(text: string) {
  return text.replace(/ch|sh|kh|[a-zʿḥẖ]/gi, key => forward.get(key.toUpperCase()) ?? key);
}

export function fromHieroglyphs(text: string) {
  return Array.from(text, ch => reverse.get(ch) ?? ch).join("");
}
