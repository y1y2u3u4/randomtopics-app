export const path = "/will-you-be-my-valentine";
export const modes = {
  valentine: "Valentine",
  galentine: "Galentine",
  friend: "Just friends",
};
export const themes = [
  "Classic Red",
  "Soft Pink",
  "Midnight",
  "Retro Arcade",
  "Garden",
  "Galentine Sparkle",
] as const;
export type Style = {
  theme: (typeof themes)[number];
  letter: string;
  questions: string[];
};
export type Invitation = Style & {
  from: string;
  to: string;
  message: string;
  mode: keyof typeof modes;
};
export const answers = ["yes", "no", "think", "friends"] as const;
export type Answer = (typeof answers)[number];
export type Owner = {
  id: string;
  paid: boolean;
  opened_at: string | null;
  open_count: number;
  reply: string | null;
  theme: Style["theme"];
  letter: string;
  extra_questions: (string | { text: string; choice: string | null })[];
} & (
  | { answer: null; answered_at: null }
  | { answer: Answer; answered_at: string }
);
export function question({ mode, to }: Invitation) {
  return `${to || "Your person"}, will you be my ${mode === "friend" ? "Valentine-buddy" : modes[mode]}?`;
}
