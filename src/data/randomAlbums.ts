export type AlbumDecade =
  | "1960s"
  | "1970s"
  | "1980s"
  | "1990s"
  | "2000s"
  | "2010s"
  | "2020s";

export type AlbumGenre =
  | "Rock"
  | "Pop"
  | "Hip-Hop"
  | "Jazz"
  | "Electronic"
  | "R&B"
  | "Indie"
  | "Alternative";

export interface ClassicAlbum {
  id: string;
  title: string;
  artist: string;
  year: number;
  decade: AlbumDecade;
  genre: AlbumGenre;
  highlight: string;
}

export const ALBUM_DECADES: readonly AlbumDecade[] = [
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "2010s",
  "2020s",
];

export const ALBUM_GENRES: readonly AlbumGenre[] = [
  "Rock",
  "Pop",
  "Hip-Hop",
  "Jazz",
  "Electronic",
  "R&B",
  "Indie",
  "Alternative",
];

export const ALBUM_GENRE_STYLE: Record<AlbumGenre, { badge: string; accent: string }> = {
  Rock: { badge: "🎸 Rock", accent: "#EF4444" },
  Pop: { badge: "✨ Pop", accent: "#EC4899" },
  "Hip-Hop": { badge: "🎤 Hip-Hop", accent: "#F59E0B" },
  Jazz: { badge: "🎷 Jazz", accent: "#3B82F6" },
  Electronic: { badge: "🎛️ Electronic", accent: "#06B6D4" },
  "R&B": { badge: "💜 R&B", accent: "#A855F7" },
  Indie: { badge: "🎧 Indie", accent: "#10B981" },
  Alternative: { badge: "⚡ Alternative", accent: "#6366F1" },
};

export const ALL_ALBUMS: readonly ClassicAlbum[] = [
  // ── Rock (16) ──────────────────────────────────────────────────────────────
  { id: "abbey-road", title: "Abbey Road", artist: "The Beatles", year: 1969, decade: "1960s", genre: "Rock", highlight: "Lush studio craft capped by the seamless side-two medley." },
  { id: "revolver", title: "Revolver", artist: "The Beatles", year: 1966, decade: "1960s", genre: "Rock", highlight: "Tape loops, brass, and sharp guitar hooks that reinvented album rock." },
  { id: "are-you-experienced", title: "Are You Experienced", artist: "The Jimi Hendrix Experience", year: 1967, decade: "1960s", genre: "Rock", highlight: "Electrifying psychedelic blues that rewrote what an electric guitar could do." },
  { id: "highway-61-revisited", title: "Highway 61 Revisited", artist: "Bob Dylan", year: 1965, decade: "1960s", genre: "Rock", highlight: "Razor-sharp poetic storytelling backed by a snarling electric band." },
  { id: "dark-side-of-the-moon", title: "The Dark Side of the Moon", artist: "Pink Floyd", year: 1973, decade: "1970s", genre: "Rock", highlight: "Immersive headphone architecture exploring time, greed, and mortality." },
  { id: "rumours", title: "Rumours", artist: "Fleetwood Mac", year: 1977, decade: "1970s", genre: "Rock", highlight: "Personal heartbreak distilled into eleven airtight, zero-skip pop-rock anthems." },
  { id: "led-zeppelin-iv", title: "Led Zeppelin IV", artist: "Led Zeppelin", year: 1971, decade: "1970s", genre: "Rock", highlight: "Thundering drums, folk mysticism, and towering hard-rock riffs." },
  { id: "born-to-run", title: "Born to Run", artist: "Bruce Springsteen", year: 1975, decade: "1970s", genre: "Rock", highlight: "Widescreen, saxophone-fueled American road anthems bursting with urgency." },
  { id: "london-calling", title: "London Calling", artist: "The Clash", year: 1979, decade: "1970s", genre: "Rock", highlight: "Punk fury expanded with reggae grooves, rockabilly swagger, and sharp politics." },
  { id: "ziggy-stardust", title: "The Rise and Fall of Ziggy Stardust", artist: "David Bowie", year: 1972, decade: "1970s", genre: "Rock", highlight: "Glam-rock theatricality anchored by unforgettable acoustic-to-electric hooks." },
  { id: "back-in-black", title: "Back in Black", artist: "AC/DC", year: 1980, decade: "1980s", genre: "Rock", highlight: "Pure, stripped-down arena riff precision with a granite-solid rhythm section." },
  { id: "the-joshua-tree", title: "The Joshua Tree", artist: "U2", year: 1987, decade: "1980s", genre: "Rock", highlight: "Echoing desert guitars and soaring choruses steeped in roots-rock ambition." },
  { id: "appetite-for-destruction", title: "Appetite for Destruction", artist: "Guns N' Roses", year: 1987, decade: "1980s", genre: "Rock", highlight: "Gritty Sunset Strip hard rock overflowing with venomous riffs and melody." },
  { id: "ten", title: "Ten", artist: "Pearl Jam", year: 1991, decade: "1990s", genre: "Rock", highlight: "Arena-sized guitar catharsis powered by raw baritone vocals and big hooks." },
  { id: "songs-for-the-deaf", title: "Songs for the Deaf", artist: "Queens of the Stone Age", year: 2002, decade: "2000s", genre: "Rock", highlight: "Desert-highway concept record propelled by ferocious, hypnotic stoner riffs." },
  { id: "a-moon-shaped-pool", title: "Wasting Light", artist: "Foo Fighters", year: 2011, decade: "2010s", genre: "Rock", highlight: "Recorded straight to analog tape in a garage for punchy modern rock energy." },

  // ── Pop (16) ───────────────────────────────────────────────────────────────
  { id: "pet-sounds", title: "Pet Sounds", artist: "The Beach Boys", year: 1966, decade: "1960s", genre: "Pop", highlight: "Chamber-pop harmonies and tender melancholy that elevated studio arranging." },
  { id: "tapestry", title: "Tapestry", artist: "Carole King", year: 1971, decade: "1970s", genre: "Pop", highlight: "Warm piano-led songwriting where nearly every track became a modern standard." },
  { id: "blue", title: "Blue", artist: "Joni Mitchell", year: 1971, decade: "1970s", genre: "Pop", highlight: "Unflinching acoustic confessionals shimmering with open-tuned dulcimer and piano." },
  { id: "thriller", title: "Thriller", artist: "Michael Jackson", year: 1982, decade: "1980s", genre: "Pop", highlight: "Seven timeless singles fusing funk, rock, and pristine Quincy Jones production." },
  { id: "purple-rain", title: "Purple Rain", artist: "Prince and The Revolution", year: 1984, decade: "1980s", genre: "Pop", highlight: "Ecstatic synth-funk, searing guitar solos, and theatrical pop mastery." },
  { id: "hounds-of-love", title: "Hounds of Love", artist: "Kate Bush", year: 1985, decade: "1980s", genre: "Pop", highlight: "Inventive Fairlight synths paired with an exhilarating dream-like second side." },
  { id: "like-a-prayer", title: "Like a Prayer", artist: "Madonna", year: 1989, decade: "1980s", genre: "Pop", highlight: "Gospel choirs, confessional lyrics, and bold late-80s dance-pop craftsmanship." },
  { id: "ray-of-light", title: "Ray of Light", artist: "Madonna", year: 1998, decade: "1990s", genre: "Pop", highlight: "Ambient electronica and shimmering vocal melodies fused into late-90s pop bliss." },
  { id: "jagged-little-pill", title: "Jagged Little Pill", artist: "Alanis Morissette", year: 1995, decade: "1990s", genre: "Pop", highlight: "Unfiltered diary lyrics delivered with fierce alt-pop choruses." },
  { id: "futuresex-lovesounds", title: "FutureSex/LoveSounds", artist: "Justin Timberlake", year: 2006, decade: "2000s", genre: "Pop", highlight: "Sleek Timbaland club-pop suites packed with beat-switch surprises." },
  { id: "the-fame-monster", title: "The Fame Monster", artist: "Lady Gaga", year: 2009, decade: "2000s", genre: "Pop", highlight: "Eight dark, maximalist electro-pop anthems built for massive dancefloors." },
  { id: "1989", title: "1989", artist: "Taylor Swift", year: 2014, decade: "2010s", genre: "Pop", highlight: "Crisp '80s-inspired synth-pop hooks polished to gleaming radio perfection." },
  { id: "emotion", title: "E•MO•TION", artist: "Carly Rae Jepsen", year: 2015, decade: "2010s", genre: "Pop", highlight: "Euphoric sax-drenched pop craft beloved by critics and synth-pop fans alike." },
  { id: "melodrama", title: "Melodrama", artist: "Lorde", year: 2017, decade: "2010s", genre: "Pop", highlight: "A house-party breakup captured in vivid piano swells and sharp songwriting." },
  { id: "future-nostalgia", title: "Future Nostalgia", artist: "Dua Lipa", year: 2020, decade: "2020s", genre: "Pop", highlight: "Tight, bass-driven nu-disco floor-fillers with relentless upbeat momentum." },
  { id: "renaissance", title: "Renaissance", artist: "Beyoncé", year: 2022, decade: "2020s", genre: "Pop", highlight: "Continuous DJ-mixed homage to house, ballroom, and disco liberation." },

  // ── Hip-Hop (16) ───────────────────────────────────────────────────────────
  { id: "paid-in-full", title: "Paid in Full", artist: "Eric B. & Rakim", year: 1987, decade: "1980s", genre: "Hip-Hop", highlight: "Complex internal rhymes and cool jazz-informed flow that transformed MCing." },
  { id: "it-takes-a-nation", title: "It Takes a Nation of Millions to Hold Us Back", artist: "Public Enemy", year: 1988, decade: "1980s", genre: "Hip-Hop", highlight: "Dense, urgent Bomb Squad sample collages colliding with thunderous delivery." },
  { id: "pauls-boutique", title: "Paul's Boutique", artist: "Beastie Boys", year: 1989, decade: "1980s", genre: "Hip-Hop", highlight: "A kaleidoscopic crate-digger masterpiece overflowing with clever samples." },
  { id: "the-low-end-theory", title: "The Low End Theory", artist: "A Tribe Called Quest", year: 1991, decade: "1990s", genre: "Hip-Hop", highlight: "Warm upright basslines and laid-back jazz-rap interplay that never ages." },
  { id: "enter-the-wu-tang", title: "Enter the Wu-Tang (36 Chambers)", artist: "Wu-Tang Clan", year: 1993, decade: "1990s", genre: "Hip-Hop", highlight: "Grimy martial-arts samples and nine distinct voices bursting with raw energy." },
  { id: "illmatic", title: "Illmatic", artist: "Nas", year: 1994, decade: "1990s", genre: "Hip-Hop", highlight: "Ten tight, cinematic Queensbridge vignettes over golden-era production." },
  { id: "ready-to-die", title: "Ready to Die", artist: "The Notorious B.I.G.", year: 1994, decade: "1990s", genre: "Hip-Hop", highlight: "Effortless East Coast storytelling balancing gritty realism and charismatic hooks." },
  { id: "aquemini", title: "Aquemini", artist: "OutKast", year: 1998, decade: "1990s", genre: "Hip-Hop", highlight: "Southern funk, live horns, and fearless genre-bending lyricism." },
  { id: "the-miseducation-of-lauryn-hill", title: "The Miseducation of Lauryn Hill", artist: "Lauryn Hill", year: 1998, decade: "1990s", genre: "Hip-Hop", highlight: "Soulful singing and incisive boom-bap verses woven into a timeless classic." },
  { id: "madvillainy", title: "Madvillainy", artist: "Madvillain", year: 2004, decade: "2000s", genre: "Hip-Hop", highlight: "Madlib's dusty, off-kilter loops paired with MF DOOM's dazzling rhyme mazes." },
  { id: "the-college-dropout", title: "The College Dropout", artist: "Kanye West", year: 2004, decade: "2000s", genre: "Hip-Hop", highlight: "Pitched-up soul samples and witty, self-aware storytelling that reshaped mainstream rap." },
  { id: "good-kid-maad-city", title: "good kid, m.A.A.d city", artist: "Kendrick Lamar", year: 2012, decade: "2010s", genre: "Hip-Hop", highlight: "A short-film narrative of growing up in Compton told with gripping precision." },
  { id: "to-pimp-a-butterfly", title: "To Pimp a Butterfly", artist: "Kendrick Lamar", year: 2015, decade: "2010s", genre: "Hip-Hop", highlight: "Live jazz, P-Funk grooves, and fearless social commentary on a grand canvas." },
  { id: "igor", title: "IGOR", artist: "Tyler, the Creator", year: 2019, decade: "2010s", genre: "Hip-Hop", highlight: "Fuzzed-out synths and bittersweet soul chords charting a full heartbreak arc." },
  { id: "sometimes-i-might-be-introvert", title: "Sometimes I Might Be Introvert", artist: "Little Simz", year: 2021, decade: "2020s", genre: "Hip-Hop", highlight: "Orchestral swells, razor-sharp UK lyricism, and deeply personal reflection." },
  { id: "gnx", title: "GNX", artist: "Kendrick Lamar", year: 2024, decade: "2020s", genre: "Hip-Hop", highlight: "Crisp West Coast bounce, commanding vocals, and punchy modern G-funk energy." },

  // ── Jazz (16) ──────────────────────────────────────────────────────────────
  { id: "giant-steps", title: "Giant Steps", artist: "John Coltrane", year: 1960, decade: "1960s", genre: "Jazz", highlight: "Blistering harmonic leaps and joyful melodic clarity from a jazz visionary." },
  { id: "sunday-at-the-village-vanguard", title: "Sunday at the Village Vanguard", artist: "Bill Evans Trio", year: 1961, decade: "1960s", genre: "Jazz", highlight: "Intimate live piano-trio conversation where bass and drums share the spotlight." },
  { id: "getz-gilberto", title: "Getz/Gilberto", artist: "Stan Getz & João Gilberto", year: 1964, decade: "1960s", genre: "Jazz", highlight: "Sun-warmed bossa nova guitar and velvety tenor sax perfection." },
  { id: "a-love-supreme", title: "A Love Supreme", artist: "John Coltrane", year: 1965, decade: "1960s", genre: "Jazz", highlight: "A four-part spiritual suite brimming with devotion, intensity, and release." },
  { id: "speak-no-evil", title: "Speak No Evil", artist: "Wayne Shorter", year: 1966, decade: "1960s", genre: "Jazz", highlight: "Mysterious post-bop harmonies played by an all-star Blue Note quintet." },
  { id: "in-a-silent-way", title: "In a Silent Way", artist: "Miles Davis", year: 1969, decade: "1960s", genre: "Jazz", highlight: "Floating electric pianos and shimmering trumpet that birthed ambient jazz fusion." },
  { id: "bitches-brew", title: "Bitches Brew", artist: "Miles Davis", year: 1970, decade: "1970s", genre: "Jazz", highlight: "Volcanic, psychedelic double-ensemble grooves edited into electric alchemy." },
  { id: "head-hunters", title: "Head Hunters", artist: "Herbie Hancock", year: 1973, decade: "1970s", genre: "Jazz", highlight: "Irresistible clavinet funk and synth basslines that made jazz danceable." },
  { id: "the-koln-concert", title: "The Köln Concert", artist: "Keith Jarrett", year: 1975, decade: "1970s", genre: "Jazz", highlight: "Spontaneous solo piano improvisation full of hypnotic lyricism and warmth." },
  { id: "heavy-weather", title: "Heavy Weather", artist: "Weather Report", year: 1977, decade: "1970s", genre: "Jazz", highlight: "Virtuosic fretless bass and joyful fusion melodies led by 'Birdland'." },
  { id: "still-life-talking", title: "Still Life (Talking)", artist: "Pat Metheny Group", year: 1987, decade: "1980s", genre: "Jazz", highlight: "Breezy Brazilian-tinged acoustic guitars and wordless vocal landscapes." },
  { id: "the-black-saint-modern", title: "Black Codes (From the Underground)", artist: "Wynton Marsalis", year: 1985, decade: "1980s", genre: "Jazz", highlight: "Laser-focused acoustic quartet swing reviving hard-bop precision for the '80s." },
  { id: "bright-size-90s", title: "Joshua Redman (MoodSwing)", artist: "Joshua Redman Quartet", year: 1994, decade: "1990s", genre: "Jazz", highlight: "Expressive modern tenor sax backed by a telepathic young rhythm section." },
  { id: "earfood", title: "Earfood", artist: "Roy Hargrove Quintet", year: 2008, decade: "2000s", genre: "Jazz", highlight: "Soulful hard-bop trumpet grooves anchored by the instant classic 'Strasbourg / St. Denis'." },
  { id: "the-epic", title: "The Epic", artist: "Kamasi Washington", year: 2015, decade: "2010s", genre: "Jazz", highlight: "Widescreen spiritual jazz with choir, strings, and roaring West Coast horns." },
  { id: "promises", title: "Promises", artist: "Floating Points, Pharoah Sanders & LSO", year: 2021, decade: "2020s", genre: "Jazz", highlight: "Nine luminous movements uniting warm tenor sax, harpsichord motifs, and strings." },

  // ── Electronic (16) ────────────────────────────────────────────────────────
  { id: "switched-on-bach", title: "Switched-On Bach", artist: "Wendy Carlos", year: 1968, decade: "1960s", genre: "Electronic", highlight: "Pioneering Moog synthesizer recordings that proved electronic music had soul." },
  { id: "autobahn", title: "Autobahn", artist: "Kraftwerk", year: 1974, decade: "1970s", genre: "Electronic", highlight: "Motorik pulse and minimalist analog synths sketching the future of pop." },
  { id: "oxygene", title: "Oxygène", artist: "Jean-Michel Jarre", year: 1976, decade: "1970s", genre: "Electronic", highlight: "Sweeping cosmic synth arpeggios recorded on home analog gear." },
  { id: "ambient-1", title: "Ambient 1: Music for Airports", artist: "Brian Eno", year: 1978, decade: "1970s", genre: "Electronic", highlight: "Weightless piano and vocal tape loops that defined modern ambient listening." },
  { id: "blue-monday-power", title: "Power, Corruption & Lies", artist: "New Order", year: 1983, decade: "1980s", genre: "Electronic", highlight: "Post-punk guitars meeting crisp sequencers and euphoric club-ready bass." },
  { id: "violator", title: "Violator", artist: "Depeche Mode", year: 1990, decade: "1990s", genre: "Electronic", highlight: "Sleek, moody dark synth-pop balancing arena hooks with shadowy texture." },
  { id: "selected-ambient-works", title: "Selected Ambient Works 85–92", artist: "Aphex Twin", year: 1992, decade: "1990s", genre: "Electronic", highlight: "Dreamy bedroom techno melodies floating over crisp lo-fi drum machines." },
  { id: "endtroducing", title: "Endtroducing.....", artist: "DJ Shadow", year: 1996, decade: "1990s", genre: "Electronic", highlight: "Atmospheric instrumental hip-hop built almost entirely from vinyl samples." },
  { id: "mezzanine", title: "Mezzanine", artist: "Massive Attack", year: 1998, decade: "1990s", genre: "Electronic", highlight: "Sub-bass tension, brooding guitars, and hypnotic late-night trip-hop." },
  { id: "music-has-the-right-to-children", title: "Music Has the Right to Children", artist: "Boards of Canada", year: 1998, decade: "1990s", genre: "Electronic", highlight: "Sun-faded analog synths evoking nostalgic educational-film memories." },
  { id: "discovery", title: "Discovery", artist: "Daft Punk", year: 2001, decade: "2000s", genre: "Electronic", highlight: "Joyful French house filter-disco bursting with playful samples and vocoders." },
  { id: "untrue", title: "Untrue", artist: "Burial", year: 2007, decade: "2000s", genre: "Electronic", highlight: "Rain-soaked London midnight garage with ghostly vocal chops and crackling vinyl." },
  { id: "random-access-memories", title: "Random Access Memories", artist: "Daft Punk", year: 2013, decade: "2010s", genre: "Electronic", highlight: "Hi-fi live studio disco, Nile Rodgers rhythm guitar, and analog warmth." },
  { id: "immunity", title: "Immunity", artist: "Jon Hopkins", year: 2013, decade: "2010s", genre: "Electronic", highlight: "Tactile, propulsive micro-techno that melts into delicate acoustic piano." },
  { id: "oil-of-every-pearls-un-insides", title: "Oil of Every Pearl's Un-Insides", artist: "SOPHIE", year: 2018, decade: "2010s", genre: "Electronic", highlight: "Sculptural hyperpop sound design colliding glossy melodies with metallic bass." },
  { id: "actual-life-3", title: "Actual Life 3", artist: "Fred again..", year: 2022, decade: "2020s", genre: "Electronic", highlight: "Emotional voice-memo house tracks turning intimate moments into festival euphoria." },

  // ── R&B (16) ───────────────────────────────────────────────────────────────
  { id: "i-never-loved-a-man", title: "I Never Loved a Man the Way I Love You", artist: "Aretha Franklin", year: 1967, decade: "1960s", genre: "R&B", highlight: "Commanding gospel-charged vocals and Muscle Shoals grooves that crowned the Queen of Soul." },
  { id: "otis-blue", title: "Otis Blue / Otis Redding Sings Soul", artist: "Otis Redding", year: 1965, decade: "1960s", genre: "R&B", highlight: "Blistering horn stabs and pure emotional fire recorded in a single 24-hour burst." },
  { id: "whats-going-on", title: "What's Going On", artist: "Marvin Gaye", year: 1971, decade: "1970s", genre: "R&B", highlight: "Flowing, orchestral soul cycle reflecting with grace on peace, ecology, and empathy." },
  { id: "songs-in-the-key-of-life", title: "Songs in the Key of Life", artist: "Stevie Wonder", year: 1976, decade: "1970s", genre: "R&B", highlight: "A jubilant double-album summit of funk, jazz, and boundless melodic invention." },
  { id: "there-is-a-riot-goin-on", title: "There's a Riot Goin' On", artist: "Sly and the Family Stone", year: 1971, decade: "1970s", genre: "R&B", highlight: "Murky, hypnotic drum-machine funk that reshaped soul's rhythmic edge." },
  { id: "off-the-wall", title: "Off the Wall", artist: "Michael Jackson", year: 1979, decade: "1970s", genre: "R&B", highlight: "Effervescent disco-funk strings and dazzling vocal agility from start to finish." },
  { id: "control", title: "Control", artist: "Janet Jackson", year: 1986, decade: "1980s", genre: "R&B", highlight: "Punchy Minneapolis synth-funk beats backing a bold declaration of independence." },
  { id: "rhythm-nation-1814", title: "Janet Jackson's Rhythm Nation 1814", artist: "Janet Jackson", year: 1989, decade: "1980s", genre: "R&B", highlight: "Industrial-tinged new jack swing paired with tight, socially conscious pop-R&B." },
  { id: "baduizm", title: "Baduizm", artist: "Erykah Badu", year: 1997, decade: "1990s", genre: "R&B", highlight: "Smoky, unhurried neo-soul grooves anchored by jazzy phrasing and warm bass." },
  { id: "the-velvet-rope", title: "The Velvet Rope", artist: "Janet Jackson", year: 1997, decade: "1990s", genre: "R&B", highlight: "Vulnerable, genre-blending alt-R&B that opened the door for modern confessional soul." },
  { id: "voodoo", title: "Voodoo", artist: "D'Angelo", year: 2000, decade: "2000s", genre: "R&B", highlight: "Loose, behind-the-beat analog funk grooves dripping with late-night warmth." },
  { id: "back-to-black", title: "Back to Black", artist: "Amy Winehouse", year: 2006, decade: "2000s", genre: "R&B", highlight: "Retro girl-group horns colliding with stark, razor-honest modern lyricism." },
  { id: "channel-orange", title: "Channel Orange", artist: "Frank Ocean", year: 2012, decade: "2010s", genre: "R&B", highlight: "Cinematic character sketches gliding across dreamy synths and classic soul." },
  { id: "blonde", title: "Blonde", artist: "Frank Ocean", year: 2016, decade: "2010s", genre: "R&B", highlight: "Minimalist, drum-light R&B collage radiating intimacy and bittersweet memory." },
  { id: "ctrl", title: "Ctrl", artist: "SZA", year: 2017, decade: "2010s", genre: "R&B", highlight: "Candid, conversational songwriting draped over warm alt-R&B guitars and beats." },
  { id: "sos", title: "SOS", artist: "SZA", year: 2022, decade: "2020s", genre: "R&B", highlight: "Genre-fluid modern R&B swinging effortlessly from lush ballads to indie-rock edge." },

  // ── Indie (16) ─────────────────────────────────────────────────────────────
  { id: "velvet-underground-nico", title: "The Velvet Underground & Nico", artist: "The Velvet Underground", year: 1967, decade: "1960s", genre: "Indie", highlight: "Avant-garde drones and streetwise rock poetry that sparked generations of indie bands." },
  { id: "marquee-moon", title: "Marquee Moon", artist: "Television", year: 1977, decade: "1970s", genre: "Indie", highlight: "Interlocking twin guitars weaving crisp post-punk tension and soaring solos." },
  { id: "unknown-pleasures", title: "Unknown Pleasures", artist: "Joy Division", year: 1979, decade: "1970s", genre: "Indie", highlight: "Cavernous studio atmosphere, taut bass melodies, and stark emotional gravity." },
  { id: "murmur", title: "Murmur", artist: "R.E.M.", year: 1983, decade: "1980s", genre: "Indie", highlight: "Jangling Rickenbacker guitars and enigmatic melodies that defined college rock." },
  { id: "the-queen-is-dead", title: "The Queen Is Dead", artist: "The Smiths", year: 1986, decade: "1980s", genre: "Indie", highlight: "Sparkling guitar arpeggios contrasted with biting wit and romantic gloom." },
  { id: "doolittle", title: "Doolittle", artist: "Pixies", year: 1989, decade: "1980s", genre: "Indie", highlight: "Surreal humor and loud-quiet dynamics that became the blueprint for '90s indie." },
  { id: "slanted-and-enchanted", title: "Slanted and Enchanted", artist: "Pavement", year: 1992, decade: "1990s", genre: "Indie", highlight: "Charmingly loose lo-fi guitar hooks paired with wry, effortless cool." },
  { id: "in-the-aeroplane-over-the-sea", title: "In the Aeroplane Over the Sea", artist: "Neutral Milk Hotel", year: 1998, decade: "1990s", genre: "Indie", highlight: "Fuzzed-out acoustic strumming, singing saws, and ecstatic indie-folk devotion." },
  { id: "is-this-it", title: "Is This It", artist: "The Strokes", year: 2001, decade: "2000s", genre: "Indie", highlight: "Tight, sunlit New York garage-rock riffs with zero wasted seconds." },
  { id: "funeral", title: "Funeral", artist: "Arcade Fire", year: 2004, decade: "2000s", genre: "Indie", highlight: "Sweeping strings, accordions, and anthemic choruses built for cathartic singalongs." },
  { id: "in-rainbows-indie", title: "For Emma, Forever Ago", artist: "Bon Iver", year: 2007, decade: "2000s", genre: "Indie", highlight: "Winter-cabin falsetto harmonies and spare acoustic guitars full of quiet ache." },
  { id: "vampire-weekend", title: "Vampire Weekend", artist: "Vampire Weekend", year: 2008, decade: "2000s", genre: "Indie", highlight: "Bright Afropop-inflected guitar lines, harpsichord flourishes, and sharp lyrics." },
  { id: "currents", title: "Currents", artist: "Tame Impala", year: 2015, decade: "2010s", genre: "Indie", highlight: "Liquid psychedelic synth-pop tracking personal transformation on gleaming basslines." },
  { id: "puberty-2", title: "Puberty 2", artist: "Mitski", year: 2016, decade: "2010s", genre: "Indie", highlight: "Concise, emotionally devastating indie-rock gems shifting from whisper to fuzz." },
  { id: "punisher", title: "Punisher", artist: "Phoebe Bridgers", year: 2020, decade: "2020s", genre: "Indie", highlight: "Whispered folk-rock storytelling building toward a cathartic orchestral finale." },
  { id: "blue-rev", title: "Blue Rev", artist: "Alvvays", year: 2022, decade: "2020s", genre: "Indie", highlight: "Crystalline shoegaze-tinged power-pop packed with bittersweet hooks." },

  // ── Alternative (16) ───────────────────────────────────────────────────────
  { id: "the-doors", title: "The Doors", artist: "The Doors", year: 1967, decade: "1960s", genre: "Alternative", highlight: "Hypnotic organ riffs and dark poetic theatrics that foreshadowed alt-rock." },
  { id: "low", title: "Low", artist: "David Bowie", year: 1977, decade: "1970s", genre: "Alternative", highlight: "Snappy art-rock fragments followed by moody Berlin instrumental soundscapes." },
  { id: "remain-in-light", title: "Remain in Light", artist: "Talking Heads", year: 1980, decade: "1980s", genre: "Alternative", highlight: "Polyrhythmic Afrobeat-inspired grooves layered with anxious art-funk genius." },
  { id: "disintegration", title: "Disintegration", artist: "The Cure", year: 1989, decade: "1980s", genre: "Alternative", highlight: "Lush, rain-drenched synths and aching basslines forming gothic rock's peak." },
  { id: "nevermind", title: "Nevermind", artist: "Nirvana", year: 1991, decade: "1990s", genre: "Alternative", highlight: "Pop melody slammed into punk distortion, shifting mainstream rock overnight." },
  { id: "loveless", title: "Loveless", artist: "my bloody valentine", year: 1991, decade: "1990s", genre: "Alternative", highlight: "Swirling walls of glide-guitar fuzz that turned noise into velvet beauty." },
  { id: "siamese-dream", title: "Siamese Dream", artist: "The Smashing Pumpkins", year: 1993, decade: "1990s", genre: "Alternative", highlight: "Towering layered fuzz guitars balanced by dreamy acoustic dynamics." },
  { id: "ok-computer", title: "OK Computer", artist: "Radiohead", year: 1997, decade: "1990s", genre: "Alternative", highlight: "Widescreen modern-alienation art-rock filled with haunting hooks and ambition." },
  { id: "kid-a", title: "Kid A", artist: "Radiohead", year: 2000, decade: "2000s", genre: "Alternative", highlight: "Bold electronic reinvention trading stadium guitars for icy modular beauty." },
  { id: "hybrid-theory", title: "Hybrid Theory", artist: "Linkin Park", year: 2000, decade: "2000s", genre: "Alternative", highlight: "Tightly wound alt-metal riffs, turntables, and unforgettable dual-vocal hooks." },
  { id: "in-rainbows", title: "In Rainbows", artist: "Radiohead", year: 2007, decade: "2000s", genre: "Alternative", highlight: "Warm, agile art-rock grooves balancing rhythmic intricacy with pure heart." },
  { id: "am", title: "AM", artist: "Arctic Monkeys", year: 2013, decade: "2010s", genre: "Alternative", highlight: "Late-night hip-hop-inflected drums and slinky, riff-heavy British rock cool." },
  { id: "norman-fucking-rockwell", title: "Norman F***ing Rockwell!", artist: "Lana Del Rey", year: 2019, decade: "2010s", genre: "Alternative", highlight: "Sun-bleached California piano ballads steeped in cinematic Americana." },
  { id: "when-we-all-fall-asleep", title: "When We All Fall Asleep, Where Do We Go?", artist: "Billie Eilish", year: 2019, decade: "2010s", genre: "Alternative", highlight: "Whispered close-mic vocals and booming sub-bass bedroom production." },
  { id: "fetch-the-bolt-cutters", title: "Fetch the Bolt Cutters", artist: "Fiona Apple", year: 2020, decade: "2020s", genre: "Alternative", highlight: "Clattering home-recorded percussion and fearless, razor-sharp vocal freedom." },
  { id: "ants-from-up-there", title: "Ants From Up There", artist: "Black Country, New Road", year: 2022, decade: "2020s", genre: "Alternative", highlight: "Chamber-rock crescendos with horns, violin, and aching theatrical warmth." },
];

export function filterAlbums(
  decade: AlbumDecade | "all",
  genre: AlbumGenre | "all",
  hideListened: boolean,
  listenedIds: readonly string[],
): ClassicAlbum[] {
  const listenedSet = new Set(listenedIds);
  return ALL_ALBUMS.filter((album) => {
    if (decade !== "all" && album.decade !== decade) return false;
    if (genre !== "all" && album.genre !== genre) return false;
    if (hideListened && listenedSet.has(album.id)) return false;
    return true;
  });
}

export function pickRandomAlbums(
  pool: readonly ClassicAlbum[],
  count: 1 | 3,
  seenIds: readonly string[],
  rng: () => number = Math.random,
): { drawn: ClassicAlbum[]; nextSeen: string[]; reshuffled: boolean } {
  if (pool.length === 0) return { drawn: [], nextSeen: [], reshuffled: false };
  const target = Math.min(count, pool.length);
  const seenSet = new Set(seenIds);
  let candidates = pool.filter((a) => !seenSet.has(a.id));
  let nextSeen = [...seenIds];
  let reshuffled = false;

  if (candidates.length < target) {
    candidates = [...pool];
    nextSeen = [];
    reshuffled = true;
  }

  const copy = [...candidates];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const drawn = copy.slice(0, target);
  nextSeen = [...nextSeen, ...drawn.map((a) => a.id)];
  return { drawn, nextSeen, reshuffled };
}

export function formatAlbumsCopyText(albums: readonly ClassicAlbum[]): string {
  return albums
    .map((a, idx) => `${idx + 1}. ${a.title} — ${a.artist} (${a.year}, ${a.genre}): ${a.highlight}`)
    .join("\n");
}
