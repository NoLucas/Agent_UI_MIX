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
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowDownRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "DollarSign": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const AlertCircle = defineComponent({ name: "AlertCircle", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("AlertCircle", p.class, p.size, p.style); } });
const ArrowDownRight = defineComponent({ name: "ArrowDownRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowDownRight", p.class, p.size, p.style); } });
const ArrowUpRight = defineComponent({ name: "ArrowUpRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUpRight", p.class, p.size, p.style); } });
const BarChart3 = defineComponent({ name: "BarChart3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BarChart3", p.class, p.size, p.style); } });
const CheckCircle2 = defineComponent({ name: "CheckCircle2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CheckCircle2", p.class, p.size, p.style); } });
const Clock = defineComponent({ name: "Clock", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Clock", p.class, p.size, p.style); } });
const DollarSign = defineComponent({ name: "DollarSign", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("DollarSign", p.class, p.size, p.style); } });
type PeriodKey = '7d' | '30d';
interface PeriodSnapshot {
  value: number;
  priorLabel: string;
  deltaPct: number;
  /** Ratio (0..1) representing normalized current level for visual comparison bar */
  currentBar: number;
  /** Ratio (0..1) representing normalized prior baseline marker */
  priorBar: number;
}
interface KpiMetric {
  id: 'success' | 'duration' | 'cost' | 'escalations';
  label: string;
  kind: 'percent' | 'seconds' | 'cost' | 'count';
  /** When true, a negative delta is favorable (emerald) and positive is unfavorable (rose) */
  lowerIsBetter: boolean;
  Icon: React.ComponentType<{ className?: string }>;
  periods: Record<PeriodKey, PeriodSnapshot>;
}
const KPI_METRICS: KpiMetric[] = [
  {
    id: 'success',
    label: 'Success Rate',
    kind: 'percent',
    lowerIsBetter: false,
    Icon: CheckCircle2,
    periods: {
      '7d': {
        value: 96.4,
        priorLabel: '93.6%',
        deltaPct: 2.8,
        currentBar: 0.96,
        priorBar: 0.93,
      },
      '30d': {
        value: 94.8,
        priorLabel: '93.4%',
        deltaPct: 1.4,
        currentBar: 0.94,
        priorBar: 0.93,
      },
    },
  },
  {
    id: 'duration',
    label: 'Mean Duration',
    kind: 'seconds',
    lowerIsBetter: true,
    Icon: Clock,
    periods: {
      '7d': {
        value: 18.4,
        priorLabel: '21.4s',
        deltaPct: -14.2,
        currentBar: 0.61,
        priorBar: 0.72,
      },
      '30d': {
        value: 21.9,
        priorLabel: '20.9s',
        deltaPct: 4.8,
        currentBar: 0.73,
        priorBar: 0.69,
      },
    },
  },
  {
    id: 'cost',
    label: 'Cost / Task',
    kind: 'cost',
    lowerIsBetter: true,
    Icon: DollarSign,
    periods: {
      '7d': {
        value: 0.34,
        priorLabel: '$0.41',
        deltaPct: -17.1,
        currentBar: 0.54,
        priorBar: 0.66,
      },
      '30d': {
        value: 0.41,
        priorLabel: '$0.44',
        deltaPct: -6.8,
        currentBar: 0.65,
        priorBar: 0.71,
      },
    },
  },
  {
    id: 'escalations',
    label: 'Escalations',
    kind: 'count',
    lowerIsBetter: true,
    Icon: AlertCircle,
    periods: {
      '7d': {
        value: 12,
        priorLabel: '11',
        deltaPct: 9.1,
        currentBar: 0.48,
        priorBar: 0.44,
      },
      '30d': {
        value: 64,
        priorLabel: '72',
        deltaPct: -11.1,
        currentBar: 0.62,
        priorBar: 0.71,
      },
    },
  },
];
const PERIOD_META: Record<PeriodKey, { label: string; comparison: string; tasks: number }> = {
  '7d': {
    label: '7d',
    comparison: 'vs prior 7 days',
    tasks: 1482,
  },
  '30d': {
    label: '30d',
    comparison: 'vs prior 30 days',
    tasks: 5940,
  },
};
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const period = ref<PeriodKey>('7d') as Ref<PeriodKey>;
const setPeriod = (__next: any) => { period.value = typeof __next === 'function' ? __next(period.value) : __next; };
const hoveredId = ref<KpiMetric['id'] | null>(null) as Ref<KpiMetric['id'] | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const activeMeta = computed(() => (PERIOD_META[period.value]));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vlist_2() {
  return ((['7d', '30d'] as const) || []).map((key: any, __idx: number) => {
              const selected = period.value === key;
              return { __br: 0, key, selected, __idx };
            });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => setPeriod(__r_3.key))($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_3.selected
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_5(__r_3: any, __idx_3: any) { return (PERIOD_META[__r_3.key].label); }
function __vlist_6() {
  return (KPI_METRICS || []).map((metric: any, __idx: number) => {
            const snap = metric.periods[period.value];
            const isPositiveNumber = snap.deltaPct > 0;
            const isFavorable = metric.lowerIsBetter
              ? snap.deltaPct <= 0
              : snap.deltaPct >= 0;
            const isHovered = hoveredId.value === metric.id;
            const MetricIcon = metric.Icon;

            return { __br: 0, metric, snap, isPositiveNumber, isFavorable, isHovered, MetricIcon, __idx };
          });
}
function __vf_7(__r_7: any, __idx_7: any) { return (0); }
function __vh_8($event: any, __r_7: any, __idx_7: any) { return (() => setHoveredId(__r_7.metric.id))($event); }
function __vh_9($event: any, __r_7: any, __idx_7: any) { return (() => setHoveredId((prev) => (prev === __r_7.metric.id ? null : prev)))($event); }
function __vh_10($event: any, __r_7: any, __idx_7: any) { return (() => setHoveredId(__r_7.metric.id))($event); }
function __vh_11($event: any, __r_7: any, __idx_7: any) { return (() => setHoveredId((prev) => (prev === __r_7.metric.id ? null : prev)))($event); }
function __vf_12(__r_7: any, __idx_7: any) { return (cn(
                  'surface-inset group relative flex flex-col justify-between p-3.5 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_7.isHovered && 'bg-[var(--surface-hover)]'
                )); }
function __vf_13(__r_7: any, __idx_7: any) { return (cn(
                      'font-mono-num inline-flex items-center gap-0.5 rounded-full px-1.5 py-[2px] text-[10.5px] font-medium leading-4 transition-colors duration-150',
                      __r_7.isFavorable
                        ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                        : 'bg-rose-500/[0.1] text-rose-600 dark:bg-rose-400/14 dark:text-rose-400'
                    )); }
function __vf_14(__r_7: any, __idx_7: any) { return (__r_7.isPositiveNumber ? '+' : ''); }
function __vf_15(__r_7: any, __idx_7: any) { return (__r_7.snap.deltaPct.toFixed(1)); }
function __vf_16(__r_7: any, __idx_7: any) { return (__r_7.metric.kind === 'cost'); }
function __vf_17(__r_7: any, __idx_7: any) { return (__r_7.metric.kind === 'percent'); }
function __vf_18(__r_7: any, __idx_7: any) { return (__r_7.metric.kind === 'seconds'); }
function __vf_19(__r_7: any, __idx_7: any) { return (cn(
                        'h-full w-full rounded-full transition-colors duration-200',
                        __r_7.isFavorable
                          ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                          : 'bg-rose-500/75 dark:bg-rose-400/75'
                      )); }
function __vf_20(__r_7: any, __idx_7: any) { return (__agStyle({ transformOrigin: 'left center' }, { scaleX: __r_7.snap.currentBar })); }
function __vf_21(__r_7: any, __idx_7: any) { return (`Prior period baseline: ${__r_7.snap.priorLabel}`); }
function __vf_22(__r_7: any, __idx_7: any) { return (__agStyle(null, { left: `${Math.round(__r_7.snap.priorBar * 100)}%` })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5" :style="__vf_1()"></BarChart3><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Period Delta
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· <BlurSwapLabel :text="activeMeta.comparison"></BlurSwapLabel></span></div><div role="tablist" aria-label="Comparison period" class="relative inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button type="button" role="tab" :aria-selected="__r_3.selected" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.selected"><span class="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="font-mono-num">{{ __vf_5(__r_3, __idx_3) }}</span></button></template></div></div><div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2"><template v-for="(__r_7, __idx_7) in __vlist_6()" :key="__idx_7"><div :tabIndex="__vf_7(__r_7, __idx_7)" @mouseenter="__vh_8($event, __r_7, __idx_7)" @mouseleave="__vh_9($event, __r_7, __idx_7)" @focus="__vh_10($event, __r_7, __idx_7)" @blur="__vh_11($event, __r_7, __idx_7)" :class="__vf_12(__r_7, __idx_7)"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5 text-[var(--fg-muted)]"><component :is="__r_7.MetricIcon" class="h-3.5 w-3.5 text-[var(--fg-subtle)]"></component><span class="text-[11.5px] font-medium tracking-[-0.01em]">{{ __r_7.metric.label }}</span></div><span :class="__vf_13(__r_7, __idx_7)"><template v-if="__r_7.isPositiveNumber"><ArrowUpRight class="h-2.5 w-2.5 stroke-[2.2]"></ArrowUpRight></template><template v-else><ArrowDownRight class="h-2.5 w-2.5 stroke-[2.2]"></ArrowDownRight></template>{{ __vf_14(__r_7, __idx_7) }}{{ __vf_15(__r_7, __idx_7) }}%
                  </span></div><div class="mt-2.5 flex items-baseline justify-between gap-2"><div class="text-[22px] font-semibold leading-none tracking-[-0.03em] text-[var(--fg)]"><template v-if="__vf_16(__r_7, __idx_7)"><AnimatedCost :value="__r_7.snap.value"></AnimatedCost></template><template v-else><template v-if="__vf_17(__r_7, __idx_7)"><AnimatedCount :value="__r_7.snap.value" suffix="%"></AnimatedCount></template><template v-else><template v-if="__vf_18(__r_7, __idx_7)"><AnimatedCount :value="__r_7.snap.value" suffix="s"></AnimatedCount></template><template v-else><AnimatedCount :value="__r_7.snap.value"></AnimatedCount></template></template></template></div><span class="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">prior {{ __r_7.snap.priorLabel }}</span></div><div class="relative mt-3 h-[4px] w-full overflow-visible rounded-full bg-[var(--surface-muted)]"><div class="h-full w-full overflow-hidden rounded-full"><div :class="__vf_19(__r_7, __idx_7)" :style="__vf_20(__r_7, __idx_7)"></div></div><span :title="__vf_21(__r_7, __idx_7)" class="pointer-events-none absolute top-[-2px] h-[8px] w-[1.5px] -translate-x-1/2 rounded-full bg-zinc-500/75 dark:bg-zinc-400/75" :style="__vf_22(__r_7, __idx_7)"></span></div></div></template></div><div class="mt-3.5 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--fg-subtle)]"><div class="flex items-center gap-1.5"><span>Sample volume</span><span class="font-mono-num font-medium text-[var(--fg-muted)]"><AnimatedCount :value="activeMeta.tasks"></AnimatedCount>tasks
            </span></div><div class="flex items-center gap-2"><span class="inline-flex items-center gap-1"><span class="h-2 w-[1.5px] rounded-full bg-zinc-500/75 dark:bg-zinc-400/75"></span>Prior baseline
            </span></div></div></div>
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
