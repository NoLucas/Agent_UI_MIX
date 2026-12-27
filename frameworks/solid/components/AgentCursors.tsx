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
  "MousePointer2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const MousePointer2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="MousePointer2" class={p.class} size={p.size} style={p.style} />;
const Pause = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Pause" class={p.class} size={p.size} style={p.style} />;
const Play = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Play" class={p.class} size={p.size} style={p.style} />;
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
interface AgentCursorSpec {
  id: string;
  name: string;
  action: string;
  color: string;
  pillBg: string;
  borderTint: string;
  waypoints: { x: number; y: number; blockId: string }[];
}
const AGENTS: AgentCursorSpec[] = [
  {
    id: 'designer',
    name: 'Designer',
    action: 'Tuning spacing',
    color: '#0ea5e9',
    pillBg: 'bg-sky-500',
    borderTint: 'border-sky-500/45 bg-sky-500/[0.03]',
    waypoints: [
      { x: 18, y: 24, blockId: 'hero' },
      { x: 56, y: 28, blockId: 'hero' },
      { x: 38, y: 68, blockId: 'tier-pro' },
      { x: 50, y: 60, blockId: 'tier-pro' },
    ],
  },
  {
    id: 'writer',
    name: 'Copywriter',
    action: 'Polishing copy',
    color: '#8b5cf6',
    pillBg: 'bg-violet-500',
    borderTint: 'border-violet-500/45 bg-violet-500/[0.03]',
    waypoints: [
      { x: 68, y: 30, blockId: 'hero' },
      { x: 74, y: 66, blockId: 'tier-ent' },
      { x: 66, y: 74, blockId: 'tier-ent' },
      { x: 36, y: 28, blockId: 'hero' },
    ],
  },
  {
    id: 'qa',
    name: 'QA',
    action: 'Checking contrast',
    color: '#10b981',
    pillBg: 'bg-emerald-500',
    borderTint: 'border-emerald-500/45 bg-emerald-500/[0.03]',
    waypoints: [
      { x: 16, y: 70, blockId: 'tier-free' },
      { x: 46, y: 72, blockId: 'tier-pro' },
      { x: 80, y: 64, blockId: 'tier-ent' },
      { x: 24, y: 66, blockId: 'tier-free' },
    ],
  },
];
const BLOCKS = [
  {
    id: 'hero',
    title: 'Simple, predictable pricing',
    body: 'Start free, scale when your team grows.',
    span: 'col-span-3',
  },
  { id: 'tier-free', title: 'Free', body: '$0 / mo · 3 agents', span: 'col-span-1' },
  { id: 'tier-pro', title: 'Pro', body: '$79 / mo · Unlimited', span: 'col-span-1' },
  { id: 'tier-ent', title: 'Enterprise', body: 'Custom · SSO & Audit', span: 'col-span-1' },
];
const WAYPOINT_COUNT = 4;
function OlaCursor(__props: Record<string, any> = {}): JSX.Element {
  const agent = () => __props["agent"];
  const targetX = () => __props["targetX"];
  const targetY = () => __props["targetY"];
  const durationMs = () => __props["durationMs"] ?? (1080);
  const pt = createMemo(() => ({ x: (targetX()), y: (targetY()) }));
  return (<div class="pointer-events-none absolute top-0 left-0 z-20 will-change-transform" style={__agStyle({
        transform: `translate3d(${pt().x.toFixed(1)}px, ${pt().y.toFixed(1)}px, 0)`,
      }, null)}><svg width="15" height="15" viewBox="0 0 18 18" fill="none" class="-translate-x-1 -translate-y-1"><path d="M2.5 2L7.4 15.2L9.8 9.9L15.2 7.5L2.5 2Z" fill={agent().color} stroke="white" strokeWidth="1.4" strokeLinejoin="round" /></svg><span class={cn(
          'ml-2.5 -mt-1 inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[2px] text-[10px] font-medium text-white whitespace-nowrap',
          agent().pillBg
        )}><span>{agent().name}</span><span class="opacity-75">· {agent().action}</span></span></div>);
}

export function AgentCursors(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const wrapRef: { current: any } = { current: null };
  const canvasRef: { current: any } = { current: null };
  const [__apActive, __setApActive] = createSignal(true);
  const __yieldToUser = () => __setApActive(false);
  const __resumeAutoPlay = () => __setApActive(true);
  const __setPlaying = (__n: any) => __setApActive((p) => typeof __n === 'function' ? Boolean(__n(p)) : Boolean(__n));
  const active = __apActive;
  const yieldToUser = __yieldToUser;
  const resumeAutoPlay = __resumeAutoPlay;
  const [step, setStep] = createSignal(0);
  const [manualTarget, setManualTarget] = createSignal<{ x: number; y: number; blockId: string } | null>(null);
  const [canvasSize, setCanvasSize] = createSignal({ w: 520, h: 210 });
  const handleTogglePlay = () => {
    if (active()) {
      yieldToUser();
    } else {
      setManualTarget(null);
      resumeAutoPlay();
    }
  };
  const handleBlockClick = (blockId: string, e: React.MouseEvent<HTMLButtonElement>) => {
    yieldToUser();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xPct = Math.max(6, Math.min(86, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(10, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    setManualTarget({ x: xPct, y: yPct, blockId });
  };
  const activeBlockByAgent = createMemo(() => ({}));
  createEffect(() => { for (const agent of AGENTS) {
    const wp = agent.id === 'designer' && manualTarget() ? manualTarget() : agent.waypoints[step()];
    activeBlockByAgent()[wp.blockId] = agent;
  } });
  createEffect(() => {
    void ([]); const __cleanup = (() => {
    const el = canvasRef.current;
    if (!el) return;

    const update = () => {
      const nextW = el.clientWidth;
      const nextH = el.clientHeight;
      if (nextW > 0 && nextH > 0) {
        setCanvasSize((prev) =>
          Math.abs(prev.w - nextW) > 2 || Math.abs(prev.h - nextH) > 2
            ? { w: nextW, h: nextH }
            : prev
        );
      }
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  createEffect(() => {
    void ([active(), step()]); const __cleanup = (() => {
    if (!active()) return;

    const beatDelay = step() === WAYPOINT_COUNT - 1 ? 3200 : 2600;
    const timer = window.setTimeout(() => {
      setManualTarget(null);
      setStep((s) => (s + 1) % WAYPOINT_COUNT);
    }, beatDelay);

    return () => window.clearTimeout(timer);
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<div ref={(__el: any) => { const __r: any = (wrapRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} data-self-autoplay="true" onPointerDown={yieldToUser} class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><MousePointer2 class="h-3.5 w-3.5 text-[var(--fg-subtle)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent Cursors
          </span><span class="text-[11.5px] text-[var(--fg-subtle)]">· 3 live · click a block to steer
          </span></div><Button size="xs" variant="ghost" onPointerDown={(e) => e.stopPropagation()} onClick={handleTogglePlay}>{active() ? <Pause class="h-3 w-3" /> : <Play class="h-3 w-3" />}{active() ? 'Pause' : 'Play'}</Button></div><div ref={(__el: any) => { const __r: any = (canvasRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} class="surface-inset relative h-[212px] overflow-hidden rounded-[10px] p-3.5"><div class="grid h-full grid-cols-3 gap-2">{BLOCKS.map((b) => {
            const editor = activeBlockByAgent()[b.id];
            return (
              <button type="button" onClick={(e) => handleBlockClick(b.id, e)} class={cn(
                  'flex cursor-pointer flex-col justify-center rounded-[8px] border px-3 py-2.5 text-left transition-[border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  b.span,
                  editor
                    ? editor.borderTint
                    : 'border-[var(--hairline)] bg-[var(--surface)]/75 hover:border-[var(--hairline-strong)]'
                )}><div class="text-[12px] font-medium text-[var(--fg)]">{b.title}</div><div class="mt-0.5 text-[11px] text-[var(--fg-subtle)]">{b.body}</div></button>
            );
          })}</div>{AGENTS.map((agent, idx) => {
          const wp =
            agent.id === 'designer' && manualTarget() ? manualTarget() : agent.waypoints[step()];
          return (
            <OlaCursor agent={agent} targetX={(wp.x / 100) * canvasSize().w} targetY={(wp.y / 100) * canvasSize().h} durationMs={agent.id === 'designer' && manualTarget() ? 760 : 1050 + idx * 140} />
          );
        })}</div></div>);
}

export default AgentCursors;
