// Lightweight real-visitor CLS sampling for Umami (`cwv_cls`, G-05).
// Uses the standard Core Web Vitals session-window CLS definition (max 1s gap,
// max 5s window, ignoring entries with recent input) and reports at most once
// per page view for a 10% session sample.

export const CWV_CLS_SAMPLE = 0.1;

export type ClsBucket = "good" | "ni" | "poor";
export type ClsDevice = "mobile" | "desktop";

export type LayoutShiftSample = {
  value: number;
  startTime: number;
  hadRecentInput: boolean;
};

/** Deterministic sampling from a [0, 1) draw. */
export function cwvClsSampled(draw: number, rate = CWV_CLS_SAMPLE): boolean {
  return Number.isFinite(draw) && draw >= 0 && draw < rate;
}

/** Round CLS to 3 decimal places, clamping invalid/negative inputs to 0. */
export function roundCls(cls: number): number {
  if (!Number.isFinite(cls) || cls <= 0) return 0;
  return Math.round(cls * 1000) / 1000;
}

/** Standard Core Web Vitals CLS thresholds: <=0.1 good, <=0.25 ni, >0.25 poor. */
export function clsBucket(cls: number): ClsBucket {
  const safe = Number.isFinite(cls) && cls > 0 ? cls : 0;
  if (safe <= 0.1) return "good";
  if (safe <= 0.25) return "ni";
  return "poor";
}

export function detectDevice(width: number): ClsDevice {
  return Number.isFinite(width) && width < 768 ? "mobile" : "desktop";
}

/** Incremental session-window CLS tracker (1s max gap, 5s max window). */
export function createClsSessionTracker() {
  let maxSession = 0;
  let sessionValue = 0;
  let firstTime = 0;
  let lastTime = 0;
  let hasWindow = false;

  return {
    add(entry: LayoutShiftSample) {
      if (entry.hadRecentInput) return;
      if (!Number.isFinite(entry.value) || entry.value <= 0) return;
      if (!Number.isFinite(entry.startTime)) return;

      if (
        hasWindow &&
        entry.startTime - lastTime <= 1000 &&
        entry.startTime - firstTime <= 5000
      ) {
        sessionValue += entry.value;
        lastTime = entry.startTime;
      } else {
        sessionValue = entry.value;
        firstTime = entry.startTime;
        lastTime = entry.startTime;
        hasWindow = true;
      }

      if (sessionValue > maxSession) {
        maxSession = sessionValue;
      }
    },
    value(): number {
      return maxSession;
    },
  };
}

export function cwvClsProps(input: { path: string; cls: number; width: number }) {
  const cls = roundCls(input.cls);
  return {
    path: input.path,
    cls,
    device: detectDevice(input.width),
    bucket: clsBucket(cls),
  };
}
