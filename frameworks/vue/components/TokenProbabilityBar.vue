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
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const BarChart3 = defineComponent({ name: "BarChart3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BarChart3", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
interface CandidateToken {
  token: string;
  prob: number;
  logprob: number;
}
interface SentenceToken {
  id: string;
  text: string;
  candidates: readonly CandidateToken[];
}
const TOKENS: readonly SentenceToken[] = [
  {
    id: 't0',
    text: 'Run',
    candidates: [
      { token: 'Run', prob: 0.914, logprob: -0.09 },
      { token: 'Execute', prob: 0.052, logprob: -2.96 },
      { token: 'Apply', prob: 0.023, logprob: -3.77 },
      { token: 'Wrap', prob: 0.011, logprob: -4.51 },
    ],
  },
  {
    id: 't1',
    text: 'the',
    candidates: [
      { token: 'the', prob: 0.962, logprob: -0.04 },
      { token: 'each', prob: 0.021, logprob: -3.86 },
      { token: 'this', prob: 0.012, logprob: -4.42 },
      { token: 'all', prob: 0.005, logprob: -5.3 },
    ],
  },
  {
    id: 't2',
    text: 'migration',
    candidates: [
      { token: 'migration', prob: 0.846, logprob: -0.17 },
      { token: 'schema', prob: 0.091, logprob: -2.4 },
      { token: 'backfill', prob: 0.044, logprob: -3.12 },
      { token: 'cutover', prob: 0.019, logprob: -3.96 },
    ],
  },
  {
    id: 't3',
    text: 'inside',
    candidates: [
      { token: 'inside', prob: 0.724, logprob: -0.32 },
      { token: 'within', prob: 0.198, logprob: -1.62 },
      { token: 'under', prob: 0.051, logprob: -2.98 },
      { token: 'as', prob: 0.027, logprob: -3.61 },
    ],
  },
  {
    id: 't4',
    text: 'an',
    candidates: [
      { token: 'an', prob: 0.885, logprob: -0.12 },
      { token: 'a', prob: 0.096, logprob: -2.34 },
      { token: 'one', prob: 0.014, logprob: -4.27 },
      { token: 'our', prob: 0.005, logprob: -5.3 },
    ],
  },
  {
    id: 't5',
    text: 'atomic',
    candidates: [
      { token: 'atomic', prob: 0.642, logprob: -0.44 },
      { token: 'idempotent', prob: 0.218, logprob: -1.52 },
      { token: 'isolated', prob: 0.094, logprob: -2.36 },
      { token: 'explicit', prob: 0.046, logprob: -3.08 },
    ],
  },
  {
    id: 't6',
    text: 'transaction',
    candidates: [
      { token: 'transaction', prob: 0.938, logprob: -0.06 },
      { token: 'block', prob: 0.034, logprob: -3.38 },
      { token: 'batch', prob: 0.019, logprob: -3.96 },
      { token: 'step', prob: 0.009, logprob: -4.71 },
    ],
  },
  {
    id: 't7',
    text: 'before',
    candidates: [
      { token: 'before', prob: 0.781, logprob: -0.25 },
      { token: 'prior', prob: 0.118, logprob: -2.14 },
      { token: 'then', prob: 0.067, logprob: -2.7 },
      { token: 'to', prob: 0.034, logprob: -3.38 },
    ],
  },
  {
    id: 't8',
    text: 'shifting',
    candidates: [
      { token: 'shifting', prob: 0.486, logprob: -0.72 },
      { token: 'routing', prob: 0.274, logprob: -1.29 },
      { token: 'cutting', prob: 0.158, logprob: -1.85 },
      { token: 'serving', prob: 0.082, logprob: -2.5 },
    ],
  },
  {
    id: 't9',
    text: 'traffic.',
    candidates: [
      { token: 'traffic.', prob: 0.903, logprob: -0.1 },
      { token: 'reads.', prob: 0.056, logprob: -2.88 },
      { token: 'writes.', prob: 0.029, logprob: -3.54 },
      { token: 'load.', prob: 0.012, logprob: -4.42 },
    ],
  },
];
function confidenceTone(prob: number): {
  chip: string;
  bar: string;
  badge: string;
} {
  if (prob >= 0.8) {
    return {
      chip: 'bg-emerald-500/[0.1] text-emerald-900 dark:bg-emerald-400/14 dark:text-emerald-200',
      bar: 'bg-emerald-500/75 dark:bg-emerald-400/75',
      badge: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (prob >= 0.55) {
    return {
      chip: 'bg-amber-500/[0.12] text-amber-900 dark:bg-amber-400/15 dark:text-amber-200',
      bar: 'bg-amber-500/80 dark:bg-amber-400/80',
      badge: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    chip: 'bg-rose-500/[0.11] text-rose-900 dark:bg-rose-400/16 dark:text-rose-200',
    bar: 'bg-rose-500/75 dark:bg-rose-400/75',
    badge: 'text-rose-700 dark:text-rose-300',
  };
}
const selectedId = ref<string>('t5') as Ref<string>;
const setSelectedId = (__next: any) => { selectedId.value = typeof __next === 'function' ? __next(selectedId.value) : __next; };
const overrides = ref<Record<string, number>>({}) as Ref<Record<string, number>>;
const setOverrides = (__next: any) => { overrides.value = typeof __next === 'function' ? __next(overrides.value) : __next; };
const decodedSentence = computed(() => ((TOKENS.map((tok) => tok.candidates[overrides.value[tok.id] ?? 0].token).join(' '))));
const selectedToken = computed(() => (TOKENS.find((t) => t.id === selectedId.value) ?? TOKENS[5]));
const chosenCandidateIdx = computed(() => (overrides.value[selectedToken.value.id] ?? 0));
const chosenCandidate = computed(() => (selectedToken.value.candidates[chosenCandidateIdx.value]));
const hasOverrides = computed(() => (Object.keys(overrides.value).length > 0));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => setOverrides({}))($event); }
function __vlist_2() {
  return (TOKENS || []).map((tok: any, __idx: number) => {
                const active = tok.id === selectedToken.value.id;
                const candIdx = overrides.value[tok.id] ?? 0;
                const currentCand = tok.candidates[candIdx];
                const tone = confidenceTone(currentCand.prob);

                return { __br: 0, tok, active, candIdx, currentCand, tone, __idx };
              });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => setSelectedId(__r_3.tok.id))($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                      'relative cursor-pointer rounded-[6px] px-1.5 py-[2px] text-[13px] font-medium transition-opacity duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.98]',
                      __r_3.tone.chip
                    )); }
function __vf_5() { return (cn('font-medium', confidenceTone(chosenCandidate.value.prob).badge)); }
function __vf_6() { return ((chosenCandidate.value.prob * 100).toFixed(1)); }
function __vf_7() { return (chosenCandidate.value.logprob.toFixed(2)); }
function __vf_8() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
function __vlist_9() {
  return (selectedToken.value.candidates || []).map((cand: any, idx: number) => {
                  const isChosen = idx === chosenCandidateIdx.value;
                  const pct = cand.prob * 100;
                  const tone = confidenceTone(cand.prob);

                  return { __br: 0, cand, idx, isChosen, pct, tone };
                });
}
function __vh_10($event: any, __r_10: any, idx: any) { return (() =>
                        setOverrides((prev) => {
                          if (__r_10.idx === 0) {
                            const next = { ...prev };
                            delete next[selectedToken.value.id];
                            return next;
                          }
                          return { ...prev, [selectedToken.value.id]: __r_10.idx };
                        }))($event); }
function __vf_11(__r_10: any, idx: any) { return (cn(
                        'group flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                        __r_10.isChosen
                          ? 'bg-[var(--surface)] shadow-[var(--shadow-hairline)]'
                          : 'hover:bg-[var(--surface-hover)]'
                      )); }
function __vf_12(__r_10: any, idx: any) { return (__r_10.idx + 1); }
function __vf_13(__r_10: any, idx: any) { return (cn(
                            'h-full rounded-full',
                            __r_10.isChosen ? __r_10.tone.bar : 'bg-zinc-400/50 dark:bg-zinc-500/55'
                          )); }
function __vf_14(__r_10: any, idx: any) { return (__agStyle(null, { width: `${Math.max(2, __r_10.pct)}%` })); }
function __vf_15(__r_10: any, idx: any) { return (__r_10.pct.toFixed(1)); }
function __vf_16(__r_10: any, idx: any) { return (__r_10.cand.logprob.toFixed(2)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5 text-[var(--fg-muted)]"></BarChart3><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Token Logprobs
            </span><span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-subtle)]">top-4 · T=0.2
            </span></div><div class="flex items-center gap-2"><template v-if="hasOverrides"><Button size="xs" variant="ghost" @click="__vh_1($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template><template v-else><div class="hidden items-center gap-2 text-[10.5px] text-[var(--fg-subtle)] sm:flex"><span class="inline-flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500/75"></span>&amp;ge;80%
                </span><span class="inline-flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-amber-500/80"></span>55–79%
                </span><span class="inline-flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-rose-500/75"></span>&amp;lt;55%
                </span></div></template><CopyMorphButton :text="decodedSentence" size="xs"></CopyMorphButton></div></div><div class="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]"><div class="p-3.5"><div class="flex flex-wrap items-center gap-x-1 gap-y-1.5 leading-normal"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button type="button" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.active"><span class="pointer-events-none absolute -inset-[2px] rounded-[7px] shadow-[0_0_0_1.5px_var(--fg)]"></span></template><span class="relative z-10">{{ __r_3.currentCand.token }}</span></button></template></div></div><div class="surface-hairline-row bg-[var(--surface)]/55 p-3.5"><div class="mb-2.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="text-[11px] text-[var(--fg-subtle)]">Selected token</span><span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11.5px] font-medium text-[var(--fg)]">·{{ chosenCandidate.token }}</span></div><div class="font-mono-num flex items-center gap-2 text-[11px] text-[var(--fg-subtle)]"><span>p=
                  <strong :class="__vf_5()">{{ __vf_6() }}%
                  </strong></span><span>logp {{ __vf_7() }}</span></div></div><div class="flex flex-col gap-1" :style="__vf_8()"><template v-for="(__r_10, idx) in __vlist_9()" :key="idx"><button type="button" @click="__vh_10($event, __r_10, idx)" :class="__vf_11(__r_10, idx)"><span class="font-mono-num w-3.5 text-[10.5px] text-[var(--fg-subtle)]">{{ __vf_12(__r_10, idx) }}</span><span class="font-mono-code w-[92px] shrink-0 truncate text-[11.5px] font-medium text-[var(--fg)]">·{{ __r_10.cand.token }}</span><div class="relative h-[5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_13(__r_10, idx)" :style="__vf_14(__r_10, idx)"></div></div><span class="font-mono-num w-11 shrink-0 text-right text-[11.5px] font-medium text-[var(--fg)]">{{ __vf_15(__r_10, idx) }}%
                      </span><span class="font-mono-num hidden w-11 shrink-0 text-right text-[10.5px] text-[var(--fg-subtle)] sm:inline">{{ __vf_16(__r_10, idx) }}</span></button></template></div></div></div></div>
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

.block { display:block }
.bg-emerald-500\/\[0\.1\] { background-color:#10b981 }
.bg-emerald-500\/75 { background-color:rgba(16, 185, 129, 0.75) }
.text-emerald-700 { color:#047857 }
.bg-amber-500\/\[0\.12\] { background-color:#f59e0b }
.bg-amber-500\/80 { background-color:rgba(245, 158, 11, 0.8) }
.text-amber-700 { color:#b45309 }
.bg-rose-500\/\[0\.11\] { background-color:#f43f5e }
.bg-rose-500\/75 { background-color:rgba(244, 63, 94, 0.75) }
.text-rose-700 { color:#be123c }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-3\.5 { margin-bottom:14px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.rounded-\[5px\] { border-radius:5px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-\[10\.5px\] { font-size:10.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.h-3 { height:12px }
.w-3 { width:12px }
.hidden { display:none }
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.rounded-full { border-radius:9999px }
.overflow-hidden { overflow:hidden }
.rounded-\[10px\] { border-radius:10px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.p-3\.5 { padding:14px }
.gap-x-1 { column-gap:4px }
.gap-y-1\.5 { row-gap:6px }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.rounded-\[6px\] { border-radius:6px }
.py-\[2px\] { padding-top:2px;padding-bottom:2px }
.transition-opacity { transition:opacity 150ms ease }
.duration-150 { transition-duration:150ms }
.outline-none { outline:none }
.pointer-events-none { pointer-events:none }
.absolute { position:absolute }
.rounded-\[7px\] { border-radius:7px }
.shadow-\[0_0_0_1\.5px_var\(--fg\)\] { box-shadow:0 0 0 1.5px var(--fg) }
.z-10 { z-index:10 }
.bg-\[var\(--surface\)\]\/55 { background-color:rgba(255, 255, 255, 0.55) }
.mb-2\.5 { margin-bottom:10px }
.text-\[11px\] { font-size:11px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.text-\[11\.5px\] { font-size:11.5px }
.w-full { width:100% }
.gap-2\.5 { gap:10px }
.px-2 { padding-left:8px;padding-right:8px }
.py-1\.5 { padding-top:6px;padding-bottom:6px }
.text-left { text-align:left }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.w-\[92px\] { width:92px }
.shrink-0 { flex-shrink:0 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.h-\[5px\] { height:5px }
.flex-1 { flex:1 1 0% }
</style>
