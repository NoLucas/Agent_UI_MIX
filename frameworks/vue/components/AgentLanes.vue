<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string; lanes?: any; windowMinutes?: any; onWindowChange?: any; onSelectTask?: any; onResolveTask?: any; title?: any }>();
const className = computed(() => props.class ?? props.className ?? '');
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
function __renderLucide(name: string, cls?: any, size?: number, style?: any) {
  const nodes = __LUCIDE_ICONS[name] || [];
  return h('svg', { viewBox: '0 0 24 24', width: size ?? 16, height: size ?? 16, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: cls, style, 'aria-hidden': 'true' }, nodes.map(([t, a]) => h(t, a)));
}
const Button = defineComponent({ props: ['variant', 'size', 'type', 'disabled', 'title'], emits: ['click', 'pointerdown'], setup(p, { slots, attrs, emit }) {
  return () => {
    const v = p.variant ?? 'secondary', sz = p.size ?? 'sm';
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return h('button', { ...attrs, type: p.type ?? 'button', disabled: p.disabled, title: p.title, onClick: (e: any) => emit('click', e), onPointerdown: (e: any) => emit('pointerdown', e), class: cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, attrs.class) }, slots.default?.());
  };
}});
const AnimatedCount = defineComponent({ props: ['value', 'suffix', 'prefix'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `${p.prefix ?? ''}${typeof p.value === 'number' ? p.value.toLocaleString('en-US') : (p.value ?? '')}${p.suffix ?? ''}`); } });
const AnimatedCost = defineComponent({ props: ['value', 'decimals'], setup(p, { attrs }) { return () => h('span', { class: cn('font-mono-num', attrs.class) }, `$${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}`); } });
const BlurSwapLabel = defineComponent({ props: ['text', 'shimmer'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-block transition-opacity duration-150', attrs.class) }, p.text ?? ''); } });
const FoldPanel = defineComponent({ props: ['open', 'calm', 'innerClassName'], setup(p, { slots, attrs }) { return () => h('div', { class: cn('ag-fold-grid', attrs.class), 'data-open': p.open ? 'true' : 'false' }, [h('div', { class: cn('ag-fold-inner', p.innerClassName) }, slots.default?.())]); } });
const CopyMorphButton = defineComponent({ props: ['text', 'label', 'copiedLabel', 'size', 'onCopied'], setup(p, { attrs }) {
  const copied = ref(false);
  return () => h('button', { type: 'button', class: cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', attrs.class), onClick: (e: any) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text ?? ''); p.onCopied?.(); copied.value = true; setTimeout(() => { copied.value = false; }, 1500); } }, copied.value ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy'));
}});
const SpringSwitch = defineComponent({ props: ['checked', 'onCheckedChange'], setup(p, { attrs }) {
  return () => h('button', { type: 'button', role: 'switch', 'aria-checked': p.checked, onClick: () => p.onCheckedChange?.(!p.checked), class: cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', attrs.class) }, [h('span', { class: 'block h-4 w-4 rounded-full bg-white shadow' })]);
}});
const RaySpinner = defineComponent({ props: ['size'], setup(p, { attrs }) {
  return () => h('svg', { width: p.size ?? 14, height: p.size ?? 14, viewBox: '0 0 16 16', fill: 'none', class: cn('ui-ray-spinner shrink-0', attrs.class) }, [0,1,2,3,4,5,6,7].map((i) => h('line', { x1: '8', y1: '2.2', x2: '8', y2: '5.1', transform: `rotate(${i * 45} 8 8)`, style: `animation-delay:${(i - 8) * 100}ms` })));
}});
const SpinnerRing = defineComponent({ setup(_, { attrs }) { return () => h(RaySpinner, { size: 14, class: attrs.class }); } });
const AnimatedCheck = defineComponent({ setup(_, { attrs }) { return () => h('svg', { viewBox: '0 0 14 14', fill: 'none', class: attrs.class ?? 'h-2.5 w-2.5', 'aria-hidden': 'true' }, [h('path', { d: 'M2.8 7.3L5.6 10.2L11.4 3.8', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]); } });
const DrawCheckCircle = defineComponent({ props: ['checked', 'size'], setup(p, { attrs }) {
  return () => h('span', { style: `width:${p.size ?? 16}px;height:${p.size ?? 16}px`, class: cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', attrs.class) }, p.checked !== false ? '✓' : '');
}});
const ShimmerText = defineComponent({ props: ['text', 'active'], setup(p, { slots, attrs }) { return () => h('span', { class: cn(p.active !== false && 'animate-pulse', attrs.class) }, p.text ?? slots.default?.()); } });
const Kbd = defineComponent({ setup(_, { slots, attrs }) { return () => h('kbd', { class: cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', attrs.class) }, slots.default?.()); } });
const Tooltip = defineComponent({ props: ['content', 'side'], setup(p, { slots }) { return () => h('span', { title: typeof p.content === 'string' ? p.content : undefined }, slots.default?.()); } });
const Popover = defineComponent({ props: ['open', 'onOpenChange'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverTrigger = defineComponent({ props: ['asChild'], setup(_, { slots }) { return () => h('div', slots.default?.()); } });
const PopoverContent = defineComponent({ props: ['align'], emits: ['click'], setup(_, { slots, attrs, emit }) { return () => h('div', { class: attrs.class, onClick: (e: any) => emit('click', e) }, slots.default?.()); } });
const FixedSkeleton = defineComponent({ setup(_, { attrs }) { return () => h('div', { style: attrs.style as any, class: cn('animate-pulse rounded bg-[var(--surface-muted)]', attrs.class) }); } });
const ToolBadgeCluster = defineComponent({ props: ['tools', 'size', 'withTooltips'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center gap-1', attrs.class) }, (p.tools || []).map((t: string) => h('span', { class: 'rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]' }, t))); } });
const AgentStatusPill = defineComponent({ props: ['status', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', attrs.class) }, p.label ?? p.status ?? ''); } });
const StatusPill = defineComponent({ props: ['status', 'interactive'], emits: ['click'], setup(p, { attrs, emit }) {
  return () => {
    const s = p.status ?? 'queued';
    const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
    const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
    return p.interactive ? h('button', { type: 'button', onClick: (e: any) => emit('click', e), class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, attrs.class) }, lbl) : h('span', { class: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, attrs.class) }, lbl);
  };
}});
const ToolChip = defineComponent({ props: ['tool', 'label'], setup(p, { attrs }) { return () => h('span', { class: cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', attrs.class) }, p.label ?? p.tool ?? ''); } });
const AgVNode = (p: { v: any }) => Array.isArray(p.v) ? h(Fragment, null, p.v) : (p.v ?? null);
const Activity = defineComponent({ name: "Activity", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Activity", p.class, p.size, p.style); } });
const Bell = defineComponent({ name: "Bell", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Bell", p.class, p.size, p.style); } });
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
const Clock = defineComponent({ name: "Clock", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Clock", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
const AlertTriangle = defineComponent({ name: "AlertTriangle", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("AlertTriangle", p.class, p.size, p.style); } });
const WINDOWS = [15, 30, 60];
const LABEL_COL_W = 144;
function formatOffsetLabel(offsetMin: number): string {
  if (Math.abs(offsetMin) < 0.2) return 'Now';
  const absSec = Math.round(Math.abs(offsetMin) * 60);
  const m = Math.floor(absSec / 60);
  const s = absSec % 60;
  return s === 0 ? `-${m}m` : `-${m}m ${s.toString().padStart(2, '0')}s`;
}
const lanes = computed(() => props.lanes !== undefined ? props.lanes : (undefined));
const windowMinutes = computed(() => props.windowMinutes !== undefined ? props.windowMinutes : (30));
const onWindowChange = computed(() => props.onWindowChange !== undefined ? props.onWindowChange : (undefined));
const onSelectTask = computed(() => props.onSelectTask !== undefined ? props.onSelectTask : (undefined));
const onResolveTask = computed(() => props.onResolveTask !== undefined ? props.onResolveTask : (undefined));
const title = computed(() => props.title !== undefined ? props.title : ('Agents'));
const lastScrubRef: { current: any } = { current: 50 };
const gridRef: { current: any } = { current: null };
const selected = ref<{ lane: AgentLane; task: LaneTask } | null>(null) as Ref<{ lane: AgentLane; task: LaneTask } | null>;
const setSelected = (__next: any) => { selected.value = typeof __next === 'function' ? __next(selected.value) : __next; };
const scrubPct = ref<number | null>(null) as Ref<number | null>;
const setScrubPct = (__next: any) => { scrubPct.value = typeof __next === 'function' ? __next(scrubPct.value) : __next; };
const summary = computed(() => ((() => {
    let running = 0;
    let needsYou = 0;
    for (const lane of lanes.value) {
      for (const task of lane.tasks) {
        if (task.status === 'running') running += 1;
        if (task.status === 'needs-you') needsYou += 1;
      }
    }
    return { running, needsYou };
  })()));
const ticks = computed(() => ((() => {
    const step = windowMinutes.value / 3;
    return [
      { label: `-${windowMinutes.value}m`, min: -windowMinutes.value },
      { label: `-${Math.round(step * 2)}m`, min: -step * 2 },
      { label: `-${Math.round(step)}m`, min: -step },
      { label: 'Now', min: 0 },
    ];
  })()));
const smoothScrubPct = computed(() => (scrubPct.value ?? lastScrubRef.current));
watchEffect(() => { if (scrubPct.value !== null) {
    lastScrubRef.current = scrubPct.value;
  } });
const toPct = (min: number) => {
    const clamped = Math.max(-windowMinutes.value, Math.min(0, min));
    return 2 + ((clamped + windowMinutes.value) / windowMinutes.value) * 94;
  };
const nowPct = computed(() => (toPct(0)));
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
const scrubOffsetMin = computed(() => (scrubPct.value !== null ? ((smoothScrubPct.value - 2) / 94) * windowMinutes.value - windowMinutes.value : null));
function __vf_0() { return (cn('surface-frame p-5', className.value)); }
function __vf_1() { return (summary.value.needsYou > 0); }
function __vlist_2() {
  return (WINDOWS || []).map((win: any, __idx: number) => {
              const active = win === windowMinutes.value;
              return { __br: 0, win, active, __idx };
            });
}
function __vh_3($event: any, __r_3: any, __idx_3: any) { return (() => onWindowChange.value?.(__r_3.win))($event); }
function __vf_4(__r_3: any, __idx_3: any) { return (cn(
                    'font-mono-num relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors',
                    __r_3.active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_5(__r_3: any, __idx_3: any) { return (__r_3.win === 60 ? '1h' : `${__r_3.win}m`); }
function __vref_6(el: any) { const __r: any = (gridRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vh_7($event: any) { return (() => setScrubPct(null))($event); }
function __vf_8() { return (windowMinutes.value === 60 ? '1h' : `${windowMinutes.value}m`); }
function __vlist_9() {
  return (ticks.value || []).map((tick: any, __idx: number) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return { __br: 0, tick, left, isNow, __idx };
                });
}
function __vf_10(__r_10: any, __idx_10: any) { return (cn(
                        'font-mono-num absolute top-0 -translate-x-1/2 text-[10.5px] transition-opacity duration-150',
                        __r_10.isNow ? 'font-medium text-sky-600 dark:text-sky-400' : 'text-[var(--fg-subtle)]',
                        scrubPct.value !== null && Math.abs(smoothScrubPct.value - __r_10.left) < 11 && 'opacity-20'
                      )); }
function __vf_11(__r_10: any, __idx_10: any) { return (__agStyle({ left: `${__r_10.left}%` }, null)); }
function __vf_12() { return (scrubPct.value !== null && scrubOffsetMin.value !== null); }
function __vf_13() { return (__agStyle({ left: `${smoothScrubPct.value}%` }, null)); }
function __vf_14() { return (formatOffsetLabel(scrubOffsetMin.value)); }
function __vlist_15() {
  return (ticks.value || []).map((tick: any, __idx: number) => {
                  const left = toPct(tick.min);
                  const isNow = tick.min === 0;
                  return { __br: 0, tick, left, isNow, __idx };
                });
}
function __vf_16(__r_16: any, __idx_16: any) { return (__r_16.isNow
                          ? 'absolute inset-y-0 z-10 w-[1.5px] bg-sky-400/75'
                          : 'absolute inset-y-0 border-l border-dashed border-[var(--hairline)]'); }
function __vf_17(__r_16: any, __idx_16: any) { return (__agStyle({ left: `${__r_16.left}%` }, null)); }
function __vf_18() { return (scrubPct.value !== null); }
function __vf_19() { return (__agStyle({ left: `${smoothScrubPct.value}%` }, null)); }
function __vlist_20() {
  return (lanes.value || []).map((lane: any, __idx: number) => {
                const hasRunning = lane.tasks.some((t) => t.status === 'running');
                const hasNeedsYou = lane.tasks.some((t) => t.status === 'needs-you');
                const isIdle = !hasRunning && !hasNeedsYou;

                return { __br: 0, lane, hasRunning, hasNeedsYou, isIdle, __idx };
              });
}
function __vlist_21(__r_21: any, __idx_21: any) {
  return (__r_21.lane.tasks || []).map((task: any, __idx: number) => {
                        if (task.endMin < -windowMinutes.value) return { __br: -1 };
                        const startPct = toPct(task.startMin);
                        const endPct = task.status === 'running' ? nowPct.value : toPct(task.endMin);
                        const widthPct = Math.max(8, endPct - startPct);
                        const isSelected = selected.value?.task.id === task.id;
                        const durMin = Math.max(1, Math.round(task.endMin - task.startMin));

                        const barCls =
                          task.status === 'running'
                            ? 'border-sky-500/20 bg-sky-500/[0.08] text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/[0.12] dark:text-sky-100'
                            : task.status === 'needs-you'
                              ? 'border-amber-500/30 bg-amber-500/[0.1] text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/[0.12] dark:text-amber-100'
                              : task.status === 'failed'
                                ? 'border-rose-500/25 bg-rose-500/[0.08] text-rose-900 dark:border-rose-400/30 dark:text-rose-100'
                                : 'border-[var(--hairline)] bg-[var(--surface)] text-[var(--fg)]';

                        return { __br: 1, task, startPct, endPct, widthPct, isSelected, durMin, barCls, __idx };
                      });
}
function __vf_22(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (h("div", { class: "flex items-center gap-1.5" }, [h("span", {  }, [__r_22.task.title]), h("span", { class: "opacity-55" }, ["·"]), h("span", { class: "font-mono-num opacity-80" }, [__r_22.durMin, "m"]), __r_22.task.cost != null && (
                                  h(Fragment, null, [h("span", { class: "opacity-55" }, ["·"]), h("span", { class: "font-mono-num opacity-80" }, [defaultFormatCost(__r_22.task.cost)])])
                                )])); }
function __vh_23($event: any, __r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (() => {
                                setSelected((prev) =>
                                  prev?.task.id === __r_22.task.id ? null : { lane: __r_21.lane, task: __r_22.task }
                                );
                                onSelectTask.value?.(__r_21.lane, __r_22.task);
                              })($event); }
function __vf_24(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (cn(
                                'group absolute top-1/2 flex h-[30px] -translate-y-1/2 cursor-pointer items-center gap-1.5 overflow-hidden rounded-[6px] border px-2 text-left text-[11.5px] font-medium hover:z-20',
                                __r_22.barCls,
                                __r_22.isSelected ? 'z-20 ring-2 ring-sky-500/35' : 'z-[5]'
                              )); }
function __vf_25(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__agStyle({
                                left: `${__r_22.startPct}%`,
                                width: `${__r_22.widthPct}%`,
                                transition:
                                  'left 1s linear, width 1s linear, box-shadow 150ms ease, border-color 150ms ease',
                              }, null)); }
function __vf_26(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__r_22.task.status === 'running'); }
function __vf_27(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__r_22.task.status === 'running'); }
function __vf_28(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__r_22.task.status === 'needs-you'); }
function __vf_29(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__r_22.task.status === 'failed'); }
function __vf_30(__r_21: any, __idx_21: any, __r_22: any, __idx_22: any) { return (__r_22.task.tools?.slice(0, 1)); }
function __vf_31() { return (Boolean(selected.value)); }
function __vf_32() { return (selected.value ? 'mt-3' : 'mt-0'); }
function __vf_33() { return (Math.max(1, Math.round(selected.value.task.endMin - selected.value.task.startMin))); }
function __vf_34() { return (selected.value.task.cost !== undefined); }
function __vf_35() { return (selected.value.task.status === 'needs-you' && onResolveTask.value); }
function __vh_36($event: any) { return (() => {
                      onResolveTask.value(selected.value.lane, selected.value.task, 'approve');
                      setSelected(null);
                    })($event); }
function __vh_37($event: any) { return (() => setSelected(null))($event); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex flex-wrap items-center gap-2 text-[13px]"><span class="inline-flex items-center gap-1.5 font-medium tracking-[-0.01em] text-[var(--fg)]"><Activity class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Activity>{{ title }}</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[12px] text-sky-600 dark:text-sky-400"><AnimatedCount :value="summary.running" suffix=" running"></AnimatedCount></span><template v-if="__vf_1()"><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[12px] text-amber-600 dark:text-amber-400"><AnimatedCount :value="summary.needsYou" suffix=" needs you"></AnimatedCount></span></template></div><div class="relative inline-flex items-center rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px] shadow-[var(--shadow-hairline)]"><template v-for="(__r_3, __idx_3) in __vlist_2()" :key="__idx_3"><button type="button" @click="__vh_3($event, __r_3, __idx_3)" :class="__vf_4(__r_3, __idx_3)"><template v-if="__r_3.active"><span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template>{{ __vf_5(__r_3, __idx_3) }}</button></template></div></div><div class="overflow-x-auto"><div :ref="__vref_6" @pointermove="handleGridPointerMove($event)" @pointerleave="__vh_7($event)" class="min-w-[540px]"><div class="mb-2 flex items-center"><div class="w-[144px] shrink-0 pr-3 text-[11px] text-[var(--fg-subtle)]">Last {{ __vf_8() }}</div><div class="relative h-5 flex-1"><template v-for="(__r_10, __idx_10) in __vlist_9()" :key="__idx_10"><span :class="__vf_10(__r_10, __idx_10)" :style="__vf_11(__r_10, __idx_10)">{{ __r_10.tick.label }}</span></template><template v-if="__vf_12()"><span class="font-mono-num pointer-events-none absolute -top-0.5 z-20 -translate-x-1/2 rounded-[5px] bg-zinc-900 px-1.5 py-[1px] text-[10px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-950" :style="__vf_13()">{{ __vf_14() }}</span></template></div></div><div class="surface-inset relative divide-y divide-[var(--hairline)] border border-[var(--hairline)]"><div class="pointer-events-none absolute inset-y-0 left-[144px] right-0"><template v-for="(__r_16, __idx_16) in __vlist_15()" :key="__idx_16"><div :class="__vf_16(__r_16, __idx_16)" :style="__vf_17(__r_16, __idx_16)"><template v-if="__r_16.isNow"><span class="absolute -left-[2.75px] -top-[3px] h-[7px] w-[7px] rounded-full bg-sky-500"></span></template></div></template><template v-if="__vf_18()"><div class="absolute inset-y-0 z-20 w-[1px] bg-zinc-900/20 dark:bg-white/25" :style="__vf_19()"></div></template></div><template v-for="(__r_21, __idx_21) in __vlist_20()" :key="__idx_21"><div class="relative flex min-h-[54px] items-center transition-colors duration-150 hover:bg-black/[0.012] dark:hover:bg-white/[0.015]"><div class="w-[144px] shrink-0 border-r border-[var(--hairline)] px-3 py-2"><div class="flex items-center justify-between gap-1.5"><span class="truncate text-[12.5px] font-medium text-[var(--fg)]">{{ __r_21.lane.name }}</span><template v-if="__r_21.hasNeedsYou"><span class="shrink-0 rounded-full bg-amber-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-amber-700 dark:text-amber-300">Needs you
                          </span></template><template v-else><template v-if="__r_21.isIdle"><span class="shrink-0 text-[10px] text-[var(--fg-subtle)]">Idle</span></template></template></div><div class="mt-0.5 truncate text-[10.5px] text-[var(--fg-subtle)]">{{ __r_21.lane.model }}</div></div><div class="relative h-[54px] flex-1 overflow-hidden"><template v-for="(__r_22, __idx_22) in __vlist_21(__r_21, __idx_21)" :key="__idx_22"><template v-if="__r_22.__br === 1"><Tooltip :content="__vf_22(__r_21, __idx_21, __r_22, __idx_22)"><button type="button" @click="__vh_23($event, __r_21, __idx_21, __r_22, __idx_22)" :class="__vf_24(__r_21, __idx_21, __r_22, __idx_22)" :style="__vf_25(__r_21, __idx_21, __r_22, __idx_22)"><template v-if="__vf_26(__r_21, __idx_21, __r_22, __idx_22)"><span aria-hidden="true" class="animate-calm-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-sky-400/15 to-transparent"></span></template><template v-if="__vf_27(__r_21, __idx_21, __r_22, __idx_22)"><SpinnerRing class="h-2.5 w-2.5 shrink-0 text-sky-500"></SpinnerRing></template><template v-else><template v-if="__vf_28(__r_21, __idx_21, __r_22, __idx_22)"><Bell class="h-2.5 w-2.5 shrink-0 text-amber-600 dark:text-amber-400"></Bell></template><template v-else><template v-if="__vf_29(__r_21, __idx_21, __r_22, __idx_22)"><AlertTriangle class="h-2.5 w-2.5 shrink-0 text-rose-500"></AlertTriangle></template><template v-else><ToolBadgeCluster :tools="__vf_30(__r_21, __idx_21, __r_22, __idx_22)" size="xs" :withTooltips="false"></ToolBadgeCluster></template></template></template><span class="relative truncate"><AgVNode :v="__r_22.task.title" /></span></button></Tooltip></template></template></div></div></template></div></div></div><FoldPanel :open="__vf_31()" :class="__vf_32()"><template v-if="selected"><div class="surface-inset flex flex-wrap items-center justify-between gap-3 border border-[var(--hairline)] px-3.5 py-2.5 text-[12px]"><div class="flex flex-wrap items-center gap-2.5"><ToolBadgeCluster :tools="selected.task.tools" size="sm"></ToolBadgeCluster><div><div class="flex items-center gap-2"><span class="font-medium text-[var(--fg)]"><AgVNode :v="selected.task.title" /></span><span class="text-[11px] text-[var(--fg-subtle)]"><AgVNode :v="selected.lane.name" />· <AgVNode :v="selected.lane.model" /></span></div><div class="font-mono-num mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--fg-muted)]"><span class="inline-flex items-center gap-1"><Clock class="h-3 w-3"></Clock><AgVNode :v="__vf_33()" />m
                    </span><template v-if="__vf_34()"><span>·</span><AnimatedCost :value="selected.task.cost"></AnimatedCost></template><template v-if="selected.task.ask"><span>·</span><span class="text-amber-700 dark:text-amber-300"><AgVNode :v="selected.task.ask" /></span></template><template v-else><template v-if="selected.task.summary"><span>·</span><span><AgVNode :v="selected.task.summary" /></span></template></template></div></div></div><div class="flex items-center gap-1.5"><template v-if="__vf_35()"><Button size="xs" variant="primary" @click="__vh_36($event)"><Check class="h-3 w-3"></Check>Approve &amp;amp; resume
                  </Button></template><button type="button" @click="__vh_37($event)" class="relative cursor-pointer rounded-md p-1 text-[var(--fg-subtle)] after:absolute after:-inset-1 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label="Close detail"><X class="h-3.5 w-3.5"></X></button></div></div></template></FoldPanel></div>
</template>

<style scoped>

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
