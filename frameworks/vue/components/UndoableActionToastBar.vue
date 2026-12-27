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
  "Archive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const __subStore = ref<Record<string, any>>({});
const __subRefs: Record<string, { current: any }> = {};
function __useSubRef(k: string, init: any) { if (!__subRefs[k]) __subRefs[k] = { current: init }; return __subRefs[k]; }
function __useSubState<T>(k: string, init: T): [T, (n: any) => void] {
  const val = (k in __subStore.value ? __subStore.value[k] : init) as T;
  const set = (n: any) => { const cur = k in __subStore.value ? __subStore.value[k] : init; __subStore.value = { ...__subStore.value, [k]: typeof n === 'function' ? n(cur) : n }; };
  return [val, set];
}
const Archive = defineComponent({ name: "Archive", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Archive", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Undo2 = defineComponent({ name: "Undo2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Undo2", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
interface AgentRunItem {
  id: string;
  agent: string;
  title: string;
  status: AgentNodeStatus;
  durationSec: number;
  cost: number;
  finishedAgo: string;
  tools: ToolKind[];
}
interface PendingUndo {
  item: AgentRunItem;
  originalIndex: number;
  toastKey: number;
}
interface UndoToastBannerProps {
  agent: string;
  onUndo: () => void;
  onCommit: () => void;
}
const INITIAL_RUNS: AgentRunItem[] = [
  {
    id: 'run-412',
    agent: 'pr-diff-reviewer',
    title: 'PR #412 webhook idempotency audit',
    status: 'done',
    durationSec: 42,
    cost: 0.18,
    finishedAgo: '4m ago',
    tools: ['github', 'code'],
  },
  {
    id: 'run-409',
    agent: 'schema-migrator',
    title: 'Backfill org_usage composite index',
    status: 'done',
    durationSec: 78,
    cost: 0.34,
    finishedAgo: '19m ago',
    tools: ['database', 'terminal'],
  },
  {
    id: 'run-406',
    agent: 'pricing-watcher',
    title: 'Weekly competitor tier snapshot',
    status: 'stopped',
    durationSec: 28,
    cost: 0.09,
    finishedAgo: '41m ago',
    tools: ['browser', 'sheet'],
  },
  {
    id: 'run-402',
    agent: 'incident-triage',
    title: 'Redis p99 latency spike RCA draft',
    status: 'done',
    durationSec: 54,
    cost: 0.26,
    finishedAgo: '1h ago',
    tools: ['slack', 'chart'],
  },
];
const UNDO_DURATION_MS = 5000;
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const toastCounterRef: { current: any } = { current: 0 };
const pendingRef: { current: any } = { current: null };
const runs = ref<AgentRunItem[]>(INITIAL_RUNS) as Ref<AgentRunItem[]>;
const setRuns = (__next: any) => { runs.value = typeof __next === 'function' ? __next(runs.value) : __next; };
const pending = ref<PendingUndo | null>(null) as Ref<PendingUndo | null>;
const setPending = (__next: any) => { pending.value = typeof __next === 'function' ? __next(pending.value) : __next; };
const committedCount = ref(0) as Ref<any>;
const setCommittedCount = (__next: any) => { committedCount.value = typeof __next === 'function' ? __next(committedCount.value) : __next; };
const commitPending = (toastKey: number) => {
    const current = pendingRef.current;
    if (!current || current.toastKey !== toastKey) return;
    pendingRef.current = null;
    setPending(null);
    setCommittedCount((c) => c + 1);
  };
const handleUndo = () => {
    const current = pendingRef.current;
    if (!current) return;
    const { item, originalIndex } = current;
    pendingRef.current = null;
    setPending(null);
    setRuns((prev) => {
      if (prev.some((r) => r.id === item.id)) return prev;
      const next = [...prev];
      const insertAt = Math.min(originalIndex, next.length);
      next.splice(insertAt, 0, item);
      return next;
    });
  };
const handleArchive = (runId: string) => {
    const idx = runs.value.findIndex((r) => r.id === runId);
    if (idx === -1) return;
    const target = runs.value[idx];

    if (pendingRef.current) {
      setCommittedCount((c) => c + 1);
    }

    toastCounterRef.current += 1;
    const nextPending: PendingUndo = {
      item: target,
      originalIndex: idx,
      toastKey: toastCounterRef.current,
    };
    pendingRef.current = nextPending;
    setRuns((prev) => prev.filter((r) => r.id !== runId));
    setPending(nextPending);
  };
const handleRestoreAll = () => {
    pendingRef.current = null;
    setPending(null);
    setCommittedCount(0);
    setRuns(INITIAL_RUNS);
  };
const archivedTotal = computed(() => (INITIAL_RUNS.length - runs.value.length));
watchEffect((onCleanup) => {
  void ([pending.value]); const __cleanup = (() => {
    pendingRef.current = pending.value;
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return ((archivedTotal.value > 0 || committedCount.value > 0)); }
function __vf_2() { return (__agStyle(null, { opacity: 1, scale: 1, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
function __vf_3() { return (runs.value.length > 0); }
function __vf_4(run: any, __idx_4: any) { return (__agStyle(null, {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.2, ease: EASE_OUT_FAST },
                    })); }
function __vf_5(run: any, __idx_4: any) { return (formatDuration(run.durationSec)); }
function __vf_6(run: any, __idx_4: any) { return (defaultFormatCost(run.cost)); }
function __vh_7($event: any, run: any, __idx_4: any) { return (() => handleArchive(run.id))($event); }
function __vf_8(run: any, __idx_4: any) { return (`Archive ${run.title}`); }
function __vf_9() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } })); }
function __vsub_10() {
  const __p: any = { "agent": pending.value.item.agent, "onUndo": handleUndo, "onCommit": () => commitPending(pending.value.toastKey) };
  const agent = __p["agent"];
  const onUndo = __p["onUndo"];
  const onCommit = __p["onCommit"];
  const barRef = __useSubRef("UndoToastBanner:barRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), null);
  const remainingRef = __useSubRef("UndoToastBanner:remainingRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), UNDO_DURATION_MS);
  const pausedRef = __useSubRef("UndoToastBanner:pausedRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), false);
  const onCommitRef = __useSubRef("UndoToastBanner:onCommitRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), onCommit);
  const lastFrameRef = __useSubRef("UndoToastBanner:lastFrameRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), null);
  const [secondsLeft, setSecondsLeft] = __useSubState("UndoToastBanner:secondsLeft:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), () => Math.ceil(UNDO_DURATION_MS / 1000));
  const [paused, setPaused] = __useSubState("UndoToastBanner:paused:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 10), false);
  return { agent, onUndo, onCommit, barRef, remainingRef, pausedRef, onCommitRef, lastFrameRef, secondsLeft, setSecondsLeft, paused, setPaused };
}
function __vh_11($event: any, __sc_11: any) { return (() => __sc_11.setPaused(true))($event); }
function __vh_12($event: any, __sc_11: any) { return (() => __sc_11.setPaused(false))($event); }
function __vf_13(__sc_11: any) { return (__agStyle({ boxShadow: 'var(--shadow-floating)' }, {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.2, ease: EASE_OUT_FAST },
      })); }
function __vf_14(__sc_11: any) { return (__sc_11.paused ? 'paused' : `${__sc_11.secondsLeft}s`); }
function __vh_15($event: any, __sc_11: any) { return (__sc_11.onUndo)($event); }
function __vh_16($event: any, __sc_11: any) { return (__sc_11.onCommit)($event); }
function __vref_17(el: any, __sc_11: any) { const __r: any = (__sc_11.barRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_18(__sc_11: any) { return (__agStyle({ transformOrigin: 'left center', transform: 'scaleX(1)' }, null)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><Archive class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Archive><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Recent Agent Runs
            </span><span class="font-mono-num inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]"><AnimatedCount :value="runs.length"></AnimatedCount></span></div><template v-if="__vf_1()"><div :style="__vf_2()"><Button size="xs" variant="ghost" @click="handleRestoreAll($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Restore all
                </Button></div></template></div><div class="surface-inset relative overflow-hidden"><div class="flex min-h-[216px] flex-col divide-y divide-[var(--hairline)]"><template v-if="__vf_3()"><template v-for="(run, __idx_4) in runs" :key="__idx_4"><div class="group flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]" :style="__vf_4(run, __idx_4)"><div class="min-w-0 flex-1"><div class="flex items-center gap-2"><span class="truncate text-[12px] font-medium text-[var(--fg)]">{{ run.title }}</span><ToolBadgeCluster :tools="run.tools" size="xs"></ToolBadgeCluster></div><div class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--fg-subtle)]"><span class="font-mono-code text-[10.5px] text-[var(--fg-muted)]">{{ run.agent }}</span><span aria-hidden="true">·</span><span class="font-mono-num">{{ __vf_5(run, __idx_4) }}</span><span aria-hidden="true">·</span><span class="font-mono-num">{{ __vf_6(run, __idx_4) }}</span><span aria-hidden="true">·</span><span>{{ run.finishedAgo }}</span></div></div><div class="flex shrink-0 items-center gap-1.5"><StatusPill :status="run.status"></StatusPill><Tooltip content="Archive run"><Button size="icon" variant="ghost" @click="__vh_7($event, run, __idx_4)" :aria-label="__vf_8(run, __idx_4)" class="h-7 w-7 text-[var(--fg-subtle)] opacity-75 transition-opacity group-hover:opacity-100 hover:text-[var(--fg)]"><Archive class="h-3.5 w-3.5"></Archive></Button></Tooltip></div></div></template></template><template v-else><div class="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center" :style="__vf_9()"><div class="flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[var(--fg-subtle)] ring-[0.5px] ring-[var(--hairline)]"><Archive class="h-4 w-4"></Archive></div><div><p class="text-[12px] font-medium text-[var(--fg)]">Inbox cleared</p><p class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">All recent runs have been archived.
                    </p></div><Button size="xs" variant="secondary" @click="handleRestoreAll($event)" class="mt-1"><RotateCcw class="h-3 w-3"></RotateCcw>Restore runs
                  </Button></div></template></div></div><template v-if="pending"><template v-for="__sc_11 in [__vsub_10()]" :key="0"><div @mouseenter="__vh_11($event, __sc_11)" @mouseleave="__vh_12($event, __sc_11)" role="status" aria-live="polite" class="relative mt-2.5 overflow-hidden rounded-[9px] bg-zinc-900 px-3 py-2 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950" :style="__vf_13(__sc_11)"><div class="flex items-center justify-between gap-2.5"><div class="flex min-w-0 items-center gap-2"><span class="truncate text-[11.5px] font-medium">Archived <span class="font-mono-code opacity-80">{{ __sc_11.agent }}</span></span><span class="font-mono-num shrink-0 text-[10.5px] opacity-65"><BlurSwapLabel :text="__vf_14(__sc_11)"></BlurSwapLabel></span></div><div class="flex shrink-0 items-center gap-1"><button type="button" @click="__vh_15($event, __sc_11)" class="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white/14 px-2 text-[11px] font-medium text-white transition-colors hover:bg-white/22 active:scale-[0.985] outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:bg-zinc-950/12 dark:text-zinc-950 dark:hover:bg-zinc-950/20"><Undo2 class="h-3 w-3"></Undo2>Undo
          </button><button type="button" @click="__vh_16($event, __sc_11)" aria-label="Dismiss undo notice" class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] opacity-65 transition-[opacity,background-color] hover:bg-white/10 hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:hover:bg-zinc-950/10"><X class="h-3 w-3"></X></button></div></div><div class="absolute inset-x-0 bottom-0 h-[2px] bg-white/12 dark:bg-zinc-950/12"><div :ref="(el) => __vref_17(el, __sc_11)" class="h-full w-full bg-sky-400 dark:bg-sky-600" :style="__vf_18(__sc_11)"></div></div></div></template></template><div class="mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]"><span>Archive any row to trigger the 5s contextual undo bar</span><span class="font-mono-num">{{ committedCount }}archived</span></div></div>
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
