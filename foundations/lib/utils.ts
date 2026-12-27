import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Transition } from 'motion/react';
import {
  EASE_AFFECTUI,
  EASE_CHART_GLIDE,
  SPRING_SNAPPY,
  SPRING_ZERO_BOUNCE,
  perceptualSpring,
} from './motionEngine';

export {
  EASE_AFFECTUI,
  EASE_AFFECTUI_TEXT,
  EASE_AFFECTUI_SWEEP,
  EASE_CHART_GLIDE,
  SPRING_ZERO_BOUNCE,
  SPRING_SNAPPY,
  SPRING_MICRO_POP,
  EXIT_RATIO,
  perceptualSpring,
  createCubicBezier,
  easeAffectUI,
  easeOutQuart,
  easeOutExpo,
  easeInOutCubic,
  minimumJerk,
  opticalDuration,
  DECELERATION_NORMAL,
  DECELERATION_FAST,
  projectVelocity,
  rubberBandClamp,
  stepCriticallyDampedSpring,
  generateLinearSpringCss,
  manimSmooth,
  manimThereAndBack,
  laggedStagger,
  staggerFrom,
  clamp01,
  interpolateRange,
  perceptualScale,
  OlaScalar,
  useOlaValue,
  useOlaPoint,
  useCriticallyDampedValue,
  prefersReducedMotion,
} from './motionEngine';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Silky Motion Curve System (aligned with affectUI / Remotion / Manim / Motion):
 * - Standard silky ease: cubic-bezier(0.22, 1, 0.36, 1) (fast start, long smooth settle)
 * - Chart sweep ease:    cubic-bezier(0.32, 0.72, 0.24, 1)
 */
export const EASE_OUT_FAST: [number, number, number, number] = EASE_AFFECTUI;
export const EASE_CHART: [number, number, number, number] = EASE_CHART_GLIDE;
export const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const SPRING_CRISP: Transition = SPRING_SNAPPY;
export const SPRING_SHEET: Transition = SPRING_ZERO_BOUNCE;
export const SPRING_SOFT: Transition = perceptualSpring(0.42, 0.04);
export const SPRING_GENTLE: Transition = perceptualSpring(0.56, 0);

export const TRANSITION_ENTER: Transition = {
  duration: 0.22,
  ease: EASE_OUT_FAST,
};

export const TRANSITION_EXIT: Transition = {
  duration: 0.14,
  ease: EASE_OUT_FAST,
};

/**
 * Generates a smooth monotone cubic spline SVG path (Fritsch-Carlson) so charts
 * curve gracefully with zero overshoot or jagged polyline corners.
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
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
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
