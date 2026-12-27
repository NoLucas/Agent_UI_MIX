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
function formatDuration(sec?: number): string {
  if (sec === undefined || sec === null) return '0s';
  const s = Math.max(0, Math.floor(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}m ${rem.toString().padStart(2, '0')}s`;
}
function defaultFormatCost(usd?: number): string { return usd === undefined ? '$0.00' : `$${usd.toFixed(2)}`; }
function __statusPillMeta(status?: string) {
  const s = status ?? 'queued';
  const cls = s === 'running' ? 'bg-sky-500/[0.08] text-sky-600' : s === 'done' ? 'bg-emerald-500/[0.09] text-emerald-700' : s === 'needs-you' ? 'bg-amber-500/[0.12] text-amber-700' : s === 'failed' ? 'bg-rose-500/[0.1] text-rose-600' : 'bg-zinc-500/[0.08] text-zinc-600';
  const label = s === 'running' ? 'Running' : s === 'done' ? 'Done' : s === 'needs-you' ? 'Needs you' : s === 'failed' ? 'Failed' : s === 'stopped' ? 'Stopped' : 'Queued';
  return { cls: cn('inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium leading-4 whitespace-nowrap select-none', cls), label };
}
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Braces": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronRight": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Code2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ListTree": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};

function __LucideSvg(props: { name: string; class?: string; size?: number; style?: any }) {
  const nodes = () => __LUCIDE_ICONS[props.name] || [];
  return (
    <svg viewBox="0 0 24 24" width={props.size ?? 16} height={props.size ?? 16} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class={props.class} style={props.style} aria-hidden="true">
      {nodes().map(([tag, attrs]) => <Dynamic component={tag} {...attrs} />)}
    </svg>
  );
}
const Braces = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Braces" class={p.class} size={p.size} style={p.style} />;
const ChevronRight = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ChevronRight" class={p.class} size={p.size} style={p.style} />;
const Code2 = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Code2" class={p.class} size={p.size} style={p.style} />;
const ListTree = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="ListTree" class={p.class} size={p.size} style={p.style} />;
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
interface AuditIssue {
  id: string;
  severity: 'medium' | 'low';
  file: string;
  line: number;
  note: string;
}
interface AuditPayload {
  schema: string;
  verdict: 'approved_with_notes';
  confidence: number;
  summary: string;
  issues: AuditIssue[];
  strict_mode: boolean;
  latency_ms: number;
}
type ViewMode = 'formatted' | 'json';
const PAYLOAD: AuditPayload = {
  schema: 'AuditSummaryV2',
  verdict: 'approved_with_notes',
  confidence: 0.94,
  summary: 'Idempotency keys are enforced across checkout routes; two non-blocking retry edge cases noted.',
  issues: [
    {
      id: 'ISS-14',
      severity: 'medium',
      file: 'src/billing/webhook.ts',
      line: 84,
      note: 'Add jitter to exponential retry backoff to prevent burst contention.',
    },
    {
      id: 'ISS-19',
      severity: 'low',
      file: 'src/billing/prorate.ts',
      line: 41,
      note: 'Round intermediate cents explicitly before currency formatting.',
    },
  ],
  strict_mode: true,
  latency_ms: 412,
};
const RAW_JSON = JSON.stringify(PAYLOAD, null, 2);
function renderJsonLine(line: string): React.ReactNode {
  const keyMatch = line.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
  if (keyMatch) {
    const [, indent, key, colon, rest] = keyMatch;
    return (
      <><span>{indent}</span><span class="text-zinc-800 dark:text-zinc-200">{key}</span><span class="text-[var(--fg-subtle)]">{colon}</span>{renderJsonValue(rest)}</>
    );
  }
  return <span class="text-[var(--fg-subtle)]">{line}</span>;
}
function renderJsonValue(val: string): React.ReactNode {
  const trimmed = val.trim();
  const hasComma = trimmed.endsWith(',');
  const core = hasComma ? trimmed.slice(0, -1) : trimmed;
  const trailing = hasComma ? ',' : '';

  if (core.startsWith('"') && core.endsWith('"')) {
    return (
      <><span class="text-emerald-700 dark:text-emerald-400">{core}</span><span class="text-[var(--fg-subtle)]">{trailing}</span></>
    );
  }
  if (core === 'true' || core === 'false' || core === 'null') {
    return (
      <><span class="text-amber-700 dark:text-amber-400">{core}</span><span class="text-[var(--fg-subtle)]">{trailing}</span></>
    );
  }
  if (/^-?\d+(\.\d+)?$/.test(core)) {
    return (
      <><span class="text-sky-700 dark:text-sky-400">{core}</span><span class="text-[var(--fg-subtle)]">{trailing}</span></>
    );
  }
  return <span class="text-[var(--fg-subtle)]">{val}</span>;
}

export function StructuredOutputViewer(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const [view, setView] = createSignal<ViewMode>('formatted');
  const [expandedIssue, setExpandedIssue] = createSignal<string | null>('ISS-14');
  const jsonLines = createMemo(() => (RAW_JSON.split('\n')));
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex flex-wrap items-center justify-between gap-2"><div class="flex items-center gap-2"><Braces class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Structured Output
            </span><Tooltip content="Validated against Zod schema AuditSummaryV2 (strict)"><span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/[0.09] px-2 py-[2px] text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400"><AnimatedCheck class="h-2.5 w-2.5" />Schema valid
              </span></Tooltip></div><CopyMorphButton text={RAW_JSON} label="Copy JSON" copiedLabel="Copied" size="sm" class="bg-[var(--surface)] shadow-[var(--shadow-hairline)]" /></div><div class="mb-3 flex items-center justify-between gap-2"><div role="tablist" aria-label="Output format" class="inline-flex items-center rounded-[9px] bg-[var(--surface-muted)] p-[3px] shadow-[var(--shadow-hairline)]">{(
              [
                { id: 'formatted', label: 'Formatted', Icon: ListTree },
                { id: 'json', label: 'Raw JSON', Icon: Code2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = view() === id;
              return (
                <button role="tab" type="button" aria-selected={active} onClick={() => setView(id)} class={cn(
                    'relative inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    active ? 'text-[var(--fg)]' : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )}>{active && (
                    <span class="absolute inset-0 rounded-[7px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]" />
                  )}<Dynamic component={Icon} class="relative z-10 h-3 w-3" /><span class="relative z-10">{label}</span></button>
              );
            })}</div><span class="font-mono-num text-[11px] text-[var(--fg-subtle)]">{PAYLOAD.schema}· {PAYLOAD.latency_ms}ms
          </span></div><div class="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]"><>{view() === 'formatted' ? (
              <div class="divide-y divide-[var(--hairline)] text-[12px]" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })}><div class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"><div class="flex items-center gap-2"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">verdict</span><span class="font-mono-code rounded-[5px] bg-emerald-500/[0.09] px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400">{PAYLOAD.verdict}</span></div><div class="flex items-center gap-2"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">confidence</span><div class="flex items-center gap-1.5"><div class="h-[4px] w-14 overflow-hidden rounded-full bg-[var(--surface-muted)]"><div class="h-full rounded-full bg-emerald-500/80 dark:bg-emerald-400/80" style={__agStyle({ width: `${Math.round(PAYLOAD.confidence * 100)}%` }, null)} /></div><span class="font-mono-num text-[11.5px] font-medium text-[var(--fg)]">{PAYLOAD.confidence.toFixed(2)}</span></div></div></div><div class="px-3.5 py-2.5"><div class="mb-1 flex items-center justify-between"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">summary</span><span class="font-mono-code text-[10px] text-[var(--fg-subtle)]">string</span></div><p class="leading-[1.5] text-[var(--fg)]">{PAYLOAD.summary}</p></div><div><div class="flex items-center justify-between px-3.5 pt-2.5 pb-1.5"><span class="font-mono-code text-[11px] text-[var(--fg-subtle)]">issues</span><span class="font-mono-code text-[10px] text-[var(--fg-subtle)]">Issue[{PAYLOAD.issues.length}]
                    </span></div><div>{PAYLOAD.issues.map((issue, idx) => {
                      const isOpen = expandedIssue() === issue.id;
                      return (
                        <div class={cn(idx > 0 && 'surface-hairline-row')}><button type="button" aria-expanded={isOpen} onClick={() => setExpandedIssue(isOpen ? null : issue.id)} class="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors duration-150 hover:bg-[var(--surface-hover)]/60"><div class="flex min-w-0 items-center gap-2"><ChevronRight class={cn(
                                  'h-3 w-3 shrink-0 text-[var(--fg-subtle)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]',
                                  isOpen && 'rotate-90'
                                )} /><span class={cn(
                                  'rounded-[4px] px-1.5 py-[1px] text-[10px] font-medium uppercase tracking-[0.02em]',
                                  issue.severity === 'medium'
                                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                                    : 'bg-zinc-500/10 text-zinc-600 dark:bg-zinc-400/12 dark:text-zinc-400'
                                )}>{issue.severity}</span><span class="font-mono-code truncate text-[11px] text-[var(--fg)]">{issue.file}<span class="text-[var(--fg-subtle)]">:{issue.line}</span></span></div><span class="font-mono-code shrink-0 text-[10.5px] text-[var(--fg-subtle)]">{issue.id}</span></button><FoldPanel open={isOpen}><p class="bg-[var(--surface)]/55 px-3.5 py-2 pl-8 text-[11.5px] leading-[1.5] text-[var(--fg-muted)]">{issue.note}</p></FoldPanel></div>
                      );
                    })}</div></div><div class="flex items-center justify-between px-3.5 py-2 text-[11px]"><span class="font-mono-code text-[var(--fg-subtle)]">strict_mode:{' '}<span class="text-amber-700 dark:text-amber-400">{String(PAYLOAD.strict_mode)}</span></span><span class="font-mono-num text-[var(--fg-subtle)]">7 fields · 184 tok</span></div></div>
            ) : (
              <div class="max-h-[268px] overflow-auto px-3 py-2.5" style={__agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT_FAST } })}><pre class="font-mono-code text-[11px] leading-[1.6]">{jsonLines().map((line, i) => (
                    <div class="flex gap-3"><span class="font-mono-num w-5 shrink-0 select-none text-right text-[10px] text-[var(--fg-subtle)] opacity-60">{i + 1}</span><span class="whitespace-pre">{renderJsonLine(line)}</span></div>
                  ))}</pre></div>
            )}</></div></div></>);
}

export default StructuredOutputViewer;
