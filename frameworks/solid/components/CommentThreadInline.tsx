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
  "Check": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "CornerDownLeft": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitBranch": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "GitPullRequest": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MessageSquare": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Send": [["circle",{"cx":"12","cy":"12","r":"8"}]]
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
const CornerDownLeft = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="CornerDownLeft" class={p.class} size={p.size} style={p.style} />;
const GitBranch = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="GitBranch" class={p.class} size={p.size} style={p.style} />;
const GitPullRequest = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="GitPullRequest" class={p.class} size={p.size} style={p.style} />;
const MessageSquare = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="MessageSquare" class={p.class} size={p.size} style={p.style} />;
const RotateCcw = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="RotateCcw" class={p.class} size={p.size} style={p.style} />;
const Send = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="Send" class={p.class} size={p.size} style={p.style} />;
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
interface ThreadComment {
  id: string;
  author: string;
  role: 'human' | 'agent';
  body: string;
  timestamp: string;
  commitRef?: string;
}
const INITIAL_COMMENTS: ThreadComment[] = [
  {
    id: 'c-1',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Switched fixed retry sleep to capped exponential backoff (12s max) while preserving upstream Retry-After headers.',
    timestamp: '2m ago',
    commitRef: 'a4c91e',
  },
  {
    id: 'c-2',
    author: 'You',
    role: 'human',
    body: 'Should we add full jitter so concurrent workers do not synchronize after an upstream blip?',
    timestamp: '1m ago',
  },
  {
    id: 'c-3',
    author: 'Refactor Agent',
    role: 'agent',
    body: 'Good call — uniform jitter in [0, delay] removes retry spikes. Ready to patch if you want a 15% floor.',
    timestamp: '42s ago',
  },
];
const QUICK_REPLIES = [
  'Add a 15% jitter floor and push',
  'Cap max delay at 8s instead',
  'Looks solid, keep as-is',
];
function buildAgentReply(input: string): { body: string; commitRef?: string; patchedLine?: string } {
  const lower = input.toLowerCase();
  if (lower.includes('floor') || lower.includes('jitter') || lower.includes('15%')) {
    return {
      body: 'Applied 15% floor to full jitter (0.15 * cap + random * 0.85 * cap) and re-ran retry unit specs — all 18 passing.',
      commitRef: 'd8f20b',
      patchedLine: '  const delay = Math.round(cap * (0.15 + Math.random() * 0.85));',
    };
  }
  if (lower.includes('8s') || lower.includes('cap') || lower.includes('max')) {
    return {
      body: 'Lowered maxJitterMs ceiling from 12_000ms to 8_000ms and updated the timeout assertion in retry.test.ts.',
      commitRef: 'e17b4a',
      patchedLine: '  const cap = Math.min(baseMs * 2 ** attempt, 8_000);',
    };
  }
  if (lower.includes('lgtm') || lower.includes('ship') || lower.includes('solid') || lower.includes('good')) {
    return {
      body: 'Marked ready for merge — CI checks are green and no other call sites reference linearBackoff.',
    };
  }
  return {
    body: 'Noted — updated src/net/retry.ts accordingly and verified zero regressions across the retry test suite.',
    commitRef: 'f30a9c',
  };
}

export function CommentThreadInline(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const replyTimerRef: { current: any } = { current: null };
  const [comments, setComments] = createSignal<ThreadComment[]>(INITIAL_COMMENTS);
  const [draft, setDraft] = createSignal('');
  const [agentThinking, setAgentThinking] = createSignal(false);
  const [resolved, setResolved] = createSignal(false);
  const [highlightedLine, setHighlightedLine] = createSignal('  const delay = Math.min(baseMs * 2 ** attempt, maxJitterMs);');
  const submitReply = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || agentThinking()) return;

    const userComment: ThreadComment = {
      id: `u-${Date.now()}`,
      author: 'You',
      role: 'human',
      body: trimmed,
      timestamp: 'Just now',
    };

    setComments((prev) => [...prev, userComment]);
    setDraft('');
    setAgentThinking(true);

    replyTimerRef.current = window.setTimeout(() => {
      const reply = buildAgentReply(trimmed);
      if (reply.patchedLine) {
        setHighlightedLine(reply.patchedLine);
      }
      setComments((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          author: 'Refactor Agent',
          role: 'agent',
          body: reply.body,
          timestamp: 'Just now',
          commitRef: reply.commitRef,
        },
      ]);
      setAgentThinking(false);
      replyTimerRef.current = null;
    }, 740);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReply(draft());
  };
  createEffect(() => {
    void ([]); const __cleanup = (() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3 flex flex-wrap items-center justify-between gap-2"><div class="flex min-w-0 items-center gap-2"><GitPullRequest class="h-3.5 w-3.5 shrink-0 text-[var(--fg-muted)]" /><span class="truncate text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">PR #418 · Retry backoff
            </span><span class="font-mono-code hidden rounded-full bg-[var(--surface-muted)] px-2 py-[1px] text-[10.5px] text-[var(--fg-muted)] sm:inline-block">src/net/retry.ts:66
            </span></div><div class="flex items-center gap-1.5">{resolved() ? (
              <Button size="xs" variant="secondary" onClick={() => setResolved(false)}><RotateCcw class="h-3 w-3" />Reopen
              </Button>
            ) : (
              <Button size="xs" variant="secondary" onClick={() => setResolved(true)}><Check class="h-3 w-3" />Resolve thread
              </Button>
            )}</div></div><div class="surface-inset overflow-hidden rounded-[10px] shadow-[var(--shadow-hairline)]"><div class="flex items-center justify-between border-b border-[var(--hairline)] px-3 py-1.5 text-[10.5px] text-[var(--fg-subtle)]"><span class="font-mono-code text-[var(--fg-muted)]">src/net/retry.ts</span><div class="flex items-center gap-1.5"><span class="font-mono-num">L64–67</span><CopyMorphButton text={highlightedLine().trim()} size="xs" /></div></div><div class="font-mono-code overflow-x-auto py-1.5 text-[11px] leading-[1.55]"><div class="flex gap-3 px-3 text-[var(--fg-subtle)]"><span class="font-mono-num w-4 shrink-0 text-right opacity-55">65</span><span class="whitespace-pre">const baseMs = opts.baseDelayMs ?? 250;</span></div><div class="flex gap-3 bg-emerald-500/[0.08] px-3 text-emerald-900 dark:bg-emerald-400/10 dark:text-emerald-200"><span class="font-mono-num w-4 shrink-0 text-right text-emerald-600 dark:text-emerald-400">+
              </span><span class="whitespace-pre">{highlightedLine()}</span></div><div class="flex gap-3 px-3 text-[var(--fg-subtle)]"><span class="font-mono-num w-4 shrink-0 text-right opacity-55">67</span><span class="whitespace-pre">await sleep(retryAfterMs ?? delay);</span></div></div></div><FoldPanel open={resolved()}><div class="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-emerald-500/[0.06] px-3 py-2.5 shadow-[inset_0_0_0_0.5px_rgba(16,185,129,0.24)] dark:bg-emerald-400/[0.07]"><div class="flex items-center gap-2 text-[12px]"><DrawCheckCircle checked={resolved()} size={16} class="data-[checked=true]:bg-emerald-500" /><span class="font-medium text-emerald-900 dark:text-emerald-200">Thread resolved
              </span><span class="text-[11px] text-[var(--fg-subtle)]">· {comments().length}comments collapsed
              </span></div><Button size="xs" variant="ghost" onClick={() => setResolved(false)}><RotateCcw class="h-3 w-3" />Reopen
            </Button></div></FoldPanel><FoldPanel open={!resolved()}><div class="mt-3.5"><div class="space-y-3 border-l border-[var(--hairline-strong)] pl-3.5"><>{comments().map((comment) => {
                  const isAgent = comment.role === 'agent';
                  return (
                    <div class="group" style={__agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.2, ease: EASE_OUT_FAST },
                      })}><div class="flex flex-wrap items-center gap-1.5 text-[11.5px]">{isAgent ? (
                          <ToolBadgeCluster tools={['code']} size="xs" withTooltips={false} />
                        ) : (
                          <span class="inline-flex h-[15px] w-[15px] items-center justify-center rounded-full bg-zinc-900 text-[8.5px] font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950">Y
                          </span>
                        )}<span class="font-medium text-[var(--fg)]">{comment.author}</span>{comment.commitRef && (
                          <span class="font-mono-code inline-flex items-center gap-0.5 rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[0.5px] text-[10px] text-[var(--fg-muted)]"><GitBranch class="h-2.5 w-2.5" />{comment.commitRef}</span>
                        )}<span class="text-[10.5px] text-[var(--fg-subtle)]">· {comment.timestamp}</span></div><p class="mt-1 text-[12px] leading-[1.5] text-[var(--fg-muted)]">{comment.body}</p></div>
                  );
                })}</><>{agentThinking() && (
                  <div class="flex items-center gap-2 text-[11.5px]" style={__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })}><RaySpinner size={12} class="text-sky-500" /><ShimmerText>Refactor Agent is updating the patch…</ShimmerText></div>
                )}</></div><div class="mt-3 flex flex-wrap items-center gap-1.5">{QUICK_REPLIES.map((prompt) => (
                <button type="button" disabled={agentThinking()} onClick={() => submitReply(prompt)} class="cursor-pointer rounded-full bg-[var(--surface-subtle)] px-2.5 py-1 text-[10.5px] text-[var(--fg-muted)] shadow-[var(--shadow-hairline)] transition-colors duration-150 hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-45">{prompt}</button>
              ))}</div><form onSubmit={handleSubmit} class="mt-2.5 flex items-center gap-1.5"><div class="relative flex flex-1 items-center"><MessageSquare class="pointer-events-none absolute left-2.5 h-3 w-3 text-[var(--fg-subtle)]" /><input type="text" value={draft()} onInput={(e) => setDraft(e.target.value)} disabled={agentThinking()} placeholder="Reply to Refactor Agent…" aria-label="Reply to review thread" class="h-8 w-full rounded-[8px] bg-[var(--surface-subtle)] pr-9 pl-7 text-[12px] text-[var(--fg)] shadow-[var(--shadow-hairline)] transition-shadow duration-150 placeholder:text-[var(--fg-subtle)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1px_rgba(14,165,233,0.45)] focus:outline-none disabled:opacity-60" /><span class="pointer-events-none absolute right-2 hidden sm:inline-flex"><Kbd><CornerDownLeft class="h-2.5 w-2.5" /></Kbd></span></div><Button type="submit" size="md" variant="primary" disabled={agentThinking() || draft().trim().length === 0}><Send class="h-3 w-3" />Reply
              </Button></form></div></FoldPanel></div></>);
}

export default CommentThreadInline;
