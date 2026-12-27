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
  "PieChart": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const PieChart = "PieChart";
const RotateCcw = "RotateCcw";
interface ToolSlice {
  id: string;
  label: string;
  tool: ToolKind;
  pct: number;
  calls: number;
  avgMs: number;
  color: string;
}
const SLICES: ToolSlice[] = [
  {
    id: 'code',
    label: 'Code',
    tool: 'code',
    pct: 38,
    calls: 4712,
    avgMs: 310,
    color: 'var(--chart-blue)',
  },
  {
    id: 'search',
    label: 'Search',
    tool: 'search',
    pct: 27,
    calls: 3348,
    avgMs: 440,
    color: 'var(--chart-violet)',
  },
  {
    id: 'stripe',
    label: 'Stripe',
    tool: 'stripe',
    pct: 19,
    calls: 2356,
    avgMs: 185,
    color: 'var(--chart-magenta)',
  },
  {
    id: 'db',
    label: 'DB',
    tool: 'database',
    pct: 16,
    calls: 1984,
    avgMs: 48,
    color: 'var(--chart-green)',
  },
];
const TOTAL_CALLS = SLICES.reduce((sum, s) => sum + s.calls, 0);
const SVG_SIZE = 168;
const CENTER = SVG_SIZE / 2;
const RADIUS = 62;
const STROKE_BASE = 16;
const STROKE_ACTIVE = 20;
const INNER_KNOCKOUT_R = RADIUS - STROKE_BASE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

@Component({
  selector: 'ag-distribution-donut-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"PieChart\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Tool Invocation Share\n          </span></div><button type=\"button\" [attr.class]=\"__ngb_2()\" (click)=\"__ngev_3($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_4())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Replay\n        </button></div><div class=\"flex flex-col items-center gap-5 sm:flex-row sm:items-center\" (mouseleave)=\"__ngev_5($event)\"><div class=\"relative flex shrink-0 items-center justify-center\"><svg [attr.width]=\"__ng_6()\" [attr.height]=\"__ng_7()\" [attr.viewBox]=\"__ng_8()\" class=\"overflow-visible\" role=\"img\" aria-label=\"Tool invocation share donut chart\"><circle [attr.cx]=\"__ng_9()\" [attr.cy]=\"__ng_10()\" [attr.r]=\"__ng_11()\" fill=\"none\" stroke=\"var(--chart-grid)\" [attr.strokeWidth]=\"__ng_12()\" />@for (__r_14 of __nglist_13(); track $index; let __i_14 = $index) { <circle [attr.cx]=\"__ng_14(__r_14, __i_14)\" [attr.cy]=\"__ng_15(__r_14, __i_14)\" [attr.r]=\"__ng_16(__r_14, __i_14)\" fill=\"none\" [attr.stroke]=\"__ng_17(__r_14, __i_14)\" [attr.strokeDasharray]=\"__ng_18(__r_14, __i_14)\" strokeLinecap=\"butt\" [attr.transform]=\"__ng_19(__r_14, __i_14)\" (mouseenter)=\"__ngev_20($event, __r_14, __i_14)\" (click)=\"__ngev_21($event, __r_14, __i_14)\" class=\"cursor-pointer\" [attr.style]=\"__ngst_22(__r_14, __i_14)\" /> }<g pointerEvents=\"none\" aria-hidden=\"true\">@for (seg of (__ng_23() || []); track $index; let __i_23 = $index) { <line [attr.x1]=\"__ng_24(seg, __i_23)\" [attr.y1]=\"__ng_25(seg, __i_23)\" [attr.x2]=\"__ng_26(seg, __i_23)\" [attr.y2]=\"__ng_27(seg, __i_23)\" stroke=\"var(--surface)\" [attr.strokeWidth]=\"__ng_28(seg, __i_23)\" strokeLinecap=\"butt\" /> }<circle [attr.cx]=\"__ng_29()\" [attr.cy]=\"__ng_30()\" [attr.r]=\"__ng_31()\" fill=\"var(--surface)\" /><circle [attr.cx]=\"__ng_32()\" [attr.cy]=\"__ng_33()\" [attr.r]=\"__ng_34()\" fill=\"none\" stroke=\"var(--chart-grid)\" [attr.strokeWidth]=\"__ng_35()\" vectorEffect=\"non-scaling-stroke\" /></g></svg><div class=\"pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center\"><div class=\"text-[21px] font-semibold leading-none tracking-[-0.03em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_36() }}</span></div><div class=\"mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]\">@if (__ng_37()) { <span class=\"h-1.5 w-1.5 rounded-full transition-colors duration-150\" [attr.style]=\"__ngst_38()\"></span> }<span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_39() }}</span></div><div class=\"font-mono-num mt-0.5 text-[10px] text-[var(--fg-subtle)]\">{{ __ng_40() }}</div></div></div><div class=\"surface-inset flex w-full flex-1 flex-col divide-y divide-[var(--hairline)] overflow-hidden\">@for (__r_42 of __nglist_41(); track $index; let __i_42 = $index) { <button type=\"button\" [attr.aria-pressed]=\"__ng_42(__r_42, __i_42)\" (mouseenter)=\"__ngev_43($event, __r_42, __i_42)\" (focus)=\"__ngev_44($event, __r_42, __i_42)\" (blur)=\"__ngev_45($event, __r_42, __i_42)\" (click)=\"__ngev_46($event, __r_42, __i_42)\" [attr.class]=\"__ng_47(__r_42, __i_42)\" [attr.style]=\"__ngst_48(__r_42, __i_42)\"><div class=\"flex items-center gap-2\"><span class=\"h-2 w-2 shrink-0 rounded-full transition-transform duration-150 group-hover:scale-110\" [attr.style]=\"__ngst_49(__r_42, __i_42)\"></span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_50(__r_42, __i_42); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"text-[12px] font-medium text-[var(--fg)]\">{{ __ng_51(__r_42, __i_42) }}</span>@if (__ng_52(__r_42, __i_42)) { <span class=\"rounded-full bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[9.5px] font-medium text-[var(--fg-subtle)]\">Pinned\n                    </span> }</div><div class=\"font-mono-num flex items-baseline gap-2.5\"><span class=\"text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_53(__r_42, __i_42) }}ms\n                  </span><span class=\"w-8 text-right text-[12px] font-medium text-[var(--fg)]\">{{ __ng_54(__r_42, __i_42) }}%\n                  </span></div></button> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.gap-5 { gap:20px }\n.relative { position:relative }\n.shrink-0 { flex-shrink:0 }\n.justify-center { justify-content:center }"],
})
export class DistributionDonutCardComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly hoveredId = signal<string | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly pinnedId = signal<string | null>(null);
  readonly setPinnedId = (__next: any) => { if (typeof __next === 'function') this.pinnedId.update(__next); else this.pinnedId.set(__next); };
  readonly replayNonce = signal(0);
  readonly setReplayNonce = (__next: any) => { if (typeof __next === 'function') this.replayNonce.update(__next); else this.replayNonce.set(__next); };
  readonly activeSlice = computed(() => (((this.activeId() ? SLICES.find((s) => s.id === this.activeId()) ?? null : null))));
  readonly segments = computed(() => ((() => {
    let cumulativePct = 0;
    return SLICES.map((slice, index) => {
      const startAngle = -90 + (cumulativePct / 100) * 360;
      const rad = (startAngle * Math.PI) / 180;
      cumulativePct += slice.pct;
      const arcLength = (slice.pct / 100) * CIRCUMFERENCE;
      const targetOffset = CIRCUMFERENCE - arcLength;
      const innerR = INNER_KNOCKOUT_R - 1;
      const outerR = RADIUS + STROKE_ACTIVE / 2 + 2;

      return {
        ...slice,
        index,
        startAngle,
        targetOffset,
        sepX1: CENTER + innerR * Math.cos(rad),
        sepY1: CENTER + innerR * Math.sin(rad),
        sepX2: CENTER + outerR * Math.cos(rad),
        sepY2: CENTER + outerR * Math.sin(rad),
      };
    });
  })()));
  readonly activeId = computed(() => (this.hoveredId() ?? this.pinnedId()));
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
  __ngic_1() { return "h-3.5 w-3.5"; }
  __ngb_2() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_3($event: any) { return (() => {
            this.setPinnedId(null);
            this.setReplayNonce((n) => n + 1);
          })($event); }
  __ngic_4() { return "h-3 w-3"; }
  __ngev_5($event: any) { return (() => this.setHoveredId(null))($event); }
  __ng_6() { return (SVG_SIZE); }
  __ng_7() { return (SVG_SIZE); }
  __ng_8() { return (`0 0 ${SVG_SIZE} ${SVG_SIZE}`); }
  __ng_9() { return (CENTER); }
  __ng_10() { return (CENTER); }
  __ng_11() { return (RADIUS); }
  __ng_12() { return (STROKE_BASE); }
  __nglist_13() {
    return (this.segments() || []).map((seg: any, __idx: number) => {
              const isActive = this.activeId() === seg.id;
              const isDimmed = this.activeId() !== null && !isActive;
              const { delay } = laggedStagger(seg.index, this.segments().length, {
                lagRatio: 0.14,
                itemDuration: 0.4,
                maxTotalDelay: 0.2,
              });

              return { __br: 0, seg, isActive, isDimmed, delay, __idx };
            });
  }
  __ng_14(__r_14: any, __i_14: any) { return (CENTER); }
  __ng_15(__r_14: any, __i_14: any) { return (CENTER); }
  __ng_16(__r_14: any, __i_14: any) { return (RADIUS); }
  __ng_17(__r_14: any, __i_14: any) { return (__r_14.seg.color); }
  __ng_18(__r_14: any, __i_14: any) { return (CIRCUMFERENCE); }
  __ng_19(__r_14: any, __i_14: any) { return (`rotate(${__r_14.seg.startAngle} ${CENTER} ${CENTER})`); }
  __ngev_20($event: any, __r_14: any, __i_14: any) { return (() => this.setHoveredId(__r_14.seg.id))($event); }
  __ngev_21($event: any, __r_14: any, __i_14: any) { return (() => this.setPinnedId((prev) => (prev === __r_14.seg.id ? null : __r_14.seg.id)))($event); }
  __ngst_22(__r_14: any, __i_14: any) { return __agStyle(null, {
                    strokeDashoffset: __r_14.seg.targetOffset,
                    strokeWidth: __r_14.isActive ? STROKE_ACTIVE : STROKE_BASE,
                    opacity: __r_14.isDimmed ? 0.36 : 1,
                  }); }
  __ng_23() { return (this.segments()); }
  __ng_24(seg: any, __i_23: any) { return (seg.sepX1); }
  __ng_25(seg: any, __i_23: any) { return (seg.sepY1); }
  __ng_26(seg: any, __i_23: any) { return (seg.sepX2); }
  __ng_27(seg: any, __i_23: any) { return (seg.sepY2); }
  __ng_28(seg: any, __i_23: any) { return (2.75); }
  __ng_29() { return (CENTER); }
  __ng_30() { return (CENTER); }
  __ng_31() { return (INNER_KNOCKOUT_R); }
  __ng_32() { return (CENTER); }
  __ng_33() { return (CENTER); }
  __ng_34() { return (INNER_KNOCKOUT_R - 5.5); }
  __ng_35() { return (0.75); }
  __ngnum_36() { const v = this.activeSlice() ? this.activeSlice().pct : TOTAL_CALLS; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${this.activeSlice() ? '%' : ''}`; }
  __ng_37() { return (this.activeSlice()); }
  __ngst_38() { return __agStyle({ backgroundColor: this.activeSlice().color }, null); }
  __ngbs_39() { return this.activeSlice() ? this.activeSlice().label : 'Total calls'; }
  __ng_40() { return (this.activeSlice()
                ? `${this.activeSlice().calls.toLocaleString('en-US')} runs`
                : 'Last 24h'); }
  __nglist_41() {
    return (SLICES || []).map((slice: any, __idx: number) => {
            const isActive = this.activeId() === slice.id;
            const isDimmed = this.activeId() !== null && !isActive;
            const isPinned = this.pinnedId() === slice.id;

            return { __br: 0, slice, isActive, isDimmed, isPinned, __idx };
          });
  }
  __ng_42(__r_42: any, __i_42: any) { return (__r_42.isPinned); }
  __ngev_43($event: any, __r_42: any, __i_42: any) { return (() => this.setHoveredId(__r_42.slice.id))($event); }
  __ngev_44($event: any, __r_42: any, __i_42: any) { return (() => this.setHoveredId(__r_42.slice.id))($event); }
  __ngev_45($event: any, __r_42: any, __i_42: any) { return (() => this.setHoveredId(null))($event); }
  __ngev_46($event: any, __r_42: any, __i_42: any) { return (() => this.setPinnedId((prev) => (prev === __r_42.slice.id ? null : __r_42.slice.id)))($event); }
  __ng_47(__r_42: any, __i_42: any) { return (cn(
                  'group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  __r_42.isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-hover)]/70'
                )); }
  __ngst_48(__r_42: any, __i_42: any) { return __agStyle(null, { opacity: __r_42.isDimmed ? 0.42 : 1 }); }
  __ngst_49(__r_42: any, __i_42: any) { return __agStyle({ backgroundColor: __r_42.slice.color }, null); }
  __ngtb_50(__r_42: any, __i_42: any) { return ([__r_42.slice.tool]) || []; }
  __ng_51(__r_42: any, __i_42: any) { return (__r_42.slice.label); }
  __ng_52(__r_42: any, __i_42: any) { return (__r_42.isPinned); }
  __ng_53(__r_42: any, __i_42: any) { return (__r_42.slice.avgMs); }
  __ng_54(__r_42: any, __i_42: any) { return (__r_42.slice.pct); }
}
