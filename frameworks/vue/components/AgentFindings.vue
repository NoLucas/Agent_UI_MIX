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
  "SearchCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitPullRequest": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const SearchCheck = defineComponent({ name: "SearchCheck", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SearchCheck", p.class, p.size, p.style); } });
const GitPullRequest = defineComponent({ name: "GitPullRequest", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("GitPullRequest", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
const Undo2 = defineComponent({ name: "Undo2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Undo2", p.class, p.size, p.style); } });
const ChevronDown = defineComponent({ name: "ChevronDown", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ChevronDown", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
type FindingStatus = 'open' | 'pr' | 'dismissed';
interface Finding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  file: string;
  snippet: string;
  suggestion: string;
}
const FINDINGS: Finding[] = [
  {
    id: 'fd-1',
    severity: 'high',
    title: 'Missing idempotency key on Stripe checkout creation',
    file: 'src/checkout/stripe.ts:48',
    snippet: 'await stripe.checkout.sessions.create({ mode: "subscription", line_items })',
    suggestion:
      'Pass idempotencyKey derived from orgId + cartHash to prevent double charges on retry.',
  },
  {
    id: 'fd-2',
    severity: 'medium',
    title: 'Unbounded G2 review fetch without timeout signal',
    file: 'src/agents/scraper.ts:91',
    snippet: 'const res = await fetch(endpoint);',
    suggestion: 'Attach AbortSignal.timeout(8000) so stalled upstreams fail fast.',
  },
  {
    id: 'fd-3',
    severity: 'low',
    title: 'Redundant re-render in pricing tier toggle',
    file: 'src/components/PricingToggle.tsx:22',
    snippet: 'onChange={() => setBilling(billing === "mo" ? "yr" : "mo")}',
    suggestion: 'Memoize callback or hoist billing period constants outside render.',
  },
];
const SEV_CHIP: Record<Finding['severity'], string> = {
  high: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  medium: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
  low: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
};
const statuses = ref<Record<string, FindingStatus>>({
    'fd-1': 'open',
    'fd-2': 'open',
    'fd-3': 'open',
  }) as Ref<Record<string, FindingStatus>>;
const setStatuses = (__next: any) => { statuses.value = typeof __next === 'function' ? __next(statuses.value) : __next; };
const expandedId = ref<string | null>('fd-1') as Ref<string | null>;
const setExpandedId = (__next: any) => { expandedId.value = typeof __next === 'function' ? __next(expandedId.value) : __next; };
const resolve = (id: string, next: FindingStatus) => {
    setStatuses((prev) => ({ ...prev, [id]: next }));
    if (next !== 'open') {
      const nextOpen = FINDINGS.find(
        (f) => f.id !== id && (statuses.value[f.id] ?? 'open') === 'open'
      );
      setExpandedId(nextOpen ? nextOpen.id : null);
    } else {
      setExpandedId(id);
    }
  };
const resetAll = () => {
    setStatuses({ 'fd-1': 'open', 'fd-2': 'open', 'fd-3': 'open' });
    setExpandedId('fd-1');
  };
const openCount = computed(() => (FINDINGS.filter((f) => (statuses.value[f.id] ?? 'open') === 'open').length));
const resolvedCount = computed(() => (FINDINGS.length - openCount.value));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (resolvedCount.value > 0 ? ` · ${resolvedCount.value} resolved` : ''); }
function __vf_2() { return (resolvedCount.value > 0); }
function __vlist_3() {
  return (FINDINGS || []).map((item: any, idx: number) => {
          const status = statuses.value[item.id] ?? 'open';
          const isOpen = expandedId.value === item.id && status === 'open';
          const isResolved = status !== 'open';
          const timing = laggedStagger(idx, FINDINGS.length);

          return { __br: 0, item, idx, status, isOpen, isResolved, timing };
        });
}
function __vf_4(__r_4: any, idx: any) { return (__agStyle(null, { opacity: 1, y: 0 })); }
function __vh_5($event: any, __r_4: any, idx: any) { return (() => {
                    if (__r_4.isResolved) {
                      resolve(__r_4.item.id, 'open');
                    } else {
                      setExpandedId(__r_4.isOpen ? null : __r_4.item.id);
                    }
                  })($event); }
function __vf_6(__r_4: any, idx: any) { return (__r_4.status === 'pr'); }
function __vf_7(__r_4: any, idx: any) { return (15); }
function __vf_8(__r_4: any, idx: any) { return (cn(
                      __r_4.status === 'dismissed' && 'opacity-45'
                    )); }
function __vf_9(__r_4: any, idx: any) { return (cn(
                      'shrink-0 rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                      __r_4.isResolved
                        ? 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        : SEV_CHIP[__r_4.item.severity]
                    )); }
function __vf_10(__r_4: any, idx: any) { return (__r_4.status === 'dismissed' ? 'true' : 'false'); }
function __vf_11(__r_4: any, idx: any) { return (cn(
                      'ui-strike-line truncate text-[12.5px] font-medium transition-colors duration-200',
                      __r_4.isResolved ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                    )); }
function __vf_12(__r_4: any, idx: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          __r_4.status === 'pr'
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg-subtle)]'
                        )); }
function __vf_13(__r_4: any, idx: any) { return (__r_4.status === 'pr' ? 'PR drafted' : 'Dismissed'); }
function __vh_14($event: any, __r_4: any, idx: any) { return (() => resolve(__r_4.item.id, 'open'))($event); }
function __vf_15(__r_4: any, idx: any) { return (`Undo ${__r_4.item.title}`); }
function __vf_16(__r_4: any, idx: any) { return (cn(
                        'h-3.5 w-3.5 text-[var(--fg-subtle)] transition-transform duration-200',
                        __r_4.isOpen && 'rotate-180'
                      )); }
function __vh_17($event: any, __r_4: any, idx: any) { return (() => resolve(__r_4.item.id, 'dismissed'))($event); }
function __vh_18($event: any, __r_4: any, idx: any) { return (() => resolve(__r_4.item.id, 'pr'))($event); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><SearchCheck class="h-3.5 w-3.5 text-[var(--fg-subtle)]"></SearchCheck><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Findings
          </span><span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">· {{ openCount }}open{{ __vf_1() }}</span></div><template v-if="__vf_2()"><Button size="xs" variant="ghost" @click="resetAll($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
          </Button></template></div><div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]"><template v-for="(__r_4, idx) in __vlist_3()" :key="idx"><div class="py-2.5 first:pt-3 last:pb-0.5" :style="__vf_4(__r_4, idx)"><div class="flex items-center justify-between gap-2.5"><button type="button" @click="__vh_5($event, __r_4, idx)" :aria-expanded="__r_4.isOpen" class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left outline-none"><DrawCheckCircle :checked="__vf_6(__r_4, idx)" :size="__vf_7(__r_4, idx)" :class="__vf_8(__r_4, idx)"></DrawCheckCircle><span :class="__vf_9(__r_4, idx)">{{ __r_4.item.severity }}</span><span :data-done="__vf_10(__r_4, idx)" :class="__vf_11(__r_4, idx)">{{ __r_4.item.title }}</span></button><div class="flex shrink-0 items-center gap-1.5"><template v-if="__r_4.isResolved"><span :class="__vf_12(__r_4, idx)">{{ __vf_13(__r_4, idx) }}</span><button type="button" @click="__vh_14($event, __r_4, idx)" :aria-label="__vf_15(__r_4, idx)" class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-[11px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><Undo2 class="h-3 w-3"></Undo2>Undo
                      </button></template><template v-else><ChevronDown :class="__vf_16(__r_4, idx)"></ChevronDown></template></div></div><FoldPanel :open="__r_4.isOpen"><div class="mt-2.5 pl-[25px] pb-1"><div class="flex items-center justify-between gap-2"><span class="font-mono-code text-[10.5px] text-[var(--fg-subtle)]">{{ __r_4.item.file }}</span><CopyMorphButton :text="__r_4.item.snippet"></CopyMorphButton></div><pre class="surface-inset font-mono-code mt-1.5 overflow-x-auto rounded-[7px] px-2.5 py-2 text-[11px] text-[var(--fg-muted)]">{{ __r_4.item.snippet }}</pre><p class="mt-2 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">{{ __r_4.item.suggestion }}</p><div class="mt-2.5 flex justify-end gap-1.5"><Button size="xs" variant="ghost" @click="__vh_17($event, __r_4, idx)"><X class="h-3 w-3"></X>Dismiss
                    </Button><Button size="xs" variant="primary" @click="__vh_18($event, __r_4, idx)"><GitPullRequest class="h-3 w-3"></GitPullRequest>Create PR
                    </Button></div></div></FoldPanel></div></template></div></div>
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

.bg-rose-500\/10 { background-color:rgba(244, 63, 94, 0.1) }
.text-rose-600 { color:#e11d48 }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-700 { color:#b45309 }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-3 { margin-bottom:12px }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11\.5px\] { font-size:11.5px }
</style>
