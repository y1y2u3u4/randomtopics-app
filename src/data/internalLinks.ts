/**
 * Mapping of categories to their most relevant SEO articles.
 * Used for internal linking on category pages.
 */
export const categoryToArticles: Record<string, { title: string; href: string }[]> = {
  science: [
    { title: "40 Fascinating Science Discussion Topics", href: "/topics/science-discussion-topics" },
    { title: "65+ Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
    { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
  ],
  technology: [
    { title: "75 Debate Topics for Students", href: "/topics/debate-topics-for-students" },
    { title: "55 Controversial Topics to Discuss", href: "/topics/controversial-topics-to-discuss" },
    { title: "75 Speech Topics for College", href: "/topics/speech-topics-for-college-students" },
  ],
  philosophy: [
    { title: "50 Deep Philosophical Questions", href: "/topics/deep-philosophical-questions" },
    { title: "50 Ethical Dilemmas for Adults", href: "/topics/ethical-dilemmas-for-adults" },
    { title: "65+ Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
    { title: "55 Controversial Topics to Discuss", href: "/topics/controversial-topics-to-discuss" },
  ],
  psychology: [
    { title: "Deep Conversation Question Generator", href: "/deep-conversation-question-generator" },
    { title: "60 Deep Questions for Your Partner", href: "/topics/deep-questions-to-ask-your-partner" },
    { title: "50 Deep Philosophical Questions", href: "/topics/deep-philosophical-questions" },
    { title: "65 Get to Know You Questions", href: "/topics/get-to-know-you-questions-for-adults" },
  ],
  history: [
    { title: "75 Speech Topics for College", href: "/topics/speech-topics-for-college-students" },
    { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
    { title: "60 Random Essay Topics for College", href: "/topics/random-essay-topics-for-college" },
  ],
  "art-culture": [
    { title: "40 Creative Writing Prompts for Kids", href: "/topics/writing-prompts-for-kids" },
    { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
    { title: "75 Speech Topics for College", href: "/topics/speech-topics-for-college-students" },
  ],
  "food-travel": [
    { title: "65 Funny Conversation Topics", href: "/topics/funny-conversation-topics" },
    { title: "60 Conversation Starters for Couples", href: "/topics/conversation-starters-for-couples" },
    { title: "65 Get to Know You Questions", href: "/topics/get-to-know-you-questions-for-adults" },
  ],
  relationships: [
    { title: "Deep Conversation Question Generator", href: "/deep-conversation-question-generator" },
    { title: "60 Conversation Starters for Couples", href: "/topics/conversation-starters-for-couples" },
    { title: "60 Deep Questions for Your Partner", href: "/topics/deep-questions-to-ask-your-partner" },
    { title: "70 Random Questions to Ask Friends", href: "/topics/random-questions-to-ask-friends" },
  ],
  education: [
    { title: "50 Ethical Dilemmas for Students", href: "/topics/ethical-dilemmas-for-students" },
    { title: "180 Questions of the Day for Students", href: "/question-of-the-day-for-students" },
    { title: "75 Debate Topics for Students", href: "/topics/debate-topics-for-students" },
    { title: "50 Debate Topics for Middle School", href: "/topics/debate-topics-for-middle-school" },
    { title: "40 Creative Writing Prompts for Kids", href: "/topics/writing-prompts-for-kids" },
    { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
    { title: "45 Public Speaking Topics for Beginners", href: "/topics/public-speaking-topics-for-beginners" },
  ],
  politics: [
    { title: "55 Controversial Topics to Discuss", href: "/topics/controversial-topics-to-discuss" },
    { title: "75 Debate Topics for Students", href: "/topics/debate-topics-for-students" },
    { title: "65+ Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
  ],
  entertainment: [
    { title: "65 Funny Conversation Topics", href: "/topics/funny-conversation-topics" },
    { title: "80 Would You Rather Questions", href: "/topics/would-you-rather-questions" },
    { title: "70 Random Questions to Ask Friends", href: "/topics/random-questions-to-ask-friends" },
  ],
  sports: [
    { title: "75 Speech Topics for College", href: "/topics/speech-topics-for-college-students" },
    { title: "50 Team Building Questions", href: "/topics/team-building-questions" },
    { title: "65 Get to Know You Questions", href: "/topics/get-to-know-you-questions-for-adults" },
  ],
  business: [
    { title: "45 Workplace Ethical Dilemmas", href: "/topics/workplace-ethical-dilemmas" },
    { title: "120 Questions of the Day for Work", href: "/question-of-the-day-for-work" },
    { title: "50 Team Building Questions", href: "/topics/team-building-questions" },
    { title: "55 Icebreaker Questions for Virtual Meetings", href: "/topics/icebreaker-questions-for-virtual-meetings" },
    { title: "50 Icebreaker Questions for Work", href: "/topics/icebreaker-questions-for-work" },
  ],
  nature: [
    { title: "40 Science Discussion Topics", href: "/topics/science-discussion-topics" },
    { title: "65+ Ethical Dilemma Questions", href: "/topics/ethical-dilemma-questions" },
    { title: "75 Presentation Topics for School", href: "/topics/presentation-ideas-for-school" },
  ],
  health: [
    { title: "60 Deep Questions for Your Partner", href: "/topics/deep-questions-to-ask-your-partner" },
    { title: "50 Deep Philosophical Questions", href: "/topics/deep-philosophical-questions" },
    { title: "40 Science Discussion Topics", href: "/topics/science-discussion-topics" },
  ],
  "weird-fun": [
    { title: "65 Funny Conversation Topics", href: "/topics/funny-conversation-topics" },
    { title: "80 Would You Rather Questions", href: "/topics/would-you-rather-questions" },
    { title: "70 Random Questions to Ask Friends", href: "/topics/random-questions-to-ask-friends" },
  ],
};

/**
 * Mapping of article slugs to relevant mode and category pages.
 * Used for internal linking on article pages.
 */
export const articleToPages: Record<
  string,
  { modes: string[]; categories: string[]; tools?: { emoji: string; label: string; href: string }[] }
> = {
  "debate-topics-for-students": { modes: ["debate"], categories: ["education", "politics", "technology"] },
  "conversation-starters-for-couples": { modes: ["conversation", "icebreaker"], categories: ["relationships", "psychology"] },
  "icebreaker-questions-for-work": { modes: ["icebreaker"], categories: ["business"] },
  "writing-prompts-for-kids": { modes: ["writing"], categories: ["education", "art-culture"] },
  "funny-conversation-topics": {
    modes: ["conversation"],
    categories: ["weird-fun", "entertainment"],
    tools: [{ emoji: "😄", label: "Funny Question of the Day", href: "/funny-question-of-the-day" }],
  },
  "deep-philosophical-questions": { modes: ["conversation", "debate"], categories: ["philosophy"] },
  "speech-topics-for-college-students": {
    modes: ["speech"],
    categories: ["education", "politics"],
    tools: [{ emoji: "5️⃣", label: "Five-Minute Speech Topics", href: "/5-minute-speech-topics" }],
  },
  "would-you-rather-questions": { modes: ["icebreaker", "conversation"], categories: ["weird-fun", "entertainment"] },
  "controversial-topics-to-discuss": { modes: ["debate", "conversation"], categories: ["politics", "philosophy"] },
  "esl-conversation-topics": { modes: ["conversation"], categories: ["education"] },
  "team-building-questions": { modes: ["icebreaker"], categories: ["business"] },
  "science-discussion-topics": { modes: ["debate", "conversation"], categories: ["science", "nature"] },
  "ethical-dilemma-questions": {
    modes: ["debate", "conversation"],
    categories: ["philosophy", "politics"],
    tools: [
      { emoji: "⚖️", label: "Random Argument Generator", href: "/argument-generator" },
      { emoji: "↔️", label: "Pro & Con Debate Topics", href: "/pro-and-con-debate-topics" },
    ],
  },
  "presentation-ideas-for-school": {
    modes: ["speech"],
    categories: ["education", "science"],
    tools: [
      { emoji: "📊", label: "Presentation Topic Generator", href: "/presentation-topic-generator" },
      { emoji: "5️⃣", label: "Five-Minute Speech Topics", href: "/5-minute-speech-topics" },
      { emoji: "⏱️", label: "Impromptu Speech Timer", href: "/impromptu-speech-topics" },
    ],
  },
  "random-topics-to-talk-about-with-friends": { modes: ["conversation", "icebreaker"], categories: ["relationships", "weird-fun"] },
  "psychology-topics-to-talk-about": { modes: ["conversation"], categories: ["psychology"] },
  "random-questions-to-ask-friends": {
    modes: ["conversation", "icebreaker"],
    categories: ["relationships", "weird-fun"],
    tools: [
      { emoji: "🤔", label: "Would You Rather", href: "/would-you-rather" },
      { emoji: "👉", label: "Most Likely To", href: "/most-likely-to" },
      { emoji: "⚖️", label: "This or That", href: "/this-or-that" },
      { emoji: "🎲", label: "Truth or Dare", href: "/truth-or-dare" },
      { emoji: "🎉", label: "Friends Wrapped", href: "/friends-wrapped" },
      { emoji: "🎡", label: "Spin the Wheel", href: "/spin-the-wheel" },
      { emoji: "🎄", label: "Christmas Question of the Day", href: "/question-of-the-day/christmas" },
      { emoji: "❓", label: "Random Question Generator", href: "/question-generator" },
      { emoji: "🤯", label: "Hypothetical Questions", href: "/hypothetical-questions" },
      { emoji: "🪙", label: "Toss a Coin (Heads or Tails)", href: "/coin-flip" },
    ],
  },
  "debate-topics-for-middle-school": { modes: ["debate"], categories: ["education"] },
  "icebreaker-questions-for-virtual-meetings": { modes: ["icebreaker"], categories: ["business"] },
  "random-essay-topics-for-college": {
    modes: ["writing"],
    categories: ["education"],
    tools: [{ emoji: "📝", label: "Essay Topic Generator", href: "/essay-topic-generator" }],
  },
  "toastmasters-table-topics": {
    modes: ["speech"],
    categories: ["business", "education"],
    tools: [
      { emoji: "🎙️", label: "Table Topics Generator", href: "/table-topics-generator" },
      { emoji: "5️⃣", label: "Five-Minute Speech Topics", href: "/5-minute-speech-topics" },
      { emoji: "⏱️", label: "Impromptu Speech Timer", href: "/impromptu-speech-topics" },
    ],
  },
  "get-to-know-you-questions-for-adults": { modes: ["icebreaker", "conversation"], categories: ["relationships"] },
  "deep-questions-to-ask-your-partner": { modes: ["conversation"], categories: ["relationships", "psychology"] },
  "impromptu-speech-topics-with-timer": { modes: ["speech"], categories: ["education", "business"] },
  "first-date-conversation-topics": { modes: ["conversation", "icebreaker"], categories: ["relationships"] },
  "debate-topics-for-beginners": { modes: ["debate"], categories: ["education"] },
  "questions-to-ask-at-a-party": {
    modes: ["icebreaker", "conversation"],
    categories: ["entertainment", "weird-fun"],
    tools: [
      { emoji: "❓", label: "Trivia Questions with Host Mode", href: "/trivia-questions" },
      { emoji: "🎃", label: "Halloween Trivia", href: "/trivia-questions/halloween" },
      { emoji: "🎄", label: "Christmas Trivia", href: "/trivia-questions/christmas" },
    ],
  },
  "public-speaking-topics-for-beginners": {
    modes: ["speech"],
    categories: ["education"],
    tools: [
      { emoji: "5️⃣", label: "Five-Minute Speech Topics", href: "/5-minute-speech-topics" },
      { emoji: "⏱️", label: "Impromptu Speech Timer", href: "/impromptu-speech-topics" },
    ],
  },
  "conversation-topics-for-teens": { modes: ["conversation"], categories: ["education", "relationships"] },
  "couples-game-night-questions": {
    modes: ["conversation", "icebreaker"],
    categories: ["relationships", "entertainment"],
    tools: [{ emoji: "❓", label: "Trivia Questions with Host Mode", href: "/trivia-questions" }],
  },
  "most-likely-to-questions": {
    modes: ["icebreaker", "conversation"],
    categories: ["relationships", "weird-fun"],
    tools: [{ emoji: "👉", label: "Most Likely To Generator", href: "/most-likely-to" }],
  },
};
