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
  "Table2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pencil": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalHigh": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalMedium": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalLow": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Table2 = "Table2";
const Check = "Check";
const Pencil = "Pencil";
const RotateCcw = "RotateCcw";
const AlertCircle = "AlertCircle";
const SignalHigh = "SignalHigh";
const SignalMedium = "SignalMedium";
const SignalLow = "SignalLow";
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

@Component({
  selector: 'ag-inline-editable-table',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Table2\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Inline Editable Table\n            </span></div><div class=\"flex items-center gap-2\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }<div class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]\">@for (__r_7 of __nglist_6(); track $index; let __i_7 = $index) { <button type=\"button\" (click)=\"__ngev_7($event, __r_7, __i_7)\" [attr.class]=\"__ng_8(__r_7, __i_7)\">@if (__ng_9(__r_7, __i_7)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_10(__r_7, __i_7) }}</span><span class=\"font-mono-num\">{{ __ngnum_11(__r_7, __i_7) }}</span></button> }</div></div></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[var(--hairline)] px-3.5 py-2 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase sm:grid-cols-[68px_1fr_92px_94px_56px]\"><span>ID</span><span>Task</span><span class=\"hidden sm:block\">Priority</span><span>Status</span><span class=\"hidden text-right sm:block\">Spend</span></div><div class=\"divide-y divide-[var(--hairline)] bg-[var(--surface)]\">@for (__r_13 of __nglist_12(); track $index; let __i_13 = $index) { <div class=\"group grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-100 hover:bg-[var(--surface-subtle)] sm:grid-cols-[68px_1fr_92px_94px_56px]\" [attr.style]=\"__ngst_13(__r_13, __i_13)\"><span class=\"font-mono-code text-[11px] text-[var(--fg-subtle)]\">{{ __ng_14(__r_13, __i_13) }}</span><div class=\"min-w-0\">@if (__ng_15(__r_13, __i_13)) { <input type=\"text\" [value]=\"__ng_16(__r_13, __i_13)\" (input)=\"__ngev_17($event, __r_13, __i_13)\" (blur)=\"__ngev_18($event, __r_13, __i_13)\" (keydown)=\"__ngev_19($event, __r_13, __i_13)\" [attr.aria-label]=\"__ng_20(__r_13, __i_13)\" class=\"w-full rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[12.5px] font-medium text-[var(--fg)] shadow-[0_0_0_1.5px_rgba(14,165,233,0.45)] outline-none\" /> } @else { <button type=\"button\" (click)=\"__ngev_21($event, __r_13, __i_13)\" class=\"flex w-full cursor-text items-center gap-1.5 truncate rounded-[5px] py-0.5 text-left text-[12.5px] font-medium text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><span [attr.data-done]=\"__ng_22(__r_13, __i_13)\" [attr.class]=\"__ng_23(__r_13, __i_13)\">{{ __ng_24(__r_13, __i_13) }}</span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_25(__r_13, __i_13))\" [innerHTML]=\"__lucideSvg(\"Pencil\")\"></span></button> }</div><div class=\"hidden sm:block\"><span><span><button type=\"button\" class=\"inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-[var(--fg-muted)] transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_27(__r_13, __i_13))\" [innerHTML]=\"__ngDynIcon(__ng_26(__r_13, __i_13))\"></span><span>{{ __ng_28(__r_13, __i_13) }}</span></button></span><span><div class=\"mb-1.5 flex items-center justify-between text-[10.5px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase\"><span>Set priority</span><span class=\"font-mono-code normal-case\">{{ __ng_29(__r_13, __i_13) }}</span></div><div class=\"space-y-0.5\">@for (__r_31 of __nglist_30(__r_13, __i_13); track $index; let __i_31 = $index) { <button type=\"button\" (click)=\"__ngev_31($event, __r_13, __i_13, __r_31, __i_31)\" [attr.class]=\"__ng_32(__r_13, __i_13, __r_31, __i_31)\"><span class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_34(__r_13, __i_13, __r_31, __i_31))\" [innerHTML]=\"__ngDynIcon(__ng_33(__r_13, __i_13, __r_31, __i_31))\"></span><span><span class=\"block text-[12px] leading-tight font-medium\">{{ __ng_35(__r_13, __i_13, __r_31, __i_31) }}</span><span class=\"block text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_36(__r_13, __i_13, __r_31, __i_31) }}</span></span></span>@if (__ng_37(__r_13, __i_13, __r_31, __i_31)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_38(__r_13, __i_13, __r_31, __i_31))\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span> }</button> }</div></span></span></div><div class=\"flex justify-start\"><span><span [attr.class]=\"__ngsp_39(__r_13, __i_13)\">{{ __ngspl_39(__r_13, __i_13) }}</span></span></div><div class=\"hidden text-right sm:block\"><span class=\"font-mono-num\">{{ __ngnum_41(__r_13, __i_13) }}</span></div></div> }@if (__ng_42()) { <div class=\"px-4 py-8 text-center text-[12px] text-[var(--fg-subtle)]\">No tasks match the{{ __ng_43() }}<span class=\"font-medium text-[var(--fg-muted)]\">{{ __ng_44() }}</span>filter.\n              </div> }</div></div><div class=\"mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]\"><span>Click any title to edit inline · Click status to cycle</span><span class=\"inline-flex items-center gap-1.5\"><span>Visible spend</span><span class=\"font-mono-num\">{{ __ngnum_45() }}</span></span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.text-amber-600 { color:#d97706 }\n.text-zinc-800 { color:#27272a }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }"],
})
export class InlineEditableTableComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly inputRef: { current: any } = { current: null };
  readonly focusRafRef: { current: any } = { current: 0 };
  readonly rows = signal<TaskRow[]>(INITIAL_ROWS);
  readonly setRows = (__next: any) => { if (typeof __next === 'function') this.rows.update(__next); else this.rows.set(__next); };
  readonly filter = signal<FilterTab>('all');
  readonly setFilter = (__next: any) => { if (typeof __next === 'function') this.filter.update(__next); else this.filter.set(__next); };
  readonly editingId = signal<string | null>(null);
  readonly setEditingId = (__next: any) => { if (typeof __next === 'function') this.editingId.update(__next); else this.editingId.set(__next); };
  readonly draftTitle = signal('');
  readonly setDraftTitle = (__next: any) => { if (typeof __next === 'function') this.draftTitle.update(__next); else this.draftTitle.set(__next); };
  readonly openPriorityRowId = signal<string | null>(null);
  readonly setOpenPriorityRowId = (__next: any) => { if (typeof __next === 'function') this.openPriorityRowId.update(__next); else this.openPriorityRowId.set(__next); };
  readonly counts = computed(() => ((() => {
    const done = this.rows().filter((r) => r.status === 'done').length;
    return {
      all: this.rows().length,
      active: this.rows().length - done,
      done,
    };
  })()));
  readonly visibleRows = computed(() => ((() => {
    if (this.filter() === 'active') return this.rows().filter((r) => r.status !== 'done');
    if (this.filter() === 'done') return this.rows().filter((r) => r.status === 'done');
    return this.rows();
  })()));
  readonly visibleSpend = computed(() => ((this.visibleRows().reduce((sum, r) => sum + r.cost, 0))));
  readonly isModified = computed(() => ((this.rows().some(
        (r, i) =>
          r.title !== INITIAL_ROWS[i].title ||
          r.status !== INITIAL_ROWS[i].status ||
          r.priority !== INITIAL_ROWS[i].priority
      ))));
  readonly startEdit = (row: TaskRow) => {
    this.setEditingId(row.id);
    this.setDraftTitle(row.title);
    if (this.focusRafRef.current) cancelAnimationFrame(this.focusRafRef.current);
    this.focusRafRef.current = requestAnimationFrame(() => {
      this.inputRef.current?.focus();
      this.inputRef.current?.select();
    });
  };
  readonly commitEdit = (id: string) => {
    const trimmed = this.draftTitle().trim();
    if (trimmed) {
      this.setRows((prev) => prev.map((r) => (r.id === id ? { ...r, title: trimmed } : r)));
    }
    this.setEditingId(null);
  };
  readonly cycleStatus = (id: string) => {
    this.setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = STATUS_CYCLE.indexOf(r.status);
        const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        return { ...r, status: nextStatus };
      })
    );
  };
  readonly setPriority = (id: string, priority: Priority) => {
    this.setRows((prev) => prev.map((r) => (r.id === id ? { ...r, priority } : r)));
    this.setOpenPriorityRowId(null);
  };
  readonly tabs = computed(() => ([
    { id: 'all', label: 'All', count: this.counts().all },
    { id: 'active', label: 'Active', count: this.counts().active },
    { id: 'done', label: 'Done', count: this.counts().done },
  ]));
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.focusRafRef.current) cancelAnimationFrame(this.focusRafRef.current);
    };
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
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
  __ng_2() { return (this.isModified()); }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (() => {
                  this.setRows(INITIAL_ROWS);
                  this.setEditingId(null);
                })($event); }
  __ngic_5() { return "h-3 w-3"; }
  __nglist_6() {
    return (this.tabs() || []).map((tab: any, __idx: number) => {
                const isActive = this.filter() === tab.id;
                return { __br: 0, tab, isActive, __idx };
              });
  }
  __ngev_7($event: any, __r_7: any, __i_7: any) { return (() => this.setFilter(__r_7.tab.id))($event); }
  __ng_8(__r_7: any, __i_7: any) { return (cn(
                      'relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                      __r_7.isActive
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )); }
  __ng_9(__r_7: any, __i_7: any) { return (__r_7.isActive); }
  __ng_10(__r_7: any, __i_7: any) { return (__r_7.tab.label); }
  __ngnum_11(__r_7: any, __i_7: any) { const v = __r_7.tab.count; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __nglist_12() {
    return (this.visibleRows() || []).map((row: any, __idx: number) => {
                const isEditing = this.editingId() === row.id;
                const isDone = row.status === 'done';
                const pMeta = PRIORITY_META[row.priority];
                const PIcon = pMeta.Icon;

                return { __br: 0, row, isEditing, isDone, pMeta, PIcon, __idx };
              });
  }
  __ngst_13(__r_13: any, __i_13: any) { return __agStyle(null, {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.18, ease: EASE_OUT_FAST },
                    }); }
  __ng_14(__r_13: any, __i_13: any) { return (__r_13.row.key); }
  __ng_15(__r_13: any, __i_13: any) { return (__r_13.isEditing); }
  __ng_16(__r_13: any, __i_13: any) { return (this.draftTitle()); }
  __ngev_17($event: any, __r_13: any, __i_13: any) { return ((e) => this.setDraftTitle(e.target.value))($event); }
  __ngev_18($event: any, __r_13: any, __i_13: any) { return (() => this.commitEdit(__r_13.row.id))($event); }
  __ngev_19($event: any, __r_13: any, __i_13: any) { return ((e) => {
                            if (e.key === 'Enter') this.commitEdit(__r_13.row.id);
                            if (e.key === 'Escape') this.setEditingId(null);
                          })($event); }
  __ng_20(__r_13: any, __i_13: any) { return (`Edit task ${__r_13.row.key}`); }
  __ngev_21($event: any, __r_13: any, __i_13: any) { return (() => this.startEdit(__r_13.row))($event); }
  __ng_22(__r_13: any, __i_13: any) { return (__r_13.isDone ? 'true' : 'false'); }
  __ng_23(__r_13: any, __i_13: any) { return (cn(
                              'ui-strike-line truncate',
                              __r_13.isDone && 'text-[var(--fg-muted)]'
                            )); }
  __ng_24(__r_13: any, __i_13: any) { return (__r_13.row.title); }
  __ngic_25(__r_13: any, __i_13: any) { return "h-2.5 w-2.5 shrink-0 text-[var(--fg-subtle)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"; }
  __ng_26(__r_13: any, __i_13: any) { return (__r_13.PIcon); }
  __ngdic_27(__r_13: any, __i_13: any) { return cn('h-3.5 w-3.5 shrink-0', __r_13.pMeta.color); }
  __ng_28(__r_13: any, __i_13: any) { return (__r_13.pMeta.label); }
  __ng_29(__r_13: any, __i_13: any) { return (__r_13.row.key); }
  __nglist_30(__r_13: any, __i_13: any) {
    return (PRIORITY_ORDER || []).map((level: any, __idx: number) => {
                              const meta = PRIORITY_META[level];
                              const LevelIcon = meta.Icon;
                              const isSelected = __r_13.row.priority === level;
                              return { __br: 0, level, meta, LevelIcon, isSelected, __idx };
                            });
  }
  __ngev_31($event: any, __r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (() => this.setPriority(__r_13.row.id, __r_31.level))($event); }
  __ng_32(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (cn(
                                    'flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150',
                                    __r_31.isSelected
                                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )); }
  __ng_33(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (__r_31.LevelIcon); }
  __ngdic_34(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return cn('h-3.5 w-3.5 shrink-0', __r_31.meta.color); }
  __ng_35(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (__r_31.meta.label); }
  __ng_36(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (__r_31.meta.hint); }
  __ng_37(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return (__r_31.isSelected); }
  __ngic_38(__r_13: any, __i_13: any, __r_31: any, __i_31: any) { return "h-3.5 w-3.5 text-[var(--fg)]"; }
  __ngsp_39(__r_13: any, __i_13: any) { return __statusPillMeta(__r_13.row.status).cls; }
  __ngspl_39(__r_13: any, __i_13: any) { return __statusPillMeta(__r_13.row.status).label; }
  __ngnum_41(__r_13: any, __i_13: any) { const v = __r_13.row.cost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_42() { return (this.visibleRows().length === 0); }
  __ng_43() { return (' '); }
  __ng_44() { return (this.filter()); }
  __ngnum_45() { const v = this.visibleSpend(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
}
