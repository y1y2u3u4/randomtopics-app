import { useEffect, useState } from "react";
import { eventReason, motionStep, type Motion } from "@/lib/phone-down/logic";

export function useSensors(start: number | null, out: (reason: "hidden" | "motion") => void) {
  const [motion, setMotion] = useState(false);
  const [hint, setHint] = useState("");
  const [wakeTip, setWakeTip] = useState(false);

  async function enableMotion() {
    try {
      if (typeof DeviceMotionEvent === "undefined") throw new Error();
      const device = DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<string> };
      if (device.requestPermission && await device.requestPermission() !== "granted") throw new Error();
      setMotion(true);
      setHint("");
    } catch {
      setHint("Motion unavailable. App switches and screen locks still count.");
    }
  }

  useEffect(() => {
    if (start === null) return;
    let lock: WakeLockSentinel | undefined;
    let disposed = false;
    let pending = false;
    async function wake() {
      if (document.hidden || pending || (lock && !lock.released)) return;
      pending = true;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (disposed || document.hidden) await lock.release();
        else {
          setWakeTip(false);
          lock.addEventListener("release", () => {
            if (!disposed && !document.hidden) setWakeTip(true);
          });
        }
      } catch {
        if (!disposed) setWakeTip(true);
      } finally { pending = false; }
    }
    function visibility(event: Event) {
      const reason = eventReason(event.type, document.hidden, Date.now(), start);
      if (reason) out(reason);
      else if (!document.hidden) void wake();
    }
    void wake();
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", visibility);
    return () => {
      disposed = true;
      void lock?.release().catch(() => {});
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", visibility);
    };
  }, [start, out]);

  useEffect(() => {
    if (!motion || start === null) return;
    let previous: Motion = null;
    const origin = start;
    function detect(event: DeviceMotionEvent) {
      const a = event.acceleration;
      const g = event.accelerationIncludingGravity;
      const magnitude = (v: DeviceMotionEventAcceleration) => Math.hypot(v.x ?? 0, v.y ?? 0, v.z ?? 0);
      const acceleration = a && a.x !== null ? magnitude(a) : g ? Math.abs(magnitude(g) - 9.81) : 0;
      const next = motionStep(previous, Date.now() - origin, acceleration);
      previous = next.sample;
      if (next.out) out("motion");
    }
    window.addEventListener("devicemotion", detect);
    return () => window.removeEventListener("devicemotion", detect);
  }, [motion, start, out]);

  return { motion, enableMotion, hint, wakeTip };
}
