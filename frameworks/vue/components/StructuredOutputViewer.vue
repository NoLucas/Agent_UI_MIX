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
  "Braces": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ListTree": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const AgVNode = (p: { v: any }) => Array.isArray(p.v) ? h(Fragment, null, p.v) : (p.v ?? null);
const Braces = defineComponent({ name: "Braces", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Braces", p.class, p.size, p.style); } });
const ChevronRight = defineComponent({ name: "ChevronRight", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ChevronRight", p.class, p.size, p.style); } });
const Code2 = defineComponent({ name: "Code2", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Code2", p.class, p.size, p.style); } });
const ListTree = defineComponent({ name: "ListTree", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ListTree", p.class, p.size, p.style); } });
interface AuditIssue {
  id: string;
  severity: 'medium' | 'low';
  file: string;
  line: number;
  note: string;
}
interface AuditPayload {
  schema: string;
  verdict: 'approved_with_notes';
  confidence: number;
  summary: string;
  issues: AuditIssue[];
  strict_mode: boolean;
  latency_ms: number;
}
type ViewMode = 'formatted' | 'json';
const PAYLOAD: AuditPayload = {
  schema: 'AuditSummaryV2',
  verdict: 'approved_with_notes',
  confidence: 0.94,
  summary: 'Idempotency keys are enforced across checkout routes; two non-blocking retry edge cases noted.',
  issues: [
    {
      id: 'ISS-14',
      severity: 'medium',
      file: 'src/billing/webhook.ts',
      line: 84,
      note: 'Add jitter to exponential retry backoff to prevent burst contention.',
    },
    {
      id: 'ISS-19',
      severity: 'low',
      file: 'src/billing/prorate.ts',
      line: 41,
      note: 'Round intermediate cents explicitly before currency formatting.',
    },
  ],
  strict_mode: true,
  latency_ms: 412,
};
const RAW_JSON = JSON.stringify(PAYLOAD, null, 2);
function renderJsonLine(line: string): React.ReactNode {
  const keyMatch = line.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch;
    return (
      h(Fragment, null, [h("span", {  }, [indent]), h("span", { class: "text-zinc-800 dark:text-zinc-200" }, [key]), h("span", { class: "text-[var(--fg-subtle)]" }, [colon]), renderJsonValue(rest)])
    );
  }
  return h("span", { class: "text-[var(--fg-subtle)]" }, [line]);
}
function renderJsonValue(val: string): React.ReactNode {
  const trimmed = val.trim();
  const hasComma = trimmed.endsWith(',');
  const core = hasComma ? trimmed.slice(0, -1) : trimmed;
  const trailing = hasComma ? ',' : '';

  if (core.startsWith('"') && core.endsWith('"')) {
    return (
      h(Fragment, null, [h("span", { class: "text-emerald-700 dark:text-emerald-400" }, [core]), h("span", { class: "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  if (core === 'true' || core === 'false' || core === 'null') {
    return (
      h(Fragment, null, [h("span", { class: "text-amber-700 dark:text-amber-400" }, [core]), h("span", { class: "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  if (/^-?\d+(\.\d+)?$/.test(core)) {
    return (
      h(Fragment, null, [h("span", { class: "text-sky-700 dark:text-sky-400" }, [core]), h("span", { class: "text-[var(--fg-subtle)]" }, [trailing])])
    );
  }
  return h("span", { class: "text-[var(--fg-subtle)]" }, [val]);
}
const view = ref<ViewMode>('formatted') as Ref<ViewMode>;
const setView = (__next: any) => { view.value = typeof __next === 'function' ? __next(view.value) : __next; };
const expandedIssue = ref<string | null>('ISS-14') as Ref<string | null>;
const setExpandedIssue = (__next: any) => { expandedIssue.value = typeof __next === 'function' ? __next(expandedIssue.value) : __next; };
const jsonLines = computed(() => (RAW_JSON.split('\n')));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vlist_1() {
  return ((
              [
                { id: 'formatted', label: 'Formatted', Icon: ListTree },
                { id: 'json', label: 'Raw JSON', Icon: Code2 },
              ] as const
            ) || []).map(({ id, label, Icon }: any, __idx: number) => {
              const active = view.value === id;
              return { __br: 0, id, label, Icon, active, __idx };
            });
}
function __vh_2($event: any, __r_2: any, __idx_2: any) { return (() => setView(__r_2.id))($event); }
function __vf_3(__r_2: any, __idx_2: any) { return (cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_2.active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
function __vf_4() { return (view.value === 'formatted'); }
function __vf_5() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })); }
function __vf_6() { return (__agStyle({ width: `${Math.round(PAYLOAD.confidence * 100)}%` }, null)); }
function __vf_7() { return (PAYLOAD.confidence.toFixed(2)); }
function __vlist_8() {
  return (PAYLOAD.issues || []).map((issue: any, idx: number) => {
                      const isOpen = expandedIssue.value === issue.id;
                      return { __br: 0, issue, idx, isOpen };
                    });
}
function __vf_9(__r_9: any, idx: any) { return (cn(__r_9.idx > 0 && 'surface-hairline-row')); }
function __vh_10($event: any, __r_9: any, idx: any) { return (() => setExpandedIssue(__r_9.isOpen ? null : __r_9.issue.id))($event); }
function __vf_11(__r_9: any, idx: any) { return (cn(
                                  'h-3 w-3 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                  __r_9.isOpen && 'rotate-90'
                                )); }
function __vf_12(__r_9: any, idx: any) { return (cn(
                                  'rounded-[4px] px-1.5 py-[1px] text-[10px] font-medium uppercase tracking-[0.02em]',
                                  __r_9.issue.severity === 'medium'
                                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                    : 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-400'
                                )); }
function __vf_13() { return (' '); }
function __vf_14() { return (String(PAYLOAD.strict_mode)); }
function __vf_15() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })); }
function __vf_16(line: any, i: any) { return (i + 1); }
function __vf_17(line: any, i: any) { return (renderJsonLine(line)); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Braces class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Braces><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Structured Output
            </span><Tooltip content="Validated against Zod schema AuditSummaryV2 (strict)"><span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCheck class="h-2.5 w-2.5"></AnimatedCheck>Schema valid
              </span></Tooltip></div><CopyMorphButton :text="RAW_JSON" label="Copy JSON" copiedLabel="Copied" size="sm" class="bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></CopyMorphButton></div><div class="mb-3 flex items-center justify-between gap-2"><div role="tablist" aria-label="Output format" class="inline-flex items-center rounded-[9px] bg-[var(--surface-muted)] p-[3px] shadow-[var(--shadow-hairline)]"><template v-for="(__r_2, __idx_2) in __vlist_1()" :key="__idx_2"><button role="tab" type="button" :aria-selected="__r_2.active" @click="__vh_2($event, __r_2, __idx_2)" :class="__vf_3(__r_2, __idx_2)"><template v-if="__r_2.active"><span class="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span></template><component :is="__r_2.Icon" class="relative z-10 h-3 w-3"></component><span class="relative z-10"><AgVNode :v="__r_2.label" /></span></button></template></div><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]"><AgVNode :v="PAYLOAD.schema" />· <AgVNode :v="PAYLOAD.latency_ms" />ms
          </span></div><div class="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]"><template v-if="__vf_4()"><div class="divide-y divide-[var(--hairline)] text-[12px]" :style="__vf_5()"><div class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"><div class="flex items-center gap-2"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">verdict</span><span class="font-mono-code rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AgVNode :v="PAYLOAD.verdict" /></span></div><div class="flex items-center gap-2"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">confidence</span><div class="flex items-center gap-1.5"><div class="h-[4px] w-14 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class="h-full rounded-full bg-emerald-500/80 dark:bg-emerald-400/80" :style="__vf_6()"></div></div><span class="font-mono-num text-[11.5px] font-medium text-[var(--fg)]"><AgVNode :v="__vf_7()" /></span></div></div></div><div class="px-3.5 py-2.5"><div class="mb-1 flex items-center justify-between"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">summary</span><span class="font-mono-code text-[10px] text-[var(--fg-subtle)]">string</span></div><p class="leading-[1.5] text-[var(--fg)]"><AgVNode :v="PAYLOAD.summary" /></p></div><div><div class="flex items-center justify-between px-3.5 pt-2.5 pb-1.5"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">issues</span><span class="font-mono-code text-[10px] text-[var(--fg-subtle)]">Issue[<AgVNode :v="PAYLOAD.issues.length" />]
                    </span></div><div><template v-for="(__r_9, idx) in __vlist_8()" :key="idx"><div :class="__vf_9(__r_9, idx)"><button type="button" :aria-expanded="__r_9.isOpen" @click="__vh_10($event, __r_9, idx)" class="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)]/60"><div class="flex min-w-0 items-center gap-2"><ChevronRight :class="__vf_11(__r_9, idx)"></ChevronRight><span :class="__vf_12(__r_9, idx)"><AgVNode :v="__r_9.issue.severity" /></span><span class="font-mono-code truncate text-[11px] text-[var(--fg)]"><AgVNode :v="__r_9.issue.file" /><span class="text-[var(--fg-subtle)]">:<AgVNode :v="__r_9.issue.line" /></span></span></div><span class="font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]"><AgVNode :v="__r_9.issue.id" /></span></button><FoldPanel :open="__r_9.isOpen"><p class="bg-[var(--surface)]/55 px-3.5 py-2 pl-8 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]"><AgVNode :v="__r_9.issue.note" /></p></FoldPanel></div></template></div></div><div class="flex items-center justify-between px-3.5 py-2 text-[11px]"><span class="font-mono-code text-[var(--fg-subtle)]">strict_mode:<AgVNode :v="__vf_13()" /><span class="text-amber-700 dark:text-amber-400"><AgVNode :v="__vf_14()" /></span></span><span class="font-mono-num text-[var(--fg-subtle)]">7 fields · 184 tok</span></div></div></template><template v-else><div class="max-h-[268px] overflow-auto px-3 py-2.5" :style="__vf_15()"><pre class="font-mono-code text-[11px] leading-[1.6]"><template v-for="(line, i) in jsonLines" :key="i"><div class="flex gap-3"><span class="font-mono-num w-5 shrink-0 select-none text-right text-[10px] text-[var(--fg-subtle)] opacity-60"><AgVNode :v="__vf_16(line, i)" /></span><span class="whitespace-pre"><AgVNode :v="__vf_17(line, i)" /></span></div></template></pre></div></template></div></div>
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

.text-zinc-800 { color:#27272a }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.text-sky-700 { color:#0369a1 }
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
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.rounded-full { border-radius:9999px }
.bg-emerald-500\/\[0\.09\] { background-color:#10b981 }
.px-2 { padding-left:8px;padding-right:8px }
.py-\[2px\] { padding-top:2px;padding-bottom:2px }
.text-\[10\.5px\] { font-size:10.5px }
.text-emerald-700 { color:#047857 }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.mb-3 { margin-bottom:12px }
.rounded-\[9px\] { border-radius:9px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.p-\[3px\] { padding:3px }
.relative { position:relative }
.cursor-pointer { cursor:pointer }
.gap-1\.5 { gap:6px }
.rounded-\[7px\] { border-radius:7px }
.px-2\.5 { padding-left:10px;padding-right:10px }
.py-1 { padding-top:4px;padding-bottom:4px }
.text-\[11\.5px\] { font-size:11.5px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.outline-none { outline:none }
.hover\:text-\[var\(--fg-muted\)\]:hover { color:var(--fg-muted) }
.absolute { position:absolute }
.inset-0 { inset:0 }
.z-10 { z-index:10 }
.h-3 { height:12px }
.w-3 { width:12px }
.text-\[11px\] { font-size:11px }
.overflow-hidden { overflow:hidden }
.rounded-\[10px\] { border-radius:10px }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.text-\[12px\] { font-size:12px }
.px-3\.5 { padding-left:14px;padding-right:14px }
.py-2\.5 { padding-top:10px;padding-bottom:10px }
.rounded-\[5px\] { border-radius:5px }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.h-\[4px\] { height:4px }
.w-14 { width:56px }
.h-full { height:100% }
.bg-emerald-500\/80 { background-color:rgba(16, 185, 129, 0.8) }
</style>
