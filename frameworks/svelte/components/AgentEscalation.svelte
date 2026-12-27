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
  "AlertCircle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowUpRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Clock": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CornerDownLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Send": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const AlertCircle = "AlertCircle";
const ArrowUpRight = "ArrowUpRight";
const Clock = "Clock";
const CornerDownLeft = "CornerDownLeft";
const RotateCcw = "RotateCcw";
const Send = "Send";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
interface QuickOption {
  id: string;
  label: string;
  detail: string;
  recommended?: boolean;
}
const INITIAL_SLA_SECONDS = 282;
const QUICK_OPTIONS: QuickOption[] = [
  {
    id: 'prorated-credit',
    label: 'Issue prorated credit ($1,180)',
    detail: 'Matches contract §4.2 · Auto-notifies billing contact',
    recommended: true,
  },
  {
    id: 'next-invoice',
    label: 'Roll balance to next invoice',
    detail: 'Preserves cash flow · Requires customer confirmation',
  },
  {
    id: 'hold-ae',
    label: 'Hold & route to account exec',
    detail: 'Pauses Stripe action · Assigns owner in CRM',
  },
];
function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}
let slaSeconds = $state(INITIAL_SLA_SECONDS);
const setSlaSeconds = (__next: any) => { slaSeconds = typeof __next === 'function' ? __next(slaSeconds) : __next; };
let customReply = $state('');
const setCustomReply = (__next: any) => { customReply = typeof __next === 'function' ? __next(customReply) : __next; };
let resolution = $state<{
    instruction: string;
    via: 'quick-reply' | 'custom';
    respondedInSec: number;
  } | null>(null);
const setResolution = (__next: any) => { resolution = typeof __next === 'function' ? __next(resolution) : __next; };
const isUrgent = $derived(slaSeconds <= 90);
const handleResolve = (instruction: string, via: 'quick-reply' | 'custom') => {
    const trimmed = instruction.trim();
    if (!trimmed) return;
    setResolution({
      instruction: trimmed,
      via,
      respondedInSec: Math.max(1, INITIAL_SLA_SECONDS - slaSeconds),
    });
  };
const handleReset = () => {
    setResolution(null);
    setCustomReply('');
    setSlaSeconds(INITIAL_SLA_SECONDS);
  };
const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleResolve(customReply, 'custom');
  };
$effect(() => { void ([resolution]); return (() => {
    if (resolution !== null) return;
    const timer = window.setInterval(() => {
      setSlaSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  })(); });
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("AlertCircle", { "cls": "h-3.5 w-3.5 text-amber-500" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Escalation
            </span><span class="rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10.5px] font-medium text-[var(--fg-muted)]">P1 · Billing
            </span></div><div class="flex items-center gap-1.5">{#if resolution === null}<span class={cn(
                  'font-mono-num inline-flex items-center gap-1 rounded-[5px] px-2 py-[2px] text-[11px] font-medium transition-colors duration-200',
                  isUrgent
                    ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                    : 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                )}>{@render __lucideIcon("Clock", { "cls": "h-2.5 w-2.5" })}SLA {formatClock(slaSeconds)}</span>{:else}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handleReset })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handleReset })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Replay
              </button>{/if}</div></div>{#if resolution === null}<div class="card-state-needs-you rounded-[10px] bg-[var(--surface-subtle)] p-4" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } })}><div class="flex items-start justify-between gap-2"><div class="flex items-center gap-2">{@render __prim_ToolBadgeCluster({ "tools": ['stripe', 'crm'], "size": "sm" })}<div><div class="text-[12.5px] font-medium text-[var(--fg)]">Billing Agent blocked on mid-cycle downgrade
                    </div><div class="text-[11px] text-[var(--fg-subtle)]">Acme Corp · Enterprise Annual ($14,200/yr) · Case #4109
                    </div></div></div>{@render __prim_StatusPill({ "status": "needs-you" })}</div><div class="mt-3 grid grid-cols-1 gap-3 border-y border-[var(--hairline)] py-3 text-[11.5px] sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]"><div><div class="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">Blocker
                  </div><p class="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">Refund exceeds autonomous $500 policy limit after seat reduction from 48 → 30.
                  </p></div><div class="sm:pl-3"><div class="text-[10px] font-medium tracking-[0.03em] text-[var(--fg-subtle)] uppercase">Agent Recommendation
                  </div><p class="mt-0.5 leading-[1.45] text-[var(--fg-muted)]">Prorated credit of{' '}<span class="font-mono-num font-medium text-[var(--fg)]">$1,180.00</span>{' '}aligns with MSA §4.2 (94% confidence).
                  </p></div></div><div class="mt-3 divide-y divide-[var(--hairline)] overflow-hidden rounded-[8px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]">{#each (QUICK_OPTIONS || []) as opt}<button type="button" onclick={() => handleResolve(opt.label, 'quick-reply')} class="group flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)] active:bg-[var(--surface-muted)] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500/35"><div class="min-w-0"><div class="flex items-center gap-1.5"><span class="text-[12px] font-medium text-[var(--fg)]">{opt.label}</span>{#if opt.recommended}<span class="rounded-[5px] bg-sky-500/10 px-1.5 py-[1px] text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">Suggested
                          </span>{/if}</div><div class="mt-0.5 truncate text-[11px] text-[var(--fg-subtle)]">{opt.detail}</div></div>{@render __lucideIcon("ArrowUpRight", { "cls": "h-3.5 w-3.5 shrink-0 text-[var(--fg-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--fg)]" })}</button>{/each}</div><form onsubmit={handleCustomSubmit} class="mt-3 flex items-center gap-1.5"><div class="relative flex flex-1 items-center"><input type="text" value={customReply} oninput={(e) => setCustomReply(e.target.value)} placeholder="Or write a custom instruction for Billing Agent…" aria-label="Custom instruction" class="h-8 w-full rounded-[8px] bg-[var(--surface)] pr-10 pl-2.5 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none" /><span class="pointer-events-none absolute right-2 hidden sm:inline-flex"><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>{@render __lucideIcon("CornerDownLeft", { "cls": "h-2.5 w-2.5" })}</kbd></span></div><button type="button" disabled={({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 }).disabled} aria-label={({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 })["aria-label"]} title={({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 }).title} onclick={({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 }).onClick} onpointerdown={({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 }).onPointerDown} class={__btnCls({ "type": "submit", "size": "md", "variant": "primary", "disabled": customReply.trim().length === 0 })}>{@render __lucideIcon("Send", { "cls": "h-3 w-3" })}Send
                </button></form></div>{:else}<div class="rounded-[10px] bg-emerald-500/[0.06] p-4 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.24)]" style={__agStyle(null, { opacity: 1, y: 0, transition: SPRING_ZERO_BOUNCE })}><div class="flex items-start justify-between gap-3"><div class="flex items-start gap-2.5">{@render __prim_DrawCheckCircle({ "checked": true, "size": 20, "cls": "mt-0.5" })}<div><div class="text-[13px] font-medium text-emerald-900 dark:text-emerald-200">Handed back to agent
                    </div><p class="mt-0.5 text-[12px] text-[var(--fg-muted)]">“{resolution.instruction}”
                    </p></div></div>{@render __prim_StatusPill({ "status": "running" })}</div><div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/15 pt-2.5 text-[11px] text-[var(--fg-subtle)]"><span class="inline-flex items-center gap-1.5">{@render __prim_ToolBadgeCluster({ "tools": ['stripe'], "size": "xs", "withTooltips": false })}Billing Agent resuming Stripe credit note workflow
                </span><span class="font-mono-num">Resolved in {resolution.respondedInSec}s · SLA met
                </span></div></div>{/if}</div>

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

.mt-3 { margin-top:12px }
.grid { display:grid }
.grid-cols-1 { grid-template-columns:repeat(1, minmax(0, 1fr)) }
.gap-3 { gap:12px }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.py-3 { padding-top:12px;padding-bottom:12px }
.text-\[11\.5px\] { font-size:11.5px }
.text-\[10px\] { font-size:10px }
.font-medium { font-weight:500 }
.tracking-\[0\.03em\] { letter-spacing:0.03em }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.uppercase { text-transform:uppercase }
.mt-0\.5 { margin-top:2px }
.leading-\[1\.45\] { line-height:1.45 }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.text-\[var\(--fg\)\] { color:var(--fg) }
.divide-y > * + * { border-top:1px solid var(--hairline) }
.overflow-hidden { overflow:hidden }
.rounded-\[8px\] { border-radius:8px }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.flex { display:flex }
.w-full { width:100% }
.cursor-pointer { cursor:pointer }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.gap-2 { gap:8px }
.px-3 { padding-left:12px;padding-right:12px }
.py-2 { padding-top:8px;padding-bottom:8px }
.text-left { text-align:left }
.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }
.duration-150 { transition-duration:150ms }
.hover\:bg-\[var\(--surface-hover\)\]:hover { background-color:var(--surface-hover) }
.active\:bg-\[var\(--surface-muted\)\]:active { background-color:var(--surface-muted) }
.outline-none { outline:none }
.min-w-0 { min-width:0 }
.gap-1\.5 { gap:6px }
.text-\[12px\] { font-size:12px }
.rounded-\[5px\] { border-radius:5px }
.bg-sky-500\/10 { background-color:rgba(14, 165, 233, 0.1) }
.px-1\.5 { padding-left:6px;padding-right:6px }
.py-\[1px\] { padding-top:1px;padding-bottom:1px }
.text-sky-700 { color:#0369a1 }
.truncate { overflow:hidden;text-overflow:ellipsis;white-space:nowrap }
.text-\[11px\] { font-size:11px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.shrink-0 { flex-shrink:0 }
.transition-transform { transition:transform 200ms cubic-bezier(0.22,1,0.36,1) }
.relative { position:relative }
.flex-1 { flex:1 1 0% }
.h-8 { height:32px }
.pr-10 { padding-right:40px }
.pl-2\.5 { padding-left:10px }
.transition-shadow { transition:box-shadow 150ms ease }
.pointer-events-none { pointer-events:none }
.absolute { position:absolute }
.right-2 { right:8px }
.hidden { display:none }
.h-2\.5 { height:10px }
.w-2\.5 { width:10px }
.h-3 { height:12px }
.w-3 { width:12px }
.rounded-\[10px\] { border-radius:10px }
.bg-emerald-500\/\[0\.06\] { background-color:#10b981 }
.p-4 { padding:16px }
.shadow-\[inset_0_0_0_1px_rgba\(16\,185\,129\,0\.24\)\] { box-shadow:inset 0 0 0 1px rgba(16,185,129,0.24) }
.items-start { align-items:flex-start }
.gap-2\.5 { gap:10px }
.text-\[13px\] { font-size:13px }
.flex-wrap { flex-wrap:wrap }
.border-t { border-top:1px solid var(--hairline) }
.border-emerald-500\/15 { border-color:rgba(16, 185, 129, 0.15) }
.pt-2\.5 { padding-top:10px }
.inline-flex { display:inline-flex }
</style>
