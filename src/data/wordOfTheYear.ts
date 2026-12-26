export const ACCENTS = {
  calm: "#356760", courage: "#a13e2c", connection: "#973d61", growth: "#526c33",
  health: "#286580", work: "#405687", creative: "#774691", play: "#9a510e",
  money: "#37634a", rest: "#605785",
};

type Tag = keyof typeof ACCENTS;

export interface YearWord {
  slug: string;
  word: string;
  meaning: string;
  action: string;
  tags: Tag[];
}

function entry(word: string, meaning: string, action: string, ...tags: Tag[]): YearWord {
  return { slug: word.toLowerCase(), word, meaning, action, tags };
}

export const WORDS = [
  entry("Still", "Let a quiet moment last a little longer.", "Sit by a window for five minutes before opening your messages.", "calm", "rest"),
  entry("Ease", "Give yourself room between tasks.", "Leave ten minutes free between two appointments.", "calm", "work"),
  entry("Peace", "Make room for a gentler conversation.", "Ask someone what would make their day easier.", "calm", "connection"),
  entry("Breathe", "Take a moment to settle before you begin.", "Take three slow breaths before your next call.", "calm", "health"),
  entry("Space", "Leave room for an idea to take shape.", "Clear one corner of your desk for a sketchbook.", "calm", "creative"),
  entry("Patience", "Give slow progress time to show.", "Date a photo of something you are growing or making.", "calm", "growth"),
  entry("Quiet", "Choose a little less noise in your day.", "Eat one breakfast with the radio and phone off.", "calm", "rest"),
  entry("Balance", "Give doing and resting a turn each.", "Block a short break after your busiest hour.", "calm", "work"),
  entry("Anchor", "Keep one familiar habit on busy days.", "Put a glass of water beside your breakfast plate tomorrow.", "calm", "health"),
  entry("Gentle", "Use a softer tone with yourself and others.", "Replace one criticism with a specific offer of help.", "calm", "connection"),
  entry("Clarity", "See what matters before making a choice.", "Write down the one thing you most want to save for.", "calm", "money"),
  entry("Presence", "Give the person in front of you your attention.", "Put your phone away for a whole conversation.", "calm", "connection"),
  entry("Simple", "Make one everyday choice easier.", "Plan two lunches around the same ingredients.", "calm", "money"),
  entry("Listen", "Let someone finish before shaping your reply.", "Ask one follow-up question before offering advice.", "calm", "growth"),
  entry("Drift", "Let curiosity set the direction for a while.", "Walk for ten minutes without picking a destination.", "calm", "play"),
  entry("Brave", "Take a small step into unfamiliar territory.", "Volunteer for one new task at your next meeting.", "courage", "work"),
  entry("Voice", "Say what you really think with care.", "Tell a friend which plan you would actually prefer.", "courage", "connection"),
  entry("Leap", "Start before you feel fully ready.", "Sign up for a free introduction to a skill you want.", "courage", "growth"),
  entry("Dare", "Try making something outside your usual style.", "Draw a portrait without looking down at the paper.", "courage", "creative"),
  entry("Bold", "Give a playful idea a public outing.", "Wear your brightest color on an ordinary day.", "courage", "play"),
  entry("Trust", "Let someone else help carry a task.", "Ask a friend to choose the route for your next walk.", "courage", "connection"),
  entry("Resolve", "Stand by a choice you made for a reason.", "Write your spending limit before your next shopping trip.", "courage", "money"),
  entry("Honest", "Let someone know where you stand.", "Tell a friend one thing you need from them this week.", "courage", "connection"),
  entry("Begin", "Turn a plan into a first attempt.", "Open a blank document and write the first three lines.", "courage", "work"),
  entry("Explore", "Find a new way to enjoy moving.", "Try a different path on your next walk.", "courage", "health"),
  entry("Reach", "Try something just beyond your current skill.", "Attempt one harder exercise in a subject you enjoy.", "courage", "growth"),
  entry("Open", "Give an unfamiliar experience a chance.", "Try a game you have never played before.", "courage", "play"),
  entry("Ask", "Make a clear request instead of guessing.", "Ask a colleague for feedback on one paragraph.", "courage", "work"),
  entry("Adventure", "Look for a small first close to home.", "Visit a nearby park you have never entered.", "courage", "play"),
  entry("Stand", "Protect time that belongs to you.", "Decline one optional invitation on a crowded day.", "courage", "rest"),
  entry("Gather", "Bring people together around something simple.", "Invite two friends over for tea or a game.", "connection", "play"),
  entry("Kindness", "Notice a chance to make life easier for someone.", "Offer to run a small errand for a neighbor.", "connection", "calm"),
  entry("Belong", "Become a familiar face in a group.", "Attend one open gathering at your library.", "connection", "growth"),
  entry("Warmth", "Make someone feel comfortable and welcome.", "Make a hot drink for someone taking a break.", "connection", "rest"),
  entry("Share", "Let someone see what interests you.", "Send a friend a photo of something you made.", "connection", "creative"),
  entry("Care", "Show up for someone in an everyday way.", "Offer to take a short walk with a busy friend.", "connection", "health"),
  entry("Together", "Make progress in good company.", "Arrange a twenty-minute work session with a peer.", "connection", "work"),
  entry("Gratitude", "Name a small thing someone did for you.", "Send a thank-you message naming the moment you remember.", "connection", "calm"),
  entry("Welcome", "Help someone new feel included.", "Introduce yourself to someone new in your group.", "connection", "courage"),
  entry("Give", "Put something you have to good use for others.", "Donate one useful item you no longer need.", "connection", "money"),
  entry("Celebrate", "Mark the small wins people often skip.", "Call someone to cheer a recent accomplishment.", "connection", "play"),
  entry("Bridge", "Find common ground across a difference.", "Ask someone with a different hobby to show you the basics.", "connection", "courage"),
  entry("Remember", "Keep a shared memory close.", "Write a caption for an old photo and send it to a friend.", "connection", "creative"),
  entry("Support", "Give someone a practical hand.", "Offer to proofread a page for a teammate.", "connection", "work"),
  entry("Nearby", "Spend time with people close to home.", "Invite a neighbor to join you on a local outing.", "connection", "health"),
  entry("Steady", "Keep showing up in small, repeatable ways.", "Set aside ten minutes on two days for the same project.", "growth", "work"),
  entry("Learn", "Make time to be a beginner.", "Follow a short tutorial and make one sample.", "growth", "creative"),
  entry("Curious", "Follow a question just for the pleasure of it.", "Look up the story behind a local street name.", "growth", "play"),
  entry("Practice", "Build familiarity through repetition.", "Repeat a favorite dance step for five minutes twice.", "growth", "health"),
  entry("Stretch", "Try a slightly bigger challenge.", "Introduce yourself first at your next gathering.", "growth", "courage"),
  entry("Reflect", "Use what happened to guide your next choice.", "Write one thing to keep and one thing to change from last week.", "growth", "calm"),
  entry("Adapt", "Change your approach when life changes.", "Move one demanding task to your most alert hour.", "growth", "work"),
  entry("Progress", "Make a small gain you can see.", "Mark the first milestone on a savings chart.", "growth", "money"),
  entry("Bloom", "Give an emerging interest regular attention.", "Spend fifteen minutes developing an old sketch or note.", "growth", "creative"),
  entry("Renew", "Return to something that used to refresh you.", "Revisit a favorite reading spot for one chapter.", "growth", "rest"),
  entry("Discover", "Find something new in a familiar place.", "Identify one tree or bird on your usual route.", "growth", "play"),
  entry("Expand", "Learn from someone outside your circle.", "Ask a friend to introduce you to a favorite author.", "growth", "connection"),
  entry("Build", "Add one useful piece at a time.", "Make a checklist for a task you repeat often.", "growth", "work"),
  entry("Perspective", "Look at a familiar problem from another angle.", "Write the advice you would give a friend in your situation.", "growth", "calm"),
  entry("Experiment", "Test a possibility before deciding.", "Try a different morning routine for one day and note what worked.", "growth", "courage"),
  entry("Move", "Choose movement you look forward to.", "Dance to one song while getting ready.", "health", "play"),
  entry("Energy", "Notice when you feel ready for different tasks.", "Track your energy at breakfast, lunch and dinner for one day.", "health", "work"),
  entry("Nourish", "Give an everyday meal a little attention.", "Add a favorite vegetable to one meal.", "health", "calm"),
  entry("Rhythm", "Find a daily pattern that feels comfortable.", "Start winding down at the same time two nights in a row.", "health", "rest"),
  entry("Strength", "Notice what your body can already do.", "Write down three physical tasks you did today.", "health", "growth"),
  entry("Fresh", "Bring variety to your plate.", "Try a new combination of herbs in a familiar dish.", "health", "creative"),
  entry("Outdoors", "Make fresh air part of your day.", "Take your afternoon snack outside.", "health", "play"),
  entry("Stride", "Choose your own pace and direction.", "Plan a short walking route with one new stop.", "health", "courage"),
  entry("Flow", "Move at a pace that feels natural.", "Spend five minutes stretching gently to a favorite song.", "health", "calm"),
  entry("Fuel", "Plan ahead for a busy day.", "Pack a snack the night before your next outing.", "health", "work"),
  entry("Pause", "Make room for pauses in an active day.", "Sit down for a quiet break after a long errand.", "health", "rest"),
  entry("Vitality", "Bring a little movement into time with others.", "Suggest a walking catch-up instead of a seated one.", "health", "connection"),
  entry("Refresh", "Take a short break that changes your surroundings.", "Step outside for five minutes after lunch.", "health", "rest"),
  entry("Ready", "Make tomorrow’s habit easier to start.", "Set out comfortable shoes by the door tonight.", "health", "growth"),
  entry("Savor", "Pay attention to the food in front of you.", "Notice three flavors in the first bites of dinner.", "health", "calm"),
  entry("Focus", "Give one task your full attention.", "Close unrelated tabs for a twenty-minute work block.", "work", "calm"),
  entry("Finish", "Bring one loose end to a close.", "Choose a task under ten minutes and complete it today.", "work", "growth"),
  entry("Purpose", "Know why a task deserves your time.", "Write one sentence about who your current project helps.", "work", "courage"),
  entry("Craft", "Take pride in a small detail.", "Polish the opening of a draft you care about.", "work", "creative"),
  entry("Order", "Make what you need easy to find.", "Sort the files from one project into a single folder.", "work", "calm"),
  entry("Plan", "Know what a project will take before you start.", "List the supplies and costs for your next project.", "work", "money"),
  entry("Teamwork", "Make shared work easier to follow.", "Send a teammate a clear summary of your next steps.", "work", "connection"),
  entry("Delegate", "Give someone else room to take the lead.", "Invite a teammate to lead one part of a meeting.", "work", "courage"),
  entry("Priority", "Decide what can wait.", "Move one low-priority task off tomorrow’s list.", "work", "rest"),
  entry("Momentum", "Make the next step easy to see.", "End a work session by writing down exactly where to start next.", "work", "growth"),
  entry("Deliver", "Put useful work into someone’s hands.", "Send a short working draft to the person who needs it.", "work", "courage"),
  entry("Precision", "Make one detail clearer for your reader.", "Replace a vague instruction with a concrete example.", "work", "creative"),
  entry("Prepare", "Set up your space for a comfortable start.", "Adjust your chair and clear space for your feet.", "work", "health"),
  entry("Improve", "Make a familiar process a little easier.", "Turn a frequent email reply into a reusable template.", "work", "growth"),
  entry("Boundaries", "Give your workday a clear ending.", "Choose a stopping time and close your laptop then.", "work", "rest"),
  entry("Imagine", "Picture a possibility without judging it.", "Sketch a room you would love to spend a day in.", "creative", "play"),
  entry("Make", "Turn a loose idea into something you can hold.", "Fold a sheet of paper into a tiny booklet and fill one page.", "creative", "growth"),
  entry("Color", "Notice the shades around you.", "Collect three photos in different shades of blue.", "creative", "calm"),
  entry("Story", "Find a thread in an everyday memory.", "Ask a relative about their first job and write down one scene.", "creative", "connection"),
  entry("Wonder", "Look twice at something ordinary.", "Photograph an everyday object from three unusual angles.", "creative", "play"),
  entry("Design", "Shape something around the person using it.", "Rearrange a page so the most useful information comes first.", "creative", "work"),
  entry("Express", "Give a feeling a visible form.", "Draw your mood using only shapes and colors.", "creative", "courage"),
  entry("Inspire", "Pass along something that sparked an idea.", "Send a friend a poem and say which image stayed with you.", "creative", "connection"),
  entry("Invent", "Find a new use for what you own.", "Turn an empty jar into a small desk organizer.", "creative", "money"),
  entry("Sketch", "Let a rough outline be enough.", "Draw the view from your seat for two minutes.", "creative", "rest"),
  entry("Capture", "Notice details while you move.", "Take a photo of an interesting shadow on a walk.", "creative", "health"),
  entry("Write", "Give a thought a place on the page.", "Write five sentences about the best part of yesterday.", "creative", "growth"),
  entry("Remix", "Combine familiar things in an unexpected way.", "Make a collage from two old flyers.", "creative", "play"),
  entry("Dream", "Let your mind wander beyond today’s tasks.", "Describe an ideal free afternoon in a notebook.", "creative", "rest"),
  entry("Original", "Let your own taste guide a choice.", "Make a small drawing from memory before looking at references.", "creative", "courage"),
  entry("Joy", "Share a moment of uncomplicated delight.", "Send a friend a picture that made you smile.", "play", "connection"),
  entry("Laugh", "Make a little time for humor.", "Watch a short comedy clip during a break.", "play", "rest"),
  entry("Fun", "Bring a game into a routine task.", "Race a five-minute timer to tidy your desk.", "play", "work"),
  entry("Delight", "Notice a small pleasure as it happens.", "Write down three pleasant sounds you heard today.", "play", "calm"),
  entry("Freedom", "Keep a piece of the day unplanned.", "Leave half an hour open and choose what to do when it arrives.", "play", "rest"),
  entry("Dance", "Let music get you moving.", "Try one new move during the chorus of a song.", "play", "health"),
  entry("Surprise", "Break the routine with a thoughtful gesture.", "Tuck a cheerful note into someone’s lunch.", "play", "connection"),
  entry("Spark", "Follow a tiny burst of interest.", "Spend ten minutes trying the first hobby on your wish list.", "play", "creative"),
  entry("Lightness", "Let a small task feel less serious.", "Give today’s to-do list a silly title.", "play", "calm"),
  entry("Roam", "Enjoy the journey at your own speed.", "Take a scenic detour on one errand.", "play", "health"),
  entry("Try", "Enjoy a first attempt even if it feels awkward.", "Try juggling with two rolled socks.", "play", "courage"),
  entry("Puzzle", "Enjoy figuring something out.", "Solve one short puzzle with your morning drink.", "play", "growth"),
  entry("Whimsy", "Add a touch of the unexpected.", "Draw a tiny hat on a photo in your notebook.", "play", "creative"),
  entry("Treasure", "Rediscover something you already own.", "Pull out a forgotten game and play a round.", "play", "money"),
  entry("Spontaneity", "Leave room to change your plans for fun.", "Pick a free local event on the day and go.", "play", "courage"),
  entry("Enough", "Recognize when you already have what you need.", "List three things at home that still serve you well.", "money", "calm"),
  entry("Save", "Set a little aside for a future plan.", "Put spare change in a jar labeled with your goal.", "money", "growth"),
  entry("Choose", "Spend in line with what matters to you.", "Pick one optional expense to skip this week.", "money", "courage"),
  entry("Resourceful", "Use what is on hand in a new way.", "Make lunch from three ingredients already in your kitchen.", "money", "creative"),
  entry("Thrift", "Enjoy finding value close to home.", "Borrow a book or game from the library.", "money", "play"),
  entry("Security", "Keep important details easy to find.", "Gather this month’s bills in one folder.", "money", "work"),
  entry("Mindful", "Give a purchase a moment of thought.", "Leave a nonessential item on your wish list overnight.", "money", "calm"),
  entry("Generosity", "Give in a way that fits your means.", "Offer an hour of help to a friend moving or organizing.", "money", "connection"),
  entry("Budget", "Give everyday spending a simple plan.", "Set a grocery target before writing your shopping list.", "money", "work"),
  entry("Repair", "Extend the life of something you like.", "Sew a loose button back onto a shirt.", "money", "creative"),
  entry("Value", "Notice which purchases earn their place.", "Review three recent purchases and circle the most useful one.", "money", "growth"),
  entry("Trade", "Exchange useful things with a neighbor.", "Offer a book swap to someone nearby.", "money", "connection"),
  entry("Reserve", "Leave a little room for the unexpected.", "Mark one evening for a free activity at home.", "money", "rest"),
  entry("Track", "Get curious about everyday routines and costs.", "Note what you spend on snacks for three days.", "money", "health"),
  entry("Reuse", "Enjoy a familiar thing in a different setting.", "Pack a picnic with leftovers and a blanket from home.", "money", "play"),
  entry("Rest", "Give yourself time to do very little.", "Lie down for ten quiet minutes after a busy afternoon.", "rest", "health"),
  entry("Slow", "Take your time with one ordinary ritual.", "Drink your morning coffee without multitasking.", "rest", "calm"),
  entry("Unplug", "Make time together free of screens.", "Suggest a phone-free dinner with a friend.", "rest", "connection"),
  entry("Comfort", "Notice what helps you feel at home.", "Set up a favorite chair with a cushion and a throw.", "rest", "health"),
  entry("Room", "Leave breathing space in your calendar.", "Shorten one meeting you organize by five minutes.", "rest", "work"),
  entry("Restore", "Return to making things for pleasure.", "Spend ten minutes coloring without trying to finish the page.", "rest", "creative"),
  entry("Sleep", "Give bedtime a place in your plans.", "Set a reminder to put your book down at bedtime.", "rest", "health"),
  entry("Hush", "Find a pocket of silence in a busy place.", "Spend five minutes in the quietest room you can find.", "rest", "calm"),
  entry("Release", "Let go of a commitment that has run its course.", "Cross one outdated goal off an old list.", "rest", "courage"),
  entry("Leisure", "Give a hobby a real spot in your week.", "Book a half hour with a favorite game or novel.", "rest", "play"),
  entry("Softness", "Offer a little tenderness at the end of the day.", "Send someone a goodnight message with a kind thought.", "rest", "connection"),
  entry("Retreat", "Create a small getaway at home.", "Set aside an hour for a library book and homemade tea.", "rest", "money"),
  entry("Reset", "Give the next day a clean start.", "Clear your workspace before you leave it tonight.", "rest", "work"),
  entry("Solitude", "Spend time getting to know your own thoughts.", "Take a notebook to a quiet spot and write for ten minutes.", "rest", "growth"),
  entry("Unwind", "Close the day with an easy ritual.", "Make a short evening playlist and listen before bed.", "rest", "creative"),
];

export const WORD_PATH = "/word-of-the-year-generator";

function option(label: string, reason: string, weights: Partial<Record<Tag, number>>) {
  return { label, reason, weights };
}

export const QUESTIONS = [
  { prompt: "How did 2026 feel?", options: [
    option("Rushed", "you want breathing room after a rushed year", { calm: 3, rest: 2 }),
    option("Stuck", "you’re ready to get moving again", { growth: 2, courage: 2, creative: 1 }),
    option("Heavy", "you could use a lighter week after a heavy year", { rest: 3, play: 2 }),
    option("Good, I want more", "you want to build on a good year", { growth: 3, play: 2 }),
  ] },
  { prompt: "What do you want more of?", options: [
    option("Calm", "you’re looking for calm", { calm: 5, rest: 1 }),
    option("Courage", "you want to act with courage", { courage: 5 }),
    option("Connection", "you want to feel closer to people", { connection: 5 }),
    option("Growth", "you want to keep growing", { growth: 5 }),
  ] },
  { prompt: "Where should it show up most?", options: [
    option("Work", "you want a change at work", { work: 4, money: 2 }),
    option("Body & health", "you want to care for your body", { health: 4, rest: 1 }),
    option("People", "relationships come first for you", { connection: 4 }),
    option("Creative life", "you want room for creativity", { creative: 4, play: 1 }),
  ] },
  { prompt: "Your pace for 2027?", options: [
    option("Slow it down", "you chose a slower pace", { rest: 3, calm: 2 }),
    option("Steady", "you prefer steady steps", { money: 2, work: 2, growth: 1 }),
    option("Go bold", "you’re ready for a bold step", { courage: 3, play: 2 }),
  ] },
  { prompt: "Pick a morning.", options: [
    option("Quiet coffee alone", "you like a quiet start", { calm: 3, rest: 2 }),
    option("A run outside", "you picked an active morning", { health: 3, courage: 1 }),
    option("Breakfast with friends", "you’d start the day with friends", { connection: 3, play: 1 }),
    option("Making something", "you’d start the day making something", { creative: 3, work: 1 }),
  ] },
];

export function matchWords(answers: number[]) {
  if (answers.length !== QUESTIONS.length) throw new RangeError("Expected five answers");
  const choices = QUESTIONS.map(({ options }, index) => {
    const choice = options[answers[index]];
    if (!choice) throw new RangeError("Unknown answer");
    return choice;
  });
  return WORDS.map((entry, rank) => {
    const contributions = choices.map(({ weights, reason }) => ({
      reason,
      points: entry.tags.reduce((sum, tag, i) => sum + (weights[tag] ?? 0) * (i === 0 ? 2 : 1), 0),
    }));
    const score = contributions.reduce((sum, c) => sum + c.points, 0);
    const why = contributions.sort((a, b) => b.points - a.points)
      .filter((c) => c.points > 0).slice(0, 2).map((c) => c.reason).join(" and ");
    return { entry, rank, score, reason: `Fits because ${why}.` };
  }).sort((a, b) => b.score - a.score || a.rank - b.rank).slice(0, 3);
}

export function drawWord(previous?: string, random = Math.random) {
  const pool = WORDS.filter(({ slug }) => slug !== previous);
  return pool[Math.floor(random() * pool.length)];
}
