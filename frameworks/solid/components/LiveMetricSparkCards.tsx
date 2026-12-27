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
  "Activity": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Activity = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Activity" class={p.class} size={p.size} style={p.style} />;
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
type TimeRange = '1h' | '6h' | '24h';
interface SparkMetricConfig {
  id: 'rpm' | 'latency' | 'tokens' | 'spend';
  label: string;
  stroke: string;
  kind: 'count' | 'cost';
  suffix?: string;
  formatCompact: (v: number) => string;
  series: Record<TimeRange, number[]>;
}
interface Point {
  x: number;
  y: number;
}
const POINT_COUNT = 20;
const TIMESTAMPS: Record<TimeRange, string[]> = {
  '1h': [
    '11:03', '11:06', '11:09', '11:12', '11:15', '11:18', '11:21', '11:24', '11:27', '11:30',
    '11:33', '11:36', '11:39', '11:42', '11:45', '11:48', '11:51', '11:54', '11:57', '12:00',
  ],
  '6h': [
    '06:18', '06:36', '06:54', '07:12', '07:30', '07:48', '08:06', '08:24', '08:42', '09:00',
    '09:18', '09:36', '09:54', '10:12', '10:30', '10:48', '11:06', '11:24', '11:42', '12:00',
  ],
  '24h': [
    '13:00', '14:15', '15:30', '16:45', '18:00', '19:15', '20:30', '21:45', '23:00', '00:15',
    '01:30', '02:45', '04:00', '05:15', '06:30', '07:45', '09:00', '10:15', '11:00', '12:00',
  ],
};
const METRICS: SparkMetricConfig[] = [
  {
    id: 'rpm',
    label: 'Requests / min',
    stroke: 'var(--chart-blue)',
    kind: 'count',
    formatCompact: (v) => `${Math.round(v).toLocaleString('en-US')}`,
    series: {
      '1h': [940, 985, 1020, 1065, 1110, 1090, 1145, 1210, 1295, 1340, 1280, 1240, 1275, 1315, 1390, 1420, 1365, 1310, 1290, 1324],
      '6h': [680, 720, 760, 810, 890, 940, 1015, 1090, 1160, 1240, 1295, 1330, 1280, 1225, 1260, 1310, 1355, 1380, 1345, 1324],
      '24h': [820, 910, 980, 1040, 990, 860, 740, 620, 510, 440, 410, 430, 495, 610, 780, 960, 1150, 1280, 1340, 1324],
    },
  },
  {
    id: 'latency',
    label: 'P95 Latency',
    stroke: 'var(--chart-violet)',
    kind: 'count',
    suffix: ' ms',
    formatCompact: (v) => `${Math.round(v)}ms`,
    series: {
      '1h': [142, 138, 145, 151, 148, 156, 162, 174, 198, 212, 189, 176, 164, 158, 169, 173, 155, 149, 144, 146],
      '6h': [128, 131, 134, 139, 145, 152, 149, 164, 178, 185, 192, 184, 171, 162, 158, 166, 159, 151, 148, 146],
      '24h': [154, 162, 171, 168, 158, 144, 132, 124, 118, 115, 114, 119, 126, 135, 146, 162, 178, 169, 152, 146],
    },
  },
  {
    id: 'tokens',
    label: 'Token Rate',
    stroke: 'var(--chart-green)',
    kind: 'count',
    suffix: 'k/s',
    formatCompact: (v) => `${v.toFixed(1)}k`,
    series: {
      '1h': [31.2, 32.8, 34.1, 35.6, 37.2, 36.4, 38.9, 41.2, 44.8, 46.5, 43.9, 42.1, 43.4, 45.2, 48.1, 49.4, 46.8, 44.5, 43.2, 44.6],
      '6h': [22.4, 24.1, 25.8, 28.0, 30.6, 32.4, 35.2, 38.1, 40.4, 43.2, 45.1, 46.0, 44.2, 41.8, 43.1, 45.0, 46.4, 47.2, 45.3, 44.6],
      '24h': [28.4, 31.8, 34.5, 36.2, 33.9, 29.1, 24.6, 20.4, 16.8, 14.2, 13.5, 14.4, 16.9, 21.3, 27.8, 34.6, 40.8, 44.9, 46.2, 44.6],
    },
  },
  {
    id: 'spend',
    label: 'Spend / hr',
    stroke: 'var(--chart-amber)',
    kind: 'cost',
    formatCompact: (v) => `$${v.toFixed(2)}`,
    series: {
      '1h': [13.2, 13.8, 14.3, 14.9, 15.6, 15.2, 16.1, 17.3, 18.9, 19.6, 18.4, 17.8, 18.1, 18.9, 20.1, 20.6, 19.5, 18.6, 18.1, 18.74],
      '6h': [9.8, 10.4, 11.2, 12.1, 13.2, 14.1, 15.2, 16.4, 17.5, 18.6, 19.4, 19.8, 19.0, 18.0, 18.5, 19.2, 19.7, 20.0, 19.1, 18.74],
      '24h': [12.1, 13.5, 14.8, 15.4, 14.3, 12.4, 10.6, 8.9, 7.4, 6.2, 5.9, 6.3, 7.5, 9.4, 12.0, 14.9, 17.6, 19.2, 19.6, 18.74],
    },
  },
];
const SVG_W = 240;
const SVG_H = 62;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 6;
const BASELINE_Y = SVG_H - PAD_BOTTOM;
const INNER_H = BASELINE_Y - PAD_TOP;
const GRID_FRACTIONS = [0, 0.5, 1] as const;
function buildPoints(values: number[]): Point[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const paddedMin = min - span * 0.08;
  const paddedSpan = span * 1.16;
  const innerW = SVG_W - PAD_X * 2;

  return values.map((v, idx) => ({
    x: PAD_X + (idx / (values.length - 1)) * innerW,
    y: PAD_TOP + INNER_H - ((v - paddedMin) / paddedSpan) * INNER_H,
  }));
}
function buildAreaPath(linePath: string, pts: Point[]): string {
  if (pts.length === 0) return '';
  const last = pts[pts.length - 1];
  const first = pts[0];
  return `${linePath} L ${last.x.toFixed(2)} ${BASELINE_Y} L ${first.x.toFixed(2)} ${BASELINE_Y} Z`;
}
function samplePointAt(pts: Point[], fractionalIdx: number): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  const clamped = Math.max(0, Math.min(pts.length - 1, fractionalIdx));
  const lo = Math.floor(clamped);
  const hi = Math.min(pts.length - 1, lo + 1);
  const t = clamped - lo;
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    y: pts[lo].y + (pts[hi].y - pts[lo].y) * t,
  };
}

export function LiveMetricSparkCards(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const uid = createUniqueId().replace(/:/g, '');
  const [range, setRange] = createSignal<TimeRange>('1h');
  const [hoverIndex, setHoverIndex] = createSignal<number | null>(null);
  const [activeCardId, setActiveCardId] = createSignal<SparkMetricConfig['id'] | null>(null);
  const computedMetrics = createMemo(() => ((() => {
    return METRICS.map((metric) => {
      const data = metric.series[range()];
      const pts = buildPoints(data);
      const linePath = buildSmoothPath(pts);
      const areaPath = buildAreaPath(linePath, pts);
      const min = Math.min(...data);
      const max = Math.max(...data);
      const avg = data.reduce((s, n) => s + n, 0) / data.length;
      return { metric, data, pts, linePath, areaPath, min, max, avg };
    });
  })()));
  const smoothIdx = createMemo(() => (activeIdx()));
  const activeIdx = createMemo(() => (hoverIndex() ?? POINT_COUNT - 1));
  const activeTimestamp = createMemo(() => (TIMESTAMPS[range()][activeIdx()]));
  const isScrubbing = createMemo(() => (hoverIndex() !== null));
  const handlePointerMove = (
    cardId: SparkMetricConfig['id'],
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const innerPadRatio = PAD_X / SVG_W;
    const rawRatio = (e.clientX - rect.left) / rect.width;
    const clamped = Math.max(
      0,
      Math.min(1, (rawRatio - innerPadRatio) / (1 - innerPadRatio * 2))
    );
    const idx = Math.round(clamped * (POINT_COUNT - 1));
    setHoverIndex(idx);
    setActiveCardId(cardId);
  };
  const clearHover = () => {
    setHoverIndex(null);
    setActiveCardId(null);
  };
  return (<><div class={cn('surface-frame font-mono-num flex flex-col p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Activity class="h-3.5 w-3.5" style={__agStyle({ color: 'var(--chart-blue)' }, null)} /><span class="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Synchronized Telemetry
            </span><span class="rounded-[5px] bg-[var(--chart-tile)] px-1.5 py-0.5 text-[10.5px] text-[var(--fg-muted)]">{isScrubbing() ? `Scrubbing · ${activeTimestamp()}` : `Live · ${activeTimestamp()}`}</span></div><div role="tablist" aria-label="Telemetry timeframe" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]">{(['1h', '6h', '24h'] as TimeRange[]).map((r) => {
              const active = range() === r;
              return (
                <button type="button" role="tab" aria-selected={active} onClick={() => {
                    setRange(r);
                    clearHover();
                  }} class={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2 py-0.5 font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}<span>{r}</span></button>
              );
            })}</div></div><div class="grid grid-cols-1 overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)] sm:grid-cols-2" onPointerLeave={clearHover}>{computedMetrics().map(
            ({ metric, data, pts, linePath, areaPath, min, max, avg }, cellIdx) => {
              const value = data[activeIdx()];
              const deltaPct = Math.round(((value - avg) / avg) * 100);
              const glidePt = samplePointAt(pts, smoothIdx());
              const leftPct = (glidePt.x / SVG_W) * 100;
              const topPct = (glidePt.y / SVG_H) * 100;
              const tooltipSide: 'left' | 'right' = leftPct > 54 ? 'left' : 'right';
              const showPopover = isScrubbing() && activeCardId() === metric.id;

              const deltaPositiveIsGood = metric.id !== 'latency' && metric.id !== 'spend';
              const deltaTone =
                deltaPct === 0
                  ? 'bg-[var(--chart-tile)] text-[var(--fg-subtle)]'
                  : (deltaPct > 0) === deltaPositiveIsGood
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/14 text-amber-700 dark:text-amber-300';

              const gradId = `spark-fill-${metric.id}-${uid}`;

              return (
                <div class={cn(
                    'relative flex flex-col justify-between bg-[var(--surface)] p-3.5 transition-colors duration-150 hover:bg-[var(--surface-subtle)]',
                    cellIdx > 0 && 'border-t border-[var(--hairline)]',
                    cellIdx === 1 && 'sm:border-t-0',
                    cellIdx % 2 === 1 && 'sm:border-l sm:border-[var(--hairline)]'
                  )}><div class="flex items-start justify-between gap-2"><div><div class="flex items-center gap-1.5 text-[11.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: metric.stroke }, null)} /><span>{metric.label}</span></div><div class="mt-1 text-[20px] leading-none font-medium tracking-[-0.025em] text-[var(--fg-strong)]">{metric.kind === 'cost' ? (
                          <AnimatedCost value={value} />
                        ) : (
                          <AnimatedCount value={value} suffix={metric.suffix} />
                        )}</div></div><div class="flex flex-col items-end"><span class={cn(
                          'rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                          deltaTone
                        )}>{deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}</span><div class="mt-1 text-[10px] text-[var(--fg-subtle)]">{isScrubbing() ? activeTimestamp() : 'vs avg'}</div></div></div><div onPointerMove={(e) => handlePointerMove(metric.id, e)} onPointerDown={(e) => handlePointerMove(metric.id, e)} onPointerLeave={() => setActiveCardId(null)} class="relative mt-2.5 h-[62px] w-full cursor-crosshair touch-none select-none"><svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} preserveAspectRatio="none" class="block h-full w-full overflow-visible" role="img" aria-label={`${metric.label} sparkline`}><defs><linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={metric.stroke} stopOpacity="0.16" /><stop offset="100%" stopColor={metric.stroke} stopOpacity="0" /></linearGradient></defs>{GRID_FRACTIONS.map((fraction) => {
                        const y = PAD_TOP + INNER_H * fraction;
                        const isZero = fraction === 1;
                        return (
                          <line x1={PAD_X} x2={SVG_W - PAD_X} y1={y} y2={y} stroke={isZero ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} strokeWidth="1" shapeRendering="crispEdges" />
                        );
                      })}<path d={areaPath} fill={`url(#${gradId})`} style={__agStyle(null, { opacity: 1 })} /><path d={linePath} fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /><path d={linePath} fill="none" stroke={metric.stroke} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /></svg>{isScrubbing() && (
                      <div aria-hidden="true" class="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/45 dark:border-zinc-400/45" style={__agStyle({
                          left: `${leftPct}%`,
                          top: `${(PAD_TOP / SVG_H) * 100}%`,
                          bottom: `${(PAD_BOTTOM / SVG_H) * 100}%`,
                        }, null)} />
                    )}<div aria-hidden="true" class="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" style={__agStyle({
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        borderColor: metric.stroke,
                        opacity: isScrubbing() ? 1 : 0.9,
                      }, null)} />{showPopover && (
                      <div class="chart-tooltip-popover pointer-events-none absolute z-30 min-w-[132px] px-2.5 py-2 text-[11px]" style={__agStyle({
                          left:
                            tooltipSide === 'left'
                              ? `calc(${leftPct}% - 12px)`
                              : `calc(${leftPct}% + 12px)`,
                          top: '2px',
                          transform:
                            tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                        }, null)}><div class="text-[10px] text-[var(--fg-subtle)]">{activeTimestamp()}</div><div class="mt-1 flex items-center justify-between gap-2.5"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: metric.stroke }, null)} />{metric.formatCompact(value)}</span><span class={cn(
                              'text-[10px] font-medium',
                              deltaPct === 0
                                ? 'text-[var(--fg-subtle)]'
                                : (deltaPct > 0) === deltaPositiveIsGood
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-300'
                            )}>{deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}</span></div></div>
                    )}</div><div class="mt-2.5 grid grid-cols-3 gap-1 border-t border-[var(--hairline)] pt-2 text-[10.5px]"><div class="flex items-center justify-between sm:block"><span class="text-[var(--fg-subtle)]">Low </span><span class="font-medium text-[var(--fg-muted)]">{metric.formatCompact(min)}</span></div><div class="flex items-center justify-between sm:block sm:text-center"><span class="text-[var(--fg-subtle)]">Avg </span><span class="font-medium text-[var(--fg-muted)]">{metric.formatCompact(avg)}</span></div><div class="flex items-center justify-between sm:block sm:text-right"><span class="text-[var(--fg-subtle)]">Peak </span><span class="font-medium text-[var(--fg)]">{metric.formatCompact(max)}</span></div></div></div>
              );
            }
          )}</div></div></>);
}

export default LiveMetricSparkCards;
