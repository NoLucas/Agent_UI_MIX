<script lang="ts">
let { class: __inCls = '', className: __inClsName = '', unassigned, agents, autoAssign, onAutoAssignChange, onAssignTask, onUnassignTask, onAddTask, now = Date.now(), formatCost = defaultFormatCost }: Record<string, any> = $props();
const className = $derived(__inCls || __inClsName || '');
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
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
function __svSpread(obj: any) {
  if (!obj || typeof obj !== 'object') return {};
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'className') out['class'] = v;
    else if (k === 'onDoubleClick') out['ondblclick'] = v;
    else if (/^on[A-Z]/.test(k)) out[k.toLowerCase()] = v;
    else out[k] = v;
  }
  return out;
}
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
let activeDrag = $state<{
    task: DelegateTask;
    sourceAgentId: string | null;
  } | null>(null);
const setActiveDrag = (__next: any) => { activeDrag = typeof __next === 'function' ? __next(activeDrag) : __next; };
let overZoneId = $state<string | null>(null);
const setOverZoneId = (__next: any) => { overZoneId = typeof __next === 'function' ? __next(overZoneId) : __next; };
let quickAssignTaskId = $state<string | null>(null);
const setQuickAssignTaskId = (__next: any) => { quickAssignTaskId = typeof __next === 'function' ? __next(quickAssignTaskId) : __next; };
let newTaskTitle = $state('');
const setNewTaskTitle = (__next: any) => { newTaskTitle = typeof __next === 'function' ? __next(newTaskTitle) : __next; };
const totalQueueCost = $derived.by(() => ((agents.reduce((sum, a) => sum + getAgentQueueCost(a), 0))));
const __der_45 = $derived(useDroppable({
    id: UNASSIGNED_ZONE_ID,
  }));
const setUnassignedDropRef = $derived((__der_45 as any).setUnassignedDropRef);
const isOverUnassigned = $derived((__der_45 as any).isOverUnassigned);
const sensors = $derived(useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  ));
const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as
      | { task: DelegateTask; sourceAgentId: string | null }
      | undefined;
    if (data?.task) {
      setActiveDrag(data);
    }
    setQuickAssignTaskId(null);
  };
const handleDragOver = (event: DragOverEvent) => {
    setOverZoneId(event.over ? String(event.over.id) : null);
  };
const handleDragEnd = (event: DragEndEvent) => {
    const { over } = event;
    if (over && activeDrag) {
      const targetId = String(over.id);
      if (targetId === UNASSIGNED_ZONE_ID) {
        if (activeDrag.sourceAgentId && onUnassignTask) {
          onUnassignTask(activeDrag.task.id, activeDrag.sourceAgentId);
        }
      } else if (targetId !== activeDrag.sourceAgentId) {
        if (activeDrag.sourceAgentId && onUnassignTask) {
          onUnassignTask(activeDrag.task.id, activeDrag.sourceAgentId);
        }
        onAssignTask(activeDrag.task.id, targetId);
      }
    }
    setActiveDrag(null);
    setOverZoneId(null);
  };
const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddTask?.(trimmed);
    setNewTaskTitle('');
  };
const returningToUnassigned = $derived(Boolean(
    activeDrag?.sourceAgentId && (isOverUnassigned || overZoneId === UNASSIGNED_ZONE_ID)
  ));
</script>

{#snippet __lucideIcon(name: string, p: any)}
  <svg viewBox="0 0 24 24" width={p?.size ?? 16} height={p?.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={p?.cls ?? p?.class ?? ''} style={p?.style} aria-hidden="true">
    {#each (__LUCIDE_ICONS[name] || []) as [tag, attrs]}
      <svelte:element this={tag} {...attrs} />
    {/each}
  </svg>
{/snippet}
{#snippet __dynamicIcon(iconRef: any, p: any)}
  {#if typeof iconRef === 'string'}{@render __lucideIcon(iconRef, p)}{:else if typeof iconRef === 'function'}{/if}
{/snippet}
{#snippet __prim_Button(p: any)}<button type="button" disabled={p?.disabled} aria-label={p?.['aria-label']} title={p?.title} onclick={p?.onClick} onpointerdown={p?.onPointerDown} class={__btnCls(p)}>{p?.children ?? ''}</button>{/snippet}
{#snippet __prim_AnimatedCount(p: any)}<span class={cn('font-mono-num', p?.cls)}>{p?.prefix ?? ''}{typeof p?.value === 'number' ? p.value.toLocaleString('en-US') : (p?.value ?? '')}{p?.suffix ?? ''}</span>{/snippet}
{#snippet __prim_AnimatedCost(p: any)}<span class={cn('font-mono-num', p?.cls)}>${Number(p?.value ?? 0).toFixed(p?.decimals ?? 2)}</span>{/snippet}
{#snippet __prim_BlurSwapLabel(p: any)}<span class={cn('inline-block transition-opacity duration-150', p?.cls)}>{p?.text ?? ''}</span>{/snippet}
{#snippet __prim_FoldPanel(p: any)}<div class={cn('ag-fold-grid', p?.cls)} data-open={p?.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p?.innerClassName)}>{p?.children ?? ''}</div></div>{/snippet}
{#snippet __prim_CopyMorphButton(p: any)}<button type="button" onclick={(e) => { e.stopPropagation(); __copyText(p?.text ?? '', p?.onCopied); }} class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p?.cls)}>{__copiedKey === p?.text ? (p?.copiedLabel ?? 'Copied') : (p?.label ?? 'Copy')}</button>{/snippet}
{#snippet __prim_SpringSwitch(p: any)}<button type="button" role="switch" aria-checked={p?.checked} aria-label={p?.['aria-label']} onclick={() => p?.onCheckedChange?.(!p?.checked)} class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p?.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p?.cls)}><span class="block h-4 w-4 rounded-full bg-white shadow"></span></button>{/snippet}
{#snippet __prim_RaySpinner(p: any)}<svg width={p?.size ?? 14} height={p?.size ?? 14} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p?.cls)}>{#each [0,1,2,3,4,5,6,7] as i}<line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />{/each}</svg>{/snippet}
{#snippet __prim_SpinnerRing(p: any)}{@render __prim_RaySpinner(p)}{/snippet}
{#snippet __prim_AnimatedCheck(p: any)}<svg viewBox="0 0 14 14" fill="none" class={p?.cls ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>{/snippet}
{#snippet __prim_DrawCheckCircle(p: any)}<span style={`width:${p?.size ?? 16}px;height:${p?.size ?? 16}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p?.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p?.cls)}>{p?.checked !== false ? '✓' : ''}</span>{/snippet}
{#snippet __prim_ShimmerText(p: any)}<span class={cn(p?.active !== false && 'animate-pulse', p?.cls)}>{p?.text ?? p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Kbd(p: any)}<kbd class={cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', p?.cls)}>{p?.children ?? ''}</kbd>{/snippet}
{#snippet __prim_Tooltip(p: any)}<span title={typeof p?.content === 'string' ? p.content : undefined}>{p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Popover(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverTrigger(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverContent(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_FixedSkeleton(p: any)}<div style={p?.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p?.cls)}></div>{/snippet}
{#snippet __prim_ToolBadgeCluster(p: any)}<span class={cn('inline-flex items-center gap-1', p?.cls)}>{#each (p?.tools || []) as t}<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>{/each}</span>{/snippet}
{#snippet __prim_AgentStatusPill(p: any)}<span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p?.cls)}>{p?.label ?? p?.status ?? ''}</span>{/snippet}
{#snippet __prim_StatusPill(p: any)}{@const __m = __statusPillMeta(p?.status)}{#if p?.interactive}<button type="button" onclick={p?.onClick} class={cn(__m.cls, 'cursor-pointer', p?.cls)}>{__m.label}</button>{:else}<span class={cn(__m.cls, p?.cls)}>{__m.label}</span>{/if}{/snippet}
{#snippet __prim_ToolChip(p: any)}<span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p?.cls)}>{p?.label ?? p?.tool ?? ''}</span>{/snippet}
{#snippet __sub_TaskCardView(__p: any)}{@const task = __p?.["task"]}{@const formatCost = __p?.["formatCost"]}{@const isOverlay = __p?.["isOverlay"]}{@const isDragging = __p?.["isDragging"]}{@const agents = __p?.["agents"]}{@const quickOpen = __p?.["quickOpen"]}{@const onToggleQuick = __p?.["onToggleQuick"]}{@const onQuickAssign = __p?.["onQuickAssign"]}<div class={cn(
      'group relative rounded-[9px] bg-[var(--surface)] px-3 py-2.5 transition-shadow duration-150 select-none',
      isOverlay
        ? 'scale-[1.015] cursor-grabbing'
        : isDragging
          ? 'opacity-30'
          : 'cursor-grab shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] active:cursor-grabbing'
    )} style={__agStyle(isOverlay ? { boxShadow: 'var(--shadow-drag)' } : undefined, null)}><div class="flex items-start gap-1.5">{@render __lucideIcon("GripVertical", { "cls": "mt-[3px] h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] opacity-40 transition-opacity group-hover:opacity-80" })}<div class="min-w-0 flex-1"><div class="text-[12.5px] font-medium leading-snug text-[var(--fg)]">{task.title}</div><div class="mt-1.5 flex items-center justify-between gap-2"><div class="font-mono-num flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--fg-subtle)]">{@render __prim_ToolBadgeCluster({ "tools": task.tools, "size": "xs", "withTooltips": !isOverlay })}<span>~{task.estimatedMin}m</span><span>·</span><span>{formatCost(task.estimatedCost)}</span></div>{#if !isOverlay && onToggleQuick}<button type="button" onclick={(e) => {
                e.stopPropagation();
                onToggleQuick();
              }} class="inline-flex cursor-pointer items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 opacity-0 transition-opacity hover:bg-sky-500/10 group-hover:opacity-100 focus:opacity-100 dark:text-sky-400">Assign
              {@render __lucideIcon("ArrowRight", { "cls": "h-2.5 w-2.5" })}</button>{/if}</div></div></div><div class={cn("ag-fold-grid", ({ "open": Boolean(!isOverlay && quickOpen && agents && onQuickAssign) }).cls)} data-open={({ "open": Boolean(!isOverlay && quickOpen && agents && onQuickAssign) }).open ? "true" : "false"}><div class={cn("ag-fold-inner", ({ "open": Boolean(!isOverlay && quickOpen && agents && onQuickAssign) }).innerClassName)}>{#if agents && onQuickAssign}<div class="mt-2 flex flex-wrap gap-1 border-t border-[var(--hairline)] pt-2">{#each (agents || []) as a}<button type="button" onclick={(e) => {
                e.stopPropagation();
                onQuickAssign(a.id);
              }} class="cursor-pointer rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-sky-500/10 hover:text-sky-700 dark:hover:text-sky-300">{a.name}</button>{/each}</div>{/if}</div></div></div>{/snippet}
{#snippet __sub_DraggableTaskItem(__p: any)}{@const task = __p?.["task"]}{@const formatCost = __p?.["formatCost"]}{@const agents = __p?.["agents"]}{@const quickOpen = __p?.["quickOpen"]}{@const onToggleQuick = __p?.["onToggleQuick"]}{@const onQuickAssign = __p?.["onQuickAssign"]}{@const __sd_6 = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: null as string | null },
  })}{@const attributes = (__sd_6 as any).attributes}{@const listeners = (__sd_6 as any).listeners}{@const setNodeRef = (__sd_6 as any).setNodeRef}{@const isDragging = (__sd_6 as any).isDragging}<div bind:this={setNodeRef.current} {...__svSpread(listeners)} {...__svSpread(attributes)} style={__agStyle(null, { opacity: 1, y: 0 })}>{@render __sub_TaskCardView({ "task": task, "formatCost": formatCost, "isDragging": isDragging, "agents": agents, "quickOpen": quickOpen, "onToggleQuick": onToggleQuick, "onQuickAssign": onQuickAssign })}</div>{/snippet}
{#snippet __sub_DraggableQueuedPill(__p: any)}{@const task = __p?.["task"]}{@const agentId = __p?.["agentId"]}{@const onUnassign = __p?.["onUnassign"]}{@const __sd_3 = useDraggable({
    id: task.id,
    data: { task, sourceAgentId: agentId },
  })}{@const attributes = (__sd_3 as any).attributes}{@const listeners = (__sd_3 as any).listeners}{@const setNodeRef = (__sd_3 as any).setNodeRef}{@const isDragging = (__sd_3 as any).isDragging}<span bind:this={setNodeRef.current} {...__svSpread(listeners)} {...__svSpread(attributes)} class="inline-flex cursor-grab items-center gap-1 rounded-[6px] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors hover:text-[var(--fg)] active:cursor-grabbing" style={__agStyle(null, { opacity: isDragging ? 0.3 : 1, scale: 1 })}>{@render __prim_ToolBadgeCluster({ "tools": task.tools?.slice(0, 1), "size": "xs", "withTooltips": false })}<span>{task.title}</span>{#if onUnassign}<button type="button" onclick={(e) => {
            e.stopPropagation();
            onUnassign();
          }} class="relative ml-0.5 cursor-pointer rounded p-0.5 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label={`Return ${task.title} to unassigned`}>{@render __lucideIcon("X", { "cls": "h-2.5 w-2.5" })}</button>{/if}</span>{/snippet}
{#snippet __sub_DroppableAgentCard(__p: any)}{@const agent = __p?.["agent"]}{@const draggingTask = __p?.["draggingTask"]}{@const draggingSourceAgentId = __p?.["draggingSourceAgentId"]}{@const isActiveDropTarget = __p?.["isActiveDropTarget"]}{@const now = __p?.["now"]}{@const formatCost = __p?.["formatCost"]}{@const onUnassignTask = __p?.["onUnassignTask"]}{@const __sd_7 = useDroppable({ id: agent.id })}{@const setNodeRef = (__sd_7 as any).setNodeRef}{@const isOver = (__sd_7 as any).isOver}{@const isDifferentTarget = draggingTask && draggingSourceAgentId !== agent.id}{@const highlighted = Boolean((isOver || isActiveDropTarget) && isDifferentTarget)}{@const busyMin = getAgentBusyMinutes(agent)}{@const isFree = busyMin === 0}{@const previewBusyMin = draggingTask ? busyMin + draggingTask.estimatedMin : busyMin}<div bind:this={setNodeRef.current} class={cn(
        'rounded-[9px] px-3.5 py-2.5 transition-[background-color,box-shadow] duration-150',
        highlighted
          ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.55)] dark:bg-sky-400/[0.09]'
          : 'bg-[var(--surface-subtle)]'
      )}><div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2.5"><span class="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--surface)] text-[10px] font-semibold tracking-tight text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{initialsOf(agent.name)}</span><div><div class="text-[12.5px] font-medium leading-tight text-[var(--fg)]">{agent.name}</div><div class="text-[10.5px] text-[var(--fg-subtle)]">{agent.model}</div></div></div>{#if highlighted && draggingTask}<span class="font-mono-num inline-flex items-center gap-1 rounded-full bg-sky-500/12 px-2 py-0.5 text-[10.5px] font-medium text-sky-700 dark:text-sky-300">+{formatCost(draggingTask.estimatedCost)}· until{' '}{formatFinishClock(now, previewBusyMin)}</span>{:else}{#if isFree}<span class="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">Free
          </span>{:else}<span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Busy until {formatFinishClock(now, busyMin)}</span>{/if}{/if}</div>{#if (agent.activeTask || agent.queuedTasks.length > 0 || highlighted)}<div class="mt-2 flex flex-wrap items-center gap-1.5">{#if agent.activeTask}<span class="inline-flex items-center gap-1.5 rounded-[6px] bg-sky-500/[0.08] px-2 py-1 text-[11px] font-medium text-sky-800 dark:bg-sky-400/12 dark:text-sky-200">{@render __prim_SpinnerRing({ "cls": "h-2.5 w-2.5 text-sky-500" })}<span>{agent.activeTask.title}</span></span>{/if}{#each (agent.queuedTasks || []) as qt}{@render __sub_DraggableQueuedPill({ "task": qt, "agentId": agent.id, "onUnassign": onUnassignTask ? () => onUnassignTask(qt.id, agent.id) : undefined })}{/each}{#if highlighted && draggingTask}<span class="inline-flex items-center gap-1 rounded-[6px] border border-dashed border-sky-400/70 bg-sky-500/[0.07] px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300" style={__agStyle(null, { opacity: 1, scale: 1 })}>+ {draggingTask.title}</span>{/if}</div>{/if}</div>{/snippet}

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-baseline gap-2"><span class="inline-flex items-center gap-1.5 text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">{@render __lucideIcon("LayoutGrid", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}Delegate
              </span><span class="text-[12px] text-[var(--fg-subtle)]">{autoAssign
                  ? 'New tasks route to the first free agent'
                  : 'Drag tasks onto or between agents'}</span></div><div class="inline-flex items-center gap-2 select-none"><span class="text-[12px] text-[var(--fg-muted)]">Auto</span>{@render __prim_SpringSwitch({ "checked": autoAssign, "onCheckedChange": onAutoAssignChange, "aria-label": "Auto assign tasks" })}</div></div><div class="grid flex-1 grid-cols-1 gap-4 md:grid-cols-12"><div bind:this={setUnassignedDropRef.current} class={cn(
                'flex flex-col rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 md:col-span-5',
                returningToUnassigned
                  ? 'bg-sky-500/[0.06] shadow-[0_0_0_1.5px_rgba(56,189,248,0.5)]'
                  : 'bg-[var(--surface-subtle)]'
              )}><div class="mb-2.5 flex items-center justify-between px-0.5"><span class="text-[11.5px] font-medium text-[var(--fg-muted)]">Unassigned</span><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{@render __prim_AnimatedCount({ "value": unassigned.length })}</span></div><div class="flex flex-1 flex-col gap-2">{#if unassigned.length === 0}<div class="flex flex-1 flex-col items-center justify-center rounded-[8px] border border-dashed border-[var(--hairline-strong)] py-8 text-center" style={__agStyle(null, { opacity: 1 })}>{@render __lucideIcon("CheckCircle2", { "cls": "mb-1.5 h-4 w-4 text-emerald-500/80" })}<p class="text-[12px] text-[var(--fg-subtle)]">{returningToUnassigned ? 'Drop to unassign' : 'Everything is handed out'}</p></div>{:else}{#each (unassigned || []) as task}{@render __sub_DraggableTaskItem({ "task": task, "formatCost": formatCost, "agents": agents, "quickOpen": quickAssignTaskId === task.id, "onToggleQuick": () =>
                          setQuickAssignTaskId((prev) => (prev === task.id ? null : task.id)), "onQuickAssign": (agentId) => {
                          onAssignTask(task.id, agentId);
                          setQuickAssignTaskId(null);
                        } })}{/each}{/if}</div>{#if onAddTask}<form onsubmit={handleAddSubmit} class="mt-2.5 flex items-center gap-1.5"><input type="text" value={newTaskTitle} oninput={(e) => setNewTaskTitle(e.target.value)} placeholder="+ New task..." class="min-w-0 flex-1 rounded-[7px] bg-[var(--surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] outline-none focus:ring-2 focus:ring-sky-500/30" />{#if newTaskTitle.trim()}<button type="submit" class="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950" aria-label="Add task">{@render __lucideIcon("Plus", { "cls": "h-3.5 w-3.5" })}</button>{/if}</form>{/if}</div><div class="flex flex-col md:col-span-7"><div class="mb-2.5 flex items-center justify-between px-0.5 text-[11.5px]"><span class="font-medium text-[var(--fg-muted)]">Agents</span><span class="font-mono-num text-[var(--fg-subtle)]">{@render __prim_AnimatedCost({ "value": totalQueueCost })}in queues
                </span></div><div class="flex flex-1 flex-col gap-2">{#each (agents || []) as agent}{@render __sub_DroppableAgentCard({ "agent": agent, "draggingTask": activeDrag?.task, "draggingSourceAgentId": activeDrag?.sourceAgentId ?? null, "isActiveDropTarget": overZoneId === agent.id, "now": now, "formatCost": formatCost, "onUnassignTask": onUnassignTask })}{/each}</div></div></div></div>{#if activeDrag}{@render __sub_TaskCardView({ "task": activeDrag.task, "formatCost": formatCost, "isOverlay": true })}{/if}

<style>

:host, .ag-root {
  --canvas: #f8f9fb;
  --stage: #f3f4f7;
  --surface: #ffffff;
  --surface-elevated: #ffffff;
  --surface-subtle: rgba(15, 23, 42, 0.028);
  --surface-muted: rgba(15, 23, 42, 0.052);
  --surface-hover: rgba(15, 23, 42, 0.044);
  --chart-tile: rgba(15, 23, 42, 0.04);
  --fg: rgba(15, 23, 42, 0.89);
  --fg-strong: #0c1220;
  --fg-muted: rgba(15, 23, 42, 0.62);
  --fg-subtle: rgba(15, 23, 42, 0.49);
  --hairline: rgba(15, 23, 42, 0.076);
  --hairline-strong: rgba(15, 23, 42, 0.14);
  --accent-sky: #0190fe;
  --accent-emerald: #1e9e68;
  --accent-amber: #d97706;
  --accent-rose: #e5484d;
  --accent-violet: #6b5bc6;
  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);
  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  color: var(--fg);
  box-sizing: border-box;
}
*, *::before, *::after { box-sizing: border-box; }
button, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }
.surface-frame {
  background: var(--surface);
  border-radius: 14px;
  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);
}
.surface-inset {
  background: var(--surface-subtle);
  border-radius: 8px;
  box-shadow: inset 0 0 0 0.5px var(--hairline);
}
.font-mono-num {
  font-variant-numeric: tabular-nums lining-nums;
  font-feature-settings: "tnum" 1;
}
.font-mono-code {
  font-family: ui-monospace, "JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace;
  font-variant-numeric: tabular-nums;
}
.ag-fold-grid {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;
}
.ag-fold-grid[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.ag-fold-inner { overflow: hidden; min-height: 0; }
@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }
.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }


</style>
