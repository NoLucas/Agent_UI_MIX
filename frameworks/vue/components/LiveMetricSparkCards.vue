<script setup lang="ts">
import { Fragment, computed, defineComponent, h, onScopeDispose, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
declare namespace React { type ReactNode = any; type ReactElement = any; type ReactPortal = any; type ElementType<P = any> = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type ComponentProps<T = any> = any; type ComponentPropsWithoutRef<T = any> = any; type ComponentRef<T = any> = any; type Dispatch<A = any> = (value: A) => void; type SetStateAction<S = any> = S | ((prevState: S) => S); type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type ClipboardEvent<T = any> = any; type UIEvent<T = any> = any; type AnimationEvent<T = any> = any; type TransitionEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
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
function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  const n = points.length;
  const dx: number[] = [], dy: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = points[i + 1].x - points[i].x;
    dy[i] = points[i + 1].y - points[i].y;
    m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
  }
  const t: number[] = new Array(n).fill(0);
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(m[i]) < 1e-6) { t[i] = 0; t[i + 1] = 0; }
    else { const a = t[i] / m[i], b = t[i + 1] / m[i], h = Math.hypot(a, b); if (h > 3) { t[i] = (3 / h) * a * m[i]; t[i + 1] = (3 / h) * b * m[i]; } }
  }
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i], p1 = points[i + 1], seg = dx[i] / 3;
    d += ` C ${(p0.x + seg).toFixed(2)} ${(p0.y + t[i] * seg).toFixed(2)}, ${(p1.x - seg).toFixed(2)} ${(p1.y - t[i + 1] * seg).toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}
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
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
type TimeRange = '1h' | '6h' | '24h';
interface SparkMetricConfig {
  id: 'rpm' | 'latency' | 'tokens' | 'spend';
  label: string;
  stroke: string;
  kind: 'count' | 'cost';
  suffix?: string;
  formatCompact: (v: number) => string;
  series: Record<TimeRange, number[]>;
}
interface Point {
  x: number;
  y: number;
}
const POINT_COUNT = 20;
const TIMESTAMPS: Record<TimeRange, string[]> = {
  '1h': [
    '11:03', '11:06', '11:09', '11:12', '11:15', '11:18', '11:21', '11:24', '11:27', '11:30',
    '11:33', '11:36', '11:39', '11:42', '11:45', '11:48', '11:51', '11:54', '11:57', '12:00',
  ],
  '6h': [
    '06:18', '06:36', '06:54', '07:12', '07:30', '07:48', '08:06', '08:24', '08:42', '09:00',
    '09:18', '09:36', '09:54', '10:12', '10:30', '10:48', '11:06', '11:24', '11:42', '12:00',
  ],
  '24h': [
    '13:00', '14:15', '15:30', '16:45', '18:00', '19:15', '20:30', '21:45', '23:00', '00:15',
    '01:30', '02:45', '04:00', '05:15', '06:30', '07:45', '09:00', '10:15', '11:00', '12:00',
  ],
};
const METRICS: SparkMetricConfig[] = [
  {
    id: 'rpm',
    label: 'Requests / min',
    stroke: 'var(--chart-blue)',
    kind: 'count',
    formatCompact: (v) => `${Math.round(v).toLocaleString('en-US')}`,
    series: {
      '1h': [940, 985, 1020, 1065, 1110, 1090, 1145, 1210, 1295, 1340, 1280, 1240, 1275, 1315, 1390, 1420, 1365, 1310, 1290, 1324],
      '6h': [680, 720, 760, 810, 890, 940, 1015, 1090, 1160, 1240, 1295, 1330, 1280, 1225, 1260, 1310, 1355, 1380, 1345, 1324],
      '24h': [820, 910, 980, 1040, 990, 860, 740, 620, 510, 440, 410, 430, 495, 610, 780, 960, 1150, 1280, 1340, 1324],
    },
  },
  {
    id: 'latency',
    label: 'P95 Latency',
    stroke: 'var(--chart-violet)',
    kind: 'count',
    suffix: ' ms',
    formatCompact: (v) => `${Math.round(v)}ms`,
    series: {
      '1h': [142, 138, 145, 151, 148, 156, 162, 174, 198, 212, 189, 176, 164, 158, 169, 173, 155, 149, 144, 146],
      '6h': [128, 131, 134, 139, 145, 152, 149, 164, 178, 185, 192, 184, 171, 162, 158, 166, 159, 151, 148, 146],
      '24h': [154, 162, 171, 168, 158, 144, 132, 124, 118, 115, 114, 119, 126, 135, 146, 162, 178, 169, 152, 146],
    },
  },
  {
    id: 'tokens',
    label: 'Token Rate',
    stroke: 'var(--chart-green)',
    kind: 'count',
    suffix: 'k/s',
    formatCompact: (v) => `${v.toFixed(1)}k`,
    series: {
      '1h': [31.2, 32.8, 34.1, 35.6, 37.2, 36.4, 38.9, 41.2, 44.8, 46.5, 43.9, 42.1, 43.4, 45.2, 48.1, 49.4, 46.8, 44.5, 43.2, 44.6],
      '6h': [22.4, 24.1, 25.8, 28.0, 30.6, 32.4, 35.2, 38.1, 40.4, 43.2, 45.1, 46.0, 44.2, 41.8, 43.1, 45.0, 46.4, 47.2, 45.3, 44.6],
      '24h': [28.4, 31.8, 34.5, 36.2, 33.9, 29.1, 24.6, 20.4, 16.8, 14.2, 13.5, 14.4, 16.9, 21.3, 27.8, 34.6, 40.8, 44.9, 46.2, 44.6],
    },
  },
  {
    id: 'spend',
    label: 'Spend / hr',
    stroke: 'var(--chart-amber)',
    kind: 'cost',
    formatCompact: (v) => `$${v.toFixed(2)}`,
    series: {
      '1h': [13.2, 13.8, 14.3, 14.9, 15.6, 15.2, 16.1, 17.3, 18.9, 19.6, 18.4, 17.8, 18.1, 18.9, 20.1, 20.6, 19.5, 18.6, 18.1, 18.74],
      '6h': [9.8, 10.4, 11.2, 12.1, 13.2, 14.1, 15.2, 16.4, 17.5, 18.6, 19.4, 19.8, 19.0, 18.0, 18.5, 19.2, 19.7, 20.0, 19.1, 18.74],
      '24h': [12.1, 13.5, 14.8, 15.4, 14.3, 12.4, 10.6, 8.9, 7.4, 6.2, 5.9, 6.3, 7.5, 9.4, 12.0, 14.9, 17.6, 19.2, 19.6, 18.74],
    },
  },
];
const SVG_W = 240;
const SVG_H = 62;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 6;
const BASELINE_Y = SVG_H - PAD_BOTTOM;
const INNER_H = BASELINE_Y - PAD_TOP;
const GRID_FRACTIONS = [0, 0.5, 1] as const;
function buildPoints(values: number[]): Point[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const paddedMin = min - span * 0.08;
  const paddedSpan = span * 1.16;
  const innerW = SVG_W - PAD_X * 2;

  return values.map((v, idx) => ({
    x: PAD_X + (idx / Math.max(1, values.length - 1)) * innerW,
    y: PAD_TOP + INNER_H - ((v - paddedMin) / paddedSpan) * INNER_H,
  }));
}
function buildAreaPath(linePath: string, pts: Point[]): string {
  if (pts.length === 0) return '';
  const last = pts[pts.length - 1];
  const first = pts[0];
  return `${linePath} L ${last.x.toFixed(2)} ${BASELINE_Y} L ${first.x.toFixed(2)} ${BASELINE_Y} Z`;
}
function samplePointAt(pts: Point[], fractionalIdx: number): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(pts.length - 1, fractionalIdx));
  const lo = Math.floor(clamped);
  const hi = Math.min(pts.length - 1, lo + 1);
  const t = clamped - lo;
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    y: pts[lo].y + (pts[hi].y - pts[lo].y) * t,
  };
}
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const range = ref<TimeRange>('1h') as Ref<TimeRange>;
const setRange = (__next: any) => { range.value = typeof __next === 'function' ? __next(range.value) : __next; };
const hoverIndex = ref<number | null>(null) as Ref<number | null>;
const setHoverIndex = (__next: any) => { hoverIndex.value = typeof __next === 'function' ? __next(hoverIndex.value) : __next; };
const activeCardId = ref<SparkMetricConfig['id'] | null>(null) as Ref<SparkMetricConfig['id'] | null>;
const setActiveCardId = (__next: any) => { activeCardId.value = typeof __next === 'function' ? __next(activeCardId.value) : __next; };
const computedMetrics = computed(() => ((() => {
    return METRICS.map((metric) => {
      const data = metric.series[range.value];
      const pts = buildPoints(data);
      const linePath = buildSmoothPath(pts);
      const areaPath = buildAreaPath(linePath, pts);
      const min = Math.min(...data);
      const max = Math.max(...data);
      const avg = data.reduce((s, n) => s + n, 0) / data.length;
      return { metric, data, pts, linePath, areaPath, min, max, avg };
    });
  })()));
const __sp_smoothIdx = __makeVueSpring(() => (activeIdx.value), () => (Math.max(0.02, (Number(140) || 220) / 1000 * 0.32)), () => (0.01));
const smoothIdx = __sp_smoothIdx.ref;
const activeIdx = computed(() => (hoverIndex.value ?? POINT_COUNT - 1));
const activeTimestamp = computed(() => (TIMESTAMPS[range.value][activeIdx.value]));
const isScrubbing = computed(() => (hoverIndex.value !== null));
const handlePointerMove = (
    cardId: SparkMetricConfig['id'],
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const innerPadRatio = PAD_X / SVG_W;
    const rawRatio = (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(
      0,
      Math.min(1, (rawRatio - innerPadRatio) / (1 - innerPadRatio * 2))
    );
    const idx = Math.round(clamped * (POINT_COUNT - 1));
    setHoverIndex(idx);
    setActiveCardId(cardId);
  };
const clearHover = () => {
    setHoverIndex(null);
    setActiveCardId(null);
  };
__sp_smoothIdx.start();
function __vf_0() { return (cn('surface-frame font-mono-num flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vf_2() { return (isScrubbing.value ? `Scrubbing · ${activeTimestamp.value}` : `Live · ${activeTimestamp.value}`); }
function __vlist_3() {
  return ((['1h', '6h', '24h'] as TimeRange[]) || []).map((r: any, __idx: number) => {
              const active = range.value === r;
              return { __br: 0, r, active, __idx };
            });
}
function __vh_4($event: any, __r_4: any, __idx_4: any) { return (() => {
                    setRange(__r_4.r);
                    clearHover();
                  })($event); }
function __vf_5(__r_4: any, __idx_4: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    __r_4.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vlist_6() {
  return (computedMetrics.value || []).map(({ metric, data, pts, linePath, areaPath, min, max, avg }: any, cellIdx: number) => {
              const value = data[activeIdx.value];
              const deltaPct = Math.round(((value - avg) / avg) * 100);
              const glidePt = samplePointAt(pts, smoothIdx.value);
              const leftPct = (glidePt.x / SVG_W) * 100;
              const topPct = (glidePt.y / SVG_H) * 100;
              const tooltipSide: 'left' | 'right' = leftPct > 54 ? 'left' : 'right';
              const showPopover = isScrubbing.value && activeCardId.value === metric.id;

              const deltaPositiveIsGood = metric.id !== 'latency' && metric.id !== 'spend';
              const deltaTone =
                deltaPct === 0
                  ? 'bg-[var(--chart-tile)] text-[var(--fg-subtle)]'
                  : (deltaPct > 0) === deltaPositiveIsGood
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/14 text-amber-700 dark:text-amber-300';

              const gradId = `spark-fill-${metric.id}-${uid}`;

              return { __br: 0, metric, data, pts, linePath, areaPath, min, max, avg, cellIdx, value, deltaPct, glidePt, leftPct, topPct, tooltipSide, showPopover, deltaPositiveIsGood, deltaTone, gradId };
            });
}
function __vf_7(__r_7: any, cellIdx: any) { return (cn(
                    'relative flex flex-col justify-between bg-[var(--surface)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]',
                    __r_7.cellIdx > 0 && 'border-t border-[var(--hairline)]',
                    __r_7.cellIdx === 1 && 'sm:border-t-0',
                    __r_7.cellIdx % 2 === 1 && 'sm:border-l sm:border-[var(--hairline)]'
                  )); }
function __vf_8(__r_7: any, cellIdx: any) { return (__agStyle({ backgroundColor: __r_7.metric.stroke }, null)); }
function __vf_9(__r_7: any, cellIdx: any) { return (__r_7.metric.kind === 'cost'); }
function __vf_10(__r_7: any, cellIdx: any) { return (cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          __r_7.deltaTone
                        )); }
function __vf_11(__r_7: any, cellIdx: any) { return (__r_7.deltaPct > 0 ? `+${__r_7.deltaPct}%` : `${__r_7.deltaPct}%`); }
function __vf_12(__r_7: any, cellIdx: any) { return (isScrubbing.value ? activeTimestamp.value : 'vs avg'); }
function __vh_13($event: any, __r_7: any, cellIdx: any) { return ((e) => handlePointerMove(__r_7.metric.id, e))($event); }
function __vh_14($event: any, __r_7: any, cellIdx: any) { return ((e) => handlePointerMove(__r_7.metric.id, e))($event); }
function __vh_15($event: any, __r_7: any, cellIdx: any) { return (() => setActiveCardId(null))($event); }
function __vf_16(__r_7: any, cellIdx: any) { return (`0 0 ${SVG_W} ${SVG_H}`); }
function __vf_17(__r_7: any, cellIdx: any) { return (`${__r_7.metric.label} sparkline`); }
function __vlist_18(__r_7: any, cellIdx: any) {
  return (GRID_FRACTIONS || []).map((fraction: any, __idx: number) => {
                        const y = PAD_TOP + INNER_H * fraction;
                        const isZero = fraction === 1;
                        return { __br: 0, fraction, y, isZero, __idx };
                      });
}
function __vf_19(__r_7: any, cellIdx: any, __r_19: any, __idx_19: any) { return (SVG_W - PAD_X); }
function __vf_20(__r_7: any, cellIdx: any, __r_19: any, __idx_19: any) { return (__r_19.isZero ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
function __vf_21(__r_7: any, cellIdx: any) { return (`url(#${__r_7.gradId})`); }
function __vf_22(__r_7: any, cellIdx: any) { return (__agStyle(null, { opacity: 1 })); }
function __vf_23(__r_7: any, cellIdx: any) { return (__agStyle(null, { pathLength: 1 })); }
function __vf_24(__r_7: any, cellIdx: any) { return (__agStyle(null, { pathLength: 1 })); }
function __vf_25(__r_7: any, cellIdx: any) { return (__agStyle({
                          left: `${__r_7.leftPct}%`,
                          top: `${(PAD_TOP / SVG_H) * 100}%`,
                          bottom: `${(PAD_BOTTOM / SVG_H) * 100}%`,
                        }, null)); }
function __vf_26(__r_7: any, cellIdx: any) { return (__agStyle({
                        left: `${__r_7.leftPct}%`,
                        top: `${__r_7.topPct}%`,
                        borderColor: __r_7.metric.stroke,
                        opacity: isScrubbing.value ? 1 : 0.9,
                      }, null)); }
function __vf_27(__r_7: any, cellIdx: any) { return (__agStyle({
                          left:
                            __r_7.tooltipSide === 'left'
                              ? `calc(${__r_7.leftPct}% - 12px)`
                              : `calc(${__r_7.leftPct}% + 12px)`,
                          top: '2px',
                          transform:
                            __r_7.tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                        }, null)); }
function __vf_28(__r_7: any, cellIdx: any) { return (__agStyle({ backgroundColor: __r_7.metric.stroke }, null)); }
function __vf_29(__r_7: any, cellIdx: any) { return (__r_7.metric.formatCompact(__r_7.value)); }
function __vf_30(__r_7: any, cellIdx: any) { return (cn(
                              'text-[10px] font-medium',
                              __r_7.deltaPct === 0
                                ? 'text-[var(--fg-subtle)]'
                                : (__r_7.deltaPct > 0) === __r_7.deltaPositiveIsGood
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-300'
                            )); }
function __vf_31(__r_7: any, cellIdx: any) { return (__r_7.deltaPct > 0 ? `+${__r_7.deltaPct}%` : `${__r_7.deltaPct}%`); }
function __vf_32(__r_7: any, cellIdx: any) { return (__r_7.metric.formatCompact(__r_7.min)); }
function __vf_33(__r_7: any, cellIdx: any) { return (__r_7.metric.formatCompact(__r_7.avg)); }
function __vf_34(__r_7: any, cellIdx: any) { return (__r_7.metric.formatCompact(__r_7.max)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Activity class="h-3.5 w-3.5" :style="__vf_1()"></Activity><span class="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Synchronized Telemetry
            </span><span class="rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]">{{ __vf_2() }}</span></div><div role="tablist" aria-label="Telemetry timeframe" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]"><template v-for="(__r_4, __idx_4) in __vlist_3()" :key="__idx_4"><button type="button" role="tab" :aria-selected="__r_4.active" @click="__vh_4($event, __r_4, __idx_4)" :class="__vf_5(__r_4, __idx_4)"><template v-if="__r_4.active"><span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span>{{ __r_4.r }}</span></button></template></div></div><div class="grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2" @pointerleave="clearHover($event)"><template v-for="(__r_7, cellIdx) in __vlist_6()" :key="cellIdx"><div :class="__vf_7(__r_7, cellIdx)"><div class="flex items-start justify-between gap-2"><div><div class="flex items-center gap-1.5 text-[11.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_8(__r_7, cellIdx)"></span><span>{{ __r_7.metric.label }}</span></div><div class="mt-1 text-[20px] leading-none font-medium tracking-[-0.025em] text-[var(--fg-strong)]"><template v-if="__vf_9(__r_7, cellIdx)"><AnimatedCost :value="__r_7.value"></AnimatedCost></template><template v-else><AnimatedCount :value="__r_7.value" :suffix="__r_7.metric.suffix"></AnimatedCount></template></div></div><div class="flex flex-col items-end"><span :class="__vf_10(__r_7, cellIdx)">{{ __vf_11(__r_7, cellIdx) }}</span><div class="mt-1 text-[10px] text-[var(--fg-subtle)]">{{ __vf_12(__r_7, cellIdx) }}</div></div></div><div @pointermove="__vh_13($event, __r_7, cellIdx)" @pointerdown="__vh_14($event, __r_7, cellIdx)" @pointerleave="__vh_15($event, __r_7, cellIdx)" class="relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none"><svg :viewBox="__vf_16(__r_7, cellIdx)" preserveAspectRatio="none" class="block h-full w-full overflow-visible" role="img" :aria-label="__vf_17(__r_7, cellIdx)"><defs><linearGradient :id="__r_7.gradId" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" :stopColor="__r_7.metric.stroke" stopOpacity="0.16" /><stop offset="100%" :stopColor="__r_7.metric.stroke" stopOpacity="0" /></linearGradient></defs><template v-for="(__r_19, __idx_19) in __vlist_18(__r_7, cellIdx)" :key="__idx_19"><line :x1="PAD_X" :x2="__vf_19(__r_7, cellIdx, __r_19, __idx_19)" :y1="__r_19.y" :y2="__r_19.y" :stroke="__vf_20(__r_7, cellIdx, __r_19, __idx_19)" strokeWidth="1" shapeRendering="crispEdges" /></template><path :d="__r_7.areaPath" :fill="__vf_21(__r_7, cellIdx)" :style="__vf_22(__r_7, cellIdx)" /><path :d="__r_7.linePath" fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" :style="__vf_23(__r_7, cellIdx)" /><path :d="__r_7.linePath" fill="none" :stroke="__r_7.metric.stroke" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" :style="__vf_24(__r_7, cellIdx)" /></svg><template v-if="isScrubbing"><div aria-hidden="true" class="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45" :style="__vf_25(__r_7, cellIdx)"></div></template><div aria-hidden="true" class="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" :style="__vf_26(__r_7, cellIdx)"></div><template v-if="__r_7.showPopover"><div class="chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]" :style="__vf_27(__r_7, cellIdx)"><div class="text-[10px] text-[var(--fg-subtle)]">{{ activeTimestamp }}</div><div class="mt-1 flex items-center justify-between gap-2.5"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_28(__r_7, cellIdx)"></span>{{ __vf_29(__r_7, cellIdx) }}</span><span :class="__vf_30(__r_7, cellIdx)">{{ __vf_31(__r_7, cellIdx) }}</span></div></div></template></div><div class="mt-2.5 grid grid-cols-3 gap-1 border-t border-[var(--hairline)] pt-2 text-[10.5px]"><div class="flex items-center justify-between sm:block"><span class="text-[var(--fg-subtle)]">Low </span><span class="font-medium text-[var(--fg-muted)]">{{ __vf_32(__r_7, cellIdx) }}</span></div><div class="flex items-center justify-between sm:block sm:text-center"><span class="text-[var(--fg-subtle)]">Avg </span><span class="font-medium text-[var(--fg-muted)]">{{ __vf_33(__r_7, cellIdx) }}</span></div><div class="flex items-center justify-between sm:block sm:text-right"><span class="text-[var(--fg-subtle)]">Peak </span><span class="font-medium text-[var(--fg)]">{{ __vf_34(__r_7, cellIdx) }}</span></div></div></div></template></div></div>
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
