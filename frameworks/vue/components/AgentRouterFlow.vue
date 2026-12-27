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
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const ArrowRight = defineComponent({ name: "ArrowRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowRight", p.class, p.size, p.style); } });
const GitFork = defineComponent({ name: "GitFork", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("GitFork", p.class, p.size, p.style); } });
type RouteId = 'code' | 'research' | 'billing' | 'ops';
interface RouteMeta {
  id: RouteId;
  label: string;
  specialist: string;
  endpoint: string;
  tools: ToolKind[];
}
interface SampleQuery {
  id: string;
  shortLabel: string;
  text: string;
  latencyMs: number;
  winner: RouteId;
  rationale: string;
  scores: Record<RouteId, number>;
}
const ROUTES: RouteMeta[] = [
  {
    id: 'code',
    label: 'Code',
    specialist: 'GPT-6 Sui',
    endpoint: 'route://specialist/code',
    tools: ['code', 'github', 'terminal'],
  },
  {
    id: 'research',
    label: 'Research',
    specialist: 'Sonnet 5.5',
    endpoint: 'route://specialist/research',
    tools: ['search', 'doc', 'chart'],
  },
  {
    id: 'billing',
    label: 'Billing',
    specialist: 'Opus 5.5',
    endpoint: 'route://specialist/billing',
    tools: ['stripe', 'database'],
  },
  {
    id: 'ops',
    label: 'Ops',
    specialist: 'Gemini 3.8 Pro',
    endpoint: 'route://specialist/ops',
    tools: ['terminal', 'shield'],
  },
];
const SAMPLE_QUERIES: SampleQuery[] = [
  {
    id: 'q-code',
    shortLabel: 'Concurrency fix',
    text: 'Fix race condition in WebSocket reconnect backoff and add unit tests',
    latencyMs: 12,
    winner: 'code',
    rationale: 'Detected concurrency defect + unit test intent; routed to Code specialist.',
    scores: { code: 93, ops: 4, research: 2, billing: 1 },
  },
  {
    id: 'q-research',
    shortLabel: 'Cohort synthesis',
    text: 'Compare Q3 enterprise churn drivers against our SOC2 audit notes',
    latencyMs: 16,
    winner: 'research',
    rationale: 'Multi-document synthesis and comparative analysis matched Research gate.',
    scores: { research: 91, billing: 5, ops: 2, code: 2 },
  },
  {
    id: 'q-billing',
    shortLabel: 'Invoice dispute',
    text: 'Why did invoice #INV-904 double-charge annual seat prorations?',
    latencyMs: 11,
    winner: 'billing',
    rationale: 'Invoice identifier + proration anomaly matched Stripe Billing ledger.',
    scores: { billing: 96, ops: 2, research: 1, code: 1 },
  },
];
const selectedIdx = ref(0) as Ref<any>;
const setSelectedIdx = (__next: any) => { selectedIdx.value = typeof __next === 'function' ? __next(selectedIdx.value) : __next; };
const classifying = ref(false) as Ref<any>;
const setClassifying = (__next: any) => { classifying.value = typeof __next === 'function' ? __next(classifying.value) : __next; };
const activeQuery = computed(() => (SAMPLE_QUERIES[selectedIdx.value]));
const winningRoute = computed(() => (ROUTES.find((r) => r.id === activeQuery.value.winner) ?? ROUTES[0]));
const cycleNext = () => {
    setSelectedIdx((i) => (i + 1) % SAMPLE_QUERIES.length);
  };
watchEffect((onCleanup) => {
  void ([selectedIdx.value]); const __cleanup = (() => {
    setClassifying(true);
    const timer = window.setTimeout(() => setClassifying(false), 200);
    return () => window.clearTimeout(timer);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vlist_1() {
  return (SAMPLE_QUERIES || []).map((query: any, idx: number) => {
            const isSelected = idx === selectedIdx.value;
            return { __br: 0, query, idx, isSelected };
          });
}
function __vh_2($event: any, __r_2: any, idx: any) { return (() => setSelectedIdx(__r_2.idx))($event); }
function __vf_3(__r_2: any, idx: any) { return (cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_2.isSelected
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                )); }
function __vf_4() { return (12); }
function __vf_5() { return (classifying.value ? 'Scoring intent vectors…' : 'Confidence gate · threshold ≥ 70%'); }
function __vlist_6() {
  return (ROUTES || []).map((route: any, __idx: number) => {
            const score = activeQuery.value.scores[route.id];
            const isWinner = route.id === activeQuery.value.winner;

            return { __br: 0, route, score, isWinner, __idx };
          });
}
function __vf_7(__r_7: any, __idx_7: any) { return (cn(
                  'py-2.5 transition-colors duration-150',
                  __r_7.isWinner && 'bg-[var(--surface-subtle)]/70 -mx-2 rounded-[8px] px-2'
                )); }
function __vf_8(__r_7: any, __idx_7: any) { return (cn(
                        'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                        __r_7.isWinner ? 'bg-sky-500' : 'bg-[var(--hairline-strong)]'
                      )); }
function __vf_9(__r_7: any, __idx_7: any) { return (cn(
                        'text-[12.5px] font-medium',
                        __r_7.isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )); }
function __vf_10(__r_7: any, __idx_7: any) { return (12); }
function __vf_11(__r_7: any, __idx_7: any) { return (cn(
                        'font-mono-num w-9 text-right text-[11.5px] font-medium',
                        __r_7.isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                      )); }
function __vf_12(__r_7: any, __idx_7: any) { return (cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      __r_7.isWinner ? 'bg-sky-500' : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )); }
function __vf_13(__r_7: any, __idx_7: any) { return (__agStyle(null, { scaleX: Math.max(0.015, __r_7.score / 100) })); }
function __vf_14() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })); }
function __vf_15() { return (' '); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><GitFork class="h-3.5 w-3.5 text-sky-500"></GitFork><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Router Flow
            </span><span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">· Gate <AnimatedCount :value="activeQuery.latencyMs" suffix="ms"></AnimatedCount></span></div><Button size="xs" variant="ghost" @click="cycleNext($event)">Next query
            <ArrowRight class="h-3 w-3"></ArrowRight></Button></div><div class="surface-inset grid grid-cols-1 gap-1 p-1 sm:grid-cols-3"><template v-for="(__r_2, idx) in __vlist_1()" :key="idx"><button type="button" @click="__vh_2($event, __r_2, idx)" :class="__vf_3(__r_2, idx)"><template v-if="__r_2.isSelected"><span class="pointer-events-none absolute inset-0 rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="relative z-10 text-[10px] font-medium uppercase tracking-[0.03em] text-[var(--fg-subtle)]">{{ __r_2.query.shortLabel }}</span><span class="relative z-10 mt-0.5 line-clamp-2 text-[11.5px] leading-snug">“{{ __r_2.query.text }}”
                </span></button></template></div><div class="my-3 flex items-center justify-between gap-2 px-0.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><template v-if="classifying"><RaySpinner :size="__vf_4()" class="text-sky-500"></RaySpinner></template><template v-else><span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span></template><ShimmerText :active="classifying">{{ __vf_5() }}</ShimmerText></div><BlurSwapLabel :text="winningRoute.endpoint" class="font-mono-code text-[10.5px] text-[var(--fg-subtle)]"></BlurSwapLabel></div><div class="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]"><template v-for="(__r_7, __idx_7) in __vlist_6()" :key="__idx_7"><div :class="__vf_7(__r_7, __idx_7)"><div class="flex items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-2"><span :class="__vf_8(__r_7, __idx_7)"></span><span :class="__vf_9(__r_7, __idx_7)">{{ __r_7.route.label }}</span><span class="truncate text-[11px] text-[var(--fg-subtle)]">{{ __r_7.route.specialist }}</span><ToolBadgeCluster :tools="__r_7.route.tools" size="xs" class="hidden sm:inline-flex"></ToolBadgeCluster></div><div class="flex shrink-0 items-center gap-2"><template v-if="__r_7.isWinner"><span class="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400"><DrawCheckCircle checked :size="__vf_10(__r_7, __idx_7)" class="bg-emerald-500 dark:bg-emerald-500"></DrawCheckCircle>Routed
                      </span></template><span :class="__vf_11(__r_7, __idx_7)"><AnimatedCount :value="__r_7.score" suffix="%"></AnimatedCount></span></div></div><div class="mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_12(__r_7, __idx_7)" :style="__vf_13(__r_7, __idx_7)"></div></div></div></template></div><div class="mt-3 min-h-[20px]"><p class="text-[11.5px] leading-relaxed text-[var(--fg-muted)]" :style="__vf_14()"><span class="font-medium text-[var(--fg)]">{{ winningRoute.label }}:</span>{{ __vf_15() }}{{ activeQuery.rationale }}</p></div></div>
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
.mb-3\.5 { margin-bottom:14px }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-sky-500 { color:#0ea5e9 }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.h-3 { height:12px }
.w-3 { width:12px }
.grid { display:grid }
.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }
.gap-1 { gap:4px }
.p-1 { padding:4px }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.rounded-\[8px\] { border-radius:8px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.outline-none { outline:none }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.hover\:text-\[var\(--fg\)\]:hover { color:var(--fg) }
.pointer-events-none { pointer-events:none }
.absolute { position:absolute }
.inset-0 { inset:0 }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.z-10 { z-index:10 }
.text-\[10px\] { font-size:10px }
.uppercase { text-transform:uppercase }
.tracking-\[0\.03em\] { letter-spacing:0.03em }
.mt-0\.5 { margin-top:2px }
.my-3 { margin-top:12px;margin-bottom:12px }
.px-0\.5 { padding-left:2px;padding-right:2px }
.gap-1\.5 { gap:6px }
.text-\[11px\] { font-size:11px }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.rounded-full { border-radius:9999px }
.bg-emerald-500 { background-color:#10b981 }
.text-\[10\.5px\] { font-size:10.5px }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.py-2\.5 { padding-top:10px;padding-bottom:10px }
.bg-\[var\(--surface-subtle\)\]\/70 { background-color:rgba(15, 23, 42, 0.7) }
.px-2 { padding-left:8px;padding-right:8px }
.min-w-0 { min-width:0 }
.shrink-0 { flex-shrink:0 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-\[var\(--hairline-strong\)\] { background-color:var(--hairline-strong) }
.text-\[12\.5px\] { font-size:12.5px }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.hidden { display:none }
.inline-flex { display:inline-flex }
.rounded-\[5px\] { border-radius:5px }
.bg-emerald-500\/10 { background-color:rgba(16, 185, 129, 0.1) }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1\.5px\] { padding-top:1.5px;padding-bottom:1.5px }
.text-emerald-700 { color:#047857 }
.w-9 { width:36px }
.text-right { text-align:right }
.mt-2 { margin-top:8px }
.h-\[3\.5px\] { height:3.5px }
.w-full { width:100% }
.overflow-hidden { overflow:hidden }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.h-full { height:100% }
.duration-200 { transition-duration:200ms }
.bg-zinc-400\/35 { background-color:rgba(161, 161, 170, 0.35) }
.mt-3 { margin-top:12px }
.min-h-\[20px\] { min-height:20px }
.leading-relaxed { line-height:1.6 }
</style>
