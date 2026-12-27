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
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const ArrowRight = "ArrowRight";
const GitFork = "GitFork";
type RouteId = 'code' | 'research' | 'billing' | 'ops';
interface RouteMeta {
  id: RouteId;
  label: string;
  specialist: string;
  endpoint: string;
  tools: ToolKind[];
}
interface SampleQuery {
  id: string;
  shortLabel: string;
  text: string;
  latencyMs: number;
  winner: RouteId;
  rationale: string;
  scores: Record<RouteId, number>;
}
const ROUTES: RouteMeta[] = [
  {
    id: 'code',
    label: 'Code',
    specialist: 'GPT-6 Sui',
    endpoint: 'route://specialist/code',
    tools: ['code', 'github', 'terminal'],
  },
  {
    id: 'research',
    label: 'Research',
    specialist: 'Sonnet 5.5',
    endpoint: 'route://specialist/research',
    tools: ['search', 'doc', 'chart'],
  },
  {
    id: 'billing',
    label: 'Billing',
    specialist: 'Opus 5.5',
    endpoint: 'route://specialist/billing',
    tools: ['stripe', 'database'],
  },
  {
    id: 'ops',
    label: 'Ops',
    specialist: 'Gemini 3.8 Pro',
    endpoint: 'route://specialist/ops',
    tools: ['terminal', 'shield'],
  },
];
const SAMPLE_QUERIES: SampleQuery[] = [
  {
    id: 'q-code',
    shortLabel: 'Concurrency fix',
    text: 'Fix race condition in WebSocket reconnect backoff and add unit tests',
    latencyMs: 12,
    winner: 'code',
    rationale: 'Detected concurrency defect + unit test intent; routed to Code specialist.',
    scores: { code: 93, ops: 4, research: 2, billing: 1 },
  },
  {
    id: 'q-research',
    shortLabel: 'Cohort synthesis',
    text: 'Compare Q3 enterprise churn drivers against our SOC2 audit notes',
    latencyMs: 16,
    winner: 'research',
    rationale: 'Multi-document synthesis and comparative analysis matched Research gate.',
    scores: { research: 91, billing: 5, ops: 2, code: 2 },
  },
  {
    id: 'q-billing',
    shortLabel: 'Invoice dispute',
    text: 'Why did invoice #INV-904 double-charge annual seat prorations?',
    latencyMs: 11,
    winner: 'billing',
    rationale: 'Invoice identifier + proration anomaly matched Stripe Billing ledger.',
    scores: { billing: 96, ops: 2, research: 1, code: 1 },
  },
];

@Component({
  selector: 'ag-agent-router-flow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"GitFork\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Router Flow\n            </span><span class=\"font-mono-num text-[11.5px] text-[var(--fg-subtle)]\">· Gate <span class=\"font-mono-num\">{{ __ngnum_2() }}</span></span></div><button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\">Next query\n            <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"ArrowRight\")\"></span></button></div><div class=\"surface-inset grid grid-cols-1 gap-1 p-1 sm:grid-cols-3\">@for (__r_7 of __nglist_6(); track $index; let idx = $index) { <button type=\"button\" (click)=\"__ngev_7($event, __r_7, idx)\" [attr.class]=\"__ng_8(__r_7, idx)\">@if (__ng_9(__r_7, idx)) { <span class=\"pointer-events-none absolute inset-0 rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10 text-[10px] font-medium uppercase tracking-[0.03em] text-[var(--fg-subtle)]\">{{ __ng_10(__r_7, idx) }}</span><span class=\"relative z-10 mt-0.5 line-clamp-2 text-[11.5px] leading-snug\">“{{ __ng_11(__r_7, idx) }}”\n                </span></button> }</div><div class=\"my-3 flex items-center justify-between gap-2 px-0.5\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\">@if (__ng_12()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"h-1.5 w-1.5 rounded-full bg-emerald-500\"></span> }<span>{{ __ng_13() }}</span></div><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_14() }}</span></div><div class=\"divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]\">@for (__r_16 of __nglist_15(); track $index; let __i_16 = $index) { <div [attr.class]=\"__ng_16(__r_16, __i_16)\"><div class=\"flex items-center justify-between gap-2\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"__ng_17(__r_16, __i_16)\"></span><span [attr.class]=\"__ng_18(__r_16, __i_16)\">{{ __ng_19(__r_16, __i_16) }}</span><span class=\"truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_20(__r_16, __i_16) }}</span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_21(__r_16, __i_16); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span></div><div class=\"flex shrink-0 items-center gap-2\">@if (__ng_22(__r_16, __i_16)) { <span class=\"inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Routed\n                      </span> }<span [attr.class]=\"__ng_23(__r_16, __i_16)\"><span class=\"font-mono-num\">{{ __ngnum_24(__r_16, __i_16) }}</span></span></div></div><div class=\"mt-2 h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]\"><div [attr.class]=\"__ng_25(__r_16, __i_16)\" [attr.style]=\"__ngst_26(__r_16, __i_16)\"></div></div></div> }</div><div class=\"mt-3 min-h-[20px]\"><p class=\"text-[11.5px] leading-relaxed text-[var(--fg-muted)]\" [attr.style]=\"__ngst_27()\"><span class=\"font-medium text-[var(--fg)]\">{{ __ng_28() }}:</span>{{ __ng_29() }}{{ __ng_30() }}</p></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-sky-500 { color:#0ea5e9 }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.grid { display:grid }\n.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }\n.gap-1 { gap:4px }\n.p-1 { padding:4px }\n.relative { position:relative }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[8px\\] { border-radius:8px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-2 { padding-top:8px;padding-bottom:8px }\n.text-left { text-align:left }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.outline-none { outline:none }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.hover\\:bg-\\[var\\(--surface-hover\\)\\]:hover { background-color:var(--surface-hover) }\n.hover\\:text-\\[var\\(--fg\\)\\]:hover { color:var(--fg) }\n.pointer-events-none { pointer-events:none }\n.absolute { position:absolute }\n.inset-0 { inset:0 }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.z-10 { z-index:10 }\n.text-\\[10px\\] { font-size:10px }\n.uppercase { text-transform:uppercase }\n.tracking-\\[0\\.03em\\] { letter-spacing:0.03em }\n.mt-0\\.5 { margin-top:2px }\n.my-3 { margin-top:12px;margin-bottom:12px }\n.px-0\\.5 { padding-left:2px;padding-right:2px }\n.gap-1\\.5 { gap:6px }\n.text-\\[11px\\] { font-size:11px }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.rounded-full { border-radius:9999px }\n.bg-emerald-500 { background-color:#10b981 }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.divide-y > * + * { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.bg-\\[var\\(--surface-subtle\\)\\]\\/70 { background-color:rgba(15, 23, 42, 0.7) }\n.px-2 { padding-left:8px;padding-right:8px }\n.min-w-0 { min-width:0 }\n.shrink-0 { flex-shrink:0 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-\\[var\\(--hairline-strong\\)\\] { background-color:var(--hairline-strong) }\n.text-\\[12\\.5px\\] { font-size:12.5px }\n.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }\n.hidden { display:none }\n.inline-flex { display:inline-flex }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-emerald-500\\/10 { background-color:rgba(16, 185, 129, 0.1) }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[1\\.5px\\] { padding-top:1.5px;padding-bottom:1.5px }\n.text-emerald-700 { color:#047857 }\n.w-9 { width:36px }\n.text-right { text-align:right }\n.mt-2 { margin-top:8px }\n.h-\\[3\\.5px\\] { height:3.5px }\n.w-full { width:100% }\n.overflow-hidden { overflow:hidden }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.h-full { height:100% }\n.duration-200 { transition-duration:200ms }\n.bg-zinc-400\\/35 { background-color:rgba(161, 161, 170, 0.35) }\n.mt-3 { margin-top:12px }\n.min-h-\\[20px\\] { min-height:20px }\n.leading-relaxed { line-height:1.6 }"],
})
export class AgentRouterFlowComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly selectedIdx = signal(0);
  readonly setSelectedIdx = (__next: any) => { if (typeof __next === 'function') this.selectedIdx.update(__next); else this.selectedIdx.set(__next); };
  readonly classifying = signal(false);
  readonly setClassifying = (__next: any) => { if (typeof __next === 'function') this.classifying.update(__next); else this.classifying.set(__next); };
  readonly activeQuery = computed(() => (SAMPLE_QUERIES[this.selectedIdx()]));
  readonly winningRoute = computed(() => (ROUTES.find((r) => r.id === this.activeQuery().winner) ?? ROUTES[0]));
  readonly cycleNext = () => {
    this.setSelectedIdx((i) => (i + 1) % SAMPLE_QUERIES.length);
  };
  constructor() {
    effect((onCleanup) => {
      void ([this.selectedIdx()]); const __cleanup = (() => {
    this.setClassifying(true);
    const timer = window.setTimeout(() => this.setClassifying(false), 200);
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
  __ngnum_2() { const v = this.activeQuery().latencyMs; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (this.cycleNext)($event); }
  __ngic_5() { return "h-3 w-3"; }
  __nglist_6() {
    return (SAMPLE_QUERIES || []).map((query: any, idx: number) => {
            const isSelected = idx === this.selectedIdx();
            return { __br: 0, query, idx, isSelected };
          });
  }
  __ngev_7($event: any, __r_7: any, idx: any) { return (() => this.setSelectedIdx(__r_7.idx))($event); }
  __ng_8(__r_7: any, idx: any) { return (cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_7.isSelected
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                )); }
  __ng_9(__r_7: any, idx: any) { return (__r_7.isSelected); }
  __ng_10(__r_7: any, idx: any) { return (__r_7.query.shortLabel); }
  __ng_11(__r_7: any, idx: any) { return (__r_7.query.text); }
  __ng_12() { return (this.classifying()); }
  __ng_13() { return (this.classifying() ? 'Scoring intent vectors…' : 'Confidence gate · threshold ≥ 70%'); }
  __ngbs_14() { return this.winningRoute().endpoint; }
  __nglist_15() {
    return (ROUTES || []).map((route: any, __idx: number) => {
            const score = this.activeQuery().scores[route.id];
            const isWinner = route.id === this.activeQuery().winner;

            return { __br: 0, route, score, isWinner, __idx };
          });
  }
  __ng_16(__r_16: any, __i_16: any) { return (cn(
                  'py-2.5 transition-colors duration-150',
                  __r_16.isWinner && 'bg-[var(--surface-subtle)]/70 -mx-2 rounded-[8px] px-2'
                )); }
  __ng_17(__r_16: any, __i_16: any) { return (cn(
                        'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                        __r_16.isWinner ? 'bg-sky-500' : 'bg-[var(--hairline-strong)]'
                      )); }
  __ng_18(__r_16: any, __i_16: any) { return (cn(
                        'text-[12.5px] font-medium',
                        __r_16.isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )); }
  __ng_19(__r_16: any, __i_16: any) { return (__r_16.route.label); }
  __ng_20(__r_16: any, __i_16: any) { return (__r_16.route.specialist); }
  __ngtb_21(__r_16: any, __i_16: any) { return (__r_16.route.tools) || []; }
  __ng_22(__r_16: any, __i_16: any) { return (__r_16.isWinner); }
  __ng_23(__r_16: any, __i_16: any) { return (cn(
                        'font-mono-num w-9 text-right text-[11.5px] font-medium',
                        __r_16.isWinner ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                      )); }
  __ngnum_24(__r_16: any, __i_16: any) { const v = __r_16.score; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"%"}`; }
  __ng_25(__r_16: any, __i_16: any) { return (cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      __r_16.isWinner ? 'bg-sky-500' : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )); }
  __ngst_26(__r_16: any, __i_16: any) { return __agStyle(null, { scaleX: Math.max(0.015, __r_16.score / 100) }); }
  __ngst_27() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_28() { return (this.winningRoute().label); }
  __ng_29() { return (' '); }
  __ng_30() { return (this.activeQuery().rationale); }
}
