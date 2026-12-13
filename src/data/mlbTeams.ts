export type MlbLeague = "AL" | "NL";

export type MlbDivision =
  | "AL East"
  | "AL Central"
  | "AL West"
  | "NL East"
  | "NL Central"
  | "NL West";

export interface MlbTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  abbr: string;
  league: MlbLeague;
  leagueName: "American League" | "National League";
  division: MlbDivision;
  primary: string;
  secondary: string;
  text: string;
  worldSeries: number;
  founded: number;
}

export const MLB_LEAGUES: { id: MlbLeague; label: string }[] = [
  { id: "AL", label: "American League (AL)" },
  { id: "NL", label: "National League (NL)" },
];

export const MLB_DIVISIONS: { division: MlbDivision; league: MlbLeague }[] = [
  { division: "AL East", league: "AL" },
  { division: "AL Central", league: "AL" },
  { division: "AL West", league: "AL" },
  { division: "NL East", league: "NL" },
  { division: "NL Central", league: "NL" },
  { division: "NL West", league: "NL" },
];

export const ALL_MLB_TEAMS: MlbTeam[] = [
  // AL East (5)
  { id: "orioles", name: "Baltimore Orioles", shortName: "Orioles", city: "Baltimore", abbr: "BAL", league: "AL", leagueName: "American League", division: "AL East", primary: "#DF4601", secondary: "#000000", text: "#FFFFFF", worldSeries: 3, founded: 1901 },
  { id: "red-sox", name: "Boston Red Sox", shortName: "Red Sox", city: "Boston", abbr: "BOS", league: "AL", leagueName: "American League", division: "AL East", primary: "#BD3039", secondary: "#0C2340", text: "#FFFFFF", worldSeries: 9, founded: 1901 },
  { id: "yankees", name: "New York Yankees", shortName: "Yankees", city: "New York", abbr: "NYY", league: "AL", leagueName: "American League", division: "AL East", primary: "#132448", secondary: "#C4CED4", text: "#FFFFFF", worldSeries: 27, founded: 1901 },
  { id: "rays", name: "Tampa Bay Rays", shortName: "Rays", city: "Tampa Bay", abbr: "TB", league: "AL", leagueName: "American League", division: "AL East", primary: "#092C5C", secondary: "#8FBCE6", text: "#FFFFFF", worldSeries: 0, founded: 1998 },
  { id: "blue-jays", name: "Toronto Blue Jays", shortName: "Blue Jays", city: "Toronto", abbr: "TOR", league: "AL", leagueName: "American League", division: "AL East", primary: "#134A8E", secondary: "#E8291C", text: "#FFFFFF", worldSeries: 2, founded: 1977 },

  // AL Central (5)
  { id: "white-sox", name: "Chicago White Sox", shortName: "White Sox", city: "Chicago", abbr: "CWS", league: "AL", leagueName: "American League", division: "AL Central", primary: "#27251F", secondary: "#C4CED4", text: "#FFFFFF", worldSeries: 3, founded: 1901 },
  { id: "guardians", name: "Cleveland Guardians", shortName: "Guardians", city: "Cleveland", abbr: "CLE", league: "AL", leagueName: "American League", division: "AL Central", primary: "#0C2340", secondary: "#E31937", text: "#FFFFFF", worldSeries: 2, founded: 1901 },
  { id: "tigers", name: "Detroit Tigers", shortName: "Tigers", city: "Detroit", abbr: "DET", league: "AL", leagueName: "American League", division: "AL Central", primary: "#0C2340", secondary: "#FA4616", text: "#FFFFFF", worldSeries: 4, founded: 1901 },
  { id: "royals", name: "Kansas City Royals", shortName: "Royals", city: "Kansas City", abbr: "KC", league: "AL", leagueName: "American League", division: "AL Central", primary: "#004687", secondary: "#BD9B60", text: "#FFFFFF", worldSeries: 2, founded: 1969 },
  { id: "twins", name: "Minnesota Twins", shortName: "Twins", city: "Minnesota", abbr: "MIN", league: "AL", leagueName: "American League", division: "AL Central", primary: "#002B5C", secondary: "#D31145", text: "#FFFFFF", worldSeries: 3, founded: 1901 },

  // AL West (5)
  { id: "athletics", name: "Athletics", shortName: "Athletics", city: "Sacramento", abbr: "ATH", league: "AL", leagueName: "American League", division: "AL West", primary: "#003831", secondary: "#EFB21E", text: "#EFB21E", worldSeries: 9, founded: 1901 },
  { id: "astros", name: "Houston Astros", shortName: "Astros", city: "Houston", abbr: "HOU", league: "AL", leagueName: "American League", division: "AL West", primary: "#002D62", secondary: "#EB6E1F", text: "#FFFFFF", worldSeries: 2, founded: 1962 },
  { id: "angels", name: "Los Angeles Angels", shortName: "Angels", city: "Los Angeles", abbr: "LAA", league: "AL", leagueName: "American League", division: "AL West", primary: "#BA0021", secondary: "#003263", text: "#FFFFFF", worldSeries: 1, founded: 1961 },
  { id: "mariners", name: "Seattle Mariners", shortName: "Mariners", city: "Seattle", abbr: "SEA", league: "AL", leagueName: "American League", division: "AL West", primary: "#0C2C56", secondary: "#005C5C", text: "#FFFFFF", worldSeries: 0, founded: 1977 },
  { id: "rangers", name: "Texas Rangers", shortName: "Rangers", city: "Texas", abbr: "TEX", league: "AL", leagueName: "American League", division: "AL West", primary: "#003278", secondary: "#C0111F", text: "#FFFFFF", worldSeries: 1, founded: 1961 },

  // NL East (5)
  { id: "braves", name: "Atlanta Braves", shortName: "Braves", city: "Atlanta", abbr: "ATL", league: "NL", leagueName: "National League", division: "NL East", primary: "#CE1141", secondary: "#13274F", text: "#FFFFFF", worldSeries: 4, founded: 1871 },
  { id: "marlins", name: "Miami Marlins", shortName: "Marlins", city: "Miami", abbr: "MIA", league: "NL", leagueName: "National League", division: "NL East", primary: "#00A3E0", secondary: "#EF3340", text: "#FFFFFF", worldSeries: 2, founded: 1993 },
  { id: "mets", name: "New York Mets", shortName: "Mets", city: "New York", abbr: "NYM", league: "NL", leagueName: "National League", division: "NL East", primary: "#002D72", secondary: "#FF5910", text: "#FFFFFF", worldSeries: 2, founded: 1962 },
  { id: "phillies", name: "Philadelphia Phillies", shortName: "Phillies", city: "Philadelphia", abbr: "PHI", league: "NL", leagueName: "National League", division: "NL East", primary: "#E81828", secondary: "#002D72", text: "#FFFFFF", worldSeries: 2, founded: 1883 },
  { id: "nationals", name: "Washington Nationals", shortName: "Nationals", city: "Washington", abbr: "WSH", league: "NL", leagueName: "National League", division: "NL East", primary: "#AB0003", secondary: "#14225A", text: "#FFFFFF", worldSeries: 1, founded: 1969 },

  // NL Central (5)
  { id: "cubs", name: "Chicago Cubs", shortName: "Cubs", city: "Chicago", abbr: "CHC", league: "NL", leagueName: "National League", division: "NL Central", primary: "#0E3386", secondary: "#CC3433", text: "#FFFFFF", worldSeries: 3, founded: 1876 },
  { id: "reds", name: "Cincinnati Reds", shortName: "Reds", city: "Cincinnati", abbr: "CIN", league: "NL", leagueName: "National League", division: "NL Central", primary: "#C6011F", secondary: "#000000", text: "#FFFFFF", worldSeries: 5, founded: 1881 },
  { id: "brewers", name: "Milwaukee Brewers", shortName: "Brewers", city: "Milwaukee", abbr: "MIL", league: "NL", leagueName: "National League", division: "NL Central", primary: "#12284B", secondary: "#FFC52F", text: "#FFC52F", worldSeries: 0, founded: 1969 },
  { id: "pirates", name: "Pittsburgh Pirates", shortName: "Pirates", city: "Pittsburgh", abbr: "PIT", league: "NL", leagueName: "National League", division: "NL Central", primary: "#27251F", secondary: "#FDB827", text: "#FDB827", worldSeries: 5, founded: 1882 },
  { id: "cardinals", name: "St. Louis Cardinals", shortName: "Cardinals", city: "St. Louis", abbr: "STL", league: "NL", leagueName: "National League", division: "NL Central", primary: "#C41E3A", secondary: "#0C2340", text: "#FFFFFF", worldSeries: 11, founded: 1882 },

  // NL West (5)
  { id: "diamondbacks", name: "Arizona Diamondbacks", shortName: "Diamondbacks", city: "Arizona", abbr: "ARI", league: "NL", leagueName: "National League", division: "NL West", primary: "#A71930", secondary: "#E3D4AD", text: "#FFFFFF", worldSeries: 1, founded: 1998 },
  { id: "rockies", name: "Colorado Rockies", shortName: "Rockies", city: "Colorado", abbr: "COL", league: "NL", leagueName: "National League", division: "NL West", primary: "#33006F", secondary: "#C4CED4", text: "#FFFFFF", worldSeries: 0, founded: 1993 },
  { id: "dodgers", name: "Los Angeles Dodgers", shortName: "Dodgers", city: "Los Angeles", abbr: "LAD", league: "NL", leagueName: "National League", division: "NL West", primary: "#005A9C", secondary: "#EF3E42", text: "#FFFFFF", worldSeries: 8, founded: 1884 },
  { id: "padres", name: "San Diego Padres", shortName: "Padres", city: "San Diego", abbr: "SD", league: "NL", leagueName: "National League", division: "NL West", primary: "#2F241D", secondary: "#FFC425", text: "#FFC425", worldSeries: 0, founded: 1969 },
  { id: "giants", name: "San Francisco Giants", shortName: "Giants", city: "San Francisco", abbr: "SF", league: "NL", leagueName: "National League", division: "NL West", primary: "#FD5A1E", secondary: "#27251F", text: "#FFFFFF", worldSeries: 8, founded: 1883 },
];
