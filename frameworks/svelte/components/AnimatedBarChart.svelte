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
const BarChart3 = "BarChart3";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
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
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const plotRef: { current: any } = $state({ current: null });
const lastXRef: { current: any } = $state({ current: layout.cols[layout.cols.length - 1]?.centerX ?? PAD.left });
const lastYRef: { current: any } = $state({ current: layout.cols[layout.cols.length - 1]?.totalY ?? BASELINE_Y });
let range = $state<RangeKey>('7d');
const setRange = (__next: any) => { range = typeof __next === 'function' ? __next(range) : __next; };
let hoverIdx = $state<number | null>(null);
const setHoverIdx = (__next: any) => { hoverIdx = typeof __next === 'function' ? __next(hoverIdx) : __next; };
let seriesFocus = $state<SeriesFocus>('all');
const setSeriesFocus = (__next: any) => { seriesFocus = typeof __next === 'function' ? __next(seriesFocus) : __next; };
let showTrend = $state(true);
const setShowTrend = (__next: any) => { showTrend = typeof __next === 'function' ? __next(showTrend) : __next; };
const stats = $derived.by(() => ((() => {
    const totalAuto = points.reduce((sum, p) => sum + p.autonomous, 0);
    const totalApprovals = points.reduce((sum, p) => sum + p.approvals, 0);
    const total = totalAuto + totalApprovals;
    const autoPct = total > 0 ? Math.round((totalAuto / total) * 1000) / 10 : 0;
    const peakTotal = Math.max(...points.map((p) => p.autonomous + p.approvals), 1);
    const step = peakTotal > 500 ? 250 : 100;
    const niceCeiling = Math.ceil(peakTotal / step) * step;
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(niceCeiling * f));
    return { totalAuto, totalApprovals, total, autoPct, niceCeiling, yTicks };
  })()));
const layout = $derived.by(() => ((() => {
    const n = points.length;
    const slotW = PLOT_W / n;
    const barGap = n >= 14 ? 2 : 3.5;
    const barW = Math.min(18, Math.max(5.5, (slotW * 0.62 - barGap) / 2));

    const yOf = (val: number) => BASELINE_Y - (val / stats.niceCeiling) * PLOT_H;

    const cols = points.map((p, i) => {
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
const smoothX = $derived((activeCol ? activeCol.centerX : lastXRef.current));
const smoothY = $derived((targetDotY !== null ? targetDotY : lastYRef.current));
const __der_41 = $derived(RANGE_DATA[range]);
const subtitle = $derived((__der_41 as any).subtitle);
const points = $derived((__der_41 as any).points);
const activeCol = $derived(hoverIdx !== null ? layout.cols[hoverIdx] ?? null : null);
const targetDotY = $derived(activeCol
    ? seriesFocus === 'approvals'
      ? activeCol.appY
      : showTrend && seriesFocus === 'all'
        ? activeCol.totalY
        : activeCol.autoY
    : null);
$effect(() => { if (activeCol && targetDotY !== null) {
    lastXRef.current = activeCol.centerX;
    lastYRef.current = targetDotY;
  } });
const displayTotal = $derived(activeCol ? activeCol.totalVal : stats.total);
const displayAuto = $derived(activeCol ? activeCol.autonomous : stats.totalAuto);
const displayApprovals = $derived(activeCol ? activeCol.approvals : stats.totalApprovals);
const displayAutoPct = $derived(activeCol ? activeCol.autoPct : stats.autoPct);
const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD.left, Math.min(W - PAD.right - 0.001, relX));
    const idx = Math.floor(((clamped - PAD.left) / PLOT_W) * points.length);
    setHoverIdx(Math.max(0, Math.min(points.length - 1, idx)));
  };
const handlePlotKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? 0 : Math.min(points.length - 1, prev + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHoverIdx((prev) => (prev === null ? points.length - 1 : Math.max(0, prev - 1)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHoverIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHoverIdx(points.length - 1);
    } else if (e.key === 'Escape') {
      setHoverIdx(null);
    }
  };
const toggleSeries = (target: 'autonomous' | 'approvals') => {
    setSeriesFocus((prev) => (prev === target ? 'all' : target));
  };
const leftPct = $derived((smoothX / W) * 100);
const dotTopPct = $derived((smoothY / H) * 100);
const dotColor = $derived(seriesFocus === 'approvals'
      ? 'var(--chart-amber)'
      : showTrend && seriesFocus === 'all'
        ? 'var(--chart-slate-line)'
        : 'var(--chart-blue)');
const tooltipSide = $derived(leftPct > 56 ? 'left' : 'right');
const clipId = $derived(`bar-clip-${uid}`);
const trendFillId = $derived(`bar-trend-fill-${uid}`);
const autoGradId = $derived(`bar-auto-grad-${uid}`);
const appGradId = $derived(`bar-app-grad-${uid}`);
function __svlist_0() {
  return (RANGES || []).map((key: any, __idx: number) => {
              const active = range === key;
              return { __br: 0, key, active, __idx };
            });
}
function __svlist_1() {
  return (stats.yTicks || []).map((val: any, __idx: number) => {
              const y = BASELINE_Y - (val / stats.niceCeiling) * PLOT_H;
              return { __br: 0, val, y, __idx };
            });
}
function __svlist_2() {
  return (layout.cols || []).map((col: any, idx: number) => {
                const isHovered = hoverIdx === idx;
                const isDimmed = hoverIdx !== null && !isHovered;
                const { delay, duration } = laggedStagger(idx, layout.cols.length, {
                  lagRatio: 0.12,
                  itemDuration: 0.44,
                  maxTotalDelay: 0.22,
                });

                const autoOpacity =
                  seriesFocus === 'approvals' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;
                const appOpacity =
                  seriesFocus === 'autonomous' ? 0.16 : isDimmed ? 0.42 : isHovered ? 1 : 0.88;

                return { __br: 0, col, idx, isHovered, isDimmed, delay, duration, autoOpacity, appOpacity };
              });
}
function __svlist_3() {
  return (layout.cols || []).map((col: any, idx: number) => {
              const showLabel =
                range !== '14d' || idx % 2 === 0 || idx === layout.cols.length - 1;
              const isHovered = hoverIdx === idx;
              if (!showLabel && !isHovered) return { __br: -1 };
              return { __br: 1, col, idx, showLabel, isHovered };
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

<div class={cn('surface-frame font-mono-num flex flex-col p-5', className)}><div class="mb-3 flex flex-wrap items-start justify-between gap-2"><div><div class="flex items-center gap-2">{@render __lucideIcon("BarChart3", { "cls": "h-3.5 w-3.5", "style": __agStyle({ color: 'var(--chart-blue)' }, null) })}<span class="text-[13.5px] font-medium tracking-[-0.012em] text-[var(--fg-strong)]">Autonomy vs. Approvals
              </span></div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{@render __prim_BlurSwapLabel({ "text": subtitle })}</div></div><div role="tablist" aria-label="Date range" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--chart-tile)] p-0.5 text-[11.5px]">{#each __svlist_0() as __r_1}{@const key = __r_1.key}{@const active = __r_1.active}<button type="button" role="tab" aria-selected={active} onclick={() => {
                    setRange(key);
                    setHoverIdx(null);
                  }} class={cn(
                    'relative z-10 cursor-pointer rounded-[6px] px-2.5 py-0.5 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg-strong)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 -z-10 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span>{key}</span></button>{/each}</div></div><div class="mb-3 flex flex-wrap items-center gap-1.5 text-[11px]"><button type="button" aria-pressed={seriesFocus !== 'approvals'} onclick={() => toggleSeries('autonomous')} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus === 'approvals'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}><span class="h-2 w-2 rounded-[2.5px]" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)}></span><span class="text-[var(--fg-muted)]">Autonomous</span></button><button type="button" aria-pressed={seriesFocus !== 'autonomous'} onclick={() => toggleSeries('approvals')} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              seriesFocus === 'autonomous'
                ? 'opacity-45 hover:opacity-80'
                : 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
            )}><span class="h-2 w-2 rounded-[2.5px]" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)}></span><span class="text-[var(--fg-muted)]">Approvals</span></button><button type="button" aria-pressed={showTrend} onclick={() => setShowTrend((prev) => !prev)} class={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2 py-1 transition-[opacity,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
              showTrend
                ? 'bg-[var(--chart-tile)] hover:bg-[var(--surface-hover)]'
                : 'opacity-45 hover:opacity-80'
            )}><span class="h-[2px] w-2.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-slate-line)' }, null)}></span><span class="text-[var(--fg-muted)]">Total trend</span></button></div><div bind:this={plotRef.current} tabIndex={0} role="application" aria-label="Autonomy versus approvals chart. Use Left and Right arrow keys to inspect bars." onpointermove={handlePointerMove} onpointerdown={handlePointerMove} onpointerleave={() => setHoverIdx(null)} onblur={() => setHoverIdx(null)} onkeydown={handlePlotKeyDown} class="relative w-full cursor-crosshair touch-none rounded-[8px] select-none outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35"><svg viewBox={`0 0 ${W} ${H}`} class="block h-auto w-full overflow-visible" role="img" aria-label="Autonomy versus human approvals grouped bar chart"><defs><clipPath id={clipId}><rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} /></clipPath><linearGradient id={trendFillId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.16" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0" /></linearGradient><linearGradient id={autoGradId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity="0.62" /></linearGradient><linearGradient id={appGradId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-amber)" stopOpacity="0.92" /><stop offset="100%" stopColor="var(--chart-amber)" stopOpacity="0.64" /></linearGradient></defs>{#each __svlist_1() as __r_2}{@const val = __r_2.val}{@const y = __r_2.y}<g><line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} stroke={val === 0 ? 'var(--chart-axis-zero)' : 'var(--chart-grid)'} strokeWidth="1" shapeRendering="crispEdges" vectorEffect="non-scaling-stroke" /><text x={PAD.left - 8} y={y + 3.5} textAnchor="end" fill="var(--fg-subtle)" fontSize="10.5">{val}</text></g>{/each}{#if showTrend}<path d={layout.trendAreaPath} fill={`url(#${trendFillId})`} style={__agStyle(null, { opacity: seriesFocus === 'all' ? 1 : 0.22 })} />{/if}<g clipPath={`url(#${clipId})`}>{#each __svlist_2() as __r_3}{@const col = __r_3.col}{@const idx = __r_3.idx}{@const isHovered = __r_3.isHovered}{@const isDimmed = __r_3.isDimmed}{@const delay = __r_3.delay}{@const duration = __r_3.duration}{@const autoOpacity = __r_3.autoOpacity}{@const appOpacity = __r_3.appOpacity}<g><rect x={col.autoX} width={layout.barW} rx={3} fill={`url(#${autoGradId})`} style={__agStyle(null, {
                        y: col.autoY,
                        height: col.autoH + 3,
                        opacity: autoOpacity,
                      })} /><rect x={col.appX} width={layout.barW} rx={3} fill={`url(#${appGradId})`} style={__agStyle(null, {
                        y: col.appY,
                        height: col.appH + 3,
                        opacity: appOpacity,
                      })} /></g>{/each}</g>{#if showTrend}<g class="transition-opacity duration-150" style={__agStyle({ opacity: seriesFocus === 'all' ? 1 : 0.25 }, null)}><path d={layout.trendPath} fill="none" stroke="var(--surface)" strokeWidth="4" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /><path d={layout.trendPath} fill="none" stroke="var(--chart-slate-line)" strokeWidth="1.65" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={__agStyle(null, { pathLength: 1 })} /></g>{/if}{#each __svlist_3() as __r_4}{#if __r_4.__br === 1}{@const col = __r_4.col}{@const idx = __r_4.idx}{@const showLabel = __r_4.showLabel}{@const isHovered = __r_4.isHovered}<text x={col.centerX} y={H - 6} textAnchor="middle" fill={isHovered ? 'var(--fg-strong)' : 'var(--fg-subtle)'} fontWeight={isHovered ? 500 : 400} fontSize="10.5">{col.shortLabel}</text>{/if}{/each}</svg>{#if activeCol}<div aria-hidden="true" class="pointer-events-none absolute z-10 w-[1px] border-l border-dashed border-zinc-500/40 dark:border-zinc-400/40" style={__agStyle({
                  left: `${leftPct}%`,
                  top: `${(PAD.top / H) * 100}%`,
                  bottom: `${(PAD.bottom / H) * 100}%`,
                }, null)}></div><div aria-hidden="true" class="pointer-events-none absolute z-20 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[var(--surface)] shadow-[0_0_0_2px_var(--surface)]" style={__agStyle({
                  left: `${leftPct}%`,
                  top: `${dotTopPct}%`,
                  borderColor: dotColor,
                }, null)}></div><div class="chart-scrub-smooth chart-tooltip-popover pointer-events-none absolute z-30 min-w-[168px] px-3 py-2.5 text-[11.5px]" style={__agStyle({
                  left:
                    tooltipSide === 'left'
                      ? `calc(${leftPct}% - 14px)`
                      : `calc(${leftPct}% + 14px)`,
                  top: '12px',
                  transform: tooltipSide === 'left' ? 'translateX(-100%)' : 'translateX(0)',
                }, null)}><div class="flex items-center justify-between gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span>{activeCol.label}</span><span class="font-medium text-emerald-700 dark:text-emerald-400">{activeCol.autoPct}% auto
                  </span></div><div class="mt-1.5 space-y-1"><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)}></span>Autonomous
                    </span><span class="font-medium text-[var(--fg-strong)]">{activeCol.autonomous.toLocaleString('en-US')}</span></div><div class="flex items-center justify-between gap-3"><span class="inline-flex items-center gap-1.5 text-[var(--fg-muted)]"><span class="h-2 w-2 rounded-[2px]" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)}></span>Approvals
                    </span><span class="font-medium text-[var(--fg-strong)]">{activeCol.approvals.toLocaleString('en-US')}</span></div><div class="mt-1 flex items-center justify-between gap-3 border-t border-[var(--hairline)] pt-1"><span class="text-[var(--fg-subtle)]">Total runs</span><span class="font-medium text-[var(--fg-strong)]">{activeCol.totalVal.toLocaleString('en-US')}</span></div></div></div>{/if}</div><div class="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"><div class="surface-inset px-3.5 py-2.5"><div class="text-[11px] text-[var(--fg-subtle)]">{activeCol ? activeCol.label : `Total runs · ${range}`}</div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">{@render __prim_AnimatedCount({ "value": displayTotal })}</span><span class="text-[11px] text-[var(--fg-subtle)]">runs</span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-blue)' }, null)}></span><span>Autonomous</span></div><div class="mt-1 flex items-center gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">{@render __prim_AnimatedCount({ "value": displayAuto })}</span><span class="rounded-[5px] bg-emerald-500/12 px-1.5 py-[1px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">{@render __prim_AnimatedCount({ "value": displayAutoPct, "suffix": "%" })}</span></div></div><div class="surface-inset px-3.5 py-2.5"><div class="flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><span class="h-1.5 w-1.5 rounded-full" style={__agStyle({ backgroundColor: 'var(--chart-amber)' }, null)}></span><span>Human approvals</span></div><div class="mt-1 flex items-baseline gap-1.5"><span class="text-[18px] font-medium leading-none tracking-[-0.02em] text-[var(--fg-strong)]">{@render __prim_AnimatedCount({ "value": displayApprovals })}</span><span class="text-[11px] text-[var(--fg-subtle)]">gates</span></div></div></div></div>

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
