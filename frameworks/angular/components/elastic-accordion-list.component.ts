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
  "BookOpen": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Bell": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const BookOpen = "BookOpen";
const ChevronDown = "ChevronDown";
const Terminal = "Terminal";
const Shield = "Shield";
const Activity = "Activity";
const Bell = "Bell";
type ExpandMode = 'single' | 'multi';
interface RunbookItem {
  id: string;
  step: string;
  title: string;
  tag: string;
  tagTone: string;
  summary: string;
  command: string;
  sla: string;
  tools: ToolKind[];
  Icon: React.ComponentType<{ className?: string }>;
}
const RUNBOOK_ITEMS: RunbookItem[] = [
  {
    id: 'rb-snapshot',
    step: '01',
    title: 'Pre-flight Schema Snapshot',
    tag: 'Verified',
    tagTone: 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400',
    summary:
      'Capture a consistent point-in-time snapshot before any DDL or index rewrite runs against the staging replica.',
    command: 'pg_dump --schema-only --snapshot=chk_18 us-east-1',
    sla: 'Rollback <= 12s',
    tools: ['database', 'shield'],
    Icon: Terminal,
  },
  {
    id: 'rb-egress',
    step: '02',
    title: 'Scoped Egress & Spend Guardrail',
    tag: 'Enforced',
    tagTone: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
    summary:
      'Restrict container outbound calls to allowlisted endpoints and attach a deterministic $4.00 run circuit breaker.',
    command: 'policy.egress(["api.github.com", "api.stripe.com"]) · cap=$4.00',
    sla: '0ms overhead',
    tools: ['shield', 'stripe'],
    Icon: Shield,
  },
  {
    id: 'rb-canary',
    step: '03',
    title: 'Canary Telemetry Verification',
    tag: 'Automated',
    tagTone: 'bg-[var(--surface-muted)] text-[var(--fg-muted)]',
    summary:
      'Shift 5% production traffic for 4 minutes and auto-halt promotion if p99 latency exceeds 240ms or 5xx climbs above 0.2%.',
    command: 'canary.watch({ weight: 0.05, maxP99Ms: 240, maxErr: 0.002 })',
    sla: '4m soak',
    tools: ['chart', 'browser'],
    Icon: Activity,
  },
  {
    id: 'rb-escalation',
    step: '04',
    title: 'Human Escalation Fallback',
    tag: 'On-call',
    tagTone: 'bg-amber-500/[0.11] text-amber-700 dark:bg-amber-400/14 dark:text-amber-300',
    summary:
      'Pause mutating tool calls after 2 consecutive retries and post the failing trace diff to #agent-ops with a one-click resume link.',
    command: 'escalate.channel("#agent-ops", { attachTrace: true, retries: 2 })',
    sla: 'SLA 5m',
    tools: ['slack', 'mail'],
    Icon: Bell,
  },
];

@Component({
  selector: 'ag-elastic-accordion-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BookOpen\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Runbook\n            </span><span class=\"inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full bg-[var(--surface-muted)] px-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span></span></div><div class=\"flex items-center gap-1.5\">@if (__ng_3()) { <button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\">{{ __ng_6() }}</button> }<div role=\"group\" aria-label=\"Accordion expand mode\" class=\"relative inline-flex items-center rounded-[8px] bg-[var(--surface-subtle)] p-[2px] shadow-[var(--shadow-hairline)]\">@for (__r_8 of __nglist_7(); track $index; let __i_8 = $index) { <button type=\"button\" [attr.aria-pressed]=\"__ng_8(__r_8, __i_8)\" (click)=\"__ngev_9($event, __r_8, __i_8)\" [attr.class]=\"__ng_10(__r_8, __i_8)\">@if (__ng_11(__r_8, __i_8)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }{{ __ng_12(__r_8, __i_8) }}</button> }</div></div></div><div class=\"surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]\">@for (__r_14 of __nglist_13(); track $index; let idx = $index) { <div [attr.class]=\"__ng_14(__r_14, idx)\"><button [attr.id]=\"__ng_15(__r_14, idx)\" type=\"button\" [attr.aria-expanded]=\"__ng_16(__r_14, idx)\" [attr.aria-controls]=\"__ng_17(__r_14, idx)\" (click)=\"__ngev_18($event, __r_14, idx)\" class=\"flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35\"><div class=\"flex min-w-0 items-center gap-2.5\"><span [attr.class]=\"__ng_19(__r_14, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_21(__r_14, idx))\" [innerHTML]=\"__ngDynIcon(__ng_20(__r_14, idx))\"></span></span><span class=\"font-mono-num shrink-0 text-[10.5px] font-medium text-[var(--fg-subtle)]\">{{ __ng_22(__r_14, idx) }}</span><span class=\"truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]\">{{ __ng_23(__r_14, idx) }}</span></div><div class=\"flex shrink-0 items-center gap-2\"><span [attr.class]=\"__ng_24(__r_14, idx)\">{{ __ng_25(__r_14, idx) }}</span><span class=\"flex h-5 w-5 items-center justify-center text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_26(__r_14, idx)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_27(__r_14, idx))\" [innerHTML]=\"__lucideSvg(\"ChevronDown\")\"></span></span></div></button><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_28(__r_14, idx)\"><div class=\"ag-fold-inner\"><div [attr.id]=\"__ng_29(__r_14, idx)\" role=\"region\" [attr.aria-labelledby]=\"__ng_30(__r_14, idx)\" class=\"px-3.5 pb-3.5 pt-0.5\"><div class=\"surface-hairline-row pt-2.5\"><p class=\"text-[12px] leading-[1.5] text-[var(--fg-muted)]\">{{ __ng_31(__r_14, idx) }}</p><div class=\"mt-2.5 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface)] px-2.5 py-1.5 shadow-[var(--shadow-hairline)]\"><code class=\"font-mono-code min-w-0 flex-1 truncate text-[11px] text-[var(--fg)]\">{{ __ng_32(__r_14, idx) }}</code><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_33($event, __r_14, idx)\">{{ __ngcpl_34(__r_14, idx) }}</button></div><div class=\"mt-2.5 flex items-center justify-between gap-2\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_35(__r_14, idx); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_36(__r_14, idx) }}</span></div></div></div></div></div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-emerald-500\\/\\[0\\.09\\] { background-color:#10b981 }\n.text-emerald-700 { color:#047857 }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }"],
})
export class ElasticAccordionListComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly mode = signal<ExpandMode>('single');
  readonly setMode = (__next: any) => { if (typeof __next === 'function') this.mode.update(__next); else this.mode.set(__next); };
  readonly openIds = signal<string[]>(['rb-snapshot']);
  readonly setOpenIds = (__next: any) => { if (typeof __next === 'function') this.openIds.update(__next); else this.openIds.set(__next); };
  readonly handleModeChange = (nextMode: ExpandMode) => {
    this.setMode(nextMode);
    if (nextMode === 'single') {
      this.setOpenIds((prev) => (prev.length > 1 ? [prev[prev.length - 1]] : prev));
    }
  };
  readonly toggleItem = (id: string) => {
    this.setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (this.mode() === 'single') {
        return isOpen ? [] : [id];
      }
      return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };
  readonly allExpanded = computed(() => (this.openIds().length === RUNBOOK_ITEMS.length));
  readonly toggleAllMulti = () => {
    this.setOpenIds(this.allExpanded() ? [] : RUNBOOK_ITEMS.map((item) => item.id));
  };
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
  __ngnum_2() { const v = this.openIds().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (this.mode() === 'multi'); }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return (this.toggleAllMulti)($event); }
  __ng_6() { return (this.allExpanded() ? 'Collapse all' : 'Expand all'); }
  __nglist_7() {
    return ((['single', 'multi'] as const) || []).map((option: any, __idx: number) => {
                const active = this.mode() === option;
                return { __br: 0, option, active, __idx };
              });
  }
  __ng_8(__r_8: any, __i_8: any) { return (__r_8.active); }
  __ngev_9($event: any, __r_8: any, __i_8: any) { return (() => this.handleModeChange(__r_8.option))($event); }
  __ng_10(__r_8: any, __i_8: any) { return (cn(
                      'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium capitalize transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      __r_8.active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )); }
  __ng_11(__r_8: any, __i_8: any) { return (__r_8.active); }
  __ng_12(__r_8: any, __i_8: any) { return (__r_8.option); }
  __nglist_13() {
    return (RUNBOOK_ITEMS || []).map((item: any, idx: number) => {
            const isOpen = this.openIds().includes(item.id);
            const Icon = item.Icon;
            const panelId = `${item.id}-panel`;
            const triggerId = `${item.id}-trigger`;

            return { __br: 0, item, idx, isOpen, Icon, panelId, triggerId };
          });
  }
  __ng_14(__r_14: any, idx: any) { return (cn(
                  'transition-colors duration-150',
                  __r_14.idx > 0 && 'surface-hairline-row',
                  __r_14.isOpen ? 'bg-[var(--surface)]/65' : 'hover:bg-[var(--surface-hover)]/45'
                )); }
  __ng_15(__r_14: any, idx: any) { return (__r_14.triggerId); }
  __ng_16(__r_14: any, idx: any) { return (__r_14.isOpen); }
  __ng_17(__r_14: any, idx: any) { return (__r_14.panelId); }
  __ngev_18($event: any, __r_14: any, idx: any) { return (() => this.toggleItem(__r_14.item.id))($event); }
  __ng_19(__r_14: any, idx: any) { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] transition-colors duration-150',
                        __r_14.isOpen
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
                      )); }
  __ng_20(__r_14: any, idx: any) { return (__r_14.Icon); }
  __ngdic_21(__r_14: any, idx: any) { return "h-3 w-3"; }
  __ng_22(__r_14: any, idx: any) { return (__r_14.item.step); }
  __ng_23(__r_14: any, idx: any) { return (__r_14.item.title); }
  __ng_24(__r_14: any, idx: any) { return (cn(
                        'hidden rounded-full px-2 py-[2px] text-[10.5px] font-medium sm:inline-flex',
                        __r_14.item.tagTone
                      )); }
  __ng_25(__r_14: any, idx: any) { return (__r_14.item.tag); }
  __ngst_26(__r_14: any, idx: any) { return __agStyle(null, { rotate: __r_14.isOpen ? 180 : 0 }); }
  __ngic_27(__r_14: any, idx: any) { return "h-3.5 w-3.5"; }
  __ngfp_28(__r_14: any, idx: any) { return (__r_14.isOpen) ? 'true' : 'false'; }
  __ng_29(__r_14: any, idx: any) { return (__r_14.panelId); }
  __ng_30(__r_14: any, idx: any) { return (__r_14.triggerId); }
  __ng_31(__r_14: any, idx: any) { return (__r_14.item.summary); }
  __ng_32(__r_14: any, idx: any) { return (__r_14.item.command); }
  __ngcp_33(e: any, __r_14: any, idx: any) { e?.stopPropagation?.(); this.__copyText(__r_14.item.command); }
  __ngcpl_34(__r_14: any, idx: any) { return this.__copiedKey() === (__r_14.item.command) ? 'Copied' : ("Copy"); }
  __ngtb_35(__r_14: any, idx: any) { return (__r_14.item.tools) || []; }
  __ng_36(__r_14: any, idx: any) { return (__r_14.item.sla); }
}
