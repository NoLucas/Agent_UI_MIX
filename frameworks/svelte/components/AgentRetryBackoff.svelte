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
  "AlertTriangle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RefreshCw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const AlertTriangle = "AlertTriangle";
const ChevronRight = "ChevronRight";
const Clock = "Clock";
const RefreshCw = "RefreshCw";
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
function __agH(tag: any, props?: Record<string, any> | null, children: any[] = []) {
  return { __agV: true, tag, props: props || {}, children };
}
type Phase =
  | 'primary-calling'
  | 'primary-429'
  | 'backoff-wait'
  | 'retry-calling'
  | 'retry-429'
  | 'fallback-calling'
  | 'fallback-ok';
interface WaterfallRow {
  id: string;
  label: string;
  model: string;
  detail: string;
  traceHeader: string;
  kind: 'primary' | 'backoff' | 'retry' | 'fallback';
}
const ROWS: WaterfallRow[] = [
  {
    id: 'primary',
    label: 'Primary Request',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · token bucket exhausted',
    traceHeader: 'http=429 · x-ratelimit-remaining-tokens=0 · retry-after=800ms',
    kind: 'primary',
  },
  {
    id: 'backoff',
    label: 'Exponential Backoff',
    model: '0.8s jitter',
    detail: '2^0 × 750ms + 50ms decorrelated jitter',
    traceHeader: 'policy=exp_backoff_v2 · base=750ms · jitter=+50ms',
    kind: 'backoff',
  },
  {
    id: 'retry',
    label: 'Retry Attempt #1',
    model: 'Opus 5.5',
    detail: 'POST /v1/responses · quota window still saturated',
    traceHeader: 'http=429 · attempt=2/2 · circuit=open_to_fallback',
    kind: 'retry',
  },
  {
    id: 'fallback',
    label: 'Model Fallback',
    model: 'Sonnet 5.5',
    detail: 'Context preserved · 1,420 tokens streamed cleanly',
    traceHeader: 'http=200 · fallback_route=sonnet-5.5 · ttft=184ms',
    kind: 'fallback',
  },
];
const BACKOFF_MS = 800;
let phase = $state<Phase>('primary-calling');
const setPhase = (__next: any) => { phase = typeof __next === 'function' ? __next(phase) : __next; };
let runId = $state(0);
const setRunId = (__next: any) => { runId = typeof __next === 'function' ? __next(runId) : __next; };
let backoffProgress = $state(0);
const setBackoffProgress = (__next: any) => { backoffProgress = typeof __next === 'function' ? __next(backoffProgress) : __next; };
let expandedId = $state<string | null>(null);
const setExpandedId = (__next: any) => { expandedId = typeof __next === 'function' ? __next(expandedId) : __next; };
const phaseOrder = $derived({
    'primary-calling': 0,
    'primary-429': 1,
    'backoff-wait': 2,
    'retry-calling': 3,
    'retry-429': 4,
    'fallback-calling': 5,
    'fallback-ok': 6,
  });
const currentIdx = $derived(phaseOrder[phase]);
const remainingSec = $derived(Math.max(0, ((1 - backoffProgress) * BACKOFF_MS) / 1000));
const recovered = $derived(phase === 'fallback-ok');
const getRowState = (kind: WaterfallRow['kind']): 'pending' | 'active' | 'failed' | 'done' => {
    if (kind === 'primary') return currentIdx === 0 ? 'active' : 'failed';
    if (kind === 'backoff') {
      if (currentIdx < 2) return 'pending';
      return currentIdx === 2 ? 'active' : 'done';
    }
    if (kind === 'retry') {
      if (currentIdx < 3) return 'pending';
      return currentIdx === 3 ? 'active' : 'failed';
    }
    if (currentIdx < 5) return 'pending';
    return currentIdx === 5 ? 'active' : 'done';
  };
const replay = () => {
    setExpandedId(null);
    setRunId((k) => k + 1);
  };
const headerStatus = $derived(recovered
    ? 'Recovered via Sonnet'
    : phase === 'backoff-wait'
      ? `Backoff ${remainingSec.toFixed(1)}s`
      : phase === 'fallback-calling'
        ? 'Routing to fallback…'
        : 'Handling 429 burst…');
$effect(() => { void ([runId]); return (() => {
    setPhase('primary-calling');
    setBackoffProgress(0);

    const timers: number[] = [];
    let rafId: number | null = null;

    timers.push(window.setTimeout(() => setPhase('primary-429'), 360));

    timers.push(
      window.setTimeout(() => {
        setPhase('backoff-wait');
        const start = performance.now();
        const stepFrame = (now: number) => {
          const ratio = Math.min(1, (now - start) / BACKOFF_MS);
          setBackoffProgress(ratio);
          if (ratio < 1) {
            rafId = window.requestAnimationFrame(stepFrame);
          }
        };
        rafId = window.requestAnimationFrame(stepFrame);
      }, 720)
    );

    timers.push(
      window.setTimeout(() => {
        setBackoffProgress(1);
        setPhase('retry-calling');
      }, 720 + BACKOFF_MS + 60)
    );

    timers.push(window.setTimeout(() => setPhase('retry-429'), 720 + BACKOFF_MS + 460));
    timers.push(window.setTimeout(() => setPhase('fallback-calling'), 720 + BACKOFF_MS + 820));
    timers.push(window.setTimeout(() => setPhase('fallback-ok'), 720 + BACKOFF_MS + 1320));

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  })(); });
function __svlist_0() {
  return (ROWS || []).map((row: any, __idx: number) => {
            const state = getRowState(row.kind);
            const isBackoff = row.kind === 'backoff';
            const isExpanded = expandedId === row.id && state !== 'pending';

            const badge =
              state === 'pending' ? (
                __agH("span", { "class": "font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1.5px] text-[10px] text-[var(--fg-subtle)]" }, ["QUEUED "])
              ) : state === 'active' ? (
                __agH("span", { "class": "inline-flex items-center gap-1 rounded-[5px] bg-sky-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-sky-600 dark:text-sky-400" }, [__agH("prim:RaySpinner", { "size": 11 }, []), isBackoff ? `${remainingSec.toFixed(1)}s` : 'Calling'])
              ) : state === 'failed' ? (
                __agH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-rose-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-rose-600 dark:text-rose-400" }, [__agH("lucide:AlertTriangle", { "class": "h-2.5 w-2.5" }, []), "429 "])
              ) : isBackoff ? (
                __agH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-amber-500/12 px-1.5 py-[1.5px] text-[10px] font-medium text-amber-700 dark:text-amber-300" }, [__agH("lucide:Clock", { "class": "h-2.5 w-2.5" }, []), "0.8s "])
              ) : (
                __agH("span", { "class": "font-mono-code inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/10 px-1.5 py-[1.5px] text-[10px] font-medium text-emerald-700 dark:text-emerald-400" }, [__agH("prim:DrawCheckCircle", { "checked": true, "size": 12, "class": "bg-emerald-500 dark:bg-emerald-500" }, []), "200 OK "])
              );

            const timing =
              state === 'pending'
                ? '—'
                : row.kind === 'primary'
                  ? '142ms'
                  : row.kind === 'backoff'
                    ? state === 'active'
                      ? `${Math.round(backoffProgress * BACKOFF_MS)}ms`
                      : '800ms'
                    : row.kind === 'retry'
                      ? '168ms'
                      : state === 'done'
                        ? '312ms'
                        : '…';

            return { __br: 0, row, state, isBackoff, isExpanded, badge, timing, __idx };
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
  {#if typeof iconRef === 'string'}{@render __lucideIcon(iconRef, p)}{:else if typeof iconRef === 'function'}{@render __renderVNode(iconRef(p))}{/if}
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
{#snippet __renderVNode(v: any)}
  {#if Array.isArray(v)}
    {#each v as __it}{@render __renderVNode(__it)}{/each}
  {:else if v && typeof v === 'object' && v.__agV}
    {#if v.tag === '#frag'}
      {#each v.children as __ch}{@render __renderVNode(__ch)}{/each}
    {:else if typeof v.tag === 'string' && v.tag.startsWith('lucide:')}
      {@render __lucideIcon(v.tag.slice(7), v.props)}
    {:else if typeof v.tag === 'string' && v.tag.startsWith('prim:')}
      {#if v.tag === 'prim:Button'}<button type="button" disabled={v.props?.disabled} aria-label={v.props?.['aria-label']} onclick={v.props?.onclick ?? v.props?.onClick} class={__btnCls(v.props)}>{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</button>
      {:else if v.tag === 'prim:FoldPanel'}<div class={cn('ag-fold-grid', v.props?.class)} data-open={v.props?.open ? 'true' : 'false'}><div class="ag-fold-inner">{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</div></div>
      {:else if v.tag === 'prim:StatusPill'}{@render __prim_StatusPill(v.props)}
      {:else if v.tag === 'prim:ToolBadgeCluster'}{@render __prim_ToolBadgeCluster(v.props)}
      {:else if v.tag === 'prim:AnimatedCost'}{@render __prim_AnimatedCost(v.props)}
      {:else if v.tag === 'prim:AnimatedCount'}{@render __prim_AnimatedCount(v.props)}
      {:else if v.tag === 'prim:ShimmerText'}<span class={cn(v.props?.active !== false && 'animate-pulse', v.props?.class)}>{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</span>
      {:else if v.tag === 'prim:Tooltip'}<span title={typeof v.props?.content === 'string' ? v.props.content : undefined}>{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</span>
      {:else}<div class={v.props?.class}>{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</div>{/if}
    {:else if typeof v.tag === 'string'}
      <svelte:element this={v.tag} {...v.props}>{#each v.children as __ch}{@render __renderVNode(__ch)}{/each}</svelte:element>
    {/if}
  {:else if v !== null && v !== undefined && typeof v !== 'boolean'}
    {v}
  {/if}
{/snippet}

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("RefreshCw", { "cls": cn(
                'h-3.5 w-3.5 transition-colors duration-200',
                recovered
                  ? 'text-emerald-500'
                  : phase === 'backoff-wait'
                    ? 'text-amber-500'
                    : 'text-sky-500'
              ) })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Retry &amp; Fallback
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">·{' '}{@render __prim_BlurSwapLabel({ "text": headerStatus, "shimmer": !recovered, "cls": "text-[11.5px]" })}</span></div><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": replay }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": replay })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": replay }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": replay }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": replay }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": replay })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Simulate 429
          </button></div><div class="surface-inset divide-y divide-[var(--hairline)] overflow-hidden">{#each __svlist_0() as __r_1}{@const row = __r_1.row}{@const state = __r_1.state}{@const isBackoff = __r_1.isBackoff}{@const isExpanded = __r_1.isExpanded}{@const badge = __r_1.badge}{@const timing = __r_1.timing}<div class={cn(
                  'relative px-3.5 py-2.5 transition-[background-color,opacity] duration-150',
                  state === 'pending' && 'opacity-50',
                  state === 'active' && 'bg-[var(--surface-hover)]'
                )}><button type="button" onclick={() =>
                    state !== 'pending' && setExpandedId((id) => (id === row.id ? null : row.id))} class={cn(
                    'flex w-full items-center justify-between gap-2 text-left outline-none',
                    state !== 'pending' ? 'cursor-pointer' : 'cursor-default'
                  )}><div class="flex min-w-0 items-start gap-2"><span class={cn(
                        'mt-[3px] inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center text-[var(--fg-subtle)]',
                        state === 'pending' && 'opacity-30'
                      )} style={__agStyle(null, { rotate: isExpanded ? 90 : 0 })}>{@render __lucideIcon("ChevronRight", { "cls": "h-3 w-3" })}</span><div class="min-w-0"><div class="flex items-center gap-2"><span class="text-[12.5px] font-medium text-[var(--fg)]">{#if state === 'active'}<span class={cn(({ "active": true }).active !== false && "animate-pulse", ({ "active": true }).cls)}>{@render __renderVNode(row.label)}</span>{:else}{@render __renderVNode(row.label)}{/if}</span><span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)]">{@render __renderVNode(row.model)}</span></div><p class="mt-0.5 truncate text-[11px] text-[var(--fg-muted)]">{@render __renderVNode(row.detail)}</p></div></div><div class="flex shrink-0 items-center gap-2.5">{@render __renderVNode(badge)}<span class="font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]">{@render __renderVNode(timing)}</span></div></button>{#if isBackoff}<div class="mt-2 pl-5.5"><div class="h-[3.5px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                          'h-full origin-left rounded-full transition-colors duration-200',
                          state === 'done' ? 'bg-amber-500/75' : 'bg-amber-500'
                        )} style={__agStyle(null, {
                          scaleX:
                            state === 'pending'
                              ? 0
                              : state === 'done'
                                ? 1
                                : backoffProgress,
                        })}></div></div></div>{/if}<div class={cn("ag-fold-grid", ({ "open": isExpanded }).cls)} data-open={({ "open": isExpanded }).open ? "true" : "false"}><div class={cn("ag-fold-inner", ({ "open": isExpanded }).innerClassName)}><div class="mt-2 ml-5.5 flex items-center justify-between gap-2 rounded-[6px] bg-[var(--surface-muted)] px-2.5 py-1.5"><span class="font-mono-code truncate text-[10.5px] text-[var(--fg-muted)]">{@render __renderVNode(row.traceHeader)}</span>{@render __prim_CopyMorphButton({ "text": row.traceHeader, "size": "xs" })}</div></div></div></div>{/each}</div><div class="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11px]"><span class="text-[var(--fg-muted)]">{@render __renderVNode(recovered
              ? 'Zero context lost · fallback circuit verified'
              : 'Automatic fallback armed after 1 primary retry')}</span><span class="font-mono-num text-[var(--fg-subtle)]">Total {@render __prim_AnimatedCount({ "value": recovered ? 1422 : currentIdx >= 3 ? 1110 : 142, "suffix": "ms" })}</span></div></div>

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
