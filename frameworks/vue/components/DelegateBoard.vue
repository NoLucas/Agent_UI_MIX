<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string; unassigned?: any; agents?: any; autoAssign?: any; onAutoAssignChange?: any; onAssignTask?: any; onUnassignTask?: any; onAddTask?: any; now?: any; formatCost?: any }>();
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
type DragStartEvent = any; type DragOverEvent = any; type DragEndEvent = any;
const PointerSensor = 'PointerSensor'; const KeyboardSensor = 'KeyboardSensor';
function closestCorners() { return []; }
function useSensor(s: any, opts?: any) { return { s, opts }; }
function useSensors(...list: any[]) { return list; }
function useDraggable(cfg: any) { return { attributes: { 'data-draggable-id': cfg?.id }, listeners: {}, setNodeRef: (_el: any) => {}, transform: null, isDragging: false }; }
function useDroppable(cfg: any) { return { isOver: false, setNodeRef: (_el: any) => {}, active: null, over: null, node: { current: null }, rect: { current: null }, data: cfg }; }
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "LayoutGrid": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GripVertical": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const LayoutGrid = defineComponent({ name: "LayoutGrid", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("LayoutGrid", p.class, p.size, p.style); } });
const GripVertical = defineComponent({ name: "GripVertical", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("GripVertical", p.class, p.size, p.style); } });
const CheckCircle2 = defineComponent({ name: "CheckCircle2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CheckCircle2", p.class, p.size, p.style); } });
const Plus = defineComponent({ name: "Plus", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Plus", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
const ArrowRight = defineComponent({ name: "ArrowRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowRight", p.class, p.size, p.style); } });
const UNASSIGNED_ZONE_ID = '__unassigned__';
function formatFinishClock(baseNowMs: number, addMinutes: number): string {
  const d = new Date(baseNowMs + addMinutes * 60_000);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}
function getAgentBusyMinutes(agent: DelegateAgent): number {
  const active = agent.activeTask ? (agent.activeRemainingMin ?? agent.activeTask.estimatedMin) : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedMin, 0);
  return active + queued;
}
function getAgentQueueCost(agent: DelegateAgent): number {
  const active = agent.activeTask ? agent.activeTask.estimatedCost : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedCost, 0);
  return active + queued;
}
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}
const unassigned = computed(() => props.unassigned !== undefined ? props.unassigned : (undefined));
const agents = computed(() => props.agents !== undefined ? props.agents : (undefined));
const autoAssign = computed(() => props.autoAssign !== undefined ? props.autoAssign : (undefined));
const onAutoAssignChange = computed(() => props.onAutoAssignChange !== undefined ? props.onAutoAssignChange : (undefined));
const onAssignTask = computed(() => props.onAssignTask !== undefined ? props.onAssignTask : (undefined));
const onUnassignTask = computed(() => props.onUnassignTask !== undefined ? props.onUnassignTask : (undefined));
const onAddTask = computed(() => props.onAddTask !== undefined ? props.onAddTask : (undefined));
const now = computed(() => props.now !== undefined ? props.now : (Date.now()));
const formatCost = computed(() => props.formatCost !== undefined ? props.formatCost : (defaultFormatCost));
const activeDrag = ref<{
    task: DelegateTask;
    sourceAgentId: string | null;
  } | null>(null) as Ref<{
    task: DelegateTask;
    sourceAgentId: string | null;
  } | null>;
const setActiveDrag = (__next: any) => { activeDrag.value = typeof __next === 'function' ? __next(activeDrag.value) : __next; };
const overZoneId = ref<string | null>(null) as Ref<string | null>;
const setOverZoneId = (__next: any) => { overZoneId.value = typeof __next === 'function' ? __next(overZoneId.value) : __next; };
const quickAssignTaskId = ref<string | null>(null) as Ref<string | null>;
const setQuickAssignTaskId = (__next: any) => { quickAssignTaskId.value = typeof __next === 'function' ? __next(quickAssignTaskId.value) : __next; };
const newTaskTitle = ref('') as Ref<any>;
const setNewTaskTitle = (__next: any) => { newTaskTitle.value = typeof __next === 'function' ? __next(newTaskTitle.value) : __next; };
const totalQueueCost = computed(() => ((agents.value.reduce((sum, a) => sum + getAgentQueueCost(a), 0))));
const __der_36 = computed(() => (useDroppable({
    id: UNASSIGNED_ZONE_ID,
  })));
const setUnassignedDropRef = computed(() => (__der_36.value as any).setUnassignedDropRef);
const isOverUnassigned = computed(() => (__der_36.value as any).isOverUnassigned);
const sensors = computed(() => (useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  )));
const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { task: DelegateTask; sourceAgentId: string | null }
      | undefined;
    if (data?.task) {
      setActiveDrag(data);
    }
    setQuickAssignTaskId(null);
  };
const handleDragOver = (event: DragOverEvent) => {
    setOverZoneId(event.over ? String(event.over.id) : null);
  };
const handleDragEnd = (event: DragEndEvent) => {
    const { over } = event;
    if (over && activeDrag.value) {
      const targetId = String(over.id);
      if (targetId === UNASSIGNED_ZONE_ID) {
        if (activeDrag.value.sourceAgentId && onUnassignTask.value) {
          onUnassignTask.value(activeDrag.value.task.id, activeDrag.value.sourceAgentId);
        }
      } else if (targetId !== activeDrag.value.sourceAgentId) {
        if (activeDrag.value.sourceAgentId && onUnassignTask.value) {
          onUnassignTask.value(activeDrag.value.task.id, activeDrag.value.sourceAgentId);
        }
        onAssignTask.value(activeDrag.value.task.id, targetId);
      }
    }
    setActiveDrag(null);
    setOverZoneId(null);
  };
const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.value.trim();
    if (!trimmed) return;
    onAddTask.value?.(trimmed);
    setNewTaskTitle('');
  };
const returningToUnassigned = computed(() => (Boolean(
    activeDrag.value?.sourceAgentId && (isOverUnassigned.value || overZoneId.value === UNASSIGNED_ZONE_ID)
  )));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (autoAssign.value
                  ? 'New tasks route to the first free agent'
                  : 'Drag tasks onto or between agents'); }
function __vref_2(el: any) { const __r: any = (setUnassignedDropRef.value); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_3() { return (cn(
                'flex flex-col rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 md:col-span-5',
                returningToUnassigned.value
                  ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.5)]'
                  : 'bg-[var(--surface-subtle)]'
              )); }
function __vf_4() { return (unassigned.value.length === 0); }
function __vf_5() { return (__agStyle(null, { opacity: 1 })); }
function __vf_6() { return (returningToUnassigned.value ? 'Drop to unassign' : 'Everything is handed out'); }
function __vsub_7(task: any, __idx_7: any) {
  const __p: any = { "task": task, "formatCost": formatCost.value, "agents": agents.value, "quickOpen": quickAssignTaskId.value === task.id, "onToggleQuick": () =>
                          setQuickAssignTaskId((prev) => (prev === task.id ? null : task.id)), "onQuickAssign": (agentId) => {
                          onAssignTask.value(task.id, agentId);
                          setQuickAssignTaskId(null);
                        } };
  const task = __p["task"];
  const formatCost = __p["formatCost"];
  const agents = __p["agents"];
  const quickOpen = __p["quickOpen"];
  const onToggleQuick = __p["onToggleQuick"];
  const onQuickAssign = __p["onQuickAssign"];
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: null as string | null },
  });
  return { task, formatCost, agents, quickOpen, onToggleQuick, onQuickAssign, attributes, listeners, setNodeRef, isDragging };
}
function __vref_8(el: any, __sc_8: any) { const __r: any = (__sc_8.setNodeRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_9(__sc_8: any) { return (__agStyle(null, { opacity: 1, y: 0 })); }
function __vsub_10(__sc_8: any) {
  const __p: any = { "task": __sc_8.task, "formatCost": __sc_8.formatCost, "isDragging": __sc_8.isDragging, "agents": __sc_8.agents, "quickOpen": __sc_8.quickOpen, "onToggleQuick": __sc_8.onToggleQuick, "onQuickAssign": __sc_8.onQuickAssign };
  const task = __p["task"];
  const formatCost = __p["formatCost"];
  const isOverlay = __p["isOverlay"];
  const isDragging = __p["isDragging"];
  const agents = __p["agents"];
  const quickOpen = __p["quickOpen"];
  const onToggleQuick = __p["onToggleQuick"];
  const onQuickAssign = __p["onQuickAssign"];
  return { task, formatCost, isOverlay, isDragging, agents, quickOpen, onToggleQuick, onQuickAssign };
}
function __vf_11(__sc_11: any) { return (cn(
      'group relative rounded-[9px] bg-[var(--surface)] px-3 py-2.5 transition-shadow duration-150 select-none',
      __sc_11.isOverlay
        ? 'scale-[1.015] cursor-grabbing'
        : __sc_11.isDragging
          ? 'opacity-30'
          : 'cursor-grab shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] active:cursor-grabbing'
    )); }
function __vf_12(__sc_11: any) { return (__agStyle(__sc_11.isOverlay ? { boxShadow: 'var(--shadow-drag)' } : undefined, null)); }
function __vf_13(__sc_11: any) { return (!__sc_11.isOverlay); }
function __vf_14(__sc_11: any) { return (__sc_11.formatCost(__sc_11.task.estimatedCost)); }
function __vf_15(__sc_11: any) { return (!__sc_11.isOverlay && __sc_11.onToggleQuick); }
function __vh_16($event: any, __sc_11: any) { return ((e) => {
                e.stopPropagation();
                __sc_11.onToggleQuick();
              })($event); }
function __vf_17(__sc_11: any) { return (Boolean(!__sc_11.isOverlay && __sc_11.quickOpen && __sc_11.agents && __sc_11.onQuickAssign)); }
function __vf_18(__sc_11: any) { return (__sc_11.agents && __sc_11.onQuickAssign); }
function __vh_19($event: any, __sc_11: any, a: any, __idx_19: any) { return ((e) => {
                e.stopPropagation();
                __sc_11.onQuickAssign(a.id);
              })($event); }
function __vh_20($event: any) { return ((e) => setNewTaskTitle(e.target.value))($event); }
function __vf_21() { return (newTaskTitle.value.trim()); }
function __vsub_22(agent: any, __idx_22: any) {
  const __p: any = { "agent": agent, "draggingTask": activeDrag.value?.task, "draggingSourceAgentId": activeDrag.value?.sourceAgentId ?? null, "isActiveDropTarget": overZoneId.value === agent.id, "now": now.value, "formatCost": formatCost.value, "onUnassignTask": onUnassignTask.value };
  const agent = __p["agent"];
  const draggingTask = __p["draggingTask"];
  const draggingSourceAgentId = __p["draggingSourceAgentId"];
  const isActiveDropTarget = __p["isActiveDropTarget"];
  const now = __p["now"];
  const formatCost = __p["formatCost"];
  const onUnassignTask = __p["onUnassignTask"];
  const { setNodeRef, isOver } = useDroppable({ id: agent.id });
  const isDifferentTarget = draggingTask && draggingSourceAgentId !== agent.id;
  const highlighted = Boolean((isOver || isActiveDropTarget) && isDifferentTarget);
  const busyMin = getAgentBusyMinutes(agent);
  const isFree = busyMin === 0;
  const previewBusyMin = draggingTask ? busyMin + draggingTask.estimatedMin : busyMin;
  return { agent, draggingTask, draggingSourceAgentId, isActiveDropTarget, now, formatCost, onUnassignTask, setNodeRef, isOver, isDifferentTarget, highlighted, busyMin, isFree, previewBusyMin };
}
function __vref_23(el: any, __sc_23: any) { const __r: any = (__sc_23.setNodeRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_24(__sc_23: any) { return (cn(
        'rounded-[9px] px-3.5 py-2.5 transition-[background-color,box-shadow] duration-150',
        __sc_23.highlighted
          ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.55)] dark:bg-sky-400/[0.09]'
          : 'bg-[var(--surface-subtle)]'
      )); }
function __vf_25(__sc_23: any) { return (initialsOf(__sc_23.agent.name)); }
function __vf_26(__sc_23: any) { return (__sc_23.highlighted && __sc_23.draggingTask); }
function __vf_27(__sc_23: any) { return (__sc_23.formatCost(__sc_23.draggingTask.estimatedCost)); }
function __vf_28(__sc_23: any) { return (' '); }
function __vf_29(__sc_23: any) { return (formatFinishClock(__sc_23.now, __sc_23.previewBusyMin)); }
function __vf_30(__sc_23: any) { return (formatFinishClock(__sc_23.now, __sc_23.busyMin)); }
function __vf_31(__sc_23: any) { return ((__sc_23.agent.activeTask || __sc_23.agent.queuedTasks.length > 0 || __sc_23.highlighted)); }
function __vsub_32(__sc_23: any, qt: any, __idx_32: any) {
  const __p: any = { "task": qt, "agentId": __sc_23.agent.id, "onUnassign": __sc_23.onUnassignTask ? () => __sc_23.onUnassignTask(qt.id, __sc_23.agent.id) : undefined };
  const task = __p["task"];
  const agentId = __p["agentId"];
  const onUnassign = __p["onUnassign"];
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: agentId },
  });
  return { task, agentId, onUnassign, attributes, listeners, setNodeRef, isDragging };
}
function __vref_33(el: any, __sc_33: any) { const __r: any = (__sc_33.setNodeRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_34(__sc_33: any) { return (__agStyle(null, { opacity: __sc_33.isDragging ? 0.3 : 1, scale: 1 })); }
function __vf_35(__sc_33: any) { return (__sc_33.task.tools?.slice(0, 1)); }
function __vh_36($event: any, __sc_33: any) { return ((e) => {
            e.stopPropagation();
            __sc_33.onUnassign();
          })($event); }
function __vf_37(__sc_33: any) { return (`Return ${__sc_33.task.title} to unassigned`); }
function __vf_38(__sc_23: any) { return (__sc_23.highlighted && __sc_23.draggingTask); }
function __vf_39(__sc_23: any) { return (__agStyle(null, { opacity: 1, scale: 1 })); }
function __vsub_40() {
  const __p: any = { "task": activeDrag.value.task, "formatCost": formatCost.value, "isOverlay": true };
  const task = __p["task"];
  const formatCost = __p["formatCost"];
  const isOverlay = __p["isOverlay"];
  const isDragging = __p["isDragging"];
  const agents = __p["agents"];
  const quickOpen = __p["quickOpen"];
  const onToggleQuick = __p["onToggleQuick"];
  const onQuickAssign = __p["onQuickAssign"];
  return { task, formatCost, isOverlay, isDragging, agents, quickOpen, onToggleQuick, onQuickAssign };
}
function __vf_41(__sc_41: any) { return (cn(
      'group relative rounded-[9px] bg-[var(--surface)] px-3 py-2.5 transition-shadow duration-150 select-none',
      __sc_41.isOverlay
        ? 'scale-[1.015] cursor-grabbing'
        : __sc_41.isDragging
          ? 'opacity-30'
          : 'cursor-grab shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] active:cursor-grabbing'
    )); }
function __vf_42(__sc_41: any) { return (__agStyle(__sc_41.isOverlay ? { boxShadow: 'var(--shadow-drag)' } : undefined, null)); }
function __vf_43(__sc_41: any) { return (!__sc_41.isOverlay); }
function __vf_44(__sc_41: any) { return (__sc_41.formatCost(__sc_41.task.estimatedCost)); }
function __vf_45(__sc_41: any) { return (!__sc_41.isOverlay && __sc_41.onToggleQuick); }
function __vh_46($event: any, __sc_41: any) { return ((e) => {
                e.stopPropagation();
                __sc_41.onToggleQuick();
              })($event); }
function __vf_47(__sc_41: any) { return (Boolean(!__sc_41.isOverlay && __sc_41.quickOpen && __sc_41.agents && __sc_41.onQuickAssign)); }
function __vf_48(__sc_41: any) { return (__sc_41.agents && __sc_41.onQuickAssign); }
function __vh_49($event: any, __sc_41: any, a: any, __idx_49: any) { return ((e) => {
                e.stopPropagation();
                __sc_41.onQuickAssign(a.id);
              })($event); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-baseline gap-2"><span class="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]"><LayoutGrid class="h-3.5 w-3.5 text-[var(--fg-muted)]"></LayoutGrid>Delegate
              </span><span class="text-[12px] text-[var(--fg-subtle)]">{{ __vf_1() }}</span></div><div class="inline-flex items-center gap-2 select-none"><span class="text-[12px] text-[var(--fg-muted)]">Auto</span><SpringSwitch :checked="autoAssign" :onCheckedChange="onAutoAssignChange" aria-label="Auto assign tasks"></SpringSwitch></div></div><div class="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12"><div :ref="__vref_2" :class="__vf_3()"><div class="mb-2.5 flex items-center justify-between px-0.5"><span class="text-[11.5px] font-medium text-[var(--fg-muted)]">Unassigned</span><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]"><AnimatedCount :value="unassigned.length"></AnimatedCount></span></div><div class="flex flex-1 flex-col gap-2"><template v-if="__vf_4()"><div class="flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-[var(--hairline-strong)] py-8 text-center" :style="__vf_5()"><CheckCircle2 class="mb-1.5 h-4 w-4 text-emerald-500/80"></CheckCircle2><p class="text-[12px] text-[var(--fg-subtle)]">{{ __vf_6() }}</p></div></template><template v-else><template v-for="(task, __idx_7) in unassigned" :key="__idx_7"><template v-for="__sc_8 in [__vsub_7(task, __idx_7)]" :key="0"><div :ref="(el) => __vref_8(el, __sc_8)" v-bind="__sc_8.listeners" v-bind="__sc_8.attributes" :style="__vf_9(__sc_8)"><template v-for="__sc_11 in [__vsub_10(__sc_8)]" :key="0"><div :class="__vf_11(__sc_11)" :style="__vf_12(__sc_11)"><div class="flex items-start gap-1.5"><GripVertical class="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] opacity-40 transition-opacity group-hover:opacity-80"></GripVertical><div class="min-w-0 flex-1"><div class="text-[12.5px] font-medium leading-snug text-[var(--fg)]">{{ __sc_11.task.title }}</div><div class="mt-1.5 flex items-center justify-between gap-2"><div class="font-mono-num flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)]"><ToolBadgeCluster :tools="__sc_11.task.tools" size="xs" :withTooltips="__vf_13(__sc_11)"></ToolBadgeCluster><span>~{{ __sc_11.task.estimatedMin }}m</span><span>·</span><span>{{ __vf_14(__sc_11) }}</span></div><template v-if="__vf_15(__sc_11)"><button type="button" @click="__vh_16($event, __sc_11)" class="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 opacity-0 transition-opacity hover:bg-sky-500/10 group-hover:opacity-100 focus:opacity-100 dark:text-sky-400">Assign
              <ArrowRight class="h-2.5 w-2.5"></ArrowRight></button></template></div></div></div><FoldPanel :open="__vf_17(__sc_11)"><template v-if="__vf_18(__sc_11)"><div class="mt-2 flex flex-wrap gap-1 border-t border-[var(--hairline)] pt-2"><template v-for="(a, __idx_19) in __sc_11.agents" :key="__idx_19"><button type="button" @click="__vh_19($event, __sc_11, a, __idx_19)" class="cursor-pointer rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300">{{ a.name }}</button></template></div></template></FoldPanel></div></template></div></template></template></template></div><template v-if="onAddTask"><form @submit="handleAddSubmit($event)" class="mt-2.5 flex items-center gap-1.5"><input type="text" :value="newTaskTitle" @input="__vh_20($event)" placeholder="+ New task..." class="min-w-0 flex-1 rounded-[7px] bg-[var(--surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30" /><template v-if="__vf_21()"><button type="submit" class="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950" aria-label="Add task"><Plus class="h-3.5 w-3.5"></Plus></button></template></form></template></div><div class="flex flex-col md:col-span-7"><div class="mb-2.5 flex items-center justify-between px-0.5 text-[11.5px]"><span class="font-medium text-[var(--fg-muted)]">Agents</span><span class="font-mono-num text-[var(--fg-subtle)]"><AnimatedCost :value="totalQueueCost"></AnimatedCost>in queues
                </span></div><div class="flex flex-1 flex-col gap-2"><template v-for="(agent, __idx_22) in agents" :key="__idx_22"><template v-for="__sc_23 in [__vsub_22(agent, __idx_22)]" :key="0"><div :ref="(el) => __vref_23(el, __sc_23)" :class="__vf_24(__sc_23)"><div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2.5"><span class="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] text-[10px] font-semibold tracking-tight text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{{ __vf_25(__sc_23) }}</span><div><div class="text-[12.5px] font-medium leading-tight text-[var(--fg)]">{{ __sc_23.agent.name }}</div><div class="text-[10.5px] text-[var(--fg-subtle)]">{{ __sc_23.agent.model }}</div></div></div><template v-if="__vf_26(__sc_23)"><span class="font-mono-num inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300">+{{ __vf_27(__sc_23) }}· until{{ __vf_28(__sc_23) }}{{ __vf_29(__sc_23) }}</span></template><template v-else><template v-if="__sc_23.isFree"><span class="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">Free
          </span></template><template v-else><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Busy until {{ __vf_30(__sc_23) }}</span></template></template></div><template v-if="__vf_31(__sc_23)"><div class="mt-2 flex flex-wrap items-center gap-1.5"><template v-if="__sc_23.agent.activeTask"><span class="inline-flex items-center gap-1.5 rounded-[6px] bg-sky-500/[0.08] px-2 py-1 text-[11px] font-medium text-sky-800 dark:bg-sky-400/12 dark:text-sky-200"><SpinnerRing class="h-2.5 w-2.5 text-sky-500"></SpinnerRing><span>{{ __sc_23.agent.activeTask.title }}</span></span></template><template v-for="(qt, __idx_32) in __sc_23.agent.queuedTasks" :key="__idx_32"><template v-for="__sc_33 in [__vsub_32(__sc_23, qt, __idx_32)]" :key="0"><span :ref="(el) => __vref_33(el, __sc_33)" v-bind="__sc_33.listeners" v-bind="__sc_33.attributes" class="inline-flex cursor-grab items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors hover:text-[var(--fg)] active:cursor-grabbing" :style="__vf_34(__sc_33)"><ToolBadgeCluster :tools="__vf_35(__sc_33)" size="xs" :withTooltips="false"></ToolBadgeCluster><span>{{ __sc_33.task.title }}</span><template v-if="__sc_33.onUnassign"><button type="button" @click="__vh_36($event, __sc_33)" class="relative ml-0.5 cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" :aria-label="__vf_37(__sc_33)"><X class="h-2.5 w-2.5"></X></button></template></span></template></template><template v-if="__vf_38(__sc_23)"><span class="inline-flex items-center gap-1 rounded-[6px] border border-dashed border-sky-400/70 bg-sky-500/[0.07] px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300" :style="__vf_39(__sc_23)">+ {{ __sc_23.draggingTask.title }}</span></template></div></template></div></template></template></div></div></div></div><template v-if="activeDrag"><template v-for="__sc_41 in [__vsub_40()]" :key="0"><div :class="__vf_41(__sc_41)" :style="__vf_42(__sc_41)"><div class="flex items-start gap-1.5"><GripVertical class="mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] opacity-40 transition-opacity group-hover:opacity-80"></GripVertical><div class="min-w-0 flex-1"><div class="text-[12.5px] font-medium leading-snug text-[var(--fg)]">{{ __sc_41.task.title }}</div><div class="mt-1.5 flex items-center justify-between gap-2"><div class="font-mono-num flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)]"><ToolBadgeCluster :tools="__sc_41.task.tools" size="xs" :withTooltips="__vf_43(__sc_41)"></ToolBadgeCluster><span>~{{ __sc_41.task.estimatedMin }}m</span><span>·</span><span>{{ __vf_44(__sc_41) }}</span></div><template v-if="__vf_45(__sc_41)"><button type="button" @click="__vh_46($event, __sc_41)" class="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 opacity-0 transition-opacity hover:bg-sky-500/10 group-hover:opacity-100 focus:opacity-100 dark:text-sky-400">Assign
              <ArrowRight class="h-2.5 w-2.5"></ArrowRight></button></template></div></div></div><FoldPanel :open="__vf_47(__sc_41)"><template v-if="__vf_48(__sc_41)"><div class="mt-2 flex flex-wrap gap-1 border-t border-[var(--hairline)] pt-2"><template v-for="(a, __idx_49) in __sc_41.agents" :key="__idx_49"><button type="button" @click="__vh_49($event, __sc_41, a, __idx_49)" class="cursor-pointer rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300">{{ a.name }}</button></template></div></template></FoldPanel></div></template></template>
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
