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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Eye": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CircleDot": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Check = "Check";
const Compass = "Compass";
const GitFork = "GitFork";
const Eye = "Eye";
const RotateCcw = "RotateCcw";
const Square = "Square";
const Plus = "Plus";
const CircleDot = "CircleDot";
type RadialActionId = 'approve' | 'steer' | 'fork' | 'inspect' | 'retry' | 'stop';
interface RadialAction {
  id: RadialActionId;
  label: string;
  shortcut: string;
  receipt: string;
  meta: string;
  Icon: React.ComponentType<{ className?: string }>;
  tintBg: string;
  tintFg: string;
  ringTint: string;
  dotColor: string;
}
const RADIAL_ACTIONS: RadialAction[] = [
  {
    id: 'approve',
    label: 'Approve',
    shortcut: 'A',
    receipt: 'Approved staged migration patch · step 4/6',
    meta: 'Signed · 0.4s',
    Icon: Check,
    tintBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    tintFg: 'text-emerald-700 dark:text-emerald-400',
    ringTint: 'rgba(16, 185, 129, 0.34)',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'steer',
    label: 'Steer',
    shortcut: 'S',
    receipt: 'Queued steering note for next tool boundary',
    meta: 'Next step',
    Icon: Compass,
    tintBg: 'bg-sky-500/10 dark:bg-sky-400/14',
    tintFg: 'text-sky-700 dark:text-sky-400',
    ringTint: 'rgba(14, 165, 233, 0.34)',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'fork',
    label: 'Fork',
    shortcut: 'F',
    receipt: 'Branched active run into parallel variant #2',
    meta: 'Branch B',
    Icon: GitFork,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    shortcut: 'I',
    receipt: 'Opened live span waterfall & context window',
    meta: '48.2k tok',
    Icon: Eye,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'retry',
    label: 'Retry',
    shortcut: 'R',
    receipt: 'Replaying tool call from verified checkpoint #12',
    meta: 'Attempt 2',
    Icon: RotateCcw,
    tintBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    tintFg: 'text-amber-700 dark:text-amber-300',
    ringTint: 'rgba(245, 158, 11, 0.34)',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'stop',
    label: 'Stop',
    shortcut: 'X',
    receipt: 'Gracefully paused agent loop after active call',
    meta: 'Halted',
    Icon: Square,
    tintBg: 'bg-rose-500/11 dark:bg-rose-400/15',
    tintFg: 'text-rose-700 dark:text-rose-400',
    ringTint: 'rgba(244, 63, 94, 0.34)',
    dotColor: 'bg-rose-500',
  },
];
const WHEEL_RADIUS = 88;
const STAGE_CENTER = 138;
function getRadialCoords(index: number, total: number, radius: number) {
  const angleRad = ((index * (360 / total) - 90) * Math.PI) / 180;
  return {
    x: Math.round(Math.cos(angleRad) * radius * 10) / 10,
    y: Math.round(Math.sin(angleRad) * radius * 10) / 10,
  };
}

@Component({
  selector: 'ag-radial-context-menu',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"CircleDot\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Radial Context Menu\n            </span></div><div class=\"flex items-center gap-1.5\">@if (__ng_2()) { <button type=\"button\" [attr.class]=\"__ngb_3()\" (click)=\"__ngev_4($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button> }<span class=\"inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span [attr.class]=\"__ng_6()\"></span><span class=\"font-medium text-[var(--fg)]\">{{ __ng_7() }}</span></span></div></div><div class=\"surface-inset flex flex-col items-center justify-between rounded-[10px] px-4 pb-4 pt-3 shadow-[var(--shadow-hairline)]\"><div class=\"relative flex w-full items-center justify-center\" [attr.style]=\"__ngst_8()\"><svg [attr.width]=\"__ng_9()\" [attr.height]=\"__ng_10()\" [attr.viewBox]=\"__ng_11()\" class=\"pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible\" aria-hidden=\"true\"><circle [attr.cx]=\"__ng_12()\" [attr.cy]=\"__ng_13()\" [attr.r]=\"__ng_14()\" fill=\"none\" stroke=\"var(--hairline)\" strokeWidth=\"1\" /><circle [attr.cx]=\"__ng_15()\" [attr.cy]=\"__ng_16()\" [attr.r]=\"__ng_17()\" fill=\"none\" stroke=\"var(--hairline-strong)\" strokeDasharray=\"2 4\" strokeWidth=\"1\" [attr.style]=\"__ngst_18()\" />@if (__ng_19()) { <line [attr.x1]=\"__ng_20()\" [attr.y1]=\"__ng_21()\" [attr.x2]=\"__ng_22()\" [attr.y2]=\"__ng_23()\" [attr.stroke]=\"__ng_24()\" strokeWidth=\"1.5\" strokeLinecap=\"round\" [attr.style]=\"__ngst_25()\" /> }</svg>@if (__ng_26()) { @for (__r_28 of __nglist_27(); track $index; let index = $index) { <div class=\"absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2\" [attr.style]=\"__ngst_28(__r_28, index)\"><button type=\"button\" (click)=\"__ngev_29($event, __r_28, index)\" (mouseenter)=\"__ngev_30($event, __r_28, index)\" (mouseleave)=\"__ngev_31($event, __r_28, index)\" (focus)=\"__ngev_32($event, __r_28, index)\" (blur)=\"__ngev_33($event, __r_28, index)\" [attr.aria-label]=\"__ng_34(__r_28, index)\" class=\"group relative flex cursor-pointer flex-col items-center outline-none\"><span [attr.class]=\"__ng_35(__r_28, index)\"><span [attr.class]=\"__ng_36(__r_28, index)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_38(__r_28, index))\" [innerHTML]=\"__ngDynIcon(__ng_37(__r_28, index))\"></span></span></span><span [attr.class]=\"__ng_39(__r_28, index)\">{{ __ng_40(__r_28, index) }}</span></button></div> } }<button type=\"button\" (click)=\"__ngev_41($event)\" [attr.aria-expanded]=\"__ng_42()\" [attr.aria-label]=\"__ng_43()\" [attr.class]=\"__ng_44()\"><span class=\"flex items-center justify-center\" [attr.style]=\"__ngst_45()\">@if (__ng_46()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_47())\" [innerHTML]=\"__lucideSvg(\"Plus\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_49())\" [innerHTML]=\"__ngDynIcon(__ng_48())\"></span> }</span></button></div><div class=\"mt-1 w-full max-w-[388px]\">@if (__ng_50()) { <div class=\"flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_51()\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"__ng_52()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_54())\" [innerHTML]=\"__ngDynIcon(__ng_53())\"></span></span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_55() }}</p><p class=\"truncate text-[11px] text-[var(--fg-subtle)]\">{{ __ng_56() }}</p></div></div><span>{{ __ng_57() }}</span></div> } @else { @if (__ng_58()) { <div class=\"flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_59()\"><div class=\"flex min-w-0 items-center gap-2\"><span [attr.class]=\"__ng_60()\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_62())\" [innerHTML]=\"__ngDynIcon(__ng_61())\"></span></span><div class=\"min-w-0\"><p class=\"truncate text-[12px] font-medium text-[var(--fg)]\">{{ __ng_63() }}dispatched\n                      </p><p class=\"truncate text-[11px] text-[var(--fg-muted)]\">{{ __ng_64() }}</p></div></div><span class=\"font-mono-num shrink-0 rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]\">{{ __ng_65() }}</span></div> } @else { <div class=\"flex items-center justify-between gap-2 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_66()\"><span class=\"text-[11.5px] text-[var(--fg-muted)]\">{{ __ng_67() }}</span><span>{{ __ng_68() }}</span></div> } }</div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-emerald-500\\/12 { background-color:rgba(16, 185, 129, 0.12) }\n.text-emerald-700 { color:#047857 }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-sky-500\\/10 { background-color:rgba(14, 165, 233, 0.1) }\n.text-sky-700 { color:#0369a1 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.bg-zinc-600 { background-color:#52525b }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-700 { color:#b45309 }\n.bg-amber-500 { background-color:#f59e0b }\n.bg-rose-500\\/11 { background-color:rgba(244, 63, 94, 0.11) }\n.text-rose-700 { color:#be123c }\n.bg-rose-500 { background-color:#f43f5e }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-3\\.5 { margin-bottom:14px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.gap-1\\.5 { gap:6px }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.inline-flex { display:inline-flex }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[11px\\] { font-size:11px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.bg-zinc-400 { background-color:#a1a1aa }\n.rounded-\\[10px\\] { border-radius:10px }\n.px-4 { padding-left:16px;padding-right:16px }\n.pb-4 { padding-bottom:16px }\n.pt-3 { padding-top:12px }\n.relative { position:relative }\n.w-full { width:100% }\n.justify-center { justify-content:center }\n\n@keyframes uiBlurRollIn {\n  from { opacity: 0; filter: blur(2px); transform: translateY(55%); }\n  to { opacity: 1; filter: blur(0); transform: translateY(0); }\n}\n@keyframes uiBlurRollOut {\n  from { opacity: 1; filter: blur(0); transform: translateY(0); }\n  to { opacity: 0; filter: blur(2px); transform: translateY(-55%); }\n}\n.ui-blur-roll-in { animation: uiBlurRollIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n.ui-blur-roll-out { animation: uiBlurRollOut 190ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n@keyframes uiShimmerText {\n  0% { background-position: 120% 0; }\n  100% { background-position: -120% 0; }\n}\n.ui-shimmer-text {\n  background: linear-gradient(110deg, rgba(15,23,42,0.46) 32%, rgba(15,23,42,0.92) 50%, rgba(15,23,42,0.46) 68%);\n  background-size: 240% 100%;\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  animation: uiShimmerText 2.1s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .ui-blur-roll-in, .ui-blur-roll-out, .ui-shimmer-text { animation: none !important; }\n  .ui-shimmer-text { color: var(--fg-muted); background: none; -webkit-background-clip: border-box; background-clip: border-box; }\n}\n"],
})
export class RadialContextMenuComponent implements OnChanges {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  private readonly __inVer = signal(0);
  private readonly __rollStore = new Map<string, { sig: any; cur: number; target: number; raf: number }>();
  private readonly __swapStore = new Map<string, { sig: any; cur: string; timer: any }>();
  readonly cn = __cn;
  readonly __copiedKey = signal<string | null>(null);
  ngOnChanges(): void { this.__inVer.update((n) => n + 1); }
  readonly stageRef: { current: any } = { current: null };
  readonly open = signal(false);
  readonly setOpen = (__next: any) => { if (typeof __next === 'function') this.open.update(__next); else this.open.set(__next); };
  readonly selectedId = signal<RadialActionId | null>(null);
  readonly setSelectedId = (__next: any) => { if (typeof __next === 'function') this.selectedId.update(__next); else this.selectedId.set(__next); };
  readonly hoveredId = signal<RadialActionId | null>(null);
  readonly setHoveredId = (__next: any) => { if (typeof __next === 'function') this.hoveredId.update(__next); else this.hoveredId.set(__next); };
  readonly selectedAction = computed(() => (void this.__inVer(), (RADIAL_ACTIONS.find((a) => a.id === this.selectedId()) ?? null)));
  readonly hoveredAction = computed(() => (void this.__inVer(), (RADIAL_ACTIONS.find((a) => a.id === this.hoveredId()) ?? null)));
  readonly hoveredIndex = computed(() => (void this.__inVer(), (this.hoveredAction() ? RADIAL_ACTIONS.indexOf(this.hoveredAction()) : -1)));
  readonly hoveredCoords = computed(() => (void this.__inVer(), (this.hoveredIndex() >= 0 ? getRadialCoords(this.hoveredIndex(), RADIAL_ACTIONS.length, WHEEL_RADIUS) : null)));
  readonly handleSelect = (action: RadialAction) => {
    this.setSelectedId(action.id);
    this.setHoveredId(null);
    this.setOpen(false);
  };
  readonly handleReset = () => {
    this.setSelectedId(null);
    this.setHoveredId(null);
    this.setOpen(false);
  };
  readonly ActiveIcon = computed(() => (void this.__inVer(), (this.selectedAction()?.Icon ?? Plus)));
  constructor() {
    this.__destroyRef.onDestroy(() => {
      this.__rollStore.forEach((e) => { if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf); });
      this.__swapStore.forEach((e) => { if (e.timer) clearTimeout(e.timer); });
    });
    effect((onCleanup) => {
      void this.__inVer();
      void ([this.open()]); const __cleanup = (() => {
    if (!this.open()) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.setOpen(false);
        this.setHoveredId(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = RADIAL_ACTIONS.find((a) => a.shortcut === key);
      if (matched) {
        e.preventDefault();
        this.setSelectedId(matched.id);
        this.setHoveredId(null);
        this.setOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (this.stageRef.current && !this.stageRef.current.contains(e.target as Node)) {
        this.setOpen(false);
        this.setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    }, { allowSignalWrites: true });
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
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_2() { return (this.selectedAction()); }
  __ngb_3() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_4($event: any) { return (this.handleReset)($event); }
  __ngic_5() { return "h-3 w-3"; }
  __ng_6() { return (cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-150',
                  this.open()
                    ? this.hoveredAction()?.dotColor ?? 'bg-sky-500'
                    : this.selectedAction()?.dotColor ?? 'bg-zinc-400 dark:bg-zinc-500'
                )); }
  __ng_7() { return (this.open() ? this.hoveredAction()?.label ?? 'Select action' : this.selectedAction()?.label ?? 'Ready'); }
  __ngst_8() { return __agStyle({ height: STAGE_CENTER * 2 }, null); }
  __ng_9() { return (STAGE_CENTER * 2); }
  __ng_10() { return (STAGE_CENTER * 2); }
  __ng_11() { return (`0 0 ${STAGE_CENTER * 2} ${STAGE_CENTER * 2}`); }
  __ng_12() { return (STAGE_CENTER); }
  __ng_13() { return (STAGE_CENTER); }
  __ng_14() { return (40); }
  __ng_15() { return (STAGE_CENTER); }
  __ng_16() { return (STAGE_CENTER); }
  __ng_17() { return (WHEEL_RADIUS); }
  __ngst_18() { return __agStyle({ transformOrigin: `${STAGE_CENTER}px ${STAGE_CENTER}px`, transformBox: 'view-box' }, {
                  scale: this.open() ? 1 : 0.62,
                  opacity: this.open() ? 0.9 : 0,
                }); }
  __ng_19() { return (this.open() && this.hoveredCoords() && this.hoveredAction()); }
  __ng_20() { return (STAGE_CENTER); }
  __ng_21() { return (STAGE_CENTER); }
  __ng_22() { return (STAGE_CENTER + this.hoveredCoords().x * 0.72); }
  __ng_23() { return (STAGE_CENTER + this.hoveredCoords().y * 0.72); }
  __ng_24() { return (this.hoveredAction().ringTint); }
  __ngst_25() { return __agStyle(null, {
                      opacity: 1,
                      pathLength: 1,
                      transition: { duration: 0.16, ease: EASE_OUT_FAST },
                    }); }
  __ng_26() { return (this.open()); }
  __nglist_27() {
    return (RADIAL_ACTIONS || []).map((action: any, index: number) => {
                  const coords = getRadialCoords(index, RADIAL_ACTIONS.length, WHEEL_RADIUS);
                  const Icon = action.Icon;
                  const isSelected = this.selectedId() === action.id;
                  const isHovered = this.hoveredId() === action.id;

                  return { __br: 0, action, index, coords, Icon, isSelected, isHovered };
                });
  }
  __ngst_28(__r_28: any, index: any) { return __agStyle(null, {
                        opacity: 1,
                        x: __r_28.coords.x,
                        y: __r_28.coords.y,
                        scale: 1,
                        transition: {
                          ...SPRING_CRISP,
                          delay: staggerFrom(__r_28.index, RADIAL_ACTIONS.length, {
                            from: 'first',
                            step: 0.018,
                            maxDelay: 0.1,
                          }),
                        },
                      }); }
  __ngev_29($event: any, __r_28: any, index: any) { return (() => this.handleSelect(__r_28.action))($event); }
  __ngev_30($event: any, __r_28: any, index: any) { return (() => this.setHoveredId(__r_28.action.id))($event); }
  __ngev_31($event: any, __r_28: any, index: any) { return (() => this.setHoveredId((prev) => (prev === __r_28.action.id ? null : prev)))($event); }
  __ngev_32($event: any, __r_28: any, index: any) { return (() => this.setHoveredId(__r_28.action.id))($event); }
  __ngev_33($event: any, __r_28: any, index: any) { return (() => this.setHoveredId((prev) => (prev === __r_28.action.id ? null : prev)))($event); }
  __ng_34(__r_28: any, index: any) { return (__r_28.action.label); }
  __ng_35(__r_28: any, index: any) { return (cn(
                            'flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition-[color,box-shadow] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-sky-500/40',
                            __r_28.isHovered || __r_28.isSelected
                              ? cn(__r_28.action.tintFg, 'shadow-[var(--shadow-floating)]')
                              : 'text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] group-hover:text-[var(--fg)]'
                          )); }
  __ng_36(__r_28: any, index: any) { return (cn(
                              'flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150',
                              __r_28.isHovered || __r_28.isSelected ? cn(__r_28.action.tintBg, __r_28.action.tintFg) : 'bg-transparent'
                            )); }
  __ng_37(__r_28: any, index: any) { return (__r_28.Icon); }
  __ngdic_38(__r_28: any, index: any) { return "h-[15px] w-[15px]"; }
  __ng_39(__r_28: any, index: any) { return (cn(
                            'pointer-events-none mt-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium leading-3 tracking-[-0.01em] transition-colors duration-150',
                            __r_28.isHovered || __r_28.isSelected
                              ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                              : 'text-[var(--fg-subtle)] group-hover:text-[var(--fg)]'
                          )); }
  __ng_40(__r_28: any, index: any) { return (__r_28.action.label); }
  __ngev_41($event: any) { return (() => {
                this.setOpen((prev) => !prev);
                this.setHoveredId(null);
              })($event); }
  __ng_42() { return (this.open()); }
  __ng_43() { return (this.open() ? 'Close quick action wheel' : 'Open quick action wheel'); }
  __ng_44() { return (cn(
                'relative z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                this.open()
                  ? 'bg-zinc-900 text-white shadow-[var(--shadow-floating)] dark:bg-zinc-100 dark:text-zinc-950'
                  : this.selectedAction()
                    ? cn('bg-[var(--surface)] shadow-[var(--shadow-card-hover)]', this.selectedAction().tintFg)
                    : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:shadow-[var(--shadow-card-hover)]'
              )); }
  __ngst_45() { return __agStyle(null, { rotate: this.open() ? 45 : 0 }); }
  __ng_46() { return (this.open()); }
  __ngic_47() { return "h-[18px] w-[18px]"; }
  __ng_48() { return (this.ActiveIcon()); }
  __ngdic_49() { return "h-[17px] w-[17px]"; }
  __ng_50() { return (this.open() && this.hoveredAction()); }
  __ngst_51() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_52() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        this.hoveredAction().tintBg,
                        this.hoveredAction().tintFg
                      )); }
  __ng_53() { return (this.hoveredAction().Icon); }
  __ngdic_54() { return "h-3.5 w-3.5"; }
  __ng_55() { return (this.hoveredAction().label); }
  __ng_56() { return (this.hoveredAction().receipt); }
  __ng_57() { return (this.hoveredAction().shortcut); }
  __ng_58() { return (this.selectedAction()); }
  __ngst_59() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } }); }
  __ng_60() { return (cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        this.selectedAction().tintBg,
                        this.selectedAction().tintFg
                      )); }
  __ng_61() { return (this.selectedAction().Icon); }
  __ngdic_62() { return "h-3.5 w-3.5"; }
  __ng_63() { return (this.selectedAction().label); }
  __ng_64() { return (this.selectedAction().receipt); }
  __ng_65() { return (this.selectedAction().meta); }
  __ngst_66() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } }); }
  __ng_67() { return (this.open()
                      ? 'Choose an action around the wheel or press Esc'
                      : 'Click the center node to bloom 6 quick actions'); }
  __ng_68() { return (this.open() ? 'Esc' : 'Click'); }
}
