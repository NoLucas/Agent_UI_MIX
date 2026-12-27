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
  "Box": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "HardDrive": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Lock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const Box = defineComponent({ name: "Box", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Box", p.class, p.size, p.style); } });
const Cpu = defineComponent({ name: "Cpu", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Cpu", p.class, p.size, p.style); } });
const Globe = defineComponent({ name: "Globe", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Globe", p.class, p.size, p.style); } });
const HardDrive = defineComponent({ name: "HardDrive", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("HardDrive", p.class, p.size, p.style); } });
const Lock = defineComponent({ name: "Lock", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Lock", p.class, p.size, p.style); } });
const Play = defineComponent({ name: "Play", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Play", p.class, p.size, p.style); } });
const RotateCw = defineComponent({ name: "RotateCw", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("RotateCw", p.class, p.size, p.style); } });
const Square = defineComponent({ name: "Square", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Square", p.class, p.size, p.style); } });
const Terminal = defineComponent({ name: "Terminal", props: ['class', 'size', 'style'], setup(p) { return () => __renderLucide("Terminal", p.class, p.size, p.style); } });
type SandboxState = 'running' | 'stopped';
type NetworkPolicy = 'locked' | 'allowlisted';
interface LogLine {
  id: number;
  ts: string;
  tag: 'sys' | 'run' | 'ok' | 'net';
  text: string;
}
const STREAM_POOL: Array<{ tag: LogLine['tag']; text: string }> = [
  { tag: 'run', text: 'vitest run src/billing/proration.spec.ts --reporter=basic' },
  { tag: 'ok', text: '✓ proration stacks annual discount before seat credit (18ms)' },
  { tag: 'ok', text: '✓ idempotency key prevents duplicate invoice draft (11ms)' },
  { tag: 'run', text: 'tsc --noEmit --project tsconfig.json' },
  { tag: 'ok', text: '0 type errors across 42 workspace modules (640ms)' },
  { tag: 'net', text: 'policy check: outbound socket 140.82.114.4:443 inspected' },
  { tag: 'run', text: 'node scripts/verify-migrations.mjs --dry-run' },
  { tag: 'ok', text: 'schema checksum sha256:9d4f…c1a2 verified clean' },
];
const INITIAL_LOGS: LogLine[] = [
  { id: 1, ts: '00:00.12', tag: 'sys', text: 'microVM snapshot sbx-9f4a2 mounted (read-only rootfs)' },
  { id: 2, ts: '00:00.41', tag: 'net', text: 'egress firewall initialized: default deny all outbound' },
  { id: 3, ts: '00:01.08', tag: 'run', text: 'pnpm --filter @acme/billing test --run' },
  { id: 4, ts: '00:02.34', tag: 'ok', text: '42 specs passed · 0 skipped · heap 214 MB' },
];
const RAM_LIMIT_MB = 512;
const ALLOWLIST_HOSTS = ['registry.npmjs.org', 'api.github.com'];
function formatLogTs(totalSec: number, msJitter: number): string {
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSec % 60).toString().padStart(2, '0');
  const ms = Math.floor(msJitter % 100)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}.${ms}`;
}
const nextLogId: { current: any } = { current: INITIAL_LOGS.length + 1 };
const poolIndex: { current: any } = { current: 0 };
const uptimeRef: { current: any } = { current: uptimeSec.value };
const logViewportRef: { current: any } = { current: null };
const restartTimerRef: { current: any } = { current: null };
const state = ref<SandboxState>('running') as Ref<SandboxState>;
const setState = (__next: any) => { state.value = typeof __next === 'function' ? __next(state.value) : __next; };
const isRestarting = ref(false) as Ref<any>;
const setIsRestarting = (__next: any) => { isRestarting.value = typeof __next === 'function' ? __next(isRestarting.value) : __next; };
const policy = ref<NetworkPolicy>('locked') as Ref<NetworkPolicy>;
const setPolicy = (__next: any) => { policy.value = typeof __next === 'function' ? __next(policy.value) : __next; };
const policyOpen = ref(false) as Ref<any>;
const setPolicyOpen = (__next: any) => { policyOpen.value = typeof __next === 'function' ? __next(policyOpen.value) : __next; };
const cpuPct = ref(31) as Ref<any>;
const setCpuPct = (__next: any) => { cpuPct.value = typeof __next === 'function' ? __next(cpuPct.value) : __next; };
const ramMb = ref(218) as Ref<any>;
const setRamMb = (__next: any) => { ramMb.value = typeof __next === 'function' ? __next(ramMb.value) : __next; };
const uptimeSec = ref(142) as Ref<any>;
const setUptimeSec = (__next: any) => { uptimeSec.value = typeof __next === 'function' ? __next(uptimeSec.value) : __next; };
const logs = ref<LogLine[]>(INITIAL_LOGS) as Ref<LogLine[]>;
const setLogs = (__next: any) => { logs.value = typeof __next === 'function' ? __next(logs.value) : __next; };
const stdoutText = computed(() => ((logs.value.map((l) => `${l.ts} [${l.tag}] ${l.text}`).join('\n'))));
watchEffect(() => { uptimeRef.current = uptimeSec.value; });
const appendLog = (tag: LogLine['tag'], text: string) => {
    const id = nextLogId.current++;
    const ts = formatLogTs(uptimeRef.current, (id * 29) % 97);
    setLogs((prev) => [...prev.slice(-14), { id, ts, tag, text }]);
  };
const handleStopOrStart = () => {
    if (isRestarting.value) return;
    if (state.value === 'running') {
      setState('stopped');
      setCpuPct(0);
      setRamMb(0);
      appendLog('sys', 'SIGTERM delivered · container halted cleanly (exit 0)');
    } else {
      setState('running');
      setCpuPct(26);
      setRamMb(192);
      setUptimeSec(0);
      appendLog('sys', 'sandbox resumed from warm snapshot sbx-9f4a2');
    }
  };
const handleRestart = () => {
    if (isRestarting.value) return;
    setIsRestarting(true);
    setCpuPct(8);
    setRamMb(64);
    appendLog('sys', 'recycling isolated microVM namespace…');

    restartTimerRef.current = window.setTimeout(() => {
      setState('running');
      setIsRestarting(false);
      setUptimeSec(0);
      setCpuPct(29);
      setRamMb(204);
      setLogs([
        {
          id: nextLogId.current++,
          ts: '00:00.08',
          tag: 'sys',
          text: 'microVM snapshot sbx-9f4a2 booted cleanly (overlayfs)',
        },
        {
          id: nextLogId.current++,
          ts: '00:00.24',
          tag: 'net',
          text:
            policy.value === 'locked'
              ? 'egress locked · all outbound sockets dropped'
              : `egress allowlisted · ${ALLOWLIST_HOSTS.join(', ')}`,
        },
      ]);
      restartTimerRef.current = null;
    }, 650);
  };
const selectPolicy = (next: NetworkPolicy) => {
    if (next === policy.value) {
      setPolicyOpen(false);
      return;
    }
    setPolicy(next);
    setPolicyOpen(false);
    appendLog(
      'net',
      next === 'locked'
        ? 'network policy switched → egress locked (0 hosts)'
        : `network policy switched → allowlisted (${ALLOWLIST_HOSTS.join(', ')})`
    );
  };
const ramPct = computed(() => (Math.round((ramMb.value / RAM_LIMIT_MB) * 100)));
watchEffect((onCleanup) => {
  void ([logs.value]); const __cleanup = (() => {
    const el = logViewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
watchEffect((onCleanup) => {
  void ([]); const __cleanup = (() => {
    return () => {
      if (restartTimerRef.current !== null) {
        window.clearTimeout(restartTimerRef.current);
      }
    };
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
watchEffect((onCleanup) => {
  void ([state.value, isRestarting.value]); const __cleanup = (() => {
    if (state.value !== 'running' || isRestarting.value) return;
    const id = window.setInterval(() => {
      setUptimeSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
watchEffect((onCleanup) => {
  void ([state.value, isRestarting.value]); const __cleanup = (() => {
    if (state.value !== 'running' || isRestarting.value) return;
    const id = window.setInterval(() => {
      const idx = poolIndex.current % STREAM_POOL.length;
      poolIndex.current += 1;
      const sample = STREAM_POOL[idx];

      setCpuPct((prev) => {
        const target = sample.tag === 'run' ? 44 : sample.tag === 'ok' ? 24 : 19;
        const delta = ((idx * 7) % 11) - 5;
        return Math.max(12, Math.min(78, Math.round((prev + target) / 2 + delta)));
      });

      setRamMb((prev) => {
        const delta = sample.tag === 'run' ? 14 : -9;
        return Math.max(168, Math.min(342, prev + delta));
      });

      appendLog(sample.tag, sample.text);
    }, 2200);

    return () => window.clearInterval(id);
  })();
  if (typeof __cleanup === 'function') onCleanup(__cleanup);
});
function __vf_0() { return (cn('surface-frame flex flex-col p-5', className.value)); }
function __vf_1() { return (state.value === 'running' ? 'running' : 'stopped'); }
function __vf_2() { return (12); }
function __vf_3() { return (isRestarting.value ? 'Restarting' : 'Restart'); }
function __vf_4() { return (state.value === 'running' ? 'danger' : 'sky'); }
function __vf_5() { return (state.value === 'running'); }
function __vf_6() { return (state.value === 'running' ? `up ${formatDuration(uptimeSec.value)}` : 'halted'); }
function __vf_7() { return (cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  policy.value === 'locked'
                    ? 'bg-emerald-500/[0.09] text-emerald-700 hover:bg-emerald-500/[0.14] dark:bg-emerald-400/12 dark:text-emerald-400'
                    : 'bg-amber-500/[0.12] text-amber-700 hover:bg-amber-500/[0.18] dark:bg-amber-400/15 dark:text-amber-300'
                )); }
function __vf_8() { return (policy.value === 'locked'); }
function __vf_9() { return (policy.value === 'locked' ? 'Egress locked' : 'Allowlisted'); }
function __vh_10($event: any) { return (() => selectPolicy('locked'))($event); }
function __vf_11() { return (cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy.value === 'locked'
                      ? 'bg-emerald-500/[0.09] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.28)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )); }
function __vh_12($event: any) { return (() => selectPolicy('allowlisted'))($event); }
function __vf_13() { return (cn(
                    'flex cursor-pointer flex-col rounded-[8px] px-2.5 py-2 text-left transition-colors duration-150',
                    policy.value === 'allowlisted'
                      ? 'bg-amber-500/[0.1] text-[var(--fg)] shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]'
                      : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]'
                  )); }
function __vf_14() { return (ALLOWLIST_HOSTS.join(', ')); }
function __vf_15() { return (cn(
                  'h-full rounded-full transition-colors duration-200',
                  state.value === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : cpuPct.value > 65
                      ? 'bg-amber-500/80'
                      : 'bg-sky-500/75 dark:bg-sky-400/80'
                )); }
function __vf_16() { return (__agStyle(null, { width: `${cpuPct.value}%` })); }
function __vf_17() { return (state.value === 'running' ? 'throttled 0%' : 'idle'); }
function __vf_18() { return (cn(
                  'h-full rounded-full transition-colors duration-200',
                  state.value === 'stopped'
                    ? 'bg-zinc-300 dark:bg-zinc-700'
                    : 'bg-zinc-700/75 dark:bg-zinc-300/80'
                )); }
function __vf_19() { return (__agStyle(null, { width: `${ramPct.value}%` })); }
function __vf_20() { return (state.value === 'running' && !isRestarting.value); }
function __vf_21() { return (isRestarting.value ? 'restarting' : 'paused'); }
function __vref_22(el: any) { const __r: any = (logViewportRef); if (typeof __r === 'function') __r(el); else if (__r) __r.current = el; }
function __vf_23(line: any, __idx_23: any) { return (__agStyle(null, {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.16, ease: EASE_OUT_FAST },
                  })); }
function __vf_24(line: any, __idx_23: any) { return (cn(
                      'shrink-0 text-[10px] font-medium',
                      line.tag === 'ok'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : line.tag === 'run'
                          ? 'text-sky-600 dark:text-sky-400'
                          : line.tag === 'net'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-[var(--fg-subtle)]'
                    )); }
</script>

<template>
<div :class="__vf_0()"><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Box class="h-3.5 w-3.5 text-[var(--fg-muted)]"></Box><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Sandbox
            </span><StatusPill :status="__vf_1()"></StatusPill></div><div class="flex items-center gap-1.5"><Button size="xs" variant="secondary" @click="handleRestart($event)" :disabled="isRestarting"><template v-if="isRestarting"><RaySpinner :size="__vf_2()" class="text-[var(--fg-muted)]"></RaySpinner></template><template v-else><RotateCw class="h-3 w-3"></RotateCw></template>{{ __vf_3() }}</Button><Button size="xs" :variant="__vf_4()" @click="handleStopOrStart($event)" :disabled="isRestarting"><template v-if="__vf_5()"><Square class="h-2.5 w-2.5 fill-current"></Square>Stop
                </template><template v-else><Play class="h-3 w-3"></Play>Start
                </template></Button></div></div><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[var(--surface-subtle)] px-3 py-2 shadow-[var(--shadow-hairline)]"><div class="flex items-center gap-2 text-[11px] text-[var(--fg-muted)]"><span class="font-mono-code text-[var(--fg)]">sbx-9f4a2</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-code text-[var(--fg-subtle)]">node:22-alpine</span><span class="text-[var(--fg-subtle)]">·</span><span class="font-mono-num text-[var(--fg-subtle)]">{{ __vf_6() }}</span></div><Popover :open="policyOpen" :onOpenChange="setPolicyOpen"><PopoverTrigger><button type="button" :class="__vf_7()"><template v-if="__vf_8()"><Lock class="h-2.5 w-2.5"></Lock></template><template v-else><Globe class="h-2.5 w-2.5"></Globe></template>{{ __vf_9() }}</button></PopoverTrigger><PopoverContent align="end"><div class="mb-2 text-[11px] font-medium text-[var(--fg)]">Sandbox Network Policy
              </div><div class="flex flex-col gap-1.5"><button type="button" @click="__vh_10($event)" :class="__vf_11()"><span class="flex items-center gap-1.5 text-[11.5px] font-medium"><Lock class="h-3 w-3 text-emerald-600 dark:text-emerald-400"></Lock>Egress locked
                  </span><span class="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">Air-gapped container · zero external sockets
                  </span></button><button type="button" @click="__vh_12($event)" :class="__vf_13()"><span class="flex items-center gap-1.5 text-[11.5px] font-medium"><Globe class="h-3 w-3 text-amber-600 dark:text-amber-400"></Globe>Allowlisted
                  </span><span class="font-mono-code mt-0.5 text-[10px] text-[var(--fg-subtle)]">{{ __vf_14() }}</span></button></div></PopoverContent></Popover></div><div class="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2"><div class="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between text-[11.5px]"><span class="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]"><Cpu class="h-3 w-3 text-[var(--fg-subtle)]"></Cpu>CPU
              </span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]"><AnimatedCount :value="cpuPct" suffix="%"></AnimatedCount></span></div><div class="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_15()" :style="__vf_16()"></div></div><div class="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]"><span>2 vCPU quota</span><span class="font-mono-num">{{ __vf_17() }}</span></div></div><div class="rounded-[10px] bg-[var(--surface-subtle)] px-3.5 py-2.5 shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between text-[11.5px]"><span class="flex items-center gap-1.5 font-medium text-[var(--fg-muted)]"><HardDrive class="h-3 w-3 text-[var(--fg-subtle)]"></HardDrive>Memory
              </span><span class="font-mono-num text-[12px] font-medium text-[var(--fg)]"><AnimatedCount :value="ramMb" suffix=" MB"></AnimatedCount></span></div><div class="mt-2 h-[5px] overflow-hidden rounded-full bg-[var(--surface-muted)]"><div :class="__vf_18()" :style="__vf_19()"></div></div><div class="mt-1.5 flex items-center justify-between text-[10px] text-[var(--fg-subtle)]"><span>{{ RAM_LIMIT_MB }}MB cap</span><span class="font-mono-num">{{ ramPct }}% allocated</span></div></div></div><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5"><span class="flex items-center gap-1.5 text-[10.5px] font-medium text-[var(--fg-muted)]"><Terminal class="h-3 w-3 text-[var(--fg-subtle)]"></Terminal>stdout
            </span><div class="flex items-center gap-2"><span class="font-mono-num text-[10px]"><template v-if="__vf_20()"><ShimmerText active>streaming</ShimmerText></template><template v-else><span class="text-[var(--fg-subtle)]">{{ __vf_21() }}</span></template></span><CopyMorphButton :text="stdoutText" label="Copy" copiedLabel="Copied" size="xs"></CopyMorphButton></div></div><div :ref="__vref_22" class="font-mono-code max-h-[156px] overflow-y-auto px-3 py-2.5 text-[11px] leading-[1.6]"><template v-for="(line, __idx_23) in logs" :key="__idx_23"><div class="flex items-baseline gap-2.5" :style="__vf_23(line, __idx_23)"><span class="font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]">{{ line.ts }}</span><span :class="__vf_24(line, __idx_23)">[{{ line.tag }}]
                  </span><span class="min-w-0 break-words text-[var(--fg-muted)]">{{ line.text }}</span></div></template></div></div></div>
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
