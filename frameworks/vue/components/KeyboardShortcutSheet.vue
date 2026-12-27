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
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Keyboard": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const CheckCircle2 = defineComponent({ name: "CheckCircle2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("CheckCircle2", p.class, p.size, p.style); } });
const Compass = defineComponent({ name: "Compass", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Compass", p.class, p.size, p.style); } });
const Keyboard = defineComponent({ name: "Keyboard", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Keyboard", p.class, p.size, p.style); } });
const SlidersHorizontal = defineComponent({ name: "SlidersHorizontal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("SlidersHorizontal", p.class, p.size, p.style); } });
type ShortcutCategory = 'Navigation' | 'Agent Control' | 'Review';
type CategoryFilter = 'All' | ShortcutCategory;
interface ShortcutDef {
  id: string;
  category: ShortcutCategory;
  label: string;
  keys: string[];
  matchKey: string;
  requireMod?: boolean;
}
const SHORTCUTS: ShortcutDef[] = [
  {
    id: 'cmd-palette',
    category: 'Navigation',
    label: 'Command palette',
    keys: ['⌘', 'K'],
    matchKey: 'k',
    requireMod: true,
  },
  {
    id: 'next-node',
    category: 'Navigation',
    label: 'Next agent node',
    keys: ['J'],
    matchKey: 'j',
  },
  {
    id: 'prev-node',
    category: 'Navigation',
    label: 'Previous agent node',
    keys: ['K'],
    matchKey: 'k',
  },
  {
    id: 'focus-filter',
    category: 'Navigation',
    label: 'Filter runs & logs',
    keys: ['/'],
    matchKey: '/',
  },
  {
    id: 'pause-resume',
    category: 'Agent Control',
    label: 'Pause / resume run',
    keys: ['P'],
    matchKey: 'p',
  },
  {
    id: 'steer-note',
    category: 'Agent Control',
    label: 'Queue steering note',
    keys: ['S'],
    matchKey: 's',
  },
  {
    id: 'retry-step',
    category: 'Agent Control',
    label: 'Retry failed tool call',
    keys: ['R'],
    matchKey: 'r',
  },
  {
    id: 'rollback',
    category: 'Agent Control',
    label: 'Rollback checkpoint',
    keys: ['X'],
    matchKey: 'x',
  },
  {
    id: 'approve-gate',
    category: 'Review',
    label: 'Approve tool gate',
    keys: ['A'],
    matchKey: 'a',
  },
  {
    id: 'reject-gate',
    category: 'Review',
    label: 'Reject with note',
    keys: ['D'],
    matchKey: 'd',
  },
  {
    id: 'toggle-diff',
    category: 'Review',
    label: 'Toggle inline diff',
    keys: ['F'],
    matchKey: 'f',
  },
  {
    id: 'copy-trace',
    category: 'Review',
    label: 'Copy trace link',
    keys: ['C'],
    matchKey: 'c',
  },
];
const CATEGORIES: ShortcutCategory[] = ['Navigation', 'Agent Control', 'Review'];
const FILTER_TABS: CategoryFilter[] = ['All', 'Navigation', 'Agent Control', 'Review'];
function categoryIcon(category: ShortcutCategory) {
  switch (category) {
    case 'Navigation':
      return Compass;
    case 'Agent Control':
      return SlidersHorizontal;
    case 'Review':
      return CheckCircle2;
  }
}
const clearTimerRef: { current: any } = { current: null };
const filter = ref<CategoryFilter>('All') as Ref<CategoryFilter>;
const setFilter = (__next: any) => { filter.value = typeof __next === 'function' ? __next(filter.value) : __next; };
const litId = ref<string | null>(null) as Ref<string | null>;
const setLitId = (__next: any) => { litId.value = typeof __next === 'function' ? __next(litId.value) : __next; };
const lastTriggered = ref<ShortcutDef | null>(null) as Ref<ShortcutDef | null>;
const setLastTriggered = (__next: any) => { lastTriggered.value = typeof __next === 'function' ? __next(lastTriggered.value) : __next; };
const illuminate = (shortcut: ShortcutDef) => {
    setLitId(shortcut.id);
    setLastTriggered(shortcut);

    if (clearTimerRef.current !== null) {
      clearTimeout(clearTimerRef.current);
    }
    clearTimerRef.current = setTimeout(() => {
      setLitId(null);
      clearTimerRef.current = null;
    }, 680);
  };
const visibleCategories = computed(() => (filter.value === 'All' ? CATEGORIES : CATEGORIES.filter((cat) => cat === filter.value)));
watchEffect((onCleanup) => {
  void ([illuminate]); const __cleanup = (() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      const hasMod = e.metaKey || e.ctrlKey;

      const matched = SHORTCUTS.find((s) => {
        if (s.requireMod) {
          return hasMod && !e.altKey && s.matchKey === key;
        }
        return !hasMod && !e.altKey && s.matchKey === key;
      });

      if (matched) {
        if (matched.requireMod && key === 'k') {
          e.preventDefault();
        }
        illuminate(matched);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (clearTimerRef.current !== null) {
        clearTimeout(clearTimerRef.current);
      }
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] transition-colors duration-200',
                    litId.value === lastTriggered.value.id
                      ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
                  )); }
function __vf_2() { return (__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })); }
function __vf_3(k: any, __idx_3: any) { return (cn(
                          'h-[16px] min-w-[16px] text-[9.5px]',
                          litId.value === lastTriggered.value.id &&
                            'bg-sky-500/15 text-sky-700 shadow-[0_0_0_0.5px_rgba(14,165,233,0.4)] dark:text-sky-300'
                        )); }
function __vf_4() { return (__agStyle(null, { opacity: 1 })); }
function __vlist_5() {
  return (FILTER_TABS || []).map((tab: any, __idx: number) => {
            const active = filter.value === tab;
            return { __br: 0, tab, active, __idx };
          });
}
function __vh_6($event: any, __r_6: any, __idx_6: any) { return (() => setFilter(__r_6.tab))($event); }
function __vf_7(__r_6: any, __idx_6: any) { return (cn(
                  'relative cursor-pointer rounded-[7px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_6.active
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )); }
function __vf_8() { return (cn(
            'surface-inset grid overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]',
            visibleCategories.value.length === 1
              ? 'grid-cols-1'
              : 'grid-cols-1 divide-y divide-[var(--hairline)] md:grid-cols-3 md:divide-x md:divide-y-0'
          )); }
function __vlist_9() {
  return (visibleCategories.value || []).map((category: any, __idx: number) => {
            const Icon = categoryIcon(category);
            const items = SHORTCUTS.filter((s) => s.category === category);
            return { __br: 0, category, Icon, items, __idx };
          });
}
function __vlist_10(__r_10: any, __idx_10: any) {
  return (__r_10.items || []).map((item: any, __idx: number) => {
                    const isLit = litId.value === item.id;
                    return { __br: 0, item, isLit, __idx };
                  });
}
function __vh_11($event: any, __r_10: any, __idx_10: any, __r_11: any, __idx_11: any) { return (() => illuminate(__r_11.item))($event); }
function __vf_12(__r_10: any, __idx_10: any, __r_11: any, __idx_11: any) { return (cn(
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          __r_11.isLit
                            ? 'bg-sky-500/[0.08] text-[var(--fg)] dark:bg-sky-400/[0.11]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )); }
function __vf_13(__r_10: any, __idx_10: any, __r_11: any, __idx_11: any) { return (cn(
                            'truncate text-[11.5px] transition-colors duration-150',
                            __r_11.isLit ? 'font-medium text-[var(--fg)]' : ''
                          )); }
function __vf_14(__r_10: any, __idx_10: any, __r_11: any, __idx_11: any, keycap: any, __idx_14: any) { return (__agStyle(null, __r_11.isLit
                                  ? { scale: [1, 0.92, 1.05, 1] }
                                  : { scale: 1 })); }
function __vf_15(__r_10: any, __idx_10: any, __r_11: any, __idx_11: any, keycap: any, __idx_14: any) { return (cn(
                                  'h-[20px] min-w-[20px] px-1.5 text-[10.5px] transition-[background-color,color,box-shadow] duration-150',
                                  __r_11.isLit
                                    ? 'bg-sky-500/16 text-sky-700 shadow-[0_0_0_1px_rgba(14,165,233,0.45),0_2px_8px_-2px_rgba(14,165,233,0.28)] dark:bg-sky-400/20 dark:text-sky-200 dark:shadow-[0_0_0_1px_rgba(56,189,248,0.48),0_2px_10px_-2px_rgba(56,189,248,0.24)]'
                                    : 'bg-[var(--surface)]'
                                )); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Keyboard class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Keyboard><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Keyboard Shortcuts
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· Click any row or press key
            </span></div><div class="flex h-6 items-center"><template v-if="lastTriggered"><div :class="__vf_1()" :style="__vf_2()"><span class="max-w-[140px] truncate font-medium">{{ lastTriggered.label }}</span><span class="inline-flex items-center gap-0.5"><template v-for="(k, __idx_3) in lastTriggered.keys" :key="__idx_3"><Kbd :class="__vf_3(k, __idx_3)">{{ k }}</Kbd></template></span></div></template><template v-else><span class="font-mono-code text-[10.5px] text-[var(--fg-subtle)]" :style="__vf_4()">Try P · A · J · /
                </span></template></div></div><div class="mb-3.5 inline-flex w-fit flex-wrap items-center gap-0.5 rounded-[9px] bg-[var(--surface-subtle)] p-0.5 shadow-[var(--shadow-hairline)]"><template v-for="(__r_6, __idx_6) in __vlist_5()" :key="__idx_6"><button type="button" @click="__vh_6($event, __r_6, __idx_6)" :class="__vf_7(__r_6, __idx_6)"><template v-if="__r_6.active"><span class="pointer-events-none absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><span class="relative z-10">{{ __r_6.tab }}</span></button></template></div><div :class="__vf_8()"><template v-for="(__r_10, __idx_10) in __vlist_9()" :key="__idx_10"><div class="flex flex-col p-3"><div class="mb-2 flex items-center justify-between border-b border-[var(--hairline)] pb-2"><div class="flex items-center gap-1.5"><component :is="__r_10.Icon" class="h-3 w-3 text-[var(--fg-subtle)]"></component><span class="text-[11px] font-medium text-[var(--fg)]">{{ __r_10.category }}</span></div><span class="font-mono-num text-[10px] text-[var(--fg-subtle)]">{{ __r_10.items.length }}</span></div><div class="space-y-0.5"><template v-for="(__r_11, __idx_11) in __vlist_10(__r_10, __idx_10)" :key="__idx_11"><button type="button" @click="__vh_11($event, __r_10, __idx_10, __r_11, __idx_11)" :class="__vf_12(__r_10, __idx_10, __r_11, __idx_11)"><span :class="__vf_13(__r_10, __idx_10, __r_11, __idx_11)">{{ __r_11.item.label }}</span><span class="inline-flex shrink-0 items-center gap-1"><template v-for="(keycap, __idx_14) in __r_11.item.keys" :key="__idx_14"><span class="inline-flex" :style="__vf_14(__r_10, __idx_10, __r_11, __idx_11, keycap, __idx_14)"><Kbd :class="__vf_15(__r_10, __idx_10, __r_11, __idx_11, keycap, __idx_14)">{{ keycap }}</Kbd></span></template></span></button></template></div></div></template></div></div>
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
.mb-3\.5 { margin-bottom:14px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.h-6 { height:24px }
</style>
