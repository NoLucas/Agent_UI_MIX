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
  "AlertTriangle": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ArrowDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronDown": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ChevronUp": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Route": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const AlertTriangle = "AlertTriangle";
const ArrowDown = "ArrowDown";
const ChevronDown = "ChevronDown";
const ChevronUp = "ChevronUp";
const RotateCcw = "RotateCcw";
const Route = "Route";
interface FallbackModel {
  id: string;
  name: string;
  provider: string;
  ttftMs: number;
  contextWindow: string;
  costLabel: string;
}
const INITIAL_CHAIN: FallbackModel[] = [
  {
    id: 'opus-5-5',
    name: 'Opus 5.5',
    provider: 'Anthropic',
    ttftMs: 310,
    contextWindow: '200k',
    costLabel: '$15/1M',
  },
  {
    id: 'gpt-6-sui',
    name: 'GPT-6 Sui',
    provider: 'OpenAI',
    ttftMs: 245,
    contextWindow: '256k',
    costLabel: '$12/1M',
  },
  {
    id: 'gemini-3-8-pro',
    name: 'Gemini 3.8 Pro',
    provider: 'Google',
    ttftMs: 215,
    contextWindow: '1M',
    costLabel: '$9/1M',
  },
];

@Component({
  selector: 'ag-model-fallback-chain',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Route\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Model Fallback Chain\n            </span><span [attr.class]=\"__ng_2()\" [attr.style]=\"__ngst_3()\">@if (__ng_4()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Rerouting…</span> } @else { @if (__ng_5()) { Failover → #{{ __ng_6() }} } @else { Primary healthy } }</span></div><button type=\"button\" [attr.class]=\"__ngb_7()\" (click)=\"__ngev_8($event)\">@if (__ng_9()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_10())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Restore primary\n               } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_11())\" [innerHTML]=\"__lucideSvg(\"AlertTriangle\")\"></span>Simulate outage\n               }</button></div><div class=\"surface-inset divide-y divide-[var(--hairline)] overflow-hidden\">@for (__r_13 of __nglist_12(); track $index; let idx = $index) { <div [attr.class]=\"__ng_13(__r_13, idx)\"><div class=\"flex items-center justify-between gap-3\"><div class=\"flex min-w-0 flex-1 items-baseline gap-3\"><span [attr.class]=\"__ng_14(__r_13, idx)\">0{{ __ng_15(__r_13, idx) }}</span><div [attr.class]=\"__ng_16(__r_13, idx)\"><div class=\"flex flex-wrap items-center gap-1.5\"><span [attr.class]=\"__ng_17(__r_13, idx)\">{{ __ng_18(__r_13, idx) }}</span><span class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_19(__r_13, idx) }}</span></div><div class=\"font-mono-num mt-0.5 flex flex-wrap items-center gap-2 text-[10.5px] text-[var(--fg-subtle)]\"><span>TTFT {{ __ng_20(__r_13, idx) }}ms</span><span>·</span><span>{{ __ng_21(__r_13, idx) }}ctx</span><span>·</span><span>{{ __ng_22(__r_13, idx) }}</span></div></div></div><div class=\"flex shrink-0 items-center gap-2\"><div class=\"relative flex min-w-[100px] justify-end\">@if (__ng_23(__r_13, idx)) { <span class=\"inline-flex items-center gap-1 rounded-[5px] bg-rose-500/[0.1] px-1.5 py-[1.5px] text-[10px] font-medium text-rose-600 dark:bg-rose-400/15 dark:text-rose-400\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_24(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"AlertTriangle\")\"></span>503 Outage\n                        </span> } @else { @if (__ng_25(__r_13, idx)) { <span [attr.class]=\"__ng_26(__r_13, idx)\">@if (__ng_27(__r_13, idx)) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> } @else { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span> }{{ __ng_28(__r_13, idx) }}</span> } @else { <span class=\"inline-flex items-center rounded-[5px] bg-[var(--surface-muted)] px-1.5 py-[1.5px] text-[10px] font-medium text-[var(--fg-subtle)]\">Standby\n                        </span> } }</div><div class=\"flex items-center gap-0.5 rounded-[7px] bg-[var(--surface-muted)] p-[2px]\"><span><button type=\"button\" [attr.aria-label]=\"__ng_29(__r_13, idx)\" [attr.disabled]=\"__ng_30(__r_13, idx)\" (click)=\"__ngev_31($event, __r_13, idx)\" class=\"inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_32(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"ChevronUp\")\"></span></button></span><span><button type=\"button\" [attr.aria-label]=\"__ng_33(__r_13, idx)\" [attr.disabled]=\"__ng_34(__r_13, idx)\" (click)=\"__ngev_35($event, __r_13, idx)\" class=\"inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--fg)] disabled:pointer-events-none disabled:opacity-30 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_36(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"ChevronDown\")\"></span></button></span></div></div></div>@if (__ng_37(__r_13, idx)) { <div class=\"mt-2 flex items-center gap-1.5 pl-6 text-[10px] text-[var(--fg-subtle)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_38(__r_13, idx))\" [innerHTML]=\"__lucideSvg(\"ArrowDown\")\"></span><span>{{ __ng_39(__r_13, idx) }}</span></div> }</div> }</div><div class=\"mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 text-[11px] text-[var(--fg-muted)]\"><span class=\"inline-flex items-center gap-1.5\"><span class=\"text-[var(--fg-subtle)]\">Active route:</span><span class=\"font-medium text-[var(--fg)]\">{{ __ng_40() }}</span></span><span class=\"font-mono-num text-[var(--fg-subtle)]\">@if (__ng_41()) { Switchover <span class=\"font-mono-num\">{{ __ngnum_42() }}</span>· 0 dropped\n               } @else { {{ __ng_43() }} }</span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class ModelFallbackChainComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly switchTimerRef: { current: any } = { current: null };
  readonly chain = signal<FallbackModel[]>(INITIAL_CHAIN);
  readonly setChain = (__next: any) => { if (typeof __next === 'function') this.chain.update(__next); else this.chain.set(__next); };
  readonly outageModelId = signal<string | null>(null);
  readonly setOutageModelId = (__next: any) => { if (typeof __next === 'function') this.outageModelId.update(__next); else this.outageModelId.set(__next); };
  readonly switching = signal(false);
  readonly setSwitching = (__next: any) => { if (typeof __next === 'function') this.switching.update(__next); else this.switching.set(__next); };
  readonly failoverMs = signal(0);
  readonly setFailoverMs = (__next: any) => { if (typeof __next === 'function') this.failoverMs.update(__next); else this.failoverMs.set(__next); };
  readonly moveModel = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= this.chain().length) return;
    this.setChain((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };
  readonly togglePrimaryOutage = () => {
    if (this.switchTimerRef.current !== null) {
      window.clearTimeout(this.switchTimerRef.current);
      this.switchTimerRef.current = null;
    }

    if (this.outageModelId() !== null) {
      this.setOutageModelId(null);
      this.setSwitching(false);
      this.setFailoverMs(0);
      return;
    }

    const primaryId = this.chain()[0].id;
    this.setSwitching(true);
    this.setOutageModelId(primaryId);

    this.switchTimerRef.current = window.setTimeout(() => {
      this.setSwitching(false);
      this.setFailoverMs(114);
      this.switchTimerRef.current = null;
    }, 360);
  };
  readonly activeIndex = computed(() => (this.chain().findIndex((m) => m.id !== this.outageModelId())));
  readonly activeModel = computed(() => (this.chain()[this.activeIndex()] ?? this.chain()[0]));
  readonly isFailoverActive = computed(() => (this.outageModelId() !== null && this.activeIndex() > 0));
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    return () => {
      if (this.switchTimerRef.current !== null) {
        window.clearTimeout(this.switchTimerRef.current);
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
  __ng_0() { return (cn('surface-frame flex flex-col p-5', this.className)); }
  __ngic_1() { return "h-3.5 w-3.5 text-sky-500"; }
  __ng_2() { return (cn(
                  'inline-flex items-center gap-1 rounded-[5px] px-1.5 py-[1.5px] text-[10px] font-medium',
                  this.switching()
                    ? 'bg-sky-500/[0.1] text-sky-600 dark:bg-sky-400/12 dark:text-sky-400'
                    : this.isFailoverActive()
                      ? 'bg-amber-500/[0.12] text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                      : 'bg-emerald-500/[0.09] text-emerald-700 dark:bg-emerald-400/12 dark:text-emerald-400'
                )); }
  __ngst_3() { return __agStyle(null, {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.16, ease: EASE_OUT_FAST },
                }); }
  __ng_4() { return (this.switching()); }
  __ng_5() { return (this.isFailoverActive()); }
  __ng_6() { return (this.activeIndex() + 1); }
  __ngb_7() { return this.__btnCls(this.outageModelId() !== null ? 'sky' : 'amber', "xs", ""); }
  __ngev_8($event: any) { return (this.togglePrimaryOutage)($event); }
  __ng_9() { return (this.outageModelId() !== null); }
  __ngic_10() { return "h-3 w-3"; }
  __ngic_11() { return "h-3 w-3"; }
  __nglist_12() {
    return (this.chain() || []).map((model: any, idx: number) => {
            const isOutage = model.id === this.outageModelId();
            const isServing = idx === this.activeIndex() && !this.switching();
            const isReceivingTraffic = idx === this.activeIndex();

            return { __br: 0, model, idx, isOutage, isServing, isReceivingTraffic };
          });
  }
  __ng_13(__r_13: any, idx: any) { return (cn(
                  'px-3.5 py-3 transition-colors duration-150',
                  __r_13.isReceivingTraffic && 'bg-[var(--surface-hover)]/70'
                )); }
  __ng_14(__r_13: any, idx: any) { return (cn(
                        'font-mono-num shrink-0 text-[11px] font-medium',
                        __r_13.isOutage
                          ? 'text-rose-500'
                          : __r_13.isReceivingTraffic
                            ? 'text-[var(--fg)]'
                            : 'text-[var(--fg-subtle)]'
                      )); }
  __ng_15(__r_13: any, idx: any) { return (__r_13.idx + 1); }
  __ng_16(__r_13: any, idx: any) { return (cn('min-w-0 flex-1', __r_13.isOutage && 'opacity-65')); }
  __ng_17(__r_13: any, idx: any) { return (cn(
                            'text-[12.5px] font-medium tracking-[-0.01em] text-[var(--fg)]',
                            __r_13.isOutage && 'line-through decoration-rose-400/60'
                          )); }
  __ng_18(__r_13: any, idx: any) { return (__r_13.model.name); }
  __ng_19(__r_13: any, idx: any) { return (__r_13.model.provider); }
  __ng_20(__r_13: any, idx: any) { return (__r_13.model.ttftMs); }
  __ng_21(__r_13: any, idx: any) { return (__r_13.model.contextWindow); }
  __ng_22(__r_13: any, idx: any) { return (__r_13.model.costLabel); }
  __ng_23(__r_13: any, idx: any) { return (__r_13.isOutage); }
  __ngic_24(__r_13: any, idx: any) { return "h-2.5 w-2.5"; }
  __ng_25(__r_13: any, idx: any) { return (__r_13.isReceivingTraffic); }
  __ng_26(__r_13: any, idx: any) { return (cn(
                            'inline-flex items-center gap-1 rounded-[5px] px-2 py-[1.5px] text-[10px] font-medium whitespace-nowrap',
                            this.isFailoverActive()
                              ? 'bg-sky-500/[0.11] text-sky-700 dark:bg-sky-400/15 dark:text-sky-300'
                              : 'bg-emerald-500/[0.1] text-emerald-700 dark:bg-emerald-400/14 dark:text-emerald-400'
                          )); }
  __ng_27(__r_13: any, idx: any) { return (this.switching()); }
  __ng_28(__r_13: any, idx: any) { return (__r_13.isServing
                            ? this.isFailoverActive()
                              ? 'Failover 100%'
                              : 'Serving 100%'
                            : 'Acquiring'); }
  __ng_29(__r_13: any, idx: any) { return (`Move ${__r_13.model.name} up`); }
  __ng_30(__r_13: any, idx: any) { return (__r_13.idx === 0); }
  __ngev_31($event: any, __r_13: any, idx: any) { return (() => this.moveModel(__r_13.idx, -1))($event); }
  __ngic_32(__r_13: any, idx: any) { return "h-3 w-3"; }
  __ng_33(__r_13: any, idx: any) { return (`Move ${__r_13.model.name} down`); }
  __ng_34(__r_13: any, idx: any) { return (__r_13.idx === this.chain().length - 1); }
  __ngev_35($event: any, __r_13: any, idx: any) { return (() => this.moveModel(__r_13.idx, 1))($event); }
  __ngic_36(__r_13: any, idx: any) { return "h-3 w-3"; }
  __ng_37(__r_13: any, idx: any) { return (__r_13.idx < this.chain().length - 1); }
  __ngic_38(__r_13: any, idx: any) { return cn(
                        'h-2.5 w-2.5 transition-colors duration-200',
                        __r_13.isOutage && __r_13.idx + 1 === this.activeIndex()
                          ? 'text-sky-500'
                          : 'text-[var(--fg-subtle)]/60'
                      ); }
  __ng_39(__r_13: any, idx: any) { return (__r_13.isOutage && __r_13.idx + 1 === this.activeIndex()
                        ? 'Failover triggered on HTTP 503'
                        : 'On 429 / 5xx or timeout > 1.5s'); }
  __ng_40() { return (this.activeModel().name); }
  __ng_41() { return (this.isFailoverActive()); }
  __ngnum_42() { const v = this.failoverMs(); return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${"ms"}`; }
  __ng_43() { return ('2 retries · exp backoff'); }
}
