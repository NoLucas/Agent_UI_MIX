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
type RangeKey = '7d' | '14d' | '30d';
type SeriesFocus = 'all' | 'autonomous' | 'approvals';
interface DayPoint {
  id: string;
  label: string;
  shortLabel: string;
  autonomous: number;
  approvals: number;
}
const RANGE_DATA: Record<RangeKey, { subtitle: string; points: DayPoint[] }> = {
  '7d': {
    subtitle: 'Daily runs · May 10 – May 16',
    points: [
      { id: '7-1', label: 'Sun · May 10', shortLabel: 'Sun', autonomous: 142, approvals: 18 },
      { id: '7-2', label: 'Mon · May 11', shortLabel: 'Mon', autonomous: 218, approvals: 34 },
      { id: '7-3', label: 'Tue · May 12', shortLabel: 'Tue', autonomous: 264, approvals: 29 },
      { id: '7-4', label: 'Wed · May 13', shortLabel: 'Wed', autonomous: 238, approvals: 41 },
      { id: '7-5', label: 'Thu · May 14', shortLabel: 'Thu', autonomous: 312, approvals: 27 },
      { id: '7-6', label: 'Fri · May 15', shortLabel: 'Fri', autonomous: 289, approvals: 22 },
      { id: '7-7', label: 'Sat · May 16', shortLabel: 'Sat', autonomous: 196, approvals: 14 },
    ],
  },
  '14d': {
    subtitle: 'Daily runs · May 3 – May 16',
    points: [
      { id: '14-1', label: 'May 3', shortLabel: '3', autonomous: 128, approvals: 24 },
      { id: '14-2', label: 'May 4', shortLabel: '4', autonomous: 184, approvals: 31 },
      { id: '14-3', label: 'May 5', shortLabel: '5', autonomous: 205, approvals: 36 },
      { id: '14-4', label: 'May 6', shortLabel: '6', autonomous: 192, approvals: 28 },
      { id: '14-5', label: 'May 7', shortLabel: '7', autonomous: 246, approvals: 33 },
      { id: '14-6', label: 'May 8', shortLabel: '8', autonomous: 231, approvals: 26 },
      { id: '14-7', label: 'May 9', shortLabel: '9', autonomous: 164, approvals: 19 },
      { id: '14-8', label: 'May 10', shortLabel: '10', autonomous: 142, approvals: 18 },
      { id: '14-9', label: 'May 11', shortLabel: '11', autonomous: 218, approvals: 34 },
      { id: '14-10', label: 'May 12', shortLabel: '12', autonomous: 264, approvals: 29 },
      { id: '14-11', label: 'May 13', shortLabel: '13', autonomous: 238, approvals: 41 },
      { id: '14-12', label: 'May 14', shortLabel: '14', autonomous: 312, approvals: 27 },
      { id: '14-13', label: 'May 15', shortLabel: '15', autonomous: 289, approvals: 22 },
      { id: '14-14', label: 'May 16', shortLabel: '16', autonomous: 196, approvals: 14 },
    ],
  },
  '30d': {
    subtitle: '3-day rollups · Apr 17 – May 16',
    points: [
      { id: '30-1', label: 'Apr 17 – 19', shortLabel: 'A17', autonomous: 410, approvals: 86 },
      { id: '30-2', label: 'Apr 20 – 22', shortLabel: 'A20', autonomous: 468, approvals: 92 },
      { id: '30-3', label: 'Apr 23 – 25', shortLabel: 'A23', autonomous: 512, approvals: 78 },
      { id: '30-4', label: 'Apr 26 – 28', shortLabel: 'A26', autonomous: 486, approvals: 84 },
      { id: '30-5', label: 'Apr 29 – May 1', shortLabel: 'A29', autonomous: 564, approvals: 74 },
      { id: '30-6', label: 'May 2 – 4', shortLabel: 'M2', autonomous: 618, approvals: 81 },
      { id: '30-7', label: 'May 5 – 7', shortLabel: 'M5', autonomous: 643, approvals: 97 },
      { id: '30-8', label: 'May 8 – 10', shortLabel: 'M8', autonomous: 537, approvals: 63 },
      { id: '30-9', label: 'May 11 – 13', shortLabel: 'M11', autonomous: 720, approvals: 104 },
      { id: '30-10', label: 'May 14 – 16', shortLabel: 'M14', autonomous: 797, approvals: 63 },
    ],
  },
};
const RANGES: RangeKey[] = ['7d', '14d', '30d'];
const W = 540;
const H = 202;
const PAD = { top: 16, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;

@Component({
  selector: 'ag-animated-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-start justify-between gap-2\"><div><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BarChart3\")\"></span><span class=\"text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]\">Autonomy vs. Approvals\n              </span></div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_2() }}</span></div></div><div role=\"tablist\" aria-label=\"Date range\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]\">@for (__r_4 of __nglist_3(); track $index; let __i_4 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_4(__r_4, __i_4)\" (click)=\"__ngev_5($event, __r_4, __i_4)\" [attr.class]=\"__ng_6(__r_4, __i_4)\">@if (__ng_7(__r_4, __i_4)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_8(__r_4, __i_4) }}</span></button> }</div></div><div class=\"mb-3 flex flex-wrap items-center gap-1.5 text-[11px]\"><button type=\"button\" [attr.aria-pressed]=\"__ng_9()\" (click)=\"__ngev_10($event)\" [attr.class]=\"__ng_11()\"><span class=\"h-2 w-2 rounded-[2.5px]\" [attr.style]=\"__ngst_12()\"></span><span class=\"text-[var(--fg-muted)]\">Autonomous</span></button><button type=\"button\" [attr.aria-pressed]=\"__ng_13()\" (click)=\"__ngev_14($event)\" [attr.class]=\"__ng_15()\"><span class=\"h-2 w-2 rounded-[2.5px]\" [attr.style]=\"__ngst_16()\"></span><span class=\"text-[var(--fg-muted)]\">Approvals</span></button><button type=\"button\" [attr.aria-pressed]=\"__ng_17()\" (click)=\"__ngev_18($event)\" [attr.class]=\"__ng_19()\"><span class=\"h-[2px] w-2.5 rounded-full\" [attr.style]=\"__ngst_20()\"></span><span class=\"text-[var(--fg-muted)]\">Total trend</span></button></div><div [attr.tabIndex]=\"__ng_21()\" role=\"application\" aria-label=\"Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars.\" (pointermove)=\"__ngev_22($event)\" (pointerdown)=\"__ngev_23($event)\" (pointerleave)=\"__ngev_24($event)\" (blur)=\"__ngev_25($event)\" (keydown)=\"__ngev_26($event)\" class=\"relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><svg [attr.viewBox]=\"__ng_27()\" class=\"block h-auto w-full overflow-visible\" role=\"img\" aria-label=\"Autonomy versus human approvals grouped bar chart\"><defs><clipPath [attr.id]=\"__ng_28()\"><rect [attr.x]=\"__ng_29()\" [attr.y]=\"__ng_30()\" [attr.width]=\"__ng_31()\" [attr.height]=\"__ng_32()\" /></clipPath><linearGradient [attr.id]=\"__ng_33()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.16\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0\" /></linearGradient><linearGradient [attr.id]=\"__ng_34()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.92\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.62\" /></linearGradient><linearGradient [attr.id]=\"__ng_35()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-amber)\" stopOpacity=\"0.92\" /><stop offset=\"100%\" stopColor=\"var(--chart-amber)\" stopOpacity=\"0.64\" /></linearGradient></defs>@for (__r_37 of __nglist_36(); track $index; let __i_37 = $index) { <g><line [attr.x1]=\"__ng_37(__r_37, __i_37)\" [attr.x2]=\"__ng_38(__r_37, __i_37)\" [attr.y1]=\"__ng_39(__r_37, __i_37)\" [attr.y2]=\"__ng_40(__r_37, __i_37)\" [attr.stroke]=\"__ng_41(__r_37, __i_37)\" strokeWidth=\"1\" shapeRendering=\"crispEdges\" vectorEffect=\"non-scaling-stroke\" /><text [attr.x]=\"__ng_42(__r_37, __i_37)\" [attr.y]=\"__ng_43(__r_37, __i_37)\" textAnchor=\"end\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_44(__r_37, __i_37) }}</text></g> }@if (__ng_45()) { <path [attr.d]=\"__ng_46()\" [attr.fill]=\"__ng_47()\" [attr.style]=\"__ngst_48()\" /> }<g [attr.clipPath]=\"__ng_49()\">@for (__r_51 of __nglist_50(); track $index; let idx = $index) { <g><rect [attr.x]=\"__ng_51(__r_51, idx)\" [attr.width]=\"__ng_52(__r_51, idx)\" [attr.rx]=\"__ng_53(__r_51, idx)\" [attr.fill]=\"__ng_54(__r_51, idx)\" [attr.style]=\"__ngst_55(__r_51, idx)\" /><rect [attr.x]=\"__ng_56(__r_51, idx)\" [attr.width]=\"__ng_57(__r_51, idx)\" [attr.rx]=\"__ng_58(__r_51, idx)\" [attr.fill]=\"__ng_59(__r_51, idx)\" [attr.style]=\"__ngst_60(__r_51, idx)\" /></g> }</g>@if (__ng_61()) { <g class=\"transition-opacity duration-150\" [attr.style]=\"__ngst_62()\"><path [attr.d]=\"__ng_63()\" fill=\"none\" stroke=\"var(--surface)\" strokeWidth=\"4\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_64()\" /><path [attr.d]=\"__ng_65()\" fill=\"none\" stroke=\"var(--chart-slate-line)\" strokeWidth=\"1.65\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_66()\" /></g> }@for (__r_68 of __nglist_67(); track $index; let idx = $index) { @if (__r_68.__br === 1) { <text [attr.x]=\"__ng_68(__r_68, idx)\" [attr.y]=\"__ng_69(__r_68, idx)\" textAnchor=\"middle\" [attr.fill]=\"__ng_70(__r_68, idx)\" [attr.fontWeight]=\"__ng_71(__r_68, idx)\" fontSize=\"10.5\">{{ __ng_72(__r_68, idx) }}</text> } }</svg>@if (__ng_73()) { <div aria-hidden=\"true\" class=\"pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40\" [attr.style]=\"__ngst_74()\"></div><div aria-hidden=\"true\" class=\"pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]\" [attr.style]=\"__ngst_75()\"></div><div class=\"chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]\" [attr.style]=\"__ngst_76()\"><div class=\"flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]\"><span>{{ __ng_77() }}</span><span class=\"font-medium text-emerald-700 dark:text-emerald-400\">{{ __ng_78() }}% auto\n                  </span></div><div class=\"mt-1.5 space-y-1\"><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-[2px]\" [attr.style]=\"__ngst_79()\"></span>Autonomous\n                    </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_80() }}</span></div><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-[2px]\" [attr.style]=\"__ngst_81()\"></span>Approvals\n                    </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_82() }}</span></div><div class=\"mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1\"><span class=\"text-[var(--fg-subtle)]\">Total runs</span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_83() }}</span></div></div></div> }</div><div class=\"mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3\"><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_84() }}</div><div class=\"mt-1 flex items-baseline gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span class=\"font-mono-num\">{{ __ngnum_85() }}</span></span><span class=\"text-[11px] text-[var(--fg-subtle)]\">runs</span></div></div><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_86()\"></span><span>Autonomous</span></div><div class=\"mt-1 flex items-center gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span class=\"font-mono-num\">{{ __ngnum_87() }}</span></span><span class=\"rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\"><span class=\"font-mono-num\">{{ __ngnum_88() }}</span></span></div></div><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_89()\"></span><span>Human approvals</span></div><div class=\"mt-1 flex items-baseline gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span class=\"font-mono-num\">{{ __ngnum_90() }}</span></span><span class=\"text-[11px] text-[var(--fg-subtle)]\">gates</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AnimatedBarChartComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly plotRef: { current: any } = { current: null };
  readonly lastXRef: { current: any } = { current: this.layout().cols[this.layout().cols.length - 1]?.centerX ?? PAD.left };
  readonly lastYRef: { current: any } = { current: this.layout().cols[this.layout().cols.length - 1]?.totalY ?? BASELINE_Y };
  readonly range = signal<RangeKey>('7d');
  readonly setRange = (__next: any) => { if (typeof __next === 'function') this.range.update(__next); else this.range.set(__next); };
  readonly hoverIdx = signal<number | null>(null);
  readonly setHoverIdx = (__next: any) => { if (typeof __next === 'function') this.hoverIdx.update(__next); else this.hoverIdx.set(__next); };
  readonly seriesFocus = signal<SeriesFocus>('all');
  readonly setSeriesFocus = (__next: any) => { if (typeof __next === 'function') this.seriesFocus.update(__next); else this.seriesFocus.set(__next); };
  readonly showTrend = signal(true);
  readonly setShowTrend = (__next: any) => { if (typeof __next === 'function') this.showTrend.update(__next); else this.showTrend.set(__next); };
  readonly stats = computed(() => ((() => {
    const totalAuto = this.points().reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = this.points().reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...this.points().map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  })()));
  readonly layout = computed(() => ((() => {
    const n = this.points().length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;

    const cols = this.points().map((p, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const autoY = yOf(p.autonomous);
      const autoH = Math.max(2, BASELINE_Y - autoY);
      const appY = yOf(p.approvals);
      const appH = Math.max(2, BASELINE_Y - appY);
      const totalVal = p.autonomous + p.approvals;
      const totalY = yOf(totalVal);

      return {
        ...p,
        i,
        centerX,
        autoX: centerX - barGap / 2 - barW,
        autoY,
        autoH,
        appX: centerX + barGap / 2,
        appY,
        appH,
        totalVal,
        totalY,
        autoPct: totalVal > 0 ? Math.round((p.autonomous / totalVal) * 1000) / 10 : 0,
      };
    });

    const trendPts = cols.map((c) => ({ x: c.centerX, y: c.totalY }));
    const trendPath = buildSmoothPath(trendPts);
    const trendAreaPath =
      trendPts.length > 0
        ? `${trendPath} L ${trendPts[trendPts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${trendPts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { cols, barW, slotW, trendPath, trendAreaPath };
  })()));
  readonly smoothX = computed(() => (this.activeCol() ? this.activeCol().centerX : this.lastXRef.current));
  readonly smoothY = computed(() => (this.targetDotY() !== null ? this.targetDotY() : this.lastYRef.current));
  readonly __der_29 = computed(() => (RANGE_DATA[this.range()]));
  readonly subtitle = computed(() => (this.__der_29() as any).subtitle);
  readonly points = computed(() => (this.__der_29() as any).points);
  readonly activeCol = computed(() => (this.hoverIdx() !== null ? this.layout().cols[this.hoverIdx()] ?? null : null));
  readonly targetDotY = computed(() => (this.activeCol()
    ? this.seriesFocus() === 'approvals'
      ? this.activeCol().appY
      : this.showTrend() && this.seriesFocus() === 'all'
        ? this.activeCol().totalY
        : this.activeCol().autoY
    : null));
  readonly displayTotal = computed(() => (this.activeCol() ? this.activeCol().totalVal : this.stats().total));
  readonly displayAuto = computed(() => (this.activeCol() ? this.activeCol().autonomous : this.stats().totalAuto));
  readonly displayApprovals = computed(() => (this.activeCol() ? this.activeCol().approvals : this.stats().totalApprovals));
  readonly displayAutoPct = computed(() => (this.activeCol() ? this.activeCol().autoPct : this.stats().autoPct));
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = this.plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * this.points().length);
    this.setHoverIdx(Math.max(0, Math.min(this.points().length - 1, idx)));
  };
  readonly handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.setHoverIdx((prev) => (prev === null ? 0 : Math.min(this.points().length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.setHoverIdx((prev) => (prev === null ? this.points().length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.setHoverIdx(this.points().length - 1);
    } else if (e.key === 'Escape') {
      this.setHoverIdx(null);
    }
  };
  readonly toggleSeries = (target: 'autonomous' | 'approvals') => {
    this.setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };
  readonly leftPct = computed(() => ((this.smoothX() / W) * 100));
  readonly dotTopPct = computed(() => ((this.smoothY() / H) * 100));
  readonly dotColor = computed(() => (this.seriesFocus() === 'approvals'
      ? 'var(--chart-amber)'
      : this.showTrend() && this.seriesFocus() === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)'));
  readonly tooltipSide = computed(() => (this.leftPct() > 56 ? 'left' : 'right'));
  readonly clipId = computed(() => (`bar-clip-${this.uid}`));
  readonly trendFillId = computed(() => (`bar-trend-fill-${this.uid}`));
  readonly autoGradId = computed(() => (`bar-auto-grad-${this.uid}`));
  readonly appGradId = computed(() => (`bar-app-grad-${this.uid}`));
  constructor() {
    effect(() => { if (this.activeCol() && this.targetDotY() !== null) {
    this.lastXRef.current = this.activeCol().centerX;
    this.lastYRef.current = this.targetDotY();
  } });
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
  __ngbs_2() { return this.subtitle(); }
  __nglist_3() {
    return (RANGES || []).map((key: any, __idx: number) => {
              const active = this.range() === key;
              return { __br: 0, key, active, __idx };
            });
  }
  __ng_4(__r_4: any, __i_4: any) { return (__r_4.active); }
  __ngev_5($event: any, __r_4: any, __i_4: any) { return (() => {
                    this.setRange(__r_4.key);
                    this.setHoverIdx(null);
                  })($event); }
  __ng_6(__r_4: any, __i_4: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_4.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_7(__r_4: any, __i_4: any) { return (__r_4.active); }
  __ng_8(__r_4: any, __i_4: any) { return (__r_4.key); }
  __ng_9() { return (this.seriesFocus() !== 'approvals'); }
  __ngev_10($event: any) { return (() => this.toggleSeries('autonomous'))($event); }
  __ng_11() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.seriesFocus() === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
  __ngst_12() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ng_13() { return (this.seriesFocus() !== 'autonomous'); }
  __ngev_14($event: any) { return (() => this.toggleSeries('approvals'))($event); }
  __ng_15() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.seriesFocus() === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
  __ngst_16() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ng_17() { return (this.showTrend()); }
  __ngev_18($event: any) { return (() => this.setShowTrend((prev) => !prev))($event); }
  __ng_19() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.showTrend()
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )); }
  __ngst_20() { return __agStyle({ backgroundColor: 'var(--chart-slate-line)' }, null); }
  __ng_21() { return (0); }
  __ngev_22($event: any) { return (this.handlePointerMove)($event); }
  __ngev_23($event: any) { return (this.handlePointerMove)($event); }
  __ngev_24($event: any) { return (() => this.setHoverIdx(null))($event); }
  __ngev_25($event: any) { return (() => this.setHoverIdx(null))($event); }
  __ngev_26($event: any) { return (this.handlePlotKeyDown)($event); }
  __ng_27() { return (`0 0 ${W} ${H}`); }
  __ng_28() { return (this.clipId()); }
  __ng_29() { return (PAD.left); }
  __ng_30() { return (PAD.top); }
  __ng_31() { return (PLOT_W); }
  __ng_32() { return (PLOT_H); }
  __ng_33() { return (this.trendFillId()); }
  __ng_34() { return (this.autoGradId()); }
  __ng_35() { return (this.appGradId()); }
  __nglist_36() {
    return (this.stats().yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
  }
  __ng_37(__r_37: any, __i_37: any) { return (PAD.left); }
  __ng_38(__r_37: any, __i_37: any) { return (W - PAD.right); }
  __ng_39(__r_37: any, __i_37: any) { return (__r_37.y); }
  __ng_40(__r_37: any, __i_37: any) { return (__r_37.y); }
  __ng_41(__r_37: any, __i_37: any) { return (__r_37.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
  __ng_42(__r_37: any, __i_37: any) { return (PAD.left - 8); }
  __ng_43(__r_37: any, __i_37: any) { return (__r_37.y + 3.5); }
  __ng_44(__r_37: any, __i_37: any) { return (__r_37.val); }
  __ng_45() { return (this.showTrend()); }
  __ng_46() { return (this.layout().trendAreaPath); }
  __ng_47() { return (`url(#${this.trendFillId()})`); }
  __ngst_48() { return __agStyle(null, { opacity: this.seriesFocus() === 'all' ? 1 : 0.22 }); }
  __ng_49() { return (`url(#${this.clipId()})`); }
  __nglist_50() {
    return (this.layout().cols || []).map((col: any, idx: number) => {
                const isHovered = this.hoverIdx() === idx;
                const isDimmed = this.hoverIdx() !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, this.layout().cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  this.seriesFocus() === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  this.seriesFocus() === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return { __br: 0, col, idx, isHovered, isDimmed, delay, duration, autoOpacity, appOpacity };
              });
  }
  __ng_51(__r_51: any, idx: any) { return (__r_51.col.autoX); }
  __ng_52(__r_51: any, idx: any) { return (this.layout().barW); }
  __ng_53(__r_51: any, idx: any) { return (3); }
  __ng_54(__r_51: any, idx: any) { return (`url(#${this.autoGradId()})`); }
  __ngst_55(__r_51: any, idx: any) { return __agStyle(null, {
                        y: __r_51.col.autoY,
                        height: __r_51.col.autoH + 3,
                        opacity: __r_51.autoOpacity,
                      }); }
  __ng_56(__r_51: any, idx: any) { return (__r_51.col.appX); }
  __ng_57(__r_51: any, idx: any) { return (this.layout().barW); }
  __ng_58(__r_51: any, idx: any) { return (3); }
  __ng_59(__r_51: any, idx: any) { return (`url(#${this.appGradId()})`); }
  __ngst_60(__r_51: any, idx: any) { return __agStyle(null, {
                        y: __r_51.col.appY,
                        height: __r_51.col.appH + 3,
                        opacity: __r_51.appOpacity,
                      }); }
  __ng_61() { return (this.showTrend()); }
  __ngst_62() { return __agStyle({ opacity: this.seriesFocus() === 'all' ? 1 : 0.25 }, null); }
  __ng_63() { return (this.layout().trendPath); }
  __ngst_64() { return __agStyle(null, { pathLength: 1 }); }
  __ng_65() { return (this.layout().trendPath); }
  __ngst_66() { return __agStyle(null, { pathLength: 1 }); }
  __nglist_67() {
    return (this.layout().cols || []).map((col: any, idx: number) => {
              const showLabel =
                this.range() !== '14d' || idx % 2 === 0 || idx === this.layout().cols.length - 1;
              const isHovered = this.hoverIdx() === idx;
              if (!showLabel && !isHovered) return { __br: -1 };
              return { __br: 1, col, idx, showLabel, isHovered };
            });
  }
  __ng_68(__r_68: any, idx: any) { return (__r_68.col.centerX); }
  __ng_69(__r_68: any, idx: any) { return (H - 6); }
  __ng_70(__r_68: any, idx: any) { return (__r_68.isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'); }
  __ng_71(__r_68: any, idx: any) { return (__r_68.isHovered ? 500 : 400); }
  __ng_72(__r_68: any, idx: any) { return (__r_68.col.shortLabel); }
  __ng_73() { return (this.activeCol()); }
  __ngst_74() { return __agStyle({
                  left: `${this.leftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null); }
  __ngst_75() { return __agStyle({
                  left: `${this.leftPct()}%`,
                  top: `${this.dotTopPct()}%`,
                  borderColor: this.dotColor(),
                }, null); }
  __ngst_76() { return __agStyle({
                  left:
                    this.tooltipSide() === 'left'
                      ? `calc(${this.leftPct()}% - 14px)`
                      : `calc(${this.leftPct()}% + 14px)`,
                  top: '12px',
                  transform: this.tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }, null); }
  __ng_77() { return (this.activeCol().label); }
  __ng_78() { return (this.activeCol().autoPct); }
  __ngst_79() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ng_80() { return (this.activeCol().autonomous.toLocaleString('en-US')); }
  __ngst_81() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ng_82() { return (this.activeCol().approvals.toLocaleString('en-US')); }
  __ng_83() { return (this.activeCol().totalVal.toLocaleString('en-US')); }
  __ng_84() { return (this.activeCol() ? this.activeCol().label : `Total runs · ${this.range()}`); }
  __ngnum_85() { const v = this.displayTotal(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngst_86() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ngnum_87() { const v = this.displayAuto(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_88() { const v = this.displayAutoPct(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngst_89() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ngnum_90() { const v = this.displayApprovals(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
}
