export type OtpMood =
  | "Fluff"
  | "Angst"
  | "Enemies-to-Lovers"
  | "AU"
  | "Humor"
  | "Slow Burn";

export interface OtpPromptEntry {
  id: string;
  mood: OtpMood;
  trope: string;
  template: string;
  sceneSpark: string;
}

export const OTP_MOODS: readonly OtpMood[] = [
  "Fluff",
  "Angst",
  "Enemies-to-Lovers",
  "AU",
  "Humor",
  "Slow Burn",
] as const;

export const OTP_SAMPLE_PAIRS: readonly [string, string][] = [
  ["Rowan", "Sage"],
  ["Clara", "Julian"],
  ["Maren", "Cassian"],
  ["Sora", "Ren"],
  ["Juno", "Theo"],
  ["Elena", "Mateo"],
  ["Iris", "Nolan"],
  ["Freya", "Kieran"],
  ["Nadia", "Devon"],
  ["Hana", "Luca"],
] as const;

type RawPrompt = readonly [trope: string, template: string, sceneSpark: string];

const RAW_PROMPTS: Record<OtpMood, readonly RawPrompt[]> = {
  Fluff: [
    [
      "Rainstorm Shelter",
      "{A} and {B} get caught in a sudden downpour with only one oversized umbrella, ending up shoulder-to-shoulder on a bookstore stoop laughing over ruined shoes.",
      '"{B}, you are literally holding the umbrella three inches to the left of my head."',
    ],
    [
      "Midnight Baking",
      "{A} tries to secretly bake {B}'s favorite pastries at 2 a.m. for their birthday, only for {B} to wander into the kitchen and insist on helping frost the lopsided batch.",
      '"Don\'t look at the oven yet—the second tray is definitely better than the first."',
    ],
    [
      "Borrowed Jacket",
      "{A} casually drapes their warm coat over {B}'s shoulders at an outdoor night market and realizes halfway home that {B} has been tucking their chin into the collar ever since.",
      '"Keep it until tomorrow. You look better in it anyway."',
    ],
    [
      "Falling Asleep",
      "{A} stays awake reading quietly on a late train so {B}, who fell asleep leaning on {A}'s shoulder, won't miss their stop.",
      '"Ten more minutes until the station. You can sleep a little longer."',
    ],
    [
      "Saved Playlist",
      "{B} discovers {A} has been secretly building a playlist of every song {B} ever hummed absentmindedly while cooking or studying.",
      '"Wait—track four is the song from that tiny diner in October. You remembered?"',
    ],
    [
      "Sick Day Care",
      "{A} shows up at {B}'s door with homemade soup, three terrible movies, and a strict ban on {B} answering a single work message all afternoon.",
      '"Hand over the phone, {B}. Doctor\'s orders—and I\'m the doctor today."',
    ],
    [
      "Polaroid Habit",
      "{A} finds a shoebox of instant photos in {B}'s desk—almost none of the scenery, and nearly all candid shots of {A} laughing when they didn't know a camera was out.",
      '"You told me you were photographing the lighthouse!"',
    ],
    [
      "Shared Scarf",
      "During an unexpectedly freezing festival walk, {B} wraps the loose end of their long knit scarf around {A}'s neck and refuses to let them walk more than a foot apart.",
      '"Consider it practical teamwork against the wind."',
    ],
    [
      "Morning Coffee",
      "{A} learns how to make {B}'s exact overly complicated coffee order from scratch just to see the sleepy smile it earns every Sunday morning.",
      '"You even warmed the mug first. Are you trying to ruin me for every cafe in town?"',
    ],
    [
      "Stargazing Blanket",
      "{A} drags a quilt and a thermos of hot cocoa onto the roof so {B} can watch a meteor shower after a brutal week, pointing out completely invented constellations.",
      '"That one\'s definitely not Orion, {A}, that\'s a crooked saucepan."',
    ],
    [
      "Grocery Dance",
      "At 11 p.m. in an empty supermarket aisle, an old slow song comes over the speakers and {A} offers {B} a theatrical bow before spinning them past the cereal shelves.",
      '"If the night clerk puts us on security cam, I\'m blaming your footwork."',
    ],
    [
      "Handwritten Notes",
      "{B} starts hiding tiny encouraging doodles inside {A}'s coat pockets and lunchbox before big meetings, never admitting to it until {A} pulls out a whole stack.",
      '"I\'ve kept every single one since January—even the terrible drawing of a frog."',
    ],
    [
      "Stray Kitten",
      "{A} and {B} agree they are absolutely only fostering the tiny stray kitten they found in the alley—right up until {B} catches {A} knitting it a miniature sweater.",
      '"It\'s for adoption photos! Stop smiling like that, {B}."',
    ],
    [
      "Snowed In",
      "A blizzard cancels all plans for the weekend, leaving {A} and {B} to build an unnecessarily elaborate blanket fort and roast marshmallows over tea candles.",
      '"Best cancelled trip of my entire life."',
    ],
    [
      "Braiding Hair",
      "After a long day, {B} sits on the floor in front of the couch while {A} gently combs and braids their hair, talking about nothing important until both are half-asleep.",
      '"Stay still—I\'m almost done, and I actually got it even this time."',
    ],
    [
      "Flower Press",
      "{A} opens an old hardcover book borrowed from {B} and discovers a pressed wildflower tucked on the exact page {A} once quoted during a road trip.",
      '"You really kept this from the meadow?"',
    ],
    [
      "First Snow",
      "{B} wakes {A} up before sunrise because it's the first snowfall of the year, already holding two mugs and a pair of mismatched mittens.",
      '"Put your boots on—the park is completely untouched for maybe twenty more minutes."',
    ],
    [
      "Quiet Bookstore",
      "{A} and {B} spend an entire rainy Saturday trading books across a tiny cafe table, sliding underlined passages back and forth without needing to speak.",
      '"Read page forty-two and tell me you didn\'t immediately think of us."',
    ],
    [
      "Festival Prize",
      "{A} spends way too many carnival tickets trying to win a lopsided plush dragon for {B}, who pretends to scold them while refusing to let go of it all night.",
      '"It\'s got one ear bigger than the other. It\'s perfect."',
    ],
    [
      "Kitchen Slow Dance",
      "While waiting for pasta water to boil, {A} pulls {B} away from the stove to sway to a crackling radio station, completely forgetting the timer.",
      '"Wait—do you smell garlic bread, or is that just romance?"',
    ],
    [
      "Cold Hands",
      "{A} complains their fingers are freezing after a winter walk, so {B} tucks {A}'s hands straight into their own coat pockets and keeps walking.",
      '"Problem solved. Now neither of us can leave."',
    ],
    [
      "Garden Picnic",
      "{B} surprises {A} with a backyard picnic strung with fairy lights after {A} finally finishes a huge creative project they've been stressing over for months.",
      '"No deadlines tonight—just strawberries, cold lemonade, and you bragging."',
    ],
    [
      "Shared Sketchbook",
      "{A} starts leaving half-finished margin sketches in {B}'s notebook, and {B} always fills in the second half with absurdly sweet captions.",
      '"You drew me fighting a pigeon and wrote \'my hero\' underneath?"',
    ],
    [
      "Missed Bus",
      "{A} and {B} miss the last evening bus by ten seconds and decide to walk the scenic waterfront home instead, stopping at a late-night bakery along the way.",
      '"Honestly, I wasn\'t ready for the evening to end anyway."',
    ],
    [
      "Laundry Mix-Up",
      "{B} accidentally wears {A}'s favorite oversized sweater to meet friends, and when {A} notices, {A} just pulls the cuffs down over {B}'s palms with a fond grin.",
      '"Keep it—it officially belongs to you now."',
    ],
    [
      "Porch Swing",
      "Sitting together on a creaky porch swing during a warm summer thundercloud, {A} realizes they haven't felt this calm in years simply because {B} is right beside them.",
      '"Stay out here until the rain actually hits the roof?"',
    ],
    [
      "Secret Chef",
      "{A} claims they hate cooking, yet somehow memorizes {B}'s grandmother's stew recipe and tests it three times so {B} has a taste of home after moving cities.",
      '"How did you even get the spice blend right? It smells exactly like her kitchen."',
    ],
    [
      "Museum Whispers",
      "{A} and {B} make up wildly dramatic backstories for every somber portrait in a quiet art gallery until a security guard has to hide a smile.",
      '"Look at that duke—he clearly forgot his anniversary and bought a swan."',
    ],
    [
      "Postcard Tradition",
      "Whenever work sends {A} out of town, {A} mails {B} a terrible tourist postcard every day—even when they'll be home before the last one arrives.",
      '"You\'ve been back for two days and another card from the airport just showed up!"',
    ],
    [
      "Power Outage",
      "A summer storm knocks out the neighborhood power, turning an ordinary Tuesday into candlelight, card games, and {A} and {B} sharing every childhood story they never told.",
      '"Keep the flashlight off—the candles make you look mysterious."',
    ],
    [
      "Matching Mugs",
      "{B} buys two chipped ceramic mugs from a flea market for {A} and themselves that only form a complete painted constellation when set side by side on the counter.",
      '"See? One half is useless without the other."',
    ],
    [
      "Sunrise Drive",
      "{A} and {B} drive two hours before dawn just to eat warm cinnamon rolls on the hood of the car while watching the sun come up over the coast.",
      '"I\'m half asleep, covered in icing, and somehow happier than I\'ve been all year."',
    ],
    [
      "Voice Notes",
      "{A} saves {B}'s rambling three-minute voice notes about random trivia and listens to them whenever they can't fall asleep.",
      '"Wait—you kept the one where I explained octopus camouflage at midnight?"',
    ],
    [
      "Plant Rescue",
      "{A} brings home a half-wilted fern from the clearance rack, and {B} secretly nurses it back to glory so {A} thinks they finally developed a green thumb.",
      '"Don\'t tell me—you\'ve been misting it every morning before I wake up, haven\'t you?"',
    ],
    [
      "Forehead Rest",
      "After a loud, exhausting party, {A} and {B} slip onto the quiet balcony and simply rest their foreheads together for a full minute without saying a word.",
      '"Five more minutes out here, then we sneak out the back."',
    ],
    [
      "Homecoming Hug",
      "After weeks apart, {A} spots {B} waiting past the train turnstile holding a ridiculous hand-lettered welcome sign and drops both bags just to hug them.",
      '"You spelled my name with glitter glue. I\'m never letting go."',
    ],
  ],
  Angst: [
    [
      "Unspoken Goodbye",
      "{A} has to leave before dawn without waking {B}, leaving behind only a folded letter—only to find {B} already waiting by the door with tear-bright eyes and a packed coat.",
      '"Did you really think you could walk out without letting me look at you one last time?"',
    ],
    [
      "Hidden Injury",
      "{A} insists they are completely fine after a dangerous rescue until their knees buckle in the hallway, forcing {B} to catch them and stitch the wound with shaking hands.",
      '"Stop lying to me, {A}. Let me help you before I lose my mind."',
    ],
    [
      "Memory Loss",
      "{B} wakes up with the last two years erased from memory, treating {A} like a polite stranger while {A} tries not to shatter while reintroducing themselves.",
      '"You look at me like I broke your heart. Did I?"',
    ],
    [
      "Right Person, Wrong Time",
      "Years after a painful parting, {A} and {B} end up seated across from each other at a mutual friend's wedding, realizing the old quiet understanding never actually died.",
      '"You still stir your tea counterclockwise when you\'re nervous."',
    ],
    [
      "Sacrifice Play",
      "{A} locks {B} safely behind the blast door to face the collapsing corridor alone, pressing one palm to the glass while {B} pounds on the other side.",
      '"Open the door, {A}! Don\'t you dare make that choice for both of us!"',
    ],
    [
      "Unsent Letters",
      "While packing up an old apartment, {B} finds a stack of stamped envelopes addressed to them that {A} wrote every month during their estrangement—and never mailed.",
      '"Why didn\'t you send even one of these?"',
    ],
    [
      "Pretending Not to Care",
      "To keep {B} safe from a ruthless rival, {A} delivers a cold, rehearsed speech pushing {B} away—never realizing {B} heard {A}'s voice crack on the last word.",
      '"Look me in the eye and say that again, {A}. I dare you."',
    ],
    [
      "Hospital Vigil",
      "{B} stays beside {A}'s bedside for thirty-six straight hours holding their hand, whispering all the confessions they were too cowardly to say while {A} was awake.",
      '"You have terrible timing—I\'ve been awake for the last two sentences."',
    ],
    [
      "One-Way Ticket",
      "{A} accepts a life-changing fellowship across the ocean expecting {B} to ask them to stay, while {B} refuses to hold {A} back even though it's breaking them in half.",
      '"Say one word, {B}, and I\'ll tear the boarding pass in half right now."',
    ],
    [
      "Nightmare Comfort",
      "{A} wakes trembling from a recurring nightmare of losing {B}, only for {B} to sit beside them in the dark counting their breaths until the room feels real again.",
      '"I\'m right here. You\'re safe, and I\'m not going anywhere."',
    ],
    [
      "Broken Trust",
      "{B} uncovers the secret {A} hid to protect them, leaving both standing in the rain trying to figure out whether love can survive a well-meant lie.",
      '"I would have stood beside you through the truth. You didn\'t even give me the chance."',
    ],
    [
      "Rainy Argument",
      "A simmering misunderstanding between {A} and {B} explodes into a shouting match on an empty street—until {A} stops mid-sentence, realizing they're terrified of losing the only person who truly knows them.",
      '"I\'m not angry because you left, {B}—I\'m terrified you won\'t come back."',
    ],
    [
      "Last Voicemail",
      "Trapped in a storm with 3% battery left, {A} leaves {B} a shaking voicemail saying everything they never dared admit, never expecting to walk into {B}'s arms six hours later.",
      '"Delete it? Are you kidding me, {A}? I listened to it four times on the drive here."',
    ],
    [
      "Fading Magic",
      "A curse slowly drains {A}'s warmth every sunset, and {B} refuses to stop searching forbidden archives even as {A} begs them to rest and enjoy the time left.",
      '"Don\'t ask me to give up on you when you\'re the only reason I keep waking up."',
    ],
    [
      "Empty Side of the Bed",
      "Months after {A} vanishes on a mission, {B} still sets two mugs on the counter out of habit—until a quiet knock sounds at the front door at midnight.",
      '"Tell me I\'m not dreaming this time, {A}."',
    ],
    [
      "Forgotten Anniversary",
      "Exhaustion and distance have turned {A} and {B} into polite roommates until one quiet breakdown over burnt toast finally forces them to admit how badly they miss each other.",
      '"When did we stop talking like we\'re on the same side?"',
    ],
    [
      "Borrowed Time",
      "{A} and {B} know their alliance ends the moment the treaty is signed at sunrise, so they spend their last quiet night memorizing the sound of each other's laughter.",
      '"Pretend it\'s not morning yet. Just give me ten more minutes."',
    ],
    [
      "Standing at the Crossroads",
      "Loyalties force {A} and {B} onto opposite sides of a bitter standoff, weapons raised but neither willing to strike the first blow.",
      '"Lower your blade, {B}. We both know neither of us can finish this."',
    ],
    [
      "Unheard Confession",
      "{A} finally confesses their feelings over the roar of a departing train, watching {B}'s confused expression recede down the platform before {B} reads {A}'s lips a second too late.",
      '"Wait—what did you just say?! Stop the door!"',
    ],
    [
      "Scars of Loyalty",
      "{B} discovers {A} quietly took the blame for a mistake that would have ruined {B}'s career, paying the price alone for months without breathing a word.",
      '"You ruined your own name for me and didn\'t even plan to tell me?"',
    ],
    [
      "Quiet Breakdown",
      "Usually the stoic one holding everyone together, {A} finally cracks alone in an empty stairwell—and {B} sits down beside them without asking a single question.",
      '"You don\'t have to be invincible with me, {A}."',
    ],
    [
      "Almost Too Late",
      "{B} races across the city through gridlock and rain to stop {A} from leaving, arriving at an empty gate—only to hear {A}'s voice from the bench right behind them.",
      '"I couldn\'t get on the plane without seeing if you\'d show up."',
    ],
    [
      "Two Worlds Apart",
      "Duty binds {A} to a throne they never asked for while {B} belongs to the open road, turning every stolen afternoon together into a bittersweet countdown.",
      '"If I could trade every title in this hall for one ordinary year with you, I would."',
    ],
    [
      "Shattered Keepsake",
      "{A} accidentally breaks the heirloom {B} treasured most during a heated argument, and stays up all night repairing it with gold-leaf glue before leaving it at {B}'s door.",
      '"Even the cracks are still worth saving, {B}—if you\'ll let me try."',
    ],
    [
      "The Ghost of Almost",
      "Five years after they both walked away out of pride, {A} finds {B} standing in front of the exact painting they used to visit every Sunday.",
      '"I kept hoping I\'d run into you here eventually."',
    ],
    [
      "Silent Caretaker",
      "{A} thinks {B} has completely moved on—until a mutual friend lets slip that {B} has been anonymously clearing every obstacle in {A}'s path for a year.",
      '"You never stopped watching out for me, did you?"',
    ],
    [
      "Fever Delirium",
      "Burning with fever, {A} grips {B}'s sleeve and begs them not to leave like everyone else did, leaving {B} heartbroken over how long {A} carried that fear alone.",
      '"Listen to me, {A}: I am right here, and I am staying."',
    ],
    [
      "Torn Photograph",
      "{B} finds a creased photo of the two of them tucked inside {A}'s compass case—the one {A} claimed they threw away after their fallout.",
      '"You told me you didn\'t keep anything from that summer."',
    ],
    [
      "Midnight Apology",
      "{A} shows up drenched on {B}'s doorstep at 1 a.m. with no excuses left—just a quiet, honest apology and the courage to accept whatever {B} decides.",
      '"I was wrong, {B}. I\'m not asking you to forget—I\'m asking if we can start over."',
    ],
    [
      "Second Chance",
      "Forced to shelter together during a hurricane in the coastal cottage they once shared, {A} and {B} finally say the truths they buried two years ago.",
      '"The storm can wait. Finish what you started saying two summers ago."',
    ],
    [
      "Weighted Silence",
      "Sitting side by side on the kitchen floor after devastating family news, {A} takes {B}'s trembling hand and promises they won't carry the grief alone.",
      '"You don\'t have to say anything tonight. Just lean on me."',
    ],
    [
      "Stolen Years",
      "A time anomaly separates {A} and {B} for what feels like five minutes to {A} and five agonizing years to {B}, colliding in an emotional reunion neither expected.",
      '"Five years, {A}. Do you have any idea how many times I thought I\'d lost you?"',
    ],
    [
      "Unfinished Song",
      "{B} hears {A} playing the unfinished melody they wrote together before everything fell apart—only now {A} has finally written the ending.",
      '"I couldn\'t finish the last bridge until you were in the room again."',
    ],
    [
      "Shielding the Fall",
      "When public rumors threaten to destroy {B}'s reputation, {A} steps straight into the spotlight to defend them despite the personal cost.",
      '"Let them talk about me instead. I\'m not watching you stand there alone."',
    ],
    [
      "Forgiving the Past",
      "{A} hands back the key {B} gave them years ago, expecting closure—only for {B} to fold {A}'s fingers right back around it.",
      '"Keep it. The lock never changed."',
    ],
    [
      "Dawn After the Storm",
      "After surviving the worst night of their lives, {A} and {B} sit wrapped in emergency blankets watching the sun rise, hands intertwined and finally admitting how much they matter.",
      '"Never scare me like that again. Promise me."',
    ],
  ],
  "Enemies-to-Lovers": [
    [
      "Forced Alliance",
      "Bitter rivals {A} and {B} are handcuffed—or magically bound—together by a common foe and must survive a 24-hour escape without strangling each other first.",
      '"Walk in step with me, {B}, or I\'m dragging you through the hedge myself."',
    ],
    [
      "Only One Bed",
      "A conference booking disaster strands rival architects {A} and {B} in a snowbound mountain inn with exactly one room—and one bed—left.",
      '"Touch my side of the pillow barrier and I\'m tossing your blueprints in the snow."',
    ],
    [
      "Rival Bakers",
      "{A} and {B} run competing neighborhood bakeries across the street, escalating a petty chalkboard war until a power outage forces them to share one brick oven overnight.",
      '"Don\'t get cocky—your croissants are only marginally acceptable."',
    ],
    [
      "Reluctant Medic",
      "After an ambush, {A} drags a wounded {B} into an abandoned cabin and patches them up while furiously insisting they are only saving {B} so they can beat them fairly later.",
      '"Hold still! Nobody is allowed to take you out except me."',
    ],
    [
      "Masquerade Twist",
      "{A} spends an entire masquerade ball trading brilliant, electric banter with a masked stranger—only to recognize {B}'s signature smirk the second the masks come off at midnight.",
      '"Oh, you have got to be kidding me. You?"',
    ],
    [
      "Co-Captains",
      "Two fiercely competitive rivals, {A} and {B}, are unexpectedly named co-captains of the same squad and discover their terrifying teamwork works a little too well.",
      '"Stop finishing my sentences, {A}. It\'s deeply unsettling."',
    ],
    [
      "Anonymous Pen Pals",
      "{A} and {B} despise each other in the newsroom by day, completely unaware they've been falling for each other as anonymous late-night commenters on an indie forum.",
      '"Wait—you\'re the one who wrote that three-paragraph defense of my terrible pun?"',
    ],
    [
      "Sword-Point Banter",
      "Mid-duel on a moonlit rooftop, {A} catches {B} by the collar before they slip off the wet tiles, leaving both breathless and dangerously close.",
      '"Did you just save my life, {A}? Careful—that ruins your whole villain brand."',
    ],
    [
      "Fake Dating Truce",
      "To outmaneuver an insufferable mutual rival at a high-stakes gala, {A} and {B} agree to pretend they're madly in love for one weekend—and forget when to stop.",
      '"Smile, {B}. You\'re supposed to look charmed, not like you\'re planning my funeral."',
    ],
    [
      "Elevator Trap",
      "{A} and {B} get stuck in a stalled office elevator for four hours right after a brutal pitch meeting, moving from sharp insults to sharing emergency trail mix and actual secrets.",
      '"Fine—you can have the last peanut butter cup, but we never speak of this."',
    ],
    [
      "Protective Slip",
      "When an outsider insults {B}'s work at a banquet, {A} shuts them down so ruthlessly the whole table goes silent—leaving {B} staring in stunned disbelief.",
      '"Only I get to criticize your footnotes, {B}. Everyone else can take a hike."',
    ],
    [
      "Coffee Sabotage",
      "{A} tries to rattle {B} before a debate by buying them the exact obscure tea {B} loves—accidentally revealing {A} has been paying way too much attention for months.",
      '"Hold on. How do you know I take oat milk and cardamom?"',
    ],
    [
      "Heist Partners",
      "Master thief {A} and relentless detective {B} realize they are chasing the exact same corrupt billionaire and strike a temporary truce full of sparks and double-bluffs.",
      '"Keep your hands where I can see them, {A}. Preferably not on my pocket watch."',
    ],
    [
      "Library Turf War",
      "Rival grad students {A} and {B} fight over the same sunlit corner table every morning until they start leaving snarky sticky notes—and eventually snacks—for each other.",
      '"I left you a highlighter because your color-coding system was giving me a migraine."',
    ],
    [
      "Dance Floor Dare",
      "At a diplomatic ball, {B} dares {A} to prove they can survive one waltz without stepping on their toes, turning a tense standoff into the slowest three minutes of the night.",
      '"Admit it, {A}—you\'re actually enjoying this."',
    ],
    [
      "Unexpected Backup",
      "Cornered and outnumbered, {A} braces for defeat right as {B} kicks the door open with an infuriatingly smug grin.",
      '"You owe me dinner for this, {A}. Somewhere expensive."',
    ],
    [
      "Shared Umbrella Truce",
      "{A} hates {B}'s guts—allegedly—yet still walks three blocks out of their way in pouring rain to share an umbrella because {B} forgot a coat.",
      '"Don\'t read into it. If you catch pneumonia, winning tomorrow won\'t feel earned."',
    ],
    [
      "Academic Footnote War",
      "{A} and {B} spend two years trading razor-sharp rebuttals in academic journals before being assigned to co-lead a field expedition in a remote coastal castle.",
      '"Your methodology is reckless, {B}, and somehow your hypothesis is annoyingly brilliant."',
    ],
    [
      "Rival Bandmates",
      "Lead singers {A} and {B} from feuding indie bands get booked onto the same acoustic benefit duet and accidentally generate the most electric chemistry of the entire festival.",
      '"Try not to miss the harmony on the chorus—I\'ll carry you if I have to."',
    ],
    [
      "Prison Break Banter",
      "Captured by the same smug bounty hunter, {A} and {B} pick the lock together while arguing nonstop about whose terrible plan got them caught.",
      '"My plan worked! Yours was literally \'improvise and look intimidating.\'"',
    ],
    [
      "Secret Admirer Reveal",
      "{A} discovers the anonymous donor who quietly kept {A}'s community theater from closing is none other than their loudest critic, {B}.",
      '"You wrote a two-star review and then paid the entire rent? Make it make sense, {B}!"',
    ],
    [
      "Snowball Escalation",
      "A petty disagreement over camp chores during a winter retreat turns into an all-out snowball ambush that ends with {A} and {B} breathless and laughing in a snowdrift.",
      '"Truce! Truce—you literally put snow down my collar!"',
    ],
    [
      "Courtroom Sparks",
      "Opposing counsel {A} and {B} battle fiercely all week in court, then collide at the same late-night ramen counter where neither can quite manage to sit at a different table.",
      '"Objection sustained—you\'re ordering the spicy broth too, aren\'t you?"',
    ],
    [
      "Stolen Scarf",
      "{B} steals {A}'s lucky scarf as a victory trophy after winning a bet, only for {A} to corner them and notice {B} has been wearing it every single cold morning since.",
      '"If you wanted something that smells like me, {B}, you could have just asked."',
    ],
    [
      "Late-Night Editing",
      "Forced to co-write a high-stakes feature before sunrise, {A} and {B} trade barbed edits until 3 a.m. exhaustion turns every insult into accidental flirting.",
      '"That paragraph is actually gorgeous, {A}. Don\'t make me repeat that while I\'m caffeinated."',
    ],
    [
      "Rival Magicians",
      "Two rival stage illusionists, {A} and {B}, try to sabotage each other's grand finale and accidentally pull off the most dazzling double-act the theater has ever seen.",
      '"Take a bow, {B}—we\'re apparently booked together for the rest of the season."',
    ],
    [
      "Road Trip Breakdown",
      "Forced to share a rental car to the same out-of-state competition, {A} and {B} break down outside a quirky roadside motel with one working vending machine and zero cell signal.",
      '"I\'m driving next time, and we are NOT listening to your dramatic opera playlist."',
    ],
    [
      "Bet Gone Wrong",
      "{A} bets {B} they can't make it through an entire gala without picking a fight; {B} wins by charming everyone in the room—especially {A}.",
      '"Wait a minute—when did winning this bet start feeling like losing?"',
    ],
    [
      "Roof Standoff",
      "{A} tracks {B} to a rain-slicked clocktower expecting a final showdown, only for {B} to toss {A} the stolen artifact and ask if they're finally done pretending they're enemies.",
      '"Catch. Now tell me why you hesitated three times tonight."',
    ],
    [
      "Reluctant Compliment",
      "Caught off guard after {A} pulls off an impossible maneuver, {B} lets a genuine, breathless compliment slip—and tries desperately to backtrack as {A} beams.",
      '"No take-backs! You just called me brilliant in front of three witnesses!"',
    ],
    [
      "Cooking Contest",
      "Assigned as surprise partners in a charity cook-off, perfectionist {A} and chaotic genius {B} argue over every pinch of salt while stealing tastes off each other's spoons.",
      '"Hands off my sauce, {B}—actually, wait, why does that taste amazing?"',
    ],
    [
      "Secret Worry",
      "{A} goes missing during a storm and returns to find their supposed nemesis {B} pacing the lobby in wet boots, having searched half the town for them.",
      '"You hate me, remember? Why are you shaking?"',
    ],
    [
      "Truce Over Takeout",
      "After a grueling day where both of their projects nearly collapsed, {A} knocks on {B}'s office door holding two boxes of dumplings and a silent white flag.",
      '"Temporary ceasefire until midnight. Eat before it gets cold."',
    ],
    [
      "Unmasking the Soft Spot",
      "{A} catches ruthless rival {B} feeding stray cats behind the courthouse in a tailored coat and realizes their entire rivalry is in serious trouble.",
      '"Tell a single soul about Captain Whiskers and I will destroy your credibility."',
    ],
    [
      "The Line Crossed",
      "In the middle of another sharp argument where neither will back down an inch, {A} finally blurts out that the only reason {B} gets under their skin is because {A} can't stop thinking about them.",
      '"Say that again, {A}. Slower this time."',
    ],
    [
      "Victory Toast",
      "After finally defeating the real villain together, {A} and {B} clink chipped mugs on a quiet rooftop, realizing neither wants to go back to being rivals tomorrow.",
      '"So what do we do now that we\'re officially out of excuses to chase each other?"',
    ],
  ],
  AU: [
    [
      "Coffee Shop AU",
      "Sleep-deprived regular {A} orders the same chaotic espresso drink every morning at 6:30 a.m. until barista {B} starts writing tiny riddles—and eventually phone numbers—on the cup sleeves.",
      '"If I solve today\'s riddle, do I get a free pastry or your Friday evening?"',
    ],
    [
      "Soulmate Timer AU",
      "Everyone has a wrist timer counting down to the moment they meet their soulmate—and {A}'s hits zero right as {B} accidentally spills iced matcha all over {A}'s jacket.",
      '"Please tell me your wrist is buzzing right now too, because I\'m having a terrible morning."',
    ],
    [
      "Time Loop AU",
      "{A} has been reliving the same chaotic Tuesday for three weeks until they notice {B}, a stranger at the train platform, ducking a flying newspaper before it even hits the air.",
      '"Wait—you\'re stuck in Tuesday too?!"',
    ],
    [
      "Royalty & Bodyguard AU",
      "Rebellious heir {A} keeps trying to sneak out to the city night markets, only for stoic royal guard {B} to catch them at the garden wall—and quietly offer a better disguise.",
      '"If you\'re going to break curfew, Your Highness, at least wear boots you can run in."',
    ],
    [
      "Flower Shop & Tattoo Parlor AU",
      "Gentle florist {A} and deadpan tattoo artist {B} share a courtyard alley and communicate entirely by leaving potted succulents and sarcastic sketches on each other's back steps.",
      '"You drew a skull wearing a daisy crown. I\'m framing it behind the register."',
    ],
    [
      "Starship Crew AU",
      "Hotshot pilot {A} and meticulous chief engineer {B} argue over engine tolerances across three star systems, yet always end up sharing contraband tea on the observation deck.",
      '"If you pull one more hairpin turn around a nebula, {A}, I\'m welding your seat in place."',
    ],
    [
      "Ghost & Medium AU",
      "{A} moves into a crooked Victorian apartment expecting peace and quiet, only to meet charming century-old ghost {B} who insists on critiquing {A}'s furniture layout.",
      '"Move the armchair two feet left—you\'re blocking the best sunlight in the room."',
    ],
    [
      "Fantasy Tavern AU",
      "Retired adventurer {A} runs a cozy enchanted tavern where wandering bard {B} keeps returning between quests, always sitting at the same corner stool to trade stories.",
      '"New ballad tonight, {B}, or are you just here for the honey-spiced stew?"',
    ],
    [
      "Superhero & Secret Identity AU",
      "Masked hero {A} and sharp-eyed reporter {B} trade rooftop banter by night—while {A} tries not to panic when {B} casually recognizes {A}'s exact laugh in the newsroom.",
      '"Funny—a certain masked vigilante makes that exact same joke about my coffee."',
    ],
    [
      "Colorblind Soulmate AU",
      "In a world seen only in monochrome until you touch your soulmate, {A} hands {B} a dropped umbrella in a crowded crosswalk and the entire rainy street explodes into color.",
      '"Hold on—don\'t move! Is the sky really supposed to be that blue?"',
    ],
    [
      "Pirate & Cartographer AU",
      "Daring captain {A} hires stubborn royal cartographer {B} to chart an uncharted archipelago, quickly discovering {B} is far sharper with a compass—and a comeback—than expected.",
      '"My map is right, Captain. Your ship is just pointed at the wrong reef."',
    ],
    [
      "Modern Magic Bookstore AU",
      "{A} wanders into a hidden midnight bookshop that only appears in the rain, where enchanted bookseller {B} somehow always pulls the exact book {A} needs off the shelf.",
      '"Do you actually read minds, or are you just showing off?"',
    ],
    [
      "Rival Potion Makers AU",
      "Apprentice alchemists {A} and {B} accidentally fuse two experimental brews during a guild exam, creating a harmless glowing cloud that literally pulls them together whenever they stray ten feet apart.",
      '"Great. Now we have to brew the antidote before the headmaster sees us orbiting each other."',
    ],
    [
      "Detective & Antiquarian AU",
      "No-nonsense detective {A} keeps visiting eccentric antique dealer {B} for help deciphering museum heists—even on cases that barely involve antiques anymore.",
      '"Admit it, Detective: you just missed my tea and my sparkling commentary."',
    ],
    [
      "Dragon & Scholar AU",
      "Fearless folklore scholar {A} climbs a misty mountain expecting a terrifying dragon, only to find shapeshifting guardian {B} hoarding rare out-of-print books instead of gold.",
      '"Touch the first-edition atlas without washing your hands and I\'m roasting your boots."',
    ],
    [
      "Lighthouse Keeper AU",
      "Solitary lighthouse keeper {A} receives weekly supply boats piloted by sunny courier {B}, who always brings extra pastries and stays far longer than the tide schedule allows.",
      '"Engine trouble again, {B}? That\'s the fourth Thursday in a row."',
    ],
    [
      "Cyberpunk Hacker & Courier AU",
      "Voice-in-the-ear hacker {A} guides rooftop runner {B} through neon-lit rainstorms for months before they finally meet face to face at a quiet noodle stand at dawn.",
      '"Wait—you sound way less terrifying in person. Also, you owe me dumplings."',
    ],
    [
      "University Radio DJ AU",
      "Late-night campus DJ {A} fields calls from an insomniac regular known only as 'Starlight'—never guessing it's {B}, the quiet classmate who sits two rows ahead in morning lecture.",
      '"Wait a second... you just used the exact phrase my 2 a.m. caller said last night."',
    ],
    [
      "Clockwork City AU",
      "Brilliant watchmaker {A} fixes a mysterious brass locket brought in by airship navigator {B}, unlocking a hidden star-map that pulls both onto a sky-bound adventure.",
      '"Keep your goggles handy—my ship leaves the dock in twenty minutes."',
    ],
    [
      "Red String of Fate AU",
      "{A} has spent years ignoring the glowing red thread tied to their pinky until it snags on a subway handrail—and {B} on the other end tugs back with a delighted grin.",
      '"Finally! Do you have any idea how many revolving doors you almost dragged me through?"',
    ],
    [
      "Historical Pen Pals AU",
      "In a 1920s coastal town, {A} and {B} discover a loose brick in the library garden wall where their letters cross—and realize their messages are somehow bridging two different decades.",
      '"Check the oak tree by the pier at noon—I\'m leaving something that will prove it."',
    ],
    [
      "Figure Skater & Musician AU",
      "Competitive skater {A} struggles to find the right finale piece until they stumble upon pianist {B} practicing in an empty auditorium after hours and ask to skate to their composition.",
      '"Play that bridge one more time—I finally know how the jump lands."',
    ],
    [
      "Fairy Tale Baker AU",
      "Cursed to turn every spoken compliment into floating sugar-sparks, royal baker {A} tries to stay stoic around visiting envoy {B}—and immediately fills the kitchen with glitter.",
      '"Is it always snowing powdered sugar in here, or did you just like my coat?"',
    ],
    [
      "Space Station Botanist AU",
      "Lonely orbital botanist {A} tends the last greenhouse on a deep-space station, where grumpy security chief {B} keeps inventing reasons to inspect the strawberry vines.",
      '"Routine perimeter check. Also, are the mint leaves ready yet?"',
    ],
    [
      "Small-Town Bakery & Storm Chaser AU",
      "Every tornado season, storm chaser {B} blows back into town for two months and immediately heads to {A}'s diner for pie, lingering longer every single summer.",
      '"One slice of cherry, black coffee, and tell me what I missed since October."',
    ],
    [
      "Museum After Dark AU",
      "Night-shift curator {A} discovers a painted portrait comes gently to life after midnight—and charming Renaissance traveler {B} wants a full tour of the modern wing.",
      '"Explain the espresso machine one more time. It looks like glorious alchemy."',
    ],
    [
      "Band Tour Bus AU",
      "Tour photographer {A} and quiet lead guitarist {B} are the only two awake during overnight highway drives, trading headphones and secrets under the dashboard glow.",
      '"Here—listen to the demo before I play it for the rest of the band."',
    ],
    [
      "Wizard & Non-Magical Roommate AU",
      "{A} rents a suspiciously cheap apartment with charming roommate {B} and takes three weeks to notice the teacups wash themselves whenever {B} hums.",
      '"Look, if the broom sweeps on its own, I\'m not complaining—just warn me before the couch floats."',
    ],
    [
      "Train Dining Car AU",
      "On a three-day transcontinental sleeper train, stranger {A} and stranger {B} keep getting seated at the same two-top dining table and decide to treat every stop like a mini adventure.",
      '"Two more days until the coast. Want to pretend we\'re international spies at dinner?"',
    ],
    [
      "Arcade High-Score AU",
      "{A} and {B} spend an entire summer fighting over the #1 spot on a retro arcade cabinet using three-letter initials—until both show up at closing time to defend the throne.",
      '"Hold everything—YOU are the mysterious \'ACE\' who beat my score by forty points?!"',
    ],
    [
      "Enchanted Rain AU",
      "In a city where rain makes people blurt out whatever they're hiding, {A} and {B} duck under a narrow awning during a sudden cloudburst and desperately try not to get wet.",
      '"Don\'t step out—one raindrop hits my shoulder and I\'m going to embarrass myself."',
    ],
    [
      "Vampire & Night-Shift Baker AU",
      "Polite century-old vampire {B} visits {A}'s 24-hour sourdough bakery every night at 3 a.m. purely for the smell of warm cinnamon and {A}'s terrible midnight jokes.",
      '"You never actually eat the brioche, {B}, yet you tip twenty percent every night."',
    ],
    [
      "Mythic Messenger AU",
      "Winged courier {A} keeps intentionally dropping letters near mortal clockmaker {B}'s workshop just to have an excuse to stop by for repairs and conversation.",
      '"Funny how your compass breaks right outside my window every single Tuesday."',
    ],
    [
      "Board Game Cafe AU",
      "Competitive strategist {A} and chaotic dice-roller {B} get paired for a local board game tournament and accidentally become the neighborhood's favorite unstoppable duo.",
      '"Trust the chaos, {A}. Roll the twenty-sided die and watch magic happen."',
    ],
    [
      "Haunted Library AU",
      "Archivist {A} and folklore investigator {B} spend an overnight lock-in cataloging a supposedly haunted manor library—only to discover the 'ghost' is just setting them up on a candlelight date.",
      '"Did that chandelier just dim itself on purpose?"',
    ],
    [
      "Time Traveler's Diner AU",
      "No matter what century time-traveling historian {B} jumps to, they somehow keep running into {A} at a cozy corner diner that seems to exist slightly outside the timeline.",
      '"Same booth, different hat. Which century did you just escape from?"',
    ],
  ],
  Humor: [
    [
      "Terrible Fake Dating",
      "{A} and {B} agree to fake-date at a family reunion without rehearsing a single backstory, resulting in wildly conflicting stories about how they met—including a fictional llama.",
      '"Yes, Aunt Linda, we met in a kayak! Wait—{B}, why are you saying it was a bowling alley?"',
    ],
    [
      "Group Chat Chaos",
      "{A} means to text their best friend a dramatic paragraph about how cute {B} looked in glasses—and accidentally sends it straight to {B} instead.",
      '"For the record, I do look phenomenal in these frames. Keep typing."',
    ],
    [
      "Cooking Disaster",
      "{A} and {B} attempt to cook an impressive three-course gourmet meal together, set off the smoke alarm with garlic bread, and end up eating cold cereal on the kitchen floor.",
      '"Four stars for atmosphere. Minus two for the charred rosemary."',
    ],
    [
      "Petty Prank War",
      "A mild office prank escalates until {A} fills {B}'s desk with fifty tiny rubber ducks—only for {B} to retaliate by naming every single one after {A}'s favorite snacks.",
      '"Meet Captain Pretzel. He sits on your monitor now."',
    ],
    [
      "Wingman Backfire",
      "{A} tries to play matchmaker for {B} at a mixer, accidentally sabotaging every single candidate because nobody seems good enough for {B}.",
      '"He didn\'t like dogs, {B}! I was saving you from a catastrophe!"',
    ],
    [
      "IKEA Assembly Test",
      "{A} and {B} attempt to assemble a massive bookshelf without reading the manual, ending up with three mysterious leftover screws and a shelf that leans at a jaunty angle.",
      '"That\'s not crooked, {A}—it\'s mid-century dynamic."',
    ],
    [
      "Wrong Coat Pocket",
      "{A} and {B} accidentally swap identical coats at a noisy cafe, leading to a frantic text exchange over a baffling collection of receipts, guitar picks, and three loose tangerines.",
      '"Why do you have four packets of soy sauce and a tiny brass frog in your left pocket?"',
    ],
    [
      "Escape Room Meltdown",
      "{A} takes a 60-minute escape room way too seriously while {B} accidentally solves the final puzzle in ten seconds by pulling a bookshelf lever 'just to see what happens.'",
      '"I had a whole color-coded spreadsheet in my head and you just yanked a candlestick!"',
    ],
    [
      "Karaoke Ambush",
      "{B} signs {A} up for a surprise dramatic power-ballad duet at a packed karaoke bar, and {A} responds by committing 200% with full choreography.",
      '"You wanted a show, {B}? Grab the second microphone and hit the high note!"',
    ],
    [
      "Grocery List Mystery",
      "{B} adds increasingly absurd items ('12 limes', 'a tiny hat', 'mysterious orb') to {A}'s shared shopping app just to see which ones {A} will actually buy without asking.",
      '"I couldn\'t find a mysterious orb, so I got a disco ball ornament. You\'re welcome."',
    ],
    [
      "Aggressive Board Game Night",
      "Sweet, polite {A} transforms into a ruthless real-estate tycoon during Monopoly night, forcing {B} to trade away Boardwalk for a plate of freshly baked cookies.",
      '"Nothing personal, {B}—pay the rent or hand over the chocolate chip."',
    ],
    [
      "Autocorrect Catastrophe",
      "A single disastrous autocorrect in {A}'s dinner invitation convinces {B} they are dressing up for a formal pirate gala instead of a casual pasta night.",
      '"Look, I rented the velvet waistcoat—we are eating spaghetti like buccaneers."',
    ],
    [
      "Cat Judge",
      "{A} brings {B} over for the first time, terrified of their notoriously grumpy cat—who immediately ignores {A} and curls up purring on {B}'s lap like royalty.",
      '"I have fed that traitor for six years and he never once let me hold his paw!"',
    ],
    [
      "Competitive Mini-Golf",
      "What was supposed to be a cute mini-golf date turns into a fiercely narrated sports broadcast for {A} and {B} when {B} banks a ridiculous hole-in-one off a spinning windmill.",
      '"Check the rulebook, {A}! Ricocheting off the plastic alligator totally counts!"',
    ],
    [
      "Spying Gone Wrong",
      "{A} and {B} try to secretly observe their friends' first date from a nearby cafe booth, wearing horribly obvious disguises that fool literally no one.",
      '"Put the menu down, {B}, you\'re holding it upside down and staring right at them."',
    ],
    [
      "Midnight Snack Heist",
      "Staying at {B}'s parents' house, {A} and {B} attempt a silent mission to steal leftover pie from the fridge, only to knock over a tower of Tupperware at 2 a.m.",
      '"Freeze! Don\'t breathe! Maybe they\'ll think it was a very polite raccoon."',
    ],
    [
      "Terrible Haircut Rescue",
      "{A} attempts a bold late-night DIY bangs trim and calls {B} in total panic—leading to an emergency midnight barber session full of uncontrollable giggling.",
      '"Stop moving or I\'m making it an asymmetrical avant-garde statement!"',
    ],
    [
      "Overprepared Camper",
      "{A} packs for a weekend camping trip like they're crossing Antarctica, while {B} shows up with one hammock, marshmallows, and somehow still makes the better campfire.",
      '"You brought a solar-powered waffle iron?! Okay, fine, you win."',
    ],
    [
      "Wrong Trivia Team",
      "Accidentally seated on rival pub trivia teams, {A} and {B} lock eyes across the room and wage an intensely dramatic silent war over 1990s cartoon theme songs.",
      '"That was a tiebreaker stolen in broad daylight, {B}!"',
    ],
    [
      "Accidental Viral Video",
      "{A} tries to film a sleek aesthetic cooking clip while {B} walks through the background attempting to juggle three oranges—turning their chaotic outtake into an overnight internet hit.",
      '"Everyone in the comments is asking if the juggler is single. Tell them no."',
    ],
    [
      "Overly Honest Dentist",
      "{B} drives {A} home after a minor dental procedure while {A} is mildly loopy and loudly announces to the waiting room that {B} is 'statistically the prettiest human alive.'",
      '"Shh, let\'s get you to the car before you propose to the receptionist too."',
    ],
    [
      "Lost in a Corn Maze",
      "{A} swears they have an infallible internal compass, leading {B} straight back to the exact same wooden scarecrow three times in forty minutes.",
      '"Hello again, Bartholomew. Tell {A} we should have turned left."',
    ],
    [
      "Mystery Parcel",
      "Neither {A} nor {B} remembers ordering a six-foot inflatable flamingo—until {A} remembers a late-night bet they lost two weeks ago.",
      '"We don\'t even have a pool, {A}! Where are we putting him?!"',
    ],
    [
      "Horrible Poker Faces",
      "Trying to hide their brand-new relationship from their friends for a week, {A} and {B} act so suspiciously stiff that the entire group figures it out in under three minutes.",
      '"Why did you just shake my hand and call me \'colleague\' at brunch, {B}?"',
    ],
    [
      "Haunted House Bravery",
      "{A} brags they never flinch at haunted houses—then immediately vaults behind {B} the second a rubber bat drops from the ceiling.",
      '"That was a tactical reposition! And you screamed first!"',
    ],
    [
      "Alarm Clock Battle",
      "Early bird {A} and night owl {B} share a hotel room on a weekend trip, negotiating a delicate peace treaty over seven snooze alarms and aggressively loud coffee grinding.",
      '"If that cheerful whistle plays before 8 a.m. again, your phone goes in the ice bucket."',
    ],
    [
      "DIY Painting Chaos",
      "{A} and {B} try to paint a living room accent wall in one afternoon and somehow get more teal paint in each other's hair than on the plaster.",
      '"Hold still—you have a racing stripe straight down your nose."',
    ],
    [
      "Mysterious Thermostat War",
      "{A} is perpetually freezing and {B} runs like a furnace, sparking a covert silent war over the apartment thermostat and escalating layers of wool socks.",
      '"Who put a sticky note saying \'DO NOT TOUCH\' over 68 degrees?!"',
    ],
    [
      "Canoe Misadventure",
      "A romantic lakeside paddle goes hilariously sideways when {A} and {B} refuse to agree on which direction is left, spinning in dignified circles beside three unimpressed ducks.",
      '"Stop rowing on my side! We are literally orbiting a lily pad!"',
    ],
    [
      "Baking Judge",
      "{A} insists they can guess any dessert ingredient blindfolded; {B} accepts the challenge and slips in a spoonful of whipped cream right onto {A}'s chin.",
      '"Hmm, vanilla, mascarpone... and pure betrayal."',
    ],
    [
      "Dramatic Weather Forecast",
      "{B} mocks {A} for carrying an umbrella on a sunny morning—only for a freak cloudburst to hit ten minutes later, forcing {B} to grovel for shelter.",
      '"Say the magic words, {B}: \'You were right, {A}, as always.\'"',
    ],
    [
      "Awkward First Impression",
      "{A} tries to make a smooth, cool entrance to impress {B}, immediately trips over a completely flat rug, and plays it off by offering {B} a crumpled granola bar from the floor.",
      '"I meant to do that. Also, oat and honey?"',
    ],
    [
      "Secret Language of Memes",
      "{A} and {B} sit across a dead-silent formal dinner table communicating an entire comedy roast using only eyebrows and increasingly unhinged text memes.",
      '"Stop sending me pictures of disappointed owls—I\'m going to choke on my soup!"',
    ],
    [
      "Emergency Dance Lesson",
      "Twenty minutes before a friend's wedding reception, {A} confesses they have two left feet and {B} conducts a frantic hallway crash course in ballroom spinning.",
      '"One, two, spin—okay, maybe skip the spin so we don\'t knock over the cake."',
    ],
    [
      "Overprotective Best Friend",
      "When {A} and {B} finally start dating, their entire friend group reveals a literal chalkboard betting pool that has been running for eighteen months.",
      '"Wait—who bet on \'rainstorm confession in October\'? That\'s eerily specific!"',
    ],
    [
      "Movie Debate",
      "{A} and {B} spend two full hours arguing so passionately over which movie to watch that by the time they finally pick one, both fall asleep during the opening credits.",
      '"I wasn\'t asleep—I was critically resting my eyes during the trailers."',
    ],
  ],
  "Slow Burn": [
    [
      "Mutual Obliviousness",
      "Everyone in their circle knows {A} and {B} are hopelessly in love—except {A} and {B}, who each think the other is just extraordinarily affectionate and polite.",
      '"They bring me soup every time it rains, walk me home, and remember my mom\'s birthday. Obviously just a very dedicated friend!"',
    ],
    [
      "Quiet Routine",
      "Over two years of shared Tuesday night dinners, {A} realizes their favorite part of the entire week isn't the food—it's watching {B} tie an apron and recount every small detail of their day.",
      '"Same time next Tuesday? I\'ll pick up the crusty bread."',
    ],
    [
      "Almost Confession",
      "Walking home under amber streetlights, {A} reaches for {B}'s hand, hesitates a millimeter away, and feels {B}'s pinky gently hook around theirs instead.",
      '"You don\'t have to pull back, {A}."',
    ],
    [
      "Years of Pining",
      "{A} has kept a quiet crush on {B} through three seasons and two job changes—until {B} casually drops a memory from the very first day they met that proves {B} has been paying attention just as long.",
      '"You still remember what jacket I was wearing two Octobers ago?"',
    ],
    [
      "Lingering Touch",
      "While {B} helps adjust {A}'s collar before a big gala, both freeze as the friendly gesture stretches three seconds too long and the noisy room seems to vanish.",
      '"There—all fixed. Try not to look so startled."',
    ],
    [
      "Shared Apartment",
      "Months after moving in as purely practical roommates, {A} realizes {B}'s mugs, books, and favorite blanket have slowly braided into a life {A} never wants to untangle.",
      '"If we ever move out of this place... I don\'t actually want to live anywhere you aren\'t."',
    ],
    [
      "Late-Night Balcony",
      "After every group gathering, {A} and {B} somehow always end up as the last two awake on the balcony, talking softly until the sky turns pale indigo.",
      '"How is it already three in the morning? It feels like we sat down ten minutes ago."',
    ],
    [
      "Unspoken Jealousy",
      "{A} insists they are completely happy to see {B} go on a blind date—until {B} cancels it early and shows up at {A}'s door admitting they spent the whole evening wishing they were with {A} instead.",
      '"It was a perfectly nice restaurant. I just kept wanting to tell you how bad the breadsticks were."',
    ],
    [
      "Marginalia Romance",
      "For an entire year, {A} and {B} lend each other favorite novels and write tiny pencil notes in the margins—each book growing warmer and braver than the last.",
      '"Look at what I wrote on the very last page this time."',
    ],
    [
      "Fixing a Button",
      "{B} stands close to sew a loose coat button right on {A} before a chilly commute, neither daring to breathe as {A} watches the tiny crease of concentration between {B}'s brows.",
      '"Don\'t move—if I prick my thumb, I\'m blaming you for staring."',
    ],
    [
      "Saved Seat",
      "Without ever discussing it, {A} and {B} always save the seat beside them in every crowded room, meeting, and train car—and look subtly lost whenever the other isn't there.",
      '"I kept the window seat for you. Figured you\'d want the view."',
    ],
    [
      "Quiet Care",
      "{A} notices {B} always switches to the street side of the sidewalk, remembers how {A} takes their tea, and waits until {A}'s porch light turns on before driving away.",
      '"Wait—don\'t drive off yet. Come inside for a minute?"',
    ],
    [
      "Train Window Reflection",
      "Sitting across from each other on a quiet evening train, {A} catches {B} looking at them softly in the dark window reflection—and neither looks away this time.",
      '"Caught you. What are you thinking about?"',
    ],
    [
      "Slow Waltz Practice",
      "Practicing a dance step for a mutual friend's wedding in an empty living room, {A} and {B} realize halfway through the song that they stopped counting beats minutes ago.",
      '"I think we\'ve got the footwork down. We don\'t have to stop yet, though."',
    ],
    [
      "The Long Drive",
      "A six-hour road trip back from the mountains turns quiet after dusk, filled with soft indie tracks, shared thermoses, and {A}'s sudden realization that silence with {B} feels like home.",
      '"Take the scenic highway—I\'m in no hurry to get back."',
    ],
    [
      "Gentle Dare",
      "After months of careful dancing around the truth, {B} finally asks {A} what they would say if they knew the answer was guaranteed to be yes.",
      '"Careful, {B}—that\'s a dangerous question to ask me at midnight."',
    ],
    [
      "Kept Promise",
      "Years ago, {A} joked they'd visit the northern lights together someday; on {A}'s birthday, {B} slides two winter train tickets across the table with a shy smile.",
      '"You didn\'t think I forgot, did you?"',
    ],
    [
      "Midnight Kitchen Talk",
      "Unable to sleep, {A} finds {B} sitting at the kitchen table with two mugs already poured—because {B} always knows when {A}'s mind is racing.",
      '"Chamomile and honey. Sit down and tell me what\'s keeping you up."',
    ],
    [
      "Borrowed Book",
      "{A} notices {B} has been reading every obscure author {A} ever casually mentioned, just so they'll always have something new to talk about over Friday lunch.",
      '"You really read a 600-page maritime history just to debate chapter twelve with me?"',
    ],
    [
      "Rainy Greenhouse",
      "Sheltering inside a botanical glasshouse during an April storm, {A} brushes a stray droplet off {B}'s cheek and forgets to lower their hand.",
      '"I\'ve wanted to do that for about six months."',
    ],
    [
      "First Name Basis",
      "After months of teasing nicknames and sharp banter, {B} says {A}'s real name so softly in a quiet hallway that {A} stops dead in their tracks.",
      '"Say my name like that again and I\'m going to forget every sensible rule I made."',
    ],
    [
      "Shared Earbuds",
      "Waiting out a three-hour flight delay side by side, {A} hands {B} one earbud, and gradually their shoulders lean together until their fingers brush between the armrests.",
      '"Skip to track seven—this is the one that always reminds me of you."',
    ],
    [
      "Unnoticed Sketch",
      "{A} is an artist who claims they only draw architecture—until {B} flips to the back of the sketchbook and finds twenty gentle, unmistakable studies of {B}'s hands and laugh.",
      '"You told me these were studies of cathedral arches."',
    ],
    [
      "New Year Countdown",
      "At a noisy New Year's rooftop party, {A} and {B} slowly drift away from the crowd until they're standing shoulder-to-shoulder at ten seconds to midnight.",
      '"Three... two... happy new year, {A}."',
    ],
    [
      "Sunday Farmers Market",
      "Without ever calling it a date, {A} and {B} have gone to the Sunday morning market together for forty weeks straight—until a vendor calls them 'the cutest couple on the block' and neither corrects them.",
      '"Notice you didn\'t tell the peach lady we\'re just friends."',
    ],
    [
      "Quiet Confession in the Car",
      "Parked outside {A}'s building with the windshield wipers ticking in the rain, neither {A} nor {B} reaches for the door handle because both know tonight is finally the night.",
      '"If I ask you to come upstairs for coffee, are we finally going to stop pretending?"',
    ],
    [
      "Tending a Bruise",
      "{A} carefully presses an ice pack to {B}'s scraped knuckles after a rough afternoon, their voices dropping lower as the distance between them shrinks to inches.",
      '"You always look at me like that when you\'re trying not to lecture me."',
    ],
    [
      "The Extra Key",
      "{B} hands {A} a spare apartment key 'just for emergencies and watering plants,' though both know it's the biggest quiet milestone they've crossed all year.",
      '"It even has the little star keychain. Try not to lose it."',
    ],
    [
      "Fireworks Glow",
      "While everyone else looks up at the summer fireworks, {A} glances sideways and realizes {B} has been watching {A}'s face the entire time.",
      '"You\'re missing the grand finale, {B}." "No, I\'m really not."',
    ],
    [
      "Winter Walk",
      "Walking through crunching snow after months of careful friendship, {A} slips their cold hand into {B}'s bare hand—and {B} immediately laces their fingers tight.",
      '"About time. My left hand was getting jealous."',
    ],
    [
      "Unfinished Letter",
      "{A} starts writing down every small reason they fell for {B} on a napkin at a quiet diner, only for {B} to gently slide it closer and ask to read the rest aloud.",
      '"Wait—number four is \'the way you squint when you\'re reading menus\'?"',
    ],
    [
      "Library Closing Bell",
      "Staying until the closing chimes every Thursday for a semester, {A} and {B} realize the research project finished weeks ago—neither just wanted to cancel Thursdays.",
      '"So... what are we pretending to study next week?"',
    ],
    [
      "Morning Light",
      "After falling asleep talking on the couch during a movie marathon, {A} wakes at sunrise to find {B} already awake, smiling softly as if they've been memorizing the moment.",
      '"Good morning. Don\'t get up yet—I\'m finally brave enough to tell you something."',
    ],
    [
      "Quietly Chosen",
      "At a crowded party full of old acquaintances, {A} looks across the room and instantly locks eyes with {B}, who is already walking over with {A}'s favorite drink.",
      '"Saved you from small talk. Want to steal the porch swing?"',
    ],
    [
      "The Tipping Point",
      "Months of steady kindness and almost-touches culminate when {B} stops {A} at the door and admits they can't keep pretending this is ordinary friendship anymore.",
      '"Tell me if I\'m imagining this, {A}—because I\'ve been half in love with you since spring."',
    ],
    [
      "Finally Home",
      "After a year of slow glances and careful steps, {A} and {B} share their first unhurried kiss on an empty rain-lit porch and laugh softly at how long it took them to get here.",
      '"Worth every single minute of the wait."',
    ],
  ],
};

export const OTP_PROMPTS: readonly OtpPromptEntry[] = OTP_MOODS.flatMap((mood) => {
  const moodSlug = mood.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return RAW_PROMPTS[mood].map(([trope, template, sceneSpark], index) => ({
    id: `otp-${moodSlug}-${String(index + 1).padStart(2, "0")}`,
    mood,
    trope,
    template,
    sceneSpark,
  }));
});

export function normalizeCharacterName(value: string, fallback: string): string {
  const cleaned = value.trim().replace(/\s+/g, " ");
  return cleaned.length > 0 ? cleaned.slice(0, 40) : fallback;
}

export function renderOtpText(template: string, nameA: string, nameB: string): string {
  const safeA = normalizeCharacterName(nameA, "Person A");
  const safeB = normalizeCharacterName(nameB, "Person B");
  return template.replace(/\{A\}/g, safeA).replace(/\{B\}/g, safeB);
}

export function filterOtpPrompts(mood: OtpMood | "all"): OtpPromptEntry[] {
  if (mood === "all") return [...OTP_PROMPTS];
  return OTP_PROMPTS.filter((p) => p.mood === mood);
}

export function drawOtpPrompts(
  mood: OtpMood | "all",
  count: number,
  usedIds: string[] = [],
  noRepeat = true,
  rng: () => number = Math.random,
): { drawn: OtpPromptEntry[]; nextUsed: string[]; reshuffled: boolean } {
  const safeCount = Math.max(1, Math.min(10, Math.floor(count)));
  const pool = filterOtpPrompts(mood);
  if (pool.length === 0) return { drawn: [], nextUsed: usedIds, reshuffled: false };

  const usedSet = new Set(noRepeat ? usedIds : []);
  const candidates = pool.filter((p) => !usedSet.has(p.id));
  let reshuffled = false;

  if (candidates.length < safeCount) {
    // Keep remaining unseen items first, then reshuffle the rest so zero within-batch duplicates occur
    reshuffled = noRepeat && usedIds.length > 0;
    const pickedIds = new Set(candidates.map((c) => c.id));
    const rest = pool.filter((p) => !pickedIds.has(p.id));
    const shuffledRest = [...rest];
    for (let i = shuffledRest.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledRest[i], shuffledRest[j]] = [shuffledRest[j], shuffledRest[i]];
    }
    const shuffledFirst = [...candidates];
    for (let i = shuffledFirst.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledFirst[i], shuffledFirst[j]] = [shuffledFirst[j], shuffledFirst[i]];
    }
    const combined = [...shuffledFirst, ...shuffledRest];
    const drawn = combined.slice(0, Math.min(safeCount, combined.length));
    return {
      drawn,
      nextUsed: noRepeat ? drawn.map((d) => d.id) : [],
      reshuffled,
    };
  }

  // Fisher-Yates shuffle on candidates
  const shuffled = [...candidates];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  let drawn: OtpPromptEntry[];
  if (mood === "all" && safeCount <= OTP_MOODS.length) {
    // Prefer mood diversity when drawing across "all"
    const byMood = new Map<OtpMood, OtpPromptEntry[]>();
    for (const item of shuffled) {
      const list = byMood.get(item.mood) ?? [];
      list.push(item);
      byMood.set(item.mood, list);
    }
    const moodOrder = [...OTP_MOODS];
    for (let i = moodOrder.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [moodOrder[i], moodOrder[j]] = [moodOrder[j], moodOrder[i]];
    }
    drawn = [];
    const chosenIds = new Set<string>();
    for (const m of moodOrder) {
      if (drawn.length >= safeCount) break;
      const list = byMood.get(m);
      if (list && list.length > 0) {
        drawn.push(list[0]);
        chosenIds.add(list[0].id);
      }
    }
    for (const item of shuffled) {
      if (drawn.length >= safeCount) break;
      if (!chosenIds.has(item.id)) {
        drawn.push(item);
        chosenIds.add(item.id);
      }
    }
  } else {
    drawn = shuffled.slice(0, safeCount);
  }

  const nextUsed = noRepeat ? [...usedIds, ...drawn.map((d) => d.id)] : [];
  return { drawn, nextUsed, reshuffled };
}

export function formatOtpPromptsCopyText(
  items: OtpPromptEntry[],
  nameA: string,
  nameB: string,
): string {
  return items
    .map((item, idx) => {
      const text = renderOtpText(item.template, nameA, nameB);
      const spark = renderOtpText(item.sceneSpark, nameA, nameB);
      return `${idx + 1}. [${item.mood} · ${item.trope}] ${text}\n   Opening spark: ${spark}`;
    })
    .join("\n\n");
}
