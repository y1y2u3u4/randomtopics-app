type ToolLink = { href: string; label: string };

const shipNames = { href: "/ship-name-generator", label: "Ship Name Generator" };
const pairings = [
  { href: "/headcanon-generator", label: "Headcanon Generator" },
  { href: "/otp-prompt-generator", label: "OTP Prompt Generator" },
  { href: "/ship-tier-list", label: "Ship Tier List" },
  { href: "/ship-dynamic-template", label: "Ship Dynamic Template" },
];

const jeopardyMaker = { href: "/jeopardy-game-maker", label: "Jeopardy Game Maker (free 5×5 & 6×5 board)" };
const jeopardySiblings = [
  { href: "/trivia-questions", label: "Trivia Questions" },
  { href: "/online-scoreboard", label: "Online Scoreboard" },
  { href: "/countdown-timer", label: "Online Countdown Timer" },
  { href: "/round-robin-generator", label: "Round Robin Generator" },
  { href: "/family-feud-game-maker", label: "Family Feud Game Maker" },
];

export function relatedLinks(path: string, existing: ToolLink[]) {
  const additions: ToolLink[] = [];
  if (path === shipNames.href) additions.push(...pairings);
  else if (pairings.some((link) => link.href === path)) additions.push(shipNames);

  if (path === jeopardyMaker.href) additions.push(...jeopardySiblings);
  else if (jeopardySiblings.some((link) => link.href === path)) additions.push(jeopardyMaker);

  return [...existing, ...additions.filter((link) => !existing.some((item) => item.href === link.href))];
}
