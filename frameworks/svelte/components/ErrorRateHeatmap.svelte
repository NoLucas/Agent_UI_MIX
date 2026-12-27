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
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const ShieldCheck = "ShieldCheck";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
type HeatmapWindow = 'current' | 'previous';
type SeverityTier = 'nominal' | 'retries' | 'elevated' | 'degraded' | 'incident';
interface HeatmapCell {
  dayIndex: number;
  dayLabel: string;
  slotIndex: number;
  windowLabel: string;
  successPct: number;
  retries: number;
  requests: number;
  note: string;
  tier: SeverityTier;
}
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const SLOTS = [
  '00:00–02:00',
  '02:00–04:00',
  '04:00–06:00',
  '06:00–08:00',
  '08:00–10:00',
  '10:00–12:00',
  '12:00–14:00',
  '14:00–16:00',
  '16:00–18:00',
  '18:00–20:00',
  '20:00–22:00',
  '22:00–24:00',
] as const;
const SUCCESS_GRID: Record<HeatmapWindow, number[][]> = {
  current: [
    [99.94, 99.96, 99.95, 99.89, 99.78, 99.62, 99.84, 99.91, 99.88, 99.93, 99.95, 99.97],
    [99.95, 99.94, 99.92, 99.85, 99.71, 99.18, 98.84, 99.54, 99.86, 99.91, 99.94, 99.96],
    [99.96, 99.95, 99.94, 99.9, 99.82, 99.74, 99.68, 98.12, 96.45, 98.92, 99.79, 99.92],
    [99.95, 99.97, 99.93, 99.88, 99.84, 99.79, 99.85, 99.87, 99.72, 99.89, 99.93, 99.95],
    [99.94, 99.95, 99.91, 99.83, 99.64, 99.12, 99.48, 99.81, 99.86, 99.9, 99.94, 99.96],
    [99.98, 99.97, 99.96, 99.95, 99.93, 99.91, 99.89, 99.92, 99.94, 99.96, 99.97, 99.98],
    [99.97, 99.98, 99.97, 99.94, 99.91, 99.86, 99.82, 99.88, 99.93, 99.95, 99.97, 99.96],
  ],
  previous: [
    [99.92, 99.93, 99.91, 99.84, 99.68, 99.24, 99.55, 99.82, 99.88, 99.91, 99.94, 99.95],
    [99.93, 99.94, 99.9, 99.81, 99.52, 98.36, 96.78, 98.64, 99.62, 99.85, 99.92, 99.94],
    [99.95, 99.96, 99.94, 99.88, 99.79, 99.71, 99.82, 99.86, 99.84, 99.9, 99.93, 99.96],
    [99.94, 99.92, 99.91, 99.85, 99.66, 99.28, 99.04, 99.61, 99.83, 99.89, 99.94, 99.95],
    [99.96, 99.95, 99.93, 99.87, 99.76, 99.69, 99.74, 98.96, 98.24, 99.46, 99.84, 99.93],
    [99.97, 99.97, 99.96, 99.93, 99.89, 99.84, 99.88, 99.91, 99.93, 99.95, 99.96, 99.97],
    [99.98, 99.97, 99.96, 99.94, 99.92, 99.88, 99.76, 99.84, 99.91, 99.94, 99.96, 99.97],
  ],
};
function classifyTier(successPct: number): SeverityTier {
  if (successPct >= 99.8) return 'nominal';
  if (successPct >= 99.4) return 'retries';
  if (successPct >= 98.6) return 'elevated';
  if (successPct >= 97.2) return 'degraded';
  return 'incident';
}
function getTierNote(tier: SeverityTier, slotIndex: number): string {
  switch (tier) {
    case 'nominal':
      return 'All tool & model checks nominal';
    case 'retries':
      return slotIndex >= 4 && slotIndex <= 8
        ? 'Peak traffic · transient backoff'
        : 'Minor idempotent retries';
    case 'elevated':
      return 'Upstream 429 rate-limit jitter';
    case 'degraded':
      return 'Tool sandbox cold-start timeouts';
    case 'incident':
      return 'Provider 503 failover engaged';
  }
}
const TIER_CELL_CLASS: Record<SeverityTier, string> = {
  nominal: 'bg-zinc-900/[0.055] dark:bg-white/[0.055]',
  retries: 'bg-zinc-900/[0.14] dark:bg-white/[0.15]',
  elevated: 'bg-amber-500/28 dark:bg-amber-400/25',
  degraded: 'bg-amber-500/56 dark:bg-amber-400/52',
  incident: 'bg-rose-500/58 dark:bg-rose-400/55',
};
const TIER_BADGE_CLASS: Record<SeverityTier, string> = {
  nominal: 'bg-zinc-500/[0.08] text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-300',
  retries: 'bg-zinc-500/[0.12] text-zinc-700 dark:bg-zinc-400/18 dark:text-zinc-200',
  elevated: 'bg-amber-500/[0.13] text-amber-700 dark:bg-amber-400/16 dark:text-amber-300',
  degraded: 'bg-amber-500/[0.18] text-amber-800 dark:bg-amber-400/22 dark:text-amber-200',
  incident: 'bg-rose-500/[0.14] text-rose-700 dark:bg-rose-400/18 dark:text-rose-300',
};
const LEGEND_ITEMS: Array<{ tier: SeverityTier; label: string }> = [
  { tier: 'nominal', label: '≥99.8%' },
  { tier: 'retries', label: '99.4%' },
  { tier: 'elevated', label: '98.6%' },
  { tier: 'degraded', label: '97.2%' },
  { tier: 'incident', label: '<97%' },
];
let windowKey = $state<HeatmapWindow>('current');
const setWindowKey = (__next: any) => { windowKey = typeof __next === 'function' ? __next(windowKey) : __next; };
let hoveredKey = $state<string | null>(null);
const setHoveredKey = (__next: any) => { hoveredKey = typeof __next === 'function' ? __next(hoveredKey) : __next; };
let pinnedKey = $state<string | null>(null);
const setPinnedKey = (__next: any) => { pinnedKey = typeof __next === 'function' ? __next(pinnedKey) : __next; };
let hoveredLegendTier = $state<SeverityTier | null>(null);
const setHoveredLegendTier = (__next: any) => { hoveredLegendTier = typeof __next === 'function' ? __next(hoveredLegendTier) : __next; };
const __memo_33 = $derived.by(() => ((() => {
    const grid = SUCCESS_GRID[windowKey];
    const map = new Map<string, HeatmapCell>();
    let sumSuccess = 0;
    let sumRetries = 0;

    const builtRows = grid.map((slotValues, dayIndex) =>
      slotValues.map((successPct, slotIndex) => {
        const tier = classifyTier(successPct);
        const trafficFactor = dayIndex < 5 && slotIndex >= 4 && slotIndex <= 9 ? 1.55 : 0.75;
        const requests = Math.round(1150 * trafficFactor + ((dayIndex * 73 + slotIndex * 41) % 240));
        const failRate = Math.max(0, 100 - successPct) / 100;
        const retries = Math.max(1, Math.round(requests * failRate * 2.6));
        const cell: HeatmapCell = {
          dayIndex,
          dayLabel: DAYS[dayIndex],
          slotIndex,
          windowLabel: SLOTS[slotIndex],
          successPct,
          retries,
          requests,
          note: getTierNote(tier, slotIndex),
          tier,
        };
        map.set(`${dayIndex}-${slotIndex}`, cell);
        sumSuccess += successPct;
        sumRetries += retries;
        return cell;
      })
    );

    const flatCells = builtRows.flat();
    const lowest = flatCells.reduce(
      (min, c) => (c.successPct < min.successPct ? c : min),
      flatCells[0]
    );

    return {
      rows: builtRows,
      cellMap: map,
      overallSuccess: (sumSuccess / (7 * 12)).toFixed(2),
      totalRetries: sumRetries,
      worstCell: lowest,
    };
  })()));
const rows = $derived((__memo_33 as any).rows);
const cellMap = $derived((__memo_33 as any).cellMap);
const overallSuccess = $derived((__memo_33 as any).overallSuccess);
const totalRetries = $derived((__memo_33 as any).totalRetries);
const worstCell = $derived((__memo_33 as any).worstCell);
const activeKey = $derived(hoveredKey ?? pinnedKey);
const activeCell = $derived(activeKey ? cellMap.get(activeKey) ?? null : null);
function __svlist_0() {
  return ((
              [
                { id: 'current', label: 'Last 7d' },
                { id: 'previous', label: 'Prior 7d' },
              ] as const
            ) || []).map((opt: any, __idx: number) => {
              const active = windowKey === opt.id;
              return { __br: 0, opt, active, __idx };
            });
}
function __svlist_1() {
  return (rows || []).map((row: any, dayIdx: number) => {
            const isRowActive = activeCell?.dayIndex === dayIdx;
            return { __br: 0, row, dayIdx, isRowActive };
          });
}
function __svlist_2(row: any, dayIdx: any, isRowActive: any) {
  return (row || []).map((cell: any, __idx: number) => {
                    const key = `${cell.dayIndex}-${cell.slotIndex}`;
                    const isSelected = activeKey === key;
                    const isPinned = pinnedKey === key;
                    const dimmedByLegend =
                      hoveredLegendTier !== null && hoveredLegendTier !== cell.tier;

                    return { __br: 0, cell, key, isSelected, isPinned, dimmedByLegend, __idx };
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("ShieldCheck", { "cls": "h-3.5 w-3.5 text-emerald-500" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Reliability Heatmap
          </span><span class="font-mono-num rounded-[5px] bg-[var(--surface-subtle)] px-1.5 py-[1.5px] text-[10.5px] font-medium text-[var(--fg-muted)]">{overallSuccess}% ok
          </span></div><div class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5">{#each __svlist_0() as __r_1}{@const opt = __r_1.opt}{@const active = __r_1.active}<button type="button" onclick={() => {
                    setWindowKey(opt.id);
                    setPinnedKey(null);
                  }} class={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">{opt.label}</span></button>{/each}</div></div><div class="border-y border-[var(--hairline)] py-3"><div class="mb-1.5 flex items-center"><div class="w-8 shrink-0"></div><div class="font-mono-num grid flex-1 grid-cols-12 gap-[4px] text-[9.5px] text-[var(--fg-subtle)]">{#each (SLOTS || []) as _, slotIdx}<span class={cn(
                  'text-center transition-colors duration-150',
                  activeCell?.slotIndex === slotIdx && 'font-medium text-[var(--fg)]'
                )}>{slotIdx % 2 === 0 ? `${String(slotIdx * 2).padStart(2, '0')}h` : ''}</span>{/each}</div></div><div class="space-y-[4px]" onmouseleave={() => setHoveredKey(null)}>{#each __svlist_1() as __r_2}{@const row = __r_2.row}{@const dayIdx = __r_2.dayIdx}{@const isRowActive = __r_2.isRowActive}<div class="flex items-center"><span class={cn(
                    'w-8 shrink-0 text-[10.5px] transition-colors duration-150',
                    isRowActive ? 'font-medium text-[var(--fg)]' : 'text-[var(--fg-subtle)]'
                  )}>{DAYS[dayIdx]}</span><div class="grid flex-1 grid-cols-12 gap-[4px]">{#each __svlist_2(row, dayIdx, isRowActive) as __r_3}{@const cell = __r_3.cell}{@const key = __r_3.key}{@const isSelected = __r_3.isSelected}{@const isPinned = __r_3.isPinned}{@const dimmedByLegend = __r_3.dimmedByLegend}<button type="button" aria-label={`${cell.dayLabel} ${cell.windowLabel} UTC: ${cell.successPct.toFixed(2)}% success, ${cell.retries} retries`} onmouseenter={() => setHoveredKey(key)} onfocus={() => setHoveredKey(key)} onblur={() => setHoveredKey(null)} onclick={() => setPinnedKey((prev) => (prev === key ? null : key))} class={cn(
                          'h-[19px] w-full cursor-pointer rounded-[3px] outline-none transition-colors duration-200',
                          TIER_CELL_CLASS[cell.tier],
                          isSelected &&
                            'relative z-10 ring-1 ring-[var(--fg)]/45 ring-offset-1 ring-offset-[var(--surface)]',
                          isPinned &&
                            'ring-[1.5px] ring-sky-500/70 ring-offset-1 ring-offset-[var(--surface)]'
                        )} style={__agStyle(null, {
                          opacity: dimmedByLegend ? 0.2 : 1,
                          scale: isSelected ? 1.08 : 1,
                        })}></button>{/each}</div></div>{/each}</div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-[var(--fg-subtle)]"><span class="font-mono-num">2h UTC</span><div class="flex items-center gap-1.5" onmouseleave={() => setHoveredLegendTier(null)}>{#each (LEGEND_ITEMS || []) as item}<button type="button" onmouseenter={() => setHoveredLegendTier(item.tier)} class={cn(
                  'inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-1 py-0.5 transition-opacity duration-150',
                  hoveredLegendTier && hoveredLegendTier !== item.tier && 'opacity-40'
                )}><span class={cn('h-2.5 w-2.5 rounded-[3px]', TIER_CELL_CLASS[item.tier])}></span><span class="font-mono-num hidden sm:inline">{item.label}</span></button>{/each}</div></div></div><div class="mt-3 flex min-h-[26px] flex-wrap items-center justify-between gap-2 text-[11.5px]">{#if activeCell}<div class="flex min-w-0 flex-wrap items-center gap-1.5"><span class="font-medium text-[var(--fg)]">{activeCell.dayLabel}· {activeCell.windowLabel}</span><span class={cn(
                  'font-mono-num rounded-[5px] px-1.5 py-[1px] text-[10.5px] font-medium',
                  TIER_BADGE_CLASS[activeCell.tier]
                )}>{activeCell.successPct.toFixed(2)}%
              </span><span class="truncate text-[var(--fg-muted)]">{activeCell.note}</span></div><span class="font-mono-num shrink-0 text-[11px] text-[var(--fg-subtle)]">{activeCell.retries}retries
            </span>{:else}<div class="flex items-center gap-1.5 text-[var(--fg-muted)]"><span>Lowest:</span><button type="button" onclick={() => setPinnedKey(`${worstCell.dayIndex}-${worstCell.slotIndex}`)} class="font-mono-num cursor-pointer font-medium text-[var(--fg)] underline decoration-[var(--hairline-strong)] underline-offset-2 hover:decoration-[var(--fg)]">{worstCell.dayLabel}{worstCell.windowLabel}({worstCell.successPct.toFixed(2)}%)
              </button></div><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{totalRetries.toLocaleString('en-US')}retries
            </span>{/if}</div></div>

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

.bg-zinc-900\/\[0\.055\] { background-color:#18181b }
.bg-zinc-900\/\[0\.14\] { background-color:#18181b }
.bg-amber-500\/28 { background-color:rgba(245, 158, 11, 0.28) }
.bg-amber-500\/56 { background-color:rgba(245, 158, 11, 0.56) }
.bg-rose-500\/58 { background-color:rgba(244, 63, 94, 0.58) }
.bg-zinc-500\/\[0\.08\] { background-color:#71717a }
.text-zinc-600 { color:#52525b }
.bg-zinc-500\/\[0\.12\] { background-color:#71717a }
.text-zinc-700 { color:#3f3f46 }
.bg-amber-500\/\[0\.13\] { background-color:#f59e0b }
.text-amber-700 { color:#b45309 }
.bg-amber-500\/\[0\.18\] { background-color:#f59e0b }
.text-amber-800 { color:#92400e }
.bg-rose-500\/\[0\.14\] { background-color:#f43f5e }
.text-rose-700 { color:#be123c }
</style>
