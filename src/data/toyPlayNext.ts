import type { ToyPlayNextItem } from "@/components/toy/ToyPlayNextBar";

// Curated 3-card "Play Next" toy recommendations for the Top 3 core tools.
// Every target is an uncooled, high-RPM US English interactive tool.
export const TOY_PLAY_NEXT: Record<
  "/wheel-of-names" | "/random-marvel-character-generator" | "/question-of-the-day",
  readonly ToyPlayNextItem[]
> = {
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
};
