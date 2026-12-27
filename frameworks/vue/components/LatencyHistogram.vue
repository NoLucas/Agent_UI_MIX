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
  "BarChart3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const BarChart3 = defineComponent({ name: "BarChart3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BarChart3", p.class, p.size, p.style); } });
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
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const plotRef: { current: any } = { current: null };
const metric = ref<LatencyMetric>('ttft') as Ref<LatencyMetric>;
const setMetric = (__next: any) => { metric.value = typeof __next === 'function' ? __next(metric.value) : __next; };
const hoveredIdx = ref<number | null>(null) as Ref<number | null>;
const setHoveredIdx = (__next: any) => { hoveredIdx.value = typeof __next === 'function' ? __next(hoveredIdx.value) : __next; };
const focusedPercentile = ref<PercentileKey | null>(null) as Ref<PercentileKey | null>;
const setFocusedPercentile = (__next: any) => { focusedPercentile.value = typeof __next === 'function' ? __next(focusedPercentile.value) : __next; };
const stats = computed(() => ((() => {
    const total = dataset.value.buckets.reduce((acc, b) => acc + b.count, 0);
    const maxCount = Math.max(...dataset.value.buckets.map((b) => b.count), 1);
    const peakIndex = dataset.value.buckets.findIndex((b) => b.count === maxCount);
    const niceCeiling = Math.ceil(maxCount / 1000) * 1000;
    const stepCount = niceCeiling / 1000;
    const yTicks = Array.from({ length: stepCount + 1 }, (_, i) => i * 1000);
    const p50 = computePercentile(dataset.value.buckets, total, 0.5);
    const p95 = computePercentile(dataset.value.buckets, total, 0.95);
    const p99 = computePercentile(dataset.value.buckets, total, 0.99);

    let running = 0;
    const cumulativePcts = dataset.value.buckets.map((b) => {
      running += b.count;
      return Math.min(100, Math.round((running / total) * 1000) / 10);
    });

    return { total, maxCount, peakIndex, niceCeiling, yTicks, p50, p95, p99, cumulativePcts };
  })()));
const geometry = computed(() => ((() => {
    const n = dataset.value.buckets.length;
    const slotW = PLOT_W / n;
    const barGap = 4;
    const barW = Math.max(4, slotW - barGap);

    const bars = dataset.value.buckets.map((b, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const x = centerX - barW / 2;
      const barH = Math.max(3, (b.count / stats.value.niceCeiling) * PLOT_H);
      const y = BASELINE_Y - barH;
      return {
        ...b,
        i,
        x,
        y,
        barW,
        barH,
        centerX,
        sharePct: ((b.count / stats.value.total) * 100).toFixed(1),
        cdfPct: stats.value.cumulativePcts[i],
      };
    });

    const curvePts = bars.map((b) => ({ x: b.centerX, y: b.y }));
    const densityPath = buildSmoothPath(curvePts);
    const densityAreaPath =
      curvePts.length > 0
        ? `${densityPath} L ${curvePts[curvePts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${curvePts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { bars, densityPath, densityAreaPath };
  })()));
const dataset = computed(() => (METRIC_DATA[metric.value]));
const activeIdx = computed(() => (hoveredIdx.value !== null
      ? hoveredIdx.value
      : focusedPercentile.value !== null
        ? stats.value[focusedPercentile.value].bucketIndex
        : null));
const activeBar = computed(() => (activeIdx.value !== null ? geometry.value.bars[activeIdx.value] : null));
const inspectedBar = computed(() => (activeBar.value ?? geometry.value.bars[stats.value.peakIndex]));
const getBucketMeta = (
    idx: number
  ): { label: string; badgeClass: string; colorVar: string } => {
    if (idx <= stats.value.p50.bucketIndex) {
      return {
        label: '≤ P50',
        badgeClass: 'bg-zinc-500/[0.09] text-zinc-700 dark:bg-zinc-400/14 dark:text-zinc-300',
        colorVar: 'var(--chart-slate-line)',
      };
    }
    if (idx <= stats.value.p95.bucketIndex) {
      return {
        label: 'P50–P95',
        badgeClass: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300',
        colorVar: 'var(--chart-blue)',
      };
    }
    if (idx <= stats.value.p99.bucketIndex) {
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
const inspectedMeta = computed(() => (getBucketMeta(inspectedBar.value.i)));
const activeMeta = computed(() => (activeBar.value ? getBucketMeta(activeBar.value.i) : null));
const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * dataset.value.buckets.length);
    setHoveredIdx(Math.max(0, Math.min(dataset.value.buckets.length - 1, idx)));
  };
const percentileChips = computed(() => ([
    {
      key: 'p50',
      label: 'P50',
      sublabel: 'Median',
      value: stats.value.p50.ms,
      colorVar: 'var(--chart-slate-line)',
    },
    {
      key: 'p95',
      label: 'P95',
      sublabel: 'Tail',
      value: stats.value.p95.ms,
      colorVar: 'var(--chart-blue)',
    },
    {
      key: 'p99',
      label: 'P99',
      sublabel: 'Extreme',
      value: stats.value.p99.ms,
      colorVar: 'var(--chart-amber)',
    },
  ]));
const xTickIndices = computed(() => ([0, 5, 10, dataset.value.buckets.length - 1]));
const densityFillId = computed(() => (`latency-density-fill-${uid}`));
const barClipId = computed(() => (`latency-bar-clip-${uid}`));
const activeLeftPct = computed(() => (activeBar.value ? (activeBar.value.centerX / W) * 100 : 0));
const activeTopPct = computed(() => (activeBar.value ? (activeBar.value.y / H) * 100 : 0));
const tooltipSide = computed(() => (activeLeftPct.value > 56 ? 'left' : 'right'));
const markerX = (plotFraction: number) =>
    ((PAD.left + Math.min(0.97, plotFraction) * PLOT_W) / W) * 100;
function __vf_0() { return (cn('surface-frame font-mono-num flex flex-col p-5', className.value)); }
function __vf_1() { return (__agStyle({ color: 'var(--chart-blue)' }, null)); }
function __vf_2() { return (stats.value.total.toLocaleString('en-US')); }
function __vlist_3() {
  return (METRIC_ORDER || []).map((key: any, __idx: number) => {
              const active = metric.value === key;
              return { __br: 0, key, active, __idx };
            });
}
function __vh_4($event: any, __r_4: any, __idx_4: any) { return (() => {
                    setMetric(__r_4.key);
                    setHoveredIdx(null);
                  })($event); }
function __vf_5(__r_4: any, __idx_4: any) { return (cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                    __r_4.active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_6(__r_4: any, __idx_4: any) { return (METRIC_DATA[__r_4.key].label); }
function __vlist_7() {
  return (percentileChips.value || []).map((chip: any, __idx: number) => {
            const isFocused = focusedPercentile.value === chip.key;
            return { __br: 0, chip, isFocused, __idx };
          });
}
function __vh_8($event: any, __r_8: any, __idx_8: any) { return (() => setFocusedPercentile(__r_8.chip.key))($event); }
function __vh_9($event: any, __r_8: any, __idx_8: any) { return (() => setFocusedPercentile(null))($event); }
function __vh_10($event: any, __r_8: any, __idx_8: any) { return (() =>
                  setFocusedPercentile((prev) => (prev === __r_8.chip.key ? null : __r_8.chip.key)))($event); }
function __vf_11(__r_8: any, __idx_8: any) { return (cn(
                  'cursor-pointer px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)]',
                  __r_8.isFocused && 'bg-[var(--surface-hover)]'
                )); }
function __vf_12(__r_8: any, __idx_8: any) { return (__agStyle({ backgroundColor: __r_8.chip.colorVar }, null)); }
function __vref_13(el: any) { const __r: any = (plotRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vh_14($event: any) { return (() => setHoveredIdx(null))($event); }
function __vf_15() { return (`0 0 ${W} ${H}`); }
function __vf_16() { return (`${dataset.value.fullLabel} latency distribution histogram`); }
function __vlist_17() {
  return (stats.value.yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / stats.value.niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
}
function __vf_18(__r_18: any, __idx_18: any) { return (W - PAD.right); }
function __vf_19(__r_18: any, __idx_18: any) { return (__r_18.val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'); }
function __vf_20(__r_18: any, __idx_18: any) { return (PAD.left - 8); }
function __vf_21(__r_18: any, __idx_18: any) { return (__r_18.y + 3.5); }
function __vf_22(__r_18: any, __idx_18: any) { return (formatCountTick(__r_18.val)); }
function __vf_23() { return (`url(#${densityFillId.value})`); }
function __vf_24() { return (__agStyle(null, { opacity: 1 })); }
function __vf_25() { return (`url(#${barClipId.value})`); }
function __vlist_26() {
  return (geometry.value.bars || []).map((bar: any, idx: number) => {
                const isHighlighted = activeIdx.value === idx;
                const isDimmed = activeIdx.value !== null && activeIdx.value !== idx;
                const meta = getBucketMeta(idx);
                const baseOpacity =
                  idx <= stats.value.p50.bucketIndex
                    ? 0.24
                    : idx <= stats.value.p95.bucketIndex
                      ? 0.34
                      : idx <= stats.value.p99.bucketIndex
                        ? 0.44
                        : 0.48;
                const { delay, duration } = laggedStagger(idx, geometry.value.bars.length, {
                  lagRatio: 0.08,
                  itemDuration: 0.42,
                  maxTotalDelay: 0.24,
                });

                return { __br: 0, bar, idx, isHighlighted, isDimmed, meta, baseOpacity, delay, duration };
              });
}
function __vf_27(__r_27: any, idx: any) { return (3); }
function __vf_28(__r_27: any, idx: any) { return (__agStyle(null, {
                      y: __r_27.bar.y,
                      height: __r_27.bar.barH + 3,
                      opacity: __r_27.isHighlighted ? 0.92 : __r_27.isDimmed ? __r_27.baseOpacity * 0.5 : __r_27.baseOpacity,
                    })); }
function __vf_29() { return (__agStyle(null, { pathLength: 1 })); }
function __vf_30() { return (__agStyle(null, { pathLength: 1 })); }
function __vlist_31() {
  return (xTickIndices.value || []).map((idx: any, pos: number) => {
              const b = geometry.value.bars[idx];
              const isLast = pos === xTickIndices.value.length - 1;
              return { __br: 0, idx, pos, b, isLast };
            });
}
function __vf_32(__r_32: any, pos: any) { return (__r_32.isLast ? W - PAD.right : __r_32.pos === 0 ? PAD.left : __r_32.b.centerX); }
function __vf_33(__r_32: any, pos: any) { return (H - 6); }
function __vf_34(__r_32: any, pos: any) { return (__r_32.pos === 0 ? 'start' : __r_32.isLast ? 'end' : 'middle'); }
function __vf_35(__r_32: any, pos: any) { return (__r_32.isLast ? `${__r_32.b.maxMs}ms` : `${__r_32.b.minMs}ms`); }
function __vf_36() { return ((
              [
                {
                  key: 'p50' as const,
                  label: 'P50',
                  leftPct: markerX(stats.value.p50.plotFraction),
                  color: 'var(--fg-subtle)',
                  lineCls: 'border-zinc-400/50 dark:border-zinc-500/55',
                },
                {
                  key: 'p95' as const,
                  label: 'P95',
                  leftPct: markerX(stats.value.p95.plotFraction),
                  color: 'var(--chart-blue)',
                  lineCls: 'border-sky-500/45 dark:border-sky-400/50',
                },
                {
                  key: 'p99' as const,
                  label: 'P99',
                  leftPct: markerX(stats.value.p99.plotFraction),
                  color: 'var(--chart-amber)',
                  lineCls: 'border-amber-500/55 dark:border-amber-400/55',
                },
              ]
            )); }
function __vf_37(m: any, __idx_36: any) { return (__agStyle({
                  top: '2px',
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, {
                  left: `${m.leftPct}%`,
                  opacity:
                    focusedPercentile.value === null || focusedPercentile.value === m.key ? 0.95 : 0.24,
                })); }
function __vf_38(m: any, __idx_36: any) { return (__agStyle({ color: m.color }, null)); }
function __vf_39(m: any, __idx_36: any) { return (cn(
                    'absolute top-4 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed',
                    m.lineCls
                  )); }
function __vf_40() { return (activeBar.value && activeMeta.value); }
function __vf_41() { return (__agStyle({
                  left: `${activeLeftPct.value}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null)); }
function __vf_42() { return (__agStyle({
                  left: `${activeLeftPct.value}%`,
                  top: `${activeTopPct.value}%`,
                  borderColor: activeMeta.value.colorVar,
                }, null)); }
function __vf_43() { return (hoveredIdx.value !== null); }
function __vf_44() { return (__agStyle({
                    left:
                      tooltipSide.value === 'left'
                        ? `calc(${activeLeftPct.value}% - 14px)`
                        : `calc(${activeLeftPct.value}% + 14px)`,
                    top: '20px',
                    transform: tooltipSide.value === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                  }, null)); }
function __vf_45() { return (cn(
                        'rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium',
                        activeMeta.value.badgeClass
                      )); }
function __vf_46() { return (__agStyle({ backgroundColor: activeMeta.value.colorVar }, null)); }
function __vf_47() { return (activeBar.value.count.toLocaleString('en-US')); }
function __vf_48() { return (activeBar.value ? 'Bucket' : 'Peak bucket'); }
function __vf_49() { return (cn(
                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                inspectedMeta.value.badgeClass
              )); }
function __vf_50() { return (inspectedBar.value.count.toLocaleString('en-US')); }
function __vf_51() { return (Math.round(inspectedBar.value.cdfPct)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-start justify-between gap-2"><div><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5" :style="__vf_1()"></BarChart3><span class="text-[13px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Latency Histogram
              </span><span class="text-[11px] text-[var(--fg-subtle)]">· {{ __vf_2() }}reqs
              </span></div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{{ dataset.fullLabel }}· SLA ≤ {{ dataset.targetMs }}ms
            </div></div><div role="tablist" aria-label="Latency metric" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px]"><template v-for="(__r_4, __idx_4) in __vlist_3()" :key="__idx_4"><button type="button" role="tab" :aria-selected="__r_4.active" @click="__vh_4($event, __r_4, __idx_4)" :class="__vf_5(__r_4, __idx_4)"><template v-if="__r_4.active"><span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span>{{ __vf_6(__r_4, __idx_4) }}</span></button></template></div></div><div class="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden"><template v-for="(__r_8, __idx_8) in __vlist_7()" :key="__idx_8"><button type="button" @mouseenter="__vh_8($event, __r_8, __idx_8)" @mouseleave="__vh_9($event, __r_8, __idx_8)" @click="__vh_10($event, __r_8, __idx_8)" :class="__vf_11(__r_8, __idx_8)"><div class="flex items-center justify-between gap-1 text-[10.5px] text-[var(--fg-subtle)]"><span class="inline-flex items-center gap-1.5 font-medium text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full" :style="__vf_12(__r_8, __idx_8)"></span>{{ __r_8.chip.label }}</span><span class="hidden sm:inline">{{ __r_8.chip.sublabel }}</span></div><div class="mt-1 text-[15px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount :value="__r_8.chip.value" suffix=" ms"></AnimatedCount></div></button></template></div><div :ref="__vref_13" @pointermove="handlePointerMove($event)" @pointerdown="handlePointerMove($event)" @pointerleave="__vh_14($event)" class="relative w-full cursor-crosshair touch-none select-none"><svg :viewBox="__vf_15()" class="block h-auto w-full overflow-visible" role="img" :aria-label="__vf_16()"><defs><clipPath :id="barClipId"><rect :x="PAD.left" :y="PAD.top" :width="PLOT_W" :height="PLOT_H" /></clipPath><linearGradient :id="densityFillId" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.18" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" /></linearGradient></defs><template v-for="(__r_18, __idx_18) in __vlist_17()" :key="__idx_18"><g><line :x1="PAD.left" :x2="__vf_18(__r_18, __idx_18)" :y1="__r_18.y" :y2="__r_18.y" :stroke="__vf_19(__r_18, __idx_18)" strokeWidth="1" shapeRendering="crispEdges" /><text :x="__vf_20(__r_18, __idx_18)" :y="__vf_21(__r_18, __idx_18)" textAnchor="end" fill="var(--fg-subtle)" fontSize="10.5">{{ __vf_22(__r_18, __idx_18) }}</text></g></template><path :d="geometry.densityAreaPath" :fill="__vf_23()" :style="__vf_24()" /><g :clipPath="__vf_25()"><template v-for="(__r_27, idx) in __vlist_26()" :key="idx"><rect :x="__r_27.bar.x" :width="__r_27.bar.barW" :rx="__vf_27(__r_27, idx)" :fill="__r_27.meta.colorVar" :style="__vf_28(__r_27, idx)" /></template></g><path :d="geometry.densityPath" fill="none" stroke="var(--surface)" strokeWidth="4.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" :style="__vf_29()" /><path :d="geometry.densityPath" fill="none" stroke="var(--chart-blue)" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" :style="__vf_30()" /><template v-for="(__r_32, pos) in __vlist_31()" :key="pos"><text :x="__vf_32(__r_32, pos)" :y="__vf_33(__r_32, pos)" :textAnchor="__vf_34(__r_32, pos)" fill="var(--fg-subtle)" fontSize="10.5">{{ __vf_35(__r_32, pos) }}</text></template></svg><div aria-hidden="true" class="pointer-events-none absolute inset-0"><template v-for="(m, __idx_36) in __vf_36()" :key="__idx_36"><div class="absolute -translate-x-1/2" :style="__vf_37(m, __idx_36)"><span class="absolute top-0 left-1/2 -translate-x-1/2 text-[9.5px] font-medium tracking-[-0.01em]" :style="__vf_38(m, __idx_36)">{{ m.label }}</span><div :class="__vf_39(m, __idx_36)"></div></div></template></div><template v-if="__vf_40()"><div aria-hidden="true" class="chart-scrub-smooth pointer-events-none absolute z-10 w-[1px] bg-black/14 dark:bg-white/18" :style="__vf_41()"></div><div aria-hidden="true" class="chart-scrub-smooth pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" :style="__vf_42()"></div><template v-if="__vf_43()"><div class="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[178px] px-3 py-2.5 text-[11.5px]" :style="__vf_44()"><div class="flex items-center justify-between gap-2"><span class="font-medium text-[var(--fg-strong)]">{{ activeBar.minMs }}–{{ activeBar.maxMs }}ms
                    </span><span :class="__vf_45()">{{ activeMeta.label }}</span></div><div class="mt-1.5 space-y-1"><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-full" :style="__vf_46()"></span>Requests
                      </span><span class="font-medium text-[var(--fg-strong)]">{{ __vf_47() }}</span></div><div class="flex items-center justify-between gap-3 text-[11px]"><span class="text-[var(--fg-subtle)]">Share · CDF</span><span class="text-[var(--fg-muted)]">{{ activeBar.sharePct }}% · {{ activeBar.cdfPct }}%
                      </span></div></div></div></template></template></div><div class="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]"><div class="flex items-center gap-2"><span class="text-[var(--fg-subtle)]">{{ __vf_48() }}</span><span class="font-medium text-[var(--fg-strong)]">{{ inspectedBar.minMs }}–{{ inspectedBar.maxMs }}ms
            </span><span :class="__vf_49()">{{ inspectedMeta.label }}</span></div><div class="flex items-center gap-2 text-[11px]"><span class="font-medium text-[var(--fg-strong)]">{{ __vf_50() }}reqs
            </span><span class="text-[var(--fg-subtle)]">({{ inspectedBar.sharePct }}% · P{{ __vf_51() }})
            </span></div></div></div>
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
