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
  "Trophy": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Trophy = "Trophy";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
type MetricKey = 'success' | 'speed' | 'cost';
interface AgentModelRow {
  id: string;
  name: string;
  provider: string;
  dot: string;
  successPct: number;
  speedTokSec: number;
  latencySec: number;
  costPerRun: number;
}
const MODELS: AgentModelRow[] = [
  {
    id: 'opus-5-5',
    name: 'Opus 5.5',
    provider: 'Anthropic',
    dot: 'bg-amber-500',
    successPct: 97.4,
    speedTokSec: 68,
    latencySec: 2.4,
    costPerRun: 0.44,
  },
  {
    id: 'gpt-6-sui',
    name: 'GPT-6 Sui',
    provider: 'OpenAI',
    dot: 'bg-emerald-500',
    successPct: 96.2,
    speedTokSec: 94,
    latencySec: 1.6,
    costPerRun: 0.16,
  },
  {
    id: 'sonnet-5-5',
    name: 'Sonnet 5.5',
    provider: 'Anthropic',
    dot: 'bg-sky-500',
    successPct: 95.8,
    speedTokSec: 118,
    latencySec: 1.3,
    costPerRun: 0.12,
  },
  {
    id: 'gemini-3-8-pro',
    name: 'Gemini 3.8 Pro',
    provider: 'Google',
    dot: 'bg-violet-500',
    successPct: 94.6,
    speedTokSec: 164,
    latencySec: 0.8,
    costPerRun: 0.21,
  },
];
const METRIC_TABS: { id: MetricKey; label: string; hint: string }[] = [
  { id: 'success', label: 'Success %', hint: 'Verified pass rate across 570 evals' },
  { id: 'speed', label: 'Speed', hint: 'Median output throughput (tok/s)' },
  { id: 'cost', label: 'Cost', hint: 'Lowest average cost per completed run' },
];
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
let metric = $state<MetricKey>('success');
const setMetric = (__next: any) => { metric = typeof __next === 'function' ? __next(metric) : __next; };
let hoveredId = $state<string | null>(null);
const setHoveredId = (__next: any) => { hoveredId = typeof __next === 'function' ? __next(hoveredId) : __next; };
const ranked = $derived.by(() => ((() => {
    const copy = [...MODELS];
    if (metric === 'success') {
      copy.sort((a, b) => b.successPct - a.successPct);
    } else if (metric === 'speed') {
      copy.sort((a, b) => b.speedTokSec - a.speedTokSec);
    } else {
      copy.sort((a, b) => a.costPerRun - b.costPerRun);
    }
    return copy;
  })()));
const activeTabMeta = $derived(METRIC_TABS.find((t) => t.id === metric) ?? METRIC_TABS[0]);
const getRelativeScoreRatio = (model: AgentModelRow): number => {
    if (metric === 'success') {
      return Math.min(1, Math.max(0.2, (model.successPct - 90) / 10));
    }
    if (metric === 'speed') {
      return Math.min(1, model.speedTokSec / 164);
    }
    // Lower cost = higher efficiency bar
    return Math.min(1, 0.12 / model.costPerRun);
  };
function __svlist_0() {
  return (METRIC_TABS || []).map((tab: any, __idx: number) => {
              const active = metric === tab.id;
              return { __br: 0, tab, active, __idx };
            });
}
function __svlist_1() {
  return (ranked || []).map((model: any, idx: number) => {
            const rank = idx + 1;
            const isLeader = rank === 1;
            const isHovered = hoveredId === model.id;
            const barRatio = getRelativeScoreRatio(model);

            return { __br: 0, model, idx, rank, isLeader, isHovered, barRatio };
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Trophy", { "cls": "h-3.5 w-3.5 text-amber-500" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Efficiency Leaderboard
            </span></div><div role="tablist" aria-label="Ranking metric" class="inline-flex items-center rounded-[8px] bg-[var(--chart-tile)] p-[2px]">{#each __svlist_0() as __r_1}{@const tab = __r_1.tab}{@const active = __r_1.active}<button type="button" role="tab" aria-selected={active} onclick={() => setMetric(tab.id)} class={cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-[3px] text-[11px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">{tab.label}</span></button>{/each}</div></div><div class="mb-3 flex items-center justify-between text-[11.5px] text-[var(--fg-subtle)]">{@render __prim_BlurSwapLabel({ "text": activeTabMeta.hint })}<span class="font-mono-num">4 active models</span></div><div class="surface-inset flex flex-col divide-y divide-[var(--hairline)] overflow-hidden" onmouseleave={() => setHoveredId(null)}>{#each __svlist_1() as __r_2}{@const model = __r_2.model}{@const idx = __r_2.idx}{@const rank = __r_2.rank}{@const isLeader = __r_2.isLeader}{@const isHovered = __r_2.isHovered}{@const barRatio = __r_2.barRatio}<div onmouseenter={() => setHoveredId(model.id)} class={cn(
                  'relative flex flex-col gap-2 px-3.5 py-2.5 transition-colors duration-150',
                  isHovered
                    ? 'bg-[var(--surface-hover)]'
                    : isLeader
                      ? 'bg-[var(--surface)]/65'
                      : 'bg-transparent'
                )}><div class="flex items-center justify-between gap-3"><div class="flex min-w-0 items-center gap-2.5"><span class={cn(
                        'font-mono-num inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] text-[11px] font-medium transition-colors duration-150',
                        isLeader
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                      )}>{rank}</span><div class="min-w-0"><div class="flex items-center gap-1.5"><span class={cn('h-1.5 w-1.5 shrink-0 rounded-full', model.dot)}></span><span class="truncate text-[12.5px] font-medium text-[var(--fg)]">{model.name}</span>{#if isLeader}<span class="rounded-full bg-emerald-500/[0.09] px-1.5 py-[1px] text-[10px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">Best
                          </span>{/if}</div><div class="font-mono-num mt-0.5 flex items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]"><span>{model.provider}</span><span>·</span>{#if metric !== 'success'}<span>{model.successPct.toFixed(1)}% pass</span>{/if}{#if metric === 'success'}<span>p50 {model.latencySec.toFixed(1)}s</span>{/if}<span>·</span>{#if metric !== 'cost'}<span>${model.costPerRun.toFixed(2)}/run</span>{/if}{#if metric === 'cost'}<span>{model.speedTokSec}tok/s</span>{/if}</div></div></div><div class="shrink-0 text-right"><div class="text-[14px] font-medium tracking-[-0.02em] text-[var(--fg)]">{#if metric === 'success'}{@render __prim_AnimatedCount({ "value": model.successPct, "suffix": "%" })}{/if}{#if metric === 'speed'}{@render __prim_AnimatedCount({ "value": model.speedTokSec, "suffix": " tok/s" })}{/if}{#if metric === 'cost'}{@render __prim_AnimatedCost({ "value": model.costPerRun })}{/if}</div></div></div><div class="relative h-[4px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                      'relative h-full w-full overflow-hidden rounded-full transition-colors duration-200',
                      isLeader
                        ? 'bg-zinc-900 dark:bg-zinc-100'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75'
                    )} style={__agStyle({ transformOrigin: 'left center' }, { scaleX: barRatio })}>{#if isLeader}<span class="ui-bar-shine pointer-events-none absolute inset-0"></span>{/if}</div></div></div>{/each}</div></div>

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

.bg-amber-500 { background-color:#f59e0b }
.bg-emerald-500 { background-color:#10b981 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-violet-500 { background-color:#8b5cf6 }
.shrink-0 { flex-shrink:0 }
.text-right { text-align:right }
.text-\[14px\] { font-size:14px }
.font-medium { font-weight:500 }
.tracking-\[-0\.02em\] { letter-spacing:-0.02em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.relative { position:relative }
.h-\[4px\] { height:4px }
.w-full { width:100% }
.overflow-hidden { overflow:hidden }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.h-full { height:100% }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-200 { transition-duration:200ms }
.bg-zinc-900 { background-color:#18181b }
.bg-zinc-400\/75 { background-color:rgba(161, 161, 170, 0.75) }
</style>
