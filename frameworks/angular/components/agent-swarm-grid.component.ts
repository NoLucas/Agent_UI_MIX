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
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Minus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Cpu = "Cpu";
const Minus = "Minus";
const Pause = "Pause";
const Play = "Play";
const Plus = "Plus";
const X = "X";
type WorkerState = 'active' | 'idle' | 'done' | 'standby';
interface WorkerBlueprint {
  id: string;
  shard: string;
  model: string;
  tools: ToolKind[];
  baseLatencyMs: number;
  baseTokSec: number;
}
interface ComputedWorker extends WorkerBlueprint {
  state: WorkerState;
  load: number;
  tokSec: number;
  latencyMs: number;
  completedJobs: number;
}
const WORKER_BLUEPRINTS: WorkerBlueprint[] = [
  { id: 'w-01', shard: 'Index A1', model: 'Flash 3.8', tools: ['search', 'database'], baseLatencyMs: 118, baseTokSec: 184 },
  { id: 'w-02', shard: 'Index A2', model: 'Flash 3.8', tools: ['search', 'doc'], baseLatencyMs: 126, baseTokSec: 172 },
  { id: 'w-03', shard: 'Parse B1', model: 'Haiku 4.5', tools: ['code', 'terminal'], baseLatencyMs: 142, baseTokSec: 196 },
  { id: 'w-04', shard: 'Parse B2', model: 'Haiku 4.5', tools: ['code', 'github'], baseLatencyMs: 134, baseTokSec: 204 },
  { id: 'w-05', shard: 'Embed C1', model: 'Flash 3.8', tools: ['database', 'sparkle'], baseLatencyMs: 96, baseTokSec: 238 },
  { id: 'w-06', shard: 'Embed C2', model: 'Flash 3.8', tools: ['database', 'chart'], baseLatencyMs: 104, baseTokSec: 221 },
  { id: 'w-07', shard: 'Verify D1', model: 'Sonnet 5.5', tools: ['shield', 'code'], baseLatencyMs: 188, baseTokSec: 148 },
  { id: 'w-08', shard: 'Verify D2', model: 'Sonnet 5.5', tools: ['terminal', 'shield'], baseLatencyMs: 176, baseTokSec: 156 },
  { id: 'w-09', shard: 'Diff E1', model: 'Haiku 4.5', tools: ['github', 'doc'], baseLatencyMs: 131, baseTokSec: 188 },
  { id: 'w-10', shard: 'Diff E2', model: 'Haiku 4.5', tools: ['code', 'sheet'], baseLatencyMs: 129, baseTokSec: 191 },
  { id: 'w-11', shard: 'Synth F1', model: 'Sonnet 5.5', tools: ['doc', 'sparkle'], baseLatencyMs: 164, baseTokSec: 162 },
  { id: 'w-12', shard: 'Synth F2', model: 'Sonnet 5.5', tools: ['chart', 'slack'], baseLatencyMs: 158, baseTokSec: 169 },
];
function mapToNodeStatus(state: WorkerState): AgentNodeStatus {
  if (state === 'active') return 'running';
  if (state === 'done') return 'done';
  if (state === 'standby') return 'stopped';
  return 'queued';
}

@Component({
  selector: 'ag-agent-swarm-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Swarm Grid\n            </span><span class=\"text-[11.5px] text-[var(--fg-subtle)]\">· <span class=\"font-mono-num\">{{ __ngnum_2() }}</span>active / {{ __ng_3() }}pool\n            </span></div><div class=\"flex items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\">@if (__ng_6()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"Minus\")\"></span>Scale down\n                 } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span>Scale up\n                 }</button><button type=\"button\" [attr.class]=\"__ngb_9()\" (click)=\"__ngev_10($event)\">@if (__ng_11()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_12())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span>Resume\n                 } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_13())\" [innerHTML]=\"__lucideSvg(\"Pause\")\"></span>Pause\n                 }</button></div></div><div class=\"grid grid-cols-3 gap-1.5 sm:grid-cols-4\">@for (__r_15 of __nglist_14(); track $index; let idx = $index) { <button type=\"button\" (click)=\"__ngev_15($event, __r_15, idx)\" [attr.class]=\"__ng_16(__r_15, idx)\" [attr.style]=\"__ngst_17(__r_15, idx)\"><div class=\"flex items-center justify-between gap-1\"><span class=\"font-mono-code text-[11px] font-medium text-[var(--fg)]\">{{ __ng_18(__r_15, idx) }}</span>@if (__ng_19(__r_15, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { @if (__ng_20(__r_15, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"__ng_21(__r_15, idx)\"></span> } }</div><div class=\"mt-1 flex items-center justify-between gap-1\"><span class=\"truncate text-[10.5px] text-[var(--fg-muted)]\">{{ __ng_22(__r_15, idx) }}</span><span class=\"font-mono-num text-[10px] text-[var(--fg-subtle)]\">{{ __ng_23(__r_15, idx) }}</span></div><div class=\"mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_24(__r_15, idx)\" [attr.style]=\"__ngst_25(__r_15, idx)\"></div></div></button> }</div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_26()\"><div class=\"ag-fold-inner\">@if (__ng_27()) { <div class=\"surface-inset mt-3 p-3\"><div class=\"flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span class=\"font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--fg)]\">{{ __ng_28() }}</span><span class=\"text-[12px] font-medium text-[var(--fg)]\">{{ __ng_29() }}</span><span class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_30() }}</span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_31(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span></div><div class=\"flex items-center gap-1.5\"><span [attr.class]=\"__ngsp_32()\">{{ __ngspl_32() }}</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_34($event)\">{{ __ngcpl_35() }}</button><button type=\"button\" (click)=\"__ngev_36($event)\" aria-label=\"Close telemetry\" class=\"inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_37())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div><div class=\"mt-2.5 grid grid-cols-4 gap-2 border-t border-[var(--hairline)] pt-2\"><div class=\"flex flex-col\"><span class=\"text-[10px] text-[var(--fg-subtle)]\">Load</span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_38() }}</span></span></div><div class=\"flex flex-col\"><span class=\"text-[10px] text-[var(--fg-subtle)]\">Throughput</span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_39() }}</span></span></div><div class=\"flex flex-col\"><span class=\"text-[10px] text-[var(--fg-subtle)]\">Latency</span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_40() }}</span></span></div><div class=\"flex flex-col\"><span class=\"text-[10px] text-[var(--fg-subtle)]\">Shards done</span><span class=\"font-mono-num text-[12px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_41() }}</span></span></div></div></div> }</div></div><div class=\"mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11.5px]\"><div class=\"flex items-center gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full bg-sky-500\"></span><span class=\"font-mono-num\">{{ __ngnum_42() }}</span>active\n            </span><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full bg-emerald-500\"></span><span class=\"font-mono-num\">{{ __ngnum_43() }}</span>done\n            </span><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full bg-zinc-400\"></span><span class=\"font-mono-num\">{{ __ngnum_44() }}</span>idle\n            </span></div><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_45() }}</span></span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.w-01 { width:4px }\n.w-02 { width:8px }\n.w-03 { width:12px }\n.w-04 { width:16px }\n.w-05 { width:20px }\n.w-06 { width:24px }\n.w-07 { width:28px }\n.w-08 { width:32px }\n.w-09 { width:36px }\n.w-10 { width:40px }\n.w-11 { width:44px }\n.w-12 { width:48px }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-sky-500 { color:#0ea5e9 }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.gap-1\\.5 { gap:6px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.grid { display:grid }\n.grid-cols-3 { grid-template-columns:repeat(3, minmax(0, 1fr)) }\n.relative { position:relative }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.text-left { text-align:left }\n.duration-150 { transition-duration:150ms }\n.outline-none { outline:none }\n.bg-\\[var\\(--surface-hover\\)\\] { background-color:var(--surface-hover) }\n.shadow-\\[inset_0_0_0_1px_rgba\\(14\\,165\\,233\\,0\\.45\\)\\] { box-shadow:inset 0 0 0 1px rgba(14,165,233,0.45) }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.shadow-\\[inset_0_0_0_0\\.5px_var\\(--hairline-strong\\)\\] { box-shadow:inset 0 0 0 0.5px var(--hairline-strong) }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.gap-1 { gap:4px }\n.text-\\[11px\\] { font-size:11px }\n.bg-emerald-500 { background-color:#10b981 }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.rounded-full { border-radius:9999px }\n.bg-zinc-300 { background-color:#d4d4d8 }\n.bg-zinc-400\\/70 { background-color:rgba(161, 161, 170, 0.7) }\n.mt-1 { margin-top:4px }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[10px\\] { font-size:10px }"],
})
export class AgentSwarmGridComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly tick = signal(2);
  readonly setTick = (__next: any) => { if (typeof __next === 'function') this.tick.update(__next); else this.tick.set(__next); };
  readonly paused = signal(false);
  readonly setPaused = (__next: any) => { if (typeof __next === 'function') this.paused.update(__next); else this.paused.set(__next); };
  readonly capacity = signal<6 | 12>(12);
  readonly setCapacity = (__next: any) => { if (typeof __next === 'function') this.capacity.update(__next); else this.capacity.set(__next); };
  readonly selectedId = signal<string | null>(null);
  readonly setSelectedId = (__next: any) => { if (typeof __next === 'function') this.selectedId.update(__next); else this.selectedId.set(__next); };
  readonly workers = computed(() => ((() => {
    return WORKER_BLUEPRINTS.map((bp, idx) => {
      if (idx >= this.capacity()) {
        return {
          ...bp,
          state: 'standby',
          load: 0,
          tokSec: 0,
          latencyMs: 0,
          completedJobs: 4 + (idx % 3),
        };
      }

      const waveHead = this.tick() % this.capacity();
      const dist = (idx - waveHead + this.capacity()) % this.capacity();
      const activeSpan = this.capacity() === 12 ? 4 : 3;
      const doneSpan = this.capacity() === 12 ? 5 : 2;

      let state: WorkerState;
      let load: number;

      if (dist < activeSpan) {
        state = 'active';
        const peak = 88 - dist * 11 + ((this.tick() + idx * 3) % 9);
        load = Math.min(98, Math.max(46, peak));
      } else if (dist < activeSpan + doneSpan) {
        state = 'done';
        load = 100;
      } else {
        state = 'idle';
        load = 10 + ((idx * 7 + this.tick() * 2) % 12);
      }

      const tokSec =
        state === 'active'
          ? Math.round(bp.baseTokSec * (0.85 + (load / 100) * 0.28))
          : state === 'done'
            ? bp.baseTokSec
            : 0;

      const latencyMs =
        state === 'active'
          ? bp.baseLatencyMs + ((this.tick() * 11 + idx * 7) % 24)
          : state === 'done'
            ? bp.baseLatencyMs
            : 0;

      const completedJobs = 6 + ((idx * 2 + Math.floor((this.tick() + idx) / 3)) % 9);

      return {
        ...bp,
        state,
        load,
        tokSec,
        latencyMs,
        completedJobs,
      };
    });
  })()));
  readonly counts = computed(() => ((() => {
    let active = 0;
    let done = 0;
    let idle = 0;
    let totalTokSec = 0;
    for (const w of this.workers()) {
      if (w.state === 'active') {
        active += 1;
        totalTokSec += w.tokSec;
      } else if (w.state === 'done') {
        done += 1;
      } else if (w.state === 'idle') {
        idle += 1;
      }
    }
    return { active, done, idle, totalTokSec };
  })()));
  readonly selectedWorker = computed(() => ((this.workers().find((w) => w.id === this.selectedId()) ?? null)));
  constructor() {
    effect((onCleanup) => {
      void ([this.paused()]); const __cleanup = (() => {
    if (this.paused()) return;
    const interval = window.setInterval(() => {
      this.setTick((t) => (t + 1) % 16);
    }, 1250);
    return () => window.clearInterval(interval);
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
  __ngic_1() { return "h-3.5 w-3.5 text-sky-500"; }
  __ngnum_2() { const v = this.counts().active; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (this.capacity()); }
  __ngb_4() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_5($event: any) { return (() => this.setCapacity((c) => (c === 12 ? 6 : 12)))($event); }
  __ng_6() { return (this.capacity() === 12); }
  __ngic_7() { return "h-3 w-3"; }
  __ngic_8() { return "h-3 w-3"; }
  __ngb_9() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_10($event: any) { return (() => this.setPaused((p) => !p))($event); }
  __ng_11() { return (this.paused()); }
  __ngic_12() { return "h-3 w-3"; }
  __ngic_13() { return "h-3 w-3"; }
  __nglist_14() {
    return (this.workers() || []).map((worker: any, idx: number) => {
            const isSelected = worker.id === this.selectedId();
            const isActive = worker.state === 'active';
            const isDone = worker.state === 'done';
            const isStandby = worker.state === 'standby';

            return { __br: 0, worker, idx, isSelected, isActive, isDone, isStandby };
          });
  }
  __ngev_15($event: any, __r_15: any, idx: any) { return (() => this.setSelectedId((curr) => (curr === __r_15.worker.id ? null : __r_15.worker.id)))($event); }
  __ng_16(__r_15: any, idx: any) { return (cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-[background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_15.isSelected
                    ? 'bg-[var(--surface-hover)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.45)]'
                    : __r_15.isActive
                      ? 'bg-[var(--surface-subtle)] shadow-[inset_0_0_0_0.5px_var(--hairline-strong)] hover:bg-[var(--surface-hover)]'
                      : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)]'
                )); }
  __ngst_17(__r_15: any, idx: any) { return __agStyle(null, { opacity: __r_15.isStandby ? 0.48 : 1, y: 0 }); }
  __ng_18(__r_15: any, idx: any) { return (__r_15.worker.id); }
  __ng_19(__r_15: any, idx: any) { return (__r_15.isActive); }
  __ng_20(__r_15: any, idx: any) { return (__r_15.isDone); }
  __ng_21(__r_15: any, idx: any) { return (cn(
                        'h-1.5 w-1.5 rounded-full',
                        __r_15.isStandby
                          ? 'bg-zinc-300 dark:bg-zinc-700'
                          : 'bg-zinc-400/70 dark:bg-zinc-500/70'
                      )); }
  __ng_22(__r_15: any, idx: any) { return (__r_15.isStandby ? 'Standby' : __r_15.worker.shard); }
  __ng_23(__r_15: any, idx: any) { return (__r_15.isStandby ? '—' : `${__r_15.worker.load}%`); }
  __ng_24(__r_15: any, idx: any) { return (cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      __r_15.isActive
                        ? 'bg-sky-500/90'
                        : __r_15.isDone
                          ? 'bg-emerald-500/75'
                          : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )); }
  __ngst_25(__r_15: any, idx: any) { return __agStyle(null, { scaleX: __r_15.worker.load / 100 }); }
  __ngfp_26() { return (this.selectedWorker() !== null) ? 'true' : 'false'; }
  __ng_27() { return (this.selectedWorker()); }
  __ng_28() { return (this.selectedWorker().id); }
  __ng_29() { return (this.selectedWorker().shard); }
  __ng_30() { return (this.selectedWorker().model); }
  __ngtb_31() { return (this.selectedWorker().tools) || []; }
  __ngsp_32() { return __statusPillMeta(mapToNodeStatus(this.selectedWorker().state)).cls; }
  __ngspl_32() { return __statusPillMeta(mapToNodeStatus(this.selectedWorker().state)).label; }
  __ngcp_34(e: any) { e?.stopPropagation?.(); this.__copyText(`${this.selectedWorker().id}:${this.selectedWorker().shard}`); }
  __ngcpl_35() { return this.__copiedKey() === (`${this.selectedWorker().id}:${this.selectedWorker().shard}`) ? 'Copied' : ("Copy"); }
  __ngev_36($event: any) { return (() => this.setSelectedId(null))($event); }
  __ngic_37() { return "h-3 w-3"; }
  __ngnum_38() { const v = this.selectedWorker().load; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ngnum_39() { const v = this.selectedWorker().tokSec; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" t/s"}`; }
  __ngnum_40() { const v = this.selectedWorker().latencyMs; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" ms"}`; }
  __ngnum_41() { const v = this.selectedWorker().completedJobs; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_42() { const v = this.counts().active; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_43() { const v = this.counts().done; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_44() { const v = this.counts().idle; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_45() { const v = this.counts().totalTokSec; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" tok/s"}`; }
}
