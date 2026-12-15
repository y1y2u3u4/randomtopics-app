export const WEBSITE_CATEGORIES = [
  "Fun",
  "Science",
  "Art",
  "Games",
  "Relax",
] as const;

export type WebsiteCategory = (typeof WEBSITE_CATEGORIES)[number];

export interface CuratedWebsite {
  id: string;
  name: string;
  url: string;
  domain: string;
  category: WebsiteCategory;
  tagline: string;
  description: string;
  interaction: "Interactive" | "Visual" | "Trivia & Reading" | "Audio & Ambient" | "Puzzle";
  duration: "1–3 min" | "5–10 min" | "Endless";
}

export const CURATED_WEBSITES: CuratedWebsite[] = [
  // ── Fun (15) ──────────────────────────────────────────────────────────────
  {
    id: "neal-deep-sea",
    name: "The Deep Sea",
    url: "https://neal.fun/deep-sea/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "Scroll down 10,924 meters to the Mariana Trench",
    description:
      "An interactive vertical journey from sunlit coral reefs to the crushing floor of the ocean. Every scroll reveals real marine creatures, record dives, and shipwrecks at their actual depth.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "neal-size-of-space",
    name: "The Size of Space",
    url: "https://neal.fun/size-of-space/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "Compare astronauts, planets, stars, and entire galaxies",
    description:
      "Step horizontally from a human astronaut all the way to superclusters and the observable universe. Clean illustrations make mind-bending cosmic scale surprisingly easy to grasp.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "neal-spend",
    name: "Spend Bill Gates' Money",
    url: "https://neal.fun/spend/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "Try burning through $100 billion on absurd shopping items",
    description:
      "A playful billionaire simulator where you buy everything from Big Macs and flip-flops to cruise ships and NBA teams. Great for realizing just how massive $100 billion really is.",
    interaction: "Interactive",
    duration: "1–3 min",
  },
  {
    id: "neal-trolley",
    name: "Absurd Trolley Problems",
    url: "https://neal.fun/absurd-trolley-problems/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "28 hilarious philosophical dilemmas with live global votes",
    description:
      "Pull the lever—or refuse—across increasingly wild variations of the classic ethics puzzle. After each choice you immediately see what percentage of players agreed with you.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "neal-space-elevator",
    name: "Space Elevator",
    url: "https://neal.fun/space-elevator/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "Ride a charming elevator from sea level to outer space",
    description:
      "Hop inside a cozy soundtracked elevator that climbs past skyscrapers, storm clouds, commercial jets, and satellites. Watch the atmosphere shift from sky blue to pitch-black cosmos.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "neal-earth-reviews",
    name: "Earth Reviews",
    url: "https://neal.fun/earth-reviews/",
    domain: "neal.fun",
    category: "Fun",
    tagline: "Read and write tongue-in-cheek star ratings for everyday things",
    description:
      "See how visitors rate gravity, mosquitoes, naps, Mondays, and oceans out of five stars. A quick, lighthearted scroll packed with dry humor.",
    interaction: "Trivia & Reading",
    duration: "1–3 min",
  },
  {
    id: "pointer-pointer",
    name: "Pointer Pointer",
    url: "https://pointerpointer.com/",
    domain: "pointerpointer.com",
    category: "Fun",
    tagline: "Place your cursor anywhere and find a photo pointing right at it",
    description:
      "Move your mouse to any pixel on the screen and pause for a heartbeat. The site instantly surfaces a real snapshot of someone pointing straight at your exact pointer.",
    interaction: "Interactive",
    duration: "1–3 min",
  },
  {
    id: "atlas-obscura-random",
    name: "Atlas Obscura Random Wonder",
    url: "https://www.atlasobscura.com/random",
    domain: "atlasobscura.com",
    category: "Fun",
    tagline: "Teleport to a hidden curiosity somewhere on Earth",
    description:
      "Loads a genuine off-the-beaten-path landmark, tiny museum, geological oddity, or forgotten architectural marvel from Atlas Obscura's global community guide.",
    interaction: "Trivia & Reading",
    duration: "5–10 min",
  },
  {
    id: "radio-garden",
    name: "Radio Garden",
    url: "https://radio.garden/",
    domain: "radio.garden",
    category: "Fun",
    tagline: "Spin a 3D globe to tune into live local radio stations worldwide",
    description:
      "Rotate a glowing satellite Earth and tap any green dot to hear real-time broadcasts from Tokyo, Reykjavik, Nairobi, or Buenos Aires with zero sign-up.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "music-map",
    name: "Music-Map",
    url: "https://www.music-map.com/",
    domain: "music-map.com",
    category: "Fun",
    tagline: "Type a favorite artist to explore a constellation of similar musicians",
    description:
      "An interactive taste cloud where closer names represent artists loved by the same listeners. Ideal for breaking out of algorithmic playlists and finding fresh bands.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "xkcd-what-if",
    name: "xkcd What If?",
    url: "https://what-if.xkcd.com/",
    domain: "what-if.xkcd.com",
    category: "Fun",
    tagline: "Serious physics answers to absurd hypothetical questions",
    description:
      "Former NASA roboticist Randall Munroe uses real math and stick-figure comics to answer wild questions like throwing a baseball at 90% the speed of light.",
    interaction: "Trivia & Reading",
    duration: "5–10 min",
  },
  {
    id: "futureme",
    name: "FutureMe",
    url: "https://www.futureme.org/",
    domain: "futureme.org",
    category: "Fun",
    tagline: "Send a time-capsule letter to your future self",
    description:
      "Write a quick note about your goals, inside jokes, or current life and schedule it to arrive one, three, or five years from now. You can also browse anonymous public letters.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "wikihow-random",
    name: "wikiHow Randomizer",
    url: "https://www.wikihow.com/Special:Randomizer",
    domain: "wikihow.com",
    category: "Fun",
    tagline: "Land on a wildly unexpected illustrated how-to guide",
    description:
      "One click drops you onto a random step-by-step tutorial—anything from folding origami cranes and baking sourdough to decoding cat body language.",
    interaction: "Trivia & Reading",
    duration: "1–3 min",
  },
  {
    id: "mental-floss",
    name: "Mental Floss",
    url: "https://www.mentalfloss.com/",
    domain: "mentalfloss.com",
    category: "Fun",
    tagline: "Bite-sized trivia, history quirks, and surprising everyday facts",
    description:
      "Packed with well-researched explainers about word origins, forgotten inventions, pop culture, and odd corners of world history.",
    interaction: "Trivia & Reading",
    duration: "5–10 min",
  },
  {
    id: "wait-but-why",
    name: "Wait But Why",
    url: "https://waitbutwhy.com/",
    domain: "waitbutwhy.com",
    category: "Fun",
    tagline: "Long-form illustrated deep dives into big ideas and procrastination",
    description:
      "Famous for witty stick-figure essays on the Fermi Paradox, Elon Musk, AI, and why humans put things off. Come for a five-minute skim and stay for an hour.",
    interaction: "Trivia & Reading",
    duration: "Endless",
  },

  // ── Science (15) ──────────────────────────────────────────────────────────
  {
    id: "nasa-apod",
    name: "NASA Astronomy Picture of the Day",
    url: "https://apod.nasa.gov/apod/",
    domain: "apod.nasa.gov",
    category: "Science",
    tagline: "A new telescope photograph of our cosmos explained by an astronomer",
    description:
      "Running continuously since 1995, NASA's APOD showcases nebulae, eclipses, auroras, and distant galaxies alongside concise, clickable explanations from astrophysicists.",
    interaction: "Visual",
    duration: "1–3 min",
  },
  {
    id: "earth-nullschool",
    name: "Earth Wind Map (nullschool)",
    url: "https://earth.nullschool.net/",
    domain: "earth.nullschool.net",
    category: "Science",
    tagline: "Real-time animated visualization of global wind, ocean currents & aurora",
    description:
      "Spin a living 3D Earth painted with flowing jet streams, hurricanes, ocean temperatures, and air particulates updated every few hours from weather supercomputers.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "stellarium-web",
    name: "Stellarium Web Planetarium",
    url: "https://stellarium-web.org/",
    domain: "stellarium-web.org",
    category: "Science",
    tagline: "Interactive browser sky map showing tonight's stars, planets & constellations",
    description:
      "Explore over 60,000 stars, deep-sky nebulae, and passing satellites in real time from any location on Earth. Fast-forward the night sky to preview meteor showers or eclipses.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "phet-simulations",
    name: "PhET Interactive Simulations",
    url: "https://phet.colorado.edu/",
    domain: "phet.colorado.edu",
    category: "Science",
    tagline: "Hands-on physics, chemistry, math & biology browser labs from CU Boulder",
    description:
      "Build electric circuits, bend lasers through prisms, launch cannonballs under lunar gravity, or balance molecules in playful, research-backed HTML5 sandboxes.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "our-world-in-data",
    name: "Our World in Data",
    url: "https://ourworldindata.org/",
    domain: "ourworldindata.org",
    category: "Science",
    tagline: "Interactive charts explaining global progress in health, energy & society",
    description:
      "Explore clean, peer-reviewed visualizations covering life expectancy, renewable energy, literacy, climate, and demographics across centuries and countries.",
    interaction: "Trivia & Reading",
    duration: "5–10 min",
  },
  {
    id: "nasa-eyes",
    name: "NASA's Eyes on the Solar System",
    url: "https://eyes.nasa.gov/",
    domain: "eyes.nasa.gov",
    category: "Science",
    tagline: "Fly alongside live NASA spacecraft, asteroids, and exoplanets in 3D",
    description:
      "Track Voyager 1, Mars rovers, near-Earth asteroids, and newly discovered exoplanets using genuine NASA mission telemetry right inside your browser.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "windy-live",
    name: "Windy Live Weather Radar",
    url: "https://www.windy.com/",
    domain: "windy.com",
    category: "Science",
    tagline: "Stunning real-time wind, wave, rain, and storm layers worldwide",
    description:
      "Inspect live meteorological models for any coastline, mountain range, or city on Earth. Favorite tool of sailors, paragliders, and weather geeks.",
    interaction: "Visual",
    duration: "1–3 min",
  },
  {
    id: "flightradar24",
    name: "Flightradar24 Live Air Traffic",
    url: "https://www.flightradar24.com/",
    domain: "flightradar24.com",
    category: "Science",
    tagline: "Watch thousands of real commercial flights cross the globe live",
    description:
      "Click any tiny yellow plane to see its aircraft model, altitude, airspeed, origin, and destination in real time. Surprisingly mesmerizing over busy international hubs.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "wolfram-alpha",
    name: "Wolfram|Alpha",
    url: "https://www.wolframalpha.com/",
    domain: "wolframalpha.com",
    category: "Science",
    tagline: "Computational knowledge engine for math, physics, astronomy & odd facts",
    description:
      "Ask almost any structured question—from comparing planet masses and solving calculus integrals to checking historical weather on the day you were born.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "desmos-graphing",
    name: "Desmos Graphing Calculator",
    url: "https://www.desmos.com/calculator",
    domain: "desmos.com",
    category: "Science",
    tagline: "Turn equations into animated curves, fractals, and mathematical art",
    description:
      "Type polar spirals, sine waves, or sliders and watch graphs respond instantaneously at 60 fps. Includes a gallery of jaw-dropping community math art.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "explorable-explanations",
    name: "Explorable Explanations",
    url: "https://explorabl.es/",
    domain: "explorabl.es",
    category: "Science",
    tagline: "Playable essays that teach complex systems through interactive toys",
    description:
      "A curated hub of interactive explainers where you poke at network theory, evolution, game theory, music harmony, and probability instead of reading static textbooks.",
    interaction: "Interactive",
    duration: "Endless",
  },
  {
    id: "nicky-case",
    name: "Nicky Case's Interactive Guides",
    url: "https://ncase.me/",
    domain: "ncase.me",
    category: "Science",
    tagline: "Playable stories on game theory, trust, and cognitive science",
    description:
      "Home of The Evolution of Trust and Parable of the Polygons—delightfully illustrated interactive mini-essays that clarify how human behavior shapes societies.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "wikipedia-random",
    name: "Wikipedia Random Article",
    url: "https://en.wikipedia.org/wiki/Special:Random",
    domain: "en.wikipedia.org",
    category: "Science",
    tagline: "Jump straight into one of 6.9+ million encyclopedia entries",
    description:
      "The classic rabbit hole starter: every click lands on an obscure species, forgotten treaty, tiny village, or scientific phenomenon waiting to be discovered.",
    interaction: "Trivia & Reading",
    duration: "1–3 min",
  },
  {
    id: "birdweather-live",
    name: "BirdWeather Global Sound Map",
    url: "https://www.birdweather.com/",
    domain: "birdweather.com",
    category: "Science",
    tagline: "Real-time acoustic map of wild birds singing across continents",
    description:
      "Explore live detections from backyard bioacoustic stations around the world, complete with species photos, spectrograms, and recordings of recent calls.",
    interaction: "Audio & Ambient",
    duration: "5–10 min",
  },
  {
    id: "nasa-iotd",
    name: "NASA Image of the Day",
    url: "https://www.nasa.gov/image-of-the-day/",
    domain: "nasa.gov",
    category: "Science",
    tagline: "High-resolution Earth views, rocket launches & James Webb snapshots",
    description:
      "Browse NASA's daily editorial showcase featuring orbital photography from the International Space Station alongside breakthroughs in space exploration.",
    interaction: "Visual",
    duration: "1–3 min",
  },

  // ── Art (15) ──────────────────────────────────────────────────────────────
  {
    id: "weavesilk",
    name: "Silk — Interactive Generative Art",
    url: "https://weavesilk.com/",
    domain: "weavesilk.com",
    category: "Art",
    tagline: "Paint glowing symmetrical silk ribbons with effortless mouse strokes",
    description:
      "Draw across a dark canvas and watch luminous, mirrored threads blossom into kaleidoscopic mandalas. Zero artistic training required to create wallpaper-worthy art.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "google-arts-culture",
    name: "Google Arts & Culture",
    url: "https://artsandculture.google.com/",
    domain: "artsandculture.google.com",
    category: "Art",
    tagline: "Zoom into brushwork from 2,000+ world museums in ultra-HD",
    description:
      "Walk virtually through galleries, inspect Van Gogh brushstrokes up close, and try playful visual experiments built with curators worldwide.",
    interaction: "Visual",
    duration: "Endless",
  },
  {
    id: "public-domain-review",
    name: "The Public Domain Review",
    url: "https://publicdomainreview.org/",
    domain: "publicdomainreview.org",
    category: "Art",
    tagline: "Curated vintage illustrations, maps, essays & forgotten wonders",
    description:
      "An online journal celebrating curious works out of copyright—from 17th-century botanical plates and early sci-fi engravings to antique Japanese woodblocks.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "smithsonian-open-access",
    name: "Smithsonian Open Access",
    url: "https://www.si.edu/openaccess",
    domain: "si.edu",
    category: "Art",
    tagline: "Browse millions of free CC0 museum artifacts, fossils & artworks",
    description:
      "Search and download high-resolution 2D scans and 3D models from 19 Smithsonian museums, archives, and research centers with zero copyright friction.",
    interaction: "Visual",
    duration: "Endless",
  },
  {
    id: "chrome-music-lab",
    name: "Chrome Music Lab",
    url: "https://musiclab.chromeexperiments.com/",
    domain: "musiclab.chromeexperiments.com",
    category: "Art",
    tagline: "14 colorful browser music toys—Song Maker, Rhythm, Kandinsky & more",
    description:
      "Sketch drawings that turn into melodies, tap drum loops, or compose a catchy polyphonic tune in Song Maker directly in your browser with instant playback.",
    interaction: "Audio & Ambient",
    duration: "5–10 min",
  },
  {
    id: "patatap",
    name: "Patatap",
    url: "https://patatap.com/",
    domain: "patatap.com",
    category: "Art",
    tagline: "Turn your keyboard into an audiovisual motion-graphics synthesizer",
    description:
      "Press keys A through Z to trigger crisp geometric animations paired with punchy musical beats, then tap the spacebar to swap color palettes and sound kits.",
    interaction: "Audio & Ambient",
    duration: "1–3 min",
  },
  {
    id: "kleki-paint",
    name: "Kleki Browser Painting Studio",
    url: "https://kleki.com/",
    domain: "kleki.com",
    category: "Art",
    tagline: "Fast, layer-capable digital painting canvas with zero downloads",
    description:
      "Jump straight into sketching with expressive brushes, layers, symmetry tools, and instant PNG export—no account or installation required.",
    interaction: "Interactive",
    duration: "Endless",
  },
  {
    id: "zoomquilt",
    name: "The Zoomquilt",
    url: "https://zoomquilt.org/",
    domain: "zoomquilt.org",
    category: "Art",
    tagline: "An endlessly zooming collaborative surrealist painting",
    description:
      "Drift infinitely inward through seamlessly stitched fantasy paintings created by dozens of illustrators. Use arrow keys to speed up, pause, or reverse direction.",
    interaction: "Visual",
    duration: "1–3 min",
  },
  {
    id: "rijksmuseum",
    name: "Rijksmuseum Masterpieces",
    url: "https://www.rijksmuseum.nl/en",
    domain: "rijksmuseum.nl",
    category: "Art",
    tagline: "Explore Rembrandt, Vermeer & Dutch Golden Age treasures online",
    description:
      "Inspect ultra-high-resolution paintings, maritime models, and decorative arts from Amsterdam's national museum with rich curatorial stories.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "nga-open-access",
    name: "National Gallery of Art Open Access",
    url: "https://www.nga.gov/open-access-images.html",
    domain: "nga.gov",
    category: "Art",
    tagline: "Over 50,000 free high-resolution fine art prints to study or download",
    description:
      "Explore Impressionist landscapes, Renaissance portraits, and modernist prints from Washington, D.C.'s National Gallery in museum-grade clarity.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "coolors-palette",
    name: "Coolors Palette Generator",
    url: "https://coolors.co/",
    domain: "coolors.co",
    category: "Art",
    tagline: "Tap the spacebar to spin harmonious 5-color design palettes",
    description:
      "Lock any shade you love, tweak contrast or color-blindness views, and keep rolling until your design, room, or illustration palette clicks into place.",
    interaction: "Interactive",
    duration: "5–10 min",
  },
  {
    id: "type-method",
    name: "Kern Type — The Kerning Game",
    url: "https://type.method.ac/",
    domain: "type.method.ac",
    category: "Art",
    tagline: "Test your designer's eye by spacing letters with precision",
    description:
      "Slide letters left and right across classic typefaces to achieve balanced visual spacing, then compare your solution against a typographer's score out of 100.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "color-method",
    name: "Color Method Matching Game",
    url: "https://color.method.ac/",
    domain: "color.method.ac",
    category: "Art",
    tagline: "Sharpen your color-matching instincts across hue, saturation & triads",
    description:
      "A sleek interactive wheel challenge where you match hues, complementary pairs, and tetradic harmonies against a gentle timer.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "bezier-method",
    name: "The Bézier Game",
    url: "https://bezier.method.ac/",
    domain: "bezier.method.ac",
    category: "Art",
    tagline: "Master the vector pen tool through playful shape-tracing puzzles",
    description:
      "Learn smooth curves and anchor handles by tracing iconic silhouettes—from houses and hearts to cars—in as few nodes as possible.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "louvre-online",
    name: "The Louvre Online Collections",
    url: "https://www.louvre.fr/en",
    domain: "louvre.fr",
    category: "Art",
    tagline: "Tour ancient sculptures, royal chambers & world-famous paintings",
    description:
      "Dive into curated virtual trails and close-up stories covering Egyptian antiquities, Greek marble, and Renaissance masterpieces from Paris.",
    interaction: "Visual",
    duration: "5–10 min",
  },

  // ── Games (15) ────────────────────────────────────────────────────────────
  {
    id: "quickdraw-google",
    name: "Quick, Draw! by Google",
    url: "https://quickdraw.withgoogle.com/",
    domain: "quickdraw.withgoogle.com",
    category: "Games",
    tagline: "Doodle six prompts in 20 seconds while a neural network guesses",
    description:
      "Fast, hilarious sketching rounds where an AI tries to recognize your hurried drawings of flamingos, lighthouses, or roller coasters before the buzzer.",
    interaction: "Puzzle",
    duration: "1–3 min",
  },
  {
    id: "sandspiel",
    name: "Sandspiel Falling-Sand Sandbox",
    url: "https://sandspiel.club/",
    domain: "sandspiel.club",
    category: "Games",
    tagline: "Mix water, lava, plants, ice, and sparks in a soothing physics toy",
    description:
      "Paint cellular-automata elements that sprout vines, melt into steam, freeze solid, or ignite fireworks. You can also remix worlds built by other players.",
    interaction: "Interactive",
    duration: "Endless",
  },
  {
    id: "little-alchemy-2",
    name: "Little Alchemy 2",
    url: "https://littlealchemy2.com/",
    domain: "littlealchemy2.com",
    category: "Games",
    tagline: "Combine air, earth, fire & water to invent 700+ surprising items",
    description:
      "Start with four basic elements and drag pairs together to discover mud, electricity, dinosaurs, wizards, and entire galaxies with witty encyclopedia entries.",
    interaction: "Puzzle",
    duration: "Endless",
  },
  {
    id: "play-2048",
    name: "2048 Classic Tile Puzzle",
    url: "https://play2048.co/",
    domain: "play2048.co",
    category: "Games",
    tagline: "Slide and merge matching powers of two until you reach 2048",
    description:
      "The timeless minimalist number-sliding game that takes two seconds to learn and hooks your brain immediately. Plays cleanly with arrow keys or swipes.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "globle-game",
    name: "Globle — Daily Mystery Country",
    url: "https://globle-game.com/",
    domain: "globle-game.com",
    category: "Games",
    tagline: "Guess the hidden country using hot-and-cold colors on a 3D globe",
    description:
      "Every country you guess lights up from pale beige to blazing crimson depending on how close it sits to today's target nation. Unlimited guesses, zero clutter.",
    interaction: "Puzzle",
    duration: "1–3 min",
  },
  {
    id: "worldle-geo",
    name: "Worldle Geography Challenge",
    url: "https://worldle.teuteuf.fr/",
    domain: "worldle.teuteuf.fr",
    category: "Games",
    tagline: "Identify a country or territory purely from its map silhouette",
    description:
      "Six guesses to name today's mystery silhouette, with distance and compass-arrow hints steering you closer after each attempt.",
    interaction: "Puzzle",
    duration: "1–3 min",
  },
  {
    id: "incredibox-demo",
    name: "Incredibox Beatbox Studio",
    url: "https://www.incredibox.com/demo/",
    domain: "incredibox.com",
    category: "Games",
    tagline: "Drag icons onto stylized beatboxers to build infectious vocal loops",
    description:
      "Mix beats, basslines, melodies, and harmonies by dressing a crew of animated vocalists. Unlock hidden animated bonus choruses with the right combinations.",
    interaction: "Audio & Ambient",
    duration: "5–10 min",
  },
  {
    id: "lichess-play",
    name: "Lichess Free Chess & Puzzles",
    url: "https://lichess.org/",
    domain: "lichess.org",
    category: "Games",
    tagline: "100% free, ad-free open-source chess, tactics puzzles & Stockfish",
    description:
      "Play an instant game against a human or AI, solve a daily checkmate puzzle, or study openings without creating an account.",
    interaction: "Puzzle",
    duration: "Endless",
  },
  {
    id: "seterra-geography",
    name: "Seterra Map Quizzes",
    url: "https://www.geoguessr.com/seterra",
    domain: "geoguessr.com",
    category: "Games",
    tagline: "400+ crisp map quizzes for countries, capitals, flags & rivers",
    description:
      "Race the clock clicking U.S. states, European capitals, world oceans, or mountain ranges on clean interactive maps.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "neal-infinite-craft",
    name: "Infinite Craft",
    url: "https://neal.fun/infinite-craft/",
    domain: "neal.fun",
    category: "Games",
    tagline: "Endless crafting game where almost any weird combination works",
    description:
      "Merge water, fire, wind, and earth into thousands of creative concepts—and hunt for rare 'First Discovery' combinations nobody else has crafted.",
    interaction: "Puzzle",
    duration: "Endless",
  },
  {
    id: "neal-password-game",
    name: "The Password Game",
    url: "https://neal.fun/password-game/",
    domain: "neal.fun",
    category: "Games",
    tagline: "Survive escalating, hilariously chaotic password rules",
    description:
      "Starts with a normal 5-character requirement and spirals into Roman numerals, chess notation, Wordle answers, and feeding a virtual chicken inside your password.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "semantle-word",
    name: "Semantle — Meaning Word Game",
    url: "https://semantle.com/",
    domain: "semantle.com",
    category: "Games",
    tagline: "Find the secret word using semantic similarity instead of spelling",
    description:
      "Each guess tells you how close your word's meaning is to the hidden answer. A clever twist for fans of word games who want a deeper brain teaser.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "freerice-trivia",
    name: "Freerice by UN World Food Programme",
    url: "https://freerice.com/",
    domain: "freerice.com",
    category: "Games",
    tagline: "Answer vocabulary & trivia questions to help donate real rice",
    description:
      "Pick a subject from English vocabulary and world capitals to chemistry; every correct answer triggers sponsor donations supporting global food assistance.",
    interaction: "Trivia & Reading",
    duration: "5–10 min",
  },
  {
    id: "jigsaw-planet",
    name: "Jigsaw Planet",
    url: "https://www.jigsawplanet.com/",
    domain: "jigsawplanet.com",
    category: "Games",
    tagline: "Thousands of crisp, customizable browser jigsaw puzzles",
    description:
      "Choose landscapes, cozy interiors, or wildlife photos and adjust piece counts from a breezy 20-piece break up to 300 pieces.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },
  {
    id: "tetrio-blocks",
    name: "TETR.IO Fast Block Stacker",
    url: "https://tetr.io/",
    domain: "tetr.io",
    category: "Games",
    tagline: "Silky-smooth modern falling-block arcade game in your browser",
    description:
      "Jump straight into 40-Line Sprint, Blitz, or Zen endless stacking with crisp sound design and responsive keyboard controls.",
    interaction: "Puzzle",
    duration: "5–10 min",
  },

  // ── Relax (15) ────────────────────────────────────────────────────────────
  {
    id: "a-soft-murmur",
    name: "A Soft Murmur",
    url: "https://asoftmurmur.com/",
    domain: "asoftmurmur.com",
    category: "Relax",
    tagline: "Blend rain, thunder, coffee shop chatter, waves & singing bowls",
    description:
      "Slide 10 clean ambient sound mixers to craft your ideal focus or unwind soundscape. Includes a gentle meander mode that slowly shifts volume over time.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "rainy-mood",
    name: "Rainy Mood",
    url: "https://rainymood.com/",
    domain: "rainymood.com",
    category: "Relax",
    tagline: "The internet's classic rolling thunderstorm and gentle rain loop",
    description:
      "Press play for rich, comforting raindrop acoustics and distant thunder—perfect behind reading, journaling, coding, or winding down after work.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "mynoise-soundscapes",
    name: "myNoise Soundscapes",
    url: "https://mynoise.net/",
    domain: "mynoise.net",
    category: "Relax",
    tagline: "Audiophile-grade 10-band noise generators & calming environments",
    description:
      "Choose from Japanese gardens, distant trains, rain on a tent, cathedral organs, or calibrated brown noise, each with individual frequency sliders.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "purrli-cat",
    name: "Purrli — Virtual Cat Purr",
    url: "https://purrli.com/",
    domain: "purrli.com",
    category: "Relax",
    tagline: "A cozy, customizable purring cat generator for instant calm",
    description:
      "Tune a surprisingly lifelike purr from sleepy to happy, steady to lively, and near to far. Created by the sound designer behind myNoise.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "window-swap",
    name: "WindowSwap",
    url: "https://www.window-swap.com/",
    domain: "window-swap.com",
    category: "Relax",
    tagline: "Look out a stranger's window somewhere peaceful around the globe",
    description:
      "Watch quiet 10-minute views of rainy Tokyo streets, sunlit Swiss balconies, or cozy Bavarian gardens recorded by real people worldwide.",
    interaction: "Visual",
    duration: "5–10 min",
  },
  {
    id: "driven-listen",
    name: "Drive & Listen",
    url: "https://drivenlisten.com/",
    domain: "drivenlisten.com",
    category: "Relax",
    tagline: "Cruise scenic city streets worldwide while playing local radio",
    description:
      "Ride passenger-seat through Paris, Seoul, Istanbul, or Rio at sunset with optional street ambiance and live local radio streams.",
    interaction: "Visual",
    duration: "Endless",
  },
  {
    id: "pixel-thoughts",
    name: "Pixel Thoughts — 60-Second Meditation",
    url: "https://www.pixelthoughts.co/",
    domain: "pixelthoughts.co",
    category: "Relax",
    tagline: "Type a stressful thought into a glowing star and watch it shrink away",
    description:
      "A gentle one-minute breathing reset accompanied by serene music. Nothing is saved or tracked—your worry simply fades into a calm night sky.",
    interaction: "Interactive",
    duration: "1–3 min",
  },
  {
    id: "explore-livecams",
    name: "Explore.org Wildlife Live Cams",
    url: "https://explore.org/livecams",
    domain: "explore.org",
    category: "Relax",
    tagline: "Live HD cameras of Alaskan brown bears, coral reefs, owls & puppies",
    description:
      "The world's largest philanthropic live nature network. Drop into real-time African watering holes, bald eagle nests, or soothing ocean sanctuaries.",
    interaction: "Visual",
    duration: "Endless",
  },
  {
    id: "monterey-bay-cams",
    name: "Monterey Bay Aquarium Live Cams",
    url: "https://www.montereybayaquarium.org/animals/live-cams",
    domain: "montereybayaquarium.org",
    category: "Relax",
    tagline: "Watch real sea otters, drifting jellyfish & giant kelp forests live",
    description:
      "Soothing underwater livestreams straight from California's iconic aquarium. The translucent Moon Jelly cam is legendary for calming a busy mind.",
    interaction: "Visual",
    duration: "Endless",
  },
  {
    id: "lofi-cafe",
    name: "Lofi Cafe",
    url: "https://lofi.cafe/",
    domain: "lofi.cafe",
    category: "Relax",
    tagline: "Retro pixel-art TV window streaming chill lo-fi study beats",
    description:
      "Minimalist, zero-clutter lo-fi radio with keyboard channel switching, cozy pixel scenery, and a built-in Pomodoro focus timer.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "tree-fm",
    name: "Tree.fm — Listen to Forests Worldwide",
    url: "https://www.tree.fm/",
    domain: "tree.fm",
    category: "Relax",
    tagline: "Stream real field recordings from forests across every continent",
    description:
      "Tap a single button to hear rustling pines in Sweden, rainforest rain in Costa Rica, or morning birdsong in New Zealand recorded by nature sound enthusiasts.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "i-miss-my-cafe",
    name: "I Miss My Cafe",
    url: "https://imissmycafe.com/",
    domain: "imissmycafe.com",
    category: "Relax",
    tagline: "Mix espresso steam, clinking cups, fireplace crackle & rain",
    description:
      "Recreate the warm murmur of a cozy neighborhood coffee shop with individual volume sliders for baristas, raindrops, and gentle background chatter.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "poolsuite-fm",
    name: "Poolsuite FM",
    url: "https://poolsuite.net/",
    domain: "poolsuite.net",
    category: "Relax",
    tagline: "Sun-drenched retro Mac desktop playing breezy indie & summer grooves",
    description:
      "A playful vintage OS interface packed with upbeat, sunny tracks and nostalgic VHS visuals—like taking a five-minute vacation at your desk.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "soundrown",
    name: "Soundrown Ambient Mixer",
    url: "https://soundrown.com/",
    domain: "soundrown.com",
    category: "Relax",
    tagline: "Clean, one-click nature and city soundscapes for calm concentration",
    description:
      "Layer ocean waves, night crickets, crackling campfire, birds, and soft rain in seconds with a distraction-free interface.",
    interaction: "Audio & Ambient",
    duration: "Endless",
  },
  {
    id: "calm-breathe",
    name: "Calm 1-Minute Breathing Bubble",
    url: "https://www.calm.com/breathe",
    domain: "calm.com",
    category: "Relax",
    tagline: "Follow a gentle expanding circle for slow, restorative breathing",
    description:
      "A free, no-login guided breathing visual paired with serene background scenery—ideal for a quick mental reset between meetings or study blocks.",
    interaction: "Visual",
    duration: "1–3 min",
  },
];

export function filterWebsites(category: WebsiteCategory | "all"): CuratedWebsite[] {
  if (category === "all") return CURATED_WEBSITES;
  return CURATED_WEBSITES.filter((site) => site.category === category);
}

export function drawRandomWebsite(
  pool: CuratedWebsite[],
  usedIds: string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { site: CuratedWebsite | null; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) {
    return { site: null, nextUsed: usedIds, reshuffled: false };
  }

  if (!noRepeat) {
    const idx = Math.floor(rng() * pool.length);
    return { site: pool[idx], nextUsed: usedIds, reshuffled: false };
  }

  const usedSet = new Set(usedIds);
  const available = pool.filter((s) => !usedSet.has(s.id));
  if (available.length > 0) {
    const idx = Math.floor(rng() * available.length);
    const chosen = available[idx];
    return {
      site: chosen,
      nextUsed: [...usedIds, chosen.id],
      reshuffled: false,
    };
  }

  // Reshuffle pool when all matching sites were seen
  const idx = Math.floor(rng() * pool.length);
  const chosen = pool[idx];
  const poolIdSet = new Set(pool.map((s) => s.id));
  const retainedOtherIds = usedIds.filter((id) => !poolIdSet.has(id));
  return {
    site: chosen,
    nextUsed: [...retainedOtherIds, chosen.id],
    reshuffled: true,
  };
}

export function formatWebsitesCopyText(items: CuratedWebsite[]): string {
  return items
    .map((s) => `${s.name} (${s.category}) — ${s.tagline}\n${s.url}`)
    .join("\n\n");
}
