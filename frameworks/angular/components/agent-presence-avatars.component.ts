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
  "Eye": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileCode2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Navigation": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Users": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Cpu = "Cpu";
const Eye = "Eye";
const FileCode2 = "FileCode2";
const Navigation = "Navigation";
const Users = "Users";
const X = "X";
interface PresenceMember {
  id: string;
  name: string;
  initials: string;
  kind: 'human' | 'agent';
  role: string;
  model?: string;
  status: 'active' | 'running' | 'idle';
  file: string;
  line: number;
  task: string;
  tools?: ToolKind[];
  avatarBg: string;
  avatarFg: string;
  dotBg: string;
}
const INITIAL_MEMBERS: PresenceMember[] = [
  {
    id: 'maya',
    name: 'Maya Lin',
    initials: 'ML',
    kind: 'human',
    role: 'Staff Engineer',
    status: 'active',
    file: 'src/checkout/pricing.ts',
    line: 114,
    task: 'Reviewing coupon proration edge case on annual upgrades.',
    avatarBg: 'bg-zinc-900 dark:bg-zinc-100',
    avatarFg: 'text-white dark:text-zinc-950',
    dotBg: 'bg-emerald-500',
  },
  {
    id: 'codex',
    name: 'Codex',
    initials: 'CX',
    kind: 'agent',
    role: 'Code Agent',
    model: 'Claude 3.7 Sonnet',
    status: 'running',
    file: 'src/checkout/pricing.ts',
    line: 142,
    task: 'Patching VAT rounding variance across multi-seat tiers.',
    tools: ['code', 'github'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-800 dark:text-zinc-100',
    dotBg: 'bg-sky-500',
  },
  {
    id: 'devon',
    name: 'Devon Park',
    initials: 'DP',
    kind: 'human',
    role: 'Design Lead',
    status: 'active',
    file: 'src/components/TierCard.tsx',
    line: 48,
    task: 'Tuning hairline surface contrast and compact mobile spacing.',
    avatarBg: 'bg-zinc-200/90 dark:bg-zinc-700',
    avatarFg: 'text-zinc-800 dark:text-zinc-100',
    dotBg: 'bg-emerald-500',
  },
  {
    id: 'sentinel',
    name: 'Sentinel QA',
    initials: 'QA',
    kind: 'agent',
    role: 'Verification Agent',
    model: 'o3-mini',
    status: 'running',
    file: 'tests/checkout.spec.ts',
    line: 89,
    task: 'Executing 14 currency conversion specs in headless runner.',
    tools: ['terminal', 'browser'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-700 dark:text-zinc-200',
    dotBg: 'bg-sky-500',
  },
  {
    id: 'scribe',
    name: 'Docs Scribe',
    initials: 'DS',
    kind: 'agent',
    role: 'Docs Agent',
    model: 'GPT-4o mini',
    status: 'idle',
    file: 'docs/billing-api.md',
    line: 23,
    task: 'Standing by to sync webhook payload examples after merge.',
    tools: ['doc'],
    avatarBg: 'bg-zinc-100 dark:bg-zinc-800',
    avatarFg: 'text-zinc-500 dark:text-zinc-400',
    dotBg: 'bg-zinc-400',
  },
];

@Component({
  selector: 'ag-agent-presence-avatars',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Users\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Live Presence\n            </span><span class=\"inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span><span>online · {{ __ng_3() }}H / {{ __ng_4() }}A\n              </span></span></div>@if (__ng_5()) { <div class=\"inline-flex items-center gap-1.5 rounded-full bg-sky-500/[0.08] py-0.5 pr-1 pl-2 text-[11px] font-medium text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.24)] dark:bg-sky-400/12 dark:text-sky-300 dark:shadow-[inset_0_0_0_0.5px_rgba(56,189,248,0.26)]\" [attr.style]=\"__ngst_6()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"Eye\")\"></span><span>Following {{ __ng_8() }}</span><button type=\"button\" (click)=\"__ngev_9($event)\" aria-label=\"Stop following cursor\" class=\"inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-sky-700/75 transition-colors hover:bg-sky-500/15 hover:text-sky-900 dark:text-sky-300/75 dark:hover:text-sky-100\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_10())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div> } @else { <span class=\"text-[11px] text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_11()\">Click any avatar to inspect\n              </span> }</div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\"><div class=\"flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5\"><div class=\"min-w-0 flex-1\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-code truncate text-[11.5px] font-medium text-[var(--fg)]\">checkout-v2\n                </span><span>/</span><span class=\"font-mono-code truncate text-[11px] text-[var(--fg-muted)]\">{{ __ng_12() }}</span></div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_13() }}</div></div><div class=\"flex items-center -space-x-2\" role=\"group\" aria-label=\"Active collaborators\">@for (__r_15 of __nglist_14(); track $index; let __i_15 = $index) { <span><span><button type=\"button\" [attr.aria-label]=\"__ng_15(__r_15, __i_15)\" [attr.class]=\"__ng_16(__r_15, __i_15)\">@if (__ng_17(__r_15, __i_15)) { <span class=\"flex flex-col items-center leading-none\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18(__r_15, __i_15))\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span><span class=\"text-[8.5px] font-semibold\">{{ __ng_19(__r_15, __i_15) }}</span></span> } @else { <span>{{ __ng_20(__r_15, __i_15) }}</span> }<span [attr.class]=\"__ng_21(__r_15, __i_15)\"></span></button></span><span><div class=\"flex items-start justify-between gap-2.5\"><div class=\"flex items-center gap-2.5\"><div [attr.class]=\"__ng_22(__r_15, __i_15)\">@if (__ng_23(__r_15, __i_15)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24(__r_15, __i_15))\" [innerHTML]=\"__lucideSvg(\"Cpu\")\"></span> } @else { {{ __ng_25(__r_15, __i_15) }} }</div><div class=\"min-w-0\"><div class=\"flex items-center gap-1.5\"><span class=\"truncate text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_26(__r_15, __i_15) }}</span><span class=\"rounded-full bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[9.5px] font-medium text-[var(--fg-muted)]\">{{ __ng_27(__r_15, __i_15) }}</span></div><div class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_28(__r_15, __i_15) }}</div></div></div><span class=\"mt-0.5 inline-flex items-center gap-1 text-[10.5px] text-[var(--fg-subtle)]\">@if (__ng_29(__r_15, __i_15)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Editing</span> } @else { <span [attr.class]=\"__ng_30(__r_15, __i_15)\"></span><span>{{ __ng_31(__r_15, __i_15) }}</span> }</span></div><div class=\"surface-inset mt-3 px-2.5 py-2\"><div class=\"flex items-center justify-between gap-2\"><div class=\"flex min-w-0 items-center gap-1.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(__r_15, __i_15))\" [innerHTML]=\"__lucideSvg(\"FileCode2\")\"></span><span class=\"font-mono-code truncate text-[11px] font-medium text-[var(--fg)]\">{{ __ng_33(__r_15, __i_15) }}</span></div><span class=\"font-mono-num shrink-0 rounded-[4px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\">L{{ __ng_34(__r_15, __i_15) }}</span></div><p class=\"mt-1.5 text-[11.5px] leading-[1.45] text-[var(--fg-muted)]\">{{ __ng_35(__r_15, __i_15) }}</p></div><div class=\"mt-3 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-1.5\">@if (__ng_36(__r_15, __i_15)) { <span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_37(__r_15, __i_15); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span> } @else { <span class=\"text-[10.5px] text-[var(--fg-subtle)]\">Cursor live</span> }</div><button type=\"button\" (click)=\"__ngev_38($event, __r_15, __i_15)\" [attr.aria-pressed]=\"__ng_39(__r_15, __i_15)\" [attr.class]=\"__ng_40(__r_15, __i_15)\">@if (__ng_41(__r_15, __i_15)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Following cursor</span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_42(__r_15, __i_15))\" [innerHTML]=\"__lucideSvg(\"Navigation\")\"></span><span>Follow cursor</span> }</button></div></span></span> }</div></div><div class=\"surface-hairline-row px-3.5 py-2.5\">@if (__ng_43()) { <div class=\"flex items-start justify-between gap-3\" [attr.style]=\"__ngst_44()\"><div class=\"min-w-0\"><div class=\"flex flex-wrap items-center gap-1.5\">@if (__ng_45()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span [attr.class]=\"__ng_46()\"></span> }<span class=\"text-[11.5px] font-medium text-[var(--fg)]\">{{ __ng_47() }}</span><span class=\"font-mono-code text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_48() }}:\n                        <span class=\"font-mono-num text-[var(--fg-muted)]\">{{ __ng_49() }}</span></span></div><p class=\"mt-1 truncate text-[11.5px] text-[var(--fg-muted)]\">{{ __ng_50() }}</p></div><button type=\"button\" [attr.class]=\"__ngb_51()\" (click)=\"__ngev_52($event)\">Inspect\n                  </button></div> } @else { <div class=\"flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_53()\"><span>Not following anyone. Pick an avatar above to sync viewport.</span><button type=\"button\" [attr.class]=\"__ngb_54()\" (click)=\"__ngev_55($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_56())\" [innerHTML]=\"__lucideSvg(\"Navigation\")\"></span>Follow Codex\n                  </button></div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-zinc-900 { background-color:#18181b }\n.text-white { color:#ffffff }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-zinc-100 { background-color:#f4f4f5 }\n.text-zinc-800 { color:#27272a }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-zinc-200\\/90 { background-color:rgba(228, 228, 231, 0.9) }\n.text-zinc-700 { color:#3f3f46 }\n.text-zinc-500 { color:#71717a }\n.bg-zinc-400 { background-color:#a1a1aa }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-\\[1\\.5px\\] { padding-top:1.5px;padding-bottom:1.5px }\n.text-\\[10\\.5px\\] { font-size:10.5px }"],
})
export class AgentPresenceAvatarsComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly members = signal<PresenceMember[]>(INITIAL_MEMBERS);
  readonly setMembers = (__next: any) => { if (typeof __next === 'function') this.members.update(__next); else this.members.set(__next); };
  readonly openId = signal<string | null>(null);
  readonly setOpenId = (__next: any) => { if (typeof __next === 'function') this.openId.update(__next); else this.openId.set(__next); };
  readonly followingId = signal<string | null>('codex');
  readonly setFollowingId = (__next: any) => { if (typeof __next === 'function') this.followingId.update(__next); else this.followingId.set(__next); };
  readonly followingMember = computed(() => (this.members().find((m) => m.id === this.followingId()) ?? null));
  readonly humanCount = computed(() => (this.members().filter((m) => m.kind === 'human').length));
  readonly agentCount = computed(() => (this.members().filter((m) => m.kind === 'agent').length));
  readonly toggleFollow = (id: string) => {
    this.setFollowingId((prev) => (prev === id ? null : id));
  };
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    const interval = window.setInterval(() => {
      this.setMembers((prev) =>
        prev.map((m) => {
          if (m.status === 'idle') return m;
          const delta = m.kind === 'agent' ? 3 : 1;
          const nextLine = m.line + delta > 210 ? 32 : m.line + delta;
          return { ...m, line: nextLine };
        })
      );
    }, 3400);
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ngnum_2() { const v = this.members().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (this.humanCount()); }
  __ng_4() { return (this.agentCount()); }
  __ng_5() { return (this.followingMember()); }
  __ngst_6() { return __agStyle(null, { opacity: 1, scale: 1, transition: TRANSITION_ENTER }); }
  __ngic_7() { return "h-3 w-3"; }
  __ng_8() { return (this.followingMember().name); }
  __ngev_9($event: any) { return (() => this.setFollowingId(null))($event); }
  __ngic_10() { return "h-2.5 w-2.5"; }
  __ngst_11() { return __agStyle(null, { opacity: 1, transition: TRANSITION_ENTER }); }
  __ng_12() { return (this.followingMember() ? this.followingMember().file : 'main'); }
  __ng_13() { return (this.followingMember()
                  ? `Synced viewport · L${this.followingMember().line}`
                  : 'Workspace idle · Select a collaborator to follow'); }
  __nglist_14() {
    return (this.members() || []).map((member: any, __idx: number) => {
                const isFollowing = this.followingId() === member.id;
                const isOpen = this.openId() === member.id;
                const isAgent = member.kind === 'agent';

                return { __br: 0, member, isFollowing, isOpen, isAgent, __idx };
              });
  }
  __ng_15(__r_15: any, __i_15: any) { return (`${__r_15.member.name} (${__r_15.member.role})`); }
  __ng_16(__r_15: any, __i_15: any) { return (cn(
                          'relative inline-flex h-8 w-8 cursor-pointer items-center justify-center text-[11px] font-semibold tracking-[-0.02em] outline-none select-none',
                          'transition-[transform,box-shadow] duration-150 ease-out hover:z-20 hover:-translate-y-0.5 focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
                          __r_15.isAgent ? 'rounded-[9px]' : 'rounded-full',
                          __r_15.member.avatarBg,
                          __r_15.member.avatarFg,
                          __r_15.isOpen || __r_15.isFollowing
                            ? 'z-10 ring-2 ring-sky-500/50 shadow-[0_0_0_2px_var(--surface)]'
                            : 'shadow-[0_0_0_2px_var(--surface),var(--shadow-hairline)]'
                        )); }
  __ng_17(__r_15: any, __i_15: any) { return (__r_15.isAgent); }
  __ngic_18(__r_15: any, __i_15: any) { return "mb-[1px] h-2.5 w-2.5 opacity-75"; }
  __ng_19(__r_15: any, __i_15: any) { return (__r_15.member.initials); }
  __ng_20(__r_15: any, __i_15: any) { return (__r_15.member.initials); }
  __ng_21(__r_15: any, __i_15: any) { return (cn(
                            'absolute -right-[1px] -bottom-[1px] h-2.5 w-2.5 rounded-full ring-[1.5px] ring-[var(--surface)]',
                            __r_15.member.dotBg
                          )); }
  __ng_22(__r_15: any, __i_15: any) { return (cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center text-[11px] font-semibold shadow-[var(--shadow-hairline)]',
                              __r_15.isAgent ? 'rounded-[9px]' : 'rounded-full',
                              __r_15.member.avatarBg,
                              __r_15.member.avatarFg
                            )); }
  __ng_23(__r_15: any, __i_15: any) { return (__r_15.isAgent); }
  __ngic_24(__r_15: any, __i_15: any) { return "h-3.5 w-3.5"; }
  __ng_25(__r_15: any, __i_15: any) { return (__r_15.member.initials); }
  __ng_26(__r_15: any, __i_15: any) { return (__r_15.member.name); }
  __ng_27(__r_15: any, __i_15: any) { return (__r_15.isAgent ? 'Agent' : 'Human'); }
  __ng_28(__r_15: any, __i_15: any) { return (__r_15.member.model ? `${__r_15.member.role} · ${__r_15.member.model}` : __r_15.member.role); }
  __ng_29(__r_15: any, __i_15: any) { return (__r_15.member.status === 'running'); }
  __ng_30(__r_15: any, __i_15: any) { return (cn('h-1.5 w-1.5 rounded-full', __r_15.member.dotBg)); }
  __ng_31(__r_15: any, __i_15: any) { return (__r_15.member.status === 'active' ? 'Active' : 'Idle'); }
  __ngic_32(__r_15: any, __i_15: any) { return "h-3 w-3 shrink-0 text-[var(--fg-subtle)]"; }
  __ng_33(__r_15: any, __i_15: any) { return (__r_15.member.file); }
  __ng_34(__r_15: any, __i_15: any) { return (__r_15.member.line); }
  __ng_35(__r_15: any, __i_15: any) { return (__r_15.member.task); }
  __ng_36(__r_15: any, __i_15: any) { return (__r_15.member.tools); }
  __ngtb_37(__r_15: any, __i_15: any) { return (__r_15.member.tools) || []; }
  __ngev_38($event: any, __r_15: any, __i_15: any) { return (() => this.toggleFollow(__r_15.member.id))($event); }
  __ng_39(__r_15: any, __i_15: any) { return (__r_15.isFollowing); }
  __ng_40(__r_15: any, __i_15: any) { return (cn(
                            'inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.98]',
                            __r_15.isFollowing
                              ? 'bg-sky-500/[0.12] text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/18 dark:text-sky-300 dark:shadow-[inset_0_0_0_0.5px_rgba(56,189,248,0.32)]'
                              : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
                          )); }
  __ng_41(__r_15: any, __i_15: any) { return (__r_15.isFollowing); }
  __ngic_42(__r_15: any, __i_15: any) { return "h-2.5 w-2.5"; }
  __ng_43() { return (this.followingMember()); }
  __ngst_44() { return __agStyle(null, {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.18, ease: EASE_OUT_FAST },
                  }); }
  __ng_45() { return (this.followingMember().status === 'running'); }
  __ng_46() { return (cn('h-1.5 w-1.5 rounded-full', this.followingMember().dotBg)); }
  __ng_47() { return (this.followingMember().name); }
  __ng_48() { return (this.followingMember().file); }
  __ng_49() { return (this.followingMember().line); }
  __ng_50() { return (this.followingMember().task); }
  __ngb_51() { return this.__btnCls("ghost", "xs", "shrink-0"); }
  __ngev_52($event: any) { return (() => this.setOpenId(this.followingMember().id))($event); }
  __ngst_53() { return __agStyle(null, { opacity: 1, y: 0, transition: SPRING_CRISP }); }
  __ngb_54() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_55($event: any) { return (() => this.setFollowingId('codex'))($event); }
  __ngic_56() { return "h-2.5 w-2.5"; }
}
