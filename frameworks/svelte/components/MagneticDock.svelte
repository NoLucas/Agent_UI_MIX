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
  "Cpu": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Terminal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Search": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Command": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Cpu = "Cpu";
const Terminal = "Terminal";
const Code2 = "Code2";
const Database = "Database";
const Search = "Search";
const Shield = "Shield";
const Command = "Command";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
let __subStore = $state<Record<string, any>>({});
const __subRefs: Record<string, { current: any }> = {};
function __useSubRef(k: string, init: any) { if (!__subRefs[k]) __subRefs[k] = { current: init }; return __subRefs[k]; }
function __useSubState<T>(k: string, init: T): [T, (n: any) => void] {
  const val = (k in __subStore ? __subStore[k] : init) as T;
  const set = (n: any) => { const cur = k in __subStore ? __subStore[k] : init; __subStore[k] = typeof n === 'function' ? n(cur) : n; };
  return [val, set];
}
function __agH(tag: any, props?: Record<string, any> | null, children: any[] = []) {
  return { __agV: true, tag, props: props || {}, children };
}
interface DockTool {
  id: string;
  label: string;
  shortcut: string;
  statusLine: string;
  metric: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeTint: string;
  dotColor: string;
}
interface DockItemProps {
  tool: DockTool;
  pointerX: number | null;
  isActive: boolean;
  onSelect: () => void;
}
const DOCK_TOOLS: DockTool[] = [
  {
    id: 'orchestrator',
    label: 'Orchestrator',
    shortcut: '1',
    statusLine: 'Coordinating 3 parallel agent branches',
    metric: '12ms dispatch',
    Icon: Cpu,
    activeTint: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'terminal',
    label: 'Terminal',
    shortcut: '2',
    statusLine: 'pnpm test --filter checkout (42/42 green)',
    metric: 'exit 0',
    Icon: Terminal,
    activeTint: 'bg-zinc-900/8 text-zinc-900 dark:bg-white/12 dark:text-zinc-100',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
  },
  {
    id: 'code',
    label: 'Codebase',
    shortcut: '3',
    statusLine: 'Indexed 148 TypeScript modules via AST graph',
    metric: '3 diffs open',
    Icon: Code2,
    activeTint: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400',
    dotColor: 'bg-violet-500',
  },
  {
    id: 'postgres',
    label: 'Postgres',
    shortcut: '4',
    statusLine: 'Read-only sandbox replica connected (us-east-1)',
    metric: '4.2ms p50',
    Icon: Database,
    activeTint: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/15 dark:text-cyan-400',
    dotColor: 'bg-cyan-500',
  },
  {
    id: 'search',
    label: 'Web Search',
    shortcut: '5',
    statusLine: 'Grounded 6 primary documentation citations',
    metric: '99.4% trust',
    Icon: Search,
    activeTint: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'guardrails',
    label: 'Guardrails',
    shortcut: '6',
    statusLine: 'Policy v2.4 active · destructive writes gated',
    metric: '0 violations',
    Icon: Shield,
    activeTint: 'bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
    dotColor: 'bg-amber-500',
  },
];
const MAGNIFY_DISTANCE = 112;
const BASE_SIZE = 38;
const PEAK_SIZE = 52;
const PEAK_LIFT = -5;
const DOT_SPRING = perceptualSpring(0.24, 0);
const READOUT_ENTER = { duration: 0.18, ease: EASE_OUT_FAST };
const READOUT_EXIT = {
  duration: Number((0.18 * EXIT_RATIO).toFixed(3)),
  ease: EASE_OUT_FAST,
};
let activeId = $state<string>('orchestrator');
const setActiveId = (__next: any) => { activeId = typeof __next === 'function' ? __next(activeId) : __next; };
let pointerX = $state<number | null>(null);
const setPointerX = (__next: any) => { pointerX = typeof __next === 'function' ? __next(pointerX) : __next; };
const activeTool = $derived(DOCK_TOOLS.find((t) => t.id === activeId) ?? DOCK_TOOLS[0]);
const ActiveIcon = $derived(activeTool.Icon);
function __subCtx_DockItem(__p: any, tool: any, pointerX: any, isActive: any, onSelect: any, slotRef: any, size: any, liftY: any) {
  let proximity = 0;
  if (pointerX !== null && slotRef.current) {
    const bounds = slotRef.current.getBoundingClientRect();
    const center = bounds.x + bounds.width / 2;
    const dist = Math.abs(pointerX - center);
    if (dist < MAGNIFY_DISTANCE) {
      // Smooth raised-cosine proximity curve
      proximity = 0.5 * (1 + Math.cos((dist / MAGNIFY_DISTANCE) * Math.PI));
    }
  }
  const targetSize = BASE_SIZE + (PEAK_SIZE - BASE_SIZE) * proximity;
  const targetLift = PEAK_LIFT * proximity;
  const iconScale = 1 + ((size - BASE_SIZE) / (PEAK_SIZE - BASE_SIZE)) * 0.22;
  const Icon = tool.Icon;
  return { proximity, targetSize, targetLift, iconScale, Icon };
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
{#snippet __sub_DockItem(__p: any)}{@const tool = __p?.["tool"]}{@const pointerX = __p?.["pointerX"]}{@const isActive = __p?.["isActive"]}{@const onSelect = __p?.["onSelect"]}{@const slotRef = __useSubRef("DockItem:slotRef:" + (__p?.spec?.key ?? __p?.metric?.id ?? __p?.id ?? '0'), null)}{@const size = (targetSize)}{@const liftY = (targetLift)}{@const __sc_DockItem = __subCtx_DockItem(__p, tool, pointerX, isActive, onSelect, slotRef, size, liftY)}{@const proximity = __sc_DockItem.proximity}{@const targetSize = __sc_DockItem.targetSize}{@const targetLift = __sc_DockItem.targetLift}{@const iconScale = __sc_DockItem.iconScale}{@const Icon = __sc_DockItem.Icon}<div bind:this={slotRef.current} class="relative flex flex-col items-center"><span title={typeof ({ "side": "top", "content": __agH("span", { "class": "inline-flex items-center gap-1.5" }, [__agH("span", {  }, [tool.label]), __agH("span", { "class": "font-mono-code text-[10px] opacity-65" }, ["⌘", tool.shortcut])]) }).content === "string" ? ({ "side": "top", "content": __agH("span", { "class": "inline-flex items-center gap-1.5" }, [__agH("span", {  }, [tool.label]), __agH("span", { "class": "font-mono-code text-[10px] opacity-65" }, ["⌘", tool.shortcut])]) }).content : undefined}><button type="button" onclick={onSelect} aria-label={tool.label} aria-pressed={isActive} class={cn(
            'relative flex shrink-0 cursor-pointer items-center justify-center rounded-[8px] transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.95] will-change-transform',
            isActive
              ? cn(tool.activeTint, 'shadow-[var(--shadow-hairline)]')
              : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
          )} style={__agStyle({
            width: `${size.toFixed(2)}px`,
            height: `${size.toFixed(2)}px`,
            transform: `translate3d(0, ${liftY.toFixed(2)}px, 0)`,
          }, null)}><span class="flex items-center justify-center" style={__agStyle({ transform: `scale(${iconScale.toFixed(3)})` }, null)}>{@render __dynamicIcon(Icon, { "cls": "h-[17px] w-[17px]" })}</span></button></span><div class="mt-1.5 flex h-1.5 items-center justify-center">{#if isActive}<span class={cn('h-1 w-1 rounded-full', tool.dotColor)}></span>{/if}</div></div>{/snippet}

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Command", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Magnetic Dock
            </span></div><div class="inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span class={cn('h-1.5 w-1.5 rounded-full', activeTool.dotColor)}></span>{@render __prim_BlurSwapLabel({ "text": activeTool.label, "cls": "font-medium text-[var(--fg)]" })}<span class="font-mono-num text-[var(--fg-subtle)]">{@render __renderVNode(activeTool.metric)}</span></div></div><div class="flex min-h-[208px] flex-col items-center justify-between rounded-[8px] bg-[var(--surface-subtle)] px-4 py-5 shadow-[var(--shadow-hairline)]"><div class="w-full max-w-[360px]"><div class="flex items-center justify-between gap-3 rounded-[8px] bg-[var(--surface)] px-3 py-2 shadow-[var(--shadow-hairline)]" style={__agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: READOUT_ENTER,
                })}><div class="flex min-w-0 items-center gap-2.5">{@render __dynamicIcon(ActiveIcon, { "cls": "h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" })}<div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{@render __renderVNode(activeTool.label)}</p><p class="truncate text-[11px] text-[var(--fg-subtle)]">{@render __renderVNode(activeTool.statusLine)}</p></div></div><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({ "cls": "shrink-0" }).cls)}>⌘{@render __renderVNode(activeTool.shortcut)}</kbd></div></div><div class="mt-6 flex flex-col items-center"><div onmousemove={(e) => setPointerX(e.clientX)} onmouseleave={() => setPointerX(null)} role="toolbar" aria-label="Agent tools dock" class="flex h-[62px] items-end gap-2 rounded-[14px] bg-[var(--surface-elevated)] px-2.5 pt-2 pb-1.5 shadow-[var(--shadow-floating)]">{#each (DOCK_TOOLS || []) as tool}{@render __sub_DockItem({ "tool": tool, "pointerX": pointerX, "isActive": tool.id === activeId, "onSelect": () => setActiveId(tool.id) })}{/each}</div><p class="mt-3 text-[11px] text-[var(--fg-subtle)]">Glide horizontally across icons to magnify · Click to switch active tool
            </p></div></div></div>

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

.bg-sky-500\/10 { background-color:rgba(14, 165, 233, 0.1) }
.text-sky-600 { color:#0284c7 }
.bg-sky-500 { background-color:#0ea5e9 }
.bg-zinc-900\/8 { background-color:rgba(24, 24, 27, 0.08) }
.text-zinc-900 { color:#18181b }
.bg-zinc-700 { background-color:#3f3f46 }
.bg-violet-500\/10 { background-color:rgba(139, 92, 246, 0.1) }
.text-violet-600 { color:#7c3aed }
.bg-violet-500 { background-color:#8b5cf6 }
.bg-cyan-500\/10 { background-color:rgba(6, 182, 212, 0.1) }
.text-cyan-700 { color:#0e7490 }
.bg-cyan-500 { background-color:#06b6d4 }
.bg-emerald-500\/10 { background-color:rgba(16, 185, 129, 0.1) }
.text-emerald-600 { color:#059669 }
.bg-emerald-500 { background-color:#10b981 }
.bg-amber-500\/12 { background-color:rgba(245, 158, 11, 0.12) }
.text-amber-600 { color:#d97706 }
.bg-amber-500 { background-color:#f59e0b }
.relative { position:relative }
.flex { display:flex }
.flex-col { flex-direction:column }
.items-center { align-items:center }
.inline-flex { display:inline-flex }
.gap-1\.5 { gap:6px }
.text-\[10px\] { font-size:10px }
.opacity-65 { opacity:0.65 }
</style>
