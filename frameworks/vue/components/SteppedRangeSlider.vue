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
  "SlidersHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const SlidersHorizontal = defineComponent({ name: "SlidersHorizontal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SlidersHorizontal", p.class, p.size, p.style); } });
interface DetentPreset {
  value: number;
  label: string;
  title: string;
  effort: string;
  topP: string;
  description: string;
}
const DETENTS: DetentPreset[] = [
  {
    value: 0.0,
    label: '0.0',
    title: 'Deterministic',
    effort: 'Exact',
    topP: '0.10',
    description:
      'Greedy decoding with zero sampling variance. Best for SQL generation, structured JSON, and repeatable code diffs.',
  },
  {
    value: 0.2,
    label: '0.2',
    title: 'Focused',
    effort: 'Strict',
    topP: '0.85',
    description:
      'Tight token distribution with minimal drift. Reliable default for tool calling, patching, and code review.',
  },
  {
    value: 0.5,
    label: '0.5',
    title: 'Balanced',
    effort: 'Standard',
    topP: '0.92',
    description:
      'Natural phrasing with disciplined instruction adherence across multi-step reasoning and summaries.',
  },
  {
    value: 0.7,
    label: '0.7',
    title: 'Exploratory',
    effort: 'Adaptive',
    topP: '0.95',
    description:
      'Broader candidate sampling for architecture tradeoffs, product copy, and edge-case discovery.',
  },
  {
    value: 1.0,
    label: '1.0',
    title: 'Creative',
    effort: 'Unbounded',
    topP: '1.00',
    description:
      'Full logit entropy across completions. Suited for divergent ideation and synthetic test generation.',
  },
];
const SPRING_PILL = perceptualSpring(0.22, 0);
function findNearestDetentIndex(ratio: number): number {
  const clamped = Math.max(0, Math.min(1, ratio));
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < DETENTS.length; i += 1) {
    const dist = Math.abs(DETENTS[i].value - clamped);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const trackRef: { current: any } = { current: null };
const selectedIndex = ref<number>(1) as Ref<number>;
const setSelectedIndex = (__next: any) => { selectedIndex.value = typeof __next === 'function' ? __next(selectedIndex.value) : __next; };
const dragging = ref(false) as Ref<any>;
const setDragging = (__next: any) => { dragging.value = typeof __next === 'function' ? __next(dragging.value) : __next; };
const dragPct = ref<number | null>(null) as Ref<number | null>;
const setDragPct = (__next: any) => { dragPct.value = typeof __next === 'function' ? __next(dragPct.value) : __next; };
const hovered = ref(false) as Ref<any>;
const setHovered = (__next: any) => { hovered.value = typeof __next === 'function' ? __next(hovered.value) : __next; };
const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    const elasticPct = rubberBandClamp(rawPct, 0, 100, 4.5, 0.35);
    setDragPct(elasticPct);
    setSelectedIndex(findNearestDetentIndex(rawPct / 100));
  };
const smoothPercent = computed(() => (targetPercent.value));
const active = computed(() => (DETENTS[selectedIndex.value]));
const snappedPercent = computed(() => (active.value.value * 100));
const targetPercent = computed(() => (dragging.value && dragPct.value !== null ? dragPct.value : snappedPercent.value));
const clampedSmooth = computed(() => (Math.max(0, Math.min(100, smoothPercent.value))));
const overscrollPx = computed(() => ((smoothPercent.value - clampedSmooth.value) * 1.4));
const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
    setDragging(true);
    updateFromClientX(e.clientX);
  };
const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.value) return;
    updateFromClientX(e.clientX);
  };
const handleTrackPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.value) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
    }
    setDragging(false);
    setDragPct(null);
  };
const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(DETENTS.length - 1, prev + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelectedIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSelectedIndex(DETENTS.length - 1);
    }
  };
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => setHovered(true))($event); }
function __vh_2($event: any) { return (() => setHovered(false))($event); }
function __vf_3() { return (__agStyle({
                left: `${clampedSmooth.value}%`,
                transform: `translateX(${overscrollPx.value.toFixed(2)}px)`,
              }, null)); }
function __vf_4() { return (__agStyle(null, {
                  y: dragging.value ? -3 : hovered.value ? -1.5 : 0,
                  scale: dragging.value ? 1.04 : 1,
                })); }
function __vref_5(el: any) { const __r: any = (trackRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_6() { return (0); }
function __vf_7() { return (0); }
function __vf_8() { return (1); }
function __vf_9() { return (`${active.value.label} ${active.value.title}`); }
function __vh_10($event: any) { return (() => {
              setDragging(false);
              setDragPct(null);
            })($event); }
function __vf_11() { return (__agStyle({ transform: `translateX(${(overscrollPx.value * 0.35).toFixed(2)}px)` }, null)); }
function __vf_12() { return (__agStyle({
                  transform: `scaleX(${clampedSmooth.value / 100})`,
                  transformOrigin: 'left center',
                }, null)); }
function __vlist_13() {
  return (DETENTS || []).map((detent: any, __idx: number) => {
                const pos = detent.value * 100;
                const passed = pos <= clampedSmooth.value + 0.5;
                return { __br: 0, detent, pos, passed, __idx };
              });
}
function __vf_14(__r_14: any, __idx_14: any) { return (cn(
                      'pointer-events-none absolute top-1/2 h-2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150',
                      __r_14.passed
                        ? 'bg-white/65 dark:bg-zinc-950/60'
                        : 'bg-[var(--fg-subtle)]/40'
                    )); }
function __vf_15(__r_14: any, __idx_14: any) { return (__agStyle({ left: `${__r_14.pos}%` }, null)); }
function __vf_16() { return (__agStyle({
                left: `${clampedSmooth.value}%`,
                transform: `translateX(${overscrollPx.value.toFixed(2)}px)`,
              }, null)); }
function __vf_17() { return (cn(
                  'flex h-full w-full items-center justify-center rounded-full bg-[var(--surface-elevated)] transition-shadow duration-150',
                  dragging.value
                    ? 'shadow-[0_0_0_1.5px_rgba(24,24,27,0.42),0_4px_12px_rgba(0,0,0,0.16)] dark:shadow-[0_0_0_1.5px_rgba(244,244,245,0.6),0_4px_12px_rgba(0,0,0,0.45)]'
                    : 'shadow-[0_0_0_1px_rgba(24,24,27,0.22),0_2px_6px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_2px_6px_rgba(0,0,0,0.4)]'
                )); }
function __vf_18() { return (__agStyle(null, { scale: dragging.value ? 1.12 : 1 })); }
function __vlist_19() {
  return (DETENTS || []).map((detent: any, idx: number) => {
              const isSelected = idx === selectedIndex.value;
              const pos = detent.value * 100;
              return { __br: 0, detent, idx, isSelected, pos };
            });
}
function __vh_20($event: any, __r_20: any, idx: any) { return (() => setSelectedIndex(__r_20.idx))($event); }
function __vf_21(__r_20: any, idx: any) { return (cn(
                    'font-mono-num absolute top-0 -translate-x-1/2 cursor-pointer rounded-[5px] px-1.5 py-0.5 text-[10.5px] transition-[color,background-color,transform] duration-150 active:scale-[0.975] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_20.isSelected
                      ? 'font-semibold text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_22(__r_20: any, idx: any) { return (__agStyle({ left: `${__r_20.pos}%` }, null)); }
function __vf_23() { return (active.value.effort.toLowerCase()); }
function __vf_24() { return (__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-2 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><SlidersHorizontal class="h-3.5 w-3.5 text-[var(--fg-muted)]"></SlidersHorizontal><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]">Model Temperature
            </span></div><span class="font-mono-num inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[11px] font-medium text-[var(--fg-muted)]"><BlurSwapLabel :text="active.effort"></BlurSwapLabel><span class="text-[var(--fg-subtle)]">·</span><span class="text-[var(--fg-strong)]">{{ active.label }}</span></span></div><div class="relative px-2.5 pt-9 pb-2 select-none" @pointerenter="__vh_1($event)" @pointerleave="__vh_2($event)"><div class="pointer-events-none relative mx-0 h-0"><div class="absolute -top-8 flex w-0 justify-center will-change-transform" :style="__vf_3()"><div class="flex flex-col items-center" :style="__vf_4()"><div class="font-mono-num flex items-center gap-1 rounded-[7px] bg-zinc-900 px-2 py-[3px] text-[11px] font-medium whitespace-nowrap text-zinc-50 shadow-[0_2px_8px_rgba(0,0,0,0.16)] dark:bg-zinc-100 dark:text-zinc-950"><span class="opacity-65">t=</span><span>{{ active.label }}</span></div><div class="-mt-[3px] h-1.5 w-1.5 rotate-45 bg-zinc-900 dark:bg-zinc-100"></div></div></div></div><div :ref="__vref_5" role="slider" :tabIndex="__vf_6()" aria-label="Model temperature" :aria-valuemin="__vf_7()" :aria-valuemax="__vf_8()" :aria-valuenow="active.value" :aria-valuetext="__vf_9()" @pointerdown="handleTrackPointerDown($event)" @pointermove="handleTrackPointerMove($event)" @pointerup="handleTrackPointerUp($event)" @pointercancel="__vh_10($event)" @keydown="handleKeyDown($event)" class="relative flex h-7 cursor-pointer touch-none items-center outline-none focus-visible:rounded-[8px] focus-visible:ring-2 focus-visible:ring-sky-500/35"><div class="relative h-[6px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] will-change-transform" :style="__vf_11()"><div class="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-200" :style="__vf_12()"></div><template v-for="(__r_14, __idx_14) in __vlist_13()" :key="__idx_14"><span aria-hidden="true" :class="__vf_14(__r_14, __idx_14)" :style="__vf_15(__r_14, __idx_14)"></span></template></div><div class="pointer-events-none absolute top-1/2 -mt-[9px] -ml-[9px] h-[18px] w-[18px] will-change-transform" :style="__vf_16()"><div :class="__vf_17()" :style="__vf_18()"><span class="h-1.5 w-1.5 rounded-full bg-zinc-900 dark:bg-zinc-100"></span></div></div></div><div class="relative mt-1 h-5"><template v-for="(__r_20, idx) in __vlist_19()" :key="idx"><button type="button" @click="__vh_20($event, __r_20, idx)" :class="__vf_21(__r_20, idx)" :style="__vf_22(__r_20, idx)">{{ __r_20.detent.label }}</button></template></div></div><div class="surface-inset mt-3 rounded-[10px] px-3.5 py-3"><div class="flex items-center justify-between gap-2"><span class="text-[12px] font-medium text-[var(--fg-strong)]"><BlurSwapLabel :text="active.title"></BlurSwapLabel></span><span class="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">top_p {{ active.topP }}· reasoning {{ __vf_23() }}</span></div><p class="mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]" :style="__vf_24()">{{ active.description }}</p></div></div>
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
