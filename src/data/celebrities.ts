// Curated dataset of 160 globally recognized public figures for /random-celebrity-generator.
// 100% browser-side, zero AI cost, SFW, neutral factual bios ideal for Charades, Pictionary, trivia & writing.

export const CELEBRITY_CATEGORIES = [
  "Actors",
  "Musicians",
  "Athletes",
  "Icons",
  "Historical",
] as const;

export type CelebrityCategory = (typeof CELEBRITY_CATEGORIES)[number];

export interface CelebrityEntry {
  id: string;
  name: string;
  category: CelebrityCategory;
  era: string;
  field: string;
  bio: string;
  partyTip: string;
}

type RawCelebrity = [
  name: string,
  era: string,
  field: string,
  bio: string,
  partyTip: string,
];

function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildCategory(
  category: CelebrityCategory,
  rows: RawCelebrity[],
): CelebrityEntry[] {
  return rows.map(([name, era, field, bio, partyTip]) => ({
    id: `${category.toLowerCase()}-${slugify(name)}`,
    name,
    category,
    era,
    field,
    bio,
    partyTip,
  }));
}

const ACTORS: RawCelebrity[] = [
  ["Tom Hanks", "1980s–Present", "Drama & Comedy Film", "Two-time Academy Award winner celebrated for Forrest Gump, Cast Away, and Toy Story.", "Act out sitting on a bench with a box of chocolates."],
  ["Meryl Streep", "1970s–Present", "Prestige Film & Stage", "Record-setting 21-time Oscar nominee known for The Devil Wears Prada and Sophie's Choice.", "Adjust sunglasses and deliver an icy runway critique."],
  ["Leonardo DiCaprio", "1990s–Present", "Cinema & Environmentalism", "Academy Award-winning lead of Titanic, Inception, and The Revenant.", "Spread your arms at the bow of a ship or spin a tiny top."],
  ["Denzel Washington", "1980s–Present", "Dramatic Film & Directing", "Two-time Oscar winner acclaimed for Training Day, Glory, and Malcolm X.", "Give a calm, commanding courtroom monologue."],
  ["Scarlett Johansson", "1990s–Present", "Action & Indie Cinema", "One of the highest-grossing box-office stars, known for Marriage Story and blockbuster action roles.", "Strike a sleek spy landing pose on one knee."],
  ["Morgan Freeman", "1970s–Present", "Film & Iconic Narration", "Oscar-winning actor of The Shawshank Redemption famed for his unmistakable calm voice.", "Narrate an ordinary room in a slow, wise voice."],
  ["Zendaya", "2010s–Present", "Film, TV & Fashion", "Two-time Emmy winner for Euphoria and star of Dune and major franchise films.", "Walk an imaginary red carpet with a dramatic cape turn."],
  ["Keanu Reeves", "1980s–Present", "Action & Sci-Fi Cinema", "Beloved lead of The Matrix and John Wick franchises known for martial-arts choreography.", "Lean far back in slow motion dodging invisible beams."],
  ["Cate Blanchett", "1990s–Present", "Film & Classical Theater", "Two-time Oscar winner renowned for Elizabeth, Blue Jasmine, and Tár.", "Conduct a dramatic invisible symphony orchestra."],
  ["Robert Downey Jr.", "1980s–Present", "Blockbuster & Character Film", "Oscar winner for Oppenheimer who anchored a decade of global superhero cinema.", "Snap your fingers or hold your palms out like jet thrusters."],
  ["Viola Davis", "1990s–Present", "EGOT Stage & Screen", "Rare EGOT laureate celebrated for Fences, The Help, and How to Get Away with Murder.", "Deliver a powerhouse speech at an imaginary podium."],
  ["Brad Pitt", "1990s–Present", "Film Acting & Producing", "Academy Award-winning actor and producer of Fight Club, Moneyball, and Once Upon a Time in Hollywood.", "Point casually while munching an imaginary snack mid-scene."],
  ["Emma Stone", "2000s–Present", "Comedy & Prestige Film", "Two-time Oscar winner for La La Land and Poor Things.", "Tap-dance under a glowing streetlight."],
  ["Jackie Chan", "1970s–Present", "Martial Arts & Action Comedy", "Hong Kong stunt legend celebrated for acrobatic choreography in Police Story and Rush Hour.", "Use an imaginary chair and ladder as martial-arts props."],
  ["Michelle Yeoh", "1980s–Present", "Action & Dramatic Cinema", "First Asian woman to win Best Actress for Everything Everywhere All at Once and star of Crouching Tiger, Hidden Dragon.", "Balance gracefully on one foot with martial-arts poise."],
  ["Ryan Gosling", "2000s–Present", "Drama, Musical & Comedy", "Star of La La Land, Drive, and Barbie known for deadpan charm and musical flair.", "Play a dramatic imaginary piano solo in a sharp suit."],
  ["Audrey Hepburn", "1950s–1990s", "Golden Age Cinema & Philanthropy", "EGOT icon of Roman Holiday and Breakfast at Tiffany's who later served as a UNICEF Goodwill Ambassador.", "Hold a long coffee cup and peek into a jewelry window."],
  ["Charlie Chaplin", "1910s–1960s", "Silent Film & Directing", "Silent-era pioneer who created the Tramp character and co-founded United Artists.", "Twirl an invisible cane and waddle with feet turned out."],
  ["Marilyn Monroe", "1950s–1960s", "Classic Hollywood", "Enduring Hollywood screen legend of Some Like It Hot and The Seven Year Itch.", "Hold down an imaginary billowing dress over a subway grate."],
  ["Cillian Murphy", "2000s–Present", "Prestige Film & Television", "Academy Award winner for Oppenheimer and star of Peaky Blinders.", "Adjust a flat cap and stare intensely with piercing eyes."],
  ["Margot Robbie", "2010s–Present", "Film Acting & Producing", "Star and producer of Barbie, I, Tonya, and The Wolf of Wall Street.", "Step out of imaginary high heels while keeping your heels arched."],
  ["Pedro Pascal", "2010s–Present", "Television & Film", "Breakout leading man of The Last of Us and high-profile sci-fi television.", "Protectively escort an imaginary tiny companion across the room."],
  ["Samuel L. Jackson", "1980s–Present", "Blockbuster & Indie Film", "Prolific box-office titan known for Pulp Fiction, Jurassic Park, and iconic ensemble roles.", "Adjust an imaginary eyepatch or deliver an intense staredown."],
  ["Anne Hathaway", "2000s–Present", "Musical, Drama & Comedy", "Oscar winner for Les Misérables famed for The Princess Diaries and The Devil Wears Prada.", "Transform from clumsy glasses-adjuster into poised royalty."],
  ["Will Smith", "1990s–Present", "Film, TV & Hip-Hop", "Oscar-winning star of King Richard, Men in Black, and The Fresh Prince of Bel-Air.", "Flash an imaginary neuralyzer pen and put on dark shades."],
  ["Natalie Portman", "1990s–Present", "Drama & Blockbuster Film", "Academy Award winner for Black Swan who began her career as a child prodigy in Leon.", "Spin in a sharp ballet pirouette with dramatic wing arms."],
  ["Dwayne Johnson", "1990s–Present", "Action Film & Pro Wrestling", "Former WWE champion turned global action-comedy headliner in Jumanji and Fast & Furious.", "Raise one dramatic eyebrow and flex both biceps."],
  ["Timothée Chalamet", "2010s–Present", "Drama & Sci-Fi Cinema", "Oscar-nominated star of Call Me by Your Name, Wonka, and Dune.", "Ride an imaginary giant desert worm across the sand."],
  ["Jennifer Lawrence", "2010s–Present", "Action & Prestige Film", "Oscar winner for Silver Linings Playbook and star of The Hunger Games trilogy.", "Pull back an imaginary bowstring and whistle three notes."],
  ["Shah Rukh Khan", "1990s–Present", "Hindi Cinema (Bollywood)", "Global superstar dubbed the 'King of Bollywood' across decades of romantic and action classics.", "Open both arms wide in a sweeping romantic signature pose."],
  ["Hugh Jackman", "1990s–Present", "Musical Theater & Action Film", "Tony-winning showman of The Greatest Showman and longtime action franchise icon.", "Pop imaginary triple claws from each fist or spin a ringmaster cane."],
  ["Florence Pugh", "2010s–Present", "Drama & Indie Cinema", "Oscar-nominated star of Little Women, Midsommar, and Oppenheimer.", "Crown yourself with an imaginary giant flower wreath."],
  ["Robin Williams", "1970s–2010s", "Comedy, Drama & Voice Acting", "Oscar-winning genius of Good Will Hunting, Dead Poets Society, and Aladdin.", "Stand on an imaginary desk and salute 'O Captain, my Captain!'"],
  ["Jim Carrey", "1990s–Present", "Physical Comedy & Drama", "Rubber-faced comedy legend of The Mask, Ace Ventura, and The Truman Show.", "Bow at an imaginary sky-painted doorway and wave goodbye."],
];

const MUSICIANS: RawCelebrity[] = [
  ["Taylor Swift", "2000s–Present", "Pop, Country & Songwriting", "Record-breaking singer-songwriter and stadium tour phenomenon behind Folklore, 1989, and Midnights.", "Strum an acoustic guitar and make a heart with both hands."],
  ["Beyoncé", "1990s–Present", "R&B, Pop & Live Performance", "Most-awarded Grammy artist in history, celebrated for Lemonade, Renaissance, and Cowboy Carter.", "Flip imaginary hair in front of a wind fan and point to a ring finger."],
  ["Elvis Presley", "1950s–1970s", "Rock and Roll", "The 'King of Rock and Roll' whose voice and stage moves reshaped modern popular music.", "Swivel your hips, curl a lip, and strum a low-slung guitar."],
  ["Freddie Mercury", "1970s–1990s", "Classic Rock & Opera Rock", "Frontman of Queen famed for Bohemian Rhapsody and his legendary Live Aid stadium performance.", "Hold a half microphone stand aloft and pump one fist to the sky."],
  ["Michael Jackson", "1960s–2000s", "Pop, Soul & Dance", "The 'King of Pop' behind Thriller, Billie Jean, and the iconic moonwalk.", "Slide backward in a moonwalk and tilt an imaginary fedora."],
  ["Madonna", "1980s–Present", "Pop & Visual Reinvention", "Trailblazing 'Queen of Pop' who shaped music videos and arena pop production for four decades.", "Frame your face with sharp geometric 'Vogue' hand poses."],
  ["David Bowie", "1960s–2010s", "Glam Rock & Art Pop", "Chameleonic innovator behind Ziggy Stardust, Heroes, and Space Oddity.", "Trace a lightning bolt across one eye and float in zero gravity."],
  ["Bob Marley", "1960s–1980s", "Reggae & World Music", "Jamaican songwriter who carried reggae and messages of unity around the globe.", "Sway to an offbeat reggae groove while strumming gently."],
  ["Adele", "2000s–Present", "Soul & Pop Vocals", "Powerhouse British vocalist behind 21, 25, and Skyfall with 16 Grammy Awards.", "Hold an imaginary vintage phone and belt out 'Hello!'"],
  ["Billie Eilish", "2010s–Present", "Alt-Pop & Film Scores", "Youngest two-time Academy Award winner and nine-time Grammy artist known for Bad Guy.", "Slouch in oversized sleeves with a cool whispered head-nod."],
  ["Kendrick Lamar", "2010s–Present", "Hip-Hop & Lyricism", "First non-classical, non-jazz artist to win the Pulitzer Prize for Music for DAMN.", "Deliver rapid-fire lyrical hand gestures with laser focus."],
  ["Lady Gaga", "2000s–Present", "Pop, Jazz & Cinema", "Multi-Grammy and Oscar-winning showwoman behind Bad Romance and A Star Is Born.", "Play an intense piano chord while striking an avant-garde runway pose."],
  ["Elton John", "1960s–Present", "Pop Rock & Piano", "EGOT icon behind Rocket Man and Tiny Dancer famed for dazzling stage eyewear.", "Put on oversized imaginary star glasses and hammer piano keys."],
  ["Stevie Wonder", "1960s–Present", "Soul, Funk & R&B", "25-time Grammy winner and multi-instrumentalist behind Superstition and Songs in the Key of Life.", "Sway side to side while playing harmonica and electric keyboard."],
  ["Aretha Franklin", "1960s–2010s", "Soul & Gospel", "The 'Queen of Soul' whose renditions of Respect and Natural Woman defined American music.", "Spell out R-E-S-P-E-C-T on your fingers while belting a note."],
  ["Prince", "1970s–2010s", "Funk, Rock & Pop", "Virtuoso multi-instrumentalist and songwriter behind Purple Rain and When Doves Cry.", "Shred a soaring imaginary guitar solo in imaginary rain."],
  ["Whitney Houston", "1980s–2010s", "Pop & R&B Vocals", "Legendary vocal powerhouse celebrated for I Will Always Love You and The Bodyguard.", "Hold one hand to your ear and sustain a dramatic high note."],
  ["Ed Sheeran", "2010s–Present", "Pop & Acoustic Folk", "Loop-pedal solo stadium headliner behind Shape of You and Thinking Out Loud.", "Tap an imaginary floor loop pedal and strum a small acoustic guitar."],
  ["Rihanna", "2000s–Present", "Pop, R&B & Entrepreneurship", "Chart-topping singer of Umbrella and Diamonds who also built a global beauty empire.", "Open an imaginary umbrella and strut down a floating stage."],
  ["Bruno Mars", "2010s–Present", "Pop, Funk & Showmanship", "15-time Grammy winner celebrated for Uptown Funk, 24K Magic, and retro choreography.", "Do synchronized sliding footwork in shiny imaginary loafers."],
  ["Bad Bunny", "2010s–Present", "Latin Trap & Reggaeton", "Global Puerto Rican superstar who became Spotify's most-streamed artist for three consecutive years.", "Put on futuristic sunglasses and bounce to a reggaeton beat."],
  ["Shakira", "1990s–Present", "Latin Pop & Dance", "Colombian global hitmaker behind Hips Don't Lie and Waka Waka.", "Shimmy shoulders and hips to a lively stadium drum rhythm."],
  ["Paul McCartney", "1960s–Present", "Rock & Songwriting", "Co-founder of The Beatles and composer of Yesterday, Hey Jude, and Let It Be.", "Play a left-handed bass guitar and lead a huge crowd sing-along."],
  ["Dolly Parton", "1960s–Present", "Country Music & Philanthropy", "Beloved songwriter of Jolene and 9 to 5 who also founded the Imagination Library book program.", "Tap long imaginary fingernails together like a typewriter rhythm."],
  ["Ludwig van Beethoven", "1790s–1820s", "Classical Composition", "Revolutionary German composer who wrote his Ninth Symphony while profoundly deaf.", "Conduct 'da-da-da-DUM!' with sweeping stormy gestures."],
  ["Wolfgang Amadeus Mozart", "1760s–1790s", "Classical Composition", "Prodigious Austrian composer of over 600 works including The Magic Flute and Eine kleine Nachtmusik.", "Play a rapid harpsichord arpeggio with a powdered-wig bow."],
  ["Johnny Cash", "1950s–2000s", "Country & Americana", "The 'Man in Black' famed for Folsom Prison Blues and Ring of Fire.", "Hold a guitar upright like a rifle and step forward in a deep baritone."],
  ["Jimi Hendrix", "1960s–1970", "Electric Guitar & Psychedelic Rock", "Virtuoso guitarist whose Woodstock performance redefined electric rock.", "Play an imaginary guitar behind your head or with your teeth."],
  ["Céline Dion", "1980s–Present", "Pop Ballads & Live Vocals", "Canadian vocal powerhouse famous for My Heart Will Go On and record Las Vegas residencies.", "Pound your chest gently on a soaring emotional ballad chorus."],
  ["Snoop Dogg", "1990s–Present", "West Coast Hip-Hop & Media", "Laid-back rap icon, pop-culture fixture, and Olympic broadcast favorite.", "Do a smooth, relaxed side-to-side shoulder groove."],
  ["BTS (RM / Jungkook)", "2010s–Present", "K-Pop & Global Pop", "Seven-member South Korean boy band that reshaped global pop charts with Dynamite and Butter.", "Perform a crisp synchronized boy-band spin and finger heart."],
  ["Olivia Rodrigo", "2020s–Present", "Pop Rock & Alt-Pop", "Grammy-winning singer-songwriter who broke streaming records with Drivers License and Good 4 U.", "Mimic gripping a steering wheel while singing a breakup ballad."],
  ["Frank Sinatra", "1940s–1990s", "Jazz & Traditional Pop", "'Ol' Blue Eyes' whose phrasing made Fly Me to the Moon and My Way standards.", "Sling an imaginary jacket over one shoulder and croon into a mic."],
  ["Yo-Yo Ma", "1970s–Present", "Classical Cello", "19-time Grammy-winning cellist celebrated for Bach suites and the Silk Road Ensemble.", "Embrace an imaginary cello and draw a warm, expressive bow."],
];

const ATHLETES: RawCelebrity[] = [
  ["Michael Jordan", "1980s–2000s", "NBA Basketball", "Six-time NBA champion with the Chicago Bulls widely hailed as basketball's global icon.", "Leap with one arm extended high for a signature free-throw dunk."],
  ["Serena Williams", "1990s–2020s", "Grand Slam Tennis", "Winner of 23 Grand Slam singles titles who transformed power tennis.", "Toss an imaginary ball high and blast a booming overhead serve."],
  ["Lionel Messi", "2000s–Present", "World Football (Soccer)", "Eight-time Ballon d'Or winner who captained Argentina to the 2022 World Cup title.", "Weave past imaginary defenders with quick left-foot dribbles."],
  ["Cristiano Ronaldo", "2000s–Present", "World Football (Soccer)", "Five-time Ballon d'Or winner and all-time leading men's international goalscorer.", "Spin in mid-air and land with both arms angled down ('Siuuu!')."],
  ["LeBron James", "2000s–Present", "NBA Basketball", "Four-time NBA champion and the league's all-time leading scorer.", "Toss imaginary chalk dust into the air before tip-off."],
  ["Usain Bolt", "2000s–2010s", "Olympic Sprinting", "Eight-time Olympic gold medalist and world record holder in the 100m and 200m.", "Lean back and point both hands skyward in the 'Lightning Bolt' pose."],
  ["Simone Biles", "2010s–Present", "Artistic Gymnastics", "Most decorated gymnast in history with multiple signature skills named after her.", "Stick a crisp landing and throw both arms straight up in triumph."],
  ["Muhammad Ali", "1960s–1980s", "Heavyweight Boxing", "Three-time world heavyweight champion celebrated for 'float like a butterfly, sting like a bee.'", "Shuffle your feet rapidly and throw snappy light jabs."],
  ["Roger Federer", "1990s–2020s", "Grand Slam Tennis", "20-time Grand Slam champion admired for his effortless single-handed backhand.", "Sweep a graceful one-handed backhand across your body."],
  ["Rafael Nadal", "2000s–2020s", "Grand Slam Tennis", "14-time French Open 'King of Clay' known for relentless topspin and grit.", "Brush an invisible clay court line and whip a heavy lefty forehand."],
  ["Michael Phelps", "2000s–2010s", "Olympic Swimming", "Most decorated Olympian ever with 28 medals, including 23 golds.", "Slap your arms across your back before diving into a butterfly stroke."],
  ["Tiger Woods", "1990s–Present", "Championship Golf", "15-time major golf champion who brought unprecedented mainstream reach to the sport.", "Track an imaginary putt and pump a clenched fist."],
  ["Tom Brady", "2000s–2020s", "NFL American Football", "Seven-time Super Bowl champion quarterback across 23 NFL seasons.", "Drop back three steps, scan the field, and launch a tight spiral."],
  ["Patrick Mahomes", "2010s–Present", "NFL American Football", "Multi-time Super Bowl MVP known for improvisational sidearm and no-look passes.", "Look left while flicking an imaginary football to the right."],
  ["Stephen Curry", "2000s–Present", "NBA Basketball", "Four-time NBA champion and all-time three-point leader who revolutionized modern basketball spacing.", "Launch a deep three-pointer and rest your cheek on folded hands ('Night, night')."],
  ["Shohei Ohtani", "2010s–Present", "MLB Baseball", "Rare two-way superstar dominating Major League Baseball as both an elite pitcher and home-run hitter.", "Wind up a blazing fastball, then immediately swing a booming bat."],
  ["Pelé", "1950s–1970s", "World Football (Soccer)", "Brazilian legend and the only player to win three FIFA World Cups.", "Mime an acrobatic bicycle kick and leap with a raised fist."],
  ["Wayne Gretzky", "1970s–1990s", "NHL Ice Hockey", "'The Great One' who still holds the NHL's all-time records for goals, assists, and points.", "Glide behind an imaginary net and dish a crisp hockey pass."],
  ["Lewis Hamilton", "2000s–Present", "Formula 1 Racing", "Seven-time Formula 1 World Champion and all-time Grand Prix wins record holder.", "Grip an imaginary F1 wheel, shift paddles, and spray podium champagne."],
  ["Max Verstappen", "2010s–Present", "Formula 1 Racing", "Multi-time Formula 1 World Champion known for relentless race pace and precision.", "Take a sharp racing apex and wave from an imaginary cockpit."],
  ["Kobe Bryant", "1990s–2010s", "NBA Basketball", "Five-time NBA champion with the Los Angeles Lakers renowned for his competitive 'Mamba Mentality.'", "Hit a high-arc fadeaway jumper and hold your wrist follow-through."],
  ["Megan Rapinoe", "2000s–2020s", "Women's Football (Soccer)", "Two-time Women's World Cup winner and Golden Boot recipient.", "Strike a victorious wide-armed pose after scoring a corner kick."],
  ["Caitlin Clark", "2020s–Present", "Women's Basketball", "NCAA all-time leading scorer who sparked record-shattering WNBA attendance and viewership.", "Pull up from way behind the imaginary logo three-point line."],
  ["Tony Hawk", "1980s–Present", "Skateboarding", "Vert skateboarding pioneer who landed the first documented 900 spin in competition.", "Crouch on an invisible skateboard and spin fast in a tight circle."],
  ["Novak Djokovic", "2000s–Present", "Grand Slam Tennis", "24-time Grand Slam singles champion and Olympic gold medalist.", "Bounce an imaginary tennis ball ten times before serving."],
  ["Katie Ledecky", "2010s–Present", "Olympic Swimming", "Nine-time Olympic gold medalist dominant across freestyle distance swimming.", "Swim smooth freestyle strokes with an imaginary glass balanced on your head."],
  ["Sachin Tendulkar", "1980s–2010s", "International Cricket", "India's 'Master Blaster' and international cricket's all-time leading run scorer.", "Play a textbook straight cricket drive and raise your bat to the sky."],
  ["Virat Kohli", "2000s–Present", "International Cricket", "Modern cricket batting icon celebrated for chase mastery and intensity.", "Crack an effortless cover drive and roar in celebration."],
  ["Yuzuru Hanyu", "2010s–Present", "Figure Skating", "Two-time Olympic men's figure skating gold medalist from Japan.", "Spin into an imaginary quadruple jump with poised ice-skating arms."],
  ["Naomi Osaka", "2010s–Present", "Grand Slam Tennis", "Four-time Grand Slam singles champion and former World No. 1.", "Gently hold out a finger for an imaginary butterfly on the court."],
  ["Babe Ruth", "1910s–1930s", "MLB Baseball", "Historic New York Yankees slugger whose home runs transformed baseball into a power game.", "Point dramatically toward the distant outfield bleachers before swinging."],
  ["Jackie Robinson", "1940s–1950s", "MLB Baseball & Civil Rights", "Hall of Fame Brooklyn Dodger who broke Major League Baseball's color barrier in 1947.", "Take a bold lead off third base and slide safely into home plate."],
];

const ICONS: RawCelebrity[] = [
  ["Oprah Winfrey", "1980s–Present", "Media & Philanthropy", "Talk-show pioneer, producer, and philanthropist who shaped daytime television and book culture.", "Point enthusiastically across the room: 'You get a car, and YOU get a car!'"],
  ["Steven Spielberg", "1970s–Present", "Film Directing", "Blockbuster pioneer behind Jaws, E.T., Jurassic Park, and Schindler's List.", "Frame a shot with your fingers and point an ET-style glowing fingertip."],
  ["Walt Disney", "1920s–1960s", "Animation & Theme Parks", "Co-founder of Disney who pioneered feature animation and modern theme parks.", "Draw two round mouse ears in the air with an imaginary pencil."],
  ["Hayao Miyazaki", "1970s–Present", "Animated Cinema", "Co-founder of Studio Ghibli and Oscar-winning director of Spirited Away and My Neighbor Totoro.", "Sketch gently with a pencil while holding an imaginary umbrella in the rain."],
  ["Gordon Ramsay", "1990s–Present", "Culinary Arts & Television", "Multi-Michelin-starred British chef famous for Hell's Kitchen and Kitchen Nightmares.", "Inspect an imaginary plate and hold two imaginary slices of bread by your ears."],
  ["David Attenborough", "1950s–Present", "Natural History Broadcasting", "Beloved naturalist whose Planet Earth documentaries brought wildlife into homes worldwide.", "Whisper quietly into an imaginary mic while peering through binoculars."],
  ["Steve Jobs", "1970s–2010s", "Consumer Technology", "Apple co-founder who unveiled the Macintosh, iPod, and iPhone with signature keynotes.", "Hold up one finger in an imaginary turtleneck: 'Oh, one more thing…'"],
  ["Bill Gates", "1970s–Present", "Software & Global Health", "Microsoft co-founder turned full-time philanthropist focused on global health and education.", "Adjust glasses and enthusiastically jump over an imaginary office chair."],
  ["Neil Armstrong", "1960s–2010s", "Space Exploration", "Apollo 11 commander and the first human to walk on the Moon in July 1969.", "Climb down an imaginary ladder and take one giant bouncing moon step."],
  ["Jane Goodall", "1960s–Present", "Primatology & Conservation", "Renowned primatologist whose decades observing chimpanzees reshaped biology and conservation.", "Take quiet field notes in the jungle and listen intently."],
  ["Stephen Hawking", "1960s–2010s", "Theoretical Cosmology", "Cambridge physicist who explored black hole radiation and authored A Brief History of Time.", "Point at the stars and draw a swirling black-hole vortex in the air."],
  ["Stan Lee", "1940s–2010s", "Comic Books & Storytelling", "Co-creator of Spider-Man, the X-Men, and the Fantastic Four known for joyful movie cameos.", "Shoot imaginary webs and point skyward shouting 'Excelsior!'"],
  ["Christopher Nolan", "2000s–Present", "Film Directing", "Oscar-winning filmmaker of Inception, Interstellar, and Oppenheimer famed for practical IMAX epics.", "Fold an imaginary city street upward like a giant sheet of paper."],
  ["Anna Wintour", "1980s–Present", "Fashion Publishing", "Longtime Vogue editor-in-chief and driving force behind the annual Met Gala.", "Sit front-row with sharp bob hair and dark sunglasses, giving a subtle nod."],
  ["Bob Ross", "1980s–1990s", "Painting & Public Television", "Gentle host of The Joy of Painting beloved for 'happy little trees' and calming tutorials.", "Dab a fluffy paintbrush softly on an imaginary canvas and smile warmly."],
  ["Mr. Rogers (Fred Rogers)", "1960s–2000s", "Children's Television", "Kindhearted creator of Mister Rogers' Neighborhood who taught empathy to generations.", "Zip up an imaginary cardigan sweater and tie on comfy sneakers."],
  ["Steve Irwin", "1990s–2000s", "Wildlife Conservation", "Enthusiastic Australian 'Crocodile Hunter' who inspired worldwide passion for wildlife.", "Crouch low with wide eyes and whisper excitedly 'Crikey, what a beauty!'"],
  ["Julia Child", "1960s–2000s", "Culinary Arts & TV", "Trailblazing chef who introduced French cooking to home kitchens with infectious joy.", "Flip an imaginary giant omelet and wish everyone 'Bon Appétit!'"],
  ["Jerry Seinfeld", "1980s–Present", "Stand-Up Comedy & TV", "Observational comedian and co-creator of the landmark sitcom Seinfeld.", "Shrug into an imaginary mic asking 'What's the deal with airline peanuts?'"],
  ["Rowan Atkinson", "1980s–Present", "Physical Comedy & Acting", "British comedy icon who created the globally beloved silent-comedy character Mr. Bean.", "Check your wristwatch with exaggerated eyebrows and hug an imaginary teddy bear."],
  ["Trevor Noah", "2010s–Present", "Stand-Up Comedy & Hosting", "South African comedian, bestselling memoirist of Born a Crime, and former Daily Show host.", "Sit behind an imaginary news desk and switch smoothly between accents."],
  ["Banksy", "1990s–Present", "Anonymous Street Art", "Pseudonymous British stencil artist known for satirical murals and Girl with Balloon.", "Spray an imaginary stencil on a wall, then vanish into a hood."],
  ["Yayoi Kusama", "1950s–Present", "Contemporary Art", "Avant-garde Japanese artist celebrated for Infinity Mirror Rooms and polka-dot pumpkins.", "Dot the air rapidly with endless colorful circles all around you."],
  ["Shigeru Miyamoto", "1970s–Present", "Video Game Design", "Nintendo legend who created Mario, The Legend of Zelda, and Donkey Kong.", "Jump up to punch an imaginary floating coin block."],
  ["Hideo Kojima", "1980s–Present", "Video Game Directing", "Visionary game director behind the Metal Gear series and Death Stranding.", "Sneak slowly across the room hiding under an imaginary cardboard box."],
  ["Martha Stewart", "1980s–Present", "Lifestyle & Publishing", "Entrepreneur and homemaking icon famous for cooking, gardening, and craft precision.", "Arrange imaginary flowers with perfection and say 'It's a good thing.'"],
  ["Lin-Manuel Miranda", "2000s–Present", "Musical Theater & Songwriting", "Pulitzer- and Tony-winning creator of Hamilton and In the Heights.", "Write furiously with an imaginary quill pen while rapping in rhythm."],
  ["Greta Gerwig", "2010s–Present", "Film Directing & Screenwriting", "Acclaimed writer-director of Lady Bird, Little Women, and Barbie.", "Call 'Action!' through a megaphone on a bright pink dream set."],
  ["Bong Joon-ho", "2000s–Present", "Film Directing", "South Korean auteur whose Parasite became the first non-English film to win Best Picture.", "Make two imaginary Oscar trophies kiss each other in playful awe."],
  ["Neil deGrasse Tyson", "1990s–Present", "Astrophysics & Science Outreach", "Astrophysicist, Hayden Planetarium director, and host of Cosmos.", "Spin an imaginary globe on your finger while gesturing toward the cosmos."],
];

const HISTORICAL: RawCelebrity[] = [
  ["Albert Einstein", "1879–1955", "Theoretical Physics", "Nobel laureate who formulated relativity and became the universal symbol of scientific genius.", "Write E=mc² in the air and stick out your tongue playfully."],
  ["Marie Curie", "1867–1934", "Physics & Chemistry", "First person to win two Nobel Prizes in different sciences for pioneering radioactivity research.", "Hold up an imaginary glowing glass test tube in a dark lab."],
  ["Leonardo da Vinci", "1452–1519", "Renaissance Art & Invention", "Italian polymath who painted the Mona Lisa and sketched flying machines centuries ahead of time.", "Paint a mysterious slight smile, then flap imaginary mechanical wings."],
  ["William Shakespeare", "1564–1616", "Playwriting & Poetry", "English playwright of Hamlet, Macbeth, and Romeo and Juliet whose idioms still shape English.", "Hold an imaginary skull aloft and recite dramatically."],
  ["Cleopatra VII", "69–30 BCE", "Ancient Egyptian Leadership", "Multilingual final active ruler of Ptolemaic Egypt celebrated for diplomacy and intellect.", "Wear an imaginary royal cobra crown and glide on a Nile barge."],
  ["Julius Caesar", "100–44 BCE", "Roman Statesmanship", "Roman general and statesman whose crossing of the Rubicon transformed the Roman Republic.", "Adjust a laurel wreath and give a dramatic thumb gesture."],
  ["Isaac Newton", "1643–1727", "Physics & Mathematics", "Formulated the laws of motion, universal gravitation, and calculus.", "Sit beneath an imaginary tree and get tapped on the head by a falling apple."],
  ["Nikola Tesla", "1856–1943", "Electrical Engineering", "Visionary inventor behind alternating-current electricity and the resonant Tesla coil.", "Conduct crackling arcs of imaginary electricity between your fingertips."],
  ["Ada Lovelace", "1815–1852", "Computing Pioneer", "English mathematician credited with writing the first algorithm for a computing machine.", "Feed imaginary punch cards into a giant brass mechanical engine."],
  ["Alan Turing", "1912–1954", "Computer Science & Codebreaking", "Mathematician who formalized computation and helped break the Enigma cipher at Bletchley Park.", "Turn spinning imaginary cipher rotors until a secret message clicks."],
  ["Frida Kahlo", "1907–1954", "Modern Painting", "Mexican painter renowned for vivid, deeply symbolic self-portraits and folk motifs.", "Paint your own face looking into an imaginary mirror with braided flowers."],
  ["Vincent van Gogh", "1853–1890", "Post-Impressionist Art", "Dutch painter of The Starry Night and Sunflowers whose brushwork reshaped modern art.", "Paint swirling concentric stars across an imaginary night sky."],
  ["Pablo Picasso", "1881–1973", "Modern Art & Cubism", "Spanish master who co-founded Cubism and created Guernica.", "Draw angular geometric shapes to rearrange an imaginary face."],
  ["Jane Austen", "1775–1817", "English Literature", "Sharp-witted novelist behind Pride and Prejudice, Sense and Sensibility, and Emma.", "Dip a quill pen while observing an imaginary Regency ballroom."],
  ["Charles Darwin", "1809–1882", "Evolutionary Biology", "Naturalist whose HMS Beagle voyage led to On the Origin of Species.", "Inspect an imaginary Galápagos tortoise and sketch finch beaks."],
  ["Galileo Galilei", "1564–1642", "Astronomy & Physics", "Italian astronomer who improved the telescope and observed Jupiter's moons.", "Peer through a long spyglass at the night sky and drop two balls from a tower."],
  ["Amelia Earhart", "1897–1937", "Aviation", "First female aviator to fly solo nonstop across the Atlantic Ocean.", "Pull on imaginary flight goggles, tie a scarf, and steer a prop plane."],
  ["Abraham Lincoln", "1809–1865", "U.S. Statesmanship", "16th U.S. President who preserved the Union and issued the Emancipation Proclamation.", "Tip an imaginary tall stovepipe hat and read from a folded speech."],
  ["Martin Luther King Jr.", "1929–1968", "Civil Rights Leadership", "Nobel Peace Prize laureate who led the American civil rights movement with nonviolent resolve.", "Stand at an imaginary microphone and gesture boldly toward the horizon."],
  ["Nelson Mandela", "1918–2013", "Statesmanship & Human Rights", "Anti-apartheid leader, Nobel Peace Prize winner, and South Africa's first Black president.", "Raise a triumphant fist and greet a cheering crowd with a warm smile."],
  ["Mahatma Gandhi", "1869–1948", "Independence & Nonviolence", "Leader of India's nonviolent independence movement who inspired civil rights leaders worldwide.", "Walk steadily with an imaginary wooden staff and round spectacles."],
  ["Rosa Parks", "1913–2005", "Civil Rights", "Activist whose refusal to give up her Montgomery bus seat catalyzed the civil rights movement.", "Sit calmly and firmly in an imaginary bus seat with quiet resolve."],
  ["Queen Elizabeth I", "1533–1603", "English Monarchy", "Tudor monarch whose 44-year reign ushered in the Elizabethan golden age of arts and theater.", "Trace a wide pleated collar around your neck and raise a royal scepter."],
  ["Napoleon Bonaparte", "1769–1821", "French Military & Law", "French emperor and reformer behind the Napoleonic Code of civil law.", "Tuck one hand neatly into your imaginary coat under a bicorne hat."],
  ["Aristotle", "384–322 BCE", "Ancient Greek Philosophy", "Greek philosopher and tutor of Alexander the Great who wrote foundational works on logic and ethics.", "Pace slowly while gesturing with an open palm as if teaching students."],
  ["Socrates", "470–399 BCE", "Ancient Greek Philosophy", "Classical Athenian thinker who pioneered the Socratic method of questioning.", "Scratch your beard thoughtfully and keep asking 'Why?' with raised eyebrows."],
  ["Joan of Arc", "1412–1431", "Medieval History", "French heroine who led forces at the Siege of Orléans during the Hundred Years' War.", "Raise an imaginary medieval banner high while marching forward."],
  ["Marco Polo", "1254–1324", "Exploration & Travel Writing", "Venetian merchant whose Silk Road journeys introduced Europeans to Asian cultures and trade.", "Ride an imaginary camel while jotting down notes in a travel journal."],
  ["Katherine Johnson", "1918–2020", "NASA Orbital Mathematics", "Trailblazing NASA mathematician whose orbital calculations guided Mercury and Apollo flights.", "Calculate an orbital arc rapidly across an imaginary chalkboard."],
  ["Rosalind Franklin", "1920–1958", "Molecular Biology & Chemistry", "British chemist whose X-ray diffraction Photo 51 was crucial to discovering DNA's double helix.", "Twist two hands upward in a double-helix spiral while inspecting an X-ray film."],
];

export const CELEBRITIES: CelebrityEntry[] = [
  ...buildCategory("Actors", ACTORS),
  ...buildCategory("Musicians", MUSICIANS),
  ...buildCategory("Athletes", ATHLETES),
  ...buildCategory("Icons", ICONS),
  ...buildCategory("Historical", HISTORICAL),
];

export function filterCelebrities(
  category: CelebrityCategory | "all",
): CelebrityEntry[] {
  if (category === "all") return CELEBRITIES;
  return CELEBRITIES.filter((c) => c.category === category);
}

export function drawCelebrities(
  pool: CelebrityEntry[],
  count: number,
  usedIds: string[],
  noRepeat: boolean,
  rng: () => number = Math.random,
): { drawn: CelebrityEntry[]; nextUsed: string[]; reshuffled: boolean } {
  if (pool.length === 0) {
    return { drawn: [], nextUsed: usedIds, reshuffled: false };
  }
  const target = Math.max(1, Math.min(10, Math.min(count, pool.length)));
  const usedSet = new Set(noRepeat ? usedIds : []);
  let available = pool.filter((item) => !usedSet.has(item.id));
  let reshuffled = false;

  if (available.length < target) {
    available = [...pool];
    reshuffled = noRepeat && usedIds.length > 0;
  } else {
    available = [...available];
  }

  // Fisher-Yates partial shuffle
  for (let i = available.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }

  const drawn = available.slice(0, target);
  const nextUsed = noRepeat
    ? reshuffled
      ? drawn.map((d) => d.id)
      : [...usedIds, ...drawn.map((d) => d.id)]
    : [];

  return { drawn, nextUsed, reshuffled };
}

export function formatCelebritiesCopyText(items: CelebrityEntry[]): string {
  return items
    .map(
      (c, idx) =>
        `${idx + 1}. ${c.name} (${c.category} · ${c.era} · ${c.field}) — ${c.bio}`,
    )
    .join("\n");
}
