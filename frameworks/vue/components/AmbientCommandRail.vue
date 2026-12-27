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
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Tag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const Archive = defineComponent({ name: "Archive", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Archive", p.class, p.size, p.style); } });
const Layers = defineComponent({ name: "Layers", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Layers", p.class, p.size, p.style); } });
const Pause = defineComponent({ name: "Pause", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Pause", p.class, p.size, p.style); } });
const Play = defineComponent({ name: "Play", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Play", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Tag = defineComponent({ name: "Tag", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Tag", p.class, p.size, p.style); } });
const Undo2 = defineComponent({ name: "Undo2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Undo2", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
interface AgentRunRow {
  id: string;
  name: string;
  task: string;
  status: AgentNodeStatus;
  tools: ToolKind[];
  tags: string[];
  durationSec: number;
  cost: number;
}
interface UndoSnapshot {
  message: string;
  runs: AgentRunRow[];
  selectedIds: string[];
}
const INITIAL_RUNS: AgentRunRow[] = [
  {
    id: 'run-01',
    name: 'billing-reconcile-04',
    task: 'Match Stripe payouts against Postgres ledger',
    status: 'running',
    tools: ['stripe', 'database'],
    tags: ['prod'],
    durationSec: 142,
    cost: 0.42,
  },
  {
    id: 'run-02',
    name: 'pr-review-worker-12',
    task: 'Audit migration safety on PR #1842',
    status: 'running',
    tools: ['github', 'code'],
    tags: ['ci'],
    durationSec: 68,
    cost: 0.19,
  },
  {
    id: 'run-03',
    name: 'support-triage-eu',
    task: 'Draft replies for 9 enterprise billing tickets',
    status: 'needs-you',
    tools: ['mail', 'crm'],
    tags: ['queue'],
    durationSec: 215,
    cost: 0.31,
  },
  {
    id: 'run-04',
    name: 'schema-drift-audit',
    task: 'Compare staging views with production schema',
    status: 'done',
    tools: ['database', 'terminal'],
    tags: [],
    durationSec: 94,
    cost: 0.14,
  },
  {
    id: 'run-05',
    name: 'docs-sync-pipeline',
    task: 'Refresh OpenAPI examples from SDK exports',
    status: 'stopped',
    tools: ['doc', 'github'],
    tags: ['docs'],
    durationSec: 51,
    cost: 0.08,
  },
];
const AVAILABLE_TAGS = ['priority', 'audited', 'canary'] as const;
const lastClickedIndexRef: { current: any } = { current: null };
const containerRef: { current: any } = { current: null };
const runs = ref<AgentRunRow[]>(INITIAL_RUNS) as Ref<AgentRunRow[]>;
const setRuns = (__next: any) => { runs.value = typeof __next === 'function' ? __next(runs.value) : __next; };
const selectedIds = ref<string[]>(['run-01', 'run-02']) as Ref<string[]>;
const setSelectedIds = (__next: any) => { selectedIds.value = typeof __next === 'function' ? __next(selectedIds.value) : __next; };
const tagMenuOpen = ref(false) as Ref<any>;
const setTagMenuOpen = (__next: any) => { tagMenuOpen.value = typeof __next === 'function' ? __next(tagMenuOpen.value) : __next; };
const undoState = ref<UndoSnapshot | null>(null) as Ref<UndoSnapshot | null>;
const setUndoState = (__next: any) => { undoState.value = typeof __next === 'function' ? __next(undoState.value) : __next; };
const lastUndoMsg = ref('') as Ref<any>;
const setLastUndoMsg = (__next: any) => { lastUndoMsg.value = typeof __next === 'function' ? __next(lastUndoMsg.value) : __next; };
const selectedSet = computed(() => (new Set(selectedIds.value)));
const selectedRuns = computed(() => (runs.value.filter((r) => selectedSet.value.has(r.id))));
const selectedCount = computed(() => (selectedRuns.value.length));
const allSelected = computed(() => (runs.value.length > 0 && selectedCount.value === runs.value.length));
const allSelectedStopped = computed(() => (selectedCount.value > 0 && selectedRuns.value.every((r) => r.status === 'stopped')));
const toggleRow = (id: string, index: number, shiftKey: boolean) => {
    if (shiftKey && lastClickedIndexRef.current !== null) {
      const start = Math.min(lastClickedIndexRef.current, index);
      const end = Math.max(lastClickedIndexRef.current, index);
      const rangeIds = runs.value.slice(start, end + 1).map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
      return;
    }

    lastClickedIndexRef.current = index;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
const toggleAll = () => {
    if (allSelected.value) {
      setSelectedIds([]);
    } else {
      setSelectedIds(runs.value.map((r) => r.id));
    }
  };
const recordUndo = (snapshot: UndoSnapshot) => {
    setLastUndoMsg(snapshot.message);
    setUndoState(snapshot);
  };
const handlePauseOrResume = () => {
    if (selectedCount.value === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: allSelectedStopped.value
        ? `Resumed ${selectedCount.value} ${selectedCount.value === 1 ? 'run' : 'runs'}`
        : `Paused ${selectedCount.value} ${selectedCount.value === 1 ? 'run' : 'runs'}`,
      runs: runs.value,
      selectedIds: selectedIds.value,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.value.has(run.id)) return run;
        return { ...run, status: allSelectedStopped.value ? 'running' : 'stopped' };
      })
    );
    recordUndo(prevSnapshot);
  };
const handleApplyTag = (tag: string) => {
    if (selectedCount.value === 0) return;
    const allHaveTag = selectedRuns.value.every((r) => r.tags.includes(tag));
    const prevSnapshot: UndoSnapshot = {
      message: allHaveTag
        ? `Removed "${tag}" from ${selectedCount.value} ${selectedCount.value === 1 ? 'run' : 'runs'}`
        : `Tagged ${selectedCount.value} ${selectedCount.value === 1 ? 'run' : 'runs'} with "${tag}"`,
      runs: runs.value,
      selectedIds: selectedIds.value,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.value.has(run.id)) return run;
        const nextTags = allHaveTag
          ? run.tags.filter((t) => t !== tag)
          : Array.from(new Set([...run.tags, tag]));
        return { ...run, tags: nextTags };
      })
    );
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };
const handleArchive = () => {
    if (selectedCount.value === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: `Archived ${selectedCount.value} ${selectedCount.value === 1 ? 'run' : 'runs'}`,
      runs: runs.value,
      selectedIds: selectedIds.value,
    };

    setRuns((prev) => prev.filter((run) => !selectedSet.value.has(run.id)));
    setSelectedIds([]);
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };
const handleUndo = () => {
    if (!undoState.value) return;
    setRuns(undoState.value.runs);
    setSelectedIds(undoState.value.selectedIds);
    setUndoState(null);
  };
const handleResetDemo = () => {
    setRuns(INITIAL_RUNS);
    setSelectedIds([]);
    setUndoState(null);
  };
const isMutated = computed(() => (runs.value.length !== INITIAL_RUNS.length ||
    runs.value.some(
      (r, idx) =>
        INITIAL_RUNS[idx]?.id !== r.id ||
        INITIAL_RUNS[idx]?.status !== r.status ||
        INITIAL_RUNS[idx]?.tags.join(',') !== r.tags.join(',')
    )));
watchEffect((onCleanup) => {
  const __cleanup = (() => {
    const node = containerRef.current;
    if (!node) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'escape' && selectedCount.value > 0) {
        e.preventDefault();
        setSelectedIds([]);
        setTagMenuOpen(false);
      } else if (key === 'p' && selectedCount.value > 0) {
        e.preventDefault();
        handlePauseOrResume();
      } else if (key === 't' && selectedCount.value > 0) {
        e.preventDefault();
        handleApplyTag('priority');
      } else if (key === 'e' && selectedCount.value > 0) {
        e.preventDefault();
        handleArchive();
      } else if (key === 'z' && undoState.value) {
        e.preventDefault();
        handleUndo();
      }
    };

    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vref_0(el: any) { const __r: any = (containerRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_1() { return (-1); }
function __vf_2() { return (cn(
        'surface-frame relative flex flex-col p-5 pb-6 outline-none',
        className.value
      )); }
function __vf_3() { return (runs.value.length === 0); }
function __vf_4() { return (allSelected.value ? 'Clear all' : 'Select all'); }
function __vf_5() { return (Boolean(undoState.value)); }
function __vf_6() { return (undoState.value?.message ?? lastUndoMsg.value); }
function __vh_7($event: any) { return (() => setUndoState(null))($event); }
function __vlist_8() {
  return (runs.value || []).map((run: any, idx: number) => {
                const checked = selectedSet.value.has(run.id);
                return { __br: 0, run, idx, checked };
              });
}
function __vh_9($event: any, __r_9: any, idx: any) { return ((e) => toggleRow(__r_9.run.id, __r_9.idx, e.shiftKey))($event); }
function __vf_10(__r_9: any, idx: any) { return (0); }
function __vh_11($event: any, __r_9: any, idx: any) { return ((e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggleRow(__r_9.run.id, __r_9.idx, e.shiftKey);
                      }
                    })($event); }
function __vf_12(__r_9: any, idx: any) { return (cn(
                      'group flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                      __r_9.checked
                        ? 'bg-sky-500/[0.06] dark:bg-sky-400/[0.08]'
                        : 'hover:bg-[var(--surface-hover)]'
                    )); }
function __vf_13(__r_9: any, idx: any) { return (__agStyle(null, { opacity: 1, y: 0 })); }
function __vf_14(__r_9: any, idx: any) { return (cn(
                          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150',
                          __r_9.checked
                            ? 'bg-zinc-900 text-white shadow-none dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong)] group-hover:shadow-[0_0_0_1px_rgba(113,113,122,0.5)]'
                        )); }
function __vf_15(__r_9: any, idx: any, tag: any, __idx_15: any) { return (cn(
                                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                                tag === 'priority'
                                  ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                              )); }
function __vf_16(__r_9: any, idx: any) { return (formatDuration(__r_9.run.durationSec)); }
function __vf_17(__r_9: any, idx: any) { return (defaultFormatCost(__r_9.run.cost)); }
function __vf_18() { return (runs.value.length === 0); }
function __vf_19() { return (selectedCount.value > 0); }
function __vf_20() { return (__agStyle({ boxShadow: 'var(--shadow-floating)' }, { opacity: 1, y: 0, scale: 1 })); }
function __vh_21($event: any) { return (() => setSelectedIds([]))($event); }
function __vf_22() { return (allSelectedStopped.value ? 'Resume' : 'Pause'); }
function __vf_23() { return (selectedCount.value === 1 ? 'run' : 'runs'); }
function __vlist_24() {
  return (AVAILABLE_TAGS || []).map((tag: any, __idx: number) => {
                        const applied = selectedRuns.value.every((r) => r.tags.includes(tag));
                        return { __br: 0, tag, applied, __idx };
                      });
}
function __vh_25($event: any, __r_25: any, __idx_25: any) { return (() => handleApplyTag(__r_25.tag))($event); }
function __vf_26(__r_25: any, __idx_25: any) { return (cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  __r_25.tag === 'priority'
                                    ? 'bg-amber-500'
                                    : __r_25.tag === 'audited'
                                      ? 'bg-emerald-500'
                                      : 'bg-sky-500'
                                )); }
function __vf_27() { return (__agStyle(null, { opacity: 1 })); }
</script>

<template>
<div :ref="__vref_0" :tabIndex="__vf_1()" :class="__vf_2()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Layers class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Layers><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Runs &amp;amp; Ambient Rail
          </span><span class="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]"><AnimatedCount :value="runs.length"></AnimatedCount>active
          </span></div><div class="flex items-center gap-1.5"><Button size="xs" variant="ghost" @click="toggleAll($event)" :disabled="__vf_3()">{{ __vf_4() }}</Button><template v-if="isMutated"><Button size="xs" variant="secondary" @click="handleResetDemo($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
            </Button></template></div></div><FoldPanel :open="__vf_5()"><div class="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[12px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span class="truncate">{{ __vf_6() }}</span><div class="flex shrink-0 items-center gap-1.5"><Button size="xs" variant="secondary" @click="handleUndo($event)"><Undo2 class="h-3 w-3"></Undo2>Undo
              <Kbd class="ml-0.5">Z</Kbd></Button><button type="button" @click="__vh_7($event)" aria-label="Dismiss notice" class="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><X class="h-3 w-3"></X></button></div></div></FoldPanel><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="divide-y divide-[var(--hairline)]"><template v-for="(__r_9, idx) in __vlist_8()" :key="idx"><div @click="__vh_9($event, __r_9, idx)" role="checkbox" :aria-checked="__r_9.checked" :tabIndex="__vf_10(__r_9, idx)" @keydown="__vh_11($event, __r_9, idx)" :class="__vf_12(__r_9, idx)" :style="__vf_13(__r_9, idx)"><div class="flex min-w-0 items-center gap-2.5"><span aria-hidden="true" :class="__vf_14(__r_9, idx)"><template v-if="__r_9.checked"><AnimatedCheck class="h-2.5 w-2.5"></AnimatedCheck></template></span><div class="min-w-0"><div class="flex flex-wrap items-center gap-1.5"><span class="font-mono-code truncate text-[12px] font-medium text-[var(--fg)]">{{ __r_9.run.name }}</span><ToolBadgeCluster :tools="__r_9.run.tools" size="xs" :withTooltips="false"></ToolBadgeCluster><template v-for="(tag, __idx_15) in __r_9.run.tags" :key="__idx_15"><span :class="__vf_15(__r_9, idx, tag, __idx_15)">{{ tag }}</span></template></div><p class="mt-0.5 truncate text-[11.5px] text-[var(--fg-subtle)]">{{ __r_9.run.task }}</p></div></div><div class="flex shrink-0 items-center gap-2.5"><StatusPill :status="__r_9.run.status"></StatusPill><div class="font-mono-num hidden text-right text-[11px] text-[var(--fg-subtle)] sm:block"><div>{{ __vf_16(__r_9, idx) }}</div><div class="text-[10.5px]">{{ __vf_17(__r_9, idx) }}</div></div></div></div></template><template v-if="__vf_18()"><div class="flex flex-col items-center justify-center px-4 py-8 text-center"><p class="text-[12.5px] font-medium text-[var(--fg)]">All agent runs archived</p><p class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">Use Undo above or restore the sample queue.
                </p><Button size="xs" variant="secondary" @click="handleResetDemo($event)" class="mt-3"><RotateCcw class="h-3 w-3"></RotateCcw>Restore runs
                </Button></div></template></div></div><div class="mt-4 flex min-h-[44px] items-center justify-center"><template v-if="__vf_19()"><div class="inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-1.5" :style="__vf_20()"><div class="flex items-center gap-1.5 pl-2 pr-1 text-[12px] font-medium text-[var(--fg)]"><span class="font-mono-num"><AnimatedCount :value="selectedCount"></AnimatedCount></span><span class="text-[var(--fg-muted)]">selected</span><button type="button" @click="__vh_21($event)" aria-label="Clear selection" class="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><X class="h-3 w-3"></X></button></div><span aria-hidden="true" class="mx-0.5 h-4 w-px bg-[var(--hairline-strong)]"></span><Button size="xs" variant="ghost" @click="handlePauseOrResume($event)" class="rounded-full px-2.5 text-[var(--fg)]"><template v-if="allSelectedStopped"><Play class="h-3 w-3"></Play></template><template v-else><Pause class="h-3 w-3"></Pause></template><span>{{ __vf_22() }}</span><Kbd>P</Kbd></Button><Popover :open="tagMenuOpen" :onOpenChange="setTagMenuOpen"><PopoverTrigger><Button size="xs" variant="ghost" class="rounded-full px-2.5 text-[var(--fg)]"><Tag class="h-3 w-3"></Tag><span>Tag</span><Kbd>T</Kbd></Button></PopoverTrigger><PopoverContent align="center" side="top"><div class="w-full"><div class="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--fg-subtle)]"><span>Toggle tag on {{ selectedCount }}{{ __vf_23() }}</span><Kbd>T</Kbd></div><div class="flex flex-col gap-1"><template v-for="(__r_25, __idx_25) in __vlist_24()" :key="__idx_25"><button type="button" @click="__vh_25($event, __r_25, __idx_25)" class="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-[12px] text-[var(--fg)] transition-colors duration-150 hover:bg-[var(--surface-hover)]"><span class="flex items-center gap-2"><span :class="__vf_26(__r_25, __idx_25)"></span>{{ __r_25.tag }}</span><template v-if="__r_25.applied"><AnimatedCheck class="h-3 w-3 text-sky-500"></AnimatedCheck></template></button></template></div></div></PopoverContent></Popover><Button size="xs" variant="ghost" @click="handleArchive($event)" class="rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400"><Archive class="h-3 w-3"></Archive><span>Archive</span><Kbd>E</Kbd></Button></div></template><template v-else><p class="text-[11.5px] text-[var(--fg-subtle)]" :style="__vf_27()">Select one or more runs (Shift+click for range) to lift the contextual command rail.
            </p></template></div></div>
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
