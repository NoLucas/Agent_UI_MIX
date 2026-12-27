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
const __LUCIDE_ICONS: Record<string, Array<[string, Record<string, string>]>> = {
  "Database": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Trash2": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Database = "Database";
const RotateCcw = "RotateCcw";
const Trash2 = "Trash2";
interface CacheBucket {
  id: string;
  label: string;
  sizeMb: number;
  entries: number;
}
const HOLD_DURATION_MS = 1000;
const CACHE_BUCKETS: CacheBucket[] = [
  { id: 'kv', label: 'KV Embeddings', sizeMb: 248, entries: 860 },
  { id: 'tools', label: 'Tool Outputs', sizeMb: 112, entries: 410 },
  { id: 'prompts', label: 'Prompt Prefix', sizeMb: 58, entries: 150 },
];
const TOTAL_MB = CACHE_BUCKETS.reduce((acc, b) => acc + b.sizeMb, 0);
const TOTAL_ENTRIES = CACHE_BUCKETS.reduce((acc, b) => acc + b.entries, 0);

@Component({
  selector: 'ag-hold-to-confirm-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Database\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg-strong)]\">Agent Runtime Cache\n            </span></div><span [attr.class]=\"__ng_2()\"><span class=\"font-mono-num\">{{ __ngnum_3() }}</span></span></div><div class=\"surface-inset mb-3.5 grid grid-cols-3 divide-x divide-[var(--hairline)] overflow-hidden rounded-[10px]\">@for (bucket of (__ng_4() || []); track $index; let __i_4 = $index) { <div class=\"px-3 py-2\"><div class=\"truncate text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_5(bucket, __i_4) }}</div><div class=\"font-mono-num mt-0.5 text-[12px] font-medium text-[var(--fg-strong)]\"><span class=\"font-mono-num\">{{ __ngnum_6(bucket, __i_4) }}</span></div></div> }</div>@if (__ng_7()) { <div class=\"space-y-2.5\" [attr.style]=\"__ngst_8()\"><button type=\"button\" (pointerdown)=\"__ngev_9($event)\" (pointerup)=\"__ngev_10($event)\" (pointercancel)=\"__ngev_11($event)\" (keydown)=\"__ngev_12($event)\" (keyup)=\"__ngev_13($event)\" (blur)=\"__ngev_14($event)\" aria-label=\"Hold 1 second to purge agent cache\" [attr.class]=\"__ng_15()\"><div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 origin-left bg-rose-500/[0.16] will-change-transform dark:bg-rose-500/[0.26]\" [attr.style]=\"__ngst_16()\"></div><div aria-hidden=\"true\" class=\"pointer-events-none absolute inset-0 border-r-[1.5px] border-rose-500/75 transition-opacity duration-100 will-change-transform dark:border-rose-400/85\" [attr.style]=\"__ngst_17()\"></div><span class=\"relative z-10 flex items-center gap-2 text-[12.5px] font-medium text-rose-700 dark:text-rose-300\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_18())\" [innerHTML]=\"__lucideSvg(\"Trash2\")\"></span><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_19() }}</span></span><span class=\"font-mono-num relative z-10 flex items-center gap-1.5 text-[11px] font-medium text-rose-600/90 dark:text-rose-300/90\">@if (__ng_20()) { <span>{{ __ng_21() }}%</span><span class=\"text-rose-500/60\">·</span><span>{{ __ng_22() }}s</span> } @else { <span>Space</span> }</span></button><div class=\"flex min-h-[16px] items-center justify-between text-[11px]\">@if (__ng_23()) { <span class=\"font-medium text-amber-700 dark:text-amber-300\" [attr.style]=\"__ngst_24()\">Released early — hold continuously for 1.0s to confirm\n                    </span> } @else { <span class=\"font-mono-num text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_25()\">Clears {{ __ng_26() }}cached items · Release anytime to cancel\n                    </span> }</div></div> } @else { <div class=\"flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-emerald-500/[0.07] py-1.5 pr-1.5 pl-3.5 ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]\" [attr.style]=\"__ngst_27()\"><div class=\"flex min-w-0 items-center gap-2.5 py-1\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><div class=\"min-w-0\"><div class=\"text-[12.5px] font-medium text-emerald-800 dark:text-emerald-200\">Agent cache purged\n                  </div><div class=\"font-mono-num text-[11px] text-emerald-700/80 dark:text-emerald-300/80\">{{ __ng_28() }}MB reclaimed · {{ __ng_29() }}entries evicted\n                  </div></div></div><button type=\"button\" [attr.class]=\"__ngb_30()\" (click)=\"__ngev_31($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n              </button></div> }</div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class HoldToConfirmButtonComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly rafRef: { current: any } = { current: null };
  readonly startTimeRef: { current: any } = { current: 0 };
  readonly hintTimerRef: { current: any } = { current: null };
  readonly holding = signal(false);
  readonly setHolding = (__next: any) => { if (typeof __next === 'function') this.holding.update(__next); else this.holding.set(__next); };
  readonly progress = signal(0);
  readonly setProgress = (__next: any) => { if (typeof __next === 'function') this.progress.update(__next); else this.progress.set(__next); };
  readonly purged = signal(false);
  readonly setPurged = (__next: any) => { if (typeof __next === 'function') this.purged.update(__next); else this.purged.set(__next); };
  readonly releasedEarly = signal(false);
  readonly setReleasedEarly = (__next: any) => { if (typeof __next === 'function') this.releasedEarly.update(__next); else this.releasedEarly.set(__next); };
  readonly stopRaf = () => {
    if (this.rafRef.current !== null) {
      window.cancelAnimationFrame(this.rafRef.current);
      this.rafRef.current = null;
    }
  };
  readonly clearHintTimer = () => {
    if (this.hintTimerRef.current !== null) {
      window.clearTimeout(this.hintTimerRef.current);
      this.hintTimerRef.current = null;
    }
  };
  readonly completeHold = () => {
    this.stopRaf();
    this.clearHintTimer();
    this.setHolding(false);
    this.setProgress(1);
    this.setReleasedEarly(false);
    this.setPurged(true);
  };
  readonly beginHold = () => {
    if (this.purged() || this.holding()) return;
    this.clearHintTimer();
    this.setReleasedEarly(false);
    this.setHolding(true);
    this.startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - this.startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      this.setProgress(next);

      if (next >= 1) {
        this.completeHold();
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

    if (elapsed > 30 && elapsed < HOLD_DURATION_MS) {
      this.setReleasedEarly(true);
      this.clearHintTimer();
      this.hintTimerRef.current = window.setTimeout(() => {
        this.setReleasedEarly(false);
      }, 2000);
    }
  };
  readonly visualProgress = computed(() => (this.holding() ? this.progress() : 0));
  readonly fillScale = computed(() => (this.purged() ? 1 : Math.max(0, Math.min(1, this.visualProgress()))));
  readonly handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without an active pointer id
    }
    this.beginHold();
  };
  readonly handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic events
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
  readonly handleReset = () => {
    this.stopRaf();
    this.clearHintTimer();
    this.setPurged(false);
    this.setHolding(false);
    this.setProgress(0);
    this.setReleasedEarly(false);
  };
  readonly remainingSeconds = computed(() => (Math.max(0, ((1 - this.progress()) * HOLD_DURATION_MS) / 1000)));
  readonly progressPct = computed(() => (Math.round(this.progress() * 100)));
  constructor() {
    effect((onCleanup) => {
      void ([this.stopRaf, this.clearHintTimer]); const __cleanup = (() => {
    return () => {
      this.stopRaf();
      this.clearHintTimer();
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
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_2() { return (cn(
              'font-mono-num inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[11px] font-medium transition-colors duration-200',
              this.purged()
                ? 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                : 'bg-[var(--surface-muted)] text-[var(--fg-muted)]'
            )); }
  __ngnum_3() { const v = this.purged() ? 0 : TOTAL_MB; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" MB"}`; }
  __ng_4() { return (CACHE_BUCKETS); }
  __ng_5(bucket: any, __i_4: any) { return (bucket.label); }
  __ngnum_6(bucket: any, __i_4: any) { const v = this.purged() ? 0 : bucket.sizeMb; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" MB"}`; }
  __ng_7() { return (!this.purged()); }
  __ngst_8() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ngev_9($event: any) { return (this.handlePointerDown)($event); }
  __ngev_10($event: any) { return (this.handlePointerUp)($event); }
  __ngev_11($event: any) { return (this.cancelHold)($event); }
  __ngev_12($event: any) { return (this.handleKeyDown)($event); }
  __ngev_13($event: any) { return (this.handleKeyUp)($event); }
  __ngev_14($event: any) { return (this.cancelHold)($event); }
  __ng_15() { return (cn(
                  'group relative flex h-11 w-full cursor-pointer items-center justify-between overflow-hidden rounded-[10px] px-3.5 text-left select-none outline-none transition-[transform,box-shadow,background-color] duration-150 active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-rose-500/35',
                  this.holding()
                    ? 'scale-[0.975] bg-rose-500/[0.06] shadow-[0_0_0_1px_rgba(225,29,72,0.34)] dark:bg-rose-500/[0.1] dark:shadow-[0_0_0_1px_rgba(251,113,133,0.34)]'
                    : 'bg-[var(--surface-subtle)] shadow-[0_0_0_0.5px_var(--hairline-strong)] hover:bg-rose-500/[0.035] hover:shadow-[0_0_0_1px_rgba(225,29,72,0.26)] dark:hover:bg-rose-500/[0.07]'
                )); }
  __ngst_16() { return __agStyle({ transform: `scaleX(${this.fillScale()})` }, null); }
  __ngst_17() { return __agStyle({
                    transform: `translateX(${(this.fillScale() - 1) * 100}%)`,
                    opacity: this.fillScale() > 0.01 ? 1 : 0,
                  }, null); }
  __ngic_18() { return "h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:scale-105"; }
  __ngbs_19() { return this.holding() ? 'Purging cache… keep holding' : 'Hold 1s to purge agent cache'; }
  __ng_20() { return (this.holding()); }
  __ng_21() { return (this.progressPct()); }
  __ng_22() { return (this.remainingSeconds().toFixed(1)); }
  __ng_23() { return (this.releasedEarly()); }
  __ngst_24() { return __agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      }); }
  __ngst_25() { return __agStyle(null, { opacity: 1, transition: { duration: 0.14 } }); }
  __ng_26() { return (TOTAL_ENTRIES.toLocaleString()); }
  __ngst_27() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ng_28() { return (TOTAL_MB); }
  __ng_29() { return (TOTAL_ENTRIES.toLocaleString()); }
  __ngb_30() { return this.__btnCls("secondary", "xs", ""); }
  __ngev_31($event: any) { return (this.handleReset)($event); }
  __ngic_32() { return "h-3 w-3"; }
}
