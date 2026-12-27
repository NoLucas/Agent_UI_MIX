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
  "ChevronLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Layers = "Layers";
const ChevronLeft = "ChevronLeft";
const ChevronRight = "ChevronRight";
const Clock = "Clock";
const ArrowUpRight = "ArrowUpRight";
interface DigestCard {
  id: string;
  workflow: string;
  agent: string;
  status: AgentNodeStatus;
  summary: string;
  metric: string;
  cost: string;
  time: string;
  tools: ToolKind[];
}
interface GlidePhase {
  id: string;
  dir: 'next' | 'prev';
}
const DIGEST_CARDS: DigestCard[] = [
  {
    id: 'digest-pricing',
    workflow: 'Pricing Launch',
    agent: 'Copywriter · Opus 4.6',
    status: 'done',
    summary:
      'Staged annual Pro tier hero copy across 4 landing modules and cleared tone and contrast assertions.',
    metric: '4 diffs',
    cost: '$0.42',
    time: '2m ago',
    tools: ['doc', 'github'],
  },
  {
    id: 'digest-migration',
    workflow: 'Schema Migration',
    agent: 'Architect · Sonnet 4.5',
    status: 'needs-you',
    summary:
      'Verified rollback snapshot #18 in us-east-1 replica; awaiting approval to acquire brief table lock.',
    metric: '18 tables',
    cost: '$1.18',
    time: '6m ago',
    tools: ['database', 'shield'],
  },
  {
    id: 'digest-checkout',
    workflow: 'Checkout Regression',
    agent: 'Verifier · Haiku 4.5',
    status: 'done',
    summary:
      'Completed 42/42 Playwright checkout & Stripe webhook assertions across Chromium and WebKit.',
    metric: '42/42 pass',
    cost: '$0.31',
    time: '11m ago',
    tools: ['terminal', 'browser', 'stripe'],
  },
  {
    id: 'digest-telemetry',
    workflow: 'Edge Latency Audit',
    agent: 'Analyst · Opus 4.6',
    status: 'running',
    summary:
      'Comparing 24h p95 edge worker cold starts against v4.11 baseline across 14 regional POPs.',
    metric: 'p95 142ms',
    cost: '$0.64',
    time: 'Live',
    tools: ['chart', 'search'],
  },
];
const CARD_HEIGHT = 156;
const DEPTH_Y_STEP = 12;
const DEPTH_SCALE_STEP = 0.044;

@Component({
  selector: 'ag-stacked-card-carousel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Layers\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Agent Digest Deck\n            </span><span class=\"font-mono-num inline-flex h-[18px] items-center rounded-full bg-[var(--surface-muted)] px-2 text-[10.5px] font-medium text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span><span class=\"mx-0.5 text-[var(--fg-subtle)]\">/</span><span>{{ __ng_3() }}</span></span></div><div class=\"flex items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_4()\" (click)=\"__ngev_5($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"ChevronLeft\")\"></span></button><button type=\"button\" [attr.class]=\"__ngb_7()\" (click)=\"__ngev_8($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"ChevronRight\")\"></span></button></div></div><div class=\"surface-inset flex flex-col items-center justify-center rounded-[10px] px-4 pb-4 pt-8 shadow-[var(--shadow-hairline)]\"><div class=\"relative w-full max-w-[388px]\" [attr.style]=\"__ngst_10()\">@for (__r_12 of __nglist_11(); track $index; let __i_12 = $index) { <article (click)=\"__ngev_12($event, __r_12, __i_12)\" role=\"button\" [attr.tabIndex]=\"__ng_13(__r_12, __i_12)\" [attr.aria-label]=\"__ng_14(__r_12, __i_12)\" (keydown)=\"__ngev_15($event, __r_12, __i_12)\" [attr.class]=\"__ng_16(__r_12, __i_12)\" [attr.style]=\"__ngst_17(__r_12, __i_12)\"><div [attr.aria-hidden]=\"__ng_18(__r_12, __i_12)\" [attr.class]=\"__ng_19(__r_12, __i_12)\"><div class=\"flex items-start justify-between gap-2.5\"><div class=\"min-w-0\"><div class=\"flex items-center gap-1.5\"><h3 class=\"truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">{{ __ng_20(__r_12, __i_12) }}</h3>@if (__ng_21(__r_12, __i_12)) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_22(__r_12, __i_12))\" [innerHTML]=\"__lucideSvg(\"ArrowUpRight\")\"></span> }</div><p class=\"mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_23(__r_12, __i_12) }}</p></div><span [attr.class]=\"__ngsp_24(__r_12, __i_12)\">{{ __ngspl_24(__r_12, __i_12) }}</span></div><p class=\"line-clamp-2 text-[12px] leading-[1.45] text-[var(--fg-muted)]\">{{ __ng_26(__r_12, __i_12) }}</p><div class=\"flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2\"><div class=\"flex items-center gap-2\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_27(__r_12, __i_12); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"font-mono-num text-[11px] font-medium text-[var(--fg-muted)]\">{{ __ng_28(__r_12, __i_12) }}</span></div><div class=\"font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span>{{ __ng_29(__r_12, __i_12) }}</span><span class=\"inline-flex items-center gap-1\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_30(__r_12, __i_12))\" [innerHTML]=\"__lucideSvg(\"Clock\")\"></span>{{ __ng_31(__r_12, __i_12) }}</span><button type=\"button\" class=\"inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)]\" (click)=\"__ngcp_32($event, __r_12, __i_12)\">{{ __ngcpl_33(__r_12, __i_12) }}</button></div></div></div></article> }</div><div class=\"mt-4 flex flex-col items-center gap-2\"><div class=\"flex items-center gap-1.5\" role=\"tablist\" aria-label=\"Digest card selector\">@for (__r_35 of __nglist_34(); track $index; let idx = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_35(__r_35, idx)\" [attr.aria-label]=\"__ng_36(__r_35, idx)\" (click)=\"__ngev_37($event, __r_35, idx)\" class=\"relative flex h-4 cursor-pointer items-center justify-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><span [attr.class]=\"__ng_38(__r_35, idx)\" [attr.style]=\"__ngst_39(__r_35, idx)\"></span><span class=\"sr-only\">Card {{ __ng_40(__r_35, idx) }}</span></button> }</div><p class=\"text-[11px] text-[var(--fg-subtle)]\">Click the front card or use arrows to glide cleanly to the back\n            </p></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.opacity-0 { opacity:0 }"],
})
export class StackedCardCarouselComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly orderRef: { current: any } = { current: this.order() };
  readonly timerRef: { current: any } = { current: null };
  readonly pendingCommitRef: { current: any } = { current: null };
  readonly order = signal<string[]>(() => DIGEST_CARDS.map((c) => c.id));
  readonly setOrder = (__next: any) => { if (typeof __next === 'function') this.order.update(__next); else this.order.set(__next); };
  readonly glide = signal<GlidePhase | null>(null);
  readonly setGlide = (__next: any) => { if (typeof __next === 'function') this.glide.update(__next); else this.glide.set(__next); };
  readonly flushPending = () => {
    if (this.timerRef.current !== null) {
      window.clearTimeout(this.timerRef.current);
      this.timerRef.current = null;
    }
    if (this.pendingCommitRef.current) {
      const fn = this.pendingCommitRef.current;
      this.pendingCommitRef.current = null;
      fn();
    }
  };
  readonly cycleNext = () => {
    this.flushPending();
    const current = this.orderRef.current;
    if (current.length <= 1) return;

    const frontId = current[0];
    this.setGlide({ id: frontId, dir: 'next' });

    const commit = () => {
      const nextOrder = [...this.orderRef.current.slice(1), this.orderRef.current[0]];
      this.orderRef.current = nextOrder;
      this.setOrder(nextOrder);
      this.setGlide(null);
    };

    this.pendingCommitRef.current = commit;
    this.timerRef.current = window.setTimeout(() => {
      this.pendingCommitRef.current = null;
      this.timerRef.current = null;
      commit();
    }, 155);
  };
  readonly cyclePrev = () => {
    this.flushPending();
    const current = this.orderRef.current;
    if (current.length <= 1) return;

    const backId = current[current.length - 1];
    this.setGlide({ id: backId, dir: 'prev' });

    const commit = () => {
      const cur = this.orderRef.current;
      const nextOrder = [cur[cur.length - 1], ...cur.slice(0, cur.length - 1)];
      this.orderRef.current = nextOrder;
      this.setOrder(nextOrder);
      this.setGlide(null);
    };

    this.pendingCommitRef.current = commit;
    this.timerRef.current = window.setTimeout(() => {
      this.pendingCommitRef.current = null;
      this.timerRef.current = null;
      commit();
    }, 145);
  };
  readonly jumpToCard = (targetId: string) => {
    this.flushPending();
    const cur = this.orderRef.current;
    const idx = cur.indexOf(targetId);
    if (idx <= 0) {
      this.setGlide(null);
      return;
    }
    const nextOrder = [...cur.slice(idx), ...cur.slice(0, idx)];
    this.orderRef.current = nextOrder;
    this.setOrder(nextOrder);
    this.setGlide(null);
  };
  readonly frontId = computed(() => (this.order()[0]));
  readonly activeLogicalIndex = computed(() => (DIGEST_CARDS.findIndex((c) => c.id === this.frontId())));
  constructor() {
    effect(() => { this.orderRef.current = this.order(); });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.timerRef.current !== null) {
        window.clearTimeout(this.timerRef.current);
      }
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
  __ngnum_2() { const v = this.activeLogicalIndex() + 1; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return (DIGEST_CARDS.length); }
  __ngb_4() { return this.__btnCls("secondary", "icon", ""); }
  __ngev_5($event: any) { return (this.cyclePrev)($event); }
  __ngic_6() { return "h-3.5 w-3.5"; }
  __ngb_7() { return this.__btnCls("secondary", "icon", ""); }
  __ngev_8($event: any) { return (this.cycleNext)($event); }
  __ngic_9() { return "h-3.5 w-3.5"; }
  __ngst_10() { return __agStyle({ height: CARD_HEIGHT + (DIGEST_CARDS.length - 1) * DEPTH_Y_STEP + 6 }, null); }
  __nglist_11() {
    return (DIGEST_CARDS || []).map((card: any, __idx: number) => {
              const depth = this.order().indexOf(card.id);
              const isFront = depth === 0;
              const isGlidingNext = this.glide()?.id === card.id && this.glide().dir === 'next';
              const isGlidingPrev = this.glide()?.id === card.id && this.glide().dir === 'prev';
              const showContent = isFront || isGlidingNext || isGlidingPrev;

              const targetY = isGlidingNext
                ? -36
                : isGlidingPrev
                  ? -28
                  : depth * DEPTH_Y_STEP;

              const targetX = isGlidingNext ? 16 : isGlidingPrev ? -16 : 0;

              const targetScale = isGlidingNext
                ? 1.015
                : isGlidingPrev
                  ? 0.94
                  : 1 - depth * DEPTH_SCALE_STEP;

              const targetRotate = isGlidingNext ? 0.65 : isGlidingPrev ? -0.65 : 0;

              const targetOpacity = isGlidingNext
                ? 0.94
                : isGlidingPrev
                  ? 0.92
                  : depth === 0
                    ? 1
                    : Math.max(0.54, 1 - depth * 0.14);

              const zIndex = isGlidingNext || isGlidingPrev ? 30 : DIGEST_CARDS.length - depth;

              return { __br: 0, card, depth, isFront, isGlidingNext, isGlidingPrev, showContent, targetY, targetX, targetScale, targetRotate, targetOpacity, zIndex, __idx };
            });
  }
  __ngev_12($event: any, __r_12: any, __i_12: any) { return (() => {
                    if (__r_12.isFront) {
                      this.cycleNext();
                    } else {
                      this.jumpToCard(__r_12.card.id);
                    }
                  })($event); }
  __ng_13(__r_12: any, __i_12: any) { return (__r_12.isFront ? 0 : -1); }
  __ng_14(__r_12: any, __i_12: any) { return (`${__r_12.card.workflow} digest — click to cycle deck`); }
  __ngev_15($event: any, __r_12: any, __i_12: any) { return ((e) => {
                    if (__r_12.isFront && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      this.cycleNext();
                    }
                  })($event); }
  __ng_16(__r_12: any, __i_12: any) { return (cn(
                    'surface-card absolute inset-x-0 top-0 cursor-pointer p-4 select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_12.isFront && 'hover:shadow-[var(--shadow-card-hover)]'
                  )); }
  __ngst_17(__r_12: any, __i_12: any) { return __agStyle({
                    zIndex: __r_12.zIndex,
                    height: CARD_HEIGHT,
                    transformOrigin: 'top center',
                  }, {
                    y: __r_12.targetY,
                    x: __r_12.targetX,
                    scale: __r_12.targetScale,
                    rotate: __r_12.targetRotate,
                    opacity: __r_12.targetOpacity,
                  }); }
  __ng_18(__r_12: any, __i_12: any) { return (!__r_12.showContent); }
  __ng_19(__r_12: any, __i_12: any) { return (cn(
                      'flex h-full flex-col justify-between transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      __r_12.showContent ? 'opacity-100' : 'pointer-events-none opacity-0'
                    )); }
  __ng_20(__r_12: any, __i_12: any) { return (__r_12.card.workflow); }
  __ng_21(__r_12: any, __i_12: any) { return (__r_12.isFront); }
  __ngic_22(__r_12: any, __i_12: any) { return "h-3 w-3 shrink-0 text-[var(--fg-subtle)]"; }
  __ng_23(__r_12: any, __i_12: any) { return (__r_12.card.agent); }
  __ngsp_24(__r_12: any, __i_12: any) { return __statusPillMeta(__r_12.card.status).cls; }
  __ngspl_24(__r_12: any, __i_12: any) { return __statusPillMeta(__r_12.card.status).label; }
  __ng_26(__r_12: any, __i_12: any) { return (__r_12.card.summary); }
  __ngtb_27(__r_12: any, __i_12: any) { return (__r_12.card.tools) || []; }
  __ng_28(__r_12: any, __i_12: any) { return (__r_12.card.metric); }
  __ng_29(__r_12: any, __i_12: any) { return (__r_12.card.cost); }
  __ngic_30(__r_12: any, __i_12: any) { return "h-2.5 w-2.5"; }
  __ng_31(__r_12: any, __i_12: any) { return (__r_12.card.time); }
  __ngcp_32(e: any, __r_12: any, __i_12: any) { e?.stopPropagation?.(); this.__copyText(`${__r_12.card.workflow} (${__r_12.card.agent}): ${__r_12.card.summary}`); }
  __ngcpl_33(__r_12: any, __i_12: any) { return this.__copiedKey() === (`${__r_12.card.workflow} (${__r_12.card.agent}): ${__r_12.card.summary}`) ? 'Copied' : ("Copy"); }
  __nglist_34() {
    return (DIGEST_CARDS || []).map((card: any, idx: number) => {
                const isActive = card.id === this.frontId();
                return { __br: 0, card, idx, isActive };
              });
  }
  __ng_35(__r_35: any, idx: any) { return (__r_35.isActive); }
  __ng_36(__r_35: any, idx: any) { return (`Show ${__r_35.card.workflow}`); }
  __ngev_37($event: any, __r_35: any, idx: any) { return (() => this.jumpToCard(__r_35.card.id))($event); }
  __ng_38(__r_35: any, idx: any) { return (cn(
                        'block h-1.5 rounded-full transition-colors duration-150',
                        __r_35.isActive ? 'bg-[var(--fg)]' : 'bg-[var(--fg-subtle)] hover:opacity-80'
                      )); }
  __ngst_39(__r_35: any, idx: any) { return __agStyle(null, {
                        width: __r_35.isActive ? 20 : 6,
                        opacity: __r_35.isActive ? 1 : 0.45,
                      }); }
  __ng_40(__r_35: any, idx: any) { return (__r_35.idx + 1); }
}
