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
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Search": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Command": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const AgVNode = (p: { v: any }) => Array.isArray(p.v) ? h(Fragment, null, p.v) : (p.v ?? null);
const __subStore = ref<Record<string, any>>({});
const __subRefs: Record<string, { current: any }> = {};
function __useSubRef(k: string, init: any) { if (!__subRefs[k]) __subRefs[k] = { current: init }; return __subRefs[k]; }
function __useSubState<T>(k: string, init: T): [T, (n: any) => void] {
  const val = (k in __subStore.value ? __subStore.value[k] : init) as T;
  const set = (n: any) => { const cur = k in __subStore.value ? __subStore.value[k] : init; __subStore.value = { ...__subStore.value, [k]: typeof n === 'function' ? n(cur) : n }; };
  return [val, set];
}
const Cpu = defineComponent({ name: "Cpu", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Cpu", p.class, p.size, p.style); } });
const Terminal = defineComponent({ name: "Terminal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Terminal", p.class, p.size, p.style); } });
const Code2 = defineComponent({ name: "Code2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Code2", p.class, p.size, p.style); } });
const Database = defineComponent({ name: "Database", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Database", p.class, p.size, p.style); } });
const Search = defineComponent({ name: "Search", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Search", p.class, p.size, p.style); } });
const Shield = defineComponent({ name: "Shield", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Shield", p.class, p.size, p.style); } });
const Command = defineComponent({ name: "Command", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Command", p.class, p.size, p.style); } });
interface DockTool {
  id: string;
  label: string;
  shortcut: string;
  statusLine: string;
  metric: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeTint: string;
  dotColor: string;
}
interface DockItemProps {
  tool: DockTool;
  pointerX: number | null;
  isActive: boolean;
  onSelect: () => void;
}
const DOCK_TOOLS: DockTool[] = [
  {
    id: 'orchestrator',
    label: 'Orchestrator',
    shortcut: '1',
    statusLine: 'Coordinating 3 parallel agent branches',
    metric: '12ms dispatch',
    Icon: Cpu,
    activeTint: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    shortcut: '2',
    statusLine: 'pnpm test --filter checkout (42/42 green)',
    metric: 'exit 0',
    Icon: Terminal,
    activeTint: 'bg-zinc-900/8 text-zinc-900 dark:bg-white/12 dark:text-zinc-100',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
  },
  {
    id: 'code',
    label: 'Codebase',
    shortcut: '3',
    statusLine: 'Indexed 148 TypeScript modules via AST graph',
    metric: '3 diffs open',
    Icon: Code2,
    activeTint: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
    dotColor: 'bg-violet-500',
  },
  {
    id: 'postgres',
    label: 'Postgres',
    shortcut: '4',
    statusLine: 'Read-only sandbox replica connected (us-east-1)',
    metric: '4.2ms p50',
    Icon: Database,
    activeTint: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-400',
    dotColor: 'bg-cyan-500',
  },
  {
    id: 'search',
    label: 'Web Search',
    shortcut: '5',
    statusLine: 'Grounded 6 primary documentation citations',
    metric: '99.4% trust',
    Icon: Search,
    activeTint: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'guardrails',
    label: 'Guardrails',
    shortcut: '6',
    statusLine: 'Policy v2.4 active · destructive writes gated',
    metric: '0 violations',
    Icon: Shield,
    activeTint: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
];
const MAGNIFY_DISTANCE = 112;
const BASE_SIZE = 38;
const PEAK_SIZE = 52;
const PEAK_LIFT = -5;
const DOT_SPRING = perceptualSpring(0.24, 0);
const READOUT_ENTER = { duration: 0.18, ease: EASE_OUT_FAST };
const READOUT_EXIT = {
  duration: Number((0.18 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};
const activeId = ref<string>('orchestrator') as Ref<string>;
const setActiveId = (__next: any) => { activeId.value = typeof __next === 'function' ? __next(activeId.value) : __next; };
const pointerX = ref<number | null>(null) as Ref<number | null>;
const setPointerX = (__next: any) => { pointerX.value = typeof __next === 'function' ? __next(pointerX.value) : __next; };
const activeTool = computed(() => (DOCK_TOOLS.find((t) => t.id === activeId.value) ?? DOCK_TOOLS[0]));
const ActiveIcon = computed(() => (activeTool.value.Icon));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (cn('h-1.5 w-1.5 rounded-full', activeTool.value.dotColor)); }
function __vf_2() { return (__agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: READOUT_ENTER,
                })); }
function __vf_3() { return (ActiveIcon.value); }
function __vh_4($event: any) { return ((e) => setPointerX(e.clientX))($event); }
function __vh_5($event: any) { return (() => setPointerX(null))($event); }
function __vsub_6(tool: any, __idx_6: any) {
  const __p: any = { "tool": tool, "pointerX": pointerX.value, "isActive": tool.id === activeId.value, "onSelect": () => setActiveId(tool.id) };
  const tool = __p["tool"];
  const pointerX = __p["pointerX"];
  const isActive = __p["isActive"];
  const onSelect = __p["onSelect"];
  const slotRef = __useSubRef("DockItem:slotRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 6), null);
  const size = (targetSize);
  const liftY = (targetLift);
  let proximity = 0;
  if (pointerX !== null && slotRef.current) {
    const bounds = slotRef.current.getBoundingClientRect();
    const center = bounds.x + bounds.width / 2;
    const dist = Math.abs(pointerX - center);
    if (dist < MAGNIFY_DISTANCE) {
      // Smooth raised-cosine proximity curve
      proximity = 0.5 * (1 + Math.cos((dist / MAGNIFY_DISTANCE) * Math.PI));
    }
  }
  const targetSize = BASE_SIZE + (PEAK_SIZE - BASE_SIZE) * proximity;
  const targetLift = PEAK_LIFT * proximity;
  const iconScale = 1 + ((size - BASE_SIZE) / (PEAK_SIZE - BASE_SIZE)) * 0.22;
  const Icon = tool.Icon;
  return { tool, pointerX, isActive, onSelect, slotRef, size, liftY, proximity, targetSize, targetLift, iconScale, Icon };
}
function __vref_7(el: any, __sc_7: any) { const __r: any = (__sc_7.slotRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_8(__sc_7: any) { return (h("span", { class: "inline-flex items-center gap-1.5" }, [h("span", {  }, [__sc_7.tool.label]), h("span", { class: "font-mono-code text-[10px] opacity-65" }, ["⌘", __sc_7.tool.shortcut])])); }
function __vh_9($event: any, __sc_7: any) { return (__sc_7.onSelect)($event); }
function __vf_10(__sc_7: any) { return (cn(
            'relative flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.95] will-change-transform',
            __sc_7.isActive
              ? cn(__sc_7.tool.activeTint, 'shadow-[var(--shadow-hairline)]')
              : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
          )); }
function __vf_11(__sc_7: any) { return (__agStyle({
            width: `${__sc_7.size.toFixed(2)}px`,
            height: `${__sc_7.size.toFixed(2)}px`,
            transform: `translate3d(0, ${__sc_7.liftY.toFixed(2)}px, 0)`,
          }, null)); }
function __vf_12(__sc_7: any) { return (__agStyle({ transform: `scale(${__sc_7.iconScale.toFixed(3)})` }, null)); }
function __vf_13(__sc_7: any) { return (cn('h-1 w-1 rounded-full', __sc_7.tool.dotColor)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Command class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Command><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Magnetic Dock
            </span></div><div class="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span :class="__vf_1()"></span><BlurSwapLabel :text="activeTool.label" class="font-medium text-[var(--fg)]"></BlurSwapLabel><span class="font-mono-num text-[var(--fg-subtle)]">{{ activeTool.metric }}</span></div></div><div class="flex min-h-[208px] flex-col items-center justify-between rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]"><div class="w-full max-w-[360px]"><div class="flex items-center justify-between gap-3 rounded-[8px] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-hairline)]" :style="__vf_2()"><div class="flex min-w-0 items-center gap-2.5"><component :is="__vf_3()" class="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"></component><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{{ activeTool.label }}</p><p class="truncate text-[11px] text-[var(--fg-subtle)]">{{ activeTool.statusLine }}</p></div></div><Kbd class="shrink-0">⌘{{ activeTool.shortcut }}</Kbd></div></div><div class="mt-6 flex flex-col items-center"><div @mousemove="__vh_4($event)" @mouseleave="__vh_5($event)" role="toolbar" aria-label="Agent tools dock" class="flex h-[62px] items-end gap-2 rounded-[14px] bg-[var(--surface-elevated)] px-2.5 pt-2 pb-1.5 shadow-[var(--shadow-floating)]"><template v-for="(tool, __idx_6) in DOCK_TOOLS" :key="__idx_6"><template v-for="__sc_7 in [__vsub_6(tool, __idx_6)]" :key="0"><div :ref="(el) => __vref_7(el, __sc_7)" class="relative flex flex-col items-center"><Tooltip side="top" :content="__vf_8(__sc_7)"><button type="button" @click="__vh_9($event, __sc_7)" :aria-label="__sc_7.tool.label" :aria-pressed="__sc_7.isActive" :class="__vf_10(__sc_7)" :style="__vf_11(__sc_7)"><span class="flex items-center justify-center" :style="__vf_12(__sc_7)"><component :is="__sc_7.Icon" class="h-[17px] w-[17px]"></component></span></button></Tooltip><div class="mt-1.5 flex h-1.5 items-center justify-center"><template v-if="__sc_7.isActive"><span :class="__vf_13(__sc_7)"></span></template></div></div></template></template></div><p class="mt-3 text-[11px] text-[var(--fg-subtle)]">Glide horizontally across icons to magnify · Click to switch active tool
            </p></div></div></div>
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

.bg-sky-500\/10 { background-color:rgba(14, 165, 233, 0.1) }
.text-sky-600 { color:#0284c7 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-zinc-900\/8 { background-color:rgba(24, 24, 27, 0.08) }
.text-zinc-900 { color:#18181b }
.bg-zinc-700 { background-color:#3f3f46 }
.bg-violet-500\/10 { background-color:rgba(139, 92, 246, 0.1) }
.text-violet-600 { color:#7c3aed }
.bg-violet-500 { background-color:#8b5cf6 }
.bg-cyan-500\/10 { background-color:rgba(6, 182, 212, 0.1) }
.text-cyan-700 { color:#0e7490 }
.bg-cyan-500 { background-color:#06b6d4 }
.bg-emerald-500\/10 { background-color:rgba(16, 185, 129, 0.1) }
.text-emerald-600 { color:#059669 }
.bg-emerald-500 { background-color:#10b981 }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-600 { color:#d97706 }
.bg-amber-500 { background-color:#f59e0b }
.relative { position:relative }
.flex { display:flex }
.flex-col { flex-direction:column }
.items-center { align-items:center }
.inline-flex { display:inline-flex }
.gap-1\.5 { gap:6px }
.text-\[10px\] { font-size:10px }
.opacity-65 { opacity:0.65 }
</style>
