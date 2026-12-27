import { createEffect, createMemo, createSignal, createUniqueId, onCleanup, type JSX } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import '../foundation/tokens.css';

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
  "BookOpen": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ExternalLink": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Globe": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const BookOpen = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="BookOpen" class={p.class} size={p.size} style={p.style} />;
const ExternalLink = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ExternalLink" class={p.class} size={p.size} style={p.style} />;
const Globe = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Globe" class={p.class} size={p.size} style={p.style} />;
function Button(p: any) {
  const v = p.variant ?? 'secondary';
  const sz = p.size ?? 'sm';
  const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
  const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
  return <button type={p.type ?? 'button'} disabled={p.disabled} aria-label={p['aria-label']} title={p.title} onClick={p.onClick} onPointerDown={p.onPointerDown} class={cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, p.class)}>{p.children}</button>;
}
function AnimatedCount(p: { value: number; suffix?: string; prefix?: string; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>{p.prefix ?? ''}{typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}{p.suffix ?? ''}</span>;
}
function AnimatedCost(p: { value: number; decimals?: number; class?: string }) {
  return <span class={cn('font-mono-num', p.class)}>${Number(p.value ?? 0).toFixed(p.decimals ?? 2)}</span>;
}
function BlurSwapLabel(p: { text: string; shimmer?: boolean; class?: string }) {
  return <span class={cn('inline-block transition-opacity duration-150', p.class)}>{p.text}</span>;
}
function FoldPanel(p: { open: boolean; calm?: boolean; class?: string; innerClassName?: string; children?: any }) {
  return <div class={cn('ag-fold-grid', p.class)} data-open={p.open ? 'true' : 'false'}><div class={cn('ag-fold-inner', p.innerClassName)}>{p.children}</div></div>;
}
function CopyMorphButton(p: { text: string; label?: string; copiedLabel?: string; size?: string; class?: string; onCopied?: () => void }) {
  const [copied, setCopied] = createSignal(false);
  return (
    <button type="button" class={cn('inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium cursor-pointer text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]', p.class)}
      onClick={(e) => { e.stopPropagation(); navigator?.clipboard?.writeText?.(p.text); p.onCopied?.(); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
      {copied() ? (p.copiedLabel ?? 'Copied') : (p.label ?? 'Copy')}
    </button>
  );
}
function SpringSwitch(p: { checked: boolean; onCheckedChange?: (v: boolean) => void; 'aria-label'?: string; class?: string }) {
  return (
    <button type="button" role="switch" aria-checked={p.checked} aria-label={p['aria-label']} onClick={() => p.onCheckedChange?.(!p.checked)}
      class={cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', p.checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start', p.class)}>
      <span class="block h-4 w-4 rounded-full bg-white shadow" />
    </button>
  );
}
function RaySpinner(p: { size?: number; class?: string }) {
  const s = p.size ?? 14;
  return <svg width={s} height={s} viewBox="0 0 16 16" fill="none" class={cn('ui-ray-spinner shrink-0', p.class)}>{[0,1,2,3,4,5,6,7].map((i) => <line x1="8" y1="2.2" x2="8" y2="5.1" transform={`rotate(${i * 45} 8 8)`} style={`animation-delay:${(i - 8) * 100}ms`} />)}</svg>;
}
function SpinnerRing(p: { class?: string }) { return <RaySpinner size={14} class={p.class} />; }
function AnimatedCheck(p: { class?: string }) {
  return <svg viewBox="0 0 14 14" fill="none" class={p.class ?? 'h-2.5 w-2.5'} aria-hidden="true"><path d="M2.8 7.3L5.6 10.2L11.4 3.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>;
}
function DrawCheckCircle(p: { checked?: boolean; size?: number; class?: string }) {
  const s = p.size ?? 16;
  return <span style={`width:${s}px;height:${s}px`} class={cn('inline-flex items-center justify-center rounded-full text-[10px]', p.checked !== false ? 'bg-emerald-500 text-white' : 'border border-[var(--hairline-strong)]', p.class)}>{p.checked !== false ? '✓' : ''}</span>;
}
function ShimmerText(p: { children?: any; text?: string; active?: boolean; class?: string }) { return <span class={cn(p.active !== false && 'animate-pulse', p.class)}>{p.text ?? p.children}</span>; }
function Kbd(p: { children?: any; class?: string }) { return <kbd class={cn('font-mono-code inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-[4px] bg-[var(--surface-subtle)] px-1.5 text-[10px] text-[var(--fg-subtle)]', p.class)}>{p.children}</kbd>; }
function Tooltip(p: { content?: any; side?: string; children?: any }) { return <span title={typeof p.content === 'string' ? p.content : undefined}>{p.children}</span>; }
function Popover(p: { open?: boolean; onOpenChange?: (v: boolean) => void; children?: any }) { return <div class="relative inline-block">{p.children}</div>; }
function PopoverTrigger(p: { asChild?: boolean; children?: any }) { return <>{p.children}</>; }
function PopoverContent(p: { align?: string; onClick?: any; children?: any; class?: string }) { return <div onClick={p.onClick} class={cn('rounded-[11px] bg-[var(--surface)] p-3 shadow-[var(--shadow-floating)]', p.class)}>{p.children}</div>; }
function FixedSkeleton(p: { class?: string; style?: any }) { return <div style={p.style} class={cn('animate-pulse rounded bg-[var(--surface-muted)]', p.class)} />; }
function ToolBadgeCluster(p: { tools?: string[]; size?: string; withTooltips?: boolean; class?: string }) { return <span class={cn('inline-flex items-center gap-1', p.class)}>{(p.tools || []).map((t) => <span class="rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]">{t}</span>)}</span>; }
function AgentStatusPill(p: { status?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10.5px] font-medium', p.class)}>{p.label ?? p.status}</span>; }
function StatusPill(p: { status?: string; interactive?: boolean; onClick?: any; class?: string }) {
  const s = p.status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const lbl = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return p.interactive ? <button type="button" onClick={p.onClick} class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium cursor-pointer', cls, p.class)}>{lbl}</button> : <span class={cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium', cls, p.class)}>{lbl}</span>;
}
function ToolChip(p: { tool?: string; label?: string; class?: string }) { return <span class={cn('inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10.5px]', p.class)}>{p.label ?? p.tool}</span>; }
interface CitationSource {
  id: 1 | 2 | 3;
  title: string;
  domain: string;
  section: string;
  excerptPrefix: string;
  excerptHighlight: string;
  excerptSuffix: string;
  relevance: number;
}
const SOURCES: CitationSource[] = [
  {
    id: 1,
    title: 'Stripe Billing — Proration & Mid-Cycle Plan Changes',
    domain: 'docs.stripe.com',
    section: '§ Subscriptions / Prorations',
    excerptPrefix: 'When a subscription moves to a lower seat count mid-period, ',
    excerptHighlight: 'unused time is credited as a prorated invoice line item',
    excerptSuffix: ' calculated to the exact second of the plan update.',
    relevance: 98,
  },
  {
    id: 2,
    title: 'Acme Enterprise MSA — Amendment 4.2 (Seat True-Downs)',
    domain: 'vault.acme.internal',
    section: '§4.2 Billing Adjustments',
    excerptPrefix: 'Annual Enterprise accounts may reduce committed seats once per term; ',
    excerptHighlight: 'credits above $500 require finance sign-off before issuance',
    excerptSuffix: ' to preserve revenue recognition schedules.',
    relevance: 95,
  },
  {
    id: 3,
    title: 'Checkout Idempotency & Webhook Reconciliation Guide',
    domain: 'engineering.acme.dev',
    section: 'Runbook #19',
    excerptPrefix: 'Attach a deterministic key derived from org and invoice ID so ',
    excerptHighlight: 'automatic retries never emit duplicate credit notes',
    excerptSuffix: ' during transient gateway timeouts.',
    relevance: 92,
  },
];

export function AgentCitationCard(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const [pinnedId, setPinnedId] = createSignal<1 | 2 | 3>(1);
  const [hoveredId, setHoveredId] = createSignal<1 | 2 | 3 | null>(null);
  const citationCopyText = createMemo(() => ((`[${activeSource().id}] ${activeSource().title} (${activeSource().domain}, ${activeSource().section}): "${activeSource().excerptPrefix}${activeSource().excerptHighlight}${activeSource().excerptSuffix}"`)));
  const activeId = createMemo(() => (hoveredId() ?? pinnedId()));
  const activeSource = createMemo(() => (SOURCES.find((s) => s.id === activeId()) ?? SOURCES[0]));
  const renderPill = (id: 1 | 2 | 3) => {
    const active = activeId() === id;
    const pinned = pinnedId() === id;
    return (
      <button type="button" onMouseEnter={() => setHoveredId(id)} onMouseLeave={() => setHoveredId(null)} onFocus={() => setHoveredId(id)} onBlur={() => setHoveredId(null)} onClick={() => setPinnedId(id)} aria-label={`Inspect citation ${id}`} aria-pressed={pinned} class={cn(
          'font-mono-num mx-0.5 inline-flex h-[18px] cursor-pointer items-center justify-center rounded-[5px] px-1.5 align-[1px] text-[10.5px] font-medium transition-[background-color,color,box-shadow,transform] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 active:scale-[0.96]',
          active
            ? 'bg-sky-500 text-white shadow-[0_1px_2px_rgba(14,165,233,0.28)]'
            : 'bg-sky-500/10 text-sky-700 hover:bg-sky-500/18 dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25'
        )}>[{id}]
      </button>
    );
  };
  const claimClass = (id: 1 | 2 | 3) =>
    cn(
      'rounded-[4px] px-0.5 transition-colors duration-150',
      activeId() === id
        ? 'bg-sky-500/[0.11] text-[var(--fg)] dark:bg-sky-400/[0.15]'
        : 'text-[var(--fg)]'
    );
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><BookOpen class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Grounded Answer
            </span></div><div class="flex items-center gap-1">{SOURCES.map((src) => {
              const active = activeId() === src.id;
              return (
                <button type="button" onMouseEnter={() => setHoveredId(src.id)} onMouseLeave={() => setHoveredId(null)} onClick={() => setPinnedId(src.id)} class={cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-1.5 py-0.5 text-[10.5px] font-medium transition-colors duration-150',
                    active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 rounded-[6px] bg-[var(--surface-muted)]" />
                  )}<span class="relative z-10">[{src.id}]</span></button>
              );
            })}</div></div><p class="text-[12.5px] leading-[1.68] text-[var(--fg-muted)]"><span class={claimClass(1)}>Downgrading seats mid-cycle generates an exact-second prorated credit line item on the
            customer&apos;s upcoming statement
          </span>{renderPill(1)}{' '}<span class={claimClass(2)}>Because this adjustment totals $1,180.00—above the $500 autonomous threshold—it requires
            human sign-off under Amendment 4.2 before posting
          </span>{renderPill(2)}{' '}<span class={claimClass(3)}>Once approved, passing a deterministic org-and-invoice idempotency key ensures retries
            cannot issue duplicate credit notes
          </span>{renderPill(3)}</p><div class="relative mt-3.5 min-h-[126px] rounded-[10px] bg-[var(--surface-subtle)] p-3.5 shadow-[var(--shadow-hairline)]"><div class="absolute top-3 right-3 flex items-center gap-1.5"><span class="font-mono-num inline-flex items-center rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"><AnimatedCount value={activeSource().relevance} suffix="% match" /></span><CopyMorphButton text={citationCopyText()} label="Cite" copiedLabel="Copied" size="xs" /></div><><div class="flex flex-col justify-between" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })}><div class="min-w-0 pr-36"><div class="flex items-center gap-1.5"><span class="font-mono-num inline-flex h-[17px] shrink-0 items-center rounded-[5px] bg-sky-500/12 px-1.5 text-[10px] font-medium text-sky-700 dark:bg-sky-400/15 dark:text-sky-300">[{activeSource().id}]
                  </span><span class="truncate text-[12px] font-medium text-[var(--fg)]">{activeSource().title}</span></div><div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--fg-subtle)]"><Globe class="h-2.5 w-2.5 shrink-0" /><span class="font-mono-code truncate">{activeSource().domain}</span><span>·</span><span class="truncate">{activeSource().section}</span><ExternalLink class="h-2.5 w-2.5 shrink-0 opacity-60" /></div></div><blockquote class="mt-2.5 border-l-2 border-sky-500/35 pl-2.5 text-[11.5px] leading-[1.55] text-[var(--fg-muted)]">“{activeSource().excerptPrefix}<mark class="rounded-[3px] bg-sky-500/12 px-0.5 text-[var(--fg)] dark:bg-sky-400/18">{activeSource().excerptHighlight}</mark>{activeSource().excerptSuffix}”
              </blockquote></div></></div></div></>);
}

export default AgentCitationCard;
