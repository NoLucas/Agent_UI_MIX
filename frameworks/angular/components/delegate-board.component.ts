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
type DragStartEvent = any; type DragOverEvent = any; type DragEndEvent = any;
const PointerSensor = 'PointerSensor'; const KeyboardSensor = 'KeyboardSensor';
function closestCorners() { return []; }
function useSensor(s: any, opts?: any) { return { s, opts }; }
function useSensors(...list: any[]) { return list; }
function useDraggable(cfg: any) { return { attributes: { 'data-draggable-id': cfg?.id }, listeners: {}, setNodeRef: (_el: any) => {}, transform: null, isDragging: false }; }
function useDroppable(cfg: any) { return { isOver: false, setNodeRef: (_el: any) => {}, active: null, over: null, node: { current: null }, rect: { current: null }, data: cfg }; }
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "LayoutGrid": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GripVertical": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const LayoutGrid = "LayoutGrid";
const GripVertical = "GripVertical";
const CheckCircle2 = "CheckCircle2";
const Plus = "Plus";
const X = "X";
const ArrowRight = "ArrowRight";
const UNASSIGNED_ZONE_ID = '__unassigned__';
function formatFinishClock(baseNowMs: number, addMinutes: number): string {
  const d = new Date(baseNowMs + addMinutes * 60_000);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}
function getAgentBusyMinutes(agent: DelegateAgent): number {
  const active = agent.activeTask ? (agent.activeRemainingMin ?? agent.activeTask.estimatedMin) : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedMin, 0);
  return active + queued;
}
function getAgentQueueCost(agent: DelegateAgent): number {
  const active = agent.activeTask ? agent.activeTask.estimatedCost : 0;
  const queued = agent.queuedTasks.reduce((sum, t) => sum + t.estimatedCost, 0);
  return active + queued;
}
function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

@Component({
  selector: 'ag-sub-task-card-view',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\" [attr.style]=\"__ngst_1()\"><div class=\"flex items-start gap-1.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"GripVertical\")\"></span><div class=\"min-w-0 flex-1\"><div class=\"text-[12.5px] font-medium leading-snug text-[var(--fg)]\">{{ __ng_3() }}</div><div class=\"mt-1.5 flex items-center justify-between gap-2\"><div class=\"font-mono-num flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)]\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_4(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span>~{{ __ng_5() }}m</span><span>·</span><span>{{ __ng_6() }}</span></div>@if (__ng_7()) { <button type=\"button\" (click)=\"__ngev_8($event)\" class=\"inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 opacity-0 transition-opacity hover:bg-sky-500/10 group-hover:opacity-100 focus:opacity-100 dark:text-sky-400\">Assign\n              <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"ArrowRight\")\"></span></button> }</div></div></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_10()\"><div class=\"ag-fold-inner\">@if (__ng_11()) { <div class=\"mt-2 flex flex-wrap gap-1 border-t border-[var(--hairline)] pt-2\">@for (a of (__ng_12() || []); track $index; let __i_12 = $index) { <button type=\"button\" (click)=\"__ngev_13($event, a, __i_12)\" class=\"cursor-pointer rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300\">{{ __ng_14(a, __i_12) }}</button> }</div> }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class TaskCardViewSubComponent {
  @Input() inputClass = '';
  @Input() task: any = undefined;
  @Input() formatCost: any = undefined;
  @Input() isOverlay: any = undefined;
  @Input() isDragging: any = undefined;
  @Input() agents: any = undefined;
  @Input() quickOpen: any = undefined;
  @Input() onToggleQuick: any = undefined;
  @Input() onQuickAssign: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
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
  __ng_0() { return (cn(
      'group relative rounded-[9px] bg-[var(--surface)] px-3 py-2.5 transition-shadow duration-150 select-none',
      this.isOverlay
        ? 'scale-[1.015] cursor-grabbing'
        : this.isDragging
          ? 'opacity-30'
          : 'cursor-grab shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] active:cursor-grabbing'
    )); }
  __ngst_1() { return __agStyle(this.isOverlay ? { boxShadow: 'var(--shadow-drag)' } : undefined, null); }
  __ngic_2() { return "mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] opacity-40 transition-opacity group-hover:opacity-80"; }
  __ng_3() { return (this.task.title); }
  __ngtb_4() { return (this.task.tools) || []; }
  __ng_5() { return (this.task.estimatedMin); }
  __ng_6() { return (this.formatCost(this.task.estimatedCost)); }
  __ng_7() { return (!this.isOverlay && this.onToggleQuick); }
  __ngev_8($event: any) { return ((e) => {
                e.stopPropagation();
                this.onToggleQuick();
              })($event); }
  __ngic_9() { return "h-2.5 w-2.5"; }
  __ngfp_10() { return (Boolean(!this.isOverlay && this.quickOpen && this.agents && this.onQuickAssign)) ? 'true' : 'false'; }
  __ng_11() { return (this.agents && this.onQuickAssign); }
  __ng_12() { return (this.agents); }
  __ngev_13($event: any, a: any, __i_12: any) { return ((e) => {
                e.stopPropagation();
                this.onQuickAssign(a.id);
              })($event); }
  __ng_14(a: any, __i_12: any) { return (a.name); }
}

@Component({
  selector: 'ag-sub-draggable-task-item',
  standalone: true,
  imports: [TaskCardViewSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.style]=\"__ngst_0()\"><ag-sub-task-card-view [task]=\"__ng_1()\" [formatCost]=\"__ng_2()\" [isDragging]=\"__ng_3()\" [agents]=\"__ng_4()\" [quickOpen]=\"__ng_5()\" [onToggleQuick]=\"__ng_6()\" [onQuickAssign]=\"__ng_7()\"></ag-sub-task-card-view></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class DraggableTaskItemSubComponent {
  @Input() inputClass = '';
  @Input() task: any = undefined;
  @Input() formatCost: any = undefined;
  @Input() agents: any = undefined;
  @Input() quickOpen: any = undefined;
  @Input() onToggleQuick: any = undefined;
  @Input() onQuickAssign: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly __der_20 = computed(() => (useDraggable({
    id: this.task.id,
    data: { task: this.task, sourceAgentId: null as string | null },
  })));
  readonly attributes = computed(() => (this.__der_20() as any).attributes);
  readonly listeners = computed(() => (this.__der_20() as any).listeners);
  readonly setNodeRef = computed(() => (this.__der_20() as any).setNodeRef);
  readonly isDragging = computed(() => (this.__der_20() as any).isDragging);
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
  __ngst_0() { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_1() { return (this.task); }
  __ng_2() { return (this.formatCost); }
  __ng_3() { return (this.isDragging()); }
  __ng_4() { return (this.agents); }
  __ng_5() { return (this.quickOpen); }
  __ng_6() { return (this.onToggleQuick); }
  __ng_7() { return (this.onQuickAssign); }
}

@Component({
  selector: 'ag-sub-draggable-queued-pill',
  standalone: true,
  imports: [TaskCardViewSubComponent, DraggableTaskItemSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<span class=\"inline-flex cursor-grab items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors hover:text-[var(--fg)] active:cursor-grabbing\" [attr.style]=\"__ngst_0()\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_1(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span>{{ __ng_2() }}</span>@if (__ng_3()) { <button type=\"button\" (click)=\"__ngev_4($event)\" class=\"relative ml-0.5 cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\" [attr.aria-label]=\"__ng_5()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button> }</span>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class DraggableQueuedPillSubComponent {
  @Input() inputClass = '';
  @Input() task: any = undefined;
  @Input() agentId: any = undefined;
  @Input() onUnassign: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly __der_17 = computed(() => (useDraggable({
    id: this.task.id,
    data: { task: this.task, sourceAgentId: this.agentId },
  })));
  readonly attributes = computed(() => (this.__der_17() as any).attributes);
  readonly listeners = computed(() => (this.__der_17() as any).listeners);
  readonly setNodeRef = computed(() => (this.__der_17() as any).setNodeRef);
  readonly isDragging = computed(() => (this.__der_17() as any).isDragging);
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
  __ngst_0() { return __agStyle(null, { opacity: this.isDragging() ? 0.3 : 1, scale: 1 }); }
  __ngtb_1() { return (this.task.tools?.slice(0, 1)) || []; }
  __ng_2() { return (this.task.title); }
  __ng_3() { return (this.onUnassign); }
  __ngev_4($event: any) { return ((e) => {
            e.stopPropagation();
            this.onUnassign();
          })($event); }
  __ng_5() { return (`Return ${this.task.title} to unassigned`); }
  __ngic_6() { return "h-2.5 w-2.5"; }
}

@Component({
  selector: 'ag-sub-droppable-agent-card',
  standalone: true,
  imports: [TaskCardViewSubComponent, DraggableTaskItemSubComponent, DraggableQueuedPillSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2.5\"><span class=\"flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] text-[10px] font-semibold tracking-tight text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\">{{ __ng_1() }}</span><div><div class=\"text-[12.5px] font-medium leading-tight text-[var(--fg)]\">{{ __ng_2() }}</div><div class=\"text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_3() }}</div></div></div>@if (__ng_4()) { <span class=\"font-mono-num inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300\">+{{ __ng_5() }}· until{{ __ng_6() }}{{ __ng_7() }}</span> } @else { @if (__ng_8()) { <span class=\"rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\">Free\n          </span> } @else { <span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\">Busy until {{ __ng_9() }}</span> } }</div>@if (__ng_10()) { <div class=\"mt-2 flex flex-wrap items-center gap-1.5\">@if (__ng_11()) { <span class=\"inline-flex items-center gap-1.5 rounded-[6px] bg-sky-500/[0.08] px-2 py-1 text-[11px] font-medium text-sky-800 dark:bg-sky-400/12 dark:text-sky-200\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>{{ __ng_12() }}</span></span> }@for (qt of (__ng_13() || []); track $index; let __i_13 = $index) { <ag-sub-draggable-queued-pill [task]=\"__ng_14(qt, __i_13)\" [agentId]=\"__ng_15(qt, __i_13)\" [onUnassign]=\"__ng_16(qt, __i_13)\"></ag-sub-draggable-queued-pill> }@if (__ng_17()) { <span class=\"inline-flex items-center gap-1 rounded-[6px] border border-dashed border-sky-400/70 bg-sky-500/[0.07] px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300\" [attr.style]=\"__ngst_18()\">+ {{ __ng_19() }}</span> }</div> }</div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class DroppableAgentCardSubComponent {
  @Input() inputClass = '';
  @Input() agent: any = undefined;
  @Input() draggingTask: any = undefined;
  @Input() draggingSourceAgentId: any = undefined;
  @Input() isActiveDropTarget: any = undefined;
  @Input() now: any = undefined;
  @Input() formatCost: any = undefined;
  @Input() onUnassignTask: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly __der_21 = computed(() => (useDroppable({ id: this.agent.id })));
  readonly setNodeRef = computed(() => (this.__der_21() as any).setNodeRef);
  readonly isOver = computed(() => (this.__der_21() as any).isOver);
  readonly isDifferentTarget = computed(() => (this.draggingTask && this.draggingSourceAgentId !== this.agent.id));
  readonly highlighted = computed(() => (Boolean((this.isOver() || this.isActiveDropTarget) && this.isDifferentTarget())));
  readonly busyMin = computed(() => (getAgentBusyMinutes(this.agent)));
  readonly isFree = computed(() => (this.busyMin() === 0));
  readonly previewBusyMin = computed(() => (this.draggingTask ? this.busyMin() + this.draggingTask.estimatedMin : this.busyMin()));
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
  __ng_0() { return (cn(
        'rounded-[9px] px-3.5 py-2.5 transition-[background-color,box-shadow] duration-150',
        this.highlighted()
          ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.55)] dark:bg-sky-400/[0.09]'
          : 'bg-[var(--surface-subtle)]'
      )); }
  __ng_1() { return (initialsOf(this.agent.name)); }
  __ng_2() { return (this.agent.name); }
  __ng_3() { return (this.agent.model); }
  __ng_4() { return (this.highlighted() && this.draggingTask); }
  __ng_5() { return (this.formatCost(this.draggingTask.estimatedCost)); }
  __ng_6() { return (' '); }
  __ng_7() { return (formatFinishClock(this.now, this.previewBusyMin())); }
  __ng_8() { return (this.isFree()); }
  __ng_9() { return (formatFinishClock(this.now, this.busyMin())); }
  __ng_10() { return ((this.agent.activeTask || this.agent.queuedTasks.length > 0 || this.highlighted())); }
  __ng_11() { return (this.agent.activeTask); }
  __ng_12() { return (this.agent.activeTask.title); }
  __ng_13() { return (this.agent.queuedTasks); }
  __ng_14(qt: any, __i_13: any) { return (qt); }
  __ng_15(qt: any, __i_13: any) { return (this.agent.id); }
  __ng_16(qt: any, __i_13: any) { return (this.onUnassignTask ? () => this.onUnassignTask(qt.id, this.agent.id) : undefined); }
  __ng_17() { return (this.highlighted() && this.draggingTask); }
  __ngst_18() { return __agStyle(null, { opacity: 1, scale: 1 }); }
  __ng_19() { return (this.draggingTask.title); }
}

@Component({
  selector: 'ag-delegate-board',
  standalone: true,
  imports: [TaskCardViewSubComponent, DraggableTaskItemSubComponent, DraggableQueuedPillSubComponent, DroppableAgentCardSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex flex-wrap items-baseline gap-2\"><span class=\"inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"LayoutGrid\")\"></span>Delegate\n              </span><span class=\"text-[12px] text-[var(--fg-subtle)]\">{{ __ng_2() }}</span></div><div class=\"inline-flex items-center gap-2 select-none\"><span class=\"text-[12px] text-[var(--fg-muted)]\">Auto</span><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_3())\" (click)=\"__ngswt_4()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></div></div><div class=\"grid flex-1 grid-cols-1 gap-4 md:grid-cols-12\"><div [attr.class]=\"__ng_5()\"><div class=\"mb-2.5 flex items-center justify-between px-0.5\"><span class=\"text-[11.5px] font-medium text-[var(--fg-muted)]\">Unassigned</span><span class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_6() }}</span></span></div><div class=\"flex flex-1 flex-col gap-2\">@if (__ng_7()) { <div class=\"flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-[var(--hairline-strong)] py-8 text-center\" [attr.style]=\"__ngst_8()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"CheckCircle2\")\"></span><p class=\"text-[12px] text-[var(--fg-subtle)]\">{{ __ng_10() }}</p></div> } @else { @for (task of (__ng_11() || []); track $index; let __i_11 = $index) { <ag-sub-draggable-task-item [task]=\"__ng_12(task, __i_11)\" [formatCost]=\"__ng_13(task, __i_11)\" [agents]=\"__ng_14(task, __i_11)\" [quickOpen]=\"__ng_15(task, __i_11)\" [onToggleQuick]=\"__ng_16(task, __i_11)\" [onQuickAssign]=\"__ng_17(task, __i_11)\"></ag-sub-draggable-task-item> } }</div>@if (__ng_18()) { <form (submit)=\"__ngev_19($event)\" class=\"mt-2.5 flex items-center gap-1.5\"><input type=\"text\" [value]=\"__ng_20()\" (input)=\"__ngev_21($event)\" placeholder=\"+ New task...\" class=\"min-w-0 flex-1 rounded-[7px] bg-[var(--surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30\" />@if (__ng_22()) { <button type=\"submit\" class=\"inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950\" aria-label=\"Add task\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23())\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span></button> }</form> }</div><div class=\"flex flex-col md:col-span-7\"><div class=\"mb-2.5 flex items-center justify-between px-0.5 text-[11.5px]\"><span class=\"font-medium text-[var(--fg-muted)]\">Agents</span><span class=\"font-mono-num text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_24() }}</span>in queues\n                </span></div><div class=\"flex flex-1 flex-col gap-2\">@for (agent of (__ng_25() || []); track $index; let __i_25 = $index) { <ag-sub-droppable-agent-card [agent]=\"__ng_26(agent, __i_25)\" [draggingTask]=\"__ng_27(agent, __i_25)\" [draggingSourceAgentId]=\"__ng_28(agent, __i_25)\" [isActiveDropTarget]=\"__ng_29(agent, __i_25)\" [now]=\"__ng_30(agent, __i_25)\" [formatCost]=\"__ng_31(agent, __i_25)\" [onUnassignTask]=\"__ng_32(agent, __i_25)\"></ag-sub-droppable-agent-card> }</div></div></div></div>@if (__ng_33()) { <ag-sub-task-card-view [task]=\"__ng_34()\" [formatCost]=\"__ng_35()\" [isOverlay]=\"true\"></ag-sub-task-card-view> }",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class DelegateBoardComponent {
  @Input() className = '';
  @Input() unassigned: any = undefined;
  @Input() agents: any = undefined;
  @Input() autoAssign: any = undefined;
  @Input() onAutoAssignChange: any = undefined;
  @Input() onAssignTask: any = undefined;
  @Input() onUnassignTask: any = undefined;
  @Input() onAddTask: any = undefined;
  @Input() now: any = Date.now();
  @Input() formatCost: any = defaultFormatCost;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly activeDrag = signal<{
    task: DelegateTask;
    sourceAgentId: string | null;
  } | null>(null);
  readonly setActiveDrag = (__next: any) => { if (typeof __next === 'function') this.activeDrag.update(__next); else this.activeDrag.set(__next); };
  readonly overZoneId = signal<string | null>(null);
  readonly setOverZoneId = (__next: any) => { if (typeof __next === 'function') this.overZoneId.update(__next); else this.overZoneId.set(__next); };
  readonly quickAssignTaskId = signal<string | null>(null);
  readonly setQuickAssignTaskId = (__next: any) => { if (typeof __next === 'function') this.quickAssignTaskId.update(__next); else this.quickAssignTaskId.set(__next); };
  readonly newTaskTitle = signal('');
  readonly setNewTaskTitle = (__next: any) => { if (typeof __next === 'function') this.newTaskTitle.update(__next); else this.newTaskTitle.set(__next); };
  readonly totalQueueCost = computed(() => ((this.agents.reduce((sum, a) => sum + getAgentQueueCost(a), 0))));
  readonly __der_32 = computed(() => (useDroppable({
    id: UNASSIGNED_ZONE_ID,
  })));
  readonly setUnassignedDropRef = computed(() => (this.__der_32() as any).setUnassignedDropRef);
  readonly isOverUnassigned = computed(() => (this.__der_32() as any).isOverUnassigned);
  readonly sensors = computed(() => (useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  )));
  readonly handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { task: DelegateTask; sourceAgentId: string | null }
      | undefined;
    if (data?.task) {
      this.setActiveDrag(data);
    }
    this.setQuickAssignTaskId(null);
  };
  readonly handleDragOver = (event: DragOverEvent) => {
    this.setOverZoneId(event.over ? String(event.over.id) : null);
  };
  readonly handleDragEnd = (event: DragEndEvent) => {
    const { over } = event;
    if (over && this.activeDrag()) {
      const targetId = String(over.id);
      if (targetId === UNASSIGNED_ZONE_ID) {
        if (this.activeDrag().sourceAgentId && this.onUnassignTask) {
          this.onUnassignTask(this.activeDrag().task.id, this.activeDrag().sourceAgentId);
        }
      } else if (targetId !== this.activeDrag().sourceAgentId) {
        if (this.activeDrag().sourceAgentId && this.onUnassignTask) {
          this.onUnassignTask(this.activeDrag().task.id, this.activeDrag().sourceAgentId);
        }
        this.onAssignTask(this.activeDrag().task.id, targetId);
      }
    }
    this.setActiveDrag(null);
    this.setOverZoneId(null);
  };
  readonly handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = this.newTaskTitle().trim();
    if (!trimmed) return;
    this.onAddTask?.(trimmed);
    this.setNewTaskTitle('');
  };
  readonly returningToUnassigned = computed(() => (Boolean(
    this.activeDrag()?.sourceAgentId && (this.isOverUnassigned() || this.overZoneId() === UNASSIGNED_ZONE_ID)
  )));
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
  __ng_2() { return (this.autoAssign
                  ? 'New tasks route to the first free agent'
                  : 'Drag tasks onto or between agents'); }
  __ngsw_3() { return Boolean(this.autoAssign); }
  __ngswt_4() { (this.onAutoAssignChange)(!(this.autoAssign)); }
  __ng_5() { return (cn(
                'flex flex-col rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 md:col-span-5',
                this.returningToUnassigned()
                  ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.5)]'
                  : 'bg-[var(--surface-subtle)]'
              )); }
  __ngnum_6() { const v = this.unassigned.length; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_7() { return (this.unassigned.length === 0); }
  __ngst_8() { return __agStyle(null, { opacity: 1 }); }
  __ngic_9() { return "mb-1.5 h-4 w-4 text-emerald-500/80"; }
  __ng_10() { return (this.returningToUnassigned() ? 'Drop to unassign' : 'Everything is handed out'); }
  __ng_11() { return (this.unassigned); }
  __ng_12(task: any, __i_11: any) { return (task); }
  __ng_13(task: any, __i_11: any) { return (this.formatCost); }
  __ng_14(task: any, __i_11: any) { return (this.agents); }
  __ng_15(task: any, __i_11: any) { return (this.quickAssignTaskId() === task.id); }
  __ng_16(task: any, __i_11: any) { return (() =>
                          this.setQuickAssignTaskId((prev) => (prev === task.id ? null : task.id))); }
  __ng_17(task: any, __i_11: any) { return ((agentId) => {
                          this.onAssignTask(task.id, agentId);
                          this.setQuickAssignTaskId(null);
                        }); }
  __ng_18() { return (this.onAddTask); }
  __ngev_19($event: any) { return (this.handleAddSubmit)($event); }
  __ng_20() { return (this.newTaskTitle()); }
  __ngev_21($event: any) { return ((e) => this.setNewTaskTitle(e.target.value))($event); }
  __ng_22() { return (this.newTaskTitle().trim()); }
  __ngic_23() { return "h-3.5 w-3.5"; }
  __ngnum_24() { const v = this.totalQueueCost(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_25() { return (this.agents); }
  __ng_26(agent: any, __i_25: any) { return (agent); }
  __ng_27(agent: any, __i_25: any) { return (this.activeDrag()?.task); }
  __ng_28(agent: any, __i_25: any) { return (this.activeDrag()?.sourceAgentId ?? null); }
  __ng_29(agent: any, __i_25: any) { return (this.overZoneId() === agent.id); }
  __ng_30(agent: any, __i_25: any) { return (this.now); }
  __ng_31(agent: any, __i_25: any) { return (this.formatCost); }
  __ng_32(agent: any, __i_25: any) { return (this.onUnassignTask); }
  __ng_33() { return (this.activeDrag()); }
  __ng_34() { return (this.activeDrag().task); }
  __ng_35() { return (this.formatCost); }
}
