export type NbaConference = "Eastern" | "Western";

export type NbaDivision =
  | "Atlantic"
  | "Central"
  | "Southeast"
  | "Northwest"
  | "Pacific"
  | "Southwest";

export interface NbaTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  abbr: string;
  conference: NbaConference;
  division: NbaDivision;
  primary: string;
  secondary: string;
  text: string;
  championships: number;
  founded: number;
}

export const NBA_CONFERENCES: NbaConference[] = ["Eastern", "Western"];

export const NBA_DIVISIONS: { division: NbaDivision; conference: NbaConference }[] = [
  { division: "Atlantic", conference: "Eastern" },
  { division: "Central", conference: "Eastern" },
  { division: "Southeast", conference: "Eastern" },
  { division: "Northwest", conference: "Western" },
  { division: "Pacific", conference: "Western" },
  { division: "Southwest", conference: "Western" },
];

export const ALL_NBA_TEAMS: NbaTeam[] = [
  // Eastern — Atlantic (5)
  { id: "celtics", name: "Boston Celtics", shortName: "Celtics", city: "Boston", abbr: "BOS", conference: "Eastern", division: "Atlantic", primary: "#007A33", secondary: "#FFFFFF", text: "#FFFFFF", championships: 18, founded: 1946 },
  { id: "nets", name: "Brooklyn Nets", shortName: "Nets", city: "Brooklyn", abbr: "BKN", conference: "Eastern", division: "Atlantic", primary: "#000000", secondary: "#FFFFFF", text: "#FFFFFF", championships: 0, founded: 1967 },
  { id: "knicks", name: "New York Knicks", shortName: "Knicks", city: "New York", abbr: "NYK", conference: "Eastern", division: "Atlantic", primary: "#006BB6", secondary: "#F58426", text: "#FFFFFF", championships: 2, founded: 1946 },
  { id: "76ers", name: "Philadelphia 76ers", shortName: "76ers", city: "Philadelphia", abbr: "PHI", conference: "Eastern", division: "Atlantic", primary: "#006BB6", secondary: "#ED174C", text: "#FFFFFF", championships: 3, founded: 1946 },
  { id: "raptors", name: "Toronto Raptors", shortName: "Raptors", city: "Toronto", abbr: "TOR", conference: "Eastern", division: "Atlantic", primary: "#CE1141", secondary: "#000000", text: "#FFFFFF", championships: 1, founded: 1995 },

  // Eastern — Central (5)
  { id: "bulls", name: "Chicago Bulls", shortName: "Bulls", city: "Chicago", abbr: "CHI", conference: "Eastern", division: "Central", primary: "#CE1141", secondary: "#000000", text: "#FFFFFF", championships: 6, founded: 1966 },
  { id: "cavaliers", name: "Cleveland Cavaliers", shortName: "Cavaliers", city: "Cleveland", abbr: "CLE", conference: "Eastern", division: "Central", primary: "#860038", secondary: "#FDBB30", text: "#FDBB30", championships: 1, founded: 1970 },
  { id: "pistons", name: "Detroit Pistons", shortName: "Pistons", city: "Detroit", abbr: "DET", conference: "Eastern", division: "Central", primary: "#C8102E", secondary: "#1D42BA", text: "#FFFFFF", championships: 3, founded: 1941 },
  { id: "pacers", name: "Indiana Pacers", shortName: "Pacers", city: "Indiana", abbr: "IND", conference: "Eastern", division: "Central", primary: "#002D62", secondary: "#FDBB30", text: "#FDBB30", championships: 0, founded: 1967 },
  { id: "bucks", name: "Milwaukee Bucks", shortName: "Bucks", city: "Milwaukee", abbr: "MIL", conference: "Eastern", division: "Central", primary: "#00471B", secondary: "#EEE1C6", text: "#EEE1C6", championships: 2, founded: 1968 },

  // Eastern — Southeast (5)
  { id: "hawks", name: "Atlanta Hawks", shortName: "Hawks", city: "Atlanta", abbr: "ATL", conference: "Eastern", division: "Southeast", primary: "#E03A3E", secondary: "#C1D32F", text: "#FFFFFF", championships: 1, founded: 1946 },
  { id: "hornets", name: "Charlotte Hornets", shortName: "Hornets", city: "Charlotte", abbr: "CHA", conference: "Eastern", division: "Southeast", primary: "#1D1160", secondary: "#00788C", text: "#FFFFFF", championships: 0, founded: 1988 },
  { id: "heat", name: "Miami Heat", shortName: "Heat", city: "Miami", abbr: "MIA", conference: "Eastern", division: "Southeast", primary: "#98002E", secondary: "#F9A01B", text: "#FFFFFF", championships: 3, founded: 1988 },
  { id: "magic", name: "Orlando Magic", shortName: "Magic", city: "Orlando", abbr: "ORL", conference: "Eastern", division: "Southeast", primary: "#0077C0", secondary: "#C4CED4", text: "#FFFFFF", championships: 0, founded: 1989 },
  { id: "wizards", name: "Washington Wizards", shortName: "Wizards", city: "Washington", abbr: "WAS", conference: "Eastern", division: "Southeast", primary: "#002B5C", secondary: "#E31837", text: "#FFFFFF", championships: 1, founded: 1961 },

  // Western — Northwest (5)
  { id: "nuggets", name: "Denver Nuggets", shortName: "Nuggets", city: "Denver", abbr: "DEN", conference: "Western", division: "Northwest", primary: "#0E2240", secondary: "#FEC524", text: "#FEC524", championships: 1, founded: 1967 },
  { id: "timberwolves", name: "Minnesota Timberwolves", shortName: "Timberwolves", city: "Minnesota", abbr: "MIN", conference: "Western", division: "Northwest", primary: "#0C2340", secondary: "#78BE20", text: "#FFFFFF", championships: 0, founded: 1989 },
  { id: "thunder", name: "Oklahoma City Thunder", shortName: "Thunder", city: "Oklahoma City", abbr: "OKC", conference: "Western", division: "Northwest", primary: "#007AC1", secondary: "#EF3B24", text: "#FFFFFF", championships: 1, founded: 1967 },
  { id: "trail-blazers", name: "Portland Trail Blazers", shortName: "Trail Blazers", city: "Portland", abbr: "POR", conference: "Western", division: "Northwest", primary: "#E03A3E", secondary: "#000000", text: "#FFFFFF", championships: 1, founded: 1970 },
  { id: "jazz", name: "Utah Jazz", shortName: "Jazz", city: "Utah", abbr: "UTA", conference: "Western", division: "Northwest", primary: "#002B5C", secondary: "#F9A01B", text: "#F9A01B", championships: 0, founded: 1974 },

  // Western — Pacific (5)
  { id: "warriors", name: "Golden State Warriors", shortName: "Warriors", city: "Golden State", abbr: "GSW", conference: "Western", division: "Pacific", primary: "#1D428A", secondary: "#FFC72C", text: "#FFC72C", championships: 7, founded: 1946 },
  { id: "clippers", name: "LA Clippers", shortName: "Clippers", city: "Los Angeles", abbr: "LAC", conference: "Western", division: "Pacific", primary: "#C8102E", secondary: "#1D428A", text: "#FFFFFF", championships: 0, founded: 1970 },
  { id: "lakers", name: "Los Angeles Lakers", shortName: "Lakers", city: "Los Angeles", abbr: "LAL", conference: "Western", division: "Pacific", primary: "#552583", secondary: "#FDB927", text: "#FDB927", championships: 17, founded: 1947 },
  { id: "suns", name: "Phoenix Suns", shortName: "Suns", city: "Phoenix", abbr: "PHX", conference: "Western", division: "Pacific", primary: "#1D1160", secondary: "#E56020", text: "#FFFFFF", championships: 0, founded: 1968 },
  { id: "kings", name: "Sacramento Kings", shortName: "Kings", city: "Sacramento", abbr: "SAC", conference: "Western", division: "Pacific", primary: "#5A2D81", secondary: "#63727A", text: "#FFFFFF", championships: 1, founded: 1923 },

  // Western — Southwest (5)
  { id: "mavericks", name: "Dallas Mavericks", shortName: "Mavericks", city: "Dallas", abbr: "DAL", conference: "Western", division: "Southwest", primary: "#00538C", secondary: "#002B5E", text: "#FFFFFF", championships: 1, founded: 1980 },
  { id: "rockets", name: "Houston Rockets", shortName: "Rockets", city: "Houston", abbr: "HOU", conference: "Western", division: "Southwest", primary: "#CE1141", secondary: "#C4CED4", text: "#FFFFFF", championships: 2, founded: 1967 },
  { id: "grizzlies", name: "Memphis Grizzlies", shortName: "Grizzlies", city: "Memphis", abbr: "MEM", conference: "Western", division: "Southwest", primary: "#12173F", secondary: "#5D76A9", text: "#FFFFFF", championships: 0, founded: 1995 },
  { id: "pelicans", name: "New Orleans Pelicans", shortName: "Pelicans", city: "New Orleans", abbr: "NOP", conference: "Western", division: "Southwest", primary: "#0C2340", secondary: "#C8102E", text: "#FFFFFF", championships: 0, founded: 2002 },
  { id: "spurs", name: "San Antonio Spurs", shortName: "Spurs", city: "San Antonio", abbr: "SAS", conference: "Western", division: "Southwest", primary: "#2E343B", secondary: "#C4CED4", text: "#FFFFFF", championships: 5, founded: 1967 },
];
