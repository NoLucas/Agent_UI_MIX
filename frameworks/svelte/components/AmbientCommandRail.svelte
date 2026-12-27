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
  "Archive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Tag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Undo2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Archive = "Archive";
const Layers = "Layers";
const Pause = "Pause";
const Play = "Play";
const RotateCcw = "RotateCcw";
const Tag = "Tag";
const Undo2 = "Undo2";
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
interface AgentRunRow {
  id: string;
  name: string;
  task: string;
  status: AgentNodeStatus;
  tools: ToolKind[];
  tags: string[];
  durationSec: number;
  cost: number;
}
interface UndoSnapshot {
  message: string;
  runs: AgentRunRow[];
  selectedIds: string[];
}
const INITIAL_RUNS: AgentRunRow[] = [
  {
    id: 'run-01',
    name: 'billing-reconcile-04',
    task: 'Match Stripe payouts against Postgres ledger',
    status: 'running',
    tools: ['stripe', 'database'],
    tags: ['prod'],
    durationSec: 142,
    cost: 0.42,
  },
  {
    id: 'run-02',
    name: 'pr-review-worker-12',
    task: 'Audit migration safety on PR #1842',
    status: 'running',
    tools: ['github', 'code'],
    tags: ['ci'],
    durationSec: 68,
    cost: 0.19,
  },
  {
    id: 'run-03',
    name: 'support-triage-eu',
    task: 'Draft replies for 9 enterprise billing tickets',
    status: 'needs-you',
    tools: ['mail', 'crm'],
    tags: ['queue'],
    durationSec: 215,
    cost: 0.31,
  },
  {
    id: 'run-04',
    name: 'schema-drift-audit',
    task: 'Compare staging views with production schema',
    status: 'done',
    tools: ['database', 'terminal'],
    tags: [],
    durationSec: 94,
    cost: 0.14,
  },
  {
    id: 'run-05',
    name: 'docs-sync-pipeline',
    task: 'Refresh OpenAPI examples from SDK exports',
    status: 'stopped',
    tools: ['doc', 'github'],
    tags: ['docs'],
    durationSec: 51,
    cost: 0.08,
  },
];
const AVAILABLE_TAGS = ['priority', 'audited', 'canary'] as const;
const lastClickedIndexRef: { current: any } = $state({ current: null });
const containerRef: { current: any } = $state({ current: null });
let runs = $state<AgentRunRow[]>(INITIAL_RUNS);
const setRuns = (__next: any) => { runs = typeof __next === 'function' ? __next(runs) : __next; };
let selectedIds = $state<string[]>(['run-01', 'run-02']);
const setSelectedIds = (__next: any) => { selectedIds = typeof __next === 'function' ? __next(selectedIds) : __next; };
let tagMenuOpen = $state(false);
const setTagMenuOpen = (__next: any) => { tagMenuOpen = typeof __next === 'function' ? __next(tagMenuOpen) : __next; };
let undoState = $state<UndoSnapshot | null>(null);
const setUndoState = (__next: any) => { undoState = typeof __next === 'function' ? __next(undoState) : __next; };
let lastUndoMsg = $state('');
const setLastUndoMsg = (__next: any) => { lastUndoMsg = typeof __next === 'function' ? __next(lastUndoMsg) : __next; };
const selectedSet = $derived(new Set(selectedIds));
const selectedRuns = $derived(runs.filter((r) => selectedSet.has(r.id)));
const selectedCount = $derived(selectedRuns.length);
const allSelected = $derived(runs.length > 0 && selectedCount === runs.length);
const allSelectedStopped = $derived(selectedCount > 0 && selectedRuns.every((r) => r.status === 'stopped'));
const toggleRow = (id: string, index: number, shiftKey: boolean) => {
    if (shiftKey && lastClickedIndexRef.current !== null) {
      const start = Math.min(lastClickedIndexRef.current, index);
      const end = Math.max(lastClickedIndexRef.current, index);
      const rangeIds = runs.slice(start, end + 1).map((r) => r.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...rangeIds])));
      return;
    }

    lastClickedIndexRef.current = index;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(runs.map((r) => r.id));
    }
  };
const recordUndo = (snapshot: UndoSnapshot) => {
    setLastUndoMsg(snapshot.message);
    setUndoState(snapshot);
  };
const handlePauseOrResume = () => {
    if (selectedCount === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: allSelectedStopped
        ? `Resumed ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`
        : `Paused ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`,
      runs,
      selectedIds,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.has(run.id)) return run;
        return { ...run, status: allSelectedStopped ? 'running' : 'stopped' };
      })
    );
    recordUndo(prevSnapshot);
  };
const handleApplyTag = (tag: string) => {
    if (selectedCount === 0) return;
    const allHaveTag = selectedRuns.every((r) => r.tags.includes(tag));
    const prevSnapshot: UndoSnapshot = {
      message: allHaveTag
        ? `Removed "${tag}" from ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`
        : `Tagged ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'} with "${tag}"`,
      runs,
      selectedIds,
    };

    setRuns((prev) =>
      prev.map((run) => {
        if (!selectedSet.has(run.id)) return run;
        const nextTags = allHaveTag
          ? run.tags.filter((t) => t !== tag)
          : Array.from(new Set([...run.tags, tag]));
        return { ...run, tags: nextTags };
      })
    );
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };
const handleArchive = () => {
    if (selectedCount === 0) return;
    const prevSnapshot: UndoSnapshot = {
      message: `Archived ${selectedCount} ${selectedCount === 1 ? 'run' : 'runs'}`,
      runs,
      selectedIds,
    };

    setRuns((prev) => prev.filter((run) => !selectedSet.has(run.id)));
    setSelectedIds([]);
    setTagMenuOpen(false);
    recordUndo(prevSnapshot);
  };
const handleUndo = () => {
    if (!undoState) return;
    setRuns(undoState.runs);
    setSelectedIds(undoState.selectedIds);
    setUndoState(null);
  };
const handleResetDemo = () => {
    setRuns(INITIAL_RUNS);
    setSelectedIds([]);
    setUndoState(null);
  };
const isMutated = $derived(runs.length !== INITIAL_RUNS.length ||
    runs.some(
      (r, idx) =>
        INITIAL_RUNS[idx]?.id !== r.id ||
        INITIAL_RUNS[idx]?.status !== r.status ||
        INITIAL_RUNS[idx]?.tags.join(',') !== r.tags.join(',')
    ));
$effect(() => { return (() => {
    const node = containerRef.current;
    if (!node) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key === 'escape' && selectedCount > 0) {
        e.preventDefault();
        setSelectedIds([]);
        setTagMenuOpen(false);
      } else if (key === 'p' && selectedCount > 0) {
        e.preventDefault();
        handlePauseOrResume();
      } else if (key === 't' && selectedCount > 0) {
        e.preventDefault();
        handleApplyTag('priority');
      } else if (key === 'e' && selectedCount > 0) {
        e.preventDefault();
        handleArchive();
      } else if (key === 'z' && undoState) {
        e.preventDefault();
        handleUndo();
      }
    };

    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
  })(); });
function __svlist_0() {
  return (runs || []).map((run: any, idx: number) => {
                const checked = selectedSet.has(run.id);
                return { __br: 0, run, idx, checked };
              });
}
function __svlist_1() {
  return (AVAILABLE_TAGS || []).map((tag: any, __idx: number) => {
                        const applied = selectedRuns.every((r) => r.tags.includes(tag));
                        return { __br: 0, tag, applied, __idx };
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

<div bind:this={containerRef.current} tabIndex={-1} class={cn(
        'surface-frame relative flex flex-col p-5 pb-6 outline-none',
        className
      )}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Layers", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Runs &amp; Ambient Rail
          </span><span class="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">{@render __prim_AnimatedCount({ "value": runs.length })}active
          </span></div><div class="flex items-center gap-1.5"><button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": toggleAll, "disabled": runs.length === 0 })}>{allSelected ? 'Clear all' : 'Select all'}</button>{#if isMutated}<button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Reset
            </button>{/if}</div></div><div class={cn("ag-fold-grid", ({ "open": Boolean(undoState) }).cls)} data-open={({ "open": Boolean(undoState) }).open ? "true" : "false"}><div class={cn("ag-fold-inner", ({ "open": Boolean(undoState) }).innerClassName)}><div class="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[12px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span class="truncate">{undoState?.message ?? lastUndoMsg}</span><div class="flex shrink-0 items-center gap-1.5"><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": handleUndo }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": handleUndo })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": handleUndo }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": handleUndo }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": handleUndo }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": handleUndo })}>{@render __lucideIcon("Undo2", { "cls": "h-3 w-3" })}Undo
              <kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({ "cls": "ml-0.5" }).cls)}>Z</kbd></button><button type="button" onclick={() => setUndoState(null)} aria-label="Dismiss notice" class="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{@render __lucideIcon("X", { "cls": "h-3 w-3" })}</button></div></div></div></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="divide-y divide-[var(--hairline)]">{#each __svlist_0() as __r_1}{@const run = __r_1.run}{@const idx = __r_1.idx}{@const checked = __r_1.checked}<div onclick={(e) => toggleRow(run.id, idx, e.shiftKey)} role="checkbox" aria-checked={checked} tabIndex={0} onkeydown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        toggleRow(run.id, idx, e.shiftKey);
                      }
                    }} class={cn(
                      'group flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5 transition-colors duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                      checked
                        ? 'bg-sky-500/[0.06] dark:bg-sky-400/[0.08]'
                        : 'hover:bg-[var(--surface-hover)]'
                    )} style={__agStyle(null, { opacity: 1, y: 0 })}><div class="flex min-w-0 items-center gap-2.5"><span aria-hidden="true" class={cn(
                          'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150',
                          checked
                            ? 'bg-zinc-900 text-white shadow-none dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong)] group-hover:shadow-[0_0_0_1px_rgba(113,113,122,0.5)]'
                        )}>{#if checked}{@render __prim_AnimatedCheck({ "cls": "h-2.5 w-2.5" })}{/if}</span><div class="min-w-0"><div class="flex flex-wrap items-center gap-1.5"><span class="font-mono-code truncate text-[12px] font-medium text-[var(--fg)]">{run.name}</span>{@render __prim_ToolBadgeCluster({ "tools": run.tools, "size": "xs", "withTooltips": false })}{#each (run.tags || []) as tag}<span class={cn(
                                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                                tag === 'priority'
                                  ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
                              )}>{tag}</span>{/each}</div><p class="mt-0.5 truncate text-[11.5px] text-[var(--fg-subtle)]">{run.task}</p></div></div><div class="flex shrink-0 items-center gap-2.5">{@render __prim_StatusPill({ "status": run.status })}<div class="font-mono-num hidden text-right text-[11px] text-[var(--fg-subtle)] sm:block"><div>{formatDuration(run.durationSec)}</div><div class="text-[10.5px]">{defaultFormatCost(run.cost)}</div></div></div></div>{/each}{#if runs.length === 0}<div class="flex flex-col items-center justify-center px-4 py-8 text-center"><p class="text-[12.5px] font-medium text-[var(--fg)]">All agent runs archived</p><p class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">Use Undo above or restore the sample queue.
                </p><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": handleResetDemo, "cls": "mt-3" })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Restore runs
                </button></div>{/if}</div></div><div class="mt-4 flex min-h-[44px] items-center justify-center">{#if selectedCount > 0}<div class="inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--surface)] px-2 py-1.5" style={__agStyle({ boxShadow: 'var(--shadow-floating)' }, { opacity: 1, y: 0, scale: 1 })}><div class="flex items-center gap-1.5 pl-2 pr-1 text-[12px] font-medium text-[var(--fg)]"><span class="font-mono-num">{@render __prim_AnimatedCount({ "value": selectedCount })}</span><span class="text-[var(--fg-muted)]">selected</span><button type="button" onclick={() => setSelectedIds([])} aria-label="Clear selection" class="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{@render __lucideIcon("X", { "cls": "h-3 w-3" })}</button></div><span aria-hidden="true" class="mx-0.5 h-4 w-px bg-[var(--hairline-strong)]"></span><button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handlePauseOrResume, "cls": "rounded-full px-2.5 text-[var(--fg)]" })}>{#if allSelectedStopped}{@render __lucideIcon("Play", { "cls": "h-3 w-3" })}{:else}{@render __lucideIcon("Pause", { "cls": "h-3 w-3" })}{/if}<span>{allSelectedStopped ? 'Resume' : 'Pause'}</span><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>P</kbd></button><div onclick={({ "open": tagMenuOpen, "onOpenChange": setTagMenuOpen }).onClick} class={({ "open": tagMenuOpen, "onOpenChange": setTagMenuOpen }).cls ?? "inline-block"}><div onclick={({ "asChild": true }).onClick} class={({ "asChild": true }).cls ?? "inline-block"}><button type="button" disabled={({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" }).title} onclick={({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "cls": "rounded-full px-2.5 text-[var(--fg)]" })}>{@render __lucideIcon("Tag", { "cls": "h-3 w-3" })}<span>Tag</span><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>T</kbd></button></div><div onclick={({ "align": "center", "side": "top" }).onClick} class={({ "align": "center", "side": "top" }).cls ?? "inline-block"}><div class="w-full"><div class="mb-2 flex items-center justify-between text-[11px] font-medium text-[var(--fg-subtle)]"><span>Toggle tag on {selectedCount}{selectedCount === 1 ? 'run' : 'runs'}</span><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>T</kbd></div><div class="flex flex-col gap-1">{#each __svlist_1() as __r_2}{@const tag = __r_2.tag}{@const applied = __r_2.applied}<button type="button" onclick={() => handleApplyTag(tag)} class="flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-[12px] text-[var(--fg)] transition-colors duration-150 hover:bg-[var(--surface-hover)]"><span class="flex items-center gap-2"><span class={cn(
                                  'h-1.5 w-1.5 rounded-full',
                                  tag === 'priority'
                                    ? 'bg-amber-500'
                                    : tag === 'audited'
                                      ? 'bg-emerald-500'
                                      : 'bg-sky-500'
                                )}></span>{tag}</span>{#if applied}{@render __prim_AnimatedCheck({ "cls": "h-3 w-3 text-sky-500" })}{/if}</button>{/each}</div></div></div></div><button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handleArchive, "cls": "rounded-full px-2.5 text-[var(--fg)] hover:text-rose-600 dark:hover:text-rose-400" })}>{@render __lucideIcon("Archive", { "cls": "h-3 w-3" })}<span>Archive</span><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>E</kbd></button></div>{:else}<p class="text-[11.5px] text-[var(--fg-subtle)]" style={__agStyle(null, { opacity: 1 })}>Select one or more runs (Shift+click for range) to lift the contextual command rail.
            </p>{/if}</div></div>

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
