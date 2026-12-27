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
  "Layers3": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Layers3 = "Layers3";
const Pause = "Pause";
const Play = "Play";
interface FleetRun {
  id: string;
  name: string;
  agents: number;
  status: AgentNodeStatus;
  cost: number;
  bars: number[];
}
const INITIAL_FLEET: FleetRun[] = [
  {
    id: 'f1',
    name: 'Pricing page launch',
    agents: 8,
    status: 'running',
    cost: 2.15,
    bars: [3, 6, 9, 8, 10, 7, 9],
  },
  {
    id: 'f2',
    name: 'Postgres 16 migration',
    agents: 3,
    status: 'running',
    cost: 0.84,
    bars: [2, 4, 5, 7, 6, 8, 6],
  },
  {
    id: 'f3',
    name: 'Enterprise billing triage',
    agents: 4,
    status: 'needs-you',
    cost: 0.49,
    bars: [5, 7, 4, 2, 2, 2, 1],
  },
  {
    id: 'f4',
    name: 'Weekly security audit',
    agents: 5,
    status: 'done',
    cost: 1.12,
    bars: [4, 8, 10, 9, 7, 4, 2],
  },
];

@Component({
  selector: 'ag-agent-fleet',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Layers3\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Fleet\n            </span><span class=\"font-mono-num text-[11.5px] text-[var(--fg-subtle)]\">· <span class=\"font-mono-num\">{{ __ngnum_2() }}</span></span></div><div class=\"surface-inset relative inline-flex items-center rounded-[8px] p-0.5 text-[11px]\">@for (__r_4 of __nglist_3(); track $index; let __i_4 = $index) { <button type=\"button\" (click)=\"__ngev_4($event, __r_4, __i_4)\" [attr.class]=\"__ng_5(__r_4, __i_4)\">@if (__ng_6(__r_4, __i_4)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }{{ __ng_7(__r_4, __i_4) }}</button> }</div></div><div class=\"divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]\">@for (__r_9 of __nglist_8(); track $index; let idx = $index) { <div class=\"flex items-center justify-between gap-3 py-2.5 first:pt-3 last:pb-0.5\" [attr.style]=\"__ngst_9(__r_9, idx)\"><div class=\"min-w-0 flex-1\"><div class=\"truncate text-[12.5px] font-medium text-[var(--fg)]\">{{ __ng_10(__r_9, idx) }}</div><div class=\"font-mono-num mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_11(__r_9, idx) }}agents · <span class=\"font-mono-num\">{{ __ngnum_12(__r_9, idx) }}</span></div></div><div class=\"hidden h-5 items-end gap-[2px] sm:flex\" aria-hidden=\"true\">@for (h of (__ng_13(__r_9, idx) || []); track $index; let i = $index) { <span [attr.class]=\"__ng_14(__r_9, idx, h, i)\" [attr.style]=\"__ngst_15(__r_9, idx, h, i)\"></span> }</div><div class=\"flex shrink-0 items-center gap-2\"><span [attr.class]=\"__ngsp_16(__r_9, idx)\">{{ __ngspl_16(__r_9, idx) }}</span>@if (__ng_18(__r_9, idx)) { <button type=\"button\" (click)=\"__ngev_19($event, __r_9, idx)\" [attr.aria-label]=\"__ng_20(__r_9, idx)\" class=\"relative flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--surface-subtle)] text-[var(--fg-muted)] transition-[background-color,color] duration-150 after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\">@if (__ng_21(__r_9, idx)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"Pause\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23(__r_9, idx))\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span> }</button> }</div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3 { margin-bottom:12px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.relative { position:relative }\n.inline-flex { display:inline-flex }\n.rounded-\\[8px\\] { border-radius:8px }\n.p-0\\.5 { padding:2px }\n.text-\\[11px\\] { font-size:11px }\n.z-10 { z-index:10 }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[6px\\] { border-radius:6px }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.hover\\:text-\\[var\\(--fg-muted\\)\\]:hover { color:var(--fg-muted) }\n.absolute { position:absolute }\n.inset-0 { inset:0 }\n.-z-10 { z-index:-10 }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.gap-3 { gap:12px }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.min-w-0 { min-width:0 }\n.flex-1 { flex:1 1 0% }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.mt-0\\.5 { margin-top:2px }\n.hidden { display:none }\n.h-5 { height:20px }\n.items-end { align-items:flex-end }\n.gap-\\[2px\\] { gap:2px }"],
})
export class AgentFleetComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly runs = signal<FleetRun[]>(INITIAL_FLEET);
  readonly setRuns = (__next: any) => { if (typeof __next === 'function') this.runs.update(__next); else this.runs.set(__next); };
  readonly filter = signal<'all' | 'running' | 'needs-you'>('all');
  readonly setFilter = (__next: any) => { if (typeof __next === 'function') this.filter.update(__next); else this.filter.set(__next); };
  readonly toggleRun = (id: string) => {
    this.setRuns((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (r.status === 'running') return { ...r, status: 'stopped' };
        if (r.status === 'stopped' || r.status === 'needs-you') return { ...r, status: 'running' };
        return r;
      })
    );
  };
  readonly visible = computed(() => (this.runs().filter((r) => this.filter() === 'all' || r.status === this.filter())));
  readonly totalSpend = computed(() => (this.runs().reduce((s, r) => s + r.cost, 0)));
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
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-subtle)]"; }
  __ngnum_2() { const v = this.totalSpend(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __nglist_3() {
    return ((['all', 'running', 'needs-you'] as const) || []).map((id: any, __idx: number) => {
              const active = this.filter() === id;
              return { __br: 0, id, active, __idx };
            });
  }
  __ngev_4($event: any, __r_4: any, __i_4: any) { return (() => this.setFilter(__r_4.id))($event); }
  __ng_5(__r_4: any, __i_4: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    __r_4.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_6(__r_4: any, __i_4: any) { return (__r_4.active); }
  __ng_7(__r_4: any, __i_4: any) { return (__r_4.id === 'all' ? 'All' : __r_4.id === 'running' ? 'Running' : 'Needs you'); }
  __nglist_8() {
    return (this.visible() || []).map((run: any, idx: number) => {
            const toggleable = run.status !== 'done';
            const timing = laggedStagger(idx, this.visible().length);

            return { __br: 0, run, idx, toggleable, timing };
          });
  }
  __ngst_9(__r_9: any, idx: any) { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_10(__r_9: any, idx: any) { return (__r_9.run.name); }
  __ng_11(__r_9: any, idx: any) { return (__r_9.run.agents); }
  __ngnum_12(__r_9: any, idx: any) { const v = __r_9.run.cost; return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_13(__r_9: any, idx: any) { return (__r_9.run.bars); }
  __ng_14(__r_9: any, idx: any, h: any, i: any) { return (cn(
                        'w-[3px] rounded-full transition-colors duration-200',
                        __r_9.run.status === 'running'
                          ? 'bg-sky-500/65'
                          : __r_9.run.status === 'needs-you'
                            ? 'bg-amber-500/65'
                            : __r_9.run.status === 'done'
                              ? 'bg-emerald-500/55'
                              : 'bg-zinc-400/45'
                      )); }
  __ngst_15(__r_9: any, idx: any, h: any, i: any) { return __agStyle({ height: `${Math.max(18, h * 10)}%` }, null); }
  __ngsp_16(__r_9: any, idx: any) { return __statusPillMeta(__r_9.run.status).cls; }
  __ngspl_16(__r_9: any, idx: any) { return __statusPillMeta(__r_9.run.status).label; }
  __ng_18(__r_9: any, idx: any) { return (__r_9.toggleable); }
  __ngev_19($event: any, __r_9: any, idx: any) { return (() => this.toggleRun(__r_9.run.id))($event); }
  __ng_20(__r_9: any, idx: any) { return (__r_9.run.status === 'running' ? 'Pause run' : 'Resume run'); }
  __ng_21(__r_9: any, idx: any) { return (__r_9.run.status === 'running'); }
  __ngic_22(__r_9: any, idx: any) { return "h-3 w-3"; }
  __ngic_23(__r_9: any, idx: any) { return "h-3 w-3 translate-x-[0.5px]"; }
}
