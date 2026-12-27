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
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CreditCard": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Layers = "Layers";
const X = "X";
const CreditCard = "CreditCard";
const GitBranch = "GitBranch";
const CheckCircle2 = "CheckCircle2";
const ArrowUpRight = "ArrowUpRight";
const Check = "Check";
const RotateCcw = "RotateCcw";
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

@Component({
  selector: 'ag-fluid-morph-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Layers\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Fluid Morph Modal\n            </span></div><div class=\"flex items-center gap-2\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }<span class=\"inline-flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\">@if (__ng_6()) { Press <span>Esc</span>to close\n                 } @else { {{ __ng_7() }} }</span></div></div><div class=\"relative flex min-h-[276px] flex-col justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]\"><div class=\"grid grid-cols-1 gap-3 sm:grid-cols-3\">@for (__r_9 of __nglist_8(); track $index; let __i_9 = $index) { @if (__r_9.__br === 0) { <div aria-hidden=\"true\" class=\"pointer-events-none flex flex-col justify-between rounded-[8px] p-3.5 opacity-0 select-none\"><div><div class=\"h-5\"></div><div class=\"mt-3\"><div class=\"text-[13px] font-medium\">{{ __ng_9(__r_9, __i_9) }}</div><div class=\"mt-0.5 text-[11.5px]\">{{ __ng_10(__r_9, __i_9) }}</div></div></div><div class=\"mt-4 h-[29px] pt-2.5\"></div></div> } @else if (__r_9.__br === 1) { <button type=\"button\" (click)=\"__ngev_11($event, __r_9, __i_9)\" class=\"group relative flex cursor-pointer flex-col justify-between bg-[var(--surface)] p-3.5 text-left shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] duration-150 outline-none hover:shadow-[var(--shadow-card-hover)] focus-visible:ring-2 focus-visible:ring-sky-500/35\" [attr.style]=\"__ngst_12(__r_9, __i_9)\"><div><div class=\"flex items-center justify-between gap-2\"><div class=\"flex h-5 w-5 items-center justify-center text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_14(__r_9, __i_9))\" [innerHTML]=\"__ngDynIcon(__ng_13(__r_9, __i_9))\"></span></div><div><span [attr.class]=\"__ngsp_15(__r_9, __i_9)\">{{ __ngspl_15(__r_9, __i_9) }}</span></div></div><div class=\"mt-3\"><h3 class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">{{ __ng_17(__r_9, __i_9) }}</h3><p class=\"mt-0.5 text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_18(__r_9, __i_9) }}</p></div></div><div class=\"mt-4 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_19(__r_9, __i_9); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><div class=\"flex items-center gap-1 text-[11px] text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_20(__r_9, __i_9) }}</span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_21(__r_9, __i_9))\" [innerHTML]=\"__lucideSvg(\"ArrowUpRight\")\"></span></div></div></button> } }</div>@if (__ng_22()) { <div (click)=\"__ngev_23($event)\" class=\"absolute inset-0 z-10 bg-zinc-950/12 backdrop-blur-[2px] dark:bg-black/48\" [attr.style]=\"__ngst_24()\"></div><div class=\"pointer-events-none absolute inset-3 z-20 flex items-center justify-center\"><div role=\"dialog\" aria-modal=\"true\" [attr.aria-label]=\"__ng_25()\" class=\"pointer-events-auto flex max-h-full w-full max-w-[480px] flex-col overflow-hidden bg-[var(--surface-elevated)] p-4\" [attr.style]=\"__ngst_26()\"><div class=\"flex items-start justify-between gap-3\"><div class=\"flex items-start gap-2.5\"><div class=\"mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_28())\" [innerHTML]=\"__ngDynIcon(__ng_27())\"></span></div><div><div class=\"flex items-center gap-2\"><h3 class=\"text-[13.5px] font-medium tracking-[-0.015em] text-[var(--fg)]\">{{ __ng_29() }}</h3><div><span [attr.class]=\"__ngsp_30()\">{{ __ngspl_30() }}</span></div></div><p class=\"text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_32() }}· {{ __ng_33() }}</p></div></div><button type=\"button\" [attr.class]=\"__ngb_34()\" (click)=\"__ngev_35($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_36())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div><div class=\"mt-3 space-y-3\" [attr.style]=\"__ngst_37()\"><p class=\"text-[12px] leading-[1.55] text-[var(--fg-muted)]\">{{ __ng_38() }}</p><div class=\"divide-y divide-[var(--hairline)] rounded-[8px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\">@for (agent of (__ng_39() || []); track $index; let __i_39 = $index) { <div class=\"flex items-center justify-between gap-3 px-3 py-2 text-[11.5px]\"><div class=\"min-w-0\"><span class=\"font-medium text-[var(--fg)]\">{{ __ng_40(agent, __i_39) }}</span><span class=\"ml-2 truncate text-[var(--fg-subtle)]\">{{ __ng_41(agent, __i_39) }}</span></div><span [attr.class]=\"__ngsp_42(agent, __i_39)\">{{ __ngspl_42(agent, __i_39) }}</span></div> }</div><div class=\"flex items-center justify-between pt-0.5\"><div class=\"flex items-center gap-2.5\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_44(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"h-3 w-px bg-[var(--hairline-strong)]\"></span><span class=\"font-mono-num\">{{ __ngnum_45() }}</span></div><div class=\"flex items-center gap-1.5\"><button type=\"button\" [attr.class]=\"__ngb_46()\" (click)=\"__ngev_47($event)\">Close\n                          </button>@if (__ng_48()) { <button type=\"button\" [attr.class]=\"__ngb_49()\" (click)=\"__ngev_50($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_51())\" [innerHTML]=\"__lucideSvg(\"Check\")\"></span>{{ __ng_52() }}</button> }</div></div></div></div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.text-\\[11px\\] { font-size:11px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.relative { position:relative }\n.min-h-\\[276px\\] { min-height:276px }\n.justify-center { justify-content:center }\n.overflow-hidden { overflow:hidden }\n.rounded-\\[8px\\] { border-radius:8px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.p-3\\.5 { padding:14px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.grid { display:grid }\n.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }\n.gap-3 { gap:12px }\n.pointer-events-none { pointer-events:none }\n.opacity-0 { opacity:0 }\n.select-none { user-select:none }\n.h-5 { height:20px }\n.mt-3 { margin-top:12px }\n.mt-0\\.5 { margin-top:2px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.mt-4 { margin-top:16px }\n.h-\\[29px\\] { height:29px }\n.pt-2\\.5 { padding-top:10px }"],
})
export class FluidMorphModalComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly cards = signal<WorkspaceCardData[]>(INITIAL_CARDS);
  readonly setCards = (__next: any) => { if (typeof __next === 'function') this.cards.update(__next); else this.cards.set(__next); };
  readonly selectedId = signal<string | null>(null);
  readonly setSelectedId = (__next: any) => { if (typeof __next === 'function') this.selectedId.update(__next); else this.selectedId.set(__next); };
  readonly selectedCard = computed(() => (this.cards().find((c) => c.id === this.selectedId()) ?? null));
  readonly handleCardAction = (cardId: string) => {
    this.setCards((prev) =>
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
  readonly isModified = computed(() => (this.cards().some((c, i) => c.status !== INITIAL_CARDS[i].status)));
  constructor() {
    effect((onCleanup) => {
      void ([this.selectedId()]); const __cleanup = (() => {
    if (!this.selectedId()) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
                  this.setCards(INITIAL_CARDS);
                  this.setSelectedId(null);
                })($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ng_6() { return (this.selectedCard()); }
  __ng_7() { return ('Select a workspace to expand'); }
  __nglist_8() {
    return (this.cards() || []).map((card: any, __idx: number) => {
              const Icon = card.Icon;
              const isSelected = this.selectedId() === card.id;

              if (isSelected) {
                return { __br: 0, card, Icon, isSelected, __idx };
              }

              return { __br: 1, card, Icon, isSelected, __idx };
            });
  }
  __ng_9(__r_9: any, __i_9: any) { return (__r_9.card.title); }
  __ng_10(__r_9: any, __i_9: any) { return (__r_9.card.subtitle); }
  __ngev_11($event: any, __r_9: any, __i_9: any) { return (() => this.setSelectedId(__r_9.card.id))($event); }
  __ngst_12(__r_9: any, __i_9: any) { return __agStyle({ borderRadius: 8 }, null); }
  __ng_13(__r_9: any, __i_9: any) { return (__r_9.Icon); }
  __ngdic_14(__r_9: any, __i_9: any) { return "h-3.5 w-3.5"; }
  __ngsp_15(__r_9: any, __i_9: any) { return __statusPillMeta(__r_9.card.status).cls; }
  __ngspl_15(__r_9: any, __i_9: any) { return __statusPillMeta(__r_9.card.status).label; }
  __ng_17(__r_9: any, __i_9: any) { return (__r_9.card.title); }
  __ng_18(__r_9: any, __i_9: any) { return (__r_9.card.subtitle); }
  __ngtb_19(__r_9: any, __i_9: any) { return (__r_9.card.tools) || []; }
  __ngnum_20(__r_9: any, __i_9: any) { const v = __r_9.card.cost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngic_21(__r_9: any, __i_9: any) { return "h-3 w-3 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]"; }
  __ng_22() { return (this.selectedCard()); }
  __ngev_23($event: any) { return (() => this.setSelectedId(null))($event); }
  __ngst_24() { return __agStyle(null, { opacity: 1, transition: BACKDROP_ENTER }); }
  __ng_25() { return (this.selectedCard().title); }
  __ngst_26() { return __agStyle({ borderRadius: 12, boxShadow: 'var(--shadow-floating)' }, null); }
  __ng_27() { return (this.selectedCard().Icon); }
  __ngdic_28() { return "h-4 w-4"; }
  __ng_29() { return (this.selectedCard().title); }
  __ngsp_30() { return __statusPillMeta(this.selectedCard().status).cls; }
  __ngspl_30() { return __statusPillMeta(this.selectedCard().status).label; }
  __ng_32() { return (this.selectedCard().subtitle); }
  __ng_33() { return (this.selectedCard().duration); }
  __ngb_34() { return this.__btnCls("ghost", "icon", ""); }
  __ngev_35($event: any) { return (() => this.setSelectedId(null))($event); }
  __ngic_36() { return "h-3.5 w-3.5"; }
  __ngst_37() { return __agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: BODY_ENTER,
                      }); }
  __ng_38() { return (this.selectedCard().summary); }
  __ng_39() { return (this.selectedCard().agents); }
  __ng_40(agent: any, __i_39: any) { return (agent.name); }
  __ng_41(agent: any, __i_39: any) { return (agent.role); }
  __ngsp_42(agent: any, __i_39: any) { return __statusPillMeta(agent.status).cls; }
  __ngspl_42(agent: any, __i_39: any) { return __statusPillMeta(agent.status).label; }
  __ngtb_44() { return (this.selectedCard().tools) || []; }
  __ngnum_45() { const v = this.selectedCard().cost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngb_46() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_47($event: any) { return (() => this.setSelectedId(null))($event); }
  __ng_48() { return (this.selectedCard().actionLabel); }
  __ngb_49() { return this.__btnCls(this.selectedCard().status === 'needs-you' ? 'amber' : 'primary', "xs", ""); }
  __ngev_50($event: any) { return (() => this.handleCardAction(this.selectedCard().id))($event); }
  __ngic_51() { return "h-3 w-3"; }
  __ng_52() { return (this.selectedCard().actionLabel); }
}
