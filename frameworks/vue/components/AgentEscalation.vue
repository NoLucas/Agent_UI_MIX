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
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CornerDownLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Send": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const ArrowUpRight = defineComponent({ name: "ArrowUpRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUpRight", p.class, p.size, p.style); } });
const Clock = defineComponent({ name: "Clock", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Clock", p.class, p.size, p.style); } });
const CornerDownLeft = defineComponent({ name: "CornerDownLeft", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CornerDownLeft", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Send = defineComponent({ name: "Send", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Send", p.class, p.size, p.style); } });
interface QuickOption {
  id: string;
  label: string;
  detail: string;
  recommended?: boolean;
}
const INITIAL_SLA_SECONDS = 282;
const QUICK_OPTIONS: QuickOption[] = [
  {
    id: 'prorated-credit',
    label: 'Issue prorated credit ($1,180)',
    detail: 'Matches contract §4.2 · Auto-notifies billing contact',
    recommended: true,
  },
  {
    id: 'next-invoice',
    label: 'Roll balance to next invoice',
    detail: 'Preserves cash flow · Requires customer confirmation',
  },
  {
    id: 'hold-ae',
    label: 'Hold & route to account exec',
    detail: 'Pauses Stripe action · Assigns owner in CRM',
  },
];
function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
const slaSeconds = ref(INITIAL_SLA_SECONDS) as Ref<any>;
const setSlaSeconds = (__next: any) => { slaSeconds.value = typeof __next === 'function' ? __next(slaSeconds.value) : __next; };
const customReply = ref('') as Ref<any>;
const setCustomReply = (__next: any) => { customReply.value = typeof __next === 'function' ? __next(customReply.value) : __next; };
const resolution = ref<{
    instruction: string;
    via: 'quick-reply' | 'custom';
    respondedInSec: number;
  } | null>(null) as Ref<{
    instruction: string;
    via: 'quick-reply' | 'custom';
    respondedInSec: number;
  } | null>;
const setResolution = (__next: any) => { resolution.value = typeof __next === 'function' ? __next(resolution.value) : __next; };
const isUrgent = computed(() => (slaSeconds.value <= 90));
const handleResolve = (instruction: string, via: 'quick-reply' | 'custom') => {
    const trimmed = instruction.trim();
    if (!trimmed) return;
    setResolution({
      instruction: trimmed,
      via,
      respondedInSec: Math.max(1, INITIAL_SLA_SECONDS - slaSeconds.value),
    });
  };
const handleReset = () => {
    setResolution(null);
    setCustomReply('');
    setSlaSeconds(INITIAL_SLA_SECONDS);
  };
const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleResolve(customReply.value, 'custom');
  };
watchEffect((onCleanup) => {
  void ([resolution.value]); const __cleanup = (() => {
    if (resolution.value !== null) return;
    const timer = window.setInterval(() => {
      setSlaSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (resolution.value === null); }
function __vf_2() { return (cn(
                  'font-mono-num inline-flex items-center gap-1 rounded-[5px] px-2 py-[2px] text-[11px] font-medium transition-colors duration-200',
                  isUrgent.value
                    ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                    : 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                )); }
function __vf_3() { return (formatClock(slaSeconds.value)); }
function __vf_4() { return (resolution.value === null); }
function __vf_5() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } })); }
function __vf_6() { return (['stripe', 'crm']); }
function __vf_7() { return (' '); }
function __vf_8() { return (' '); }
function __vh_9($event: any, opt: any, __idx_9: any) { return (() => handleResolve(opt.label, 'quick-reply'))($event); }
function __vh_10($event: any) { return ((e) => setCustomReply(e.target.value))($event); }
function __vf_11() { return (customReply.value.trim().length === 0); }
function __vf_12() { return (__agStyle(null, { opacity: 1, y: 0, transition: SPRING_ZERO_BOUNCE })); }
function __vf_13() { return (20); }
function __vf_14() { return (['stripe']); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><AlertCircle class="h-3.5 w-3.5 text-amber-500"></AlertCircle><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Escalation
            </span><span class="rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]">P1 · Billing
            </span></div><div class="flex items-center gap-1.5"><template v-if="__vf_1()"><span :class="__vf_2()"><Clock class="h-2.5 w-2.5"></Clock>SLA {{ __vf_3() }}</span></template><template v-else><Button size="xs" variant="ghost" @click="handleReset($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Replay
              </Button></template></div></div><template v-if="__vf_4()"><div class="card-state-needs-you rounded-[10px] bg-[var(--surface-subtle)] p-4" :style="__vf_5()"><div class="flex items-start justify-between gap-2"><div class="flex items-center gap-2"><ToolBadgeCluster :tools="__vf_6()" size="sm"></ToolBadgeCluster><div><div class="text-[12.5px] font-medium text-[var(--fg)]">Billing Agent blocked on mid-cycle downgrade
                    </div><div class="text-[11px] text-[var(--fg-subtle)]">Acme Corp · Enterprise Annual ($14,200/yr) · Case #4109
                    </div></div></div><StatusPill status="needs-you"></StatusPill></div><div class="mt-3 grid grid-cols-1 gap-3 border-y border-[var(--hairline)] py-3 text-[11.5px] sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]"><div><div class="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">Blocker
                  </div><p class="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">Refund exceeds autonomous $500 policy limit after seat reduction from 48 → 30.
                  </p></div><div class="sm:pl-3"><div class="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">Agent Recommendation
                  </div><p class="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">Prorated credit of{{ __vf_7() }}<span class="font-mono-num font-medium text-[var(--fg)]">$1,180.00</span>{{ __vf_8() }}aligns with MSA §4.2 (94% confidence).
                  </p></div></div><div class="mt-3 divide-y divide-[var(--hairline)] overflow-hidden rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"><template v-for="(opt, __idx_9) in QUICK_OPTIONS" :key="__idx_9"><button type="button" @click="__vh_9($event, opt, __idx_9)" class="group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)] active:bg-[var(--surface-muted)] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35"><div class="min-w-0"><div class="flex items-center gap-1.5"><span class="text-[12px] font-medium text-[var(--fg)]">{{ opt.label }}</span><template v-if="opt.recommended"><span class="rounded-[5px] bg-sky-500/10 px-1.5 py-[1px] text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">Suggested
                          </span></template></div><div class="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">{{ opt.detail }}</div></div><ArrowUpRight class="h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]"></ArrowUpRight></button></template></div><form @submit="handleCustomSubmit($event)" class="mt-3 flex items-center gap-1.5"><div class="relative flex flex-1 items-center"><input type="text" :value="customReply" @input="__vh_10($event)" placeholder="Or write a custom instruction for Billing Agent…" aria-label="Custom instruction" class="h-8 w-full rounded-[8px] bg-[var(--surface)] pr-10 pl-2.5 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none" /><span class="pointer-events-none absolute right-2 hidden sm:inline-flex"><Kbd><CornerDownLeft class="h-2.5 w-2.5"></CornerDownLeft></Kbd></span></div><Button type="submit" size="md" variant="primary" :disabled="__vf_11()"><Send class="h-3 w-3"></Send>Send
                </Button></form></div></template><template v-else><div class="rounded-[10px] bg-emerald-500/[0.06] p-4 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.24)]" :style="__vf_12()"><div class="flex items-start justify-between gap-3"><div class="flex items-start gap-2.5"><DrawCheckCircle checked :size="__vf_13()" class="mt-0.5"></DrawCheckCircle><div><div class="text-[13px] font-medium text-emerald-900 dark:text-emerald-200">Handed back to agent
                    </div><p class="mt-0.5 text-[12px] text-[var(--fg-muted)]">“{{ resolution.instruction }}”
                    </p></div></div><StatusPill status="running"></StatusPill></div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/15 pt-2.5 text-[11px] text-[var(--fg-subtle)]"><span class="inline-flex items-center gap-1.5"><ToolBadgeCluster :tools="__vf_14()" size="xs" :withTooltips="false"></ToolBadgeCluster>Billing Agent resuming Stripe credit note workflow
                </span><span class="font-mono-num">Resolved in {{ resolution.respondedInSec }}s · SLA met
                </span></div></div></template></div>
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

.mt-3 { margin-top:12px }
.grid { display:grid }
.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }
.gap-3 { gap:12px }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.py-3 { padding-top:12px;padding-bottom:12px }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[10px\] { font-size:10px }
.font-medium { font-weight:500 }
.tracking-\[0\.03em\] { letter-spacing:0.03em }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.uppercase { text-transform:uppercase }
.mt-0\.5 { margin-top:2px }
.leading-\[1\.45\] { line-height:1.45 }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[var\(--fg\)\] { color:var(--fg) }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.overflow-hidden { overflow:hidden }
.rounded-\[8px\] { border-radius:8px }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.flex { display:flex }
.w-full { width:100% }
.cursor-pointer { cursor:pointer }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.px-3 { padding-left:12px;padding-right:12px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.active\:bg-\[var\(--surface-muted\)\]:active { background-color:var(--surface-muted) }
.outline-none { outline:none }
.min-w-0 { min-width:0 }
.gap-1\.5 { gap:6px }
.text-\[12px\] { font-size:12px }
.rounded-\[5px\] { border-radius:5px }
.bg-sky-500\/10 { background-color:rgba(14, 165, 233, 0.1) }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-sky-700 { color:#0369a1 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.text-\[11px\] { font-size:11px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.shrink-0 { flex-shrink:0 }
.transition-transform { transition:transform 200ms cubic-bezier(0.22,1,0.36,1) }
.relative { position:relative }
.flex-1 { flex:1 1 0% }
.h-8 { height:32px }
.pr-10 { padding-right:40px }
.pl-2\.5 { padding-left:10px }
.transition-shadow { transition:box-shadow 150ms ease }
.pointer-events-none { pointer-events:none }
.absolute { position:absolute }
.right-2 { right:8px }
.hidden { display:none }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.h-3 { height:12px }
.w-3 { width:12px }
.rounded-\[10px\] { border-radius:10px }
.bg-emerald-500\/\[0\.06\] { background-color:#10b981 }
.p-4 { padding:16px }
.shadow-\[inset_0_0_0_1px_rgba\(16\,185\,129\,0\.24\)\] { box-shadow:inset 0 0 0 1px rgba(16,185,129,0.24) }
.items-start { align-items:flex-start }
.gap-2\.5 { gap:10px }
.text-\[13px\] { font-size:13px }
.flex-wrap { flex-wrap:wrap }
.border-t { border-top:1px solid var(--hairline) }
.border-emerald-500\/15 { border-color:rgba(16, 185, 129, 0.15) }
.pt-2\.5 { padding-top:10px }
.inline-flex { display:inline-flex }
</style>
