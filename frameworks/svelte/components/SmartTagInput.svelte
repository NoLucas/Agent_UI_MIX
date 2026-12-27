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
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Tag": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Plus = "Plus";
const RotateCcw = "RotateCcw";
const Tag = "Tag";
const X = "X";
function __btnCls(p: any) {
  const v = p?.variant ?? 'secondary';
  const sz = p?.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p?.cls ?? p?.class);
}
let __copiedKey = $state<string | null>(null);
function __copyText(txt: string, cb?: () => void) { navigator?.clipboard?.writeText?.(txt); cb?.(); __copiedKey = txt; setTimeout(() => { if (__copiedKey === txt) __copiedKey = null; }, 1500); }
interface CapabilityTag {
  id: string;
  label: string;
  dot: string;
}
const SUGGESTION_POOL: CapabilityTag[] = [
  { id: 'web.search', label: 'web.search', dot: 'bg-sky-500' },
  { id: 'code.exec', label: 'code.exec', dot: 'bg-violet-500' },
  { id: 'fs.read', label: 'fs.read', dot: 'bg-emerald-500' },
  { id: 'git.commit', label: 'git.commit', dot: 'bg-zinc-500' },
  { id: 'sql.readonly', label: 'sql.readonly', dot: 'bg-cyan-500' },
  { id: 'browser.dom', label: 'browser.dom', dot: 'bg-indigo-500' },
  { id: 'slack.notify', label: 'slack.notify', dot: 'bg-fuchsia-500' },
  { id: 'memory.write', label: 'memory.write', dot: 'bg-amber-500' },
  { id: 'http.fetch', label: 'http.fetch', dot: 'bg-sky-500' },
  { id: 'pdf.parse', label: 'pdf.parse', dot: 'bg-teal-500' },
];
const INITIAL_IDS = ['web.search', 'code.exec', 'fs.read'];
const MAX_TAGS = 8;
function sanitizeTagLabel(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24);
}
const uid = 'ag-' + Math.random().toString(36).slice(2, 8);
const inputRef: { current: any } = $state({ current: null });
let tags = $state<CapabilityTag[]>(() =>
    SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id)));
const setTags = (__next: any) => { tags = typeof __next === 'function' ? __next(tags) : __next; };
let query = $state('');
const setQuery = (__next: any) => { query = typeof __next === 'function' ? __next(query) : __next; };
let armedTagId = $state<string | null>(null);
const setArmedTagId = (__next: any) => { armedTagId = typeof __next === 'function' ? __next(armedTagId) : __next; };
const selectedIds = $derived.by(() => ((new Set(tags.map((t) => t.id)))));
const suggestions = $derived.by(() => ((() => {
    const q = query.trim().toLowerCase();
    return SUGGESTION_POOL.filter(
      (item) => !selectedIds.has(item.id) && (q === '' || item.label.includes(q))
    ).slice(0, 6);
  })()));
const atLimit = $derived(tags.length >= MAX_TAGS);
const addTag = (candidate: CapabilityTag | string) => {
    if (tags.length >= MAX_TAGS) return;

    const item: CapabilityTag | null =
      typeof candidate === 'string'
        ? (() => {
            const clean = sanitizeTagLabel(candidate);
            if (!clean) return null;
            const existing = SUGGESTION_POOL.find((s) => s.id === clean);
            return existing ?? { id: clean, label: clean, dot: 'bg-zinc-400' };
          })()
        : candidate;

    if (!item || selectedIds.has(item.id)) return;

    setTags((prev) => [...prev, item]);
    setQuery('');
    setArmedTagId(null);
    inputRef.current?.focus();
  };
const removeTag = (id: string) => {
    setTags((prev) => prev.filter((t) => t.id !== id));
    setArmedTagId(null);
  };
const handleReset = () => {
    setTags(SUGGESTION_POOL.filter((item) => INITIAL_IDS.includes(item.id)));
    setQuery('');
    setArmedTagId(null);
  };
const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (armedTagId !== null) setArmedTagId(null);

    if (val.endsWith(',')) {
      const piece = val.slice(0, -1);
      addTag(piece);
      return;
    }

    setQuery(val);
  };
const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && query === '') {
      if (tags.length === 0) return;
      const lastTag = tags[tags.length - 1];
      if (armedTagId === lastTag.id) {
        e.preventDefault();
        removeTag(lastTag.id);
      } else {
        e.preventDefault();
        setArmedTagId(lastTag.id);
      }
      return;
    }

    if (e.key === 'Escape') {
      if (armedTagId !== null) {
        setArmedTagId(null);
      } else if (query !== '') {
        setQuery('');
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (query.trim() === '') return;
      const exactOrFirst = suggestions[0];
      if (exactOrFirst && exactOrFirst.label.startsWith(query.trim().toLowerCase())) {
        addTag(exactOrFirst);
      } else {
        addTag(query);
      }
    }
  };
const isDefault = $derived(tags.length === INITIAL_IDS.length &&
    tags.every((t, idx) => t.id === INITIAL_IDS[idx]));
const armedTag = $derived(armedTagId ? tags.find((t) => t.id === armedTagId) : null);
function __svlist_0() {
  return (tags || []).map((tag: any, __idx: number) => {
              const isArmed = armedTagId === tag.id;
              return { __br: 0, tag, isArmed, __idx };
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

<div class={cn('surface-frame flex flex-col p-5', className)}><div class="mb-3 flex items-center justify-between gap-2"><div class="flex items-center gap-2">{@render __lucideIcon("Tag", { "cls": "h-3.5 w-3.5 text-[var(--fg-muted)]" })}<span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Capability Scopes
            </span></div><div class="flex items-center gap-2"><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{@render __prim_AnimatedCount({ "value": tags.length })}/ {MAX_TAGS}</span>{#if !isDefault}<button type="button" disabled={({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" }).disabled} aria-label={({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" })["aria-label"]} title={({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" }).title} onclick={({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" }).onClick} onpointerdown={({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" }).onPointerDown} class={__btnCls({ "size": "xs", "variant": "ghost", "onClick": handleReset, "aria-label": "Reset tags" })}>{@render __lucideIcon("RotateCcw", { "cls": "h-2.5 w-2.5" })}Reset
              </button>{/if}</div></div><div onclick={() => inputRef.current?.focus()} class={cn(
            'surface-inset flex min-h-[76px] cursor-text flex-wrap content-start items-center gap-1.5 p-2.5 ring-[0.5px] ring-[var(--hairline)] transition-shadow duration-150',
            'focus-within:ring-[var(--hairline-strong)] focus-within:shadow-[0_0_0_3px_rgba(14,165,233,0.12)]'
          )}>{#each __svlist_0() as __r_1}{@const tag = __r_1.tag}{@const isArmed = __r_1.isArmed}<span class={cn(
                    'font-mono-code inline-flex h-[25px] items-center gap-1.5 rounded-[6px] pr-1 pl-2 text-[11.5px] font-medium transition-colors duration-150 select-none',
                    isArmed
                      ? 'bg-rose-500/[0.1] text-rose-700 ring-[0.75px] ring-rose-500/40 dark:bg-rose-500/18 dark:text-rose-300'
                      : 'bg-[var(--surface)] text-[var(--fg)] ring-[0.5px] ring-[var(--hairline-strong)]'
                  )} style={__agStyle(null, { opacity: 1, scale: 1 })}><span class={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-150',
                      isArmed ? 'bg-rose-500' : tag.dot
                    )}></span><span>{tag.label}</span><button type="button" onclick={(e) => {
                      e.stopPropagation();
                      removeTag(tag.id);
                    }} aria-label={`Remove ${tag.label}`} class={cn(
                      'inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded-[4px] transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                      isArmed
                        ? 'text-rose-600 hover:bg-rose-500/15 dark:text-rose-300'
                        : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                    )}>{@render __lucideIcon("X", { "cls": "h-2.5 w-2.5" })}</button></span>{/each}<input bind:this={inputRef.current} type="text" value={query} disabled={atLimit} oninput={handleInputChange} onkeydown={handleKeyDown} onblur={() => setArmedTagId(null)} placeholder={atLimit
                ? 'Scope limit reached'
                : tags.length === 0
                  ? 'Add capability scope…'
                  : 'Type or pick…'} aria-label="Add capability tag" class="font-mono-code h-[25px] min-w-[96px] flex-1 bg-transparent px-1 text-[11.5px] text-[var(--fg)] placeholder:text-[var(--fg-subtle)] outline-none disabled:cursor-not-allowed disabled:opacity-50" /></div><div class="mt-3"><div class="mb-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]">{@render __prim_BlurSwapLabel({ "text": query.trim() ? 'Matching scopes' : 'Suggested capabilities' })}{#if query.trim() !== '' && suggestions.length === 0 && !atLimit}<span class="font-mono-code text-[var(--fg-muted)]">Press Enter to create &quot;{sanitizeTagLabel(query)}&quot;
              </span>{/if}</div><div class="flex min-h-[26px] flex-wrap items-center gap-1.5">{#each (suggestions || []) as item}<button type="button" disabled={atLimit} onclick={() => addTag(item)} class="font-mono-code inline-flex h-[24px] cursor-pointer items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2 text-[11px] text-[var(--fg-muted)] transition-[background-color,color,transform] duration-150 outline-none hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-sky-500/35" style={__agStyle(null, { opacity: 1, scale: 1 })}>{@render __lucideIcon("Plus", { "cls": "h-2.5 w-2.5 text-[var(--fg-subtle)]" })}<span>{item.label}</span></button>{/each}{#if suggestions.length === 0 && query.trim() === ''}<span class="text-[11px] text-[var(--fg-subtle)]">All preset capabilities assigned
              </span>{/if}</div></div><div class="mt-3 flex min-h-[18px] items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[11px] text-[var(--fg-subtle)]">{#if armedTag}<span class="font-medium text-rose-600 dark:text-rose-400" style={__agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.14, ease: EASE_OUT_FAST },
                })}>Press <kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({ "cls": "mx-0.5" }).cls)}>⌫</kbd>again to remove{' '}<span class="font-mono-code">{armedTag.label}</span></span>{:else}<span class="flex items-center gap-1.5" style={__agStyle(null, { opacity: 1, transition: { duration: 0.14 } })}><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>Enter</kbd><span>add</span><span class="opacity-45">·</span><kbd class={cn("font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]", ({  }).cls)}>⌫</kbd><span>highlight then delete</span></span>{/if}</div></div>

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

.bg-sky-500 { background-color:#0ea5e9 }
.bg-violet-500 { background-color:#8b5cf6 }
.bg-emerald-500 { background-color:#10b981 }
.bg-zinc-500 { background-color:#71717a }
.bg-cyan-500 { background-color:#06b6d4 }
.bg-indigo-500 { background-color:#6366f1 }
.bg-fuchsia-500 { background-color:#d946ef }
.bg-amber-500 { background-color:#f59e0b }
.bg-teal-500 { background-color:#14b8a6 }
</style>
