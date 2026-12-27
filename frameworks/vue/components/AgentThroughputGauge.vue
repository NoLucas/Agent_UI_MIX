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
  "Gauge": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Gauge = defineComponent({ name: "Gauge", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Gauge", p.class, p.size, p.style); } });
const Pause = defineComponent({ name: "Pause", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Pause", p.class, p.size, p.style); } });
const Play = defineComponent({ name: "Play", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Play", p.class, p.size, p.style); } });
type ThroughputMode = 'steady' | 'burst';
type ZoneId = 'nominal' | 'headroom' | 'burst';
interface TelemetrySample {
  tokPerSec: number;
  streams: number;
  ttftMs: number;
  queueDepth: number;
}
interface GaugeZoneDef {
  id: ZoneId;
  label: string;
  rangeLabel: string;
  bandRangePct: string;
  start: number;
  end: number;
  capTokPerSec: number;
  color: string;
  peakColor?: string;
}
interface GaugeZoneArcProps {
  zone: GaugeZoneDef;
  smoothRatio: number;
  isActive: boolean;
  isDimmed: boolean;
  isPeakLoad: boolean;
  onHover: (id: ZoneId | null) => void;
}
const MAX_CAPACITY = 5000;
const THRESHOLD_RATIO = 0.8;
const GAUGE_ZONES: GaugeZoneDef[] = [
  {
    id: 'nominal',
    label: 'Nominal',
    rangeLabel: '0–3k',
    bandRangePct: '0–60% band',
    start: 0,
    end: 0.592,
    capTokPerSec: 3000,
    color: 'var(--chart-blue)',
  },
  {
    id: 'headroom',
    label: 'Headroom',
    rangeLabel: '3k–4k',
    bandRangePct: '60–80% band',
    start: 0.608,
    end: 0.792,
    capTokPerSec: 4000,
    color: 'var(--chart-violet)',
  },
  {
    id: 'burst',
    label: 'Burst',
    rangeLabel: '4k–5k',
    bandRangePct: '80–100% band',
    start: 0.808,
    end: 1,
    capTokPerSec: 5000,
    color: 'var(--chart-amber)',
    peakColor: 'var(--chart-magenta)',
  },
];
const MODE_SAMPLES: Record<ThroughputMode, TelemetrySample[]> = {
  steady: [
    { tokPerSec: 2480, streams: 18, ttftMs: 142, queueDepth: 2 },
    { tokPerSec: 2590, streams: 19, ttftMs: 138, queueDepth: 1 },
    { tokPerSec: 2360, streams: 17, ttftMs: 146, queueDepth: 2 },
    { tokPerSec: 2640, streams: 20, ttftMs: 144, queueDepth: 3 },
    { tokPerSec: 2420, streams: 18, ttftMs: 140, queueDepth: 1 },
  ],
  burst: [
    { tokPerSec: 4320, streams: 42, ttftMs: 214, queueDepth: 11 },
    { tokPerSec: 4580, streams: 46, ttftMs: 228, queueDepth: 14 },
    { tokPerSec: 4160, streams: 39, ttftMs: 198, queueDepth: 9 },
    { tokPerSec: 4490, streams: 44, ttftMs: 222, queueDepth: 13 },
    { tokPerSec: 4240, streams: 41, ttftMs: 206, queueDepth: 10 },
  ],
};
const CX = 130;
const CY = 126;
const R = 94;
const STROKE_BASE = 11.5;
const STROKE_ACTIVE = 14.5;
function polarOnArch(cx: number, cy: number, r: number, frac: number) {
  const angle = Math.PI * (1 - frac);
  return {
    x: cx + r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  };
}
function describeSemiArc(cx: number, cy: number, r: number, f0: number, f1: number) {
  const start = polarOnArch(cx, cy, r, f0);
  const end = polarOnArch(cx, cy, r, f1);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}
const mode = ref<ThroughputMode>('steady') as Ref<ThroughputMode>;
const setMode = (__next: any) => { mode.value = typeof __next === 'function' ? __next(mode.value) : __next; };
const sampleIdx = ref<number>(0) as Ref<number>;
const setSampleIdx = (__next: any) => { sampleIdx.value = typeof __next === 'function' ? __next(sampleIdx.value) : __next; };
const live = ref<boolean>(true) as Ref<boolean>;
const setLive = (__next: any) => { live.value = typeof __next === 'function' ? __next(live.value) : __next; };
const hoveredZone = ref<ZoneId | null>(null) as Ref<ZoneId | null>;
const setHoveredZone = (__next: any) => { hoveredZone.value = typeof __next === 'function' ? __next(hoveredZone.value) : __next; };
const mounted = ref(false) as Ref<any>;
const setMounted = (__next: any) => { mounted.value = typeof __next === 'function' ? __next(mounted.value) : __next; };
const activeZoneDef = computed(() => (((hoveredZone.value ? GAUGE_ZONES.find((z) => z.id === hoveredZone.value) ?? null : null))));
const ticks = computed(() => ((() => {
    const total = 20;
    return Array.from({ length: total + 1 }, (_, i) => {
      const frac = i / total;
      const angle = Math.PI * (1 - frac);
      const isMajor = i % 5 === 0;
      const innerR = R + (isMajor ? 10.5 : 11.5);
      const outerR = R + (isMajor ? 16 : 14);
      return {
        x1: CX + innerR * Math.cos(angle),
        y1: CY - innerR * Math.sin(angle),
        x2: CX + outerR * Math.cos(angle),
        y2: CY - outerR * Math.sin(angle),
        isMajor,
      };
    });
  })()));
const ceilingNotch = computed(() => ((() => {
    const p1 = polarOnArch(CX, CY, R - 9.5, THRESHOLD_RATIO);
    const p2 = polarOnArch(CX, CY, R + 9.5, THRESHOLD_RATIO);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  })()));
const smoothRatio = computed(() => (mounted.value ? ratio.value : 0.02));
const sample = computed(() => (MODE_SAMPLES[mode.value][sampleIdx.value % MODE_SAMPLES[mode.value].length]));
const ratio = computed(() => (Math.max(0.02, Math.min(1, sample.value.tokPerSec / MAX_CAPACITY))));
const utilizationPct = computed(() => (Math.round(ratio.value * 100)));
const isHighLoad = computed(() => (smoothRatio.value >= THRESHOLD_RATIO));
const isPeakLoad = computed(() => (smoothRatio.value >= 0.9));
const liveZoneId = computed(() => (smoothRatio.value >= 0.8 ? 'burst' : smoothRatio.value >= 0.6 ? 'headroom' : 'nominal'));
const tipPos = computed(() => (polarOnArch(CX, CY, R, smoothRatio.value)));
const needleTail = computed(() => (polarOnArch(CX, CY, R - 18, smoothRatio.value)));
const needleTip = computed(() => (polarOnArch(CX, CY, R - 8, smoothRatio.value)));
const liveAccentColor = computed(() => (isPeakLoad.value
    ? 'var(--chart-magenta)'
    : isHighLoad.value
      ? 'var(--chart-amber)'
      : smoothRatio.value >= 0.6
        ? 'var(--chart-violet)'
        : 'var(--chart-blue)'));
const pillDotColor = computed(() => (activeZoneDef.value
    ? activeZoneDef.value.id === 'burst' && isPeakLoad.value && activeZoneDef.value.peakColor
      ? activeZoneDef.value.peakColor
      : activeZoneDef.value.color
    : liveAccentColor.value));
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    setMounted(true);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
watchEffect((onCleanup) => {
  void ([live.value, mode.value]); const __cleanup = (() => {
    if (!live.value) return;
    const timer = window.setInterval(() => {
      setSampleIdx((prev) => (prev + 1) % MODE_SAMPLES[mode.value].length);
    }, 2200);
    return () => window.clearInterval(timer);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vh_2($event: any) { return (() => setLive((v) => !v))($event); }
function __vf_3() { return (live.value ? 'Pause live sampling' : 'Resume live sampling'); }
function __vf_4() { return (10); }
function __vlist_5() {
  return ((
              [
                { id: 'steady', label: 'Steady' },
                { id: 'burst', label: 'Burst' },
              ] as const
            ) || []).map((opt: any, __idx: number) => {
              const active = mode.value === opt.id;
              return { __br: 0, opt, active, __idx };
            });
}
function __vh_6($event: any, __r_6: any, __idx_6: any) { return (() => {
                    setMode(__r_6.opt.id);
                    setSampleIdx(0);
                  })($event); }
function __vf_7(__r_6: any, __idx_6: any) { return (cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    __r_6.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vh_8($event: any) { return (() => setHoveredZone(null))($event); }
function __vf_9() { return (`Live throughput ${sample.value.tokPerSec} tokens per second at ${utilizationPct.value}% capacity`); }
function __vf_10(t: any, idx: any) { return (t.isMajor ? 'var(--chart-baseline)' : 'var(--chart-grid)'); }
function __vf_11(t: any, idx: any) { return (t.isMajor ? 1.2 : 0.9); }
function __vlist_12() {
  return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
              const isActive = hoveredZone.value === zone.id;
              const isDimmed = hoveredZone.value !== null && !isActive;

              return { __br: 0, zone, isActive, isDimmed, __idx };
            });
}
function __vsub_13(__r_13: any, __idx_13: any) {
  const __p: any = { "zone": __r_13.zone, "smoothRatio": smoothRatio.value, "isActive": __r_13.isActive, "isDimmed": __r_13.isDimmed, "isPeakLoad": isPeakLoad.value, "onHover": setHoveredZone };
  const zone = __p["zone"];
  const smoothRatio = __p["smoothRatio"];
  const isActive = __p["isActive"];
  const isDimmed = __p["isDimmed"];
  const isPeakLoad = __p["isPeakLoad"];
  const onHover = __p["onHover"];
  const arcPath = (describeSemiArc(CX, CY, R, zone.start, zone.end));
  const zoneLen = (zone.end - zone.start) * Math.PI * R;
  const local = Math.max(0, Math.min(1, (smoothRatio - zone.start) / (zone.end - zone.start)));
  const dashOffset = local <= 0.0005 ? zoneLen + 2 : zoneLen * (1 - local);
  const fillOpacity = smoothRatio > zone.start + 0.001 ? 1 : 0;
  const fillColor = isPeakLoad && zone.peakColor ? zone.peakColor : zone.color;
  return { zone, smoothRatio, isActive, isDimmed, isPeakLoad, onHover, arcPath, zoneLen, local, dashOffset, fillOpacity, fillColor };
}
function __vf_14(__sc_14: any) { return (__agStyle(null, {
          strokeWidth: __sc_14.isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: __sc_14.isDimmed ? 0.35 : 1,
        })); }
function __vf_15(__sc_14: any) { return (`${__sc_14.zoneLen} ${__sc_14.zoneLen + 4}`); }
function __vf_16(__sc_14: any) { return (__agStyle({
          transition: 'stroke 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }, {
          strokeWidth: __sc_14.isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: __sc_14.isDimmed ? 0.35 : 1,
        })); }
function __vf_17(__sc_14: any) { return (24); }
function __vh_18($event: any, __sc_14: any) { return (() => __sc_14.onHover(__sc_14.zone.id))($event); }
function __vh_19($event: any, __sc_14: any) { return (() => __sc_14.onHover(null))($event); }
function __vf_20() { return (isHighLoad.value ? 0.85 : 0.45); }
function __vf_21() { return (1.15); }
function __vf_22() { return (__agStyle({
                opacity: hoveredZone.value !== null && hoveredZone.value !== liveZoneId.value ? 0.35 : 1,
                transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }, null)); }
function __vf_23() { return (1.6); }
function __vf_24() { return (0.75); }
function __vf_25() { return (8); }
function __vf_26() { return (4.5); }
function __vf_27() { return (__agStyle({ transition: 'fill 280ms cubic-bezier(0.22, 1, 0.36, 1)' }, null)); }
function __vf_28() { return (1.6); }
function __vf_29() { return (CX - R); }
function __vf_30() { return (CY + 16); }
function __vf_31() { return (CX + R); }
function __vf_32() { return (CY + 16); }
function __vf_33() { return (activeZoneDef.value ? activeZoneDef.value.capTokPerSec : sample.value.tokPerSec); }
function __vf_34() { return (activeZoneDef.value ? `${activeZoneDef.value.label} ceiling` : 'tok / sec'); }
function __vf_35() { return (__agStyle({ backgroundColor: pillDotColor.value }, null)); }
function __vf_36() { return (activeZoneDef.value ? activeZoneDef.value.bandRangePct : `${utilizationPct.value}% capacity`); }
function __vlist_37() {
  return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
            const isActive = hoveredZone.value === zone.id;
            const isDimmed = hoveredZone.value !== null && !isActive;
            const swatch =
              zone.id === 'burst' && isPeakLoad.value && zone.peakColor
                ? zone.peakColor
                : zone.color;

            return { __br: 0, zone, isActive, isDimmed, swatch, __idx };
          });
}
function __vh_38($event: any, __r_38: any, __idx_38: any) { return (() => setHoveredZone(__r_38.zone.id))($event); }
function __vh_39($event: any, __r_38: any, __idx_38: any) { return (() => setHoveredZone(__r_38.zone.id))($event); }
function __vh_40($event: any, __r_38: any, __idx_38: any) { return (() => setHoveredZone(null))($event); }
function __vf_41(__r_38: any, __idx_38: any) { return (cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_38.isActive
                    ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )); }
function __vf_42(__r_38: any, __idx_38: any) { return (__agStyle(null, { opacity: __r_38.isDimmed ? 0.35 : 1 })); }
function __vf_43(__r_38: any, __idx_38: any) { return (__agStyle({ backgroundColor: __r_38.swatch }, null)); }
function __vf_44() { return (__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)); }
function __vf_45() { return (__agStyle({ backgroundColor: 'var(--chart-violet)' }, null)); }
function __vf_46() { return (__agStyle({
                backgroundColor: isHighLoad.value ? 'var(--chart-amber)' : 'var(--chart-green)',
              }, null)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Gauge class="h-3.5 w-3.5" :style="__vf_1()"></Gauge><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Throughput Gauge
          </span><button type="button" @click="__vh_2($event)" :aria-label="__vf_3()" class="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><template v-if="live"><RaySpinner :size="__vf_4()" class="text-emerald-500"></RaySpinner><span>Live</span><Pause class="ml-0.5 h-2.5 w-2.5 opacity-60"></Pause></template><template v-else><span class="h-1.5 w-1.5 rounded-full bg-[var(--fg-subtle)]"></span><span>Paused</span><Play class="ml-0.5 h-2.5 w-2.5 opacity-60"></Play></template></button></div><div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5"><template v-for="(__r_6, __idx_6) in __vlist_5()" :key="__idx_6"><button type="button" @click="__vh_6($event, __r_6, __idx_6)" :class="__vf_7(__r_6, __idx_6)"><template v-if="__r_6.active"><span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="relative z-10">{{ __r_6.opt.label }}</span></button></template></div></div><div class="relative flex flex-col items-center pt-1 pb-2" @mouseleave="__vh_8($event)"><div class="relative w-full max-w-[274px]"><svg viewBox="0 0 260 146" class="h-auto w-full overflow-visible" role="img" :aria-label="__vf_9()"><g aria-hidden="true" pointerEvents="none"><template v-for="(t, idx) in ticks" :key="idx"><line :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2" :stroke="__vf_10(t, idx)" :strokeWidth="__vf_11(t, idx)" strokeLinecap="round" /></template></g><template v-for="(__r_13, __idx_13) in __vlist_12()" :key="__idx_13"><template v-for="__sc_14 in [__vsub_13(__r_13, __idx_13)]" :key="0"><g><path :d="__sc_14.arcPath" fill="none" stroke="var(--chart-grid)" strokeLinecap="butt" :style="__vf_14(__sc_14)" /><path :d="__sc_14.arcPath" fill="none" :stroke="__sc_14.fillColor" strokeLinecap="butt" :strokeDasharray="__vf_15(__sc_14)" :strokeDashoffset="__sc_14.dashOffset" :strokeOpacity="__sc_14.fillOpacity" :style="__vf_16(__sc_14)" /><path :d="__sc_14.arcPath" fill="none" stroke="transparent" :strokeWidth="__vf_17(__sc_14)" class="cursor-pointer" @mouseenter="__vh_18($event, __sc_14)" @mouseleave="__vh_19($event, __sc_14)" /></g></template></template><line :x1="ceilingNotch.x1" :y1="ceilingNotch.y1" :x2="ceilingNotch.x2" :y2="ceilingNotch.y2" stroke="var(--chart-amber)" :strokeOpacity="__vf_20()" :strokeWidth="__vf_21()" strokeLinecap="round" pointerEvents="none" /><g pointerEvents="none" :style="__vf_22()"><line :x1="needleTail.x" :y1="needleTail.y" :x2="needleTip.x" :y2="needleTip.y" :stroke="liveAccentColor" :strokeWidth="__vf_23()" strokeLinecap="round" :strokeOpacity="__vf_24()" /><circle :cx="tipPos.x" :cy="tipPos.y" :r="__vf_25()" fill="var(--surface)" /><circle :cx="tipPos.x" :cy="tipPos.y" :r="__vf_26()" :fill="liveAccentColor" :style="__vf_27()" /><circle :cx="tipPos.x" :cy="tipPos.y" :r="__vf_28()" fill="var(--surface)" /></g><text :x="__vf_29()" :y="__vf_30()" textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">0
            </text><text :x="__vf_31()" :y="__vf_32()" textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">5k
            </text></svg><div class="pointer-events-none absolute inset-x-0 bottom-[16px] flex flex-col items-center text-center"><AnimatedCount :value="__vf_33()" class="text-[28px] font-semibold leading-none tracking-[-0.04em] text-[var(--fg)]"></AnimatedCount><span class="mt-1 text-[11px] font-medium text-[var(--fg-subtle)]">{{ __vf_34() }}</span><span class="font-mono-num mt-1.5 inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2px] text-[10px] font-medium text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full transition-colors duration-200" :style="__vf_35()"></span>{{ __vf_36() }}</span></div></div><div class="mt-1 flex flex-wrap items-center justify-center gap-1.5"><template v-for="(__r_38, __idx_38) in __vlist_37()" :key="__idx_38"><button type="button" @mouseenter="__vh_38($event, __r_38, __idx_38)" @focus="__vh_39($event, __r_38, __idx_38)" @blur="__vh_40($event, __r_38, __idx_38)" :class="__vf_41(__r_38, __idx_38)" :style="__vf_42(__r_38, __idx_38)"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_43(__r_38, __idx_38)"></span><span>{{ __r_38.zone.label }}</span><span class="font-mono-num text-[9.5px] opacity-75">{{ __r_38.zone.rangeLabel }}</span></button></template></div></div><div class="mt-2.5 grid grid-cols-3 divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-3"><div class="pr-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_44()"></span>Streams
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount :value="sample.streams" suffix=" active"></AnimatedCount></div></div><div class="px-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_45()"></span>Median TTFT
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount :value="sample.ttftMs" suffix=" ms"></AnimatedCount></div></div><div class="pl-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_46()"></span>Queue
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount :value="sample.queueDepth" suffix=" req"></AnimatedCount></div></div></div></div>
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
