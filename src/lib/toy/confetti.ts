// Lightweight zero-CLS HTML5 Canvas confetti burst for toy celebrations.
// Respects prefers-reduced-motion, uses a fixed pointer-events-none overlay,
// and cleans up its canvas automatically when the burst finishes.

export interface ConfettiOptions {
  /** Normalized horizontal origin (0..1, default 0.5). */
  originX?: number;
  /** Normalized vertical origin (0..1, default 0.36). */
  originY?: number;
  /** Number of confetti particles (default 56). */
  count?: number;
  /** Custom hex palette (defaults to RandomTopics arcade palette). */
  colors?: readonly string[];
}

const DEFAULT_COLORS = [
  "#ff2d78",
  "#00e5ff",
  "#ffe234",
  "#00ff88",
  "#b14eff",
  "#ff6b35",
] as const;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  angle: number;
  spin: number;
  shape: "rect" | "circle" | "pill";
  life: number;
  maxLife: number;
}

let activeCancel: (() => void) | null = null;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function launchToyConfetti(options: ConfettiOptions = {}): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (prefersReducedMotion()) return;

  // Replace any currently running overlay so rapid clicks stay silky and bounded.
  if (activeCancel) {
    activeCancel();
    activeCancel = null;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width <= 0 || height <= 0) return;

  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("data-toy-confetti", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "60",
  });

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const colors = options.colors?.length ? options.colors : DEFAULT_COLORS;
  const count = Math.max(16, Math.min(84, options.count ?? 56));
  const ox = width * (options.originX ?? 0.5);
  const oy = height * (options.originY ?? 0.36);

  const shapes: Particle["shape"][] = ["rect", "pill", "circle"];
  const particles: Particle[] = Array.from({ length: count }, (_, i) => {
    const spreadAngle = -Math.PI / 2 + (Math.random() - 0.5) * 1.95;
    const speed = 5.5 + Math.random() * 9.5;
    return {
      x: ox + (Math.random() - 0.5) * 40,
      y: oy + (Math.random() - 0.5) * 20,
      vx: Math.cos(spreadAngle) * speed,
      vy: Math.sin(spreadAngle) * speed - 2.2,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      color: colors[i % colors.length],
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.28,
      shape: shapes[i % shapes.length],
      life: 0,
      maxLife: 62 + Math.floor(Math.random() * 34),
    };
  });

  let rafId = 0;
  let cleaned = false;

  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("pagehide", cleanup);
    canvas.remove();
    if (activeCancel === cleanup) activeCancel = null;
  };
  activeCancel = cleanup;
  window.addEventListener("pagehide", cleanup, { once: true });

  const frame = () => {
    ctx.clearRect(0, 0, width, height);
    let alive = 0;
    for (const p of particles) {
      p.life += 1;
      if (p.life >= p.maxLife) continue;
      alive += 1;
      p.vy += 0.28; // gravity
      p.vx *= 0.985; // air drag
      p.vy *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.angle += p.spin;

      const fadeStart = p.maxLife * 0.68;
      const alpha = p.life > fadeStart ? Math.max(0, 1 - (p.life - fadeStart) / (p.maxLife - fadeStart)) : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.h * 0.72, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "pill") {
        const r = p.h / 2;
        ctx.beginPath();
        ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, r);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    if (alive > 0) {
      rafId = window.requestAnimationFrame(frame);
    } else {
      cleanup();
    }
  };

  rafId = window.requestAnimationFrame(frame);
}
