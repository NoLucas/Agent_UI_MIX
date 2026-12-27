import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
function cn(...inputs: any[]): string {
  const out: string[] = [];
  const push = (v: any) => {
    if (!v) return;
    if (typeof v === 'string' || typeof v === 'number') out.push(String(v));
    else if (Array.isArray(v)) v.forEach(push);
    else if (typeof v === 'object') Object.entries(v).forEach(([k, ok]) => { if (ok) out.push(k); });
  };
  inputs.forEach(push);
  return out.join(' ');
}
const EASE_OUT_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_AFFECTUI = EASE_OUT_FAST;
const EASE_AFFECTUI_TEXT = EASE_OUT_FAST;
const EASE_AFFECTUI_SWEEP: [number, number, number, number] = [0.19, 1, 0.22, 1];
const EASE_CHART: [number, number, number, number] = [0.32, 0.72, 0.24, 1];
const EASE_CHART_GLIDE = EASE_CHART;
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];
const EXIT_RATIO = 0.72;
const DECELERATION_NORMAL = 0.998;
const DECELERATION_FAST = 0.992;
function perceptualSpring(duration = 0.32, bounce = 0) { return { type: 'spring' as const, duration, bounce }; }
const SPRING_CRISP = perceptualSpring(0.28, 0.04);
const SPRING_SNAPPY = SPRING_CRISP;
const SPRING_MICRO_POP = perceptualSpring(0.22, 0.12);
const SPRING_SHEET = perceptualSpring(0.36, 0);
const SPRING_ZERO_BOUNCE = SPRING_SHEET;
const SPRING_SOFT = perceptualSpring(0.42, 0.04);
const SPRING_GENTLE = perceptualSpring(0.56, 0);
const TRANSITION_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const TRANSITION_EXIT = { duration: 0.14, ease: EASE_OUT_FAST };
function clamp01(v: number) { return Math.max(0, Math.min(1, v)); }
function interpolateRange(v: number, inMin: number, inMax: number, outMin: number, outMax: number) { const t = clamp01((v - inMin) / ((inMax - inMin) || 1)); return outMin + t * (outMax - outMin); }
function perceptualScale(t: number) { return 0.96 + 0.04 * clamp01(t); }
function prefersReducedMotion() { return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; }
function opticalDuration(px: number) { return Math.min(0.42, Math.max(0.16, 0.14 + Math.sqrt(Math.abs(px)) * 0.012)); }
function projectVelocity(v: number, decel = 0.995) { return (v / 1000) * decel / (1 - decel); }
function rubberBandClamp(v: number, min: number, max: number, dim = 180, coeff = 0.55) {
  if (v >= min && v <= max) return v;
  const over = v < min ? min - v : v - max;
  const safeDim = Math.max(1e-3, dim);
  const damped = (1 - 1 / ((over * coeff) / safeDim + 1)) * safeDim;
  return v < min ? min - damped : max + damped;
}
function laggedStagger(i: number, total: number, opts?: any) {
  const dur = opts?.itemDuration ?? 0.28;
  const step = total <= 1 ? 0 : Math.min(dur * (opts?.lagRatio ?? 0.14), (opts?.maxTotalDelay ?? 0.36) / Math.max(1, total - 1));
  return { delayMs: Math.round(i * step * 1000), durationMs: Math.round(dur * 1000), delay: i * step, duration: dur };
}
function staggerFrom(i: number, origin = 0, step = 0.035) { return Math.abs(i - origin) * step; }
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  const n = points.length;
  const dx: number[] = [], dy: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
  }
  const t: number[] = new Array(n).fill(0);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-6) { t[i] = 0; t[i + 1] = 0; }
    else { const a = t[i] / m[i], b = t[i + 1] / m[i], h = Math.hypot(a, b); if (h > 3) { t[i] = (3 / h) * a * m[i]; t[i + 1] = (3 / h) * b * m[i]; } }
  }
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i], p1 = points[i + 1], seg = dx[i] / 3;
    d += ` C ${(p0.x + seg).toFixed(2)} ${(p0.y + t[i] * seg).toFixed(2)}, ${(p1.x - seg).toFixed(2)} ${(p1.y - t[i + 1] * seg).toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}
const __UNITLESS = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','scale','scaleX','scaleY','pathLength','fillOpacity','strokeOpacity','stopOpacity','columnCount','gridRow','gridColumn']);
function __agStyle(base?: Record<string, any> | null, anim?: Record<string, any> | null): string {
  const merged: Record<string, any> = { ...(base || {}) };
  const tf: string[] = [];
  if (merged.transform) tf.push(String(merged.transform));
  if (anim && typeof anim === 'object') {
    for (const [k, raw] of Object.entries(anim)) {
      const v = Array.isArray(raw) ? raw[raw.length - 1] : raw;
      if (v === undefined || v === null) continue;
      if (k === 'x') tf.push(`translateX(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'y') tf.push(`translateY(${typeof v === 'number' ? v + 'px' : v})`);
      else if (k === 'scale') tf.push(`scale(${v})`);
      else if (k === 'scaleX') tf.push(`scaleX(${v})`);
      else if (k === 'scaleY') tf.push(`scaleY(${v})`);
      else if (k === 'rotate' || k === 'rotateZ') tf.push(`rotate(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateX') tf.push(`rotateX(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'rotateY') tf.push(`rotateY(${typeof v === 'number' ? v + 'deg' : v})`);
      else if (k === 'pathLength') { merged.strokeDasharray = '1 1'; merged.strokeDashoffset = String(1 - Number(v)); }
      else merged[k] = v;
    }
    if (!merged.transition) merged.transition = 'all 260ms cubic-bezier(0.22, 1, 0.36, 1)';
  }
  if (tf.length > 0) merged.transform = tf.join(' ');
  const parts: string[] = [];
  for (const [k, raw] of Object.entries(merged)) {
    if (raw === undefined || raw === null || raw === false) continue;
    if (k === 'cssText') { parts.push(String(raw)); continue; }
    const val = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    const cssKey = k.startsWith('--') ? k : k.replace(/^Webkit/, '-webkit-').replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    const cssVal = typeof val === 'number' && !__UNITLESS.has(k) && !k.startsWith('--') ? `${val}px` : String(val);
    parts.push(`${cssKey}:${cssVal}`);
  }
  return parts.join(';');
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Activity = "Activity";
type TimeRange = '1h' | '6h' | '24h';
interface SparkMetricConfig {
  id: 'rpm' | 'latency' | 'tokens' | 'spend';
  label: string;
  stroke: string;
  kind: 'count' | 'cost';
  suffix?: string;
  formatCompact: (v: number) => string;
  series: Record<TimeRange, number[]>;
}
interface Point {
  x: number;
  y: number;
}
const POINT_COUNT = 20;
const TIMESTAMPS: Record<TimeRange, string[]> = {
  '1h': [
    '11:03', '11:06', '11:09', '11:12', '11:15', '11:18', '11:21', '11:24', '11:27', '11:30',
    '11:33', '11:36', '11:39', '11:42', '11:45', '11:48', '11:51', '11:54', '11:57', '12:00',
  ],
  '6h': [
    '06:18', '06:36', '06:54', '07:12', '07:30', '07:48', '08:06', '08:24', '08:42', '09:00',
    '09:18', '09:36', '09:54', '10:12', '10:30', '10:48', '11:06', '11:24', '11:42', '12:00',
  ],
  '24h': [
    '13:00', '14:15', '15:30', '16:45', '18:00', '19:15', '20:30', '21:45', '23:00', '00:15',
    '01:30', '02:45', '04:00', '05:15', '06:30', '07:45', '09:00', '10:15', '11:00', '12:00',
  ],
};
const METRICS: SparkMetricConfig[] = [
  {
    id: 'rpm',
    label: 'Requests / min',
    stroke: 'var(--chart-blue)',
    kind: 'count',
    formatCompact: (v) => `${Math.round(v).toLocaleString('en-US')}`,
    series: {
      '1h': [940, 985, 1020, 1065, 1110, 1090, 1145, 1210, 1295, 1340, 1280, 1240, 1275, 1315, 1390, 1420, 1365, 1310, 1290, 1324],
      '6h': [680, 720, 760, 810, 890, 940, 1015, 1090, 1160, 1240, 1295, 1330, 1280, 1225, 1260, 1310, 1355, 1380, 1345, 1324],
      '24h': [820, 910, 980, 1040, 990, 860, 740, 620, 510, 440, 410, 430, 495, 610, 780, 960, 1150, 1280, 1340, 1324],
    },
  },
  {
    id: 'latency',
    label: 'P95 Latency',
    stroke: 'var(--chart-violet)',
    kind: 'count',
    suffix: ' ms',
    formatCompact: (v) => `${Math.round(v)}ms`,
    series: {
      '1h': [142, 138, 145, 151, 148, 156, 162, 174, 198, 212, 189, 176, 164, 158, 169, 173, 155, 149, 144, 146],
      '6h': [128, 131, 134, 139, 145, 152, 149, 164, 178, 185, 192, 184, 171, 162, 158, 166, 159, 151, 148, 146],
      '24h': [154, 162, 171, 168, 158, 144, 132, 124, 118, 115, 114, 119, 126, 135, 146, 162, 178, 169, 152, 146],
    },
  },
  {
    id: 'tokens',
    label: 'Token Rate',
    stroke: 'var(--chart-green)',
    kind: 'count',
    suffix: 'k/s',
    formatCompact: (v) => `${v.toFixed(1)}k`,
    series: {
      '1h': [31.2, 32.8, 34.1, 35.6, 37.2, 36.4, 38.9, 41.2, 44.8, 46.5, 43.9, 42.1, 43.4, 45.2, 48.1, 49.4, 46.8, 44.5, 43.2, 44.6],
      '6h': [22.4, 24.1, 25.8, 28.0, 30.6, 32.4, 35.2, 38.1, 40.4, 43.2, 45.1, 46.0, 44.2, 41.8, 43.1, 45.0, 46.4, 47.2, 45.3, 44.6],
      '24h': [28.4, 31.8, 34.5, 36.2, 33.9, 29.1, 24.6, 20.4, 16.8, 14.2, 13.5, 14.4, 16.9, 21.3, 27.8, 34.6, 40.8, 44.9, 46.2, 44.6],
    },
  },
  {
    id: 'spend',
    label: 'Spend / hr',
    stroke: 'var(--chart-amber)',
    kind: 'cost',
    formatCompact: (v) => `$${v.toFixed(2)}`,
    series: {
      '1h': [13.2, 13.8, 14.3, 14.9, 15.6, 15.2, 16.1, 17.3, 18.9, 19.6, 18.4, 17.8, 18.1, 18.9, 20.1, 20.6, 19.5, 18.6, 18.1, 18.74],
      '6h': [9.8, 10.4, 11.2, 12.1, 13.2, 14.1, 15.2, 16.4, 17.5, 18.6, 19.4, 19.8, 19.0, 18.0, 18.5, 19.2, 19.7, 20.0, 19.1, 18.74],
      '24h': [12.1, 13.5, 14.8, 15.4, 14.3, 12.4, 10.6, 8.9, 7.4, 6.2, 5.9, 6.3, 7.5, 9.4, 12.0, 14.9, 17.6, 19.2, 19.6, 18.74],
    },
  },
];
const SVG_W = 240;
const SVG_H = 62;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 6;
const BASELINE_Y = SVG_H - PAD_BOTTOM;
const INNER_H = BASELINE_Y - PAD_TOP;
const GRID_FRACTIONS = [0, 0.5, 1] as const;
function buildPoints(values: number[]): Point[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const paddedMin = min - span * 0.08;
  const paddedSpan = span * 1.16;
  const innerW = SVG_W - PAD_X * 2;

  return values.map((v, idx) => ({
    x: PAD_X + (idx / (values.length - 1)) * innerW,
    y: PAD_TOP + INNER_H - ((v - paddedMin) / paddedSpan) * INNER_H,
  }));
}
function buildAreaPath(linePath: string, pts: Point[]): string {
  if (pts.length === 0) return '';
  const last = pts[pts.length - 1];
  const first = pts[0];
  return `${linePath} L ${last.x.toFixed(2)} ${BASELINE_Y} L ${first.x.toFixed(2)} ${BASELINE_Y} Z`;
}
function samplePointAt(pts: Point[], fractionalIdx: number): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(pts.length - 1, fractionalIdx));
  const lo = Math.floor(clamped);
  const hi = Math.min(pts.length - 1, lo + 1);
  const t = clamped - lo;
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    y: pts[lo].y + (pts[hi].y - pts[lo].y) * t,
  };
}

@Component({
  selector: 'ag-live-metric-spark-cards',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Activity\")\"></span><span class=\"text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]\">Synchronized Telemetry\n            </span><span class=\"rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]\">{{ __ng_2() }}</span></div><div role=\"tablist\" aria-label=\"Telemetry timeframe\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]\">@for (__r_4 of __nglist_3(); track $index; let __i_4 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_4(__r_4, __i_4)\" (click)=\"__ngev_5($event, __r_4, __i_4)\" [attr.class]=\"__ng_6(__r_4, __i_4)\">@if (__ng_7(__r_4, __i_4)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_8(__r_4, __i_4) }}</span></button> }</div></div><div class=\"grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2\" (pointerleave)=\"__ngev_9($event)\">@for (__r_11 of __nglist_10(); track $index; let cellIdx = $index) { <div [attr.class]=\"__ng_11(__r_11, cellIdx)\"><div class=\"flex items-start justify-between gap-2\"><div><div class=\"flex items-center gap-1.5 text-[11.5px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_12(__r_11, cellIdx)\"></span><span>{{ __ng_13(__r_11, cellIdx) }}</span></div><div class=\"mt-1 text-[20px] leading-none font-medium tracking-[-0.025em] text-[var(--fg-strong)]\">@if (__ng_14(__r_11, cellIdx)) { <span class=\"font-mono-num\">{{ __ngnum_15(__r_11, cellIdx) }}</span> } @else { <span class=\"font-mono-num\">{{ __ngnum_16(__r_11, cellIdx) }}</span> }</div></div><div class=\"flex flex-col items-end\"><span [attr.class]=\"__ng_17(__r_11, cellIdx)\">{{ __ng_18(__r_11, cellIdx) }}</span><div class=\"mt-1 text-[10px] text-[var(--fg-subtle)]\">{{ __ng_19(__r_11, cellIdx) }}</div></div></div><div (pointermove)=\"__ngev_20($event, __r_11, cellIdx)\" (pointerdown)=\"__ngev_21($event, __r_11, cellIdx)\" (pointerleave)=\"__ngev_22($event, __r_11, cellIdx)\" class=\"relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none\"><svg [attr.viewBox]=\"__ng_23(__r_11, cellIdx)\" preserveAspectRatio=\"none\" class=\"block h-full w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_24(__r_11, cellIdx)\"><defs><linearGradient [attr.id]=\"__ng_25(__r_11, cellIdx)\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" [attr.stopColor]=\"__ng_26(__r_11, cellIdx)\" stopOpacity=\"0.16\" /><stop offset=\"100%\" [attr.stopColor]=\"__ng_27(__r_11, cellIdx)\" stopOpacity=\"0\" /></linearGradient></defs>@for (__r_29 of __nglist_28(__r_11, cellIdx); track $index; let __i_29 = $index) { <line [attr.x1]=\"__ng_29(__r_11, cellIdx, __r_29, __i_29)\" [attr.x2]=\"__ng_30(__r_11, cellIdx, __r_29, __i_29)\" [attr.y1]=\"__ng_31(__r_11, cellIdx, __r_29, __i_29)\" [attr.y2]=\"__ng_32(__r_11, cellIdx, __r_29, __i_29)\" [attr.stroke]=\"__ng_33(__r_11, cellIdx, __r_29, __i_29)\" strokeWidth=\"1\" shapeRendering=\"crispEdges\" /> }<path [attr.d]=\"__ng_34(__r_11, cellIdx)\" [attr.fill]=\"__ng_35(__r_11, cellIdx)\" [attr.style]=\"__ngst_36(__r_11, cellIdx)\" /><path [attr.d]=\"__ng_37(__r_11, cellIdx)\" fill=\"none\" stroke=\"var(--surface)\" strokeWidth=\"4\" strokeLinecap=\"round\" strokeLinejoin=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_38(__r_11, cellIdx)\" /><path [attr.d]=\"__ng_39(__r_11, cellIdx)\" fill=\"none\" [attr.stroke]=\"__ng_40(__r_11, cellIdx)\" strokeWidth=\"1.75\" strokeLinecap=\"round\" strokeLinejoin=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_41(__r_11, cellIdx)\" /></svg>@if (__ng_42(__r_11, cellIdx)) { <div aria-hidden=\"true\" class=\"pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45\" [attr.style]=\"__ngst_43(__r_11, cellIdx)\"></div> }<div aria-hidden=\"true\" class=\"pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]\" [attr.style]=\"__ngst_44(__r_11, cellIdx)\"></div>@if (__ng_45(__r_11, cellIdx)) { <div class=\"chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]\" [attr.style]=\"__ngst_46(__r_11, cellIdx)\"><div class=\"text-[10px] text-[var(--fg-subtle)]\">{{ __ng_47(__r_11, cellIdx) }}</div><div class=\"mt-1 flex items-center justify-between gap-2.5\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_48(__r_11, cellIdx)\"></span>{{ __ng_49(__r_11, cellIdx) }}</span><span [attr.class]=\"__ng_50(__r_11, cellIdx)\">{{ __ng_51(__r_11, cellIdx) }}</span></div></div> }</div><div class=\"mt-2.5 grid grid-cols-3 gap-1 border-t border-[var(--hairline)] pt-2 text-[10.5px]\"><div class=\"flex items-center justify-between sm:block\"><span class=\"text-[var(--fg-subtle)]\">Low </span><span class=\"font-medium text-[var(--fg-muted)]\">{{ __ng_52(__r_11, cellIdx) }}</span></div><div class=\"flex items-center justify-between sm:block sm:text-center\"><span class=\"text-[var(--fg-subtle)]\">Avg </span><span class=\"font-medium text-[var(--fg-muted)]\">{{ __ng_53(__r_11, cellIdx) }}</span></div><div class=\"flex items-center justify-between sm:block sm:text-right\"><span class=\"text-[var(--fg-subtle)]\">Peak </span><span class=\"font-medium text-[var(--fg)]\">{{ __ng_54(__r_11, cellIdx) }}</span></div></div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class LiveMetricSparkCardsComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly range = signal<TimeRange>('1h');
  readonly setRange = (__next: any) => { if (typeof __next === 'function') this.range.update(__next); else this.range.set(__next); };
  readonly hoverIndex = signal<number | null>(null);
  readonly setHoverIndex = (__next: any) => { if (typeof __next === 'function') this.hoverIndex.update(__next); else this.hoverIndex.set(__next); };
  readonly activeCardId = signal<SparkMetricConfig['id'] | null>(null);
  readonly setActiveCardId = (__next: any) => { if (typeof __next === 'function') this.activeCardId.update(__next); else this.activeCardId.set(__next); };
  readonly computedMetrics = computed(() => ((() => {
    return METRICS.map((metric) => {
      const data = metric.series[this.range()];
      const pts = buildPoints(data);
      const linePath = buildSmoothPath(pts);
      const areaPath = buildAreaPath(linePath, pts);
      const min = Math.min(...data);
      const max = Math.max(...data);
      const avg = data.reduce((s, n) => s + n, 0) / data.length;
      return { metric, data, pts, linePath, areaPath, min, max, avg };
    });
  })()));
  readonly smoothIdx = computed(() => (this.activeIdx()));
  readonly activeIdx = computed(() => (this.hoverIndex() ?? POINT_COUNT - 1));
  readonly activeTimestamp = computed(() => (TIMESTAMPS[this.range()][this.activeIdx()]));
  readonly isScrubbing = computed(() => (this.hoverIndex() !== null));
  readonly handlePointerMove = (
    cardId: SparkMetricConfig['id'],
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const innerPadRatio = PAD_X / SVG_W;
    const rawRatio = (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(
      0,
      Math.min(1, (rawRatio - innerPadRatio) / (1 - innerPadRatio * 2))
    );
    const idx = Math.round(clamped * (POINT_COUNT - 1));
    this.setHoverIndex(idx);
    this.setActiveCardId(cardId);
  };
  readonly clearHover = () => {
    this.setHoverIndex(null);
    this.setActiveCardId(null);
  };
  constructor() {
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (cn('surface-frame font-mono-num flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5"; }
  __ng_2() { return (this.isScrubbing() ? `Scrubbing · ${this.activeTimestamp()}` : `Live · ${this.activeTimestamp()}`); }
  __nglist_3() {
    return ((['1h', '6h', '24h'] as TimeRange[]) || []).map((r: any, __idx: number) => {
              const active = this.range() === r;
              return { __br: 0, r, active, __idx };
            });
  }
  __ng_4(__r_4: any, __i_4: any) { return (__r_4.active); }
  __ngev_5($event: any, __r_4: any, __i_4: any) { return (() => {
                    this.setRange(__r_4.r);
                    this.clearHover();
                  })($event); }
  __ng_6(__r_4: any, __i_4: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    __r_4.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_7(__r_4: any, __i_4: any) { return (__r_4.active); }
  __ng_8(__r_4: any, __i_4: any) { return (__r_4.r); }
  __ngev_9($event: any) { return (this.clearHover)($event); }
  __nglist_10() {
    return (this.computedMetrics() || []).map(({ metric, data, pts, linePath, areaPath, min, max, avg }: any, cellIdx: number) => {
              const value = data[this.activeIdx()];
              const deltaPct = Math.round(((value - avg) / avg) * 100);
              const glidePt = samplePointAt(pts, this.smoothIdx());
              const leftPct = (glidePt.x / SVG_W) * 100;
              const topPct = (glidePt.y / SVG_H) * 100;
              const tooltipSide: 'left' | 'right' = leftPct > 54 ? 'left' : 'right';
              const showPopover = this.isScrubbing() && this.activeCardId() === metric.id;

              const deltaPositiveIsGood = metric.id !== 'latency' && metric.id !== 'spend';
              const deltaTone =
                deltaPct === 0
                  ? 'bg-[var(--chart-tile)] text-[var(--fg-subtle)]'
                  : (deltaPct > 0) === deltaPositiveIsGood
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/14 text-amber-700 dark:text-amber-300';

              const gradId = `spark-fill-${metric.id}-${this.uid}`;

              return { __br: 0, metric, data, pts, linePath, areaPath, min, max, avg, cellIdx, value, deltaPct, glidePt, leftPct, topPct, tooltipSide, showPopover, deltaPositiveIsGood, deltaTone, gradId };
            });
  }
  __ng_11(__r_11: any, cellIdx: any) { return (cn(
                    'relative flex flex-col justify-between bg-[var(--surface)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]',
                    __r_11.cellIdx > 0 && 'border-t border-[var(--hairline)]',
                    __r_11.cellIdx === 1 && 'sm:border-t-0',
                    __r_11.cellIdx % 2 === 1 && 'sm:border-l sm:border-[var(--hairline)]'
                  )); }
  __ngst_12(__r_11: any, cellIdx: any) { return __agStyle({ backgroundColor: __r_11.metric.stroke }, null); }
  __ng_13(__r_11: any, cellIdx: any) { return (__r_11.metric.label); }
  __ng_14(__r_11: any, cellIdx: any) { return (__r_11.metric.kind === 'cost'); }
  __ngnum_15(__r_11: any, cellIdx: any) { const v = __r_11.value; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngnum_16(__r_11: any, cellIdx: any) { const v = __r_11.value; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${__r_11.metric.suffix}`; }
  __ng_17(__r_11: any, cellIdx: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          __r_11.deltaTone
                        )); }
  __ng_18(__r_11: any, cellIdx: any) { return (__r_11.deltaPct > 0 ? `+${__r_11.deltaPct}%` : `${__r_11.deltaPct}%`); }
  __ng_19(__r_11: any, cellIdx: any) { return (this.isScrubbing() ? this.activeTimestamp() : 'vs avg'); }
  __ngev_20($event: any, __r_11: any, cellIdx: any) { return ((e) => this.handlePointerMove(__r_11.metric.id, e))($event); }
  __ngev_21($event: any, __r_11: any, cellIdx: any) { return ((e) => this.handlePointerMove(__r_11.metric.id, e))($event); }
  __ngev_22($event: any, __r_11: any, cellIdx: any) { return (() => this.setActiveCardId(null))($event); }
  __ng_23(__r_11: any, cellIdx: any) { return (`0 0 ${SVG_W} ${SVG_H}`); }
  __ng_24(__r_11: any, cellIdx: any) { return (`${__r_11.metric.label} sparkline`); }
  __ng_25(__r_11: any, cellIdx: any) { return (__r_11.gradId); }
  __ng_26(__r_11: any, cellIdx: any) { return (__r_11.metric.stroke); }
  __ng_27(__r_11: any, cellIdx: any) { return (__r_11.metric.stroke); }
  __nglist_28(__r_11: any, cellIdx: any) {
    return (GRID_FRACTIONS || []).map((fraction: any, __idx: number) => {
                        const y = PAD_TOP + INNER_H * fraction;
                        const isZero = fraction === 1;
                        return { __br: 0, fraction, y, isZero, __idx };
                      });
  }
  __ng_29(__r_11: any, cellIdx: any, __r_29: any, __i_29: any) { return (PAD_X); }
  __ng_30(__r_11: any, cellIdx: any, __r_29: any, __i_29: any) { return (SVG_W - PAD_X); }
  __ng_31(__r_11: any, cellIdx: any, __r_29: any, __i_29: any) { return (__r_29.y); }
  __ng_32(__r_11: any, cellIdx: any, __r_29: any, __i_29: any) { return (__r_29.y); }
  __ng_33(__r_11: any, cellIdx: any, __r_29: any, __i_29: any) { return (__r_29.isZero ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
  __ng_34(__r_11: any, cellIdx: any) { return (__r_11.areaPath); }
  __ng_35(__r_11: any, cellIdx: any) { return (`url(#${__r_11.gradId})`); }
  __ngst_36(__r_11: any, cellIdx: any) { return __agStyle(null, { opacity: 1 }); }
  __ng_37(__r_11: any, cellIdx: any) { return (__r_11.linePath); }
  __ngst_38(__r_11: any, cellIdx: any) { return __agStyle(null, { pathLength: 1 }); }
  __ng_39(__r_11: any, cellIdx: any) { return (__r_11.linePath); }
  __ng_40(__r_11: any, cellIdx: any) { return (__r_11.metric.stroke); }
  __ngst_41(__r_11: any, cellIdx: any) { return __agStyle(null, { pathLength: 1 }); }
  __ng_42(__r_11: any, cellIdx: any) { return (this.isScrubbing()); }
  __ngst_43(__r_11: any, cellIdx: any) { return __agStyle({
                          left: `${__r_11.leftPct}%`,
                          top: `${(PAD_TOP / SVG_H) * 100}%`,
                          bottom: `${(PAD_BOTTOM / SVG_H) * 100}%`,
                        }, null); }
  __ngst_44(__r_11: any, cellIdx: any) { return __agStyle({
                        left: `${__r_11.leftPct}%`,
                        top: `${__r_11.topPct}%`,
                        borderColor: __r_11.metric.stroke,
                        opacity: this.isScrubbing() ? 1 : 0.9,
                      }, null); }
  __ng_45(__r_11: any, cellIdx: any) { return (__r_11.showPopover); }
  __ngst_46(__r_11: any, cellIdx: any) { return __agStyle({
                          left:
                            __r_11.tooltipSide === 'left'
                              ? `calc(${__r_11.leftPct}% - 12px)`
                              : `calc(${__r_11.leftPct}% + 12px)`,
                          top: '2px',
                          transform:
                            __r_11.tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                        }, null); }
  __ng_47(__r_11: any, cellIdx: any) { return (this.activeTimestamp()); }
  __ngst_48(__r_11: any, cellIdx: any) { return __agStyle({ backgroundColor: __r_11.metric.stroke }, null); }
  __ng_49(__r_11: any, cellIdx: any) { return (__r_11.metric.formatCompact(__r_11.value)); }
  __ng_50(__r_11: any, cellIdx: any) { return (cn(
                              'text-[10px] font-medium',
                              __r_11.deltaPct === 0
                                ? 'text-[var(--fg-subtle)]'
                                : (__r_11.deltaPct > 0) === __r_11.deltaPositiveIsGood
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-300'
                            )); }
  __ng_51(__r_11: any, cellIdx: any) { return (__r_11.deltaPct > 0 ? `+${__r_11.deltaPct}%` : `${__r_11.deltaPct}%`); }
  __ng_52(__r_11: any, cellIdx: any) { return (__r_11.metric.formatCompact(__r_11.min)); }
  __ng_53(__r_11: any, cellIdx: any) { return (__r_11.metric.formatCompact(__r_11.avg)); }
  __ng_54(__r_11: any, cellIdx: any) { return (__r_11.metric.formatCompact(__r_11.max)); }
}
