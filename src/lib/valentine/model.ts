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
export type Answer = "yes" | "think" | "friends" | "no";
export type Owner = {
  id: string;
  paid: boolean;
  opened_at: string | null;
  open_count: number;
  answered_at: string | null;
  answer: Answer | null;
  reply: string | null;
  theme: Style["theme"];
  letter: string;
  extra_questions: (string | { text: string; choice: string | null })[];
};
export function question({ mode, to }: Invitation) {
  return `${to || "Your person"}, will you be my ${mode === "friend" ? "Valentine-buddy" : modes[mode]}?`;
}
