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
  "ArrowDownRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Filter": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const ArrowDownRight = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ArrowDownRight" class={p.class} size={p.size} style={p.style} />;
const Filter = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Filter" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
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
interface FunnelStage {
  id: string;
  label: string;
  count: number;
  stepRate: number | null;
  dropped: number;
  medianLatency: string;
  barColor: string;
  dotColor: string;
  insight: string;
}
const STAGES: FunnelStage[] = [
  {
    id: 'triggered',
    label: 'Triggered',
    count: 1240,
    stepRate: null,
    dropped: 0,
    medianLatency: '0.1s',
    barColor: 'bg-zinc-800/85 dark:bg-zinc-200/85',
    dotColor: 'bg-zinc-700 dark:bg-zinc-300',
    insight: 'All incoming webhook, cron, and interactive runs admitted into the queue.',
  },
  {
    id: 'planned',
    label: 'Planned',
    count: 1190,
    stepRate: 96.0,
    dropped: 50,
    medianLatency: '1.4s',
    barColor: 'bg-sky-500/80 dark:bg-sky-400/80',
    dotColor: 'bg-sky-500',
    insight: '50 runs filtered pre-plan due to duplicate idempotency keys or missing scopes.',
  },
  {
    id: 'executed',
    label: 'Executed',
    count: 1105,
    stepRate: 92.9,
    dropped: 85,
    medianLatency: '18.6s',
    barColor: 'bg-indigo-500/80 dark:bg-indigo-400/80',
    dotColor: 'bg-indigo-500',
    insight: '85 runs stopped mid-execution after tool timeouts or human approval declines.',
  },
  {
    id: 'verified',
    label: 'Verified',
    count: 1064,
    stepRate: 96.3,
    dropped: 41,
    medianLatency: '2.3s',
    barColor: 'bg-emerald-500/85 dark:bg-emerald-400/85',
    dotColor: 'bg-emerald-500',
    insight: '41 outputs rejected by post-run schema assertions or safety policy checks.',
  },
];
const TOTAL_COUNT = STAGES[0].count;
const FINAL_COUNT = STAGES[STAGES.length - 1].count;
const OVERALL_PCT = Math.round((FINAL_COUNT / TOTAL_COUNT) * 1000) / 10;

export function FunnelConversionFlow(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const [hoveredId, setHoveredId] = createSignal<string | null>(null);
  const [pinnedId, setPinnedId] = createSignal<string | null>(null);
  const [replayNonce, setReplayNonce] = createSignal(0);
  const activeId = createMemo(() => (hoveredId() ?? pinnedId()));
  const activeStage = createMemo(() => (activeId() ? STAGES.find((s) => s.id === activeId()) ?? null : null));
  return (<div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Filter class="h-3.5 w-3.5 text-emerald-500" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Task Completion Funnel
          </span></div><div class="flex items-center gap-2"><span class="font-mono-num inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCount value={OVERALL_PCT} suffix="%" />end-to-end
          </span><Button size="xs" variant="ghost" onClick={() => setReplayNonce((n) => n + 1)} aria-label="Replay funnel animation"><RotateCcw class="h-3 w-3" />Replay
          </Button></div></div><div class="flex flex-col" onMouseLeave={() => setHoveredId(null)}>{STAGES.map((stage, idx) => {
          const ratio = stage.count / TOTAL_COUNT;
          const totalSharePct = Math.round(ratio * 1000) / 10;
          const isActive = activeId() === stage.id;
          const isDimmed = activeId() !== null && !isActive;
          const { delay, duration } = laggedStagger(idx, STAGES.length, {
            lagRatio: 0.16,
            itemDuration: 0.42,
            maxTotalDelay: 0.22,
          });

          return (
            <>{stage.stepRate !== null && (
                <div class="flex items-center justify-between px-2 py-1"><div class="flex items-center gap-2"><span class="ml-[5px] h-3.5 w-px bg-[var(--hairline-strong)]" /><span class={cn(
                        'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                        isActive
                          ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                          : 'bg-[var(--surface-subtle)] text-[var(--fg-muted)]'
                      )}><ArrowDownRight class="h-2.5 w-2.5 text-[var(--fg-subtle)]" />{stage.stepRate.toFixed(1)}%
                    </span><span class="font-mono-num text-[10.5px] text-[var(--fg-subtle)]">−{stage.dropped}dropped
                    </span></div><span class="font-mono-num text-[10px] text-[var(--fg-subtle)]">p50 {stage.medianLatency}</span></div>
              )}<button type="button" aria-pressed={pinnedId() === stage.id} onMouseEnter={() => setHoveredId(stage.id)} onFocus={() => setHoveredId(stage.id)} onBlur={() => setHoveredId(null)} onClick={() => setPinnedId((prev) => (prev === stage.id ? null : stage.id))} class={cn(
                  'group flex w-full cursor-pointer flex-col gap-1.5 rounded-[9px] px-2.5 py-2 text-left transition-[background-color,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'bg-[var(--surface-hover)]'
                    : 'hover:bg-[var(--surface-subtle)]',
                  isDimmed ? 'opacity-50' : 'opacity-100'
                )}><div class="flex items-center justify-between gap-2"><div class="flex items-center gap-2"><span class={cn('h-2 w-2 rounded-full', stage.dotColor)} /><span class="text-[12.5px] font-medium text-[var(--fg)]">{stage.label}</span>{pinnedId() === stage.id && (
                      <span class="rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[9.5px] font-medium text-[var(--fg-subtle)]">Pinned
                      </span>
                    )}</div><div class="flex items-baseline gap-2"><span class="font-mono-num text-[13px] font-medium text-[var(--fg)]"><AnimatedCount value={stage.count} /></span><span class="font-mono-num w-11 text-right text-[11px] text-[var(--fg-subtle)]">{totalSharePct.toFixed(1)}%
                    </span></div></div><div class="relative h-[8px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn('relative h-full w-full overflow-hidden rounded-full', stage.barColor)} style={__agStyle({ transformOrigin: 'left center' }, { scaleX: ratio })}>{replayNonce() > 0 && (
                      <span class="ui-bar-shine pointer-events-none absolute inset-0" />
                    )}</div></div></button></>
          );
        })}</div><div class="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5"><div class="flex items-center justify-between gap-2 text-[11.5px]"><span class="font-medium text-[var(--fg)]"><BlurSwapLabel text={activeStage() ? `${activeStage().label} stage insight` : 'Pipeline summary'} /></span><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{activeStage()
              ? activeStage().stepRate !== null
                ? `${activeStage().stepRate.toFixed(1)}% step retention · p50 ${activeStage().medianLatency}`
                : `Intake baseline · p50 ${activeStage().medianLatency}`
              : '1,064 / 1,240 verified · 176 dropped'}</span></div><><p class={cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeStage() ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )} style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } })}>{activeStage()
              ? activeStage().insight
              : 'Hover or click any stage to inspect drop-off root causes and median gate latency.'}</p></></div></div>);
}

export default FunnelConversionFlow;
