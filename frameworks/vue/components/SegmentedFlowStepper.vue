<script setup lang="ts">
import { Fragment, computed, defineComponent, h, ref, watchEffect, type Ref } from 'vue';
const props = defineProps<{ class?: string; className?: string }>();
const className = computed(() => props.class ?? props.className ?? '');
declare namespace React { type ReactNode = any; type ReactElement = any; type CSSProperties = Record<string, any>; type FC<P = any> = (props: P) => any; type ComponentType<P = any> = any; type PointerEvent<T = any> = any; type MouseEvent<T = any> = any; type KeyboardEvent<T = any> = any; type ChangeEvent<T = any> = any; type FormEvent<T = any> = any; type FocusEvent<T = any> = any; type DragEvent<T = any> = any; type WheelEvent<T = any> = any; type TouchEvent<T = any> = any; type SyntheticEvent<T = any> = any; type RefObject<T = any> = { current: T | null }; type MutableRefObject<T = any> = { current: T }; type HTMLAttributes<T = any> = Record<string, any>; type ButtonHTMLAttributes<T = any> = Record<string, any>; type SVGProps<T = any> = Record<string, any>; }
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
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Rocket": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Server": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Rocket = defineComponent({ name: "Rocket", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Rocket", p.class, p.size, p.style); } });
const ArrowLeft = defineComponent({ name: "ArrowLeft", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowLeft", p.class, p.size, p.style); } });
const ArrowRight = defineComponent({ name: "ArrowRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowRight", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const ShieldCheck = defineComponent({ name: "ShieldCheck", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ShieldCheck", p.class, p.size, p.style); } });
const Server = defineComponent({ name: "Server", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Server", p.class, p.size, p.style); } });
const Globe = defineComponent({ name: "Globe", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Globe", p.class, p.size, p.style); } });
const Cpu = defineComponent({ name: "Cpu", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Cpu", p.class, p.size, p.style); } });
const Check = defineComponent({ name: "Check", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Check", p.class, p.size, p.style); } });
interface StepMeta {
  index: number;
  id: string;
  label: string;
  phaseTitle: string;
}
type EnvOption = 'Staging' | 'Canary 10%' | 'Production';
type RegionOption = 'us-east-1' | 'eu-west-1' | 'ap-northeast-1';
type ModelOption = 'Claude Sonnet 4.5' | 'GPT-4.1' | 'o3-mini';
interface DeployConfig {
  env: EnvOption;
  region: RegionOption;
  model: ModelOption;
  requireApproval: boolean;
  sandboxNetwork: boolean;
  autoRollback: boolean;
  spendCap: number;
}
const STEPS: StepMeta[] = [
  { index: 0, id: 'target', label: 'Target', phaseTitle: 'Configure runtime target' },
  { index: 1, id: 'guardrails', label: 'Guardrails', phaseTitle: 'Set execution guardrails' },
  { index: 2, id: 'review', label: 'Review', phaseTitle: 'Verify release manifest' },
  { index: 3, id: 'live', label: 'Live', phaseTitle: 'Deployment healthy' },
];
const INITIAL_CONFIG: DeployConfig = {
  env: 'Canary 10%',
  region: 'us-east-1',
  model: 'Claude Sonnet 4.5',
  requireApproval: true,
  sandboxNetwork: true,
  autoRollback: true,
  spendCap: 15,
};
const STEP_SPRING = perceptualSpring(0.46, 0);
const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: STEP_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -22 : 22,
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_OUT_FAST },
  }),
};
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const wrapRef: { current: any } = { current: null };
const __apActive = ref(true);
const __yieldToUser = () => { __apActive.value = false; };
const __resumeAutoPlay = () => { __apActive.value = true; };
const __setPlaying = (__n: any) => { __apActive.value = typeof __n === 'function' ? Boolean(__n(__apActive.value)) : Boolean(__n); };
const active = __apActive;
const yieldToUser = __yieldToUser;
const step = ref(0) as Ref<any>;
const setStep = (__next: any) => { step.value = typeof __next === 'function' ? __next(step.value) : __next; };
const direction = ref(1) as Ref<any>;
const setDirection = (__next: any) => { direction.value = typeof __next === 'function' ? __next(direction.value) : __next; };
const config = ref<DeployConfig>(INITIAL_CONFIG) as Ref<DeployConfig>;
const setConfig = (__next: any) => { config.value = typeof __next === 'function' ? __next(config.value) : __next; };
const goTo = (nextStep: number) => {
    if (nextStep === step.value || nextStep < 0 || nextStep >= STEPS.length) return;
    setDirection(nextStep > step.value ? 1 : -1);
    setStep(nextStep);
  };
const handleReset = () => {
    setDirection(-1);
    setStep(0);
    setConfig(INITIAL_CONFIG);
  };
const enabledGuardrails = computed(() => ([
    config.value.requireApproval && 'Human approval',
    config.value.sandboxNetwork && 'Network sandbox',
    config.value.autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[]));
const activeStep = computed(() => (STEPS[step.value]));
watchEffect((onCleanup) => {
  void ([active.value, step.value]); const __cleanup = (() => {
    if (!active.value) return;

    const delay = step.value === STEPS.length - 1 ? 3600 : 2600;
    const timer = window.setTimeout(() => {
      if (step.value === STEPS.length - 1) {
        setDirection(-1);
        setStep(0);
      } else {
        setDirection(1);
        setStep((s) => s + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vref_0(el: any) { const __r: any = (wrapRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_1() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_2() { return (step.value + 1); }
function __vf_3() { return (step.value > 0); }
function __vlist_4() {
  return (STEPS || []).map((s: any, __idx: number) => {
            const isActive = step.value === s.index;
            const isCompleted = step.value > s.index;
            const isReachable = s.index <= step.value || (step.value === 2 && s.index === 3);

            return { __br: 0, s, isActive, isCompleted, isReachable, __idx };
          });
}
function __vf_5(__r_5: any, __idx_5: any) { return (!__r_5.isReachable && __r_5.s.index > step.value + 1); }
function __vh_6($event: any, __r_5: any, __idx_5: any) { return (() => {
                  if (__r_5.s.index <= step.value) goTo(__r_5.s.index);
                })($event); }
function __vf_7(__r_5: any, __idx_5: any) { return (cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_5.s.index <= step.value ? 'cursor-pointer' : 'cursor-default',
                  __r_5.isActive
                    ? 'text-[var(--fg)]'
                    : __r_5.isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )); }
function __vf_8(__r_5: any, __idx_5: any) { return (15); }
function __vf_9(__r_5: any, __idx_5: any) { return (cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      __r_5.isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )); }
function __vf_10(__r_5: any, __idx_5: any) { return (__r_5.s.index + 1); }
function __vf_11() { return (step.value === 0); }
function __vf_12() { return ((['Staging', 'Canary 10%', 'Production'] as EnvOption[])); }
function __vh_13($event: any, env: any, __idx_12: any) { return (() => setConfig((c) => ({ ...c, env })))($event); }
function __vf_14(env: any, __idx_12: any) { return (cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config.value.env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )); }
function __vf_15() { return ((['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[])); }
function __vh_16($event: any, region: any, __idx_15: any) { return (() => setConfig((c) => ({ ...c, region })))($event); }
function __vf_17(region: any, __idx_15: any) { return (cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config.value.region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )); }
function __vf_18() { return ((['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[])); }
function __vh_19($event: any, model: any, __idx_18: any) { return (() => setConfig((c) => ({ ...c, model })))($event); }
function __vf_20(model: any, __idx_18: any) { return (cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config.value.model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )); }
function __vf_21() { return (step.value === 1); }
function __vf_22() { return ((v) => setConfig((c) => ({ ...c, requireApproval: v }))); }
function __vf_23() { return ((v) => setConfig((c) => ({ ...c, sandboxNetwork: v }))); }
function __vf_24() { return ((v) => setConfig((c) => ({ ...c, autoRollback: v }))); }
function __vf_25() { return ([5, 15, 50]); }
function __vh_26($event: any, cap: any, __idx_25: any) { return (() => setConfig((c) => ({ ...c, spendCap: cap })))($event); }
function __vf_27(cap: any, __idx_25: any) { return (cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.value.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )); }
function __vf_28() { return (step.value === 2); }
function __vf_29() { return (enabledGuardrails.value.length > 0); }
function __vf_30() { return (step.value === 3); }
function __vf_31() { return (30); }
function __vf_32() { return (' '); }
function __vf_33() { return (' '); }
function __vf_34() { return (4); }
function __vf_35() { return (38); }
function __vf_36() { return (step.value < 3); }
function __vf_37() { return (step.value === 0); }
function __vh_38($event: any) { return (() => goTo(step.value - 1))($event); }
function __vh_39($event: any) { return (() => goTo(step.value + 1))($event); }
function __vf_40() { return (step.value === 2); }
</script>

<template>
<div :ref="__vref_0" data-self-autoplay="true" @pointerdown="yieldToUser($event)" :class="__vf_1()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-2"><Rocket class="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]"></Rocket><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Deploy Flow
            </span><span class="text-[var(--fg-subtle)]">·</span><BlurSwapLabel :text="activeStep.phaseTitle" class="text-[11.5px] text-[var(--fg-muted)]"></BlurSwapLabel></div><div class="flex items-center gap-2"><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Step {{ __vf_2() }}/ {{ STEPS.length }}</span><template v-if="__vf_3()"><Button size="xs" variant="ghost" @click="handleReset($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template></div></div><div class="mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]"><template v-for="(__r_5, __idx_5) in __vlist_4()" :key="__idx_5"><button type="button" :disabled="__vf_5(__r_5, __idx_5)" @click="__vh_6($event, __r_5, __idx_5)" :class="__vf_7(__r_5, __idx_5)"><template v-if="__r_5.isActive"><span class="absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><template v-if="__r_5.isCompleted"><DrawCheckCircle checked :size="__vf_8(__r_5, __idx_5)"></DrawCheckCircle></template><template v-else><span :class="__vf_9(__r_5, __idx_5)">{{ __vf_10(__r_5, __idx_5) }}</span></template><span class="hidden truncate sm:inline">{{ __r_5.s.label }}</span></button></template></div><div class="relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]"><template v-if="__vf_11()"><div :custom="direction" :variants="SLIDE_VARIANTS" animate="center" class="space-y-3.5"><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Server class="h-3 w-3 text-[var(--fg-subtle)]"></Server>Deployment Environment
                  </label><div class="grid grid-cols-3 gap-1.5"><template v-for="(env, __idx_12) in __vf_12()" :key="__idx_12"><button type="button" @click="__vh_13($event, env, __idx_12)" :class="__vf_14(env, __idx_12)">{{ env }}</button></template></div></div><div class="grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2"><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Globe class="h-3 w-3 text-[var(--fg-subtle)]"></Globe>Region
                    </label><div class="flex flex-wrap gap-1.5"><template v-for="(region, __idx_15) in __vf_15()" :key="__idx_15"><button type="button" @click="__vh_16($event, region, __idx_15)" :class="__vf_17(region, __idx_15)">{{ region }}</button></template></div></div><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Cpu class="h-3 w-3 text-[var(--fg-subtle)]"></Cpu>Agent Model
                    </label><div class="flex flex-wrap gap-1.5"><template v-for="(model, __idx_18) in __vf_18()" :key="__idx_18"><button type="button" @click="__vh_19($event, model, __idx_18)" :class="__vf_20(model, __idx_18)">{{ model }}</button></template></div></div></div></div></template><template v-if="__vf_21()"><div :custom="direction" :variants="SLIDE_VARIANTS" animate="center" class="divide-y divide-[var(--hairline)]"><div class="flex items-center justify-between gap-3 pb-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Require human approval for writes
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Pause before PR merges or schema changes
                    </p></div><SpringSwitch :checked="config.requireApproval" :onCheckedChange="__vf_22()" aria-label="Require human approval for writes"></SpringSwitch></div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Sandbox outbound egress
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Allowlisted API hosts &amp;amp; read-only replicas
                    </p></div><SpringSwitch :checked="config.sandboxNetwork" :onCheckedChange="__vf_23()" aria-label="Sandbox outbound egress"></SpringSwitch></div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Auto-rollback on error spike
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Revert deployment if failure rate exceeds 1%
                    </p></div><SpringSwitch :checked="config.autoRollback" :onCheckedChange="__vf_24()" aria-label="Auto-rollback on error spike"></SpringSwitch></div><div class="flex items-center justify-between pt-2.5"><div class="flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]"><span>Hourly spend cap</span><AnimatedCost :value="config.spendCap" class="font-medium text-[var(--fg)]"></AnimatedCost></div><div class="flex items-center gap-1"><template v-for="(cap, __idx_25) in __vf_25()" :key="__idx_25"><button type="button" @click="__vh_26($event, cap, __idx_25)" :class="__vf_27(cap, __idx_25)">${{ cap }}</button></template></div></div></div></template><template v-if="__vf_28()"><div :custom="direction" :variants="SLIDE_VARIANTS" animate="center" class="space-y-3"><div class="flex items-center justify-between border-b border-[var(--hairline)] pb-2"><span class="text-[12px] font-medium text-[var(--fg)]">Deployment Manifest
                  </span><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">rev · 4a9c2e
                  </span></div><dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]"><div><dt class="text-[var(--fg-subtle)]">Environment</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{{ config.env }}</dd></div><div><dt class="text-[var(--fg-subtle)]">Region</dt><dd class="font-mono-code mt-0.5 font-medium text-[var(--fg)]">{{ config.region }}</dd></div><div><dt class="text-[var(--fg-subtle)]">Model</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{{ config.model }}</dd></div><div><dt class="text-[var(--fg-subtle)]">Budget Cap</dt><dd class="mt-0.5 font-medium text-[var(--fg)]"><AnimatedCost :value="config.spendCap"></AnimatedCost>/ hr
                    </dd></div></dl><div class="flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5"><ShieldCheck class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"></ShieldCheck><template v-if="__vf_29()"><template v-for="(g, __idx_30) in enabledGuardrails" :key="__idx_30"><span class="rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{{ g }}</span></template></template><template v-else><span class="text-[11px] text-amber-600 dark:text-amber-400">No guardrails enabled
                    </span></template></div></div></template><template v-if="__vf_30()"><div :custom="direction" :variants="SLIDE_VARIANTS" animate="center" class="flex min-h-[180px] flex-col items-center justify-center text-center"><DrawCheckCircle checked :size="__vf_31()"></DrawCheckCircle><h4 class="mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent live in {{ config.env }}</h4><p class="mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]">Serving <span class="text-[var(--fg-muted)]">{{ config.model }}</span>in{{ __vf_32() }}<span class="font-mono-code text-[var(--fg-muted)]">{{ config.region }}</span>{{ __vf_33() }}with {{ enabledGuardrails.length }}active guardrails.
                </p><div class="mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]"><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Workers</span><AnimatedCount :value="__vf_34()" class="font-medium text-[var(--fg)]"></AnimatedCount></div><span class="h-5 w-px bg-[var(--hairline)]"></span><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Latency</span><AnimatedCount :value="__vf_35()" suffix="ms" class="font-medium text-[var(--fg)]"></AnimatedCount></div><span class="h-5 w-px bg-[var(--hairline)]"></span><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Spend Cap</span><AnimatedCost :value="config.spendCap" class="font-medium text-[var(--fg)]"></AnimatedCost></div></div></div></template></div><div class="mt-3.5 flex items-center justify-between"><template v-if="__vf_36()"><Button size="sm" variant="ghost" :disabled="__vf_37()" @click="__vh_38($event)"><ArrowLeft class="h-3.5 w-3.5"></ArrowLeft>Back
              </Button><Button size="sm" variant="primary" @click="__vh_39($event)"><template v-if="__vf_40()"><Check class="h-3.5 w-3.5"></Check>Deploy Agent
                  </template><template v-else>Next
                    <ArrowRight class="h-3.5 w-3.5"></ArrowRight></template></Button></template><template v-else><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">dep_9f4a2c · healthy
              </span><Button size="sm" variant="secondary" @click="handleReset($event)"><RotateCcw class="h-3 w-3"></RotateCcw>New Deployment
              </Button></template></div></div>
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

.space-y-3 > * + * { margin-top:12px }
.flex { display:flex }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.border-b { border-bottom:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.pb-2 { padding-bottom:8px }
.text-\[12px\] { font-size:12px }
.font-medium { font-weight:500 }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.grid { display:grid }
.grid-cols-2 { grid-template-columns:repeat(2, minmax(0, 1fr)) }
.gap-x-4 { column-gap:16px }
.gap-y-2\.5 { row-gap:10px }
.text-\[11\.5px\] { font-size:11.5px }
.mt-0\.5 { margin-top:2px }
.flex-wrap { flex-wrap:wrap }
.gap-1\.5 { gap:6px }
.border-t { border-top:1px solid var(--hairline) }
.pt-2\.5 { padding-top:10px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-emerald-600 { color:#059669 }
.rounded-\[5px\] { border-radius:5px }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.px-2 { padding-left:8px;padding-right:8px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.text-amber-600 { color:#d97706 }
.min-h-\[180px\] { min-height:180px }
.flex-col { flex-direction:column }
.justify-center { justify-content:center }
.text-center { text-align:center }
.mt-2\.5 { margin-top:10px }
.text-\[13\.5px\] { font-size:13.5px }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.mt-1 { margin-top:4px }
.max-w-\[320px\] { max-width:320px }
.mt-4 { margin-top:16px }
.gap-4 { gap:16px }
.pt-3 { padding-top:12px }
.text-left { text-align:left }
.block { display:block }
.text-\[10\.5px\] { font-size:10.5px }
.h-5 { height:20px }
.w-px { width:1px }
.bg-\[var\(--hairline\)\] { background-color:var(--hairline) }
.mt-3\.5 { margin-top:14px }
.h-3 { height:12px }
.w-3 { width:12px }
</style>
