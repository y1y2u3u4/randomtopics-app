"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export interface WheelSegment { label: string; weight?: number; color?: string }

const PALETTE = ["#00b8d9", "#ff4fa3", "#ffb020", "#7c5cff", "#2ec27e", "#ff6b4a", "#4fc3f7", "#c05cff", "#9bdc3d", "#ff8fb3"];
const R = 200;

const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [R + r * Math.cos(a), R + r * Math.sin(a)] as const;
};

function segmentIndexAtRotation(
  spans: readonly { from: number; to: number }[],
  rotationDeg: number,
): number {
  if (!spans.length) return -1;
  // Pointer is at 12 o'clock (0 deg); rotating wheel clockwise by `rotationDeg`
  // puts original angle `(360 - (rotationDeg % 360)) % 360` under the pointer.
  const norm = ((360 - (rotationDeg % 360)) + 360) % 360;
  for (let i = 0; i < spans.length; i++) {
    if (norm >= spans[i].from && norm < spans[i].to) return i;
  }
  return spans.length - 1;
}

/**
 * A spinning wheel drawn as SVG with requestAnimationFrame inertia physics,
 * peg-clapper pointer kick, and per-boundary tick callback. The caller decides
 * the winner using a secure random source; the wheel lands smoothly inside that segment.
 */
export default function SpinWheel({ segments, target, onDone, onTick, onWheelClick, ariaLabel, duration = 4.6 }: {
  segments: WheelSegment[];
  /** Change `nonce` to start a spin that lands on `index`. */
  target: { index: number; nonce: number } | null;
  onDone: (index: number) => void;
  /** Optional peg-crossing tick callback with normalized spin progress (0..1). */
  onTick?: (progress: number) => void;
  /** Optional click handler on the center hub to spin. */
  onWheelClick?: () => void;
  ariaLabel: string;
  duration?: number;
}) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [pointerKick, setPointerKick] = useState(false);
  const rotRef = useRef(0);
  const doneRef = useRef(onDone);
  const tickRef = useRef(onTick);
  const segRef = useRef(segments);
  const kickTimerRef = useRef<number | null>(null);
  useEffect(() => {
    doneRef.current = onDone;
    tickRef.current = onTick;
    segRef.current = segments;
  });
  const last = useRef(-1);

  const spans = useMemo(() => {
    const total = segments.reduce((s, x) => s + (x.weight ?? 1), 0) || 1;
    const out: { from: number; to: number; mid: number; w: number }[] = [];
    let acc = 0;
    for (const s of segments) {
      const w = ((s.weight ?? 1) / total) * 360;
      const from = acc;
      acc += w;
      out.push({ from, to: acc, mid: from + w / 2, w });
    }
    return out;
  }, [segments]);

  useEffect(() => {
    if (!target || target.nonce === last.current) return;
    last.current = target.nonce;
    const segs = segRef.current;
    const t = segs.reduce((s, x) => s + (x.weight ?? 1), 0) || 1;
    let a = 0, from = 0, w = 0;
    const liveSpans = segs.map((s, i) => {
      const width = ((s.weight ?? 1) / t) * 360;
      const span = { from: a, to: a + width };
      if (i === target.index) { from = a; w = width; }
      a += width;
      return span;
    });
    // Land anywhere inside the winning slice (not only its middle), away from the edges.
    const within = from + w * (0.15 + 0.7 * (crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296));
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const turns = reduced ? 0 : 6 + Math.floor(Math.random() * 3);
    const startRot = rotRef.current;
    const base = Math.ceil(startRot / 360) * 360;
    const endRot = base + turns * 360 + (360 - within);

    if (reduced || typeof window === "undefined" || typeof window.requestAnimationFrame !== "function") {
      rotRef.current = endRot;
      const startId = window.setTimeout(() => {
        setSpinning(true);
        setRotation(endRot);
      }, 0);
      const id = window.setTimeout(() => {
        setSpinning(false);
        doneRef.current(target.index);
      }, 50);
      return () => {
        window.clearTimeout(startId);
        window.clearTimeout(id);
      };
    }

    const durationMs = Math.max(1200, duration * 1000);
    const startTime = performance.now();
    let prevSeg = segmentIndexAtRotation(liveSpans, startRot);
    let lastTickAt = 0;
    let rafId = 0;
    let started = false;

    const triggerKick = () => {
      setPointerKick(true);
      if (kickTimerRef.current !== null) window.clearTimeout(kickTimerRef.current);
      kickTimerRef.current = window.setTimeout(() => setPointerKick(false), 75);
    };

    const step = (now: number) => {
      if (!started) {
        started = true;
        setSpinning(true);
      }
      const raw = Math.min(1, (now - startTime) / durationMs);
      // Quintic-like inertia curve: fast crisp launch, suspenseful long deceleration.
      const eased = 1 - Math.pow(1 - raw, 4.2);
      const current = startRot + (endRot - startRot) * eased;
      rotRef.current = current;
      setRotation(current);

      const segNow = segmentIndexAtRotation(liveSpans, current);
      if (segNow !== prevSeg && now - lastTickAt >= 28) {
        prevSeg = segNow;
        lastTickAt = now;
        tickRef.current?.(raw);
        triggerKick();
      }

      if (raw < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rotRef.current = endRot;
        setRotation(endRot);
        setSpinning(false);
        setPointerKick(false);
        doneRef.current(target.index);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (kickTimerRef.current !== null) window.clearTimeout(kickTimerRef.current);
    };
  }, [target, duration]);

  const showLabels = segments.length <= 36;
  const fontSize = segments.length <= 8 ? 20 : segments.length <= 16 ? 15 : segments.length <= 26 ? 12 : 10;
  const maxChars = segments.length <= 8 ? 14 : segments.length <= 16 ? 12 : 10;
  const pegAngles = useMemo(() => {
    if (spans.length <= 40) return spans.map((sp) => sp.from);
    return Array.from({ length: 24 }, (_, i) => (i * 360) / 24);
  }, [spans]);

  return (
    <div className="relative mx-auto w-full max-w-[min(420px,86vw)] aspect-square select-none">
      {/* Top clapper pointer — kicks smoothly as each peg passes underneath */}
      <div
        className="absolute left-1/2 -top-1.5 z-10 pointer-events-none"
        style={{
          transform: `translateX(-50%) rotate(${pointerKick ? -22 : 0}deg)`,
          transformOrigin: "50% 6px",
          transition: pointerKick ? "transform 45ms ease-out" : "transform 120ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
        aria-hidden="true"
      >
        <svg width="36" height="44" viewBox="0 0 36 44" className="drop-shadow-[0_4px_10px_rgba(255,45,120,0.55)]">
          <path d="M18 42 L3 8 Q18 -2 33 8 Z" fill="var(--neon-pink, #ff4fa3)" stroke="#fff" strokeWidth="2.5" />
          <circle cx="18" cy="11" r="4" fill="#fff" />
        </svg>
      </div>
      <svg viewBox="0 0 400 400" role="img" aria-label={ariaLabel} className="w-full h-full drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
        <g style={{ transformOrigin: "200px 200px", transform: `rotate(${rotation}deg)` }}>
          {segments.length === 1 ? (
            <circle cx={R} cy={R} r={R - 4} fill={segments[0].color ?? PALETTE[0]} />
          ) : spans.map((sp, i) => {
            const [x1, y1] = polar(sp.from, R - 4);
            const [x2, y2] = polar(sp.to, R - 4);
            const color = segments[i].color ?? PALETTE[i % PALETTE.length];
            const [tx, ty] = polar(sp.mid, R * 0.6);
            const label = segments[i].label.length > maxChars ? `${segments[i].label.slice(0, maxChars - 1)}…` : segments[i].label;
            return (
              <g key={i}>
                <path d={`M${R} ${R} L${x1} ${y1} A${R - 4} ${R - 4} 0 ${sp.w > 180 ? 1 : 0} 1 ${x2} ${y2} Z`} fill={color} stroke="#fff" strokeWidth="1.5" />
                {showLabels && sp.w > 6 && (
                  <text x={tx} y={ty} fill="#fff" fontSize={fontSize} fontWeight="700" textAnchor="middle" dominantBaseline="middle"
                    transform={`rotate(${sp.mid - 90} ${tx} ${ty})`} style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.38)", strokeWidth: 2.5 }}>{label}</text>
                )}
              </g>
            );
          })}
          {/* Crisp outer rim + tactile carnival pegs */}
          <circle cx={R} cy={R} r={R - 4} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="4" />
          {pegAngles.map((deg, idx) => {
            const [px, py] = polar(deg, R - 8);
            return <circle key={idx} cx={px} cy={py} r="3.4" fill="#fff" stroke="rgba(8,8,15,0.45)" strokeWidth="1.2" />;
          })}
          <circle cx={R} cy={R} r="28" fill="#0e0e1a" stroke="#fff" strokeWidth="3.5" />
          <circle cx={R} cy={R} r="20" fill="#fff" />
        </g>
      </svg>
      {onWheelClick && (
        <button
          type="button"
          onClick={onWheelClick}
          disabled={spinning}
          aria-label="Spin"
          className="toy-press absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[10px] font-black uppercase tracking-wider text-[#08080f] shadow-[0_4px_14px_rgba(0,0,0,0.35)] disabled:opacity-60"
        >
          {spinning ? "…" : "GO"}
        </button>
      )}
    </div>
  );
}
