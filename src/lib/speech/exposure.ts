// Measurement labels only; never used for authorization, quotas or billing.
export const SPEECH_EXPOSURE_VERSION = "expanded_v1";
export const SPEECH_ENTRY_SOURCES = [
  "speech_hub", "impromptu_speech_generator", "table_topics_generator",
  "handoff_home", "handoff_wheel", "handoff_debate", "handoff_qotd", "handoff_present", "handoff_timer", "speech_account", "unknown",
] as const;
export type SpeechEntrySource = typeof SPEECH_ENTRY_SOURCES[number];
export function speechEntrySource(value: unknown): SpeechEntrySource | undefined {
  return SPEECH_ENTRY_SOURCES.find(source => source === value);
}
