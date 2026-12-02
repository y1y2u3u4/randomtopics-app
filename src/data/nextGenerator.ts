// "Play another generator" row shown under the result after a visitor generates
// (pages per visit, 2026-11-29). Targets favour the pages with the highest
// AdSense page RPM over 11/01–11/27: question-of-the-day 3.76, this-or-that 2.75,
// debate 2.22, conversation 1.97.

/** Fired by tools that do not report generate_success (the wheel reports spin_success). */
export const NEXT_GENERATOR_RESULT_EVENT = "rt:result";

export type NextGeneratorCard = { href: string; label: string; emoji: string };

const card = (href: string, label: string, emoji: string): NextGeneratorCard => ({ href, label, emoji });
const QOTD = card("/question-of-the-day", "Question of the Day", "☀️");
const THIS_OR_THAT = card("/this-or-that", "This or That", "⚖️");
const DEBATE = card("/debate", "Debate Topics", "⚔️");
const CONVERSATION = card("/conversation", "Conversation Starters", "💬");
const WYR = card("/would-you-rather", "Would You Rather", "🤔");
const SPEECH = card("/speech", "Speech Topics", "🎤");
const IMPROMPTU = card("/impromptu-speech-topics", "Impromptu Speech", "⏱️");
const SPIN_THE_WHEEL = card("/spin-the-wheel", "Spin the Wheel", "🎡");
const SUPERPOWER = card("/random-superpower-generator", "Superpower Generator", "⚡");
const MARVEL = card("/random-marvel-character-generator", "Marvel Characters", "🦸");
const RANDOM_CHARACTER = card("/random-character-generator", "Random Character", "🎭");
const CHARACTER_NAME = card("/character-name-generator", "Character Names", "✒️");
const WRITING = card("/writing", "Writing Prompts", "✍️");
const DRAWING = card("/random-drawing-generator", "Drawing Prompts", "✏️");

/** Post-result "Play another generator" row; expanded 2026-12-02 after +9.3% PV/sess on the first 3 pages. */
export const NEXT_GENERATORS: Record<string, NextGeneratorCard[]> = {
  "/this-or-that": [QOTD, WYR, CONVERSATION],
  "/spin-the-wheel": [THIS_OR_THAT, QOTD, DEBATE],
  "/conversation": [QOTD, THIS_OR_THAT, DEBATE],
  "/debate": [QOTD, SPEECH, THIS_OR_THAT],
  "/speech": [DEBATE, IMPROMPTU, QOTD],
  "/random-marvel-character-generator": [SUPERPOWER, RANDOM_CHARACTER, SPIN_THE_WHEEL],
  "/random-superpower-generator": [MARVEL, RANDOM_CHARACTER, CHARACTER_NAME],
  "/random-theme-generator": [WRITING, DRAWING, THIS_OR_THAT],
};
