import { createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import '../foundation/tokens.css';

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

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const BarChart3 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="BarChart3" class={p.class} size={p.size} style={p.style} />;
function Button(p: any) {
  const v = p.variant ?? 'secondary';
  const sz = p.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return <button type={p.type ?? 'button'} disabled={p.disabled} aria-label={p['aria-label']} title={p.title} onClick={p.onClick} onPointerDown={p.onPointerDown} class={cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p.class)}>{p.children}</button>;
}
function AnimatedCount(p: { value: number; suffix?: string; prefix?: string; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>{p.prefix ?? ''}{typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}{p.suffix ?? ''}</span>;
}
function AnimatedCost(p: { value: number; decimals?: number; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>;
}
function BlurSwapLabel(p: { text: string; shimmer?: boolean; class?: string }) {
  return <span class={cn('inline-block transition-opacity duration-150', p.class)}>{p.text}</span>;
}
function FoldPanel(p: { open: boolean; calm?: boolean; class?: string; innerClassName?: string; children?: any }) {
  return <div class={cn('ag-fold-grid', p.class)} data-open={p.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p.innerClassName)}>{p.children}</div></div>;
}
function CopyMorphButton(p: { text: string; label?: string; copiedLabel?: string; size?: string; class?: string; onCopied?: () => void }) {
  const [copied, setCopied] = createSignal(false);
  return (
    <button type="button" class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p.class)}
      onClick={(e) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text); p.onCopied?.(); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied() ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy')}
    </button>
  );
}
function SpringSwitch(p: { checked: boolean; onCheckedChange?: (v: boolean) => void; 'aria-label'?: string; class?: string }) {
  return (
    <button type="button" role="switch" aria-checked={p.checked} aria-label={p['aria-label']} onClick={() => p.onCheckedChange?.(!p.checked)}
      class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p.class)}>
      <span class="block h-4 w-4 rounded-full bg-white shadow" />
    </button>
  );
}
function RaySpinner(p: { size?: number; class?: string }) {
  const s = p.size ?? 14;
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p.class)}>{[0,1,2,3,4,5,6,7].map((i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />)}</svg>;
}
function SpinnerRing(p: { class?: string }) { return <RaySpinner size={14} class={p.class} />; }
function AnimatedCheck(p: { class?: string }) {
  return <svg viewBox="0 0 14 14" fill="none" class={p.class ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>;
}
function DrawCheckCircle(p: { checked?: boolean; size?: number; class?: string }) {
  const s = p.size ?? 16;
  return <span style={`width:${s}px;height:${s}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p.class)}>{p.checked !== false ? '✓' : ''}</span>;
}
function ShimmerText(p: { children?: any; text?: string; active?: boolean; class?: string }) { return <span class={cn(p.active !== false && 'animate-pulse', p.class)}>{p.text ?? p.children}</span>; }
function Kbd(p: { children?: any; class?: string }) { return <kbd class={cn('font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]', p.class)}>{p.children}</kbd>; }
function Tooltip(p: { content?: any; side?: string; children?: any }) { return <span title={typeof p.content === 'string' ? p.content : undefined}>{p.children}</span>; }
function Popover(p: { open?: boolean; onOpenChange?: (v: boolean) => void; children?: any }) { return <div class="relative inline-block">{p.children}</div>; }
function PopoverTrigger(p: { asChild?: boolean; children?: any }) { return <>{p.children}</>; }
function PopoverContent(p: { align?: string; onClick?: any; children?: any; class?: string }) { return <div onClick={p.onClick} class={cn('rounded-[11px] bg-[var(--surface)] p-3 shadow-[var(--shadow-floating)]', p.class)}>{p.children}</div>; }
function FixedSkeleton(p: { class?: string; style?: any }) { return <div style={p.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p.class)} />; }
function ToolBadgeCluster(p: { tools?: string[]; size?: string; withTooltips?: boolean; class?: string }) { return <span class={cn('inline-flex items-center gap-1', p.class)}>{(p.tools || []).map((t) => <span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>)}</span>; }
function AgentStatusPill(p: { status?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p.class)}>{p.label ?? p.status}</span>; }
function StatusPill(p: { status?: string; interactive?: boolean; onClick?: any; class?: string }) {
  const s = p.status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return p.interactive ? <button type="button" onClick={p.onClick} class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, p.class)}>{lbl}</button> : <span class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, p.class)}>{lbl}</span>;
}
function ToolChip(p: { tool?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p.class)}>{p.label ?? p.tool}</span>; }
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

export function LatencyHistogram(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const uid = createUniqueId().replace(/:/g, '');
  const plotRef: { current: any } = { current: null };
  const [metric, setMetric] = createSignal<LatencyMetric>('ttft');
  const [hoveredIdx, setHoveredIdx] = createSignal<number | null>(null);
  const [focusedPercentile, setFocusedPercentile] = createSignal<PercentileKey | null>(null);
  const stats = createMemo(() => ((() => {
    const total = dataset().buckets.reduce((acc, b) => acc + b.count, 0);
    const maxCount = Math.max(...dataset().buckets.map((b) => b.count), 1);
    const peakIndex = dataset().buckets.findIndex((b) => b.count === maxCount);
    const niceCeiling = Math.ceil(maxCount / 1000) * 1000;
    const stepCount = niceCeiling / 1000;
    const yTicks = Array.from({ length: stepCount + 1 }, (_, i) => i * 1000);
    const p50 = computePercentile(dataset().buckets, total, 0.5);
    const p95 = computePercentile(dataset().buckets, total, 0.95);
    const p99 = computePercentile(dataset().buckets, total, 0.99);

    let running = 0;
    const cumulativePcts = dataset().buckets.map((b) => {
      running += b.count;
      return Math.min(100, Math.round((running / total) * 1000) / 10);
    });

    return { total, maxCount, peakIndex, niceCeiling, yTicks, p50, p95, p99, cumulativePcts };
  })()));
  const geometry = createMemo(() => ((() => {
    const n = dataset().buckets.length;
    const slotW = PLOT_W / n;
    const barGap = 4;
    const barW = Math.max(4, slotW - barGap);

    const bars = dataset().buckets.map((b, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const x = centerX - barW / 2;
      const barH = Math.max(3, (b.count / stats().niceCeiling) * PLOT_H);
      const y = BASELINE_Y - barH;
      return {
        ...b,
        i,
        x,
        y,
        barW,
        barH,
        centerX,
        sharePct: ((b.count / stats().total) * 100).toFixed(1),
        cdfPct: stats().cumulativePcts[i],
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
  const dataset = createMemo(() => (METRIC_DATA[metric()]));
  const activeIdx = createMemo(() => (hoveredIdx() !== null
      ? hoveredIdx()
      : focusedPercentile() !== null
        ? stats()[focusedPercentile()].bucketIndex
        : null));
  const activeBar = createMemo(() => (activeIdx() !== null ? geometry().bars[activeIdx()] : null));
  const inspectedBar = createMemo(() => (activeBar() ?? geometry().bars[stats().peakIndex]));
  const getBucketMeta = (
    idx: number
  ): { label: string; badgeClass: string; colorVar: string } => {
    if (idx <= stats().p50.bucketIndex) {
      return {
        label: '≤ P50',
        badgeClass: 'bg-zinc-500/[0.09] text-zinc-700 dark:bg-zinc-400/14 dark:text-zinc-300',
        colorVar: 'var(--chart-slate-line)',
      };
    }
    if (idx <= stats().p95.bucketIndex) {
      return {
        label: 'P50–P95',
        badgeClass: 'bg-sky-500/[0.12] text-sky-700 dark:bg-sky-400/16 dark:text-sky-300',
        colorVar: 'var(--chart-blue)',
      };
    }
    if (idx <= stats().p99.bucketIndex) {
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
  const inspectedMeta = createMemo(() => (getBucketMeta(inspectedBar().i)));
  const activeMeta = createMemo(() => (activeBar() ? getBucketMeta(activeBar().i) : null));
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * dataset().buckets.length);
    setHoveredIdx(Math.max(0, Math.min(dataset().buckets.length - 1, idx)));
  };
  const percentileChips = createMemo(() => ([
    {
      key: 'p50',
      label: 'P50',
      sublabel: 'Median',
      value: stats().p50.ms,
      colorVar: 'var(--chart-slate-line)',
    },
    {
      key: 'p95',
      label: 'P95',
      sublabel: 'Tail',
      value: stats().p95.ms,
      colorVar: 'var(--chart-blue)',
    },
    {
      key: 'p99',
      label: 'P99',
      sublabel: 'Extreme',
      value: stats().p99.ms,
      colorVar: 'var(--chart-amber)',
    },
  ]));
  const xTickIndices = createMemo(() => ([0, 5, 10, dataset().buckets.length - 1]));
  const densityFillId = createMemo(() => (`latency-density-fill-${uid}`));
  const barClipId = createMemo(() => (`latency-bar-clip-${uid}`));
  const activeLeftPct = createMemo(() => (activeBar() ? (activeBar().centerX / W) * 100 : 0));
  const activeTopPct = createMemo(() => (activeBar() ? (activeBar().y / H) * 100 : 0));
  const tooltipSide = createMemo(() => (activeLeftPct() > 56 ? 'left' : 'right'));
  const markerX = (plotFraction: number) =>
    ((PAD.left + Math.min(0.97, plotFraction) * PLOT_W) / W) * 100;
  return (<><div class={cn('surface-frame font-mono-num flex flex-col p-5', className())}><div class="mb-3.5 flex flex-wrap items-start justify-between gap-2"><div><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5" style={__agStyle({ color: 'var(--chart-blue)' }, null)} /><span class="text-[13px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Latency Histogram
              </span><span class="text-[11px] text-[var(--fg-subtle)]">· {stats().total.toLocaleString('en-US')}reqs
              </span></div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{dataset().fullLabel}· SLA ≤ {dataset().targetMs}ms
            </div></div><div role="tablist" aria-label="Latency metric" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5 text-[11px]">{METRIC_ORDER.map((key) => {
              const active = metric() === key;
              return (
                <button type="button" role="tab" aria-selected={active} onClick={() => {
                    setMetric(key);
                    setHoveredIdx(null);
                  }} class={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}<span>{METRIC_DATA[key].label}</span></button>
              );
            })}</div></div><div class="surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden">{percentileChips().map((chip) => {
            const isFocused = focusedPercentile() === chip.key;
            return (
              <button type="button" onMouseEnter={() => setFocusedPercentile(chip.key)} onMouseLeave={() => setFocusedPercentile(null)} onClick={() =>
                  setFocusedPercentile((prev) => (prev === chip.key ? null : chip.key))} class={cn(
                  'cursor-pointer px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-[var(--surface-hover)]',
                  isFocused && 'bg-[var(--surface-hover)]'
                )}><div class="flex items-center justify-between gap-1 text-[10.5px] text-[var(--fg-subtle)]"><span class="inline-flex items-center gap-1.5 font-medium text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: chip.colorVar }, null)} />{chip.label}</span><span class="hidden sm:inline">{chip.sublabel}</span></div><div class="mt-1 text-[15px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount value={chip.value} suffix=" ms" /></div></button>
            );
          })}</div><div ref={(__el: any) => { const __r: any = (plotRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} onPointerMove={handlePointerMove} onPointerDown={handlePointerMove} onPointerLeave={() => setHoveredIdx(null)} class="relative w-full cursor-crosshair touch-none select-none"><svg viewBox={`0 0 ${W} ${H}`} class="block h-auto w-full overflow-visible" role="img" aria-label={`${dataset().fullLabel} latency distribution histogram`}><defs><clipPath id={barClipId()}><rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} /></clipPath><linearGradient id={densityFillId()} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.18" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" /></linearGradient></defs>{stats().yTicks.map((val) => {
              const y = BASELINE_Y - (val / stats().niceCeiling) * PLOT_H;
              return (
                <g><line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} strokeWidth="1" shapeRendering="crispEdges" /><text x={PAD.left - 8} y={y + 3.5} textAnchor="end" fill="var(--fg-subtle)" fontSize="10.5">{formatCountTick(val)}</text></g>
              );
            })}<path d={geometry().densityAreaPath} fill={`url(#${densityFillId()})`} style={__agStyle(null, { opacity: 1 })} /><g clipPath={`url(#${barClipId()})`}>{geometry().bars.map((bar, idx) => {
                const isHighlighted = activeIdx() === idx;
                const isDimmed = activeIdx() !== null && activeIdx() !== idx;
                const meta = getBucketMeta(idx);
                const baseOpacity =
                  idx <= stats().p50.bucketIndex
                    ? 0.24
                    : idx <= stats().p95.bucketIndex
                      ? 0.34
                      : idx <= stats().p99.bucketIndex
                        ? 0.44
                        : 0.48;
                const { delay, duration } = laggedStagger(idx, geometry().bars.length, {
                  lagRatio: 0.08,
                  itemDuration: 0.42,
                  maxTotalDelay: 0.24,
                });

                return (
                  <rect x={bar.x} width={bar.barW} rx={3} fill={meta.colorVar} style={__agStyle(null, {
                      y: bar.y,
                      height: bar.barH + 3,
                      opacity: isHighlighted ? 0.92 : isDimmed ? baseOpacity * 0.5 : baseOpacity,
                    })} />
                );
              })}</g><path d={geometry().densityPath} fill="none" stroke="var(--surface)" strokeWidth="4.2" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /><path d={geometry().densityPath} fill="none" stroke="var(--chart-blue)" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} />{xTickIndices().map((idx, pos) => {
              const b = geometry().bars[idx];
              const isLast = pos === xTickIndices().length - 1;
              return (
                <text x={isLast ? W - PAD.right : pos === 0 ? PAD.left : b.centerX} y={H - 6} textAnchor={pos === 0 ? 'start' : isLast ? 'end' : 'middle'} fill="var(--fg-subtle)" fontSize="10.5">{isLast ? `${b.maxMs}ms` : `${b.minMs}ms`}</text>
              );
            })}</svg><div aria-hidden="true" class="pointer-events-none absolute inset-0">{(
              [
                {
                  key: 'p50' as const,
                  label: 'P50',
                  leftPct: markerX(stats().p50.plotFraction),
                  color: 'var(--fg-subtle)',
                  lineCls: 'border-zinc-400/50 dark:border-zinc-500/55',
                },
                {
                  key: 'p95' as const,
                  label: 'P95',
                  leftPct: markerX(stats().p95.plotFraction),
                  color: 'var(--chart-blue)',
                  lineCls: 'border-sky-500/45 dark:border-sky-400/50',
                },
                {
                  key: 'p99' as const,
                  label: 'P99',
                  leftPct: markerX(stats().p99.plotFraction),
                  color: 'var(--chart-amber)',
                  lineCls: 'border-amber-500/55 dark:border-amber-400/55',
                },
              ]
            ).map((m) => (
              <div class="absolute -translate-x-1/2" style={__agStyle({
                  top: '2px',
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, {
                  left: `${m.leftPct}%`,
                  opacity:
                    focusedPercentile() === null || focusedPercentile() === m.key ? 0.95 : 0.24,
                })}><span class="absolute top-0 left-1/2 -translate-x-1/2 text-[9.5px] font-medium tracking-[-0.01em]" style={__agStyle({ color: m.color }, null)}>{m.label}</span><div class={cn(
                    'absolute top-4 bottom-0 left-1/2 -translate-x-1/2 border-l border-dashed',
                    m.lineCls
                  )} /></div>
            ))}</div>{activeBar() && activeMeta() && (
            <><div aria-hidden="true" class="chart-scrub-smooth pointer-events-none absolute z-10 w-[1px] bg-black/14 dark:bg-white/18" style={__agStyle({
                  left: `${activeLeftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null)} /><div aria-hidden="true" class="chart-scrub-smooth pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" style={__agStyle({
                  left: `${activeLeftPct()}%`,
                  top: `${activeTopPct()}%`,
                  borderColor: activeMeta().colorVar,
                }, null)} />{hoveredIdx() !== null && (
                <div class="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[178px] px-3 py-2.5 text-[11.5px]" style={__agStyle({
                    left:
                      tooltipSide() === 'left'
                        ? `calc(${activeLeftPct()}% - 14px)`
                        : `calc(${activeLeftPct()}% + 14px)`,
                    top: '20px',
                    transform: tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                  }, null)}><div class="flex items-center justify-between gap-2"><span class="font-medium text-[var(--fg-strong)]">{activeBar().minMs}–{activeBar().maxMs}ms
                    </span><span class={cn(
                        'rounded-[5px] px-1.5 py-[1px] text-[9.5px] font-medium',
                        activeMeta().badgeClass
                      )}>{activeMeta().label}</span></div><div class="mt-1.5 space-y-1"><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-full" style={__agStyle({ backgroundColor: activeMeta().colorVar }, null)} />Requests
                      </span><span class="font-medium text-[var(--fg-strong)]">{activeBar().count.toLocaleString('en-US')}</span></div><div class="flex items-center justify-between gap-3 text-[11px]"><span class="text-[var(--fg-subtle)]">Share · CDF</span><span class="text-[var(--fg-muted)]">{activeBar().sharePct}% · {activeBar().cdfPct}%
                      </span></div></div></div>
              )}</>
          )}</div><div class="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11.5px]"><div class="flex items-center gap-2"><span class="text-[var(--fg-subtle)]">{activeBar() ? 'Bucket' : 'Peak bucket'}</span><span class="font-medium text-[var(--fg-strong)]">{inspectedBar().minMs}–{inspectedBar().maxMs}ms
            </span><span class={cn(
                'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium',
                inspectedMeta().badgeClass
              )}>{inspectedMeta().label}</span></div><div class="flex items-center gap-2 text-[11px]"><span class="font-medium text-[var(--fg-strong)]">{inspectedBar().count.toLocaleString('en-US')}reqs
            </span><span class="text-[var(--fg-subtle)]">({inspectedBar().sharePct}% · P{Math.round(inspectedBar().cdfPct)})
            </span></div></div></div></>);
}

export default LatencyHistogram;
