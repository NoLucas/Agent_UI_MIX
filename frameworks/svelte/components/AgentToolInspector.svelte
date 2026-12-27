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
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Play = "Play";
const Terminal = "Terminal";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
type InspectorTab = 'args' | 'response' | 'schema';
interface ToolCallEntry {
  id: string;
  name: string;
  server: string;
  tool: ToolKind;
  baseLatencyMs: number;
  payloadSize: string;
  args: string;
  response: string;
  schema: string;
}
const TOOL_CALLS: ToolCallEntry[] = [
  {
    id: 'stripe-prices',
    name: 'stripe.prices.list',
    server: 'mcp://stripe-prod',
    tool: 'stripe',
    baseLatencyMs: 142,
    payloadSize: '1.2 KB',
    args: `{
  "product": "prod_annual_pro",
  "active": true,
  "expand": ["data.tiers"],
  "limit": 3
}`,
    response: `{
  "object": "list",
  "has_more": false,
  "data": [
    { "id": "price_1Q9xAnnual", "unit_amount": 7900, "interval": "month" },
    { "id": "price_1Q9xTeam",   "unit_amount": 14900, "interval": "month" }
  ]
}`,
    schema: `{
  "type": "object",
  "required": ["product"],
  "properties": {
    "product": { "type": "string" },
    "active":  { "type": "boolean", "default": true },
    "limit":   { "type": "integer", "maximum": 100 }
  }
}`,
  },
  {
    id: 'pg-query',
    name: 'postgres.query',
    server: 'mcp://analytics-ro',
    tool: 'database',
    baseLatencyMs: 38,
    payloadSize: '640 B',
    args: `{
  "sql": "SELECT org_id, seats, mrr_cents FROM subscriptions WHERE status = $1 LIMIT 5",
  "params": ["active"],
  "read_only": true
}`,
    response: `{
  "rowCount": 2,
  "executionMs": 11.4,
  "rows": [
    { "org_id": "org_acme",  "seats": 30, "mrr_cents": 118300 },
    { "org_id": "org_north", "seats": 18, "mrr_cents": 54000 }
  ]
}`,
    schema: `{
  "type": "object",
  "required": ["sql"],
  "properties": {
    "sql":       { "type": "string" },
    "params":    { "type": "array", "items": { "type": "string" } },
    "read_only": { "type": "boolean", "const": true }
  }
}`,
  },
  {
    id: 'gh-pr',
    name: 'github.create_pr',
    server: 'mcp://github-app',
    tool: 'github',
    baseLatencyMs: 394,
    payloadSize: '1.8 KB',
    args: `{
  "repo": "acme/billing-core",
  "head": "agent/fix-annual-proration",
  "base": "main",
  "title": "Fix annual coupon stacking order",
  "draft": true
}`,
    response: `{
  "number": 1482,
  "state": "open",
  "draft": true,
  "html_url": "https://github.com/acme/billing-core/pull/1482",
  "checks": "pending"
}`,
    schema: `{
  "type": "object",
  "required": ["repo", "head", "base", "title"],
  "properties": {
    "repo":  { "type": "string", "pattern": "^[^/]+/[^/]+$" },
    "head":  { "type": "string" },
    "base":  { "type": "string" },
    "draft": { "type": "boolean", "default": false }
  }
}`,
  },
];
const TABS: { id: InspectorTab; label: string }[] = [
  { id: 'args', label: 'Args' },
  { id: 'response', label: 'Response' },
  { id: 'schema', label: 'Schema' },
];
const replayTimerRef: { current: any } = $state({ current: null });
let selectedId = $state<string>(TOOL_CALLS[0].id);
const setSelectedId = (__next: any) => { selectedId = typeof __next === 'function' ? __next(selectedId) : __next; };
let activeTab = $state<InspectorTab>('response');
const setActiveTab = (__next: any) => { activeTab = typeof __next === 'function' ? __next(activeTab) : __next; };
let replayingId = $state<string | null>(null);
const setReplayingId = (__next: any) => { replayingId = typeof __next === 'function' ? __next(replayingId) : __next; };
let latencies = $state<Record<string, number>>(() =>
    Object.fromEntries(TOOL_CALLS.map((c) => [c.id, c.baseLatencyMs])));
const setLatencies = (__next: any) => { latencies = typeof __next === 'function' ? __next(latencies) : __next; };
let runCounts = $state<Record<string, number>>(() =>
    Object.fromEntries(TOOL_CALLS.map((c) => [c.id, 1])));
const setRunCounts = (__next: any) => { runCounts = typeof __next === 'function' ? __next(runCounts) : __next; };
const selectedCall = $derived(TOOL_CALLS.find((c) => c.id === selectedId) ?? TOOL_CALLS[0]);
const isReplaying = $derived(replayingId === selectedCall.id);
const currentLatency = $derived(latencies[selectedCall.id] ?? selectedCall.baseLatencyMs);
const currentRuns = $derived(runCounts[selectedCall.id] ?? 1);
const activePayload = $derived(activeTab === 'args'
      ? selectedCall.args
      : activeTab === 'response'
        ? selectedCall.response
        : selectedCall.schema);
const handleReplay = () => {
    if (isReplaying) return;
    const target = selectedCall;
    setReplayingId(target.id);
    if (replayTimerRef.current !== null) window.clearTimeout(replayTimerRef.current);

    replayTimerRef.current = window.setTimeout(() => {
      const jitter = Math.round((Math.random() - 0.45) * target.baseLatencyMs * 0.24);
      const freshLatency = Math.max(14, target.baseLatencyMs + jitter);
      setLatencies((prev) => ({ ...prev, [target.id]: freshLatency }));
      setRunCounts((prev) => ({ ...prev, [target.id]: (prev[target.id] ?? 1) + 1 }));
      setReplayingId(null);
    }, 620);
  };
$effect(() => { void ([]); return (() => {
    return () => {
      if (replayTimerRef.current !== null) window.clearTimeout(replayTimerRef.current);
    };
  })(); });
function __svlist_0() {
  return (TOOL_CALLS || []).map((call: any, __idx: number) => {
            const selected = call.id === selectedCall.id;
            const callLatency = latencies[call.id] ?? call.baseLatencyMs;
            const callRunning = replayingId === call.id;

            return { __br: 0, call, selected, callLatency, callRunning, __idx };
          });
}
function __svlist_1() {
  return (TABS || []).map((tab: any, __idx: number) => {
                const active = activeTab === tab.id;
                return { __br: 0, tab, active, __idx };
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Terminal", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">MCP Tool Inspector
          </span></div><div class="flex items-center gap-2">{@render __prim_StatusPill({ "status": isReplaying ? 'running' : 'done' })}<span class="font-mono-num text-[11.5px] text-[var(--fg-muted)]">{@render __prim_AnimatedCount({ "value": currentLatency, "suffix": "ms" })}</span><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": handleReplay, "disabled": isReplaying })}>{#if isReplaying}{@render __prim_RaySpinner({ "size": 12, "cls": "text-sky-500" })}{:else}{@render __lucideIcon("Play", { "cls": "h-2.5 w-2.5 fill-current" })}{/if}{#if isReplaying}<span class={cn(({ "active": true }).active !== false && "animate-pulse", ({ "active": true }).cls)}>Running…</span>{:else}{'Replay call'}{/if}</button></div></div><div role="listbox" aria-label="Recent tool calls" class="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">{#each __svlist_0() as __r_1}{@const call = __r_1.call}{@const selected = __r_1.selected}{@const callLatency = __r_1.callLatency}{@const callRunning = __r_1.callRunning}<button type="button" role="option" aria-selected={selected} onclick={() => setSelectedId(call.id)} class={cn(
                  'relative flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  selected
                    ? 'text-[var(--fg)]'
                    : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                )}>{#if selected}<span class="absolute inset-0 rounded-[8px] bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.32)]"></span>{/if}<span class="relative z-10 flex min-w-0 items-center gap-2">{@render __prim_ToolBadgeCluster({ "tools": [call.tool], "size": "xs", "withTooltips": false })}<span class="font-mono-code truncate text-[11.5px] font-medium">{call.name}</span></span><span class="font-mono-num relative z-10 shrink-0 text-[10.5px] text-[var(--fg-subtle)]">{#if callRunning}{@render __prim_RaySpinner({ "size": 11, "cls": "text-sky-500" })}{:else}{`${callLatency}ms`}{/if}</span></button>{/each}</div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-3 py-2"><div role="tablist" class="inline-flex items-center gap-0.5 rounded-[7px] bg-[var(--surface-muted)] p-[2px]">{#each __svlist_1() as __r_2}{@const tab = __r_2.tab}{@const active = __r_2.active}<button type="button" role="tab" aria-selected={active} onclick={() => setActiveTab(tab.id)} class={cn(
                      'relative cursor-pointer rounded-[5px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150 outline-none',
                      active
                        ? 'text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                    )}>{#if active}<span class="absolute inset-0 rounded-[5px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">{tab.label}</span></button>{/each}</div><div class="flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span class="font-mono-code hidden sm:inline">{selectedCall.server}</span><span class="font-mono-num">{selectedCall.payloadSize}· Run #{currentRuns}</span>{@render __prim_CopyMorphButton({ "text": activePayload, "label": "Copy", "copiedLabel": "Copied", "size": "xs" })}</div></div><div class="relative min-h-[146px] p-3"><pre class="font-mono-code overflow-x-auto text-[11.5px] leading-[1.6] text-[var(--fg-muted)]" style={__agStyle(null, {
                opacity: isReplaying ? 0.45 : 1,
                y: 0,
                transition: { duration: 0.16, ease: EASE_OUT_FAST },
              })}><code>{activePayload}</code></pre></div></div></div>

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

.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-3\.5 { margin-bottom:14px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11\.5px\] { font-size:11.5px }
.text-sky-500 { color:#0ea5e9 }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.mb-3 { margin-bottom:12px }
.grid { display:grid }
.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }
.gap-1\.5 { gap:6px }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.rounded-\[8px\] { border-radius:8px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.outline-none { outline:none }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.hover\:text-\[var\(--fg\)\]:hover { color:var(--fg) }
.absolute { position:absolute }
.inset-0 { inset:0 }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.shadow-\[inset_0_0_0_1px_rgba\(14\,165\,233\,0\.32\)\] { box-shadow:inset 0 0 0 1px rgba(14,165,233,0.32) }
.z-10 { z-index:10 }
.min-w-0 { min-width:0 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.shrink-0 { flex-shrink:0 }
.text-\[10\.5px\] { font-size:10.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
</style>
