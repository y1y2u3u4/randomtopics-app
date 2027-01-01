type ToolLink = { href: string; label: string };

const shipNames = { href: "/ship-name-generator", label: "Ship Name Generator" };
const pairings = [
  { href: "/headcanon-generator", label: "Headcanon Generator" },
  { href: "/otp-prompt-generator", label: "OTP Prompt Generator" },
  { href: "/ship-tier-list", label: "Ship Tier List" },
  { href: "/ship-dynamic-template", label: "Ship Dynamic Template" },
];

export function relatedLinks(path: string, existing: ToolLink[]) {
  const additions = path === shipNames.href ? pairings
    : pairings.some(link => link.href === path) ? [shipNames] : [];
  return [...existing, ...additions.filter(link => !existing.some(item => item.href === link.href))];
}
