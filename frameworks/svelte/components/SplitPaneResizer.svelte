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
  "Columns2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "FileText": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Columns2 = "Columns2";
const Cpu = "Cpu";
const FileText = "FileText";
const RotateCcw = "RotateCcw";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
const MIN_RATIO = 24;
const MAX_RATIO = 76;
const DEFAULT_RATIO = 50;
const SPEC_CONSTRAINTS = [
  { key: 'schema', value: 'strict_json · v2.4' },
  { key: 'budget_cap', value: '$0.25 / run' },
  { key: 'citations', value: 'inline source refs required' },
  { key: 'fallback', value: 'escalate if confidence < 0.85' },
];
const OUTPUT_CHECKS = [
  { id: 'c1', label: 'Tier delta validated against Stripe catalog', meta: '0 drift' },
  { id: 'c2', label: 'Proration edge cases covered across 4 currencies', meta: '12/12' },
  { id: 'c3', label: 'Migration SQL dry-run verified on replica', meta: '18ms' },
];
const OUTPUT_SUMMARY_JSON = JSON.stringify(
  {
    rollout_readiness: 'approved',
    confidence: 0.96,
    summary:
      'All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.',
  },
  null,
  2
);
const containerRef: { current: any } = $state({ current: null });
let ratio = $state<number>(DEFAULT_RATIO);
const setRatio = (__next: any) => { ratio = typeof __next === 'function' ? __next(ratio) : __next; };
let isDragging = $state(false);
const setIsDragging = (__next: any) => { isDragging = typeof __next === 'function' ? __next(isDragging) : __next; };
const clampRatio = (next: number) => {
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, next));
  };
const updateFromClientX = (clientX: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setRatio(clampRatio(pct));
    };
const smoothRatio = $derived((ratio));
const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };
const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };
const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };
const snapToDefault = () => {
    setRatio(DEFAULT_RATIO);
  };
const handleSeparatorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setRatio((r) => clampRatio(r - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setRatio((r) => clampRatio(r + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setRatio(MIN_RATIO);
    } else if (e.key === 'End') {
      e.preventDefault();
      setRatio(MAX_RATIO);
    } else if (e.key === 'Enter' || e.key === '0') {
      e.preventDefault();
      snapToDefault();
    }
  };
const leftPct = $derived(Math.round(smoothRatio));
const rightPct = $derived(100 - leftPct);
const isDefault = $derived(Math.round(ratio) === DEFAULT_RATIO);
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Columns2", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Split Pane Resizer
          </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· Drag divider or double-click to snap 50/50
          </span></div><div class="flex items-center gap-1.5"><span class={cn(
              'font-mono-num inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors duration-150',
              isDragging
                ? 'bg-sky-500/12 text-sky-700 shadow-[inset_0_0_0_0.5px_rgba(14,165,233,0.3)] dark:bg-sky-400/15 dark:text-sky-300'
                : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]'
            )}><span>{leftPct}%</span><span class="text-[var(--fg-subtle)]">/</span><span>{rightPct}%</span></span>{#if !isDefault}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": snapToDefault }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": snapToDefault })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": snapToDefault }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": snapToDefault }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": snapToDefault }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": snapToDefault })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}50/50
            </button>{/if}</div></div><div bind:this={containerRef.current} class={cn(
          'relative flex h-[272px] w-full overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]',
          isDragging && 'select-none'
        )}><section aria-label="Prompt Spec" class="flex min-w-0 shrink-0 grow-0 flex-col bg-[var(--surface)]" style={__agStyle({ flexBasis: `${smoothRatio.toFixed(2)}%` }, null)}><div class="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5"><div class="flex min-w-0 items-center gap-1.5">{@render __lucideIcon("FileText", { "cls": "h-3 w-3 shrink-0 text-[var(--fg-subtle)]" })}<span class="truncate text-[11.5px] font-medium text-[var(--fg)]">Prompt Spec
              </span><span class="font-mono-code hidden rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)] sm:inline">v2.4
              </span></div><span class="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">318 tok
            </span></div><div class="flex flex-1 flex-col gap-3 overflow-y-auto p-3.5"><div><p class="text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase">System Directive
              </p><p class="mt-1 text-[12px] leading-[1.55] text-[var(--fg-muted)]">Audit the upcoming{' '}<span class="font-mono-code text-[11px] text-[var(--fg)]">pricing_v3</span>{' '}tier table, verify Stripe proration parity, and emit a deterministic rollout summary.
              </p></div><div><p class="mb-1.5 text-[10px] font-medium tracking-[0.04em] text-[var(--fg-subtle)] uppercase">Guardrails
              </p><div class="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">{#each (SPEC_CONSTRAINTS || []) as item}<div class="flex items-baseline justify-between gap-2 py-1.5"><span class="font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]">{item.key}</span><span class="font-mono-code truncate text-[10.5px] text-[var(--fg)]">{item.value}</span></div>{/each}</div></div></div></section><span title={typeof ({ "content": "Drag to resize · Double-click for 50/50" }).content === "string" ? ({ "content": "Drag to resize · Double-click for 50/50" }).content : undefined}><div role="separator" tabIndex={0} aria-label="Resize Prompt Spec and Live Output panes" aria-orientation="vertical" aria-valuenow={leftPct} aria-valuemin={MIN_RATIO} aria-valuemax={MAX_RATIO} onpointerdown={handlePointerDown} onpointermove={handlePointerMove} onpointerup={finishDrag} onpointercancel={finishDrag} ondblclick={snapToDefault} onkeydown={handleSeparatorKeyDown} class="group relative z-20 -mx-[7px] flex w-[15px] shrink-0 cursor-col-resize touch-none items-center justify-center outline-none select-none focus-visible:ring-0"><div class={cn(
                'h-full w-px transition-colors duration-150',
                isDragging
                  ? 'bg-sky-500/80'
                  : 'bg-[var(--hairline-strong)] group-hover:bg-sky-500/60 group-focus-visible:bg-sky-500'
              )}></div><div class={cn(
                'pointer-events-none absolute flex h-8 w-[5px] items-center justify-center rounded-full transition-[background-color,box-shadow,transform] duration-150',
                isDragging
                  ? 'scale-y-110 bg-sky-500 shadow-[0_0_0_2px_rgba(14,165,233,0.18)]'
                  : 'bg-[var(--surface)] shadow-[0_0_0_1px_var(--hairline-strong),0_1px_2px_rgba(0,0,0,0.06)] group-hover:bg-sky-500/85 group-hover:shadow-[0_0_0_1px_rgba(14,165,233,0.4)] group-focus-visible:bg-sky-500'
              )}></div>{#if isDragging}<div class="font-mono-num pointer-events-none absolute top-2.5 rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium whitespace-nowrap text-zinc-50 shadow-md dark:bg-zinc-100 dark:text-zinc-950" style={__agStyle(null, { opacity: 1, scale: 1, y: 0 })}>{leftPct}/ {rightPct}</div>{/if}</div></span><section aria-label="Live Output" class="flex min-w-0 flex-1 flex-col bg-[var(--surface-subtle)]"><div class="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5"><div class="flex min-w-0 items-center gap-1.5">{@render __lucideIcon("Cpu", { "cls": "h-3 w-3 shrink-0 text-[var(--fg-muted)]" })}<span class="truncate text-[11.5px] font-medium text-[var(--fg)]">Live Output
              </span>{@render __prim_ToolBadgeCluster({ "tools": ['stripe', 'database'], "size": "xs" })}</div><div class="flex shrink-0 items-center gap-1.5">{@render __prim_CopyMorphButton({ "text": OUTPUT_SUMMARY_JSON, "size": "xs" })}{@render __prim_StatusPill({ "status": "done" })}</div></div><div class="flex flex-1 flex-col justify-between gap-3 overflow-y-auto p-3.5"><div class="space-y-3"><div class="border-b border-[var(--hairline)] pb-2.5"><div class="flex items-center justify-between gap-2"><span class="font-mono-code truncate text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">rollout_readiness: &quot;approved&quot;
                  </span><span class="font-mono-num shrink-0 text-[10px] text-[var(--fg-subtle)]">conf 0.96
                  </span></div><p class="mt-1 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]">All seat tiers reconcile cleanly with Stripe price IDs. No breaking invoice changes detected.
                </p></div><div class="space-y-1.5">{#each (OUTPUT_CHECKS || []) as check}<div class="flex items-center justify-between gap-2 text-[11.5px]"><div class="flex min-w-0 items-center gap-2">{@render __prim_DrawCheckCircle({ "checked": true, "size": 14, "cls": "data-[checked=true]:bg-emerald-500" })}<span class="truncate text-[var(--fg)]">{check.label}</span></div><span class="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">{check.meta}</span></div>{/each}</div></div><div class="flex items-center justify-between border-t border-[var(--hairline)] pt-2 text-[10.5px] text-[var(--fg-subtle)]"><span class="font-mono-code truncate">Opus 4.5 · strict_json</span><span class="font-mono-num shrink-0">1.4s · $0.03</span></div></div></section></div></div>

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
