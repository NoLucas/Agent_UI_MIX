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
  "Paperclip": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUp": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "AtSign": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Slash": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Paperclip = defineComponent({ name: "Paperclip", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Paperclip", p.class, p.size, p.style); } });
const ArrowUp = defineComponent({ name: "ArrowUp", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("ArrowUp", p.class, p.size, p.style); } });
const X = defineComponent({ name: "X", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("X", p.class, p.size, p.style); } });
const Cpu = defineComponent({ name: "Cpu", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Cpu", p.class, p.size, p.style); } });
const AtSign = defineComponent({ name: "AtSign", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("AtSign", p.class, p.size, p.style); } });
const Slash = defineComponent({ name: "Slash", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Slash", p.class, p.size, p.style); } });
const FileText = defineComponent({ name: "FileText", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("FileText", p.class, p.size, p.style); } });
const MODELS = ['Opus 5.5', 'Sonnet 5.5', 'GPT-6 Sui', 'Gemini 3.8 Pro'];
const MENTIONS = [
  { token: '@researcher', desc: 'Competitor & web research' },
  { token: '@coder', desc: 'Write & test code changes' },
  { token: '@reviewer', desc: 'Audit diffs & security' },
];
const sendTimerRef: { current: any } = { current: null };
const value = ref('') as Ref<any>;
const setValue = (__next: any) => { value.value = typeof __next === 'function' ? __next(value.value) : __next; };
const modelIdx = ref(0) as Ref<any>;
const setModelIdx = (__next: any) => { modelIdx.value = typeof __next === 'function' ? __next(modelIdx.value) : __next; };
const attachments = ref<string[]>(['pricing-spec.md', 'stripe-plans.json']) as Ref<string[]>;
const setAttachments = (__next: any) => { attachments.value = typeof __next === 'function' ? __next(attachments.value) : __next; };
const showMentions = ref(false) as Ref<any>;
const setShowMentions = (__next: any) => { showMentions.value = typeof __next === 'function' ? __next(showMentions.value) : __next; };
const sending = ref(false) as Ref<any>;
const setSending = (__next: any) => { sending.value = typeof __next === 'function' ? __next(sending.value) : __next; };
const lastSent = ref<string | null>(null) as Ref<string | null>;
const setLastSent = (__next: any) => { lastSent.value = typeof __next === 'function' ? __next(lastSent.value) : __next; };
const handleChange = (next: string) => {
    setValue(next);
    setShowMentions(next.endsWith('@') || next.endsWith('/'));
  };
const insertToken = (token: string) => {
    setValue((prev) => {
      const cleaned = prev.replace(/[@/]$/, '');
      return `${cleaned}${token} `;
    });
    setShowMentions(false);
  };
const handleSend = () => {
    const trimmed = value.value.trim();
    if (!trimmed || sending.value) return;
    setSending(true);
    setShowMentions(false);
    if (sendTimerRef.current !== null) window.clearTimeout(sendTimerRef.current);
    sendTimerRef.current = window.setTimeout(() => {
      setLastSent(trimmed);
      setValue('');
      setSending(false);
      sendTimerRef.current = null;
    }, 850);
  };
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    return () => {
      if (sendTimerRef.current !== null) {
        window.clearTimeout(sendTimerRef.current);
      }
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (Boolean(lastSent.value)); }
function __vf_2() { return (MODELS[modelIdx.value]); }
function __vh_3($event: any) { return (() => setLastSent(null))($event); }
function __vf_4() { return (__agStyle({ boxShadow: 'var(--shadow-floating)' }, {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                })); }
function __vh_5($event: any, m: any, __idx_5: any) { return (() => insertToken(m.token))($event); }
function __vf_6() { return (attachments.value.length > 0); }
function __vf_7(file: any, __idx_7: any) { return (__agStyle(null, { opacity: 1, scale: 1 })); }
function __vh_8($event: any, file: any, __idx_7: any) { return (() => setAttachments((a) => a.filter((x) => x !== file)))($event); }
function __vf_9(file: any, __idx_7: any) { return (`Remove ${file}`); }
function __vf_10() { return (2); }
function __vh_11($event: any) { return ((e) => handleChange(e.target.value))($event); }
function __vh_12($event: any) { return ((e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            })($event); }
function __vh_13($event: any) { return (() => setShowMentions((s) => !s))($event); }
function __vh_14($event: any) { return (() => {
                  const name = `context-${attachments.value.length + 1}.ts`;
                  setAttachments((a) => [...a, name]);
                })($event); }
function __vh_15($event: any) { return (() => insertToken('/audit'))($event); }
function __vh_16($event: any) { return (() => setModelIdx((i) => (i + 1) % MODELS.length))($event); }
function __vf_17() { return (MODELS[modelIdx.value]); }
function __vf_18() { return (!value.value.trim() || sending.value); }
function __vf_19() { return (13); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><Cpu class="h-3.5 w-3.5 text-[var(--fg-subtle)]"></Cpu><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Prompt Composer
            </span></div><span class="text-[11px] text-[var(--fg-subtle)]">Type @ or click chips</span></div><FoldPanel :open="__vf_1()"><div class="pb-2.5"><div class="surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]"><span class="truncate text-[var(--fg-muted)]">Sent to <strong class="font-medium text-[var(--fg)]">{{ __vf_2() }}</strong>: {{ lastSent }}</span><button type="button" @click="__vh_3($event)" class="cursor-pointer rounded-[5px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]" aria-label="Clear"><X class="h-3 w-3"></X></button></div></div></FoldPanel><div class="surface-inset relative rounded-[10px] p-3 transition-[background-color,box-shadow] duration-150 focus-within:bg-[var(--surface)] focus-within:shadow-[0_0_0_1px_var(--aui-focus)]"><template v-if="showMentions"><div class="absolute bottom-[calc(100%+8px)] left-0 z-20 w-[260px] rounded-[10px] bg-[var(--surface)] p-1.5" :style="__vf_4()"><template v-for="(m, __idx_5) in MENTIONS" :key="__idx_5"><button type="button" @click="__vh_5($event, m, __idx_5)" class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] transition-colors duration-150 hover:bg-[var(--surface-hover)]"><span class="font-mono-code font-medium text-sky-600 dark:text-sky-400">{{ m.token }}</span><span class="truncate text-[11px] text-[var(--fg-subtle)]">{{ m.desc }}</span></button></template></div></template><template v-if="__vf_6()"><div class="mb-2 flex flex-wrap gap-1.5"><template v-for="(file, __idx_7) in attachments" :key="__idx_7"><span class="inline-flex items-center gap-1 rounded-[5px] bg-[var(--surface-muted)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)]" :style="__vf_7(file, __idx_7)"><FileText class="h-3 w-3 text-[var(--fg-subtle)]"></FileText><span class="font-mono-code">{{ file }}</span><button type="button" @click="__vh_8($event, file, __idx_7)" class="cursor-pointer rounded-[4px] p-0.5 text-[var(--fg-subtle)] transition-colors duration-150 hover:text-[var(--fg)]" :aria-label="__vf_9(file, __idx_7)"><X class="h-2.5 w-2.5"></X></button></span></template></div></template><textarea :rows="__vf_10()" :value="value" @input="__vh_11($event)" @keydown="__vh_12($event)" placeholder="Ask an agent, @mention a specialist, or /run a workflow..." class="w-full resize-none bg-transparent text-[13px] leading-relaxed text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none"></textarea><div class="mt-2 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2"><div class="flex items-center gap-1"><button type="button" @click="__vh_13($event)" class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label="Mention agent"><AtSign class="h-3.5 w-3.5"></AtSign></button><button type="button" @click="__vh_14($event)" class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label="Attach file"><Paperclip class="h-3.5 w-3.5"></Paperclip></button><button type="button" @click="__vh_15($event)" class="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]" aria-label="Insert slash command"><Slash class="h-3.5 w-3.5"></Slash></button></div><div class="flex items-center gap-2"><button type="button" @click="__vh_16($event)" class="cursor-pointer rounded-[7px] border border-[var(--hairline)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg-muted)] transition-colors duration-150 hover:text-[var(--fg)]">{{ __vf_17() }}</button><button type="button" @click="handleSend($event)" :disabled="__vf_18()" aria-label="Send prompt" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] bg-zinc-900 text-white transition-[opacity,transform,background-color] duration-150 hover:bg-zinc-800 active:scale-[0.96] disabled:opacity-35 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"><template v-if="sending"><RaySpinner :size="__vf_19()"></RaySpinner></template><template v-else><ArrowUp class="h-3.5 w-3.5"></ArrowUp></template></button></div></div></div></div>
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
