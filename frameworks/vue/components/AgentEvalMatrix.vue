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
  "ArrowDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUp": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const ArrowDown = defineComponent({ name: "ArrowDown", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowDown", p.class, p.size, p.style); } });
const ArrowUp = defineComponent({ name: "ArrowUp", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUp", p.class, p.size, p.style); } });
const BarChart3 = defineComponent({ name: "BarChart3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BarChart3", p.class, p.size, p.style); } });
const CheckCircle2 = defineComponent({ name: "CheckCircle2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CheckCircle2", p.class, p.size, p.style); } });
const ChevronRight = defineComponent({ name: "ChevronRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ChevronRight", p.class, p.size, p.style); } });
const AlertCircle = defineComponent({ name: "AlertCircle", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("AlertCircle", p.class, p.size, p.style); } });
type SortKey = 'passRate' | 'p95LatencySec' | 'avgCost';
type SortDirection = 'asc' | 'desc';
interface ModelEvalRow {
  id: string;
  model: string;
  provider: string;
  contextWindow: string;
  passRate: number; // percentage 0..100
  p95LatencySec: number; // seconds
  avgCost: number; // USD per run
  avgTurns: number;
  passNote: string;
  failureNote: string;
}
const EVAL_ROWS: ModelEvalRow[] = [
  {
    id: 'opus-5-5',
    model: 'Opus 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 94.2,
    p95LatencySec: 4.8,
    avgCost: 0.18,
    avgTurns: 4.1,
    passNote:
      'Resolved multi-file race condition in worker queue and generated 6 deterministic property tests without hints.',
    failureNote:
      '1 of 20 runs hit turn budget on a deeply nested monorepo AST migration spanning 38 packages.',
  },
  {
    id: 'sonnet-5-5',
    model: 'Sonnet 5.5',
    provider: 'Anthropic',
    contextWindow: '200k ctx',
    passRate: 91.6,
    p95LatencySec: 2.4,
    avgCost: 0.06,
    avgTurns: 4.4,
    passNote:
      'Cleanest tool-call discipline on SQL migration & Stripe idempotency tasks with minimal redundant reads.',
    failureNote:
      'Missed DST midnight rollover edge case in recurring cron scheduler assertion suite.',
  },
  {
    id: 'gpt-6-sui',
    model: 'GPT-6 Sui',
    provider: 'OpenAI',
    contextWindow: '256k ctx',
    passRate: 93.4,
    p95LatencySec: 3.1,
    avgCost: 0.11,
    avgTurns: 3.9,
    passNote:
      'Zero TypeScript strict-generic retries and highest first-pass structured schema conformance.',
    failureNote:
      'Over-abstracted retry backoff utility in billing sync eval, tripping two strict mock call-count checks.',
  },
  {
    id: 'gemini-3-8-pro',
    model: 'Gemini 3.8 Pro',
    provider: 'Google',
    contextWindow: '1M ctx',
    passRate: 89.8,
    p95LatencySec: 1.6,
    avgCost: 0.04,
    avgTurns: 4.7,
    passNote:
      'Fastest full-repo log correlation across 80k-token traces at sub-2s P95 latency and lowest run cost.',
    failureNote:
      'Emitted POSIX shell flag before verifying host OS platform in 2 Windows PowerShell sandbox evals.',
  },
];
const DEFAULT_DIRECTION: Record<SortKey, SortDirection> = {
  passRate: 'desc',
  p95LatencySec: 'asc',
  avgCost: 'asc',
};
const sortKey = ref<SortKey>('passRate') as Ref<SortKey>;
const setSortKey = (__next: any) => { sortKey.value = typeof __next === 'function' ? __next(sortKey.value) : __next; };
const sortDir = ref<SortDirection>('desc') as Ref<SortDirection>;
const setSortDir = (__next: any) => { sortDir.value = typeof __next === 'function' ? __next(sortDir.value) : __next; };
const expandedId = ref<string | null>('opus-5-5') as Ref<string | null>;
const setExpandedId = (__next: any) => { expandedId.value = typeof __next === 'function' ? __next(expandedId.value) : __next; };
const bestValues = computed(() => ((() => {
    return {
      passRate: Math.max(...EVAL_ROWS.map((r) => r.passRate)),
      p95LatencySec: Math.min(...EVAL_ROWS.map((r) => r.p95LatencySec)),
      avgCost: Math.min(...EVAL_ROWS.map((r) => r.avgCost)),
    };
  })()));
const sortedRows = computed(() => ((() => {
    return [...EVAL_ROWS].sort((a, b) => {
      const diff = a[sortKey.value] - b[sortKey.value];
      return sortDir.value === 'asc' ? diff : -diff;
    });
  })()));
const handleSort = (key: SortKey) => {
    if (sortKey.value === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(DEFAULT_DIRECTION[key]);
    }
  };
const renderSortIcon = (key: SortKey) => {
    if (sortKey.value !== key) {
      return (
        h(ArrowDown as any, { class: "h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60" })
      );
    }
    return sortDir.value === 'desc' ? (
      h(ArrowDown as any, { class: "h-2.5 w-2.5 text-[var(--fg)]" })
    ) : (
      h(ArrowUp as any, { class: "h-2.5 w-2.5 text-[var(--fg)]" })
    );
  };
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => handleSort('passRate'))($event); }
function __vf_2() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey.value === 'passRate' && 'text-[var(--fg)]'
              )); }
function __vrh_3() {
  const key: any = ('passRate');
  
  return { key };
}
function __vf_4(__vr_4: any) { return (sortKey.value !== __vr_4.key); }
function __vf_5(__vr_4: any) { return (sortDir.value === 'desc'); }
function __vh_6($event: any) { return (() => handleSort('p95LatencySec'))($event); }
function __vf_7() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey.value === 'p95LatencySec' && 'text-[var(--fg)]'
              )); }
function __vrh_8() {
  const key: any = ('p95LatencySec');
  
  return { key };
}
function __vf_9(__vr_9: any) { return (sortKey.value !== __vr_9.key); }
function __vf_10(__vr_9: any) { return (sortDir.value === 'desc'); }
function __vh_11($event: any) { return (() => handleSort('avgCost'))($event); }
function __vf_12() { return (cn(
                'group inline-flex cursor-pointer items-center justify-end gap-1 transition-colors duration-150 hover:text-[var(--fg)]',
                sortKey.value === 'avgCost' && 'text-[var(--fg)]'
              )); }
function __vrh_13() {
  const key: any = ('avgCost');
  
  return { key };
}
function __vf_14(__vr_14: any) { return (sortKey.value !== __vr_14.key); }
function __vf_15(__vr_14: any) { return (sortDir.value === 'desc'); }
function __vlist_16() {
  return (sortedRows.value || []).map((row: any, __idx: number) => {
              const isExpanded = expandedId.value === row.id;
              const isBestPass = row.passRate === bestValues.value.passRate;
              const isBestLatency = row.p95LatencySec === bestValues.value.p95LatencySec;
              const isBestCost = row.avgCost === bestValues.value.avgCost;

              return { __br: 0, row, isExpanded, isBestPass, isBestLatency, isBestCost, __idx };
            });
}
function __vf_17(__r_17: any, __idx_17: any) { return (cn(
                    'transition-colors duration-150',
                    __r_17.isExpanded
                      ? 'bg-[var(--surface)]'
                      : 'hover:bg-[var(--surface-hover)]'
                  )); }
function __vh_18($event: any, __r_17: any, __idx_17: any) { return (() => setExpandedId(__r_17.isExpanded ? null : __r_17.row.id))($event); }
function __vf_19(__r_17: any, __idx_17: any) { return (__agStyle(null, { rotate: __r_17.isExpanded ? 90 : 0 })); }
function __vf_20(__r_17: any, __idx_17: any) { return (cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_17.isBestPass
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg)]'
                        )); }
function __vf_21(__r_17: any, __idx_17: any) { return (__r_17.row.passRate.toFixed(1)); }
function __vf_22(__r_17: any, __idx_17: any) { return (cn(
                            'h-full rounded-full',
                            __r_17.isBestPass
                              ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                              : 'bg-zinc-400/65 dark:bg-zinc-500/70'
                          )); }
function __vf_23(__r_17: any, __idx_17: any) { return (__agStyle({ width: `${__r_17.row.passRate}%` }, null)); }
function __vf_24(__r_17: any, __idx_17: any) { return (cn(
                          'font-mono-num rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_17.isBestLatency
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )); }
function __vf_25(__r_17: any, __idx_17: any) { return (__r_17.row.p95LatencySec.toFixed(1)); }
function __vf_26(__r_17: any, __idx_17: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[2px] text-[12px] font-medium',
                          __r_17.isBestCost
                            ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                            : 'text-[var(--fg-muted)]'
                        )); }
function __vf_27(__r_17: any, __idx_17: any) { return (__r_17.row.avgTurns.toFixed(1)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5 text-[var(--fg-muted)]"></BarChart3><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Eval Matrix
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· 240 agentic tasks
            </span></div><span class="text-[11px] text-[var(--fg-subtle)]">Click column to sort · row for notes
          </span></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="grid grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 border-b border-[var(--hairline)] px-3.5 py-2 text-[11px] font-medium text-[var(--fg-subtle)]"><span>Model</span><button type="button" @click="__vh_1($event)" :class="__vf_2()">Pass Rate
              <template v-for="__vr_4 in [__vrh_3()]" :key="0"><template v-if="__vf_4(__vr_4)"><ArrowDown class="h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"></ArrowDown></template><template v-else><template v-if="__vf_5(__vr_4)"><ArrowDown class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowDown></template><template v-else><ArrowUp class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowUp></template></template></template></button><button type="button" @click="__vh_6($event)" :class="__vf_7()">P95 Latency
              <template v-for="__vr_9 in [__vrh_8()]" :key="0"><template v-if="__vf_9(__vr_9)"><ArrowDown class="h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"></ArrowDown></template><template v-else><template v-if="__vf_10(__vr_9)"><ArrowDown class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowDown></template><template v-else><ArrowUp class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowUp></template></template></template></button><button type="button" @click="__vh_11($event)" :class="__vf_12()">Avg Cost
              <template v-for="__vr_14 in [__vrh_13()]" :key="0"><template v-if="__vf_14(__vr_14)"><ArrowDown class="h-2.5 w-2.5 opacity-25 transition-opacity group-hover:opacity-60"></ArrowDown></template><template v-else><template v-if="__vf_15(__vr_14)"><ArrowDown class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowDown></template><template v-else><ArrowUp class="h-2.5 w-2.5 text-[var(--fg)]"></ArrowUp></template></template></template></button></div><div class="divide-y divide-[var(--hairline)]"><template v-for="(__r_17, __idx_17) in __vlist_16()" :key="__idx_17"><div :class="__vf_17(__r_17, __idx_17)"><button type="button" @click="__vh_18($event, __r_17, __idx_17)" :aria-expanded="__r_17.isExpanded" class="grid w-full cursor-pointer grid-cols-[minmax(0,1.45fr)_repeat(3,minmax(0,1fr))] items-center gap-2 px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><div class="flex min-w-0 items-center gap-2"><span class="flex shrink-0 text-[var(--fg-subtle)]" :style="__vf_19(__r_17, __idx_17)"><ChevronRight class="h-3.5 w-3.5"></ChevronRight></span><div class="min-w-0"><div class="truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">{{ __r_17.row.model }}</div><div class="truncate text-[10.5px] text-[var(--fg-subtle)]">{{ __r_17.row.provider }}· {{ __r_17.row.contextWindow }}</div></div></div><div class="flex flex-col items-end gap-1"><span :class="__vf_20(__r_17, __idx_17)">{{ __vf_21(__r_17, __idx_17) }}%
                      </span><div class="h-[3px] w-12 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_22(__r_17, __idx_17)" :style="__vf_23(__r_17, __idx_17)"></div></div></div><div class="flex justify-end"><span :class="__vf_24(__r_17, __idx_17)">{{ __vf_25(__r_17, __idx_17) }}s
                      </span></div><div class="flex justify-end"><span :class="__vf_26(__r_17, __idx_17)"><AnimatedCost :value="__r_17.row.avgCost"></AnimatedCost></span></div></button><FoldPanel :open="__r_17.isExpanded"><div class="border-t border-[var(--hairline)] bg-[var(--surface-subtle)] px-3.5 py-3"><div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]"><div class="min-w-0"><div class="flex items-center gap-1.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 class="h-3 w-3 shrink-0"></CheckCircle2>Sample pass
                          </div><p class="mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">{{ __r_17.row.passNote }}</p></div><div class="min-w-0 sm:pl-3"><div class="flex items-center gap-1.5 text-[10.5px] font-medium text-amber-700 dark:text-amber-300"><AlertCircle class="h-3 w-3 shrink-0"></AlertCircle>Sample failure
                          </div><p class="mt-1 text-[11.5px] leading-relaxed text-[var(--fg-muted)]">{{ __r_17.row.failureNote }}</p></div></div><div class="mt-2.5 flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]"><span>Suite: SWE-Agentic v2.4</span><span class="font-mono-num">Avg {{ __vf_27(__r_17, __idx_17) }}turns / run
                        </span></div></div></FoldPanel></div></template></div></div></div>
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

.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.opacity-25 { opacity:0.25 }
.transition-opacity { transition:opacity 150ms ease }
.text-\[var\(--fg\)\] { color:var(--fg) }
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
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.text-\[11px\] { font-size:11px }
.overflow-hidden { overflow:hidden }
.rounded-\[10px\] { border-radius:10px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.grid { display:grid }
.border-b { border-bottom:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.px-3\.5 { padding-left:14px;padding-right:14px }
.py-2 { padding-top:8px;padding-bottom:8px }
.inline-flex { display:inline-flex }
.cursor-pointer { cursor:pointer }
.justify-end { justify-content:flex-end }
.gap-1 { gap:4px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.hover\:text-\[var\(--fg\)\]:hover { color:var(--fg) }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.w-full { width:100% }
.py-2\.5 { padding-top:10px;padding-bottom:10px }
.text-left { text-align:left }
.outline-none { outline:none }
.min-w-0 { min-width:0 }
.shrink-0 { flex-shrink:0 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.text-\[12\.5px\] { font-size:12.5px }
.text-\[10\.5px\] { font-size:10.5px }
.items-end { align-items:flex-end }
.rounded-\[5px\] { border-radius:5px }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[2px\] { padding-top:2px;padding-bottom:2px }
.text-\[12px\] { font-size:12px }
.bg-emerald-500\/\[0\.11\] { background-color:#10b981 }
.text-emerald-700 { color:#047857 }
.h-\[3px\] { height:3px }
.w-12 { width:48px }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
</style>
