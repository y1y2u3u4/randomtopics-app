// Pure character counting, readability timing, and platform limit checks for /character-counter (Item #1411).
// Zero external dependencies, zero AI cost, deterministic browser-local stats.

export interface CharacterStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  readingTimeSeconds: number;
  readingTimeLabel: string;
  speakingTimeSeconds: number;
  speakingTimeLabel: string;
}

export type PlatformLimitId =
  | "x-twitter"
  | "instagram-bio"
  | "google-meta-title"
  | "meta-description"
  | "sms-segment"
  | "linkedin-post";

export interface PlatformLimitConfig {
  id: PlatformLimitId;
  label: string;
  limit: number;
  hint: string;
}

export interface PlatformLimitStatus extends PlatformLimitConfig {
  used: number;
  remaining: number;
  percent: number;
  isOverLimit: boolean;
  isNearLimit: boolean;
  statusLabel: string;
}

export const READING_WPM = 200;
export const SPEAKING_WPM = 130;

export const PLATFORM_LIMITS: readonly PlatformLimitConfig[] = [
  {
    id: "x-twitter",
    label: "X / Twitter",
    limit: 280,
    hint: "Standard post limit",
  },
  {
    id: "instagram-bio",
    label: "Instagram Bio",
    limit: 150,
    hint: "Profile bio max",
  },
  {
    id: "google-meta-title",
    label: "Google Meta Title",
    limit: 60,
    hint: "Recommended SERP width",
  },
  {
    id: "meta-description",
    label: "Meta Description",
    limit: 155,
    hint: "Desktop snippet target",
  },
  {
    id: "sms-segment",
    label: "SMS Segment",
    limit: 160,
    hint: "Single GSM-7 text",
  },
  {
    id: "linkedin-post",
    label: "LinkedIn Post",
    limit: 3000,
    hint: "Standard feed post max",
  },
] as const;

export const SAMPLE_TEXT = `Great headlines earn clicks by promising one clear outcome in under 60 characters. Keep your meta description crisp, specific, and under 155 characters so search engines show the full pitch without cutting off the call to action.

When drafting a social post or SMS alert, check live character limits before you publish—it saves awkward mid-word truncation across X, Instagram, and LinkedIn!`;

export interface PlatformReferenceRow {
  platform: string;
  field: string;
  charLimit: string;
  bestPractice: string;
}

export const PLATFORM_LIMITS_TABLE: readonly PlatformReferenceRow[] = [
  {
    platform: "Google Search (SEO)",
    field: "Meta Title Tag",
    charLimit: "50 – 60 chars",
    bestPractice: "Put the primary keyword first; titles over ~58–60 chars risk desktop ellipsis truncation.",
  },
  {
    platform: "Google Search (SEO)",
    field: "Meta Description",
    charLimit: "145 – 155 chars",
    bestPractice: "Summarize the page value in 1–2 direct sentences; mobile snippets often trim near 120 chars.",
  },
  {
    platform: "X (Twitter)",
    field: "Standard Post",
    charLimit: "280 chars",
    bestPractice: "Every URL counts as 23 characters via t.co; concise posts (100–240 chars) keep replies readable.",
  },
  {
    platform: "Instagram",
    field: "Profile Bio",
    charLimit: "150 chars",
    bestPractice: "Lead with role/offer, use line breaks or emojis sparingly, and point cleanly to your bio link.",
  },
  {
    platform: "Instagram",
    field: "Feed Caption",
    charLimit: "2,200 chars",
    bestPractice: "Only the first ~125 characters show before 'more'—place your hook in line one.",
  },
  {
    platform: "SMS / Text Message",
    field: "Single GSM-7 Segment",
    charLimit: "160 chars",
    bestPractice: "Standard English text fits 160 chars per segment; emojis switch encoding to UCS-2 (70 chars/segment).",
  },
  {
    platform: "LinkedIn",
    field: "Feed Post",
    charLimit: "3,000 chars",
    bestPractice: "The first ~210 characters appear above 'see more'; use short paragraphs for mobile skimming.",
  },
  {
    platform: "YouTube",
    field: "Video Title",
    charLimit: "100 chars (max)",
    bestPractice: "Keep core phrasing inside the first 60–70 characters so mobile and suggested feeds never clip it.",
  },
  {
    platform: "TikTok",
    field: "Profile Bio",
    charLimit: "80 chars",
    bestPractice: "Stick to one punchy niche line plus posting cadence or contact handle.",
  },
] as const;

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0 sec";
  const rounded = Math.max(1, Math.round(seconds));
  if (rounded < 60) return `${rounded} sec`;
  const mins = Math.floor(rounded / 60);
  const remSec = rounded % 60;
  if (remSec === 0) return `${mins} min`;
  return `${mins} min ${remSec} sec`;
}

export function computeCharacterStats(text: string): CharacterStats {
  const characters = text.length;
  const charactersNoSpaces = text.replace(/\s/g, "").length;
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      characters,
      charactersNoSpaces,
      words: 0,
      sentences: 0,
      paragraphs: 0,
      readingTimeSeconds: 0,
      readingTimeLabel: "0 sec",
      speakingTimeSeconds: 0,
      speakingTimeLabel: "0 sec",
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;

  const sentenceChunks = trimmed
    .split(/(?:[.!?]+(?:\s+|$)|\n{2,})/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => /[A-Za-z0-9]/.test(chunk));
  const sentences = Math.max(1, sentenceChunks.length);

  const paragraphs = trimmed
    .split(/\r?\n\s*\r?\n+/)
    .map((block) => block.trim())
    .filter(Boolean).length;

  const readingTimeSeconds = Math.max(1, Math.ceil((words / READING_WPM) * 60));
  const speakingTimeSeconds = Math.max(1, Math.ceil((words / SPEAKING_WPM) * 60));

  return {
    characters,
    charactersNoSpaces,
    words,
    sentences,
    paragraphs,
    readingTimeSeconds,
    readingTimeLabel: formatDuration(readingTimeSeconds),
    speakingTimeSeconds,
    speakingTimeLabel: formatDuration(speakingTimeSeconds),
  };
}

export function evaluatePlatformLimits(charCount: number): PlatformLimitStatus[] {
  const safeCount = Number.isFinite(charCount) && charCount >= 0 ? Math.floor(charCount) : 0;
  return PLATFORM_LIMITS.map((cfg) => {
    const remaining = cfg.limit - safeCount;
    const isOverLimit = safeCount > cfg.limit;
    const rawPercent = (safeCount / cfg.limit) * 100;
    const percent = Math.min(100, Math.round(rawPercent * 10) / 10);
    const isNearLimit = !isOverLimit && rawPercent >= 85;
    const statusLabel = isOverLimit
      ? `${Math.abs(remaining).toLocaleString("en-US")} over limit`
      : `${remaining.toLocaleString("en-US")} left`;

    return {
      ...cfg,
      used: safeCount,
      remaining,
      percent,
      isOverLimit,
      isNearLimit,
      statusLabel,
    };
  });
}
