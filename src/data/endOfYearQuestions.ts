// /end-of-year-questions: original year-end reflection questions for six groups.
//
// Every group has the same 7 themes with 4 questions each, so the "2026 in 7 questions" mode can
// draw one question per theme and always tells the same story: look back, then look ahead.
// Question ids are positions in ALL_QUESTIONS (group order, theme order, list order) and are what a
// shared link carries. Append new questions at the end of a theme list only when you also accept
// that ids after it shift; share links hold ids, never text and never answers.

export const END_OF_YEAR_PATH = "/end-of-year-questions";
export const END_OF_YEAR = 2026;
export const SET_SIZE = 7;
export const SET_PARAM = "q";

export const THEMES = [
  { id: "highlight", label: "Best moment" },
  { id: "challenge", label: "Hardest part" },
  { id: "people", label: "People" },
  { id: "surprise", label: "Surprise" },
  { id: "growth", label: "Learned" },
  { id: "letgo", label: "Let go" },
  { id: "ahead", label: "Next year" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];

export const AUDIENCES = [
  { id: "myself", label: "Myself", heading: "yourself", blurb: "Solo journaling prompts to look back on your year." },
  { id: "friends", label: "Friends", heading: "friends", blurb: "For the group chat, a hangout or a New Year's Eve dinner." },
  { id: "couples", label: "Couples", heading: "couples", blurb: "Warm, honest questions for a date night at the end of the year." },
  { id: "family", label: "Family & kids", heading: "family and kids", blurb: "Easy to answer at the table, for kids and grown-ups alike." },
  { id: "students", label: "Students", heading: "students", blurb: "School-year reflection for the classroom, a homeroom or a study group." },
  { id: "work", label: "Work", heading: "work and teams", blurb: "For a team retro, a one-on-one or an end-of-year check-in." },
] as const;
export type AudienceId = (typeof AUDIENCES)[number]["id"];

type Bank = Record<ThemeId, readonly [string, string, string, string]>;

const BANKS: Record<AudienceId, Bank> = {
  myself: {
    highlight: [
      "What is one moment from 2026 you would happily live through again?",
      "Which day of 2026 would you put on the cover of your year?",
      "What did you do this year that last January's you would not have believed?",
      "What was the best meal, trip or ordinary afternoon of 2026?",
    ],
    challenge: [
      "What was the hardest stretch of 2026, and what got you through it?",
      "What did you keep putting off all year, and what was really stopping you?",
      "Where did you spend more energy than the thing deserved?",
      "What did you have to be patient about in 2026?",
    ],
    people: [
      "Who made your 2026 better just by being around?",
      "Who do you wish you had spent more time with this year?",
      "Who surprised you with kindness in 2026?",
      "Who did you show up for this year, and how did it feel?",
    ],
    surprise: [
      "What surprised you most about 2026?",
      "What did you expect to happen in 2026 that never did?",
      "What small thing turned out to matter far more than you thought?",
      "What did you start liking that you used to skip?",
    ],
    growth: [
      "What did you learn about yourself in 2026?",
      "What is one habit you built, even a tiny one, that actually stuck?",
      "What would you tell the January version of you?",
      "Which decision from this year are you proudest of?",
    ],
    letgo: [
      "What are you ready to leave behind in 2026?",
      "Which worry from this year turned out smaller than it felt?",
      "What did you say yes to this year that you should have said no to?",
      "What expectation of yourself are you ready to drop?",
    ],
    ahead: [
      "What is one thing you want more of in 2027?",
      "What is one small thing you could start in the first week of January?",
      "Which word do you want your 2027 to feel like?",
      "What do you want to be able to say about 2027 next December?",
    ],
  },
  friends: {
    highlight: [
      "What is the best memory we made together in 2026?",
      "Which night out (or night in) with this group do you replay in your head?",
      "What is the funniest thing that happened to one of us this year?",
      "If our 2026 were a movie, which scene is the trailer?",
    ],
    challenge: [
      "Which plan fell apart this year and still ended up fun?",
      "What did we keep saying \"we should do that\" about and never did?",
      "What was the most awkward moment of our year?",
      "When did this group show up for someone at exactly the right time?",
    ],
    people: [
      "Who in this group could you call at 2 a.m. about something silly?",
      "Who surprised you most this year, in a good way?",
      "What did a friend do for you in 2026 that you never properly thanked them for?",
      "Who gets the Friend of the Year award, and why?",
    ],
    surprise: [
      "Which inside joke from 2026 would make no sense to anyone else?",
      "What did you find out about a friend this year that you never knew?",
      "Which song, show or meme took over our group chat?",
      "What is the most unexpected place we ended up this year?",
    ],
    growth: [
      "How have we changed as a group since January?",
      "What did a friend teach you this year, on purpose or by accident?",
      "What did you learn about friendship in 2026?",
      "What is the best advice someone in this group gave you this year?",
    ],
    letgo: [
      "Which running joke should we finally retire?",
      "Which group habit should stay in 2026: always late, never replying, cancelling last minute?",
      "What \"we should have\" from this year have you already forgiven us for?",
      "What mix-up from 2026 can we officially call closed?",
    ],
    ahead: [
      "What is the one trip, dinner or plan we are actually doing in 2027?",
      "What should we do more of next year?",
      "What do you hope our group looks like next December?",
      "Which tradition should we start this year?",
    ],
  },
  couples: {
    highlight: [
      "What was your favorite moment together in 2026?",
      "What was the best ordinary day we had this year?",
      "Which trip, date or evening would you replay?",
      "When did you feel really proud of us this year?",
    ],
    challenge: [
      "What was the hardest thing we worked through together this year?",
      "When did we communicate best this year, and what made it work?",
      "What stressed us out this year that we handled better than we expected?",
      "Which small argument keeps coming back, and what is it really about?",
    ],
    people: [
      "What did I do this year that made you feel most loved?",
      "What did you notice about me this year that you admire?",
      "Which friends or family members made our year better as a couple?",
      "When did you feel most supported by me?",
    ],
    surprise: [
      "What surprised you about us in 2026?",
      "What small thing do I do that you secretly love?",
      "What new thing did we try that we should do again?",
      "What did you learn about me this year that you did not know before?",
    ],
    growth: [
      "How have we grown as a couple since last December?",
      "What have I taught you this year, on purpose or by accident?",
      "What do you want to understand better about me?",
      "Which habit did we build together that we should keep?",
    ],
    letgo: [
      "What from 2026 should we both let go of?",
      "Which small annoyance can we retire for good?",
      "What did we say we would do and can forgive ourselves for skipping?",
      "Which expectation could we put on each other more loosely?",
    ],
    ahead: [
      "What adventure do you want us to have in 2027?",
      "What ritual should we start together next year?",
      "What do you want more of in our everyday life?",
      "What do you want us to say yes to together in 2027?",
    ],
  },
  family: {
    highlight: [
      "What was the best day our family had this year?",
      "What was your favorite thing we ate, played or visited this year?",
      "Which family photo from 2026 makes you smile the most?",
      "What was the funniest thing that happened at home this year?",
    ],
    challenge: [
      "What was something hard this year that you did anyway?",
      "Which day did not go to plan this year but turned out okay?",
      "What were you nervous to try and then tried?",
      "When did our family have to be extra patient with each other?",
    ],
    people: [
      "Who helped you the most this year?",
      "Who made you laugh the hardest in 2026?",
      "What kind thing did someone in our family do for you this year?",
      "Who would you like to spend more time with next year?",
    ],
    surprise: [
      "What did you learn this year that surprised you?",
      "What was the best surprise of 2026?",
      "What new thing did you try this year and end up liking?",
      "What was the silliest thing that happened this year?",
    ],
    growth: [
      "What can you do now that you could not do last January?",
      "What are you most proud of this year?",
      "What are you better at than you were a year ago?",
      "What did you learn from a mistake this year?",
    ],
    letgo: [
      "What are you happy to be done with in 2026?",
      "Which worry from this year turned out okay?",
      "What did you used to love that you have outgrown?",
      "Which family habit could we do less of next year, like rushing in the morning?",
    ],
    ahead: [
      "What do you want to learn next year?",
      "Where would you like us to go, or what would you like us to do together in 2027?",
      "Which new family tradition would you like to start?",
      "If you could add one thing to next year, what would it be?",
    ],
  },
  students: {
    highlight: [
      "What was your best day of school in 2026?",
      "Which class, project or lesson did you actually enjoy this year?",
      "What is the best thing you made, wrote or built this year?",
      "When did you feel proud of yourself at school this year?",
    ],
    challenge: [
      "What was the hardest assignment or subject this year, and how did you get through it?",
      "Which mistake taught you the most this year?",
      "What was hard to focus on this year, and what helped?",
      "What was the most stressful week of the year, and what would you do differently?",
    ],
    people: [
      "Which teacher or classmate made a difference for you this year?",
      "Who helped you with schoolwork or a rough day?",
      "Who did you help this year, and how?",
      "Which new friend did you make in 2026?",
    ],
    surprise: [
      "What fact, idea or skill from this year surprised you most?",
      "Which subject turned out more interesting than you expected?",
      "What was the most unexpected thing that happened at school this year?",
      "What skill did you pick up outside of class this year?",
    ],
    growth: [
      "What are you better at now than in January?",
      "Which study habit worked best for you this year?",
      "What would you tell a new student starting next year?",
      "What did you learn about how you learn best?",
    ],
    letgo: [
      "Which school habit do you want to leave in 2026, like cramming or leaving work to the last minute?",
      "What did you worry about that did not matter in the end?",
      "Which comparison with other people do you want to stop making?",
      "What did you agree to this year that you would say no to next time?",
    ],
    ahead: [
      "What is one goal you want to reach before the end of next school year?",
      "Which class, club or activity do you want to try in 2027?",
      "What do you want to get better at next year?",
      "What is one habit you could start in January to make school easier?",
    ],
  },
  work: {
    highlight: [
      "Which project or moment from 2026 are you proudest of?",
      "What was the best day at work this year?",
      "What win from this year did not get enough credit?",
      "What was the most fun thing our team did this year?",
    ],
    challenge: [
      "What was the biggest obstacle our team faced this year, and how did we handle it?",
      "Which meeting, process or tool cost the most time for the least value?",
      "What was the hardest decision you had to make at work this year?",
      "When did you feel most stretched this year, and what helped?",
    ],
    people: [
      "Who helped you most at work this year?",
      "Which colleague deserves a thank-you you have not given yet?",
      "Who did you learn the most from in 2026?",
      "What did a teammate do that made your job easier?",
    ],
    surprise: [
      "What surprised you most about how we worked this year?",
      "What did you try this year that you expected to fail but worked?",
      "What was the most unexpected thing you learned on the job?",
      "Which small change made a big difference to your week?",
    ],
    growth: [
      "What new skill did you build this year?",
      "Which piece of feedback changed how you work?",
      "What would you do differently if you started 2026 again?",
      "What are you better at than you were twelve months ago?",
    ],
    letgo: [
      "Which work habit or process should we retire in 2027?",
      "Which task should you stop doing, delegate or automate?",
      "Which kind of meeting should we stop having?",
      "Which worry from this year can you let go of?",
    ],
    ahead: [
      "What do you want to learn or get better at in 2027?",
      "What would make next year's work week better for you?",
      "Which project would you love to take on next year?",
      "What should our team start doing in 2027?",
    ],
  },
};

export interface YearQuestion {
  id: number;
  audience: AudienceId;
  theme: ThemeId;
  text: string;
}

export const ALL_QUESTIONS: readonly YearQuestion[] = AUDIENCES.flatMap(({ id: audience }) =>
  THEMES.flatMap(({ id: theme }) => BANKS[audience][theme].map((text) => ({ id: 0, audience, theme, text }))),
).map((q, id) => ({ ...q, id }));

export const QUESTION_COUNT = ALL_QUESTIONS.length;

export function questionsFor(audience: AudienceId): YearQuestion[] {
  return ALL_QUESTIONS.filter((q) => q.audience === audience);
}

export function themeLabel(theme: ThemeId): string {
  return THEMES.find((t) => t.id === theme)!.label;
}

export type Random = () => number;

function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

/** One question per theme, in theme order, from a single audience. */
export function drawSet(audience: AudienceId, random: Random = Math.random): number[] {
  return THEMES.map(({ id }) => pick(questionsFor(audience).filter((q) => q.theme === id), random).id);
}

/** A replacement for the question at `ids[index]`: same audience and theme, not already in the set. */
export function swapQuestion(ids: readonly number[], index: number, random: Random = Math.random): number[] {
  const current = ALL_QUESTIONS[ids[index]];
  const options = ALL_QUESTIONS.filter((q) => q.audience === current.audience && q.theme === current.theme && !ids.includes(q.id));
  if (!options.length) return [...ids];
  return ids.map((id, i) => (i === index ? pick(options, random).id : id));
}

/** The next single question for browse mode: never repeats until every question in the group was shown. */
export function nextQuestion(audience: AudienceId, seen: readonly number[], random: Random = Math.random): { id: number; seen: number[] } {
  const pool = questionsFor(audience);
  const fresh = pool.filter((q) => !seen.includes(q.id));
  const id = pick(fresh.length ? fresh : pool.filter((q) => q.id !== seen[seen.length - 1]), random).id;
  return { id, seen: fresh.length ? [...seen, id] : [id] };
}

export function encodeSet(ids: readonly number[]): string {
  return ids.join(".");
}

/** Parses the `q` value of a share link. Returns null unless it is exactly 7 distinct, valid ids. */
export function decodeSet(value: string | null | undefined): number[] | null {
  if (!value || !/^\d{1,3}(\.\d{1,3}){6}$/.test(value)) return null;
  const ids = value.split(".").map(Number);
  if (new Set(ids).size !== SET_SIZE || ids.some((id) => id >= QUESTION_COUNT)) return null;
  return ids;
}

export function shareUrl(origin: string, ids: readonly number[]): string {
  return `${origin}${END_OF_YEAR_PATH}?${SET_PARAM}=${encodeSet(ids)}`;
}
