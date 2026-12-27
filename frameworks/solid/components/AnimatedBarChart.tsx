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
type RangeKey = '7d' | '14d' | '30d';
type SeriesFocus = 'all' | 'autonomous' | 'approvals';
interface DayPoint {
  id: string;
  label: string;
  shortLabel: string;
  autonomous: number;
  approvals: number;
}
const RANGE_DATA: Record<RangeKey, { subtitle: string; points: DayPoint[] }> = {
  '7d': {
    subtitle: 'Daily runs · May 10 – May 16',
    points: [
      { id: '7-1', label: 'Sun · May 10', shortLabel: 'Sun', autonomous: 142, approvals: 18 },
      { id: '7-2', label: 'Mon · May 11', shortLabel: 'Mon', autonomous: 218, approvals: 34 },
      { id: '7-3', label: 'Tue · May 12', shortLabel: 'Tue', autonomous: 264, approvals: 29 },
      { id: '7-4', label: 'Wed · May 13', shortLabel: 'Wed', autonomous: 238, approvals: 41 },
      { id: '7-5', label: 'Thu · May 14', shortLabel: 'Thu', autonomous: 312, approvals: 27 },
      { id: '7-6', label: 'Fri · May 15', shortLabel: 'Fri', autonomous: 289, approvals: 22 },
      { id: '7-7', label: 'Sat · May 16', shortLabel: 'Sat', autonomous: 196, approvals: 14 },
    ],
  },
  '14d': {
    subtitle: 'Daily runs · May 3 – May 16',
    points: [
      { id: '14-1', label: 'May 3', shortLabel: '3', autonomous: 128, approvals: 24 },
      { id: '14-2', label: 'May 4', shortLabel: '4', autonomous: 184, approvals: 31 },
      { id: '14-3', label: 'May 5', shortLabel: '5', autonomous: 205, approvals: 36 },
      { id: '14-4', label: 'May 6', shortLabel: '6', autonomous: 192, approvals: 28 },
      { id: '14-5', label: 'May 7', shortLabel: '7', autonomous: 246, approvals: 33 },
      { id: '14-6', label: 'May 8', shortLabel: '8', autonomous: 231, approvals: 26 },
      { id: '14-7', label: 'May 9', shortLabel: '9', autonomous: 164, approvals: 19 },
      { id: '14-8', label: 'May 10', shortLabel: '10', autonomous: 142, approvals: 18 },
      { id: '14-9', label: 'May 11', shortLabel: '11', autonomous: 218, approvals: 34 },
      { id: '14-10', label: 'May 12', shortLabel: '12', autonomous: 264, approvals: 29 },
      { id: '14-11', label: 'May 13', shortLabel: '13', autonomous: 238, approvals: 41 },
      { id: '14-12', label: 'May 14', shortLabel: '14', autonomous: 312, approvals: 27 },
      { id: '14-13', label: 'May 15', shortLabel: '15', autonomous: 289, approvals: 22 },
      { id: '14-14', label: 'May 16', shortLabel: '16', autonomous: 196, approvals: 14 },
    ],
  },
  '30d': {
    subtitle: '3-day rollups · Apr 17 – May 16',
    points: [
      { id: '30-1', label: 'Apr 17 – 19', shortLabel: 'A17', autonomous: 410, approvals: 86 },
      { id: '30-2', label: 'Apr 20 – 22', shortLabel: 'A20', autonomous: 468, approvals: 92 },
      { id: '30-3', label: 'Apr 23 – 25', shortLabel: 'A23', autonomous: 512, approvals: 78 },
      { id: '30-4', label: 'Apr 26 – 28', shortLabel: 'A26', autonomous: 486, approvals: 84 },
      { id: '30-5', label: 'Apr 29 – May 1', shortLabel: 'A29', autonomous: 564, approvals: 74 },
      { id: '30-6', label: 'May 2 – 4', shortLabel: 'M2', autonomous: 618, approvals: 81 },
      { id: '30-7', label: 'May 5 – 7', shortLabel: 'M5', autonomous: 643, approvals: 97 },
      { id: '30-8', label: 'May 8 – 10', shortLabel: 'M8', autonomous: 537, approvals: 63 },
      { id: '30-9', label: 'May 11 – 13', shortLabel: 'M11', autonomous: 720, approvals: 104 },
      { id: '30-10', label: 'May 14 – 16', shortLabel: 'M14', autonomous: 797, approvals: 63 },
    ],
  },
};
const RANGES: RangeKey[] = ['7d', '14d', '30d'];
const W = 540;
const H = 202;
const PAD = { top: 16, right: 12, bottom: 26, left: 38 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;
const BASELINE_Y = PAD.top + PLOT_H;

export function AnimatedBarChart(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const uid = createUniqueId().replace(/:/g, '');
  const plotRef: { current: any } = { current: null };
  const lastXRef: { current: any } = { current: layout().cols[layout().cols.length - 1]?.centerX ?? PAD.left };
  const lastYRef: { current: any } = { current: layout().cols[layout().cols.length - 1]?.totalY ?? BASELINE_Y };
  const [range, setRange] = createSignal<RangeKey>('7d');
  const [hoverIdx, setHoverIdx] = createSignal<number | null>(null);
  const [seriesFocus, setSeriesFocus] = createSignal<SeriesFocus>('all');
  const [showTrend, setShowTrend] = createSignal(true);
  const stats = createMemo(() => ((() => {
    const totalAuto = points().reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = points().reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...points().map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  })()));
  const layout = createMemo(() => ((() => {
    const n = points().length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / stats().niceCeiling) * PLOT_H;

    const cols = points().map((p, i) => {
      const centerX = PAD.left + slotW * (i + 0.5);
      const autoY = yOf(p.autonomous);
      const autoH = Math.max(2, BASELINE_Y - autoY);
      const appY = yOf(p.approvals);
      const appH = Math.max(2, BASELINE_Y - appY);
      const totalVal = p.autonomous + p.approvals;
      const totalY = yOf(totalVal);

      return {
        ...p,
        i,
        centerX,
        autoX: centerX - barGap / 2 - barW,
        autoY,
        autoH,
        appX: centerX + barGap / 2,
        appY,
        appH,
        totalVal,
        totalY,
        autoPct: totalVal > 0 ? Math.round((p.autonomous / totalVal) * 1000) / 10 : 0,
      };
    });

    const trendPts = cols.map((c) => ({ x: c.centerX, y: c.totalY }));
    const trendPath = buildSmoothPath(trendPts);
    const trendAreaPath =
      trendPts.length > 0
        ? `${trendPath} L ${trendPts[trendPts.length - 1].x.toFixed(2)} ${BASELINE_Y} L ${trendPts[0].x.toFixed(2)} ${BASELINE_Y} Z`
        : '';

    return { cols, barW, slotW, trendPath, trendAreaPath };
  })()));
  const smoothX = createMemo(() => (activeCol() ? activeCol().centerX : lastXRef.current));
  const smoothY = createMemo(() => (targetDotY() !== null ? targetDotY() : lastYRef.current));
  const __der_14 = createMemo(() => (RANGE_DATA[range()]));
  const subtitle = createMemo(() => (__der_14() as any).subtitle);
  const points = createMemo(() => (__der_14() as any).points);
  const activeCol = createMemo(() => (hoverIdx() !== null ? layout().cols[hoverIdx()] ?? null : null));
  const targetDotY = createMemo(() => (activeCol()
    ? seriesFocus() === 'approvals'
      ? activeCol().appY
      : showTrend() && seriesFocus() === 'all'
        ? activeCol().totalY
        : activeCol().autoY
    : null));
  createEffect(() => { if (activeCol() && targetDotY() !== null) {
    lastXRef.current = activeCol().centerX;
    lastYRef.current = targetDotY();
  } });
  const displayTotal = createMemo(() => (activeCol() ? activeCol().totalVal : stats().total));
  const displayAuto = createMemo(() => (activeCol() ? activeCol().autonomous : stats().totalAuto));
  const displayApprovals = createMemo(() => (activeCol() ? activeCol().approvals : stats().totalApprovals));
  const displayAutoPct = createMemo(() => (activeCol() ? activeCol().autoPct : stats().autoPct));
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * points().length);
    setHoverIdx(Math.max(0, Math.min(points().length - 1, idx)));
  };
  const handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(points().length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? points().length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHoverIdx(points().length - 1);
    } else if (e.key === 'Escape') {
      setHoverIdx(null);
    }
  };
  const toggleSeries = (target: 'autonomous' | 'approvals') => {
    setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };
  const leftPct = createMemo(() => ((smoothX() / W) * 100));
  const dotTopPct = createMemo(() => ((smoothY() / H) * 100));
  const dotColor = createMemo(() => (seriesFocus() === 'approvals'
      ? 'var(--chart-amber)'
      : showTrend() && seriesFocus() === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)'));
  const tooltipSide = createMemo(() => (leftPct() > 56 ? 'left' : 'right'));
  const clipId = createMemo(() => (`bar-clip-${uid}`));
  const trendFillId = createMemo(() => (`bar-trend-fill-${uid}`));
  const autoGradId = createMemo(() => (`bar-auto-grad-${uid}`));
  const appGradId = createMemo(() => (`bar-app-grad-${uid}`));
  return (<><div class={cn('surface-frame font-mono-num flex flex-col p-5', className())}><div class="mb-3 flex flex-wrap items-start justify-between gap-2"><div><div class="flex items-center gap-2"><BarChart3 class="h-3.5 w-3.5" style={__agStyle({ color: 'var(--chart-blue)' }, null)} /><span class="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Autonomy vs. Approvals
              </span></div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]"><BlurSwapLabel text={subtitle()} /></div></div><div role="tablist" aria-label="Date range" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]">{RANGES.map((key) => {
              const active = range() === key;
              return (
                <button type="button" role="tab" aria-selected={active} onClick={() => {
                    setRange(key);
                    setHoverIdx(null);
                  }} class={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}<span>{key}</span></button>
              );
            })}</div></div><div class="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]"><button type="button" aria-pressed={seriesFocus() !== 'approvals'} onClick={() => toggleSeries('autonomous')} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus() === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}><span class="h-2 w-2 rounded-[2.5px]" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)} /><span class="text-[var(--fg-muted)]">Autonomous</span></button><button type="button" aria-pressed={seriesFocus() !== 'autonomous'} onClick={() => toggleSeries('approvals')} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus() === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}><span class="h-2 w-2 rounded-[2.5px]" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)} /><span class="text-[var(--fg-muted)]">Approvals</span></button><button type="button" aria-pressed={showTrend()} onClick={() => setShowTrend((prev) => !prev)} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              showTrend()
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )}><span class="h-[2px] w-2.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-slate-line)' }, null)} /><span class="text-[var(--fg-muted)]">Total trend</span></button></div><div ref={(__el: any) => { const __r: any = (plotRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} tabIndex={0} role="application" aria-label="Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars." onPointerMove={handlePointerMove} onPointerDown={handlePointerMove} onPointerLeave={() => setHoverIdx(null)} onBlur={() => setHoverIdx(null)} onKeyDown={handlePlotKeyDown} class="relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><svg viewBox={`0 0 ${W} ${H}`} class="block h-auto w-full overflow-visible" role="img" aria-label="Autonomy versus human approvals grouped bar chart"><defs><clipPath id={clipId()}><rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} /></clipPath><linearGradient id={trendFillId()} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.16" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" /></linearGradient><linearGradient id={autoGradId()} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0.62" /></linearGradient><linearGradient id={appGradId()} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-amber)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-amber)" stopOpacity="0.64" /></linearGradient></defs>{stats().yTicks.map((val) => {
              const y = BASELINE_Y - (val / stats().niceCeiling) * PLOT_H;
              return (
                <g><line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} strokeWidth="1" shapeRendering="crispEdges" vectorEffect="non-scaling-stroke" /><text x={PAD.left - 8} y={y + 3.5} textAnchor="end" fill="var(--fg-subtle)" fontSize="10.5">{val}</text></g>
              );
            })}{showTrend() && (
              <path d={layout().trendAreaPath} fill={`url(#${trendFillId()})`} style={__agStyle(null, { opacity: seriesFocus() === 'all' ? 1 : 0.22 })} />
            )}<g clipPath={`url(#${clipId()})`}>{layout().cols.map((col, idx) => {
                const isHovered = hoverIdx() === idx;
                const isDimmed = hoverIdx() !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, layout().cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  seriesFocus() === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  seriesFocus() === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return (
                  <g><rect x={col.autoX} width={layout().barW} rx={3} fill={`url(#${autoGradId()})`} style={__agStyle(null, {
                        y: col.autoY,
                        height: col.autoH + 3,
                        opacity: autoOpacity,
                      })} /><rect x={col.appX} width={layout().barW} rx={3} fill={`url(#${appGradId()})`} style={__agStyle(null, {
                        y: col.appY,
                        height: col.appH + 3,
                        opacity: appOpacity,
                      })} /></g>
                );
              })}</g>{showTrend() && (
              <g class="transition-opacity duration-150" style={__agStyle({ opacity: seriesFocus() === 'all' ? 1 : 0.25 }, null)}><path d={layout().trendPath} fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /><path d={layout().trendPath} fill="none" stroke="var(--chart-slate-line)" strokeWidth="1.65" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /></g>
            )}{layout().cols.map((col, idx) => {
              const showLabel =
                range() !== '14d' || idx % 2 === 0 || idx === layout().cols.length - 1;
              const isHovered = hoverIdx() === idx;
              if (!showLabel && !isHovered) return null;
              return (
                <text x={col.centerX} y={H - 6} textAnchor="middle" fill={isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'} fontWeight={isHovered ? 500 : 400} fontSize="10.5">{col.shortLabel}</text>
              );
            })}</svg>{activeCol() && (
            <><div aria-hidden="true" class="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40" style={__agStyle({
                  left: `${leftPct()}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null)} /><div aria-hidden="true" class="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" style={__agStyle({
                  left: `${leftPct()}%`,
                  top: `${dotTopPct()}%`,
                  borderColor: dotColor(),
                }, null)} /><div class="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]" style={__agStyle({
                  left:
                    tooltipSide() === 'left'
                      ? `calc(${leftPct()}% - 14px)`
                      : `calc(${leftPct()}% + 14px)`,
                  top: '12px',
                  transform: tooltipSide() === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }, null)}><div class="flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span>{activeCol().label}</span><span class="font-medium text-emerald-700 dark:text-emerald-400">{activeCol().autoPct}% auto
                  </span></div><div class="mt-1.5 space-y-1"><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)} />Autonomous
                    </span><span class="font-medium text-[var(--fg-strong)]">{activeCol().autonomous.toLocaleString('en-US')}</span></div><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)} />Approvals
                    </span><span class="font-medium text-[var(--fg-strong)]">{activeCol().approvals.toLocaleString('en-US')}</span></div><div class="mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1"><span class="text-[var(--fg-subtle)]">Total runs</span><span class="font-medium text-[var(--fg-strong)]">{activeCol().totalVal.toLocaleString('en-US')}</span></div></div></div></>
          )}</div><div class="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"><div class="surface-inset px-3.5 py-2.5"><div class="text-[11px] text-[var(--fg-subtle)]">{activeCol() ? activeCol().label : `Total runs · ${range()}`}</div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount value={displayTotal()} /></span><span class="text-[11px] text-[var(--fg-subtle)]">runs</span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)} /><span>Autonomous</span></div><div class="mt-1 flex items-center gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount value={displayAuto()} /></span><span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400"><AnimatedCount value={displayAutoPct()} suffix="%" /></span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)} /><span>Human approvals</span></div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]"><AnimatedCount value={displayApprovals()} /></span><span class="text-[11px] text-[var(--fg-subtle)]">gates</span></div></div></div></div></>);
}

export default AnimatedBarChart;
