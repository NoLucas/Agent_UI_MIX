<script lang="ts">
let { class: className = '' }: { class?: string } = $props();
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
const Gauge = "Gauge";
const Pause = "Pause";
const Play = "Play";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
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
let mode = $state<ThroughputMode>('steady');
const setMode = (__next: any) => { mode = typeof __next === 'function' ? __next(mode) : __next; };
let sampleIdx = $state<number>(0);
const setSampleIdx = (__next: any) => { sampleIdx = typeof __next === 'function' ? __next(sampleIdx) : __next; };
let live = $state<boolean>(true);
const setLive = (__next: any) => { live = typeof __next === 'function' ? __next(live) : __next; };
let hoveredZone = $state<ZoneId | null>(null);
const setHoveredZone = (__next: any) => { hoveredZone = typeof __next === 'function' ? __next(hoveredZone) : __next; };
let mounted = $state(false);
const setMounted = (__next: any) => { mounted = typeof __next === 'function' ? __next(mounted) : __next; };
const activeZoneDef = $derived.by(() => (((hoveredZone ? GAUGE_ZONES.find((z) => z.id === hoveredZone) ?? null : null))));
const ticks = $derived.by(() => ((() => {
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
const ceilingNotch = $derived.by(() => ((() => {
    const p1 = polarOnArch(CX, CY, R - 9.5, THRESHOLD_RATIO);
    const p2 = polarOnArch(CX, CY, R + 9.5, THRESHOLD_RATIO);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  })()));
const smoothRatio = $derived((mounted ? ratio : 0.02));
const sample = $derived(MODE_SAMPLES[mode][sampleIdx % MODE_SAMPLES[mode].length]);
const ratio = $derived(Math.max(0.02, Math.min(1, sample.tokPerSec / MAX_CAPACITY)));
const utilizationPct = $derived(Math.round(ratio * 100));
const isHighLoad = $derived(smoothRatio >= THRESHOLD_RATIO);
const isPeakLoad = $derived(smoothRatio >= 0.9);
const liveZoneId = $derived(smoothRatio >= 0.8 ? 'burst' : smoothRatio >= 0.6 ? 'headroom' : 'nominal');
const tipPos = $derived(polarOnArch(CX, CY, R, smoothRatio));
const needleTail = $derived(polarOnArch(CX, CY, R - 18, smoothRatio));
const needleTip = $derived(polarOnArch(CX, CY, R - 8, smoothRatio));
const liveAccentColor = $derived(isPeakLoad
    ? 'var(--chart-magenta)'
    : isHighLoad
      ? 'var(--chart-amber)'
      : smoothRatio >= 0.6
        ? 'var(--chart-violet)'
        : 'var(--chart-blue)');
const pillDotColor = $derived(activeZoneDef
    ? activeZoneDef.id === 'burst' && isPeakLoad && activeZoneDef.peakColor
      ? activeZoneDef.peakColor
      : activeZoneDef.color
    : liveAccentColor);
$effect(() => { void ([]); return (() => {
    setMounted(true);
  })(); });
$effect(() => { void ([live, mode]); return (() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      setSampleIdx((prev) => (prev + 1) % MODE_SAMPLES[mode].length);
    }, 2200);
    return () => window.clearInterval(timer);
  })(); });
function __svlist_0() {
  return ((
              [
                { id: 'steady', label: 'Steady' },
                { id: 'burst', label: 'Burst' },
              ] as const
            ) || []).map((opt: any, __idx: number) => {
              const active = mode === opt.id;
              return { __br: 0, opt, active, __idx };
            });
}
function __svlist_1() {
  return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
              const isActive = hoveredZone === zone.id;
              const isDimmed = hoveredZone !== null && !isActive;

              return { __br: 0, zone, isActive, isDimmed, __idx };
            });
}
function __svlist_2() {
  return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
            const isActive = hoveredZone === zone.id;
            const isDimmed = hoveredZone !== null && !isActive;
            const swatch =
              zone.id === 'burst' && isPeakLoad && zone.peakColor
                ? zone.peakColor
                : zone.color;

            return { __br: 0, zone, isActive, isDimmed, swatch, __idx };
          });
}
</script>

{#snippet __lucideIcon(name: string, p: any)}
  <svg viewBox="0 0 24 24" width={p?.size ?? 16} height={p?.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={p?.cls ?? p?.class ?? ''} style={p?.style} aria-hidden="true">
    {#each (__LUCIDE_ICONS[name] || []) as [tag, attrs]}
      <svelte:element this={tag} {...attrs} />
    {/each}
  </svg>
{/snippet}
{#snippet __dynamicIcon(iconRef: any, p: any)}
  {#if typeof iconRef === 'string'}{@render __lucideIcon(iconRef, p)}{:else if typeof iconRef === 'function'}{/if}
{/snippet}
{#snippet __prim_Button(p: any)}<button type="button" disabled={p?.disabled} aria-label={p?.['aria-label']} title={p?.title} onclick={p?.onClick} onpointerdown={p?.onPointerDown} class={__btnCls(p)}>{p?.children ?? ''}</button>{/snippet}
{#snippet __prim_AnimatedCount(p: any)}<span class={cn('font-mono-num', p?.cls)}>{p?.prefix ?? ''}{typeof p?.value === 'number' ? p.value.toLocaleString('en-US') : (p?.value ?? '')}{p?.suffix ?? ''}</span>{/snippet}
{#snippet __prim_AnimatedCost(p: any)}<span class={cn('font-mono-num', p?.cls)}>${Number(p?.value ?? 0).toFixed(p?.decimals ?? 2)}</span>{/snippet}
{#snippet __prim_BlurSwapLabel(p: any)}<span class={cn('inline-block transition-opacity duration-150', p?.cls)}>{p?.text ?? ''}</span>{/snippet}
{#snippet __prim_FoldPanel(p: any)}<div class={cn('ag-fold-grid', p?.cls)} data-open={p?.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p?.innerClassName)}>{p?.children ?? ''}</div></div>{/snippet}
{#snippet __prim_CopyMorphButton(p: any)}<button type="button" onclick={(e) => { e.stopPropagation(); __copyText(p?.text ?? '', p?.onCopied); }} class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p?.cls)}>{__copiedKey === p?.text ? (p?.copiedLabel ?? 'Copied') : (p?.label ?? 'Copy')}</button>{/snippet}
{#snippet __prim_SpringSwitch(p: any)}<button type="button" role="switch" aria-checked={p?.checked} aria-label={p?.['aria-label']} onclick={() => p?.onCheckedChange?.(!p?.checked)} class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p?.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p?.cls)}><span class="block h-4 w-4 rounded-full bg-white shadow"></span></button>{/snippet}
{#snippet __prim_RaySpinner(p: any)}<svg width={p?.size ?? 14} height={p?.size ?? 14} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p?.cls)}>{#each [0,1,2,3,4,5,6,7] as i}<line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />{/each}</svg>{/snippet}
{#snippet __prim_SpinnerRing(p: any)}{@render __prim_RaySpinner(p)}{/snippet}
{#snippet __prim_AnimatedCheck(p: any)}<svg viewBox="0 0 14 14" fill="none" class={p?.cls ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>{/snippet}
{#snippet __prim_DrawCheckCircle(p: any)}<span style={`width:${p?.size ?? 16}px;height:${p?.size ?? 16}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p?.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p?.cls)}>{p?.checked !== false ? '✓' : ''}</span>{/snippet}
{#snippet __prim_ShimmerText(p: any)}<span class={cn(p?.active !== false && 'animate-pulse', p?.cls)}>{p?.text ?? p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Kbd(p: any)}<kbd class={cn('font-mono-code inline-flex h-[18px] px-1.5 text-[10px]', p?.cls)}>{p?.children ?? ''}</kbd>{/snippet}
{#snippet __prim_Tooltip(p: any)}<span title={typeof p?.content === 'string' ? p.content : undefined}>{p?.children ?? ''}</span>{/snippet}
{#snippet __prim_Popover(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverTrigger(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_PopoverContent(p: any)}<div>{p?.children ?? ''}</div>{/snippet}
{#snippet __prim_FixedSkeleton(p: any)}<div style={p?.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p?.cls)}></div>{/snippet}
{#snippet __prim_ToolBadgeCluster(p: any)}<span class={cn('inline-flex items-center gap-1', p?.cls)}>{#each (p?.tools || []) as t}<span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>{/each}</span>{/snippet}
{#snippet __prim_AgentStatusPill(p: any)}<span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p?.cls)}>{p?.label ?? p?.status ?? ''}</span>{/snippet}
{#snippet __prim_StatusPill(p: any)}{@const __m = __statusPillMeta(p?.status)}{#if p?.interactive}<button type="button" onclick={p?.onClick} class={cn(__m.cls, 'cursor-pointer', p?.cls)}>{__m.label}</button>{:else}<span class={cn(__m.cls, p?.cls)}>{__m.label}</span>{/if}{/snippet}
{#snippet __prim_ToolChip(p: any)}<span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p?.cls)}>{p?.label ?? p?.tool ?? ''}</span>{/snippet}
{#snippet __sub_GaugeZoneArc(__p: any)}{@const zone = __p?.["zone"]}{@const smoothRatio = __p?.["smoothRatio"]}{@const isActive = __p?.["isActive"]}{@const isDimmed = __p?.["isDimmed"]}{@const isPeakLoad = __p?.["isPeakLoad"]}{@const onHover = __p?.["onHover"]}{@const arcPath = (describeSemiArc(CX, CY, R, zone.start, zone.end))}{@const zoneLen = (zone.end - zone.start) * Math.PI * R}{@const local = Math.max(0, Math.min(1, (smoothRatio - zone.start) / (zone.end - zone.start)))}{@const dashOffset = local <= 0.0005 ? zoneLen + 2 : zoneLen * (1 - local)}{@const fillOpacity = smoothRatio > zone.start + 0.001 ? 1 : 0}{@const fillColor = isPeakLoad && zone.peakColor ? zone.peakColor : zone.color}<g><path d={arcPath} fill="none" stroke="var(--chart-grid)" strokeLinecap="butt" style={__agStyle(null, {
          strokeWidth: isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed ? 0.35 : 1,
        })} /><path d={arcPath} fill="none" stroke={fillColor} strokeLinecap="butt" strokeDasharray={`${zoneLen} ${zoneLen + 4}`} strokeDashoffset={dashOffset} strokeOpacity={fillOpacity} style={__agStyle({
          transition: 'stroke 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }, {
          strokeWidth: isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: isDimmed ? 0.35 : 1,
        })} /><path d={arcPath} fill="none" stroke="transparent" strokeWidth={24} class="cursor-pointer" onmouseenter={() => onHover(zone.id)} onmouseleave={() => onHover(null)} /></g>{/snippet}

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Gauge", { "cls": "h-3.5 w-3.5", "style": __agStyle({ color: 'var(--chart-blue)' }, null) })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Throughput Gauge
          </span><button type="button" onclick={() => setLive((v) => !v)} aria-label={live ? 'Pause live sampling' : 'Resume live sampling'} class="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]">{#if live}{@render __prim_RaySpinner({ "size": 10, "cls": "text-emerald-500" })}<span>Live</span>{@render __lucideIcon("Pause", { "cls": "ml-0.5 h-2.5 w-2.5 opacity-60" })}{:else}<span class="h-1.5 w-1.5 rounded-full bg-[var(--fg-subtle)]"></span><span>Paused</span>{@render __lucideIcon("Play", { "cls": "ml-0.5 h-2.5 w-2.5 opacity-60" })}{/if}</button></div><div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5">{#each __svlist_0() as __r_1}{@const opt = __r_1.opt}{@const active = __r_1.active}<button type="button" onclick={() => {
                    setMode(opt.id);
                    setSampleIdx(0);
                  }} class={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">{opt.label}</span></button>{/each}</div></div><div class="relative flex flex-col items-center pt-1 pb-2" onmouseleave={() => setHoveredZone(null)}><div class="relative w-full max-w-[274px]"><svg viewBox="0 0 260 146" class="h-auto w-full overflow-visible" role="img" aria-label={`Live throughput ${sample.tokPerSec} tokens per second at ${utilizationPct}% capacity`}><g aria-hidden="true" pointerEvents="none">{#each (ticks || []) as t, idx}<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={t.isMajor ? 'var(--chart-baseline)' : 'var(--chart-grid)'} strokeWidth={t.isMajor ? 1.2 : 0.9} strokeLinecap="round" />{/each}</g>{#each __svlist_1() as __r_2}{@const zone = __r_2.zone}{@const isActive = __r_2.isActive}{@const isDimmed = __r_2.isDimmed}{@render __sub_GaugeZoneArc({ "zone": zone, "smoothRatio": smoothRatio, "isActive": isActive, "isDimmed": isDimmed, "isPeakLoad": isPeakLoad, "onHover": setHoveredZone })}{/each}<line x1={ceilingNotch.x1} y1={ceilingNotch.y1} x2={ceilingNotch.x2} y2={ceilingNotch.y2} stroke="var(--chart-amber)" strokeOpacity={isHighLoad ? 0.85 : 0.45} strokeWidth={1.15} strokeLinecap="round" pointerEvents="none" /><g pointerEvents="none" style={__agStyle({
                opacity: hoveredZone !== null && hoveredZone !== liveZoneId ? 0.35 : 1,
                transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }, null)}><line x1={needleTail.x} y1={needleTail.y} x2={needleTip.x} y2={needleTip.y} stroke={liveAccentColor} strokeWidth={1.6} strokeLinecap="round" strokeOpacity={0.75} /><circle cx={tipPos.x} cy={tipPos.y} r={8} fill="var(--surface)" /><circle cx={tipPos.x} cy={tipPos.y} r={4.5} fill={liveAccentColor} style={__agStyle({ transition: 'fill 280ms cubic-bezier(0.22, 1, 0.36, 1)' }, null)} /><circle cx={tipPos.x} cy={tipPos.y} r={1.6} fill="var(--surface)" /></g><text x={CX - R} y={CY + 16} textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">0
            </text><text x={CX + R} y={CY + 16} textAnchor="middle" class="font-mono-num fill-[var(--fg-subtle)] text-[9.5px]">5k
            </text></svg><div class="pointer-events-none absolute inset-x-0 bottom-[16px] flex flex-col items-center text-center">{@render __prim_AnimatedCount({ "value": activeZoneDef ? activeZoneDef.capTokPerSec : sample.tokPerSec, "cls": "text-[28px] font-semibold leading-none tracking-[-0.04em] text-[var(--fg)]" })}<span class="mt-1 text-[11px] font-medium text-[var(--fg-subtle)]">{activeZoneDef ? `${activeZoneDef.label} ceiling` : 'tok / sec'}</span><span class="font-mono-num mt-1.5 inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2px] text-[10px] font-medium text-[var(--fg-muted)]"><span class="h-1.5 w-1.5 rounded-full transition-colors duration-200" style={__agStyle({ backgroundColor: pillDotColor }, null)}></span>{activeZoneDef ? activeZoneDef.bandRangePct : `${utilizationPct}% capacity`}</span></div></div><div class="mt-1 flex flex-wrap items-center justify-center gap-1.5">{#each __svlist_2() as __r_3}{@const zone = __r_3.zone}{@const isActive = __r_3.isActive}{@const isDimmed = __r_3.isDimmed}{@const swatch = __r_3.swatch}<button type="button" onmouseenter={() => setHoveredZone(zone.id)} onfocus={() => setHoveredZone(zone.id)} onblur={() => setHoveredZone(null)} class={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )} style={__agStyle(null, { opacity: isDimmed ? 0.35 : 1 })}><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: swatch }, null)}></span><span>{zone.label}</span><span class="font-mono-num text-[9.5px] opacity-75">{zone.rangeLabel}</span></button>{/each}</div></div><div class="mt-2.5 grid grid-cols-3 divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-3"><div class="pr-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)}></span>Streams
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": sample.streams, "suffix": " active" })}</div></div><div class="px-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-violet)' }, null)}></span>Median TTFT
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": sample.ttftMs, "suffix": " ms" })}</div></div><div class="pl-3"><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({
                backgroundColor: isHighLoad ? 'var(--chart-amber)' : 'var(--chart-green)',
              }, null)}></span>Queue
          </div><div class="font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]">{@render __prim_AnimatedCount({ "value": sample.queueDepth, "suffix": " req" })}</div></div></div></div>

<style>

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
