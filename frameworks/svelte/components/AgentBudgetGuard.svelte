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
  "Flame": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldOff": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Flame = "Flame";
const RotateCcw = "RotateCcw";
const Shield = "Shield";
const ShieldOff = "ShieldOff";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
type BudgetCap = (typeof BUDGET_CAPS)[number];
const BUDGET_CAPS = [5, 10, 25, 50] as const;
const INITIAL_SPEND = 7.42;
const WARNING_THRESHOLD = 0.8;
let cap = $state<BudgetCap>(10);
const setCap = (__next: any) => { cap = typeof __next === 'function' ? __next(cap) : __next; };
let spend = $state<number>(INITIAL_SPEND);
const setSpend = (__next: any) => { spend = typeof __next === 'function' ? __next(spend) : __next; };
let breakerFrozen = $state<boolean>(false);
const setBreakerFrozen = (__next: any) => { breakerFrozen = typeof __next === 'function' ? __next(breakerFrozen) : __next; };
const smoothBarPct = $derived((clampedPct));
const isOverCap = $derived(spend >= cap);
const isFrozen = $derived(breakerFrozen || isOverCap);
const handleSelectCap = (nextCap: BudgetCap) => {
    setCap(nextCap);
  };
const handleToggleBreaker = (checked: boolean) => {
    if (!checked && spend >= cap) {
      const higherCap = BUDGET_CAPS.find((c) => c > spend);
      if (higherCap) {
        setCap(higherCap);
      } else {
        setSpend(Number((cap * 0.72).toFixed(2)));
      }
    }
    setBreakerFrozen(checked);
  };
const handleReset = () => {
    setCap(10);
    setSpend(INITIAL_SPEND);
    setBreakerFrozen(false);
  };
const ratio = $derived(cap > 0 ? spend / cap : 0);
const clampedPct = $derived(Math.min(100, Math.max(0, ratio * 100)));
const usedPctDisplay = $derived(Math.round(ratio * 100));
const isWarning = $derived(!isFrozen && ratio >= WARNING_THRESHOLD);
const burnRatePerHour = $derived(isFrozen ? 0 : 4.2);
const remainingUsd = $derived(Math.max(0, cap - spend));
const remainingMinutes = $derived(burnRatePerHour > 0 ? Math.round((remainingUsd / burnRatePerHour) * 60) : 0);
const statusLabel = $derived(isFrozen
    ? isOverCap
      ? 'Auto-tripped'
      : 'Frozen'
    : isWarning
      ? 'Near cap'
      : 'Guarded');
const barTone = $derived(isFrozen
    ? isOverCap
      ? 'bg-rose-500/85'
      : 'bg-zinc-400 dark:bg-zinc-600'
    : isWarning
      ? 'bg-amber-500/85'
      : 'bg-sky-500/85');
$effect(() => { void ([isFrozen, cap]); return (() => {
    if (isFrozen) return;
    const interval = window.setInterval(() => {
      setSpend((prev) => Math.min(cap, Number((prev + 0.14).toFixed(2))));
    }, 2100);
    return () => window.clearInterval(interval);
  })(); });
function __svlist_0() {
  return (BUDGET_CAPS || []).map((option: any, __idx: number) => {
              const active = cap === option;
              return { __br: 0, option, active, __idx };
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{#if isFrozen}{@render __lucideIcon("ShieldOff", { "cls": "h-3.5 w-3.5 text-rose-500" })}{:else}{@render __lucideIcon("Shield", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}{/if}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Budget Guard
            </span><span class={cn(
                'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                isFrozen
                  ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  : isWarning
                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                    : 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
              )}>{@render __prim_BlurSwapLabel({ "text": statusLabel })}</span></div>{#if (spend !== INITIAL_SPEND || breakerFrozen || cap !== 10)}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handleReset })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handleReset })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Reset
            </button>{/if}</div><div class="mb-3.5 flex items-baseline justify-between gap-3"><div><div class="flex items-baseline gap-1.5"><span class="text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]">{@render __prim_AnimatedCost({ "value": spend })}</span><span class="font-mono-num text-[12px] text-[var(--fg-subtle)]">/ ${cap.toFixed(0)}cap ({usedPctDisplay}%)
              </span></div><div class="mt-0.5 text-[11.5px] text-[var(--fg-subtle)]">{isFrozen
                ? isOverCap
                  ? 'Ceiling reached · Tool & LLM spend halted'
                  : 'Manual freeze active · No tokens billed'
                : isWarning
                  ? `Crossed 80% soft warning · ${remainingMinutes}m runway left`
                  : `Est. ${
                      remainingMinutes >= 60
                        ? `${Math.floor(remainingMinutes / 60)}h ${remainingMinutes % 60}m`
                        : `${remainingMinutes}m`
                    } runway at current pace`}</div></div><div class="text-right"><div class="inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--fg)]">{@render __lucideIcon("Flame", { "cls": cn(
                  'h-3 w-3 transition-colors duration-150',
                  isFrozen ? 'text-[var(--fg-subtle)]' : 'text-amber-500'
                ) })}{@render __prim_AnimatedCost({ "value": burnRatePerHour })}<span class="text-[11px] font-normal text-[var(--fg-subtle)]">/hr</span></div><div class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{@render __prim_AnimatedCost({ "value": remainingUsd })}left
            </div></div></div><div class="relative pt-1 pb-4"><div class="relative h-[10px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]"><div class={cn('h-full rounded-full transition-colors duration-200', barTone)} style={__agStyle({ width: `${smoothBarPct.toFixed(2)}%` }, null)}></div></div><div class="pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center" style={__agStyle({ left: `${WARNING_THRESHOLD * 100}%` }, null)}><div class="h-[14px] w-[1.5px] rounded-full bg-amber-500/75 dark:bg-amber-400/75"></div><span class="font-mono-num mt-0.5 text-[10px] font-medium text-amber-700/90 dark:text-amber-300/85">80%
            </span></div></div><div class="mb-3 flex items-center justify-between gap-2"><span class="text-[11.5px] font-medium text-[var(--fg-muted)]">Session cap</span><div role="radiogroup" aria-label="Session budget cap" class="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-[2.5px]">{#each __svlist_0() as __r_1}{@const option = __r_1.option}{@const active = __r_1.active}<button type="button" role="radio" aria-checked={active} onclick={() => handleSelectCap(option)} class={cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{#if active}<span class="absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}<span class="relative z-10">${option}</span></button>{/each}</div></div><div class={cn(
            'flex items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5 transition-colors duration-150',
            isFrozen
              ? 'bg-rose-500/[0.06] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.2)]'
              : 'bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]'
          )}><div class="min-w-0"><div class="text-[12px] font-medium text-[var(--fg)]">Circuit breaker</div><div class="text-[11px] text-[var(--fg-subtle)]">{isFrozen
                ? 'Engaged · Toggle off to resume spend'
                : 'Standby · Flip to freeze all agent spend'}</div></div><div class="flex shrink-0 items-center gap-2"><span class={cn(
                'text-[11px] font-medium',
                isFrozen ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--fg-subtle)]'
              )}>{isFrozen ? 'Frozen' : 'Live'}</span>{@render __prim_SpringSwitch({ "checked": isFrozen, "onCheckedChange": handleToggleBreaker, "aria-label": "Toggle budget circuit breaker" })}</div></div></div>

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

.bg-rose-500\/85 { background-color:rgba(244, 63, 94, 0.85) }
.bg-zinc-400 { background-color:#a1a1aa }
.bg-amber-500\/85 { background-color:rgba(245, 158, 11, 0.85) }
.bg-sky-500\/85 { background-color:rgba(14, 165, 233, 0.85) }
.flex { display:flex }
.flex-col { flex-direction:column }
.p-5 { padding:20px }
.mb-4 { margin-bottom:16px }
.flex-wrap { flex-wrap:wrap }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-rose-500 { color:#f43f5e }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[13px\] { font-size:13px }
.font-medium { font-weight:500 }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.text-\[var\(--fg\)\] { color:var(--fg) }
.rounded-\[5px\] { border-radius:5px }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1\.5px\] { padding-top:1.5px;padding-bottom:1.5px }
.text-\[10\.5px\] { font-size:10.5px }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.bg-rose-500\/10 { background-color:rgba(244, 63, 94, 0.1) }
.text-rose-700 { color:#be123c }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-700 { color:#b45309 }
.bg-emerald-500\/10 { background-color:rgba(16, 185, 129, 0.1) }
.text-emerald-700 { color:#047857 }
.h-3 { height:12px }
.w-3 { width:12px }
.mb-3\.5 { margin-bottom:14px }
.items-baseline { align-items:baseline }
.gap-3 { gap:12px }
.gap-1\.5 { gap:6px }
.text-\[22px\] { font-size:22px }
.tracking-\[-0\.03em\] { letter-spacing:-0.03em }
.text-\[12px\] { font-size:12px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.mt-0\.5 { margin-top:2px }
.text-\[11\.5px\] { font-size:11.5px }
.text-right { text-align:right }
.inline-flex { display:inline-flex }
.gap-1 { gap:4px }
.text-\[13\.5px\] { font-size:13.5px }
.text-amber-500 { color:#f59e0b }
.text-\[11px\] { font-size:11px }
.font-normal { font-weight:400 }
.relative { position:relative }
.pt-1 { padding-top:4px }
.pb-4 { padding-bottom:16px }
.h-\[10px\] { height:10px }
.w-full { width:100% }
.overflow-hidden { overflow:hidden }
.rounded-full { border-radius:9999px }
.bg-\[var\(--surface-muted\)\] { background-color:var(--surface-muted) }
.p-\[1\.5px\] { padding:1.5px }
.rounded-\[10px\] { border-radius:10px }
.px-3\.5 { padding-left:14px;padding-right:14px }
.py-2\.5 { padding-top:10px;padding-bottom:10px }
.bg-rose-500\/\[0\.06\] { background-color:#f43f5e }
.shadow-\[inset_0_0_0_1px_rgba\(225\,29\,72\,0\.2\)\] { box-shadow:inset 0 0 0 1px rgba(225,29,72,0.2) }
.bg-\[var\(--surface-subtle\)\] { background-color:var(--surface-subtle) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.min-w-0 { min-width:0 }
.shrink-0 { flex-shrink:0 }
.text-rose-600 { color:#e11d48 }
</style>
