import { createEffect, createSignal, onCleanup, type Accessor } from 'solid-js';

/* ============================================================================
 * Agent UI Mix Pro — SolidJS Motion & Spline Foundation
 * - Monotone cubic spline SVG generator (Fritsch-Carlson, zero overshoot)
 * - Canonical silky cubic-bezier curves & GPU CSS linear() spring compiler
 * - Fine-grained reactive SolidJS interpolators (createOlaSignal, createSpringSignal)
 * ========================================================================== */

export const EASE_SILKY = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_CHART = 'cubic-bezier(0.32, 0.72, 0.24, 1)';
export const EASE_TEXT = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

export const EASE_AFFECTUI: readonly [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_CHART_GLIDE: readonly [number, number, number, number] = [0.32, 0.72, 0.24, 1];

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Generates a smooth monotone cubic spline SVG path (Fritsch-Carlson) so area
 * and trend charts curve gracefully with zero overshoot or jagged polyline corners.
 */
export function buildSmoothPath(points: { x: number; y: number }[]): string {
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

  const tangents: number[] = new Array(n).fill(0);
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
        const t = 3 / h;
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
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

/**
 * Compiles a perceptual (durationSec, bounce) spring into a compositor-thread
 * CSS `linear(...)` timing function string.
 */
export function generateLinearSpringCss(
  durationSec = 0.4,
  bounce = 0,
  samples = 32
): string {
  const safeDuration = Math.max(0.1, durationSec);
  const b = Math.max(-0.85, Math.min(0.65, bounce));
  const omega = (2 * Math.PI) / safeDuration;
  const zeta = b >= 0 ? 1 - b : 1 / (1 + b);
  const pts: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * safeDuration * 1.4;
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
      x = 1 - ((r2 / (r2 - r1)) * Math.exp(r1 * t) - (r1 / (r2 - r1)) * Math.exp(r2 * t));
    }
    if (i === 0) x = 0;
    if (i === samples) x = 1;
    pts.push(Number(x.toFixed(4)).toString());
  }
  return `linear(${pts.join(', ')})`;
}

/** Bounded overlapping stagger delay (ms) for calm list reveals */
export function laggedStaggerMs(
  index: number,
  total: number,
  lagRatio = 0.14,
  itemDurationMs = 280,
  maxTotalDelayMs = 320
): number {
  if (total <= 1) return 0;
  const step = Math.min(itemDurationMs * lagRatio, maxTotalDelayMs / Math.max(1, total - 1));
  return Math.round(index * step);
}

/* ----------------------------------------------------------------------------
 * C¹ Velocity-Preserving Cubic Hermite Scalar (Ola) for SolidJS Signals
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

  constructor(initial: number, durationMs = 220) {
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

  isSettled(now = performance.now(), epsilon = 0.01): boolean {
    if (now - this.startTime >= this.duration) return true;
    return Math.abs(this.get(now) - this.to) < epsilon && Math.abs(this.getVelocity(now)) < epsilon;
  }
}

/**
 * Idiomatic SolidJS velocity-preserving animated signal.
 * Runs 0 RAF frames when settled and honors `prefers-reduced-motion`.
 */
export function createOlaSignal(
  target: Accessor<number>,
  durationMs = 200,
  precision = 0.02
): Accessor<number> {
  const ola = new OlaScalar(target(), durationMs);
  const [value, setValue] = createSignal(target());

  createEffect(() => {
    const nextGoal = target();
    if (prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') {
      ola.snap(nextGoal);
      setValue(nextGoal);
      return;
    }

    ola.set(nextGoal, durationMs);
    let raf = 0;

    const tick = (now: number) => {
      const next = ola.get(now);
      if (ola.isSettled(now, precision)) {
        setValue(nextGoal);
        return;
      }
      setValue(next);
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    onCleanup(() => cancelAnimationFrame(raf));
  });

  return value;
}
