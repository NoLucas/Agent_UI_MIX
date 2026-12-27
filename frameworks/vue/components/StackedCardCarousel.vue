<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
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
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Layers = defineComponent({ name: "Layers", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Layers", p.class, p.size, p.style); } });
const ChevronLeft = defineComponent({ name: "ChevronLeft", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ChevronLeft", p.class, p.size, p.style); } });
const ChevronRight = defineComponent({ name: "ChevronRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ChevronRight", p.class, p.size, p.style); } });
const Clock = defineComponent({ name: "Clock", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Clock", p.class, p.size, p.style); } });
const ArrowUpRight = defineComponent({ name: "ArrowUpRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUpRight", p.class, p.size, p.style); } });
interface DigestCard {
  id: string;
  workflow: string;
  agent: string;
  status: AgentNodeStatus;
  summary: string;
  metric: string;
  cost: string;
  time: string;
  tools: ToolKind[];
}
interface GlidePhase {
  id: string;
  dir: 'next' | 'prev';
}
const DIGEST_CARDS: DigestCard[] = [
  {
    id: 'digest-pricing',
    workflow: 'Pricing Launch',
    agent: 'Copywriter · Opus 4.6',
    status: 'done',
    summary:
      'Staged annual Pro tier hero copy across 4 landing modules and cleared tone and contrast assertions.',
    metric: '4 diffs',
    cost: '$0.42',
    time: '2m ago',
    tools: ['doc', 'github'],
  },
  {
    id: 'digest-migration',
    workflow: 'Schema Migration',
    agent: 'Architect · Sonnet 4.5',
    status: 'needs-you',
    summary:
      'Verified rollback snapshot #18 in us-east-1 replica; awaiting approval to acquire brief table lock.',
    metric: '18 tables',
    cost: '$1.18',
    time: '6m ago',
    tools: ['database', 'shield'],
  },
  {
    id: 'digest-checkout',
    workflow: 'Checkout Regression',
    agent: 'Verifier · Haiku 4.5',
    status: 'done',
    summary:
      'Completed 42/42 Playwright checkout & Stripe webhook assertions across Chromium and WebKit.',
    metric: '42/42 pass',
    cost: '$0.31',
    time: '11m ago',
    tools: ['terminal', 'browser', 'stripe'],
  },
  {
    id: 'digest-telemetry',
    workflow: 'Edge Latency Audit',
    agent: 'Analyst · Opus 4.6',
    status: 'running',
    summary:
      'Comparing 24h p95 edge worker cold starts against v4.11 baseline across 14 regional POPs.',
    metric: 'p95 142ms',
    cost: '$0.64',
    time: 'Live',
    tools: ['chart', 'search'],
  },
];
const CARD_HEIGHT = 156;
const DEPTH_Y_STEP = 12;
const DEPTH_SCALE_STEP = 0.044;
const orderRef: { current: any } = { current: order.value };
const timerRef: { current: any } = { current: null };
const pendingCommitRef: { current: any } = { current: null };
const order = ref<string[]>(() => DIGEST_CARDS.map((c) => c.id)) as Ref<string[]>;
const setOrder = (__next: any) => { order.value = typeof __next === 'function' ? __next(order.value) : __next; };
const glide = ref<GlidePhase | null>(null) as Ref<GlidePhase | null>;
const setGlide = (__next: any) => { glide.value = typeof __next === 'function' ? __next(glide.value) : __next; };
watchEffect(() => { orderRef.current = order.value; });
const flushPending = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingCommitRef.current) {
      const fn = pendingCommitRef.current;
      pendingCommitRef.current = null;
      fn();
    }
  };
const cycleNext = () => {
    flushPending();
    const current = orderRef.current;
    if (current.length <= 1) return;

    const frontId = current[0];
    setGlide({ id: frontId, dir: 'next' });

    const commit = () => {
      const nextOrder = [...orderRef.current.slice(1), orderRef.current[0]];
      orderRef.current = nextOrder;
      setOrder(nextOrder);
      setGlide(null);
    };

    pendingCommitRef.current = commit;
    timerRef.current = window.setTimeout(() => {
      pendingCommitRef.current = null;
      timerRef.current = null;
      commit();
    }, 155);
  };
const cyclePrev = () => {
    flushPending();
    const current = orderRef.current;
    if (current.length <= 1) return;

    const backId = current[current.length - 1];
    setGlide({ id: backId, dir: 'prev' });

    const commit = () => {
      const cur = orderRef.current;
      const nextOrder = [cur[cur.length - 1], ...cur.slice(0, cur.length - 1)];
      orderRef.current = nextOrder;
      setOrder(nextOrder);
      setGlide(null);
    };

    pendingCommitRef.current = commit;
    timerRef.current = window.setTimeout(() => {
      pendingCommitRef.current = null;
      timerRef.current = null;
      commit();
    }, 145);
  };
const jumpToCard = (targetId: string) => {
    flushPending();
    const cur = orderRef.current;
    const idx = cur.indexOf(targetId);
    if (idx <= 0) {
      setGlide(null);
      return;
    }
    const nextOrder = [...cur.slice(idx), ...cur.slice(0, idx)];
    orderRef.current = nextOrder;
    setOrder(nextOrder);
    setGlide(null);
  };
const frontId = computed(() => (order.value[0]));
const activeLogicalIndex = computed(() => (DIGEST_CARDS.findIndex((c) => c.id === frontId.value)));
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (activeLogicalIndex.value + 1); }
function __vf_2() { return (__agStyle({ height: CARD_HEIGHT + (DIGEST_CARDS.length - 1) * DEPTH_Y_STEP + 6 }, null)); }
function __vlist_3() {
  return (DIGEST_CARDS || []).map((card: any, __idx: number) => {
              const depth = order.value.indexOf(card.id);
              const isFront = depth === 0;
              const isGlidingNext = glide.value?.id === card.id && glide.value.dir === 'next';
              const isGlidingPrev = glide.value?.id === card.id && glide.value.dir === 'prev';
              const showContent = isFront || isGlidingNext || isGlidingPrev;

              const targetY = isGlidingNext
                ? -36
                : isGlidingPrev
                  ? -28
                  : depth * DEPTH_Y_STEP;

              const targetX = isGlidingNext ? 16 : isGlidingPrev ? -16 : 0;

              const targetScale = isGlidingNext
                ? 1.015
                : isGlidingPrev
                  ? 0.94
                  : 1 - depth * DEPTH_SCALE_STEP;

              const targetRotate = isGlidingNext ? 0.65 : isGlidingPrev ? -0.65 : 0;

              const targetOpacity = isGlidingNext
                ? 0.94
                : isGlidingPrev
                  ? 0.92
                  : depth === 0
                    ? 1
                    : Math.max(0.54, 1 - depth * 0.14);

              const zIndex = isGlidingNext || isGlidingPrev ? 30 : DIGEST_CARDS.length - depth;

              return { __br: 0, card, depth, isFront, isGlidingNext, isGlidingPrev, showContent, targetY, targetX, targetScale, targetRotate, targetOpacity, zIndex, __idx };
            });
}
function __vh_4($event: any, __r_4: any, __idx_4: any) { return (() => {
                    if (__r_4.isFront) {
                      cycleNext();
                    } else {
                      jumpToCard(__r_4.card.id);
                    }
                  })($event); }
function __vf_5(__r_4: any, __idx_4: any) { return (__r_4.isFront ? 0 : -1); }
function __vf_6(__r_4: any, __idx_4: any) { return (`${__r_4.card.workflow} digest — click to cycle deck`); }
function __vh_7($event: any, __r_4: any, __idx_4: any) { return ((e) => {
                    if (__r_4.isFront && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      cycleNext();
                    }
                  })($event); }
function __vf_8(__r_4: any, __idx_4: any) { return (cn(
                    'surface-card absolute inset-x-0 top-0 cursor-pointer p-4 select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_4.isFront && 'hover:shadow-[var(--shadow-card-hover)]'
                  )); }
function __vf_9(__r_4: any, __idx_4: any) { return (__agStyle({
                    zIndex: __r_4.zIndex,
                    height: CARD_HEIGHT,
                    transformOrigin: 'top center',
                  }, {
                    y: __r_4.targetY,
                    x: __r_4.targetX,
                    scale: __r_4.targetScale,
                    rotate: __r_4.targetRotate,
                    opacity: __r_4.targetOpacity,
                  })); }
function __vf_10(__r_4: any, __idx_4: any) { return (!__r_4.showContent); }
function __vf_11(__r_4: any, __idx_4: any) { return (cn(
                      'flex h-full flex-col justify-between transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                      __r_4.showContent ? 'opacity-100' : 'pointer-events-none opacity-0'
                    )); }
function __vf_12(__r_4: any, __idx_4: any) { return (`${__r_4.card.workflow} (${__r_4.card.agent}): ${__r_4.card.summary}`); }
function __vlist_13() {
  return (DIGEST_CARDS || []).map((card: any, idx: number) => {
                const isActive = card.id === frontId.value;
                return { __br: 0, card, idx, isActive };
              });
}
function __vf_14(__r_14: any, idx: any) { return (`Show ${__r_14.card.workflow}`); }
function __vh_15($event: any, __r_14: any, idx: any) { return (() => jumpToCard(__r_14.card.id))($event); }
function __vf_16(__r_14: any, idx: any) { return (cn(
                        'block h-1.5 rounded-full transition-colors duration-150',
                        __r_14.isActive ? 'bg-[var(--fg)]' : 'bg-[var(--fg-subtle)] hover:opacity-80'
                      )); }
function __vf_17(__r_14: any, idx: any) { return (__agStyle(null, {
                        width: __r_14.isActive ? 20 : 6,
                        opacity: __r_14.isActive ? 1 : 0.45,
                      })); }
function __vf_18(__r_14: any, idx: any) { return (__r_14.idx + 1); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Layers class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Layers><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Digest Deck
            </span><span class="font-mono-num inline-flex h-[18px] items-center rounded-full bg-[var(--surface-muted)] px-2 text-[10.5px] font-medium text-[var(--fg-muted)]"><AnimatedCount :value="__vf_1()"></AnimatedCount><span class="mx-0.5 text-[var(--fg-subtle)]">/</span><span>{{ DIGEST_CARDS.length }}</span></span></div><div class="flex items-center gap-1"><Button size="icon" variant="secondary" @click="cyclePrev($event)" aria-label="Previous digest card"><ChevronLeft class="h-3.5 w-3.5"></ChevronLeft></Button><Button size="icon" variant="secondary" @click="cycleNext($event)" aria-label="Next digest card"><ChevronRight class="h-3.5 w-3.5"></ChevronRight></Button></div></div><div class="surface-inset flex flex-col items-center justify-center rounded-[10px] px-4 pb-4 pt-8 shadow-[var(--shadow-hairline)]"><div class="relative w-full max-w-[388px]" :style="__vf_2()"><template v-for="(__r_4, __idx_4) in __vlist_3()" :key="__idx_4"><article @click="__vh_4($event, __r_4, __idx_4)" role="button" :tabIndex="__vf_5(__r_4, __idx_4)" :aria-label="__vf_6(__r_4, __idx_4)" @keydown="__vh_7($event, __r_4, __idx_4)" :class="__vf_8(__r_4, __idx_4)" :style="__vf_9(__r_4, __idx_4)"><div :aria-hidden="__vf_10(__r_4, __idx_4)" :class="__vf_11(__r_4, __idx_4)"><div class="flex items-start justify-between gap-2.5"><div class="min-w-0"><div class="flex items-center gap-1.5"><h3 class="truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">{{ __r_4.card.workflow }}</h3><template v-if="__r_4.isFront"><ArrowUpRight class="h-3 w-3 shrink-0 text-[var(--fg-subtle)]"></ArrowUpRight></template></div><p class="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">{{ __r_4.card.agent }}</p></div><StatusPill :status="__r_4.card.status"></StatusPill></div><p class="line-clamp-2 text-[12px] leading-[1.45] text-[var(--fg-muted)]">{{ __r_4.card.summary }}</p><div class="flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2"><div class="flex items-center gap-2"><ToolBadgeCluster :tools="__r_4.card.tools" size="xs"></ToolBadgeCluster><span class="font-mono-num text-[11px] font-medium text-[var(--fg-muted)]">{{ __r_4.card.metric }}</span></div><div class="font-mono-num flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span>{{ __r_4.card.cost }}</span><span class="inline-flex items-center gap-1"><Clock class="h-2.5 w-2.5"></Clock>{{ __r_4.card.time }}</span><CopyMorphButton :text="__vf_12(__r_4, __idx_4)" size="xs"></CopyMorphButton></div></div></div></article></template></div><div class="mt-4 flex flex-col items-center gap-2"><div class="flex items-center gap-1.5" role="tablist" aria-label="Digest card selector"><template v-for="(__r_14, idx) in __vlist_13()" :key="idx"><button type="button" role="tab" :aria-selected="__r_14.isActive" :aria-label="__vf_14(__r_14, idx)" @click="__vh_15($event, __r_14, idx)" class="relative flex h-4 cursor-pointer items-center justify-center px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><span :class="__vf_16(__r_14, idx)" :style="__vf_17(__r_14, idx)"></span><span class="sr-only">Card {{ __vf_18(__r_14, idx) }}</span></button></template></div><p class="text-[11px] text-[var(--fg-subtle)]">Click the front card or use arrows to glide cleanly to the back
            </p></div></div></div>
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

.opacity-0 { opacity:0 }
</style>
