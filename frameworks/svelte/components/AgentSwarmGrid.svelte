<script lang="ts">
let { class: className = '' }: { class?: string } = $props();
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
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Minus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Cpu = "Cpu";
const Minus = "Minus";
const Pause = "Pause";
const Play = "Play";
const Plus = "Plus";
const X = "X";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
type WorkerState = 'active' | 'idle' | 'done' | 'standby';
interface WorkerBlueprint {
  id: string;
  shard: string;
  model: string;
  tools: ToolKind[];
  baseLatencyMs: number;
  baseTokSec: number;
}
interface ComputedWorker extends WorkerBlueprint {
  state: WorkerState;
  load: number;
  tokSec: number;
  latencyMs: number;
  completedJobs: number;
}
const WORKER_BLUEPRINTS: WorkerBlueprint[] = [
  { id: 'w-01', shard: 'Index A1', model: 'Flash 3.8', tools: ['search', 'database'], baseLatencyMs: 118, baseTokSec: 184 },
  { id: 'w-02', shard: 'Index A2', model: 'Flash 3.8', tools: ['search', 'doc'], baseLatencyMs: 126, baseTokSec: 172 },
  { id: 'w-03', shard: 'Parse B1', model: 'Haiku 4.5', tools: ['code', 'terminal'], baseLatencyMs: 142, baseTokSec: 196 },
  { id: 'w-04', shard: 'Parse B2', model: 'Haiku 4.5', tools: ['code', 'github'], baseLatencyMs: 134, baseTokSec: 204 },
  { id: 'w-05', shard: 'Embed C1', model: 'Flash 3.8', tools: ['database', 'sparkle'], baseLatencyMs: 96, baseTokSec: 238 },
  { id: 'w-06', shard: 'Embed C2', model: 'Flash 3.8', tools: ['database', 'chart'], baseLatencyMs: 104, baseTokSec: 221 },
  { id: 'w-07', shard: 'Verify D1', model: 'Sonnet 5.5', tools: ['shield', 'code'], baseLatencyMs: 188, baseTokSec: 148 },
  { id: 'w-08', shard: 'Verify D2', model: 'Sonnet 5.5', tools: ['terminal', 'shield'], baseLatencyMs: 176, baseTokSec: 156 },
  { id: 'w-09', shard: 'Diff E1', model: 'Haiku 4.5', tools: ['github', 'doc'], baseLatencyMs: 131, baseTokSec: 188 },
  { id: 'w-10', shard: 'Diff E2', model: 'Haiku 4.5', tools: ['code', 'sheet'], baseLatencyMs: 129, baseTokSec: 191 },
  { id: 'w-11', shard: 'Synth F1', model: 'Sonnet 5.5', tools: ['doc', 'sparkle'], baseLatencyMs: 164, baseTokSec: 162 },
  { id: 'w-12', shard: 'Synth F2', model: 'Sonnet 5.5', tools: ['chart', 'slack'], baseLatencyMs: 158, baseTokSec: 169 },
];
function mapToNodeStatus(state: WorkerState): AgentNodeStatus {
  if (state === 'active') return 'running';
  if (state === 'done') return 'done';
  if (state === 'standby') return 'stopped';
  return 'queued';
}
let tick = $state(2);
const setTick = (__next: any) => { tick = typeof __next === 'function' ? __next(tick) : __next; };
let paused = $state(false);
const setPaused = (__next: any) => { paused = typeof __next === 'function' ? __next(paused) : __next; };
let capacity = $state<6 | 12>(12);
const setCapacity = (__next: any) => { capacity = typeof __next === 'function' ? __next(capacity) : __next; };
let selectedId = $state<string | null>(null);
const setSelectedId = (__next: any) => { selectedId = typeof __next === 'function' ? __next(selectedId) : __next; };
const workers = $derived.by(() => ((() => {
    return WORKER_BLUEPRINTS.map((bp, idx) => {
      if (idx >= capacity) {
        return {
          ...bp,
          state: 'standby',
          load: 0,
          tokSec: 0,
          latencyMs: 0,
          completedJobs: 4 + (idx % 3),
        };
      }

      const waveHead = tick % capacity;
      const dist = (idx - waveHead + capacity) % capacity;
      const activeSpan = capacity === 12 ? 4 : 3;
      const doneSpan = capacity === 12 ? 5 : 2;

      let state: WorkerState;
      let load: number;

      if (dist < activeSpan) {
        state = 'active';
        const peak = 88 - dist * 11 + ((tick + idx * 3) % 9);
        load = Math.min(98, Math.max(46, peak));
      } else if (dist < activeSpan + doneSpan) {
        state = 'done';
        load = 100;
      } else {
        state = 'idle';
        load = 10 + ((idx * 7 + tick * 2) % 12);
      }

      const tokSec =
        state === 'active'
          ? Math.round(bp.baseTokSec * (0.85 + (load / 100) * 0.28))
          : state === 'done'
            ? bp.baseTokSec
            : 0;

      const latencyMs =
        state === 'active'
          ? bp.baseLatencyMs + ((tick * 11 + idx * 7) % 24)
          : state === 'done'
            ? bp.baseLatencyMs
            : 0;

      const completedJobs = 6 + ((idx * 2 + Math.floor((tick + idx) / 3)) % 9);

      return {
        ...bp,
        state,
        load,
        tokSec,
        latencyMs,
        completedJobs,
      };
    });
  })()));
const counts = $derived.by(() => ((() => {
    let active = 0;
    let done = 0;
    let idle = 0;
    let totalTokSec = 0;
    for (const w of workers) {
      if (w.state === 'active') {
        active += 1;
        totalTokSec += w.tokSec;
      } else if (w.state === 'done') {
        done += 1;
      } else if (w.state === 'idle') {
        idle += 1;
      }
    }
    return { active, done, idle, totalTokSec };
  })()));
const selectedWorker = $derived.by(() => ((workers.find((w) => w.id === selectedId) ?? null)));
$effect(() => { void ([paused]); return (() => {
    if (paused) return;
    const interval = window.setInterval(() => {
      setTick((t) => (t + 1) % 16);
    }, 1250);
    return () => window.clearInterval(interval);
  })(); });
function __svlist_0() {
  return (workers || []).map((worker: any, idx: number) => {
            const isSelected = worker.id === selectedId;
            const isActive = worker.state === 'active';
            const isDone = worker.state === 'done';
            const isStandby = worker.state === 'standby';

            return { __br: 0, worker, idx, isSelected, isActive, isDone, isStandby };
          });
}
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Cpu", { "cls": "h-3.5 w-3.5 text-sky-500" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Swarm Grid
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· {@render __prim_AnimatedCount({ "value": counts.active })}active / {capacity}pool
            </span></div><div class="flex items-center gap-1.5"><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": () => setCapacity((c) => (c === 12 ? 6 : 12)) })}>{#if capacity === 12}{@render __lucideIcon("Minus", { "cls": "h-3 w-3" })}Scale down
                {:else}{@render __lucideIcon("Plus", { "cls": "h-3 w-3" })}Scale up
                {/if}</button><button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": () => setPaused((p) => !p), "aria-pressed": paused })}>{#if paused}{@render __lucideIcon("Play", { "cls": "h-3 w-3" })}Resume
                {:else}{@render __lucideIcon("Pause", { "cls": "h-3 w-3" })}Pause
                {/if}</button></div></div><div class="grid grid-cols-3 gap-1.5 sm:grid-cols-4">{#each __svlist_0() as __r_1}{@const worker = __r_1.worker}{@const idx = __r_1.idx}{@const isSelected = __r_1.isSelected}{@const isActive = __r_1.isActive}{@const isDone = __r_1.isDone}{@const isStandby = __r_1.isStandby}<button type="button" onclick={() => setSelectedId((curr) => (curr === worker.id ? null : worker.id))} class={cn(
                  'relative flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-[background-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isSelected
                    ? 'bg-[var(--surface-hover)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.45)]'
                    : isActive
                      ? 'bg-[var(--surface-subtle)] shadow-[inset_0_0_0_0.5px_var(--hairline-strong)] hover:bg-[var(--surface-hover)]'
                      : 'bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)]'
                )} style={__agStyle(null, { opacity: isStandby ? 0.48 : 1, y: 0 })}><div class="flex items-center justify-between gap-1"><span class="font-mono-code text-[11px] font-medium text-[var(--fg)]">{worker.id}</span>{#if isActive}{@render __prim_RaySpinner({ "size": 12, "cls": "text-sky-500" })}{:else}{#if isDone}{@render __prim_DrawCheckCircle({ "checked": true, "size": 13, "cls": "bg-emerald-500 dark:bg-emerald-500" })}{:else}<span class={cn(
                        'h-1.5 w-1.5 rounded-full',
                        isStandby
                          ? 'bg-zinc-300 dark:bg-zinc-700'
                          : 'bg-zinc-400/70 dark:bg-zinc-500/70'
                      )}></span>{/if}{/if}</div><div class="mt-1 flex items-center justify-between gap-1"><span class="truncate text-[10.5px] text-[var(--fg-muted)]">{isStandby ? 'Standby' : worker.shard}</span><span class="font-mono-num text-[10px] text-[var(--fg-subtle)]">{isStandby ? '—' : `${worker.load}%`}</span></div><div class="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                      'h-full origin-left rounded-full transition-colors duration-200',
                      isActive
                        ? 'bg-sky-500/90'
                        : isDone
                          ? 'bg-emerald-500/75'
                          : 'bg-zinc-400/35 dark:bg-zinc-500/35'
                    )} style={__agStyle(null, { scaleX: worker.load / 100 })}></div></div></button>{/each}</div><div class={cn("ag-fold-grid", ({ "open": selectedWorker !== null }).cls)} data-open={({ "open": selectedWorker !== null }).open ? "true" : "false"}><div class={cn("ag-fold-inner", ({ "open": selectedWorker !== null }).innerClassName)}>{#if selectedWorker}<div class="surface-inset mt-3 p-3"><div class="flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--fg)]">{selectedWorker.id}</span><span class="text-[12px] font-medium text-[var(--fg)]">{selectedWorker.shard}</span><span class="text-[11px] text-[var(--fg-subtle)]">{selectedWorker.model}</span>{@render __prim_ToolBadgeCluster({ "tools": selectedWorker.tools, "size": "xs" })}</div><div class="flex items-center gap-1.5">{@render __prim_StatusPill({ "status": mapToNodeStatus(selectedWorker.state) })}{@render __prim_CopyMorphButton({ "text": `${selectedWorker.id}:${selectedWorker.shard}`, "size": "xs" })}<button type="button" onclick={() => setSelectedId(null)} aria-label="Close telemetry" class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{@render __lucideIcon("X", { "cls": "h-3 w-3" })}</button></div></div><div class="mt-2.5 grid grid-cols-4 gap-2 border-t border-[var(--hairline)] pt-2"><div class="flex flex-col"><span class="text-[10px] text-[var(--fg-subtle)]">Load</span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": selectedWorker.load, "suffix": "%" })}</span></div><div class="flex flex-col"><span class="text-[10px] text-[var(--fg-subtle)]">Throughput</span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": selectedWorker.tokSec, "suffix": " t/s" })}</span></div><div class="flex flex-col"><span class="text-[10px] text-[var(--fg-subtle)]">Latency</span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": selectedWorker.latencyMs, "suffix": " ms" })}</span></div><div class="flex flex-col"><span class="text-[10px] text-[var(--fg-subtle)]">Shards done</span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": selectedWorker.completedJobs })}</span></div></div></div>{/if}</div></div><div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11.5px]"><div class="flex items-center gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full bg-sky-500"></span>{@render __prim_AnimatedCount({ "value": counts.active })}active
            </span><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>{@render __prim_AnimatedCount({ "value": counts.done })}done
            </span><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full bg-zinc-400"></span>{@render __prim_AnimatedCount({ "value": counts.idle })}idle
            </span></div><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{@render __prim_AnimatedCount({ "value": counts.totalTokSec, "suffix": " tok/s" })}</span></div></div>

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

.w-01 { width:4px }
.w-02 { width:8px }
.w-03 { width:12px }
.w-04 { width:16px }
.w-05 { width:20px }
.w-06 { width:24px }
.w-07 { width:28px }
.w-08 { width:32px }
.w-09 { width:36px }
.w-10 { width:40px }
.w-11 { width:44px }
.w-12 { width:48px }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-4 { margin-bottom:16px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-sky-500 { color:#0ea5e9 }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.gap-1\.5 { gap:6px }
.h-3 { height:12px }
.w-3 { width:12px }
.grid { display:grid }
.grid-cols-3 { grid-template-columns:repeat(3, minmax(0, 1fr)) }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.rounded-\[8px\] { border-radius:8px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.duration-150 { transition-duration:150ms }
.outline-none { outline:none }
.bg-\[var\(--surface-hover\)\] { background-color:var(--surface-hover) }
.shadow-\[inset_0_0_0_1px_rgba\(14\,165\,233\,0\.45\)\] { box-shadow:inset 0 0 0 1px rgba(14,165,233,0.45) }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.shadow-\[inset_0_0_0_0\.5px_var\(--hairline-strong\)\] { box-shadow:inset 0 0 0 0.5px var(--hairline-strong) }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.gap-1 { gap:4px }
.text-\[11px\] { font-size:11px }
.bg-emerald-500 { background-color:#10b981 }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.rounded-full { border-radius:9999px }
.bg-zinc-300 { background-color:#d4d4d8 }
.bg-zinc-400\/70 { background-color:rgba(161, 161, 170, 0.7) }
.mt-1 { margin-top:4px }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.text-\[10\.5px\] { font-size:10.5px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[10px\] { font-size:10px }
</style>
