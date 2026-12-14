export type NhlConference = "Eastern" | "Western";

export type NhlDivision = "Atlantic" | "Metropolitan" | "Central" | "Pacific";

export interface NhlTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  abbr: string;
  conference: NhlConference;
  division: NhlDivision;
  primary: string;
  secondary: string;
  text: string;
  stanleyCups: number;
  founded: number;
}

export const NHL_CONFERENCES: readonly NhlConference[] = ["Eastern", "Western"];

export const NHL_DIVISIONS: readonly { division: NhlDivision; conference: NhlConference }[] = [
  { division: "Atlantic", conference: "Eastern" },
  { division: "Metropolitan", conference: "Eastern" },
  { division: "Central", conference: "Western" },
  { division: "Pacific", conference: "Western" },
];

export const ALL_NHL_TEAMS: readonly NhlTeam[] = [
  // Eastern Conference — Atlantic Division (8)
  { id: "bruins", name: "Boston Bruins", shortName: "Bruins", city: "Boston", abbr: "BOS", conference: "Eastern", division: "Atlantic", primary: "#111111", secondary: "#FFB81C", text: "#FFB81C", stanleyCups: 6, founded: 1924 },
  { id: "sabres", name: "Buffalo Sabres", shortName: "Sabres", city: "Buffalo", abbr: "BUF", conference: "Eastern", division: "Atlantic", primary: "#003087", secondary: "#FFB81C", text: "#FFFFFF", stanleyCups: 0, founded: 1970 },
  { id: "red-wings", name: "Detroit Red Wings", shortName: "Red Wings", city: "Detroit", abbr: "DET", conference: "Eastern", division: "Atlantic", primary: "#CE1126", secondary: "#FFFFFF", text: "#FFFFFF", stanleyCups: 11, founded: 1926 },
  { id: "panthers", name: "Florida Panthers", shortName: "Panthers", city: "Sunrise", abbr: "FLA", conference: "Eastern", division: "Atlantic", primary: "#C8102E", secondary: "#B9975B", text: "#FFFFFF", stanleyCups: 1, founded: 1993 },
  { id: "canadiens", name: "Montreal Canadiens", shortName: "Canadiens", city: "Montreal", abbr: "MTL", conference: "Eastern", division: "Atlantic", primary: "#AF1E2D", secondary: "#192168", text: "#FFFFFF", stanleyCups: 24, founded: 1909 },
  { id: "senators", name: "Ottawa Senators", shortName: "Senators", city: "Ottawa", abbr: "OTT", conference: "Eastern", division: "Atlantic", primary: "#C52032", secondary: "#C2912C", text: "#FFFFFF", stanleyCups: 0, founded: 1992 },
  { id: "lightning", name: "Tampa Bay Lightning", shortName: "Lightning", city: "Tampa Bay", abbr: "TBL", conference: "Eastern", division: "Atlantic", primary: "#002868", secondary: "#FFFFFF", text: "#FFFFFF", stanleyCups: 3, founded: 1992 },
  { id: "maple-leafs", name: "Toronto Maple Leafs", shortName: "Maple Leafs", city: "Toronto", abbr: "TOR", conference: "Eastern", division: "Atlantic", primary: "#00205B", secondary: "#FFFFFF", text: "#FFFFFF", stanleyCups: 13, founded: 1917 },

  // Eastern Conference — Metropolitan Division (8)
  { id: "hurricanes", name: "Carolina Hurricanes", shortName: "Hurricanes", city: "Raleigh", abbr: "CAR", conference: "Eastern", division: "Metropolitan", primary: "#CC0000", secondary: "#111111", text: "#FFFFFF", stanleyCups: 1, founded: 1972 },
  { id: "blue-jackets", name: "Columbus Blue Jackets", shortName: "Blue Jackets", city: "Columbus", abbr: "CBJ", conference: "Eastern", division: "Metropolitan", primary: "#002654", secondary: "#CE1126", text: "#FFFFFF", stanleyCups: 0, founded: 2000 },
  { id: "devils", name: "New Jersey Devils", shortName: "Devils", city: "Newark", abbr: "NJD", conference: "Eastern", division: "Metropolitan", primary: "#CE1126", secondary: "#111111", text: "#FFFFFF", stanleyCups: 3, founded: 1974 },
  { id: "islanders", name: "New York Islanders", shortName: "Islanders", city: "Elmont", abbr: "NYI", conference: "Eastern", division: "Metropolitan", primary: "#00539B", secondary: "#F47D30", text: "#FFFFFF", stanleyCups: 4, founded: 1972 },
  { id: "rangers", name: "New York Rangers", shortName: "Rangers", city: "New York", abbr: "NYR", conference: "Eastern", division: "Metropolitan", primary: "#0038A8", secondary: "#CE1126", text: "#FFFFFF", stanleyCups: 4, founded: 1926 },
  { id: "flyers", name: "Philadelphia Flyers", shortName: "Flyers", city: "Philadelphia", abbr: "PHI", conference: "Eastern", division: "Metropolitan", primary: "#F74902", secondary: "#111111", text: "#FFFFFF", stanleyCups: 2, founded: 1967 },
  { id: "penguins", name: "Pittsburgh Penguins", shortName: "Penguins", city: "Pittsburgh", abbr: "PIT", conference: "Eastern", division: "Metropolitan", primary: "#111111", secondary: "#FCB514", text: "#FCB514", stanleyCups: 5, founded: 1967 },
  { id: "capitals", name: "Washington Capitals", shortName: "Capitals", city: "Washington", abbr: "WSH", conference: "Eastern", division: "Metropolitan", primary: "#041E42", secondary: "#C8102E", text: "#FFFFFF", stanleyCups: 1, founded: 1974 },

  // Western Conference — Central Division (8)
  { id: "blackhawks", name: "Chicago Blackhawks", shortName: "Blackhawks", city: "Chicago", abbr: "CHI", conference: "Western", division: "Central", primary: "#CF0A2C", secondary: "#111111", text: "#FFFFFF", stanleyCups: 6, founded: 1926 },
  { id: "avalanche", name: "Colorado Avalanche", shortName: "Avalanche", city: "Denver", abbr: "COL", conference: "Western", division: "Central", primary: "#6F263D", secondary: "#236192", text: "#FFFFFF", stanleyCups: 3, founded: 1972 },
  { id: "stars", name: "Dallas Stars", shortName: "Stars", city: "Dallas", abbr: "DAL", conference: "Western", division: "Central", primary: "#006847", secondary: "#8F8F8C", text: "#FFFFFF", stanleyCups: 1, founded: 1967 },
  { id: "wild", name: "Minnesota Wild", shortName: "Wild", city: "Saint Paul", abbr: "MIN", conference: "Western", division: "Central", primary: "#154734", secondary: "#A6192E", text: "#FFFFFF", stanleyCups: 0, founded: 2000 },
  { id: "predators", name: "Nashville Predators", shortName: "Predators", city: "Nashville", abbr: "NSH", conference: "Western", division: "Central", primary: "#FFB81C", secondary: "#041E42", text: "#041E42", stanleyCups: 0, founded: 1998 },
  { id: "blues", name: "St. Louis Blues", shortName: "Blues", city: "St. Louis", abbr: "STL", conference: "Western", division: "Central", primary: "#002F87", secondary: "#FCB514", text: "#FFFFFF", stanleyCups: 1, founded: 1967 },
  { id: "utah-hockey-club", name: "Utah Hockey Club", shortName: "Utah HC", city: "Salt Lake City", abbr: "UTA", conference: "Western", division: "Central", primary: "#6CACE4", secondary: "#111111", text: "#0B162A", stanleyCups: 0, founded: 2024 },
  { id: "jets", name: "Winnipeg Jets", shortName: "Jets", city: "Winnipeg", abbr: "WPG", conference: "Western", division: "Central", primary: "#041E42", secondary: "#AC162C", text: "#FFFFFF", stanleyCups: 0, founded: 1999 },

  // Western Conference — Pacific Division (8)
  { id: "ducks", name: "Anaheim Ducks", shortName: "Ducks", city: "Anaheim", abbr: "ANA", conference: "Western", division: "Pacific", primary: "#F47A38", secondary: "#B9975B", text: "#111111", stanleyCups: 1, founded: 1993 },
  { id: "flames", name: "Calgary Flames", shortName: "Flames", city: "Calgary", abbr: "CGY", conference: "Western", division: "Pacific", primary: "#D2001C", secondary: "#FAAF19", text: "#FFFFFF", stanleyCups: 1, founded: 1972 },
  { id: "oilers", name: "Edmonton Oilers", shortName: "Oilers", city: "Edmonton", abbr: "EDM", conference: "Western", division: "Pacific", primary: "#041E42", secondary: "#FF4C00", text: "#FFFFFF", stanleyCups: 5, founded: 1972 },
  { id: "kings", name: "Los Angeles Kings", shortName: "Kings", city: "Los Angeles", abbr: "LAK", conference: "Western", division: "Pacific", primary: "#111111", secondary: "#A2AAAD", text: "#FFFFFF", stanleyCups: 2, founded: 1967 },
  { id: "sharks", name: "San Jose Sharks", shortName: "Sharks", city: "San Jose", abbr: "SJS", conference: "Western", division: "Pacific", primary: "#006D75", secondary: "#EA7200", text: "#FFFFFF", stanleyCups: 0, founded: 1991 },
  { id: "kraken", name: "Seattle Kraken", shortName: "Kraken", city: "Seattle", abbr: "SEA", conference: "Western", division: "Pacific", primary: "#001628", secondary: "#99D9D9", text: "#99D9D9", stanleyCups: 0, founded: 2021 },
  { id: "canucks", name: "Vancouver Canucks", shortName: "Canucks", city: "Vancouver", abbr: "VAN", conference: "Western", division: "Pacific", primary: "#00205B", secondary: "#00843D", text: "#FFFFFF", stanleyCups: 0, founded: 1970 },
  { id: "golden-knights", name: "Vegas Golden Knights", shortName: "Golden Knights", city: "Las Vegas", abbr: "VGK", conference: "Western", division: "Pacific", primary: "#B4975A", secondary: "#333F42", text: "#111111", stanleyCups: 1, founded: 2017 },
];

export function filterNhlTeams(
  conference: NhlConference | "all",
  division: NhlDivision | "all",
): NhlTeam[] {
  return ALL_NHL_TEAMS.filter((t) => {
    if (conference !== "all" && t.conference !== conference) return false;
    if (division !== "all" && t.division !== division) return false;
    return true;
  });
}

export function shuffleItems<T>(arr: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function drawNhlTeams(
  pool: readonly NhlTeam[],
  count: number,
  usedIds: readonly string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: NhlTeam[]; nextUsed: string[]; reshuffled: boolean } {
  const safeCount = Math.max(1, Math.min(4, Math.min(count, pool.length)));
  if (pool.length === 0) return { drawn: [], nextUsed: [], reshuffled: false };

  let candidates = noRepeat ? pool.filter((t) => !usedIds.includes(t.id)) : [...pool];
  let nextUsed = noRepeat ? [...usedIds] : [];
  let reshuffled = false;

  if (candidates.length < safeCount) {
    candidates = [...pool];
    nextUsed = [];
    reshuffled = noRepeat;
  }

  const drawn = shuffleItems(candidates, rng).slice(0, safeCount);
  if (noRepeat) {
    nextUsed = [...nextUsed, ...drawn.map((t) => t.id)];
  }
  return { drawn, nextUsed, reshuffled };
}
