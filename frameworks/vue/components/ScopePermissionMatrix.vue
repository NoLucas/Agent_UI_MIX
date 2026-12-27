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
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldAlert": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const RotateCcw = defineComponent({ name: "RotateCcw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCcw", p.class, p.size, p.style); } });
const Shield = defineComponent({ name: "Shield", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Shield", p.class, p.size, p.style); } });
const ShieldAlert = defineComponent({ name: "ShieldAlert", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ShieldAlert", p.class, p.size, p.style); } });
const ShieldCheck = defineComponent({ name: "ShieldCheck", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ShieldCheck", p.class, p.size, p.style); } });
type ResourceId = 'repo' | 'database' | 'stripe' | 'slack';
type CapabilityId = 'read' | 'write' | 'execute';
interface ResourceDef {
  id: ResourceId;
  label: string;
  scopeHint: string;
  multiplier: number;
}
type MatrixState = Record<ResourceId, Record<CapabilityId, boolean>>;
type RiskLevel = 'low' | 'elevated' | 'high';
const RESOURCES: ResourceDef[] = [
  { id: 'repo', label: 'Repo', scopeHint: 'acme/billing', multiplier: 1.0 },
  { id: 'database', label: 'Database', scopeHint: 'postgres-prod', multiplier: 1.6 },
  { id: 'stripe', label: 'Stripe', scopeHint: 'live_acct', multiplier: 1.8 },
  { id: 'slack', label: 'Slack', scopeHint: '#eng-ops', multiplier: 0.7 },
];
const CAPABILITIES: { id: CapabilityId; label: string; weight: number }[] = [
  { id: 'read', label: 'Read', weight: 1 },
  { id: 'write', label: 'Write', weight: 3 },
  { id: 'execute', label: 'Execute', weight: 4.5 },
];
const DEFAULT_MATRIX: MatrixState = {
  repo: { read: true, write: true, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: true, write: false, execute: false },
  slack: { read: true, write: true, execute: false },
};
const PRESET_MINIMAL: MatrixState = {
  repo: { read: true, write: false, execute: false },
  database: { read: true, write: false, execute: false },
  stripe: { read: false, write: false, execute: false },
  slack: { read: true, write: false, execute: false },
};
const matrix = ref<MatrixState>(DEFAULT_MATRIX) as Ref<MatrixState>;
const setMatrix = (__next: any) => { matrix.value = typeof __next === 'function' ? __next(matrix.value) : __next; };
const __memo_22 = computed(() => ((() => {
    let count = 0;
    let score = 0;
    let highImpact = 0;

    for (const res of RESOURCES) {
      for (const cap of CAPABILITIES) {
        if (matrix.value[res.id][cap.id]) {
          count += 1;
          const cellRisk = cap.weight * res.multiplier;
          score += cellRisk;
          if (cellRisk >= 4.8) highImpact += 1;
        }
      }
    }

    let level: RiskLevel = 'low';
    if (score >= 17 || highImpact >= 2 || (matrix.value.stripe.execute && matrix.value.stripe.write)) {
      level = 'high';
    } else if (score >= 9 || highImpact >= 1) {
      level = 'elevated';
    }

    return {
      grantedCount: count,
      riskScore: Math.round(score),
      riskLevel: level,
      highImpactCount: highImpact,
    };
  })()));
const grantedCount = computed(() => (__memo_22.value as any).grantedCount);
const riskScore = computed(() => (__memo_22.value as any).riskScore);
const riskLevel = computed(() => (__memo_22.value as any).riskLevel);
const highImpactCount = computed(() => (__memo_22.value as any).highImpactCount);
const isDefault = computed(() => ((RESOURCES.every((r) =>
        CAPABILITIES.every((c) => matrix.value[r.id][c.id] === DEFAULT_MATRIX[r.id][c.id])
      ))));
const toggleCell = (resource: ResourceId, capability: CapabilityId) => {
    setMatrix((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [capability]: !prev[resource][capability],
      },
    }));
  };
const riskMeta = computed(() => (riskLevel.value === 'high'
      ? {
          label: 'High risk',
          cls: 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300',
          barCls: 'bg-rose-500/85',
          Icon: ShieldAlert,
          summary: `${highImpactCount.value > 0 ? `${highImpactCount.value} sensitive mutation scope${highImpactCount.value > 1 ? 's' : ''} granted` : 'Broad production write/execute access'} · Human approval required`,
        }
      : riskLevel.value === 'elevated'
        ? {
            label: 'Elevated',
            cls: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
            barCls: 'bg-amber-500/85',
            Icon: Shield,
            summary: 'Scoped write permissions active · Audit logging enabled',
          }
        : {
            label: 'Low risk',
            cls: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
            barCls: 'bg-emerald-500/85',
            Icon: ShieldCheck,
            summary: 'Read-first posture · Safe for autonomous runs',
          }));
const RiskIcon = computed(() => (riskMeta.value.Icon));
const maxRiskScore = computed(() => (44));
const riskBarPct = computed(() => (Math.min(100, Math.round((riskScore.value / maxRiskScore.value) * 100))));
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (RiskIcon.value); }
function __vf_2() { return (cn(
                'h-3.5 w-3.5 transition-colors duration-150',
                riskLevel.value === 'high'
                  ? 'text-rose-500'
                  : riskLevel.value === 'elevated'
                    ? 'text-amber-500'
                    : 'text-emerald-500'
              )); }
function __vf_3() { return (cn(
                  'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium',
                  riskMeta.value.cls
                )); }
function __vf_4() { return (__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })); }
function __vh_5($event: any) { return (() => setMatrix(PRESET_MINIMAL))($event); }
function __vf_6() { return (!isDefault.value); }
function __vh_7($event: any) { return (() => setMatrix(DEFAULT_MATRIX))($event); }
function __vlist_8(res: any, __idx_8: any) {
  return (CAPABILITIES || []).map((cap: any, __idx: number) => {
                  const granted = matrix.value[res.id][cap.id];
                  const isSensitive = cap.weight * res.multiplier >= 4.8;
                  const circleTint = granted
                    ? isSensitive
                      ? 'bg-rose-500 dark:bg-rose-500'
                      : cap.id === 'write'
                        ? 'bg-amber-500 dark:bg-amber-500'
                        : 'bg-[var(--chart-blue)]'
                    : undefined;

                  return { __br: 0, cap, granted, isSensitive, circleTint, __idx };
                });
}
function __vf_9(res: any, __idx_8: any, __r_9: any, __idx_9: any) { return (`${res.label} ${__r_9.cap.label}`); }
function __vh_10($event: any, res: any, __idx_8: any, __r_9: any, __idx_9: any) { return (() => toggleCell(res.id, __r_9.cap.id))($event); }
function __vf_11(res: any, __idx_8: any, __r_9: any, __idx_9: any) { return (cn(
                          'flex h-7 w-11 cursor-pointer items-center justify-center rounded-[7px] transition-[background-color,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 active:scale-[0.95]',
                          __r_9.granted
                            ? __r_9.isSensitive
                              ? 'bg-rose-500/[0.08] hover:bg-rose-500/[0.13]'
                              : __r_9.cap.id === 'write'
                                ? 'bg-amber-500/[0.08] hover:bg-amber-500/[0.13]'
                                : 'bg-sky-500/[0.08] hover:bg-sky-500/[0.13]'
                            : 'hover:bg-[var(--surface-hover)]'
                        )); }
function __vf_12(res: any, __idx_8: any, __r_9: any, __idx_9: any) { return (16); }
function __vf_13() { return (cn('h-full rounded-full transition-colors duration-200', riskMeta.value.barCls)); }
function __vf_14() { return (__agStyle(null, { width: `${Math.max(4, riskBarPct.value)}%` })); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><component :is="__vf_1()" :class="__vf_2()"></component><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Scope Permissions
            </span><span :class="__vf_3()" :style="__vf_4()">{{ riskMeta.label }}</span></div><div class="flex items-center gap-1"><Button size="xs" variant="ghost" @click="__vh_5($event)">Read-only
            </Button><template v-if="__vf_6()"><Button size="xs" variant="ghost" @click="__vh_7($event)"><RotateCcw class="h-3 w-3"></RotateCcw>Reset
              </Button></template></div></div><div class="border-y border-[var(--hairline)]"><div class="grid grid-cols-[1.45fr_repeat(3,1fr)] items-center border-b border-[var(--hairline)] py-2"><span class="text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">Resource
            </span><template v-for="(cap, __idx_8) in CAPABILITIES" :key="__idx_8"><span class="text-center text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">{{ cap.label }}</span></template></div><div class="divide-y divide-[var(--hairline)]"><template v-for="(res, __idx_8) in RESOURCES" :key="__idx_8"><div class="grid grid-cols-[1.45fr_repeat(3,1fr)] items-center py-2.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]"><div class="min-w-0 pr-2"><div class="truncate text-[12px] font-medium text-[var(--fg)]">{{ res.label }}</div><div class="font-mono-code truncate text-[10.5px] text-[var(--fg-subtle)]">{{ res.scopeHint }}</div></div><template v-for="(__r_9, __idx_9) in __vlist_8(res, __idx_8)" :key="__idx_9"><div class="flex justify-center"><button type="button" role="switch" :aria-checked="__r_9.granted" :aria-label="__vf_9(res, __idx_8, __r_9, __idx_9)" @click="__vh_10($event, res, __idx_8, __r_9, __idx_9)" :class="__vf_11(res, __idx_8, __r_9, __idx_9)"><DrawCheckCircle :checked="__r_9.granted" :size="__vf_12(res, __idx_8, __r_9, __idx_9)" :class="__r_9.circleTint"></DrawCheckCircle></button></div></template></div></template></div></div><div class="mt-3.5 space-y-1.5"><div class="flex items-center justify-between text-[11.5px]"><span class="text-[var(--fg-muted)]">{{ riskMeta.summary }}</span><span class="font-mono-num shrink-0 pl-2 font-medium text-[var(--fg)]"><AnimatedCount :value="grantedCount" suffix="/12"></AnimatedCount></span></div><div class="h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_13()" :style="__vf_14()"></div></div></div></div>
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

.bg-rose-500\/12 { background-color:rgba(244, 63, 94, 0.12) }
.text-rose-700 { color:#be123c }
.bg-rose-500\/85 { background-color:rgba(244, 63, 94, 0.85) }
</style>
