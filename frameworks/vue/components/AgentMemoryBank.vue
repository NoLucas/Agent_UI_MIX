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
  "Brain": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pin": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "PinOff": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Brain = defineComponent({ name: "Brain", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Brain", p.class, p.size, p.style); } });
const Pin = defineComponent({ name: "Pin", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Pin", p.class, p.size, p.style); } });
const PinOff = defineComponent({ name: "PinOff", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("PinOff", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Trash2 = defineComponent({ name: "Trash2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Trash2", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
type MemoryCategory = 'all' | 'pinned' | 'episodic' | 'semantic';
type MemoryKind = 'episodic' | 'semantic';
interface MemoryEntry {
  id: string;
  kind: MemoryKind;
  content: string;
  source: string;
  relevance: number; // 0..100
  pinned: boolean;
  updatedAt: string;
}
interface ForgottenRecord {
  entry: MemoryEntry;
  originalIndex: number;
}
const INITIAL_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-stripe-idempotency',
    kind: 'semantic',
    content:
      'Workspace enforces Stripe API v2025-11 with deterministic idempotency keys on every invoice mutation.',
    source: 'PR #489',
    relevance: 96,
    pinned: true,
    updatedAt: '4m ago',
  },
  {
    id: 'mem-acme-signoff',
    kind: 'episodic',
    content:
      'Acme Corp enterprise renewals require Finance approval whenever stacked discounts exceed 18%.',
    source: 'Slack #revops',
    relevance: 92,
    pinned: true,
    updatedAt: '19m ago',
  },
  {
    id: 'mem-pg-replica-lag',
    kind: 'semantic',
    content:
      'Production Postgres read-replica lags primary by ~180ms during daily billing rollup windows.',
    source: 'Runbook',
    relevance: 87,
    pinned: false,
    updatedAt: '2h ago',
  },
  {
    id: 'mem-diff-preference',
    kind: 'episodic',
    content:
      'User prefers minimal unified diffs under 40 lines paired with focused regression tests before merge.',
    source: 'Session #142',
    relevance: 82,
    pinned: false,
    updatedAt: '5h ago',
  },
  {
    id: 'mem-design-tokens',
    kind: 'semantic',
    content:
      'UI kit follows quiet achromatic zinc luminance steps with critically damped spring motion.',
    source: 'AGENTS.md',
    relevance: 76,
    pinned: false,
    updatedAt: '1d ago',
  },
  {
    id: 'mem-eu-webhook-burst',
    kind: 'episodic',
    content:
      'Prior rate-limit alert traced to unbatched webhook retries originating from eu-west-2 worker.',
    source: 'Incident #91',
    relevance: 69,
    pinned: false,
    updatedAt: '2d ago',
  },
];
const TABS: { id: MemoryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'episodic', label: 'Episodic' },
  { id: 'semantic', label: 'Semantic' },
];
const memories = ref<MemoryEntry[]>(INITIAL_MEMORIES) as Ref<MemoryEntry[]>;
const setMemories = (__next: any) => { memories.value = typeof __next === 'function' ? __next(memories.value) : __next; };
const activeTab = ref<MemoryCategory>('all') as Ref<MemoryCategory>;
const setActiveTab = (__next: any) => { activeTab.value = typeof __next === 'function' ? __next(activeTab.value) : __next; };
const forgottenStack = ref<ForgottenRecord[]>([]) as Ref<ForgottenRecord[]>;
const setForgottenStack = (__next: any) => { forgottenStack.value = typeof __next === 'function' ? __next(forgottenStack.value) : __next; };
const showUndoStrip = ref<boolean>(false) as Ref<boolean>;
const setShowUndoStrip = (__next: any) => { showUndoStrip.value = typeof __next === 'function' ? __next(showUndoStrip.value) : __next; };
const lastNoticeText = ref<string>('') as Ref<string>;
const setLastNoticeText = (__next: any) => { lastNoticeText.value = typeof __next === 'function' ? __next(lastNoticeText.value) : __next; };
const counts = computed(() => ((({
      all: memories.value.length,
      pinned: memories.value.filter((m) => m.pinned).length,
      episodic: memories.value.filter((m) => m.kind === 'episodic').length,
      semantic: memories.value.filter((m) => m.kind === 'semantic').length,
    }))));
const visibleMemories = computed(() => ((() => {
    if (activeTab.value === 'all') return memories.value;
    if (activeTab.value === 'pinned') return memories.value.filter((m) => m.pinned);
    return memories.value.filter((m) => m.kind === activeTab.value);
  })()));
const togglePin = (id: string) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };
const forgetEntry = (id: string) => {
    const idx = memories.value.findIndex((m) => m.id === id);
    if (idx === -1) return;
    const target = memories.value[idx];
    setMemories((prev) => prev.filter((m) => m.id !== id));
    setForgottenStack((stack) => [{ entry: target, originalIndex: idx }, ...stack]);
    setLastNoticeText(target.content);
    setShowUndoStrip(true);
  };
const undoLastForget = () => {
    if (forgottenStack.value.length === 0) return;
    const [latest, ...rest] = forgottenStack.value;
    setForgottenStack(rest);
    setMemories((prev) => {
      if (prev.some((m) => m.id === latest.entry.id)) return prev;
      const insertAt = Math.min(latest.originalIndex, prev.length);
      return [...prev.slice(0, insertAt), latest.entry, ...prev.slice(insertAt)];
    });
    if (rest.length === 0) {
      setShowUndoStrip(false);
    } else {
      setLastNoticeText(rest[0].entry.content);
    }
  };
const restoreAll = () => {
    setMemories(INITIAL_MEMORIES);
    setForgottenStack([]);
    setShowUndoStrip(false);
  };
const latestForgotten = computed(() => (forgottenStack.value[0] ?? null));
const undoOpen = computed(() => (showUndoStrip.value && latestForgotten.value !== null));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (forgottenStack.value.length > 0); }
function __vlist_2() {
  return (TABS || []).map((tab: any, __idx: number) => {
            const isActive = activeTab.value === tab.id;
            return { __br: 0, tab, isActive, __idx };
          });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => setActiveTab(__r_3.tab.id))($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                  'relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_3.isActive
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )); }
function __vf_5(__r_3: any, __idx_3: any) { return (counts.value[__r_3.tab.id]); }
function __vf_6() { return (latestForgotten.value?.entry.content ?? lastNoticeText.value); }
function __vf_7() { return (forgottenStack.value.length > 1); }
function __vf_8() { return (forgottenStack.value.length - 1); }
function __vh_9($event: any) { return (() => setShowUndoStrip(false))($event); }
function __vf_10() { return (visibleMemories.value.length > 0); }
function __vlist_11() {
  return (visibleMemories.value || []).map((entry: any, __idx: number) => {
                  const scoreTone =
                    entry.relevance >= 90
                      ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                      : entry.relevance >= 80
                        ? 'bg-sky-500/75 dark:bg-sky-400/75'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75';

                  return { __br: 0, entry, scoreTone, __idx };
                });
}
function __vf_12(__r_12: any, __idx_12: any) { return (__agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      })); }
function __vf_13(__r_12: any, __idx_12: any) { return (cn(
                              'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                              __r_12.entry.kind === 'semantic'
                                ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300'
                                : 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                            )); }
function __vf_14(__r_12: any, __idx_12: any) { return (__r_12.entry.pinned ? 'Unpin memory' : 'Pin memory'); }
function __vh_15($event: any, __r_12: any, __idx_12: any) { return (() => togglePin(__r_12.entry.id))($event); }
function __vf_16(__r_12: any, __idx_12: any) { return (__r_12.entry.pinned ? 'Unpin memory' : 'Pin memory'); }
function __vf_17(__r_12: any, __idx_12: any) { return (cn(
                                'flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                                __r_12.entry.pinned
                                  ? 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                              )); }
function __vh_18($event: any, __r_12: any, __idx_12: any) { return (() => forgetEntry(__r_12.entry.id))($event); }
function __vf_19(__r_12: any, __idx_12: any) { return (cn('h-full rounded-full', __r_12.scoreTone)); }
function __vf_20(__r_12: any, __idx_12: any) { return (__agStyle(null, { width: `${__r_12.entry.relevance}%` })); }
function __vf_21() { return (__agStyle(null, { opacity: 1, transition: { duration: 0.18, ease: EASE_OUT_FAST } })); }
function __vf_22() { return (activeTab.value === 'all' ? '' : `${activeTab.value} `); }
function __vf_23() { return (activeTab.value === 'pinned'
                      ? 'Pin any entry from All to keep it prioritized in prompt context.'
                      : 'Use Restore all or switch categories to inspect stored entries.'); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><Brain class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Brain><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Memory Bank
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· <AnimatedCount :value="memories.length" suffix=" stored"></AnimatedCount></span></div><template v-if="__vf_1()"><Button size="xs" variant="ghost" @click="restoreAll($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Restore all
            </Button></template></div><div role="tablist" aria-label="Memory categories" class="mb-3 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button role="tab" type="button" :aria-selected="__r_3.isActive" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.isActive"><span class="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="relative z-10">{{ __r_3.tab.label }}</span><span class="font-mono-num relative z-10 text-[10px] text-[var(--fg-subtle)]">{{ __vf_5(__r_3, __idx_3) }}</span></button></template></div><FoldPanel :open="undoOpen"><div class="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-muted)] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]"><div class="flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]"><span class="shrink-0 font-medium text-[var(--fg)]">Forgot</span><span class="truncate">&amp;ldquo;{{ __vf_6() }}&amp;rdquo;
              </span><template v-if="__vf_7()"><span class="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">(+{{ __vf_8() }})
                </span></template></div><div class="flex shrink-0 items-center gap-1"><Button size="xs" variant="secondary" @click="undoLastForget($event)">Undo
              </Button><button type="button" aria-label="Dismiss undo bar" @click="__vh_9($event)" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><X class="h-3 w-3"></X></button></div></div></FoldPanel><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="divide-y divide-[var(--hairline)]"><template v-if="__vf_10()"><template v-for="(__r_12, __idx_12) in __vlist_11()" :key="__idx_12"><div class="group px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--surface-hover)]" :style="__vf_12(__r_12, __idx_12)"><div class="flex items-center justify-between gap-2"><div class="flex min-w-0 flex-wrap items-center gap-1.5"><span :class="__vf_13(__r_12, __idx_12)">{{ __r_12.entry.kind }}</span><span class="font-mono-code rounded-[5px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{{ __r_12.entry.source }}</span><span class="text-[10.5px] text-[var(--fg-subtle)]">{{ __r_12.entry.updatedAt }}</span></div><div class="flex shrink-0 items-center gap-1"><Tooltip :content="__vf_14(__r_12, __idx_12)"><button type="button" @click="__vh_15($event, __r_12, __idx_12)" :aria-label="__vf_16(__r_12, __idx_12)" :class="__vf_17(__r_12, __idx_12)"><template v-if="__r_12.entry.pinned"><PinOff class="h-3 w-3"></PinOff></template><template v-else><Pin class="h-3 w-3"></Pin></template></button></Tooltip><Tooltip content="Forget memory"><button type="button" @click="__vh_18($event, __r_12, __idx_12)" aria-label="Forget memory" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 outline-none hover:bg-rose-500/10 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-sky-500/35 dark:hover:text-rose-400"><Trash2 class="h-3 w-3"></Trash2></button></Tooltip></div></div><p class="mt-1.5 text-[12px] leading-relaxed text-[var(--fg)]">{{ __r_12.entry.content }}</p><div class="mt-2.5 flex items-center gap-2.5"><span class="text-[10px] font-medium text-[var(--fg-subtle)]">Relevance
                        </span><div class="h-[3.5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_19(__r_12, __idx_12)" :style="__vf_20(__r_12, __idx_12)"></div></div><span class="font-mono-num w-8 text-right text-[10.5px] font-medium text-[var(--fg-muted)]">{{ __r_12.entry.relevance }}%
                        </span></div></div></template></template><template v-else><div class="flex flex-col items-center justify-center px-4 py-8 text-center" :style="__vf_21()"><p class="text-[12px] font-medium text-[var(--fg-muted)]">No {{ __vf_22() }}memories in view
                  </p><p class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{{ __vf_23() }}</p></div></template></div></div></div>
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
