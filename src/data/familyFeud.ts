export type FeudCategoryId =
  | "classic"
  | "food"
  | "holidays"
  | "pop-culture";

export interface FeudAnswer {
  text: string;
  points: number;
}

export interface FeudRound {
  id: string;
  category: FeudCategoryId;
  prompt: string;
  answers: FeudAnswer[];
}

export interface FeudCategory {
  id: FeudCategoryId;
  label: string;
  emoji: string;
  bestFor: string;
}

export const FEUD_CATEGORIES: FeudCategory[] = [
  {
    id: "classic",
    label: "Classic Party",
    emoji: "🎉",
    bestFor: "Game nights, house parties, birthdays & mixed-age crowds",
  },
  {
    id: "food",
    label: "Food & Everyday Life",
    emoji: "🍕",
    bestFor: "Family dinners, road trips & fast warm-up rounds",
  },
  {
    id: "holidays",
    label: "Family & Holidays",
    emoji: "🎄",
    bestFor: "Thanksgiving, Christmas, reunions & kid-friendly tables",
  },
  {
    id: "pop-culture",
    label: "Work, School & Pop Culture",
    emoji: "🎬",
    bestFor: "Office socials, Zoom icebreakers & trivia lovers",
  },
];

export const FEUD_ROUNDS: FeudRound[] = [
  // Classic Party (6 rounds)
  {
    id: "classic-late-excuse",
    category: "classic",
    prompt: "Name a common excuse people give for showing up late.",
    answers: [
      { text: "Traffic", points: 34 },
      { text: "Overslept / Alarm didn't go off", points: 24 },
      { text: "Car trouble / Flat tire", points: 14 },
      { text: "Kids or family delay", points: 11 },
      { text: "Couldn't find keys or phone", points: 8 },
      { text: "Bad weather", points: 5 },
      { text: "Got lost", points: 4 },
    ],
  },
  {
    id: "classic-phone-check",
    category: "classic",
    prompt: "Name something people check on their phone first thing in the morning.",
    answers: [
      { text: "Text messages", points: 31 },
      { text: "Time / Alarm", points: 23 },
      { text: "Social media", points: 18 },
      { text: "Email", points: 12 },
      { text: "Weather", points: 9 },
      { text: "News", points: 7 },
    ],
  },
  {
    id: "classic-forget-trip",
    category: "classic",
    prompt: "Name something people most often forget to pack for a trip.",
    answers: [
      { text: "Toothbrush", points: 32 },
      { text: "Phone charger", points: 27 },
      { text: "Underwear / Socks", points: 15 },
      { text: "Deodorant / Toiletries", points: 11 },
      { text: "Pajamas", points: 8 },
      { text: "Sunglasses", points: 4 },
      { text: "Medications", points: 3 },
    ],
  },
  {
    id: "classic-lottery",
    category: "classic",
    prompt: "Name the first thing most people would buy if they won the lottery.",
    answers: [
      { text: "A house", points: 36 },
      { text: "A new car", points: 24 },
      { text: "Pay off debt / bills", points: 16 },
      { text: "A vacation / World travel", points: 12 },
      { text: "Gifts for family", points: 7 },
      { text: "Investments / Savings", points: 5 },
    ],
  },
  {
    id: "classic-lose-items",
    category: "classic",
    prompt: "Name something people lose inside their own house all the time.",
    answers: [
      { text: "Keys", points: 35 },
      { text: "TV remote", points: 25 },
      { text: "Phone", points: 16 },
      { text: "Glasses", points: 11 },
      { text: "Wallet", points: 8 },
      { text: "Matching sock", points: 5 },
    ],
  },
  {
    id: "classic-bad-habit",
    category: "classic",
    prompt: "Name an annoying habit a roommate or houseguest might have.",
    answers: [
      { text: "Leaving dirty dishes in the sink", points: 34 },
      { text: "Being loud late at night", points: 21 },
      { text: "Eating someone else's food", points: 17 },
      { text: "Not cleaning up messes", points: 14 },
      { text: "Hogging the bathroom", points: 8 },
      { text: "Leaving lights on", points: 6 },
    ],
  },

  // Food & Everyday Life (6 rounds)
  {
    id: "food-pizza-topping",
    category: "food",
    prompt: "Name the most popular pizza toppings.",
    answers: [
      { text: "Pepperoni", points: 38 },
      { text: "Extra cheese", points: 19 },
      { text: "Sausage", points: 14 },
      { text: "Mushrooms", points: 11 },
      { text: "Onions / Peppers", points: 8 },
      { text: "Bacon or Ham", points: 6 },
      { text: "Pineapple", points: 4 },
    ],
  },
  {
    id: "food-breakfast",
    category: "food",
    prompt: "Name a classic weekend breakfast food.",
    answers: [
      { text: "Pancakes", points: 31 },
      { text: "Eggs", points: 25 },
      { text: "Bacon", points: 18 },
      { text: "Waffles", points: 12 },
      { text: "French toast", points: 8 },
      { text: "Hash browns", points: 6 },
    ],
  },
  {
    id: "food-movie-snack",
    category: "food",
    prompt: "Name a snack people always buy at the movie theater.",
    answers: [
      { text: "Popcorn", points: 44 },
      { text: "Candy / Chocolate", points: 22 },
      { text: "Soda / Slushie", points: 15 },
      { text: "Nachos", points: 10 },
      { text: "Pretzel", points: 5 },
      { text: "Hot dog", points: 4 },
    ],
  },
  {
    id: "food-fridge-staple",
    category: "food",
    prompt: "Name something you find in almost every refrigerator.",
    answers: [
      { text: "Milk", points: 30 },
      { text: "Eggs", points: 22 },
      { text: "Ketchup / Condiments", points: 17 },
      { text: "Butter", points: 13 },
      { text: "Cheese", points: 11 },
      { text: "Leftovers", points: 7 },
    ],
  },
  {
    id: "food-ice-cream",
    category: "food",
    prompt: "Name a favorite ice cream flavor.",
    answers: [
      { text: "Chocolate", points: 30 },
      { text: "Vanilla", points: 24 },
      { text: "Strawberry", points: 15 },
      { text: "Cookies and cream", points: 13 },
      { text: "Mint chocolate chip", points: 10 },
      { text: "Cookie dough", points: 8 },
    ],
  },
  {
    id: "food-coffee-shop",
    category: "food",
    prompt: "Name something people order at a coffee shop besides plain coffee.",
    answers: [
      { text: "Latte / Cappuccino", points: 33 },
      { text: "Iced coffee / Cold brew", points: 22 },
      { text: "Tea / Matcha", points: 16 },
      { text: "Muffin or Croissant", points: 13 },
      { text: "Hot chocolate", points: 9 },
      { text: "Breakfast sandwich", points: 7 },
    ],
  },

  // Family & Holidays (6 rounds)
  {
    id: "holidays-christmas-gift",
    category: "holidays",
    prompt: "Name a last-minute holiday gift people buy at the store.",
    answers: [
      { text: "Gift card", points: 39 },
      { text: "Socks or Scarf", points: 18 },
      { text: "Candle", points: 15 },
      { text: "Chocolate / Candy", points: 13 },
      { text: "Mug or Tumbler", points: 9 },
      { text: "Wine or Snacks", points: 6 },
    ],
  },
  {
    id: "holidays-thanksgiving-dish",
    category: "holidays",
    prompt: "Name a must-have dish on a holiday dinner table.",
    answers: [
      { text: "Turkey or Roast", points: 32 },
      { text: "Mashed potatoes", points: 24 },
      { text: "Stuffing", points: 17 },
      { text: "Mac and cheese", points: 11 },
      { text: "Pie", points: 9 },
      { text: "Dinner rolls", points: 7 },
    ],
  },
  {
    id: "holidays-family-photo",
    category: "holidays",
    prompt: "Name something that always happens when trying to take a big family photo.",
    answers: [
      { text: "Someone blinks or looks away", points: 35 },
      { text: "A kid cries or runs off", points: 22 },
      { text: "Someone is missing / in the bathroom", points: 16 },
      { text: "Argument over where to stand", points: 13 },
      { text: "Camera timer fails", points: 8 },
      { text: "Someone makes a funny face", points: 6 },
    ],
  },
  {
    id: "holidays-board-game",
    category: "holidays",
    prompt: "Name a classic board or card game families play together.",
    answers: [
      { text: "Monopoly", points: 34 },
      { text: "UNO", points: 23 },
      { text: "Scrabble", points: 15 },
      { text: "Clue", points: 10 },
      { text: "Sorry / Life", points: 10 },
      { text: "Jenga", points: 8 },
    ],
  },
  {
    id: "holidays-road-trip",
    category: "holidays",
    prompt: "Name something you hear on a long family road trip.",
    answers: [
      { text: "Are we there yet?", points: 38 },
      { text: "I need to use the bathroom", points: 25 },
      { text: "I'm hungry", points: 16 },
      { text: "Stop touching me!", points: 11 },
      { text: "Turn up / change the music", points: 6 },
      { text: "I forgot my charger", points: 4 },
    ],
  },
  {
    id: "holidays-winter-activity",
    category: "holidays",
    prompt: "Name a popular winter or snow-day activity.",
    answers: [
      { text: "Building a snowman", points: 30 },
      { text: "Sledding", points: 24 },
      { text: "Skiing / Snowboarding", points: 18 },
      { text: "Drinking hot cocoa by a movie", points: 14 },
      { text: "Snowball fight", points: 9 },
      { text: "Ice skating", points: 5 },
    ],
  },

  // Work, School & Pop Culture (6 rounds)
  {
    id: "pop-zoom-call",
    category: "pop-culture",
    prompt: "Name a phrase you hear in almost every video meeting.",
    answers: [
      { text: "You're on mute", points: 37 },
      { text: "Can you see my screen?", points: 25 },
      { text: "Can you hear me?", points: 16 },
      { text: "Sorry, I was having Wi-Fi issues", points: 10 },
      { text: "Let's circle back", points: 7 },
      { text: "We'll give everyone a few minutes back", points: 5 },
    ],
  },
  {
    id: "pop-superhero",
    category: "pop-culture",
    prompt: "Name a superhero almost everyone recognizes.",
    answers: [
      { text: "Spider-Man", points: 31 },
      { text: "Batman", points: 24 },
      { text: "Superman", points: 20 },
      { text: "Iron Man", points: 12 },
      { text: "Wonder Woman", points: 8 },
      { text: "Captain America", points: 5 },
    ],
  },
  {
    id: "pop-desk-item",
    category: "pop-culture",
    prompt: "Name something sitting on almost every office or study desk.",
    answers: [
      { text: "Computer / Laptop", points: 32 },
      { text: "Pens & Notebook", points: 23 },
      { text: "Coffee mug or Water bottle", points: 18 },
      { text: "Sticky notes", points: 12 },
      { text: "Phone", points: 9 },
      { text: "Headphones", points: 6 },
    ],
  },
  {
    id: "pop-school-subject",
    category: "pop-culture",
    prompt: "Name a school subject students talk about most.",
    answers: [
      { text: "Math", points: 34 },
      { text: "Science", points: 21 },
      { text: "English / Literature", points: 17 },
      { text: "History", points: 13 },
      { text: "PE / Gym", points: 9 },
      { text: "Art or Music", points: 6 },
    ],
  },
  {
    id: "pop-karaoke-song",
    category: "pop-culture",
    prompt: "Name a type of song people love to sing at karaoke.",
    answers: [
      { text: "80s / 90s rock anthems", points: 32 },
      { text: "Pop divas / Throwback pop", points: 26 },
      { text: "Disney & Musical hits", points: 16 },
      { text: "Country sing-alongs", points: 12 },
      { text: "Boy band classics", points: 8 },
      { text: "Duets", points: 6 },
    ],
  },
  {
    id: "pop-weekend-plan",
    category: "pop-culture",
    prompt: "Name something people look forward to doing on a Friday night.",
    answers: [
      { text: "Watching movies or TV", points: 31 },
      { text: "Ordering takeout / Dining out", points: 24 },
      { text: "Hanging out with friends", points: 19 },
      { text: "Sleeping in / Staying home", points: 13 },
      { text: "Playing video or board games", points: 8 },
      { text: "Going to a concert or bar", points: 5 },
    ],
  },
];

export const TOTAL_FEUD_ROUNDS = FEUD_ROUNDS.length;
