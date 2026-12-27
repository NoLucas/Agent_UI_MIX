import { ChangeDetectionStrategy, Component, DestroyRef, Input, computed, effect, inject, signal } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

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
  "OctagonX": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldAlert": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const OctagonX = "OctagonX";
const Play = "Play";
const ShieldAlert = "ShieldAlert";
interface ManagedAgent {
  id: string;
  name: string;
  task: string;
}
const HOLD_DURATION_MS = 1100;
const ACTIVE_AGENTS: ManagedAgent[] = [
  { id: 'a-1', name: 'Planner', task: 'Decomposing rollout steps' },
  { id: 'a-2', name: 'Coder', task: 'Patching checkout handler' },
  { id: 'a-3', name: 'SQL Runner', task: 'Validating migration diff' },
  { id: 'a-4', name: 'Stripe Ops', task: 'Syncing price IDs' },
  { id: 'a-5', name: 'QA Runner', task: 'Running e2e suite' },
  { id: 'a-6', name: 'Notifier', task: 'Drafting release summary' },
];

@Component({
  selector: 'ag-kill-switch-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\">@if (__ng_1()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"OctagonX\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_3())\" [innerHTML]=\"__lucideSvg(\"ShieldAlert\")\"></span> }<span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Fleet Kill Switch\n            </span></div><span [attr.class]=\"__ngsp_4()\">{{ __ngspl_4() }}</span></div>@if (__ng_6()) { <div [attr.style]=\"__ngst_7()\"><button type=\"button\" (pointerdown)=\"__ngev_8($event)\" (pointerup)=\"__ngev_9($event)\" (pointercancel)=\"__ngev_10($event)\" (keydown)=\"__ngev_11($event)\" (keyup)=\"__ngev_12($event)\" (blur)=\"__ngev_13($event)\" aria-label=\"Hold to halt 6 agents\" [attr.class]=\"__ng_14()\"><div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 origin-left bg-rose-500/18 dark:bg-rose-500/28\" [attr.style]=\"__ngst_15()\"></div>@if (__ng_16()) { <div aria-hidden=\"true\" class=\"pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-rose-500/70 dark:bg-rose-400/80\" [attr.style]=\"__ngst_17()\"></div> }<span class=\"relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18())\" [innerHTML]=\"__lucideSvg(\"OctagonX\")\"></span>@if (__ng_19()) { <span>Keep holding to confirm halt…</span> } @else { {{ __ng_20() }} }</span><span class=\"font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90\">@if (__ng_21()) { <span>{{ __ng_22() }}s</span> } @else { <span>Space</span><span class=\"text-[var(--fg-subtle)]\">1.1s</span> }</span></button><div class=\"ag-fold-grid\" [attr.data-open]=\"__ngfp_23()\"><div class=\"ag-fold-inner\"><p class=\"pt-2 text-[11px] text-[var(--fg-muted)]\">Tap ignored — press and hold 1.1s to halt active agents.\n                </p></div></div></div> } @else { <div class=\"surface-inset flex flex-wrap items-center justify-between gap-3 px-3.5 py-3\" [attr.style]=\"__ngst_24()\"><div class=\"flex min-w-0 items-start gap-2.5\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><div class=\"min-w-0\"><div class=\"flex items-center gap-2\"><span class=\"text-[12.5px] font-medium text-[var(--fg)]\">All {{ __ng_25() }}agents halted\n                    </span><span class=\"rounded-[5px] bg-rose-500/12 px-1.5 py-[0.5px] text-[10px] font-medium text-rose-700 dark:bg-rose-400/15 dark:text-rose-300\">Safeguarded\n                    </span></div><div class=\"font-mono-num mt-0.5 text-[11px] text-[var(--fg-muted)]\">Stopped at {{ __ng_26() }}· Checkpoints preserved\n                  </div></div></div><button type=\"button\" [attr.class]=\"__ngb_27()\" (click)=\"__ngev_28($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_29())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span>Resume fleet\n              </button></div> }<div class=\"mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--hairline)] pt-3 sm:grid-cols-3\">@for (agent of (__ng_30() || []); track $index; let __i_30 = $index) { <div [attr.class]=\"__ng_31(agent, __i_30)\">@if (__ng_32(agent, __i_30)) { <span class=\"h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-400 dark:bg-zinc-600\"></span> } @else { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }<div class=\"min-w-0\"><div class=\"truncate text-[11.5px] font-medium text-[var(--fg)]\">{{ __ng_33(agent, __i_30) }}</div><div class=\"truncate text-[10px] text-[var(--fg-subtle)]\">{{ __ng_34(agent, __i_30) }}</div></div></div> }</div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class KillSwitchBannerComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly rafRef: { current: any } = { current: null };
  readonly startTimeRef: { current: any } = { current: 0 };
  readonly hintTimerRef: { current: any } = { current: null };
  readonly halted = signal(false);
  readonly setHalted = (__next: any) => { if (typeof __next === 'function') this.halted.update(__next); else this.halted.set(__next); };
  readonly holding = signal(false);
  readonly setHolding = (__next: any) => { if (typeof __next === 'function') this.holding.update(__next); else this.holding.set(__next); };
  readonly progress = signal(0);
  readonly setProgress = (__next: any) => { if (typeof __next === 'function') this.progress.update(__next); else this.progress.set(__next); };
  readonly tapHint = signal(false);
  readonly setTapHint = (__next: any) => { if (typeof __next === 'function') this.tapHint.update(__next); else this.tapHint.set(__next); };
  readonly haltedAt = signal<string>('');
  readonly setHaltedAt = (__next: any) => { if (typeof __next === 'function') this.haltedAt.update(__next); else this.haltedAt.set(__next); };
  readonly stopRaf = () => {
    if (this.rafRef.current !== null) {
      window.cancelAnimationFrame(this.rafRef.current);
      this.rafRef.current = null;
    }
  };
  readonly triggerHalt = () => {
    this.stopRaf();
    this.setHolding(false);
    this.setProgress(0);
    this.setTapHint(false);
    const now = new Date();
    const formatted = now.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    this.setHaltedAt(formatted);
    this.setHalted(true);
  };
  readonly beginHold = () => {
    if (this.halted() || this.holding()) return;
    this.setTapHint(false);
    this.setHolding(true);
    this.startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - this.startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      this.setProgress(next);

      if (next >= 1) {
        this.triggerHalt();
        return;
      }
      this.rafRef.current = window.requestAnimationFrame(tick);
    };

    this.rafRef.current = window.requestAnimationFrame(tick);
  };
  readonly cancelHold = () => {
    if (!this.holding()) return;
    this.stopRaf();
    const elapsed = performance.now() - this.startTimeRef.current;
    this.setHolding(false);
    this.setProgress(0);

    if (elapsed < HOLD_DURATION_MS * 0.75) {
      this.setTapHint(true);
      if (this.hintTimerRef.current !== null) {
        window.clearTimeout(this.hintTimerRef.current);
      }
      this.hintTimerRef.current = window.setTimeout(() => {
        this.setTapHint(false);
      }, 2200);
    }
  };
  readonly handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events
    }
    this.beginHold();
  };
  readonly handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic pointer events
    }
    this.cancelHold();
  };
  readonly handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.beginHold();
    }
  };
  readonly handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.cancelHold();
    }
  };
  readonly handleResume = () => {
    this.setHalted(false);
    this.setTapHint(false);
  };
  readonly remainingSeconds = computed(() => (Math.max(0, ((1 - this.progress()) * HOLD_DURATION_MS) / 1000)));
  constructor() {
    effect((onCleanup) => {
      void ([this.stopRaf]); const __cleanup = (() => {
    return () => {
      this.stopRaf();
      if (this.hintTimerRef.current !== null) {
        window.clearTimeout(this.hintTimerRef.current);
      }
    };
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
  }
  __lucideSvg(name: string): SafeHtml {
    const nodes = __LUCIDE_ICONS[name] || [];
    const inner = nodes.map(([t, a]) => `<${t} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')} />`).join('');
    return this.__sanitizer.bypassSecurityTrustHtml(`<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`);
  }
  __ngDynIcon(ic: any): SafeHtml {
    return typeof ic === 'string' ? this.__lucideSvg(ic) : this.__sanitizer.bypassSecurityTrustHtml('');
  }
  __ngTrust(v: any): SafeHtml {
    if (v === null || v === undefined || typeof v === 'boolean') return this.__sanitizer.bypassSecurityTrustHtml('');
    if (Array.isArray(v)) return this.__sanitizer.bypassSecurityTrustHtml(v.map((x) => (x && typeof x === 'object' && '__agHtml' in x ? x.__agHtml : String(x ?? ''))).join(''));
    if (typeof v === 'object' && '__agHtml' in v) return this.__sanitizer.bypassSecurityTrustHtml(v.__agHtml);
    const s = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return this.__sanitizer.bypassSecurityTrustHtml(s);
  }
  __btnCls(v = 'secondary', sz = 'sm', extra = ''): string {
    const vCls = v === 'primary' ? 'bg-zinc-900 text-white' : v === 'ghost' ? 'text-[var(--fg-muted)] hover:bg-[var(--surface-hover)]' : v === 'danger' ? 'bg-rose-50 text-rose-700' : v === 'amber' ? 'bg-amber-50 text-amber-800' : v === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-[var(--surface)] text-[var(--fg)] shadow-[var(--shadow-hairline)]';
    const sCls = sz === 'xs' ? 'h-6 px-2 text-[11px] rounded-[6px]' : sz === 'icon' ? 'h-7 w-7 p-0 rounded-[7px]' : 'h-7 px-2.5 text-[11.5px] rounded-[7px]';
    return cn('inline-flex items-center justify-center gap-1.5 font-medium cursor-pointer select-none transition-colors', vCls, sCls, extra);
  }
  __ngswCls(checked: boolean): string {
    return cn('relative inline-flex h-[20px] w-[35px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors', checked ? 'bg-sky-500 justify-end' : 'bg-zinc-200 justify-start');
  }
  __copyText(txt: string): void {
    navigator?.clipboard?.writeText?.(txt);
    this.__copiedKey.set(txt);
    setTimeout(() => { if (this.__copiedKey() === txt) this.__copiedKey.set(null); }, 1500);
  }
  __ng_0() { return (cn(
          'surface-frame flex flex-col p-5 transition-shadow duration-200',
          this.halted() && 'card-state-failed',
          this.className
        )); }
  __ng_1() { return (this.halted()); }
  __ngic_2() { return "h-3.5 w-3.5 text-rose-500"; }
  __ngic_3() { return "h-3.5 w-3.5 text-amber-500"; }
  __ngsp_4() { return __statusPillMeta(this.halted() ? 'stopped' : 'running').cls; }
  __ngspl_4() { return __statusPillMeta(this.halted() ? 'stopped' : 'running').label; }
  __ng_6() { return (!this.halted()); }
  __ngst_7() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }); }
  __ngev_8($event: any) { return (this.handlePointerDown)($event); }
  __ngev_9($event: any) { return (this.handlePointerUp)($event); }
  __ngev_10($event: any) { return (this.cancelHold)($event); }
  __ngev_11($event: any) { return (this.handleKeyDown)($event); }
  __ngev_12($event: any) { return (this.handleKeyUp)($event); }
  __ngev_13($event: any) { return (this.cancelHold)($event); }
  __ng_14() { return (cn(
                  'group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[8px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 focus-visible:ring-2 focus-visible:ring-rose-500/40',
                  this.holding()
                    ? 'scale-[0.992] bg-rose-500/[0.06] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.34)]'
                    : 'bg-[var(--surface-subtle)] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.2)] hover:bg-rose-500/[0.04] hover:shadow-[inset_0_0_0_1px_rgba(225,29,72,0.3)]'
                )); }
  __ngst_15() { return __agStyle({
                    transform: `scaleX(${this.progress()})`,
                    transition: this.holding() ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }, null); }
  __ng_16() { return (this.holding() && this.progress() > 0.01); }
  __ngst_17() { return __agStyle({ left: `${this.progress() * 100}%` }, null); }
  __ngic_18() { return "h-3.5 w-3.5 shrink-0"; }
  __ng_19() { return (this.holding()); }
  __ng_20() { return (`Hold to halt ${ACTIVE_AGENTS.length} agents`); }
  __ng_21() { return (this.holding()); }
  __ng_22() { return (this.remainingSeconds().toFixed(1)); }
  __ngfp_23() { return (this.tapHint()) ? 'true' : 'false'; }
  __ngst_24() { return __agStyle(null, { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE_OUT_FAST } }); }
  __ng_25() { return (ACTIVE_AGENTS.length); }
  __ng_26() { return (this.haltedAt()); }
  __ngb_27() { return this.__btnCls("primary", "sm", ""); }
  __ngev_28($event: any) { return (this.handleResume)($event); }
  __ngic_29() { return "h-3 w-3"; }
  __ng_30() { return (ACTIVE_AGENTS); }
  __ng_31(agent: any, __i_30: any) { return (cn(
                'flex items-center gap-2 py-0.5 transition-opacity duration-200',
                this.halted() && 'opacity-55'
              )); }
  __ng_32(agent: any, __i_30: any) { return (this.halted()); }
  __ng_33(agent: any, __i_30: any) { return (agent.name); }
  __ng_34(agent: any, __i_30: any) { return (this.halted() ? 'Suspended' : agent.task); }
}
