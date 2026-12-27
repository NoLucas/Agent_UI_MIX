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
  "Flame": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Layers": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Zap": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Flame = defineComponent({ name: "Flame", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Flame", p.class, p.size, p.style); } });
const Layers = defineComponent({ name: "Layers", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Layers", p.class, p.size, p.style); } });
const Zap = defineComponent({ name: "Zap", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Zap", p.class, p.size, p.style); } });
interface PrefixBlock {
  id: string;
  label: string;
  tokens: number;
  hash: string;
  cacheable: boolean;
}
const PREFIX_BLOCKS: PrefixBlock[] = [
  { id: 'system', label: 'System prompt', tokens: 8_400, hash: '4a9c', cacheable: true },
  { id: 'tools', label: 'Tool schemas', tokens: 24_600, hash: '7e12', cacheable: true },
  { id: 'repo', label: 'Repo context', tokens: 36_200, hash: '9b04', cacheable: true },
  { id: 'history', label: 'Turn history', tokens: 13_200, hash: '2f8a', cacheable: true },
  { id: 'turn', label: 'Live prompt', tokens: 15_600, hash: 'e3d1', cacheable: false },
];
const CACHEABLE_COUNT = PREFIX_BLOCKS.filter((b) => b.cacheable).length;
const TOTAL_TOKENS = PREFIX_BLOCKS.reduce((sum, b) => sum + b.tokens, 0);
const COST_PER_TOKEN = 15 / 1_000_000;
const CACHE_DISCOUNT = 0.9;
const warmTimersRef: { current: any } = { current: [] };
const cachedPrefixCount = ref<number>(CACHEABLE_COUNT) as Ref<number>;
const setCachedPrefixCount = (__next: any) => { cachedPrefixCount.value = typeof __next === 'function' ? __next(cachedPrefixCount.value) : __next; };
const isWarming = ref(false) as Ref<any>;
const setIsWarming = (__next: any) => { isWarming.value = typeof __next === 'function' ? __next(isWarming.value) : __next; };
const ttlSec = ref(284) as Ref<any>;
const setTtlSec = (__next: any) => { ttlSec.value = typeof __next === 'function' ? __next(ttlSec.value) : __next; };
const hoveredId = ref<string | null>(null) as Ref<string | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const clearWarmTimers = () => {
    warmTimersRef.current.forEach((id) => window.clearTimeout(id));
    warmTimersRef.current = [];
  };
const handleInvalidate = () => {
    clearWarmTimers();
    setIsWarming(false);
    setCachedPrefixCount(0);
    setTtlSec(0);
  };
const handleWarm = () => {
    clearWarmTimers();
    setIsWarming(true);
    const start = cachedPrefixCount.value;
    const steps = CACHEABLE_COUNT - start;

    if (steps <= 0) {
      setIsWarming(false);
      setTtlSec(300);
      return;
    }

    for (let i = 1; i <= steps; i++) {
      const timer = window.setTimeout(() => {
        setCachedPrefixCount(start + i);
        if (i === steps) {
          setIsWarming(false);
          setTtlSec(300);
        }
      }, i * 165);
      warmTimersRef.current.push(timer);
    }
  };
const handleBlockClick = (index: number, cacheable: boolean) => {
    if (!cacheable || isWarming.value) return;
    if (index < cachedPrefixCount.value) {
      setCachedPrefixCount(index);
      if (index === 0) setTtlSec(0);
    } else {
      setCachedPrefixCount(index + 1);
      setTtlSec(300);
    }
  };
const cachedTokens = computed(() => (PREFIX_BLOCKS.reduce(
    (sum, block, idx) => sum + (block.cacheable && idx < cachedPrefixCount.value ? block.tokens : 0),
    0
  )));
const uncachedTokens = computed(() => (TOTAL_TOKENS - cachedTokens.value));
const hitRatePct = computed(() => (Math.round((cachedTokens.value / TOTAL_TOKENS) * 100)));
const baselineCost = computed(() => (TOTAL_TOKENS * COST_PER_TOKEN));
const savedPerTurn = computed(() => (cachedTokens.value * COST_PER_TOKEN * CACHE_DISCOUNT));
const effectiveCost = computed(() => (baselineCost.value - savedPerTurn.value));
const isFullyWarm = computed(() => (cachedPrefixCount.value === CACHEABLE_COUNT && !isWarming.value));
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    return () => clearWarmTimers();
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
watchEffect((onCleanup) => {
  void ([cachedPrefixCount.value, isWarming.value]); const __cleanup = (() => {
    if (cachedPrefixCount.value === 0 || isWarming.value) return;
    const id = window.setInterval(() => {
      setTtlSec((s) => (s > 1 ? s - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  isWarming.value
                    ? 'bg-sky-500/[0.09] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                    : cachedPrefixCount.value > 0
                      ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                      : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                )); }
function __vf_2() { return (__agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.15, ease: EASE_OUT_FAST },
                })); }
function __vf_3() { return (11); }
function __vf_4() { return (cachedPrefixCount.value > 0); }
function __vf_5() { return (12); }
function __vf_6() { return (formatDuration(ttlSec.value)); }
function __vf_7() { return ('Cold miss'); }
function __vf_8() { return (cachedPrefixCount.value > 0 && !isWarming.value); }
function __vf_9() { return (11); }
function __vf_10() { return (Number((cachedTokens.value / 1000).toFixed(1))); }
function __vf_11() { return (Number((uncachedTokens.value / 1000).toFixed(1))); }
function __vlist_12() {
  return (PREFIX_BLOCKS || []).map((block: any, idx: number) => {
            const isCached = block.cacheable && idx < cachedPrefixCount.value;
            const widthPct = (block.tokens / TOTAL_TOKENS) * 100;
            const dimmed = hoveredId.value !== null && hoveredId.value !== block.id;

            return { __br: 0, block, idx, isCached, widthPct, dimmed };
          });
}
function __vf_13(__r_13: any, idx: any) { return (`${__r_13.block.label} · ${(__r_13.block.tokens / 1000).toFixed(1)}k tok · ${__r_13.isCached ? 'Cached HIT' : 'Uncached'}`); }
function __vh_14($event: any, __r_13: any, idx: any) { return (() => setHoveredId(__r_13.block.id))($event); }
function __vh_15($event: any, __r_13: any, idx: any) { return (() => setHoveredId(null))($event); }
function __vh_16($event: any, __r_13: any, idx: any) { return (() => handleBlockClick(__r_13.idx, __r_13.block.cacheable))($event); }
function __vf_17(__r_13: any, idx: any) { return (cn(
                    'h-full rounded-full transition-colors duration-200',
                    __r_13.block.cacheable ? 'cursor-pointer' : 'cursor-default',
                    __r_13.isCached
                      ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                      : __r_13.block.cacheable
                        ? 'bg-amber-500/55 dark:bg-amber-400/50'
                        : 'bg-zinc-400/60 dark:bg-zinc-500/55'
                  )); }
function __vf_18(__r_13: any, idx: any) { return (__agStyle({ width: `${__r_13.widthPct}%` }, { opacity: __r_13.dimmed ? 0.35 : 1 })); }
function __vlist_19() {
  return (PREFIX_BLOCKS || []).map((block: any, idx: number) => {
            const isCached = block.cacheable && idx < cachedPrefixCount.value;
            const isHovered = hoveredId.value === block.id;

            return { __br: 0, block, idx, isCached, isHovered };
          });
}
function __vf_20(__r_20: any, idx: any) { return (!__r_20.block.cacheable || isWarming.value); }
function __vh_21($event: any, __r_20: any, idx: any) { return (() => handleBlockClick(__r_20.idx, __r_20.block.cacheable))($event); }
function __vh_22($event: any, __r_20: any, idx: any) { return (() => setHoveredId(__r_20.block.id))($event); }
function __vh_23($event: any, __r_20: any, idx: any) { return (() => setHoveredId(null))($event); }
function __vf_24(__r_20: any, idx: any) { return (cn(
                  'flex flex-col px-2.5 py-2.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35',
                  __r_20.block.cacheable ? 'cursor-pointer' : 'cursor-default',
                  __r_20.isHovered && 'bg-[var(--surface-hover)]'
                )); }
function __vf_25(__r_20: any, idx: any) { return (cn(
                      'inline-flex items-center rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium tracking-[0.02em] uppercase',
                      __r_20.isCached
                        ? 'bg-emerald-500/[0.11] text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-400'
                        : __r_20.block.cacheable
                          ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )); }
function __vf_26(__r_20: any, idx: any) { return (__r_20.isCached ? 'Hit' : __r_20.block.cacheable ? 'Miss' : 'Live'); }
function __vf_27(__r_20: any, idx: any) { return ((__r_20.block.tokens / 1000).toFixed(1)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Layers class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"></Layers><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Context Cache Inspector
            </span><span :class="__vf_1()" :style="__vf_2()"><template v-if="isWarming"><RaySpinner :size="__vf_3()"></RaySpinner><ShimmerText active>Warming prefix</ShimmerText></template><template v-else><template v-if="__vf_4()"><DrawCheckCircle checked :size="__vf_5()" class="bg-emerald-500 dark:bg-emerald-500"></DrawCheckCircle><span class="font-mono-num">TTL {{ __vf_6() }}</span></template><template v-else>{{ __vf_7() }}</template></template></span></div><div class="flex items-center gap-1.5"><template v-if="isFullyWarm"><Button size="xs" variant="danger" @click="handleInvalidate($event)"><Flame class="h-3 w-3"></Flame>Invalidate
              </Button></template><template v-else><template v-if="__vf_8()"><Button size="xs" variant="ghost" @click="handleInvalidate($event)">Invalidate
                  </Button></template><Button size="xs" variant="sky" :disabled="isWarming" @click="handleWarm($event)"><template v-if="isWarming"><RaySpinner :size="__vf_9()"></RaySpinner></template><template v-else><Zap class="h-3 w-3"></Zap></template>Warm cache
                </Button></template></div></div><div class="mb-3.5 flex flex-wrap items-end justify-between gap-3"><div><div class="flex items-baseline gap-1.5"><span class="text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]"><AnimatedCount :value="hitRatePct" suffix="%"></AnimatedCount></span><span class="text-[12px] text-[var(--fg-subtle)]">prefix hit rate</span></div><div class="font-mono-num mt-0.5 flex items-center gap-2 text-[11px] text-[var(--fg-muted)]"><span class="inline-flex items-center gap-1"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span><AnimatedCount :value="__vf_10()" suffix="k cached"></AnimatedCount></span><span class="text-[var(--fg-subtle)]">·</span><span class="inline-flex items-center gap-1 text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full bg-zinc-400 dark:bg-zinc-500"></span><AnimatedCount :value="__vf_11()" suffix="k uncached"></AnimatedCount></span></div></div><div class="text-right"><div class="flex items-baseline justify-end gap-1.5"><span class="rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">−90% prefix
              </span><span class="text-[15px] font-medium tracking-[-0.02em] text-[var(--fg)]"><AnimatedCost :value="savedPerTurn"></AnimatedCost></span><span class="text-[11px] text-[var(--fg-subtle)]">saved</span></div><div class="font-mono-num mt-0.5 text-[11px] text-[var(--fg-subtle)]"><AnimatedCost :value="effectiveCost"></AnimatedCost>/ turn · 98.0k prompt
            </div></div></div><div class="flex h-[9px] w-full gap-[2px] overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]"><template v-for="(__r_13, idx) in __vlist_12()" :key="idx"><Tooltip :content="__vf_13(__r_13, idx)"><div @mouseenter="__vh_14($event, __r_13, idx)" @mouseleave="__vh_15($event, __r_13, idx)" @click="__vh_16($event, __r_13, idx)" :class="__vf_17(__r_13, idx)" :style="__vf_18(__r_13, idx)"></div></Tooltip></template></div><div class="surface-inset mt-3.5 grid grid-cols-1 divide-y divide-[var(--hairline)] overflow-hidden sm:grid-cols-5 sm:divide-x sm:divide-y-0"><template v-for="(__r_20, idx) in __vlist_19()" :key="idx"><button type="button" :disabled="__vf_20(__r_20, idx)" @click="__vh_21($event, __r_20, idx)" @mouseenter="__vh_22($event, __r_20, idx)" @mouseleave="__vh_23($event, __r_20, idx)" :class="__vf_24(__r_20, idx)"><div class="flex items-center justify-between gap-1"><span :class="__vf_25(__r_20, idx)">{{ __vf_26(__r_20, idx) }}</span><span class="font-mono-code text-[9.5px] text-[var(--fg-subtle)]">#{{ __r_20.block.hash }}</span></div><span class="mt-1.5 truncate text-[11.5px] font-medium text-[var(--fg)]">{{ __r_20.block.label }}</span><span class="font-mono-num mt-0.5 text-[11px] text-[var(--fg-muted)]">{{ __vf_27(__r_20, idx) }}k tok
                </span></button></template></div></div>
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
.p-5 { padding:20px }
.mb-4 { margin-bottom:16px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-emerald-600 { color:#059669 }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.rounded-\[5px\] { border-radius:5px }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1\.5px\] { padding-top:1.5px;padding-bottom:1.5px }
.text-\[10\.5px\] { font-size:10.5px }
.bg-sky-500\/\[0\.09\] { background-color:#0ea5e9 }
.text-sky-600 { color:#0284c7 }
.bg-emerald-500\/\[0\.09\] { background-color:#10b981 }
.text-emerald-700 { color:#047857 }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.bg-emerald-500 { background-color:#10b981 }
.gap-1\.5 { gap:6px }
.h-3 { height:12px }
.w-3 { width:12px }
.mb-3\.5 { margin-bottom:14px }
.items-end { align-items:flex-end }
.gap-3 { gap:12px }
.items-baseline { align-items:baseline }
.text-\[22px\] { font-size:22px }
.tracking-\[-0\.03em\] { letter-spacing:-0.03em }
.text-\[12px\] { font-size:12px }
.mt-0\.5 { margin-top:2px }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.h-1\.5 { height:6px }
.w-1\.5 { width:6px }
.rounded-full { border-radius:9999px }
.bg-zinc-400 { background-color:#a1a1aa }
.text-right { text-align:right }
.justify-end { justify-content:flex-end }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-\[10px\] { font-size:10px }
.text-\[15px\] { font-size:15px }
.tracking-\[-0\.02em\] { letter-spacing:-0.02em }
.h-\[9px\] { height:9px }
.w-full { width:100% }
.gap-\[2px\] { gap:2px }
.overflow-hidden { overflow:hidden }
.p-\[1\.5px\] { padding:1.5px }
</style>
