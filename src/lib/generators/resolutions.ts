// New Year's resolution generator (2026-12-04): real resolutions with a first step
// you can do in January, plus funny/meme resolutions for the group chat.
import { listGenerator } from "./core";
import type { FilterGroup } from "@/components/generators/GeneratorUI";

export type ResCategory = "health" | "money" | "career" | "mind" | "people" | "home" | "fun";
export type ResTone = "real" | "funny";

export const RES_CATEGORIES: { id: ResCategory; label: string }[] = [
  { id: "health", label: "💪 Health & fitness" },
  { id: "money", label: "💰 Money" },
  { id: "career", label: "💼 Career & learning" },
  { id: "mind", label: "🧘 Mind & habits" },
  { id: "people", label: "💛 Friends & family" },
  { id: "home", label: "🏠 Home" },
  { id: "fun", label: "🎉 Fun & adventure" },
];

export interface Resolution { text: string; cat: ResCategory; tone: ResTone; step: string }

const r = (cat: ResCategory, tone: ResTone, text: string, step: string): Resolution => ({ cat, tone, text, step });

export const RESOLUTIONS: Resolution[] = [
  // Real resolutions — each one with a small first step.
  r("health", "real", "Walk 8,000 steps a day", "Take a 15-minute walk after lunch every weekday in January."),
  r("health", "real", "Drink more water", "Keep a full bottle on your desk and finish it before 3pm."),
  r("health", "real", "Go to bed before 11pm on weeknights", "Set a phone alarm for 10:30pm that says “wind down”."),
  r("health", "real", "Cook dinner at home four nights a week", "Plan Monday–Thursday dinners every Sunday and shop once."),
  r("health", "real", "Run a 5K", "Start a beginner run/walk plan three times a week."),
  r("health", "real", "Stretch for 10 minutes every morning", "Do it right after brushing your teeth so it sticks to a habit you already have."),
  r("health", "real", "Eat a vegetable with every meal", "Buy pre-washed salad and frozen veg so it takes zero effort."),
  r("health", "real", "Cut back on sugary drinks", "Swap one soda a day for sparkling water."),
  r("health", "real", "Book the check-ups you've been putting off", "Make the dentist and doctor appointments in the first week of January."),
  r("health", "real", "Strength train twice a week", "Pick two fixed days and do a 20-minute bodyweight routine."),
  r("money", "real", "Build a $1,000 emergency fund", "Set up an automatic transfer on payday, even if it's $25."),
  r("money", "real", "Track every expense for a month", "Write down everything you spend in your notes app for 30 days."),
  r("money", "real", "Cancel the subscriptions you don't use", "List every recurring charge from last month's statement."),
  r("money", "real", "Pay off one credit card", "Pay the smallest balance first, then roll that payment into the next."),
  r("money", "real", "Have a no-spend weekend every month", "Pick the dates now and plan free things to do."),
  r("money", "real", "Start saving for retirement", "Find out if your job offers a match and claim all of it."),
  r("money", "real", "Bring lunch to work three days a week", "Cook a double batch on Sunday night."),
  r("money", "real", "Save for a trip without using credit", "Open a separate savings pot named after the trip."),
  r("career", "real", "Read 12 books this year", "Read 10 pages before bed — that's about a book a month."),
  r("career", "real", "Learn a new language", "Do 10 minutes on a language app every day and say one sentence out loud."),
  r("career", "real", "Ask for a raise or promotion", "Keep a running list of wins so you have proof by review time."),
  r("career", "real", "Learn a practical skill like coding or spreadsheets", "Pick one free course and block two evenings a week."),
  r("career", "real", "Update your CV and LinkedIn", "Spend 30 minutes on it on the first Sunday of the year."),
  r("career", "real", "Start a side project", "Write down the smallest version you could finish in a month."),
  r("career", "real", "Finish an online course you've started", "Schedule the remaining lessons into your calendar."),
  r("career", "real", "Take a public speaking or improv class", "Sign up for one trial class this month."),
  r("mind", "real", "Spend less time scrolling", "Turn on a daily screen-time limit for your two worst apps."),
  r("mind", "real", "Journal for five minutes a day", "Write three lines each night: what happened, how you felt, one good thing."),
  r("mind", "real", "Meditate every morning", "Start with three minutes and a free guided session."),
  r("mind", "real", "Keep your phone out of the bedroom", "Buy a cheap alarm clock and charge your phone in the kitchen."),
  r("mind", "real", "Say no to things you don't want to do", "Practise one polite no: “I can't this time, but thank you for asking.”"),
  r("mind", "real", "Stop hitting snooze", "Put your alarm across the room."),
  r("mind", "real", "Go outside every day, even for ten minutes", "Drink your morning coffee outside or by an open window."),
  r("mind", "real", "Be on time", "Set every calendar event to remind you 15 minutes early."),
  r("people", "real", "Call your parents or grandparents every week", "Pick a regular time, like Sunday after dinner."),
  r("people", "real", "Host a monthly dinner with friends", "Send the first invite for a date in January now."),
  r("people", "real", "Make one new friend", "Join one club, class or team that meets every week."),
  r("people", "real", "Remember everyone's birthdays", "Add your closest 20 people's birthdays to your calendar today."),
  r("people", "real", "Have a phone-free date night every week", "Put phones in a drawer from dinner until bed."),
  r("people", "real", "Volunteer once a month", "Find one local group and sign up for a single shift."),
  r("people", "real", "Reply to messages within a day", "Clear your unread messages every evening before bed."),
  r("home", "real", "Declutter one drawer or shelf every week", "Start with the junk drawer this Saturday."),
  r("home", "real", "Make your bed every morning", "Do it before you check your phone."),
  r("home", "real", "Keep at least one plant alive", "Buy a pothos or snake plant — they forgive almost everything."),
  r("home", "real", "Do a 10-minute tidy every evening", "Set a timer and stop when it rings."),
  r("home", "real", "Finally fix the little things around the house", "Write a list of every small job and do one each weekend."),
  r("fun", "real", "Visit a place you've never been", "Pick the place and book the travel before February."),
  r("fun", "real", "Try one new thing every month", "Write 12 ideas on a list and pull one out on the 1st."),
  r("fun", "real", "Take more photos with the people you love", "Ask for a group photo at every get-together."),
  r("fun", "real", "Learn to cook one new dish a month", "Choose January's recipe tonight."),
  r("fun", "real", "Go to a concert or live show", "Follow three artists you like so you hear when they tour."),
  r("fun", "real", "Pick up an old hobby again", "Put the gear somewhere you can see it."),
  r("fun", "real", "Watch the sunrise at least once", "Check the sunrise time and set an alarm for a weekend morning."),
  r("fun", "real", "Read more fiction for fun", "Keep a novel in your bag instead of scrolling while you wait."),
  // Funny / meme resolutions.
  r("health", "funny", "Drink enough water to be legally considered a plant", "Start with one glass. Photosynthesis comes later."),
  r("health", "funny", "Only eat cake on days ending in “y”", "Already going great."),
  r("health", "funny", "Go to the gym more than the four times I did last year", "Find out where the gym is."),
  r("health", "funny", "Stop eating cereal for dinner (on weekdays)", "Upgrade to toast."),
  r("health", "funny", "Get eight hours of sleep, spread across three days", "Nap strategically."),
  r("money", "funny", "Stop adding things to my cart just to feel something", "Close the tab. Close all the tabs."),
  r("money", "funny", "Save money by never leaving the house", "Already a natural."),
  r("money", "funny", "Spend less on coffee and more on slightly cheaper coffee", "Learn what a French press is."),
  r("money", "funny", "Finally use the gym membership I'm paying for", "Or finally cancel it. Either counts."),
  r("career", "funny", "Reply to emails before they become a crisis", "Mark one email as read. Small wins."),
  r("career", "funny", "Read the books I bought last year before buying more", "Rearrange the pile so it looks smaller."),
  r("career", "funny", "Learn to say “per my last email” with just my eyes", "Practise in the mirror."),
  r("career", "funny", "Stop saying “quick question” before a 45-minute question", "Rename it “medium question”."),
  r("mind", "funny", "Be less online (posted online)", "Announce it on three platforms."),
  r("mind", "funny", "Stop saying “I'll start on Monday”", "Start next Monday."),
  r("mind", "funny", "Finish one TV series before starting four new ones", "Pick the one with the fewest seasons."),
  r("mind", "funny", "Procrastinate tomorrow", "Will plan this later."),
  r("mind", "funny", "Get my daily screen time below my age", "Turn off the weekly report so it can't judge you."),
  r("people", "funny", "Actually go to the plans I said “maybe” to", "Upgrade one maybe to a yes."),
  r("people", "funny", "Stop leaving the group chat on read", "React with an emoji. It counts as a reply."),
  r("people", "funny", "Text back in under three business days", "Turn notifications back on."),
  r("people", "funny", "Be the friend who brings snacks, not just opinions", "Buy one family-size bag of chips."),
  r("home", "funny", "Clear the chair that is secretly a wardrobe", "Move the clothes to the bed. Progress."),
  r("home", "funny", "Keep a plant alive for more than three weeks", "Buy a fake one as backup."),
  r("home", "funny", "Fold the laundry before it becomes a permanent pile", "Fold one sock. Celebrate."),
  r("home", "funny", "Learn which drawer the scissors live in", "Buy more scissors."),
  r("fun", "funny", "Finally learn the dance everyone else already knows", "Watch the tutorial at 0.5× speed."),
  r("fun", "funny", "Be the main character, but politely", "Walk somewhere with headphones in and stare meaningfully into the distance."),
  r("fun", "funny", "Win one argument with my GPS", "Take the scenic route on purpose."),
  r("fun", "funny", "Take a vacation from my vacation photos", "Delete 400 duplicates."),
];

export const resolutionFilters: FilterGroup[] = [
  {
    id: "mood",
    label: "Type",
    options: [
      { value: "real", label: "✅ Real resolutions" },
      { value: "funny", label: "😂 Funny / meme" },
    ],
  },
  { id: "cat", label: "Area of life", multi: true, options: RES_CATEGORIES.map((c) => ({ value: c.id, label: c.label })) },
];

export const resolutionKey = (x: Resolution) => x.text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export const resolutionGenerator = listGenerator<Resolution>({
  items: RESOLUTIONS,
  key: resolutionKey,
  facets: { mood: (x) => [x.tone], cat: (x) => [x.cat] },
  toResult: (x) => ({
    key: resolutionKey(x),
    title: x.text,
    subtitle: `${RES_CATEGORIES.find((c) => c.id === x.cat)!.label}${x.tone === "funny" ? " · funny" : ""}`,
    detail: `${x.tone === "funny" ? "Step one" : "First step"}: ${x.step}`,
  }),
});
