<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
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
function __renderLucide(name: string, cls?: any, size?: number, style?: any) {
  const nodes = __LUCIDE_ICONS[name] || [];
  return h('svg', { viewBox: '0 0 24 24', width: size ?? 16, height: size ?? 16, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: cls, style, 'aria-hidden': 'true' }, nodes.map(([t, a]) => h(t, a)));
}
const Button = defineComponent({ props: ['variant', 'size', 'type', 'disabled', 'title'], emits: ['click', 'pointerdown'], setup(p, { slots, attrs, emit }) {
  return () => {
    const v = p.variant ?? 'secondary', sz = p.size ?? 'sm';
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return h('button', { ...attrs, type: p.type ?? 'button', disabled: p.disabled, title: p.title, onClick: (e: any) => emit('click', e), onPointerdown: (e: any) => emit('pointerdown', e), class: cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, attrs.class) }, slots.default?.());
  };
}});
const AnimatedCount = defineComponent({ props: ['value', 'suffix', 'prefix'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `${p.prefix ?? ''}${typeof p.value === 'number' ? p.value.toLocaleString('en-US') : (p.value ?? '')}${p.suffix ?? ''}`); } });
const AnimatedCost = defineComponent({ props: ['value', 'decimals'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `$${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}`); } });
const BlurSwapLabel = defineComponent({ props: ['text', 'shimmer'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-block transition-opacity duration-150', attrs.class) }, p.text ?? ''); } });
const FoldPanel = defineComponent({ props: ['open', 'calm', 'innerClassName'], setup(p, { slots, attrs }) { return () => h('div', { class: cn('ag-fold-grid', attrs.class), 'data-open': p.open ? 'true' : 'false' }, [h('div', { class: cn('ag-fold-inner', p.innerClassName) }, slots.default?.())]); } });
const CopyMorphButton = defineComponent({ props: ['text', 'label', 'copiedLabel', 'size', 'onCopied'], setup(p, { attrs }) {
  const copied = ref(false);
  return () => h('button', { type: 'button', class: cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', attrs.class), onClick: (e: any) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text ?? ''); p.onCopied?.(); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); } }, copied.value ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy'));
}});
const SpringSwitch = defineComponent({ props: ['checked', 'onCheckedChange'], setup(p, { attrs }) {
  return () => h('button', { type: 'button', role: 'switch', 'aria-checked': p.checked, onClick: () => p.onCheckedChange?.(!p.checked), class: cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', attrs.class) }, [h('span', { class: 'block h-4 w-4 rounded-full bg-white shadow' })]);
}});
const RaySpinner = defineComponent({ props: ['size'], setup(p, { attrs }) {
  return () => h('svg', { width: p.size ?? 14, height: p.size ?? 14, viewBox: '0 0 16 16', fill: 'none', class: cn('ui-ray-spinner shrink-0', attrs.class) }, [0,1,2,3,4,5,6,7].map((i) => h('line', { x1: '8', y1: '2.2', x2: '8', y2: '5.1', transform: `rotate(${i * 45} 8 8)`, style: `animation-delay:${(i - 8) * 100}ms` })));
}});
const SpinnerRing = defineComponent({ setup(_, { attrs }) { return () => h(RaySpinner, { size: 14, class: attrs.class }); } });
const AnimatedCheck = defineComponent({ setup(_, { attrs }) { return () => h('svg', { viewBox: '0 0 14 14', fill: 'none', class: attrs.class ?? 'h-2.5 w-2.5', 'aria-hidden': 'true' }, [h('path', { d: 'M2.8 7.3L5.6 10.2L11.4 3.8', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]); } });
const DrawCheckCircle = defineComponent({ props: ['checked', 'size'], setup(p, { attrs }) {
  return () => h('span', { style: `width:${p.size ?? 16}px;height:${p.size ?? 16}px`, class: cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', attrs.class) }, p.checked !== false ? '✓' : '');
}});
const ShimmerText = defineComponent({ props: ['text', 'active'], setup(p, { slots, attrs }) { return () => h('span', { class: cn(p.active !== false && 'animate-pulse', attrs.class) }, p.text ?? slots.default?.()); } });
const Kbd = defineComponent({ setup(_, { slots, attrs }) { return () => h('kbd', { class: cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', attrs.class) }, slots.default?.()); } });
const Tooltip = defineComponent({ props: ['content', 'side'], setup(p, { slots }) { return () => h('span', { title: typeof p.content === 'string' ? p.content : undefined }, slots.default?.()); } });
const Popover = defineComponent({ props: ['open', 'onOpenChange'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverTrigger = defineComponent({ props: ['asChild'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverContent = defineComponent({ props: ['align'], emits: ['click'], setup(_, { slots, attrs, emit }) { return () => h('div', { class: attrs.class, onClick: (e: any) => emit('click', e) }, slots.default?.()); } });
const FixedSkeleton = defineComponent({ setup(_, { attrs }) { return () => h('div', { style: attrs.style as any, class: cn('animate-pulse rounded bg-[var(--surface-muted)]', attrs.class) }); } });
const ToolBadgeCluster = defineComponent({ props: ['tools', 'size', 'withTooltips'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center gap-1', attrs.class) }, (p.tools || []).map((t: string) => h('span', { class: 'rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]' }, t))); } });
const AgentStatusPill = defineComponent({ props: ['status', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', attrs.class) }, p.label ?? p.status ?? ''); } });
const StatusPill = defineComponent({ props: ['status', 'interactive'], emits: ['click'], setup(p, { attrs, emit }) {
  return () => {
    const s = p.status ?? 'queued';
    const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
    const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
    return p.interactive ? h('button', { type: 'button', onClick: (e: any) => emit('click', e), class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, attrs.class) }, lbl) : h('span', { class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, attrs.class) }, lbl);
  };
}});
const ToolChip = defineComponent({ props: ['tool', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', attrs.class) }, p.label ?? p.tool ?? ''); } });
const BarChart3 = defineComponent({ name: "BarChart3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BarChart3", p.class, p.size, p.style); } });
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
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const plotRef: { current: any } = { current: null };
const lastXRef: { current: any } = { current: layout.value.cols[layout.value.cols.length - 1]?.centerX ?? PAD.left };
const lastYRef: { current: any } = { current: layout.value.cols[layout.value.cols.length - 1]?.totalY ?? BASELINE_Y };
const range = ref<RangeKey>('7d') as Ref<RangeKey>;
const setRange = (__next: any) => { range.value = typeof __next === 'function' ? __next(range.value) : __next; };
const hoverIdx = ref<number | null>(null) as Ref<number | null>;
const setHoverIdx = (__next: any) => { hoverIdx.value = typeof __next === 'function' ? __next(hoverIdx.value) : __next; };
const seriesFocus = ref<SeriesFocus>('all') as Ref<SeriesFocus>;
const setSeriesFocus = (__next: any) => { seriesFocus.value = typeof __next === 'function' ? __next(seriesFocus.value) : __next; };
const showTrend = ref(true) as Ref<any>;
const setShowTrend = (__next: any) => { showTrend.value = typeof __next === 'function' ? __next(showTrend.value) : __next; };
const stats = computed(() => ((() => {
    const totalAuto = points.value.reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = points.value.reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...points.value.map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  })()));
const layout = computed(() => ((() => {
    const n = points.value.length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / stats.value.niceCeiling) * PLOT_H;

    const cols = points.value.map((p, i) => {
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
const smoothX = computed(() => (activeCol.value ? activeCol.value.centerX : lastXRef.current));
const smoothY = computed(() => (targetDotY.value !== null ? targetDotY.value : lastYRef.current));
const __der_35 = computed(() => (RANGE_DATA[range.value]));
const subtitle = computed(() => (__der_35.value as any).subtitle);
const points = computed(() => (__der_35.value as any).points);
const activeCol = computed(() => (hoverIdx.value !== null ? layout.value.cols[hoverIdx.value] ?? null : null));
const targetDotY = computed(() => (activeCol.value
    ? seriesFocus.value === 'approvals'
      ? activeCol.value.appY
      : showTrend.value && seriesFocus.value === 'all'
        ? activeCol.value.totalY
        : activeCol.value.autoY
    : null));
watchEffect(() => { if (activeCol.value && targetDotY.value !== null) {
    lastXRef.current = activeCol.value.centerX;
    lastYRef.current = targetDotY.value;
  } });
const displayTotal = computed(() => (activeCol.value ? activeCol.value.totalVal : stats.value.total));
const displayAuto = computed(() => (activeCol.value ? activeCol.value.autonomous : stats.value.totalAuto));
const displayApprovals = computed(() => (activeCol.value ? activeCol.value.approvals : stats.value.totalApprovals));
const displayAutoPct = computed(() => (activeCol.value ? activeCol.value.autoPct : stats.value.autoPct));
const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * points.value.length);
    setHoverIdx(Math.max(0, Math.min(points.value.length - 1, idx)));
  };
const handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(points.value.length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? points.value.length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHoverIdx(points.value.length - 1);
    } else if (e.key === 'Escape') {
      setHoverIdx(null);
    }
  };
const toggleSeries = (target: 'autonomous' | 'approvals') => {
    setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };
const leftPct = computed(() => ((smoothX.value / W) * 100));
const dotTopPct = computed(() => ((smoothY.value / H) * 100));
const dotColor = computed(() => (seriesFocus.value === 'approvals'
      ? 'var(--chart-amber)'
      : showTrend.value && seriesFocus.value === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)'));
const tooltipSide = computed(() => (leftPct.value > 56 ? 'left' : 'right'));
const clipId = computed(() => (`bar-clip-${uid}`));
const trendFillId = computed(() => (`bar-trend-fill-${uid}`));
const autoGradId = computed(() => (`bar-auto-grad-${uid}`));
const appGradId = computed(() => (`bar-app-grad-${uid}`));
function __vf_0() { return (cn('surface-frame font-mono-num flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vlist_2() {
  return (RANGES || []).map((key: any, __idx: number) => {
              const active = range.value === key;
              return { __br: 0, key, active, __idx };
            });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => {
                    setRange(__r_3.key);
                    setHoverIdx(null);
                  })($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_3.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_5() { return (seriesFocus.value !== 'approvals'); }
function __vh_6($event: any) { return (() => toggleSeries('autonomous'))($event); }
function __vf_7() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus.value === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
function __vf_8() { return (__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)); }
function __vf_9() { return (seriesFocus.value !== 'autonomous'); }
function __vh_10($event: any) { return (() => toggleSeries('approvals'))($event); }
function __vf_11() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus.value === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
function __vf_12() { return (__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)); }
function __vh_13($event: any) { return (() => setShowTrend((prev) => !prev))($event); }
function __vf_14() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              showTrend.value
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )); }
function __vf_15() { return (__agStyle({ backgroundColor: 'var(--chart-slate-line)' }, null)); }
function __vref_16(el: any) { const __r: any = (plotRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_17() { return (0); }
function __vh_18($event: any) { return (() => setHoverIdx(null))($event); }
function __vh_19($event: any) { return (() => setHoverIdx(null))($event); }
function __vf_20() { return (`0 0 ${W} ${H}`); }
function __vlist_21() {
  return (stats.value.yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / stats.value.niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
}
function __vf_22(__r_22: any, __idx_22: any) { return (W - PAD.right); }
function __vf_23(__r_22: any, __idx_22: any) { return (__r_22.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
function __vf_24(__r_22: any, __idx_22: any) { return (PAD.left - 8); }
function __vf_25(__r_22: any, __idx_22: any) { return (__r_22.y + 3.5); }
function __vf_26() { return (`url(#${trendFillId.value})`); }
function __vf_27() { return (__agStyle(null, { opacity: seriesFocus.value === 'all' ? 1 : 0.22 })); }
function __vf_28() { return (`url(#${clipId.value})`); }
function __vlist_29() {
  return (layout.value.cols || []).map((col: any, idx: number) => {
                const isHovered = hoverIdx.value === idx;
                const isDimmed = hoverIdx.value !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, layout.value.cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  seriesFocus.value === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  seriesFocus.value === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return { __br: 0, col, idx, isHovered, isDimmed, delay, duration, autoOpacity, appOpacity };
              });
}
function __vf_30(__r_30: any, idx: any) { return (3); }
function __vf_31(__r_30: any, idx: any) { return (`url(#${autoGradId.value})`); }
function __vf_32(__r_30: any, idx: any) { return (__agStyle(null, {
                        y: __r_30.col.autoY,
                        height: __r_30.col.autoH + 3,
                        opacity: __r_30.autoOpacity,
                      })); }
function __vf_33(__r_30: any, idx: any) { return (3); }
function __vf_34(__r_30: any, idx: any) { return (`url(#${appGradId.value})`); }
function __vf_35(__r_30: any, idx: any) { return (__agStyle(null, {
                        y: __r_30.col.appY,
                        height: __r_30.col.appH + 3,
                        opacity: __r_30.appOpacity,
                      })); }
function __vf_36() { return (__agStyle({ opacity: seriesFocus.value === 'all' ? 1 : 0.25 }, null)); }
function __vf_37() { return (__agStyle(null, { pathLength: 1 })); }
function __vf_38() { return (__agStyle(null, { pathLength: 1 })); }
function __vlist_39() {
  return (layout.value.cols || []).map((col: any, idx: number) => {
              const showLabel =
                range.value !== '14d' || idx % 2 === 0 || idx === layout.value.cols.length - 1;
              const isHovered = hoverIdx.value === idx;
              if (!showLabel && !isHovered) return { __br: -1 };
              return { __br: 1, col, idx, showLabel, isHovered };
            });
}
function __vf_40(__r_40: any, idx: any) { return (H - 6); }
function __vf_41(__r_40: any, idx: any) { return (__r_40.isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'); }
function __vf_42(__r_40: any, idx: any) { return (__r_40.isHovered ? 500 : 400); }
function __vf_43() { return (__agStyle({
                  left: `${leftPct.value}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null)); }
function __vf_44() { return (__agStyle({
                  left: `${leftPct.value}%`,
                  top: `${dotTopPct.value}%`,
                  borderColor: dotColor.value,
                }, null)); }
function __vf_45() { return (__agStyle({
                  left:
                    tooltipSide.value === 'left'
                      ? `calc(${leftPct.value}% - 14px)`
                      : `calc(${leftPct.value}% + 14px)`,
                  top: '12px',
                  transform: tooltipSide.value === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }, null)); }
function __vf_46() { return (__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)); }
function __vf_47() { return (activeCol.value.autonomous.toLocaleString('en-US')); }
function __vf_48() { return (__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)); }
function __vf_49() { return (activeCol.value.approvals.toLocaleString('en-US')); }
function __vf_50() { return (activeCol.value.totalVal.toLocaleString('en-US')); }
function __vf_51() { return (activeCol.value ? activeCol.value.label : `Total runs · ${range.value}`); }
function __vf_52() { return (__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)); }
function __vf_53() { return (__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3 flex flex-wrap items-start justify-between gap-2"><div><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5" :style="__vf_1()"></BarChart3><span class="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Autonomy vs. Approvals
              </span></div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]"><BlurSwapLabel :text="subtitle"></BlurSwapLabel></div></div><div role="tablist" aria-label="Date range" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button type="button" role="tab" :aria-selected="__r_3.active" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.active"><span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span>{{ __r_3.key }}</span></button></template></div></div><div class="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]"><button type="button" :aria-pressed="__vf_5()" @click="__vh_6($event)" :class="__vf_7()"><span class="h-2 w-2 rounded-[2.5px]" :style="__vf_8()"></span><span class="text-[var(--fg-muted)]">Autonomous</span></button><button type="button" :aria-pressed="__vf_9()" @click="__vh_10($event)" :class="__vf_11()"><span class="h-2 w-2 rounded-[2.5px]" :style="__vf_12()"></span><span class="text-[var(--fg-muted)]">Approvals</span></button><button type="button" :aria-pressed="showTrend" @click="__vh_13($event)" :class="__vf_14()"><span class="h-[2px] w-2.5 rounded-full" :style="__vf_15()"></span><span class="text-[var(--fg-muted)]">Total trend</span></button></div><div :ref="__vref_16" :tabIndex="__vf_17()" role="application" aria-label="Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars." @pointermove="handlePointerMove($event)" @pointerdown="handlePointerMove($event)" @pointerleave="__vh_18($event)" @blur="__vh_19($event)" @keydown="handlePlotKeyDown($event)" class="relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><svg :viewBox="__vf_20()" class="block h-auto w-full overflow-visible" role="img" aria-label="Autonomy versus human approvals grouped bar chart"><defs><clipPath :id="clipId"><rect :x="PAD.left" :y="PAD.top" :width="PLOT_W" :height="PLOT_H" /></clipPath><linearGradient :id="trendFillId" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.16" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" /></linearGradient><linearGradient :id="autoGradId" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0.62" /></linearGradient><linearGradient :id="appGradId" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-amber)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-amber)" stopOpacity="0.64" /></linearGradient></defs><template v-for="(__r_22, __idx_22) in __vlist_21()" :key="__idx_22"><g><line :x1="PAD.left" :x2="__vf_22(__r_22, __idx_22)" :y1="__r_22.y" :y2="__r_22.y" :stroke="__vf_23(__r_22, __idx_22)" strokeWidth="1" shapeRendering="crispEdges" vectorEffect="non-scaling-stroke" /><text :x="__vf_24(__r_22, __idx_22)" :y="__vf_25(__r_22, __idx_22)" textAnchor="end" fill="var(--fg-subtle)" fontSize="10.5">{{ __r_22.val }}</text></g></template><template v-if="showTrend"><path :d="layout.trendAreaPath" :fill="__vf_26()" :style="__vf_27()" /></template><g :clipPath="__vf_28()"><template v-for="(__r_30, idx) in __vlist_29()" :key="idx"><g><rect :x="__r_30.col.autoX" :width="layout.barW" :rx="__vf_30(__r_30, idx)" :fill="__vf_31(__r_30, idx)" :style="__vf_32(__r_30, idx)" /><rect :x="__r_30.col.appX" :width="layout.barW" :rx="__vf_33(__r_30, idx)" :fill="__vf_34(__r_30, idx)" :style="__vf_35(__r_30, idx)" /></g></template></g><template v-if="showTrend"><g class="transition-opacity duration-150" :style="__vf_36()"><path :d="layout.trendPath" fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" :style="__vf_37()" /><path :d="layout.trendPath" fill="none" stroke="var(--chart-slate-line)" strokeWidth="1.65" strokeLinecap="round" vectorEffect="non-scaling-stroke" :style="__vf_38()" /></g></template><template v-for="(__r_40, idx) in __vlist_39()" :key="idx"><template v-if="__r_40.__br === 1"><text :x="__r_40.col.centerX" :y="__vf_40(__r_40, idx)" textAnchor="middle" :fill="__vf_41(__r_40, idx)" :fontWeight="__vf_42(__r_40, idx)" fontSize="10.5">{{ __r_40.col.shortLabel }}</text></template></template></svg><template v-if="activeCol"><div aria-hidden="true" class="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40" :style="__vf_43()"></div><div aria-hidden="true" class="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" :style="__vf_44()"></div><div class="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]" :style="__vf_45()"><div class="flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span>{{ activeCol.label }}</span><span class="font-medium text-emerald-700 dark:text-emerald-400">{{ activeCol.autoPct }}% auto
                  </span></div><div class="mt-1.5 space-y-1"><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" :style="__vf_46()"></span>Autonomous
                    </span><span class="font-medium text-[var(--fg-strong)]">{{ __vf_47() }}</span></div><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" :style="__vf_48()"></span>Approvals
                    </span><span class="font-medium text-[var(--fg-strong)]">{{ __vf_49() }}</span></div><div class="mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1"><span class="text-[var(--fg-subtle)]">Total runs</span><span class="font-medium text-[var(--fg-strong)]">{{ __vf_50() }}</span></div></div></div></template></div><div class="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"><div class="surface-inset px-3.5 py-2.5"><div class="text-[11px] text-[var(--fg-subtle)]">{{ __vf_51() }}</div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount :value="displayTotal"></AnimatedCount></span><span class="text-[11px] text-[var(--fg-subtle)]">runs</span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_52()"></span><span>Autonomous</span></div><div class="mt-1 flex items-center gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount :value="displayAuto"></AnimatedCount></span><span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400"><AnimatedCount :value="displayAutoPct" suffix="%"></AnimatedCount></span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_53()"></span><span>Human approvals</span></div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount :value="displayApprovals"></AnimatedCount></span><span class="text-[11px] text-[var(--fg-subtle)]">gates</span></div></div></div></div>
</template>

<style scoped>

:host, .ag-root {
  --canvas: #f8f9fb;
  --stage: #f3f4f7;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: rgba(15, 23, 42, 0.028);
  --surface-muted: rgba(15, 23, 42, 0.052);
  --surface-hover: rgba(15, 23, 42, 0.044);
  --chart-tile: rgba(15, 23, 42, 0.04);
  --fg: rgba(15, 23, 42, 0.89);
  --fg-strong: #0c1220;
  --fg-muted: rgba(15, 23, 42, 0.62);
  --fg-subtle: rgba(15, 23, 42, 0.49);
  --hairline: rgba(15, 23, 42, 0.076);
  --hairline-strong: rgba(15, 23, 42, 0.14);
  --accent-sky: #0190fe;
  --accent-emerald: #1e9e68;
  --accent-amber: #d97706;
  --accent-rose: #e5484d;
  --accent-violet: #6b5bc6;
  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }
.surface-frame {
  background: var(--surface);
  border-radius: 14px;
  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);
}
.surface-inset {
  background: var(--surface-subtle);
  border-radius: 8px;
  box-shadow: inset 0 0 0 0.5px var(--hairline);
}
.font-mono-num {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1;
}
.font-mono-code {
  font-family: ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.ag-fold-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;
}
.ag-fold-grid[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ag-fold-inner { overflow: hidden; min-height: 0; }
@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }
.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }


</style>
