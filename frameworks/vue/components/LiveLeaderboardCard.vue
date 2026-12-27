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
  "Trophy": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Trophy = defineComponent({ name: "Trophy", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Trophy", p.class, p.size, p.style); } });
type MetricKey = 'success' | 'speed' | 'cost';
interface AgentModelRow {
  id: string;
  name: string;
  provider: string;
  dot: string;
  successPct: number;
  speedTokSec: number;
  latencySec: number;
  costPerRun: number;
}
const MODELS: AgentModelRow[] = [
  {
    id: 'opus-5-5',
    name: 'Opus 5.5',
    provider: 'Anthropic',
    dot: 'bg-amber-500',
    successPct: 97.4,
    speedTokSec: 68,
    latencySec: 2.4,
    costPerRun: 0.44,
  },
  {
    id: 'gpt-6-sui',
    name: 'GPT-6 Sui',
    provider: 'OpenAI',
    dot: 'bg-emerald-500',
    successPct: 96.2,
    speedTokSec: 94,
    latencySec: 1.6,
    costPerRun: 0.16,
  },
  {
    id: 'sonnet-5-5',
    name: 'Sonnet 5.5',
    provider: 'Anthropic',
    dot: 'bg-sky-500',
    successPct: 95.8,
    speedTokSec: 118,
    latencySec: 1.3,
    costPerRun: 0.12,
  },
  {
    id: 'gemini-3-8-pro',
    name: 'Gemini 3.8 Pro',
    provider: 'Google',
    dot: 'bg-violet-500',
    successPct: 94.6,
    speedTokSec: 164,
    latencySec: 0.8,
    costPerRun: 0.21,
  },
];
const METRIC_TABS: { id: MetricKey; label: string; hint: string }[] = [
  { id: 'success', label: 'Success %', hint: 'Verified pass rate across 570 evals' },
  { id: 'speed', label: 'Speed', hint: 'Median output throughput (tok/s)' },
  { id: 'cost', label: 'Cost', hint: 'Lowest average cost per completed run' },
];
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const metric = ref<MetricKey>('success') as Ref<MetricKey>;
const setMetric = (__next: any) => { metric.value = typeof __next === 'function' ? __next(metric.value) : __next; };
const hoveredId = ref<string | null>(null) as Ref<string | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const ranked = computed(() => ((() => {
    const copy = [...MODELS];
    if (metric.value === 'success') {
      copy.sort((a, b) => b.successPct - a.successPct);
    } else if (metric.value === 'speed') {
      copy.sort((a, b) => b.speedTokSec - a.speedTokSec);
    } else {
      copy.sort((a, b) => a.costPerRun - b.costPerRun);
    }
    return copy;
  })()));
const activeTabMeta = computed(() => (METRIC_TABS.find((t) => t.id === metric.value) ?? METRIC_TABS[0]));
const getRelativeScoreRatio = (model: AgentModelRow): number => {
    if (metric.value === 'success') {
      return Math.min(1, Math.max(0.2, (model.successPct - 90) / 10));
    }
    if (metric.value === 'speed') {
      return Math.min(1, model.speedTokSec / 164);
    }
    // Lower cost = higher efficiency bar
    return Math.min(1, 0.12 / model.costPerRun);
  };
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vlist_1() {
  return (METRIC_TABS || []).map((tab: any, __idx: number) => {
              const active = metric.value === tab.id;
              return { __br: 0, tab, active, __idx };
            });
}
function __vh_2($event: any, __r_2: any, __idx_2: any) { return (() => setMetric(__r_2.tab.id))($event); }
function __vf_3(__r_2: any, __idx_2: any) { return (cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_2.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vh_4($event: any) { return (() => setHoveredId(null))($event); }
function __vlist_5() {
  return (ranked.value || []).map((model: any, idx: number) => {
            const rank = idx + 1;
            const isLeader = rank === 1;
            const isHovered = hoveredId.value === model.id;
            const barRatio = getRelativeScoreRatio(model);

            return { __br: 0, model, idx, rank, isLeader, isHovered, barRatio };
          });
}
function __vh_6($event: any, __r_6: any, idx: any) { return (() => setHoveredId(__r_6.model.id))($event); }
function __vf_7(__r_6: any, idx: any) { return (cn(
                  'relative flex flex-col gap-2 px-3.5 py-2.5 transition-colors duration-150',
                  __r_6.isHovered
                    ? 'bg-[var(--surface-hover)]'
                    : __r_6.isLeader
                      ? 'bg-[var(--surface)]/65'
                      : 'bg-transparent'
                )); }
function __vf_8(__r_6: any, idx: any) { return (cn(
                        'font-mono-num inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] text-[11px] font-medium transition-colors duration-150',
                        __r_6.isLeader
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                      )); }
function __vf_9(__r_6: any, idx: any) { return (cn('h-1.5 w-1.5 shrink-0 rounded-full', __r_6.model.dot)); }
function __vf_10(__r_6: any, idx: any) { return (metric.value !== 'success'); }
function __vf_11(__r_6: any, idx: any) { return (__r_6.model.successPct.toFixed(1)); }
function __vf_12(__r_6: any, idx: any) { return (metric.value === 'success'); }
function __vf_13(__r_6: any, idx: any) { return (__r_6.model.latencySec.toFixed(1)); }
function __vf_14(__r_6: any, idx: any) { return (metric.value !== 'cost'); }
function __vf_15(__r_6: any, idx: any) { return (__r_6.model.costPerRun.toFixed(2)); }
function __vf_16(__r_6: any, idx: any) { return (metric.value === 'cost'); }
function __vf_17(__r_6: any, idx: any) { return (metric.value === 'success'); }
function __vf_18(__r_6: any, idx: any) { return (metric.value === 'speed'); }
function __vf_19(__r_6: any, idx: any) { return (metric.value === 'cost'); }
function __vf_20(__r_6: any, idx: any) { return (cn(
                      'relative h-full w-full overflow-hidden rounded-full transition-colors duration-200',
                      __r_6.isLeader
                        ? 'bg-zinc-900 dark:bg-zinc-100'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75'
                    )); }
function __vf_21(__r_6: any, idx: any) { return (__agStyle({ transformOrigin: 'left center' }, { scaleX: __r_6.barRatio })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Trophy class="h-3.5 w-3.5 text-amber-500"></Trophy><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Efficiency Leaderboard
            </span></div><div role="tablist" aria-label="Ranking metric" class="inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]"><template v-for="(__r_2, __idx_2) in __vlist_1()" :key="__idx_2"><button type="button" role="tab" :aria-selected="__r_2.active" @click="__vh_2($event, __r_2, __idx_2)" :class="__vf_3(__r_2, __idx_2)"><template v-if="__r_2.active"><span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="relative z-10">{{ __r_2.tab.label }}</span></button></template></div></div><div class="mb-3 flex items-center justify-between text-[11.5px] text-[var(--fg-subtle)]"><BlurSwapLabel :text="activeTabMeta.hint"></BlurSwapLabel><span class="font-mono-num">4 active models</span></div><div class="surface-inset flex flex-col divide-y divide-[var(--hairline)] overflow-hidden" @mouseleave="__vh_4($event)"><template v-for="(__r_6, idx) in __vlist_5()" :key="idx"><div @mouseenter="__vh_6($event, __r_6, idx)" :class="__vf_7(__r_6, idx)"><div class="flex items-center justify-between gap-3"><div class="flex min-w-0 items-center gap-2.5"><span :class="__vf_8(__r_6, idx)">{{ __r_6.rank }}</span><div class="min-w-0"><div class="flex items-center gap-1.5"><span :class="__vf_9(__r_6, idx)"></span><span class="truncate text-[12.5px] font-medium text-[var(--fg)]">{{ __r_6.model.name }}</span><template v-if="__r_6.isLeader"><span class="rounded-full bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">Best
                          </span></template></div><div class="font-mono-num mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span>{{ __r_6.model.provider }}</span><span>·</span><template v-if="__vf_10(__r_6, idx)"><span>{{ __vf_11(__r_6, idx) }}% pass</span></template><template v-if="__vf_12(__r_6, idx)"><span>p50 {{ __vf_13(__r_6, idx) }}s</span></template><span>·</span><template v-if="__vf_14(__r_6, idx)"><span>${{ __vf_15(__r_6, idx) }}/run</span></template><template v-if="__vf_16(__r_6, idx)"><span>{{ __r_6.model.speedTokSec }}tok/s</span></template></div></div></div><div class="shrink-0 text-right"><div class="text-[14px] font-medium tracking-[-0.02em] text-[var(--fg)]"><template v-if="__vf_17(__r_6, idx)"><AnimatedCount :value="__r_6.model.successPct" suffix="%"></AnimatedCount></template><template v-if="__vf_18(__r_6, idx)"><AnimatedCount :value="__r_6.model.speedTokSec" suffix=" tok/s"></AnimatedCount></template><template v-if="__vf_19(__r_6, idx)"><AnimatedCost :value="__r_6.model.costPerRun"></AnimatedCost></template></div></div></div><div class="relative h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_20(__r_6, idx)" :style="__vf_21(__r_6, idx)"><template v-if="__r_6.isLeader"><span class="ui-bar-shine pointer-events-none absolute inset-0"></span></template></div></div></div></template></div></div>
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

.bg-amber-500 { background-color:#f59e0b }
.bg-emerald-500 { background-color:#10b981 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-violet-500 { background-color:#8b5cf6 }
.shrink-0 { flex-shrink:0 }
.text-right { text-align:right }
.text-\[14px\] { font-size:14px }
.font-medium { font-weight:500 }
.tracking-\[-0\.02em\] { letter-spacing:-0.02em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.relative { position:relative }
.h-\[4px\] { height:4px }
.w-full { width:100% }
.overflow-hidden { overflow:hidden }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.h-full { height:100% }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-200 { transition-duration:200ms }
.bg-zinc-900 { background-color:#18181b }
.bg-zinc-400\/75 { background-color:rgba(161, 161, 170, 0.75) }
</style>
