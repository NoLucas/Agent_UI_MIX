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
  "Rocket": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldCheck": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Server": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Rocket = "Rocket";
const ArrowLeft = "ArrowLeft";
const ArrowRight = "ArrowRight";
const RotateCcw = "RotateCcw";
const ShieldCheck = "ShieldCheck";
const Server = "Server";
const Globe = "Globe";
const Cpu = "Cpu";
const Check = "Check";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
interface StepMeta {
  index: number;
  id: string;
  label: string;
  phaseTitle: string;
}
type EnvOption = 'Staging' | 'Canary 10%' | 'Production';
type RegionOption = 'us-east-1' | 'eu-west-1' | 'ap-northeast-1';
type ModelOption = 'Claude Sonnet 4.5' | 'GPT-4.1' | 'o3-mini';
interface DeployConfig {
  env: EnvOption;
  region: RegionOption;
  model: ModelOption;
  requireApproval: boolean;
  sandboxNetwork: boolean;
  autoRollback: boolean;
  spendCap: number;
}
const STEPS: StepMeta[] = [
  { index: 0, id: 'target', label: 'Target', phaseTitle: 'Configure runtime target' },
  { index: 1, id: 'guardrails', label: 'Guardrails', phaseTitle: 'Set execution guardrails' },
  { index: 2, id: 'review', label: 'Review', phaseTitle: 'Verify release manifest' },
  { index: 3, id: 'live', label: 'Live', phaseTitle: 'Deployment healthy' },
];
const INITIAL_CONFIG: DeployConfig = {
  env: 'Canary 10%',
  region: 'us-east-1',
  model: 'Claude Sonnet 4.5',
  requireApproval: true,
  sandboxNetwork: true,
  autoRollback: true,
  spendCap: 15,
};
const STEP_SPRING = perceptualSpring(0.46, 0);
const SLIDE_VARIANTS = {
  enter: (direction: number) => ({
    x: direction >= 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: STEP_SPRING,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? -22 : 22,
    opacity: 0,
    transition: { duration: 0.18, ease: EASE_OUT_FAST },
  }),
};
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const wrapRef: { current: any } = $state({ current: null });
let __apActive = $state(true);
const __yieldToUser = () => { __apActive = false; };
const __resumeAutoPlay = () => { __apActive = true; };
const __setPlaying = (__n: any) => { __apActive = typeof __n === 'function' ? Boolean(__n(__apActive)) : Boolean(__n); };
let active = $derived(__apActive);
const yieldToUser = __yieldToUser;
let step = $state(0);
const setStep = (__next: any) => { step = typeof __next === 'function' ? __next(step) : __next; };
let direction = $state(1);
const setDirection = (__next: any) => { direction = typeof __next === 'function' ? __next(direction) : __next; };
let config = $state<DeployConfig>(INITIAL_CONFIG);
const setConfig = (__next: any) => { config = typeof __next === 'function' ? __next(config) : __next; };
const goTo = (nextStep: number) => {
    if (nextStep === step || nextStep < 0 || nextStep >= STEPS.length) return;
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };
const handleReset = () => {
    setDirection(-1);
    setStep(0);
    setConfig(INITIAL_CONFIG);
  };
const enabledGuardrails = $derived([
    config.requireApproval && 'Human approval',
    config.sandboxNetwork && 'Network sandbox',
    config.autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[]);
const activeStep = $derived(STEPS[step]);
$effect(() => { void ([active, step]); return (() => {
    if (!active) return;

    const delay = step === STEPS.length - 1 ? 3600 : 2600;
    const timer = window.setTimeout(() => {
      if (step === STEPS.length - 1) {
        setDirection(-1);
        setStep(0);
      } else {
        setDirection(1);
        setStep((s) => s + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  })(); });
function __svlist_0() {
  return (STEPS || []).map((s: any, __idx: number) => {
            const isActive = step === s.index;
            const isCompleted = step > s.index;
            const isReachable = s.index <= step || (step === 2 && s.index === 3);

            return { __br: 0, s, isActive, isCompleted, isReachable, __idx };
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

<div bind:this={wrapRef.current} data-self-autoplay="true" onpointerdown={yieldToUser} class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-2">{@render __lucideIcon("Rocket", { "cls": "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Deploy Flow
            </span><span class="text-[var(--fg-subtle)]">·</span>{@render __prim_BlurSwapLabel({ "text": activeStep.phaseTitle, "cls": "text-[11.5px] text-[var(--fg-muted)]" })}</div><div class="flex items-center gap-2"><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Step {step + 1}/ {STEPS.length}</span>{#if step > 0}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handleReset })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handleReset }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handleReset })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}Reset
              </button>{/if}</div></div><div class="mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]">{#each __svlist_0() as __r_1}{@const s = __r_1.s}{@const isActive = __r_1.isActive}{@const isCompleted = __r_1.isCompleted}{@const isReachable = __r_1.isReachable}<button type="button" disabled={!isReachable && s.index > step + 1} onclick={() => {
                  if (s.index <= step) goTo(s.index);
                }} class={cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  s.index <= step ? 'cursor-pointer' : 'cursor-default',
                  isActive
                    ? 'text-[var(--fg)]'
                    : isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )}>{#if isActive}<span class="absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]"></span>{/if}{#if isCompleted}{@render __prim_DrawCheckCircle({ "checked": true, "size": 15 })}{:else}<span class={cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )}>{s.index + 1}</span>{/if}<span class="hidden truncate sm:inline">{s.label}</span></button>{/each}</div><div class="relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]">{#if step === 0}<div custom={direction} variants={SLIDE_VARIANTS} class="space-y-3.5" style={__agStyle(null, "center")}><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">{@render __lucideIcon("Server", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}Deployment Environment
                  </label><div class="grid grid-cols-3 gap-1.5">{#each ((['Staging', 'Canary 10%', 'Production'] as EnvOption[]) || []) as env}<button type="button" onclick={() => setConfig((c) => ({ ...c, env }))} class={cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config.env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )}>{env}</button>{/each}</div></div><div class="grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2"><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">{@render __lucideIcon("Globe", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}Region
                    </label><div class="flex flex-wrap gap-1.5">{#each ((['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[]) || []) as region}<button type="button" onclick={() => setConfig((c) => ({ ...c, region }))} class={cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config.region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}>{region}</button>{/each}</div></div><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]">{@render __lucideIcon("Cpu", { "cls": "h-3 w-3 text-[var(--fg-subtle)]" })}Agent Model
                    </label><div class="flex flex-wrap gap-1.5">{#each ((['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[]) || []) as model}<button type="button" onclick={() => setConfig((c) => ({ ...c, model }))} class={cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config.model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}>{model}</button>{/each}</div></div></div></div>{/if}{#if step === 1}<div custom={direction} variants={SLIDE_VARIANTS} class="divide-y divide-[var(--hairline)]" style={__agStyle(null, "center")}><div class="flex items-center justify-between gap-3 pb-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Require human approval for writes
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Pause before PR merges or schema changes
                    </p></div>{@render __prim_SpringSwitch({ "checked": config.requireApproval, "onCheckedChange": (v) => setConfig((c) => ({ ...c, requireApproval: v })), "aria-label": "Require human approval for writes" })}</div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Sandbox outbound egress
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Allowlisted API hosts &amp; read-only replicas
                    </p></div>{@render __prim_SpringSwitch({ "checked": config.sandboxNetwork, "onCheckedChange": (v) => setConfig((c) => ({ ...c, sandboxNetwork: v })), "aria-label": "Sandbox outbound egress" })}</div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Auto-rollback on error spike
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Revert deployment if failure rate exceeds 1%
                    </p></div>{@render __prim_SpringSwitch({ "checked": config.autoRollback, "onCheckedChange": (v) => setConfig((c) => ({ ...c, autoRollback: v })), "aria-label": "Auto-rollback on error spike" })}</div><div class="flex items-center justify-between pt-2.5"><div class="flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]"><span>Hourly spend cap</span>{@render __prim_AnimatedCost({ "value": config.spendCap, "cls": "font-medium text-[var(--fg)]" })}</div><div class="flex items-center gap-1">{#each ([5, 15, 50] || []) as cap}<button type="button" onclick={() => setConfig((c) => ({ ...c, spendCap: cap }))} class={cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config.spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )}>${cap}</button>{/each}</div></div></div>{/if}{#if step === 2}<div custom={direction} variants={SLIDE_VARIANTS} class="space-y-3" style={__agStyle(null, "center")}><div class="flex items-center justify-between border-b border-[var(--hairline)] pb-2"><span class="text-[12px] font-medium text-[var(--fg)]">Deployment Manifest
                  </span><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">rev · 4a9c2e
                  </span></div><dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]"><div><dt class="text-[var(--fg-subtle)]">Environment</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{config.env}</dd></div><div><dt class="text-[var(--fg-subtle)]">Region</dt><dd class="font-mono-code mt-0.5 font-medium text-[var(--fg)]">{config.region}</dd></div><div><dt class="text-[var(--fg-subtle)]">Model</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{config.model}</dd></div><div><dt class="text-[var(--fg-subtle)]">Budget Cap</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{@render __prim_AnimatedCost({ "value": config.spendCap })}/ hr
                    </dd></div></dl><div class="flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5">{@render __lucideIcon("ShieldCheck", { "cls": "h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" })}{#if enabledGuardrails.length > 0}{#each (enabledGuardrails || []) as g}<span class="rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{g}</span>{/each}{:else}<span class="text-[11px] text-amber-600 dark:text-amber-400">No guardrails enabled
                    </span>{/if}</div></div>{/if}{#if step === 3}<div custom={direction} variants={SLIDE_VARIANTS} class="flex min-h-[180px] flex-col items-center justify-center text-center" style={__agStyle(null, "center")}>{@render __prim_DrawCheckCircle({ "checked": true, "size": 30 })}<h4 class="mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent live in {config.env}</h4><p class="mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]">Serving <span class="text-[var(--fg-muted)]">{config.model}</span>in{' '}<span class="font-mono-code text-[var(--fg-muted)]">{config.region}</span>{' '}with {enabledGuardrails.length}active guardrails.
                </p><div class="mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]"><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Workers</span>{@render __prim_AnimatedCount({ "value": 4, "cls": "font-medium text-[var(--fg)]" })}</div><span class="h-5 w-px bg-[var(--hairline)]"></span><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Latency</span>{@render __prim_AnimatedCount({ "value": 38, "suffix": "ms", "cls": "font-medium text-[var(--fg)]" })}</div><span class="h-5 w-px bg-[var(--hairline)]"></span><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Spend Cap</span>{@render __prim_AnimatedCost({ "value": config.spendCap, "cls": "font-medium text-[var(--fg)]" })}</div></div></div>{/if}</div><div class="mt-3.5 flex items-center justify-between">{#if step < 3}<button type="button" disabled={({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) }).disabled} aria-label={({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) })["aria-label"]} title={({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) }).title} onclick={({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) }).onClick} onpointerdown={({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) }).onPointerDown} class={__btnCls({ "size": "sm", "variant": "ghost", "disabled": step === 0, "onClick": () => goTo(step - 1) })}>{@render __lucideIcon("ArrowLeft", { "cls": "h-3.5 w-3.5" })}Back
              </button><button type="button" disabled={({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) }).disabled} aria-label={({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) })["aria-label"]} title={({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) }).title} onclick={({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) }).onClick} onpointerdown={({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) }).onPointerDown} class={__btnCls({ "size": "sm", "variant": "primary", "onClick": () => goTo(step + 1) })}>{#if step === 2}{@render __lucideIcon("Check", { "cls": "h-3.5 w-3.5" })}Deploy Agent
                  {:else}Next
                    {@render __lucideIcon("ArrowRight", { "cls": "h-3.5 w-3.5" })}{/if}</button>{:else}<span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">dep_9f4a2c · healthy
              </span><button type="button" disabled={({ "size": "sm", "variant": "secondary", "onClick": handleReset }).disabled} aria-label={({ "size": "sm", "variant": "secondary", "onClick": handleReset })["aria-label"]} title={({ "size": "sm", "variant": "secondary", "onClick": handleReset }).title} onclick={({ "size": "sm", "variant": "secondary", "onClick": handleReset }).onClick} onpointerdown={({ "size": "sm", "variant": "secondary", "onClick": handleReset }).onPointerDown} class={__btnCls({ "size": "sm", "variant": "secondary", "onClick": handleReset })}>{@render __lucideIcon("RotateCcw", { "cls": "h-3 w-3" })}New Deployment
              </button>{/if}</div></div>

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

.space-y-3 > * + * { margin-top:12px }
.flex { display:flex }
.items-center { align-items:center }
.justify-between { justify-content:space-between }
.border-b { border-bottom:1px solid var(--hairline) }
.border-\[var\(--hairline\)\] { border-color:var(--hairline) }
.pb-2 { padding-bottom:8px }
.text-\[12px\] { font-size:12px }
.font-medium { font-weight:500 }
.text-\[var\(--fg\)\] { color:var(--fg) }
.text-\[11px\] { font-size:11px }
.text-\[var\(--fg-subtle\)\] { color:var(--fg-subtle) }
.grid { display:grid }
.grid-cols-2 { grid-template-columns:repeat(2, minmax(0, 1fr)) }
.gap-x-4 { column-gap:16px }
.gap-y-2\.5 { row-gap:10px }
.text-\[11\.5px\] { font-size:11.5px }
.mt-0\.5 { margin-top:2px }
.flex-wrap { flex-wrap:wrap }
.gap-1\.5 { gap:6px }
.border-t { border-top:1px solid var(--hairline) }
.pt-2\.5 { padding-top:10px }
.h-3\.5 { height:14px }
.w-3\.5 { width:14px }
.text-emerald-600 { color:#059669 }
.rounded-\[5px\] { border-radius:5px }
.bg-\[var\(--surface\)\] { background-color:var(--surface) }
.px-2 { padding-left:8px;padding-right:8px }
.py-0\.5 { padding-top:2px;padding-bottom:2px }
.text-\[var\(--fg-muted\)\] { color:var(--fg-muted) }
.shadow-\[var\(--shadow-hairline\)\] { box-shadow:var(--shadow-hairline) }
.text-amber-600 { color:#d97706 }
.min-h-\[180px\] { min-height:180px }
.flex-col { flex-direction:column }
.justify-center { justify-content:center }
.text-center { text-align:center }
.mt-2\.5 { margin-top:10px }
.text-\[13\.5px\] { font-size:13.5px }
.tracking-\[-0\.01em\] { letter-spacing:-0.01em }
.mt-1 { margin-top:4px }
.max-w-\[320px\] { max-width:320px }
.mt-4 { margin-top:16px }
.gap-4 { gap:16px }
.pt-3 { padding-top:12px }
.text-left { text-align:left }
.block { display:block }
.text-\[10\.5px\] { font-size:10.5px }
.h-5 { height:20px }
.w-px { width:1px }
.bg-\[var\(--hairline\)\] { background-color:var(--hairline) }
.mt-3\.5 { margin-top:14px }
.h-3 { height:12px }
.w-3 { width:12px }
</style>
