export type Sample = { at: number; db: number };

export function relativeDb(samples: Float32Array) {
  let sum = 0;
  for (const value of samples) sum += value * value;
  return 10 * Math.log10(Math.max(1e-9, sum / samples.length));
}

export function classifyNoise(samples: Sample[], threshold: number, sustainMs: number) {
  const last = samples.length - 1;
  for (let i = last; i >= 0; i--) {
    if (samples[i].db <= threshold || (i < last && samples[i + 1].at - samples[i].at > 500)) break;
    if (samples[last].at - samples[i].at >= Math.max(3000, sustainMs)) return true;
  }
  return false;
}

export const margins = { silent: 6, whisper: 14, group: 24 };
export function ambient(levels: number[]) {
  const sorted = [...levels].sort((a, b) => a - b);
  return Math.min(-25, Math.max(-80, sorted[Math.floor(sorted.length / 2)]));
}

export const emptyDay = { date: "", quiet: 0, streak: 0, met: false };
export type Day = typeof emptyDay;

export function localDate(now: Date) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

export function addSession(day: Day, now: Date, quiet: number, met: boolean): Day {
  const date = localDate(now);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const same = day.date === date;
  const previous = same || (day.met && day.date === localDate(yesterday)) ? day.streak : 0;
  const alreadyMet = same && day.met;
  return {
    date, quiet: (same ? day.quiet : 0) + quiet,
    streak: previous + Number(met && !alreadyMet), met: alreadyMet || met,
  };
}

export function score(quiet: number, elapsed: number, duration: number) {
  const ratio = elapsed ? quiet / elapsed : 0;
  return {
    percent: Math.floor(ratio * 100),
    count: Math.min(10, Math.floor(quiet / (duration * 0.08))),
    met: elapsed >= duration && ratio >= 0.8,
  };
}
