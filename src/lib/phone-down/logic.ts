type Out = { seat: number; out_at: number | null; out_reason: "hidden" | "motion" | "disconnect" | null };

export function evaluateOuts(players: readonly (Out & { last_seen: number })[], now: number, startedAt: number | null, graceMs = 10000) {
  return players.map(p => startedAt !== null && now >= startedAt && p.out_at === null && p.last_seen + graceMs < now
    ? { ...p, out_at: p.last_seen + graceMs, out_reason: "disconnect" as const } : p);
}

export function orderOuts<T extends Out>(players: readonly T[]) {
  return players.filter(p => p.out_at !== null).sort((a, b) => a.out_at! - b.out_at! || a.seat - b.seat);
}

export function eventReason(event: string, hidden: boolean, now: number, startedAt: number | null) {
  if (startedAt === null || now < startedAt) return null;
  return event === "pagehide" || (event === "visibilitychange" && hidden) ? "hidden" : null;
}

export function isExpired(room: { created_at: number }, now: number) {
  return now >= room.created_at + 86400000;
}

export type Motion = { since: number; last: number } | null;
export function motionStep(previous: Motion, elapsed: number, acceleration: number) {
  if (elapsed < 2000 || !(acceleration > 3)) return { sample: null, out: false };
  const since = previous && elapsed - previous.last <= 250 ? previous.since : elapsed;
  return { sample: { since, last: elapsed }, out: elapsed - since > 400 };
}

export function formatSurvived(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(seconds / 60);
  if (!minutes) return seconds + " sec";
  if (minutes < 60) return minutes + " min";
  return Math.floor(minutes / 60) + " h " + String(minutes % 60).padStart(2, "0") + " min";
}

export function shareText({ survivedMs, loserName, mode }: { survivedMs: number; loserName?: string; mode: "table" | "solo" }) {
  const time = formatSurvived(survivedMs);
  return mode === "solo" ? `I kept my phone down for ${time}.` : `Dinner survived ${time}. ${loserName} lost.`;
}

const penalties = [
  "Pick up the bill if everyone agreed beforehand.", "Tell a funny story about yourself.",
  "Let the table pick your next song.", "Give the person on your left a compliment.",
  "Make a toast in exactly six words.", "Do your best robot impression.",
  "Name this table like a rock band.", "Tell a joke with a terrible punchline.",
  "Describe your day like a movie trailer.", "Invent a new flavor of ice cream.",
  "Draw a cat with your eyes closed.", "Give tonight a newspaper headline.",
  "Do a ten-second weather report.", "Pitch a spoon as a luxury product.",
  "Name three things you love about this place.", "Make up a holiday for tomorrow.",
  "Tell a story using only five words.", "Mime your favorite sport.",
  "Give your dinner a fancy restaurant name.", "Offer to clear the table.",
  "Invent a team cheer.", "Describe a movie for everyone to guess.",
  "Make up a superhero name for each friend.", "Give a napkin an award speech.",
  "Speak like a pirate for one sentence.", "Share a childhood nickname you like.",
  "Tell the table your dream weekend plan.", "Teach everyone a fun fact.",
  "Take a gentle truth or dare.", "Ask the next conversation question.",
];

export function pickPenalty(seed: number) {
  const index = Math.abs(Math.trunc(seed)) % penalties.length;
  return { text: penalties[index], href: index === 28 ? "/truth-or-dare" : index === 29 ? "/conversation" : undefined };
}
