import { useEffect, useRef, useState } from 'react';
import type { Transition } from 'motion/react';

/* ============================================================================
 * Unified Motion & Perceptual Physics Engine
 * Synthesized from 15 open-source engines + HCI / biomechanical motion science:
 * - franciscop/ola          → C¹ Cubic Hermite velocity-preserving interpolation
 * - Daniel Holden           → Exact frame-rate-independent critically damped spring
 * - Flash & Hogan (1985)    → C² Minimum-Jerk quintic trajectory (10t³ - 15t⁴ + 6t⁵)
 * - Apple Fluid Interfaces  → Gesture velocity projection, iOS 0.55 rubber-banding,
 *                             WWDC23 perceptual (duration, bounce) spring model
 * - jeremyckahn/shifty      → WebKit Newton-Raphson cubic-bezier solver & Penner curves
 * - ManimCommunity/manim    → smooth() sigmoid, thereAndBack(), LaggedStart choreography
 * - juliangarnier/anime v4  → staggerFrom ('first' | 'last' | 'center' | 'edges')
 * - remotion-dev/remotion   → clamped interpolateRange(), perceptualScale()
 * - flohoeller/affectui     → silky [0.22, 1, 0.36, 1] curves & reduced-motion guarantees
 * - Motion / CSS linear()   → Off-thread compositor CSS linear() spring compiler
 * ========================================================================== */

export type EasingFn = (t: number) => number;

/* ----------------------------------------------------------------------------
 * 1. Canonical Curves & Perceptual Springs (affectUI + Apple WWDC23 + Remotion)
 * -------------------------------------------------------------------------- */

export const EASE_AFFECTUI: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_AFFECTUI_TEXT: [number, number, number, number] = [0.2, 0.7, 0.2, 1];
export const EASE_AFFECTUI_SWEEP: [number, number, number, number] = [0.7, 0, 0.25, 1];
export const EASE_CHART_GLIDE: [number, number, number, number] = [0.32, 0.72, 0.24, 1];

/**
 * Apple WWDC23 "Animate with Springs":
 * Converts designer-intuitive perceptual (durationSec, bounce ∈ [-0.95, 0.95])
 * into exact unit-mass (mass = 1) spring constants for motion/react.
 * - bounce = 0:   critically damped (fastest settle with zero overshoot)
 * - bounce > 0:   underdamped (controlled organic overshoot)
 * - bounce < 0:   overdamped (calm, weighted settle)
 */
export function perceptualSpring(durationSec = 0.36, bounce = 0): Transition {
  const safeDuration = Math.max(0.08, durationSec);
  const clampedBounce = Math.max(-0.9, Math.min(0.9, bounce));
  const omega = (2 * Math.PI) / safeDuration;
  const stiffness = omega * omega;
  const damping =
    clampedBounce >= 0
      ? (4 * Math.PI * (1 - clampedBounce)) / safeDuration
      : (4 * Math.PI) / (safeDuration * (1 + clampedBounce));

  return {
    type: 'spring',
    mass: 1,
    stiffness: Number(stiffness.toFixed(2)),
    damping: Number(damping.toFixed(2)),
  };
}

/** Zero-bounce critically damped settle (Remotion smooth / Apple bounce=0) */
export const SPRING_ZERO_BOUNCE: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 36,
  mass: 0.95,
};

/** Snappy tactile response for switches, segmented tabs, and drag release */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 430,
  damping: 35,
  mass: 0.82,
};

/** Strictly for micro status pops (<=20px dots, checkmarks, badges) */
export const SPRING_MICRO_POP: Transition = {
  type: 'spring',
  stiffness: 500,
  damping: 26,
  mass: 0.72,
};

export const EXIT_RATIO = 0.68;

/* ----------------------------------------------------------------------------
 * 2. Shifty / WebKit Cubic-Bezier Solver & Penner Curves
 * -------------------------------------------------------------------------- */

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

export const easeAffectUI = createCubicBezier(0.22, 1, 0.36, 1);
export const easeOutQuart: EasingFn = (t) => 1 - Math.pow(1 - clamp01(t), 4);
export const easeOutExpo: EasingFn = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(t)));
export const easeInOutCubic: EasingFn = (t) => {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
};

/* ----------------------------------------------------------------------------
 * 3. Biomechanics (Flash & Hogan 1985) & Optical Weight Scaling (Material 3)
 * -------------------------------------------------------------------------- */

/**
 * Flash & Hogan (1985) Minimum-Jerk Trajectory:
 * Minimizes ∫(d³x/dt³)² dt → quintic polynomial 10t³ - 15t⁴ + 6t⁵.
 * Zero velocity AND zero acceleration at both endpoints (C² smooth, bell velocity curve).
 */
export const minimumJerk: EasingFn = (t) => {
  const u = clamp01(t);
  return u * u * u * (10 + u * (-15 + 6 * u));
};

/**
 * Optical duration scaler (Material 3 / Kowalski / Freiberg):
 * Maps travel distance (px) and surface area fraction (0..1) into natural
 * perceptual duration in ms, respecting the <340ms responsiveness ceiling.
 */
export function opticalDuration(distancePx: number, areaFraction = 0.15): number {
  const distTerm = Math.min(1, Math.max(0, distancePx) / 480) * 140;
  const areaTerm = Math.min(1, Math.max(0, areaFraction)) * 90;
  return Math.round(Math.min(340, Math.max(110, 120 + distTerm + areaTerm)));
}

/* ----------------------------------------------------------------------------
 * 4. Apple Fluid Interfaces: Gesture Projection & iOS Rubber-Banding
 * -------------------------------------------------------------------------- */

export const DECELERATION_NORMAL = 0.998;
export const DECELERATION_FAST = 0.99;

/**
 * Apple WWDC18 Gesture Projection:
 * Predicts final resting displacement (px) from initial release velocity (px/s)
 * so flicks commit to the user's intended destination effortlessly.
 */
export function projectVelocity(
  velocityPxPerSec: number,
  decelerationRate = DECELERATION_NORMAL
): number {
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Exact iOS UIScrollView Rubber-Banding (Grant Paul / Apple c = 0.55):
 * Applies asymptotic elastic resistance beyond [min, max] bounds instead of hard digital stops.
 */
export function rubberBandClamp(
  value: number,
  min: number,
  max: number,
  dimension: number,
  resistance = 0.55
): number {
  if (value >= min && value <= max) return value;
  const d = Math.max(1, dimension);
  const overscroll = value < min ? min - value : value - max;
  const dampened = (overscroll * d * resistance) / (d + resistance * overscroll);
  return value < min ? min - dampened : max + dampened;
}

/* ----------------------------------------------------------------------------
 * 5. Daniel Holden's Exact Frame-Rate-Independent Critically Damped Spring
 *    Identical trajectory at 30Hz, 60Hz, 120Hz ProMotion, and lag spikes.
 * -------------------------------------------------------------------------- */

export interface SpringDamperState {
  x: number;
  v: number;
}

const LN2_4 = 4 * Math.LN2;

/**
 * Exact analytical closed-form critically damped spring step (zero overshoot).
 * @param state    current { x, v }
 * @param goal     target value
 * @param halfLife time in seconds to close half the remaining gap (e.g. 0.08–0.16s)
 * @param dt       elapsed seconds since previous frame
 */
export function stepCriticallyDampedSpring(
  state: SpringDamperState,
  goal: number,
  halfLife: number,
  dt: number
): SpringDamperState {
  if (halfLife < 1e-4 || dt <= 0) {
    return { x: goal, v: 0 };
  }
  const y = LN2_4 / halfLife;
  const j0 = state.x - goal;
  const j1 = state.v + j0 * y;
  const decay = Math.exp(-y * dt);
  return {
    x: decay * (j0 + j1 * dt) + goal,
    v: decay * (state.v - j1 * y * dt),
  };
}

/**
 * Compiles a spring(durationSec, bounce) ODE into a GPU compositor-thread
 * CSS `linear(...)` timing function string (zero main-thread jank).
 */
export function generateLinearSpringCss(
  durationSec = 0.42,
  bounce = 0.12,
  samples = 36
): string {
  const safeDuration = Math.max(0.1, durationSec);
  const b = Math.max(-0.85, Math.min(0.65, bounce));
  const omega = (2 * Math.PI) / safeDuration;
  const zeta = b >= 0 ? 1 - b : 1 / (1 + b);
  const points: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * safeDuration * 1.45;
    let x: number;
    if (Math.abs(zeta - 1) < 1e-4) {
      x = 1 - Math.exp(-omega * t) * (1 + omega * t);
    } else if (zeta < 1) {
      const wd = omega * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega * t);
      x = 1 - decay * (Math.cos(wd * t) + ((zeta * omega) / wd) * Math.sin(wd * t));
    } else {
      const s = omega * Math.sqrt(zeta * zeta - 1);
      const r1 = -zeta * omega + s;
      const r2 = -zeta * omega - s;
      const c1 = r2 / (r2 - r1);
      const c2 = -r1 / (r2 - r1);
      x = 1 - (c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t));
    }
    if (i === 0) x = 0;
    if (i === samples) x = 1;
    points.push(Number(x.toFixed(4)).toString());
  }
  return `linear(${points.join(', ')})`;
}

/* ----------------------------------------------------------------------------
 * 6. Manim Rate Functions & LaggedStart Choreography
 * -------------------------------------------------------------------------- */

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

/** Manim smooth(t): C∞ normalized sigmoid S-curve with zero-velocity endpoints */
export function manimSmooth(t: number, inflection = 10): number {
  const u = clamp01(t);
  const error = sigmoid(-inflection / 2);
  return clamp01((sigmoid(inflection * (u - 0.5)) - error) / (1 - 2 * error));
}

/** Manim there_and_back(t): smooth rise to 1 at t=0.5, smooth return to 0 at t=1 */
export function manimThereAndBack(t: number, inflection = 10): number {
  const u = clamp01(t);
  const mirrored = u < 0.5 ? 2 * u : 2 * (1 - u);
  return manimSmooth(mirrored, inflection);
}

/** Manim LaggedStart: overlapping stagger with bounded total duration */
export function laggedStagger(
  index: number,
  total: number,
  options?: { lagRatio?: number; itemDuration?: number; maxTotalDelay?: number }
): { delay: number; duration: number } {
  const lagRatio = options?.lagRatio ?? 0.14;
  const itemDuration = options?.itemDuration ?? 0.28;
  const maxTotalDelay = options?.maxTotalDelay ?? 0.36;
  if (total <= 1) return { delay: 0, duration: itemDuration };

  const rawStep = itemDuration * lagRatio;
  const clampedStep = Math.min(rawStep, maxTotalDelay / Math.max(1, total - 1));
  return {
    delay: Number((index * clampedStep).toFixed(4)),
    duration: itemDuration,
  };
}

/* ----------------------------------------------------------------------------
 * 7. Anime.js v4 Directional Stagger
 * -------------------------------------------------------------------------- */

export function staggerFrom(
  index: number,
  total: number,
  options?: {
    from?: 'first' | 'last' | 'center' | 'edges';
    step?: number;
    maxDelay?: number;
  }
): number {
  const from = options?.from ?? 'first';
  const step = options?.step ?? 0.035;
  const maxDelay = options?.maxDelay ?? 0.32;
  if (total <= 1) return 0;

  let distance = index;
  if (from === 'last') {
    distance = total - 1 - index;
  } else if (from === 'center') {
    const center = (total - 1) / 2;
    distance = Math.abs(index - center);
  } else if (from === 'edges') {
    distance = Math.min(index, total - 1 - index);
  }

  const maxDist =
    from === 'center' || from === 'edges' ? Math.max(1, (total - 1) / 2) : Math.max(1, total - 1);
  const clampedStep = Math.min(step, maxDelay / maxDist);
  return Number((distance * clampedStep).toFixed(4));
}

/* ----------------------------------------------------------------------------
 * 8. Remotion Clamped Interpolate & Perceptual Scale
 * -------------------------------------------------------------------------- */

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function interpolateRange(
  value: number,
  input: [number, number],
  output: [number, number],
  options?: { easing?: EasingFn; clamp?: boolean }
): number {
  const [inMin, inMax] = input;
  const [outMin, outMax] = output;
  if (inMax === inMin) return outMin;
  let t = (value - inMin) / (inMax - inMin);
  if (options?.clamp !== false) t = clamp01(t);
  const eased = options?.easing ? options.easing(t) : t;
  return outMin + (outMax - outMin) * eased;
}

/** Remotion / Weber-Fechner perceptual-scale compensation for optically even zoom */
export function perceptualScale(progress: number, from: number, to: number): number {
  const u = clamp01(progress);
  if (from <= 0 || to <= 0) return from + (to - from) * u;
  return from * Math.pow(to / from, u);
}

/* ----------------------------------------------------------------------------
 * 9. Ola (franciscop/ola) — Exact C¹ Velocity-Preserving Hermite Interpolator
 * -------------------------------------------------------------------------- */

function hermitePosition(x0: number, v0: number, t1: number, t: number): number {
  const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
  const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
  const c = v0;
  const d = x0;
  return a * t * t * t + b * t * t + c * t + d;
}

function hermiteSpeed(x0: number, v0: number, t1: number, t: number): number {
  const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
  const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
  const c = v0;
  return 3 * a * t * t + 2 * b * t + c;
}

export class OlaScalar {
  private from: number;
  private to: number;
  private v0: number;
  private startTime: number;
  private duration: number;

  constructor(initial: number, durationMs = 240) {
    this.from = initial;
    this.to = initial;
    this.v0 = 0;
    this.startTime = performance.now();
    this.duration = Math.max(16, durationMs);
  }

  get(now = performance.now()): number {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    if (dt >= t1 || this.from === this.to) return this.to;
    if (dt <= 0) return this.from;
    return this.to - hermitePosition(this.to - this.from, -this.v0, t1, dt);
  }

  getVelocity(now = performance.now()): number {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    if (dt >= t1 || dt <= 0) return 0;
    return -hermiteSpeed(this.to - this.from, -this.v0, t1, dt);
  }

  set(nextTarget: number, durationMs?: number, now = performance.now()): void {
    const currentPos = this.get(now);
    const currentVel = this.getVelocity(now);
    this.from = currentPos;
    this.to = nextTarget;
    this.v0 = currentVel;
    this.startTime = now;
    if (durationMs !== undefined) this.duration = Math.max(16, durationMs);
  }

  snap(value: number, now = performance.now()): void {
    this.from = value;
    this.to = value;
    this.v0 = 0;
    this.startTime = now;
  }

  isSettled(now = performance.now(), epsilon = 0.001): boolean {
    const dt = now - this.startTime;
    if (dt >= this.duration) return true;
    return (
      Math.abs(this.get(now) - this.to) < epsilon &&
      Math.abs(this.getVelocity(now)) < epsilon
    );
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * React hook powered by Ola's C¹ cubic Hermite velocity-preserving interpolator.
 * Automatically idles (0 RAF ticks) once settled and honors prefers-reduced-motion.
 */
export function useOlaValue(target: number, durationMs = 220, precision = 0.002): number {
  const olaRef = useRef<OlaScalar | null>(null);
  if (!olaRef.current) {
    olaRef.current = new OlaScalar(target, durationMs);
  }

  const [value, setValue] = useState(target);

  useEffect(() => {
    const ola = olaRef.current!;
    if (prefersReducedMotion()) {
      ola.snap(target);
      setValue(target);
      return;
    }

    ola.set(target, durationMs);
    let raf = 0;

    const tick = (now: number) => {
      const next = ola.get(now);
      setValue(next);
      if (!ola.isSettled(now, precision)) {
        raf = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs, precision]);

  return value;
}

/**
 * 2D velocity-preserving point hook (ideal for live cursors, scrub handles, magnetic docks).
 */
export function useOlaPoint(
  x: number,
  y: number,
  durationMs = 200
): { x: number; y: number } {
  const olaX = useRef<OlaScalar | null>(null);
  const olaY = useRef<OlaScalar | null>(null);
  if (!olaX.current) olaX.current = new OlaScalar(x, durationMs);
  if (!olaY.current) olaY.current = new OlaScalar(y, durationMs);

  const [pt, setPt] = useState({ x, y });

  useEffect(() => {
    const ox = olaX.current!;
    const oy = olaY.current!;
    if (prefersReducedMotion()) {
      ox.snap(x);
      oy.snap(y);
      setPt({ x, y });
      return;
    }

    const now = performance.now();
    ox.set(x, durationMs, now);
    oy.set(y, durationMs, now);
    let raf = 0;

    const tick = (ts: number) => {
      const nx = ox.get(ts);
      const ny = oy.get(ts);
      setPt({ x: nx, y: ny });
      if (!ox.isSettled(ts, 0.05) || !oy.isSettled(ts, 0.05)) {
        raf = requestAnimationFrame(tick);
      } else {
        setPt({ x, y });
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [x, y, durationMs]);

  return pt;
}

/**
 * React hook powered by Daniel Holden's exact frame-rate-independent critically damped spring.
 * Zero overshoot, identical physical curve across 60Hz / 120Hz / 240Hz displays, 0 idle CPU.
 */
export function useCriticallyDampedValue(
  target: number,
  halfLifeSec = 0.085,
  precision = 0.002
): number {
  const stateRef = useRef<SpringDamperState>({ x: target, v: 0 });
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (prefersReducedMotion()) {
      stateRef.current = { x: target, v: 0 };
      setValue(target);
      return;
    }

    let raf = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const next = stepCriticallyDampedSpring(stateRef.current, target, halfLifeSec, dt);
      stateRef.current = next;

      if (Math.abs(next.x - target) < precision && Math.abs(next.v) < precision * 10) {
        stateRef.current = { x: target, v: 0 };
        setValue(target);
        return;
      }

      setValue(next.x);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, halfLifeSec, precision]);

  return value;
}
