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
  "Archive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Archive = "Archive";
const RotateCcw = "RotateCcw";
const Undo2 = "Undo2";
const X = "X";
interface AgentRunItem {
  id: string;
  agent: string;
  title: string;
  status: AgentNodeStatus;
  durationSec: number;
  cost: number;
  finishedAgo: string;
  tools: ToolKind[];
}
interface PendingUndo {
  item: AgentRunItem;
  originalIndex: number;
  toastKey: number;
}
interface UndoToastBannerProps {
  agent: string;
  onUndo: () => void;
  onCommit: () => void;
}
const INITIAL_RUNS: AgentRunItem[] = [
  {
    id: 'run-412',
    agent: 'pr-diff-reviewer',
    title: 'PR #412 webhook idempotency audit',
    status: 'done',
    durationSec: 42,
    cost: 0.18,
    finishedAgo: '4m ago',
    tools: ['github', 'code'],
  },
  {
    id: 'run-409',
    agent: 'schema-migrator',
    title: 'Backfill org_usage composite index',
    status: 'done',
    durationSec: 78,
    cost: 0.34,
    finishedAgo: '19m ago',
    tools: ['database', 'terminal'],
  },
  {
    id: 'run-406',
    agent: 'pricing-watcher',
    title: 'Weekly competitor tier snapshot',
    status: 'stopped',
    durationSec: 28,
    cost: 0.09,
    finishedAgo: '41m ago',
    tools: ['browser', 'sheet'],
  },
  {
    id: 'run-402',
    agent: 'incident-triage',
    title: 'Redis p99 latency spike RCA draft',
    status: 'done',
    durationSec: 54,
    cost: 0.26,
    finishedAgo: '1h ago',
    tools: ['slack', 'chart'],
  },
];
const UNDO_DURATION_MS = 5000;

@Component({
  selector: 'ag-sub-undo-toast-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div (mouseenter)=\"__ngev_0($event)\" (mouseleave)=\"__ngev_1($event)\" role=\"status\" aria-live=\"polite\" class=\"relative mt-2.5 overflow-hidden rounded-[9px] bg-zinc-900 px-3 py-2 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-950\" [attr.style]=\"__ngst_2()\"><div class=\"flex items-center justify-between gap-2.5\"><div class=\"flex min-w-0 items-center gap-2\"><span class=\"truncate text-[11.5px] font-medium\">Archived <span class=\"font-mono-code opacity-80\">{{ __ng_3() }}</span></span><span class=\"font-mono-num shrink-0 text-[10.5px] opacity-65\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_4() }}</span></span></div><div class=\"flex shrink-0 items-center gap-1\"><button type=\"button\" (click)=\"__ngev_5($event)\" class=\"inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-white/14 px-2 text-[11px] font-medium text-white transition-colors hover:bg-white/22 active:scale-[0.985] outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:bg-zinc-950/12 dark:text-zinc-950 dark:hover:bg-zinc-950/20\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"Undo2\")\"></span>Undo\n          </button><button type=\"button\" (click)=\"__ngev_7($event)\" aria-label=\"Dismiss undo notice\" class=\"inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] opacity-65 transition-[opacity,background-color] hover:bg-white/10 hover:opacity-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 dark:hover:bg-zinc-950/10\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_8())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div><div class=\"absolute inset-x-0 bottom-0 h-[2px] bg-white/12 dark:bg-zinc-950/12\"><div class=\"h-full w-full bg-sky-400 dark:bg-sky-600\" [attr.style]=\"__ngst_9()\"></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class UndoToastBannerSubComponent {
  @Input() inputClass = '';
  @Input() agent: any = undefined;
  @Input() onUndo: any = undefined;
  @Input() onCommit: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly barRef: { current: any } = { current: null };
  readonly remainingRef: { current: any } = { current: UNDO_DURATION_MS };
  readonly pausedRef: { current: any } = { current: false };
  readonly onCommitRef: { current: any } = { current: this.onCommit };
  readonly lastFrameRef: { current: any } = { current: null };
  readonly secondsLeft = signal(() => Math.ceil(UNDO_DURATION_MS / 1000));
  readonly setSecondsLeft = (__next: any) => { if (typeof __next === 'function') this.secondsLeft.update(__next); else this.secondsLeft.set(__next); };
  readonly paused = signal(false);
  readonly setPaused = (__next: any) => { if (typeof __next === 'function') this.paused.update(__next); else this.paused.set(__next); };
  constructor() {
    effect((onCleanup) => {
      void ([this.paused()]); const __cleanup = (() => {
    this.pausedRef.current = this.paused();
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.onCommit]); const __cleanup = (() => {
    this.onCommitRef.current = this.onCommit;
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    this.remainingRef.current = UNDO_DURATION_MS;
    this.lastFrameRef.current = null;
    let frameId: number | null = null;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      if (this.lastFrameRef.current === null) {
        this.lastFrameRef.current = now;
      }
      const delta = now - this.lastFrameRef.current;
      this.lastFrameRef.current = now;

      if (!this.pausedRef.current) {
        this.remainingRef.current = Math.max(0, this.remainingRef.current - delta);
      }

      const ratio = this.remainingRef.current / UNDO_DURATION_MS;
      if (this.barRef.current) {
        this.barRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nextSec = Math.max(1, Math.ceil(this.remainingRef.current / 1000));
      this.setSecondsLeft((prev) => (prev === nextSec ? prev : nextSec));

      if (this.remainingRef.current <= 0) {
        this.onCommitRef.current();
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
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
  __ngev_0($event: any) { return (() => this.setPaused(true))($event); }
  __ngev_1($event: any) { return (() => this.setPaused(false))($event); }
  __ngst_2() { return __agStyle({ boxShadow: 'var(--shadow-floating)' }, {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.2, ease: EASE_OUT_FAST },
      }); }
  __ng_3() { return (this.agent); }
  __ngbs_4() { return this.paused() ? 'paused' : `${this.secondsLeft()}s`; }
  __ngev_5($event: any) { return (this.onUndo)($event); }
  __ngic_6() { return "h-3 w-3"; }
  __ngev_7($event: any) { return (this.onCommit)($event); }
  __ngic_8() { return "h-3 w-3"; }
  __ngst_9() { return __agStyle({ transformOrigin: 'left center', transform: 'scaleX(1)' }, null); }
}

@Component({
  selector: 'ag-undoable-action-toast-bar',
  standalone: true,
  imports: [UndoToastBannerSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Archive\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Recent Agent Runs\n            </span><span class=\"font-mono-num inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]\"><span class=\"font-mono-num\">{{ __ngnum_2() }}</span></span></div>@if (__ng_3()) { <div [attr.style]=\"__ngst_4()\"><button type=\"button\" [attr.class]=\"__ngb_5()\" (click)=\"__ngev_6($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_7())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore all\n                </button></div> }</div><div class=\"surface-inset relative overflow-hidden\"><div class=\"flex min-h-[216px] flex-col divide-y divide-[var(--hairline)]\">@if (__ng_8()) { @for (run of (__ng_9() || []); track $index; let __i_9 = $index) { <div class=\"group flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]\" [attr.style]=\"__ngst_10(run, __i_9)\"><div class=\"min-w-0 flex-1\"><div class=\"flex items-center gap-2\"><span class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_11(run, __i_9) }}</span><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_12(run, __i_9); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span></div><div class=\"mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-code text-[10.5px] text-[var(--fg-muted)]\">{{ __ng_13(run, __i_9) }}</span><span aria-hidden=\"true\">·</span><span class=\"font-mono-num\">{{ __ng_14(run, __i_9) }}</span><span aria-hidden=\"true\">·</span><span class=\"font-mono-num\">{{ __ng_15(run, __i_9) }}</span><span aria-hidden=\"true\">·</span><span>{{ __ng_16(run, __i_9) }}</span></div></div><div class=\"flex shrink-0 items-center gap-1.5\"><span [attr.class]=\"__ngsp_17(run, __i_9)\">{{ __ngspl_17(run, __i_9) }}</span><span><button type=\"button\" [attr.class]=\"__ngb_19(run, __i_9)\" (click)=\"__ngev_20($event, run, __i_9)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_21(run, __i_9))\" [innerHTML]=\"__lucideSvg(\"Archive\")\"></span></button></span></div></div> } } @else { <div class=\"flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center\" [attr.style]=\"__ngst_22()\"><div class=\"flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[var(--fg-subtle)] ring-[0.5px] ring-[var(--hairline)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23())\" [innerHTML]=\"__lucideSvg(\"Archive\")\"></span></div><div><p class=\"text-[12px] font-medium text-[var(--fg)]\">Inbox cleared</p><p class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">All recent runs have been archived.\n                    </p></div><button type=\"button\" [attr.class]=\"__ngb_24()\" (click)=\"__ngev_25($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_26())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore runs\n                  </button></div> }</div></div>@if (__ng_27()) { <ag-sub-undo-toast-banner [agent]=\"__ng_28()\" [onUndo]=\"__ng_29()\" [onCommit]=\"__ng_30()\"></ag-sub-undo-toast-banner> }<div class=\"mt-2.5 flex items-center justify-between text-[11px] text-[var(--fg-subtle)]\"><span>Archive any row to trigger the 5s contextual undo bar</span><span class=\"font-mono-num\">{{ __ng_31() }}archived</span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class UndoableActionToastBarComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly toastCounterRef: { current: any } = { current: 0 };
  readonly pendingRef: { current: any } = { current: null };
  readonly runs = signal<AgentRunItem[]>(INITIAL_RUNS);
  readonly setRuns = (__next: any) => { if (typeof __next === 'function') this.runs.update(__next); else this.runs.set(__next); };
  readonly pending = signal<PendingUndo | null>(null);
  readonly setPending = (__next: any) => { if (typeof __next === 'function') this.pending.update(__next); else this.pending.set(__next); };
  readonly committedCount = signal(0);
  readonly setCommittedCount = (__next: any) => { if (typeof __next === 'function') this.committedCount.update(__next); else this.committedCount.set(__next); };
  readonly commitPending = (toastKey: number) => {
    const current = this.pendingRef.current;
    if (!current || current.toastKey !== toastKey) return;
    this.pendingRef.current = null;
    this.setPending(null);
    this.setCommittedCount((c) => c + 1);
  };
  readonly handleUndo = () => {
    const current = this.pendingRef.current;
    if (!current) return;
    const { item, originalIndex } = current;
    this.pendingRef.current = null;
    this.setPending(null);
    this.setRuns((prev) => {
      if (prev.some((r) => r.id === item.id)) return prev;
      const next = [...prev];
      const insertAt = Math.min(originalIndex, next.length);
      next.splice(insertAt, 0, item);
      return next;
    });
  };
  readonly handleArchive = (runId: string) => {
    const idx = this.runs().findIndex((r) => r.id === runId);
    if (idx === -1) return;
    const target = this.runs()[idx];

    if (this.pendingRef.current) {
      this.setCommittedCount((c) => c + 1);
    }

    this.toastCounterRef.current += 1;
    const nextPending: PendingUndo = {
      item: target,
      originalIndex: idx,
      toastKey: this.toastCounterRef.current,
    };
    this.pendingRef.current = nextPending;
    this.setRuns((prev) => prev.filter((r) => r.id !== runId));
    this.setPending(nextPending);
  };
  readonly handleRestoreAll = () => {
    this.pendingRef.current = null;
    this.setPending(null);
    this.setCommittedCount(0);
    this.setRuns(INITIAL_RUNS);
  };
  readonly archivedTotal = computed(() => (INITIAL_RUNS.length - this.runs().length));
  constructor() {
    effect((onCleanup) => {
      void ([this.pending()]); const __cleanup = (() => {
    this.pendingRef.current = this.pending();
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
  __ngnum_2() { const v = this.runs().length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_3() { return ((this.archivedTotal() > 0 || this.committedCount() > 0)); }
  __ngst_4() { return __agStyle(null, { opacity: 1, scale: 1, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ngb_5() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_6($event: any) { return (this.handleRestoreAll)($event); }
  __ngic_7() { return "h-3 w-3"; }
  __ng_8() { return (this.runs().length > 0); }
  __ng_9() { return (this.runs()); }
  __ngst_10(run: any, __i_9: any) { return __agStyle(null, {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.2, ease: EASE_OUT_FAST },
                    }); }
  __ng_11(run: any, __i_9: any) { return (run.title); }
  __ngtb_12(run: any, __i_9: any) { return (run.tools) || []; }
  __ng_13(run: any, __i_9: any) { return (run.agent); }
  __ng_14(run: any, __i_9: any) { return (formatDuration(run.durationSec)); }
  __ng_15(run: any, __i_9: any) { return (defaultFormatCost(run.cost)); }
  __ng_16(run: any, __i_9: any) { return (run.finishedAgo); }
  __ngsp_17(run: any, __i_9: any) { return __statusPillMeta(run.status).cls; }
  __ngspl_17(run: any, __i_9: any) { return __statusPillMeta(run.status).label; }
  __ngb_19(run: any, __i_9: any) { return this.__btnCls("ghost", "icon", "h-7 w-7 text-[var(--fg-subtle)] opacity-75 transition-opacity group-hover:opacity-100 hover:text-[var(--fg)]"); }
  __ngev_20($event: any, run: any, __i_9: any) { return (() => this.handleArchive(run.id))($event); }
  __ngic_21(run: any, __i_9: any) { return "h-3.5 w-3.5"; }
  __ngst_22() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }); }
  __ngic_23() { return "h-4 w-4"; }
  __ngb_24() { return this.__btnCls("secondary", "xs", "mt-1"); }
  __ngev_25($event: any) { return (this.handleRestoreAll)($event); }
  __ngic_26() { return "h-3 w-3"; }
  __ng_27() { return (this.pending()); }
  __ng_28() { return (this.pending().item.agent); }
  __ng_29() { return (this.handleUndo); }
  __ng_30() { return (() => this.commitPending(this.pending().toastKey)); }
  __ng_31() { return (this.committedCount()); }
}
