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
  | "/morse-code-generator";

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
};
