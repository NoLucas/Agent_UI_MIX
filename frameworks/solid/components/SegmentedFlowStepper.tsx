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

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Rocket = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Rocket" class={p.class} size={p.size} style={p.style} />;
const ArrowLeft = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ArrowLeft" class={p.class} size={p.size} style={p.style} />;
const ArrowRight = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ArrowRight" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const ShieldCheck = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ShieldCheck" class={p.class} size={p.size} style={p.style} />;
const Server = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Server" class={p.class} size={p.size} style={p.style} />;
const Globe = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Globe" class={p.class} size={p.size} style={p.style} />;
const Cpu = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Cpu" class={p.class} size={p.size} style={p.style} />;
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

export function SegmentedFlowStepper(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const uid = createUniqueId().replace(/:/g, '');
  const wrapRef: { current: any } = { current: null };
  const [__apActive, __setApActive] = createSignal(true);
  const __yieldToUser = () => __setApActive(false);
  const __resumeAutoPlay = () => __setApActive(true);
  const __setPlaying = (__n: any) => __setApActive((p) => typeof __n === 'function' ? Boolean(__n(p)) : Boolean(__n));
  const active = __apActive;
  const yieldToUser = __yieldToUser;
  const [step, setStep] = createSignal(0);
  const [direction, setDirection] = createSignal(1);
  const [config, setConfig] = createSignal<DeployConfig>(INITIAL_CONFIG);
  const goTo = (nextStep: number) => {
    if (nextStep === step() || nextStep < 0 || nextStep >= STEPS.length) return;
    setDirection(nextStep > step() ? 1 : -1);
    setStep(nextStep);
  };
  const handleReset = () => {
    setDirection(-1);
    setStep(0);
    setConfig(INITIAL_CONFIG);
  };
  const enabledGuardrails = createMemo(() => ([
    config().requireApproval && 'Human approval',
    config().sandboxNetwork && 'Network sandbox',
    config().autoRollback && 'Auto-rollback',
  ].filter(Boolean) as string[]));
  const activeStep = createMemo(() => (STEPS[step()]));
  createEffect(() => {
    void ([active(), step()]); const __cleanup = (() => {
    if (!active()) return;

    const delay = step() === STEPS.length - 1 ? 3600 : 2600;
    const timer = window.setTimeout(() => {
      if (step() === STEPS.length - 1) {
        setDirection(-1);
        setStep(0);
      } else {
        setDirection(1);
        setStep((s) => s + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div ref={(__el: any) => { const __r: any = (wrapRef); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} data-self-autoplay="true" onPointerDown={yieldToUser} class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-4 flex flex-wrap items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-2"><Rocket class="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Deploy Flow
            </span><span class="text-[var(--fg-subtle)]">·</span><BlurSwapLabel text={activeStep().phaseTitle} class="text-[11.5px] text-[var(--fg-muted)]" /></div><div class="flex items-center gap-2"><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">Step {step() + 1}/ {STEPS.length}</span>{step() > 0 && (
              <Button size="xs" variant="ghost" onClick={handleReset}><RotateCcw class="h-3 w-3" />Reset
              </Button>
            )}</div></div><div class="mb-3.5 grid grid-cols-4 gap-1 rounded-[10px] bg-[var(--surface-subtle)] p-1 shadow-[var(--shadow-hairline)]">{STEPS.map((s) => {
            const isActive = step() === s.index;
            const isCompleted = step() > s.index;
            const isReachable = s.index <= step() || (step() === 2 && s.index === 3);

            return (
              <button type="button" disabled={!isReachable && s.index > step() + 1} onClick={() => {
                  if (s.index <= step()) goTo(s.index);
                }} class={cn(
                  'relative z-10 flex items-center justify-center gap-1.5 rounded-[7px] px-2 py-1.5 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  s.index <= step() ? 'cursor-pointer' : 'cursor-default',
                  isActive
                    ? 'text-[var(--fg)]'
                    : isCompleted
                      ? 'text-[var(--fg-muted)] hover:text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)]'
                )}>{isActive && (
                  <span class="absolute inset-0 -z-10 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                )}{isCompleted ? (
                  <DrawCheckCircle checked size={15} />
                ) : (
                  <span class={cn(
                      'font-mono-num flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full text-[9.5px] transition-colors duration-150',
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                        : 'bg-[var(--surface-muted)] text-[var(--fg-subtle)]'
                    )}>{s.index + 1}</span>
                )}<span class="hidden truncate sm:inline">{s.label}</span></button>
            );
          })}</div><div class="relative min-h-[212px] overflow-hidden rounded-[10px] bg-[var(--surface-subtle)] p-4 shadow-[var(--shadow-hairline)]"><>{step() === 0 && (
              <div custom={direction()} variants={SLIDE_VARIANTS} class="space-y-3.5" style={__agStyle(null, "center")}><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Server class="h-3 w-3 text-[var(--fg-subtle)]" />Deployment Environment
                  </label><div class="grid grid-cols-3 gap-1.5">{(['Staging', 'Canary 10%', 'Production'] as EnvOption[]).map((env) => (
                      <button type="button" onClick={() => setConfig((c) => ({ ...c, env }))} class={cn(
                          'cursor-pointer rounded-[8px] px-2.5 py-2 text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                          config().env === env
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]'
                            : 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]'
                        )}>{env}</button>
                    ))}</div></div><div class="grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-3 sm:grid-cols-2"><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Globe class="h-3 w-3 text-[var(--fg-subtle)]" />Region
                    </label><div class="flex flex-wrap gap-1.5">{(['us-east-1', 'eu-west-1', 'ap-northeast-1'] as RegionOption[]).map(
                        (region) => (
                          <button type="button" onClick={() => setConfig((c) => ({ ...c, region }))} class={cn(
                              'font-mono-code cursor-pointer rounded-[6px] px-2 py-1 text-[11px] transition-[background-color,color] duration-150',
                              config().region === region
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}>{region}</button>
                        )
                      )}</div></div><div><label class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--fg-muted)]"><Cpu class="h-3 w-3 text-[var(--fg-subtle)]" />Agent Model
                    </label><div class="flex flex-wrap gap-1.5">{(['Claude Sonnet 4.5', 'GPT-4.1', 'o3-mini'] as ModelOption[]).map(
                        (model) => (
                          <button type="button" onClick={() => setConfig((c) => ({ ...c, model }))} class={cn(
                              'cursor-pointer rounded-[6px] px-2 py-1 text-[11px] font-medium transition-[background-color,color] duration-150',
                              config().model === model
                                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                            )}>{model}</button>
                        )
                      )}</div></div></div></div>
            )}{step() === 1 && (
              <div custom={direction()} variants={SLIDE_VARIANTS} class="divide-y divide-[var(--hairline)]" style={__agStyle(null, "center")}><div class="flex items-center justify-between gap-3 pb-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Require human approval for writes
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Pause before PR merges or schema changes
                    </p></div><SpringSwitch checked={config().requireApproval} onCheckedChange={(v) => setConfig((c) => ({ ...c, requireApproval: v }))} aria-label="Require human approval for writes" /></div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Sandbox outbound egress
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Allowlisted API hosts &amp; read-only replicas
                    </p></div><SpringSwitch checked={config().sandboxNetwork} onCheckedChange={(v) => setConfig((c) => ({ ...c, sandboxNetwork: v }))} aria-label="Sandbox outbound egress" /></div><div class="flex items-center justify-between gap-3 py-2.5"><div><p class="text-[12px] font-medium text-[var(--fg)]">Auto-rollback on error spike
                    </p><p class="text-[11px] text-[var(--fg-subtle)]">Revert deployment if failure rate exceeds 1%
                    </p></div><SpringSwitch checked={config().autoRollback} onCheckedChange={(v) => setConfig((c) => ({ ...c, autoRollback: v }))} aria-label="Auto-rollback on error spike" /></div><div class="flex items-center justify-between pt-2.5"><div class="flex items-center gap-2 text-[11.5px] text-[var(--fg-muted)]"><span>Hourly spend cap</span><AnimatedCost value={config().spendCap} class="font-medium text-[var(--fg)]" /></div><div class="flex items-center gap-1">{[5, 15, 50].map((cap) => (
                      <button type="button" onClick={() => setConfig((c) => ({ ...c, spendCap: cap }))} class={cn(
                          'font-mono-num cursor-pointer rounded-[5px] px-2 py-0.5 text-[11px] font-medium transition-colors duration-150',
                          config().spendCap === cap
                            ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                            : 'bg-[var(--surface)] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] hover:text-[var(--fg)]'
                        )}>${cap}</button>
                    ))}</div></div></div>
            )}{step() === 2 && (
              <div custom={direction()} variants={SLIDE_VARIANTS} class="space-y-3" style={__agStyle(null, "center")}><div class="flex items-center justify-between border-b border-[var(--hairline)] pb-2"><span class="text-[12px] font-medium text-[var(--fg)]">Deployment Manifest
                  </span><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">rev · 4a9c2e
                  </span></div><dl class="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[11.5px]"><div><dt class="text-[var(--fg-subtle)]">Environment</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{config().env}</dd></div><div><dt class="text-[var(--fg-subtle)]">Region</dt><dd class="font-mono-code mt-0.5 font-medium text-[var(--fg)]">{config().region}</dd></div><div><dt class="text-[var(--fg-subtle)]">Model</dt><dd class="mt-0.5 font-medium text-[var(--fg)]">{config().model}</dd></div><div><dt class="text-[var(--fg-subtle)]">Budget Cap</dt><dd class="mt-0.5 font-medium text-[var(--fg)]"><AnimatedCost value={config().spendCap} />/ hr
                    </dd></div></dl><div class="flex flex-wrap items-center gap-1.5 border-t border-[var(--hairline)] pt-2.5"><ShieldCheck class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />{enabledGuardrails().length > 0 ? (
                    enabledGuardrails().map((g) => (
                      <span class="rounded-[5px] bg-[var(--surface)] px-2 py-0.5 text-[11px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)]">{g}</span>
                    ))
                  ) : (
                    <span class="text-[11px] text-amber-600 dark:text-amber-400">No guardrails enabled
                    </span>
                  )}</div></div>
            )}{step() === 3 && (
              <div custom={direction()} variants={SLIDE_VARIANTS} class="flex min-h-[180px] flex-col items-center justify-center text-center" style={__agStyle(null, "center")}><DrawCheckCircle checked size={30} /><h4 class="mt-2.5 text-[13.5px] font-medium tracking-[-0.01em] text-[var(--fg)]">Agent live in {config().env}</h4><p class="mt-1 max-w-[320px] text-[11.5px] text-[var(--fg-subtle)]">Serving <span class="text-[var(--fg-muted)]">{config().model}</span>in{' '}<span class="font-mono-code text-[var(--fg-muted)]">{config().region}</span>{' '}with {enabledGuardrails().length}active guardrails.
                </p><div class="mt-4 flex items-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11.5px]"><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Workers</span><AnimatedCount value={4} class="font-medium text-[var(--fg)]" /></div><span class="h-5 w-px bg-[var(--hairline)]" /><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Latency</span><AnimatedCount value={38} suffix="ms" class="font-medium text-[var(--fg)]" /></div><span class="h-5 w-px bg-[var(--hairline)]" /><div class="text-left"><span class="block text-[10.5px] text-[var(--fg-subtle)]">Spend Cap</span><AnimatedCost value={config().spendCap} class="font-medium text-[var(--fg)]" /></div></div></div>
            )}</></div><div class="mt-3.5 flex items-center justify-between">{step() < 3 ? (
            <><Button size="sm" variant="ghost" disabled={step() === 0} onClick={() => goTo(step() - 1)}><ArrowLeft class="h-3.5 w-3.5" />Back
              </Button><Button size="sm" variant="primary" onClick={() => goTo(step() + 1)}>{step() === 2 ? (
                  <><Check class="h-3.5 w-3.5" />Deploy Agent
                  </>
                ) : (
                  <>Next
                    <ArrowRight class="h-3.5 w-3.5" /></>
                )}</Button></>
          ) : (
            <><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">dep_9f4a2c · healthy
              </span><Button size="sm" variant="secondary" onClick={handleReset}><RotateCcw class="h-3 w-3" />New Deployment
              </Button></>
          )}</div></div></>);
}

export default SegmentedFlowStepper;
