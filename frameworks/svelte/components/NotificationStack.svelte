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
  "Bell": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CheckCircle2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Inbox": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Bell = "Bell";
const CheckCircle2 = "CheckCircle2";
const Database = "Database";
const X = "X";
const RotateCcw = "RotateCcw";
const ChevronDown = "ChevronDown";
const Inbox = "Inbox";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  source: string;
  Icon: React.ComponentType<{ className?: string }>;
  dotTone: string;
}
const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Writer awaiting copy approval',
    body: 'Annual Pro tier pricing hero diff is staged for final sign-off.',
    time: '2m ago',
    source: 'Pricing Launch',
    Icon: Bell,
    dotTone: 'bg-amber-500',
  },
  {
    id: 'notif-2',
    title: 'Checkout regression passed',
    body: '42/42 Playwright specs passed across Chromium and WebKit.',
    time: '6m ago',
    source: 'Tester',
    Icon: CheckCircle2,
    dotTone: 'bg-emerald-500',
  },
  {
    id: 'notif-3',
    title: 'Postgres snapshot verified',
    body: 'Pre-migration schema checkpoint #18 stored in us-east-1.',
    time: '14m ago',
    source: 'API Migration',
    Icon: Database,
    dotTone: 'bg-sky-500',
  },
];
const CARD_HEIGHT = 76;
const STACK_PEEK = 10;
const EXPANDED_GAP = 8;
const STACK_OPEN_DURATION = 0.48;
const STACK_EXPAND_SPRING = perceptualSpring(STACK_OPEN_DURATION, 0);
const STACK_COLLAPSE_SPRING = perceptualSpring(0.44, 0);
const STACK_DISMISS_EXIT = {
  duration: 0.28,
  ease: EASE_OUT_FAST,
};
const EMPTY_ENTER = { duration: 0.24, ease: EASE_OUT_FAST };
const EMPTY_EXIT = {
  duration: Number((0.24 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const wrapRef: { current: any } = $state({ current: null });
let __apActive = $state(true);
const __yieldToUser = () => { __apActive = false; };
const __resumeAutoPlay = () => { __apActive = true; };
const __setPlaying = (__n: any) => { __apActive = typeof __n === 'function' ? Boolean(__n(__apActive)) : Boolean(__n); };
let active = $derived(__apActive);
const yieldToUser = __yieldToUser;
let items = $state<NotificationItem[]>(INITIAL_NOTIFICATIONS);
const setItems = (__next: any) => { items = typeof __next === 'function' ? __next(items) : __next; };
let hovered = $state(false);
const setHovered = (__next: any) => { hovered = typeof __next === 'function' ? __next(hovered) : __next; };
let pinnedOpen = $state(false);
const setPinnedOpen = (__next: any) => { pinnedOpen = typeof __next === 'function' ? __next(pinnedOpen) : __next; };
let demoBeat = $state(0);
const setDemoBeat = (__next: any) => { demoBeat = typeof __next === 'function' ? __next(demoBeat) : __next; };
const isExpanded = $derived((hovered || pinnedOpen) && items.length > 0);
const deckTransition = $derived(isExpanded ? STACK_EXPAND_SPRING : STACK_COLLAPSE_SPRING);
const dismiss = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (next.length === 0) {
        setPinnedOpen(false);
        setHovered(false);
      }
      return next;
    });
  };
const resetStack = () => {
    setItems(INITIAL_NOTIFICATIONS);
    setPinnedOpen(false);
  };
const containerHeight = $derived(items.length === 0
      ? 112
      : isExpanded
        ? items.length * CARD_HEIGHT + (items.length - 1) * EXPANDED_GAP
        : CARD_HEIGHT + (items.length - 1) * STACK_PEEK);
$effect(() => { void ([active, hovered, demoBeat]); return (() => {
    if (!active || hovered) return;

    const delay = demoBeat === 0 ? 1200 : demoBeat === 4 ? 2600 : 2400;
    const timer = window.setTimeout(() => {
      if (demoBeat === 0 || demoBeat === 4) {
        // Gently fan out deck
        setPinnedOpen(true);
        setDemoBeat(1);
      } else if (demoBeat === 1) {
        // Smoothly dismiss top notice
        setItems((prev) => (prev.length > 1 ? prev.slice(1) : prev));
        setDemoBeat(2);
      } else if (demoBeat === 2) {
        // Collapse remaining stack
        setPinnedOpen(false);
        setDemoBeat(3);
      } else if (demoBeat === 3) {
        // Restore cleanly to full stack
        setItems(INITIAL_NOTIFICATIONS);
        setDemoBeat(4);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  })(); });
function __svlist_0() {
  return (items || []).map((item: any, depth: number) => {
                  const Icon = item.Icon;
                  const collapsedY = depth * STACK_PEEK;
                  const expandedY = depth * (CARD_HEIGHT + EXPANDED_GAP);
                  const collapsedScale = 1 - depth * 0.042;
                  const hideBehindContent = !isExpanded && depth > 0;

                  return { __br: 0, item, depth, Icon, collapsedY, expandedY, collapsedScale, hideBehindContent };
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

<div bind:this={wrapRef.current} data-self-autoplay="true" onpointerdown={yieldToUser} class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Bell", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Notification Stack
            </span><span class="font-mono-num inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[5px] bg-[var(--surface-subtle)] px-1.5 text-[10.5px] font-medium text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{@render __prim_AnimatedCount({ "value": items.length })}</span></div><div class="flex items-center gap-1.5">{#if items.length > 1}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": () => setPinnedOpen((p) => !p) })}>{@render __lucideIcon("ChevronDown", { "cls": cn(
                    'h-3 w-3 transition-transform duration-150',
                    isExpanded && 'rotate-180'
                  ) })}{pinnedOpen ? 'Collapse' : 'Fan out'}</button>{/if}{#if items.length < INITIAL_NOTIFICATIONS.length && items.length > 0}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": resetStack }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": resetStack })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": resetStack }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": resetStack }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": resetStack }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": resetStack })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Restore
              </button>{/if}</div></div><div class="flex min-h-[272px] flex-col items-center justify-center rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]"><div onmouseenter={() => items.length > 0 && setHovered(true)} onmouseleave={() => setHovered(false)} onclick={() => {
              if (items.length > 1) setPinnedOpen((p) => !p);
            }} class={cn(
              'relative w-full max-w-[368px]',
              items.length > 1 && 'cursor-pointer'
            )} style={__agStyle(null, { height: containerHeight })}>{#if items.length === 0}<div class="flex h-full flex-col items-center justify-center rounded-[8px] bg-[var(--surface)] px-4 py-5 text-center shadow-[var(--shadow-hairline)]" style={__agStyle(null, {
                    opacity: 1,
                    scale: 1,
                    transition: EMPTY_ENTER,
                  })}>{@render __lucideIcon("Inbox", { "cls": "h-4 w-4 text-[var(--fg-subtle)]" })}<p class="mt-1.5 text-[12px] font-medium text-[var(--fg)]">All caught up
                  </p><button type="button" disabled={({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" }).disabled} aria-label={({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" })["aria-label"]} title={({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" }).title} onclick={({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" }).onClick} onpointerdown={({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "secondary", "onClick": (e) => {
                      e.stopPropagation();
                      resetStack();
                    }, "cls": "mt-2.5" })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Reset stack
                  </button></div>{:else}{#each __svlist_0() as __r_1}{@const item = __r_1.item}{@const depth = __r_1.depth}{@const Icon = __r_1.Icon}{@const collapsedY = __r_1.collapsedY}{@const expandedY = __r_1.expandedY}{@const collapsedScale = __r_1.collapsedScale}{@const hideBehindContent = __r_1.hideBehindContent}<div class={cn(
                        'absolute inset-x-0 top-0 overflow-hidden rounded-[8px] bg-[var(--surface-elevated)] px-3.5 py-3 transition-[box-shadow] duration-200',
                        depth === 0 && !isExpanded
                          ? 'shadow-[var(--shadow-floating)]'
                          : 'shadow-[var(--shadow-card)]'
                      )} style={__agStyle({
                        zIndex: items.length - depth,
                        height: CARD_HEIGHT,
                        transformOrigin: 'bottom center',
                      }, {
                        opacity: 1,
                        y: isExpanded ? expandedY : collapsedY,
                        scale: isExpanded ? 1 : collapsedScale,
                        transition: deckTransition,
                      })}><div class={cn(
                          'flex h-full items-start gap-2.5 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          hideBehindContent
                            ? 'pointer-events-none opacity-0'
                            : 'opacity-100'
                        )} aria-hidden={hideBehindContent}><span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--fg-muted)]">{@render __dynamicIcon(Icon, { "cls": "h-3.5 w-3.5" })}</span><div class="min-w-0 flex-1"><div class="flex items-center justify-between gap-2"><p class="truncate text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">{item.title}</p><span class="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">{item.time}</span></div><p class="mt-0.5 line-clamp-1 text-[11.5px] text-[var(--fg-muted)]">{item.body}</p><span class="mt-1 inline-flex items-center gap-1.5 text-[10px] font-medium text-[var(--fg-subtle)]"><span class={cn('h-1.5 w-1.5 rounded-full', item.dotTone)}></span>{item.source}</span></div><button type="button" aria-label={`Dismiss ${item.title}`} onclick={(e) => {
                            e.stopPropagation();
                            dismiss(item.id);
                          }} class={cn(
                            'mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-subtle)] transition-[opacity,background-color,color] duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                            isExpanded || depth === 0
                              ? 'opacity-100'
                              : 'pointer-events-none opacity-0'
                          )}>{@render __lucideIcon("X", { "cls": "h-3 w-3" })}</button></div></div>{/each}{/if}</div>{#if items.length > 0}<p class="mt-4 text-[11px] text-[var(--fg-subtle)]">{items.length === 1
                ? 'Dismiss the last notification to view empty state'
                : isExpanded
                  ? 'Click × to dismiss individually · Leave or click to collapse'
                  : 'Hover or click the stack to fan out notifications'}</p>{/if}</div></div>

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
</style>
