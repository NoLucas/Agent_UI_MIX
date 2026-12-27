import { onUnmounted, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue';

/* ============================================================================
 * Agent UI Mix Pro — Vue 3 Motion Constants, Physics Helpers & Splines
 * ========================================================================== */

export const EASE_SILKY = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const EASE_CHART = 'cubic-bezier(0.32, 0.72, 0.24, 1)';
export const EASE_TEXT = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

export const EASE_SILKY_BEZIER: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_CHART_BEZIER: [number, number, number, number] = [0.32, 0.72, 0.24, 1];

export interface SpringSpec {
  mass: number;
  stiffness: number;
  damping: number;
  durationSec: number;
  bounce: number;
}

/** Converts perceptual (durationSec, bounce) into unit-mass spring constants. */
export function perceptualSpring(durationSec = 0.36, bounce = 0): SpringSpec {
  const safeDuration = Math.max(0.08, durationSec);
  const clampedBounce = Math.max(-0.9, Math.min(0.9, bounce));
  const omega = (2 * Math.PI) / safeDuration;
  const stiffness = omega * omega;
  const damping =
    clampedBounce >= 0
      ? (4 * Math.PI * (1 - clampedBounce)) / safeDuration
      : (4 * Math.PI) / (safeDuration * (1 + clampedBounce));

  return {
    mass: 1,
    stiffness: Number(stiffness.toFixed(2)),
    damping: Number(damping.toFixed(2)),
    durationSec: safeDuration,
    bounce: clampedBounce,
  };
}

export const SPRING_CRISP = perceptualSpring(0.28, 0.04);
export const SPRING_CALM = perceptualSpring(0.46, 0);
export const SPRING_MICRO_POP = perceptualSpring(0.24, 0.16);

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Overlapping stagger with a bounded total delay ceiling. */
export function laggedStagger(
  index: number,
  total: number,
  options?: { lagRatio?: number; itemDuration?: number; maxTotalDelay?: number }
): { delayMs: number; durationMs: number } {
  const lagRatio = options?.lagRatio ?? 0.14;
  const itemDuration = options?.itemDuration ?? 0.28;
  const maxTotalDelay = options?.maxTotalDelay ?? 0.36;
  if (total <= 1) {
    return { delayMs: 0, durationMs: Math.round(itemDuration * 1000) };
  }
  const rawStep = itemDuration * lagRatio;
  const clampedStep = Math.min(rawStep, maxTotalDelay / Math.max(1, total - 1));
  return {
    delayMs: Math.round(index * clampedStep * 1000),
    durationMs: Math.round(itemDuration * 1000),
  };
}

/* ----------------------------------------------------------------------------
 * Exact Frame-Rate-Independent Critically Damped Spring (Daniel Holden)
 * -------------------------------------------------------------------------- */

export interface SpringDamperState {
  x: number;
  v: number;
}

const LN2_4 = 4 * Math.LN2;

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
 * Vue 3 composable for critically damped numeric tracking (zero overshoot, 0 idle CPU).
 */
export function useCriticallyDampedRef(
  target: MaybeRefOrGetter<number>,
  halfLifeSec: MaybeRefOrGetter<number> = 0.06,
  precision = 0.001
): Ref<number> {
  const initial = toValue(target);
  const current = ref(initial);
  let state: SpringDamperState = { x: initial, v: 0 };
  let rafId: number | null = null;

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  watch(
    () => [toValue(target), toValue(halfLifeSec)] as const,
    ([goal, halfLife]) => {
      stop();
      if (typeof window === 'undefined' || prefersReducedMotion()) {
        state = { x: goal, v: 0 };
        current.value = goal;
        return;
      }

      let lastTs = performance.now();
      const tick = (ts: number) => {
        const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        state = stepCriticallyDampedSpring(state, goal, halfLife, dt);

        if (Math.abs(state.x - goal) < precision && Math.abs(state.v) < precision * 10) {
          state = { x: goal, v: 0 };
          current.value = goal;
          rafId = null;
          return;
        }
        current.value = state.x;
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }
  );

  onUnmounted(stop);
  return current;
}

/* ----------------------------------------------------------------------------
 * C1 Velocity-Preserving Hermite Interpolator (Ola-style) for Vue 3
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

export function useOlaRef(
  target: MaybeRefOrGetter<number>,
  durationMs = 180,
  precision = 0.05
): Ref<number> {
  const initial = toValue(target);
  const current = ref(initial);
  let from = initial;
  let to = initial;
  let v0 = 0;
  let startTime = 0;
  let rafId: number | null = null;

  const sample = (now: number) => {
    const dt = (now - startTime) / 1000;
    const t1 = Math.max(16, durationMs) / 1000;
    if (dt >= t1 || from === to) return { x: to, v: 0, done: true };
    if (dt <= 0) return { x: from, v: v0, done: false };
    const x = to - hermitePos(to - from, -v0, t1, dt);
    const v = -hermiteVel(to - from, -v0, t1, dt);
    const done = Math.abs(x - to) < precision && Math.abs(v) < precision;
    return { x, v, done };
  };

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  watch(
    () => toValue(target),
    (nextGoal) => {
      stop();
      if (typeof window === 'undefined' || prefersReducedMotion()) {
        from = nextGoal;
        to = nextGoal;
        v0 = 0;
        current.value = nextGoal;
        return;
      }

      const now = performance.now();
      const snap = sample(now);
      from = snap.x;
      v0 = snap.v;
      to = nextGoal;
      startTime = now;

      const tick = (ts: number) => {
        const res = sample(ts);
        if (res.done) {
          current.value = to;
          from = to;
          v0 = 0;
          rafId = null;
          return;
        }
        current.value = res.x;
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    }
  );

  onUnmounted(stop);
  return current;
}

/* ----------------------------------------------------------------------------
 * Fritsch-Carlson Monotone Cubic Spline SVG Path Generator (Zero Overshoot)
 * -------------------------------------------------------------------------- */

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
