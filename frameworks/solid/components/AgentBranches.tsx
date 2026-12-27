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
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitMerge": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const GitBranch = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="GitBranch" class={p.class} size={p.size} style={p.style} />;
const GitMerge = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="GitMerge" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const Check = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Check" class={p.class} size={p.size} style={p.style} />;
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
interface BranchRun {
  id: string;
  label: string;
  strategy: string;
  model: string;
  summary: string;
  latencySec: number;
  cost: number;
  score: number;
  tags: string[];
  tradeoff: string;
}
const BRANCHES: BranchRun[] = [
  {
    id: 'br-a',
    label: 'Branch A',
    strategy: 'Conservative SQL migration',
    model: 'Opus 5.5',
    summary: 'Adds nullable columns first, backfills in 5k batches, then enforces NOT NULL.',
    latencySec: 4.8,
    cost: 0.31,
    score: 94,
    tags: ['postgres', 'auth-guard'],
    tradeoff: 'Zero table lock · 2 deploy phases',
  },
  {
    id: 'br-b',
    label: 'Branch B',
    strategy: 'Shadow table dual-write',
    model: 'GPT-6 Sui',
    summary: 'Creates accounts_v2 table with trigger sync and atomic table rename swap.',
    latencySec: 3.9,
    cost: 0.26,
    score: 88,
    tags: ['postgres', 'codegen'],
    tradeoff: 'Single cutover · higher write overhead',
  },
];
const CALM_SPRING = perceptualSpring(0.46, 0);
const DEMO_HOLD_MS = [2400, 2400, 2400, 3400] as const;

export function AgentBranches(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const wrapRef: { current: any } = { current: null };
  const [__apActive, __setApActive] = createSignal(true);
  const __yieldToUser = () => __setApActive(false);
  const __resumeAutoPlay = () => __setApActive(true);
  const __setPlaying = (__n: any) => __setApActive((p) => typeof __n === 'function' ? Boolean(__n(p)) : Boolean(__n));
  const active = __apActive;
  const yieldToUser = __yieldToUser;
  const [mergedId, setMergedId] = createSignal<string | null>(null);
  const [manualHoverId, setManualHoverId] = createSignal<string | null>(null);
  const [autoHoverId, setAutoHoverId] = createSignal<string | null>(null);
  const [demoBeat, setDemoBeat] = createSignal(0);
  const hoveredId = createMemo(() => (manualHoverId() ?? (active() ? autoHoverId() : null)));
  const visibleBranches = createMemo(() => (BRANCHES.filter((b) => !mergedId() || b.id === mergedId())));
  const handleMerge = (id: string) => {
    yieldToUser();
    setAutoHoverId(null);
    setMergedId(id);
  };
  const handleUnmerge = () => {
    yieldToUser();
    setAutoHoverId(null);
    setMergedId(null);
  };
  createEffect(() => {
    void ([active(), demoBeat()]); const __cleanup = (() => {
    if (!active()) {
      setAutoHoverId(null);
      return;
    }

    const delay = DEMO_HOLD_MS[demoBeat()] ?? 2400;
    const timer = window.setTimeout(() => {
      const next = (demoBeat() + 1) % 4;
      setDemoBeat(next);
      if (next === 0) {
        setMergedId(null);
        setAutoHoverId(null);
      } else if (next === 1) {
        setMergedId(null);
        setAutoHoverId('br-a');
      } else if (next === 2) {
        setMergedId(null);
        setAutoHoverId('br-b');
      } else {
        setAutoHoverId(null);
        setMergedId('br-a');
      }
    }, delay);

    return () => window.clearTimeout(timer);
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div ref={(__el: any) => { const __r: any = (wrapRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} data-self-autoplay="true" onPointerDown={yieldToUser} class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-4 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><GitBranch class="h-3.5 w-3.5 text-[var(--fg-subtle)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Branches
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">·</span><BlurSwapLabel text={mergedId() ? 'Merged into main' : '2 parallel forks'} class="text-[11.5px] text-[var(--fg-subtle)]" /></div><>{mergedId() && (
              <div style={__agStyle(null, { opacity: 1, scale: 1, transition: CALM_SPRING })}><Button size="xs" variant="ghost" onClick={handleUnmerge}><RotateCcw class="h-3 w-3" />Unmerge
                </Button></div>
            )}</></div><div class="surface-inset flex items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-[12px]"><div class="flex min-w-0 items-center gap-2"><span class="font-mono-code shrink-0 rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--fg-muted)]">main
            </span><span class="truncate font-medium text-[var(--fg)]">Split users table without downtime
            </span></div><span class="shrink-0 text-[11px] text-[var(--fg-subtle)]">Forked at step 2</span></div><div class="relative h-6 w-full" aria-hidden="true"><svg class="h-full w-full" viewBox="0 0 400 24" preserveAspectRatio="none"><path fill="none" stroke="var(--ui-agtc-link)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={__agStyle(null, {
                d: mergedId()
                  ? 'M 200 0 L 200 10 Q 200 14 200 14 L 200 14 Q 200 14 200 18 L 200 24'
                  : 'M 200 0 L 200 10 Q 200 14 190 14 L 110 14 Q 100 14 100 18 L 100 24',
              })} /><path d="M 200 0 L 200 10 Q 200 14 210 14 L 290 14 Q 300 14 300 18 L 300 24" fill="none" stroke="var(--ui-agtc-link)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={__agStyle(null, { opacity: mergedId() ? 0 : 1 })} /></svg></div><div class={cn('grid gap-2.5', mergedId() ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2')}><>{visibleBranches().map((branch, idx) => {
              const isWinner = mergedId() === branch.id;
              const isHighlighted = hoveredId() === branch.id && !mergedId();
              const isDimmed = hoveredId() !== null && hoveredId() !== branch.id && !mergedId();
              const timing = laggedStagger(idx, visibleBranches().length, { itemDuration: 0.42 });

              return (
                <div onMouseEnter={() => setManualHoverId(branch.id)} onMouseLeave={() => setManualHoverId(null)} class={cn(
                    'flex flex-col rounded-[8px] p-3.5 transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
                    isWinner
                      ? 'bg-emerald-500/[0.05] shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.34)]'
                      : isHighlighted
                        ? 'bg-[var(--surface)] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.32)]'
                        : 'surface-inset hover:bg-[var(--surface-hover)]'
                  )} style={__agStyle(null, { opacity: isDimmed ? 0.58 : 1, y: 0 })}><div class="flex items-start justify-between gap-2"><div><div class="text-[12.5px] font-medium text-[var(--fg)]">{branch.strategy}</div><div class="mt-0.5 text-[10.5px] text-[var(--fg-subtle)]">{branch.label}· {branch.model}</div></div>{isWinner ? (
                      <span class="inline-flex items-center gap-1 rounded-[5px] bg-emerald-500/12 px-1.5 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400"><DrawCheckCircle checked size={12} class="bg-emerald-500" />Merged
                      </span>
                    ) : (
                      <span class="font-mono-num rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[2px] text-[10.5px] font-medium text-[var(--fg-muted)]">{branch.score}/100
                      </span>
                    )}</div><p class="mt-2 text-[12px] leading-relaxed text-[var(--fg-muted)]">{branch.summary}</p><div class="mt-2 flex flex-wrap gap-1">{branch.tags.map((tag) => (
                      <span class="font-mono-code rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[10px] text-[var(--fg-subtle)]">{tag}</span>
                    ))}</div><div class="mt-3"><div class="h-[3px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn(
                          'h-full origin-left rounded-full',
                          isWinner ? 'bg-emerald-500' : 'bg-sky-500/80'
                        )} style={__agStyle(null, { scaleX: branch.score / 100 })} /></div><div class="mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]"><span>{branch.tradeoff}</span><span class="font-mono-num"><AnimatedCost value={branch.cost} />· {branch.latencySec}s
                      </span></div></div>{!isWinner ? (
                    <div class="mt-3 flex justify-end border-t border-[var(--hairline)] pt-2.5"><Button size="xs" variant="secondary" onClick={() => handleMerge(branch.id)}><GitMerge class="h-3 w-3" />Merge into main
                      </Button></div>
                  ) : (
                    <div class="mt-3 flex items-center gap-1.5 border-t border-emerald-500/15 pt-2 text-[11px] text-emerald-700 dark:text-emerald-400"><Check class="h-3 w-3 shrink-0" />Promoted to active execution path · alternate branch archived
                    </div>
                  )}</div>
              );
            })}</></div></div></>);
}

export default AgentBranches;
