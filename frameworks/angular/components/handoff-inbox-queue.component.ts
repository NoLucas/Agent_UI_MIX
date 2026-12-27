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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Inbox": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Check = "Check";
const Clock = "Clock";
const Inbox = "Inbox";
const RotateCcw = "RotateCcw";
const Undo2 = "Undo2";
const X = "X";
type UrgencyLevel = 'urgent' | 'high' | 'normal' | 'low';
type RowPhase = 'open' | 'confirming-approved' | 'confirming-snoozed' | 'folded';
interface HandoffItem {
  id: string;
  agent: string;
  title: string;
  detail: string;
  waiting: string;
  urgency: UrgencyLevel;
  tools: ToolKind[];
}
interface LastAction {
  item: HandoffItem;
  kind: 'approved' | 'snoozed';
}
const INITIAL_QUEUE: HandoffItem[] = [
  {
    id: 'h-deploy',
    agent: 'Deploy Agent',
    title: 'Promote canary v2.14.2 to 100% EU traffic',
    detail: 'p99 steady at 41ms · 0 error regressions over 15m burn-in',
    waiting: '4m',
    urgency: 'urgent',
    tools: ['github', 'terminal'],
  },
  {
    id: 'h-billing',
    agent: 'Billing Agent',
    title: 'Issue $840 prorated credit for Northstar Labs',
    detail: 'Exceeds $500 auto-limit · verified against MSA §4.1',
    waiting: '11m',
    urgency: 'high',
    tools: ['stripe', 'mail'],
  },
  {
    id: 'h-schema',
    agent: 'Schema Agent',
    title: 'Add partial index on sessions(org_id, active)',
    detail: 'CONCURRENTLY lock-free · estimated 1.8s execution',
    waiting: '19m',
    urgency: 'normal',
    tools: ['database', 'code'],
  },
  {
    id: 'h-docs',
    agent: 'Docs Agent',
    title: 'Publish OAuth PKCE migration note to changelog',
    detail: '3 broken anchor links repaired · preview build clean',
    waiting: '34m',
    urgency: 'low',
    tools: ['doc', 'github'],
  },
];
const URGENCY_STYLES: Record<UrgencyLevel, { label: string; cls: string }> = {
  urgent: {
    label: 'Urgent',
    cls: 'bg-rose-500/[0.09] text-rose-700 dark:bg-rose-400/14 dark:text-rose-300',
  },
  high: {
    label: 'High',
    cls: 'bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
  },
  normal: {
    label: 'Normal',
    cls: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
  },
  low: {
    label: 'Low',
    cls: 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]',
  },
};
function buildInitialPhases(): Record<string, RowPhase> {
  const map: Record<string, RowPhase> = {};
  for (const item of INITIAL_QUEUE) {
    map[item.id] = 'open';
  }
  return map;
}

@Component({
  selector: 'ag-handoff-inbox-queue',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Inbox\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Handoff Inbox\n          </span><span class=\"inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span><span>waiting</span></span></div><div class=\"flex items-center gap-2\">@if (__ng_3()) { <span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\">{{ __ng_4() }}approved · {{ __ng_5() }}snoozed\n            </span> }@if (__ng_6()) { <button type=\"button\" [attr.class]=\"__ngb_7()\" (click)=\"__ngev_8($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n            </button> }</div></div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\">@for (__r_11 of __nglist_10(); track $index; let __i_11 = $index) { <div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_11(__r_11, __i_11)\"><div class=\"ag-fold-inner\"><div [attr.class]=\"__ng_12(__r_11, __i_11)\"><div class=\"flex min-w-0 flex-1 items-start gap-2.5\"><button type=\"button\" [attr.disabled]=\"__ng_13(__r_11, __i_11)\" (click)=\"__ngev_14($event, __r_11, __i_11)\" [attr.aria-label]=\"__ng_15(__r_11, __i_11)\" class=\"mt-0.5 shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 disabled:pointer-events-none\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span></button><div class=\"min-w-0 flex-1\"><div class=\"flex flex-wrap items-center gap-1.5\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_16(__r_11, __i_11); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"text-[11px] font-medium text-[var(--fg-muted)]\">{{ __ng_17(__r_11, __i_11) }}</span><span [attr.class]=\"__ng_18(__r_11, __i_11)\">{{ __ng_19(__r_11, __i_11) }}</span><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\">· {{ __ng_20(__r_11, __i_11) }}</span></div><div class=\"mt-1 truncate text-[12.5px] font-medium text-[var(--fg)]\"><span [attr.class]=\"__ng_21(__r_11, __i_11)\" [attr.data-done]=\"__ng_22(__r_11, __i_11)\">{{ __ng_23(__r_11, __i_11) }}</span></div><div class=\"mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_24(__r_11, __i_11) }}</div></div></div><div class=\"flex shrink-0 items-center gap-1.5 self-end sm:self-center\"><button type=\"button\" [attr.class]=\"__ngb_25(__r_11, __i_11)\" [disabled]=\"__ng_26(__r_11, __i_11)\" (click)=\"__ngev_27($event, __r_11, __i_11)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_28(__r_11, __i_11))\" [innerHTML]=\"__lucideSvg(\"Clock\")\"></span>Snooze\n                  </button><button type=\"button\" [attr.class]=\"__ngb_29(__r_11, __i_11)\" [disabled]=\"__ng_30(__r_11, __i_11)\" (click)=\"__ngev_31($event, __r_11, __i_11)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(__r_11, __i_11))\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span>Approve\n                  </button></div></div></div></div> }<div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_33()\"><div class=\"ag-fold-inner\"><div class=\"flex flex-col items-center justify-center px-4 py-7 text-center\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><div class=\"mt-2.5 text-[12.5px] font-medium text-[var(--fg)]\">All handoffs triaged\n            </div><p class=\"mt-0.5 text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_34() }}approved and handed back · {{ __ng_35() }}snoozed for 30m\n            </p><button type=\"button\" [attr.class]=\"__ngb_36()\" (click)=\"__ngev_37($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_38())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore demo queue\n            </button></div></div></div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_39()\"><div class=\"ag-fold-inner\">@if (__ng_40()) { <div class=\"surface-inset mt-3 flex items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]\"><div class=\"flex min-w-0 items-center gap-2\">@if (__ng_41()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_42())\" [innerHTML]=\"__lucideSvg(\"Clock\")\"></span></span> }<span class=\"truncate text-[var(--fg-muted)]\"><span class=\"font-medium text-[var(--fg)]\">{{ __ng_43() }}</span>{{ __ng_44() }}{{ __ng_45() }}</span></div><div class=\"flex shrink-0 items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_46()\" (click)=\"__ngev_47($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_48())\" [innerHTML]=\"__lucideSvg(\"Undo2\")\"></span>Undo\n              </button><button type=\"button\" (click)=\"__ngev_49($event)\" aria-label=\"Dismiss undo strip\" class=\"inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_50())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class HandoffInboxQueueComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly timersRef: { current: any } = { current: new Map() };
  readonly phases = signal<Record<string, RowPhase>>(buildInitialPhases);
  readonly setPhases = (__next: any) => { if (typeof __next === 'function') this.phases.update(__next); else this.phases.set(__next); };
  readonly lastAction = signal<LastAction | null>(null);
  readonly setLastAction = (__next: any) => { if (typeof __next === 'function') this.lastAction.update(__next); else this.lastAction.set(__next); };
  readonly displayedAction = signal<LastAction | null>(null);
  readonly setDisplayedAction = (__next: any) => { if (typeof __next === 'function') this.displayedAction.update(__next); else this.displayedAction.set(__next); };
  readonly stats = signal({ approved: 0, snoozed: 0 });
  readonly setStats = (__next: any) => { if (typeof __next === 'function') this.stats.update(__next); else this.stats.set(__next); };
  readonly clearItemTimer = (id: string) => {
    const existing = this.timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      this.timersRef.current.delete(id);
    }
  };
  readonly openItems = computed(() => (INITIAL_QUEUE.filter((item) => this.phases()[item.id] === 'open')));
  readonly activeVisibleCount = computed(() => (INITIAL_QUEUE.filter((item) => this.phases()[item.id] !== 'folded').length));
  readonly handleAction = (item: HandoffItem, kind: 'approved' | 'snoozed') => {
    if (this.phases()[item.id] !== 'open') return;
    this.clearItemTimer(item.id);

    this.setPhases((prev) => ({
      ...prev,
      [item.id]: kind === 'approved' ? 'confirming-approved' : 'confirming-snoozed',
    }));
    const actionPayload: LastAction = { item, kind };
    this.setLastAction(actionPayload);
    this.setDisplayedAction(actionPayload);
    this.setStats((prev) => ({
      approved: prev.approved + (kind === 'approved' ? 1 : 0),
      snoozed: prev.snoozed + (kind === 'snoozed' ? 1 : 0),
    }));

    const holdMs = kind === 'approved' ? 460 : 200;
    const timer = window.setTimeout(() => {
      this.setPhases((prev) => ({ ...prev, [item.id]: 'folded' }));
      this.timersRef.current.delete(item.id);
    }, holdMs);
    this.timersRef.current.set(item.id, timer);
  };
  readonly handleUndo = () => {
    if (!this.lastAction()) return;
    const { item, kind } = this.lastAction();
    this.clearItemTimer(item.id);
    this.setPhases((prev) => ({ ...prev, [item.id]: 'open' }));
    this.setStats((prev) => ({
      approved: Math.max(0, prev.approved - (kind === 'approved' ? 1 : 0)),
      snoozed: Math.max(0, prev.snoozed - (kind === 'snoozed' ? 1 : 0)),
    }));
    this.setLastAction(null);
  };
  readonly handleReset = () => {
    this.timersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    this.timersRef.current.clear();
    this.setPhases(buildInitialPhases());
    this.setLastAction(null);
    this.setStats({ approved: 0, snoozed: 0 });
  };
  firstVisibleSeen: any = false;
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    const timers = this.timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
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
  __ngnum_2() { const v = this.openItems().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return ((this.stats().approved > 0 || this.stats().snoozed > 0)); }
  __ng_4() { return (this.stats().approved); }
  __ng_5() { return (this.stats().snoozed); }
  __ng_6() { return (this.openItems().length < INITIAL_QUEUE.length); }
  __ngb_7() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_8($event: any) { return (this.handleReset)($event); }
  __ngic_9() { return "h-3 w-3"; }
  __nglist_10() {
    return (INITIAL_QUEUE || []).map((item: any, __idx: number) => {
          const phase = this.phases()[item.id];
          const isOpenRow = phase !== 'folded';
          const isApproved = phase === 'confirming-approved';
          const isSnoozed = phase === 'confirming-snoozed';
          const isConfirming = isApproved || isSnoozed;
          const urgency = URGENCY_STYLES[item.urgency];

          const needsTopRule = isOpenRow && this.firstVisibleSeen;
          if (isOpenRow) this.firstVisibleSeen = true;

          return { __br: 0, item, phase, isOpenRow, isApproved, isSnoozed, isConfirming, urgency, needsTopRule, __idx };
        });
  }
  __ngfp_11(__r_11: any, __i_11: any) { return (__r_11.isOpenRow) ? 'true' : 'false'; }
  __ng_12(__r_11: any, __i_11: any) { return (cn(
                  'flex flex-col justify-between gap-2.5 px-3.5 py-3 transition-[background-color,opacity] duration-200 sm:flex-row sm:items-center',
                  __r_11.needsTopRule && 'surface-hairline-row',
                  __r_11.isSnoozed
                    ? 'opacity-45'
                    : __r_11.isApproved
                      ? 'bg-emerald-500/[0.04]'
                      : 'hover:bg-[var(--surface-hover)]/55'
                )); }
  __ng_13(__r_11: any, __i_11: any) { return (__r_11.isConfirming); }
  __ngev_14($event: any, __r_11: any, __i_11: any) { return (() => this.handleAction(__r_11.item, 'approved'))($event); }
  __ng_15(__r_11: any, __i_11: any) { return (`Approve ${__r_11.item.title}`); }
  __ngtb_16(__r_11: any, __i_11: any) { return (__r_11.item.tools) || []; }
  __ng_17(__r_11: any, __i_11: any) { return (__r_11.item.agent); }
  __ng_18(__r_11: any, __i_11: any) { return (cn(
                          'rounded-full px-1.5 py-[1px] text-[10px] font-medium',
                          __r_11.urgency.cls
                        )); }
  __ng_19(__r_11: any, __i_11: any) { return (__r_11.urgency.label); }
  __ng_20(__r_11: any, __i_11: any) { return (__r_11.item.waiting); }
  __ng_21(__r_11: any, __i_11: any) { return (cn(
                          'ui-strike-line',
                          __r_11.isApproved && 'text-[var(--fg-subtle)]'
                        )); }
  __ng_22(__r_11: any, __i_11: any) { return (__r_11.isApproved ? 'true' : 'false'); }
  __ng_23(__r_11: any, __i_11: any) { return (__r_11.item.title); }
  __ng_24(__r_11: any, __i_11: any) { return (__r_11.item.detail); }
  __ngb_25(__r_11: any, __i_11: any) { return this.__btnCls("ghost", "xs", ""); }
  __ng_26(__r_11: any, __i_11: any) { return (__r_11.isConfirming); }
  __ngev_27($event: any, __r_11: any, __i_11: any) { return (() => this.handleAction(__r_11.item, 'snoozed'))($event); }
  __ngic_28(__r_11: any, __i_11: any) { return "h-3 w-3"; }
  __ngb_29(__r_11: any, __i_11: any) { return this.__btnCls("secondary", "xs", ""); }
  __ng_30(__r_11: any, __i_11: any) { return (__r_11.isConfirming); }
  __ngev_31($event: any, __r_11: any, __i_11: any) { return (() => this.handleAction(__r_11.item, 'approved'))($event); }
  __ngic_32(__r_11: any, __i_11: any) { return "h-3 w-3 text-emerald-600 dark:text-emerald-400"; }
  __ngfp_33() { return (this.activeVisibleCount() === 0) ? 'true' : 'false'; }
  __ng_34() { return (this.stats().approved); }
  __ng_35() { return (this.stats().snoozed); }
  __ngb_36() { return this.__btnCls("secondary", "xs", "mt-3"); }
  __ngev_37($event: any) { return (this.handleReset)($event); }
  __ngic_38() { return "h-3 w-3"; }
  __ngfp_39() { return (this.lastAction() !== null) ? 'true' : 'false'; }
  __ng_40() { return (this.displayedAction()); }
  __ng_41() { return (this.displayedAction().kind === 'approved'); }
  __ngic_42() { return "h-2.5 w-2.5"; }
  __ng_43() { return (this.displayedAction().kind === 'approved' ? 'Approved' : 'Snoozed 30m'); }
  __ng_44() { return (' · '); }
  __ng_45() { return (this.displayedAction().item.title); }
  __ngb_46() { return this.__btnCls("sky", "xs", ""); }
  __ngev_47($event: any) { return (this.handleUndo)($event); }
  __ngic_48() { return "h-3 w-3"; }
  __ngev_49($event: any) { return (() => this.setLastAction(null))($event); }
  __ngic_50() { return "h-3 w-3"; }
}
