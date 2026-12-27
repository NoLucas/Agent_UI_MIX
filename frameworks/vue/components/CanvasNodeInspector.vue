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
  "Maximize2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MoveHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SlidersHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SunMedium": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const __subStore = ref<Record<string, any>>({});
const __subRefs: Record<string, { current: any }> = {};
function __useSubRef(k: string, init: any) { if (!__subRefs[k]) __subRefs[k] = { current: init }; return __subRefs[k]; }
function __useSubState<T>(k: string, init: T): [T, (n: any) => void] {
  const val = (k in __subStore.value ? __subStore.value[k] : init) as T;
  const set = (n: any) => { const cur = k in __subStore.value ? __subStore.value[k] : init; __subStore.value = { ...__subStore.value, [k]: typeof n === 'function' ? n(cur) : n }; };
  return [val, set];
}
const Maximize2 = defineComponent({ name: "Maximize2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Maximize2", p.class, p.size, p.style); } });
const MoveHorizontal = defineComponent({ name: "MoveHorizontal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("MoveHorizontal", p.class, p.size, p.style); } });
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const SlidersHorizontal = defineComponent({ name: "SlidersHorizontal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SlidersHorizontal", p.class, p.size, p.style); } });
const Square = defineComponent({ name: "Square", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Square", p.class, p.size, p.style); } });
const SunMedium = defineComponent({ name: "SunMedium", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SunMedium", p.class, p.size, p.style); } });
interface InspectorState {
  radius: number;
  padding: number;
  opacity: number;
  scale: number;
}
interface ScrubControlSpec {
  key: keyof InspectorState;
  label: string;
  unit: string;
  min: number;
  max: number;
  pxPerUnit: number;
  Icon: React.ComponentType<{ className?: string }>;
}
interface ScrubFieldProps {
  spec: ScrubControlSpec;
  value: number;
  defaultValue: number;
  onChange: (next: number) => void;
  onElasticChange: (elasticValue: number | null) => void;
}
const DEFAULTS: InspectorState = {
  radius: 16,
  padding: 10,
  opacity: 100,
  scale: 100,
};
const CONTROLS: ScrubControlSpec[] = [
  { key: 'radius', label: 'Radius', unit: 'px', min: 0, max: 28, pxPerUnit: 5, Icon: Square },
  {
    key: 'padding',
    label: 'Padding',
    unit: 'px',
    min: 8,
    max: 26,
    pxPerUnit: 6,
    Icon: MoveHorizontal,
  },
  {
    key: 'opacity',
    label: 'Opacity',
    unit: '%',
    min: 25,
    max: 100,
    pxPerUnit: 2.2,
    Icon: SunMedium,
  },
  { key: 'scale', label: 'Scale', unit: '%', min: 80, max: 115, pxPerUnit: 4, Icon: Maximize2 },
];
const values = ref<InspectorState>(DEFAULTS) as Ref<InspectorState>;
const setValues = (__next: any) => { values.value = typeof __next === 'function' ? __next(values.value) : __next; };
const elasticPreview = ref<Partial<InspectorState>>({}) as Ref<Partial<InspectorState>>;
const setElasticPreview = (__next: any) => { elasticPreview.value = typeof __next === 'function' ? __next(elasticPreview.value) : __next; };
const showGuides = ref(true) as Ref<any>;
const setShowGuides = (__next: any) => { showGuides.value = typeof __next === 'function' ? __next(showGuides.value) : __next; };
const smoothRadius = computed(() => (targetRadius.value));
const smoothPadding = computed(() => (targetPadding.value));
const smoothOpacity = computed(() => (targetOpacity.value));
const smoothScale = computed(() => (targetScale.value));
const hasElastic = computed(() => (Object.keys(elasticPreview.value).length > 0));
const halfLife = computed(() => (hasElastic.value ? 0.045 : 0.075));
const targetRadius = computed(() => (Math.max(0, elasticPreview.value.radius ?? values.value.radius)));
const targetPadding = computed(() => (Math.max(4, elasticPreview.value.padding ?? values.value.padding)));
const targetOpacity = computed(() => (Math.max(12, Math.min(100, elasticPreview.value.opacity ?? values.value.opacity)) / 100));
const targetScale = computed(() => ((elasticPreview.value.scale ?? values.value.scale) / 100));
const modifiedCount = computed(() => ((Object.keys(DEFAULTS) as (keyof InspectorState)[]).filter(
    (k) => values.value[k] !== DEFAULTS[k]
  ).length));
const isDirty = computed(() => (modifiedCount.value > 0));
const innerRadius = computed(() => (Math.max(4, values.value.radius - values.value.padding)));
const smoothInnerRadius = computed(() => (Math.max(4, smoothRadius.value - smoothPadding.value)));
const updateField = (key: keyof InspectorState, next: number) => {
    setValues((prev) => ({ ...prev, [key]: next }));
  };
const updateElastic = (key: keyof InspectorState, elastic: number | null) => {
    setElasticPreview((prev) => {
      if (elastic === null) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: elastic };
    });
  };
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (isDirty.value ? 'secondary' : 'ghost'); }
function __vf_2() { return (!isDirty.value); }
function __vh_3($event: any) { return (() => {
                setValues(DEFAULTS);
                setElasticPreview({});
              })($event); }
function __vf_4() { return (__agStyle({
            backgroundImage:
              'radial-gradient(circle, var(--hairline-strong) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }, null)); }
function __vf_5() { return (__agStyle({
              transform: `scale(${smoothScale.value.toFixed(4)})`,
              opacity: smoothOpacity.value,
              borderRadius: `${smoothRadius.value.toFixed(2)}px`,
              padding: `${smoothPadding.value.toFixed(2)}px`,
              boxShadow: showGuides.value
                ? '0 0 0 1px rgba(14,165,233,0.42), var(--shadow-floating)'
                : 'var(--shadow-floating)',
            }, null)); }
function __vf_6() { return ((values.value.scale / 100).toFixed(2)); }
function __vf_7() { return (['database', 'stripe']); }
function __vf_8() { return (__agStyle({ borderRadius: `${smoothInnerRadius.value.toFixed(2)}px` }, null)); }
function __vsub_9(spec: any, __idx_9: any) {
  const __p: any = { "spec": spec, "value": values.value[spec.key], "defaultValue": DEFAULTS[spec.key], "onChange": (next) => updateField(spec.key, next), "onElasticChange": (elastic) => updateElastic(spec.key, elastic) };
  const spec = __p["spec"];
  const value = __p["value"];
  const defaultValue = __p["defaultValue"];
  const onChange = __p["onChange"];
  const onElasticChange = __p["onElasticChange"];
  const originRef = __useSubRef("ScrubField:originRef:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 9), null);
  const [scrubbing, setScrubbing] = __useSubState("ScrubField:scrubbing:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 9), false);
  const [overshootPx, setOvershootPx] = __useSubState("ScrubField:overshootPx:" + String(__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? 9), 0);
  const smoothPct = (pct);
  const smoothNudge = (overshootPx);
  const { Icon } = spec;
  const clamp = (n: number) => Math.max(spec.min, Math.min(spec.max, Math.round(n)));
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    originRef.current = { x: e.clientX, startVal: value };
    setScrubbing(true);
    setOvershootPx(0);
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!originRef.current) return;
    const dx = e.clientX - originRef.current.x;
    const precision = e.shiftKey ? 0.35 : 1;
    const raw = originRef.current.startVal + (dx / spec.pxPerUnit) * precision;
    const range = spec.max - spec.min;

    // Asymptotic iOS rubber-banding when scrubbing past min/max bounds
    const elastic = rubberBandClamp(raw, spec.min, spec.max, range * 0.36, 0.55);
    const overUnits = raw < spec.min ? raw - spec.min : raw > spec.max ? raw - spec.max : 0;
    const dampedNudge = rubberBandClamp(overUnits * spec.pxPerUnit, 0, 0, 10, 0.55);

    setOvershootPx(dampedNudge);
    onElasticChange(overUnits !== 0 ? elastic : null);
    onChange(clamp(raw));
  };
  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (originRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      originRef.current = null;
      setScrubbing(false);
      setOvershootPx(0);
      onElasticChange(null);
    }
  };
  const pct = ((value - spec.min) / (spec.max - spec.min)) * 100;
  const isModified = value !== defaultValue;
  const atBoundaryTension = Math.abs(overshootPx) > 0.25;
  return { spec, value, defaultValue, onChange, onElasticChange, originRef, scrubbing, setScrubbing, overshootPx, setOvershootPx, smoothPct, smoothNudge, Icon, clamp, handlePointerDown, handlePointerMove, handlePointerUp, pct, isModified, atBoundaryTension };
}
function __vf_10(__sc_10: any) { return (cn(
        'relative flex items-center justify-between gap-2 overflow-hidden rounded-[5px] px-2.5 py-1.5 transition-[background-color,box-shadow] duration-150 select-none will-change-transform',
        __sc_10.scrubbing
          ? __sc_10.atBoundaryTension
            ? 'bg-sky-500/[0.09] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.48)]'
            : 'bg-sky-500/[0.06] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.34)]'
          : 'bg-[var(--surface)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
      )); }
function __vf_11(__sc_10: any) { return (__agStyle({
        transform:
          Math.abs(__sc_10.smoothNudge) > 0.03
            ? `translate3d(${__sc_10.smoothNudge.toFixed(2)}px, 0, 0)`
            : undefined,
      }, null)); }
function __vf_12(__sc_10: any) { return (cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left transition-colors duration-150',
          __sc_10.scrubbing ? 'bg-sky-500/75' : 'bg-zinc-400/25 dark:bg-zinc-500/30'
        )); }
function __vf_13(__sc_10: any) { return (__agStyle({ width: `${__sc_10.smoothPct}%` }, null)); }
function __vf_14(__sc_10: any) { return (0); }
function __vf_15(__sc_10: any) { return (`Scrub ${__sc_10.spec.label}`); }
function __vh_16($event: any, __sc_10: any) { return (__sc_10.handlePointerDown)($event); }
function __vh_17($event: any, __sc_10: any) { return (__sc_10.handlePointerMove)($event); }
function __vh_18($event: any, __sc_10: any) { return (__sc_10.handlePointerUp)($event); }
function __vh_19($event: any, __sc_10: any) { return (__sc_10.handlePointerUp)($event); }
function __vh_20($event: any, __sc_10: any) { return (() => __sc_10.onChange(__sc_10.defaultValue))($event); }
function __vh_21($event: any, __sc_10: any) { return ((e) => {
          const step = e.shiftKey ? 5 : 1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            __sc_10.onChange(__sc_10.clamp(__sc_10.value + step));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            __sc_10.onChange(__sc_10.clamp(__sc_10.value - step));
          }
        })($event); }
function __vf_22(__sc_10: any) { return (cn(
            'h-3 w-3 shrink-0 transition-colors duration-150',
            __sc_10.scrubbing ? 'text-sky-500' : 'text-[var(--fg-subtle)]'
          )); }
function __vf_23(__sc_10: any) { return (cn(__sc_10.scrubbing && 'text-[var(--fg)]')); }
function __vf_24(__sc_10: any) { return (`${__sc_10.spec.label} value`); }
function __vh_25($event: any, __sc_10: any) { return ((e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) __sc_10.onChange(__sc_10.clamp(parsed));
          })($event); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><SlidersHorizontal class="h-3.5 w-3.5 text-[var(--fg-muted)]"></SlidersHorizontal><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Canvas Node Inspector
          </span><template v-if="isDirty"><span class="font-mono-num rounded-[5px] bg-sky-500/[0.09] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400">{{ modifiedCount }}edited
            </span></template></div><div class="flex items-center gap-3"><label class="flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] select-none"><span>Guides</span><SpringSwitch :checked="showGuides" :onCheckedChange="setShowGuides" aria-label="Toggle measurement guides"></SpringSwitch></label><Tooltip content="Reset all properties to defaults"><Button size="xs" :variant="__vf_1()" :disabled="__vf_2()" @click="__vh_3($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
            </Button></Tooltip></div></div><div class="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr]"><div class="relative flex min-h-[212px] items-center justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-6 shadow-[var(--shadow-hairline)]" :style="__vf_4()"><div class="font-mono-code pointer-events-none absolute top-2.5 left-2.5 rounded-[5px] bg-[var(--surface-elevated)]/90 px-1.5 py-0.5 text-[10px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] backdrop-blur-xs">node · billing-agent
          </div><div class="relative w-full max-w-[236px] bg-[var(--surface-elevated)] transition-[box-shadow] duration-150 will-change-transform" :style="__vf_5()"><template v-if="showGuides"><span class="font-mono-num pointer-events-none absolute -top-5 left-0 rounded-[4px] bg-sky-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-sky-600 dark:bg-sky-400/16 dark:text-sky-300">r {{ values.radius }}px · p {{ values.padding }}px
                </span><span class="font-mono-num pointer-events-none absolute right-0 -bottom-5 rounded-[4px] bg-[var(--surface-elevated)] px-1.5 py-[1px] text-[9.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">{{ __vf_6() }}× · {{ values.opacity }}%
                </span></template><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-1.5"><ToolBadgeCluster :tools="__vf_7()" size="xs" :withTooltips="false"></ToolBadgeCluster><span class="text-[12px] font-medium tracking-[-0.01em] text-[var(--fg)]">Ledger Sync
                </span></div><StatusPill status="running"></StatusPill></div><div class="mt-2.5 bg-[var(--surface-subtle)] px-2.5 py-2 shadow-[var(--shadow-hairline)]" :style="__vf_8()"><div class="text-[11px] leading-[1.4] text-[var(--fg-muted)]">Reconciling 142 Stripe invoices against Postgres ledger
              </div><div class="font-mono-num mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]"><span>claude-sonnet-4</span><span>$0.14</span></div></div></div></div><div class="flex flex-col justify-between rounded-[8px] bg-[var(--surface-subtle)] p-3 shadow-[var(--shadow-hairline)]"><div><div class="mb-2.5 flex items-center justify-between"><span class="text-[11px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">Geometry &amp;amp; Surface
              </span><span class="text-[10.5px] text-[var(--fg-subtle)]">Drag labels ↔</span></div><div class="flex flex-col gap-2"><template v-for="(spec, __idx_9) in CONTROLS" :key="__idx_9"><template v-for="__sc_10 in [__vsub_9(spec, __idx_9)]" :key="0"><div :class="__vf_10(__sc_10)" :style="__vf_11(__sc_10)"><div aria-hidden="true" :class="__vf_12(__sc_10)" :style="__vf_13(__sc_10)"></div><div role="slider" :tabIndex="__vf_14(__sc_10)" :aria-label="__vf_15(__sc_10)" :aria-valuemin="__sc_10.spec.min" :aria-valuemax="__sc_10.spec.max" :aria-valuenow="__sc_10.value" @pointerdown="__vh_16($event, __sc_10)" @pointermove="__vh_17($event, __sc_10)" @pointerup="__vh_18($event, __sc_10)" @pointercancel="__vh_19($event, __sc_10)" @dblclick="__vh_20($event, __sc_10)" @keydown="__vh_21($event, __sc_10)" class="flex flex-1 cursor-ew-resize items-center gap-1.5 py-0.5 text-[11.5px] font-medium text-[var(--fg-muted)] outline-none focus-visible:text-[var(--fg)]"><component :is="__sc_10.Icon" :class="__vf_22(__sc_10)"></component><span :class="__vf_23(__sc_10)">{{ __sc_10.spec.label }}</span><template v-if="__sc_10.isModified"><span aria-hidden="true" class="h-1 w-1 rounded-full bg-sky-500/80"></span></template></div><div class="flex items-center gap-0.5"><input type="number" :min="__sc_10.spec.min" :max="__sc_10.spec.max" :value="__sc_10.value" :aria-label="__vf_24(__sc_10)" @input="__vh_25($event, __sc_10)" class="font-mono-num w-[38px] bg-transparent text-right text-[12px] font-medium text-[var(--fg)] outline-none [appearance:textfield] [&amp;::-webkit-inner-spin-button]:appearance-none [&amp;::-webkit-outer-spin-button]:appearance-none" /><span class="font-mono-num w-[14px] text-[10.5px] text-[var(--fg-subtle)]">{{ __sc_10.spec.unit }}</span></div></div></template></template></div></div><div class="mt-3 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[10.5px] text-[var(--fg-subtle)]"><span>Hold Shift for fine scrub</span><span class="font-mono-num">inner r={{ innerRadius }}px</span></div></div></div></div>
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

.flex { display:flex }
.flex-col { flex-direction:column }
.justify-between { justify-content:space-between }
.rounded-\[8px\] { border-radius:8px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.p-3 { padding:12px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.mb-2\.5 { margin-bottom:10px }
.items-center { align-items:center }
.text-\[11px\] { font-size:11px }
.font-medium { font-weight:500 }
.tracking-\[0\.02em\] { letter-spacing:0.02em }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.uppercase { text-transform:uppercase }
.text-\[10\.5px\] { font-size:10.5px }
.gap-2 { gap:8px }
.mt-3 { margin-top:12px }
.border-t { border-top:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.pt-2\.5 { padding-top:10px }
</style>
