// Random song generator (Item #595, 2026-12-30): curated song catalog, filters,
// the no-repeat picker, search links and the songwriting word generator.
// Pure module (no DOM, no network) so it renders on the server, runs in the
// client and is covered by scripts/random-song-generator-regression.mjs.
//
// Catalog rules (public repo): facts only — title, artist, release year, genre,
// mood. No lyrics, no cover art, no audio. Listening goes through YouTube and
// Spotify *search* links, so we never host or embed copyrighted material.
// Year = original release year of the recording (album year for Taylor Swift).
import { createRng, drawUnique, type Rng } from "@/lib/randomGenerators";

export const SONG_GENRES = [
  { id: "pop", label: "Pop", emoji: "🎤" },
  { id: "rock", label: "Rock", emoji: "🎸" },
  { id: "hiphop", label: "Hip-Hop", emoji: "🎧" },
  { id: "rnb", label: "R&B & Soul", emoji: "🎷" },
  { id: "country", label: "Country", emoji: "🤠" },
  { id: "dance", label: "Dance & Electronic", emoji: "🪩" },
  { id: "indie", label: "Indie & Alternative", emoji: "🌙" },
  { id: "latin", label: "Latin", emoji: "💃" },
  { id: "kpop", label: "K-Pop", emoji: "💜" },
] as const;
export type SongGenre = (typeof SONG_GENRES)[number]["id"];

export const SONG_MOODS = [
  { id: "happy", label: "Happy", emoji: "😄" },
  { id: "chill", label: "Chill", emoji: "🌊" },
  { id: "sad", label: "Sad", emoji: "🌧️" },
  { id: "energetic", label: "Energetic", emoji: "⚡" },
  { id: "romantic", label: "Romantic", emoji: "💘" },
] as const;
export type SongMood = (typeof SONG_MOODS)[number]["id"];

export const SONG_DECADES = [1960, 1970, 1980, 1990, 2000, 2010, 2020] as const;
export type SongDecade = (typeof SONG_DECADES)[number];

export interface Song {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: SongGenre;
  moods: SongMood[];
  /** Only set for the Taylor Swift sub-mode, where fans pick by era. */
  album?: string;
}

type Row = [title: string, artist: string, year: number, genre: SongGenre, moods: string, album?: string];

const ROWS: Row[] = [
  // 1960s
  ["I Want to Hold Your Hand", "The Beatles", 1963, "rock", "happy romantic"],
  ["Hey Jude", "The Beatles", 1968, "rock", "chill happy"],
  ["Here Comes the Sun", "The Beatles", 1969, "rock", "happy chill"],
  ["(I Can't Get No) Satisfaction", "The Rolling Stones", 1965, "rock", "energetic"],
  ["Like a Rolling Stone", "Bob Dylan", 1965, "rock", "energetic"],
  ["Respect", "Aretha Franklin", 1967, "rnb", "energetic happy"],
  ["My Girl", "The Temptations", 1964, "rnb", "romantic happy"],
  ["Ain't No Mountain High Enough", "Marvin Gaye & Tammi Terrell", 1967, "rnb", "happy romantic"],
  ["(Sittin' On) The Dock of the Bay", "Otis Redding", 1968, "rnb", "chill sad"],
  ["I Heard It Through the Grapevine", "Marvin Gaye", 1968, "rnb", "sad"],
  ["Stand by Me", "Ben E. King", 1961, "rnb", "romantic chill"],
  ["Georgia on My Mind", "Ray Charles", 1960, "rnb", "chill sad"],
  ["Good Vibrations", "The Beach Boys", 1966, "pop", "happy"],
  ["Wouldn't It Be Nice", "The Beach Boys", 1966, "pop", "happy romantic"],
  ["Can't Help Falling in Love", "Elvis Presley", 1961, "pop", "romantic"],
  ["What a Wonderful World", "Louis Armstrong", 1967, "pop", "happy chill"],
  ["California Dreamin'", "The Mamas & the Papas", 1965, "pop", "chill"],
  ["Be My Baby", "The Ronettes", 1963, "pop", "romantic happy"],
  ["Sweet Caroline", "Neil Diamond", 1969, "pop", "happy"],
  ["Mrs. Robinson", "Simon & Garfunkel", 1968, "pop", "happy"],
  ["Purple Haze", "The Jimi Hendrix Experience", 1967, "rock", "energetic"],
  ["Light My Fire", "The Doors", 1967, "rock", "energetic"],
  ["Born to Be Wild", "Steppenwolf", 1968, "rock", "energetic"],
  ["Somebody to Love", "Jefferson Airplane", 1967, "rock", "energetic"],
  ["Space Oddity", "David Bowie", 1969, "rock", "chill sad"],
  ["Ring of Fire", "Johnny Cash", 1963, "country", "energetic romantic"],
  ["Crazy", "Patsy Cline", 1961, "country", "sad"],

  // 1970s
  ["Bohemian Rhapsody", "Queen", 1975, "rock", "energetic sad"],
  ["Don't Stop Me Now", "Queen", 1978, "rock", "happy energetic"],
  ["We Will Rock You", "Queen", 1977, "rock", "energetic"],
  ["Stairway to Heaven", "Led Zeppelin", 1971, "rock", "chill"],
  ["Hotel California", "Eagles", 1976, "rock", "chill"],
  ["Dreams", "Fleetwood Mac", 1977, "rock", "chill"],
  ["Go Your Own Way", "Fleetwood Mac", 1977, "rock", "energetic sad"],
  ["Landslide", "Fleetwood Mac", 1975, "rock", "sad chill"],
  ["Let It Be", "The Beatles", 1970, "rock", "chill"],
  ["Heroes", "David Bowie", 1977, "rock", "energetic romantic"],
  ["Born to Run", "Bruce Springsteen", 1975, "rock", "energetic"],
  ["Sweet Home Alabama", "Lynyrd Skynyrd", 1974, "rock", "happy"],
  ["Highway to Hell", "AC/DC", 1979, "rock", "energetic"],
  ["Wish You Were Here", "Pink Floyd", 1975, "rock", "sad chill"],
  ["Mr. Blue Sky", "Electric Light Orchestra", 1977, "rock", "happy"],
  ["Heart of Glass", "Blondie", 1979, "rock", "energetic"],
  ["American Pie", "Don McLean", 1971, "rock", "sad"],
  ["Dancing Queen", "ABBA", 1976, "pop", "happy energetic"],
  ["Mamma Mia", "ABBA", 1975, "pop", "happy"],
  ["Imagine", "John Lennon", 1971, "pop", "chill"],
  ["Piano Man", "Billy Joel", 1973, "pop", "sad chill"],
  ["Rocket Man", "Elton John", 1972, "pop", "chill sad"],
  ["Tiny Dancer", "Elton John", 1971, "pop", "chill romantic"],
  ["Superstition", "Stevie Wonder", 1972, "rnb", "energetic"],
  ["Let's Stay Together", "Al Green", 1971, "rnb", "romantic"],
  ["What's Going On", "Marvin Gaye", 1971, "rnb", "chill"],
  ["September", "Earth, Wind & Fire", 1978, "rnb", "happy energetic"],
  ["Lean on Me", "Bill Withers", 1972, "rnb", "chill happy"],
  ["Ain't No Sunshine", "Bill Withers", 1971, "rnb", "sad"],
  ["Stayin' Alive", "Bee Gees", 1977, "dance", "energetic"],
  ["I Will Survive", "Gloria Gaynor", 1978, "dance", "energetic"],
  ["Le Freak", "Chic", 1978, "dance", "happy energetic"],
  ["Jolene", "Dolly Parton", 1973, "country", "sad"],
  ["Take Me Home, Country Roads", "John Denver", 1971, "country", "happy chill"],
  ["Rapper's Delight", "The Sugarhill Gang", 1979, "hiphop", "happy energetic"],

  // 1980s
  ["Billie Jean", "Michael Jackson", 1983, "pop", "energetic"],
  ["Beat It", "Michael Jackson", 1983, "pop", "energetic"],
  ["Take On Me", "a-ha", 1985, "pop", "happy energetic"],
  ["Girls Just Want to Have Fun", "Cyndi Lauper", 1983, "pop", "happy"],
  ["Like a Prayer", "Madonna", 1989, "pop", "energetic"],
  ["When Doves Cry", "Prince", 1984, "pop", "sad"],
  ["Wake Me Up Before You Go-Go", "Wham!", 1984, "pop", "happy"],
  ["Careless Whisper", "George Michael", 1984, "pop", "romantic sad"],
  ["I Wanna Dance with Somebody (Who Loves Me)", "Whitney Houston", 1987, "pop", "happy energetic"],
  ["Running Up That Hill (A Deal with God)", "Kate Bush", 1985, "pop", "energetic"],
  ["Never Gonna Give You Up", "Rick Astley", 1987, "pop", "happy"],
  ["Sweet Child o' Mine", "Guns N' Roses", 1987, "rock", "energetic romantic"],
  ["Livin' on a Prayer", "Bon Jovi", 1986, "rock", "energetic"],
  ["Don't Stop Believin'", "Journey", 1981, "rock", "happy energetic"],
  ["Every Breath You Take", "The Police", 1983, "rock", "romantic"],
  ["Purple Rain", "Prince", 1984, "rock", "sad"],
  ["Africa", "Toto", 1982, "rock", "chill"],
  ["Don't You (Forget About Me)", "Simple Minds", 1985, "rock", "energetic"],
  ["With or Without You", "U2", 1987, "rock", "romantic"],
  ["Back in Black", "AC/DC", 1980, "rock", "energetic"],
  ["Another One Bites the Dust", "Queen", 1980, "rock", "energetic"],
  ["Under Pressure", "Queen & David Bowie", 1981, "rock", "energetic"],
  ["Jump", "Van Halen", 1984, "rock", "happy energetic"],
  ["Love Shack", "The B-52's", 1989, "rock", "happy"],
  ["Footloose", "Kenny Loggins", 1984, "rock", "energetic happy"],
  ["Eye of the Tiger", "Survivor", 1982, "rock", "energetic"],
  ["Tainted Love", "Soft Cell", 1981, "dance", "energetic"],
  ["Blue Monday", "New Order", 1983, "dance", "energetic"],
  ["Sweet Dreams (Are Made of This)", "Eurythmics", 1983, "dance", "chill"],
  ["Walk This Way", "Run-D.M.C. & Aerosmith", 1986, "hiphop", "energetic"],
  ["Fight the Power", "Public Enemy", 1989, "hiphop", "energetic"],
  ["The Message", "Grandmaster Flash and the Furious Five", 1982, "hiphop", "chill"],
  ["Islands in the Stream", "Kenny Rogers & Dolly Parton", 1983, "country", "romantic happy"],
  ["9 to 5", "Dolly Parton", 1980, "country", "happy energetic"],
  ["Fast Car", "Tracy Chapman", 1988, "indie", "sad"],
  ["Just Like Heaven", "The Cure", 1987, "indie", "romantic happy"],
  ["There Is a Light That Never Goes Out", "The Smiths", 1986, "indie", "sad romantic"],
  ["Once in a Lifetime", "Talking Heads", 1980, "indie", "energetic"],

  // 1990s
  ["Smells Like Teen Spirit", "Nirvana", 1991, "rock", "energetic"],
  ["Wonderwall", "Oasis", 1995, "rock", "chill romantic"],
  ["Don't Look Back in Anger", "Oasis", 1996, "rock", "chill"],
  ["Zombie", "The Cranberries", 1994, "rock", "sad energetic"],
  ["Linger", "The Cranberries", 1993, "rock", "sad romantic"],
  ["Black Hole Sun", "Soundgarden", 1994, "rock", "sad"],
  ["Basket Case", "Green Day", 1994, "rock", "energetic"],
  ["Everlong", "Foo Fighters", 1997, "rock", "energetic romantic"],
  ["Under the Bridge", "Red Hot Chili Peppers", 1992, "rock", "sad chill"],
  ["Iris", "Goo Goo Dolls", 1998, "rock", "romantic"],
  ["Ironic", "Alanis Morissette", 1996, "rock", "chill"],
  ["Creep", "Radiohead", 1992, "indie", "sad"],
  ["Karma Police", "Radiohead", 1997, "indie", "sad chill"],
  ["Losing My Religion", "R.E.M.", 1991, "indie", "sad"],
  ["Bitter Sweet Symphony", "The Verve", 1997, "indie", "chill"],
  ["Song 2", "Blur", 1997, "indie", "energetic"],
  ["...Baby One More Time", "Britney Spears", 1998, "pop", "energetic"],
  ["Wannabe", "Spice Girls", 1996, "pop", "happy energetic"],
  ["I Want It That Way", "Backstreet Boys", 1999, "pop", "romantic"],
  ["Torn", "Natalie Imbruglia", 1997, "pop", "sad"],
  ["I Will Always Love You", "Whitney Houston", 1992, "pop", "romantic sad"],
  ["My Heart Will Go On", "Celine Dion", 1997, "pop", "romantic"],
  ["Truly Madly Deeply", "Savage Garden", 1997, "pop", "romantic"],
  ["MMMBop", "Hanson", 1997, "pop", "happy"],
  ["All I Want for Christmas Is You", "Mariah Carey", 1994, "pop", "happy romantic"],
  ["No Scrubs", "TLC", 1999, "rnb", "energetic"],
  ["Waterfalls", "TLC", 1995, "rnb", "chill"],
  ["No Diggity", "Blackstreet", 1996, "rnb", "chill"],
  ["Juicy", "The Notorious B.I.G.", 1994, "hiphop", "happy"],
  ["California Love", "2Pac", 1995, "hiphop", "energetic happy"],
  ["Nuthin' but a 'G' Thang", "Dr. Dre", 1992, "hiphop", "chill"],
  ["Gangsta's Paradise", "Coolio", 1995, "hiphop", "sad"],
  ["C.R.E.A.M.", "Wu-Tang Clan", 1994, "hiphop", "chill"],
  ["Doo Wop (That Thing)", "Lauryn Hill", 1998, "hiphop", "energetic"],
  ["Killing Me Softly with His Song", "Fugees", 1996, "hiphop", "chill romantic"],
  ["Vogue", "Madonna", 1990, "dance", "energetic"],
  ["Rhythm Is a Dancer", "Snap!", 1992, "dance", "energetic"],
  ["Around the World", "Daft Punk", 1997, "dance", "energetic happy"],
  ["Blue (Da Ba Dee)", "Eiffel 65", 1998, "dance", "happy"],
  ["Sandstorm", "Darude", 1999, "dance", "energetic"],
  ["Friends in Low Places", "Garth Brooks", 1990, "country", "happy"],
  ["Achy Breaky Heart", "Billy Ray Cyrus", 1992, "country", "happy"],
  ["You're Still the One", "Shania Twain", 1998, "country", "romantic"],
  ["Livin' la Vida Loca", "Ricky Martin", 1999, "latin", "energetic happy"],
  ["Bidi Bidi Bom Bom", "Selena", 1994, "latin", "happy"],
  ["Smooth", "Santana feat. Rob Thomas", 1999, "latin", "energetic romantic"],

  // 2000s
  ["Crazy in Love", "Beyoncé feat. Jay-Z", 2003, "rnb", "energetic romantic"],
  ["Single Ladies (Put a Ring on It)", "Beyoncé", 2008, "rnb", "energetic happy"],
  ["Irreplaceable", "Beyoncé", 2006, "rnb", "sad"],
  ["Yeah!", "Usher feat. Lil Jon & Ludacris", 2004, "rnb", "energetic"],
  ["No One", "Alicia Keys", 2007, "rnb", "romantic"],
  ["Fallin'", "Alicia Keys", 2001, "rnb", "sad romantic"],
  ["Rehab", "Amy Winehouse", 2006, "rnb", "energetic"],
  ["Hey Ya!", "Outkast", 2003, "hiphop", "happy energetic"],
  ["Ms. Jackson", "Outkast", 2000, "hiphop", "chill sad"],
  ["In da Club", "50 Cent", 2003, "hiphop", "energetic"],
  ["Lose Yourself", "Eminem", 2002, "hiphop", "energetic"],
  ["Gold Digger", "Kanye West feat. Jamie Foxx", 2005, "hiphop", "happy energetic"],
  ["Stronger", "Kanye West", 2007, "hiphop", "energetic"],
  ["Hot in Herre", "Nelly", 2002, "hiphop", "energetic"],
  ["Umbrella", "Rihanna feat. Jay-Z", 2007, "pop", "romantic"],
  ["Toxic", "Britney Spears", 2004, "pop", "energetic"],
  ["Hollaback Girl", "Gwen Stefani", 2005, "pop", "energetic"],
  ["Since U Been Gone", "Kelly Clarkson", 2004, "pop", "energetic"],
  ["Bad Romance", "Lady Gaga", 2009, "pop", "energetic"],
  ["Poker Face", "Lady Gaga", 2008, "pop", "energetic"],
  ["I Gotta Feeling", "The Black Eyed Peas", 2009, "pop", "happy energetic"],
  ["Party in the U.S.A.", "Miley Cyrus", 2009, "pop", "happy"],
  ["Complicated", "Avril Lavigne", 2002, "pop", "sad"],
  ["Bleeding Love", "Leona Lewis", 2007, "pop", "romantic sad"],
  ["Mr. Brightside", "The Killers", 2004, "indie", "energetic"],
  ["Yellow", "Coldplay", 2000, "indie", "romantic chill"],
  ["Fix You", "Coldplay", 2005, "indie", "sad"],
  ["Viva la Vida", "Coldplay", 2008, "indie", "happy energetic"],
  ["Take Me Out", "Franz Ferdinand", 2004, "indie", "energetic"],
  ["Chasing Cars", "Snow Patrol", 2006, "indie", "romantic chill"],
  ["Float On", "Modest Mouse", 2004, "indie", "happy"],
  ["Hey There Delilah", "Plain White T's", 2006, "indie", "romantic"],
  ["Electric Feel", "MGMT", 2008, "indie", "chill"],
  ["Seven Nation Army", "The White Stripes", 2003, "rock", "energetic"],
  ["Boulevard of Broken Dreams", "Green Day", 2004, "rock", "sad"],
  ["Numb", "Linkin Park", 2003, "rock", "sad energetic"],
  ["In the End", "Linkin Park", 2001, "rock", "sad energetic"],
  ["One More Time", "Daft Punk", 2000, "dance", "happy energetic"],
  ["Harder, Better, Faster, Stronger", "Daft Punk", 2001, "dance", "energetic"],
  ["Hips Don't Lie", "Shakira feat. Wyclef Jean", 2006, "latin", "energetic happy"],
  ["Gasolina", "Daddy Yankee", 2004, "latin", "energetic"],
  ["Before He Cheats", "Carrie Underwood", 2006, "country", "energetic"],
  ["Need You Now", "Lady Antebellum", 2009, "country", "romantic sad"],

  // 2010s
  ["Rolling in the Deep", "Adele", 2010, "pop", "energetic sad"],
  ["Someone Like You", "Adele", 2011, "pop", "sad"],
  ["Hello", "Adele", 2015, "pop", "sad"],
  ["Uptown Funk", "Mark Ronson feat. Bruno Mars", 2014, "pop", "happy energetic"],
  ["Happy", "Pharrell Williams", 2013, "pop", "happy"],
  ["Call Me Maybe", "Carly Rae Jepsen", 2011, "pop", "happy romantic"],
  ["Shape of You", "Ed Sheeran", 2017, "pop", "romantic energetic"],
  ["Thinking Out Loud", "Ed Sheeran", 2014, "pop", "romantic"],
  ["Perfect", "Ed Sheeran", 2017, "pop", "romantic"],
  ["Sorry", "Justin Bieber", 2015, "pop", "energetic"],
  ["Love Yourself", "Justin Bieber", 2015, "pop", "chill"],
  ["Roar", "Katy Perry", 2013, "pop", "energetic happy"],
  ["Firework", "Katy Perry", 2010, "pop", "happy energetic"],
  ["Teenage Dream", "Katy Perry", 2010, "pop", "romantic happy"],
  ["Stay with Me", "Sam Smith", 2014, "pop", "sad"],
  ["New Rules", "Dua Lipa", 2017, "pop", "energetic"],
  ["Don't Start Now", "Dua Lipa", 2019, "pop", "energetic happy"],
  ["bad guy", "Billie Eilish", 2019, "pop", "energetic"],
  ["Blinding Lights", "The Weeknd", 2019, "pop", "energetic"],
  ["Can't Feel My Face", "The Weeknd", 2015, "pop", "energetic"],
  ["Royals", "Lorde", 2013, "indie", "chill"],
  ["Somebody That I Used to Know", "Gotye feat. Kimbra", 2011, "indie", "sad"],
  ["Pumped Up Kicks", "Foster the People", 2010, "indie", "chill"],
  ["Riptide", "Vance Joy", 2013, "indie", "happy"],
  ["Ho Hey", "The Lumineers", 2012, "indie", "happy romantic"],
  ["Do I Wanna Know?", "Arctic Monkeys", 2013, "indie", "chill"],
  ["Take Me to Church", "Hozier", 2013, "indie", "energetic"],
  ["Ocean Eyes", "Billie Eilish", 2016, "indie", "chill romantic"],
  ["Motion Sickness", "Phoebe Bridgers", 2017, "indie", "sad"],
  ["Video Games", "Lana Del Rey", 2011, "indie", "sad romantic"],
  ["Radioactive", "Imagine Dragons", 2012, "rock", "energetic"],
  ["Believer", "Imagine Dragons", 2017, "rock", "energetic"],
  ["Lonely Boy", "The Black Keys", 2011, "rock", "energetic happy"],
  ["Hotline Bling", "Drake", 2015, "hiphop", "chill"],
  ["God's Plan", "Drake", 2018, "hiphop", "chill happy"],
  ["HUMBLE.", "Kendrick Lamar", 2017, "hiphop", "energetic"],
  ["Alright", "Kendrick Lamar", 2015, "hiphop", "happy energetic"],
  ["Old Town Road", "Lil Nas X", 2018, "hiphop", "happy"],
  ["Sicko Mode", "Travis Scott", 2018, "hiphop", "energetic"],
  ["Thrift Shop", "Macklemore & Ryan Lewis feat. Wanz", 2012, "hiphop", "happy"],
  ["Redbone", "Childish Gambino", 2016, "rnb", "chill"],
  ["Thinkin Bout You", "Frank Ocean", 2012, "rnb", "romantic sad"],
  ["Pink + White", "Frank Ocean", 2016, "rnb", "chill"],
  ["The Hills", "The Weeknd", 2015, "rnb", "sad"],
  ["Get Lucky", "Daft Punk feat. Pharrell Williams & Nile Rodgers", 2013, "dance", "happy"],
  ["Titanium", "David Guetta feat. Sia", 2011, "dance", "energetic"],
  ["Wake Me Up", "Avicii", 2013, "dance", "happy energetic"],
  ["Levels", "Avicii", 2011, "dance", "energetic happy"],
  ["Lean On", "Major Lazer & DJ Snake feat. MØ", 2015, "dance", "energetic"],
  ["Closer", "The Chainsmokers feat. Halsey", 2016, "dance", "romantic chill"],
  ["Dancing On My Own", "Robyn", 2010, "dance", "sad energetic"],
  ["Despacito", "Luis Fonsi feat. Daddy Yankee", 2017, "latin", "romantic energetic"],
  ["Bailando", "Enrique Iglesias feat. Descemer Bueno & Gente de Zona", 2014, "latin", "happy energetic"],
  ["Mi Gente", "J Balvin & Willy William", 2017, "latin", "energetic"],
  ["I Like It", "Cardi B, Bad Bunny & J Balvin", 2018, "latin", "happy energetic"],
  ["Cruise", "Florida Georgia Line", 2012, "country", "happy"],
  ["Body Like a Back Road", "Sam Hunt", 2017, "country", "romantic"],
  ["Die a Happy Man", "Thomas Rhett", 2015, "country", "romantic"],
  ["Gangnam Style", "PSY", 2012, "kpop", "energetic happy"],
  ["DNA", "BTS", 2017, "kpop", "energetic"],
  ["Boy With Luv", "BTS feat. Halsey", 2019, "kpop", "happy romantic"],
  ["DDU-DU DDU-DU", "BLACKPINK", 2018, "kpop", "energetic"],
  ["Cheer Up", "TWICE", 2016, "kpop", "happy"],

  // 2020s
  ["drivers license", "Olivia Rodrigo", 2021, "pop", "sad"],
  ["good 4 u", "Olivia Rodrigo", 2021, "pop", "energetic"],
  ["vampire", "Olivia Rodrigo", 2023, "pop", "sad"],
  ["As It Was", "Harry Styles", 2022, "pop", "chill sad"],
  ["Levitating", "Dua Lipa", 2020, "pop", "happy energetic"],
  ["Flowers", "Miley Cyrus", 2023, "pop", "happy"],
  ["Espresso", "Sabrina Carpenter", 2024, "pop", "happy"],
  ["Please Please Please", "Sabrina Carpenter", 2024, "pop", "romantic"],
  ["Good Luck, Babe!", "Chappell Roan", 2024, "pop", "sad energetic"],
  ["Pink Pony Club", "Chappell Roan", 2020, "pop", "energetic happy"],
  ["Birds of a Feather", "Billie Eilish", 2024, "pop", "romantic"],
  ["Die With A Smile", "Lady Gaga & Bruno Mars", 2024, "pop", "romantic"],
  ["Sunroof", "Nicky Youre & dazy", 2021, "pop", "happy"],
  ["Golden Hour", "JVKE", 2022, "pop", "romantic"],
  ["Heat Waves", "Glass Animals", 2020, "indie", "chill sad"],
  ["Stick Season", "Noah Kahan", 2022, "indie", "sad"],
  ["Good Days", "SZA", 2020, "rnb", "chill"],
  ["Saturn", "SZA", 2024, "rnb", "chill"],
  ["Leave the Door Open", "Silk Sonic", 2021, "rnb", "romantic"],
  ["Not Like Us", "Kendrick Lamar", 2024, "hiphop", "energetic"],
  ["Industry Baby", "Lil Nas X & Jack Harlow", 2021, "hiphop", "energetic happy"],
  ["Paint The Town Red", "Doja Cat", 2023, "hiphop", "energetic"],
  ["Lovin On Me", "Jack Harlow", 2023, "hiphop", "happy"],
  ["Houdini", "Dua Lipa", 2023, "dance", "energetic"],
  ["Padam Padam", "Kylie Minogue", 2023, "dance", "happy energetic"],
  ["Dynamite", "BTS", 2020, "kpop", "happy energetic"],
  ["Butter", "BTS", 2021, "kpop", "happy"],
  ["Seven", "Jung Kook feat. Latto", 2023, "kpop", "romantic"],
  ["Pink Venom", "BLACKPINK", 2022, "kpop", "energetic"],
  ["Hype Boy", "NewJeans", 2022, "kpop", "happy"],
  ["Super Shy", "NewJeans", 2023, "kpop", "happy chill"],
  ["APT.", "ROSÉ & Bruno Mars", 2024, "kpop", "happy energetic"],
  ["Tití Me Preguntó", "Bad Bunny", 2022, "latin", "energetic"],
  ["Dákiti", "Bad Bunny & Jhay Cortez", 2020, "latin", "chill"],
  ["Ella Baila Sola", "Eslabon Armado & Peso Pluma", 2023, "latin", "romantic"],
  ["TQG", "KAROL G & Shakira", 2023, "latin", "energetic"],
  ["Pepas", "Farruko", 2021, "latin", "energetic"],
  ["Last Night", "Morgan Wallen", 2023, "country", "sad"],
  ["Fast Car", "Luke Combs", 2023, "country", "sad"],
  ["I Had Some Help", "Post Malone feat. Morgan Wallen", 2024, "country", "energetic"],
  ["Tennessee Orange", "Megan Moroney", 2022, "country", "romantic"],

  // Taylor Swift (year = album year)
  ["Tim McGraw", "Taylor Swift", 2006, "country", "sad romantic", "Taylor Swift"],
  ["Teardrops on My Guitar", "Taylor Swift", 2006, "country", "sad", "Taylor Swift"],
  ["Our Song", "Taylor Swift", 2006, "country", "happy romantic", "Taylor Swift"],
  ["Love Story", "Taylor Swift", 2008, "country", "romantic", "Fearless"],
  ["You Belong with Me", "Taylor Swift", 2008, "country", "romantic happy", "Fearless"],
  ["Fifteen", "Taylor Swift", 2008, "country", "sad", "Fearless"],
  ["Mine", "Taylor Swift", 2010, "country", "romantic happy", "Speak Now"],
  ["Back to December", "Taylor Swift", 2010, "country", "sad", "Speak Now"],
  ["Mean", "Taylor Swift", 2010, "country", "happy", "Speak Now"],
  ["Enchanted", "Taylor Swift", 2010, "country", "romantic", "Speak Now"],
  ["We Are Never Ever Getting Back Together", "Taylor Swift", 2012, "pop", "happy energetic", "Red"],
  ["I Knew You Were Trouble", "Taylor Swift", 2012, "pop", "energetic", "Red"],
  ["All Too Well", "Taylor Swift", 2012, "country", "sad", "Red"],
  ["22", "Taylor Swift", 2012, "pop", "happy energetic", "Red"],
  ["Red", "Taylor Swift", 2012, "country", "romantic energetic", "Red"],
  ["Shake It Off", "Taylor Swift", 2014, "pop", "happy energetic", "1989"],
  ["Blank Space", "Taylor Swift", 2014, "pop", "energetic", "1989"],
  ["Style", "Taylor Swift", 2014, "pop", "romantic chill", "1989"],
  ["Bad Blood", "Taylor Swift", 2014, "pop", "energetic", "1989"],
  ["Wildest Dreams", "Taylor Swift", 2014, "pop", "romantic chill", "1989"],
  ["Out of the Woods", "Taylor Swift", 2014, "pop", "energetic", "1989"],
  ["Look What You Made Me Do", "Taylor Swift", 2017, "pop", "energetic", "reputation"],
  ["Delicate", "Taylor Swift", 2017, "pop", "romantic chill", "reputation"],
  ["Getaway Car", "Taylor Swift", 2017, "pop", "energetic", "reputation"],
  ["...Ready for It?", "Taylor Swift", 2017, "pop", "energetic", "reputation"],
  ["Lover", "Taylor Swift", 2019, "pop", "romantic chill", "Lover"],
  ["Cruel Summer", "Taylor Swift", 2019, "pop", "energetic romantic", "Lover"],
  ["The Archer", "Taylor Swift", 2019, "pop", "sad chill", "Lover"],
  ["cardigan", "Taylor Swift", 2020, "indie", "sad chill", "folklore"],
  ["august", "Taylor Swift", 2020, "indie", "romantic chill", "folklore"],
  ["the 1", "Taylor Swift", 2020, "indie", "chill sad", "folklore"],
  ["betty", "Taylor Swift", 2020, "indie", "romantic sad", "folklore"],
  ["willow", "Taylor Swift", 2020, "indie", "romantic chill", "evermore"],
  ["Anti-Hero", "Taylor Swift", 2022, "pop", "chill sad", "Midnights"],
  ["Lavender Haze", "Taylor Swift", 2022, "pop", "romantic chill", "Midnights"],
  ["Karma", "Taylor Swift", 2022, "pop", "happy energetic", "Midnights"],
  ["Bejeweled", "Taylor Swift", 2022, "pop", "happy energetic", "Midnights"],
  ["I Can Do It With a Broken Heart", "Taylor Swift", 2024, "pop", "energetic sad", "The Tortured Poets Department"],
  ["So Long, London", "Taylor Swift", 2024, "pop", "sad", "The Tortured Poets Department"],
  ["Down Bad", "Taylor Swift", 2024, "pop", "sad", "The Tortured Poets Department"],
  ["The Fate of Ophelia", "Taylor Swift", 2025, "pop", "romantic energetic", "The Life of a Showgirl"],
];

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const SONGS: readonly Song[] = ROWS.map(([title, artist, year, genre, moods, album]) => ({
  id: `${slugify(title)}--${slugify(artist.split(/ feat\. | & |, /)[0])}`,
  title,
  artist,
  year,
  genre,
  moods: moods.split(" ") as SongMood[],
  ...(album ? { album } : {}),
}));

const BY_ID = new Map(SONGS.map((s) => [s.id, s]));
export const getSong = (id: string): Song | undefined => BY_ID.get(id);

export const TAYLOR_SWIFT = "Taylor Swift";
export const TAYLOR_SWIFT_ALBUMS: readonly string[] = [
  ...new Set(SONGS.filter((s) => s.album).map((s) => s.album as string)),
];

/** Lead artist for the artist filter ("Beyoncé feat. Jay-Z" → "Beyoncé"). */
export function leadArtist(song: Song): string {
  return song.artist.split(/ feat\. /)[0];
}

/** Artists with at least `min` songs, most songs first — the artist dropdown. */
export function topArtists(min = 3): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const s of SONGS) counts.set(leadArtist(s), (counts.get(leadArtist(s)) ?? 0) + 1);
  return [...counts.entries()]
    .filter(([, n]) => n >= min)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export const decadeOf = (year: number): SongDecade => (Math.floor(year / 10) * 10) as SongDecade;
export const decadeLabel = (d: number): string => `${d}s`;
export const genreMeta = (id: SongGenre) => SONG_GENRES.find((g) => g.id === id)!;
export const moodMeta = (id: SongMood) => SONG_MOODS.find((m) => m.id === id)!;

export interface SongFilters {
  decades: SongDecade[];
  genres: SongGenre[];
  moods: SongMood[];
  /** "" = any artist. */
  artist: string;
  /** Taylor Swift era filter; only applied when artist is Taylor Swift. */
  albums: string[];
}

export const DEFAULT_SONG_FILTERS: SongFilters = { decades: [], genres: [], moods: [], artist: "", albums: [] };

export function filterSongs(f: SongFilters): Song[] {
  return SONGS.filter(
    (s) =>
      (!f.decades.length || f.decades.includes(decadeOf(s.year))) &&
      (!f.genres.length || f.genres.includes(s.genre)) &&
      (!f.moods.length || s.moods.some((m) => f.moods.includes(m))) &&
      (!f.artist || leadArtist(s) === f.artist || s.artist.includes(f.artist)) &&
      (!(f.artist === TAYLOR_SWIFT && f.albums.length) || f.albums.includes(s.album ?? "")),
  );
}

export const MAX_SONGS_PER_ROLL = 10;

export interface SongRoll {
  songs: Song[];
  used: string[];
  /** True when the filtered pool ran out and the no-repeat list was reset. */
  cycled: boolean;
  poolSize: number;
}

/** Draw up to `count` songs from the filtered pool without repeating songs already seen. */
export function rollSongs(f: SongFilters, count: number, used: readonly string[], rng: Rng): SongRoll {
  const pool = filterSongs(f);
  const n = Math.max(1, Math.min(MAX_SONGS_PER_ROLL, Math.floor(count) || 1));
  if (!pool.length) return { songs: [], used: [...used], cycled: false, poolSize: 0 };
  // Scope the no-repeat list to this pool so changing filters never blocks a fresh pool.
  const poolIds = new Set(pool.map((s) => s.id));
  const draw = drawUnique(pool, n, (s) => s.id, used.filter((id) => poolIds.has(id)), rng);
  const outside = used.filter((id) => !poolIds.has(id));
  return { songs: draw.picks, used: [...outside, ...draw.used], cycled: draw.cycled, poolSize: pool.length };
}

export const searchQuery = (s: Song) => `${s.title} ${leadArtist(s)}`;
export const youtubeSearchUrl = (s: Song) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery(s))}`;
export const spotifySearchUrl = (s: Song) => `https://open.spotify.com/search/${encodeURIComponent(searchQuery(s))}`;

export function formatSongLine(s: Song): string {
  return `${s.title} — ${s.artist} (${s.year}${s.album ? `, ${s.album}` : ""})`;
}

export function formatSongList(songs: readonly Song[]): string {
  return songs.map((s, i) => `${i + 1}. ${formatSongLine(s)}`).join("\n");
}

/** ?songs=id1,id2 share links restore the exact list. */
export function songsFromSearch(search: string): Song[] {
  const raw = new URLSearchParams(search).get("songs");
  if (!raw) return [];
  return raw
    .split(",")
    .map((id) => BY_ID.get(id.trim()))
    .filter((s): s is Song => Boolean(s))
    .slice(0, MAX_SONGS_PER_ROLL);
}

export function shareSearch(songs: readonly Song[]): string {
  return `?songs=${songs.map((s) => s.id).join(",")}`;
}

// ---------------------------------------------------------------------------
// Song word generator ("random word generator for songs"). In-house word
// lists: single common English words and our own two-word title templates,
// no lyrics or real song titles.
// ---------------------------------------------------------------------------
export const SONG_WORD_BANKS = [
  {
    id: "imagery",
    label: "Imagery",
    emoji: "🌅",
    words: [
      "neon", "headlights", "polaroid", "satellite", "porch light", "rearview", "wildfire", "paper planes", "moonlight",
      "skyline", "static", "glitter", "thunder", "lighthouse", "ocean", "highway", "velvet", "embers", "frost", "cassette",
      "ferris wheel", "streetlight", "rain", "gold", "shadow", "mirror", "compass", "bonfire", "orchard", "comet",
      "stained glass", "snow globe", "sunburn", "tide", "ribbon", "matchstick", "lantern", "horizon", "chrome", "daisy",
    ],
  },
  {
    id: "feelings",
    label: "Feelings",
    emoji: "💗",
    words: [
      "restless", "homesick", "fearless", "electric", "bittersweet", "golden", "reckless", "tender", "hollow", "giddy",
      "nostalgic", "brave", "lonely", "wide awake", "lovesick", "hopeful", "jealous", "weightless", "stubborn", "grateful",
      "nervous", "free", "haunted", "dizzy", "content", "heartsick", "wild", "patient", "invincible", "fragile",
    ],
  },
  {
    id: "actions",
    label: "Actions",
    emoji: "🏃",
    words: [
      "run", "fall", "chase", "drive", "dance", "hold on", "let go", "burn", "breathe", "wait", "whisper", "shout",
      "spin", "climb", "drift", "break", "fly", "hide", "follow", "rewind", "glow", "carry", "unravel", "collide",
      "wander", "promise", "forgive", "remember", "ignite", "surrender",
    ],
  },
  {
    id: "places",
    label: "Places & Time",
    emoji: "🗺️",
    words: [
      "midnight", "summer", "the backseat", "the rooftop", "the kitchen floor", "a small town", "city lights", "Sunday morning",
      "last call", "December", "the coast", "the hallway", "the dance floor", "the train station", "the motel", "the parking lot",
      "golden hour", "the suburbs", "the first snow", "2 a.m.", "the bleachers", "an empty room", "the county fair",
      "a red light", "the shoreline", "a long drive", "high school", "the attic", "a rainy Tuesday", "the airport",
    ],
  },
] as const;
export type SongWordBank = (typeof SONG_WORD_BANKS)[number]["id"];

const TITLE_TEMPLATES: ((p: (bank: SongWordBank) => string) => string)[] = [
  (p) => `${cap(p("feelings"))} ${cap(p("imagery"))}`,
  (p) => `${cap(p("imagery"))} at ${cap(p("places"))}`,
  (p) => `${cap(p("actions"))} Like ${cap(p("imagery"))}`,
  (p) => `${cap(p("feelings"))} in ${cap(p("places"))}`,
  (p) => `Don't ${cap(p("actions"))}`,
  (p) => `${cap(p("imagery"))} & ${cap(p("imagery"))}`,
];

const SMALL_WORDS = new Set(["a", "an", "the", "at", "in", "on", "of", "like"]);

/** Title case for one slot; articles stay lowercase (the template capitalizes the first word). */
function cap(phrase: string): string {
  return phrase
    .split(" ")
    .map((w) => (SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

export interface SongWordSet {
  words: { word: string; bank: SongWordBank }[];
  titles: string[];
  prompt: string;
}

export const MAX_SONG_WORDS = 20;

/** 1–20 random songwriting words from the chosen banks, plus 3 title sparks and a writing prompt. */
export function generateSongWords(count: number, banks: readonly SongWordBank[], rng: Rng): SongWordSet {
  const active = SONG_WORD_BANKS.filter((b) => !banks.length || banks.includes(b.id));
  const pool = active.flatMap((b) => b.words.map((word) => ({ word, bank: b.id as SongWordBank })));
  const n = Math.max(1, Math.min(MAX_SONG_WORDS, Math.floor(count) || 1, pool.length));
  const words = drawUnique(pool, n, (w) => `${w.bank}:${w.word}`, [], rng).picks;
  const pick = (bank: SongWordBank) => {
    const list = SONG_WORD_BANKS.find((b) => b.id === bank)!.words;
    return list[Math.floor(rng() * list.length)];
  };
  const titles = [0, 1, 2].map(() => {
    const t = TITLE_TEMPLATES[Math.floor(rng() * TITLE_TEMPLATES.length)](pick);
    return t.charAt(0).toUpperCase() + t.slice(1);
  });
  const hook = words[0]?.word ?? pick("imagery");
  const prompt = `Write a verse set in ${pick("places")} that feels ${pick("feelings")}, and land the word “${hook}” in the chorus.`;
  return { words, titles, prompt };
}

export function formatSongWords(set: SongWordSet): string {
  return [
    `Words: ${set.words.map((w) => w.word).join(", ")}`,
    `Title ideas: ${set.titles.join(" / ")}`,
    `Prompt: ${set.prompt}`,
  ].join("\n");
}

export { createRng };
