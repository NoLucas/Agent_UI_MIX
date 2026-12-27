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
  "Brain": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pin": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "PinOff": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "X": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Brain = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Brain" class={p.class} size={p.size} style={p.style} />;
const Pin = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Pin" class={p.class} size={p.size} style={p.style} />;
const PinOff = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="PinOff" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const Trash2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Trash2" class={p.class} size={p.size} style={p.style} />;
const X = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="X" class={p.class} size={p.size} style={p.style} />;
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
type MemoryCategory = 'all' | 'pinned' | 'episodic' | 'semantic';
type MemoryKind = 'episodic' | 'semantic';
interface MemoryEntry {
  id: string;
  kind: MemoryKind;
  content: string;
  source: string;
  relevance: number; // 0..100
  pinned: boolean;
  updatedAt: string;
}
interface ForgottenRecord {
  entry: MemoryEntry;
  originalIndex: number;
}
const INITIAL_MEMORIES: MemoryEntry[] = [
  {
    id: 'mem-stripe-idempotency',
    kind: 'semantic',
    content:
      'Workspace enforces Stripe API v2025-11 with deterministic idempotency keys on every invoice mutation.',
    source: 'PR #489',
    relevance: 96,
    pinned: true,
    updatedAt: '4m ago',
  },
  {
    id: 'mem-acme-signoff',
    kind: 'episodic',
    content:
      'Acme Corp enterprise renewals require Finance approval whenever stacked discounts exceed 18%.',
    source: 'Slack #revops',
    relevance: 92,
    pinned: true,
    updatedAt: '19m ago',
  },
  {
    id: 'mem-pg-replica-lag',
    kind: 'semantic',
    content:
      'Production Postgres read-replica lags primary by ~180ms during daily billing rollup windows.',
    source: 'Runbook',
    relevance: 87,
    pinned: false,
    updatedAt: '2h ago',
  },
  {
    id: 'mem-diff-preference',
    kind: 'episodic',
    content:
      'User prefers minimal unified diffs under 40 lines paired with focused regression tests before merge.',
    source: 'Session #142',
    relevance: 82,
    pinned: false,
    updatedAt: '5h ago',
  },
  {
    id: 'mem-design-tokens',
    kind: 'semantic',
    content:
      'UI kit follows quiet achromatic zinc luminance steps with critically damped spring motion.',
    source: 'AGENTS.md',
    relevance: 76,
    pinned: false,
    updatedAt: '1d ago',
  },
  {
    id: 'mem-eu-webhook-burst',
    kind: 'episodic',
    content:
      'Prior rate-limit alert traced to unbatched webhook retries originating from eu-west-2 worker.',
    source: 'Incident #91',
    relevance: 69,
    pinned: false,
    updatedAt: '2d ago',
  },
];
const TABS: { id: MemoryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'episodic', label: 'Episodic' },
  { id: 'semantic', label: 'Semantic' },
];

export function AgentMemoryBank(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const [memories, setMemories] = createSignal<MemoryEntry[]>(INITIAL_MEMORIES);
  const [activeTab, setActiveTab] = createSignal<MemoryCategory>('all');
  const [forgottenStack, setForgottenStack] = createSignal<ForgottenRecord[]>([]);
  const [showUndoStrip, setShowUndoStrip] = createSignal<boolean>(false);
  const [lastNoticeText, setLastNoticeText] = createSignal<string>('');
  const counts = createMemo(() => ((({
      all: memories().length,
      pinned: memories().filter((m) => m.pinned).length,
      episodic: memories().filter((m) => m.kind === 'episodic').length,
      semantic: memories().filter((m) => m.kind === 'semantic').length,
    }))));
  const visibleMemories = createMemo(() => ((() => {
    if (activeTab() === 'all') return memories();
    if (activeTab() === 'pinned') return memories().filter((m) => m.pinned);
    return memories().filter((m) => m.kind === activeTab());
  })()));
  const togglePin = (id: string) => {
    setMemories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };
  const forgetEntry = (id: string) => {
    const idx = memories().findIndex((m) => m.id === id);
    if (idx === -1) return;
    const target = memories()[idx];
    setMemories((prev) => prev.filter((m) => m.id !== id));
    setForgottenStack((stack) => [{ entry: target, originalIndex: idx }, ...stack]);
    setLastNoticeText(target.content);
    setShowUndoStrip(true);
  };
  const undoLastForget = () => {
    if (forgottenStack().length === 0) return;
    const [latest, ...rest] = forgottenStack();
    setForgottenStack(rest);
    setMemories((prev) => {
      if (prev.some((m) => m.id === latest.entry.id)) return prev;
      const insertAt = Math.min(latest.originalIndex, prev.length);
      return [...prev.slice(0, insertAt), latest.entry, ...prev.slice(insertAt)];
    });
    if (rest.length === 0) {
      setShowUndoStrip(false);
    } else {
      setLastNoticeText(rest[0].entry.content);
    }
  };
  const restoreAll = () => {
    setMemories(INITIAL_MEMORIES);
    setForgottenStack([]);
    setShowUndoStrip(false);
  };
  const latestForgotten = createMemo(() => (forgottenStack()[0] ?? null));
  const undoOpen = createMemo(() => (showUndoStrip() && latestForgotten() !== null));
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><Brain class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Memory Bank
            </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· <AnimatedCount value={memories().length} suffix=" stored" /></span></div>{forgottenStack().length > 0 && (
            <Button size="xs" variant="ghost" onClick={restoreAll}><RotateCcw class="h-3 w-3" />Restore all
            </Button>
          )}</div><div role="tablist" aria-label="Memory categories" class="mb-3 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]">{TABS.map((tab) => {
            const isActive = activeTab() === tab.id;
            return (
              <button role="tab" type="button" aria-selected={isActive} onClick={() => setActiveTab(tab.id)} class={cn(
                  'relative flex cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-2 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  isActive
                    ? 'text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )}>{isActive && (
                  <span class="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                )}<span class="relative z-10">{tab.label}</span><span class="font-mono-num relative z-10 text-[10px] text-[var(--fg-subtle)]">{counts()[tab.id]}</span></button>
            );
          })}</div><FoldPanel open={undoOpen()}><div class="mb-3 flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-muted)] px-3 py-2 text-[11.5px] shadow-[var(--shadow-hairline)]"><div class="flex min-w-0 items-center gap-1.5 text-[var(--fg-muted)]"><span class="shrink-0 font-medium text-[var(--fg)]">Forgot</span><span class="truncate">&ldquo;{latestForgotten()?.entry.content ?? lastNoticeText()}&rdquo;
              </span>{forgottenStack().length > 1 && (
                <span class="font-mono-num shrink-0 text-[10.5px] text-[var(--fg-subtle)]">(+{forgottenStack().length - 1})
                </span>
              )}</div><div class="flex shrink-0 items-center gap-1"><Button size="xs" variant="secondary" onClick={undoLastForget}>Undo
              </Button><button type="button" aria-label="Dismiss undo bar" onClick={() => setShowUndoStrip(false)} class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"><X class="h-3 w-3" /></button></div></div></FoldPanel><div class="overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]"><div class="divide-y divide-[var(--hairline)]"><>{visibleMemories().length > 0 ? (
                visibleMemories().map((entry) => {
                  const scoreTone =
                    entry.relevance >= 90
                      ? 'bg-emerald-500/75 dark:bg-emerald-400/75'
                      : entry.relevance >= 80
                        ? 'bg-sky-500/75 dark:bg-sky-400/75'
                        : 'bg-zinc-400/75 dark:bg-zinc-500/75';

                  return (
                    <div class="group px-3.5 py-3 transition-colors duration-150 hover:bg-[var(--surface-hover)]" style={__agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      })}><div class="flex items-center justify-between gap-2"><div class="flex min-w-0 flex-wrap items-center gap-1.5"><span class={cn(
                              'rounded-[5px] px-1.5 py-[1px] text-[10px] font-medium capitalize',
                              entry.kind === 'semantic'
                                ? 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300'
                                : 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                            )}>{entry.kind}</span><span class="font-mono-code rounded-[5px] bg-[var(--surface)] px-1.5 py-[1px] text-[10px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{entry.source}</span><span class="text-[10.5px] text-[var(--fg-subtle)]">{entry.updatedAt}</span></div><div class="flex shrink-0 items-center gap-1"><Tooltip content={entry.pinned ? 'Unpin memory' : 'Pin memory'}><button type="button" onClick={() => togglePin(entry.id)} aria-label={entry.pinned ? 'Unpin memory' : 'Pin memory'} class={cn(
                                'flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                                entry.pinned
                                  ? 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:bg-amber-400/15 dark:text-amber-300'
                                  : 'text-[var(--fg-subtle)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                              )}>{entry.pinned ? (
                                <PinOff class="h-3 w-3" />
                              ) : (
                                <Pin class="h-3 w-3" />
                              )}</button></Tooltip><Tooltip content="Forget memory"><button type="button" onClick={() => forgetEntry(entry.id)} aria-label="Forget memory" class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-[6px] text-[var(--fg-subtle)] transition-colors duration-150 outline-none hover:bg-rose-500/10 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-sky-500/35 dark:hover:text-rose-400"><Trash2 class="h-3 w-3" /></button></Tooltip></div></div><p class="mt-1.5 text-[12px] leading-relaxed text-[var(--fg)]">{entry.content}</p><div class="mt-2.5 flex items-center gap-2.5"><span class="text-[10px] font-medium text-[var(--fg-subtle)]">Relevance
                        </span><div class="h-[3.5px] flex-1 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class={cn('h-full rounded-full', scoreTone)} style={__agStyle(null, { width: `${entry.relevance}%` })} /></div><span class="font-mono-num w-8 text-right text-[10.5px] font-medium text-[var(--fg-muted)]">{entry.relevance}%
                        </span></div></div>
                  );
                })
              ) : (
                <div class="flex flex-col items-center justify-center px-4 py-8 text-center" style={__agStyle(null, { opacity: 1, transition: { duration: 0.18, ease: EASE_OUT_FAST } })}><p class="text-[12px] font-medium text-[var(--fg-muted)]">No {activeTab() === 'all' ? '' : `${activeTab()} `}memories in view
                  </p><p class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{activeTab() === 'pinned'
                      ? 'Pin any entry from All to keep it prioritized in prompt context.'
                      : 'Use Restore all or switch categories to inspect stored entries.'}</p></div>
              )}</></div></div></div></>);
}

export default AgentMemoryBank;
