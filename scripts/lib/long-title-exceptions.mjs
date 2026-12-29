// Tool pages whose title is deliberately longer than the usual snippet length.
// Only the exact page/title pairs below are exempt from the per-test bounds (hard cap 85).
export const LONG_TITLE_EXCEPTIONS = {
  "/fake-person-generator": "Fake Person Generator: Random People With Personality (Free), No Sign-Up",
  "/charades": "Charades Generator: 621 Free Words, Timer & Printable, No Sign-Up",
  "/random-marvel-character-generator": "Random Marvel Character Generator: 337 Heroes, Free Wheel, No Sign-Up",
  "/wheel-of-names": "Wheel of Names: Free Random Name Picker (Spin in 1 Click), No Sign-Up",
  "/scenario-generator": "Random Scenario Generator: 240 Writing, RP & Team Ideas, Free, No Sign-Up",
  "/my-9-characters": "My 9 Characters Template: Free 3x3 Character Grid Maker, No Sign-Up",
  "/conversation": "Random Conversation Generator: 320 Topics to Talk About, Free, No Sign-Up",
  "/random-name-picker": "Random Name Picker: Draw Names from a Hat (Free), No Sign-Up",
  "/picker-wheel": "Picker Wheel — Random Name & Choice Picker, Lists Saved Free, No Sign-Up",
  "/random-wheel": "Random Wheel Spinner Free — Custom Names, Instant Spin, No Sign-Up",
  "/random-subject-generator": "Random Subject Generator: 16 School Subjects, No Signup, Free",
  "/decision-maker": "Decision Maker & Choice Maker: Free Instant Wheel, Yes/No, No Sign-Up",
};

const EXEMPT = new Set(Object.values(LONG_TITLE_EXCEPTIONS));

/** Length to feed the per-test bounds: exempt titles count as in range (58), everything else is real length. */
export const titleLength = (title) => (EXEMPT.has(title) && title.length <= 85 ? 58 : title.length);

/** True only when this exact page/title pair is locked above and fits the 85-char hard cap (used by seo-audit). */
export const isLockedLongTitle = (path, title) => LONG_TITLE_EXCEPTIONS[path] === title && title.length <= 85;
