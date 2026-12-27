import { DestroyRef, effect, inject, signal, type Signal } from '@angular/core';

/* ============================================================================
 * Angular 19 Motion Curves, Monotone SVG Spline & Signal Physics Helpers
 * ========================================================================== */

export const EASE_AFFECTUI = [0.22, 1, 0.36, 1] as const;
export const EASE_CHART_GLIDE = [0.32, 0.72, 0.24, 1] as const;
export const EASE_TEXT = [0.2, 0.7, 0.2, 1] as const;

export const EASE_SILKY_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_CHART_CSS = 'cubic-bezier(0.32, 0.72, 0.24, 1)';
export const EASE_TEXT_CSS = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

/**
 * Compiles an Apple WWDC23 perceptual spring (durationSec, bounce) into a
 * compositor-thread CSS `linear(...)` timing function string for Angular templates.
 */
export function generateLinearSpringCss(
  durationSec = 0.42,
  bounce = 0,
  samples = 32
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

export const SPRING_CRISP_CSS = generateLinearSpringCss(0.32, 0.04, 28);
export const SPRING_CALM_CSS = generateLinearSpringCss(0.46, 0, 28);

/** Bounded overlapping stagger (Manim LaggedStart pattern) in milliseconds. */
export function laggedStaggerMs(
  index: number,
  total: number,
  options?: { lagRatio?: number; itemDurationMs?: number; maxTotalDelayMs?: number }
): { delayMs: number; durationMs: number } {
  const lagRatio = options?.lagRatio ?? 0.14;
  const durationMs = options?.itemDurationMs ?? 280;
  const maxTotalDelayMs = options?.maxTotalDelayMs ?? 320;
  if (total <= 1) return { delayMs: 0, durationMs };
  const clampedStep = Math.min(durationMs * lagRatio, maxTotalDelayMs / (total - 1));
  return { delayMs: Math.round(index * clampedStep), durationMs };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Generates a smooth monotone cubic spline SVG path (Fritsch-Carlson) so charts
 * curve gracefully with zero overshoot or jagged polyline corners.
 */
export function buildSmoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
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

/** C1 velocity-preserving cubic Hermite scalar interpolator (Ola pattern). */
export class OlaScalar {
  private from: number;
  private to: number;
  private v0 = 0;
  private startTime: number;
  private duration: number;

  constructor(initial: number, durationMs = 160) {
    this.from = initial;
    this.to = initial;
    this.startTime = performance.now();
    this.duration = Math.max(16, durationMs);
  }

  private hermite(x0: number, v0: number, t1: number, t: number): number {
    const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
    const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
    return a * t * t * t + b * t * t + v0 * t + x0;
  }

  private speed(x0: number, v0: number, t1: number, t: number): number {
    const a = (2 * x0 + v0 * t1) / (t1 * t1 * t1);
    const b = (-3 * x0 - 2 * v0 * t1) / (t1 * t1);
    return 3 * a * t * t + 2 * b * t + v0;
  }

  get(now = performance.now()): number {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    if (dt >= t1 || this.from === this.to) return this.to;
    if (dt <= 0) return this.from;
    return this.to - this.hermite(this.to - this.from, -this.v0, t1, dt);
  }

  set(next: number, durationMs?: number, now = performance.now()): void {
    const dt = (now - this.startTime) / 1000;
    const t1 = this.duration / 1000;
    this.v0 = dt >= t1 || dt <= 0 ? 0 : -this.speed(this.to - this.from, -this.v0, t1, dt);
    this.from = this.get(now);
    this.to = next;
    this.startTime = now;
    if (durationMs !== undefined) this.duration = Math.max(16, durationMs);
  }

  snap(value: number, now = performance.now()): void {
    this.from = value;
    this.to = value;
    this.v0 = 0;
    this.startTime = now;
  }

  isSettled(now = performance.now(), eps = 0.05): boolean {
    return now - this.startTime >= this.duration || Math.abs(this.get(now) - this.to) < eps;
  }
}

/**
 * Angular 19 signal utility that glides a numeric signal via Ola Hermite physics.
 * Automatically idles once settled and cancels RAF on DestroyRef teardown.
 */
export function createOlaSignal(
  source: Signal<number>,
  durationMs = 90,
  precision = 0.05
): Signal<number> {
  const destroyRef = inject(DestroyRef);
  const initial = source();
  const ola = new OlaScalar(initial, durationMs);
  const current = signal(initial);
  let rafId = 0;

  const cancel = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  effect(() => {
    const target = source();
    cancel();
    if (typeof requestAnimationFrame === 'undefined' || prefersReducedMotion()) {
      ola.snap(target);
      current.set(target);
      return;
    }
    ola.set(target, durationMs);
    const tick = (now: number) => {
      const next = ola.get(now);
      current.set(next);
      if (!ola.isSettled(now, precision)) {
        rafId = requestAnimationFrame(tick);
      } else {
        current.set(target);
        rafId = 0;
      }
    };
    rafId = requestAnimationFrame(tick);
  });

  destroyRef.onDestroy(cancel);
  return current.asReadonly();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard?.writeText(text);
    return true;
  } catch {
    return false;
  }
}
