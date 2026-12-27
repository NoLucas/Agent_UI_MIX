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
  "Flame": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Shield": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "ShieldOff": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Flame = "Flame";
const RotateCcw = "RotateCcw";
const Shield = "Shield";
const ShieldOff = "ShieldOff";
type BudgetCap = (typeof BUDGET_CAPS)[number];
const BUDGET_CAPS = [5, 10, 25, 50] as const;
const INITIAL_SPEND = 7.42;
const WARNING_THRESHOLD = 0.8;

@Component({
  selector: 'ag-agent-budget-guard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\">@if (__ng_1()) { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_2())\" [innerHTML]=\"__lucideSvg(\"ShieldOff\")\"></span> } @else { <span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_3())\" [innerHTML]=\"__lucideSvg(\"Shield\")\"></span> }<span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Budget Guard\n            </span><span [attr.class]=\"__ng_4()\"><span class=\"inline-block transition-opacity duration-150\">{{ __ngbs_5() }}</span></span></div>@if (__ng_6()) { <button type=\"button\" [attr.class]=\"__ngb_7()\" (click)=\"__ngev_8($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n            </button> }</div><div class=\"mb-3.5 flex items-baseline justify-between gap-3\"><div><div class=\"flex items-baseline gap-1.5\"><span class=\"text-[22px] font-medium tracking-[-0.03em] text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_10() }}</span></span><span class=\"font-mono-num text-[12px] text-[var(--fg-subtle)]\">/ ${{ __ng_11() }}cap ({{ __ng_12() }}%)\n              </span></div><div class=\"mt-0.5 text-[11.5px] text-[var(--fg-subtle)]\">{{ __ng_13() }}</div></div><div class=\"text-right\"><div class=\"inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_14())\" [innerHTML]=\"__lucideSvg(\"Flame\")\"></span><span class=\"font-mono-num\">{{ __ngnum_15() }}</span><span class=\"text-[11px] font-normal text-[var(--fg-subtle)]\">/hr</span></div><div class=\"font-mono-num text-[11px] text-[var(--fg-subtle)]\"><span class=\"font-mono-num\">{{ __ngnum_16() }}</span>left\n            </div></div></div><div class=\"relative pt-1 pb-4\"><div class=\"relative h-[10px] w-full overflow-hidden rounded-full bg-[var(--surface-muted)] p-[1.5px]\"><div [attr.class]=\"__ng_17()\" [attr.style]=\"__ngst_18()\"></div></div><div class=\"pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center\" [attr.style]=\"__ngst_19()\"><div class=\"h-[14px] w-[1.5px] rounded-full bg-amber-500/75 dark:bg-amber-400/75\"></div><span class=\"font-mono-num mt-0.5 text-[10px] font-medium text-amber-700/90 dark:text-amber-300/85\">80%\n            </span></div></div><div class=\"mb-3 flex items-center justify-between gap-2\"><span class=\"text-[11.5px] font-medium text-[var(--fg-muted)]\">Session cap</span><div role=\"radiogroup\" aria-label=\"Session budget cap\" class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-muted)] p-[2.5px]\">@for (__r_21 of __nglist_20(); track $index; let __i_21 = $index) { <button type=\"button\" role=\"radio\" [attr.aria-checked]=\"__ng_21(__r_21, __i_21)\" (click)=\"__ngev_22($event, __r_21, __i_21)\" [attr.class]=\"__ng_23(__r_21, __i_21)\">@if (__ng_24(__r_21, __i_21)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">${{ __ng_25(__r_21, __i_21) }}</span></button> }</div></div><div [attr.class]=\"__ng_26()\"><div class=\"min-w-0\"><div class=\"text-[12px] font-medium text-[var(--fg)]\">Circuit breaker</div><div class=\"text-[11px] text-[var(--fg-subtle)]\">{{ __ng_27() }}</div></div><div class=\"flex shrink-0 items-center gap-2\"><span [attr.class]=\"__ng_28()\">{{ __ng_29() }}</span><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_30())\" (click)=\"__ngswt_31()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.bg-rose-500\\/85 { background-color:rgba(244, 63, 94, 0.85) }\n.bg-zinc-400 { background-color:#a1a1aa }\n.bg-amber-500\\/85 { background-color:rgba(245, 158, 11, 0.85) }\n.bg-sky-500\\/85 { background-color:rgba(14, 165, 233, 0.85) }\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.p-5 { padding:20px }\n.mb-4 { margin-bottom:16px }\n.flex-wrap { flex-wrap:wrap }\n.items-center { align-items:center }\n.justify-between { justify-content:space-between }\n.gap-2 { gap:8px }\n.h-3\\.5 { height:14px }\n.w-3\\.5 { width:14px }\n.text-rose-500 { color:#f43f5e }\n.text-\\[var\\(--fg-muted\\)\\] { color:var(--fg-muted) }\n.text-\\[13px\\] { font-size:13px }\n.font-medium { font-weight:500 }\n.tracking-\\[-0\\.01em\\] { letter-spacing:-0.01em }\n.text-\\[var\\(--fg\\)\\] { color:var(--fg) }\n.rounded-\\[5px\\] { border-radius:5px }\n.px-1\\.5 { padding-left:6px;padding-right:6px }\n.py-\\[1\\.5px\\] { padding-top:1.5px;padding-bottom:1.5px }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.transition-colors { transition:color 150ms ease, background-color 150ms ease, border-color 150ms ease }\n.duration-150 { transition-duration:150ms }\n.bg-rose-500\\/10 { background-color:rgba(244, 63, 94, 0.1) }\n.text-rose-700 { color:#be123c }\n.bg-amber-500\\/12 { background-color:rgba(245, 158, 11, 0.12) }\n.text-amber-700 { color:#b45309 }\n.bg-emerald-500\\/10 { background-color:rgba(16, 185, 129, 0.1) }\n.text-emerald-700 { color:#047857 }\n.h-3 { height:12px }\n.w-3 { width:12px }\n.mb-3\\.5 { margin-bottom:14px }\n.items-baseline { align-items:baseline }\n.gap-3 { gap:12px }\n.gap-1\\.5 { gap:6px }\n.text-\\[22px\\] { font-size:22px }\n.tracking-\\[-0\\.03em\\] { letter-spacing:-0.03em }\n.text-\\[12px\\] { font-size:12px }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.mt-0\\.5 { margin-top:2px }\n.text-\\[11\\.5px\\] { font-size:11.5px }\n.text-right { text-align:right }\n.inline-flex { display:inline-flex }\n.gap-1 { gap:4px }\n.text-\\[13\\.5px\\] { font-size:13.5px }\n.text-amber-500 { color:#f59e0b }\n.text-\\[11px\\] { font-size:11px }\n.font-normal { font-weight:400 }\n.relative { position:relative }\n.pt-1 { padding-top:4px }\n.pb-4 { padding-bottom:16px }\n.h-\\[10px\\] { height:10px }\n.w-full { width:100% }\n.overflow-hidden { overflow:hidden }\n.rounded-full { border-radius:9999px }\n.bg-\\[var\\(--surface-muted\\)\\] { background-color:var(--surface-muted) }\n.p-\\[1\\.5px\\] { padding:1.5px }\n.rounded-\\[10px\\] { border-radius:10px }\n.px-3\\.5 { padding-left:14px;padding-right:14px }\n.py-2\\.5 { padding-top:10px;padding-bottom:10px }\n.bg-rose-500\\/\\[0\\.06\\] { background-color:#f43f5e }\n.shadow-\\[inset_0_0_0_1px_rgba\\(225\\,29\\,72\\,0\\.2\\)\\] { box-shadow:inset 0 0 0 1px rgba(225,29,72,0.2) }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.min-w-0 { min-width:0 }\n.shrink-0 { flex-shrink:0 }\n.text-rose-600 { color:#e11d48 }"],
})
export class AgentBudgetGuardComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly cap = signal<BudgetCap>(10);
  readonly setCap = (__next: any) => { if (typeof __next === 'function') this.cap.update(__next); else this.cap.set(__next); };
  readonly spend = signal<number>(INITIAL_SPEND);
  readonly setSpend = (__next: any) => { if (typeof __next === 'function') this.spend.update(__next); else this.spend.set(__next); };
  readonly breakerFrozen = signal<boolean>(false);
  readonly setBreakerFrozen = (__next: any) => { if (typeof __next === 'function') this.breakerFrozen.update(__next); else this.breakerFrozen.set(__next); };
  readonly smoothBarPct = computed(() => (this.clampedPct()));
  readonly isOverCap = computed(() => (this.spend() >= this.cap()));
  readonly isFrozen = computed(() => (this.breakerFrozen() || this.isOverCap()));
  readonly handleSelectCap = (nextCap: BudgetCap) => {
    this.setCap(nextCap);
  };
  readonly handleToggleBreaker = (checked: boolean) => {
    if (!checked && this.spend() >= this.cap()) {
      const higherCap = BUDGET_CAPS.find((c) => c > this.spend());
      if (higherCap) {
        this.setCap(higherCap);
      } else {
        this.setSpend(Number((this.cap() * 0.72).toFixed(2)));
      }
    }
    this.setBreakerFrozen(checked);
  };
  readonly handleReset = () => {
    this.setCap(10);
    this.setSpend(INITIAL_SPEND);
    this.setBreakerFrozen(false);
  };
  readonly ratio = computed(() => (this.cap() > 0 ? this.spend() / this.cap() : 0));
  readonly clampedPct = computed(() => (Math.min(100, Math.max(0, this.ratio() * 100))));
  readonly usedPctDisplay = computed(() => (Math.round(this.ratio() * 100)));
  readonly isWarning = computed(() => (!this.isFrozen() && this.ratio() >= WARNING_THRESHOLD));
  readonly burnRatePerHour = computed(() => (this.isFrozen() ? 0 : 4.2));
  readonly remainingUsd = computed(() => (Math.max(0, this.cap() - this.spend())));
  readonly remainingMinutes = computed(() => (this.burnRatePerHour() > 0 ? Math.round((this.remainingUsd() / this.burnRatePerHour()) * 60) : 0));
  readonly statusLabel = computed(() => (this.isFrozen()
    ? this.isOverCap()
      ? 'Auto-tripped'
      : 'Frozen'
    : this.isWarning()
      ? 'Near cap'
      : 'Guarded'));
  readonly barTone = computed(() => (this.isFrozen()
    ? this.isOverCap()
      ? 'bg-rose-500/85'
      : 'bg-zinc-400 dark:bg-zinc-600'
    : this.isWarning()
      ? 'bg-amber-500/85'
      : 'bg-sky-500/85'));
  constructor() {
    effect((onCleanup) => {
      void ([this.isFrozen(), this.cap()]); const __cleanup = (() => {
    if (this.isFrozen()) return;
    const interval = window.setInterval(() => {
      this.setSpend((prev) => Math.min(this.cap(), Number((prev + 0.14).toFixed(2))));
    }, 2100);
    return () => window.clearInterval(interval);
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
  __ng_1() { return (this.isFrozen()); }
  __ngic_2() { return "h-3.5 w-3.5 text-rose-500"; }
  __ngic_3() { return "h-3.5 w-3.5 text-[var(--fg-muted)]"; }
  __ng_4() { return (cn(
                'rounded-[5px] px-1.5 py-[1.5px] text-[10.5px] font-medium transition-colors duration-150',
                this.isFrozen()
                  ? 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300'
                  : this.isWarning()
                    ? 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300'
                    : 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
              )); }
  __ngbs_5() { return this.statusLabel(); }
  __ng_6() { return ((this.spend() !== INITIAL_SPEND || this.breakerFrozen() || this.cap() !== 10)); }
  __ngb_7() { return this.__btnCls("ghost", "xs", ""); }
  __ngev_8($event: any) { return (this.handleReset)($event); }
  __ngic_9() { return "h-3 w-3"; }
  __ngnum_10() { const v = this.spend(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_11() { return (this.cap().toFixed(0)); }
  __ng_12() { return (this.usedPctDisplay()); }
  __ng_13() { return (this.isFrozen()
                ? this.isOverCap()
                  ? 'Ceiling reached · Tool & LLM spend halted'
                  : 'Manual freeze active · No tokens billed'
                : this.isWarning()
                  ? `Crossed 80% soft warning · ${this.remainingMinutes()}m runway left`
                  : `Est. ${
                      this.remainingMinutes() >= 60
                        ? `${Math.floor(this.remainingMinutes() / 60)}h ${this.remainingMinutes() % 60}m`
                        : `${this.remainingMinutes()}m`
                    } runway at current pace`); }
  __ngic_14() { return cn(
                  'h-3 w-3 transition-colors duration-150',
                  this.isFrozen() ? 'text-[var(--fg-subtle)]' : 'text-amber-500'
                ); }
  __ngnum_15() { const v = this.burnRatePerHour(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ngnum_16() { const v = this.remainingUsd(); return `${"$"}${typeof v === 'number' ? (v.toFixed(2)) : v}${""}`; }
  __ng_17() { return (cn('h-full rounded-full transition-colors duration-200', this.barTone())); }
  __ngst_18() { return __agStyle({ width: `${this.smoothBarPct().toFixed(2)}%` }, null); }
  __ngst_19() { return __agStyle({ left: `${WARNING_THRESHOLD * 100}%` }, null); }
  __nglist_20() {
    return (BUDGET_CAPS || []).map((option: any, __idx: number) => {
              const active = this.cap() === option;
              return { __br: 0, option, active, __idx };
            });
  }
  __ng_21(__r_21: any, __i_21: any) { return (__r_21.active); }
  __ngev_22($event: any, __r_21: any, __i_21: any) { return (() => this.handleSelectCap(__r_21.option))($event); }
  __ng_23(__r_21: any, __i_21: any) { return (cn(
                    'font-mono-num relative cursor-pointer rounded-[6px] px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                    __r_21.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_24(__r_21: any, __i_21: any) { return (__r_21.active); }
  __ng_25(__r_21: any, __i_21: any) { return (__r_21.option); }
  __ng_26() { return (cn(
            'flex items-center justify-between gap-3 rounded-[10px] px-3.5 py-2.5 transition-colors duration-150',
            this.isFrozen()
              ? 'bg-rose-500/[0.06] shadow-[inset_0_0_0_1px_rgba(225,29,72,0.2)]'
              : 'bg-[var(--surface-subtle)] shadow-[var(--shadow-hairline)]'
          )); }
  __ng_27() { return (this.isFrozen()
                ? 'Engaged · Toggle off to resume spend'
                : 'Standby · Flip to freeze all agent spend'); }
  __ng_28() { return (cn(
                'text-[11px] font-medium',
                this.isFrozen() ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--fg-subtle)]'
              )); }
  __ng_29() { return (this.isFrozen() ? 'Frozen' : 'Live'); }
  __ngsw_30() { return Boolean(this.isFrozen()); }
  __ngswt_31() { (this.handleToggleBreaker)(!(this.isFrozen())); }
}
