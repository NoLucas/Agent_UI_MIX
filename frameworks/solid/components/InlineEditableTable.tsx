import { createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import '../foundation/tokens.css';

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
  "Table2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pencil": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalHigh": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalMedium": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SignalLow": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Table2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Table2" class={p.class} size={p.size} style={p.style} />;
const Check = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Check" class={p.class} size={p.size} style={p.style} />;
const Pencil = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Pencil" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const AlertCircle = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="AlertCircle" class={p.class} size={p.size} style={p.style} />;
const SignalHigh = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="SignalHigh" class={p.class} size={p.size} style={p.style} />;
const SignalMedium = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="SignalMedium" class={p.class} size={p.size} style={p.style} />;
const SignalLow = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="SignalLow" class={p.class} size={p.size} style={p.style} />;
function Button(p: any) {
  const v = p.variant ?? 'secondary';
  const sz = p.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return <button type={p.type ?? 'button'} disabled={p.disabled} aria-label={p['aria-label']} title={p.title} onClick={p.onClick} onPointerDown={p.onPointerDown} class={cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p.class)}>{p.children}</button>;
}
function AnimatedCount(p: { value: number; suffix?: string; prefix?: string; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>{p.prefix ?? ''}{typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}{p.suffix ?? ''}</span>;
}
function AnimatedCost(p: { value: number; decimals?: number; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>;
}
function BlurSwapLabel(p: { text: string; shimmer?: boolean; class?: string }) {
  return <span class={cn('inline-block transition-opacity duration-150', p.class)}>{p.text}</span>;
}
function FoldPanel(p: { open: boolean; calm?: boolean; class?: string; innerClassName?: string; children?: any }) {
  return <div class={cn('ag-fold-grid', p.class)} data-open={p.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p.innerClassName)}>{p.children}</div></div>;
}
function CopyMorphButton(p: { text: string; label?: string; copiedLabel?: string; size?: string; class?: string; onCopied?: () => void }) {
  const [copied, setCopied] = createSignal(false);
  return (
    <button type="button" class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p.class)}
      onClick={(e) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text); p.onCopied?.(); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied() ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy')}
    </button>
  );
}
function SpringSwitch(p: { checked: boolean; onCheckedChange?: (v: boolean) => void; 'aria-label'?: string; class?: string }) {
  return (
    <button type="button" role="switch" aria-checked={p.checked} aria-label={p['aria-label']} onClick={() => p.onCheckedChange?.(!p.checked)}
      class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p.class)}>
      <span class="block h-4 w-4 rounded-full bg-white shadow" />
    </button>
  );
}
function RaySpinner(p: { size?: number; class?: string }) {
  const s = p.size ?? 14;
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p.class)}>{[0,1,2,3,4,5,6,7].map((i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />)}</svg>;
}
function SpinnerRing(p: { class?: string }) { return <RaySpinner size={14} class={p.class} />; }
function AnimatedCheck(p: { class?: string }) {
  return <svg viewBox="0 0 14 14" fill="none" class={p.class ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>;
}
function DrawCheckCircle(p: { checked?: boolean; size?: number; class?: string }) {
  const s = p.size ?? 16;
  return <span style={`width:${s}px;height:${s}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p.class)}>{p.checked !== false ? '✓' : ''}</span>;
}
function ShimmerText(p: { children?: any; text?: string; active?: boolean; class?: string }) { return <span class={cn(p.active !== false && 'animate-pulse', p.class)}>{p.text ?? p.children}</span>; }
function Kbd(p: { children?: any; class?: string }) { return <kbd class={cn('font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]', p.class)}>{p.children}</kbd>; }
function Tooltip(p: { content?: any; side?: string; children?: any }) { return <span title={typeof p.content === 'string' ? p.content : undefined}>{p.children}</span>; }
function Popover(p: { open?: boolean; onOpenChange?: (v: boolean) => void; children?: any }) { return <div class="relative inline-block">{p.children}</div>; }
function PopoverTrigger(p: { asChild?: boolean; children?: any }) { return <>{p.children}</>; }
function PopoverContent(p: { align?: string; onClick?: any; children?: any; class?: string }) { return <div onClick={p.onClick} class={cn('rounded-[11px] bg-[var(--surface)] p-3 shadow-[var(--shadow-floating)]', p.class)}>{p.children}</div>; }
function FixedSkeleton(p: { class?: string; style?: any }) { return <div style={p.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p.class)} />; }
function ToolBadgeCluster(p: { tools?: string[]; size?: string; withTooltips?: boolean; class?: string }) { return <span class={cn('inline-flex items-center gap-1', p.class)}>{(p.tools || []).map((t) => <span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>)}</span>; }
function AgentStatusPill(p: { status?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p.class)}>{p.label ?? p.status}</span>; }
function StatusPill(p: { status?: string; interactive?: boolean; onClick?: any; class?: string }) {
  const s = p.status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return p.interactive ? <button type="button" onClick={p.onClick} class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, p.class)}>{lbl}</button> : <span class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, p.class)}>{lbl}</span>;
}
function ToolChip(p: { tool?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p.class)}>{p.label ?? p.tool}</span>; }
type Priority = 'urgent' | 'high' | 'medium' | 'low';
type FilterTab = 'all' | 'active' | 'done';
interface TaskRow {
  id: string;
  key: string;
  title: string;
  status: AgentNodeStatus;
  priority: Priority;
  agent: string;
  cost: number;
}
const INITIAL_ROWS: TaskRow[] = [
  {
    id: 'row-1',
    key: 'AGT-104',
    title: 'Audit Stripe webhook idempotency keys',
    status: 'running',
    priority: 'high',
    agent: 'Coder',
    cost: 0.64,
  },
  {
    id: 'row-2',
    key: 'AGT-105',
    title: 'Draft Q3 enterprise pricing copy diff',
    status: 'needs-you',
    priority: 'urgent',
    agent: 'Writer',
    cost: 0.42,
  },
  {
    id: 'row-3',
    key: 'AGT-106',
    title: 'Run Playwright checkout regression suite',
    status: 'done',
    priority: 'medium',
    agent: 'Tester',
    cost: 0.38,
  },
  {
    id: 'row-4',
    key: 'AGT-107',
    title: 'Profile Postgres read-replica slow queries',
    status: 'queued',
    priority: 'low',
    agent: 'Analyst',
    cost: 0.15,
  },
  {
    id: 'row-5',
    key: 'AGT-108',
    title: 'Verify OAuth token rotation in staging',
    status: 'done',
    priority: 'high',
    agent: 'Security',
    cost: 0.51,
  },
];
const STATUS_CYCLE: AgentNodeStatus[] = ['queued', 'running', 'needs-you', 'done'];
const PRIORITY_META: Record<
  Priority,
  {
    label: string;
    hint: string;
    color: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  urgent: {
    label: 'Urgent',
    hint: 'Interrupt active queue',
    color: 'text-amber-600 dark:text-amber-400',
    Icon: AlertCircle,
  },
  high: {
    label: 'High',
    hint: 'Next available worker',
    color: 'text-zinc-800 dark:text-zinc-200',
    Icon: SignalHigh,
  },
  medium: {
    label: 'Medium',
    hint: 'Standard priority',
    color: 'text-[var(--fg-muted)]',
    Icon: SignalMedium,
  },
  low: {
    label: 'Low',
    hint: 'Background sweep',
    color: 'text-[var(--fg-subtle)]',
    Icon: SignalLow,
  },
};
const PRIORITY_ORDER: Priority[] = ['urgent', 'high', 'medium', 'low'];

export function InlineEditableTable(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const inputRef: { current: any } = { current: null };
  const focusRafRef: { current: any } = { current: 0 };
  const [rows, setRows] = createSignal<TaskRow[]>(INITIAL_ROWS);
  const [filter, setFilter] = createSignal<FilterTab>('all');
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [draftTitle, setDraftTitle] = createSignal('');
  const [openPriorityRowId, setOpenPriorityRowId] = createSignal<string | null>(null);
  const counts = createMemo(() => ((() => {
    const done = rows().filter((r) => r.status === 'done').length;
    return {
      all: rows().length,
      active: rows().length - done,
      done,
    };
  })()));
  const visibleRows = createMemo(() => ((() => {
    if (filter() === 'active') return rows().filter((r) => r.status !== 'done');
    if (filter() === 'done') return rows().filter((r) => r.status === 'done');
    return rows();
  })()));
  const visibleSpend = createMemo(() => ((visibleRows().reduce((sum, r) => sum + r.cost, 0))));
  const isModified = createMemo(() => ((rows().some(
        (r, i) =>
          r.title !== INITIAL_ROWS[i].title ||
          r.status !== INITIAL_ROWS[i].status ||
          r.priority !== INITIAL_ROWS[i].priority
      ))));
  const startEdit = (row: TaskRow) => {
    setEditingId(row.id);
    setDraftTitle(row.title);
    if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    focusRafRef.current = requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  };
  const commitEdit = (id: string) => {
    const trimmed = draftTitle().trim();
    if (trimmed) {
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, title: trimmed } : r)));
    }
    setEditingId(null);
  };
  const cycleStatus = (id: string) => {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const idx = STATUS_CYCLE.indexOf(r.status);
        const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
        return { ...r, status: nextStatus };
      })
    );
  };
  const setPriority = (id: string, priority: Priority) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, priority } : r)));
    setOpenPriorityRowId(null);
  };
  const tabs = createMemo(() => ([
    { id: 'all', label: 'All', count: counts().all },
    { id: 'active', label: 'Active', count: counts().active },
    { id: 'done', label: 'Done', count: counts().done },
  ]));
  createEffect(() => {
    void ([]); const __cleanup = (() => {
    return () => {
      if (focusRafRef.current) cancelAnimationFrame(focusRafRef.current);
    };
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Table2 class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Inline Editable Table
            </span></div><div class="flex items-center gap-2">{isModified() && (
              <Button size="xs" variant="ghost" onClick={() => {
                  setRows(INITIAL_ROWS);
                  setEditingId(null);
                }}><RotateCcw class="h-3 w-3" />Reset
              </Button>
            )}<div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]">{tabs().map((tab) => {
                const isActive = filter() === tab.id;
                return (
                  <button type="button" onClick={() => setFilter(tab.id)} class={cn(
                      'relative z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                      isActive
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}>{isActive && (
                      <span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                    )}<span>{tab.label}</span><AnimatedCount value={tab.count} class="text-[10.5px] text-[var(--fg-subtle)]" /></button>
                );
              })}</div></div></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 border-b border-[var(--hairline)] px-3.5 py-2 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase sm:grid-cols-[68px_1fr_92px_94px_56px]"><span>ID</span><span>Task</span><span class="hidden sm:block">Priority</span><span>Status</span><span class="hidden text-right sm:block">Spend</span></div><div class="divide-y divide-[var(--hairline)] bg-[var(--surface)]"><>{visibleRows().map((row) => {
                const isEditing = editingId() === row.id;
                const isDone = row.status === 'done';
                const pMeta = PRIORITY_META[row.priority];
                const PIcon = pMeta.Icon;

                return (
                  <div class="group grid grid-cols-[64px_1fr_auto_auto] items-center gap-2.5 px-3.5 py-2.5 transition-colors duration-100 hover:bg-[var(--surface-subtle)] sm:grid-cols-[68px_1fr_92px_94px_56px]" style={__agStyle(null, {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.18, ease: EASE_OUT_FAST },
                    })}><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">{row.key}</span><div class="min-w-0">{isEditing ? (
                        <input ref={(__el: any) => { const __r: any = (inputRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} type="text" value={draftTitle()} onInput={(e) => setDraftTitle(e.target.value)} onBlur={() => commitEdit(row.id)} onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(row.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }} aria-label={`Edit task ${row.key}`} class="w-full rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[12.5px] font-medium text-[var(--fg)] shadow-[0_0_0_1.5px_rgba(14,165,233,0.45)] outline-none" />
                      ) : (
                        <button type="button" onClick={() => startEdit(row)} class="flex w-full cursor-text items-center gap-1.5 truncate rounded-[5px] py-0.5 text-left text-[12.5px] font-medium text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><span data-done={isDone ? 'true' : 'false'} class={cn(
                              'ui-strike-line truncate',
                              isDone && 'text-[var(--fg-muted)]'
                            )}>{row.title}</span><Pencil class="h-2.5 w-2.5 shrink-0 text-[var(--fg-subtle)] opacity-0 transition-opacity duration-150 group-hover:opacity-100" /></button>
                      )}</div><div class="hidden sm:block"><Popover open={openPriorityRowId() === row.id} onOpenChange={(open) => setOpenPriorityRowId(open ? row.id : null)}><PopoverTrigger><button type="button" class="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] text-[var(--fg-muted)] transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] focus-visible:ring-2 focus-visible:ring-sky-500/35"><Dynamic component={PIcon} class={cn('h-3.5 w-3.5 shrink-0', pMeta.color)} /><span>{pMeta.label}</span></button></PopoverTrigger><PopoverContent align="start"><div class="mb-1.5 flex items-center justify-between text-[10.5px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase"><span>Set priority</span><span class="font-mono-code normal-case">{row.key}</span></div><div class="space-y-0.5">{PRIORITY_ORDER.map((level) => {
                              const meta = PRIORITY_META[level];
                              const LevelIcon = meta.Icon;
                              const isSelected = row.priority === level;
                              return (
                                <button type="button" onClick={() => setPriority(row.id, level)} class={cn(
                                    'flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150',
                                    isSelected
                                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                                      : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )}><span class="flex items-center gap-2"><Dynamic component={LevelIcon} class={cn('h-3.5 w-3.5 shrink-0', meta.color)} /><span><span class="block text-[12px] leading-tight font-medium">{meta.label}</span><span class="block text-[10.5px] text-[var(--fg-subtle)]">{meta.hint}</span></span></span>{isSelected && <Check class="h-3.5 w-3.5 text-[var(--fg)]" />}</button>
                              );
                            })}</div></PopoverContent></Popover></div><div class="flex justify-start"><Tooltip content="Click to cycle status"><StatusPill status={row.status} interactive onClick={() => cycleStatus(row.id)} /></Tooltip></div><div class="hidden text-right sm:block"><AnimatedCost value={row.cost} class="text-[11.5px] text-[var(--fg-muted)]" /></div></div>
                );
              })}</>{visibleRows().length === 0 && (
              <div class="px-4 py-8 text-center text-[12px] text-[var(--fg-subtle)]">No tasks match the{' '}<span class="font-medium text-[var(--fg-muted)]">{filter()}</span>filter.
              </div>
            )}</div></div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]"><span>Click any title to edit inline · Click status to cycle</span><span class="inline-flex items-center gap-1.5"><span>Visible spend</span><AnimatedCost value={visibleSpend()} class="font-medium text-[var(--fg)]" /></span></div></div></>);
}

export default InlineEditableTable;
