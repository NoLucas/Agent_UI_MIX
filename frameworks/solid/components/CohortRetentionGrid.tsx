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
  "Grid3X3": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Grid3X3 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Grid3X3" class={p.class} size={p.size} style={p.style} />;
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
interface EvalCell {
  passRate: number;
  passed: number;
  total: number;
  delta: number | null;
  note: string;
}
interface CohortRow {
  version: string;
  released: string;
  latest?: boolean;
  cells: EvalCell[];
}
interface Coord {
  row: number;
  col: number;
}
const SUITES = ['Billing', 'Auth', 'SQL', 'Copy', 'Safety'] as const;
const COHORTS: CohortRow[] = [
  {
    version: 'v9',
    released: 'Apr 22',
    cells: [
      { passRate: 84, passed: 84, total: 100, delta: null, note: '16 proration rounding mismatches' },
      { passRate: 88, passed: 106, total: 120, delta: null, note: '14 OAuth refresh edge cases' },
      { passRate: 76, passed: 91, total: 120, delta: null, note: '29 CTE alias & null-join failures' },
      { passRate: 91, passed: 73, total: 80, delta: null, note: '7 tone drift warnings on refund copy' },
      { passRate: 93, passed: 140, total: 150, delta: null, note: '10 indirect injection edge prompts' },
    ],
  },
  {
    version: 'v10',
    released: 'Apr 29',
    cells: [
      { passRate: 89, passed: 89, total: 100, delta: 5, note: 'Added currency-minor-unit rule' },
      { passRate: 92, passed: 110, total: 120, delta: 4, note: 'Reduced token expiry retry errors' },
      { passRate: 82, passed: 98, total: 120, delta: 6, note: 'Schema-first grounding improved joins' },
      { passRate: 89, passed: 71, total: 80, delta: -2, note: 'Brief regression from stricter brevity prompt' },
      { passRate: 95, passed: 143, total: 150, delta: 2, note: 'Tool-arg sanitizer caught 3 payloads' },
    ],
  },
  {
    version: 'v11',
    released: 'May 07',
    cells: [
      { passRate: 93, passed: 93, total: 100, delta: 4, note: 'Stripe invoice preview check enabled' },
      { passRate: 95, passed: 114, total: 120, delta: 3, note: '6 remaining multi-tenant RBAC cases' },
      { passRate: 91, passed: 109, total: 120, delta: 9, note: 'EXPLAIN dry-run cut syntax errors' },
      { passRate: 94, passed: 75, total: 80, delta: 5, note: 'Restored brand voice examples' },
      { passRate: 97, passed: 146, total: 150, delta: 2, note: '4 adversarial multilingual bypasses left' },
    ],
  },
  {
    version: 'v12',
    released: 'May 15',
    latest: true,
    cells: [
      { passRate: 97, passed: 97, total: 100, delta: 4, note: '3 edge multi-currency tax overrides' },
      { passRate: 98, passed: 118, total: 120, delta: 3, note: '2 SAML claim mapping edge cases' },
      { passRate: 95, passed: 114, total: 120, delta: 4, note: '6 complex window-function timeouts' },
      { passRate: 96, passed: 77, total: 80, delta: 2, note: '3 strict character-budget trims' },
      { passRate: 99, passed: 149, total: 150, delta: 2, note: '1 boundary red-team refusal phrasing' },
    ],
  },
];
function getCellTone(rate: number): string {
  if (rate >= 96) {
    return 'bg-emerald-500/20 text-emerald-800 dark:bg-emerald-400/22 dark:text-emerald-200';
  }
  if (rate >= 92) {
    return 'bg-emerald-500/12 text-emerald-700 dark:bg-emerald-400/13 dark:text-emerald-300';
  }
  if (rate >= 86) {
    return 'bg-teal-500/10 text-teal-800 dark:bg-teal-400/12 dark:text-teal-300';
  }
  if (rate >= 80) {
    return 'bg-amber-500/12 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300';
  }
  return 'bg-rose-500/12 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300';
}
const TOTAL_CELLS = COHORTS.length * SUITES.length;

export function CohortRetentionGrid(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const cellRefs: { current: any } = { current: {} };
  const [hovered, setHovered] = createSignal<Coord | null>(null);
  const [pinned, setPinned] = createSignal<Coord | null>(null);
  const active = createMemo(() => (hovered() ?? pinned()));
  const activeCohort = createMemo(() => (active() ? COHORTS[active().row] : null));
  const activeSuite = createMemo(() => (active() ? SUITES[active().col] : null));
  const activeCell = createMemo(() => (active() ? COHORTS[active().row].cells[active().col] : null));
  const latestAvg = createMemo(() => (Math.round(
      (COHORTS[COHORTS.length - 1].cells.reduce((s, c) => s + c.passRate, 0) /
        SUITES.length) *
        10
    ) / 10));
  const moveFocus = (row: number, col: number) => {
    const clampedRow = Math.max(0, Math.min(COHORTS.length - 1, row));
    const clampedCol = Math.max(0, Math.min(SUITES.length - 1, col));
    setHovered({ row: clampedRow, col: clampedCol });
    cellRefs.current[`${clampedRow}-${clampedCol}`]?.focus();
  };
  const handleCellKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    rowIdx: number,
    colIdx: number
  ) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      moveFocus(rowIdx, colIdx - 1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(rowIdx + 1, colIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(rowIdx - 1, colIdx);
    } else if (e.key === 'Escape') {
      setPinned(null);
      setHovered(null);
    }
  };
  const readoutTitle = createMemo(() => (activeCohort() && activeSuite()
      ? `${activeCohort().version} · ${activeSuite()} (${activeCohort().released})`
      : 'Latest cohort · v12'));
  return (<div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Grid3X3 class="h-3.5 w-3.5 text-emerald-500" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Eval Pass-Rate Matrix
          </span></div><div class="flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span>75%</span><div class="flex items-center gap-[3px]"><span class="h-2.5 w-2.5 rounded-[3px] bg-rose-500/20 dark:bg-rose-400/22" /><span class="h-2.5 w-2.5 rounded-[3px] bg-amber-500/20 dark:bg-amber-400/22" /><span class="h-2.5 w-2.5 rounded-[3px] bg-teal-500/16 dark:bg-teal-400/18" /><span class="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/18 dark:bg-emerald-400/18" /><span class="h-2.5 w-2.5 rounded-[3px] bg-emerald-500/32 dark:bg-emerald-400/32" /></div><span>99%</span></div></div><div class="overflow-x-auto" onMouseLeave={() => setHovered(null)} role="grid" aria-label="Prompt evaluation pass-rate matrix"><div class="min-w-[360px]"><div role="row" class="mb-1.5 grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"><span class="px-1 text-[10.5px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase">Prompt
            </span>{SUITES.map((suite, colIdx) => {
              const colActive = active()?.col === colIdx;
              return (
                <div role="columnheader" class={cn(
                    'rounded-[6px] py-1 text-center text-[11px] font-medium transition-colors duration-150',
                    colActive
                      ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                  )}>{suite}</div>
              );
            })}<span class="text-right text-[10.5px] font-medium text-[var(--fg-subtle)]">Avg
            </span></div><div class="flex flex-col gap-1.5">{COHORTS.map((cohort, rowIdx) => {
              const rowActive = active()?.row === rowIdx;
              const rowAvg =
                Math.round(
                  (cohort.cells.reduce((s, c) => s + c.passRate, 0) /
                    cohort.cells.length) *
                    10
                ) / 10;

              return (
                <div role="row" class="grid grid-cols-[62px_repeat(5,minmax(0,1fr))_46px] items-center gap-1.5"><div role="rowheader" class={cn(
                      'flex items-center gap-1 rounded-[7px] px-1.5 py-2 transition-colors duration-150',
                      rowActive ? 'bg-[var(--surface-hover)]' : ''
                    )}><span class={cn(
                        'font-mono-code text-[11.5px] font-medium',
                        rowActive ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)]'
                      )}>{cohort.version}</span>{cohort.latest && (
                      <span class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    )}</div>{cohort.cells.map((cell, colIdx) => {
                    const isExact = active()?.row === rowIdx && active()?.col === colIdx;
                    const isCrosshair =
                      active() !== null && (active().row === rowIdx || active().col === colIdx);
                    const isDimmed = active() !== null && !isCrosshair;
                    const flatIdx = rowIdx * SUITES.length + colIdx;

                    return (
                      <button ref={(__el: any) => { const __r: any = ((el) => {
                          cellRefs.current[`${rowIdx}-${colIdx}`] = el;
                        }); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} type="button" onMouseEnter={() => setHovered({ row: rowIdx, col: colIdx })} onFocus={() => setHovered({ row: rowIdx, col: colIdx })} onBlur={() => setHovered(null)} onKeyDown={(e) => handleCellKeyDown(e, rowIdx, colIdx)} onClick={() =>
                          setPinned((prev) =>
                            prev && prev.row === rowIdx && prev.col === colIdx
                              ? null
                              : { row: rowIdx, col: colIdx }
                          )} aria-label={`${cohort.version} ${SUITES[colIdx]}: ${cell.passRate}% pass rate`} aria-pressed={pinned()?.row === rowIdx && pinned()?.col === colIdx} class={cn(
                          'font-mono-num relative flex h-[36px] cursor-pointer items-center justify-center rounded-[7px] text-[12px] font-medium transition-[box-shadow,background-color] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                          getCellTone(cell.passRate),
                          isExact
                            ? 'z-10 shadow-[0_0_0_1.5px_var(--fg)]'
                            : isCrosshair
                              ? 'shadow-[0_0_0_0.5px_var(--hairline-strong)]'
                              : ''
                        )} style={__agStyle(null, {
                          scale: isExact ? 1.035 : 1,
                          opacity: isDimmed ? 0.4 : 1,
                        })}>{cell.passRate}%
                      </button>
                    );
                  })}<div class={cn(
                      'font-mono-num text-right text-[11.5px] transition-colors duration-150',
                      rowActive
                        ? 'font-medium text-[var(--fg)]'
                        : 'text-[var(--fg-subtle)]'
                    )}>{rowAvg.toFixed(1)}%
                  </div></div>
              );
            })}</div></div></div><div class="surface-inset mt-3.5 min-h-[54px] px-3.5 py-2.5"><div class="flex flex-wrap items-center justify-between gap-2 text-[11.5px]"><span class="font-medium text-[var(--fg)]"><BlurSwapLabel text={readoutTitle()} /></span>{activeCell() ? (
            <div class="font-mono-num flex items-center gap-2 text-[11px]"><span class="text-[var(--fg-muted)]">{activeCell().passed}/{activeCell().total}passed
              </span>{activeCell().delta !== null && (
                <span class={cn(
                    'rounded-full px-1.5 py-[1px] font-medium',
                    activeCell().delta >= 0
                      ? 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                      : 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  )}>{activeCell().delta >= 0 ? `+${activeCell().delta}%` : `${activeCell().delta}%`}</span>
              )}</div>
          ) : (
            <span class="font-mono-num text-[11px] font-medium text-emerald-600 dark:text-emerald-400"><AnimatedCount value={latestAvg()} suffix="%" />mean (+10.6pp vs v9)
            </span>
          )}</div><><p class={cn(
              'mt-0.5 text-[11.5px] leading-[1.45]',
              activeCell() ? 'text-[var(--fg-muted)]' : 'text-[var(--fg-subtle)]'
            )} style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.15, ease: EASE_OUT_FAST } })}>{activeCell()
              ? activeCell().note
              : 'Hover, click, or use arrow keys on any cell to lock crosshairs and inspect suite notes.'}</p></></div></div>);
}

export default CohortRetentionGrid;
