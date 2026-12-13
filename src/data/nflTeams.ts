export type NflConference = "AFC" | "NFC";

export type NflDivision =
  | "AFC East"
  | "AFC North"
  | "AFC South"
  | "AFC West"
  | "NFC East"
  | "NFC North"
  | "NFC South"
  | "NFC West";

export interface NflTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  abbr: string;
  conference: NflConference;
  division: NflDivision;
  primary: string;
  secondary: string;
  text: string;
  superBowls: number;
  founded: number;
}

export const NFL_CONFERENCES: NflConference[] = ["AFC", "NFC"];

export const NFL_DIVISIONS: { division: NflDivision; conference: NflConference }[] = [
  { division: "AFC East", conference: "AFC" },
  { division: "AFC North", conference: "AFC" },
  { division: "AFC South", conference: "AFC" },
  { division: "AFC West", conference: "AFC" },
  { division: "NFC East", conference: "NFC" },
  { division: "NFC North", conference: "NFC" },
  { division: "NFC South", conference: "NFC" },
  { division: "NFC West", conference: "NFC" },
];

export const ALL_NFL_TEAMS: NflTeam[] = [
  // AFC East (4)
  { id: "bills", name: "Buffalo Bills", shortName: "Bills", city: "Buffalo", abbr: "BUF", conference: "AFC", division: "AFC East", primary: "#00338D", secondary: "#C60C30", text: "#FFFFFF", superBowls: 0, founded: 1960 },
  { id: "dolphins", name: "Miami Dolphins", shortName: "Dolphins", city: "Miami", abbr: "MIA", conference: "AFC", division: "AFC East", primary: "#008E97", secondary: "#FC4C02", text: "#FFFFFF", superBowls: 2, founded: 1966 },
  { id: "patriots", name: "New England Patriots", shortName: "Patriots", city: "New England", abbr: "NE", conference: "AFC", division: "AFC East", primary: "#002244", secondary: "#C60C30", text: "#FFFFFF", superBowls: 6, founded: 1960 },
  { id: "jets", name: "New York Jets", shortName: "Jets", city: "New York", abbr: "NYJ", conference: "AFC", division: "AFC East", primary: "#125740", secondary: "#FFFFFF", text: "#FFFFFF", superBowls: 1, founded: 1960 },

  // AFC North (4)
  { id: "ravens", name: "Baltimore Ravens", shortName: "Ravens", city: "Baltimore", abbr: "BAL", conference: "AFC", division: "AFC North", primary: "#241773", secondary: "#9E7C0C", text: "#FFFFFF", superBowls: 2, founded: 1996 },
  { id: "bengals", name: "Cincinnati Bengals", shortName: "Bengals", city: "Cincinnati", abbr: "CIN", conference: "AFC", division: "AFC North", primary: "#FB4F14", secondary: "#000000", text: "#FFFFFF", superBowls: 0, founded: 1968 },
  { id: "browns", name: "Cleveland Browns", shortName: "Browns", city: "Cleveland", abbr: "CLE", conference: "AFC", division: "AFC North", primary: "#311D00", secondary: "#FF3C00", text: "#FFFFFF", superBowls: 0, founded: 1946 },
  { id: "steelers", name: "Pittsburgh Steelers", shortName: "Steelers", city: "Pittsburgh", abbr: "PIT", conference: "AFC", division: "AFC North", primary: "#101820", secondary: "#FFB612", text: "#FFB612", superBowls: 6, founded: 1933 },

  // AFC South (4)
  { id: "texans", name: "Houston Texans", shortName: "Texans", city: "Houston", abbr: "HOU", conference: "AFC", division: "AFC South", primary: "#03202F", secondary: "#A71930", text: "#FFFFFF", superBowls: 0, founded: 2002 },
  { id: "colts", name: "Indianapolis Colts", shortName: "Colts", city: "Indianapolis", abbr: "IND", conference: "AFC", division: "AFC South", primary: "#002C5F", secondary: "#A2AAAD", text: "#FFFFFF", superBowls: 2, founded: 1953 },
  { id: "jaguars", name: "Jacksonville Jaguars", shortName: "Jaguars", city: "Jacksonville", abbr: "JAX", conference: "AFC", division: "AFC South", primary: "#006778", secondary: "#D7A22A", text: "#FFFFFF", superBowls: 0, founded: 1995 },
  { id: "titans", name: "Tennessee Titans", shortName: "Titans", city: "Tennessee", abbr: "TEN", conference: "AFC", division: "AFC South", primary: "#0C2340", secondary: "#4B92DB", text: "#FFFFFF", superBowls: 0, founded: 1960 },

  // AFC West (4)
  { id: "broncos", name: "Denver Broncos", shortName: "Broncos", city: "Denver", abbr: "DEN", conference: "AFC", division: "AFC West", primary: "#FB4F14", secondary: "#002244", text: "#FFFFFF", superBowls: 3, founded: 1960 },
  { id: "chiefs", name: "Kansas City Chiefs", shortName: "Chiefs", city: "Kansas City", abbr: "KC", conference: "AFC", division: "AFC West", primary: "#E31837", secondary: "#FFB81C", text: "#FFFFFF", superBowls: 4, founded: 1960 },
  { id: "raiders", name: "Las Vegas Raiders", shortName: "Raiders", city: "Las Vegas", abbr: "LV", conference: "AFC", division: "AFC West", primary: "#000000", secondary: "#A5ACAF", text: "#FFFFFF", superBowls: 3, founded: 1960 },
  { id: "chargers", name: "Los Angeles Chargers", shortName: "Chargers", city: "Los Angeles", abbr: "LAC", conference: "AFC", division: "AFC West", primary: "#0080C6", secondary: "#FFC20E", text: "#FFFFFF", superBowls: 0, founded: 1960 },

  // NFC East (4)
  { id: "cowboys", name: "Dallas Cowboys", shortName: "Cowboys", city: "Dallas", abbr: "DAL", conference: "NFC", division: "NFC East", primary: "#041E42", secondary: "#869397", text: "#FFFFFF", superBowls: 5, founded: 1960 },
  { id: "giants", name: "New York Giants", shortName: "Giants", city: "New York", abbr: "NYG", conference: "NFC", division: "NFC East", primary: "#0B2265", secondary: "#A71930", text: "#FFFFFF", superBowls: 4, founded: 1925 },
  { id: "eagles", name: "Philadelphia Eagles", shortName: "Eagles", city: "Philadelphia", abbr: "PHI", conference: "NFC", division: "NFC East", primary: "#004C54", secondary: "#A5ACAF", text: "#FFFFFF", superBowls: 2, founded: 1933 },
  { id: "commanders", name: "Washington Commanders", shortName: "Commanders", city: "Washington", abbr: "WAS", conference: "NFC", division: "NFC East", primary: "#5A1414", secondary: "#FFB612", text: "#FFB612", superBowls: 3, founded: 1932 },

  // NFC North (4)
  { id: "bears", name: "Chicago Bears", shortName: "Bears", city: "Chicago", abbr: "CHI", conference: "NFC", division: "NFC North", primary: "#0B162A", secondary: "#C83803", text: "#FFFFFF", superBowls: 1, founded: 1920 },
  { id: "lions", name: "Detroit Lions", shortName: "Lions", city: "Detroit", abbr: "DET", conference: "NFC", division: "NFC North", primary: "#0076B6", secondary: "#B0B7BC", text: "#FFFFFF", superBowls: 0, founded: 1930 },
  { id: "packers", name: "Green Bay Packers", shortName: "Packers", city: "Green Bay", abbr: "GB", conference: "NFC", division: "NFC North", primary: "#203731", secondary: "#FFB612", text: "#FFB612", superBowls: 4, founded: 1919 },
  { id: "vikings", name: "Minnesota Vikings", shortName: "Vikings", city: "Minnesota", abbr: "MIN", conference: "NFC", division: "NFC North", primary: "#4F2683", secondary: "#FFC62F", text: "#FFFFFF", superBowls: 0, founded: 1961 },

  // NFC South (4)
  { id: "falcons", name: "Atlanta Falcons", shortName: "Falcons", city: "Atlanta", abbr: "ATL", conference: "NFC", division: "NFC South", primary: "#A71930", secondary: "#000000", text: "#FFFFFF", superBowls: 0, founded: 1966 },
  { id: "panthers", name: "Carolina Panthers", shortName: "Panthers", city: "Carolina", abbr: "CAR", conference: "NFC", division: "NFC South", primary: "#0085CA", secondary: "#101820", text: "#FFFFFF", superBowls: 0, founded: 1995 },
  { id: "saints", name: "New Orleans Saints", shortName: "Saints", city: "New Orleans", abbr: "NO", conference: "NFC", division: "NFC South", primary: "#101820", secondary: "#D3BC8D", text: "#D3BC8D", superBowls: 1, founded: 1967 },
  { id: "buccaneers", name: "Tampa Bay Buccaneers", shortName: "Buccaneers", city: "Tampa Bay", abbr: "TB", conference: "NFC", division: "NFC South", primary: "#D50A0A", secondary: "#34302B", text: "#FFFFFF", superBowls: 2, founded: 1976 },

  // NFC West (4)
  { id: "cardinals", name: "Arizona Cardinals", shortName: "Cardinals", city: "Arizona", abbr: "ARI", conference: "NFC", division: "NFC West", primary: "#97233F", secondary: "#FFB612", text: "#FFFFFF", superBowls: 0, founded: 1898 },
  { id: "rams", name: "Los Angeles Rams", shortName: "Rams", city: "Los Angeles", abbr: "LAR", conference: "NFC", division: "NFC West", primary: "#003594", secondary: "#FFA300", text: "#FFFFFF", superBowls: 2, founded: 1936 },
  { id: "49ers", name: "San Francisco 49ers", shortName: "49ers", city: "San Francisco", abbr: "SF", conference: "NFC", division: "NFC West", primary: "#AA0000", secondary: "#B3995D", text: "#FFFFFF", superBowls: 5, founded: 1946 },
  { id: "seahawks", name: "Seattle Seahawks", shortName: "Seahawks", city: "Seattle", abbr: "SEA", conference: "NFC", division: "NFC West", primary: "#002244", secondary: "#69BE28", text: "#FFFFFF", superBowls: 1, founded: 1976 },
];
