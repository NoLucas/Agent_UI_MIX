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
  "Table2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pencil": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalHigh": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalMedium": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalLow": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Table2 = defineComponent({ name: "Table2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Table2", p.class, p.size, p.style); } });
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
const Pencil = defineComponent({ name: "Pencil", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Pencil", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const AlertCircle = defineComponent({ name: "AlertCircle", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("AlertCircle", p.class, p.size, p.style); } });
const SignalHigh = defineComponent({ name: "SignalHigh", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SignalHigh", p.class, p.size, p.style); } });
const SignalMedium = defineComponent({ name: "SignalMedium", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SignalMedium", p.class, p.size, p.style); } });
const SignalLow = defineComponent({ name: "SignalLow", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SignalLow", p.class, p.size, p.style); } });
type Priority = 'urgent' | 'high' | 'medium' | 'low';
type FilterTab = 'all' | 'active' | 'done';
interface TaskRow {
  id: string;
  key: string;
  title: string;
  status: AgentNodeStatus;
  priority: Priority;
  agent: string;
  cost: number;
}
const INITIAL_ROWS: TaskRow[] = [
  {
    id: 'row-1',
    key: 'AGT-104',
    title: 'Audit Stripe webhook idempotency keys',
    status: 'running',
    priority: 'high',
    agent: 'Coder',
    cost: 0.64,
  },
  {
    id: 'row-2',
    key: 'AGT-105',
    title: 'Draft Q3 enterprise pricing copy diff',
    status: 'needs-you',
    priority: 'urgent',
    agent: 'Writer',
    cost: 0.42,
  },
  {
    id: 'row-3',
    key: 'AGT-106',
    title: 'Run Playwright checkout regression suite',
    status: 'done',
    priority: 'medium',
    agent: 'Tester',
    cost: 0.38,
  },
  {
    id: 'row-4',
    key: 'AGT-107',
    title: 'Profile Postgres read-replica slow queries',
    status: 'queued',
    priority: 'low',
    agent: 'Analyst',
    cost: 0.15,
  },
  {
    id: 'row-5',
    key: 'AGT-108',
    title: 'Verify OAuth token rotation in staging',
    status: 'done',
    priority: 'high',
    agent: 'Security',
    cost: 0.51,
  },
];
const STATUS_CYCLE: AgentNodeStatus[] = ['queued', 'running', 'needs-you', 'done'];
const PRIORITY_META: Record<
  Priority,
  {
    label: string;
    hint: string;
    color: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  urgent: {
    label: 'Urgent',
    hint: 'Interrupt active queue',
    color: 'text-amber-600 dark:text-amber-400',
    Icon: AlertCircle,
  },
  high: {
    label: 'High',
    hint: 'Next available worker',
    color: 'text-zinc-800 dark:text-zinc-200',
    Icon: SignalHigh,
  },
  medium: {
    label: 'Medium',
    hint: 'Standard priority',
    color: 'text-[var(--fg-muted)]',
    Icon: SignalMedium,
  },
  low: {
    label: 'Low',
    hint: 'Background sweep',
    color: 'text-[var(--fg-subtle)]',
    Icon: SignalLow,
  },
};
const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];
const inputRef: { current: any } = { current: null };
const focusRafRef: { current: any } = { current: 0 };
const rows = ref<TaskRow[]>(INITIAL_ROWS) as Ref<TaskRow[]>;
const setRows = (__next: any) => { rows.value = typeof __next === 'function' ? __next(rows.value) : __next; };
const filter = ref<FilterTab>('all') as Ref<FilterTab>;
const setFilter = (__next: any) => { filter.value = typeof __next === 'function' ? __next(filter.value) : __next; };
const editingId = ref<string | null>(null) as Ref<string | null>;
const setEditingId = (__next: any) => { editingId.value = typeof __next === 'function' ? __next(editingId.value) : __next; };
const draftTitle = ref('') as Ref<any>;
const setDraftTitle = (__next: any) => { draftTitle.value = typeof __next === 'function' ? __next(draftTitle.value) : __next; };
const openPriorityRowId = ref<string | null>(null) as Ref<string | null>;
const setOpenPriorityRowId = (__next: any) => { openPriorityRowId.value = typeof __next === 'function' ? __next(openPriorityRowId.value) : __next; };
const counts = computed(() => ((() => {
    const done = rows.value.filter((r) => r.status === 'done').length;
    return {
      all: rows.value.length,
      active: rows.value.length - done,
      done,
    };
  })()));
const visibleRows = computed(() => ((() => {
    if (filter.value === 'active') return rows.value.filter((r) => r.status !== 'done');
    if (filter.value === 'done') return rows.value.filter((r) => r.status === 'done');
    return rows.value;
  })()));
const visibleSpend = computed(() => ((visibleRows.value.reduce((sum, r) => sum + r.cost, 0))));
const isModified = computed(() => ((rows.value.some(
        (r, i) =>
          r.title !== INITIAL_ROWS[i].title ||
          r.status !== INITIAL_ROWS[i].status ||
          r.priority !== INITIAL_ROWS[i].priority
      ))));
const startEdit = (row: TaskRow) => {
    setEditingId(row.id);
    setDraftTitle(row.title);
    if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    focusRafRef.current = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };
const commitEdit = (id: string) => {
    const trimmed = draftTitle.value.trim();
    if (trimmed) {
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, title: trimmed } : r)));
    }
    setEditingId(null);
  };
const cycleStatus = (id: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = STATUS_CYCLE.indexOf(r.status);
        const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        return { ...r, status: nextStatus };
      })
    );
  };
const setPriority = (id: string, priority: Priority) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, priority } : r)));
    setOpenPriorityRowId(null);
  };
const tabs = computed(() => ([
    { id: 'all', label: 'All', count: counts.value.all },
    { id: 'active', label: 'Active', count: counts.value.active },
    { id: 'done', label: 'Done', count: counts.value.done },
  ]));
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    return () => {
      if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => {
                  setRows(INITIAL_ROWS);
                  setEditingId(null);
                })($event); }
function __vlist_2() {
  return (tabs.value || []).map((tab: any, __idx: number) => {
                const isActive = filter.value === tab.id;
                return { __br: 0, tab, isActive, __idx };
              });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => setFilter(__r_3.tab.id))($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                      'relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                      __r_3.isActive
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )); }
function __vlist_5() {
  return (visibleRows.value || []).map((row: any, __idx: number) => {
                const isEditing = editingId.value === row.id;
                const isDone = row.status === 'done';
                const pMeta = PRIORITY_META[row.priority];
                const PIcon = pMeta.Icon;

                return { __br: 0, row, isEditing, isDone, pMeta, PIcon, __idx };
              });
}
function __vf_6(__r_6: any, __idx_6: any) { return (__agStyle(null, {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.18, ease: EASE_OUT_FAST },
                    })); }
function __vref_7(el: any, __r_6: any, __idx_6: any) { const __r: any = (inputRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vh_8($event: any, __r_6: any, __idx_6: any) { return ((e) => setDraftTitle(e.target.value))($event); }
function __vh_9($event: any, __r_6: any, __idx_6: any) { return (() => commitEdit(__r_6.row.id))($event); }
function __vh_10($event: any, __r_6: any, __idx_6: any) { return ((e) => {
                            if (e.key === 'Enter') commitEdit(__r_6.row.id);
                            if (e.key === 'Escape') setEditingId(null);
                          })($event); }
function __vf_11(__r_6: any, __idx_6: any) { return (`Edit task ${__r_6.row.key}`); }
function __vh_12($event: any, __r_6: any, __idx_6: any) { return (() => startEdit(__r_6.row))($event); }
function __vf_13(__r_6: any, __idx_6: any) { return (__r_6.isDone ? 'true' : 'false'); }
function __vf_14(__r_6: any, __idx_6: any) { return (cn(
                              'ui-strike-line truncate',
                              __r_6.isDone && 'text-[var(--fg-muted)]'
                            )); }
function __vf_15(__r_6: any, __idx_6: any) { return (openPriorityRowId.value === __r_6.row.id); }
function __vf_16(__r_6: any, __idx_6: any) { return ((open) => setOpenPriorityRowId(open ? __r_6.row.id : null)); }
function __vf_17(__r_6: any, __idx_6: any) { return (cn('h-3.5 w-3.5 shrink-0', __r_6.pMeta.color)); }
function __vlist_18(__r_6: any, __idx_6: any) {
  return (PRIORITY_ORDER || []).map((level: any, __idx: number) => {
                              const meta = PRIORITY_META[level];
                              const LevelIcon = meta.Icon;
                              const isSelected = __r_6.row.priority === level;
                              return { __br: 0, level, meta, LevelIcon, isSelected, __idx };
                            });
}
function __vh_19($event: any, __r_6: any, __idx_6: any, __r_19: any, __idx_19: any) { return (() => setPriority(__r_6.row.id, __r_19.level))($event); }
function __vf_20(__r_6: any, __idx_6: any, __r_19: any, __idx_19: any) { return (cn(
                                    'flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150',
                                    __r_19.isSelected
                                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )); }
function __vf_21(__r_6: any, __idx_6: any, __r_19: any, __idx_19: any) { return (cn('h-3.5 w-3.5 shrink-0', __r_19.meta.color)); }
function __vh_22($event: any, __r_6: any, __idx_6: any) { return (() => cycleStatus(__r_6.row.id))($event); }
function __vf_23() { return (visibleRows.value.length === 0); }
function __vf_24() { return (' '); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Table2 class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Table2><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Inline Editable Table
            </span></div><div class="flex items-center gap-2"><template v-if="isModified"><Button size="xs" variant="ghost" @click="__vh_1($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template><div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button type="button" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.isActive"><span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span>{{ __r_3.tab.label }}</span><AnimatedCount :value="__r_3.tab.count" class="text-[10.5px] text-[var(--fg-subtle)]"></AnimatedCount></button></template></div></div></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[var(--hairline)] px-3.5 py-2 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase sm:grid-cols-[68px_1fr_92px_94px_56px]"><span>ID</span><span>Task</span><span class="hidden sm:block">Priority</span><span>Status</span><span class="hidden text-right sm:block">Spend</span></div><div class="divide-y divide-[var(--hairline)] bg-[var(--surface)]"><template v-for="(__r_6, __idx_6) in __vlist_5()" :key="__idx_6"><div class="group grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-100 hover:bg-[var(--surface-subtle)] sm:grid-cols-[68px_1fr_92px_94px_56px]" :style="__vf_6(__r_6, __idx_6)"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">{{ __r_6.row.key }}</span><div class="min-w-0"><template v-if="__r_6.isEditing"><input :ref="(el) => __vref_7(el, __r_6, __idx_6)" type="text" :value="draftTitle" @input="__vh_8($event, __r_6, __idx_6)" @blur="__vh_9($event, __r_6, __idx_6)" @keydown="__vh_10($event, __r_6, __idx_6)" :aria-label="__vf_11(__r_6, __idx_6)" class="w-full rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[12.5px] font-medium text-[var(--fg)] shadow-[0_0_0_1.5px_rgba(14,165,233,0.45)] outline-none" /></template><template v-else><button type="button" @click="__vh_12($event, __r_6, __idx_6)" class="flex w-full cursor-text items-center gap-1.5 truncate rounded-[5px] py-0.5 text-left text-[12.5px] font-medium text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><span :data-done="__vf_13(__r_6, __idx_6)" :class="__vf_14(__r_6, __idx_6)">{{ __r_6.row.title }}</span><Pencil class="h-2.5 w-2.5 shrink-0 text-[var(--fg-subtle)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"></Pencil></button></template></div><div class="hidden sm:block"><Popover :open="__vf_15(__r_6, __idx_6)" :onOpenChange="__vf_16(__r_6, __idx_6)"><PopoverTrigger><button type="button" class="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-[var(--fg-muted)] transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35"><component :is="__r_6.PIcon" :class="__vf_17(__r_6, __idx_6)"></component><span>{{ __r_6.pMeta.label }}</span></button></PopoverTrigger><PopoverContent align="start"><div class="mb-1.5 flex items-center justify-between text-[10.5px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase"><span>Set priority</span><span class="font-mono-code normal-case">{{ __r_6.row.key }}</span></div><div class="space-y-0.5"><template v-for="(__r_19, __idx_19) in __vlist_18(__r_6, __idx_6)" :key="__idx_19"><button type="button" @click="__vh_19($event, __r_6, __idx_6, __r_19, __idx_19)" :class="__vf_20(__r_6, __idx_6, __r_19, __idx_19)"><span class="flex items-center gap-2"><component :is="__r_19.LevelIcon" :class="__vf_21(__r_6, __idx_6, __r_19, __idx_19)"></component><span><span class="block text-[12px] leading-tight font-medium">{{ __r_19.meta.label }}</span><span class="block text-[10.5px] text-[var(--fg-subtle)]">{{ __r_19.meta.hint }}</span></span></span><template v-if="__r_19.isSelected"><Check class="h-3.5 w-3.5 text-[var(--fg)]"></Check></template></button></template></div></PopoverContent></Popover></div><div class="flex justify-start"><Tooltip content="Click to cycle status"><StatusPill :status="__r_6.row.status" interactive @click="__vh_22($event, __r_6, __idx_6)"></StatusPill></Tooltip></div><div class="hidden text-right sm:block"><AnimatedCost :value="__r_6.row.cost" class="text-[11.5px] text-[var(--fg-muted)]"></AnimatedCost></div></div></template><template v-if="__vf_23()"><div class="px-4 py-8 text-center text-[12px] text-[var(--fg-subtle)]">No tasks match the{{ __vf_24() }}<span class="font-medium text-[var(--fg-muted)]">{{ filter }}</span>filter.
              </div></template></div></div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"><span>Click any title to edit inline · Click status to cycle</span><span class="inline-flex items-center gap-1.5"><span>Visible spend</span><AnimatedCost :value="visibleSpend" class="font-medium text-[var(--fg)]"></AnimatedCost></span></div></div>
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

.text-amber-600 { color:#d97706 }
.text-zinc-800 { color:#27272a }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
</style>
