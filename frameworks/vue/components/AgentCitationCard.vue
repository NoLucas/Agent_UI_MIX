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
  "BookOpen": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ExternalLink": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const BookOpen = defineComponent({ name: "BookOpen", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("BookOpen", p.class, p.size, p.style); } });
const ExternalLink = defineComponent({ name: "ExternalLink", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ExternalLink", p.class, p.size, p.style); } });
const Globe = defineComponent({ name: "Globe", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Globe", p.class, p.size, p.style); } });
interface CitationSource {
  id: 1 | 2 | 3;
  title: string;
  domain: string;
  section: string;
  excerptPrefix: string;
  excerptHighlight: string;
  excerptSuffix: string;
  relevance: number;
}
const SOURCES: CitationSource[] = [
  {
    id: 1,
    title: 'Stripe Billing — Proration & Mid-Cycle Plan Changes',
    domain: 'docs.stripe.com',
    section: '§ Subscriptions / Prorations',
    excerptPrefix: 'When a subscription moves to a lower seat count mid-period, ',
    excerptHighlight: 'unused time is credited as a prorated invoice line item',
    excerptSuffix: ' calculated to the exact second of the plan update.',
    relevance: 98,
  },
  {
    id: 2,
    title: 'Acme Enterprise MSA — Amendment 4.2 (Seat True-Downs)',
    domain: 'vault.acme.internal',
    section: '§4.2 Billing Adjustments',
    excerptPrefix: 'Annual Enterprise accounts may reduce committed seats once per term; ',
    excerptHighlight: 'credits above $500 require finance sign-off before issuance',
    excerptSuffix: ' to preserve revenue recognition schedules.',
    relevance: 95,
  },
  {
    id: 3,
    title: 'Checkout Idempotency & Webhook Reconciliation Guide',
    domain: 'engineering.acme.dev',
    section: 'Runbook #19',
    excerptPrefix: 'Attach a deterministic key derived from org and invoice ID so ',
    excerptHighlight: 'automatic retries never emit duplicate credit notes',
    excerptSuffix: ' during transient gateway timeouts.',
    relevance: 92,
  },
];
const pinnedId = ref<1 | 2 | 3>(1) as Ref<1 | 2 | 3>;
const setPinnedId = (__next: any) => { pinnedId.value = typeof __next === 'function' ? __next(pinnedId.value) : __next; };
const hoveredId = ref<1 | 2 | 3 | null>(null) as Ref<1 | 2 | 3 | null>;
const setHoveredId = (__next: any) => { hoveredId.value = typeof __next === 'function' ? __next(hoveredId.value) : __next; };
const citationCopyText = computed(() => ((`[${activeSource.value.id}] ${activeSource.value.title} (${activeSource.value.domain}, ${activeSource.value.section}): "${activeSource.value.excerptPrefix}${activeSource.value.excerptHighlight}${activeSource.value.excerptSuffix}"`)));
const activeId = computed(() => (hoveredId.value ?? pinnedId.value));
const activeSource = computed(() => (SOURCES.find((s) => s.id === activeId.value) ?? SOURCES[0]));
const renderPill = (id: 1 | 2 | 3) => {
    const active = activeId.value === id;
    const pinned = pinnedId.value === id;
    return (
      h("button", { "type": "button", "onMouseEnter": () => setHoveredId(id), "onMouseLeave": () => setHoveredId(null), "onFocus": () => setHoveredId(id), "onBlur": () => setHoveredId(null), "onClick": () => setPinnedId(id), "aria-label": `Inspect citation ${id}`, "aria-pressed": pinned, class: cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        ) }, ["[", id, "] "])
    );
  };
const claimClass = (id: 1 | 2 | 3) =>
    cn(
      'rounded-[4px] px-0.5 transition-colors duration-150',
      activeId.value === id
        ? 'bg-sky-500/[0.11] text-[var(--fg)] dark:bg-sky-400/[0.15]'
        : 'text-[var(--fg)]'
    );
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vlist_1() {
  return (SOURCES || []).map((src: any, __idx: number) => {
              const active = activeId.value === src.id;
              return { __br: 0, src, active, __idx };
            });
}
function __vh_2($event: any, __r_2: any, __idx_2: any) { return (() => setHoveredId(__r_2.src.id))($event); }
function __vh_3($event: any, __r_2: any, __idx_2: any) { return (() => setHoveredId(null))($event); }
function __vh_4($event: any, __r_2: any, __idx_2: any) { return (() => setPinnedId(__r_2.src.id))($event); }
function __vf_5(__r_2: any, __idx_2: any) { return (cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors duration-150',
                    __r_2.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_6() { return (claimClass(1)); }
function __vrh_7() {
  const id: any = (1);
  const active = activeId.value === id;
  const pinned = pinnedId.value === id;
  return { id, active, pinned };
}
function __vh_8($event: any, __vr_8: any) { return (() => setHoveredId(__vr_8.id))($event); }
function __vh_9($event: any, __vr_8: any) { return (() => setHoveredId(null))($event); }
function __vh_10($event: any, __vr_8: any) { return (() => setHoveredId(__vr_8.id))($event); }
function __vh_11($event: any, __vr_8: any) { return (() => setHoveredId(null))($event); }
function __vh_12($event: any, __vr_8: any) { return (() => setPinnedId(__vr_8.id))($event); }
function __vf_13(__vr_8: any) { return (`Inspect citation ${__vr_8.id}`); }
function __vf_14(__vr_8: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __vr_8.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
function __vf_15() { return (' '); }
function __vf_16() { return (claimClass(2)); }
function __vrh_17() {
  const id: any = (2);
  const active = activeId.value === id;
  const pinned = pinnedId.value === id;
  return { id, active, pinned };
}
function __vh_18($event: any, __vr_18: any) { return (() => setHoveredId(__vr_18.id))($event); }
function __vh_19($event: any, __vr_18: any) { return (() => setHoveredId(null))($event); }
function __vh_20($event: any, __vr_18: any) { return (() => setHoveredId(__vr_18.id))($event); }
function __vh_21($event: any, __vr_18: any) { return (() => setHoveredId(null))($event); }
function __vh_22($event: any, __vr_18: any) { return (() => setPinnedId(__vr_18.id))($event); }
function __vf_23(__vr_18: any) { return (`Inspect citation ${__vr_18.id}`); }
function __vf_24(__vr_18: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __vr_18.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
function __vf_25() { return (' '); }
function __vf_26() { return (claimClass(3)); }
function __vrh_27() {
  const id: any = (3);
  const active = activeId.value === id;
  const pinned = pinnedId.value === id;
  return { id, active, pinned };
}
function __vh_28($event: any, __vr_28: any) { return (() => setHoveredId(__vr_28.id))($event); }
function __vh_29($event: any, __vr_28: any) { return (() => setHoveredId(null))($event); }
function __vh_30($event: any, __vr_28: any) { return (() => setHoveredId(__vr_28.id))($event); }
function __vh_31($event: any, __vr_28: any) { return (() => setHoveredId(null))($event); }
function __vh_32($event: any, __vr_28: any) { return (() => setPinnedId(__vr_28.id))($event); }
function __vf_33(__vr_28: any) { return (`Inspect citation ${__vr_28.id}`); }
function __vf_34(__vr_28: any) { return (cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          __vr_28.active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )); }
function __vf_35() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><BookOpen class="h-3.5 w-3.5 text-[var(--fg-muted)]"></BookOpen><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Grounded Answer
            </span></div><div class="flex items-center gap-1"><template v-for="(__r_2, __idx_2) in __vlist_1()" :key="__idx_2"><button type="button" @mouseenter="__vh_2($event, __r_2, __idx_2)" @mouseleave="__vh_3($event, __r_2, __idx_2)" @click="__vh_4($event, __r_2, __idx_2)" :class="__vf_5(__r_2, __idx_2)"><template v-if="__r_2.active"><span class="absolute inset-0 rounded-[6px] bg-[var(--surface-muted)]"></span></template><span class="relative z-10">[{{ __r_2.src.id }}]</span></button></template></div></div><p class="text-[12.5px] leading-[1.68] text-[var(--fg-muted)]"><span :class="__vf_6()">Downgrading seats mid-cycle generates an exact-second prorated credit line item on the
            customer&amp;apos;s upcoming statement
          </span><template v-for="__vr_8 in [__vrh_7()]" :key="0"><button type="button" @mouseenter="__vh_8($event, __vr_8)" @mouseleave="__vh_9($event, __vr_8)" @focus="__vh_10($event, __vr_8)" @blur="__vh_11($event, __vr_8)" @click="__vh_12($event, __vr_8)" :aria-label="__vf_13(__vr_8)" :aria-pressed="__vr_8.pinned" :class="__vf_14(__vr_8)">[{{ __vr_8.id }}]
      </button></template>{{ __vf_15() }}<span :class="__vf_16()">Because this adjustment totals $1,180.00—above the $500 autonomous threshold—it requires
            human sign-off under Amendment 4.2 before posting
          </span><template v-for="__vr_18 in [__vrh_17()]" :key="0"><button type="button" @mouseenter="__vh_18($event, __vr_18)" @mouseleave="__vh_19($event, __vr_18)" @focus="__vh_20($event, __vr_18)" @blur="__vh_21($event, __vr_18)" @click="__vh_22($event, __vr_18)" :aria-label="__vf_23(__vr_18)" :aria-pressed="__vr_18.pinned" :class="__vf_24(__vr_18)">[{{ __vr_18.id }}]
      </button></template>{{ __vf_25() }}<span :class="__vf_26()">Once approved, passing a deterministic org-and-invoice idempotency key ensures retries
            cannot issue duplicate credit notes
          </span><template v-for="__vr_28 in [__vrh_27()]" :key="0"><button type="button" @mouseenter="__vh_28($event, __vr_28)" @mouseleave="__vh_29($event, __vr_28)" @focus="__vh_30($event, __vr_28)" @blur="__vh_31($event, __vr_28)" @click="__vh_32($event, __vr_28)" :aria-label="__vf_33(__vr_28)" :aria-pressed="__vr_28.pinned" :class="__vf_34(__vr_28)">[{{ __vr_28.id }}]
      </button></template></p><div class="relative mt-3.5 min-h-[126px] rounded-[10px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]"><div class="absolute top-3 right-3 flex items-center gap-1.5"><span class="font-mono-num inline-flex items-center rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"><AnimatedCount :value="activeSource.relevance" suffix="% match"></AnimatedCount></span><CopyMorphButton :text="citationCopyText" label="Cite" copiedLabel="Copied" size="xs"></CopyMorphButton></div><div class="flex flex-col justify-between" :style="__vf_35()"><div class="min-w-0 pr-36"><div class="flex items-center gap-1.5"><span class="font-mono-num inline-flex h-[17px] shrink-0 items-center rounded-[5px] bg-sky-500/12 px-1.5 text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">[{{ activeSource.id }}]
                  </span><span class="truncate text-[12px] font-medium text-[var(--fg)]">{{ activeSource.title }}</span></div><div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><Globe class="h-2.5 w-2.5 shrink-0"></Globe><span class="font-mono-code truncate">{{ activeSource.domain }}</span><span>·</span><span class="truncate">{{ activeSource.section }}</span><ExternalLink class="h-2.5 w-2.5 shrink-0 opacity-60"></ExternalLink></div></div><blockquote class="mt-2.5 border-l-2 border-sky-500/35 pl-2.5 text-[11.5px] leading-[1.55] text-[var(--fg-muted)]">“{{ activeSource.excerptPrefix }}<mark class="rounded-[3px] bg-sky-500/12 px-0.5 text-[var(--fg)] dark:bg-sky-400/18">{{ activeSource.excerptHighlight }}</mark>{{ activeSource.excerptSuffix }}”
              </blockquote></div></div></div>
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

.relative { position:relative }
.mt-3\.5 { margin-top:14px }
.min-h-\[126px\] { min-height:126px }
.rounded-\[10px\] { border-radius:10px }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.p-3\.5 { padding:14px }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.absolute { position:absolute }
.top-3 { top:12px }
.right-3 { right:12px }
.flex { display:flex }
.items-center { align-items:center }
.gap-1\.5 { gap:6px }
.inline-flex { display:inline-flex }
.rounded-\[5px\] { border-radius:5px }
.bg-emerald-500\/\[0\.09\] { background-color:#10b981 }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[2px\] { padding-top:2px;padding-bottom:2px }
.text-\[10\.5px\] { font-size:10.5px }
.font-medium { font-weight:500 }
.text-emerald-700 { color:#047857 }
.flex-col { flex-direction:column }
.justify-between { justify-content:space-between }
.min-w-0 { min-width:0 }
.pr-36 { padding-right:144px }
.h-\[17px\] { height:17px }
.shrink-0 { flex-shrink:0 }
.bg-sky-500\/12 { background-color:rgba(14, 165, 233, 0.12) }
.text-\[10px\] { font-size:10px }
.text-sky-700 { color:#0369a1 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.text-\[12px\] { font-size:12px }
.text-\[var\(--fg\)\] { color:var(--fg) }
.mt-0\.5 { margin-top:2px }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.opacity-60 { opacity:0.6 }
.mt-2\.5 { margin-top:10px }
.border-l-2 { border-left:2px solid var(--hairline-strong) }
.border-sky-500\/35 { border-color:rgba(14, 165, 233, 0.35) }
.pl-2\.5 { padding-left:10px }
.text-\[11\.5px\] { font-size:11.5px }
.leading-\[1\.55\] { line-height:1.55 }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.rounded-\[3px\] { border-radius:3px }
.px-0\.5 { padding-left:2px;padding-right:2px }
</style>
