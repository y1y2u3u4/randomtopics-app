// Seven-day edit locks keep the busier New Year and party pages out for now; add them when their locks end.
export const FRIEND_PREDICTIONS_PLACEMENTS: readonly string[] = [
  "/new-years-resolution-generator",
  "/most-likely-to",
  "/wavelength-game",
];

const END = Date.parse("2027-01-16T00:00:00Z");

export function isFriendPredictionsLive(path: string, now: Date): boolean {
  return FRIEND_PREDICTIONS_PLACEMENTS.includes(path) && now.getTime() < END;
}
