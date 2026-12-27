<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
type ToolKind = 'github' | 'terminal' | 'search' | 'browser' | 'code' | 'doc' | 'sheet' | 'slides' | 'database' | 'slack' | 'mail' | 'stripe' | 'crm' | 'shield' | 'chart' | 'sparkle';
interface AgentTraceStep { id: string; kind: 'thought' | 'tool' | 'output'; label: string; detail?: string; tool?: ToolKind; durationMs?: number; }
type AgentNodeStatus = 'running' | 'done' | 'needs-you' | 'failed' | 'queued' | 'stopped';
type TreeResolveAction = 'approve' | 'reject' | 'retry' | 'dismiss';
interface TreeAgent { id: string; name: string; model: string; task: string; status: AgentNodeStatus; cost: number; startedAt?: number; finishedAt?: number; durationSec?: number; tokens?: { input: number; output: number }; tools?: ToolKind[]; ask?: string; error?: string; trace?: AgentTraceStep[]; children?: TreeAgent[]; }
interface AgentTreeProps { root: TreeAgent; collapsed?: string[]; defaultCollapsed?: string[]; onCollapsedChange?: (collapsed: string[]) => void; onResolve?: (agent: TreeAgent, action: TreeResolveAction) => void; onSelect?: (agent: TreeAgent) => void; now?: number; formatCost?: (amount: number) => string; title?: string; className?: string; }
type LaneTaskStatus = 'done' | 'running' | 'needs-you' | 'failed';
interface LaneTask { id: string; title: string; startMin: number; endMin: number; status: LaneTaskStatus; tools?: ToolKind[]; cost?: number; ask?: string; summary?: string; }
interface AgentLane { id: string; name: string; model: string; tasks: LaneTask[]; }
interface AgentLanesProps { lanes: AgentLane[]; windowMinutes?: number; onWindowChange?: (minutes: number) => void; onSelectTask?: (lane: AgentLane, task: LaneTask) => void; onResolveTask?: (lane: AgentLane, task: LaneTask, action: 'approve' | 'dismiss') => void; title?: string; className?: string; }
type PlanStepStatus = 'pending' | 'running' | 'done' | 'failed' | 'skipped';
interface PlanStep { id: string; title: string; status: PlanStepStatus; durationSec?: number; error?: string; tools?: ToolKind[]; }
type PlanPhase = 'review' | 'running' | 'stopped' | 'done' | 'cancelled';
interface AgentPlanProps { title: string; estimatedTime?: string; steps: PlanStep[]; phase: PlanPhase; elapsedSec?: number; onRun?: () => void; onCancel?: () => void; onRetryStep?: (stepId: string) => void; onSkipStep?: (stepId: string) => void; onRunAgain?: () => void; onEditStep?: (stepId: string, title: string) => void; onRemoveStep?: (stepId: string) => void; onAddStep?: (title: string) => void; className?: string; }
interface DelegateTask { id: string; title: string; estimatedMin: number; estimatedCost: number; tools?: ToolKind[]; }
interface DelegateAgent { id: string; name: string; model: string; activeTask?: DelegateTask; queuedTasks: DelegateTask[]; activeRemainingMin?: number; }
interface DelegateBoardProps { unassigned: DelegateTask[]; agents: DelegateAgent[]; autoAssign: boolean; onAutoAssignChange: (enabled: boolean) => void; onAssignTask: (taskId: string, agentId: string) => void; onUnassignTask?: (taskId: string, agentId: string) => void; onAddTask?: (title: string) => void; now?: number; formatCost?: (amount: number) => string; className?: string; }
type SteeringNoteState = 'queued' | 'picked-up' | 'interrupted';
interface SteeringNote { id: string; text: string; state: SteeringNoteState; attachedStepId?: string; createdAt?: number; }
interface SteeringStep { id: string; title: string; adaptedTitle?: string; status: 'done' | 'running' | 'pending'; durationSec?: number; }
interface AgentSteeringProps { title: string; model: string; status: 'running' | 'done' | 'paused'; elapsedSec: number; steps: SteeringStep[]; notes: SteeringNote[]; onQueueNote: (text: string) => void; onInterruptNote: (text: string) => void; onPromoteQueuedNote: (noteId: string) => void; onRemoveQueuedNote: (noteId: string) => void; onReset?: () => void; className?: string; }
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
  "PieChart": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const PieChart = defineComponent({ name: "PieChart", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("PieChart", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
interface ToolSlice {
  id: string;
  label: string;
  tool: ToolKind;
  pct: number;
  calls: number;
  avgMs: number;
  color: string;
}
const SLICES: ToolSlice[] = [
  {
    id: 'code',
    label: 'Code',
    tool: 'code',
    pct: 38,
    calls: 4712,
    avgMs: 310,
    color: 'var(--chart-blue)',
  },
  {
    id: 'search',
    label: 'Search',
    tool: 'search',
    pct: 27,
    calls: 3348,
    avgMs: 440,
    color: 'var(--chart-violet)',
  },
  {
    id: 'stripe',
    label: 'Stripe',
    tool: 'stripe',
    pct: 19,
    calls: 2356,
    avgMs: 185,
    color: 'var(--chart-magenta)',
  },
  {
    id: 'db',
    label: 'DB',
    tool: 'database',
    pct: 16,
    calls: 1984,
    avgMs: 48,
    color: 'var(--chart-green)',
  },
];
const TOTAL_CALLS = SLICES.reduce((sum, s) => sum + s.calls, 0);
const SVG_SIZE = 168;
const CENTER = SVG_SIZE / 2;
const RADIUS = 62;
const STROKE_BASE = 16;
const STROKE_ACTIVE = 20;
const INNER_KNOCKOUT_R = RADIUS - STROKE_BASE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const hoveredId = ref<string | null>(null) as Ref<string | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const pinnedId = ref<string | null>(null) as Ref<string | null>;
const setPinnedId = (__next: any) => { pinnedId.value = typeof __next === 'function' ? __next(pinnedId.value) : __next; };
const replayNonce = ref(0) as Ref<any>;
const setReplayNonce = (__next: any) => { replayNonce.value = typeof __next === 'function' ? __next(replayNonce.value) : __next; };
const activeSlice = computed(() => (((activeId.value ? SLICES.find((s) => s.id === activeId.value) ?? null : null))));
const segments = computed(() => ((() => {
    let cumulativePct = 0;
    return SLICES.map((slice, index) => {
      const startAngle = -90 + (cumulativePct / 100) * 360;
      const rad = (startAngle * Math.PI) / 180;
      cumulativePct += slice.pct;
      const arcLength = (slice.pct / 100) * CIRCUMFERENCE;
      const targetOffset = CIRCUMFERENCE - arcLength;
      const innerR = INNER_KNOCKOUT_R - 1;
      const outerR = RADIUS + STROKE_ACTIVE / 2 + 2;

      return {
        ...slice,
        index,
        startAngle,
        targetOffset,
        sepX1: CENTER + innerR * Math.cos(rad),
        sepY1: CENTER + innerR * Math.sin(rad),
        sepX2: CENTER + outerR * Math.cos(rad),
        sepY2: CENTER + outerR * Math.sin(rad),
      };
    });
  })()));
const activeId = computed(() => (hoveredId.value ?? pinnedId.value));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vh_2($event: any) { return (() => {
            setPinnedId(null);
            setReplayNonce((n) => n + 1);
          })($event); }
function __vh_3($event: any) { return (() => setHoveredId(null))($event); }
function __vf_4() { return (`0 0 ${SVG_SIZE} ${SVG_SIZE}`); }
function __vlist_5() {
  return (segments.value || []).map((seg: any, __idx: number) => {
              const isActive = activeId.value === seg.id;
              const isDimmed = activeId.value !== null && !isActive;
              const { delay } = laggedStagger(seg.index, segments.value.length, {
                lagRatio: 0.14,
                itemDuration: 0.4,
                maxTotalDelay: 0.2,
              });

              return { __br: 0, seg, isActive, isDimmed, delay, __idx };
            });
}
function __vf_6(__r_6: any, __idx_6: any) { return (`rotate(${__r_6.seg.startAngle} ${CENTER} ${CENTER})`); }
function __vh_7($event: any, __r_6: any, __idx_6: any) { return (() => setHoveredId(__r_6.seg.id))($event); }
function __vh_8($event: any, __r_6: any, __idx_6: any) { return (() => setPinnedId((prev) => (prev === __r_6.seg.id ? null : __r_6.seg.id)))($event); }
function __vf_9(__r_6: any, __idx_6: any) { return (__agStyle(null, {
                    strokeDashoffset: __r_6.seg.targetOffset,
                    strokeWidth: __r_6.isActive ? STROKE_ACTIVE : STROKE_BASE,
                    opacity: __r_6.isDimmed ? 0.36 : 1,
                  })); }
function __vf_10(seg: any, __idx_10: any) { return (2.75); }
function __vf_11() { return (INNER_KNOCKOUT_R - 5.5); }
function __vf_12() { return (0.75); }
function __vf_13() { return (activeSlice.value ? activeSlice.value.pct : TOTAL_CALLS); }
function __vf_14() { return (activeSlice.value ? '%' : ''); }
function __vf_15() { return (__agStyle({ backgroundColor: activeSlice.value.color }, null)); }
function __vf_16() { return (activeSlice.value ? activeSlice.value.label : 'Total calls'); }
function __vf_17() { return (activeSlice.value
                ? `${activeSlice.value.calls.toLocaleString('en-US')} runs`
                : 'Last 24h'); }
function __vlist_18() {
  return (SLICES || []).map((slice: any, __idx: number) => {
            const isActive = activeId.value === slice.id;
            const isDimmed = activeId.value !== null && !isActive;
            const isPinned = pinnedId.value === slice.id;

            return { __br: 0, slice, isActive, isDimmed, isPinned, __idx };
          });
}
function __vh_19($event: any, __r_19: any, __idx_19: any) { return (() => setHoveredId(__r_19.slice.id))($event); }
function __vh_20($event: any, __r_19: any, __idx_19: any) { return (() => setHoveredId(__r_19.slice.id))($event); }
function __vh_21($event: any, __r_19: any, __idx_19: any) { return (() => setHoveredId(null))($event); }
function __vh_22($event: any, __r_19: any, __idx_19: any) { return (() => setPinnedId((prev) => (prev === __r_19.slice.id ? null : __r_19.slice.id)))($event); }
function __vf_23(__r_19: any, __idx_19: any) { return (cn(
                  'group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  __r_19.isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-hover)]/70'
                )); }
function __vf_24(__r_19: any, __idx_19: any) { return (__agStyle(null, { opacity: __r_19.isDimmed ? 0.42 : 1 })); }
function __vf_25(__r_19: any, __idx_19: any) { return (__agStyle({ backgroundColor: __r_19.slice.color }, null)); }
function __vf_26(__r_19: any, __idx_19: any) { return ([__r_19.slice.tool]); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><PieChart class="h-3.5 w-3.5" :style="__vf_1()"></PieChart><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Tool Invocation Share
          </span></div><Button size="xs" variant="ghost" @click="__vh_2($event)" aria-label="Replay donut segments"><RotateCcw class="h-3 w-3"></RotateCcw>Replay
        </Button></div><div class="flex flex-col items-center gap-5 sm:flex-row sm:items-center" @mouseleave="__vh_3($event)"><div class="relative flex shrink-0 items-center justify-center"><svg :width="SVG_SIZE" :height="SVG_SIZE" :viewBox="__vf_4()" class="overflow-visible" role="img" aria-label="Tool invocation share donut chart"><circle :cx="CENTER" :cy="CENTER" :r="RADIUS" fill="none" stroke="var(--chart-grid)" :strokeWidth="STROKE_BASE" /><template v-for="(__r_6, __idx_6) in __vlist_5()" :key="__idx_6"><circle :cx="CENTER" :cy="CENTER" :r="RADIUS" fill="none" :stroke="__r_6.seg.color" :strokeDasharray="CIRCUMFERENCE" strokeLinecap="butt" :transform="__vf_6(__r_6, __idx_6)" @mouseenter="__vh_7($event, __r_6, __idx_6)" @click="__vh_8($event, __r_6, __idx_6)" class="cursor-pointer" :style="__vf_9(__r_6, __idx_6)" /></template><g pointerEvents="none" aria-hidden="true"><template v-for="(seg, __idx_10) in segments" :key="__idx_10"><line :x1="seg.sepX1" :y1="seg.sepY1" :x2="seg.sepX2" :y2="seg.sepY2" stroke="var(--surface)" :strokeWidth="__vf_10(seg, __idx_10)" strokeLinecap="butt" /></template><circle :cx="CENTER" :cy="CENTER" :r="INNER_KNOCKOUT_R" fill="var(--surface)" /><circle :cx="CENTER" :cy="CENTER" :r="__vf_11()" fill="none" stroke="var(--chart-grid)" :strokeWidth="__vf_12()" vectorEffect="non-scaling-stroke" /></g></svg><div class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"><div class="text-[21px] font-semibold leading-none tracking-[-0.03em] text-[var(--fg)]"><AnimatedCount :value="__vf_13()" :suffix="__vf_14()"></AnimatedCount></div><div class="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><template v-if="activeSlice"><span class="h-1.5 w-1.5 rounded-full transition-colors duration-150" :style="__vf_15()"></span></template><BlurSwapLabel :text="__vf_16()"></BlurSwapLabel></div><div class="font-mono-num mt-0.5 text-[10px] text-[var(--fg-subtle)]">{{ __vf_17() }}</div></div></div><div class="surface-inset flex w-full flex-1 flex-col divide-y divide-[var(--hairline)] overflow-hidden"><template v-for="(__r_19, __idx_19) in __vlist_18()" :key="__idx_19"><button type="button" :aria-pressed="__r_19.isPinned" @mouseenter="__vh_19($event, __r_19, __idx_19)" @focus="__vh_20($event, __r_19, __idx_19)" @blur="__vh_21($event, __r_19, __idx_19)" @click="__vh_22($event, __r_19, __idx_19)" :class="__vf_23(__r_19, __idx_19)" :style="__vf_24(__r_19, __idx_19)"><div class="flex items-center gap-2"><span class="h-2 w-2 shrink-0 rounded-full transition-transform duration-150 group-hover:scale-110" :style="__vf_25(__r_19, __idx_19)"></span><ToolBadgeCluster :tools="__vf_26(__r_19, __idx_19)" size="xs" :withTooltips="false"></ToolBadgeCluster><span class="text-[12px] font-medium text-[var(--fg)]">{{ __r_19.slice.label }}</span><template v-if="__r_19.isPinned"><span class="rounded-full bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[9.5px] font-medium text-[var(--fg-subtle)]">Pinned
                    </span></template></div><div class="font-mono-num flex items-baseline gap-2.5"><span class="text-[10.5px] text-[var(--fg-subtle)]">{{ __r_19.slice.avgMs }}ms
                  </span><span class="w-8 text-right text-[12px] font-medium text-[var(--fg)]">{{ __r_19.slice.pct }}%
                  </span></div></button></template></div></div></div>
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
.mb-4 { margin-bottom:16px }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.h-3 { height:12px }
.w-3 { width:12px }
.gap-5 { gap:20px }
.relative { position:relative }
.shrink-0 { flex-shrink:0 }
.justify-center { justify-content:center }
</style>
