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
  "ArrowDownRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Filter": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const ArrowDownRight = defineComponent({ name: "ArrowDownRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowDownRight", p.class, p.size, p.style); } });
const Filter = defineComponent({ name: "Filter", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Filter", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
interface FunnelStage {
  id: string;
  label: string;
  count: number;
  stepRate: number | null;
  dropped: number;
  medianLatency: string;
  barColor: string;
  dotColor: string;
  insight: string;
}
const STAGES: FunnelStage[] = [
  {
    id: 'triggered',
    label: 'Triggered',
    count: 1240,
    stepRate: null,
    dropped: 0,
    medianLatency: '0.1s',
    barColor: 'bg-zinc-800/85 dark:bg-zinc-200/85',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
    insight: 'All incoming webhook, cron, and interactive runs admitted into the queue.',
  },
  {
    id: 'planned',
    label: 'Planned',
    count: 1190,
    stepRate: 96.0,
    dropped: 50,
    medianLatency: '1.4s',
    barColor: 'bg-sky-500/80 dark:bg-sky-400/80',
    dotColor: 'bg-sky-500',
    insight: '50 runs filtered pre-plan due to duplicate idempotency keys or missing scopes.',
  },
  {
    id: 'executed',
    label: 'Executed',
    count: 1105,
    stepRate: 92.9,
    dropped: 85,
    medianLatency: '18.6s',
    barColor: 'bg-indigo-500/80 dark:bg-indigo-400/80',
    dotColor: 'bg-indigo-500',
    insight: '85 runs stopped mid-execution after tool timeouts or human approval declines.',
  },
  {
    id: 'verified',
    label: 'Verified',
    count: 1064,
    stepRate: 96.3,
    dropped: 41,
    medianLatency: '2.3s',
    barColor: 'bg-emerald-500/85 dark:bg-emerald-400/85',
    dotColor: 'bg-emerald-500',
    insight: '41 outputs rejected by post-run schema assertions or safety policy checks.',
  },
];
const TOTAL_COUNT = STAGES[0].count;
const FINAL_COUNT = STAGES[STAGES.length - 1].count;
const OVERALL_PCT = Math.round((FINAL_COUNT / TOTAL_COUNT) * 1000) / 10;
const hoveredId = ref<string | null>(null) as Ref<string | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const pinnedId = ref<string | null>(null) as Ref<string | null>;
const setPinnedId = (__next: any) => { pinnedId.value = typeof __next === 'function' ? __next(pinnedId.value) : __next; };
const replayNonce = ref(0) as Ref<any>;
const setReplayNonce = (__next: any) => { replayNonce.value = typeof __next === 'function' ? __next(replayNonce.value) : __next; };
const activeId = computed(() => (hoveredId.value ?? pinnedId.value));
const activeStage = computed(() => (activeId.value ? STAGES.find((s) => s.id === activeId.value) ?? null : null));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => setReplayNonce((n) => n + 1))($event); }
function __vh_2($event: any) { return (() => setHoveredId(null))($event); }
function __vlist_3() {
  return (STAGES || []).map((stage: any, idx: number) => {
          const ratio = stage.count / TOTAL_COUNT;
          const totalSharePct = Math.round(ratio * 1000) / 10;
          const isActive = activeId.value === stage.id;
          const isDimmed = activeId.value !== null && !isActive;
          const { delay, duration } = laggedStagger(idx, STAGES.length, {
            lagRatio: 0.16,
            itemDuration: 0.42,
            maxTotalDelay: 0.22,
          });

          return { __br: 0, stage, idx, ratio, totalSharePct, isActive, isDimmed, delay, duration };
        });
}
function __vf_4(__r_4: any, idx: any) { return (__r_4.stage.stepRate !== null); }
function __vf_5(__r_4: any, idx: any) { return (cn(
                        'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                        __r_4.isActive
                          ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                      )); }
function __vf_6(__r_4: any, idx: any) { return (__r_4.stage.stepRate.toFixed(1)); }
function __vf_7(__r_4: any, idx: any) { return (pinnedId.value === __r_4.stage.id); }
function __vh_8($event: any, __r_4: any, idx: any) { return (() => setHoveredId(__r_4.stage.id))($event); }
function __vh_9($event: any, __r_4: any, idx: any) { return (() => setHoveredId(__r_4.stage.id))($event); }
function __vh_10($event: any, __r_4: any, idx: any) { return (() => setHoveredId(null))($event); }
function __vh_11($event: any, __r_4: any, idx: any) { return (() => setPinnedId((prev) => (prev === __r_4.stage.id ? null : __r_4.stage.id)))($event); }
function __vf_12(__r_4: any, idx: any) { return (cn(
                  'group flex w-full cursor-pointer flex-col gap-1.5 rounded-[9px] px-2.5 py-2 text-left transition-[background-color,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_4.isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-subtle)]',
                  __r_4.isDimmed ? 'opacity-50' : 'opacity-100'
                )); }
function __vf_13(__r_4: any, idx: any) { return (cn('h-2 w-2 rounded-full', __r_4.stage.dotColor)); }
function __vf_14(__r_4: any, idx: any) { return (pinnedId.value === __r_4.stage.id); }
function __vf_15(__r_4: any, idx: any) { return (__r_4.totalSharePct.toFixed(1)); }
function __vf_16(__r_4: any, idx: any) { return (cn('relative h-full w-full overflow-hidden rounded-full', __r_4.stage.barColor)); }
function __vf_17(__r_4: any, idx: any) { return (__agStyle({ transformOrigin: 'left center' }, { scaleX: __r_4.ratio })); }
function __vf_18(__r_4: any, idx: any) { return (replayNonce.value > 0); }
function __vf_19() { return (activeStage.value ? `${activeStage.value.label} stage insight` : 'Pipeline summary'); }
function __vf_20() { return (activeStage.value
              ? activeStage.value.stepRate !== null
                ? `${activeStage.value.stepRate.toFixed(1)}% step retention · p50 ${activeStage.value.medianLatency}`
                : `Intake baseline · p50 ${activeStage.value.medianLatency}`
              : '1,064 / 1,240 verified · 176 dropped'); }
function __vf_21() { return (cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeStage.value ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )); }
function __vf_22() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } })); }
function __vf_23() { return (activeStage.value
              ? activeStage.value.insight
              : 'Hover or click any stage to inspect drop-off root causes and median gate latency.'); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Filter class="h-3.5 w-3.5 text-emerald-500"></Filter><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Task Completion Funnel
          </span></div><div class="flex items-center gap-2"><span class="font-mono-num inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCount :value="OVERALL_PCT" suffix="%"></AnimatedCount>end-to-end
          </span><Button size="xs" variant="ghost" @click="__vh_1($event)" aria-label="Replay funnel animation"><RotateCcw class="h-3 w-3"></RotateCcw>Replay
          </Button></div></div><div class="flex flex-col" @mouseleave="__vh_2($event)"><template v-for="(__r_4, idx) in __vlist_3()" :key="idx"><template v-if="__vf_4(__r_4, idx)"><div class="flex items-center justify-between px-2 py-1"><div class="flex items-center gap-2"><span class="ml-[5px] h-3.5 w-px bg-[var(--hairline-strong)]"></span><span :class="__vf_5(__r_4, idx)"><ArrowDownRight class="h-2.5 w-2.5 text-[var(--fg-subtle)]"></ArrowDownRight>{{ __vf_6(__r_4, idx) }}%
                    </span><span class="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">−{{ __r_4.stage.dropped }}dropped
                    </span></div><span class="font-mono-num text-[10px] text-[var(--fg-subtle)]">p50 {{ __r_4.stage.medianLatency }}</span></div></template><button type="button" :aria-pressed="__vf_7(__r_4, idx)" @mouseenter="__vh_8($event, __r_4, idx)" @focus="__vh_9($event, __r_4, idx)" @blur="__vh_10($event, __r_4, idx)" @click="__vh_11($event, __r_4, idx)" :class="__vf_12(__r_4, idx)"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span :class="__vf_13(__r_4, idx)"></span><span class="text-[12.5px] font-medium text-[var(--fg)]">{{ __r_4.stage.label }}</span><template v-if="__vf_14(__r_4, idx)"><span class="rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[9.5px] font-medium text-[var(--fg-subtle)]">Pinned
                      </span></template></div><div class="flex items-baseline gap-2"><span class="font-mono-num text-[13px] font-medium text-[var(--fg)]"><AnimatedCount :value="__r_4.stage.count"></AnimatedCount></span><span class="font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]">{{ __vf_15(__r_4, idx) }}%
                    </span></div></div><div class="relative h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_16(__r_4, idx)" :style="__vf_17(__r_4, idx)"><template v-if="__vf_18(__r_4, idx)"><span class="ui-bar-shine pointer-events-none absolute inset-0"></span></template></div></div></button></template></div><div class="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5"><div class="flex items-center justify-between gap-2 text-[11.5px]"><span class="font-medium text-[var(--fg)]"><BlurSwapLabel :text="__vf_19()"></BlurSwapLabel></span><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{{ __vf_20() }}</span></div><p :class="__vf_21()" :style="__vf_22()">{{ __vf_23() }}</p></div></div>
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

.bg-zinc-800\/85 { background-color:rgba(39, 39, 42, 0.85) }
.bg-zinc-700 { background-color:#3f3f46 }
.bg-sky-500\/80 { background-color:rgba(14, 165, 233, 0.8) }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-indigo-500\/80 { background-color:rgba(99, 102, 241, 0.8) }
.bg-indigo-500 { background-color:#6366f1 }
.bg-emerald-500\/85 { background-color:rgba(16, 185, 129, 0.85) }
.bg-emerald-500 { background-color:#10b981 }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-4 { margin-bottom:16px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-emerald-500 { color:#10b981 }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.rounded-full { border-radius:9999px }
.bg-emerald-500\/\[0\.09\] { background-color:#10b981 }
.px-2 { padding-left:8px;padding-right:8px }
.py-\[2px\] { padding-top:2px;padding-bottom:2px }
.text-\[11px\] { font-size:11px }
.text-emerald-700 { color:#047857 }
.h-3 { height:12px }
.w-3 { width:12px }
.py-1 { padding-top:4px;padding-bottom:4px }
.ml-\[5px\] { margin-left:5px }
.w-px { width:1px }
.bg-\[var\(--hairline-strong\)\] { background-color:var(--hairline-strong) }
.py-\[1\.5px\] { padding-top:1.5px;padding-bottom:1.5px }
.text-\[10\.5px\] { font-size:10.5px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.bg-\[var\(--surface-hover\)\] { background-color:var(--surface-hover) }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.text-\[10px\] { font-size:10px }
.w-full { width:100% }
.cursor-pointer { cursor:pointer }
.gap-1\.5 { gap:6px }
.rounded-\[9px\] { border-radius:9px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.outline-none { outline:none }
.hover\:bg-\[var\(--surface-subtle\)\]:hover { background-color:var(--surface-subtle) }
.opacity-50 { opacity:0.5 }
.opacity-100 { opacity:1 }
.h-2 { height:8px }
.w-2 { width:8px }
.text-\[12\.5px\] { font-size:12.5px }
.rounded-\[4px\] { border-radius:4px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-\[9\.5px\] { font-size:9.5px }
.items-baseline { align-items:baseline }
.w-11 { width:44px }
.text-right { text-align:right }
.relative { position:relative }
.h-\[8px\] { height:8px }
.overflow-hidden { overflow:hidden }
</style>
