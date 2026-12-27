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
  "KeyRound": [["circle",{"cx":"12","cy":"12","r":"8"}]],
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
const KeyRound = (p: { class?: string; size?: number; style?: any }) => <__LucideSvg name="KeyRound" class={p.class} size={p.size} style={p.style} />;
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
type VerifyStatus = 'idle' | 'verifying' | 'error' | 'verified';
const CODE_LENGTH = 6;
const VALID_CODE = '424242';

export function OtpVerificationInput(__props: Record<string, any> = {}): JSX.Element {
  const className = () => __props.class ?? __props['class' + 'Name'] ?? ('');
  const uid = createUniqueId().replace(/:/g, '');
  const inputRefs: { current: any } = { current: [] };
  const verifyTimerRef: { current: any } = { current: null };
  const autofillTimersRef: { current: any } = { current: [] };
  const focusRafRef: { current: any } = { current: 0 };
  const [digits, setDigits] = createSignal<string[]>(() => Array(CODE_LENGTH).fill(''));
  const [status, setStatus] = createSignal<VerifyStatus>('idle');
  const [shakeCount, setShakeCount] = createSignal(0);
  const clearTimers = () => {
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
    }
    autofillTimersRef.current.forEach((id) => window.clearTimeout(id));
    autofillTimersRef.current = [];
    if (focusRafRef.current) {
      window.cancelAnimationFrame(focusRafRef.current);
      focusRafRef.current = 0;
    }
  };
  const verifyCode = (code: string) => {
      clearTimers();
      setStatus('verifying');

      verifyTimerRef.current = window.setTimeout(() => {
        if (code === VALID_CODE) {
          setStatus('verified');
        } else {
          setStatus('error');
          setShakeCount((prev) => prev + 1);
          focusRafRef.current = window.requestAnimationFrame(() => {
            inputRefs.current[CODE_LENGTH - 1]?.focus();
            inputRefs.current[CODE_LENGTH - 1]?.select();
          });
        }
        verifyTimerRef.current = null;
      }, 280);
    };
  const commitDigits = (next: string[], focusIdx?: number) => {
      setDigits(next);
      if (status() === 'error') {
        setStatus('idle');
      }

      if (typeof focusIdx === 'number') {
        const clamped = Math.max(0, Math.min(CODE_LENGTH - 1, focusIdx));
        inputRefs.current[clamped]?.focus();
      }

      if (next.every((d) => d.length === 1)) {
        verifyCode(next.join(''));
      }
    };
  const handleChange = (index: number, raw: string) => {
    if (status() === 'verifying' || status() === 'verified') return;
    const numeric = raw.replace(/\D/g, '');
    if (!numeric) {
      const next = [...digits()];
      next[index] = '';
      setDigits(next);
      if (status() === 'error') setStatus('idle');
      return;
    }

    const next = [...digits()];
    if (numeric.length > 1) {
      const chars = numeric.slice(0, CODE_LENGTH - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      const nextFocus = Math.min(CODE_LENGTH - 1, index + chars.length);
      commitDigits(next, nextFocus);
      return;
    }

    next[index] = numeric;
    const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
    commitDigits(next, nextFocus);
  };
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (status() === 'verifying' || status() === 'verified') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...digits()];
      if (next[index] !== '') {
        next[index] = '';
        setDigits(next);
        if (status() === 'error') setStatus('idle');
      } else if (index > 0) {
        next[index - 1] = '';
        setDigits(next);
        if (status() === 'error') setStatus('idle');
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
      return;
    }

    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
      return;
    }

    if (/^[0-9]$/.test(e.key) && digits()[index] === e.key) {
      e.preventDefault();
      const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
      commitDigits([...digits()], nextFocus);
    }
  };
  const handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    if (status() === 'verifying' || status() === 'verified') return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;

    const startIndex = pasted.length >= CODE_LENGTH ? 0 : index;
    const next = [...digits()];
    const chars = pasted.slice(0, CODE_LENGTH - startIndex).split('');
    chars.forEach((ch, offset) => {
      next[startIndex + offset] = ch;
    });
    const lastIdx = Math.min(CODE_LENGTH - 1, startIndex + chars.length - 1);
    commitDigits(next, lastIdx);
  };
  const handleClear = () => {
    clearTimers();
    setDigits(Array(CODE_LENGTH).fill(''));
    setStatus('idle');
    focusRafRef.current = window.requestAnimationFrame(() => {
      inputRefs.current[0]?.focus();
    });
  };
  const handleDemoFill = () => {
    if (status() === 'verifying' || status() === 'verified') return;
    clearTimers();
    setStatus('idle');
    const empty = Array(CODE_LENGTH).fill('');
    setDigits(empty);

    VALID_CODE.split('').forEach((char, idx) => {
      const id = window.setTimeout(() => {
        setDigits((prev) => {
          const next = [...prev];
          next[idx] = char;
          return next;
        });
        inputRefs.current[idx]?.focus();
        if (idx === CODE_LENGTH - 1) {
          verifyCode(VALID_CODE);
        }
      }, idx * 45);
      autofillTimersRef.current.push(id);
    });
  };
  const hasAnyDigit = createMemo(() => (digits().some((d) => d !== '')));
  createEffect(() => {
    void ([clearTimers]); const __cleanup = (() => {
    return () => clearTimers();
  })();
    if (typeof __cleanup === 'function') onCleanup(__cleanup);
  });
  return (<><div class={cn('surface-frame flex flex-col p-5', className())}><div class="mb-3.5 flex items-center justify-between gap-2"><div class="flex items-center gap-2"><KeyRound class="h-3.5 w-3.5 text-[var(--fg-muted)]" /><span class="text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]">Device Pairing Code
            </span></div><span class="font-mono-code rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[10.5px] text-[var(--fg-subtle)]">runner-studio-01
          </span></div><>{status() !== 'verified' ? (
            <div class="space-y-3" style={__agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER })}><p class="text-[12px] leading-[1.45] text-[var(--fg-muted)]">Enter the 6-digit pairing code shown on your local agent daemon to authorize this device.
              </p><div class="flex items-center justify-center gap-1.5 py-1" style={__agStyle(null, shakeCount() > 0 && status() === 'error'
                    ? { x: [0, -7, 6, -4, 3, -1, 0] }
                    : { x: 0 })}>{digits().map((digit, idx) => (
                  <>{idx === 3 && (
                      <span aria-hidden="true" class="mx-0.5 h-[1.5px] w-2 rounded-full bg-[var(--hairline-strong)]" />
                    )}<input ref={(__el: any) => { const __r: any = ((el) => {
                        inputRefs.current[idx] = el;
                      }); if (typeof __r === 'function') __r(__el); else if (__r) __r.current = __el; }} type="text" inputMode="numeric" autoComplete={idx === 0 ? 'one-time-code' : 'off'} maxLength={1} value={digit} disabled={status() === 'verifying'} onInput={(e) => handleChange(idx, e.target.value)} onKeyDown={(e) => handleKeyDown(idx, e)} onPaste={(e) => handlePaste(idx, e)} onFocus={(e) => e.currentTarget.select()} aria-label={`Pairing code digit ${idx + 1} of ${CODE_LENGTH}`} class={cn(
                        'font-mono-num h-11 w-9.5 rounded-[8px] text-center text-[16px] font-medium transition-[background-color,box-shadow,color] duration-150 outline-none sm:w-10',
                        status() === 'error'
                          ? 'bg-rose-500/[0.06] text-rose-700 shadow-[0_0_0_1px_rgba(225,29,72,0.38)] focus:shadow-[0_0_0_1.5px_rgba(225,29,72,0.55),0_0_0_3px_rgba(225,29,72,0.12)] dark:bg-rose-500/12 dark:text-rose-300'
                          : digit
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline-strong)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                      )} /></>
                ))}</div><div class="flex min-h-[22px] items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px]"><>{status() === 'verifying' ? (
                    <span class="inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400" style={__agStyle(null, { opacity: 1, transition: { duration: 0.14 } })}><RaySpinner size={12} /><ShimmerText active>Verifying handshake…</ShimmerText></span>
                  ) : status() === 'error' ? (
                    <span class="font-medium text-rose-600 dark:text-rose-400" style={__agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      })}>Invalid code — expected{' '}<span class="font-mono-num">{VALID_CODE}</span></span>
                  ) : (
                    <span class="text-[var(--fg-subtle)]" style={__agStyle(null, { opacity: 1, transition: { duration: 0.14 } })}>Demo code:{' '}<button type="button" onClick={handleDemoFill} class="font-mono-num cursor-pointer rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35">{VALID_CODE}</button></span>
                  )}</>{hasAnyDigit() && status() !== 'verifying' && (
                  <button type="button" onClick={handleClear} class="cursor-pointer text-[11px] font-medium text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 rounded-[4px]">Clear
                  </button>
                )}</div></div>
          ) : (
            <div class="relative flex flex-col items-center overflow-hidden rounded-[9px] bg-emerald-500/[0.06] px-4 py-5 text-center ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]" style={__agStyle(null, { opacity: 1, scale: 1, y: 0, transition: TRANSITION_ENTER })}><span class="ui-bar-shine pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-emerald-500/40" /><DrawCheckCircle checked size={34} class="mb-2.5 !bg-emerald-600 dark:!bg-emerald-500" /><div class="text-[13px] font-medium text-emerald-800 dark:text-emerald-200">Device paired securely
              </div><div class="font-mono-code mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80">code 424-242 · mTLS session active
              </div><Button size="xs" variant="secondary" onClick={handleClear} class="mt-3.5"><RotateCcw class="h-2.5 w-2.5" />Pair another
              </Button></div>
          )}</></div></>);
}

export default OtpVerificationInput;
