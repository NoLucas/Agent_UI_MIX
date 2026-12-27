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
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CreditCard": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const Layers = defineComponent({ name: "Layers", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Layers", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
const CreditCard = defineComponent({ name: "CreditCard", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CreditCard", p.class, p.size, p.style); } });
const GitBranch = defineComponent({ name: "GitBranch", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("GitBranch", p.class, p.size, p.style); } });
const CheckCircle2 = defineComponent({ name: "CheckCircle2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CheckCircle2", p.class, p.size, p.style); } });
const ArrowUpRight = defineComponent({ name: "ArrowUpRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUpRight", p.class, p.size, p.style); } });
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
interface WorkspaceCardData {
  id: string;
  title: string;
  subtitle: string;
  status: AgentNodeStatus;
  cost: number;
  duration: string;
  tools: ToolKind[];
  Icon: React.ComponentType<{ className?: string }>;
  summary: string;
  agents: { name: string; role: string; status: AgentNodeStatus }[];
  actionLabel?: string;
}
const INITIAL_CARDS: WorkspaceCardData[] = [
  {
    id: 'pricing',
    title: 'Pricing Launch',
    subtitle: '4 agents · 18 tasks',
    status: 'running',
    cost: 1.84,
    duration: '2m 14s',
    tools: ['stripe', 'doc', 'chart'],
    Icon: CreditCard,
    summary:
      'Updating Stripe annual plan tiers, drafting enterprise comparison matrix, and validating upgrade proration logic.',
    agents: [
      { name: 'Researcher', role: 'Benchmarked 6 SaaS plans', status: 'done' },
      { name: 'Coder', role: 'Patching Stripe price IDs', status: 'running' },
      { name: 'Writer', role: 'Refining hero copy diff', status: 'running' },
    ],
    actionLabel: 'Complete run',
  },
  {
    id: 'api',
    title: 'API Migration',
    subtitle: '3 agents · v2 schema',
    status: 'needs-you',
    cost: 0.92,
    duration: '1m 42s',
    tools: ['github', 'code', 'database'],
    Icon: GitBranch,
    summary:
      'Generated backward-compatible GraphQL resolvers and Postgres index migration. Waiting on approval to open PR #418.',
    agents: [
      { name: 'Schema Diff', role: 'Verified zero breaking fields', status: 'done' },
      { name: 'Migrator', role: 'Awaiting PR approval', status: 'needs-you' },
      { name: 'Typecheck', role: 'Queued after PR creation', status: 'queued' },
    ],
    actionLabel: 'Approve PR #418',
  },
  {
    id: 'checkout',
    title: 'Checkout Tests',
    subtitle: '2 agents · 42 specs',
    status: 'done',
    cost: 0.46,
    duration: '54s',
    tools: ['terminal', 'browser', 'shield'],
    Icon: CheckCircle2,
    summary:
      'Executed full Playwright checkout matrix across 3DS, Apple Pay, and coupon edge cases with zero regressions.',
    agents: [
      { name: 'Browser Grid', role: '42/42 Playwright specs passed', status: 'done' },
      { name: 'Security Lint', role: 'PCI headers & CSP verified', status: 'done' },
    ],
    actionLabel: 'Re-run suite',
  },
];
const MORPH_OPEN_DURATION = 0.32;
const MORPH_OPEN_SPRING = perceptualSpring(MORPH_OPEN_DURATION, 0);
const MORPH_CLOSE_SPRING = perceptualSpring(MORPH_OPEN_DURATION * EXIT_RATIO, 0);
const BACKDROP_ENTER = { duration: 0.22, ease: EASE_OUT_FAST };
const BACKDROP_EXIT = {
  duration: Number((0.22 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};
const BODY_ENTER = { duration: 0.22, ease: EASE_OUT_FAST, delay: 0.05 };
const BODY_EXIT = {
  duration: Number((0.22 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};
const cards = ref<WorkspaceCardData[]>(INITIAL_CARDS) as Ref<WorkspaceCardData[]>;
const setCards = (__next: any) => { cards.value = typeof __next === 'function' ? __next(cards.value) : __next; };
const selectedId = ref<string | null>(null) as Ref<string | null>;
const setSelectedId = (__next: any) => { selectedId.value = typeof __next === 'function' ? __next(selectedId.value) : __next; };
const selectedCard = computed(() => (cards.value.find((c) => c.id === selectedId.value) ?? null));
const handleCardAction = (cardId: string) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card;
        if (card.status === 'done') {
          return {
            ...card,
            status: 'running',
            cost: Number((card.cost + 0.14).toFixed(2)),
            agents: card.agents.map((a, idx) =>
              idx === 0 ? { ...a, status: 'running', role: 'Re-running verification specs...' } : a
            ),
            actionLabel: 'Mark passed',
          };
        }
        return {
          ...card,
          status: 'done',
          agents: card.agents.map((a) => ({ ...a, status: 'done' })),
          actionLabel: 'Re-run suite',
        };
      })
    );
  };
const isModified = computed(() => (cards.value.some((c, i) => c.status !== INITIAL_CARDS[i].status)));
watchEffect((onCleanup) => {
  void ([selectedId.value]); const __cleanup = (() => {
    if (!selectedId.value) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => {
                  setCards(INITIAL_CARDS);
                  setSelectedId(null);
                })($event); }
function __vf_2() { return ('Select a workspace to expand'); }
function __vlist_3() {
  return (cards.value || []).map((card: any, __idx: number) => {
              const Icon = card.Icon;
              const isSelected = selectedId.value === card.id;

              if (isSelected) {
                return { __br: 0, card, Icon, isSelected, __idx };
              }

              return { __br: 1, card, Icon, isSelected, __idx };
            });
}
function __vh_4($event: any, __r_4: any, __idx_4: any) { return (() => setSelectedId(__r_4.card.id))($event); }
function __vf_5(__r_4: any, __idx_4: any) { return (__agStyle({ borderRadius: 8 }, null)); }
function __vh_6($event: any) { return (() => setSelectedId(null))($event); }
function __vf_7() { return (__agStyle(null, { opacity: 1, transition: BACKDROP_ENTER })); }
function __vf_8() { return (__agStyle({ borderRadius: 12, boxShadow: 'var(--shadow-floating)' }, null)); }
function __vh_9($event: any) { return (() => setSelectedId(null))($event); }
function __vf_10() { return (__agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: BODY_ENTER,
                      })); }
function __vh_11($event: any) { return (() => setSelectedId(null))($event); }
function __vf_12() { return (selectedCard.value.status === 'needs-you' ? 'amber' : 'primary'); }
function __vh_13($event: any) { return (() => handleCardAction(selectedCard.value.id))($event); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Layers class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Layers><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Fluid Morph Modal
            </span></div><div class="flex items-center gap-2"><template v-if="isModified"><Button size="xs" variant="ghost" @click="__vh_1($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template><span class="inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><template v-if="selectedCard">Press <Kbd>Esc</Kbd>to close
                </template><template v-else>{{ __vf_2() }}</template></span></div></div><div class="relative flex min-h-[276px] flex-col justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]"><div class="grid grid-cols-1 gap-3 sm:grid-cols-3"><template v-for="(__r_4, __idx_4) in __vlist_3()" :key="__idx_4"><template v-if="__r_4.__br === 0"><div aria-hidden="true" class="pointer-events-none flex flex-col justify-between rounded-[8px] p-3.5 opacity-0 select-none"><div><div class="h-5"></div><div class="mt-3"><div class="text-[13px] font-medium">{{ __r_4.card.title }}</div><div class="mt-0.5 text-[11.5px]">{{ __r_4.card.subtitle }}</div></div></div><div class="mt-4 h-[29px] pt-2.5"></div></div></template><template v-else-if="__r_4.__br === 1"><button type="button" @click="__vh_4($event, __r_4, __idx_4)" class="group relative flex cursor-pointer flex-col justify-between bg-[var(--surface)] p-3.5 text-left shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] duration-150 outline-none hover:shadow-[var(--shadow-card-hover)] focus-visible:ring-2 focus-visible:ring-sky-500/35" :style="__vf_5(__r_4, __idx_4)"><div><div class="flex items-center justify-between gap-2"><div class="flex h-5 w-5 items-center justify-center text-[var(--fg-muted)]"><component :is="__r_4.Icon" class="h-3.5 w-3.5"></component></div><div><StatusPill :status="__r_4.card.status"></StatusPill></div></div><div class="mt-3"><h3 class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">{{ __r_4.card.title }}</h3><p class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">{{ __r_4.card.subtitle }}</p></div></div><div class="mt-4 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5"><ToolBadgeCluster :tools="__r_4.card.tools" size="xs" :withTooltips="false"></ToolBadgeCluster><div class="flex items-center gap-1 text-[11px] text-[var(--fg-muted)]"><AnimatedCost :value="__r_4.card.cost" class="text-[11px]"></AnimatedCost><ArrowUpRight class="h-3 w-3 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]"></ArrowUpRight></div></div></button></template></template></div><template v-if="selectedCard"><div @click="__vh_6($event)" class="absolute inset-0 z-10 bg-zinc-950/12 backdrop-blur-[2px] dark:bg-black/48" :style="__vf_7()"></div><div class="pointer-events-none absolute inset-3 z-20 flex items-center justify-center"><div role="dialog" aria-modal="true" :aria-label="selectedCard.title" class="pointer-events-auto flex max-h-full w-full max-w-[480px] flex-col overflow-hidden bg-[var(--surface-elevated)] p-4" :style="__vf_8()"><div class="flex items-start justify-between gap-3"><div class="flex items-start gap-2.5"><div class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--fg-muted)]"><component :is="selectedCard.value.Icon" class="h-4 w-4"></component></div><div><div class="flex items-center gap-2"><h3 class="text-[13.5px] font-medium tracking-[-0.015em] text-[var(--fg)]">{{ selectedCard.title }}</h3><div><StatusPill :status="selectedCard.status"></StatusPill></div></div><p class="text-[11.5px] text-[var(--fg-subtle)]">{{ selectedCard.subtitle }}· {{ selectedCard.duration }}</p></div></div><Button size="icon" variant="ghost" aria-label="Close workspace detail" @click="__vh_9($event)"><X class="h-3.5 w-3.5"></X></Button></div><div class="mt-3 space-y-3" :style="__vf_10()"><p class="text-[12px] leading-[1.55] text-[var(--fg-muted)]">{{ selectedCard.summary }}</p><div class="divide-y divide-[var(--hairline)] rounded-[8px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><template v-for="(agent, __idx_11) in selectedCard.agents" :key="__idx_11"><div class="flex items-center justify-between gap-3 px-3 py-2 text-[11.5px]"><div class="min-w-0"><span class="font-medium text-[var(--fg)]">{{ agent.name }}</span><span class="ml-2 truncate text-[var(--fg-subtle)]">{{ agent.role }}</span></div><StatusPill :status="agent.status"></StatusPill></div></template></div><div class="flex items-center justify-between pt-0.5"><div class="flex items-center gap-2.5"><ToolBadgeCluster :tools="selectedCard.tools" size="sm"></ToolBadgeCluster><span class="h-3 w-px bg-[var(--hairline-strong)]"></span><AnimatedCost :value="selectedCard.cost" class="text-[12px] font-medium text-[var(--fg)]"></AnimatedCost></div><div class="flex items-center gap-1.5"><Button size="xs" variant="ghost" @click="__vh_11($event)">Close
                          </Button><template v-if="selectedCard.actionLabel"><Button size="xs" :variant="__vf_12()" @click="__vh_13($event)"><Check class="h-3 w-3"></Check>{{ selectedCard.actionLabel }}</Button></template></div></div></div></div></div></template></div></div>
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
.h-3 { height:12px }
.w-3 { width:12px }
.inline-flex { display:inline-flex }
.gap-1\.5 { gap:6px }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.relative { position:relative }
.min-h-\[276px\] { min-height:276px }
.justify-center { justify-content:center }
.overflow-hidden { overflow:hidden }
.rounded-\[8px\] { border-radius:8px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.p-3\.5 { padding:14px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.grid { display:grid }
.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }
.gap-3 { gap:12px }
.pointer-events-none { pointer-events:none }
.opacity-0 { opacity:0 }
.select-none { user-select:none }
.h-5 { height:20px }
.mt-3 { margin-top:12px }
.mt-0\.5 { margin-top:2px }
.text-\[11\.5px\] { font-size:11.5px }
.mt-4 { margin-top:16px }
.h-\[29px\] { height:29px }
.pt-2\.5 { padding-top:10px }
</style>
