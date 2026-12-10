import type { SpeechFeedback } from "./schema";
import type { SpeechPurpose } from "./purpose";
import type { SpeechAllowance } from "./returnTrial";

export type SpeechResult = {
  id: string;
  transcript: string;
  feedback: SpeechFeedback;
  duration: number;
  topic?: string;
  allowance?: SpeechAllowance;
  allowanceKind?: string;
  correctionsRemaining?: number;
  purpose?: SpeechPurpose;
};
