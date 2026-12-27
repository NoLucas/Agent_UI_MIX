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
  "Calendar": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileCheck2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Flag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const ArrowRight = defineComponent({ name: "ArrowRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowRight", p.class, p.size, p.style); } });
const Calendar = defineComponent({ name: "Calendar", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Calendar", p.class, p.size, p.style); } });
const FileCheck2 = defineComponent({ name: "FileCheck2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("FileCheck2", p.class, p.size, p.style); } });
const Flag = defineComponent({ name: "Flag", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Flag", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
interface MilestoneDeliverable {
  id: string;
  label: string;
  artifact: string;
  metric: string;
}
interface MilestoneDef {
  id: 'spec' | 'prototype' | 'eval-gate' | 'release';
  title: string;
  date: string;
  owner: string;
  summary: string;
  tools: ToolKind[];
  deliverables: MilestoneDeliverable[];
}
const MILESTONES: MilestoneDef[] = [
  {
    id: 'spec',
    title: 'Spec',
    date: 'Apr 02',
    owner: 'Architect Agent',
    summary:
      'Finalized multi-turn tool schema, latency budgets, and deterministic fallback contracts.',
    tools: ['doc', 'sparkle'],
    deliverables: [
      { id: 's1', label: 'Agent contract RFC', artifact: 'rfc-091.md', metric: 'Approved' },
      { id: 's2', label: 'Guardrail boundary matrix', artifact: 'policy.yaml', metric: '14 rules' },
      { id: 's3', label: 'Golden eval rubric', artifact: 'rubric-v4.json', metric: '240 cases' },
    ],
  },
  {
    id: 'prototype',
    title: 'Prototype',
    date: 'Apr 05',
    owner: 'Builder Agent',
    summary:
      'Implemented parallel tool dispatch and streaming cache hooks across staging workers.',
    tools: ['code', 'terminal'],
    deliverables: [
      { id: 'p1', label: 'Async tool dispatcher', artifact: 'runner.ts', metric: '+38% faster' },
      { id: 'p2', label: 'Prompt prefix caching', artifact: 'cache-kv.ts', metric: '74% hit' },
      { id: 'p3', label: 'Integration smoke suite', artifact: 'smoke.log', metric: '68/68 pass' },
    ],
  },
  {
    id: 'eval-gate',
    title: 'Eval Gate',
    date: 'Apr 08',
    owner: 'Evaluator Agent',
    summary:
      'Validating regression threshold (>= 95% pass rate) and p95 latency ceiling on shadow replay.',
    tools: ['chart', 'shield'],
    deliverables: [
      { id: 'e1', label: 'Shadow replay benchmark', artifact: 'eval-run-48.json', metric: '96.4% pass' },
      { id: 'e2', label: 'PII & prompt-injection audit', artifact: 'redteam.pdf', metric: '0 leaks' },
      { id: 'e3', label: 'Token cost variance check', artifact: 'cost-diff.csv', metric: '-11.2%' },
    ],
  },
  {
    id: 'release',
    title: 'Release',
    date: 'Apr 11',
    owner: 'Release Guard',
    summary:
      'Progressive 10% -> 50% -> 100% traffic ramp with automated rollback trigger on error spike.',
    tools: ['github', 'database'],
    deliverables: [
      { id: 'r1', label: 'Signed container attestation', artifact: 'v2.9.0.sig', metric: 'Verified' },
      { id: 'r2', label: 'Canary SLO monitor', artifact: 'slo-guard.json', metric: 'p99 < 420ms' },
      { id: 'r3', label: 'Rollback snapshot', artifact: 'snap-v2.8.4', metric: 'Ready' },
    ],
  },
];
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const completedCount = ref<number>(2) as Ref<number>;
const setCompletedCount = (__next: any) => { completedCount.value = typeof __next === 'function' ? __next(completedCount.value) : __next; };
const selectedIdx = ref<number>(2) as Ref<number>;
const setSelectedIdx = (__next: any) => { selectedIdx.value = typeof __next === 'function' ? __next(selectedIdx.value) : __next; };
const isSprintComplete = computed(() => (completedCount.value >= MILESTONES.length));
const getMilestoneStatus = (idx: number): AgentNodeStatus => {
    if (idx < completedCount.value) return 'done';
    if (idx === completedCount.value) return 'running';
    return 'queued';
  };
const advanceSprint = () => {
    if (isSprintComplete.value) return;
    const nextCompleted = Math.min(MILESTONES.length, completedCount.value + 1);
    setCompletedCount(nextCompleted);
    setSelectedIdx(Math.min(MILESTONES.length - 1, nextCompleted));
  };
const resetSprint = () => {
    setCompletedCount(2);
    setSelectedIdx(2);
  };
const selected = computed(() => (MILESTONES[selectedIdx.value]));
const selectedStatus = computed(() => (getMilestoneStatus(selectedIdx.value)));
const spineProgress = computed(() => (Math.min(1, completedCount.value / (MILESTONES.length - 1))));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vf_2() { return (`${completedCount.value}/${MILESTONES.length} complete`); }
function __vf_3() { return (!isSprintComplete.value); }
function __vf_4() { return (completedCount.value === MILESTONES.length - 1 ? 'Ship release' : 'Pass gate'); }
function __vf_5() { return (cn(
                'relative h-full w-full overflow-hidden rounded-full transition-colors duration-200',
                isSprintComplete.value ? 'bg-emerald-500/85' : 'bg-sky-500/80'
              )); }
function __vf_6() { return (__agStyle({ transformOrigin: 'left center' }, { scaleX: spineProgress.value })); }
function __vlist_7() {
  return (MILESTONES || []).map((milestone: any, idx: number) => {
              const status = getMilestoneStatus(idx);
              const isSelected = idx === selectedIdx.value;
              const isDone = status === 'done';
              const isRunning = status === 'running';

              return { __br: 0, milestone, idx, status, isSelected, isDone, isRunning };
            });
}
function __vf_8(__r_8: any, idx: any) { return (__r_8.isSelected ? 'step' : undefined); }
function __vh_9($event: any, __r_8: any, idx: any) { return (() => setSelectedIdx(__r_8.idx))($event); }
function __vf_10(__r_8: any, idx: any) { return (cn(
                    'relative flex cursor-pointer flex-col items-center rounded-[9px] px-1.5 py-2 transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_8.isSelected
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]/70'
                  )); }
function __vf_11(__r_8: any, idx: any) { return (19); }
function __vf_12(__r_8: any, idx: any) { return (12); }
function __vf_13(__r_8: any, idx: any) { return (cn(
                      'relative z-10 mt-1.5 text-[11.5px] font-medium tracking-[-0.01em]',
                      __r_8.isSelected || __r_8.isDone || __r_8.isRunning
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )); }
function __vf_14() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } })); }
function __vlist_15() {
  return (selected.value.deliverables || []).map((item: any, itemIdx: number) => {
                  const itemDone =
                    selectedStatus.value === 'done' ||
                    (selectedStatus.value === 'running' && itemIdx < 2);
                  const itemRunning = selectedStatus.value === 'running' && !itemDone;

                  return { __br: 0, item, itemIdx, itemDone, itemRunning };
                });
}
function __vf_16(__r_16: any, itemIdx: any) { return (15); }
function __vf_17(__r_16: any, itemIdx: any) { return (11); }
function __vf_18(__r_16: any, itemIdx: any) { return (__r_16.itemDone ? 'true' : 'false'); }
function __vf_19(__r_16: any, itemIdx: any) { return (cn(
                            'ui-strike-line truncate text-[11.5px] font-medium',
                            __r_16.itemDone ? 'text-[var(--fg-muted)]' : 'text-[var(--fg)]'
                          )); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Flag class="h-3.5 w-3.5" :style="__vf_1()"></Flag><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Sprint Milestones
            </span><span class="font-mono-num text-[11.5px] text-[var(--fg-subtle)]">· <BlurSwapLabel :text="__vf_2()"></BlurSwapLabel></span></div><div class="flex items-center gap-1.5"><template v-if="__vf_3()"><Button size="xs" variant="sky" @click="advanceSprint($event)">{{ __vf_4() }}<ArrowRight class="h-3 w-3"></ArrowRight></Button></template><Button size="xs" variant="ghost" @click="resetSprint($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
            </Button></div></div><div class="relative pt-1 pb-2"><div class="pointer-events-none absolute top-[23px] right-[12.5%] left-[12.5%] h-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_5()" :style="__vf_6()"><span class="ui-bar-shine pointer-events-none absolute inset-0"></span></div></div><div class="relative grid grid-cols-4 gap-1.5"><template v-for="(__r_8, idx) in __vlist_7()" :key="idx"><button type="button" :aria-current="__vf_8(__r_8, idx)" @click="__vh_9($event, __r_8, idx)" :class="__vf_10(__r_8, idx)"><template v-if="__r_8.isSelected"><span class="pointer-events-none absolute inset-0 rounded-[9px] bg-[var(--surface-subtle)]"></span></template><span class="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] ring-[3px] ring-[var(--surface)]"><template v-if="__r_8.isDone"><DrawCheckCircle checked :size="__vf_11(__r_8, idx)" class="!bg-emerald-600 dark:!bg-emerald-500"></DrawCheckCircle></template><template v-else><template v-if="__r_8.isRunning"><span class="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-400"><RaySpinner :size="__vf_12(__r_8, idx)"></RaySpinner></span></template><template v-else><span class="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full bg-zinc-400/70 dark:bg-zinc-600"></span></span></template></template></span><span :class="__vf_13(__r_8, idx)">{{ __r_8.milestone.title }}</span><span class="font-mono-num relative z-10 mt-0.5 text-[10px] text-[var(--fg-subtle)]">{{ __r_8.milestone.date }}</span></button></template></div></div><div class="surface-inset mt-2.5 overflow-hidden p-3.5"><div :style="__vf_14()"><div class="flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-2"><span class="text-[12.5px] font-medium text-[var(--fg)]">{{ selected.title }}</span><span class="inline-flex items-center gap-1 text-[11px] text-[var(--fg-subtle)]"><Calendar class="h-3 w-3"></Calendar>{{ selected.date }}</span><span class="text-[11px] text-[var(--fg-subtle)]">· {{ selected.owner }}</span><ToolBadgeCluster :tools="selected.tools" size="xs"></ToolBadgeCluster></div><StatusPill :status="selectedStatus"></StatusPill></div><p class="mt-1.5 text-[12px] leading-relaxed text-[var(--fg-muted)]">{{ selected.summary }}</p><div class="mt-3 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]"><template v-for="(__r_16, itemIdx) in __vlist_15()" :key="itemIdx"><div class="flex items-center justify-between gap-2 py-2 first:pt-2.5 last:pb-0.5"><div class="flex min-w-0 items-center gap-2"><template v-if="__r_16.itemDone"><DrawCheckCircle checked :size="__vf_16(__r_16, itemIdx)" class="!bg-emerald-600 dark:!bg-emerald-500"></DrawCheckCircle></template><template v-else><template v-if="__r_16.itemRunning"><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky-500/12 text-sky-600 dark:text-sky-400"><RaySpinner :size="__vf_17(__r_16, itemIdx)"></RaySpinner></span></template><template v-else><span class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-subtle)]"><FileCheck2 class="h-2.5 w-2.5"></FileCheck2></span></template></template><span :data-done="__vf_18(__r_16, itemIdx)" :class="__vf_19(__r_16, itemIdx)"><template v-if="__r_16.itemRunning"><ShimmerText active>{{ __r_16.item.label }}</ShimmerText></template><template v-else>{{ __r_16.item.label }}</template></span><span class="font-mono-code hidden text-[10.5px] text-[var(--fg-subtle)] sm:inline">{{ __r_16.item.artifact }}</span></div><span class="font-mono-num shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] text-[var(--fg-muted)]">{{ __r_16.item.metric }}</span></div></template></div></div></div></div>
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
