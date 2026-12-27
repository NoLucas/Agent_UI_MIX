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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Eye": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CircleDot": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
const Compass = defineComponent({ name: "Compass", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Compass", p.class, p.size, p.style); } });
const GitFork = defineComponent({ name: "GitFork", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("GitFork", p.class, p.size, p.style); } });
const Eye = defineComponent({ name: "Eye", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Eye", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Square = defineComponent({ name: "Square", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Square", p.class, p.size, p.style); } });
const Plus = defineComponent({ name: "Plus", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Plus", p.class, p.size, p.style); } });
const CircleDot = defineComponent({ name: "CircleDot", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CircleDot", p.class, p.size, p.style); } });
type RadialActionId = 'approve' | 'steer' | 'fork' | 'inspect' | 'retry' | 'stop';
interface RadialAction {
  id: RadialActionId;
  label: string;
  shortcut: string;
  receipt: string;
  meta: string;
  Icon: React.ComponentType<{ className?: string }>;
  tintBg: string;
  tintFg: string;
  ringTint: string;
  dotColor: string;
}
const RADIAL_ACTIONS: RadialAction[] = [
  {
    id: 'approve',
    label: 'Approve',
    shortcut: 'A',
    receipt: 'Approved staged migration patch · step 4/6',
    meta: 'Signed · 0.4s',
    Icon: Check,
    tintBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    tintFg: 'text-emerald-700 dark:text-emerald-400',
    ringTint: 'rgba(16, 185, 129, 0.34)',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'steer',
    label: 'Steer',
    shortcut: 'S',
    receipt: 'Queued steering note for next tool boundary',
    meta: 'Next step',
    Icon: Compass,
    tintBg: 'bg-sky-500/10 dark:bg-sky-400/14',
    tintFg: 'text-sky-700 dark:text-sky-400',
    ringTint: 'rgba(14, 165, 233, 0.34)',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'fork',
    label: 'Fork',
    shortcut: 'F',
    receipt: 'Branched active run into parallel variant #2',
    meta: 'Branch B',
    Icon: GitFork,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    shortcut: 'I',
    receipt: 'Opened live span waterfall & context window',
    meta: '48.2k tok',
    Icon: Eye,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'retry',
    label: 'Retry',
    shortcut: 'R',
    receipt: 'Replaying tool call from verified checkpoint #12',
    meta: 'Attempt 2',
    Icon: RotateCcw,
    tintBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    tintFg: 'text-amber-700 dark:text-amber-300',
    ringTint: 'rgba(245, 158, 11, 0.34)',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'stop',
    label: 'Stop',
    shortcut: 'X',
    receipt: 'Gracefully paused agent loop after active call',
    meta: 'Halted',
    Icon: Square,
    tintBg: 'bg-rose-500/11 dark:bg-rose-400/15',
    tintFg: 'text-rose-700 dark:text-rose-400',
    ringTint: 'rgba(244, 63, 94, 0.34)',
    dotColor: 'bg-rose-500',
  },
];
const WHEEL_RADIUS = 88;
const STAGE_CENTER = 138;
function getRadialCoords(index: number, total: number, radius: number) {
  const angleRad = ((index * (360 / total) - 90) * Math.PI) / 180;
  return {
    x: Math.round(Math.cos(angleRad) * radius * 10) / 10,
    y: Math.round(Math.sin(angleRad) * radius * 10) / 10,
  };
}
const stageRef: { current: any } = { current: null };
const open = ref(false) as Ref<any>;
const setOpen = (__next: any) => { open.value = typeof __next === 'function' ? __next(open.value) : __next; };
const selectedId = ref<RadialActionId | null>(null) as Ref<RadialActionId | null>;
const setSelectedId = (__next: any) => { selectedId.value = typeof __next === 'function' ? __next(selectedId.value) : __next; };
const hoveredId = ref<RadialActionId | null>(null) as Ref<RadialActionId | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const selectedAction = computed(() => (RADIAL_ACTIONS.find((a) => a.id === selectedId.value) ?? null));
const hoveredAction = computed(() => (RADIAL_ACTIONS.find((a) => a.id === hoveredId.value) ?? null));
const hoveredIndex = computed(() => (hoveredAction.value ? RADIAL_ACTIONS.indexOf(hoveredAction.value) : -1));
const hoveredCoords = computed(() => (hoveredIndex.value >= 0 ? getRadialCoords(hoveredIndex.value, RADIAL_ACTIONS.length, WHEEL_RADIUS) : null));
const handleSelect = (action: RadialAction) => {
    setSelectedId(action.id);
    setHoveredId(null);
    setOpen(false);
  };
const handleReset = () => {
    setSelectedId(null);
    setHoveredId(null);
    setOpen(false);
  };
const ActiveIcon = computed(() => (selectedAction.value?.Icon ?? Plus));
watchEffect((onCleanup) => {
  void ([open.value]); const __cleanup = (() => {
    if (!open.value) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setHoveredId(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = RADIAL_ACTIONS.find((a) => a.shortcut === key);
      if (matched) {
        e.preventDefault();
        setSelectedId(matched.id);
        setHoveredId(null);
        setOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-150',
                  open.value
                    ? hoveredAction.value?.dotColor ?? 'bg-sky-500'
                    : selectedAction.value?.dotColor ?? 'bg-zinc-400 dark:bg-zinc-500'
                )); }
function __vf_2() { return (open.value ? hoveredAction.value?.label ?? 'Select action' : selectedAction.value?.label ?? 'Ready'); }
function __vref_3(el: any) { const __r: any = (stageRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_4() { return (__agStyle({ height: STAGE_CENTER * 2 }, null)); }
function __vf_5() { return (STAGE_CENTER * 2); }
function __vf_6() { return (STAGE_CENTER * 2); }
function __vf_7() { return (`0 0 ${STAGE_CENTER * 2} ${STAGE_CENTER * 2}`); }
function __vf_8() { return (40); }
function __vf_9() { return (__agStyle({ transformOrigin: `${STAGE_CENTER}px ${STAGE_CENTER}px` }, {
                  scale: open.value ? 1 : 0.62,
                  opacity: open.value ? 0.9 : 0,
                })); }
function __vf_10() { return (open.value && hoveredCoords.value && hoveredAction.value); }
function __vf_11() { return (STAGE_CENTER + hoveredCoords.value.x * 0.72); }
function __vf_12() { return (STAGE_CENTER + hoveredCoords.value.y * 0.72); }
function __vf_13() { return (__agStyle(null, {
                      opacity: 1,
                      pathLength: 1,
                      transition: { duration: 0.16, ease: EASE_OUT_FAST },
                    })); }
function __vlist_14() {
  return (RADIAL_ACTIONS || []).map((action: any, index: number) => {
                  const coords = getRadialCoords(index, RADIAL_ACTIONS.length, WHEEL_RADIUS);
                  const Icon = action.Icon;
                  const isSelected = selectedId.value === action.id;
                  const isHovered = hoveredId.value === action.id;

                  return { __br: 0, action, index, coords, Icon, isSelected, isHovered };
                });
}
function __vf_15(__r_15: any, index: any) { return (__agStyle(null, {
                        opacity: 1,
                        x: __r_15.coords.x,
                        y: __r_15.coords.y,
                        scale: 1,
                        transition: {
                          ...SPRING_CRISP,
                          delay: staggerFrom(__r_15.index, RADIAL_ACTIONS.length, {
                            from: 'first',
                            step: 0.018,
                            maxDelay: 0.1,
                          }),
                        },
                      })); }
function __vh_16($event: any, __r_15: any, index: any) { return (() => handleSelect(__r_15.action))($event); }
function __vh_17($event: any, __r_15: any, index: any) { return (() => setHoveredId(__r_15.action.id))($event); }
function __vh_18($event: any, __r_15: any, index: any) { return (() => setHoveredId((prev) => (prev === __r_15.action.id ? null : prev)))($event); }
function __vh_19($event: any, __r_15: any, index: any) { return (() => setHoveredId(__r_15.action.id))($event); }
function __vh_20($event: any, __r_15: any, index: any) { return (() => setHoveredId((prev) => (prev === __r_15.action.id ? null : prev)))($event); }
function __vf_21(__r_15: any, index: any) { return (cn(
                            'flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition-[color,box-shadow] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-sky-500/40',
                            __r_15.isHovered || __r_15.isSelected
                              ? cn(__r_15.action.tintFg, 'shadow-[var(--shadow-floating)]')
                              : 'text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] group-hover:text-[var(--fg)]'
                          )); }
function __vf_22(__r_15: any, index: any) { return (cn(
                              'flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150',
                              __r_15.isHovered || __r_15.isSelected ? cn(__r_15.action.tintBg, __r_15.action.tintFg) : 'bg-transparent'
                            )); }
function __vf_23(__r_15: any, index: any) { return (cn(
                            'pointer-events-none mt-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium leading-3 tracking-[-0.01em] transition-colors duration-150',
                            __r_15.isHovered || __r_15.isSelected
                              ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                              : 'text-[var(--fg-subtle)] group-hover:text-[var(--fg)]'
                          )); }
function __vh_24($event: any) { return (() => {
                setOpen((prev) => !prev);
                setHoveredId(null);
              })($event); }
function __vf_25() { return (open.value ? 'Close quick action wheel' : 'Open quick action wheel'); }
function __vf_26() { return (cn(
                'relative z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                open.value
                  ? 'bg-zinc-900 text-white shadow-[var(--shadow-floating)] dark:bg-zinc-100 dark:text-zinc-950'
                  : selectedAction.value
                    ? cn('bg-[var(--surface)] shadow-[var(--shadow-card-hover)]', selectedAction.value.tintFg)
                    : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:shadow-[var(--shadow-card-hover)]'
              )); }
function __vf_27() { return (__agStyle(null, { rotate: open.value ? 45 : 0 })); }
function __vf_28() { return (ActiveIcon.value); }
function __vf_29() { return (open.value && hoveredAction.value); }
function __vf_30() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
function __vf_31() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        hoveredAction.value.tintBg,
                        hoveredAction.value.tintFg
                      )); }
function __vf_32() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })); }
function __vf_33() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        selectedAction.value.tintBg,
                        selectedAction.value.tintFg
                      )); }
function __vf_34() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
function __vf_35() { return (open.value
                      ? 'Choose an action around the wheel or press Esc'
                      : 'Click the center node to bloom 6 quick actions'); }
function __vf_36() { return (open.value ? 'Esc' : 'Click'); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><CircleDot class="h-3.5 w-3.5 text-[var(--fg-muted)]"></CircleDot><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Radial Context Menu
            </span></div><div class="flex items-center gap-1.5"><template v-if="selectedAction"><Button size="xs" variant="ghost" @click="handleReset($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template><span class="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span :class="__vf_1()"></span><span class="font-medium text-[var(--fg)]">{{ __vf_2() }}</span></span></div></div><div :ref="__vref_3" class="surface-inset flex flex-col items-center justify-between rounded-[10px] px-4 pb-4 pt-3 shadow-[var(--shadow-hairline)]"><div class="relative flex w-full items-center justify-center" :style="__vf_4()"><svg :width="__vf_5()" :height="__vf_6()" :viewBox="__vf_7()" class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible" aria-hidden="true"><circle :cx="STAGE_CENTER" :cy="STAGE_CENTER" :r="__vf_8()" fill="none" stroke="var(--hairline)" strokeWidth="1" /><circle :cx="STAGE_CENTER" :cy="STAGE_CENTER" :r="WHEEL_RADIUS" fill="none" stroke="var(--hairline-strong)" strokeDasharray="2 4" strokeWidth="1" :style="__vf_9()" /><template v-if="__vf_10()"><line :x1="STAGE_CENTER" :y1="STAGE_CENTER" :x2="__vf_11()" :y2="__vf_12()" :stroke="hoveredAction.ringTint" strokeWidth="1.5" strokeLinecap="round" :style="__vf_13()" /></template></svg><template v-if="open"><template v-for="(__r_15, index) in __vlist_14()" :key="index"><div class="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2" :style="__vf_15(__r_15, index)"><button type="button" @click="__vh_16($event, __r_15, index)" @mouseenter="__vh_17($event, __r_15, index)" @mouseleave="__vh_18($event, __r_15, index)" @focus="__vh_19($event, __r_15, index)" @blur="__vh_20($event, __r_15, index)" :aria-label="__r_15.action.label" class="group relative flex cursor-pointer flex-col items-center outline-none"><span :class="__vf_21(__r_15, index)"><span :class="__vf_22(__r_15, index)"><component :is="__r_15.Icon" class="h-[15px] w-[15px]"></component></span></span><span :class="__vf_23(__r_15, index)">{{ __r_15.action.label }}</span></button></div></template></template><button type="button" @click="__vh_24($event)" :aria-expanded="open" :aria-label="__vf_25()" :class="__vf_26()"><span class="flex items-center justify-center" :style="__vf_27()"><template v-if="open"><Plus class="h-[18px] w-[18px]"></Plus></template><template v-else><component :is="__vf_28()" class="h-[17px] w-[17px]"></component></template></span></button></div><div class="mt-1 w-full max-w-[388px]"><template v-if="__vf_29()"><div class="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" :style="__vf_30()"><div class="flex min-w-0 items-center gap-2"><span :class="__vf_31()"><component :is="hoveredAction.value.Icon" class="h-3.5 w-3.5"></component></span><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{{ hoveredAction.label }}</p><p class="truncate text-[11px] text-[var(--fg-subtle)]">{{ hoveredAction.receipt }}</p></div></div><Kbd class="shrink-0">{{ hoveredAction.shortcut }}</Kbd></div></template><template v-else><template v-if="selectedAction"><div class="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" :style="__vf_32()"><div class="flex min-w-0 items-center gap-2"><span :class="__vf_33()"><component :is="selectedAction.value.Icon" class="h-3.5 w-3.5"></component></span><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{{ selectedAction.label }}dispatched
                      </p><p class="truncate text-[11px] text-[var(--fg-muted)]">{{ selectedAction.receipt }}</p></div></div><span class="font-mono-num shrink-0 rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">{{ selectedAction.meta }}</span></div></template><template v-else><div class="flex items-center justify-between gap-2 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" :style="__vf_34()"><span class="text-[11.5px] text-[var(--fg-muted)]">{{ __vf_35() }}</span><Kbd>{{ __vf_36() }}</Kbd></div></template></template></div></div></div>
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

.bg-emerald-500\/12 { background-color:rgba(16, 185, 129, 0.12) }
.text-emerald-700 { color:#047857 }
.bg-emerald-500 { background-color:#10b981 }
.bg-sky-500\/10 { background-color:rgba(14, 165, 233, 0.1) }
.text-sky-700 { color:#0369a1 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.text-\[var\(--fg\)\] { color:var(--fg) }
.bg-zinc-600 { background-color:#52525b }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-700 { color:#b45309 }
.bg-amber-500 { background-color:#f59e0b }
.bg-rose-500\/11 { background-color:rgba(244, 63, 94, 0.11) }
.text-rose-700 { color:#be123c }
.bg-rose-500 { background-color:#f43f5e }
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
.gap-1\.5 { gap:6px }
.h-3 { height:12px }
.w-3 { width:12px }
.inline-flex { display:inline-flex }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.text-\[11px\] { font-size:11px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.bg-zinc-400 { background-color:#a1a1aa }
.rounded-\[10px\] { border-radius:10px }
.px-4 { padding-left:16px;padding-right:16px }
.pb-4 { padding-bottom:16px }
.pt-3 { padding-top:12px }
.relative { position:relative }
.w-full { width:100% }
.justify-center { justify-content:center }
</style>
