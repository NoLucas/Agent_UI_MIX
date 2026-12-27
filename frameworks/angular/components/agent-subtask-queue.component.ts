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
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ListTree": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const ChevronRight = "ChevronRight";
const ListTree = "ListTree";
const RotateCcw = "RotateCcw";
interface SubtaskNode {
  id: string;
  title: string;
  agent: string;
  tools?: ToolKind[];
  spawnStep: number;
  completeStep: number;
  children?: SubtaskNode[];
}
interface SubtaskRowProps {
  node: SubtaskNode;
  depth: number;
  step: number;
  isPlaying: boolean;
  manualDone: Record<string, boolean>;
  collapsed: Record<string, boolean>;
  onToggleDone: (node: SubtaskNode) => void;
  onToggleCollapse: (id: string) => void;
}
const SUBTASK_TREE: SubtaskNode[] = [
  {
    id: 't-audit',
    title: 'Audit checkout p99 latency spike',
    agent: 'Planner',
    tools: ['chart'],
    spawnStep: 0,
    completeStep: 5,
    children: [
      {
        id: 't-redis',
        title: 'Profile Redis session lookup cache',
        agent: 'Profiler',
        tools: ['database'],
        spawnStep: 1,
        completeStep: 2,
      },
      {
        id: 't-webhook',
        title: 'Trace payment webhook retries',
        agent: 'Tracer',
        tools: ['stripe'],
        spawnStep: 2,
        completeStep: 5,
        children: [
          {
            id: 't-locks',
            title: 'Inspect idempotency key row locks',
            agent: 'DB Agent',
            tools: ['database'],
            spawnStep: 3,
            completeStep: 4,
          },
          {
            id: 't-timeout',
            title: 'Verify Stripe client timeout ceiling',
            agent: 'API Agent',
            tools: ['code'],
            spawnStep: 3,
            completeStep: 5,
          },
        ],
      },
    ],
  },
  {
    id: 't-patch',
    title: 'Ship pool keepalive & verify load',
    agent: 'Coder',
    tools: ['github'],
    spawnStep: 1,
    completeStep: 7,
    children: [
      {
        id: 't-keepalive',
        title: 'Add HTTP keepalive to payment pool',
        agent: 'Coder',
        tools: ['code'],
        spawnStep: 4,
        completeStep: 6,
      },
      {
        id: 't-loadtest',
        title: 'Run 500 RPS synthetic replay check',
        agent: 'QA Agent',
        tools: ['terminal'],
        spawnStep: 5,
        completeStep: 7,
      },
    ],
  },
];
const MAX_STEP = 7;
function collectDescendantIds(node: SubtaskNode, step: number): string[] {
  const ids: string[] = [node.id];
  if (node.children) {
    for (const child of node.children) {
      if (child.spawnStep <= step) {
        ids.push(...collectDescendantIds(child, step));
      }
    }
  }
  return ids;
}
function getLeafRollup(
  node: SubtaskNode,
  step: number,
  manualDone: Record<string, boolean>
): { done: number; total: number } {
  const visibleChildren = (node.children ?? []).filter((c) => c.spawnStep <= step);
  if (visibleChildren.length === 0) {
    const isDone = manualDone[node.id] ?? step >= node.completeStep;
    return { done: isDone ? 1 : 0, total: 1 };
  }
  return visibleChildren.reduce(
    (acc, child) => {
      const sub = getLeafRollup(child, step, manualDone);
      return { done: acc.done + sub.done, total: acc.total + sub.total };
    },
    { done: 0, total: 0 }
  );
}

@Component({
  selector: 'ag-sub-subtask-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.style]=\"__ngst_0()\"><div [attr.class]=\"__ng_1()\"><div class=\"flex min-w-0 items-center gap-2\">@if (__ng_2()) { <button type=\"button\" (click)=\"__ngev_3($event)\" [attr.aria-label]=\"__ng_4()\" class=\"inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--fg)]\"><span class=\"inline-flex\" [attr.style]=\"__ngst_5()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"ChevronRight\")\"></span></span></button> } @else { <span class=\"h-4 w-4 shrink-0\" aria-hidden=\"true\"></span> }<button type=\"button\" (click)=\"__ngev_7($event)\" [attr.aria-label]=\"__ng_8()\" class=\"inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\">@if (__ng_9()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }</button><button type=\"button\" (click)=\"__ngev_10($event)\" [attr.class]=\"__ng_11()\">@if (__ng_12()) { <span>{{ __ng_13() }}</span> } @else { <span class=\"ui-strike-line\" [attr.data-done]=\"__ng_14()\">{{ __ng_15() }}</span> }</button></div><div class=\"flex shrink-0 items-center gap-2\"><span class=\"hidden text-[10.5px] text-[var(--fg-subtle)] sm:inline\">{{ __ng_16() }}</span>@if (__ng_17()) { <span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_18(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span> }@if (__ng_19()) { <span [attr.class]=\"__ng_20()\">{{ __ng_21() }}/{{ __ng_22() }}</span> }</div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_23()\"><div class=\"ag-fold-inner\"><div class=\"ml-4 border-l border-[var(--hairline)] pl-3\">@for (child of (__ng_24() || []); track $index; let __i_24 = $index) { <ag-sub-subtask-row [node]=\"__ng_25(child, __i_24)\" [depth]=\"__ng_26(child, __i_24)\" [step]=\"__ng_27(child, __i_24)\" [isPlaying]=\"__ng_28(child, __i_24)\" [manualDone]=\"__ng_29(child, __i_24)\" [collapsed]=\"__ng_30(child, __i_24)\" [onToggleDone]=\"__ng_31(child, __i_24)\" [onToggleCollapse]=\"__ng_32(child, __i_24)\"></ag-sub-subtask-row> }</div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.min-w-0 { min-width:0 }\n.inline-flex { display:inline-flex }\n.h-4 { height:16px }\n.w-4 { width:16px }\n.shrink-0 { flex-shrink:0 }\n.cursor-pointer { cursor:pointer }\n.justify-center { justify-content:center }\n.rounded-\\[5px\\] { border-radius:5px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.hover\\:bg-\\[var\\(--surface-muted\\)\\]:hover { background-color:var(--surface-muted) }\n.hover\\:text-\\[var\\(--fg\\)\\]:hover { color:var(--fg) }\n.h-3 { height:12px }\n.w-3 { width:12px }"],
})
class SubtaskRowSubComponent {
  @Input() inputClass = '';
  @Input() node: any = undefined;
  @Input() depth: any = undefined;
  @Input() step: any = undefined;
  @Input() isPlaying: any = undefined;
  @Input() manualDone: any = undefined;
  @Input() collapsed: any = undefined;
  @Input() onToggleDone: any = undefined;
  @Input() onToggleCollapse: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly visibleChildren = computed(() => ((this.node.children ?? []).filter((c) => c.spawnStep <= this.step)));
  readonly hasVisibleChildren = computed(() => (this.visibleChildren().length > 0));
  readonly isCollapsed = computed(() => (this.collapsed[this.node.id] ?? false));
  readonly rollup = computed(() => (getLeafRollup(this.node, this.step, this.manualDone)));
  readonly isDone = computed(() => (this.hasVisibleChildren()
    ? this.rollup().done === this.rollup().total
    : (this.manualDone[this.node.id] ?? this.step >= this.node.completeStep)));
  readonly isRunning = computed(() => (!this.isDone() && this.isPlaying && this.step >= this.node.spawnStep && this.step < this.node.completeStep));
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
  __ngst_0() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }); }
  __ng_1() { return (cn(
          'group flex items-center justify-between gap-2 rounded-[8px] px-2 py-2 transition-colors duration-150 hover:bg-[var(--surface-hover)]',
          this.depth === 0 && 'py-2.5'
        )); }
  __ng_2() { return (this.hasVisibleChildren()); }
  __ngev_3($event: any) { return (() => this.onToggleCollapse(this.node.id))($event); }
  __ng_4() { return (this.isCollapsed() ? 'Expand subtasks' : 'Collapse subtasks'); }
  __ngst_5() { return __agStyle(null, { rotate: this.isCollapsed() ? 0 : 90 }); }
  __ngic_6() { return "h-3 w-3"; }
  __ngev_7($event: any) { return (() => this.onToggleDone(this.node))($event); }
  __ng_8() { return (`Toggle ${this.node.title}`); }
  __ng_9() { return (this.isRunning()); }
  __ngev_10($event: any) { return (() => this.onToggleDone(this.node))($event); }
  __ng_11() { return (cn(
              'truncate cursor-pointer text-left text-[12px] transition-colors',
              this.depth === 0 ? 'font-medium' : 'font-normal',
              this.isDone() ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
            )); }
  __ng_12() { return (this.isRunning()); }
  __ng_13() { return (this.node.title); }
  __ng_14() { return (this.isDone() ? 'true' : 'false'); }
  __ng_15() { return (this.node.title); }
  __ng_16() { return (this.node.agent); }
  __ng_17() { return (this.node.tools); }
  __ngtb_18() { return (this.node.tools) || []; }
  __ng_19() { return (this.hasVisibleChildren()); }
  __ng_20() { return (cn(
                'font-mono-num rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                this.isDone()
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
              )); }
  __ng_21() { return (this.rollup().done); }
  __ng_22() { return (this.rollup().total); }
  __ngfp_23() { return (this.hasVisibleChildren() && !this.isCollapsed()) ? 'true' : 'false'; }
  __ng_24() { return (this.visibleChildren()); }
  __ng_25(child: any, __i_24: any) { return (child); }
  __ng_26(child: any, __i_24: any) { return (this.depth + 1); }
  __ng_27(child: any, __i_24: any) { return (this.step); }
  __ng_28(child: any, __i_24: any) { return (this.isPlaying); }
  __ng_29(child: any, __i_24: any) { return (this.manualDone); }
  __ng_30(child: any, __i_24: any) { return (this.collapsed); }
  __ng_31(child: any, __i_24: any) { return (this.onToggleDone); }
  __ng_32(child: any, __i_24: any) { return (this.onToggleCollapse); }
}

@Component({
  selector: 'ag-agent-subtask-queue',
  standalone: true,
  imports: [SubtaskRowSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"ListTree\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Subtask Queue\n            </span><span class=\"font-mono-num text-[11.5px] text-[var(--fg-subtle)]\">· <span class=\"font-mono-num\">{{ __ngnum_2() }}</span>/<span class=\"font-mono-num\">{{ __ngnum_3() }}</span>done\n            </span></div><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Replay\n          </button></div><div class=\"mb-3 flex items-center gap-2.5\"><div class=\"h-[3px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_7()\" [attr.style]=\"__ngst_8()\"></div></div><span class=\"font-mono-num text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_9() }}</span></span></div><div class=\"divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]\">@for (root of (__ng_10() || []); track $index; let __i_10 = $index) { <div class=\"py-1\"><ag-sub-subtask-row [node]=\"__ng_11(root, __i_10)\" [depth]=\"__ng_12(root, __i_10)\" [step]=\"__ng_13(root, __i_10)\" [isPlaying]=\"__ng_14(root, __i_10)\" [manualDone]=\"__ng_15(root, __i_10)\" [collapsed]=\"__ng_16(root, __i_10)\" [onToggleDone]=\"__ng_17(root, __i_10)\" [onToggleCollapse]=\"__ng_18(root, __i_10)\"></ag-sub-subtask-row></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.min-w-0 { min-width:0 }\n.inline-flex { display:inline-flex }\n.h-4 { height:16px }\n.w-4 { width:16px }\n.shrink-0 { flex-shrink:0 }\n.cursor-pointer { cursor:pointer }\n.justify-center { justify-content:center }\n.rounded-\\[5px\\] { border-radius:5px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.hover\\:bg-\\[var\\(--surface-muted\\)\\]:hover { background-color:var(--surface-muted) }\n.hover\\:text-\\[var\\(--fg\\)\\]:hover { color:var(--fg) }\n.h-3 { height:12px }\n.w-3 { width:12px }"],
})
export class AgentSubtaskQueueComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly step = signal(0);
  readonly setStep = (__next: any) => { if (typeof __next === 'function') this.step.update(__next); else this.step.set(__next); };
  readonly isPlaying = signal(true);
  readonly setIsPlaying = (__next: any) => { if (typeof __next === 'function') this.isPlaying.update(__next); else this.isPlaying.set(__next); };
  readonly manualDone = signal<Record<string, boolean>>({});
  readonly setManualDone = (__next: any) => { if (typeof __next === 'function') this.manualDone.update(__next); else this.manualDone.set(__next); };
  readonly collapsed = signal<Record<string, boolean>>({});
  readonly setCollapsed = (__next: any) => { if (typeof __next === 'function') this.collapsed.update(__next); else this.collapsed.set(__next); };
  readonly visibleRoots = computed(() => ((SUBTASK_TREE.filter((root) => root.spawnStep <= this.step()))));
  readonly totals = computed(() => ((() => {
    return this.visibleRoots().reduce(
      (acc, root) => {
        const sub = getLeafRollup(root, this.step(), this.manualDone());
        return { done: acc.done + sub.done, total: acc.total + sub.total };
      },
      { done: 0, total: 0 }
    );
  })()));
  readonly pct = computed(() => (this.totals().total === 0 ? 0 : Math.round((this.totals().done / this.totals().total) * 100)));
  readonly handleToggleDone = (node: SubtaskNode) => {
    this.setIsPlaying(false);
    const rollup = getLeafRollup(node, this.step(), this.manualDone());
    const currentlyDone = rollup.done === rollup.total;
    const nextValue = !currentlyDone;
    const affectedIds = collectDescendantIds(node, this.step());
    this.setManualDone((prev) => {
      const next = { ...prev };
      for (const id of affectedIds) {
        next[id] = nextValue;
      }
      return next;
    });
  };
  readonly handleToggleCollapse = (id: string) => {
    this.setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  readonly handleReplay = () => {
    this.setManualDone({});
    this.setCollapsed({});
    this.setStep(0);
    this.setIsPlaying(true);
  };
  constructor() {
    effect((onCleanup) => {
      void ([this.step(), this.isPlaying()]); const __cleanup = (() => {
    if (!this.isPlaying()) return;
    if (this.step() >= MAX_STEP) {
      this.setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      this.setStep((s) => Math.min(MAX_STEP, s + 1));
    }, 820);
    return () => window.clearTimeout(timer);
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
  __ngnum_2() { const v = this.totals().done; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngnum_3() { const v = this.totals().total; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ngb_4() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_5($event: any) { return (this.handleReplay)($event); }
  __ngic_6() { return "h-3 w-3"; }
  __ng_7() { return (cn(
                'h-full origin-left rounded-full transition-colors duration-200',
                this.pct() === 100 ? 'bg-emerald-500' : 'bg-sky-500'
              )); }
  __ngst_8() { return __agStyle(null, { scaleX: this.pct() / 100 }); }
  __ngnum_9() { const v = this.pct(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ng_10() { return (this.visibleRoots()); }
  __ng_11(root: any, __i_10: any) { return (root); }
  __ng_12(root: any, __i_10: any) { return (0); }
  __ng_13(root: any, __i_10: any) { return (this.step()); }
  __ng_14(root: any, __i_10: any) { return (this.isPlaying()); }
  __ng_15(root: any, __i_10: any) { return (this.manualDone()); }
  __ng_16(root: any, __i_10: any) { return (this.collapsed()); }
  __ng_17(root: any, __i_10: any) { return (this.handleToggleDone); }
  __ng_18(root: any, __i_10: any) { return (this.handleToggleCollapse); }
}
