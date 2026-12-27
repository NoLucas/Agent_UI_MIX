import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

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
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "DollarSign": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Filter": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Wrench": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Activity = "Activity";
const Check = "Check";
const Cpu = "Cpu";
const DollarSign = "DollarSign";
const Filter = "Filter";
const Plus = "Plus";
const RotateCcw = "RotateCcw";
const Wrench = "Wrench";
const X = "X";
type FacetField = 'status' | 'model' | 'cost' | 'tool';
interface ActiveFacet {
  id: string;
  field: FacetField;
  label: string;
  operator: string;
  valueLabel: string;
  value: string;
}
interface AgentRunItem {
  id: string;
  code: string;
  title: string;
  status: AgentNodeStatus;
  modelGroup: 'Opus' | 'Sonnet' | 'GPT-5';
  modelLabel: string;
  cost: number;
  durationSec: number;
  tools: ToolKind[];
}
const AGENT_RUNS: AgentRunItem[] = [
  {
    id: 'r1',
    code: 'run_84a2',
    title: 'Pricing tier reconciliation & Stripe sync',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.84,
    durationSec: 142,
    tools: ['stripe', 'database', 'code'],
  },
  {
    id: 'r2',
    code: 'run_84a9',
    title: 'Enterprise SSO SAML metadata verifier',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.26,
    durationSec: 218,
    tools: ['shield', 'terminal', 'github'],
  },
  {
    id: 'r3',
    code: 'run_84b4',
    title: 'Checkout webhook retry test suite',
    status: 'done',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.62,
    durationSec: 94,
    tools: ['terminal', 'code'],
  },
  {
    id: 'r4',
    code: 'run_84c1',
    title: 'Onboarding docs changelog sweep',
    status: 'running',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.31,
    durationSec: 64,
    tools: ['doc', 'github'],
  },
  {
    id: 'r5',
    code: 'run_84c8',
    title: 'Production schema index migration gate',
    status: 'needs-you',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.48,
    durationSec: 305,
    tools: ['database', 'shield'],
  },
  {
    id: 'r6',
    code: 'run_84d3',
    title: 'Invoice PDF layout regression check',
    status: 'done',
    modelGroup: 'GPT-5',
    modelLabel: 'GPT-5.2',
    cost: 0.19,
    durationSec: 47,
    tools: ['browser', 'code'],
  },
  {
    id: 'r7',
    code: 'run_84e0',
    title: 'Rate-limit fallback chaos probe',
    status: 'failed',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.74,
    durationSec: 112,
    tools: ['terminal', 'chart'],
  },
];
const FACET_CATALOG: {
  group: string;
  field: FacetField;
  options: Omit<ActiveFacet, 'id'>[];
}[] = [
  {
    group: 'Status',
    field: 'status',
    options: [
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Done', value: 'done' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Needs you', value: 'needs-you' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Failed', value: 'failed' },
    ],
  },
  {
    group: 'Model',
    field: 'model',
    options: [
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Sonnet', value: 'Sonnet' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'GPT-5', value: 'GPT-5' },
    ],
  },
  {
    group: 'Cost',
    field: 'cost',
    options: [
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$1.00', value: 'gt:1.0' },
      { field: 'cost', label: 'Cost', operator: '<', valueLabel: '$0.50', value: 'lt:0.5' },
    ],
  },
  {
    group: 'Tool',
    field: 'tool',
    options: [
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Terminal', value: 'terminal' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Database', value: 'database' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Shield', value: 'shield' },
    ],
  },
];
const DEFAULT_FACETS: ActiveFacet[] = [
  { id: 'status:running', field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
  { id: 'model:Opus', field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
  { id: 'cost:gt:0.5', field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
];
function fieldIcon(field: FacetField) {
  switch (field) {
    case 'status':
      return Activity;
    case 'model':
      return Cpu;
    case 'cost':
      return DollarSign;
    case 'tool':
      return Wrench;
  }
}
function matchesFacet(run: AgentRunItem, facet: ActiveFacet): boolean {
  switch (facet.field) {
    case 'status':
      return run.status === facet.value;
    case 'model':
      return run.modelGroup === facet.value;
    case 'cost': {
      const [cmp, raw] = facet.value.split(':');
      const threshold = Number(raw);
      return cmp === 'gt' ? run.cost > threshold : run.cost < threshold;
    }
    case 'tool':
      return run.tools.includes(facet.value as ToolKind);
  }
}

@Component({
  selector: 'ag-filter-facet-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Filter\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Filter Facets\n            </span><span class=\"inline-flex items-center gap-1 text-[11.5px] text-[var(--fg-subtle)]\">· <span class=\"font-mono-num\">{{ __ngnum_2() }}</span>of{{ __ng_3() }}<span class=\"font-mono-num\">{{ __ng_4() }}</span>runs\n            </span></div><div class=\"flex items-center gap-1\">@if (__ng_5()) { <button type=\"button\" [attr.class]=\"__ngb_6()\" (click)=\"__ngev_7($event)\">Clear\n              </button> }@if (__ng_8()) { <button type=\"button\" [attr.class]=\"__ngb_9()\" (click)=\"__ngev_10($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Defaults\n              </button> }</div></div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\"><div class=\"flex flex-wrap items-center gap-1.5 px-2.5 py-2\">@for (__r_13 of __nglist_12(); track $index; let __i_13 = $index) { <div class=\"inline-flex h-[26px] items-center overflow-hidden rounded-[7px] bg-[var(--surface)] text-[11.5px] shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_13(__r_13, __i_13)\"><span class=\"inline-flex h-full items-center gap-1 border-r border-[var(--hairline)] px-2 text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_15(__r_13, __i_13))\" [innerHTML]=\"__ngDynIcon(__ng_14(__r_13, __i_13))\"></span><span>{{ __ng_16(__r_13, __i_13) }}</span></span><span class=\"inline-flex h-full items-center border-r border-[var(--hairline)] bg-[var(--surface-subtle)] px-1.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_17(__r_13, __i_13) }}</span><button type=\"button\" (click)=\"__ngev_18($event, __r_13, __i_13)\" title=\"Click to cycle value\" class=\"inline-flex h-full cursor-pointer items-center border-r border-[var(--hairline)] px-2 font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]\">{{ __ng_19(__r_13, __i_13) }}</button><button type=\"button\" (click)=\"__ngev_20($event, __r_13, __i_13)\" [attr.aria-label]=\"__ng_21(__r_13, __i_13)\" class=\"inline-flex h-full w-6 cursor-pointer items-center justify-center text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22(__r_13, __i_13))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div> }<span><span><button type=\"button\" [attr.class]=\"__ngb_23()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24())\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span>Filter\n                </button></span><span><div class=\"space-y-3\"><div class=\"flex items-center justify-between\"><span class=\"text-[11.5px] font-medium text-[var(--fg)]\">Add or toggle facet\n                    </span><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_25() }}active\n                    </span></div><div class=\"space-y-2.5\">@for (__r_27 of __nglist_26(); track $index; let __i_27 = $index) { <div><div class=\"mb-1 flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-subtle)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_28(__r_27, __i_27))\" [innerHTML]=\"__ngDynIcon(__ng_27(__r_27, __i_27))\"></span><span>{{ __ng_29(__r_27, __i_27) }}</span></div><div class=\"flex flex-wrap gap-1\">@for (__r_31 of __nglist_30(__r_27, __i_27); track $index; let __i_31 = $index) { <button type=\"button\" (click)=\"__ngev_31($event, __r_27, __i_27, __r_31, __i_31)\" [attr.class]=\"__ng_32(__r_27, __i_27, __r_31, __i_31)\">@if (__ng_33(__r_27, __i_27, __r_31, __i_31)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_34(__r_27, __i_27, __r_31, __i_31))\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span> }<span>{{ __ng_35(__r_27, __i_27, __r_31, __i_31) }}</span></button> }</div></div> }</div></div></span></span></div><div class=\"surface-hairline-row flex min-h-[208px] flex-col bg-[var(--surface)]/55\">@if (__ng_36()) { @for (run of (__ng_37() || []); track $index; let idx = $index) { <div [attr.class]=\"__ng_38(run, idx)\" [attr.style]=\"__ngst_39(run, idx)\"><div class=\"flex min-w-0 flex-1 items-center gap-2.5\"><span [attr.class]=\"__ngsp_40(run, idx)\">{{ __ngspl_40(run, idx) }}</span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_42(run, idx) }}</p><div class=\"mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"font-mono-code\">{{ __ng_43(run, idx) }}</span><span>·</span><span>{{ __ng_44(run, idx) }}</span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_45(run, idx); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span></div></div></div><div class=\"flex shrink-0 items-center gap-3 text-[11px]\"><span class=\"font-mono-num text-[var(--fg-subtle)]\">{{ __ng_46(run, idx) }}</span><span class=\"font-mono-num min-w-[42px] text-right font-medium text-[var(--fg)]\">{{ __ng_47(run, idx) }}</span></div></div> } } @else { <div class=\"flex flex-1 flex-col items-center justify-center px-4 py-8 text-center\" [attr.style]=\"__ngst_48()\"><p class=\"text-[12px] font-medium text-[var(--fg)]\">No agent runs match all active facets\n                  </p><p class=\"mt-1 text-[11.5px] text-[var(--fg-subtle)]\">Remove a filter pill or click any value to cycle constraints.\n                  </p><div class=\"mt-3 flex items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_49()\" (click)=\"__ngev_50($event)\">Show all runs\n                    </button><button type=\"button\" [attr.class]=\"__ngb_51()\" (click)=\"__ngev_52($event)\">Restore defaults\n                    </button></div></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class FilterFacetBarComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly facets = signal<ActiveFacet[]>(DEFAULT_FACETS);
  readonly setFacets = (__next: any) => { if (typeof __next === 'function') this.facets.update(__next); else this.facets.set(__next); };
  readonly popoverOpen = signal(false);
  readonly setPopoverOpen = (__next: any) => { if (typeof __next === 'function') this.popoverOpen.update(__next); else this.popoverOpen.set(__next); };
  readonly filteredRuns = computed(() => ((() => {
    if (this.facets().length === 0) return AGENT_RUNS;
    return AGENT_RUNS.filter((run) => this.facets().every((facet) => matchesFacet(run, facet)));
  })()));
  readonly toggleFacetOption = (option: Omit<ActiveFacet, 'id'>) => {
    const nextId = `${option.field}:${option.value}`;
    this.setFacets((prev) => {
      const exactExists = prev.some((f) => f.id === nextId);
      if (exactExists) {
        return prev.filter((f) => f.id !== nextId);
      }
      const withoutSameField = prev.filter((f) => f.field !== option.field);
      return [...withoutSameField, { ...option, id: nextId }];
    });
  };
  readonly removeFacet = (id: string) => {
    this.setFacets((prev) => prev.filter((f) => f.id !== id));
  };
  readonly cycleFacetValue = (facet: ActiveFacet) => {
    const group = FACET_CATALOG.find((g) => g.field === facet.field);
    if (!group) return;
    const currentIdx = group.options.findIndex((o) => o.value === facet.value);
    const nextOption = group.options[(currentIdx + 1) % group.options.length];
    const nextId = `${nextOption.field}:${nextOption.value}`;
    this.setFacets((prev) =>
      prev.map((f) => (f.id === facet.id ? { ...nextOption, id: nextId } : f))
    );
  };
  readonly clearAll = () => this.setFacets([]);
  readonly resetDefaults = () => this.setFacets(DEFAULT_FACETS);
  readonly isDefaultState = computed(() => (this.facets().length === DEFAULT_FACETS.length &&
    DEFAULT_FACETS.every((d) => this.facets().some((f) => f.id === d.id))));
  constructor() {
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngnum_2() { const v = this.filteredRuns().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (' '); }
  __ng_4() { return (AGENT_RUNS.length); }
  __ng_5() { return (this.facets().length > 0); }
  __ngb_6() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_7($event: any) { return (this.clearAll)($event); }
  __ng_8() { return (!this.isDefaultState()); }
  __ngb_9() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_10($event: any) { return (this.resetDefaults)($event); }
  __ngic_11() { return "h-3 w-3"; }
  __nglist_12() {
    return (this.facets() || []).map((facet: any, __idx: number) => {
                const Icon = fieldIcon(facet.field);
                return { __br: 0, facet, Icon, __idx };
              });
  }
  __ngst_13(__r_13: any, __i_13: any) { return __agStyle(null, { opacity: 1, scale: 1, transition: TRANSITION_ENTER }); }
  __ng_14(__r_13: any, __i_13: any) { return (__r_13.Icon); }
  __ngdic_15(__r_13: any, __i_13: any) { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_16(__r_13: any, __i_13: any) { return (__r_13.facet.label); }
  __ng_17(__r_13: any, __i_13: any) { return (__r_13.facet.operator); }
  __ngev_18($event: any, __r_13: any, __i_13: any) { return (() => this.cycleFacetValue(__r_13.facet))($event); }
  __ng_19(__r_13: any, __i_13: any) { return (__r_13.facet.valueLabel); }
  __ngev_20($event: any, __r_13: any, __i_13: any) { return (() => this.removeFacet(__r_13.facet.id))($event); }
  __ng_21(__r_13: any, __i_13: any) { return (`Remove ${__r_13.facet.label} filter`); }
  __ngic_22(__r_13: any, __i_13: any) { return "h-3 w-3"; }
  __ngb_23() { return this.__btnCls("secondary", "xs", "h-[26px] rounded-[7px] px-2"); }
  __ngic_24() { return "h-3 w-3 text-[var(--fg-subtle)]"; }
  __ng_25() { return (this.facets().length); }
  __nglist_26() {
    return (FACET_CATALOG || []).map((group: any, __idx: number) => {
                      const GroupIcon = fieldIcon(group.field);
                      return { __br: 0, group, GroupIcon, __idx };
                    });
  }
  __ng_27(__r_27: any, __i_27: any) { return (__r_27.GroupIcon); }
  __ngdic_28(__r_27: any, __i_27: any) { return "h-3 w-3"; }
  __ng_29(__r_27: any, __i_27: any) { return (__r_27.group.group); }
  __nglist_30(__r_27: any, __i_27: any) {
    return (__r_27.group.options || []).map((opt: any, __idx: number) => {
                              const optionId = `${opt.field}:${opt.value}`;
                              const active = this.facets().some((f) => f.id === optionId);
                              return { __br: 0, opt, optionId, active, __idx };
                            });
  }
  __ngev_31($event: any, __r_27: any, __i_27: any, __r_31: any, __i_31: any) { return (() => this.toggleFacetOption(__r_31.opt))($event); }
  __ng_32(__r_27: any, __i_27: any, __r_31: any, __i_31: any) { return (cn(
                                    'inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors duration-150',
                                    __r_31.active
                                      ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )); }
  __ng_33(__r_27: any, __i_27: any, __r_31: any, __i_31: any) { return (__r_31.active); }
  __ngic_34(__r_27: any, __i_27: any, __r_31: any, __i_31: any) { return "h-2.5 w-2.5"; }
  __ng_35(__r_27: any, __i_27: any, __r_31: any, __i_31: any) { return (__r_31.opt.operator !== 'is' && __r_31.opt.operator !== 'uses'
                                      ? `${__r_31.opt.operator} ${__r_31.opt.valueLabel}`
                                      : __r_31.opt.valueLabel); }
  __ng_36() { return (this.filteredRuns().length > 0); }
  __ng_37() { return (this.filteredRuns()); }
  __ng_38(run: any, idx: any) { return (cn(
                      'flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]/65',
                      idx > 0 && 'surface-hairline-row'
                    )); }
  __ngst_39(run: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ngsp_40(run: any, idx: any) { return __statusPillMeta(run.status).cls; }
  __ngspl_40(run: any, idx: any) { return __statusPillMeta(run.status).label; }
  __ng_42(run: any, idx: any) { return (run.title); }
  __ng_43(run: any, idx: any) { return (run.code); }
  __ng_44(run: any, idx: any) { return (run.modelLabel); }
  __ngtb_45(run: any, idx: any) { return (run.tools) || []; }
  __ng_46(run: any, idx: any) { return (formatDuration(run.durationSec)); }
  __ng_47(run: any, idx: any) { return (defaultFormatCost(run.cost)); }
  __ngst_48() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ngb_49() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_50($event: any) { return (this.clearAll)($event); }
  __ngb_51() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_52($event: any) { return (this.resetDefaults)($event); }
}
