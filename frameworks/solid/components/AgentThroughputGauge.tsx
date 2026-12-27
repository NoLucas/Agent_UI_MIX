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
  "Gauge": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Gauge = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Gauge" class={p.class} size={p.size} style={p.style} />;
const Pause = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Pause" class={p.class} size={p.size} style={p.style} />;
const Play = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Play" class={p.class} size={p.size} style={p.style} />;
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
type ThroughputMode = 'steady' | 'burst';
type ZoneId = 'nominal' | 'headroom' | 'burst';
interface TelemetrySample {
  tokPerSec: number;
  streams: number;
  ttftMs: number;
  queueDepth: number;
}
interface GaugeZoneDef {
  id: ZoneId;
  label: string;
  rangeLabel: string;
  bandRangePct: string;
  start: number;
  end: number;
  capTokPerSec: number;
  color: string;
  peakColor?: string;
}
interface GaugeZoneArcProps {
  zone: GaugeZoneDef;
  smoothRatio: number;
  isActive: boolean;
  isDimmed: boolean;
  isPeakLoad: boolean;
  onHover: (id: ZoneId | null) => void;
}
const MAX_CAPACITY = 5000;
const THRESHOLD_RATIO = 0.8;
const GAUGE_ZONES: GaugeZoneDef[] = [
  {
    id: 'nominal',
    label: 'Nominal',
    rangeLabel: '0–3k',
    bandRangePct: '0–60% band',
    start: 0,
    end: 0.592,
    capTokPerSec: 3000,
    color: 'var(--chart-blue)',
  },
  {
    id: 'headroom',
    label: 'Headroom',
    rangeLabel: '3k–4k',
    bandRangePct: '60–80% band',
    start: 0.608,
    end: 0.792,
    capTokPerSec: 4000,
    color: 'var(--chart-violet)',
  },
  {
    id: 'burst',
    label: 'Burst',
    rangeLabel: '4k–5k',
    bandRangePct: '80–100% band',
    start: 0.808,
    end: 1,
    capTokPerSec: 5000,
    color: 'var(--chart-amber)',
    peakColor: 'var(--chart-magenta)',
  },
];
const MODE_SAMPLES: Record<ThroughputMode, TelemetrySample[]> = {
  steady: [
    { tokPerSec: 2480, streams: 18, ttftMs: 142, queueDepth: 2 },
    { tokPerSec: 2590, streams: 19, ttftMs: 138, queueDepth: 1 },
    { tokPerSec: 2360, streams: 17, ttftMs: 146, queueDepth: 2 },
    { tokPerSec: 2640, streams: 20, ttftMs: 144, queueDepth: 3 },
    { tokPerSec: 2420, streams: 18, ttftMs: 140, queueDepth: 1 },
  ],
  burst: [
    { tokPerSec: 4320, streams: 42, ttftMs: 214, queueDepth: 11 },
    { tokPerSec: 4580, streams: 46, ttftMs: 228, queueDepth: 14 },
    { tokPerSec: 4160, streams: 39, ttftMs: 198, queueDepth: 9 },
    { tokPerSec: 4490, streams: 44, ttftMs: 222, queueDepth: 13 },
    { tokPerSec: 4240, streams: 41, ttftMs: 206, queueDepth: 10 },
  ],
};
const CX = 130;
const CY = 126;
const R = 94;
const STROKE_BASE = 11.5;
const STROKE_ACTIVE = 14.5;
function polarOnArch(cx: number, cy: number, r: number, frac: number) {
  const angle = Math.PI * (1 - frac);
  return {
    x: cx + r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  };
}
function describeSemiArc(cx: number, cy: number, r: number, f0: number, f1: number) {
  const start = polarOnArch(cx, cy, r, f0);
  const end = polarOnArch(cx, cy, r, f1);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}
function GaugeZoneArc(__props: Record<string, any> = {}): JSX.Element {
  const zone = () => __props["zone"];
  const smoothRatio = () => __props["smoothRatio"];
  const isActive = () => __props["isActive"];
  const isDimmed = () => __props["isDimmed"];
  const isPeakLoad = () => __props["isPeakLoad"];
  const onHover = () => __props["onHover"];
  const arcPath = createMemo(() => ((describeSemiArc(CX, CY, R, zone().start, zone().end))));
  const zoneLen = createMemo(() => ((zone().end - zone().start) * Math.PI * R));
  const local = createMemo(() => (Math.max(0, Math.min(1, (smoothRatio() - zone().start) / (zone().end - zone().start)))));
  const dashOffset = createMemo(() => (local() <= 0.0005 ? zoneLen() + 2 : zoneLen() * (1 - local())));
  const fillOpacity = createMemo(() => (smoothRatio() > zone().start + 0.001 ? 1 : 0));
  const fillColor = createMemo(() => (isPeakLoad() && zone().peakColor ? zone().peakColor : zone().color));
  return (<g><path d={arcPath()} fill="none" stroke="var(--chart-grid)" strokeLinecap="butt" style={__agStyle(null, {
          strokeWidth: isActive() ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed() ? 0.35 : 1,
        })} /><path d={arcPath()} fill="none" stroke={fillColor()} strokeLinecap="butt" strokeDasharray={`${zoneLen()} ${zoneLen() + 4}`} strokeDashoffset={dashOffset()} strokeOpacity={fillOpacity()} style={__agStyle({
          transition: 'stroke 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }, {
          strokeWidth: isActive() ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed() ? 0.35 : 1,
        })} /><path d={arcPath()} fill="none" stroke="transparent" strokeWidth={24} class="cursor-pointer" onMouseEnter={() => onHover()(zone().id)} onMouseLeave={() => onHover()(null)} /></g>);
}

export function AgentThroughputGauge(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const [mode, setMode] = createSignal<ThroughputMode>('steady');
  const [sampleIdx, setSampleIdx] = createSignal<number>(0);
  const [live, setLive] = createSignal<boolean>(true);
  const [hoveredZone, setHoveredZone] = createSignal<ZoneId | null>(null);
  const [mounted, setMounted] = createSignal(false);
  const activeZoneDef = createMemo(() => (((hoveredZone() ? GAUGE_ZONES.find((z) => z.id === hoveredZone()) ?? null : null))));
  const ticks = createMemo(() => ((() => {
    const total = 20;
    return Array.from({ length: total + 1 }, (_, i) => {
      const frac = i / total;
      const angle = Math.PI * (1 - frac);
      const isMajor = i % 5 === 0;
      const innerR = R + (isMajor ? 10.5 : 11.5);
      const outerR = R + (isMajor ? 16 : 14);
      return {
        x1: CX + innerR * Math.cos(angle),
        y1: CY - innerR * Math.sin(angle),
        x2: CX + outerR * Math.cos(angle),
        y2: CY - outerR * Math.sin(angle),
        isMajor,
      };
    });
  })()));
  const ceilingNotch = createMemo(() => ((() => {
    const p1 = polarOnArch(CX, CY, R - 9.5, THRESHOLD_RATIO);
    const p2 = polarOnArch(CX, CY, R + 9.5, THRESHOLD_RATIO);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  })()));
  const smoothRatio = createMemo(() => (mounted() ? ratio() : 0.02));
  const sample = createMemo(() => (MODE_SAMPLES[mode()][sampleIdx() % MODE_SAMPLES[mode()].length]));
  const ratio = createMemo(() => (Math.max(0.02, Math.min(1, sample().tokPerSec / MAX_CAPACITY))));
  const utilizationPct = createMemo(() => (Math.round(ratio() * 100)));
  const isHighLoad = createMemo(() => (smoothRatio() >= THRESHOLD_RATIO));
  const isPeakLoad = createMemo(() => (smoothRatio() >= 0.9));
  const liveZoneId = createMemo(() => (smoothRatio() >= 0.8 ? 'burst' : smoothRatio() >= 0.6 ? 'headroom' : 'nominal'));
  const tipPos = createMemo(() => (polarOnArch(CX, CY, R, smoothRatio())));
  const needleTail = createMemo(() => (polarOnArch(CX, CY, R - 18, smoothRatio())));
  const needleTip = createMemo(() => (polarOnArch(CX, CY, R - 8, smoothRatio())));
  const liveAccentColor = createMemo(() => (isPeakLoad()
    ? 'var(--chart-magenta)'
    : isHighLoad()
      ? 'var(--chart-amber)'
      : smoothRatio() >= 0.6
        ? 'var(--chart-violet)'
        : 'var(--chart-blue)'));
  const pillDotColor = createMemo(() => (activeZoneDef()
    ? activeZoneDef().id === 'burst' && isPeakLoad() && activeZoneDef().peakColor
      ? activeZoneDef().peakColor
      : activeZoneDef().color
    : liveAccentColor()));
  createEffect(() => {
    void ([]); const __cleanup = (() => {
    setMounted(true);
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  createEffect(() => {
    void ([live(), mode()]); const __cleanup = (() => {
    if (!live()) return;
    const timer = window.setInterval(() => {
      setSampleIdx((prev) => (prev + 1) % MODE_SAMPLES[mode()].length);
    }, 2200);
    return () => window.clearInterval(timer);
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Gauge class="h-3.5 w-3.5" style={__agStyle({ color: 'var(--chart-blue)' }, null)} /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Throughput Gauge
          </span><button type="button" onClick={() => setLive((v) => !v)} aria-label={live() ? 'Pause live sampling' : 'Resume live sampling'} class="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{live() ? (
              <><RaySpinner size={10} class="text-emerald-500" /><span>Live</span><Pause class="ml-0.5 h-2.5 w-2.5 opacity-60" /></>
            ) : (
              <><span class="h-1.5 w-1.5 rounded-full bg-[var(--fg-subtle)]" /><span>Paused</span><Play class="ml-0.5 h-2.5 w-2.5 opacity-60" /></>
            )}</button></div><><div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5">{(
              [
                { id: 'steady', label: 'Steady' },
                { id: 'burst', label: 'Burst' },
              ] as const
            ).map((opt) => {
              const active = mode() === opt.id;
              return (
                <button type="button" onClick={() => {
                    setMode(opt.id);
                    setSampleIdx(0);
                  }} class={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}<span class="relative z-10">{opt.label}</span></button>
              );
            })}</div></></div><div class="relative flex flex-col items-center pt-1 pb-2" onMouseLeave={() => setHoveredZone(null)}><div class="relative w-full max-w-[274px]"><svg viewBox="0 0 260 146" class="h-auto w-full overflow-visible" role="img" aria-label={`Live throughput ${sample().tokPerSec} tokens per second at ${utilizationPct()}% capacity`}><g aria-hidden="true" pointerEvents="none">{ticks().map((t, idx) => (
                <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.isMajor ? 'var(--chart-baseline)' : 'var(--chart-grid)'} strokeWidth={t.isMajor ? 1.2 : 0.9} strokeLinecap="round" />
              ))}</g>{GAUGE_ZONES.map((zone) => {
              const isActive = hoveredZone() === zone.id;
              const isDimmed = hoveredZone() !== null && !isActive;

              return (
                <GaugeZoneArc zone={zone} smoothRatio={smoothRatio()} isActive={isActive} isDimmed={isDimmed} isPeakLoad={isPeakLoad()} onHover={setHoveredZone} />
              );
            })}<line x1={ceilingNotch().x1} y1={ceilingNotch().y1} x2={ceilingNotch().x2} y2={ceilingNotch().y2} stroke="var(--chart-amber)" strokeOpacity={isHighLoad() ? 0.85 : 0.45} strokeWidth={1.15} strokeLinecap="round" pointerEvents="none" /><g pointerEvents="none" style={__agStyle({
                opacity: hoveredZone() !== null && hoveredZone() !== liveZoneId() ? 0.35 : 1,
                transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }, null)}><line x1={needleTail().x} y1={needleTail().y} x2={needleTip().x} y2={needleTip().y} stroke={liveAccentColor()} strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.75} /><circle cx={tipPos().x} cy={tipPos().y} r={8} fill="var(--surface)" /><circle cx={tipPos().x} cy={tipPos().y} r={4.5} fill={liveAccentColor()} style={__agStyle({ transition: 'fill 280ms cubic-bezier(0.22, 1, 0.36, 1)' }, null)} /><circle cx={tipPos().x} cy={tipPos().y} r={1.6} fill="var(--surface)" /></g><text x={CX - R} y={CY + 16} textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">0
            </text><text x={CX + R} y={CY + 16} textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">5k
            </text></svg><div class="pointer-events-none absolute inset-x-0 bottom-[16px] flex flex-col items-center text-center"><AnimatedCount value={activeZoneDef() ? activeZoneDef().capTokPerSec : sample().tokPerSec} class="text-[28px] font-semibold leading-none tracking-[-0.04em] text-[var(--fg)]" /><span class="mt-1 text-[11px] font-medium text-[var(--fg-subtle)]">{activeZoneDef() ? `${activeZoneDef().label} ceiling` : 'tok / sec'}</span><span class="font-mono-num mt-1.5 inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2px] text-[10px] font-medium text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full transition-colors duration-200" style={__agStyle({ backgroundColor: pillDotColor() }, null)} />{activeZoneDef() ? activeZoneDef().bandRangePct : `${utilizationPct()}% capacity`}</span></div></div><div class="mt-1 flex flex-wrap items-center justify-center gap-1.5">{GAUGE_ZONES.map((zone) => {
            const isActive = hoveredZone() === zone.id;
            const isDimmed = hoveredZone() !== null && !isActive;
            const swatch =
              zone.id === 'burst' && isPeakLoad() && zone.peakColor
                ? zone.peakColor
                : zone.color;

            return (
              <button type="button" onMouseEnter={() => setHoveredZone(zone.id)} onFocus={() => setHoveredZone(zone.id)} onBlur={() => setHoveredZone(null)} class={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )} style={__agStyle(null, { opacity: isDimmed ? 0.35 : 1 })}><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: swatch }, null)} /><span>{zone.label}</span><span class="font-mono-num text-[9.5px] opacity-75">{zone.rangeLabel}</span></button>
            );
          })}</div></div><div class="mt-2.5 grid grid-cols-3 divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-3"><div class="pr-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)} />Streams
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount value={sample().streams} suffix=" active" /></div></div><div class="px-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-violet)' }, null)} />Median TTFT
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount value={sample().ttftMs} suffix=" ms" /></div></div><div class="pl-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({
                backgroundColor: isHighLoad() ? 'var(--chart-amber)' : 'var(--chart-green)',
              }, null)} />Queue
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]"><AnimatedCount value={sample().queueDepth} suffix=" req" /></div></div></div></div>);
}

export default AgentThroughputGauge;
