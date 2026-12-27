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
  "KeyRound": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const KeyRound = "KeyRound";
const RotateCcw = "RotateCcw";
type VerifyStatus = 'idle' | 'verifying' | 'error' | 'verified';
const CODE_LENGTH = 6;
const VALID_CODE = '424242';

@Component({
  selector: 'ag-otp-verification-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3.5 flex items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"KeyRound\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Device Pairing Code\n            </span></div><span class=\"font-mono-code rounded-full bg-[var(--surface-muted)] px-2 py-[2px] text-[10.5px] text-[var(--fg-subtle)]\">runner-studio-01\n          </span></div>@if (__ng_2()) { <div class=\"space-y-3\" [attr.style]=\"__ngst_3()\"><p class=\"text-[12px] leading-[1.45] text-[var(--fg-muted)]\">Enter the 6-digit pairing code shown on your local agent daemon to authorize this device.\n              </p><div class=\"flex items-center justify-center gap-1.5 py-1\" [attr.style]=\"__ngst_4()\">@for (digit of (__ng_5() || []); track $index; let idx = $index) { @if (__ng_6(digit, idx)) { <span aria-hidden=\"true\" class=\"mx-0.5 h-[1.5px] w-2 rounded-full bg-[var(--hairline-strong)]\"></span> }<input type=\"text\" inputMode=\"numeric\" [attr.autoComplete]=\"__ng_7(digit, idx)\" [attr.maxLength]=\"__ng_8(digit, idx)\" [value]=\"__ng_9(digit, idx)\" [disabled]=\"__ng_10(digit, idx)\" (input)=\"__ngev_11($event, digit, idx)\" (keydown)=\"__ngev_12($event, digit, idx)\" (paste)=\"__ngev_13($event, digit, idx)\" (focus)=\"__ngev_14($event, digit, idx)\" [attr.aria-label]=\"__ng_15(digit, idx)\" [attr.class]=\"__ng_16(digit, idx)\" /> }</div><div class=\"flex min-h-[22px] items-center justify-between gap-2 border-t border-[var(--hairline)] pt-2.5 text-[11px]\">@if (__ng_17()) { <span class=\"inline-flex items-center gap-1.5 text-sky-600 dark:text-sky-400\" [attr.style]=\"__ngst_18()\"><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Verifying handshake…</span></span> } @else { @if (__ng_19()) { <span class=\"font-medium text-rose-600 dark:text-rose-400\" [attr.style]=\"__ngst_20()\">Invalid code — expected{{ __ng_21() }}<span class=\"font-mono-num\">{{ __ng_22() }}</span></span> } @else { <span class=\"text-[var(--fg-subtle)]\" [attr.style]=\"__ngst_23()\">Demo code:{{ __ng_24() }}<button type=\"button\" (click)=\"__ngev_25($event)\" class=\"font-mono-num cursor-pointer rounded-[4px] bg-[var(--surface-muted)] px-1.5 py-[1px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\">{{ __ng_26() }}</button></span> } }@if (__ng_27()) { <button type=\"button\" (click)=\"__ngev_28($event)\" class=\"cursor-pointer text-[11px] font-medium text-[var(--fg-subtle)] transition-colors hover:text-[var(--fg)] outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35 rounded-[4px]\">Clear\n                  </button> }</div></div> } @else { <div class=\"relative flex flex-col items-center overflow-hidden rounded-[9px] bg-emerald-500/[0.06] px-4 py-5 text-center ring-[0.5px] ring-emerald-500/25 dark:bg-emerald-500/[0.1]\" [attr.style]=\"__ngst_29()\"><span class=\"ui-bar-shine pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-emerald-500/40\"></span><span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><div class=\"text-[13px] font-medium text-emerald-800 dark:text-emerald-200\">Device paired securely\n              </div><div class=\"font-mono-code mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300/80\">code 424-242 · mTLS session active\n              </div><button type=\"button\" [attr.class]=\"__ngb_30()\" (click)=\"__ngev_31($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Pair another\n              </button></div> }</div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class OtpVerificationInputComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly uid = 'ag-' + Math.random().toString(36).slice(2, 8);
  readonly inputRefs: { current: any } = { current: [] };
  readonly verifyTimerRef: { current: any } = { current: null };
  readonly autofillTimersRef: { current: any } = { current: [] };
  readonly focusRafRef: { current: any } = { current: 0 };
  readonly digits = signal<string[]>(() => Array(CODE_LENGTH).fill(''));
  readonly setDigits = (__next: any) => { if (typeof __next === 'function') this.digits.update(__next); else this.digits.set(__next); };
  readonly status = signal<VerifyStatus>('idle');
  readonly setStatus = (__next: any) => { if (typeof __next === 'function') this.status.update(__next); else this.status.set(__next); };
  readonly shakeCount = signal(0);
  readonly setShakeCount = (__next: any) => { if (typeof __next === 'function') this.shakeCount.update(__next); else this.shakeCount.set(__next); };
  readonly clearTimers = () => {
    if (this.verifyTimerRef.current !== null) {
      window.clearTimeout(this.verifyTimerRef.current);
      this.verifyTimerRef.current = null;
    }
    this.autofillTimersRef.current.forEach((id) => window.clearTimeout(id));
    this.autofillTimersRef.current = [];
    if (this.focusRafRef.current) {
      window.cancelAnimationFrame(this.focusRafRef.current);
      this.focusRafRef.current = 0;
    }
  };
  readonly verifyCode = (code: string) => {
      this.clearTimers();
      this.setStatus('verifying');

      this.verifyTimerRef.current = window.setTimeout(() => {
        if (code === VALID_CODE) {
          this.setStatus('verified');
        } else {
          this.setStatus('error');
          this.setShakeCount((prev) => prev + 1);
          this.focusRafRef.current = window.requestAnimationFrame(() => {
            this.inputRefs.current[CODE_LENGTH - 1]?.focus();
            this.inputRefs.current[CODE_LENGTH - 1]?.select();
          });
        }
        this.verifyTimerRef.current = null;
      }, 280);
    };
  readonly commitDigits = (next: string[], focusIdx?: number) => {
      this.setDigits(next);
      if (this.status() === 'error') {
        this.setStatus('idle');
      }

      if (typeof focusIdx === 'number') {
        const clamped = Math.max(0, Math.min(CODE_LENGTH - 1, focusIdx));
        this.inputRefs.current[clamped]?.focus();
      }

      if (next.every((d) => d.length === 1)) {
        this.verifyCode(next.join(''));
      }
    };
  readonly handleChange = (index: number, raw: string) => {
    if (this.status() === 'verifying' || this.status() === 'verified') return;
    const numeric = raw.replace(/\D/g, '');
    if (!numeric) {
      const next = [...this.digits()];
      next[index] = '';
      this.setDigits(next);
      if (this.status() === 'error') this.setStatus('idle');
      return;
    }

    const next = [...this.digits()];
    if (numeric.length > 1) {
      const chars = numeric.slice(0, CODE_LENGTH - index).split('');
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      const nextFocus = Math.min(CODE_LENGTH - 1, index + chars.length);
      this.commitDigits(next, nextFocus);
      return;
    }

    next[index] = numeric;
    const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
    this.commitDigits(next, nextFocus);
  };
  readonly handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (this.status() === 'verifying' || this.status() === 'verified') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      const next = [...this.digits()];
      if (next[index] !== '') {
        next[index] = '';
        this.setDigits(next);
        if (this.status() === 'error') this.setStatus('idle');
      } else if (index > 0) {
        next[index - 1] = '';
        this.setDigits(next);
        if (this.status() === 'error') this.setStatus('idle');
        this.inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      this.inputRefs.current[index - 1]?.focus();
      return;
    }

    if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      e.preventDefault();
      this.inputRefs.current[index + 1]?.focus();
      return;
    }

    if (/^[0-9]$/.test(e.key) && this.digits()[index] === e.key) {
      e.preventDefault();
      const nextFocus = index < CODE_LENGTH - 1 ? index + 1 : index;
      this.commitDigits([...this.digits()], nextFocus);
    }
  };
  readonly handlePaste = (index: number, e: React.ClipboardEvent<HTMLInputElement>) => {
    if (this.status() === 'verifying' || this.status() === 'verified') return;
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;

    const startIndex = pasted.length >= CODE_LENGTH ? 0 : index;
    const next = [...this.digits()];
    const chars = pasted.slice(0, CODE_LENGTH - startIndex).split('');
    chars.forEach((ch, offset) => {
      next[startIndex + offset] = ch;
    });
    const lastIdx = Math.min(CODE_LENGTH - 1, startIndex + chars.length - 1);
    this.commitDigits(next, lastIdx);
  };
  readonly handleClear = () => {
    this.clearTimers();
    this.setDigits(Array(CODE_LENGTH).fill(''));
    this.setStatus('idle');
    this.focusRafRef.current = window.requestAnimationFrame(() => {
      this.inputRefs.current[0]?.focus();
    });
  };
  readonly handleDemoFill = () => {
    if (this.status() === 'verifying' || this.status() === 'verified') return;
    this.clearTimers();
    this.setStatus('idle');
    const empty = Array(CODE_LENGTH).fill('');
    this.setDigits(empty);

    VALID_CODE.split('').forEach((char, idx) => {
      const id = window.setTimeout(() => {
        this.setDigits((prev) => {
          const next = [...prev];
          next[idx] = char;
          return next;
        });
        this.inputRefs.current[idx]?.focus();
        if (idx === CODE_LENGTH - 1) {
          this.verifyCode(VALID_CODE);
        }
      }, idx * 45);
      this.autofillTimersRef.current.push(id);
    });
  };
  readonly hasAnyDigit = computed(() => (this.digits().some((d) => d !== '')));
  constructor() {
    effect((onCleanup) => {
      void ([this.clearTimers]); const __cleanup = (() => {
    return () => this.clearTimers();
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
  __ng_2() { return (this.status() !== 'verified'); }
  __ngst_3() { return __agStyle(null, { opacity: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ngst_4() { return __agStyle(null, this.shakeCount() > 0 && this.status() === 'error'
                    ? { x: [0, -7, 6, -4, 3, -1, 0] }
                    : { x: 0 }); }
  __ng_5() { return (this.digits()); }
  __ng_6(digit: any, idx: any) { return (idx === 3); }
  __ng_7(digit: any, idx: any) { return (idx === 0 ? 'one-time-code' : 'off'); }
  __ng_8(digit: any, idx: any) { return (1); }
  __ng_9(digit: any, idx: any) { return (digit); }
  __ng_10(digit: any, idx: any) { return (this.status() === 'verifying'); }
  __ngev_11($event: any, digit: any, idx: any) { return ((e) => this.handleChange(idx, e.target.value))($event); }
  __ngev_12($event: any, digit: any, idx: any) { return ((e) => this.handleKeyDown(idx, e))($event); }
  __ngev_13($event: any, digit: any, idx: any) { return ((e) => this.handlePaste(idx, e))($event); }
  __ngev_14($event: any, digit: any, idx: any) { return ((e) => e.currentTarget.select())($event); }
  __ng_15(digit: any, idx: any) { return (`Pairing code digit ${idx + 1} of ${CODE_LENGTH}`); }
  __ng_16(digit: any, idx: any) { return (cn(
                        'font-mono-num h-11 w-9.5 rounded-[8px] text-center text-[16px] font-medium transition-[background-color,box-shadow,color] duration-150 outline-none sm:w-10',
                        this.status() === 'error'
                          ? 'bg-rose-500/[0.06] text-rose-700 shadow-[0_0_0_1px_rgba(225,29,72,0.38)] focus:shadow-[0_0_0_1.5px_rgba(225,29,72,0.55),0_0_0_3px_rgba(225,29,72,0.12)] dark:bg-rose-500/12 dark:text-rose-300'
                          : digit
                            ? 'bg-[var(--surface)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline-strong)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                            : 'bg-[var(--surface-subtle)] text-[var(--fg)] shadow-[0_0_0_0.5px_var(--hairline)] focus:bg-[var(--surface)] focus:shadow-[0_0_0_1.5px_rgba(14,165,233,0.6),0_0_0_3px_rgba(14,165,233,0.14)]'
                      )); }
  __ng_17() { return (this.status() === 'verifying'); }
  __ngst_18() { return __agStyle(null, { opacity: 1, transition: { duration: 0.14 } }); }
  __ng_19() { return (this.status() === 'error'); }
  __ngst_20() { return __agStyle(null, {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.14, ease: EASE_OUT_FAST },
                      }); }
  __ng_21() { return (' '); }
  __ng_22() { return (VALID_CODE); }
  __ngst_23() { return __agStyle(null, { opacity: 1, transition: { duration: 0.14 } }); }
  __ng_24() { return (' '); }
  __ngev_25($event: any) { return (this.handleDemoFill)($event); }
  __ng_26() { return (VALID_CODE); }
  __ng_27() { return (this.hasAnyDigit() && this.status() !== 'verifying'); }
  __ngev_28($event: any) { return (this.handleClear)($event); }
  __ngst_29() { return __agStyle(null, { opacity: 1, scale: 1, y: 0, transition: TRANSITION_ENTER }); }
  __ngb_30() { return this.__btnCls("secondary", "xs", "mt-3.5"); }
  __ngev_31($event: any) { return (this.handleClear)($event); }
  __ngic_32() { return "h-2.5 w-2.5"; }
}
