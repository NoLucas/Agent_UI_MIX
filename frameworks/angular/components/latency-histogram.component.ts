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
type LatencyMetric = 'ttft' | 'turn' | 'tool';
type PercentileKey = 'p50' | 'p95' | 'p99';
interface LatencyBucket {
  minMs: number;
  maxMs: number;
  count: number;
}
interface MetricDataset {
  id: LatencyMetric;
  label: string;
  fullLabel: string;
  targetMs: number;
  buckets: LatencyBucket[];
}
interface PercentileResult {
  ms: number;
  bucketIndex: number;
  plotFraction: number;
}
const METRIC_DATA: Record<LatencyMetric, MetricDataset> = {
  ttft: {
    id: 'ttft',
    label: 'TTFT',
    fullLabel: 'Time to first token',
    targetMs: 320,
    buckets: [
      { minMs: 40, maxMs: 80, count: 410 },
      { minMs: 80, maxMs: 120, count: 1620 },
      { minMs: 120, maxMs: 160, count: 2940 },
      { minMs: 160, maxMs: 200, count: 3180 },
      { minMs: 200, maxMs: 240, count: 2390 },
      { minMs: 240, maxMs: 280, count: 1580 },
      { minMs: 280, maxMs: 320, count: 1020 },
      { minMs: 320, maxMs: 360, count: 640 },
      { minMs: 360, maxMs: 400, count: 410 },
      { minMs: 400, maxMs: 440, count: 270 },
      { minMs: 440, maxMs: 480, count: 175 },
      { minMs: 480, maxMs: 520, count: 112 },
      { minMs: 520, maxMs: 560, count: 74 },
      { minMs: 560, maxMs: 600, count: 52 },
      { minMs: 600, maxMs: 640, count: 36 },
      { minMs: 640, maxMs: 720, count: 28 },
    ],
  },
  turn: {
    id: 'turn',
    label: 'Turn',
    fullLabel: 'End-to-end agent turn',
    targetMs: 2400,
    buckets: [
      { minMs: 200, maxMs: 450, count: 290 },
      { minMs: 450, maxMs: 700, count: 840 },
      { minMs: 700, maxMs: 950, count: 1680 },
      { minMs: 950, maxMs: 1200, count: 2460 },
      { minMs: 1200, maxMs: 1450, count: 2710 },
      { minMs: 1450, maxMs: 1700, count: 2150 },
      { minMs: 1700, maxMs: 1950, count: 1540 },
      { minMs: 1950, maxMs: 2200, count: 1090 },
      { minMs: 2200, maxMs: 2450, count: 760 },
      { minMs: 2450, maxMs: 2700, count: 510 },
      { minMs: 2700, maxMs: 2950, count: 340 },
      { minMs: 2950, maxMs: 3200, count: 220 },
      { minMs: 3200, maxMs: 3450, count: 145 },
      { minMs: 3450, maxMs: 3700, count: 96 },
      { minMs: 3700, maxMs: 3950, count: 64 },
      { minMs: 3950, maxMs: 4400, count: 48 },
    ],
  },
  tool: {
    id: 'tool',
    label: 'Tool',
    fullLabel: 'MCP & tool roundtrip',
    targetMs: 420,
    buckets: [
      { minMs: 20, maxMs: 60, count: 1420 },
      { minMs: 60, maxMs: 100, count: 2890 },
      { minMs: 100, maxMs: 140, count: 2640 },
      { minMs: 140, maxMs: 180, count: 1980 },
      { minMs: 180, maxMs: 220, count: 1490 },
      { minMs: 220, maxMs: 260, count: 1120 },
      { minMs: 260, maxMs: 300, count: 860 },
      { minMs: 300, maxMs: 340, count: 690 },
      { minMs: 340, maxMs: 380, count: 540 },
      { minMs: 380, maxMs: 420, count: 410 },
      { minMs: 420, maxMs: 460, count: 295 },
      { minMs: 460, maxMs: 500, count: 205 },
      { minMs: 500, maxMs: 540, count: 148 },
      { minMs: 540, maxMs: 580, count: 96 },
      { minMs: 580, maxMs: 620, count: 68 },
      { minMs: 620, maxMs: 700, count: 54 },
    ],
  },
};
const METRIC_ORDER: LatencyMetric[] = ['ttft', 'turn', 'tool'];
const W = 540;
const H = 200;
const PAD = { top: 24, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;
function computePercentile(
  buckets: LatencyBucket[],
  total: number,
  q: number
): PercentileResult {
  const target = total * q;
  let cumulative = 0;
  for (let i = 0; i < buckets.length; i++) {
    const b = buckets[i];
    const next = cumulative + b.count;
    if (next >= target) {
      const within = b.count > 0 ? (target - cumulative) / b.count : 0;
      const ms = Math.round(b.minMs + within * (b.maxMs - b.minMs));
      const plotFraction = (i + within) / buckets.length;
      return { ms, bucketIndex: i, plotFraction };
    }
    cumulative = next;
  }
  const last = buckets[buckets.length - 1];
  return { ms: last.maxMs, bucketIndex: buckets.length - 1, plotFraction: 0.98 };
}
function formatCountTick(n: number): string {
  if (n === 0) return '0';
  if (n >= 1000) {
    const k = n / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return `${n}`;
}

@Component({
  selector: 'ag-latency-histogram',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-start justify-between gap-2\"><div><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"BarChart3\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]\">Latency Histogram\n              </span><span class=\"text-[11px] text-[var(--fg-subtle)]\">· {{ __ng_2() }}reqs\n              </span></div><div class=\"mt-0.5 text-[11px] text-[var(--fg-subtle)]\">{{ __ng_3() }}· SLA ≤ {{ __ng_4() }}ms\n            </div></div><div role=\"tablist\" aria-label=\"Latency metric\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px]\">@for (__r_6 of __nglist_5(); track $index; let __i_6 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_6(__r_6, __i_6)\" (click)=\"__ngev_7($event, __r_6, __i_6)\" [attr.class]=\"__ng_8(__r_6, __i_6)\">@if (__ng_9(__r_6, __i_6)) { <span class=\"absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span>{{ __ng_10(__r_6, __i_6) }}</span></button> }</div></div><div class=\"surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden\">@for (__r_12 of __nglist_11(); track $index; let __i_12 = $index) { <button type=\"button\" (mouseenter)=\"__ngev_12($event, __r_12, __i_12)\" (mouseleave)=\"__ngev_13($event, __r_12, __i_12)\" (click)=\"__ngev_14($event, __r_12, __i_12)\" [attr.class]=\"__ng_15(__r_12, __i_12)\"><div class=\"flex items-center justify-between gap-1 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"inline-flex items-center gap-1.5 font-medium text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_16(__r_12, __i_12)\"></span>{{ __ng_17(__r_12, __i_12) }}</span><span class=\"hidden sm:inline\">{{ __ng_18(__r_12, __i_12) }}</span></div><div class=\"mt-1 text-[15px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]\"><span [attr.class]=\"__ngnumc_20(__r_12, __i_12)\">{{ __ngnum_19(__r_12, __i_12) }}</span></div></button> }</div><div (pointermove)=\"__ngev_21($event)\" (pointerdown)=\"__ngev_22($event)\" (pointerleave)=\"__ngev_23($event)\" class=\"relative w-full cursor-crosshair touch-none select-none\"><svg [attr.viewBox]=\"__ng_24()\" class=\"block h-auto w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_25()\"><defs><clipPath [attr.id]=\"__ng_26()\"><rect [attr.x]=\"__ng_27()\" [attr.y]=\"__ng_28()\" [attr.width]=\"__ng_29()\" [attr.height]=\"__ng_30()\" /></clipPath><linearGradient [attr.id]=\"__ng_31()\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0.18\" /><stop offset=\"100%\" stopColor=\"var(--chart-blue)\" stopOpacity=\"0\" /></linearGradient></defs>@for (__r_33 of __nglist_32(); track $index; let __i_33 = $index) { <g><line [attr.x1]=\"__ng_33(__r_33, __i_33)\" [attr.x2]=\"__ng_34(__r_33, __i_33)\" [attr.y1]=\"__ng_35(__r_33, __i_33)\" [attr.y2]=\"__ng_36(__r_33, __i_33)\" [attr.stroke]=\"__ng_37(__r_33, __i_33)\" strokeWidth=\"1\" shapeRendering=\"crispEdges\" /><text [attr.x]=\"__ng_38(__r_33, __i_33)\" [attr.y]=\"__ng_39(__r_33, __i_33)\" textAnchor=\"end\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_40(__r_33, __i_33) }}</text></g> }<path [attr.d]=\"__ng_41()\" [attr.fill]=\"__ng_42()\" [attr.style]=\"__ngst_43()\" /><g [attr.clipPath]=\"__ng_44()\">@for (__r_46 of __nglist_45(); track $index; let idx = $index) { <rect [attr.x]=\"__ng_46(__r_46, idx)\" [attr.width]=\"__ng_47(__r_46, idx)\" [attr.rx]=\"__ng_48(__r_46, idx)\" [attr.fill]=\"__ng_49(__r_46, idx)\" [attr.style]=\"__ngst_50(__r_46, idx)\" /> }</g><path [attr.d]=\"__ng_51()\" fill=\"none\" stroke=\"var(--surface)\" strokeWidth=\"4.2\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_52()\" /><path [attr.d]=\"__ng_53()\" fill=\"none\" stroke=\"var(--chart-blue)\" strokeWidth=\"1.75\" strokeLinecap=\"round\" vectorEffect=\"non-scaling-stroke\" [attr.style]=\"__ngst_54()\" />@for (__r_56 of __nglist_55(); track $index; let pos = $index) { <text [attr.x]=\"__ng_56(__r_56, pos)\" [attr.y]=\"__ng_57(__r_56, pos)\" [attr.textAnchor]=\"__ng_58(__r_56, pos)\" fill=\"var(--fg-subtle)\" fontSize=\"10.5\">{{ __ng_59(__r_56, pos) }}</text> }</svg><div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0\">@for (m of (__ng_60() || []); track $index; let __i_60 = $index) { <div class=\"absolute -translate-x-1/2\" [attr.style]=\"__ngst_61(m, __i_60)\"><span class=\"absolute top-0 left-1/2 -translate-x-1/2 text-[9.5px] font-medium tracking-[-0.01em]\" [attr.style]=\"__ngst_62(m, __i_60)\">{{ __ng_63(m, __i_60) }}</span><div [attr.class]=\"__ng_64(m, __i_60)\"></div></div> }</div>@if (__ng_65()) { <div aria-hidden=\"true\" class=\"chart-scrub-smooth pointer-events-none absolute z-10 w-[1px] bg-black/14 dark:bg-white/18\" [attr.style]=\"__ngst_66()\"></div><div aria-hidden=\"true\" class=\"chart-scrub-smooth pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]\" [attr.style]=\"__ngst_67()\"></div>@if (__ng_68()) { <div class=\"chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[178px] px-3 py-2.5 text-[11.5px]\" [attr.style]=\"__ngst_69()\"><div class=\"flex items-center justify-between gap-2\"><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_70() }}–{{ __ng_71() }}ms\n                    </span><span [attr.class]=\"__ng_72()\">{{ __ng_73() }}</span></div><div class=\"mt-1.5 space-y-1\"><div class=\"flex items-center justify-between gap-3\"><span class=\"inline-flex items-center gap-1.5 text-[var(--fg-muted)]\"><span class=\"h-2 w-2 rounded-full\" [attr.style]=\"__ngst_74()\"></span>Requests\n                      </span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_75() }}</span></div><div class=\"flex items-center justify-between gap-3 text-[11px]\"><span class=\"text-[var(--fg-subtle)]\">Share · CDF</span><span class=\"text-[var(--fg-muted)]\">{{ __ng_76() }}% · {{ __ng_77() }}%\n                      </span></div></div></div> } }</div><div class=\"mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]\"><div class=\"flex items-center gap-2\"><span class=\"text-[var(--fg-subtle)]\">{{ __ng_78() }}</span><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_79() }}–{{ __ng_80() }}ms\n            </span><span [attr.class]=\"__ng_81()\">{{ __ng_82() }}</span></div><div class=\"flex items-center gap-2 text-[11px]\"><span class=\"font-medium text-[var(--fg-strong)]\">{{ __ng_83() }}reqs\n            </span><span class=\"text-[var(--fg-subtle)]\">({{ __ng_84() }}% · P{{ __ng_85() }})\n            </span></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n\n\n@keyframes uiBlurRollIn {\n  from { opacity: 0; filter: blur(2px); transform: translateY(55%); }\n  to { opacity: 1; filter: blur(0); transform: translateY(0); }\n}\n@keyframes uiBlurRollOut {\n  from { opacity: 1; filter: blur(0); transform: translateY(0); }\n  to { opacity: 0; filter: blur(2px); transform: translateY(-55%); }\n}\n.ui-blur-roll-in { animation: uiBlurRollIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n.ui-blur-roll-out { animation: uiBlurRollOut 190ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n@keyframes uiShimmerText {\n  0% { background-position: 120% 0; }\n  100% { background-position: -120% 0; }\n}\n.ui-shimmer-text {\n  background: linear-gradient(110deg, rgba(15,23,42,0.46) 32%, rgba(15,23,42,0.92) 50%, rgba(15,23,42,0.46) 68%);\n  background-size: 240% 100%;\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  animation: uiShimmerText 2.1s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .ui-blur-roll-in, .ui-blur-roll-out, .ui-shimmer-text { animation: none !important; }\n  .ui-shimmer-text { color: var(--fg-muted); background: none; -webkit-background-clip: border-box; background-clip: border-box; }\n}\n"],
})
export class LatencyHistogramComponent implements OnChanges {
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
  readonly metric = signal<LatencyMetric>('ttft');
  readonly setMetric = (__next: any) => { if (typeof __next === 'function') this.metric.update(__next); else this.metric.set(__next); };
  readonly hoveredIdx = signal<number | null>(null);
  readonly setHoveredIdx = (__next: any) => { if (typeof __next === 'function') this.hoveredIdx.update(__next); else this.hoveredIdx.set(__next); };
  readonly focusedPercentile = signal<PercentileKey | null>(null);
  readonly setFocusedPercentile = (__next: any) => { if (typeof __next === 'function') this.focusedPercentile.update(__next); else this.focusedPercentile.set(__next); };
  readonly stats = computed(() => (void this.__inVer(), ((() => {
    const total = this.dataset().buckets.reduce((acc, b) => acc + b.count, 0);
    const maxCount = Math.max(...this.dataset().buckets.map((b) => b.count), 1);
    const peakIndex = this.dataset().buckets.findIndex((b) => b.count === maxCount);
    const niceCeiling = Math.ceil(maxCount / 1000) * 1000;
    const stepCount = niceCeiling / 1000;
    const yTicks = Array.from({ length: stepCount + 1 }, (_, i) => i * 1000);
    const p50 = computePercentile(this.dataset().buckets, total, 0.5);
    const p95 = computePercentile(this.dataset().buckets, total, 0.95);
    const p99 = computePercentile(this.dataset().buckets, total, 0.99);

    let running = 0;
    const cumulativePcts = this.dataset().buckets.map((b) => {
      running += b.count;
      return Math.min(100, Math.round((running / total) * 1000) / 10);
    });

    return { total, maxCount, peakIndex, niceCeiling, yTicks, p50, p95, p99, cumulativePcts };
  })())));
  readonly geometry = computed(() => (void this.__inVer(), ((() => {
    const n = this.dataset().buckets.length;
    const slotW = PLOT_W / n;
    const barGap = 4;
    const barW = Math.max(4, slotW - barGap);

    const bars = this.dataset().buckets.map((b, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const x = centerX - barW / 2;
      const barH = Math.max(3, (b.count / this.stats().niceCeiling) * PLOT_H);
      const y = BASELINE_Y - barH;
      return {
        ...b,
        i,
        x,
        y,
        barW,
        barH,
        centerX,
        sharePct: ((b.count / this.stats().total) * 100).toFixed(1),
        cdfPct: this.stats().cumulativePcts[i],
      };
    });

    const curvePts = bars.map((b) => ({ x: b.centerX, y: b.y }));
    const densityPath = buildSmoothPath(curvePts);
    const densityAreaPath =
      curvePts.length > 0
        ? `${densityPath} L ${curvePts[curvePts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${curvePts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { bars, densityPath, densityAreaPath };
  })())));
  readonly dataset = computed(() => (void this.__inVer(), (METRIC_DATA[this.metric()])));
  readonly activeIdx = computed(() => (void this.__inVer(), (this.hoveredIdx() !== null
      ? this.hoveredIdx()
      : this.focusedPercentile() !== null
        ? this.stats()[this.focusedPercentile()].bucketIndex
        : null)));
  readonly activeBar = computed(() => (void this.__inVer(), (this.activeIdx() !== null ? this.geometry().bars[this.activeIdx()] : null)));
  readonly inspectedBar = computed(() => (void this.__inVer(), (this.activeBar() ?? this.geometry().bars[this.stats().peakIndex])));
  readonly getBucketMeta = (
    idx: number
  ): { label: string; badgeClass: string; colorVar: string } => {
    if (idx <= this.stats().p50.bucketIndex) {
      return {
        label: '≤ P50',
        badgeClass: 'bg-zinc-500/[0.09] text-zinc-700 dark:bg-zinc-400/14 dark:text-zinc-300',
        colorVar: 'var(--chart-slate-line)',
      };
    }
    if (idx <= this.stats().p95.bucketIndex) {
      return {
        label: 'P50–P95',
        badgeClass: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300',
        colorVar: 'var(--chart-blue)',
      };
    }
    if (idx <= this.stats().p99.bucketIndex) {
      return {
        label: 'P95–P99',
        badgeClass: 'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300',
        colorVar: 'var(--chart-amber)',
      };
    }
    return {
      label: '> P99 tail',
      badgeClass: 'bg-rose-500/[0.12] text-rose-700 dark:bg-rose-400/16 dark:text-rose-300',
      colorVar: 'var(--chart-red)',
    };
  };
  readonly inspectedMeta = computed(() => (void this.__inVer(), (this.getBucketMeta(this.inspectedBar().i))));
  readonly activeMeta = computed(() => (void this.__inVer(), (this.activeBar() ? this.getBucketMeta(this.activeBar().i) : null)));
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = this.plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * this.dataset().buckets.length);
    this.setHoveredIdx(Math.max(0, Math.min(this.dataset().buckets.length - 1, idx)));
  };
  readonly percentileChips = computed(() => (void this.__inVer(), ([
    {
      key: 'p50',
      label: 'P50',
      sublabel: 'Median',
      value: this.stats().p50.ms,
      colorVar: 'var(--chart-slate-line)',
    },
    {
      key: 'p95',
      label: 'P95',
      sublabel: 'Tail',
      value: this.stats().p95.ms,
      colorVar: 'var(--chart-blue)',
    },
    {
      key: 'p99',
      label: 'P99',
      sublabel: 'Extreme',
      value: this.stats().p99.ms,
      colorVar: 'var(--chart-amber)',
    },
  ])));
  readonly xTickIndices = computed(() => (void this.__inVer(), ([0, 5, 10, this.dataset().buckets.length - 1])));
  readonly densityFillId = computed(() => (void this.__inVer(), (`latency-density-fill-${this.uid}`)));
  readonly barClipId = computed(() => (void this.__inVer(), (`latency-bar-clip-${this.uid}`)));
  readonly activeLeftPct = computed(() => (void this.__inVer(), (this.activeBar() ? (this.activeBar().centerX / W) * 100 : 0)));
  readonly activeTopPct = computed(() => (void this.__inVer(), (this.activeBar() ? (this.activeBar().y / H) * 100 : 0)));
  readonly tooltipSide = computed(() => (void this.__inVer(), (this.activeLeftPct() > 56 ? 'left' : 'right')));
  readonly markerX = (plotFraction: number) =>
    ((PAD.left + Math.min(0.97, plotFraction) * PLOT_W) / W) * 100;
  constructor() {
    this.__destroyRef.onDestroy(() => {
      this.__rollStore.forEach((e) => { if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf); });
      this.__swapStore.forEach((e) => { if (e.timer) clearTimeout(e.timer); });
    });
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
  __ng_2() { return (this.stats().total.toLocaleString('en-US')); }
  __ng_3() { return (this.dataset().fullLabel); }
  __ng_4() { return (this.dataset().targetMs); }
  __nglist_5() {
    return (METRIC_ORDER || []).map((key: any, __idx: number) => {
              const active = this.metric() === key;
              return { __br: 0, key, active, __idx };
            });
  }
  __ng_6(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ngev_7($event: any, __r_6: any, __i_6: any) { return (() => {
                    this.setMetric(__r_6.key);
                    this.setHoveredIdx(null);
                  })($event); }
  __ng_8(__r_6: any, __i_6: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                    __r_6.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_9(__r_6: any, __i_6: any) { return (__r_6.active); }
  __ng_10(__r_6: any, __i_6: any) { return (METRIC_DATA[__r_6.key].label); }
  __nglist_11() {
    return (this.percentileChips() || []).map((chip: any, __idx: number) => {
            const isFocused = this.focusedPercentile() === chip.key;
            return { __br: 0, chip, isFocused, __idx };
          });
  }
  __ngev_12($event: any, __r_12: any, __i_12: any) { return (() => this.setFocusedPercentile(__r_12.chip.key))($event); }
  __ngev_13($event: any, __r_12: any, __i_12: any) { return (() => this.setFocusedPercentile(null))($event); }
  __ngev_14($event: any, __r_12: any, __i_12: any) { return (() =>
                  this.setFocusedPercentile((prev) => (prev === __r_12.chip.key ? null : __r_12.chip.key)))($event); }
  __ng_15(__r_12: any, __i_12: any) { return (cn(
                  'cursor-pointer px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)]',
                  __r_12.isFocused && 'bg-[var(--surface-hover)]'
                )); }
  __ngst_16(__r_12: any, __i_12: any) { return __agStyle({ backgroundColor: __r_12.chip.colorVar }, null); }
  __ng_17(__r_12: any, __i_12: any) { return (__r_12.chip.label); }
  __ng_18(__r_12: any, __i_12: any) { return (__r_12.chip.sublabel); }
  __ngnum_19(__r_12: any, __i_12: any) { return this.__ngRollCount("19:" + [(typeof __r_12 === 'number' || typeof __r_12 === 'string' ? __r_12 : ''), (typeof __i_12 === 'number' || typeof __i_12 === 'string' ? __i_12 : '')].join(':'), __r_12.chip.value, "", " ms"); }
  __ngnumc_20(__r_12: any, __i_12: any) { return __cn('font-mono-num tabular-nums', ""); }
  __ngev_21($event: any) { return (this.handlePointerMove)($event); }
  __ngev_22($event: any) { return (this.handlePointerMove)($event); }
  __ngev_23($event: any) { return (() => this.setHoveredIdx(null))($event); }
  __ng_24() { return (`0 0 ${W} ${H}`); }
  __ng_25() { return (`${this.dataset().fullLabel} latency distribution histogram`); }
  __ng_26() { return (this.barClipId()); }
  __ng_27() { return (PAD.left); }
  __ng_28() { return (PAD.top); }
  __ng_29() { return (PLOT_W); }
  __ng_30() { return (PLOT_H); }
  __ng_31() { return (this.densityFillId()); }
  __nglist_32() {
    return (this.stats().yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / this.stats().niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
  }
  __ng_33(__r_33: any, __i_33: any) { return (PAD.left); }
  __ng_34(__r_33: any, __i_33: any) { return (W - PAD.right); }
  __ng_35(__r_33: any, __i_33: any) { return (__r_33.y); }
  __ng_36(__r_33: any, __i_33: any) { return (__r_33.y); }
  __ng_37(__r_33: any, __i_33: any) { return (__r_33.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
  __ng_38(__r_33: any, __i_33: any) { return (PAD.left - 8); }
  __ng_39(__r_33: any, __i_33: any) { return (__r_33.y + 3.5); }
  __ng_40(__r_33: any, __i_33: any) { return (formatCountTick(__r_33.val)); }
  __ng_41() { return (this.geometry().densityAreaPath); }
  __ng_42() { return (`url(#${this.densityFillId()})`); }
  __ngst_43() { return __agStyle(null, { opacity: 1 }); }
  __ng_44() { return (`url(#${this.barClipId()})`); }
  __nglist_45() {
    return (this.geometry().bars || []).map((bar: any, idx: number) => {
                const isHighlighted = this.activeIdx() === idx;
                const isDimmed = this.activeIdx() !== null && this.activeIdx() !== idx;
                const meta = this.getBucketMeta(idx);
                const baseOpacity =
                  idx <= this.stats().p50.bucketIndex
                    ? 0.24
                    : idx <= this.stats().p95.bucketIndex
                      ? 0.34
                      : idx <= this.stats().p99.bucketIndex
                        ? 0.44
                        : 0.48;
                const { delay, duration } = laggedStagger(idx, this.geometry().bars.length, {
                  lagRatio: 0.08,
                  itemDuration: 0.42,
                  maxTotalDelay: 0.24,
                });

                return { __br: 0, bar, idx, isHighlighted, isDimmed, meta, baseOpacity, delay, duration };
              });
  }
  __ng_46(__r_46: any, idx: any) { return (__r_46.bar.x); }
  __ng_47(__r_46: any, idx: any) { return (__r_46.bar.barW); }
  __ng_48(__r_46: any, idx: any) { return (3); }
  __ng_49(__r_46: any, idx: any) { return (__r_46.meta.colorVar); }
  __ngst_50(__r_46: any, idx: any) { return __agStyle(null, {
                      y: __r_46.bar.y,
                      height: __r_46.bar.barH + 3,
                      opacity: __r_46.isHighlighted ? 0.92 : __r_46.isDimmed ? __r_46.baseOpacity * 0.5 : __r_46.baseOpacity,
                    }); }
  __ng_51() { return (this.geometry().densityPath); }
  __ngst_52() { return __agStyle(null, { pathLength: 1 }); }
  __ng_53() { return (this.geometry().densityPath); }
  __ngst_54() { return __agStyle(null, { pathLength: 1 }); }
  __nglist_55() {
    return (this.xTickIndices() || []).map((idx: any, pos: number) => {
              const b = this.geometry().bars[idx];
              const isLast = pos === this.xTickIndices().length - 1;
              return { __br: 0, idx, pos, b, isLast };
            });
  }
  __ng_56(__r_56: any, pos: any) { return (__r_56.isLast ? W - PAD.right : __r_56.pos === 0 ? PAD.left : __r_56.b.centerX); }
  __ng_57(__r_56: any, pos: any) { return (H - 6); }
  __ng_58(__r_56: any, pos: any) { return (__r_56.pos === 0 ? 'start' : __r_56.isLast ? 'end' : 'middle'); }
  __ng_59(__r_56: any, pos: any) { return (__r_56.isLast ? `${__r_56.b.maxMs}ms` : `${__r_56.b.minMs}ms`); }
  __ng_60() { return ((
              [
                {
                  key: 'p50' as const,
                  label: 'P50',
                  leftPct: this.markerX(this.stats().p50.plotFraction),
                  color: 'var(--fg-subtle)',
                  lineCls: 'border-zinc-400/50 dark:border-zinc-500/55',
                },
                {
                  key: 'p95' as const,
                  label: 'P95',
                  leftPct: this.markerX(this.stats().p95.plotFraction),
                  color: 'var(--chart-blue)',
                  lineCls: 'border-sky-500/45 dark:border-sky-400/50',
                },
                {
                  key: 'p99' as const,
                  label: 'P99',
                  leftPct: this.markerX(this.stats().p99.plotFraction),
                  color: 'var(--chart-amber)',
                  lineCls: 'border-amber-500/55 dark:border-amber-400/55',
                },
              ]
            )); }
  __ngst_61(m: any, __i_60: any) { return __agStyle({
                  top: '2px',
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, {
                  left: `${m.leftPct}%`,
                  opacity:
                    this.focusedPercentile() === null || this.focusedPercentile() === m.key ? 0.95 : 0.24,
                }); }
  __ngst_62(m: any, __i_60: any) { return __agStyle({ color: m.color }, null); }
  __ng_63(m: any, __i_60: any) { return (m.label); }
  __ng_64(m: any, __i_60: any) { return (cn(
                    'absolute top-4 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed',
                    m.lineCls
                  )); }
  __ng_65() { return (this.activeBar() && this.activeMeta()); }
  __ngst_66() { return __agStyle({
                  left: `${this.activeLeftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null); }
  __ngst_67() { return __agStyle({
                  left: `${this.activeLeftPct()}%`,
                  top: `${this.activeTopPct()}%`,
                  borderColor: this.activeMeta().colorVar,
                }, null); }
  __ng_68() { return (this.hoveredIdx() !== null); }
  __ngst_69() { return __agStyle({
                    left:
                      this.tooltipSide() === 'left'
                        ? `calc(${this.activeLeftPct()}% - 14px)`
                        : `calc(${this.activeLeftPct()}% + 14px)`,
                    top: '20px',
                    transform: this.tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                  }, null); }
  __ng_70() { return (this.activeBar().minMs); }
  __ng_71() { return (this.activeBar().maxMs); }
  __ng_72() { return (cn(
                        'rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium',
                        this.activeMeta().badgeClass
                      )); }
  __ng_73() { return (this.activeMeta().label); }
  __ngst_74() { return __agStyle({ backgroundColor: this.activeMeta().colorVar }, null); }
  __ng_75() { return (this.activeBar().count.toLocaleString('en-US')); }
  __ng_76() { return (this.activeBar().sharePct); }
  __ng_77() { return (this.activeBar().cdfPct); }
  __ng_78() { return (this.activeBar() ? 'Bucket' : 'Peak bucket'); }
  __ng_79() { return (this.inspectedBar().minMs); }
  __ng_80() { return (this.inspectedBar().maxMs); }
  __ng_81() { return (cn(
                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                this.inspectedMeta().badgeClass
              )); }
  __ng_82() { return (this.inspectedMeta().label); }
  __ng_83() { return (this.inspectedBar().count.toLocaleString('en-US')); }
  __ng_84() { return (this.inspectedBar().sharePct); }
  __ng_85() { return (Math.round(this.inspectedBar().cdfPct)); }
}
