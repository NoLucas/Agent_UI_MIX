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
  "Archive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Tag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Archive = "Archive";
const Layers = "Layers";
const Pause = "Pause";
const Play = "Play";
const RotateCcw = "RotateCcw";
const Tag = "Tag";
const Undo2 = "Undo2";
const X = "X";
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

@Component({
  selector: 'ag-ambient-command-rail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.tabIndex]=\"__ng_0()\" [attr.class]=\"__ng_1()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"Layers\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Runs &amp;amp; Ambient Rail\n          </span><span class=\"font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]\"><span class=\"font-mono-num\">{{ __ngnum_3() }}</span>active\n          </span></div><div class=\"flex items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\" [disabled]=\"__ng_6()\">{{ __ng_7() }}</button>@if (__ng_8()) { <button type=\"button\" [attr.class]=\"__ngb_9()\" (click)=\"__ngev_10($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n            </button> }</div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_12()\"><div class=\"ag-fold-inner\"><div class=\"mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[12px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span class=\"truncate\">{{ __ng_13() }}</span><div class=\"flex shrink-0 items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_14()\" (click)=\"__ngev_15($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_16())\" [innerHTML]=\"__lucideSvg(\"Undo2\")\"></span>Undo\n              <span>Z</span></button><button type=\"button\" (click)=\"__ngev_17($event)\" aria-label=\"Dismiss notice\" class=\"inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div></div></div><div class=\"overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"divide-y divide-[var(--hairline)]\">@for (__r_20 of __nglist_19(); track $index; let idx = $index) { <div (click)=\"__ngev_20($event, __r_20, idx)\" role=\"checkbox\" [attr.aria-checked]=\"__ng_21(__r_20, idx)\" [attr.tabIndex]=\"__ng_22(__r_20, idx)\" (keydown)=\"__ngev_23($event, __r_20, idx)\" [attr.class]=\"__ng_24(__r_20, idx)\" [attr.style]=\"__ngst_25(__r_20, idx)\"><div class=\"flex min-w-0 items-center gap-2.5\"><span aria-hidden=\"true\" [attr.class]=\"__ng_26(__r_20, idx)\">@if (__ng_27(__r_20, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }</span><div class=\"min-w-0\"><div class=\"flex flex-wrap items-center gap-1.5\"><span class=\"font-mono-code truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_28(__r_20, idx) }}</span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_29(__r_20, idx); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span>@for (tag of (__ng_30(__r_20, idx) || []); track $index; let __i_30 = $index) { <span [attr.class]=\"__ng_31(__r_20, idx, tag, __i_30)\">{{ __ng_32(__r_20, idx, tag, __i_30) }}</span> }</div><p class=\"mt-0.5 truncate text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_33(__r_20, idx) }}</p></div></div><div class=\"flex shrink-0 items-center gap-2.5\"><span [attr.class]=\"__ngsp_34(__r_20, idx)\">{{ __ngspl_34(__r_20, idx) }}</span><div class=\"font-mono-num hidden text-right text-[11px] text-[var(--fg-subtle)] sm:block\"><div>{{ __ng_36(__r_20, idx) }}</div><div class=\"text-[10.5px]\">{{ __ng_37(__r_20, idx) }}</div></div></div></div> }@if (__ng_38()) { <div class=\"flex flex-col items-center justify-center px-4 py-8 text-center\"><p class=\"text-[12.5px] font-medium text-[var(--fg)]\">All agent runs archived</p><p class=\"mt-0.5 text-[11.5px] text-[var(--fg-subtle)]\">Use Undo above or restore the sample queue.\n                </p><button type=\"button\" [attr.class]=\"__ngb_39()\" (click)=\"__ngev_40($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_41())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore runs\n                </button></div> }</div></div><div class=\"mt-4 flex min-h-[44px] items-center justify-center\">@if (__ng_42()) { <div class=\"inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-1.5\" [attr.style]=\"__ngst_43()\"><div class=\"flex items-center gap-1.5 pl-2 pr-1 text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\"><span class=\"font-mono-num\">{{ __ngnum_44() }}</span></span><span class=\"text-[var(--fg-muted)]\">selected</span><button type=\"button\" (click)=\"__ngev_45($event)\" aria-label=\"Clear selection\" class=\"inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_46())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div><span aria-hidden=\"true\" class=\"mx-0.5 h-4 w-px bg-[var(--hairline-strong)]\"></span><button type=\"button\" [attr.class]=\"__ngb_47()\" (click)=\"__ngev_48($event)\">@if (__ng_49()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_50())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_51())\" [innerHTML]=\"__lucideSvg(\"Pause\")\"></span> }<span>{{ __ng_52() }}</span><span>P</span></button><span><span><button type=\"button\" [attr.class]=\"__ngb_53()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_54())\" [innerHTML]=\"__lucideSvg(\"Tag\")\"></span><span>Tag</span><span>T</span></button></span><span><div class=\"w-full\"><div class=\"mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--fg-subtle)]\"><span>Toggle tag on {{ __ng_55() }}{{ __ng_56() }}</span><span>T</span></div><div class=\"flex flex-col gap-1\">@for (__r_58 of __nglist_57(); track $index; let __i_58 = $index) { <button type=\"button\" (click)=\"__ngev_58($event, __r_58, __i_58)\" class=\"flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-[12px] text-[var(--fg)] transition-colors duration-150 hover:bg-[var(--surface-hover)]\"><span class=\"flex items-center gap-2\"><span [attr.class]=\"__ng_59(__r_58, __i_58)\"></span>{{ __ng_60(__r_58, __i_58) }}</span>@if (__ng_61(__r_58, __i_58)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }</button> }</div></div></span></span><button type=\"button\" [attr.class]=\"__ngb_62()\" (click)=\"__ngev_63($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_64())\" [innerHTML]=\"__lucideSvg(\"Archive\")\"></span><span>Archive</span><span>E</span></button></div> } @else { <p class=\"text-[11.5px] text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_65()\">Select one or more runs (Shift+click for range) to lift the contextual command rail.\n            </p> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AmbientCommandRailComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly lastClickedIndexRef: { current: any } = { current: null };
  readonly containerRef: { current: any } = { current: null };
  readonly runs = signal<AgentRunRow[]>(INITIAL_RUNS);
  readonly setRuns = (__next: any) => { if (typeof __next === 'function') this.runs.update(__next); else this.runs.set(__next); };
  readonly selectedIds = signal<string[]>(['run-01', 'run-02']);
  readonly setSelectedIds = (__next: any) => { if (typeof __next === 'function') this.selectedIds.update(__next); else this.selectedIds.set(__next); };
  readonly tagMenuOpen = signal(false);
  readonly setTagMenuOpen = (__next: any) => { if (typeof __next === 'function') this.tagMenuOpen.update(__next); else this.tagMenuOpen.set(__next); };
  readonly undoState = signal<UndoSnapshot | null>(null);
  readonly setUndoState = (__next: any) => { if (typeof __next === 'function') this.undoState.update(__next); else this.undoState.set(__next); };
  readonly lastUndoMsg = signal('');
  readonly setLastUndoMsg = (__next: any) => { if (typeof __next === 'function') this.lastUndoMsg.update(__next); else this.lastUndoMsg.set(__next); };
  readonly selectedSet = computed(() => (new Set(this.selectedIds())));
  readonly selectedRuns = computed(() => (this.runs().filter((r) => this.selectedSet().has(r.id))));
  readonly selectedCount = computed(() => (this.selectedRuns().length));
  readonly allSelected = computed(() => (this.runs().length > 0 && this.selectedCount() === this.runs().length));
  readonly allSelectedStopped = computed(() => (this.selectedCount() > 0 && this.selectedRuns().every((r) => r.status === 'stopped')));
  readonly toggleRow = (id: string, index: number, shiftKey: boolean) => {
    if (shiftKey && this.lastClickedIndexRef.current !== null) {
      const start = Math.min(this.lastClickedIndexRef.current, index);
      const end = Math.max(this.lastClickedIndexRef.current, index);
      const rangeIds = this.runs().slice(start, end + 1).map((r) => r.id);
      this.setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
      return;
    }

    this.lastClickedIndexRef.current = index;
    this.setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  readonly toggleAll = () => {
    if (this.allSelected()) {
      this.setSelectedIds([]);
    } else {
      this.setSelectedIds(this.runs().map((r) => r.id));
    }
  };
  readonly recordUndo = (snapshot: UndoSnapshot) => {
    this.setLastUndoMsg(snapshot.message);
    this.setUndoState(snapshot);
  };
  readonly handlePauseOrResume = () => {
    if (this.selectedCount() === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: this.allSelectedStopped()
        ? `Resumed ${this.selectedCount()} ${this.selectedCount() === 1 ? 'run' : 'runs'}`
        : `Paused ${this.selectedCount()} ${this.selectedCount() === 1 ? 'run' : 'runs'}`,
      runs: this.runs(),
      selectedIds: this.selectedIds(),
    };

    this.setRuns((prev) =>
      prev.map((run) => {
        if (!this.selectedSet().has(run.id)) return run;
        return { ...run, status: this.allSelectedStopped() ? 'running' : 'stopped' };
      })
    );
    this.recordUndo(prevSnapshot);
  };
  readonly handleApplyTag = (tag: string) => {
    if (this.selectedCount() === 0) return;
    const allHaveTag = this.selectedRuns().every((r) => r.tags.includes(tag));
    const prevSnapshot: UndoSnapshot = {
      message: allHaveTag
        ? `Removed "${tag}" from ${this.selectedCount()} ${this.selectedCount() === 1 ? 'run' : 'runs'}`
        : `Tagged ${this.selectedCount()} ${this.selectedCount() === 1 ? 'run' : 'runs'} with "${tag}"`,
      runs: this.runs(),
      selectedIds: this.selectedIds(),
    };

    this.setRuns((prev) =>
      prev.map((run) => {
        if (!this.selectedSet().has(run.id)) return run;
        const nextTags = allHaveTag
          ? run.tags.filter((t) => t !== tag)
          : Array.from(new Set([...run.tags, tag]));
        return { ...run, tags: nextTags };
      })
    );
    this.setTagMenuOpen(false);
    this.recordUndo(prevSnapshot);
  };
  readonly handleArchive = () => {
    if (this.selectedCount() === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: `Archived ${this.selectedCount()} ${this.selectedCount() === 1 ? 'run' : 'runs'}`,
      runs: this.runs(),
      selectedIds: this.selectedIds(),
    };

    this.setRuns((prev) => prev.filter((run) => !this.selectedSet().has(run.id)));
    this.setSelectedIds([]);
    this.setTagMenuOpen(false);
    this.recordUndo(prevSnapshot);
  };
  readonly handleUndo = () => {
    if (!this.undoState()) return;
    this.setRuns(this.undoState().runs);
    this.setSelectedIds(this.undoState().selectedIds);
    this.setUndoState(null);
  };
  readonly handleResetDemo = () => {
    this.setRuns(INITIAL_RUNS);
    this.setSelectedIds([]);
    this.setUndoState(null);
  };
  readonly isMutated = computed(() => (this.runs().length !== INITIAL_RUNS.length ||
    this.runs().some(
      (r, idx) =>
        INITIAL_RUNS[idx]?.id !== r.id ||
        INITIAL_RUNS[idx]?.status !== r.status ||
        INITIAL_RUNS[idx]?.tags.join(',') !== r.tags.join(',')
    )));
  constructor() {
    effect((onCleanup) => {
      const __cleanup = (() => {
    const node = this.containerRef.current;
    if (!node) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'escape' && this.selectedCount() > 0) {
        e.preventDefault();
        this.setSelectedIds([]);
        this.setTagMenuOpen(false);
      } else if (key === 'p' && this.selectedCount() > 0) {
        e.preventDefault();
        this.handlePauseOrResume();
      } else if (key === 't' && this.selectedCount() > 0) {
        e.preventDefault();
        this.handleApplyTag('priority');
      } else if (key === 'e' && this.selectedCount() > 0) {
        e.preventDefault();
        this.handleArchive();
      } else if (key === 'z' && this.undoState()) {
        e.preventDefault();
        this.handleUndo();
      }
    };

    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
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
  __ng_0() { return (-1); }
  __ng_1() { return (cn(
        'surface-frame relative flex flex-col p-5 pb-6 outline-none',
        this.className
      )); }
  __ngic_2() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngnum_3() { const v = this.runs().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return (this.toggleAll)($event); }
  __ng_6() { return (this.runs().length === 0); }
  __ng_7() { return (this.allSelected() ? 'Clear all' : 'Select all'); }
  __ng_8() { return (this.isMutated()); }
  __ngb_9() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_10($event: any) { return (this.handleResetDemo)($event); }
  __ngic_11() { return "h-3 w-3"; }
  __ngfp_12() { return (Boolean(this.undoState())) ? 'true' : 'false'; }
  __ng_13() { return (this.undoState()?.message ?? this.lastUndoMsg()); }
  __ngb_14() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_15($event: any) { return (this.handleUndo)($event); }
  __ngic_16() { return "h-3 w-3"; }
  __ngev_17($event: any) { return (() => this.setUndoState(null))($event); }
  __ngic_18() { return "h-3 w-3"; }
  __nglist_19() {
    return (this.runs() || []).map((run: any, idx: number) => {
                const checked = this.selectedSet().has(run.id);
                return { __br: 0, run, idx, checked };
              });
  }
  __ngev_20($event: any, __r_20: any, idx: any) { return ((e) => this.toggleRow(__r_20.run.id, __r_20.idx, e.shiftKey))($event); }
  __ng_21(__r_20: any, idx: any) { return (__r_20.checked); }
  __ng_22(__r_20: any, idx: any) { return (0); }
  __ngev_23($event: any, __r_20: any, idx: any) { return ((e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        this.toggleRow(__r_20.run.id, __r_20.idx, e.shiftKey);
                      }
                    })($event); }
  __ng_24(__r_20: any, idx: any) { return (cn(
                      'group flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                      __r_20.checked
                        ? 'bg-sky-500/[0.06] dark:bg-sky-400/[0.08]'
                        : 'hover:bg-[var(--surface-hover)]'
                    )); }
  __ngst_25(__r_20: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_26(__r_20: any, idx: any) { return (cn(
                          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150',
                          __r_20.checked
                            ? 'bg-zinc-900 text-white shadow-none dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong)] group-hover:shadow-[0_0_0_1px_rgba(113,113,122,0.5)]'
                        )); }
  __ng_27(__r_20: any, idx: any) { return (__r_20.checked); }
  __ng_28(__r_20: any, idx: any) { return (__r_20.run.name); }
  __ngtb_29(__r_20: any, idx: any) { return (__r_20.run.tools) || []; }
  __ng_30(__r_20: any, idx: any) { return (__r_20.run.tags); }
  __ng_31(__r_20: any, idx: any, tag: any, __i_30: any) { return (cn(
                                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                                tag === 'priority'
                                  ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                              )); }
  __ng_32(__r_20: any, idx: any, tag: any, __i_30: any) { return (tag); }
  __ng_33(__r_20: any, idx: any) { return (__r_20.run.task); }
  __ngsp_34(__r_20: any, idx: any) { return __statusPillMeta(__r_20.run.status).cls; }
  __ngspl_34(__r_20: any, idx: any) { return __statusPillMeta(__r_20.run.status).label; }
  __ng_36(__r_20: any, idx: any) { return (formatDuration(__r_20.run.durationSec)); }
  __ng_37(__r_20: any, idx: any) { return (defaultFormatCost(__r_20.run.cost)); }
  __ng_38() { return (this.runs().length === 0); }
  __ngb_39() { return this.__btnCls("secondary", "xs", "mt-3"); }
  __ngev_40($event: any) { return (this.handleResetDemo)($event); }
  __ngic_41() { return "h-3 w-3"; }
  __ng_42() { return (this.selectedCount() > 0); }
  __ngst_43() { return __agStyle({ boxShadow: 'var(--shadow-floating)' }, { opacity: 1, y: 0, scale: 1 }); }
  __ngnum_44() { const v = this.selectedCount(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngev_45($event: any) { return (() => this.setSelectedIds([]))($event); }
  __ngic_46() { return "h-3 w-3"; }
  __ngb_47() { return this.__btnCls("ghost", "xs", "rounded-full px-2.5 text-[var(--fg)]"); }
  __ngev_48($event: any) { return (this.handlePauseOrResume)($event); }
  __ng_49() { return (this.allSelectedStopped()); }
  __ngic_50() { return "h-3 w-3"; }
  __ngic_51() { return "h-3 w-3"; }
  __ng_52() { return (this.allSelectedStopped() ? 'Resume' : 'Pause'); }
  __ngb_53() { return this.__btnCls("ghost", "xs", "rounded-full px-2.5 text-[var(--fg)]"); }
  __ngic_54() { return "h-3 w-3"; }
  __ng_55() { return (this.selectedCount()); }
  __ng_56() { return (this.selectedCount() === 1 ? 'run' : 'runs'); }
  __nglist_57() {
    return (AVAILABLE_TAGS || []).map((tag: any, __idx: number) => {
                        const applied = this.selectedRuns().every((r) => r.tags.includes(tag));
                        return { __br: 0, tag, applied, __idx };
                      });
  }
  __ngev_58($event: any, __r_58: any, __i_58: any) { return (() => this.handleApplyTag(__r_58.tag))($event); }
  __ng_59(__r_58: any, __i_58: any) { return (cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  __r_58.tag === 'priority'
                                    ? 'bg-amber-500'
                                    : __r_58.tag === 'audited'
                                      ? 'bg-emerald-500'
                                      : 'bg-sky-500'
                                )); }
  __ng_60(__r_58: any, __i_58: any) { return (__r_58.tag); }
  __ng_61(__r_58: any, __i_58: any) { return (__r_58.applied); }
  __ngb_62() { return this.__btnCls("ghost", "xs", "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400"); }
  __ngev_63($event: any) { return (this.handleArchive)($event); }
  __ngic_64() { return "h-3 w-3"; }
  __ngst_65() { return __agStyle(null, { opacity: 1 }); }
}
