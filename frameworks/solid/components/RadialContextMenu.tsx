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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Compass": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitFork": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Eye": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Plus": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CircleDot": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Check = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Check" class={p.class} size={p.size} style={p.style} />;
const Compass = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Compass" class={p.class} size={p.size} style={p.style} />;
const GitFork = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="GitFork" class={p.class} size={p.size} style={p.style} />;
const Eye = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Eye" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const Square = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Square" class={p.class} size={p.size} style={p.style} />;
const Plus = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Plus" class={p.class} size={p.size} style={p.style} />;
const CircleDot = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="CircleDot" class={p.class} size={p.size} style={p.style} />;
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
type RadialActionId = 'approve' | 'steer' | 'fork' | 'inspect' | 'retry' | 'stop';
interface RadialAction {
  id: RadialActionId;
  label: string;
  shortcut: string;
  receipt: string;
  meta: string;
  Icon: React.ComponentType<{ className?: string }>;
  tintBg: string;
  tintFg: string;
  ringTint: string;
  dotColor: string;
}
const RADIAL_ACTIONS: RadialAction[] = [
  {
    id: 'approve',
    label: 'Approve',
    shortcut: 'A',
    receipt: 'Approved staged migration patch · step 4/6',
    meta: 'Signed · 0.4s',
    Icon: Check,
    tintBg: 'bg-emerald-500/12 dark:bg-emerald-400/15',
    tintFg: 'text-emerald-700 dark:text-emerald-400',
    ringTint: 'rgba(16, 185, 129, 0.34)',
    dotColor: 'bg-emerald-500',
  },
  {
    id: 'steer',
    label: 'Steer',
    shortcut: 'S',
    receipt: 'Queued steering note for next tool boundary',
    meta: 'Next step',
    Icon: Compass,
    tintBg: 'bg-sky-500/10 dark:bg-sky-400/14',
    tintFg: 'text-sky-700 dark:text-sky-400',
    ringTint: 'rgba(14, 165, 233, 0.34)',
    dotColor: 'bg-sky-500',
  },
  {
    id: 'fork',
    label: 'Fork',
    shortcut: 'F',
    receipt: 'Branched active run into parallel variant #2',
    meta: 'Branch B',
    Icon: GitFork,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    shortcut: 'I',
    receipt: 'Opened live span waterfall & context window',
    meta: '48.2k tok',
    Icon: Eye,
    tintBg: 'bg-[var(--surface-muted)]',
    tintFg: 'text-[var(--fg)]',
    ringTint: 'rgba(161, 161, 170, 0.45)',
    dotColor: 'bg-zinc-600 dark:bg-zinc-300',
  },
  {
    id: 'retry',
    label: 'Retry',
    shortcut: 'R',
    receipt: 'Replaying tool call from verified checkpoint #12',
    meta: 'Attempt 2',
    Icon: RotateCcw,
    tintBg: 'bg-amber-500/12 dark:bg-amber-400/15',
    tintFg: 'text-amber-700 dark:text-amber-300',
    ringTint: 'rgba(245, 158, 11, 0.34)',
    dotColor: 'bg-amber-500',
  },
  {
    id: 'stop',
    label: 'Stop',
    shortcut: 'X',
    receipt: 'Gracefully paused agent loop after active call',
    meta: 'Halted',
    Icon: Square,
    tintBg: 'bg-rose-500/11 dark:bg-rose-400/15',
    tintFg: 'text-rose-700 dark:text-rose-400',
    ringTint: 'rgba(244, 63, 94, 0.34)',
    dotColor: 'bg-rose-500',
  },
];
const WHEEL_RADIUS = 88;
const STAGE_CENTER = 138;
function getRadialCoords(index: number, total: number, radius: number) {
  const angleRad = ((index * (360 / total) - 90) * Math.PI) / 180;
  return {
    x: Math.round(Math.cos(angleRad) * radius * 10) / 10,
    y: Math.round(Math.sin(angleRad) * radius * 10) / 10,
  };
}

export function RadialContextMenu(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const stageRef: { current: any } = { current: null };
  const [open, setOpen] = createSignal(false);
  const [selectedId, setSelectedId] = createSignal<RadialActionId | null>(null);
  const [hoveredId, setHoveredId] = createSignal<RadialActionId | null>(null);
  const selectedAction = createMemo(() => (RADIAL_ACTIONS.find((a) => a.id === selectedId()) ?? null));
  const hoveredAction = createMemo(() => (RADIAL_ACTIONS.find((a) => a.id === hoveredId()) ?? null));
  const hoveredIndex = createMemo(() => (hoveredAction() ? RADIAL_ACTIONS.indexOf(hoveredAction()) : -1));
  const hoveredCoords = createMemo(() => (hoveredIndex() >= 0 ? getRadialCoords(hoveredIndex(), RADIAL_ACTIONS.length, WHEEL_RADIUS) : null));
  const handleSelect = (action: RadialAction) => {
    setSelectedId(action.id);
    setHoveredId(null);
    setOpen(false);
  };
  const handleReset = () => {
    setSelectedId(null);
    setHoveredId(null);
    setOpen(false);
  };
  const ActiveIcon = createMemo(() => (selectedAction()?.Icon ?? Plus));
  createEffect(() => {
    void ([open()]); const __cleanup = (() => {
    if (!open()) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setHoveredId(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      const matched = RADIAL_ACTIONS.find((a) => a.shortcut === key);
      if (matched) {
        e.preventDefault();
        setSelectedId(matched.id);
        setHoveredId(null);
        setOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHoveredId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><CircleDot class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Radial Context Menu
            </span></div><div class="flex items-center gap-1.5">{selectedAction() && (
              <Button size="xs" variant="ghost" onClick={handleReset}><RotateCcw class="h-3 w-3" />Reset
              </Button>
            )}<span class="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]"><span class={cn(
                  'h-1.5 w-1.5 rounded-full transition-colors duration-150',
                  open()
                    ? hoveredAction()?.dotColor ?? 'bg-sky-500'
                    : selectedAction()?.dotColor ?? 'bg-zinc-400 dark:bg-zinc-500'
                )} /><span class="font-medium text-[var(--fg)]">{open() ? hoveredAction()?.label ?? 'Select action' : selectedAction()?.label ?? 'Ready'}</span></span></div></div><div ref={(__el: any) => { const __r: any = (stageRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} class="surface-inset flex flex-col items-center justify-between rounded-[10px] px-4 pb-4 pt-3 shadow-[var(--shadow-hairline)]"><div class="relative flex w-full items-center justify-center" style={__agStyle({ height: STAGE_CENTER * 2 }, null)}><svg width={STAGE_CENTER * 2} height={STAGE_CENTER * 2} viewBox={`0 0 ${STAGE_CENTER * 2} ${STAGE_CENTER * 2}`} class="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-visible" aria-hidden="true"><circle cx={STAGE_CENTER} cy={STAGE_CENTER} r={40} fill="none" stroke="var(--hairline)" strokeWidth="1" /><circle cx={STAGE_CENTER} cy={STAGE_CENTER} r={WHEEL_RADIUS} fill="none" stroke="var(--hairline-strong)" strokeDasharray="2 4" strokeWidth="1" style={__agStyle({ transformOrigin: `${STAGE_CENTER}px ${STAGE_CENTER}px` }, {
                  scale: open() ? 1 : 0.62,
                  opacity: open() ? 0.9 : 0,
                })} /><>{open() && hoveredCoords() && hoveredAction() && (
                  <line x1={STAGE_CENTER} y1={STAGE_CENTER} x2={STAGE_CENTER + hoveredCoords().x * 0.72} y2={STAGE_CENTER + hoveredCoords().y * 0.72} stroke={hoveredAction().ringTint} strokeWidth="1.5" strokeLinecap="round" style={__agStyle(null, {
                      opacity: 1,
                      pathLength: 1,
                      transition: { duration: 0.16, ease: EASE_OUT_FAST },
                    })} />
                )}</></svg><>{open() &&
                RADIAL_ACTIONS.map((action, index) => {
                  const coords = getRadialCoords(index, RADIAL_ACTIONS.length, WHEEL_RADIUS);
                  const Icon = action.Icon;
                  const isSelected = selectedId() === action.id;
                  const isHovered = hoveredId() === action.id;

                  return (
                    <div class="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2" style={__agStyle(null, {
                        opacity: 1,
                        x: coords.x,
                        y: coords.y,
                        scale: 1,
                        transition: {
                          ...SPRING_CRISP,
                          delay: staggerFrom(index, RADIAL_ACTIONS.length, {
                            from: 'first',
                            step: 0.018,
                            maxDelay: 0.1,
                          }),
                        },
                      })}><button type="button" onClick={() => handleSelect(action)} onMouseEnter={() => setHoveredId(action.id)} onMouseLeave={() => setHoveredId((prev) => (prev === action.id ? null : prev))} onFocus={() => setHoveredId(action.id)} onBlur={() => setHoveredId((prev) => (prev === action.id ? null : prev))} aria-label={action.label} class="group relative flex cursor-pointer flex-col items-center outline-none"><span class={cn(
                            'flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] transition-[color,box-shadow] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-sky-500/40',
                            isHovered || isSelected
                              ? cn(action.tintFg, 'shadow-[var(--shadow-floating)]')
                              : 'text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] group-hover:text-[var(--fg)]'
                          )}><span class={cn(
                              'flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-150',
                              isHovered || isSelected ? cn(action.tintBg, action.tintFg) : 'bg-transparent'
                            )}><Dynamic component={Icon} class="h-[15px] w-[15px]" /></span></span><span class={cn(
                            'pointer-events-none mt-1 rounded-full px-1.5 py-[1px] text-[10px] font-medium leading-3 tracking-[-0.01em] transition-colors duration-150',
                            isHovered || isSelected
                              ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                              : 'text-[var(--fg-subtle)] group-hover:text-[var(--fg)]'
                          )}>{action.label}</span></button></div>
                  );
                })}</><button type="button" onClick={() => {
                setOpen((prev) => !prev);
                setHoveredId(null);
              }} aria-expanded={open()} aria-label={open() ? 'Close quick action wheel' : 'Open quick action wheel'} class={cn(
                'relative z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40',
                open()
                  ? 'bg-zinc-900 text-white shadow-[var(--shadow-floating)] dark:bg-zinc-100 dark:text-zinc-950'
                  : selectedAction()
                    ? cn('bg-[var(--surface)] shadow-[var(--shadow-card-hover)]', selectedAction().tintFg)
                    : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)] hover:shadow-[var(--shadow-card-hover)]'
              )}><span class="flex items-center justify-center" style={__agStyle(null, { rotate: open() ? 45 : 0 })}>{open() ? (
                  <Plus class="h-[18px] w-[18px]" />
                ) : (
                  <Dynamic component={ActiveIcon()} class="h-[17px] w-[17px]" />
                )}</span></button></div><div class="mt-1 w-full max-w-[388px]"><>{open() && hoveredAction() ? (
                <div class="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })}><div class="flex min-w-0 items-center gap-2"><span class={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        hoveredAction().tintBg,
                        hoveredAction().tintFg
                      )}><Dynamic component={hoveredAction().Icon} class="h-3.5 w-3.5" /></span><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{hoveredAction().label}</p><p class="truncate text-[11px] text-[var(--fg-subtle)]">{hoveredAction().receipt}</p></div></div><Kbd class="shrink-0">{hoveredAction().shortcut}</Kbd></div>
              ) : selectedAction() ? (
                <div class="flex items-center justify-between gap-2.5 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })}><div class="flex min-w-0 items-center gap-2"><span class={cn(
                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px]',
                        selectedAction().tintBg,
                        selectedAction().tintFg
                      )}><Dynamic component={selectedAction().Icon} class="h-3.5 w-3.5" /></span><div class="min-w-0"><p class="truncate text-[12px] font-medium text-[var(--fg)]">{selectedAction().label}dispatched
                      </p><p class="truncate text-[11px] text-[var(--fg-muted)]">{selectedAction().receipt}</p></div></div><span class="font-mono-num shrink-0 rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]">{selectedAction().meta}</span></div>
              ) : (
                <div class="flex items-center justify-between gap-2 rounded-[9px] bg-[var(--surface)]/85 px-3 py-2 shadow-[var(--shadow-hairline)]" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT_FAST } })}><span class="text-[11.5px] text-[var(--fg-muted)]">{open()
                      ? 'Choose an action around the wheel or press Esc'
                      : 'Click the center node to bloom 6 quick actions'}</span><Kbd>{open() ? 'Esc' : 'Click'}</Kbd></div>
              )}</></div></div></div></>);
}

export default RadialContextMenu;
