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
  "AudioLines": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Hand": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Mic": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MicOff": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const AudioLines = "AudioLines";
const Hand = "Hand";
const Mic = "Mic";
const MicOff = "MicOff";
const RotateCcw = "RotateCcw";
type VoiceMode = 'idle' | 'listening' | 'thinking' | 'speaking';
interface ModeConfig {
  id: VoiceMode;
  label: string;
  dotClass: string;
  barFillClass: string;
  caption: string;
  statusHint: string;
  baseDb: number;
}
const MODES: ModeConfig[] = [
  {
    id: 'idle',
    label: 'Idle',
    dotClass: 'bg-zinc-400 dark:bg-zinc-500',
    barFillClass: 'fill-zinc-400/70 dark:fill-zinc-500/70',
    caption: 'Voice channel ready. Select Listening or speak naturally to begin a turn.',
    statusHint: 'Standby · 24kHz PCM',
    baseDb: -60,
  },
  {
    id: 'listening',
    label: 'Listening',
    dotClass: 'bg-emerald-500',
    barFillClass: 'fill-emerald-500/85 dark:fill-emerald-400/85',
    caption:
      'Check the P95 latency regression on the billing worker and draft a rollback plan for edge-v4.',
    statusHint: 'Capturing audio · VAD active',
    baseDb: -18,
  },
  {
    id: 'thinking',
    label: 'Thinking',
    dotClass: 'bg-violet-500',
    barFillClass: 'fill-violet-500/80 dark:fill-violet-400/80',
    caption:
      'Correlating worker traces across us-east-1 and comparing deploy #842 against baseline...',
    statusHint: 'Reasoning · 2 tools invoked',
    baseDb: -42,
  },
  {
    id: 'speaking',
    label: 'Speaking',
    dotClass: 'bg-sky-500',
    barFillClass: 'fill-sky-500/90 dark:fill-sky-400/90',
    caption:
      'P95 latency rose from 142ms to 418ms after deploy #842. Rollback to edge-billing-v3 is staged whenever you confirm.',
    statusHint: 'Synthesizing · 48ms RTT',
    baseDb: -14,
  },
];
const BAR_COUNT = 32;
const SVG_WIDTH = 320;
const SVG_HEIGHT = 44;
const BAR_WIDTH = 4.5;
const BAR_GAP = (SVG_WIDTH - BAR_COUNT * BAR_WIDTH) / Math.max(1, BAR_COUNT - 1);

@Component({
  selector: 'ag-voice-waveform-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.tabIndex]=\"__ng_0()\" [attr.class]=\"__ng_1()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2.5\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"AudioLines\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Voice Session Bar\n          </span><span class=\"inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]\"><span [attr.class]=\"__ng_3()\"></span><span [attr.class]=\"__ngbsw_4()\"><span [attr.class]=\"__ngbsi_5()\">{{ __ngbsc_6() }}</span>@if (__ngbsp_7() !== null) { <span aria-hidden=\"true\" class=\"ui-blur-roll-out pointer-events-none absolute inset-0 inline-flex items-center whitespace-nowrap text-[var(--fg-muted)]\">{{ __ngbsp_7() }}</span> }</span></span></div><div role=\"tablist\" aria-label=\"Voice agent mode\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-0.5 shadow-[var(--shadow-hairline)]\">@for (__r_9 of __nglist_8(); track $index; let __i_9 = $index) { <button type=\"button\" role=\"tab\" [attr.aria-selected]=\"__ng_9(__r_9, __i_9)\" (click)=\"__ngev_10($event, __r_9, __i_9)\" [attr.class]=\"__ng_11(__r_9, __i_9)\">@if (__ng_12(__r_9, __i_9)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">{{ __ng_13(__r_9, __i_9) }}</span></button> }</div></div><div class=\"flex flex-col rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]\"><div class=\"flex flex-wrap items-center justify-between gap-3 px-3.5 py-3\"><div class=\"relative flex min-w-0 flex-1 items-center\"><svg [attr.viewBox]=\"__ng_14()\" class=\"h-[44px] w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_15()\">@for (_ of (__ng_16() || []); track $index; let i = $index) { <rect [attr.x]=\"__ng_17(_, i)\" [attr.y]=\"__ng_18(_, i)\" [attr.width]=\"__ng_19(_, i)\" [attr.height]=\"__ng_20(_, i)\" [attr.rx]=\"__ng_21(_, i)\" [attr.class]=\"__ng_22(_, i)\" /> }</svg></div><div class=\"flex shrink-0 items-center gap-1.5\"><span><button type=\"button\" [attr.class]=\"__ngb_23()\" (click)=\"__ngev_24($event)\">@if (__ng_25()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_26())\" [innerHTML]=\"__lucideSvg(\"MicOff\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_27())\" [innerHTML]=\"__lucideSvg(\"Mic\")\"></span> }{{ __ng_28() }}</button></span><span><button type=\"button\" [attr.class]=\"__ngb_29()\" [disabled]=\"__ng_30()\" (click)=\"__ngev_31($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32())\" [innerHTML]=\"__lucideSvg(\"Hand\")\"></span>{{ __ng_33() }}</button></span></div></div><div class=\"flex items-start justify-between gap-3 border-t border-[var(--hairline)] px-3.5 py-2.5\"><div class=\"min-h-[38px] min-w-0 flex-1\"><p [attr.class]=\"__ng_34()\" [attr.style]=\"__ngst_35()\">@if (__ng_36()) { <span class=\"mr-1.5 inline-flex items-center rounded-[5px] bg-amber-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-amber-700 dark:text-amber-300\">Interrupted\n                  </span> }{{ __ng_37() }}@if (__ng_38()) { <span aria-hidden=\"true\" class=\"ml-1 inline-block h-[11px] w-[1.5px] translate-y-[1px] rounded-full bg-[var(--fg-subtle)] opacity-75\"></span> }</p></div><span><button type=\"button\" [attr.class]=\"__ngb_39()\" (click)=\"__ngev_40($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_41())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span></button></span></div></div><div class=\"mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--fg-subtle)]\"><span class=\"flex items-center gap-2\">@if (__ng_42()) { <span>Input silenced</span> } @else { <span>{{ __ng_43() }}</span> }</span><div class=\"flex items-center gap-2.5\"><span class=\"font-mono-num\">Level <span [attr.class]=\"__ngnumc_45()\">{{ __ngnum_44() }}</span></span><span class=\"hidden items-center gap-1 sm:inline-flex\"><span>M</span><span>mute</span></span></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-zinc-400 { background-color:#a1a1aa }\n.bg-emerald-500 { background-color:#10b981 }\n.bg-violet-500 { background-color:#8b5cf6 }\n.bg-sky-500 { background-color:#0ea5e9 }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.outline-none { outline:none }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2\\.5 { gap:10px }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.inline-flex { display:inline-flex }\n.gap-1\\.5 { gap:6px }\n.rounded-\\[5px\\] { border-radius:5px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.px-2 { padding-left:8px;padding-right:8px }\n.py-0\\.5 { padding-top:2px;padding-bottom:2px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.h-1\\.5 { height:6px }\n.w-1\\.5 { width:6px }\n.rounded-full { border-radius:9999px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-200 { transition-duration:200ms }\n.gap-0\\.5 { gap:2px }\n.rounded-\\[8px\\] { border-radius:8px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.p-0\\.5 { padding:2px }\n.relative { position:relative }\n.cursor-pointer { cursor:pointer }\n.rounded-\\[6px\\] { border-radius:6px }\n.px-2\\.5 { padding-left:10px;padding-right:10px }\n.py-1 { padding-top:4px;padding-bottom:4px }\n.text-\\[11px\\] { font-size:11px }\n.duration-150 { transition-duration:150ms }\n.select-none { user-select:none }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.hover\\:text-\\[var\\(--fg-muted\\)\\]:hover { color:var(--fg-muted) }\n.absolute { position:absolute }\n.inset-0 { inset:0 }\n.bg-\\[var\\(--surface\\)\\] { background-color:var(--surface) }\n.z-10 { z-index:10 }\n.rounded-\\[10px\\] { border-radius:10px }\n.gap-3 { gap:12px }\n.px-3\\.5 { padding-left:14px;padding-right:14px }\n.py-3 { padding-top:12px;padding-bottom:12px }\n.min-w-0 { min-width:0 }\n.flex-1 { flex:1 1 0% }\n\n@keyframes uiBlurRollIn {\n  from { opacity: 0; filter: blur(2px); transform: translateY(55%); }\n  to { opacity: 1; filter: blur(0); transform: translateY(0); }\n}\n@keyframes uiBlurRollOut {\n  from { opacity: 1; filter: blur(0); transform: translateY(0); }\n  to { opacity: 0; filter: blur(2px); transform: translateY(-55%); }\n}\n.ui-blur-roll-in { animation: uiBlurRollIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n.ui-blur-roll-out { animation: uiBlurRollOut 190ms cubic-bezier(0.22, 1, 0.36, 1) both; }\n@keyframes uiShimmerText {\n  0% { background-position: 120% 0; }\n  100% { background-position: -120% 0; }\n}\n.ui-shimmer-text {\n  background: linear-gradient(110deg, rgba(15,23,42,0.46) 32%, rgba(15,23,42,0.92) 50%, rgba(15,23,42,0.46) 68%);\n  background-size: 240% 100%;\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n  animation: uiShimmerText 2.1s linear infinite;\n}\n@media (prefers-reduced-motion: reduce) {\n  .ui-blur-roll-in, .ui-blur-roll-out, .ui-shimmer-text { animation: none !important; }\n  .ui-shimmer-text { color: var(--fg-muted); background: none; -webkit-background-clip: border-box; background-clip: border-box; }\n}\n"],
})
export class VoiceWaveformBarComponent implements OnChanges {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  private readonly __inVer = signal(0);
  private readonly __rollStore = new Map<string, { sig: any; cur: number; target: number; raf: number }>();
  private readonly __swapStore = new Map<string, { sig: any; cur: string; timer: any }>();
  readonly cn = __cn;
  readonly __copiedKey = signal<string | null>(null);
  ngOnChanges(): void { this.__inVer.update((n) => n + 1); }
  readonly containerRef: { current: any } = { current: null };
  readonly rectRefs: { current: any } = { current: [] };
  readonly smoothedRef: { current: any } = { current: Array.from({ length: BAR_COUNT }, () => 4) };
  readonly velocityRef: { current: any } = { current: Array.from({ length: BAR_COUNT }, () => 0) };
  readonly modeRef: { current: any } = { current: this.mode() };
  readonly mutedRef: { current: any } = { current: this.muted() };
  readonly __apActive = signal(true);
  readonly __yieldToUser = () => this.__apActive.set(false);
  readonly __resumeAutoPlay = () => this.__apActive.set(true);
  readonly __setPlaying = (__n: any) => { if (typeof __n === 'function') this.__apActive.update((p) => Boolean(__n(p))); else this.__apActive.set(Boolean(__n)); };
  readonly viewportActive = this.__apActive;
  readonly inView = this.__apActive;
  readonly mode = signal<VoiceMode>('speaking');
  readonly setMode = (__next: any) => { if (typeof __next === 'function') this.mode.update(__next); else this.mode.set(__next); };
  readonly muted = signal(false);
  readonly setMuted = (__next: any) => { if (typeof __next === 'function') this.muted.update(__next); else this.muted.set(__next); };
  readonly interruptedNote = signal(false);
  readonly setInterruptedNote = (__next: any) => { if (typeof __next === 'function') this.interruptedNote.update(__next); else this.interruptedNote.set(__next); };
  readonly visibleWords = signal(0);
  readonly setVisibleWords = (__next: any) => { if (typeof __next === 'function') this.visibleWords.update(__next); else this.visibleWords.set(__next); };
  readonly streamNonce = signal(0);
  readonly setStreamNonce = (__next: any) => { if (typeof __next === 'function') this.streamNonce.update(__next); else this.streamNonce.set(__next); };
  readonly audioDb = signal(-14);
  readonly setAudioDb = (__next: any) => { if (typeof __next === 'function') this.audioDb.update(__next); else this.audioDb.set(__next); };
  readonly activeConfig = computed(() => (void this.__inVer(), (MODES.find((m) => m.id === this.mode()) ?? MODES[0])));
  readonly captionWords = computed(() => (void this.__inVer(), (this.activeConfig().caption.split(' '))));
  readonly smoothDb = computed(() => (void this.__inVer(), (Math.round(useOlaValue(this.audioDb(), 280, 0.2)))));
  readonly handleSelectMode = (next: VoiceMode) => {
    this.setInterruptedNote(false);
    this.setMode(next);
  };
  readonly handleInterrupt = () => {
    if (this.mode() === 'speaking' || this.mode() === 'thinking') {
      this.setMuted(false);
      this.setInterruptedNote(true);
      this.setMode('listening');
    } else if (this.mode() === 'listening') {
      this.setInterruptedNote(false);
      this.setMode('idle');
    }
  };
  readonly handleReplayCaption = () => {
    this.setInterruptedNote(false);
    this.setStreamNonce((n) => n + 1);
    if (this.mode() === 'idle') {
      this.setMode('speaking');
    }
  };
  readonly canInterrupt = computed(() => (void this.__inVer(), (this.mode() === 'speaking' || this.mode() === 'thinking')));
  readonly displayedCaption = computed(() => (void this.__inVer(), (this.captionWords().slice(0, this.visibleWords()).join(' '))));
  readonly isStreaming = computed(() => (void this.__inVer(), (this.visibleWords() < this.captionWords().length && this.mode() !== 'idle')));
  readonly isShimmeringStatus = computed(() => (void this.__inVer(), (this.mode() === 'thinking' || this.mode() === 'speaking' || (this.mode() === 'listening' && !this.muted()))));
  readonly modeLabel = computed(() => (void this.__inVer(), (this.muted() && this.mode() === 'listening' ? 'Muted' : this.activeConfig().label)));
  constructor() {
    this.__destroyRef.onDestroy(() => {
      this.__rollStore.forEach((e) => { if (e.raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(e.raf); });
      this.__swapStore.forEach((e) => { if (e.timer) clearTimeout(e.timer); });
    });
    effect(() => { void this.__inVer(); this.modeRef.current = this.mode(); }, { allowSignalWrites: true });
    effect(() => { void this.__inVer(); this.mutedRef.current = this.muted(); }, { allowSignalWrites: true });
    effect((onCleanup) => {
      void this.__inVer();
      void ([this.mode(), this.captionWords().length, this.streamNonce(), this.inView()]); const __cleanup = (() => {
    if (this.mode() === 'idle' || prefersReducedMotion()) {
      this.setVisibleWords(this.captionWords().length);
      return;
    }
    if (!this.inView()) return;

    this.setVisibleWords((prev) => (prev > 0 && prev < this.captionWords().length ? prev : this.mode() === 'thinking' ? 3 : 1));
    const intervalMs = this.mode() === 'thinking' ? 240 : this.mode() === 'listening' ? 165 : 135;

    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      this.setVisibleWords((prev) => {
        if (prev >= this.captionWords().length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    }, { allowSignalWrites: true });
    effect((onCleanup) => {
      void this.__inVer();
      void ([this.mode(), this.muted(), this.activeConfig().baseDb, this.viewportActive()]); const __cleanup = (() => {
    if (this.mode() === 'idle' || (this.mode() === 'listening' && this.muted())) {
      this.setAudioDb(-60);
      return;
    }
    if (!this.viewportActive()) return;
    const base = this.activeConfig().baseDb;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const jitter = this.mode() === 'thinking' ? 3 : 6;
      const next = Math.round(base + (Math.random() - 0.5) * jitter);
      this.setAudioDb(Math.max(-60, Math.min(-4, next)));
    }, 520);
    return () => window.clearInterval(timer);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    }, { allowSignalWrites: true });
    effect((onCleanup) => {
      void this.__inVer();
      void ([this.inView(), this.mode(), this.muted()]); const __cleanup = (() => {
    if (!this.inView()) return;
    const prefersReduced = prefersReducedMotion();

    let rafId = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - prevTime) / 1000));
      prevTime = now;
      const t = (now - startTime) / 1000;
      const curMode = this.modeRef.current;
      const isMuted = this.mutedRef.current;
      const smoothed = this.smoothedRef.current;
      const velocities = this.velocityRef.current;

      // Critically damped spring-damper parameters (omega, zeta = 1 -> zero bounce)
      const omega = curMode === 'idle' ? 7.5 : 15;

      for (let i = 0; i < BAR_COUNT; i++) {
        const norm = i / Math.max(1, BAR_COUNT - 1);
        const centered = Math.abs(norm - 0.5) * 2;
        const bell = Math.cos((centered * Math.PI) / 2);
        const envelope = 0.22 + 0.78 * Math.pow(bell, 1.35);

        let target = 3.5;

        if (prefersReduced) {
          if (curMode === 'idle' || (curMode === 'listening' && isMuted)) {
            target = 3.5;
          } else if (curMode === 'thinking') {
            target = 6 + 10 * envelope * (0.65 + 0.35 * Math.sin(i * 0.6));
          } else {
            target = 5 + 24 * envelope * (0.55 + 0.45 * Math.sin(i * 0.85 + 0.7));
          }
        } else if (curMode === 'idle') {
          const drift = Math.sin(t * 1.15 + i * 0.24) * 0.5 + 0.5;
          target = 3 + drift * 3.0 * (0.5 + 0.5 * bell);
        } else if (curMode === 'listening') {
          if (isMuted) {
            target = 3;
          } else {
            const cadence = 0.58 + 0.42 * Math.sin(t * 2.4 + Math.sin(t * 0.9));
            const h1 = Math.sin(t * 4.8 + i * 0.42);
            const h2 = Math.sin(t * 7.3 - i * 0.29) * 0.55;
            const h3 = Math.cos(t * 3.1 + i * 0.65) * 0.35;
            const wave = Math.abs(h1 + h2 + h3) / 1.9;
            target = 4 + wave * cadence * 32 * envelope;
          }
        } else if (curMode === 'thinking') {
          const travel = Math.sin(t * 2.9 - i * 0.36) * 0.5 + 0.5;
          const secondary = Math.sin(t * 1.7 + i * 0.18) * 0.5 + 0.5;
          target = 4.5 + (travel * 0.72 + secondary * 0.28) * 16.5 * envelope;
        } else {
          const syllable = 0.42 + 0.58 * Math.pow(Math.sin(t * 3.6) * 0.5 + 0.5, 0.7);
          const f1 = Math.sin(t * 5.6 + i * 0.38);
          const f2 = Math.sin(t * 9.1 - i * 0.52) * 0.5;
          const f3 = Math.sin(t * 2.7 + i * 0.21) * 0.4;
          const energy = Math.abs(f1 + f2 + f3) / 1.9;
          target = 4 + energy * syllable * 35 * envelope;
        }

        // Critically damped closed-form integration (C¹ velocity continuous, zero overshoot)
        const exp = Math.exp(-omega * dt);
        const diff = smoothed[i] - target;
        const nextVel = (velocities[i] + omega * diff) * exp;
        smoothed[i] = target + (diff + (velocities[i] + omega * diff) * dt) * exp;
        velocities[i] = nextVel;

        const h = Math.max(3, Math.min(SVG_HEIGHT - 4, smoothed[i]));
        const y = (SVG_HEIGHT - h) / 2;
        const rect = this.rectRefs.current[i];
        if (rect) {
          rect.setAttribute('height', h.toFixed(2));
          rect.setAttribute('y', y.toFixed(2));
          const opacity =
            curMode === 'idle' || (curMode === 'listening' && isMuted)
              ? 0.45
              : 0.45 + 0.55 * Math.min(1, h / 26);
          rect.setAttribute('opacity', opacity.toFixed(2));
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    }, { allowSignalWrites: true });
    effect((onCleanup) => {
      void this.__inVer();
      void ([]); const __cleanup = (() => {
    const node = this.containerRef.current;
    if (!node) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        this.setMuted((m) => !m);
      }
    };
    node.addEventListener('keydown', onKeyDown);
    return () => node.removeEventListener('keydown', onKeyDown);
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
  __ng_0() { return (-1); }
  __ng_1() { return (cn('surface-frame flex flex-col p-5 outline-none', this.className)); }
  __ngic_2() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_3() { return (cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                this.activeConfig().dotClass
              )); }
  __ngbsw_4() { const st = this.__ngBlurState("4", this.modeLabel()); return __cn('relative inline-flex items-center align-middle', st.swapping && 'overflow-hidden', ""); }
  __ngbsi_5() { const st = this.__ngBlurState("4", this.modeLabel()); return __cn('inline-block whitespace-nowrap', st.swapping && 'ui-blur-roll-in', (this.mode() === 'thinking') && 'ui-shimmer-text'); }
  __ngbsc_6() { return this.__ngBlurState("4", this.modeLabel()).cur; }
  __ngbsp_7() { return this.__ngBlurState("4", this.modeLabel()).prev; }
  __nglist_8() {
    return (MODES || []).map((item: any, __idx: number) => {
              const active = this.mode() === item.id;
              return { __br: 0, item, active, __idx };
            });
  }
  __ng_9(__r_9: any, __i_9: any) { return (__r_9.active); }
  __ngev_10($event: any, __r_9: any, __i_9: any) { return (() => this.handleSelectMode(__r_9.item.id))($event); }
  __ng_11(__r_9: any, __i_9: any) { return (cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 select-none',
                    __r_9.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_12(__r_9: any, __i_9: any) { return (__r_9.active); }
  __ng_13(__r_9: any, __i_9: any) { return (__r_9.item.label); }
  __ng_14() { return (`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`); }
  __ng_15() { return (`Voice waveform in ${this.activeConfig().label} mode`); }
  __ng_16() { return (Array.from({ length: BAR_COUNT })); }
  __ng_17(_: any, i: any) { return (i * (BAR_WIDTH + BAR_GAP)); }
  __ng_18(_: any, i: any) { return ((SVG_HEIGHT - 4) / 2); }
  __ng_19(_: any, i: any) { return (BAR_WIDTH); }
  __ng_20(_: any, i: any) { return (4); }
  __ng_21(_: any, i: any) { return (BAR_WIDTH / 2); }
  __ng_22(_: any, i: any) { return (cn('transition-[fill] duration-200', this.activeConfig().barFillClass)); }
  __ngb_23() { return this.__btnCls(this.muted() ? 'danger' : 'secondary', "sm", "min-w-[76px]"); }
  __ngev_24($event: any) { return (() => this.setMuted((m) => !m))($event); }
  __ng_25() { return (this.muted()); }
  __ngic_26() { return "h-3.5 w-3.5"; }
  __ngic_27() { return "h-3.5 w-3.5"; }
  __ng_28() { return (this.muted() ? 'Muted' : 'Mute'); }
  __ngb_29() { return this.__btnCls(this.canInterrupt() ? 'amber' : 'ghost', "sm", ""); }
  __ng_30() { return (this.mode() === 'idle'); }
  __ngev_31($event: any) { return (this.handleInterrupt)($event); }
  __ngic_32() { return "h-3.5 w-3.5"; }
  __ng_33() { return (this.mode() === 'listening' ? 'End turn' : 'Interrupt'); }
  __ng_34() { return (cn(
                  'text-[12.5px] leading-[1.45] tracking-[-0.005em]',
                  this.mode() === 'idle' ? 'text-[var(--fg-subtle)]' : 'text-[var(--fg)]'
                )); }
  __ngst_35() { return __agStyle(null, { opacity: 1, y: 0 }); }
  __ng_36() { return (this.interruptedNote()); }
  __ng_37() { return (this.muted() && this.mode() === 'listening'
                  ? 'Microphone muted — unmute to continue capturing speech.'
                  : this.displayedCaption()); }
  __ng_38() { return (this.isStreaming() && !(this.muted() && this.mode() === 'listening')); }
  __ngb_39() { return this.__btnCls("ghost", "icon", "shrink-0 text-[var(--fg-subtle)]"); }
  __ngev_40($event: any) { return (this.handleReplayCaption)($event); }
  __ngic_41() { return "h-3 w-3"; }
  __ng_42() { return (this.muted() && this.mode() === 'listening'); }
  __ng_43() { return (this.activeConfig().statusHint); }
  __ngnum_44() { return this.__ngRollCount("44", this.smoothDb(), "", " dB"); }
  __ngnumc_45() { return __cn('font-mono-num tabular-nums', "text-[var(--fg-muted)]"); }
}
