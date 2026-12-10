export interface GeneratorResult {
  /** Stable, URL-safe-ish key that `resolve` can turn back into the result. */
  key: string;
  title: string;
  subtitle?: string;
  detail?: string;
  image?: string;
  emoji?: string;
}
