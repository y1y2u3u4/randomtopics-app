import { generate, limit, type Style } from "./engine";

export type Selection = { names: string[]; words: string[]; style: Style; selected: string };
export const example: Selection = { names: ["Mara", "Aron"], words: ["", ""], style: "Blend", selected: "" };

export function encodeShare({ names, words, style, selected }: Selection) {
  return "#ship=" + encodeURIComponent(JSON.stringify({
    names, words: style === "Imagery" ? words : names.map(() => ""), style, selected,
  }));
}

export function decodeShare(hash: string): Selection {
  if (!hash.startsWith("#ship=") || hash.length > 12000) return example;
  try {
    const { names, words, style, selected } = JSON.parse(decodeURIComponent(hash.slice(6)));
    if (!Array.isArray(names) || names.length < 2 || names.length > 4 ||
        !Array.isArray(words) || words.length !== names.length ||
        ![...names, ...words].every(s => typeof s === "string" && limit(s) === s && !/[<>\p{Cc}]/u.test(s)) ||
        !["Blend", "Imagery", "Tags"].includes(style) || typeof selected !== "string" ||
        !generate(names, style, words).results.some(r => r.name === selected)) return example;
    return { names, words, style, selected };
  } catch {
    return example;
  }
}
