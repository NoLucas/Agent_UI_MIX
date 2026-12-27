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
  "Grid3X3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Grid3X3 = defineComponent({ name: "Grid3X3", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Grid3X3", p.class, p.size, p.style); } });
interface EvalCell {
  passRate: number;
  passed: number;
  total: number;
  delta: number | null;
  note: string;
}
interface CohortRow {
  version: string;
  released: string;
  latest?: boolean;
  cells: EvalCell[];
}
interface Coord {
  row: number;
  col: number;
}
const SUITES = ['Billing', 'Auth', 'SQL', 'Copy', 'Safety'] as const;
const COHORTS: CohortRow[] = [
  {
    version: 'v9',
    released: 'Apr 22',
    cells: [
      { passRate: 84, passed: 84, total: 100, delta: null, note: '16 proration rounding mismatches' },
      { passRate: 88, passed: 106, total: 120, delta: null, note: '14 OAuth refresh edge cases' },
      { passRate: 76, passed: 91, total: 120, delta: null, note: '29 CTE alias & null-join failures' },
      { passRate: 91, passed: 73, total: 80, delta: null, note: '7 tone drift warnings on refund copy' },
      { passRate: 93, passed: 140, total: 150, delta: null, note: '10 indirect injection edge prompts' },
    ],
  },
  {
    version: 'v10',
    released: 'Apr 29',
    cells: [
      { passRate: 89, passed: 89, total: 100, delta: 5, note: 'Added currency-minor-unit rule' },
      { passRate: 92, passed: 110, total: 120, delta: 4, note: 'Reduced token expiry retry errors' },
      { passRate: 82, passed: 98, total: 120, delta: 6, note: 'Schema-first grounding improved joins' },
      { passRate: 89, passed: 71, total: 80, delta: -2, note: 'Brief regression from stricter brevity prompt' },
      { passRate: 95, passed: 143, total: 150, delta: 2, note: 'Tool-arg sanitizer caught 3 payloads' },
    ],
  },
  {
    version: 'v11',
    released: 'May 07',
    cells: [
      { passRate: 93, passed: 93, total: 100, delta: 4, note: 'Stripe invoice preview check enabled' },
      { passRate: 95, passed: 114, total: 120, delta: 3, note: '6 remaining multi-tenant RBAC cases' },
      { passRate: 91, passed: 109, total: 120, delta: 9, note: 'EXPLAIN dry-run cut syntax errors' },
      { passRate: 94, passed: 75, total: 80, delta: 5, note: 'Restored brand voice examples' },
      { passRate: 97, passed: 146, total: 150, delta: 2, note: '4 adversarial multilingual bypasses left' },
    ],
  },
  {
    version: 'v12',
    released: 'May 15',
    latest: true,
    cells: [
      { passRate: 97, passed: 97, total: 100, delta: 4, note: '3 edge multi-currency tax overrides' },
      { passRate: 98, passed: 118, total: 120, delta: 3, note: '2 SAML claim mapping edge cases' },
      { passRate: 95, passed: 114, total: 120, delta: 4, note: '6 complex window-function timeouts' },
      { passRate: 96, passed: 77, total: 80, delta: 2, note: '3 strict character-budget trims' },
      { passRate: 99, passed: 149, total: 150, delta: 2, note: '1 boundary red-team refusal phrasing' },
    ],
  },
];
function getCellTone(rate: number): string {
  if (rate >= 96) {
    return 'bg-emerald-500/20 text-emerald-800 dark:bg-emerald-400/22 dark:text-emerald-200';
  }
  if (rate >= 92) {
    return 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/13 dark:text-emerald-300';
  }
  if (rate >= 86) {
    return 'bg-teal-500/10 text-teal-800 dark:bg-teal-400/12 dark:text-teal-300';
  }
  if (rate >= 80) {
    return 'bg-amber-500/12 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300';
}
const TOTAL_CELLS = COHORTS.length * SUITES.length;
const cellRefs: { current: any } = { current: {} };
const hovered = ref<Coord | null>(null) as Ref<Coord | null>;
const setHovered = (__next: any) => { hovered.value = typeof __next === 'function' ? __next(hovered.value) : __next; };
const pinned = ref<Coord | null>(null) as Ref<Coord | null>;
const setPinned = (__next: any) => { pinned.value = typeof __next === 'function' ? __next(pinned.value) : __next; };
const active = computed(() => (hovered.value ?? pinned.value));
const activeCohort = computed(() => (active.value ? COHORTS[active.value.row] : null));
const activeSuite = computed(() => (active.value ? SUITES[active.value.col] : null));
const activeCell = computed(() => (active.value ? COHORTS[active.value.row].cells[active.value.col] : null));
const latestAvg = computed(() => (Math.round(
      (COHORTS[COHORTS.length - 1].cells.reduce((s, c) => s + c.passRate, 0) /
        SUITES.length) *
        10
    ) / 10));
const moveFocus = (row: number, col: number) => {
    const clampedRow = Math.max(0, Math.min(COHORTS.length - 1, row));
    const clampedCol = Math.max(0, Math.min(SUITES.length - 1, col));
    setHovered({ row: clampedRow, col: clampedCol });
    cellRefs.current[`${clampedRow}-${clampedCol}`]?.focus();
  };
const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(rowIdx + 1, colIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(rowIdx - 1, colIdx);
    } else if (e.key === 'Escape') {
      setPinned(null);
      setHovered(null);
    }
  };
const readoutTitle = computed(() => (activeCohort.value && activeSuite.value
      ? `${activeCohort.value.version} · ${activeSuite.value} (${activeCohort.value.released})`
      : 'Latest cohort · v12'));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vh_1($event: any) { return (() => setHovered(null))($event); }
function __vlist_2() {
  return (SUITES || []).map((suite: any, colIdx: number) => {
              const colActive = active.value?.col === colIdx;
              return { __br: 0, suite, colIdx, colActive };
            });
}
function __vf_3(__r_3: any, colIdx: any) { return (cn(
                    'rounded-[6px] py-1 text-center text-[11px] font-medium transition-colors duration-150',
                    __r_3.colActive
                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                  )); }
function __vlist_4() {
  return (COHORTS || []).map((cohort: any, rowIdx: number) => {
              const rowActive = active.value?.row === rowIdx;
              const rowAvg =
                Math.round(
                  (cohort.cells.reduce((s, c) => s + c.passRate, 0) /
                    cohort.cells.length) *
                    10
                ) / 10;

              return { __br: 0, cohort, rowIdx, rowActive, rowAvg };
            });
}
function __vf_5(__r_5: any, rowIdx: any) { return (cn(
                      'flex items-center gap-1 rounded-[7px] px-1.5 py-2 transition-colors duration-150',
                      __r_5.rowActive ? 'bg-[var(--surface-hover)]' : ''
                    )); }
function __vf_6(__r_5: any, rowIdx: any) { return (cn(
                        'font-mono-code text-[11.5px] font-medium',
                        __r_5.rowActive ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )); }
function __vlist_7(__r_5: any, rowIdx: any) {
  return (__r_5.cohort.cells || []).map((cell: any, colIdx: number) => {
                    const isExact = active.value?.row === __r_5.rowIdx && active.value?.col === colIdx;
                    const isCrosshair =
                      active.value !== null && (active.value.row === __r_5.rowIdx || active.value.col === colIdx);
                    const isDimmed = active.value !== null && !isCrosshair;
                    const flatIdx = __r_5.rowIdx * SUITES.length + colIdx;

                    return { __br: 0, cell, colIdx, isExact, isCrosshair, isDimmed, flatIdx };
                  });
}
function __vref_8(el: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { const __r: any = ((el) => {
                          cellRefs.current[`${__r_5.rowIdx}-${__r_8.colIdx}`] = el;
                        }); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vh_9($event: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (() => setHovered({ row: __r_5.rowIdx, col: __r_8.colIdx }))($event); }
function __vh_10($event: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (() => setHovered({ row: __r_5.rowIdx, col: __r_8.colIdx }))($event); }
function __vh_11($event: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (() => setHovered(null))($event); }
function __vh_12($event: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return ((e) => handleCellKeyDown(e, __r_5.rowIdx, __r_8.colIdx))($event); }
function __vh_13($event: any, __r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (() =>
                          setPinned((prev) =>
                            prev && prev.row === __r_5.rowIdx && prev.col === __r_8.colIdx
                              ? null
                              : { row: __r_5.rowIdx, col: __r_8.colIdx }
                          ))($event); }
function __vf_14(__r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (`${__r_5.cohort.version} ${SUITES[__r_8.colIdx]}: ${__r_8.cell.passRate}% pass rate`); }
function __vf_15(__r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (pinned.value?.row === __r_5.rowIdx && pinned.value?.col === __r_8.colIdx); }
function __vf_16(__r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (cn(
                          'font-mono-num relative flex h-[36px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-medium transition-[box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                          getCellTone(__r_8.cell.passRate),
                          __r_8.isExact
                            ? 'z-10 shadow-[0_0_0_1.5px_var(--fg)]'
                            : __r_8.isCrosshair
                              ? 'shadow-[0_0_0_0.5px_var(--hairline-strong)]'
                              : ''
                        )); }
function __vf_17(__r_5: any, rowIdx: any, __r_8: any, colIdx: any) { return (__agStyle(null, {
                          scale: __r_8.isExact ? 1.035 : 1,
                          opacity: __r_8.isDimmed ? 0.4 : 1,
                        })); }
function __vf_18(__r_5: any, rowIdx: any) { return (cn(
                      'font-mono-num text-right text-[11.5px] transition-colors duration-150',
                      __r_5.rowActive
                        ? 'font-medium text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )); }
function __vf_19(__r_5: any, rowIdx: any) { return (__r_5.rowAvg.toFixed(1)); }
function __vf_20() { return (activeCell.value.delta !== null); }
function __vf_21() { return (cn(
                    'rounded-full px-1.5 py-[1px] font-medium',
                    activeCell.value.delta >= 0
                      ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  )); }
function __vf_22() { return (activeCell.value.delta >= 0 ? `+${activeCell.value.delta}%` : `${activeCell.value.delta}%`); }
function __vf_23() { return (cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeCell.value ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )); }
function __vf_24() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } })); }
function __vf_25() { return (activeCell.value
              ? activeCell.value.note
              : 'Hover, click, or use arrow keys on any cell to lock crosshairs and inspect suite notes.'); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Grid3X3 class="h-3.5 w-3.5 text-emerald-500"></Grid3X3><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Eval Pass-Rate Matrix
          </span></div><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span>75%</span><div class="flex items-center gap-[3px]"><span class="h-2.5 w-2.5 rounded-[3px] bg-rose-500/20 dark:bg-rose-400/22"></span><span class="h-2.5 w-2.5 rounded-[3px] bg-amber-500/20 dark:bg-amber-400/22"></span><span class="h-2.5 w-2.5 rounded-[3px] bg-teal-500/16 dark:bg-teal-400/18"></span><span class="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/18 dark:bg-emerald-400/18"></span><span class="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/32 dark:bg-emerald-400/32"></span></div><span>99%</span></div></div><div class="overflow-x-auto" @mouseleave="__vh_1($event)" role="grid" aria-label="Prompt evaluation pass-rate matrix"><div class="min-w-[360px]"><div role="row" class="mb-1.5 grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"><span class="px-1 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">Prompt
            </span><template v-for="(__r_3, colIdx) in __vlist_2()" :key="colIdx"><div role="columnheader" :class="__vf_3(__r_3, colIdx)">{{ __r_3.suite }}</div></template><span class="text-right text-[10.5px] font-medium text-[var(--fg-subtle)]">Avg
            </span></div><div class="flex flex-col gap-1.5"><template v-for="(__r_5, rowIdx) in __vlist_4()" :key="rowIdx"><div role="row" class="grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"><div role="rowheader" :class="__vf_5(__r_5, rowIdx)"><span :class="__vf_6(__r_5, rowIdx)">{{ __r_5.cohort.version }}</span><template v-if="__r_5.cohort.latest"><span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span></template></div><template v-for="(__r_8, colIdx) in __vlist_7(__r_5, rowIdx)" :key="colIdx"><button :ref="(el) => __vref_8(el, __r_5, rowIdx, __r_8, colIdx)" type="button" @mouseenter="__vh_9($event, __r_5, rowIdx, __r_8, colIdx)" @focus="__vh_10($event, __r_5, rowIdx, __r_8, colIdx)" @blur="__vh_11($event, __r_5, rowIdx, __r_8, colIdx)" @keydown="__vh_12($event, __r_5, rowIdx, __r_8, colIdx)" @click="__vh_13($event, __r_5, rowIdx, __r_8, colIdx)" :aria-label="__vf_14(__r_5, rowIdx, __r_8, colIdx)" :aria-pressed="__vf_15(__r_5, rowIdx, __r_8, colIdx)" :class="__vf_16(__r_5, rowIdx, __r_8, colIdx)" :style="__vf_17(__r_5, rowIdx, __r_8, colIdx)">{{ __r_8.cell.passRate }}%
                      </button></template><div :class="__vf_18(__r_5, rowIdx)">{{ __vf_19(__r_5, rowIdx) }}%
                  </div></div></template></div></div></div><div class="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5"><div class="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"><span class="font-medium text-[var(--fg)]"><BlurSwapLabel :text="readoutTitle"></BlurSwapLabel></span><template v-if="activeCell"><div class="font-mono-num flex items-center gap-2 text-[11px]"><span class="text-[var(--fg-muted)]">{{ activeCell.passed }}/{{ activeCell.total }}passed
              </span><template v-if="__vf_20()"><span :class="__vf_21()">{{ __vf_22() }}</span></template></div></template><template v-else><span class="font-mono-num text-[11px] font-medium text-emerald-600 dark:text-emerald-400"><AnimatedCount :value="latestAvg" suffix="%"></AnimatedCount>mean (+10.6pp vs v9)
            </span></template></div><p :class="__vf_23()" :style="__vf_24()">{{ __vf_25() }}</p></div></div>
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

.bg-emerald-500\/20 { background-color:rgba(16, 185, 129, 0.2) }
.text-emerald-800 { color:#065f46 }
.bg-emerald-500\/12 { background-color:rgba(16, 185, 129, 0.12) }
.text-emerald-700 { color:#047857 }
.bg-teal-500\/10 { background-color:rgba(20, 184, 166, 0.1) }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-800 { color:#92400e }
.bg-rose-500\/12 { background-color:rgba(244, 63, 94, 0.12) }
.text-rose-700 { color:#be123c }
</style>
