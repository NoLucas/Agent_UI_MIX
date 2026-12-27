import type { TransitionConfig } from 'svelte/transition';

/* ============================================================================
 * Agent UI Mix Pro — Svelte 5 Motion & Geometry Foundation
 * - Canonical affectUI cubic-bezier easing functions for Svelte transitions
 * - Critically damped spring physics (frame-rate independent, zero overshoot)
 * - Ola C¹ velocity-preserving Hermite scalar for silky chart scrub & gauges
 * - Fritsch-Carlson monotone cubic spline SVG path builder (buildSmoothPath)
 * - SSR-safe prefersReducedMotion() helper
 * ========================================================================== */

export type EasingFn = (t: number) => number;

export interface Point2D {
  x: number;
  y: number;
}

export interface SpringConfig {
  stiffness: number;
  damping: number;
  precision?: number;
}

export interface SpringDamperState {
  x: number;
  v: number;
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Newton-Raphson cubic-bezier solver returning a Svelte-compatible easing function.
 */
export function createCubicBezier(
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number
): EasingFn {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t2) - x;
      if (Math.abs(err) < 1e-6) return sampleY(t2);
      const d = sampleDerivX(t2);
      if (Math.abs(d) < 1e-6) break;
      t2 -= err / d;
    }

    let t0 = 0;
    let t1 = 1;
    t2 = x;
    while (t0 < t1) {
      const x2 = sampleX(t2);
      if (Math.abs(x2 - x) < 1e-6) return sampleY(t2);
      if (x > x2) t0 = t2;
      else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    return sampleY(t2);
  };
}

/** Canonical affectUI silky settle: cubic-bezier(0.22, 1, 0.36, 1) */
export const easeAffectUI: EasingFn = createCubicBezier(0.22, 1, 0.36, 1);

/** Smooth chart path draw & width glide: cubic-bezier(0.32, 0.72, 0.24, 1) */
export const easeChartGlide: EasingFn = createCubicBezier(0.32, 0.72, 0.24, 1);

/** Flash & Hogan C² minimum-jerk trajectory (zero endpoint velocity & accel) */
export const easeMinimumJerk: EasingFn = (t) => {
  const u = clamp01(t);
  return u * u * u * (10 + u * (-15 + 6 * u));
};

/** Svelte `svelte/motion` spring presets (critically damped & crisp) */
export const SPRING_CRISP: SpringConfig = { stiffness: 0.28, damping: 0.86, precision: 0.002 };
export const SPRING_CALM: SpringConfig = { stiffness: 0.16, damping: 0.88, precision: 0.002 };
export const SPRING_MICRO: SpringConfig = { stiffness: 0.38, damping: 0.72, precision: 0.002 };

/**
 * Custom Svelte compositor transition: silky vertical glide + opacity fade
 * with automatic reduced-motion downgrade (pure 120ms opacity fade).
 */
export function silkyFly(
  _node: Element,
  params?: { y?: number; duration?: number; delay?: number; blur?: number }
): TransitionConfig {
  const reduced = prefersReducedMotion();
  const y = reduced ? 0 : (params?.y ?? 4);
  const blur = reduced ? 0 : (params?.blur ?? 0);
  const duration = reduced ? 120 : (params?.duration ?? 220);
  const delay = reduced ? 0 : (params?.delay ?? 0);

  return {
    delay,
    duration,
    easing: easeAffectUI,
    css: (t, u) => {
      const transform = y !== 0 ? `transform: translate3d(0, ${(u * y).toFixed(2)}px, 0);` : '';
      const filter = blur > 0 ? `filter: blur(${(u * blur).toFixed(2)}px);` : '';
      return `opacity: ${t}; ${transform} ${filter}`;
    },
  };
}

/**
 * Bounded overlapping stagger helper for list reveals.
 */
export function laggedStagger(
  index: number,
  total: number,
  options?: { lagRatio?: number; itemDurationMs?: number; maxTotalDelayMs?: number }
): { delay: number; duration: number } {
  const lagRatio = options?.lagRatio ?? 0.14;
  const duration = options?.itemDurationMs ?? 280;
  const maxTotal = options?.maxTotalDelayMs ?? 320;
  if (total <= 1) return { delay: 0, duration };
  const step = Math.min(duration * lagRatio, maxTotal / Math.max(1, total - 1));
  return { delay: Math.round(index * step), duration };
}

/* ----------------------------------------------------------------------------
 * Daniel Holden's Frame-Rate-Independent Critically Damped Spring
 * -------------------------------------------------------------------------- */

const LN2_4 = 4 * Math.LN2;

export function stepCriticallyDampedSpring(
  state: SpringDamperState,
  goal: number,
  halfLifeSec: number,
  dtSec: number
): SpringDamperState {
  if (halfLifeSec < 1e-4 || dtSec <= 0) {
    return { x: goal, v: 0 };
  }
  const y = LN2_4 / halfLifeSec;
  const j0 = state.x - goal;
  const j1 = state.v + j0 * y;
  const decay = Math.exp(-y * dtSec);
  return {
    x: decay * (j0 + j1 * dtSec) + goal,
    v: decay * (state.v - j1 * y * dtSec),
  };
}

/* ----------------------------------------------------------------------------
 * Ola C¹ Velocity-Preserving Hermite Interpolator (for smooth chart scrubbing)
 * -------------------------------------------------------------------------- */

function hermitePos(x0: number, v0: number, t1: number, t: number): number {
  const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
  const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
  return a * t * t * t + b * t * t + v0 * t + x0;
}

function hermiteVel(x0: number, v0: number, t1: number, t: number): number {
  const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
  const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
  return 3 * a * t * t + 2 * b * t + v0;
}

export class OlaScalar {
  private from: number;
  private to: number;
  private v0 = 0;
  private startTime: number;
  private duration: number;

  constructor(initial: number, durationMs = 180) {
    this.from = initial;
    this.to = initial;
    this.startTime = typeof performance !== 'undefined' ? performance.now() : 0;
    this.duration = Math.max(16, durationMs);
  }

  get(now = performance.now()): number {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    if (dt >= t1 || this.from === this.to) return this.to;
    if (dt <= 0) return this.from;
    return this.to - hermitePos(this.to - this.from, -this.v0, t1, dt);
  }

  getVelocity(now = performance.now()): number {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    if (dt >= t1 || dt <= 0) return 0;
    return -hermiteVel(this.to - this.from, -this.v0, t1, dt);
  }

  set(nextTarget: number, durationMs?: number, now = performance.now()): void {
    this.from = this.get(now);
    this.v0 = this.getVelocity(now);
    this.to = nextTarget;
    this.startTime = now;
    if (durationMs !== undefined) this.duration = Math.max(16, durationMs);
  }

  snap(value: number, now = performance.now()): void {
    this.from = value;
    this.to = value;
    this.v0 = 0;
    this.startTime = now;
  }

  isSettled(now = performance.now(), epsilon = 0.05): boolean {
    if (now - this.startTime >= this.duration) return true;
    return Math.abs(this.get(now) - this.to) < epsilon && Math.abs(this.getVelocity(now)) < epsilon;
  }
}

/* ----------------------------------------------------------------------------
 * Fritsch-Carlson Monotone Cubic Spline SVG Path Builder
 * Zero overshoot, crisp inflection handling for area & sparkline charts.
 * -------------------------------------------------------------------------- */

export function buildSmoothPath(points: Point2D[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  const n = points.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
  }

  const tangents = new Array<number>(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];

  for (let i = 1; i < n - 1; i++) {
    tangents[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  }

  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const scale = 3 / h;
        tangents[i] = scale * a * m[i];
        tangents[i + 1] = scale * b * m[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const seg = dx[i] / 3;
    const cp1x = p0.x + seg;
    const cp1y = p0.y + tangents[i] * seg;
    const cp2x = p1.x - seg;
    const cp2y = p1.y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }

  return d;
}
