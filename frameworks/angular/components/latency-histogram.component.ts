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
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const BarChart3 = "BarChart3";
type LatencyMetric = 'ttft' | 'turn' | 'tool';
type PercentileKey = 'p50' | 'p95' | 'p99';
interface LatencyBucket {
  minMs: number;
  maxMs: number;
  count: number;
}
interface MetricDataset {
  id: LatencyMetric;
  label: string;
  fullLabel: string;
  targetMs: number;
  buckets: LatencyBucket[];
}
interface PercentileResult {
  ms: number;
  bucketIndex: number;
  plotFraction: number;
}
const METRIC_DATA: Record<LatencyMetric, MetricDataset> = {
  ttft: {
    id: 'ttft',
    label: 'TTFT',
    fullLabel: 'Time to first token',
    targetMs: 320,
    buckets: [
      { minMs: 40, maxMs: 80, count: 410 },
      { minMs: 80, maxMs: 120, count: 1620 },
      { minMs: 120, maxMs: 160, count: 2940 },
      { minMs: 160, maxMs: 200, count: 3180 },
      { minMs: 200, maxMs: 240, count: 2390 },
      { minMs: 240, maxMs: 280, count: 1580 },
      { minMs: 280, maxMs: 320, count: 1020 },
      { minMs: 320, maxMs: 360, count: 640 },
      { minMs: 360, maxMs: 400, count: 410 },
      { minMs: 400, maxMs: 440, count: 270 },
      { minMs: 440, maxMs: 480, count: 175 },
      { minMs: 480, maxMs: 520, count: 112 },
      { minMs: 520, maxMs: 560, count: 74 },
      { minMs: 560, maxMs: 600, count: 52 },
      { minMs: 600, maxMs: 640, count: 36 },
      { minMs: 640, maxMs: 720, count: 28 },
    ],
  },
  turn: {
    id: 'turn',
    label: 'Turn',
    fullLabel: 'End-to-end agent turn',
    targetMs: 2400,
    buckets: [
      { minMs: 200, maxMs: 450, count: 290 },
      { minMs: 450, maxMs: 700, count: 840 },
      { minMs: 700, maxMs: 950, count: 1680 },
      { minMs: 950, maxMs: 1200, count: 2460 },
      { minMs: 1200, maxMs: 1450, count: 2710 },
      { minMs: 1450, maxMs: 1700, count: 2150 },
      { minMs: 1700, maxMs: 1950, count: 1540 },
      { minMs: 1950, maxMs: 2200, count: 1090 },
      { minMs: 2200, maxMs: 2450, count: 760 },
      { minMs: 2450, maxMs: 2700, count: 510 },
      { minMs: 2700, maxMs: 2950, count: 340 },
      { minMs: 2950, maxMs: 3200, count: 220 },
      { minMs: 3200, maxMs: 3450, count: 145 },
      { minMs: 3450, maxMs: 3700, count: 96 },
      { minMs: 3700, maxMs: 3950, count: 64 },
      { minMs: 3950, maxMs: 4400, count: 48 },
    ],
  },
  tool: {
    id: 'tool',
    label: 'Tool',
    fullLabel: 'MCP & tool roundtrip',
    targetMs: 420,
    buckets: [
      { minMs: 20, maxMs: 60, count: 1420 },
      { minMs: 60, maxMs: 100, count: 2890 },
      { minMs: 100, maxMs: 140, count: 2640 },
      { minMs: 140, maxMs: 180, count: 1980 },
      { minMs: 180, maxMs: 220, count: 1490 },
      { minMs: 220, maxMs: 260, count: 1120 },
      { minMs: 260, maxMs: 300, count: 860 },
      { minMs: 300, maxMs: 340, count: 690 },
      { minMs: 340, maxMs: 380, count: 540 },
      { minMs: 380, maxMs: 420, count: 410 },
      { minMs: 420, maxMs: 460, count: 295 },
      { minMs: 460, maxMs: 500, count: 205 },
      { minMs: 500, maxMs: 540, count: 148 },
      { minMs: 540, maxMs: 580, count: 96 },
      { minMs: 580, maxMs: 620, count: 68 },
      { minMs: 620, maxMs: 700, count: 54 },
    ],
  },
};
const METRIC_ORDER: LatencyMetric[] = ['ttft', 'turn', 'tool'];
const W = 540;
const H = 200;
const PAD = { top: 24, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;
function computePercentile(
  buckets: LatencyBucket[],
  total: number,
  q: number
): PercentileResult {
  const target = total * q;
  let cumulative = 0;
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    const next = cumulative + b.count;
    if (next >= target) {
      const within = b.count > 0 ? (target - cumulative) / b.count : 0;
      const ms = Math.round(b.minMs + within * (b.maxMs - b.minMs));
      const plotFraction = (i + within) / buckets.length;
      return { ms, bucketIndex: i, plotFraction };
    }
    cumulative = next;
  }
  const last = buckets[buckets.length - 1];
  return { ms: last.maxMs, bucketIndex: buckets.length - 1, plotFraction: 0.98 };
}
function formatCountTick(n: number): string {
  if (n === 0) return '0';
  if (n >= 1000) {
    const k = n / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return `${n}`;
}

@Component({
  selector: 'ag-latency-histogram',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-start justify-between gap-2\"><div><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BarChart3\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]\">Latency Histogram\n              </span><span class=\"text-[11px] text-[var(--fg-subtle)]\">· {{ __ng_2() }}reqs\n              </span></div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_3() }}· SLA ≤ {{ __ng_4() }}ms\n            </div></div><div role=\"tablist\" aria-label=\"Latency metric\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px]\">@for (__r_6 of __nglist_5(); track $index; let __i_6 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_6(__r_6, __i_6)\" (click)=\"__ngev_7($event, __r_6, __i_6)\" [attr.class]=\"__ng_8(__r_6, __i_6)\">@if (__ng_9(__r_6, __i_6)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_10(__r_6, __i_6) }}</span></button> }</div></div><div class=\"surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden\">@for (__r_12 of __nglist_11(); track $index; let __i_12 = $index) { <button type=\"button\" (mouseenter)=\"__ngev_12($event, __r_12, __i_12)\" (mouseleave)=\"__ngev_13($event, __r_12, __i_12)\" (click)=\"__ngev_14($event, __r_12, __i_12)\" [attr.class]=\"__ng_15(__r_12, __i_12)\"><div class=\"flex items-center justify-between gap-1 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"inline-flex items-center gap-1.5 font-medium text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_16(__r_12, __i_12)\"></span>{{ __ng_17(__r_12, __i_12) }}</span><span class=\"hidden sm:inline\">{{ __ng_18(__r_12, __i_12) }}</span></div><div class=\"mt-1 text-[15px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span class=\"font-mono-num\">{{ __ngnum_19(__r_12, __i_12) }}</span></div></button> }</div><div (pointermove)=\"__ngev_20($event)\" (pointerdown)=\"__ngev_21($event)\" (pointerleave)=\"__ngev_22($event)\" class=\"relative w-full cursor-crosshair touch-none select-none\"><svg [attr.viewBox]=\"__ng_23()\" class=\"block h-auto w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_24()\"><defs><clipPath [attr.id]=\"__ng_25()\"><rect [attr.x]=\"__ng_26()\" [attr.y]=\"__ng_27()\" [attr.width]=\"__ng_28()\" [attr.height]=\"__ng_29()\" /></clipPath><linearGradient [attr.id]=\"__ng_30()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.18\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0\" /></linearGradient></defs>@for (__r_32 of __nglist_31(); track $index; let __i_32 = $index) { <g><line [attr.x1]=\"__ng_32(__r_32, __i_32)\" [attr.x2]=\"__ng_33(__r_32, __i_32)\" [attr.y1]=\"__ng_34(__r_32, __i_32)\" [attr.y2]=\"__ng_35(__r_32, __i_32)\" [attr.stroke]=\"__ng_36(__r_32, __i_32)\" strokeWidth=\"1\" shapeRendering=\"crispEdges\" /><text [attr.x]=\"__ng_37(__r_32, __i_32)\" [attr.y]=\"__ng_38(__r_32, __i_32)\" textAnchor=\"end\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_39(__r_32, __i_32) }}</text></g> }<path [attr.d]=\"__ng_40()\" [attr.fill]=\"__ng_41()\" [attr.style]=\"__ngst_42()\" /><g [attr.clipPath]=\"__ng_43()\">@for (__r_45 of __nglist_44(); track $index; let idx = $index) { <rect [attr.x]=\"__ng_45(__r_45, idx)\" [attr.width]=\"__ng_46(__r_45, idx)\" [attr.rx]=\"__ng_47(__r_45, idx)\" [attr.fill]=\"__ng_48(__r_45, idx)\" [attr.style]=\"__ngst_49(__r_45, idx)\" /> }</g><path [attr.d]=\"__ng_50()\" fill=\"none\" stroke=\"var(--surface)\" strokeWidth=\"4.2\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_51()\" /><path [attr.d]=\"__ng_52()\" fill=\"none\" stroke=\"var(--chart-blue)\" strokeWidth=\"1.75\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_53()\" />@for (__r_55 of __nglist_54(); track $index; let pos = $index) { <text [attr.x]=\"__ng_55(__r_55, pos)\" [attr.y]=\"__ng_56(__r_55, pos)\" [attr.textAnchor]=\"__ng_57(__r_55, pos)\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_58(__r_55, pos) }}</text> }</svg><div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0\">@for (m of (__ng_59() || []); track $index; let __i_59 = $index) { <div class=\"absolute -translate-x-1/2\" [attr.style]=\"__ngst_60(m, __i_59)\"><span class=\"absolute top-0 left-1/2 -translate-x-1/2 text-[9.5px] font-medium tracking-[-0.01em]\" [attr.style]=\"__ngst_61(m, __i_59)\">{{ __ng_62(m, __i_59) }}</span><div [attr.class]=\"__ng_63(m, __i_59)\"></div></div> }</div>@if (__ng_64()) { <div aria-hidden=\"true\" class=\"chart-scrub-smooth pointer-events-none absolute z-10 w-[1px] bg-black/14 dark:bg-white/18\" [attr.style]=\"__ngst_65()\"></div><div aria-hidden=\"true\" class=\"chart-scrub-smooth pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]\" [attr.style]=\"__ngst_66()\"></div>@if (__ng_67()) { <div class=\"chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[178px] px-3 py-2.5 text-[11.5px]\" [attr.style]=\"__ngst_68()\"><div class=\"flex items-center justify-between gap-2\"><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_69() }}–{{ __ng_70() }}ms\n                    </span><span [attr.class]=\"__ng_71()\">{{ __ng_72() }}</span></div><div class=\"mt-1.5 space-y-1\"><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-full\" [attr.style]=\"__ngst_73()\"></span>Requests\n                      </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_74() }}</span></div><div class=\"flex items-center justify-between gap-3 text-[11px]\"><span class=\"text-[var(--fg-subtle)]\">Share · CDF</span><span class=\"text-[var(--fg-muted)]\">{{ __ng_75() }}% · {{ __ng_76() }}%\n                      </span></div></div></div> } }</div><div class=\"mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]\"><div class=\"flex items-center gap-2\"><span class=\"text-[var(--fg-subtle)]\">{{ __ng_77() }}</span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_78() }}–{{ __ng_79() }}ms\n            </span><span [attr.class]=\"__ng_80()\">{{ __ng_81() }}</span></div><div class=\"flex items-center gap-2 text-[11px]\"><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_82() }}reqs\n            </span><span class=\"text-[var(--fg-subtle)]\">({{ __ng_83() }}% · P{{ __ng_84() }})\n            </span></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class LatencyHistogramComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly plotRef: { current: any } = { current: null };
  readonly metric = signal<LatencyMetric>('ttft');
  readonly setMetric = (__next: any) => { if (typeof __next === 'function') this.metric.update(__next); else this.metric.set(__next); };
  readonly hoveredIdx = signal<number | null>(null);
  readonly setHoveredIdx = (__next: any) => { if (typeof __next === 'function') this.hoveredIdx.update(__next); else this.hoveredIdx.set(__next); };
  readonly focusedPercentile = signal<PercentileKey | null>(null);
  readonly setFocusedPercentile = (__next: any) => { if (typeof __next === 'function') this.focusedPercentile.update(__next); else this.focusedPercentile.set(__next); };
  readonly stats = computed(() => ((() => {
    const total = this.dataset().buckets.reduce((acc, b) => acc + b.count, 0);
    const maxCount = Math.max(...this.dataset().buckets.map((b) => b.count), 1);
    const peakIndex = this.dataset().buckets.findIndex((b) => b.count === maxCount);
    const niceCeiling = Math.ceil(maxCount / 1000) * 1000;
    const stepCount = niceCeiling / 1000;
    const yTicks = Array.from({ length: stepCount + 1 }, (_, i) => i * 1000);
    const p50 = computePercentile(this.dataset().buckets, total, 0.5);
    const p95 = computePercentile(this.dataset().buckets, total, 0.95);
    const p99 = computePercentile(this.dataset().buckets, total, 0.99);

    let running = 0;
    const cumulativePcts = this.dataset().buckets.map((b) => {
      running += b.count;
      return Math.min(100, Math.round((running / total) * 1000) / 10);
    });

    return { total, maxCount, peakIndex, niceCeiling, yTicks, p50, p95, p99, cumulativePcts };
  })()));
  readonly geometry = computed(() => ((() => {
    const n = this.dataset().buckets.length;
    const slotW = PLOT_W / n;
    const barGap = 4;
    const barW = Math.max(4, slotW - barGap);

    const bars = this.dataset().buckets.map((b, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const x = centerX - barW / 2;
      const barH = Math.max(3, (b.count / this.stats().niceCeiling) * PLOT_H);
      const y = BASELINE_Y - barH;
      return {
        ...b,
        i,
        x,
        y,
        barW,
        barH,
        centerX,
        sharePct: ((b.count / this.stats().total) * 100).toFixed(1),
        cdfPct: this.stats().cumulativePcts[i],
      };
    });

    const curvePts = bars.map((b) => ({ x: b.centerX, y: b.y }));
    const densityPath = buildSmoothPath(curvePts);
    const densityAreaPath =
      curvePts.length > 0
        ? `${densityPath} L ${curvePts[curvePts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${curvePts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { bars, densityPath, densityAreaPath };
  })()));
  readonly dataset = computed(() => (METRIC_DATA[this.metric()]));
  readonly activeIdx = computed(() => (this.hoveredIdx() !== null
      ? this.hoveredIdx()
      : this.focusedPercentile() !== null
        ? this.stats()[this.focusedPercentile()].bucketIndex
        : null));
  readonly activeBar = computed(() => (this.activeIdx() !== null ? this.geometry().bars[this.activeIdx()] : null));
  readonly inspectedBar = computed(() => (this.activeBar() ?? this.geometry().bars[this.stats().peakIndex]));
  readonly getBucketMeta = (
    idx: number
  ): { label: string; badgeClass: string; colorVar: string } => {
    if (idx <= this.stats().p50.bucketIndex) {
      return {
        label: '≤ P50',
        badgeClass: 'bg-zinc-500/[0.09] text-zinc-700 dark:bg-zinc-400/14 dark:text-zinc-300',
        colorVar: 'var(--chart-slate-line)',
      };
    }
    if (idx <= this.stats().p95.bucketIndex) {
      return {
        label: 'P50–P95',
        badgeClass: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300',
        colorVar: 'var(--chart-blue)',
      };
    }
    if (idx <= this.stats().p99.bucketIndex) {
      return {
        label: 'P95–P99',
        badgeClass: 'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300',
        colorVar: 'var(--chart-amber)',
      };
    }
    return {
      label: '> P99 tail',
      badgeClass: 'bg-rose-500/[0.12] text-rose-700 dark:bg-rose-400/16 dark:text-rose-300',
      colorVar: 'var(--chart-red)',
    };
  };
  readonly inspectedMeta = computed(() => (this.getBucketMeta(this.inspectedBar().i)));
  readonly activeMeta = computed(() => (this.activeBar() ? this.getBucketMeta(this.activeBar().i) : null));
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = this.plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * this.dataset().buckets.length);
    this.setHoveredIdx(Math.max(0, Math.min(this.dataset().buckets.length - 1, idx)));
  };
  readonly percentileChips = computed(() => ([
    {
      key: 'p50',
      label: 'P50',
      sublabel: 'Median',
      value: this.stats().p50.ms,
      colorVar: 'var(--chart-slate-line)',
    },
    {
      key: 'p95',
      label: 'P95',
      sublabel: 'Tail',
      value: this.stats().p95.ms,
      colorVar: 'var(--chart-blue)',
    },
    {
      key: 'p99',
      label: 'P99',
      sublabel: 'Extreme',
      value: this.stats().p99.ms,
      colorVar: 'var(--chart-amber)',
    },
  ]));
  readonly xTickIndices = computed(() => ([0, 5, 10, this.dataset().buckets.length - 1]));
  readonly densityFillId = computed(() => (`latency-density-fill-${this.uid}`));
  readonly barClipId = computed(() => (`latency-bar-clip-${this.uid}`));
  readonly activeLeftPct = computed(() => (this.activeBar() ? (this.activeBar().centerX / W) * 100 : 0));
  readonly activeTopPct = computed(() => (this.activeBar() ? (this.activeBar().y / H) * 100 : 0));
  readonly tooltipSide = computed(() => (this.activeLeftPct() > 56 ? 'left' : 'right'));
  readonly markerX = (plotFraction: number) =>
    ((PAD.left + Math.min(0.97, plotFraction) * PLOT_W) / W) * 100;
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
  __ng_2() { return (this.stats().total.toLocaleString('en-US')); }
  __ng_3() { return (this.dataset().fullLabel); }
  __ng_4() { return (this.dataset().targetMs); }
  __nglist_5() {
    return (METRIC_ORDER || []).map((key: any, __idx: number) => {
              const active = this.metric() === key;
              return { __br: 0, key, active, __idx };
            });
  }
  __ng_6(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ngev_7($event: any, __r_6: any, __i_6: any) { return (() => {
                    this.setMetric(__r_6.key);
                    this.setHoveredIdx(null);
                  })($event); }
  __ng_8(__r_6: any, __i_6: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                    __r_6.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_9(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ng_10(__r_6: any, __i_6: any) { return (METRIC_DATA[__r_6.key].label); }
  __nglist_11() {
    return (this.percentileChips() || []).map((chip: any, __idx: number) => {
            const isFocused = this.focusedPercentile() === chip.key;
            return { __br: 0, chip, isFocused, __idx };
          });
  }
  __ngev_12($event: any, __r_12: any, __i_12: any) { return (() => this.setFocusedPercentile(__r_12.chip.key))($event); }
  __ngev_13($event: any, __r_12: any, __i_12: any) { return (() => this.setFocusedPercentile(null))($event); }
  __ngev_14($event: any, __r_12: any, __i_12: any) { return (() =>
                  this.setFocusedPercentile((prev) => (prev === __r_12.chip.key ? null : __r_12.chip.key)))($event); }
  __ng_15(__r_12: any, __i_12: any) { return (cn(
                  'cursor-pointer px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)]',
                  __r_12.isFocused && 'bg-[var(--surface-hover)]'
                )); }
  __ngst_16(__r_12: any, __i_12: any) { return __agStyle({ backgroundColor: __r_12.chip.colorVar }, null); }
  __ng_17(__r_12: any, __i_12: any) { return (__r_12.chip.label); }
  __ng_18(__r_12: any, __i_12: any) { return (__r_12.chip.sublabel); }
  __ngnum_19(__r_12: any, __i_12: any) { const v = __r_12.chip.value; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" ms"}`; }
  __ngev_20($event: any) { return (this.handlePointerMove)($event); }
  __ngev_21($event: any) { return (this.handlePointerMove)($event); }
  __ngev_22($event: any) { return (() => this.setHoveredIdx(null))($event); }
  __ng_23() { return (`0 0 ${W} ${H}`); }
  __ng_24() { return (`${this.dataset().fullLabel} latency distribution histogram`); }
  __ng_25() { return (this.barClipId()); }
  __ng_26() { return (PAD.left); }
  __ng_27() { return (PAD.top); }
  __ng_28() { return (PLOT_W); }
  __ng_29() { return (PLOT_H); }
  __ng_30() { return (this.densityFillId()); }
  __nglist_31() {
    return (this.stats().yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
  }
  __ng_32(__r_32: any, __i_32: any) { return (PAD.left); }
  __ng_33(__r_32: any, __i_32: any) { return (W - PAD.right); }
  __ng_34(__r_32: any, __i_32: any) { return (__r_32.y); }
  __ng_35(__r_32: any, __i_32: any) { return (__r_32.y); }
  __ng_36(__r_32: any, __i_32: any) { return (__r_32.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
  __ng_37(__r_32: any, __i_32: any) { return (PAD.left - 8); }
  __ng_38(__r_32: any, __i_32: any) { return (__r_32.y + 3.5); }
  __ng_39(__r_32: any, __i_32: any) { return (formatCountTick(__r_32.val)); }
  __ng_40() { return (this.geometry().densityAreaPath); }
  __ng_41() { return (`url(#${this.densityFillId()})`); }
  __ngst_42() { return __agStyle(null, { opacity: 1 }); }
  __ng_43() { return (`url(#${this.barClipId()})`); }
  __nglist_44() {
    return (this.geometry().bars || []).map((bar: any, idx: number) => {
                const isHighlighted = this.activeIdx() === idx;
                const isDimmed = this.activeIdx() !== null && this.activeIdx() !== idx;
                const meta = this.getBucketMeta(idx);
                const baseOpacity =
                  idx <= this.stats().p50.bucketIndex
                    ? 0.24
                    : idx <= this.stats().p95.bucketIndex
                      ? 0.34
                      : idx <= this.stats().p99.bucketIndex
                        ? 0.44
                        : 0.48;
                const { delay, duration } = laggedStagger(idx, this.geometry().bars.length, {
                  lagRatio: 0.08,
                  itemDuration: 0.42,
                  maxTotalDelay: 0.24,
                });

                return { __br: 0, bar, idx, isHighlighted, isDimmed, meta, baseOpacity, delay, duration };
              });
  }
  __ng_45(__r_45: any, idx: any) { return (__r_45.bar.x); }
  __ng_46(__r_45: any, idx: any) { return (__r_45.bar.barW); }
  __ng_47(__r_45: any, idx: any) { return (3); }
  __ng_48(__r_45: any, idx: any) { return (__r_45.meta.colorVar); }
  __ngst_49(__r_45: any, idx: any) { return __agStyle(null, {
                      y: __r_45.bar.y,
                      height: __r_45.bar.barH + 3,
                      opacity: __r_45.isHighlighted ? 0.92 : __r_45.isDimmed ? __r_45.baseOpacity * 0.5 : __r_45.baseOpacity,
                    }); }
  __ng_50() { return (this.geometry().densityPath); }
  __ngst_51() { return __agStyle(null, { pathLength: 1 }); }
  __ng_52() { return (this.geometry().densityPath); }
  __ngst_53() { return __agStyle(null, { pathLength: 1 }); }
  __nglist_54() {
    return (this.xTickIndices() || []).map((idx: any, pos: number) => {
              const b = this.geometry().bars[idx];
              const isLast = pos === this.xTickIndices().length - 1;
              return { __br: 0, idx, pos, b, isLast };
            });
  }
  __ng_55(__r_55: any, pos: any) { return (__r_55.isLast ? W - PAD.right : __r_55.pos === 0 ? PAD.left : __r_55.b.centerX); }
  __ng_56(__r_55: any, pos: any) { return (H - 6); }
  __ng_57(__r_55: any, pos: any) { return (__r_55.pos === 0 ? 'start' : __r_55.isLast ? 'end' : 'middle'); }
  __ng_58(__r_55: any, pos: any) { return (__r_55.isLast ? `${__r_55.b.maxMs}ms` : `${__r_55.b.minMs}ms`); }
  __ng_59() { return ((
              [
                {
                  key: 'p50' as const,
                  label: 'P50',
                  leftPct: this.markerX(this.stats().p50.plotFraction),
                  color: 'var(--fg-subtle)',
                  lineCls: 'border-zinc-400/50 dark:border-zinc-500/55',
                },
                {
                  key: 'p95' as const,
                  label: 'P95',
                  leftPct: this.markerX(this.stats().p95.plotFraction),
                  color: 'var(--chart-blue)',
                  lineCls: 'border-sky-500/45 dark:border-sky-400/50',
                },
                {
                  key: 'p99' as const,
                  label: 'P99',
                  leftPct: this.markerX(this.stats().p99.plotFraction),
                  color: 'var(--chart-amber)',
                  lineCls: 'border-amber-500/55 dark:border-amber-400/55',
                },
              ]
            )); }
  __ngst_60(m: any, __i_59: any) { return __agStyle({
                  top: '2px',
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, {
                  left: `${m.leftPct}%`,
                  opacity:
                    this.focusedPercentile() === null || this.focusedPercentile() === m.key ? 0.95 : 0.24,
                }); }
  __ngst_61(m: any, __i_59: any) { return __agStyle({ color: m.color }, null); }
  __ng_62(m: any, __i_59: any) { return (m.label); }
  __ng_63(m: any, __i_59: any) { return (cn(
                    'absolute top-4 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed',
                    m.lineCls
                  )); }
  __ng_64() { return (this.activeBar() && this.activeMeta()); }
  __ngst_65() { return __agStyle({
                  left: `${this.activeLeftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null); }
  __ngst_66() { return __agStyle({
                  left: `${this.activeLeftPct()}%`,
                  top: `${this.activeTopPct()}%`,
                  borderColor: this.activeMeta().colorVar,
                }, null); }
  __ng_67() { return (this.hoveredIdx() !== null); }
  __ngst_68() { return __agStyle({
                    left:
                      this.tooltipSide() === 'left'
                        ? `calc(${this.activeLeftPct()}% - 14px)`
                        : `calc(${this.activeLeftPct()}% + 14px)`,
                    top: '20px',
                    transform: this.tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                  }, null); }
  __ng_69() { return (this.activeBar().minMs); }
  __ng_70() { return (this.activeBar().maxMs); }
  __ng_71() { return (cn(
                        'rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium',
                        this.activeMeta().badgeClass
                      )); }
  __ng_72() { return (this.activeMeta().label); }
  __ngst_73() { return __agStyle({ backgroundColor: this.activeMeta().colorVar }, null); }
  __ng_74() { return (this.activeBar().count.toLocaleString('en-US')); }
  __ng_75() { return (this.activeBar().sharePct); }
  __ng_76() { return (this.activeBar().cdfPct); }
  __ng_77() { return (this.activeBar() ? 'Bucket' : 'Peak bucket'); }
  __ng_78() { return (this.inspectedBar().minMs); }
  __ng_79() { return (this.inspectedBar().maxMs); }
  __ng_80() { return (cn(
                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                this.inspectedMeta().badgeClass
              )); }
  __ng_81() { return (this.inspectedMeta().label); }
  __ng_82() { return (this.inspectedBar().count.toLocaleString('en-US')); }
  __ng_83() { return (this.inspectedBar().sharePct); }
  __ng_84() { return (Math.round(this.inspectedBar().cdfPct)); }
}
