import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal, type OnChanges } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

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
  const sig = signal<T>(init);
  return __bindMotionValue<T>(init, () => sig(), (v) => sig.set(v));
}
const useMotionValue = createAgMotionValue;
function useSpring(src: any, cfg?: any) { return __makeSpringMV(src, cfg, createAgMotionValue); }
const useTransform = __makeTransformMV;
const React: any = {
  Fragment: '#frag',
  memo: (fn: any) => fn,
  forwardRef: (fn: any) => fn,
  useRef: <T = any>(init: T = null as any) => ({ current: init }),
  useId: () => 'ag-' + Math.random().toString(36).slice(2, 8),
  useState: <T = any>(init?: T | (() => T)): [T, (v: any) => void] => {
    const s = signal<any>(typeof init === 'function' ? (init as any)() : init);
    return [s(), (n: any) => { if (typeof n === 'function') s.update(n); else s.set(n); }];
  },
  useMemo: <T = any>(fn: () => T, _deps?: any[]) => fn(),
  useCallback: <T = any>(fn: T, _deps?: any[]) => fn,
  useEffect: (cb: () => any, _deps?: any[]) => { effect((onCleanup) => { const c = cb(); if (typeof c === 'function') onCleanup(c); }, { allowSignalWrites: true }); },
  useLayoutEffect: (cb: () => any, _deps?: any[]) => { effect((onCleanup) => { const c = cb(); if (typeof c === 'function') onCleanup(c); }, { allowSignalWrites: true }); },
};
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const BarChart3 = "BarChart3";
type RangeKey = '7d' | '14d' | '30d';
type SeriesFocus = 'all' | 'autonomous' | 'approvals';
interface DayPoint {
  id: string;
  label: string;
  shortLabel: string;
  autonomous: number;
  approvals: number;
}
const RANGE_DATA: Record<RangeKey, { subtitle: string; points: DayPoint[] }> = {
  '7d': {
    subtitle: 'Daily runs · May 10 – May 16',
    points: [
      { id: '7-1', label: 'Sun · May 10', shortLabel: 'Sun', autonomous: 142, approvals: 18 },
      { id: '7-2', label: 'Mon · May 11', shortLabel: 'Mon', autonomous: 218, approvals: 34 },
      { id: '7-3', label: 'Tue · May 12', shortLabel: 'Tue', autonomous: 264, approvals: 29 },
      { id: '7-4', label: 'Wed · May 13', shortLabel: 'Wed', autonomous: 238, approvals: 41 },
      { id: '7-5', label: 'Thu · May 14', shortLabel: 'Thu', autonomous: 312, approvals: 27 },
      { id: '7-6', label: 'Fri · May 15', shortLabel: 'Fri', autonomous: 289, approvals: 22 },
      { id: '7-7', label: 'Sat · May 16', shortLabel: 'Sat', autonomous: 196, approvals: 14 },
    ],
  },
  '14d': {
    subtitle: 'Daily runs · May 3 – May 16',
    points: [
      { id: '14-1', label: 'May 3', shortLabel: '3', autonomous: 128, approvals: 24 },
      { id: '14-2', label: 'May 4', shortLabel: '4', autonomous: 184, approvals: 31 },
      { id: '14-3', label: 'May 5', shortLabel: '5', autonomous: 205, approvals: 36 },
      { id: '14-4', label: 'May 6', shortLabel: '6', autonomous: 192, approvals: 28 },
      { id: '14-5', label: 'May 7', shortLabel: '7', autonomous: 246, approvals: 33 },
      { id: '14-6', label: 'May 8', shortLabel: '8', autonomous: 231, approvals: 26 },
      { id: '14-7', label: 'May 9', shortLabel: '9', autonomous: 164, approvals: 19 },
      { id: '14-8', label: 'May 10', shortLabel: '10', autonomous: 142, approvals: 18 },
      { id: '14-9', label: 'May 11', shortLabel: '11', autonomous: 218, approvals: 34 },
      { id: '14-10', label: 'May 12', shortLabel: '12', autonomous: 264, approvals: 29 },
      { id: '14-11', label: 'May 13', shortLabel: '13', autonomous: 238, approvals: 41 },
      { id: '14-12', label: 'May 14', shortLabel: '14', autonomous: 312, approvals: 27 },
      { id: '14-13', label: 'May 15', shortLabel: '15', autonomous: 289, approvals: 22 },
      { id: '14-14', label: 'May 16', shortLabel: '16', autonomous: 196, approvals: 14 },
    ],
  },
  '30d': {
    subtitle: '3-day rollups · Apr 17 – May 16',
    points: [
      { id: '30-1', label: 'Apr 17 – 19', shortLabel: 'A17', autonomous: 410, approvals: 86 },
      { id: '30-2', label: 'Apr 20 – 22', shortLabel: 'A20', autonomous: 468, approvals: 92 },
      { id: '30-3', label: 'Apr 23 – 25', shortLabel: 'A23', autonomous: 512, approvals: 78 },
      { id: '30-4', label: 'Apr 26 – 28', shortLabel: 'A26', autonomous: 486, approvals: 84 },
      { id: '30-5', label: 'Apr 29 – May 1', shortLabel: 'A29', autonomous: 564, approvals: 74 },
      { id: '30-6', label: 'May 2 – 4', shortLabel: 'M2', autonomous: 618, approvals: 81 },
      { id: '30-7', label: 'May 5 – 7', shortLabel: 'M5', autonomous: 643, approvals: 97 },
      { id: '30-8', label: 'May 8 – 10', shortLabel: 'M8', autonomous: 537, approvals: 63 },
      { id: '30-9', label: 'May 11 – 13', shortLabel: 'M11', autonomous: 720, approvals: 104 },
      { id: '30-10', label: 'May 14 – 16', shortLabel: 'M14', autonomous: 797, approvals: 63 },
    ],
  },
};
const RANGES: RangeKey[] = ['7d', '14d', '30d'];
const W = 540;
const H = 202;
const PAD = { top: 16, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;

@Component({
  selector: 'ag-animated-bar-chart',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-start justify-between gap-2\"><div><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BarChart3\")\"></span><span class=\"text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]\">Autonomy vs. Approvals\n              </span></div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\"><span [attr.class]=\"__ngbsw_2()\"><span [attr.class]=\"__ngbsi_3()\">{{ __ngbsc_4() }}</span>@if (__ngbsp_5() !== null) { <span aria-hidden=\"true\" class=\"ui-blur-roll-out pointer-events-none absolute inset-0 inline-flex items-center whitespace-nowrap text-[var(--fg-muted)]\">{{ __ngbsp_5() }}</span> }</span></div></div><div role=\"tablist\" aria-label=\"Date range\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]\">@for (__r_7 of __nglist_6(); track $index; let __i_7 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_7(__r_7, __i_7)\" (click)=\"__ngev_8($event, __r_7, __i_7)\" [attr.class]=\"__ng_9(__r_7, __i_7)\">@if (__ng_10(__r_7, __i_7)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_11(__r_7, __i_7) }}</span></button> }</div></div><div class=\"mb-3 flex flex-wrap items-center gap-1.5 text-[11px]\"><button type=\"button\" [attr.aria-pressed]=\"__ng_12()\" (click)=\"__ngev_13($event)\" [attr.class]=\"__ng_14()\"><span class=\"h-2 w-2 rounded-[2.5px]\" [attr.style]=\"__ngst_15()\"></span><span class=\"text-[var(--fg-muted)]\">Autonomous</span></button><button type=\"button\" [attr.aria-pressed]=\"__ng_16()\" (click)=\"__ngev_17($event)\" [attr.class]=\"__ng_18()\"><span class=\"h-2 w-2 rounded-[2.5px]\" [attr.style]=\"__ngst_19()\"></span><span class=\"text-[var(--fg-muted)]\">Approvals</span></button><button type=\"button\" [attr.aria-pressed]=\"__ng_20()\" (click)=\"__ngev_21($event)\" [attr.class]=\"__ng_22()\"><span class=\"h-[2px] w-2.5 rounded-full\" [attr.style]=\"__ngst_23()\"></span><span class=\"text-[var(--fg-muted)]\">Total trend</span></button></div><div [attr.tabIndex]=\"__ng_24()\" role=\"application\" aria-label=\"Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars.\" (pointermove)=\"__ngev_25($event)\" (pointerdown)=\"__ngev_26($event)\" (pointerleave)=\"__ngev_27($event)\" (blur)=\"__ngev_28($event)\" (keydown)=\"__ngev_29($event)\" class=\"relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><svg [attr.viewBox]=\"__ng_30()\" class=\"block h-auto w-full overflow-visible\" role=\"img\" aria-label=\"Autonomy versus human approvals grouped bar chart\"><defs><clipPath [attr.id]=\"__ng_31()\"><rect [attr.x]=\"__ng_32()\" [attr.y]=\"__ng_33()\" [attr.width]=\"__ng_34()\" [attr.height]=\"__ng_35()\" /></clipPath><linearGradient [attr.id]=\"__ng_36()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.16\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0\" /></linearGradient><linearGradient [attr.id]=\"__ng_37()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.92\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.62\" /></linearGradient><linearGradient [attr.id]=\"__ng_38()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-amber)\" stopOpacity=\"0.92\" /><stop offset=\"100%\" stopColor=\"var(--chart-amber)\" stopOpacity=\"0.64\" /></linearGradient></defs>@for (__r_40 of __nglist_39(); track $index; let __i_40 = $index) { <g><line [attr.x1]=\"__ng_40(__r_40, __i_40)\" [attr.x2]=\"__ng_41(__r_40, __i_40)\" [attr.y1]=\"__ng_42(__r_40, __i_40)\" [attr.y2]=\"__ng_43(__r_40, __i_40)\" [attr.stroke]=\"__ng_44(__r_40, __i_40)\" strokeWidth=\"1\" shapeRendering=\"crispEdges\" vectorEffect=\"non-scaling-stroke\" /><text [attr.x]=\"__ng_45(__r_40, __i_40)\" [attr.y]=\"__ng_46(__r_40, __i_40)\" textAnchor=\"end\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_47(__r_40, __i_40) }}</text></g> }@if (__ng_48()) { <path [attr.d]=\"__ng_49()\" [attr.fill]=\"__ng_50()\" [attr.style]=\"__ngst_51()\" /> }<g [attr.clipPath]=\"__ng_52()\">@for (__r_54 of __nglist_53(); track $index; let idx = $index) { <g><rect [attr.x]=\"__ng_54(__r_54, idx)\" [attr.width]=\"__ng_55(__r_54, idx)\" [attr.rx]=\"__ng_56(__r_54, idx)\" [attr.fill]=\"__ng_57(__r_54, idx)\" [attr.style]=\"__ngst_58(__r_54, idx)\" /><rect [attr.x]=\"__ng_59(__r_54, idx)\" [attr.width]=\"__ng_60(__r_54, idx)\" [attr.rx]=\"__ng_61(__r_54, idx)\" [attr.fill]=\"__ng_62(__r_54, idx)\" [attr.style]=\"__ngst_63(__r_54, idx)\" /></g> }</g>@if (__ng_64()) { <g class=\"transition-opacity duration-150\" [attr.style]=\"__ngst_65()\"><path [attr.d]=\"__ng_66()\" fill=\"none\" stroke=\"var(--surface)\" strokeWidth=\"4\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_67()\" /><path [attr.d]=\"__ng_68()\" fill=\"none\" stroke=\"var(--chart-slate-line)\" strokeWidth=\"1.65\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_69()\" /></g> }@for (__r_71 of __nglist_70(); track $index; let idx = $index) { @if (__r_71.__br === 1) { <text [attr.x]=\"__ng_71(__r_71, idx)\" [attr.y]=\"__ng_72(__r_71, idx)\" textAnchor=\"middle\" [attr.fill]=\"__ng_73(__r_71, idx)\" [attr.fontWeight]=\"__ng_74(__r_71, idx)\" fontSize=\"10.5\">{{ __ng_75(__r_71, idx) }}</text> } }</svg>@if (__ng_76()) { <div aria-hidden=\"true\" class=\"pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40\" [attr.style]=\"__ngst_77()\"></div><div aria-hidden=\"true\" class=\"pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]\" [attr.style]=\"__ngst_78()\"></div><div class=\"chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]\" [attr.style]=\"__ngst_79()\"><div class=\"flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]\"><span>{{ __ng_80() }}</span><span class=\"font-medium text-emerald-700 dark:text-emerald-400\">{{ __ng_81() }}% auto\n                  </span></div><div class=\"mt-1.5 space-y-1\"><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-[2px]\" [attr.style]=\"__ngst_82()\"></span>Autonomous\n                    </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_83() }}</span></div><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-[2px]\" [attr.style]=\"__ngst_84()\"></span>Approvals\n                    </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_85() }}</span></div><div class=\"mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1\"><span class=\"text-[var(--fg-subtle)]\">Total runs</span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_86() }}</span></div></div></div> }</div><div class=\"mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3\"><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_87() }}</div><div class=\"mt-1 flex items-baseline gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span [attr.class]=\"__ngnumc_89()\">{{ __ngnum_88() }}</span></span><span class=\"text-[11px] text-[var(--fg-subtle)]\">runs</span></div></div><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_90()\"></span><span>Autonomous</span></div><div class=\"mt-1 flex items-center gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span [attr.class]=\"__ngnumc_92()\">{{ __ngnum_91() }}</span></span><span class=\"rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400\"><span [attr.class]=\"__ngnumc_94()\">{{ __ngnum_93() }}</span></span></div></div><div class=\"surface-inset px-3.5 py-2.5\"><div class=\"flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_95()\"></span><span>Human approvals</span></div><div class=\"mt-1 flex items-baseline gap-1.5\"><span class=\"text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span [attr.class]=\"__ngnumc_97()\">{{ __ngnum_96() }}</span></span><span class=\"text-[11px] text-[var(--fg-subtle)]\">gates</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n\n\n@keyframes uiBlurRollIn {\n  from { opacity: 0; filter: blur(2px); transform: translateY(55%); }\n  to { opacity: 1; filter: blur(0); transform: translateY(0); }\n}\n@keyframes uiBlurRollOut {\n  from { opacity: 1; filter: blur(0); transform: translateY(0); }\n  to { opacity: 0; filter: blur(2px); transform: translateY(-55%); }\n}\n.ui-blur-roll-in { animation: uiBlurRollIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n.ui-blur-roll-out { animation: uiBlurRollOut 190ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n@keyframes uiShimmerText {\n  0% { background-position: 120% 0; }\n  100% { background-position: -120% 0; }\n}\n.ui-shimmer-text {\n  background: linear-gradient(110deg, rgba(15,23,42,0.46) 32%, rgba(15,23,42,0.92) 50%, rgba(15,23,42,0.46) 68%);\n  background-size: 240% 100%;\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  animation: uiShimmerText 2.1s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .ui-blur-roll-in, .ui-blur-roll-out, .ui-shimmer-text { animation: none !important; }\n  .ui-shimmer-text { color: var(--fg-muted); background: none; -webkit-background-clip: border-box; background-clip: border-box; }\n}\n"],
})
export class AnimatedBarChartComponent implements OnChanges {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  private readonly __inVer = signal(0);
  private readonly __rollStore = new Map<string, { sig: any; cur: number; target: number; raf: number }>();
  private readonly __swapStore = new Map<string, { sig: any; cur: string; timer: any }>();
  readonly cn = __cn;
  readonly __copiedKey = signal<string | null>(null);
  ngOnChanges(): void { this.__inVer.update((n) => n + 1); }
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly plotRef: { current: any } = { current: null };
  readonly lastXRef: { current: any } = { current: this.layout().cols[this.layout().cols.length - 1]?.centerX ?? PAD.left };
  readonly lastYRef: { current: any } = { current: this.layout().cols[this.layout().cols.length - 1]?.totalY ?? BASELINE_Y };
  readonly range = signal<RangeKey>('7d');
  readonly setRange = (__next: any) => { if (typeof __next === 'function') this.range.update(__next); else this.range.set(__next); };
  readonly hoverIdx = signal<number | null>(null);
  readonly setHoverIdx = (__next: any) => { if (typeof __next === 'function') this.hoverIdx.update(__next); else this.hoverIdx.set(__next); };
  readonly seriesFocus = signal<SeriesFocus>('all');
  readonly setSeriesFocus = (__next: any) => { if (typeof __next === 'function') this.seriesFocus.update(__next); else this.seriesFocus.set(__next); };
  readonly showTrend = signal(true);
  readonly setShowTrend = (__next: any) => { if (typeof __next === 'function') this.showTrend.update(__next); else this.showTrend.set(__next); };
  readonly stats = computed(() => (void this.__inVer(), ((() => {
    const totalAuto = this.points().reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = this.points().reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...this.points().map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  })())));
  readonly layout = computed(() => (void this.__inVer(), ((() => {
    const n = this.points().length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;

    const cols = this.points().map((p, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const autoY = yOf(p.autonomous);
      const autoH = Math.max(2, BASELINE_Y - autoY);
      const appY = yOf(p.approvals);
      const appH = Math.max(2, BASELINE_Y - appY);
      const totalVal = p.autonomous + p.approvals;
      const totalY = yOf(totalVal);

      return {
        ...p,
        i,
        centerX,
        autoX: centerX - barGap / 2 - barW,
        autoY,
        autoH,
        appX: centerX + barGap / 2,
        appY,
        appH,
        totalVal,
        totalY,
        autoPct: totalVal > 0 ? Math.round((p.autonomous / totalVal) * 1000) / 10 : 0,
      };
    });

    const trendPts = cols.map((c) => ({ x: c.centerX, y: c.totalY }));
    const trendPath = buildSmoothPath(trendPts);
    const trendAreaPath =
      trendPts.length > 0
        ? `${trendPath} L ${trendPts[trendPts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${trendPts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { cols, barW, slotW, trendPath, trendAreaPath };
  })())));
  private readonly __sp_smoothX = this.__makeNgSpring(() => (this.activeCol() ? this.activeCol().centerX : this.lastXRef.current), () => (Math.max(0.02, (Number(105) || 220) / 1000 * 0.32)), () => (0.05));
  readonly smoothX = this.__sp_smoothX.sig;
  private readonly __sp_smoothY = this.__makeNgSpring(() => (this.targetDotY() !== null ? this.targetDotY() : this.lastYRef.current), () => (Math.max(0.02, (Number(105) || 220) / 1000 * 0.32)), () => (0.05));
  readonly smoothY = this.__sp_smoothY.sig;
  readonly __der_35 = computed(() => (void this.__inVer(), (RANGE_DATA[this.range()])));
  readonly subtitle = computed(() => (this.__der_35() as any).subtitle);
  readonly points = computed(() => (this.__der_35() as any).points);
  readonly activeCol = computed(() => (void this.__inVer(), (this.hoverIdx() !== null ? this.layout().cols[this.hoverIdx()] ?? null : null)));
  readonly targetDotY = computed(() => (void this.__inVer(), (this.activeCol()
    ? this.seriesFocus() === 'approvals'
      ? this.activeCol().appY
      : this.showTrend() && this.seriesFocus() === 'all'
        ? this.activeCol().totalY
        : this.activeCol().autoY
    : null)));
  readonly displayTotal = computed(() => (void this.__inVer(), (this.activeCol() ? this.activeCol().totalVal : this.stats().total)));
  readonly displayAuto = computed(() => (void this.__inVer(), (this.activeCol() ? this.activeCol().autonomous : this.stats().totalAuto)));
  readonly displayApprovals = computed(() => (void this.__inVer(), (this.activeCol() ? this.activeCol().approvals : this.stats().totalApprovals)));
  readonly displayAutoPct = computed(() => (void this.__inVer(), (this.activeCol() ? this.activeCol().autoPct : this.stats().autoPct)));
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = this.plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * this.points().length);
    this.setHoverIdx(Math.max(0, Math.min(this.points().length - 1, idx)));
  };
  readonly handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.setHoverIdx((prev) => (prev === null ? 0 : Math.min(this.points().length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.setHoverIdx((prev) => (prev === null ? this.points().length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      this.setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      this.setHoverIdx(this.points().length - 1);
    } else if (e.key === 'Escape') {
      this.setHoverIdx(null);
    }
  };
  readonly toggleSeries = (target: 'autonomous' | 'approvals') => {
    this.setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };
  readonly leftPct = computed(() => (void this.__inVer(), ((this.smoothX() / W) * 100)));
  readonly dotTopPct = computed(() => (void this.__inVer(), ((this.smoothY() / H) * 100)));
  readonly dotColor = computed(() => (void this.__inVer(), (this.seriesFocus() === 'approvals'
      ? 'var(--chart-amber)'
      : this.showTrend() && this.seriesFocus() === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)')));
  readonly tooltipSide = computed(() => (void this.__inVer(), (this.leftPct() > 56 ? 'left' : 'right')));
  readonly clipId = computed(() => (void this.__inVer(), (`bar-clip-${this.uid}`)));
  readonly trendFillId = computed(() => (void this.__inVer(), (`bar-trend-fill-${this.uid}`)));
  readonly autoGradId = computed(() => (void this.__inVer(), (`bar-auto-grad-${this.uid}`)));
  readonly appGradId = computed(() => (void this.__inVer(), (`bar-app-grad-${this.uid}`)));
  constructor() {
    this.__destroyRef.onDestroy(() => {
      this.__rollStore.forEach((e) => { if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf); });
      this.__swapStore.forEach((e) => { if (e.timer) clearTimeout(e.timer); });
    });
    this.__sp_smoothX.start();
    this.__sp_smoothY.start();
    effect(() => { void this.__inVer(); if (this.activeCol() && this.targetDotY() !== null) {
    this.lastXRef.current = this.activeCol().centerX;
    this.lastYRef.current = this.targetDotY();
  } }, { allowSignalWrites: true });
  }
  __makeNgSpring(getGoal: () => number, getHl: () => number, getPrec: () => number) {
    let inited = false, raf = 0, goal = 0, lastTs = 0;
    const st = { x: 0, v: 0 };
    const rawSig = signal(0);
    const stop = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; };
    const out = computed(() => {
      void this.__inVer();
      const tracked = rawSig();
      if (!inited) { const init = Number(getGoal() ?? 0); st.x = init; goal = init; inited = true; return init; }
      return tracked;
    });
    const start = () => {
      effect(() => {
        void this.__inVer();
        const nextGoal = Number(getGoal() ?? 0);
        const hl = Math.max(0.015, Number(getHl() ?? 0.085));
        const prec = Math.max(1e-5, Number(getPrec() ?? 0.002));
        if (!inited) { st.x = nextGoal; st.v = 0; goal = nextGoal; inited = true; rawSig.set(nextGoal); return; }
        goal = nextGoal;
        if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function') { stop(); st.x = nextGoal; st.v = 0; rawSig.set(nextGoal); return; }
        if (Math.abs(st.x - nextGoal) <= prec && Math.abs(st.v) <= prec * 10) { if (rawSig() !== nextGoal) rawSig.set(nextGoal); return; }
        if (!raf) {
          lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
          const tick = (ts: number) => {
            const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000)); lastTs = ts;
            const next = __stepSpring(st, goal, hl, dt); st.x = next.x; st.v = next.v;
            if (Math.abs(st.x - goal) <= prec && Math.abs(st.v) <= prec * 10) { st.x = goal; st.v = 0; raf = 0; rawSig.set(goal); return; }
            rawSig.set(st.x); raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        }
      }, { allowSignalWrites: true });
      this.__destroyRef.onDestroy(stop);
    };
    return { sig: out, start };
  }
  __makeNgPoint(getX: () => number, getY: () => number, getHl: () => number) {
    let inited = false, raf = 0, gx = 0, gy = 0, lastTs = 0;
    const sx = { x: 0, v: 0 }, sy = { x: 0, v: 0 };
    const rawSig = signal({ x: 0, y: 0 });
    const stop = () => { if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf); raf = 0; };
    const out = computed(() => {
      void this.__inVer();
      const tracked = rawSig();
      if (!inited) { const ix = Number(getX() ?? 0), iy = Number(getY() ?? 0); sx.x = ix; sy.x = iy; gx = ix; gy = iy; inited = true; return { x: ix, y: iy }; }
      return tracked;
    });
    const start = () => {
      effect(() => {
        void this.__inVer();
        const nx = Number(getX() ?? 0), ny = Number(getY() ?? 0), hl = Math.max(0.015, Number(getHl() ?? 0.065));
        if (!inited) { sx.x = nx; sy.x = ny; gx = nx; gy = ny; inited = true; rawSig.set({ x: nx, y: ny }); return; }
        gx = nx; gy = ny;
        if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function') { stop(); sx.x = nx; sx.v = 0; sy.x = ny; sy.v = 0; rawSig.set({ x: nx, y: ny }); return; }
        if (Math.abs(sx.x - nx) <= 0.02 && Math.abs(sy.x - ny) <= 0.02 && Math.abs(sx.v) <= 0.2 && Math.abs(sy.v) <= 0.2) { rawSig.set({ x: nx, y: ny }); return; }
        if (!raf) {
          lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
          const tick = (ts: number) => {
            const dt = Math.min(0.1, Math.max(0.001, (ts - lastTs) / 1000)); lastTs = ts;
            const rx = __stepSpring(sx, gx, hl, dt), ry = __stepSpring(sy, gy, hl, dt);
            sx.x = rx.x; sx.v = rx.v; sy.x = ry.x; sy.v = ry.v;
            if (Math.abs(sx.x - gx) <= 0.02 && Math.abs(sy.x - gy) <= 0.02 && Math.abs(sx.v) <= 0.2 && Math.abs(sy.v) <= 0.2) { sx.x = gx; sx.v = 0; sy.x = gy; sy.v = 0; raf = 0; rawSig.set({ x: gx, y: gy }); return; }
            rawSig.set({ x: sx.x, y: sy.x }); raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        }
      }, { allowSignalWrites: true });
      this.__destroyRef.onDestroy(stop);
    };
    return { sig: out, start };
  }
  __ngRollCount(k: string, raw: any, pre = '', suf = ''): string {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) return `${pre}${raw ?? ''}${suf}`;
    let e = this.__rollStore.get(k);
    if (!e) { e = { sig: signal(raw), cur: raw, target: raw, raf: 0 }; this.__rollStore.set(k, e); }
    const disp = e.sig();
    if (e.target !== raw) {
      const from = e.cur; e.target = raw;
      if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf);
      const ref = e;
      if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || Math.abs(raw - from) < 1e-6) {
        e.cur = raw; e.raf = 0; queueMicrotask(() => ref.sig.set(raw));
      } else {
        const sTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const tick = (now: number) => {
          const t = __clamp01((now - sTs) / 320);
          const c = t >= 1 ? raw : from + (raw - from) * __easeSilky(t);
          ref.cur = c; ref.sig.set(c);
          ref.raf = t >= 1 ? 0 : requestAnimationFrame(tick);
        };
        e.raf = requestAnimationFrame(tick);
      }
    }
    return `${pre}${__fmtCountNum(disp, raw)}${suf}`;
  }
  __ngRollCost(k: string, raw: any, dec = 2): string {
    const next = Number(raw ?? 0);
    if (!Number.isFinite(next)) return '$0.00';
    let e = this.__rollStore.get(k);
    if (!e) { e = { sig: signal(next), cur: next, target: next, raf: 0 }; this.__rollStore.set(k, e); }
    const disp = e.sig();
    if (e.target !== next) {
      const from = e.cur; e.target = next;
      if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf);
      const ref = e;
      if (__prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || Math.abs(next - from) < 1e-6) {
        e.cur = next; e.raf = 0; queueMicrotask(() => ref.sig.set(next));
      } else {
        const sTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const tick = (now: number) => {
          const t = __clamp01((now - sTs) / 320);
          const c = t >= 1 ? next : from + (next - from) * __easeSilky(t);
          ref.cur = c; ref.sig.set(c);
          ref.raf = t >= 1 ? 0 : requestAnimationFrame(tick);
        };
        e.raf = requestAnimationFrame(tick);
      }
    }
    return `$${Number(disp).toFixed(dec)}`;
  }
  __ngBlurState(k: string, rawTxt: any): { cur: string; prev: string | null; swapping: boolean } {
    const next = String(rawTxt ?? '');
    let e = this.__swapStore.get(k);
    if (!e) { e = { sig: signal({ cur: next, prev: null as string | null, swapping: false }), cur: next, timer: 0 }; this.__swapStore.set(k, e); }
    const st = e.sig();
    if (e.cur !== next) {
      const old = e.cur; e.cur = next;
      if (e.timer) clearTimeout(e.timer);
      const ref = e;
      if (__prefersReducedMotion()) {
        queueMicrotask(() => ref.sig.set({ cur: next, prev: null, swapping: false }));
      } else {
        queueMicrotask(() => ref.sig.set({ cur: next, prev: old, swapping: true }));
        e.timer = setTimeout(() => { ref.timer = 0; ref.sig.set({ cur: ref.cur, prev: null, swapping: false }); }, 260);
      }
    }
    return st;
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return __cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return __cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (cn('surface-frame font-mono-num flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5"; }
  __ngbsw_2() { const st = this.__ngBlurState("2", this.subtitle()); return __cn('relative inline-flex items-center align-middle', st.swapping && 'overflow-hidden', ""); }
  __ngbsi_3() { const st = this.__ngBlurState("2", this.subtitle()); return __cn('inline-block whitespace-nowrap', st.swapping && 'ui-blur-roll-in', (false) && 'ui-shimmer-text'); }
  __ngbsc_4() { return this.__ngBlurState("2", this.subtitle()).cur; }
  __ngbsp_5() { return this.__ngBlurState("2", this.subtitle()).prev; }
  __nglist_6() {
    return (RANGES || []).map((key: any, __idx: number) => {
              const active = this.range() === key;
              return { __br: 0, key, active, __idx };
            });
  }
  __ng_7(__r_7: any, __i_7: any) { return (__r_7.active); }
  __ngev_8($event: any, __r_7: any, __i_7: any) { return (() => {
                    this.setRange(__r_7.key);
                    this.setHoverIdx(null);
                  })($event); }
  __ng_9(__r_7: any, __i_7: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_7.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_10(__r_7: any, __i_7: any) { return (__r_7.active); }
  __ng_11(__r_7: any, __i_7: any) { return (__r_7.key); }
  __ng_12() { return (this.seriesFocus() !== 'approvals'); }
  __ngev_13($event: any) { return (() => this.toggleSeries('autonomous'))($event); }
  __ng_14() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.seriesFocus() === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
  __ngst_15() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ng_16() { return (this.seriesFocus() !== 'autonomous'); }
  __ngev_17($event: any) { return (() => this.toggleSeries('approvals'))($event); }
  __ng_18() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.seriesFocus() === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )); }
  __ngst_19() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ng_20() { return (this.showTrend()); }
  __ngev_21($event: any) { return (() => this.setShowTrend((prev) => !prev))($event); }
  __ng_22() { return (cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              this.showTrend()
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )); }
  __ngst_23() { return __agStyle({ backgroundColor: 'var(--chart-slate-line)' }, null); }
  __ng_24() { return (0); }
  __ngev_25($event: any) { return (this.handlePointerMove)($event); }
  __ngev_26($event: any) { return (this.handlePointerMove)($event); }
  __ngev_27($event: any) { return (() => this.setHoverIdx(null))($event); }
  __ngev_28($event: any) { return (() => this.setHoverIdx(null))($event); }
  __ngev_29($event: any) { return (this.handlePlotKeyDown)($event); }
  __ng_30() { return (`0 0 ${W} ${H}`); }
  __ng_31() { return (this.clipId()); }
  __ng_32() { return (PAD.left); }
  __ng_33() { return (PAD.top); }
  __ng_34() { return (PLOT_W); }
  __ng_35() { return (PLOT_H); }
  __ng_36() { return (this.trendFillId()); }
  __ng_37() { return (this.autoGradId()); }
  __ng_38() { return (this.appGradId()); }
  __nglist_39() {
    return (this.stats().yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
  }
  __ng_40(__r_40: any, __i_40: any) { return (PAD.left); }
  __ng_41(__r_40: any, __i_40: any) { return (W - PAD.right); }
  __ng_42(__r_40: any, __i_40: any) { return (__r_40.y); }
  __ng_43(__r_40: any, __i_40: any) { return (__r_40.y); }
  __ng_44(__r_40: any, __i_40: any) { return (__r_40.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
  __ng_45(__r_40: any, __i_40: any) { return (PAD.left - 8); }
  __ng_46(__r_40: any, __i_40: any) { return (__r_40.y + 3.5); }
  __ng_47(__r_40: any, __i_40: any) { return (__r_40.val); }
  __ng_48() { return (this.showTrend()); }
  __ng_49() { return (this.layout().trendAreaPath); }
  __ng_50() { return (`url(#${this.trendFillId()})`); }
  __ngst_51() { return __agStyle(null, { opacity: this.seriesFocus() === 'all' ? 1 : 0.22 }); }
  __ng_52() { return (`url(#${this.clipId()})`); }
  __nglist_53() {
    return (this.layout().cols || []).map((col: any, idx: number) => {
                const isHovered = this.hoverIdx() === idx;
                const isDimmed = this.hoverIdx() !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, this.layout().cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  this.seriesFocus() === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  this.seriesFocus() === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return { __br: 0, col, idx, isHovered, isDimmed, delay, duration, autoOpacity, appOpacity };
              });
  }
  __ng_54(__r_54: any, idx: any) { return (__r_54.col.autoX); }
  __ng_55(__r_54: any, idx: any) { return (this.layout().barW); }
  __ng_56(__r_54: any, idx: any) { return (3); }
  __ng_57(__r_54: any, idx: any) { return (`url(#${this.autoGradId()})`); }
  __ngst_58(__r_54: any, idx: any) { return __agStyle(null, {
                        y: __r_54.col.autoY,
                        height: __r_54.col.autoH + 3,
                        opacity: __r_54.autoOpacity,
                      }); }
  __ng_59(__r_54: any, idx: any) { return (__r_54.col.appX); }
  __ng_60(__r_54: any, idx: any) { return (this.layout().barW); }
  __ng_61(__r_54: any, idx: any) { return (3); }
  __ng_62(__r_54: any, idx: any) { return (`url(#${this.appGradId()})`); }
  __ngst_63(__r_54: any, idx: any) { return __agStyle(null, {
                        y: __r_54.col.appY,
                        height: __r_54.col.appH + 3,
                        opacity: __r_54.appOpacity,
                      }); }
  __ng_64() { return (this.showTrend()); }
  __ngst_65() { return __agStyle({ opacity: this.seriesFocus() === 'all' ? 1 : 0.25 }, null); }
  __ng_66() { return (this.layout().trendPath); }
  __ngst_67() { return __agStyle(null, { pathLength: 1 }); }
  __ng_68() { return (this.layout().trendPath); }
  __ngst_69() { return __agStyle(null, { pathLength: 1 }); }
  __nglist_70() {
    return (this.layout().cols || []).map((col: any, idx: number) => {
              const showLabel =
                this.range() !== '14d' || idx % 2 === 0 || idx === this.layout().cols.length - 1;
              const isHovered = this.hoverIdx() === idx;
              if (!showLabel && !isHovered) return { __br: -1 };
              return { __br: 1, col, idx, showLabel, isHovered };
            });
  }
  __ng_71(__r_71: any, idx: any) { return (__r_71.col.centerX); }
  __ng_72(__r_71: any, idx: any) { return (H - 6); }
  __ng_73(__r_71: any, idx: any) { return (__r_71.isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'); }
  __ng_74(__r_71: any, idx: any) { return (__r_71.isHovered ? 500 : 400); }
  __ng_75(__r_71: any, idx: any) { return (__r_71.col.shortLabel); }
  __ng_76() { return (this.activeCol()); }
  __ngst_77() { return __agStyle({
                  left: `${this.leftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null); }
  __ngst_78() { return __agStyle({
                  left: `${this.leftPct()}%`,
                  top: `${this.dotTopPct()}%`,
                  borderColor: this.dotColor(),
                }, null); }
  __ngst_79() { return __agStyle({
                  left:
                    this.tooltipSide() === 'left'
                      ? `calc(${this.leftPct()}% - 14px)`
                      : `calc(${this.leftPct()}% + 14px)`,
                  top: '12px',
                  transform: this.tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }, null); }
  __ng_80() { return (this.activeCol().label); }
  __ng_81() { return (this.activeCol().autoPct); }
  __ngst_82() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ng_83() { return (this.activeCol().autonomous.toLocaleString('en-US')); }
  __ngst_84() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ng_85() { return (this.activeCol().approvals.toLocaleString('en-US')); }
  __ng_86() { return (this.activeCol().totalVal.toLocaleString('en-US')); }
  __ng_87() { return (this.activeCol() ? this.activeCol().label : `Total runs · ${this.range()}`); }
  __ngnum_88() { return this.__ngRollCount("88", this.displayTotal(), "", ""); }
  __ngnumc_89() { return __cn('font-mono-num tabular-nums', ""); }
  __ngst_90() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ngnum_91() { return this.__ngRollCount("91", this.displayAuto(), "", ""); }
  __ngnumc_92() { return __cn('font-mono-num tabular-nums', ""); }
  __ngnum_93() { return this.__ngRollCount("93", this.displayAutoPct(), "", "%"); }
  __ngnumc_94() { return __cn('font-mono-num tabular-nums', ""); }
  __ngst_95() { return __agStyle({ backgroundColor: 'var(--chart-amber)' }, null); }
  __ngnum_96() { return this.__ngRollCount("96", this.displayApprovals(), "", ""); }
  __ngnumc_97() { return __cn('font-mono-num tabular-nums', ""); }
}
