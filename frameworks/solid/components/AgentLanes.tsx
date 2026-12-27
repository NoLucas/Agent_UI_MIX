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
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Bell": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AlertTriangle": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Activity = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Activity" class={p.class} size={p.size} style={p.style} />;
const Bell = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Bell" class={p.class} size={p.size} style={p.style} />;
const Check = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Check" class={p.class} size={p.size} style={p.style} />;
const Clock = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Clock" class={p.class} size={p.size} style={p.style} />;
const X = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="X" class={p.class} size={p.size} style={p.style} />;
const AlertTriangle = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="AlertTriangle" class={p.class} size={p.size} style={p.style} />;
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
const WINDOWS = [15, 30, 60];
const LABEL_COL_W = 144;
function formatOffsetLabel(offsetMin: number): string {
  if (Math.abs(offsetMin) < 0.2) return 'Now';
  const absSec = Math.round(Math.abs(offsetMin) * 60);
  const m = Math.floor(absSec / 60);
  const s = absSec % 60;
  return s === 0 ? `-${m}m` : `-${m}m ${s.toString().padStart(2, '0')}s`;
}

export function AgentLanes(__props: Record<string, any> = {}): JSX.Element {
  const lanes = () => __props["lanes"];
  const windowMinutes = () => __props["windowMinutes"] ?? (30);
  const onWindowChange = () => __props["onWindowChange"];
  const onSelectTask = () => __props["onSelectTask"];
  const onResolveTask = () => __props["onResolveTask"];
  const title = () => __props["title"] ?? ('Agents');
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const lastScrubRef: { current: any } = { current: 50 };
  const gridRef: { current: any } = { current: null };
  const [selected, setSelected] = createSignal<{ lane: AgentLane; task: LaneTask } | null>(null);
  const [scrubPct, setScrubPct] = createSignal<number | null>(null);
  const summary = createMemo(() => ((() => {
    let running = 0;
    let needsYou = 0;
    for (const lane of lanes()) {
      for (const task of lane.tasks) {
        if (task.status === 'running') running += 1;
        if (task.status === 'needs-you') needsYou += 1;
      }
    }
    return { running, needsYou };
  })()));
  const ticks = createMemo(() => ((() => {
    const step = windowMinutes() / 3;
    return [
      { label: `-${windowMinutes()}m`, min: -windowMinutes() },
      { label: `-${Math.round(step * 2)}m`, min: -step * 2 },
      { label: `-${Math.round(step)}m`, min: -step },
      { label: 'Now', min: 0 },
    ];
  })()));
  const smoothScrubPct = createMemo(() => (scrubPct() ?? lastScrubRef.current));
  createEffect(() => { if (scrubPct() !== null) {
    lastScrubRef.current = scrubPct();
  } });
  const toPct = (min: number) => {
    const clamped = Math.max(-windowMinutes(), Math.min(0, min));
    return 2 + ((clamped + windowMinutes()) / windowMinutes()) * 94;
  };
  const nowPct = createMemo(() => (toPct(0)));
  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = gridRef.current?.getBoundingClientRect();
    if (!rect) return;
    const trackX = e.clientX - rect.left - LABEL_COL_W;
    const trackW = rect.width - LABEL_COL_W;
    if (trackW <= 0 || trackX < 0 || trackX > trackW) {
      setScrubPct(null);
      return;
    }
    const pct = (trackX / trackW) * 100;
    setScrubPct(Math.max(2, Math.min(96, pct)));
  };
  const scrubOffsetMin = createMemo(() => (scrubPct() !== null ? ((smoothScrubPct() - 2) / 94) * windowMinutes() - windowMinutes() : null));
  return (<><div class={cn('surface-frame p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-2 text-[13px]"><span class="inline-flex items-center gap-1.5 font-medium tracking-[-0.01em] text-[var(--fg)]"><Activity class="h-3.5 w-3.5 text-[var(--fg-muted)]" />{title()}</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[12px] text-sky-600 dark:text-sky-400"><AnimatedCount value={summary().running} suffix=" running" /></span>{summary().needsYou > 0 && (
              <><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[12px] text-amber-600 dark:text-amber-400"><AnimatedCount value={summary().needsYou} suffix=" needs you" /></span></>
            )}</div><div class="relative inline-flex items-center rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]">{WINDOWS.map((win) => {
              const active = win === windowMinutes();
              return (
                <button type="button" onClick={() => onWindowChange()?.(win)} class={cn(
                    'font-mono-num relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors',
                    active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}{win === 60 ? '1h' : `${win}m`}</button>
              );
            })}</div></div><div class="overflow-x-auto"><div ref={(__el: any) => { const __r: any = (gridRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} onPointerMove={handleGridPointerMove} onPointerLeave={() => setScrubPct(null)} class="min-w-[540px]"><div class="mb-2 flex items-center"><div class="w-[144px] shrink-0 pr-3 text-[11px] text-[var(--fg-subtle)]">Last {windowMinutes() === 60 ? '1h' : `${windowMinutes()}m`}</div><div class="relative h-5 flex-1">{ticks().map((tick) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return (
                    <span class={cn(
                        'font-mono-num absolute top-0 -translate-x-1/2 text-[10.5px] transition-opacity duration-150',
                        isNow ? 'font-medium text-sky-600 dark:text-sky-400' : 'text-[var(--fg-subtle)]',
                        scrubPct() !== null && Math.abs(smoothScrubPct() - left) < 11 && 'opacity-20'
                      )} style={__agStyle({ left: `${left}%` }, null)}>{tick.label}</span>
                  );
                })}{scrubPct() !== null && scrubOffsetMin() !== null && (
                  <span class="font-mono-num pointer-events-none absolute -top-0.5 z-20 -translate-x-1/2 rounded-[5px] bg-zinc-900 px-1.5 py-[1px] text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-950" style={__agStyle({ left: `${smoothScrubPct()}%` }, null)}>{formatOffsetLabel(scrubOffsetMin())}</span>
                )}</div></div><div class="surface-inset relative divide-y divide-[var(--hairline)] border border-[var(--hairline)]"><div class="pointer-events-none absolute inset-y-0 left-[144px] right-0">{ticks().map((tick) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return (
                    <div class={isNow
                          ? 'absolute inset-y-0 z-10 w-[1.5px] bg-sky-400/75'
                          : 'absolute inset-y-0 border-l border-dashed border-[var(--hairline)]'} style={__agStyle({ left: `${left}%` }, null)}>{isNow && (
                        <span class="absolute -left-[2.75px] -top-[3px] h-[7px] w-[7px] rounded-full bg-sky-500" />
                      )}</div>
                  );
                })}{scrubPct() !== null && (
                  <div class="absolute inset-y-0 z-20 w-[1px] bg-zinc-900/20 dark:bg-white/25" style={__agStyle({ left: `${smoothScrubPct()}%` }, null)} />
                )}</div>{lanes().map((lane) => {
                const hasRunning = lane.tasks.some((t) => t.status === 'running');
                const hasNeedsYou = lane.tasks.some((t) => t.status === 'needs-you');
                const isIdle = !hasRunning && !hasNeedsYou;

                return (
                  <div class="relative flex min-h-[54px] items-center transition-colors duration-150 hover:bg-black/[0.012] dark:hover:bg-white/[0.015]"><div class="w-[144px] shrink-0 border-r border-[var(--hairline)] px-3 py-2"><div class="flex items-center justify-between gap-1.5"><span class="truncate text-[12.5px] font-medium text-[var(--fg)]">{lane.name}</span>{hasNeedsYou ? (
                          <span class="shrink-0 rounded-full bg-amber-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-amber-700 dark:text-amber-300">Needs you
                          </span>
                        ) : isIdle ? (
                          <span class="shrink-0 text-[10px] text-[var(--fg-subtle)]">Idle</span>
                        ) : null}</div><div class="mt-0.5 truncate text-[10.5px] text-[var(--fg-subtle)]">{lane.model}</div></div><div class="relative h-[54px] flex-1 overflow-hidden">{lane.tasks.map((task) => {
                        if (task.endMin < -windowMinutes()) return null;
                        const startPct = toPct(task.startMin);
                        const endPct = task.status === 'running' ? nowPct() : toPct(task.endMin);
                        const widthPct = Math.max(8, endPct - startPct);
                        const isSelected = selected()?.task.id === task.id;
                        const durMin = Math.max(1, Math.round(task.endMin - task.startMin));

                        const barCls =
                          task.status === 'running'
                            ? 'border-sky-500/20 bg-sky-500/[0.08] text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/[0.12] dark:text-sky-100'
                            : task.status === 'needs-you'
                              ? 'border-amber-500/30 bg-amber-500/[0.1] text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/[0.12] dark:text-amber-100'
                              : task.status === 'failed'
                                ? 'border-rose-500/25 bg-rose-500/[0.08] text-rose-900 dark:border-rose-400/30 dark:text-rose-100'
                                : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--fg)]';

                        return (
                          <Tooltip content={<div class="flex items-center gap-1.5"><span>{task.title}</span><span class="opacity-55">·</span><span class="font-mono-num opacity-80">{durMin}m</span>{task.cost != null && (
                                  <><span class="opacity-55">·</span><span class="font-mono-num opacity-80">{defaultFormatCost(task.cost)}</span></>
                                )}</div>}><button type="button" onClick={() => {
                                setSelected((prev) =>
                                  prev?.task.id === task.id ? null : { lane, task }
                                );
                                onSelectTask()?.(lane, task);
                              }} class={cn(
                                'group absolute top-1/2 flex h-[30px] -translate-y-1/2 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[6px] border px-2 text-left text-[11.5px] font-medium hover:z-20',
                                barCls,
                                isSelected ? 'z-20 ring-2 ring-sky-500/35' : 'z-[5]'
                              )} style={__agStyle({
                                left: `${startPct}%`,
                                width: `${widthPct}%`,
                                transition:
                                  'left 1s linear, width 1s linear, box-shadow 150ms ease, border-color 150ms ease',
                              }, null)}>{task.status === 'running' && (
                                <span aria-hidden="true" class="animate-calm-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-sky-400/15 to-transparent" />
                              )}{task.status === 'running' ? (
                                <SpinnerRing class="h-2.5 w-2.5 shrink-0 text-sky-500" />
                              ) : task.status === 'needs-you' ? (
                                <Bell class="h-2.5 w-2.5 shrink-0 text-amber-600 dark:text-amber-400" />
                              ) : task.status === 'failed' ? (
                                <AlertTriangle class="h-2.5 w-2.5 shrink-0 text-rose-500" />
                              ) : (
                                <ToolBadgeCluster tools={task.tools?.slice(0, 1)} size="xs" withTooltips={false} />
                              )}<span class="relative truncate">{task.title}</span></button></Tooltip>
                        );
                      })}</div></div>
                );
              })}</div></div></div><FoldPanel open={Boolean(selected())} class={selected() ? 'mt-3' : 'mt-0'}>{selected() && (
            <div class="surface-inset flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] px-3.5 py-2.5 text-[12px]"><div class="flex flex-wrap items-center gap-2.5"><ToolBadgeCluster tools={selected().task.tools} size="sm" /><div><div class="flex items-center gap-2"><span class="font-medium text-[var(--fg)]">{selected().task.title}</span><span class="text-[11px] text-[var(--fg-subtle)]">{selected().lane.name}· {selected().lane.model}</span></div><div class="font-mono-num mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--fg-muted)]"><span class="inline-flex items-center gap-1"><Clock class="h-3 w-3" />{Math.max(1, Math.round(selected().task.endMin - selected().task.startMin))}m
                    </span>{selected().task.cost !== undefined && (
                      <><span>·</span><AnimatedCost value={selected().task.cost} /></>
                    )}{selected().task.ask ? (
                      <><span>·</span><span class="text-amber-700 dark:text-amber-300">{selected().task.ask}</span></>
                    ) : selected().task.summary ? (
                      <><span>·</span><span>{selected().task.summary}</span></>
                    ) : null}</div></div></div><div class="flex items-center gap-1.5">{selected().task.status === 'needs-you' && onResolveTask() && (
                  <Button size="xs" variant="primary" onClick={() => {
                      onResolveTask()(selected().lane, selected().task, 'approve');
                      setSelected(null);
                    }}><Check class="h-3 w-3" />Approve &amp; resume
                  </Button>
                )}<button type="button" onClick={() => setSelected(null)} class="relative cursor-pointer rounded-md p-1 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label="Close detail"><X class="h-3.5 w-3.5" /></button></div></div>
          )}</FoldPanel></div></>);
}

export default AgentLanes;
