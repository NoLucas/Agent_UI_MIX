<script setup lang="ts">
import { Fragment, computed, defineComponent, h, onScopeDispose, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
declare namespace React { type ReactNode = any; type ReactElement = any; type ReactPortal = any; type ElementType<P = any> = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type ComponentProps<T = any> = any; type ComponentPropsWithoutRef<T = any> = any; type ComponentRef<T = any> = any; type Dispatch<A = any> = (value: A) => void; type SetStateAction<S = any> = S | ((prevState: S) => S); type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type ClipboardEvent<T = any> = any; type UIEvent<T = any> = any; type AnimationEvent<T = any> = any; type TransitionEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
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
function __cn(...inputs: any[]): string {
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
function __clamp01(v: number): number { return v < 0 ? 0 : v > 1 ? 1 : v; }
const __EASE_FAST: [number, number, number, number] = [0.22, 1, 0.36, 1];
const __EASE_TEXT: [number, number, number, number] = [0.2, 0.7, 0.2, 1];
const __EASE_SWEEP: [number, number, number, number] = [0.19, 1, 0.22, 1];
const __EASE_CHART: [number, number, number, number] = [0.32, 0.72, 0.24, 1];
const __EASE_SMOOTH: [number, number, number, number] = [0.4, 0, 0.2, 1];
function __perceptualSpring(duration = 0.36, bounce = 0) {
  const d = Math.max(0.08, duration);
  const b = Math.max(-0.9, Math.min(0.9, bounce));
  const omega = (2 * Math.PI) / d;
  const stiffness = Number((omega * omega).toFixed(2));
  const damping = Number((b >= 0 ? (4 * Math.PI * (1 - b)) / d : (4 * Math.PI) / (d * (1 + b))).toFixed(2));
  return { type: 'spring' as const, duration: d, bounce: b, mass: 1, stiffness, damping };
}
function __prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
function __createCubicBezier(p1x: number, p1y: number, p2x: number, p2y: number): (t: number) => number {
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx;
  const cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by;
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t2 = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t2) - x;
      if (Math.abs(err) < 1e-6) return sampleY(t2);
      const d = sampleDerivX(t2);
      if (Math.abs(d) < 1e-6) break;
      t2 -= err / d;
    }
    let t0 = 0, t1 = 1; t2 = x;
    for (let i = 0; i < 12 && t0 < t1; i++) {
      const x2 = sampleX(t2);
      if (Math.abs(x2 - x) < 1e-6) return sampleY(t2);
      if (x > x2) t0 = t2; else t1 = t2;
      t2 = (t1 - t0) * 0.5 + t0;
    }
    return sampleY(t2);
  };
}
const __easeSilky = __createCubicBezier(0.22, 1, 0.36, 1);
const __LN2_4 = 4 * Math.LN2;
function __stepSpring(state: { x: number; v: number }, goal: number, halfLife: number, dt: number): { x: number; v: number } {
  if (halfLife < 1e-4 || dt <= 0 || !Number.isFinite(goal)) return { x: goal, v: 0 };
  const y = __LN2_4 / halfLife;
  const j0 = state.x - goal;
  const j1 = state.v + j0 * y;
  const decay = Math.exp(-y * dt);
  return { x: decay * (j0 + j1 * dt) + goal, v: decay * (state.v - j1 * y * dt) };
}
function __springHalfLifeFromCfg(cfg: any, fallback = 0.095): number {
  if (typeof cfg === 'number' && cfg > 0) return cfg;
  if (cfg && typeof cfg === 'object') {
    if (typeof cfg.stiffness === 'number' && cfg.stiffness > 0) {
      const omega = Math.sqrt(cfg.stiffness / Math.max(0.05, Number(cfg.mass ?? 1)));
      return Math.max(0.025, Math.min(0.32, __LN2_4 / (omega || 16)));
    }
    if (typeof cfg.duration === 'number' && cfg.duration > 0) return Math.max(0.025, cfg.duration * 0.32);
  }
  return fallback;
}
function __unwrapMV(v: any): any {
  return v && typeof v === 'object' && typeof v.get === 'function' ? v.get() : v;
}
function __interpVal(t: number, a: any, b: any): any {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  const ma = /^(-?\d+(?:\.\d+)?)(.*)$/.exec(String(a).trim());
  const mb = /^(-?\d+(?:\.\d+)?)(.*)$/.exec(String(b).trim());
  if (ma && mb && ma[2] === mb[2]) {
    const na = Number(ma[1]), nb = Number(mb[1]);
    return `${Number((na + (nb - na) * t).toFixed(3))}${ma[2]}`;
  }
  return t < 0.5 ? a : b;
}
function __mapRange(v: number, inArr: number[], outArr: any[]): any {
  if (!Array.isArray(inArr) || !Array.isArray(outArr) || inArr.length === 0 || outArr.length === 0) return v;
  if (inArr.length === 1 || outArr.length === 1 || v <= inArr[0]) return outArr[0];
  const last = Math.min(inArr.length, outArr.length) - 1;
  if (v >= inArr[last]) return outArr[last];
  for (let i = 0; i < last; i++) {
    if (v >= inArr[i] && v <= inArr[i + 1]) {
      const span = inArr[i + 1] - inArr[i];
      const t = span === 0 ? 0 : __clamp01((v - inArr[i]) / span);
      return __interpVal(t, outArr[i], outArr[i + 1]);
    }
  }
  return outArr[last];
}
function __bindMotionValue<T = any>(init: T, readSig: () => T, writeSig: (v: T) => void) {
  let cur: T = init;
  const subs = new Set<(v: T) => void>();
  const mv: any = {
    __isMV: true,
    __animStop: null as (() => void) | null,
    get(): T { void readSig(); return cur; },
    set(next: T): void { cur = next; writeSig(next); subs.forEach((cb) => cb(next)); },
    on(ev: string, cb: (v: T) => void): () => void {
      if (ev === 'change' && typeof cb === 'function') { subs.add(cb); return () => { subs.delete(cb); }; }
      return () => {};
    },
    onChange(cb: (v: T) => void): () => void { return mv.on('change', cb); },
    stop(): void { if (typeof mv.__animStop === 'function') mv.__animStop(); },
    toString(): string { return String(mv.get()); },
    valueOf(): any { return mv.get(); },
  };
  return mv;
}
function __createDerivedMotionValue<T = any>(sources: any[], computeFn: () => T) {
  const subs = new Set<(v: T) => void>();
  let unsubs: Array<() => void> = [];
  const sync = () => {
    if (subs.size > 0 && unsubs.length === 0) {
      for (const s of sources) {
        if (s && typeof s.on === 'function') {
          unsubs.push(s.on('change', () => { const next = computeFn(); subs.forEach((cb) => cb(next)); }));
        }
      }
    } else if (subs.size === 0 && unsubs.length > 0) {
      unsubs.forEach((u) => u()); unsubs = [];
    }
  };
  const mv: any = {
    __isMV: true,
    get(): T { return computeFn(); },
    set(_v: T): void {},
    on(ev: string, cb: (v: T) => void): () => void {
      if (ev === 'change' && typeof cb === 'function') { subs.add(cb); sync(); return () => { subs.delete(cb); sync(); }; }
      return () => {};
    },
    onChange(cb: (v: T) => void): () => void { return mv.on('change', cb); },
    toString(): string { return String(mv.get()); },
    valueOf(): any { return mv.get(); },
  };
  return mv;
}
function __makeSpringMV(source: any, cfg: any, makeMV: (init: any) => any, onDispose?: (fn: () => void) => void) {
  const isSrcMV = source && typeof source === 'object' && typeof source.get === 'function' && typeof source.on === 'function';
  const init = Number(isSrcMV ? source.get() : (source ?? 0));
  const out = makeMV(init);
  if (!isSrcMV) return out;
  const hl = __springHalfLifeFromCfg(cfg, 0.095);
  const st = { x: init, v: 0 };
  let goal = init;
  let raf = 0;
  let lastTs = 0;
  const stop = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; };
  const unsub = source.on('change', (nextVal: any) => {
    goal = Number(nextVal ?? 0);
    if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
      stop(); st.x = goal; st.v = 0; out.set(goal); return;
    }
    if (Math.abs(st.x - goal) <= 0.002 && Math.abs(st.v) <= 0.02) { out.set(goal); return; }
    if (!raf) {
      lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const tick = (ts: number) => {
        const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000));
        lastTs = ts;
        const next = __stepSpring(st, goal, hl, dt);
        st.x = next.x; st.v = next.v;
        if (Math.abs(st.x - goal) <= 0.002 && Math.abs(st.v) <= 0.02) {
          st.x = goal; st.v = 0; raf = 0; out.set(goal); return;
        }
        out.set(st.x);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
  });
  onDispose?.(() => { unsub(); stop(); });
  return out;
}
function __makeTransformMV(source: any, inRangeOrFn: any, outRange?: any) {
  const srcs = Array.isArray(source) ? source : [source];
  return __createDerivedMotionValue(srcs, () => {
    if (typeof inRangeOrFn === 'function') {
      return Array.isArray(source) ? inRangeOrFn(source.map((s) => __unwrapMV(s))) : inRangeOrFn(__unwrapMV(source));
    }
    return __mapRange(Number(__unwrapMV(source) ?? 0), inRangeOrFn, outRange);
  });
}
function __useMotionTemplate(strings: TemplateStringsArray | string[], ...vals: any[]) {
  return __createDerivedMotionValue(vals, () => {
    let out = '';
    for (let i = 0; i < strings.length; i++) {
      out += strings[i];
      if (i < vals.length) out += String(__unwrapMV(vals[i]) ?? '');
    }
    return out;
  });
}
function __animate(target: any, to: any, opts?: any) {
  const isMV = target && typeof target === 'object' && typeof target.get === 'function' && typeof target.set === 'function';
  if (isMV && typeof target.__animStop === 'function') target.__animStop();
  let stopped = false;
  let rafId = 0;
  let resolveDone: (() => void) | null = null;
  const donePromise = new Promise<void>((res) => { resolveDone = res; });
  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (rafId && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
    if (isMV && target.__animStop === stop) target.__animStop = null;
    resolveDone?.();
  };
  if (!isMV || typeof to !== 'number') {
    if (isMV) target.set(to);
    opts?.onComplete?.();
    resolveDone?.();
    return { stop, cancel: stop, then: donePromise.then.bind(donePromise) };
  }
  const from = Number(target.get() ?? 0);
  const durMs = Math.max(0, Number(opts?.duration ?? 0.32) * 1000);
  if (__prefersReducedMotion() || durMs === 0 || Math.abs(to - from) < 1e-5 || typeof requestAnimationFrame !== 'function') {
    target.set(to);
    opts?.onUpdate?.(to);
    opts?.onComplete?.();
    resolveDone?.();
    return { stop, cancel: stop, then: donePromise.then.bind(donePromise) };
  }
  target.__animStop = stop;
  const easeArr = Array.isArray(opts?.ease) && opts.ease.length === 4 ? opts.ease : null;
  const easeFn = easeArr ? __createCubicBezier(easeArr[0], easeArr[1], easeArr[2], easeArr[3]) : __easeSilky;
  const startTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const tick = (now: number) => {
    if (stopped) return;
    const t = __clamp01(Math.max(0, now - startTs) / durMs);
    const cur = t >= 1 ? to : from + (to - from) * easeFn(t);
    target.set(cur);
    opts?.onUpdate?.(cur);
    if (t >= 1) {
      if (target.__animStop === stop) target.__animStop = null;
      stopped = true;
      opts?.onComplete?.();
      resolveDone?.();
    } else {
      rafId = requestAnimationFrame(tick);
    }
  };
  rafId = requestAnimationFrame(tick);
  return { stop, cancel: stop, then: donePromise.then.bind(donePromise) };
}
function __fmtCountNum(n: number, target: number): string {
  const dec = Number.isFinite(target) && !Number.isInteger(target) ? Math.min(4, (String(target).split('.')[1] || '').length) : 0;
  return dec > 0 ? Number(n.toFixed(dec)).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : Math.round(n).toLocaleString('en-US');
}
const cn = __cn;
const clamp01 = __clamp01;
const EASE_OUT_FAST: [number, number, number, number] = __EASE_FAST;
const EASE_AFFECTUI: [number, number, number, number] = __EASE_FAST;
const EASE_AFFECTUI_TEXT: [number, number, number, number] = __EASE_TEXT;
const EASE_AFFECTUI_SWEEP: [number, number, number, number] = __EASE_SWEEP;
const EASE_CHART: [number, number, number, number] = __EASE_CHART;
const EASE_CHART_GLIDE: [number, number, number, number] = __EASE_CHART;
const EASE_IN_OUT_SMOOTH: [number, number, number, number] = __EASE_SMOOTH;
const EXIT_RATIO = 0.68;
const DECELERATION_NORMAL = 0.998;
const DECELERATION_FAST = 0.99;
const perceptualSpring = __perceptualSpring;
const SPRING_CRISP = __perceptualSpring(0.28, 0.04);
const SPRING_SNAPPY = __perceptualSpring(0.28, 0.04);
const SPRING_MICRO_POP = __perceptualSpring(0.22, 0.12);
const SPRING_SHEET = __perceptualSpring(0.36, 0);
const SPRING_ZERO_BOUNCE = __perceptualSpring(0.36, 0);
const SPRING_SOFT = __perceptualSpring(0.42, 0.04);
const SPRING_GENTLE = __perceptualSpring(0.56, 0);
const TRANSITION_ENTER = { duration: 0.22, ease: __EASE_FAST };
const TRANSITION_EXIT = { duration: 0.14, ease: __EASE_FAST };
const prefersReducedMotion = __prefersReducedMotion;
const createCubicBezier = __createCubicBezier;
const easeAffectUI = __easeSilky;
const stepCriticallyDampedSpring = __stepSpring;
const useMotionTemplate = __useMotionTemplate;
const animate = __animate;
function interpolateRange(v: number, a: any, b: any, c?: any, d?: any): number { if (Array.isArray(a) && Array.isArray(b)) { const [inMin, inMax] = a, [outMin, outMax] = b; if (inMax === inMin) return outMin; let t = (v - inMin) / (inMax - inMin); if (c?.clamp !== false) t = __clamp01(t); const e = c?.easing ? c.easing(t) : t; return outMin + (outMax - outMin) * e; } const t = __clamp01((v - Number(a)) / ((Number(b) - Number(a)) || 1)); return Number(c) + t * (Number(d) - Number(c)); }
function perceptualScale(t: number, from?: number, to?: number): number { const u = __clamp01(t); if (from === undefined || to === undefined) return 0.96 + 0.04 * u; return from > 0 && to > 0 ? from * Math.pow(to / from, u) : from + (to - from) * u; }
function opticalDuration(distancePx: number, areaFraction = 0.15): number { const distTerm = Math.min(1, Math.max(0, Math.abs(distancePx)) / 480) * 140; const areaTerm = Math.min(1, Math.max(0, areaFraction)) * 90; return Math.round(Math.min(340, Math.max(110, 120 + distTerm + areaTerm))); }
function projectVelocity(v: number, decel = 0.998): number { return ((v / 1000) * decel) / (1 - decel); }
function rubberBandClamp(v: number, min: number, max: number, dim = 180, coeff = 0.55): number { if (v >= min && v <= max) return v; const over = v < min ? min - v : v - max; const d = Math.max(1, dim); const damp = (over * d * coeff) / (d + coeff * over); return v < min ? min - damp : max + damp; }
function laggedStagger(i: number, total: number, opts?: any) { const dur = opts?.itemDuration ?? 0.28; const step = total <= 1 ? 0 : Math.min(dur * (opts?.lagRatio ?? 0.14), (opts?.maxTotalDelay ?? 0.36) / Math.max(1, total - 1)); return { delayMs: Math.round(i * step * 1000), durationMs: Math.round(dur * 1000), delay: Number((i * step).toFixed(4)), duration: dur }; }
function staggerFrom(index: number, total = 1, opts?: any): number { if (typeof opts === 'number') return Math.abs(index - total) * opts; if (total <= 1) return 0; const from = opts?.from ?? 'first', step = opts?.step ?? 0.035, maxDelay = opts?.maxDelay ?? 0.32; const dist = from === 'last' ? total - 1 - index : from === 'center' ? Math.abs(index - (total - 1) / 2) : from === 'edges' ? Math.min(index, total - 1 - index) : index; const maxDist = from === 'center' || from === 'edges' ? Math.max(1, (total - 1) / 2) : Math.max(1, total - 1); return Number((dist * Math.min(step, maxDelay / maxDist)).toFixed(4)); }
const __MOTION_PROPS = new Set(["initial","animate","exit","transition","variants","custom","whileHover","whileTap","whileFocus","whileDrag","whileInView","viewport","layout","layoutId","layoutDependency","layoutScroll","layoutRoot","drag","dragConstraints","dragElastic","dragMomentum","dragTransition","dragControls","dragListener","dragPropagation","dragSnapToOrigin","dragDirectionLock","onDrag","onDragStart","onDragEnd","onDirectionLock","onAnimationStart","onAnimationComplete","onUpdate","onLayoutAnimationStart","onLayoutAnimationComplete","transformTemplate","onHoverStart","onHoverEnd","onTap","onTapStart","onTapCancel","onPan","onPanStart","onPanEnd","onViewportEnter","onViewportLeave","inherit"]);
const __UNITLESS = new Set(['opacity','zIndex','fontWeight','lineHeight','flex','flexGrow','flexShrink','order','scale','scaleX','scaleY','pathLength','fillOpacity','strokeOpacity','stopOpacity','columnCount','gridRow','gridColumn']);
const __TF_SHORTHANDS = new Set(['x','y','z','scale','scaleX','scaleY','rotate','rotateZ','rotateX','rotateY','skewX','skewY']);
const __AG_SPRING_LINEAR = 'linear(0, 0.141, 0.359, 0.562, 0.719, 0.828, 0.898, 0.941, 0.967, 0.982, 0.99, 0.995, 1)';
const __AG_TRANSITION = `transform 280ms ${__AG_SPRING_LINEAR}, left 280ms ${__AG_SPRING_LINEAR}, top 280ms ${__AG_SPRING_LINEAR}, right 280ms ${__AG_SPRING_LINEAR}, bottom 280ms ${__AG_SPRING_LINEAR}, width 280ms ${__AG_SPRING_LINEAR}, height 280ms ${__AG_SPRING_LINEAR}, clip-path 260ms cubic-bezier(0.22, 1, 0.36, 1), stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms cubic-bezier(0.22, 1, 0.36, 1)`;
function __agResolveVariant(anim: any, variants?: Record<string, any> | null, custom?: any): Record<string, any> | null {
  if (typeof anim === 'string') {
    if (variants && typeof variants === 'object' && anim in variants) {
      const v = variants[anim];
      return typeof v === 'function' ? v(custom) : v;
    }
    return null;
  }
  if (Array.isArray(anim) && variants && typeof variants === 'object') {
    const out: Record<string, any> = {};
    for (const key of anim) {
      if (typeof key === 'string' && key in variants) {
        const v = variants[key];
        const obj = typeof v === 'function' ? v(custom) : v;
        if (obj && typeof obj === 'object') Object.assign(out, obj);
      }
    }
    return out;
  }
  if (anim && typeof anim === 'object') return anim;
  if ((anim === undefined || anim === null) && variants && typeof variants === 'object') {
    for (const k of ['show', 'visible', 'center', 'animate', 'active', 'open']) {
      if (k in variants) {
        const v = variants[k];
        return typeof v === 'function' ? v(custom) : v;
      }
    }
  }
  return null;
}
function __agStyle(base?: Record<string, any> | null, anim?: Record<string, any> | null, drag?: any): string {
  const merged: Record<string, any> = {};
  const tfMap: Record<string, any> = {};
  const tfBase: string[] = [];
  const ingest = (src: Record<string, any> | null | undefined) => {
    if (!src || typeof src !== 'object') return;
    for (const [k, rawIn] of Object.entries(src)) {
      const raw = __unwrapMV(rawIn);
      const v = __unwrapMV(Array.isArray(raw) ? raw[raw.length - 1] : raw);
      if (v === undefined || v === null) continue;
      if (typeof v === 'number' && Number.isNaN(v)) continue;
      if (k === 'transitionEnd' && typeof v === 'object') { ingest(v); continue; }
      if (typeof v === 'object') continue;
      if (k === 'transform') { tfBase.length = 0; tfBase.push(String(v)); }
      else if (__TF_SHORTHANDS.has(k)) tfMap[k] = v;
      else if (k === 'pathLength') { merged.strokeDasharray = '1 1'; merged.strokeDashoffset = String(1 - Number(v)); }
      else merged[k] = v;
    }
  };
  ingest(base);
  ingest(anim);
  if (drag) {
    if (!merged.touchAction) merged.touchAction = drag === 'x' ? 'pan-y' : drag === 'y' ? 'pan-x' : 'none';
    if (!merged.userSelect) merged.userSelect = 'none';
  }
  const tf: string[] = [...tfBase];
  for (const [k, v] of Object.entries(tfMap)) {
    if (k === 'x') tf.push(`translateX(${typeof v === 'number' ? v + 'px' : v})`);
    else if (k === 'y') tf.push(`translateY(${typeof v === 'number' ? v + 'px' : v})`);
    else if (k === 'z') tf.push(`translateZ(${typeof v === 'number' ? v + 'px' : v})`);
    else if (k === 'scale') tf.push(`scale(${v})`);
    else if (k === 'scaleX') tf.push(`scaleX(${v})`);
    else if (k === 'scaleY') tf.push(`scaleY(${v})`);
    else if (k === 'rotate' || k === 'rotateZ') tf.push(`rotate(${typeof v === 'number' ? v + 'deg' : v})`);
    else if (k === 'rotateX') tf.push(`rotateX(${typeof v === 'number' ? v + 'deg' : v})`);
    else if (k === 'rotateY') tf.push(`rotateY(${typeof v === 'number' ? v + 'deg' : v})`);
    else if (k === 'skewX') tf.push(`skewX(${typeof v === 'number' ? v + 'deg' : v})`);
    else if (k === 'skewY') tf.push(`skewY(${typeof v === 'number' ? v + 'deg' : v})`);
  }
  if (anim && typeof anim === 'object' && !merged.transition) {
    merged.transition = __prefersReducedMotion() ? 'opacity 120ms ease' : __AG_TRANSITION;
  }
  if (tf.length > 0) merged.transform = tf.join(' ');
  const parts: string[] = [];
  for (const [k, raw] of Object.entries(merged)) {
    if (raw === undefined || raw === null || raw === false) continue;
    if (k === 'cssText') { parts.push(String(raw)); continue; }
    const val = __unwrapMV(Array.isArray(raw) ? raw[raw.length - 1] : raw);
    if (val === undefined || val === null || typeof val === 'object') continue;
    if (typeof val === 'number' && Number.isNaN(val)) continue;
    const cssKey = k.startsWith('--') ? k : k.replace(/^Webkit/, '-webkit-').replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    const cssVal = typeof val === 'number' && !__UNITLESS.has(k) && !k.startsWith('--') ? `${val}px` : String(val);
    parts.push(`${cssKey}:${cssVal}`);
  }
  return parts.join(';');
}
let __agDragSeq = 0;
function __agStartDrag(e: any, opts: any): void {
  if (!opts || !opts.drag) return;
  if (e && typeof e.button === 'number' && e.button !== 0) return;
  const el = (e?.currentTarget || e?.target) as any;
  if (!el || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
  const allowX = opts.drag === true || opts.drag === 'x' || opts.drag === '';
  const allowY = opts.drag === true || opts.drag === 'y' || opts.drag === '';
  if (!allowX && !allowY) return;
  const pointerId = e?.pointerId;
  const startX = Number(e?.clientX ?? 0);
  const startY = Number(e?.clientY ?? 0);
  let prevX = startX;
  let prevY = startY;
  const nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const samples: Array<{ x: number; y: number; t: number }> = [{ x: startX, y: startY, t: nowFn() }];
  const rawSx = opts.style?.x;
  const rawSy = opts.style?.y;
  const mvX = rawSx && typeof rawSx === 'object' && typeof rawSx.get === 'function' && typeof rawSx.set === 'function' ? rawSx : null;
  const mvY = rawSy && typeof rawSy === 'object' && typeof rawSy.get === 'function' && typeof rawSy.set === 'function' ? rawSy : null;
  const animObj = opts.anim && typeof opts.anim === 'object' ? opts.anim : null;
  const hasAnimX = Boolean(animObj && 'x' in animObj);
  const hasAnimY = Boolean(animObj && 'y' in animObj);
  const cRaw = opts.constraints;
  const isRefConstraint = Boolean(cRaw && typeof cRaw === 'object' && 'current' in cRaw);
  const cObj = cRaw && typeof cRaw === 'object' && !isRefConstraint ? cRaw : null;
  const isZeroBox = Boolean(cObj && ((cObj.top === 0 && cObj.bottom === 0) || (cObj.left === 0 && cObj.right === 0)));
  const isFree = !mvX && !mvY && !hasAnimX && !hasAnimY && !opts.snapToOrigin && !isZeroBox;
  let baseX = 0;
  let baseY = 0;
  if (isFree) {
    const fp = el.__agFreePos || { x: 0, y: 0 };
    baseX = Number(fp.x) || 0;
    baseY = Number(fp.y) || 0;
  } else {
    baseX = mvX ? Number(mvX.get() ?? 0) : hasAnimX ? Number(__unwrapMV(animObj.x) ?? 0) : Number(__unwrapMV(rawSx) ?? 0);
    baseY = mvY ? Number(mvY.get() ?? 0) : hasAnimY ? Number(__unwrapMV(animObj.y) ?? 0) : Number(__unwrapMV(rawSy) ?? 0);
    if (!Number.isFinite(baseX)) baseX = 0;
    if (!Number.isFinite(baseY)) baseY = 0;
  }
  let minX = -Infinity, maxX = Infinity, minY = -Infinity, maxY = Infinity;
  if (isRefConstraint) {
    const cEl = cRaw.current || el?.offsetParent || el?.parentElement || el?.parentNode;
    if (cEl && typeof cEl.getBoundingClientRect === 'function' && typeof el.getBoundingClientRect === 'function') {
      const cRect = cEl.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      if (cRect && eRect && cRect.width > 0 && cRect.height > 0) {
        minX = baseX + (cRect.left - eRect.left);
        maxX = baseX + (cRect.right - eRect.right);
        minY = baseY + (cRect.top - eRect.top);
        maxY = baseY + (cRect.bottom - eRect.bottom);
        if (minX > maxX) { const m = (minX + maxX) * 0.5; minX = maxX = m; }
        if (minY > maxY) { const m = (minY + maxY) * 0.5; minY = maxY = m; }
      }
    }
  } else if (cObj) {
    if (typeof cObj.left === 'number') minX = Math.min(cObj.left, baseX);
    if (typeof cObj.right === 'number') maxX = Math.max(cObj.right, baseX);
    if (typeof cObj.top === 'number') minY = Math.min(cObj.top, baseY);
    if (typeof cObj.bottom === 'number') maxY = Math.max(cObj.bottom, baseY);
  }
  const elastic = opts.elastic === false ? 0 : opts.elastic === true ? 0.2 : typeof opts.elastic === 'number' ? Math.max(0, Math.min(1, opts.elastic)) : 0.12;
  const clampAxis = (v: number, lo: number, hi: number): number => (v < lo ? lo - (lo - v) * elastic : v > hi ? hi + (v - hi) * elastic : v);
  const hardClamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
  let started = false;
  let curX = baseX;
  let curY = baseY;
  const token = ++__agDragSeq;
  const pushSample = (cx: number, cy: number) => {
    const t = nowFn();
    samples.push({ x: cx, y: cy, t });
    while (samples.length > 2 && t - samples[0].t > 90) samples.shift();
  };
  const getVelocity = (cx: number, cy: number) => {
    const first = samples[0];
    const dt = (nowFn() - first.t) / 1000;
    return {
      x: allowX && dt > 0.003 ? (cx - first.x) / dt : 0,
      y: allowY && dt > 0.003 ? (cy - first.y) / dt : 0,
    };
  };
  const makeInfo = (cx: number, cy: number, sdx: number, sdy: number) => ({
    point: { x: cx, y: cy },
    offset: { x: allowX ? cx - startX : 0, y: allowY ? cy - startY : 0 },
    delta: { x: allowX ? sdx : 0, y: allowY ? sdy : 0 },
    velocity: getVelocity(cx, cy),
  });
  const applyDomTf = (nx: number, ny: number, useTrans: boolean) => {
    if (!el?.style) return;
    const tf: string[] = [];
    if (allowX || hasAnimX || mvX) tf.push(`translateX(${nx}px)`);
    if (allowY || hasAnimY || mvY) tf.push(`translateY(${ny}px)`);
    const sc = animObj?.scale ?? opts.style?.scale;
    if (sc !== undefined && sc !== null) tf.push(`scale(${__unwrapMV(sc)})`);
    const rot = animObj?.rotate ?? opts.style?.rotate;
    if (rot !== undefined && rot !== null) {
      const rv = __unwrapMV(rot);
      tf.push(`rotate(${typeof rv === 'number' ? rv + 'deg' : rv})`);
    }
    el.style.transition = useTrans ? (__prefersReducedMotion() ? 'opacity 120ms ease' : __AG_TRANSITION) : 'none';
    if (tf.length > 0) el.style.transform = tf.join(' ');
  };
  const onMove = (me: any) => {
    if (pointerId !== undefined && me?.pointerId !== undefined && me.pointerId !== pointerId) return;
    const cx = Number(me?.clientX ?? prevX);
    const cy = Number(me?.clientY ?? prevY);
    const rawDx = allowX ? cx - startX : 0;
    const rawDy = allowY ? cy - startY : 0;
    if (!started) {
      if (Math.hypot(rawDx, rawDy) < 3) return;
      started = true;
      el.__agDragActive = token;
      if (mvX) mvX.stop?.();
      if (mvY) mvY.stop?.();
      try { if (pointerId !== undefined) el.setPointerCapture?.(pointerId); } catch {}
      opts.onDragStart?.(me, makeInfo(cx, cy, cx - prevX, cy - prevY));
    }
    pushSample(cx, cy);
    const sdx = cx - prevX;
    const sdy = cy - prevY;
    prevX = cx;
    prevY = cy;
    curX = allowX ? clampAxis(baseX + rawDx, minX, maxX) : baseX;
    curY = allowY ? clampAxis(baseY + rawDy, minY, maxY) : baseY;
    applyDomTf(curX, curY, false);
    if (mvX && allowX) mvX.set(curX);
    if (mvY && allowY) mvY.set(curY);
    if (typeof queueMicrotask === 'function') {
      const snapX = curX, snapY = curY;
      queueMicrotask(() => { if (el.__agDragActive === token) applyDomTf(snapX, snapY, false); });
    }
    opts.onDrag?.(me, makeInfo(cx, cy, sdx, sdy));
  };
  const onUp = (ue: any) => {
    if (pointerId !== undefined && ue?.pointerId !== undefined && ue.pointerId !== pointerId) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!started) return;
    if (el.__agDragActive === token) el.__agDragActive = 0;
    try { if (pointerId !== undefined) el.releasePointerCapture?.(pointerId); } catch {}
    if (typeof el.addEventListener === 'function') {
      const suppress = (ce: any) => { ce?.stopPropagation?.(); ce?.preventDefault?.(); el.removeEventListener?.('click', suppress, true); };
      el.addEventListener('click', suppress, true);
      setTimeout(() => { el.removeEventListener?.('click', suppress, true); }, 60);
    }
    const cx = Number(ue?.clientX ?? prevX);
    const cy = Number(ue?.clientY ?? prevY);
    pushSample(cx, cy);
    const endInfo = makeInfo(cx, cy, cx - prevX, cy - prevY);
    if (isFree) {
      const sx = allowX ? hardClamp(curX, minX, maxX) : 0;
      const sy = allowY ? hardClamp(curY, minY, maxY) : 0;
      el.__agFreePos = { x: sx, y: sy };
      applyDomTf(sx, sy, true);
      opts.onDragEnd?.(ue, endInfo);
    } else if ((!mvX && allowX) || (!mvY && allowY)) {
      const snapBackX = opts.snapToOrigin ? 0 : baseX;
      const snapBackY = opts.snapToOrigin ? 0 : baseY;
      applyDomTf(snapBackX, snapBackY, true);
      opts.onDragEnd?.(ue, endInfo);
    } else {
      opts.onDragEnd?.(ue, endInfo);
    }
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}
function formatDuration(sec?: number): string { if (sec === undefined || sec === null) return '0s'; const s = Math.max(0, Math.floor(sec)); if (s < 60) return `${s}s`; const m = Math.floor(s / 60), rem = s % 60; return `${m}m ${rem.toString().padStart(2, '0')}s`; }
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: __cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
function createAgMotionValue<T = any>(init: T) {
  const sig = ref<any>(init);
  return __bindMotionValue<T>(init, () => sig.value, (v) => { sig.value = v; });
}
const useMotionValue = createAgMotionValue;
function useSpring(src: any, cfg?: any) { return __makeSpringMV(src, cfg, createAgMotionValue, onScopeDispose); }
const useTransform = __makeTransformMV;
function __makeVueSpring(getGoal: () => number, getHl: () => number, getPrec: () => number) {
  let inited = false, raf = 0, goal = 0, lastTs = 0;
  const st = { x: 0, v: 0 };
  const sig = ref(0);
  const stop = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; };
  const out = computed(() => {
    const tracked = sig.value;
    if (!inited) { const init = Number(getGoal() ?? 0); st.x = init; goal = init; inited = true; return init; }
    return tracked;
  });
  const start = () => {
    watchEffect(() => {
      const nextGoal = Number(getGoal() ?? 0);
      const hl = Math.max(0.015, Number(getHl() ?? 0.085));
      const prec = Math.max(1e-5, Number(getPrec() ?? 0.002));
      if (!inited) { st.x = nextGoal; st.v = 0; goal = nextGoal; inited = true; sig.value = nextGoal; return; }
      goal = nextGoal;
      if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function') { stop(); st.x = nextGoal; st.v = 0; sig.value = nextGoal; return; }
      if (Math.abs(st.x - nextGoal) <= prec && Math.abs(st.v) <= prec * 10) { if (sig.value !== nextGoal) sig.value = nextGoal; return; }
      if (!raf) {
        lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const tick = (ts: number) => {
          const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000)); lastTs = ts;
          const next = __stepSpring(st, goal, hl, dt); st.x = next.x; st.v = next.v;
          if (Math.abs(st.x - goal) <= prec && Math.abs(st.v) <= prec * 10) { st.x = goal; st.v = 0; raf = 0; sig.value = goal; return; }
          sig.value = st.x; raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
    });
    onScopeDispose(stop);
  };
  return { ref: out, start };
}
function __makeVuePoint(getX: () => number, getY: () => number, getHl: () => number) {
  let inited = false, raf = 0, gx = 0, gy = 0, lastTs = 0;
  const sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 };
  const sig = ref({ x: 0, y: 0 });
  const stop = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; };
  const out = computed(() => {
    const tracked = sig.value;
    if (!inited) { const ix = Number(getX() ?? 0), iy = Number(getY() ?? 0); sx.x = ix; sy.x = iy; gx = ix; gy = iy; inited = true; return { x: ix, y: iy }; }
    return tracked;
  });
  const start = () => {
    watchEffect(() => {
      const nx = Number(getX() ?? 0), ny = Number(getY() ?? 0), hl = Math.max(0.015, Number(getHl() ?? 0.065));
      if (!inited) { sx.x = nx; sy.x = ny; gx = nx; gy = ny; inited = true; sig.value = { x: nx, y: ny }; return; }
      gx = nx; gy = ny;
      if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function') { stop(); sx.x = nx; sx.v = 0; sy.x = ny; sy.v = 0; sig.value = { x: nx, y: ny }; return; }
      if (Math.abs(sx.x - nx) <= 0.02 && Math.abs(sy.x - ny) <= 0.02 && Math.abs(sx.v) <= 0.2 && Math.abs(sy.v) <= 0.2) { sig.value = { x: nx, y: ny }; return; }
      if (!raf) {
        lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const tick = (ts: number) => {
          const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000)); lastTs = ts;
          const rx = __stepSpring(sx, gx, hl, dt), ry = __stepSpring(sy, gy, hl, dt);
          sx.x = rx.x; sx.v = rx.v; sy.x = ry.x; sy.v = ry.v;
          if (Math.abs(sx.x - gx) <= 0.02 && Math.abs(sy.x - gy) <= 0.02 && Math.abs(sx.v) <= 0.2 && Math.abs(sy.v) <= 0.2) { sx.x = gx; sx.v = 0; sy.x = gy; sy.v = 0; raf = 0; sig.value = { x: gx, y: gy }; return; }
          sig.value = { x: sx.x, y: sy.x }; raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
    });
    onScopeDispose(stop);
  };
  return { ref: out, start };
}
const React: any = {
  Fragment,
  createElement: h,
  memo: (fn: any) => fn,
  forwardRef: (fn: any) => fn,
  useRef: <T = any>(init: T = null as any) => ({ current: init }),
  useId: () => 'ag-' + Math.random().toString(36).slice(2, 8),
  useState: <T = any>(init?: T | (() => T)): [T, (v: any) => void] => {
    const r = ref<any>(typeof init === 'function' ? (init as any)() : init);
    return [r.value, (n: any) => { r.value = typeof n === 'function' ? n(r.value) : n; }];
  },
  useMemo: <T = any>(fn: () => T, _deps?: any[]) => fn(),
  useCallback: <T = any>(fn: T, _deps?: any[]) => fn,
  useEffect: (cb: () => any, _deps?: any[]) => { watchEffect((onCleanup) => { const c = cb(); if (typeof c === 'function') onCleanup(c); }); },
  useLayoutEffect: (cb: () => any, _deps?: any[]) => { watchEffect((onCleanup) => { const c = cb(); if (typeof c === 'function') onCleanup(c); }); },
};
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "DollarSign": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Filter": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Wrench": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
    return h('button', { ...attrs, type: p.type ?? 'button', disabled: p.disabled, title: p.title, onClick: (e: any) => emit('click', e), onPointerdown: (e: any) => emit('pointerdown', e), class: __cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, attrs.class) }, slots.default?.());
  };
}});
const AnimatedCount = defineComponent({ props: ['value', 'suffix', 'prefix'], setup(p, { attrs }) {
  const init = typeof p.value === 'number' && Number.isFinite(p.value) ? p.value : 0;
  const disp = ref(init);
  let curVal = init, targetVal = init, raf = 0;
  watchEffect(() => {
    const next = p.value;
    if (typeof next !== 'number' || !Number.isFinite(next) || next === targetVal) return;
    const from = curVal; targetVal = next;
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || Math.abs(next - from) < 1e-6) { curVal = next; raf = 0; disp.value = next; return; }
    const startTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now: number) => {
      const t = __clamp01((now - startTs) / 320);
      const c = t >= 1 ? next : from + (next - from) * __easeSilky(t);
      curVal = c; disp.value = c;
      raf = t >= 1 ? 0 : requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  onScopeDispose(() => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); });
  return () => h('span', { class: __cn('font-mono-num tabular-nums', attrs.class) }, `${p.prefix ?? ''}${typeof p.value === 'number' && Number.isFinite(p.value) ? __fmtCountNum(disp.value, p.value) : (p.value ?? '')}${p.suffix ?? ''}`);
}});
const AnimatedCost = defineComponent({ props: ['value', 'decimals'], setup(p, { attrs }) {
  const init = Number(p.value ?? 0);
  const disp = ref(init);
  let curVal = init, targetVal = init, raf = 0;
  watchEffect(() => {
    const next = Number(p.value ?? 0);
    if (!Number.isFinite(next) || next === targetVal) return;
    const from = curVal; targetVal = next;
    if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
    if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || Math.abs(next - from) < 1e-6) { curVal = next; raf = 0; disp.value = next; return; }
    const startTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now: number) => {
      const t = __clamp01((now - startTs) / 320);
      const c = t >= 1 ? next : from + (next - from) * __easeSilky(t);
      curVal = c; disp.value = c;
      raf = t >= 1 ? 0 : requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  onScopeDispose(() => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); });
  return () => h('span', { class: __cn('font-mono-num tabular-nums', attrs.class) }, `$${disp.value.toFixed(p.decimals ?? 2)}`);
}});
const BlurSwapLabel = defineComponent({ props: ['text', 'shimmer'], setup(p, { attrs }) {
  const cur = ref(String(p.text ?? ''));
  const prev = ref<string | null>(null);
  const swapping = ref(false);
  let timer: any = 0;
  watchEffect(() => {
    const next = String(p.text ?? '');
    if (next === cur.value) return;
    if (__prefersReducedMotion()) { cur.value = next; prev.value = null; swapping.value = false; return; }
    prev.value = cur.value; cur.value = next; swapping.value = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { prev.value = null; swapping.value = false; timer = 0; }, 260);
  });
  onScopeDispose(() => { if (timer) clearTimeout(timer); });
  return () => h('span', { class: __cn('relative inline-flex items-center align-middle', swapping.value && 'overflow-hidden', attrs.class) }, [
    h('span', { key: cur.value, class: __cn('inline-block whitespace-nowrap', swapping.value && 'ui-blur-roll-in', p.shimmer && 'ui-shimmer-text') }, cur.value),
    prev.value !== null ? h('span', { 'aria-hidden': 'true', class: 'ui-blur-roll-out pointer-events-none absolute inset-0 inline-flex items-center whitespace-nowrap text-[var(--fg-muted)]' }, prev.value) : null,
  ]);
}});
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
const Activity = defineComponent({ name: "Activity", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Activity", p.class, p.size, p.style); } });
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
const Cpu = defineComponent({ name: "Cpu", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Cpu", p.class, p.size, p.style); } });
const DollarSign = defineComponent({ name: "DollarSign", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("DollarSign", p.class, p.size, p.style); } });
const Filter = defineComponent({ name: "Filter", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Filter", p.class, p.size, p.style); } });
const Plus = defineComponent({ name: "Plus", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Plus", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Wrench = defineComponent({ name: "Wrench", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Wrench", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
type FacetField = 'status' | 'model' | 'cost' | 'tool';
interface ActiveFacet {
  id: string;
  field: FacetField;
  label: string;
  operator: string;
  valueLabel: string;
  value: string;
}
interface AgentRunItem {
  id: string;
  code: string;
  title: string;
  status: AgentNodeStatus;
  modelGroup: 'Opus' | 'Sonnet' | 'GPT-5';
  modelLabel: string;
  cost: number;
  durationSec: number;
  tools: ToolKind[];
}
const AGENT_RUNS: AgentRunItem[] = [
  {
    id: 'r1',
    code: 'run_84a2',
    title: 'Pricing tier reconciliation & Stripe sync',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.84,
    durationSec: 142,
    tools: ['stripe', 'database', 'code'],
  },
  {
    id: 'r2',
    code: 'run_84a9',
    title: 'Enterprise SSO SAML metadata verifier',
    status: 'running',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.26,
    durationSec: 218,
    tools: ['shield', 'terminal', 'github'],
  },
  {
    id: 'r3',
    code: 'run_84b4',
    title: 'Checkout webhook retry test suite',
    status: 'done',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 0.62,
    durationSec: 94,
    tools: ['terminal', 'code'],
  },
  {
    id: 'r4',
    code: 'run_84c1',
    title: 'Onboarding docs changelog sweep',
    status: 'running',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.31,
    durationSec: 64,
    tools: ['doc', 'github'],
  },
  {
    id: 'r5',
    code: 'run_84c8',
    title: 'Production schema index migration gate',
    status: 'needs-you',
    modelGroup: 'Opus',
    modelLabel: 'Opus 4.5',
    cost: 1.48,
    durationSec: 305,
    tools: ['database', 'shield'],
  },
  {
    id: 'r6',
    code: 'run_84d3',
    title: 'Invoice PDF layout regression check',
    status: 'done',
    modelGroup: 'GPT-5',
    modelLabel: 'GPT-5.2',
    cost: 0.19,
    durationSec: 47,
    tools: ['browser', 'code'],
  },
  {
    id: 'r7',
    code: 'run_84e0',
    title: 'Rate-limit fallback chaos probe',
    status: 'failed',
    modelGroup: 'Sonnet',
    modelLabel: 'Sonnet 4.5',
    cost: 0.74,
    durationSec: 112,
    tools: ['terminal', 'chart'],
  },
];
const FACET_CATALOG: {
  group: string;
  field: FacetField;
  options: Omit<ActiveFacet, 'id'>[];
}[] = [
  {
    group: 'Status',
    field: 'status',
    options: [
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Done', value: 'done' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Needs you', value: 'needs-you' },
      { field: 'status', label: 'Status', operator: 'is', valueLabel: 'Failed', value: 'failed' },
    ],
  },
  {
    group: 'Model',
    field: 'model',
    options: [
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'Sonnet', value: 'Sonnet' },
      { field: 'model', label: 'Model', operator: 'is', valueLabel: 'GPT-5', value: 'GPT-5' },
    ],
  },
  {
    group: 'Cost',
    field: 'cost',
    options: [
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
      { field: 'cost', label: 'Cost', operator: '>', valueLabel: '$1.00', value: 'gt:1.0' },
      { field: 'cost', label: 'Cost', operator: '<', valueLabel: '$0.50', value: 'lt:0.5' },
    ],
  },
  {
    group: 'Tool',
    field: 'tool',
    options: [
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Terminal', value: 'terminal' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Database', value: 'database' },
      { field: 'tool', label: 'Tool', operator: 'uses', valueLabel: 'Shield', value: 'shield' },
    ],
  },
];
const DEFAULT_FACETS: ActiveFacet[] = [
  { id: 'status:running', field: 'status', label: 'Status', operator: 'is', valueLabel: 'Running', value: 'running' },
  { id: 'model:Opus', field: 'model', label: 'Model', operator: 'is', valueLabel: 'Opus', value: 'Opus' },
  { id: 'cost:gt:0.5', field: 'cost', label: 'Cost', operator: '>', valueLabel: '$0.50', value: 'gt:0.5' },
];
function fieldIcon(field: FacetField) {
  switch (field) {
    case 'status':
      return Activity;
    case 'model':
      return Cpu;
    case 'cost':
      return DollarSign;
    case 'tool':
      return Wrench;
  }
}
function matchesFacet(run: AgentRunItem, facet: ActiveFacet): boolean {
  switch (facet.field) {
    case 'status':
      return run.status === facet.value;
    case 'model':
      return run.modelGroup === facet.value;
    case 'cost': {
      const [cmp, raw] = facet.value.split(':');
      const threshold = Number(raw);
      return cmp === 'gt' ? run.cost > threshold : run.cost < threshold;
    }
    case 'tool':
      return run.tools.includes(facet.value as ToolKind);
  }
}
const facets = ref<ActiveFacet[]>(DEFAULT_FACETS) as Ref<ActiveFacet[]>;
const setFacets = (__next: any) => { facets.value = typeof __next === 'function' ? __next(facets.value) : __next; };
const popoverOpen = ref(false) as Ref<any>;
const setPopoverOpen = (__next: any) => { popoverOpen.value = typeof __next === 'function' ? __next(popoverOpen.value) : __next; };
const filteredRuns = computed(() => ((() => {
    if (facets.value.length === 0) return AGENT_RUNS;
    return AGENT_RUNS.filter((run) => facets.value.every((facet) => matchesFacet(run, facet)));
  })()));
const toggleFacetOption = (option: Omit<ActiveFacet, 'id'>) => {
    const nextId = `${option.field}:${option.value}`;
    setFacets((prev) => {
      const exactExists = prev.some((f) => f.id === nextId);
      if (exactExists) {
        return prev.filter((f) => f.id !== nextId);
      }
      const withoutSameField = prev.filter((f) => f.field !== option.field);
      return [...withoutSameField, { ...option, id: nextId }];
    });
  };
const removeFacet = (id: string) => {
    setFacets((prev) => prev.filter((f) => f.id !== id));
  };
const cycleFacetValue = (facet: ActiveFacet) => {
    const group = FACET_CATALOG.find((g) => g.field === facet.field);
    if (!group) return;
    const currentIdx = group.options.findIndex((o) => o.value === facet.value);
    const nextOption = group.options[(currentIdx + 1) % group.options.length];
    const nextId = `${nextOption.field}:${nextOption.value}`;
    setFacets((prev) =>
      prev.map((f) => (f.id === facet.id ? { ...nextOption, id: nextId } : f))
    );
  };
const clearAll = () => setFacets([]);
const resetDefaults = () => setFacets(DEFAULT_FACETS);
const isDefaultState = computed(() => (facets.value.length === DEFAULT_FACETS.length &&
    DEFAULT_FACETS.every((d) => facets.value.some((f) => f.id === d.id))));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (' '); }
function __vf_2() { return (facets.value.length > 0); }
function __vf_3() { return (!isDefaultState.value); }
function __vlist_4() {
  return (facets.value || []).map((facet: any, __idx: number) => {
                const Icon = fieldIcon(facet.field);
                return { __br: 0, facet, Icon, __idx };
              });
}
function __vf_5(__r_5: any, __idx_5: any) { return (__agStyle(null, { opacity: 1, scale: 1, transition: TRANSITION_ENTER })); }
function __vh_6($event: any, __r_5: any, __idx_5: any) { return (() => cycleFacetValue(__r_5.facet))($event); }
function __vh_7($event: any, __r_5: any, __idx_5: any) { return (() => removeFacet(__r_5.facet.id))($event); }
function __vf_8(__r_5: any, __idx_5: any) { return (`Remove ${__r_5.facet.label} filter`); }
function __vf_9() { return (8); }
function __vlist_10() {
  return (FACET_CATALOG || []).map((group: any, __idx: number) => {
                      const GroupIcon = fieldIcon(group.field);
                      return { __br: 0, group, GroupIcon, __idx };
                    });
}
function __vlist_11(__r_11: any, __idx_11: any) {
  return (__r_11.group.options || []).map((opt: any, __idx: number) => {
                              const optionId = `${opt.field}:${opt.value}`;
                              const active = facets.value.some((f) => f.id === optionId);
                              return { __br: 0, opt, optionId, active, __idx };
                            });
}
function __vh_12($event: any, __r_11: any, __idx_11: any, __r_12: any, __idx_12: any) { return (() => toggleFacetOption(__r_12.opt))($event); }
function __vf_13(__r_11: any, __idx_11: any, __r_12: any, __idx_12: any) { return (cn(
                                    'inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-medium transition-colors duration-150',
                                    __r_12.active
                                      ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                                  )); }
function __vf_14(__r_11: any, __idx_11: any, __r_12: any, __idx_12: any) { return (__r_12.opt.operator !== 'is' && __r_12.opt.operator !== 'uses'
                                      ? `${__r_12.opt.operator} ${__r_12.opt.valueLabel}`
                                      : __r_12.opt.valueLabel); }
function __vf_15() { return (filteredRuns.value.length > 0); }
function __vf_16(run: any, idx: any) { return (cn(
                      'flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 transition-colors duration-150 hover:bg-[var(--surface-hover)]/65',
                      idx > 0 && 'surface-hairline-row'
                    )); }
function __vf_17(run: any, idx: any) { return (__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })); }
function __vf_18(run: any, idx: any) { return (formatDuration(run.durationSec)); }
function __vf_19(run: any, idx: any) { return (defaultFormatCost(run.cost)); }
function __vf_20() { return (__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Filter class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Filter><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Filter Facets
            </span><span class="inline-flex items-center gap-1 text-[11.5px] text-[var(--fg-subtle)]">· <AnimatedCount :value="filteredRuns.length" class="text-[var(--fg-muted)]"></AnimatedCount>of{{ __vf_1() }}<span class="font-mono-num">{{ AGENT_RUNS.length }}</span>runs
            </span></div><div class="flex items-center gap-1"><template v-if="__vf_2()"><Button size="xs" variant="ghost" @click="clearAll($event)">Clear
              </Button></template><template v-if="__vf_3()"><Button size="xs" variant="ghost" @click="resetDefaults($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Defaults
              </Button></template></div></div><div class="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]"><div class="flex flex-wrap items-center gap-1.5 px-2.5 py-2"><template v-for="(__r_5, __idx_5) in __vlist_4()" :key="__idx_5"><div class="inline-flex h-[26px] items-center overflow-hidden rounded-[7px] bg-[var(--surface)] text-[11.5px] shadow-[var(--shadow-hairline)]" :style="__vf_5(__r_5, __idx_5)"><span class="inline-flex h-full items-center gap-1 border-r border-[var(--hairline)] px-2 text-[var(--fg-muted)]"><component :is="__r_5.Icon" class="h-3 w-3 text-[var(--fg-subtle)]"></component><span>{{ __r_5.facet.label }}</span></span><span class="inline-flex h-full items-center border-r border-[var(--hairline)] bg-[var(--surface-subtle)] px-1.5 text-[11px] text-[var(--fg-subtle)]">{{ __r_5.facet.operator }}</span><button type="button" @click="__vh_6($event, __r_5, __idx_5)" title="Click to cycle value" class="inline-flex h-full cursor-pointer items-center border-r border-[var(--hairline)] px-2 font-medium text-[var(--fg)] transition-colors hover:bg-[var(--surface-hover)]">{{ __r_5.facet.valueLabel }}</button><button type="button" @click="__vh_7($event, __r_5, __idx_5)" :aria-label="__vf_8(__r_5, __idx_5)" class="inline-flex h-full w-6 cursor-pointer items-center justify-center text-[var(--fg-subtle)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><X class="h-3 w-3"></X></button></div></template><Popover :open="popoverOpen" :onOpenChange="setPopoverOpen"><PopoverTrigger><Button size="xs" variant="secondary" class="h-[26px] rounded-[7px] px-2"><Plus class="h-3 w-3 text-[var(--fg-subtle)]"></Plus>Filter
                </Button></PopoverTrigger><PopoverContent align="start" :sideOffset="__vf_9()"><div class="space-y-3"><div class="flex items-center justify-between"><span class="text-[11.5px] font-medium text-[var(--fg)]">Add or toggle facet
                    </span><span class="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">{{ facets.length }}active
                    </span></div><div class="space-y-2.5"><template v-for="(__r_11, __idx_11) in __vlist_10()" :key="__idx_11"><div><div class="mb-1 flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-subtle)]"><component :is="__r_11.GroupIcon" class="h-3 w-3"></component><span>{{ __r_11.group.group }}</span></div><div class="flex flex-wrap gap-1"><template v-for="(__r_12, __idx_12) in __vlist_11(__r_11, __idx_11)" :key="__idx_12"><button type="button" @click="__vh_12($event, __r_11, __idx_11, __r_12, __idx_12)" :class="__vf_13(__r_11, __idx_11, __r_12, __idx_12)"><template v-if="__r_12.active"><Check class="h-2.5 w-2.5"></Check></template><span>{{ __vf_14(__r_11, __idx_11, __r_12, __idx_12) }}</span></button></template></div></div></template></div></div></PopoverContent></Popover></div><div class="surface-hairline-row flex min-h-[208px] flex-col bg-[var(--surface)]/55"><template v-if="__vf_15()"><template v-for="(run, idx) in filteredRuns" :key="idx"><div :class="__vf_16(run, idx)" :style="__vf_17(run, idx)"><div class="flex min-w-0 flex-1 items-center gap-2.5"><StatusPill :status="run.status"></StatusPill><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{{ run.title }}</p><div class="mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span class="font-mono-code">{{ run.code }}</span><span>·</span><span>{{ run.modelLabel }}</span><ToolBadgeCluster :tools="run.tools" size="xs"></ToolBadgeCluster></div></div></div><div class="flex shrink-0 items-center gap-3 text-[11px]"><span class="font-mono-num text-[var(--fg-subtle)]">{{ __vf_18(run, idx) }}</span><span class="font-mono-num min-w-[42px] text-right font-medium text-[var(--fg)]">{{ __vf_19(run, idx) }}</span></div></div></template></template><template v-else><div class="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center" :style="__vf_20()"><p class="text-[12px] font-medium text-[var(--fg)]">No agent runs match all active facets
                  </p><p class="mt-1 text-[11.5px] text-[var(--fg-subtle)]">Remove a filter pill or click any value to cycle constraints.
                  </p><div class="mt-3 flex items-center gap-1.5"><Button size="xs" variant="secondary" @click="clearAll($event)">Show all runs
                    </Button><Button size="xs" variant="ghost" @click="resetDefaults($event)">Restore defaults
                    </Button></div></div></template></div></div></div>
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



@keyframes uiBlurRollIn {
  from { opacity: 0; filter: blur(2px); transform: translateY(55%); }
  to { opacity: 1; filter: blur(0); transform: translateY(0); }
}
@keyframes uiBlurRollOut {
  from { opacity: 1; filter: blur(0); transform: translateY(0); }
  to { opacity: 0; filter: blur(2px); transform: translateY(-55%); }
}
.ui-blur-roll-in, :deep(.ui-blur-roll-in) { animation: uiBlurRollIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.ui-blur-roll-out, :deep(.ui-blur-roll-out) { animation: uiBlurRollOut 190ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes uiShimmerText {
  0% { background-position: 120% 0; }
  100% { background-position: -120% 0; }
}
.ui-shimmer-text, :deep(.ui-shimmer-text) {
  background: linear-gradient(110deg, rgba(15,23,42,0.46) 32%, rgba(15,23,42,0.92) 50%, rgba(15,23,42,0.46) 68%);
  background-size: 240% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: uiShimmerText 2.1s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .ui-blur-roll-in, .ui-blur-roll-out, .ui-shimmer-text { animation: none !important; }
  .ui-shimmer-text { color: var(--fg-muted); background: none; -webkit-background-clip: border-box; background-clip: border-box; }
}

</style>
