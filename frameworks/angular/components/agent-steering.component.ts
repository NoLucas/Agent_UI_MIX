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
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Zap": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CornerDownRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Send": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Compass = "Compass";
const Zap = "Zap";
const X = "X";
const CornerDownRight = "CornerDownRight";
const RotateCcw = "RotateCcw";
const Send = "Send";
const PRESET_STEERS = [
  'Use Postgres 16 syntax — prod isn’t on 17 yet',
  'Keep the old users view for a week',
  'Add a rollback SQL script too',
];

@Component({
  selector: 'ag-agent-steering',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"flex flex-wrap items-start justify-between gap-2 px-5 pt-5 pb-3.5\"><div class=\"min-w-0\"><div class=\"flex items-center gap-1.5\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Compass\")\"></span><h3 class=\"truncate text-[14px] font-medium leading-tight tracking-[-0.015em] text-[var(--fg)]\">{{ __ng_2() }}</h3></div><div class=\"mt-1 text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_3() }}· Step {{ __ng_4() }}of {{ __ng_5() }}</div></div><div class=\"flex items-center gap-2\">@if (__ng_6()) { <span class=\"font-mono-num inline-flex items-center gap-1.5 rounded-full bg-sky-500/[0.08] px-2.5 py-0.5 text-[11px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Running · {{ __ng_7() }}</span></span> } @else { <div class=\"flex items-center gap-2\"><span class=\"font-mono-num inline-flex items-center gap-1.5 rounded-full bg-emerald-500/[0.09] px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Done · {{ __ng_8() }}</span>@if (__ng_9()) { <button type=\"button\" [attr.class]=\"__ngb_10()\" (click)=\"__ngev_11($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_12())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Replay\n                  </button> }</div> }</div></div><div class=\"flex-1 px-4 py-1\"><ul class=\"space-y-0.5\">@for (__r_14 of __nglist_13(); track $index; let __i_14 = $index) { <li><div [attr.class]=\"__ng_14(__r_14, __i_14)\"><div class=\"flex min-w-0 items-center gap-2.5\">@if (__ng_15(__r_14, __i_14)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { @if (__ng_16(__r_14, __i_14)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"h-3 w-3 shrink-0 rounded-full border border-zinc-300 dark:border-zinc-700\"></span> } }<span [attr.class]=\"__ng_17(__r_14, __i_14)\">{{ __ng_18(__r_14, __i_14) }}</span></div>@if (__ng_19(__r_14, __i_14)) { <span class=\"font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_20(__r_14, __i_14) }}s\n                      </span> }</div>@if (__ng_21(__r_14, __i_14)) { <div class=\"mt-1 space-y-1 pl-6 pr-2\">@for (__r_23 of __nglist_22(__r_14, __i_14); track $index; let __i_23 = $index) { <div class=\"flex items-center justify-between gap-2 rounded-[7px] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-[11.5px]\"><div class=\"flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_23(__r_14, __i_14, __r_23, __i_23))\" [innerHTML]=\"__lucideSvg(\"CornerDownRight\")\"></span><span class=\"truncate\">{{ __ng_24(__r_14, __i_14, __r_23, __i_23) }}</span></div>@if (__ng_25(__r_14, __i_14, __r_23, __i_23)) { <span class=\"inline-flex shrink-0 items-center gap-0.5 rounded-full bg-sky-500/12 px-2 py-[1px] text-[10px] font-medium text-sky-700 dark:text-sky-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_26(__r_14, __i_14, __r_23, __i_23))\" [innerHTML]=\"__lucideSvg(\"Zap\")\"></span>Interrupted\n                              </span> } @else { <span class=\"inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-500/10 px-2 py-[1px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span>Picked up\n                              </span> }</div> }</div> }</li> }</ul></div><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_27()\"><div class=\"ag-fold-inner\"><div class=\"surface-inset overflow-hidden border border-[var(--hairline)]\"><div class=\"px-3 py-1.5 text-[10px] font-medium tracking-wider text-[var(--fg-subtle)] uppercase\">Queued for next step\n            </div><div class=\"divide-y divide-[var(--hairline)]\">@for (note of (__ng_28() || []); track $index; let __i_28 = $index) { <div class=\"flex items-center justify-between gap-2 px-3 py-1.5 text-[12px]\"><span class=\"min-w-0 truncate text-[var(--fg)]\">{{ __ng_29(note, __i_28) }}</span><div class=\"flex shrink-0 items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_30(note, __i_28)\" (click)=\"__ngev_31($event, note, __i_28)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(note, __i_28))\" [innerHTML]=\"__lucideSvg(\"Zap\")\"></span>Now\n                    </button><button type=\"button\" (click)=\"__ngev_33($event, note, __i_28)\" aria-label=\"Remove queued note\" class=\"relative cursor-pointer rounded p-1 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_34(note, __i_28))\" [innerHTML]=\"__lucideSvg(\"X\")\"></span></button></div></div> }</div></div></div></div><div class=\"mt-3 border-t border-[var(--hairline)] px-5 py-3\"><form (submit)=\"__ngev_35($event)\" class=\"flex items-center gap-2 rounded-[9px] bg-[var(--surface-subtle)] px-3 py-1.5 shadow-[var(--shadow-hairline)] transition-[background-color,box-shadow] duration-150 focus-within:bg-[var(--surface)] focus-within:ring-2 focus-within:ring-sky-500/25\"><input type=\"text\" [value]=\"__ng_36()\" (input)=\"__ngev_37($event)\" (keydown)=\"__ngev_38($event)\" [disabled]=\"__ng_39()\" [attr.placeholder]=\"__ng_40()\" class=\"min-w-0 flex-1 bg-transparent py-0.5 text-[12.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none disabled:cursor-not-allowed\" /><div class=\"flex shrink-0 items-center gap-1\"><button type=\"button\" [attr.class]=\"__ngb_41()\" [disabled]=\"__ng_42()\" (click)=\"__ngev_43($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_44())\" [innerHTML]=\"__lucideSvg(\"Zap\")\"></span>Now\n                <span>⇧↵</span></button><button type=\"button\" [attr.class]=\"__ngb_45()\" [disabled]=\"__ng_46()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_47())\" [innerHTML]=\"__lucideSvg(\"Send\")\"></span>Queue\n              </button></div></form>@if (__ng_48()) { <div class=\"mt-2 flex flex-wrap items-center gap-1.5\">@for (preset of (__ng_49() || []); track $index; let __i_49 = $index) { <button type=\"button\" (click)=\"__ngev_50($event, preset, __i_49)\" class=\"cursor-pointer rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\">+ {{ __ng_51(preset, __i_49) }}</button> }</div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentSteeringComponent {
  @Input() className = '';
  @Input() title: any = undefined;
  @Input() model: any = undefined;
  @Input() status: any = undefined;
  @Input() elapsedSec: any = undefined;
  @Input() steps: any = undefined;
  @Input() notes: any = undefined;
  @Input() onQueueNote: any = undefined;
  @Input() onInterruptNote: any = undefined;
  @Input() onPromoteQueuedNote: any = undefined;
  @Input() onRemoveQueuedNote: any = undefined;
  @Input() onReset: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly draft = signal('');
  readonly setDraft = (__next: any) => { if (typeof __next === 'function') this.draft.update(__next); else this.draft.set(__next); };
  readonly runningIdx = computed(() => (this.steps.findIndex((s) => s.status === 'running')));
  readonly doneCount = computed(() => (this.steps.filter((s) => s.status === 'done').length));
  readonly currentStepNum = computed(() => (this.runningIdx() >= 0 ? this.runningIdx() + 1 : Math.min(this.steps.length, Math.max(1, this.doneCount()))));
  readonly queuedNotes = computed(() => (this.notes.filter((n) => n.state === 'queued')));
  readonly submitQueue = () => {
    const trimmed = this.draft().trim();
    if (!trimmed) return;
    this.onQueueNote(trimmed);
    this.setDraft('');
  };
  readonly submitInterrupt = () => {
    const trimmed = this.draft().trim();
    if (!trimmed) return;
    this.onInterruptNote(trimmed);
    this.setDraft('');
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
  __ng_0() { return (cn('surface-frame flex flex-col overflow-hidden', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"; }
  __ng_2() { return (this.title); }
  __ng_3() { return (this.model); }
  __ng_4() { return (this.currentStepNum()); }
  __ng_5() { return (this.steps.length); }
  __ng_6() { return (this.status === 'running'); }
  __ng_7() { return (formatDuration(this.elapsedSec)); }
  __ng_8() { return (formatDuration(this.elapsedSec)); }
  __ng_9() { return (this.onReset); }
  __ngb_10() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_11($event: any) { return (this.onReset)($event); }
  __ngic_12() { return "h-3 w-3"; }
  __nglist_13() {
    return (this.steps || []).map((step: any, __idx: number) => {
              const isDone = step.status === 'done';
              const isRunning = step.status === 'running';
              const attachedNotes = this.notes.filter(
                (n) => n.attachedStepId === step.id && n.state !== 'queued'
              );

              return { __br: 0, step, isDone, isRunning, attachedNotes, __idx };
            });
  }
  __ng_14(__r_14: any, __i_14: any) { return (cn(
                      'flex items-center justify-between gap-3 rounded-[7px] px-2 py-1.5 transition-colors duration-150',
                      __r_14.isRunning && 'bg-sky-500/[0.055] dark:bg-sky-400/[0.08]'
                    )); }
  __ng_15(__r_14: any, __i_14: any) { return (__r_14.isDone); }
  __ng_16(__r_14: any, __i_14: any) { return (__r_14.isRunning); }
  __ng_17(__r_14: any, __i_14: any) { return (cn(
                          'truncate text-[13px] transition-colors',
                          __r_14.isDone
                            ? 'text-[var(--fg-muted)]'
                            : __r_14.isRunning
                              ? 'font-medium text-[var(--fg)]'
                              : 'text-[var(--fg-subtle)]'
                        )); }
  __ng_18(__r_14: any, __i_14: any) { return (__r_14.step.adaptedTitle ?? __r_14.step.title); }
  __ng_19(__r_14: any, __i_14: any) { return (__r_14.step.durationSec !== undefined && (__r_14.isDone || __r_14.isRunning)); }
  __ng_20(__r_14: any, __i_14: any) { return (__r_14.step.durationSec.toFixed(1)); }
  __ng_21(__r_14: any, __i_14: any) { return (__r_14.attachedNotes.length > 0); }
  __nglist_22(__r_14: any, __i_14: any) {
    return (__r_14.attachedNotes || []).map((note: any, __idx: number) => {
                        const isInterrupted = note.state === 'interrupted';
                        return { __br: 0, note, isInterrupted, __idx };
                      });
  }
  __ngic_23(__r_14: any, __i_14: any, __r_23: any, __i_23: any) { return "h-3 w-3 shrink-0 text-[var(--fg-subtle)]"; }
  __ng_24(__r_14: any, __i_14: any, __r_23: any, __i_23: any) { return (__r_23.note.text); }
  __ng_25(__r_14: any, __i_14: any, __r_23: any, __i_23: any) { return (__r_23.isInterrupted); }
  __ngic_26(__r_14: any, __i_14: any, __r_23: any, __i_23: any) { return "h-2.5 w-2.5 fill-current"; }
  __ngfp_27() { return (this.queuedNotes().length > 0) ? 'true' : 'false'; }
  __ng_28() { return (this.queuedNotes()); }
  __ng_29(note: any, __i_28: any) { return (note.text); }
  __ngb_30(note: any, __i_28: any) { return this.__btnCls("sky", "xs", ""); }
  __ngev_31($event: any, note: any, __i_28: any) { return (() => this.onPromoteQueuedNote(note.id))($event); }
  __ngic_32(note: any, __i_28: any) { return "h-2.5 w-2.5 fill-current"; }
  __ngev_33($event: any, note: any, __i_28: any) { return (() => this.onRemoveQueuedNote(note.id))($event); }
  __ngic_34(note: any, __i_28: any) { return "h-3 w-3"; }
  __ngev_35($event: any) { return ((e) => {
              e.preventDefault();
              this.submitQueue();
            })($event); }
  __ng_36() { return (this.draft()); }
  __ngev_37($event: any) { return ((e) => this.setDraft(e.target.value))($event); }
  __ngev_38($event: any) { return ((e) => {
                if (e.key === 'Enter' && e.shiftKey) {
                  e.preventDefault();
                  this.submitInterrupt();
                }
              })($event); }
  __ng_39() { return (this.status === 'done'); }
  __ng_40() { return (this.status === 'done' ? 'Run finished — replay to steer again' : 'Steer the agent...'); }
  __ngb_41() { return this.__btnCls("ghost", "xs", "text-sky-600 hover:bg-sky-500/10 dark:text-sky-400"); }
  __ng_42() { return (!this.draft().trim() || this.status === 'done'); }
  __ngev_43($event: any) { return (this.submitInterrupt)($event); }
  __ngic_44() { return "h-3 w-3 fill-current"; }
  __ngb_45() { return this.__btnCls("primary", "xs", ""); }
  __ng_46() { return (!this.draft().trim() || this.status === 'done'); }
  __ngic_47() { return "h-3 w-3"; }
  __ng_48() { return (this.status === 'running'); }
  __ng_49() { return (PRESET_STEERS); }
  __ngev_50($event: any, preset: any, __i_49: any) { return (() => this.onQueueNote(preset))($event); }
  __ng_51(preset: any, __i_49: any) { return (preset); }
}
