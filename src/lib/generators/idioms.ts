import { createRng } from "@/lib/randomGenerators";

export type IdiomCategory = "everyday" | "work" | "figurative";
export type IdiomDifficulty = "beginner" | "intermediate" | "advanced";
export type IdiomCategoryFilter = "all" | IdiomCategory;
export type IdiomDifficultyFilter = "all" | IdiomDifficulty;

export interface IdiomEntry {
  id: string;
  phrase: string;
  category: IdiomCategory;
  difficulty: IdiomDifficulty;
  hint: string;
  meaning: string;
  example: string;
}

export const IDIOM_CATEGORY_OPTIONS: { value: IdiomCategoryFilter; label: string }[] = [
  { value: "all", label: "All scenarios" },
  { value: "everyday", label: "Everyday" },
  { value: "work", label: "Work & Business" },
  { value: "figurative", label: "Fun & Figurative" },
];

export const IDIOM_DIFFICULTY_OPTIONS: { value: IdiomDifficultyFilter; label: string }[] = [
  { value: "all", label: "All levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export const IDIOM_CATEGORY_LABELS: Record<IdiomCategory, string> = {
  everyday: "Everyday",
  work: "Work & Business",
  figurative: "Fun & Figurative",
};

export const IDIOM_DIFFICULTY_LABELS: Record<IdiomDifficulty, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

/**
 * Original English idioms & phrases practice deck (60 entries: 20 Everyday,
 * 20 Work & Business, 20 Fun & Figurative). Every definition, context cue, and
 * example sentence is written from scratch for guess-first-then-reveal study.
 */
export const IDIOM_BANK: readonly IdiomEntry[] = [
  // Everyday (20)
  {
    id: "break-the-ice",
    phrase: "Break the ice",
    category: "everyday",
    difficulty: "beginner",
    hint: "Used at the start of a gathering with new people.",
    meaning: "Say or do something light to make strangers feel comfortable talking.",
    example: "Our host asked everyone for their weirdest snack habit to break the ice before dinner.",
  },
  {
    id: "piece-of-cake",
    phrase: "Piece of cake",
    category: "everyday",
    difficulty: "beginner",
    hint: "Used when a task feels surprisingly simple.",
    meaning: "Something very easy to finish without much effort.",
    example: "After practicing the route twice, parallel parking in that tight spot was a piece of cake.",
  },
  {
    id: "under-the-weather",
    phrase: "Under the weather",
    category: "everyday",
    difficulty: "beginner",
    hint: "Used when talking about how your body feels today.",
    meaning: "Feeling slightly sick, tired, or not at your usual energy.",
    example: "Maya stayed home with hot tea because she felt a little under the weather after the trip.",
  },
  {
    id: "hit-the-sack",
    phrase: "Hit the sack",
    category: "everyday",
    difficulty: "beginner",
    hint: "Usually said late in the evening.",
    meaning: "Go to bed and get ready to sleep.",
    example: "We have a six o'clock train tomorrow, so I am going to hit the sack right after this chapter.",
  },
  {
    id: "once-in-a-blue-moon",
    phrase: "Once in a blue moon",
    category: "everyday",
    difficulty: "beginner",
    hint: "Describes how often something happens.",
    meaning: "Very rarely, almost never.",
    example: "My brother hates crowds, so he only comes to downtown concerts once in a blue moon.",
  },
  {
    id: "call-it-a-day",
    phrase: "Call it a day",
    category: "everyday",
    difficulty: "beginner",
    hint: "Said when you have done enough for now.",
    meaning: "Decide to stop working on a task until another time.",
    example: "We painted three walls before sunset, so we cleaned the brushes and called it a day.",
  },
  {
    id: "time-flies",
    phrase: "Time flies",
    category: "everyday",
    difficulty: "beginner",
    hint: "Often said when looking up at the clock in surprise.",
    meaning: "Hours or days seem to pass much faster than expected.",
    example: "Time flies when you catch up with an old classmate—our quick coffee turned into three hours.",
  },
  {
    id: "sleep-on-it",
    phrase: "Sleep on it",
    category: "everyday",
    difficulty: "beginner",
    hint: "Advice given before making a big choice.",
    meaning: "Wait until the next day before deciding so your mind is clear.",
    example: "You do not have to sign the lease tonight; sleep on it and tell the landlord tomorrow morning.",
  },
  {
    id: "cost-an-arm-and-a-leg",
    phrase: "Cost an arm and a leg",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Said when reacting to a shocking price tag.",
    meaning: "Be extremely expensive.",
    example: "Fixing the transmission on that vintage van cost an arm and a leg, so he started biking to work.",
  },
  {
    id: "spill-the-beans",
    phrase: "Spill the beans",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Often happens before a surprise party.",
    meaning: "Reveal a secret, either by accident or after being persuaded.",
    example: "Try not to spill the beans about the weekend cabin trip while Leo is sitting right next to us.",
  },
  {
    id: "bite-the-bullet",
    phrase: "Bite the bullet",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Used when facing something unpleasant you kept delaying.",
    meaning: "Force yourself to do a difficult or uncomfortable task you have been avoiding.",
    example: "I finally bit the bullet, booked the dentist appointment, and got the cracked tooth repaired.",
  },
  {
    id: "pull-someones-leg",
    phrase: "Pull someone's leg",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Said when someone tells an unbelievable story with a grin.",
    meaning: "Tease someone playfully by telling them something untrue as a joke.",
    example: "Relax, I did not actually adopt four llamas—I was just pulling your leg.",
  },
  {
    id: "get-out-of-hand",
    phrase: "Get out of hand",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Used when a calm situation suddenly grows chaotic.",
    meaning: "Become too difficult to manage or control.",
    example: "A small snowball toss in the yard got out of hand once the neighbors brought out plastic shields.",
  },
  {
    id: "in-hot-water",
    phrase: "In hot water",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Describes someone who broke an important rule.",
    meaning: "In serious trouble or facing strong disapproval.",
    example: "Sam was in hot water with his sister after borrowing her camera and forgetting the lens cap on the bus.",
  },
  {
    id: "miss-the-boat",
    phrase: "Miss the boat",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Used when you act a little too late.",
    meaning: "Lose a good opportunity because you waited too long.",
    example: "We missed the boat on the early-bird festival passes and had to settle for balcony seats.",
  },
  {
    id: "up-in-the-air",
    phrase: "Up in the air",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Used when plans are still waiting on an answer.",
    meaning: "Not yet decided or settled.",
    example: "Our picnic location is still up in the air until the Friday weather forecast clears up.",
  },
  {
    id: "go-the-extra-mile",
    phrase: "Go the extra mile",
    category: "everyday",
    difficulty: "intermediate",
    hint: "Praises someone who cares deeply about helping.",
    meaning: "Put in more effort than expected to achieve a great result.",
    example: "The bakery owner went the extra mile by sketching our dog on the birthday cake box by hand.",
  },
  {
    id: "cut-corners",
    phrase: "Cut corners",
    category: "everyday",
    difficulty: "advanced",
    hint: "Warning about rushing a job to save time or cash.",
    meaning: "Skip important steps to do something faster or cheaper, usually lowering quality.",
    example: "When you cut corners on waterproofing a roof, the very first autumn storm exposes every gap.",
  },
  {
    id: "wrap-your-head-around",
    phrase: "Wrap your head around",
    category: "everyday",
    difficulty: "advanced",
    hint: "Used when a concept feels surprising or complex.",
    meaning: "Fully understand something that seems unusual or hard to grasp at first.",
    example: "It took me a week to wrap my head around how time zones shift when flying west across the Pacific.",
  },
  {
    id: "on-the-same-page",
    phrase: "On the same page",
    category: "everyday",
    difficulty: "advanced",
    hint: "Used when checking whether two people share one plan.",
    meaning: "Agreeing about the main facts, goals, or next steps.",
    example: "Before we split up at the airport, let's make sure we are on the same page about the meeting gate.",
  },

  // Work & Business (20)
  {
    id: "get-the-ball-rolling",
    phrase: "Get the ball rolling",
    category: "work",
    difficulty: "beginner",
    hint: "Said at the kickoff of a group project.",
    meaning: "Start a project or activity so progress can build momentum.",
    example: "Let's draft the first three interview questions today just to get the ball rolling.",
  },
  {
    id: "keep-someone-posted",
    phrase: "Keep someone posted",
    category: "work",
    difficulty: "beginner",
    hint: "Used when promising future updates.",
    meaning: "Regularly share the latest news or status with someone.",
    example: "I will talk to the print shop this afternoon and keep you posted on the delivery window.",
  },
  {
    id: "learn-the-ropes",
    phrase: "Learn the ropes",
    category: "work",
    difficulty: "beginner",
    hint: "Describes a new teammate's first few weeks.",
    meaning: "Figure out the basic routines and practical rules of a job or skill.",
    example: "During her first month in the kitchen, Elena shadowed the head baker to learn the ropes.",
  },
  {
    id: "touch-base",
    phrase: "Touch base",
    category: "work",
    difficulty: "beginner",
    hint: "Common in emails and quick calendar invites.",
    meaning: "Make brief contact with someone to check progress or align on details.",
    example: "Can we touch base for ten minutes on Thursday before we send the final budget to finance?",
  },
  {
    id: "win-win-situation",
    phrase: "Win-win situation",
    category: "work",
    difficulty: "beginner",
    hint: "Used when both sides walk away happy.",
    meaning: "An outcome that benefits every person or group involved.",
    example: "Letting interns lead the demo gave them real practice and saved the team two hours—a win-win situation.",
  },
  {
    id: "think-outside-the-box",
    phrase: "Think outside the box",
    category: "work",
    difficulty: "beginner",
    hint: "Encourages fresh ideas during brainstorming.",
    meaning: "Look past standard habits and come up with an original, creative approach.",
    example: "Instead of printing another brochure, they thought outside the box and built an interactive calculator.",
  },
  {
    id: "in-the-loop",
    phrase: "In the loop",
    category: "work",
    difficulty: "beginner",
    hint: "Used when deciding who should be copied on an email.",
    meaning: "Informed and included in ongoing decisions or updates.",
    example: "Please keep the support lead in the loop whenever a release changes the login screen.",
  },
  {
    id: "back-to-the-drawing-board",
    phrase: "Back to the drawing board",
    category: "work",
    difficulty: "intermediate",
    hint: "Said after a first attempt fails a test.",
    meaning: "Start planning again from the beginning because the current idea did not work.",
    example: "Our prototype overheated within five minutes, so it was back to the drawing board for the cooling vents.",
  },
  {
    id: "ball-is-in-your-court",
    phrase: "The ball is in your court",
    category: "work",
    difficulty: "intermediate",
    hint: "Borrowed from tennis to talk about responsibility.",
    meaning: "It is now your turn to make a decision or take the next action.",
    example: "We sent over both contract options this morning, so the ball is in their court now.",
  },
  {
    id: "burn-the-midnight-oil",
    phrase: "Burn the midnight oil",
    category: "work",
    difficulty: "intermediate",
    hint: "Describes working late into the night.",
    meaning: "Stay awake late at night to finish studying or working on a deadline.",
    example: "The design duo burned the midnight oil to polish every slide before the client pitch.",
  },
  {
    id: "cut-to-the-chase",
    phrase: "Cut to the chase",
    category: "work",
    difficulty: "intermediate",
    hint: "Used when a meeting is running short on time.",
    meaning: "Skip small talk or background details and get straight to the main point.",
    example: "We only have five minutes before the next call, so let's cut to the chase and review the launch blocker.",
  },
  {
    id: "hit-the-nail-on-the-head",
    phrase: "Hit the nail on the head",
    category: "work",
    difficulty: "intermediate",
    hint: "Compliment for an unusually sharp observation.",
    meaning: "Describe a problem or answer with complete accuracy.",
    example: "Priya hit the nail on the head when she noticed our checkout drop happened only on small screens.",
  },
  {
    id: "on-the-back-burner",
    phrase: "On the back burner",
    category: "work",
    difficulty: "intermediate",
    hint: "A cooking metaphor for prioritizing tasks.",
    meaning: "Paused temporarily so more urgent work can come first.",
    example: "We put the dark-mode redesign on the back burner until the billing migration finishes.",
  },
  {
    id: "play-it-by-ear",
    phrase: "Play it by ear",
    category: "work",
    difficulty: "intermediate",
    hint: "Used when you prefer staying flexible without a rigid script.",
    meaning: "Decide how to handle a situation as it unfolds instead of following a strict plan.",
    example: "We do not know how many guests will drop by the booth, so we will play the demo schedule by ear.",
  },
  {
    id: "raise-the-bar",
    phrase: "Raise the bar",
    category: "work",
    difficulty: "intermediate",
    hint: "Comes from high-jump athletics.",
    meaning: "Set a higher standard of quality or performance than before.",
    example: "Their zero-jargon onboarding guide raised the bar for every handbook our team writes.",
  },
  {
    id: "see-eye-to-eye",
    phrase: "See eye to eye",
    category: "work",
    difficulty: "intermediate",
    hint: "Often used in the negative when two teammates disagree.",
    meaning: "Share the same viewpoint or agree closely on an issue.",
    example: "The editor and illustrator did not see eye to eye on the cover colors, so they tested both with readers.",
  },
  {
    id: "wear-many-hats",
    phrase: "Wear many hats",
    category: "work",
    difficulty: "intermediate",
    hint: "Very common in small teams or startups.",
    meaning: "Handle several different roles or responsibilities at the same time.",
    example: "In a four-person studio, everyone wears many hats—from writing code to answering customer emails.",
  },
  {
    id: "step-up-to-the-plate",
    phrase: "Step up to the plate",
    category: "work",
    difficulty: "advanced",
    hint: "Borrowed from baseball when a crucial moment arrives.",
    meaning: "Take responsibility and act decisively when a team needs leadership.",
    example: "When our speaker lost his voice an hour before the keynote, Nora stepped up to the plate and led the session.",
  },
  {
    id: "move-the-goalposts",
    phrase: "Move the goalposts",
    category: "work",
    difficulty: "advanced",
    hint: "Expresses frustration when rules shift mid-project.",
    meaning: "Unfairly change the requirements or target after someone is already working toward them.",
    example: "Adding three extra approval rounds after the draft was signed off felt like moving the goalposts.",
  },
  {
    id: "take-it-with-a-grain-of-salt",
    phrase: "Take it with a grain of salt",
    category: "work",
    difficulty: "advanced",
    hint: "Advice when hearing an unverified rumor or bold forecast.",
    meaning: "Listen skeptically and avoid accepting a claim as complete truth without proof.",
    example: "Take those early benchmark leaks with a grain of salt until independent reviewers test the hardware.",
  },

  // Fun & Figurative (20)
  {
    id: "when-pigs-fly",
    phrase: "When pigs fly",
    category: "figurative",
    difficulty: "beginner",
    hint: "Playful reply to an impossible promise.",
    meaning: "Never—used humorously to say something has zero chance of happening.",
    example: "My cat will voluntarily hop into a warm bath when pigs fly.",
  },
  {
    id: "no-pain-no-gain",
    phrase: "No pain, no gain",
    category: "figurative",
    difficulty: "beginner",
    hint: "Often heard in gyms or music practice rooms.",
    meaning: "Real improvement requires steady effort and some discomfort along the way.",
    example: "My fingers were sore after learning barre chords, but no pain, no gain—now the whole song rings clearly.",
  },
  {
    id: "speak-of-the-devil",
    phrase: "Speak of the devil",
    category: "figurative",
    difficulty: "beginner",
    hint: "Said right as a friend walks through the door.",
    meaning: "Used when the exact person you were just talking about suddenly appears.",
    example: "Speak of the devil—we were just wondering whether you were bringing your famous chili tonight!",
  },
  {
    id: "penny-for-your-thoughts",
    phrase: "A penny for your thoughts",
    category: "figurative",
    difficulty: "beginner",
    hint: "Gentle question for a quiet friend staring out the window.",
    meaning: "A polite, friendly way to ask what someone is quietly thinking about.",
    example: "You have been staring at your notebook for five minutes—a penny for your thoughts?",
  },
  {
    id: "cry-over-spilled-milk",
    phrase: "Cry over spilled milk",
    category: "figurative",
    difficulty: "beginner",
    hint: "Advice after a minor accident you cannot undo.",
    meaning: "Waste energy regretting a small mistake that has already happened and cannot be changed.",
    example: "Yes, I burnt the first batch of pancakes, but there is no use crying over spilled milk—let's flip another.",
  },
  {
    id: "let-the-cat-out-of-the-bag",
    phrase: "Let the cat out of the bag",
    category: "figurative",
    difficulty: "beginner",
    hint: "An animal image for ruining a secret.",
    meaning: "Accidentally disclose hidden information before it was supposed to be shared.",
    example: "Grandpa let the cat out of the bag when he asked what flavor frosting the secret anniversary cake had.",
  },
  {
    id: "kill-two-birds-with-one-stone",
    phrase: "Kill two birds with one stone",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Describes a smart shortcut that finishes two errands at once.",
    meaning: "Accomplish two separate goals with a single action.",
    example: "Listening to Spanish podcasts during my morning walk kills two birds with one stone.",
  },
  {
    id: "barking-up-the-wrong-tree",
    phrase: "Barking up the wrong tree",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Pictures a hunting dog looking in the wrong spot.",
    meaning: "Blame the wrong person or follow a mistaken line of reasoning.",
    example: "If you think I hid the remote, you are barking up the wrong tree—check under the dog's blanket.",
  },
  {
    id: "beat-around-the-bush",
    phrase: "Beat around the bush",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Used when someone avoids saying an awkward truth.",
    meaning: "Talk around a sensitive subject instead of addressing it directly.",
    example: "Stop beating around the bush and tell me honestly whether the soup needs more salt.",
  },
  {
    id: "bite-off-more-than-you-can-chew",
    phrase: "Bite off more than you can chew",
    category: "figurative",
    difficulty: "intermediate",
    hint: "A dinner-table metaphor for overcommitting.",
    meaning: "Take on a task or promise that is too big to finish comfortably.",
    example: "Signing up to bake six tiered pies in one afternoon made me realize I had bitten off more than I could chew.",
  },
  {
    id: "blessing-in-disguise",
    phrase: "A blessing in disguise",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Used when bad luck later leads to a great outcome.",
    meaning: "Something that looks like a setback at first but brings an unexpected benefit later.",
    example: "Missing that crowded ferry turned out to be a blessing in disguise because we found a quiet harbor cafe while waiting.",
  },
  {
    id: "every-cloud-has-a-silver-lining",
    phrase: "Every cloud has a silver lining",
    category: "figurative",
    difficulty: "intermediate",
    hint: "An optimistic saying during gloomy moments.",
    meaning: "Even a disappointing situation contains a hopeful or positive side.",
    example: "Rain canceled our backyard tournament, yet every cloud has a silver lining—we invented a hilarious living-room trivia cup.",
  },
  {
    id: "elephant-in-the-room",
    phrase: "The elephant in the room",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Pictures something huge everyone pretends not to notice.",
    meaning: "An obvious problem or awkward truth that nobody wants to mention out loud.",
    example: "The leaky ceiling above the dining table was the elephant in the room until someone finally brought a bucket.",
  },
  {
    id: "put-all-your-eggs-in-one-basket",
    phrase: "Put all your eggs in one basket",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Warning about risking everything on a single option.",
    meaning: "Rely completely on one plan or investment so that if it fails, you lose everything.",
    example: "Apply to a few different fellowships instead of putting all your eggs in one basket.",
  },
  {
    id: "dont-count-your-chickens",
    phrase: "Don't count your chickens before they hatch",
    category: "figurative",
    difficulty: "intermediate",
    hint: "Caution against celebrating too early.",
    meaning: "Avoid making plans based on a success that has not actually happened yet.",
    example: "The audition went great, but don't count your chickens before they hatch—wait for the casting call.",
  },
  {
    id: "the-last-straw",
    phrase: "The last straw",
    category: "figurative",
    difficulty: "intermediate",
    hint: "One tiny extra annoyance after a long list of them.",
    meaning: "The final small problem that makes someone run out of patience.",
    example: "After three delayed trains and a broken umbrella, stepping into a puddle was the last straw.",
  },
  {
    id: "jump-on-the-bandwagon",
    phrase: "Jump on the bandwagon",
    category: "figurative",
    difficulty: "advanced",
    hint: "Describes joining a trend once it is already popular.",
    meaning: "Adopt a popular habit, team, or idea mainly because many others are doing it.",
    example: "Half the neighborhood jumped on the sourdough bandwagon as soon as the local market stocked starter jars.",
  },
  {
    id: "burn-bridges",
    phrase: "Burn bridges",
    category: "figurative",
    difficulty: "advanced",
    hint: "Warning about how you leave a relationship or job.",
    meaning: "Damage a relationship so badly that returning or cooperating later becomes impossible.",
    example: "Even if you disagree with the club's decision, leave politely so you do not burn bridges with old friends.",
  },
  {
    id: "devils-advocate",
    phrase: "Play devil's advocate",
    category: "figurative",
    difficulty: "advanced",
    hint: "Used in debates to test whether an idea holds up.",
    meaning: "Argue against an idea on purpose—even if you like it—to uncover weak spots.",
    example: "I love the weekend pop-up idea, but let me play devil's advocate: what happens if the power outlets trip?",
  },
  {
    id: "steal-someones-thunder",
    phrase: "Steal someone's thunder",
    category: "figurative",
    difficulty: "advanced",
    hint: "Happens when one announcement overshadows another.",
    meaning: "Take away attention or praise that someone else worked hard to earn.",
    example: "He waited until Monday to share his promotion so he would not steal his sister's thunder at her graduation dinner.",
  },
];

export function filterIdioms(
  category: IdiomCategoryFilter = "all",
  difficulty: IdiomDifficultyFilter = "all",
): IdiomEntry[] {
  return IDIOM_BANK.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    if (difficulty !== "all" && entry.difficulty !== difficulty) return false;
    return true;
  });
}

export interface DrawIdiomResult {
  idiom: IdiomEntry | null;
  nextSeenIds: string[];
  cycled: boolean;
}

/**
 * Draws one idiom from `pool` without repeating until every item in `pool` has
 * been seen. When cycling, avoids immediately repeating the previous idiom if
 * `pool` has more than one entry.
 */
export function drawNextIdiom(
  pool: readonly IdiomEntry[],
  seenIds: readonly string[],
  seed: number,
  currentId?: string | null,
): DrawIdiomResult {
  if (pool.length === 0) {
    return { idiom: null, nextSeenIds: [], cycled: false };
  }

  const rng = createRng(seed);
  const seenSet = new Set(seenIds);
  const unseen = pool.filter((item) => !seenSet.has(item.id));

  if (unseen.length > 0) {
    const picked = unseen[Math.floor(rng() * unseen.length)];
    return {
      idiom: picked,
      nextSeenIds: [...seenIds, picked.id],
      cycled: false,
    };
  }

  const candidates = pool.length > 1 && currentId
    ? pool.filter((item) => item.id !== currentId)
    : pool;
  const picked = candidates[Math.floor(rng() * candidates.length)];
  return {
    idiom: picked,
    nextSeenIds: [picked.id],
    cycled: true,
  };
}

export interface IdiomPracticeState {
  category: IdiomCategoryFilter;
  difficulty: IdiomDifficultyFilter;
  current: IdiomEntry | null;
  seenIds: string[];
  revealed: boolean;
  showHint: boolean;
  cycleCount: number;
}

export function createIdiomPracticeState(
  seed = 1,
  category: IdiomCategoryFilter = "all",
  difficulty: IdiomDifficultyFilter = "all",
): IdiomPracticeState {
  const pool = filterIdioms(category, difficulty);
  const drawn = drawNextIdiom(pool, [], seed, null);
  return {
    category,
    difficulty,
    current: drawn.idiom,
    seenIds: drawn.nextSeenIds,
    revealed: false,
    showHint: false,
    cycleCount: 0,
  };
}

export function revealCurrentIdiom(state: IdiomPracticeState): IdiomPracticeState {
  if (!state.current || state.revealed) return state;
  return { ...state, revealed: true };
}

export function toggleIdiomHint(state: IdiomPracticeState): IdiomPracticeState {
  if (!state.current || state.revealed) return state;
  return { ...state, showHint: !state.showHint };
}

export function drawAnotherIdiom(state: IdiomPracticeState, seed: number): IdiomPracticeState {
  const pool = filterIdioms(state.category, state.difficulty);
  const drawn = drawNextIdiom(pool, state.seenIds, seed, state.current?.id ?? null);
  return {
    ...state,
    current: drawn.idiom,
    seenIds: drawn.nextSeenIds,
    revealed: false,
    showHint: false,
    cycleCount: state.cycleCount + (drawn.cycled ? 1 : 0),
  };
}

export function setIdiomFilters(
  state: IdiomPracticeState,
  category: IdiomCategoryFilter,
  difficulty: IdiomDifficultyFilter,
  seed: number,
): IdiomPracticeState {
  if (category === state.category && difficulty === state.difficulty) return state;
  return createIdiomPracticeState(seed, category, difficulty);
}

export function formatIdiomCopyText(idiom: IdiomEntry): string {
  return `${idiom.phrase}\nMeaning: ${idiom.meaning}\nExample: ${idiom.example}`;
}
