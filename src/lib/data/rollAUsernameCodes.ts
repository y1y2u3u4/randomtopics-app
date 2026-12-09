export interface RollAUsernameCode {
  code: string;
  reward: string;
  added?: string;
}

export const LAST_CHECKED = "2026-12-09";
export const GAME_URL = "https://www.roblox.com/games/92988546226876/Roll-a-Username";
export const SOURCES = [
  { name: "Roblox Den", url: "https://robloxden.com/game-codes/roll-a-username" },
  { name: "Game Rant", url: "https://gamerant.com/roll-a-username-codes-roblox/" },
];
export const ACTIVE_CODES: RollAUsernameCode[] = [
  { code: "Christmas", reward: "1,000 Luck Tickets, 1 Bonus Daily Spin and $1,720 cash", added: "2026-12-08" },
  { code: "Mutations", reward: "3× 100x Luck Tickets and $819 cash" },
  { code: "bugfix1", reward: "3× 100x Luck Tickets, 500 Luck Tickets and 3 Bonus Daily Spins" },
];
export const EXPIRED_CODES: { code: string; reward: string }[] = [];
