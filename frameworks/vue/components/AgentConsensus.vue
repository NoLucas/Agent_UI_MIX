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
  "Scale": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Minus": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Scale = defineComponent({ name: "Scale", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Scale", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Minus = defineComponent({ name: "Minus", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Minus", p.class, p.size, p.style); } });
interface ModelVote {
  id: string;
  model: string;
  verdict: 'approve' | 'caution';
  confidence: number;
  rationale: string;
}
const VOTES: ModelVote[] = [
  {
    id: 'v1',
    model: 'Opus 5.5',
    verdict: 'approve',
    confidence: 92,
    rationale: 'Backfill batch size (5,000) stays safely below replication lag threshold.',
  },
  {
    id: 'v2',
    model: 'GPT-6 Sui',
    verdict: 'approve',
    confidence: 88,
    rationale: 'Idempotent constraint check verified; rollback SQL tested clean.',
  },
  {
    id: 'v3',
    model: 'Gemini 3.8 Pro',
    verdict: 'caution',
    confidence: 64,
    rationale: 'Suggests adding statement_timeout = 5s guard on the final NOT NULL check.',
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);
const wrapRef: { current: any } = { current: null };
const __apActive = ref(true);
const __yieldToUser = () => { __apActive.value = false; };
const __resumeAutoPlay = () => { __apActive.value = true; };
const __setPlaying = (__n: any) => { __apActive.value = typeof __n === 'function' ? Boolean(__n(__apActive.value)) : Boolean(__n); };
const active = __apActive;
const yieldToUser = __yieldToUser;
const resumeAutoPlay = __resumeAutoPlay;
const revealedCount = ref(() =>
    prefersReducedMotion() ? VOTES.length : 0) as Ref<any>;
const setRevealedCount = (__next: any) => { revealedCount.value = typeof __next === 'function' ? __next(revealedCount.value) : __next; };
const runKey = ref(0) as Ref<any>;
const setRunKey = (__next: any) => { runKey.value = typeof __next === 'function' ? __next(runKey.value) : __next; };
const handleRevote = () => {
    setRevealedCount(0);
    setRunKey((k) => k + 1);
    resumeAutoPlay();
  };
const revealed = computed(() => (VOTES.slice(0, revealedCount.value)));
const approvals = computed(() => (revealed.value.filter((v) => v.verdict === 'approve').length));
const done = computed(() => (revealedCount.value === VOTES.length));
const quorumPct = computed(() => (Math.round((approvals.value / VOTES.length) * 100)));
watchEffect((onCleanup) => {
  void ([active.value, revealedCount.value, runKey.value]); const __cleanup = (() => {
    if (!active.value) return;

    if (revealedCount.value >= VOTES.length) {
      const holdTimer = window.setTimeout(() => {
        setRevealedCount(0);
      }, 3400);
      return () => window.clearTimeout(holdTimer);
    }

    const stepDelay = revealedCount.value === 0 ? 2200 : 2400;
    const timer = window.setTimeout(() => {
      setRevealedCount((c) => Math.min(VOTES.length, c + 1));
    }, stepDelay);

    return () => window.clearTimeout(timer);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vref_0(el: any) { const __r: any = (wrapRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_1() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_2() { return (done.value ? '2/3 quorum reached' : 'Deliberating…'); }
function __vf_3() { return (active.value && !done.value); }
function __vh_4($event: any) { return ((e) => e.stopPropagation())($event); }
function __vlist_5() {
  return (VOTES || []).map((vote: any, idx: number) => {
          const isReady = idx < revealedCount.value;
          const isApprove = vote.verdict === 'approve';
          const timing = laggedStagger(idx, VOTES.length, { itemDuration: 0.42 });

          return { __br: 0, vote, idx, isReady, isApprove, timing };
        });
}
function __vh_6($event: any, __r_6: any, idx: any) { return (() => {
                yieldToUser();
                if (!__r_6.isReady) setRevealedCount(__r_6.idx + 1);
              })($event); }
function __vf_7(__r_6: any, idx: any) { return (__agStyle(null, { opacity: 1, y: 0 })); }
function __vf_8(__r_6: any, idx: any) { return (cn(
                        'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                        __r_6.isApprove
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                      )); }
function __vf_9(__r_6: any, idx: any) { return (__agStyle(null, { opacity: 1, scale: 1 })); }
function __vf_10(__r_6: any, idx: any) { return (__r_6.isApprove ? 'Approve' : 'Caution'); }
function __vf_11(__r_6: any, idx: any) { return (12); }
function __vf_12() { return (14); }
function __vf_13() { return (13); }
function __vf_14() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.32, ease: EASE_OUT_FAST } })); }
function __vf_15() { return (done.value
                  ? 'Proceed with statement_timeout guard adopted'
                  : 'Collecting independent verdicts…'); }
function __vf_16() { return (__agStyle(null, { scaleX: quorumPct.value / 100 })); }
</script>

<template>
<div :ref="__vref_0" data-self-autoplay="true" @pointerdown="yieldToUser($event)" :class="__vf_1()"><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><Scale class="h-3.5 w-3.5 text-[var(--fg-subtle)]"></Scale><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Consensus
          </span><span class="text-[11.5px] text-[var(--fg-subtle)]">·</span><BlurSwapLabel :text="__vf_2()" :shimmer="__vf_3()" class="text-[11.5px] text-[var(--fg-subtle)]"></BlurSwapLabel></div><Button size="xs" variant="ghost" @pointerdown="__vh_4($event)" @click="handleRevote($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Re-vote
        </Button></div><div class="surface-inset mb-3 rounded-[8px] px-3 py-2 text-[12px] text-[var(--fg)]">Deploy migration <span class="font-mono-code text-[11.5px]">0042_split_users</span>to
        production?
      </div><div class="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]"><template v-for="(__r_6, idx) in __vlist_5()" :key="idx"><div @click="__vh_6($event, __r_6, idx)" class="cursor-pointer py-2.5" :style="__vf_7(__r_6, idx)"><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="text-[12.5px] font-medium text-[var(--fg)]">{{ __r_6.vote.model }}</span><template v-if="__r_6.isReady"><span :class="__vf_8(__r_6, idx)" :style="__vf_9(__r_6, idx)"><template v-if="__r_6.isApprove"><AnimatedCheck class="h-2.5 w-2.5"></AnimatedCheck></template><template v-else><Minus class="h-2.5 w-2.5"></Minus></template>{{ __vf_10(__r_6, idx) }}</span></template><template v-else><span class="inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><RaySpinner :size="__vf_11(__r_6, idx)" class="text-[var(--fg-muted)]"></RaySpinner><ShimmerText active class="text-[11px]">Evaluating
                      </ShimmerText></span></template></div><template v-if="__r_6.isReady"><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]"><AnimatedCount :value="__r_6.vote.confidence" suffix="%"></AnimatedCount></span></template></div><FoldPanel :open="__r_6.isReady" calm><p class="pt-1.5 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">{{ __r_6.vote.rationale }}</p></FoldPanel></div></template></div><div class="mt-1 border-t border-[var(--hairline)] pt-3"><div class="flex items-center justify-between gap-2 text-[11.5px]"><span class="inline-flex min-w-0 items-center gap-2 font-medium text-[var(--fg)]"><template v-if="done"><DrawCheckCircle checked :size="__vf_12()" class="bg-emerald-500"></DrawCheckCircle></template><template v-else><RaySpinner :size="__vf_13()" class="text-[var(--fg-muted)]"></RaySpinner></template><span :style="__vf_14()">{{ __vf_15() }}</span></span><span class="font-mono-num shrink-0 text-[var(--fg-subtle)]"><AnimatedCount :value="quorumPct" suffix="% agree"></AnimatedCount></span></div><div class="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class="h-full origin-left rounded-full bg-emerald-500/85" :style="__vf_16()"></div></div></div></div>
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

.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-3\.5 { margin-bottom:14px }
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
.h-3 { height:12px }
.w-3 { width:12px }
.mb-3 { margin-bottom:12px }
.rounded-\[8px\] { border-radius:8px }
.px-3 { padding-left:12px;padding-right:12px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-\[12px\] { font-size:12px }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.border-t { border-top:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.cursor-pointer { cursor:pointer }
.py-2\.5 { padding-top:10px;padding-bottom:10px }
.text-\[12\.5px\] { font-size:12.5px }
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.rounded-\[5px\] { border-radius:5px }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-\[10\.5px\] { font-size:10.5px }
.bg-emerald-500\/10 { background-color:rgba(16, 185, 129, 0.1) }
.text-emerald-700 { color:#047857 }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-700 { color:#b45309 }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.gap-1\.5 { gap:6px }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.pt-1\.5 { padding-top:6px }
.leading-relaxed { line-height:1.6 }
.mt-1 { margin-top:4px }
.pt-3 { padding-top:12px }
.min-w-0 { min-width:0 }
.bg-emerald-500 { background-color:#10b981 }
.shrink-0 { flex-shrink:0 }
.mt-2 { margin-top:8px }
.h-\[3px\] { height:3px }
.w-full { width:100% }
.overflow-hidden { overflow:hidden }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.h-full { height:100% }
.bg-emerald-500\/85 { background-color:rgba(16, 185, 129, 0.85) }
</style>
