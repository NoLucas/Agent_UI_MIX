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
  "Maximize2": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "MoveHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "RotateCcw": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SlidersHorizontal": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Square": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "SunMedium": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Maximize2 = "Maximize2";
const MoveHorizontal = "MoveHorizontal";
const RotateCcw = "RotateCcw";
const SlidersHorizontal = "SlidersHorizontal";
const Square = "Square";
const SunMedium = "SunMedium";
interface InspectorState {
  radius: number;
  padding: number;
  opacity: number;
  scale: number;
}
interface ScrubControlSpec {
  key: keyof InspectorState;
  label: string;
  unit: string;
  min: number;
  max: number;
  pxPerUnit: number;
  Icon: React.ComponentType<{ className?: string }>;
}
interface ScrubFieldProps {
  spec: ScrubControlSpec;
  value: number;
  defaultValue: number;
  onChange: (next: number) => void;
  onElasticChange: (elasticValue: number | null) => void;
}
const DEFAULTS: InspectorState = {
  radius: 16,
  padding: 10,
  opacity: 100,
  scale: 100,
};
const CONTROLS: ScrubControlSpec[] = [
  { key: 'radius', label: 'Radius', unit: 'px', min: 0, max: 28, pxPerUnit: 5, Icon: Square },
  {
    key: 'padding',
    label: 'Padding',
    unit: 'px',
    min: 8,
    max: 26,
    pxPerUnit: 6,
    Icon: MoveHorizontal,
  },
  {
    key: 'opacity',
    label: 'Opacity',
    unit: '%',
    min: 25,
    max: 100,
    pxPerUnit: 2.2,
    Icon: SunMedium,
  },
  { key: 'scale', label: 'Scale', unit: '%', min: 80, max: 115, pxPerUnit: 4, Icon: Maximize2 },
];

@Component({
  selector: 'ag-sub-scrub-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\" [attr.style]=\"__ngst_1()\"><div aria-hidden=\"true\" [attr.class]=\"__ng_2()\" [attr.style]=\"__ngst_3()\"></div><div role=\"slider\" [attr.tabIndex]=\"__ng_4()\" [attr.aria-label]=\"__ng_5()\" [attr.aria-valuemin]=\"__ng_6()\" [attr.aria-valuemax]=\"__ng_7()\" [attr.aria-valuenow]=\"__ng_8()\" (pointerdown)=\"__ngev_9($event)\" (pointermove)=\"__ngev_10($event)\" (pointerup)=\"__ngev_11($event)\" (pointercancel)=\"__ngev_12($event)\" (dblclick)=\"__ngev_13($event)\" (keydown)=\"__ngev_14($event)\" class=\"flex flex-1 cursor-ew-resize items-center gap-1.5 py-0.5 text-[11.5px] font-medium text-[var(--fg-muted)] outline-none focus-visible:text-[var(--fg)]\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngdic_16())\" [innerHTML]=\"__ngDynIcon(__ng_15())\"></span><span [attr.class]=\"__ng_17()\">{{ __ng_18() }}</span>@if (__ng_19()) { <span aria-hidden=\"true\" class=\"h-1 w-1 rounded-full bg-sky-500/80\"></span> }</div><div class=\"flex items-center gap-0.5\"><input type=\"number\" [attr.min]=\"__ng_20()\" [attr.max]=\"__ng_21()\" [value]=\"__ng_22()\" [attr.aria-label]=\"__ng_23()\" (input)=\"__ngev_24($event)\" class=\"font-mono-num w-[38px] bg-transparent text-right text-[12px] font-medium text-[var(--fg)] outline-none [appearance:textfield] [&amp;::-webkit-inner-spin-button]:appearance-none [&amp;::-webkit-outer-spin-button]:appearance-none\" /><span class=\"font-mono-num w-[14px] text-[10.5px] text-[var(--fg-subtle)]\">{{ __ng_25() }}</span></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.justify-between { justify-content:space-between }\n.rounded-\\[8px\\] { border-radius:8px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.p-3 { padding:12px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.mb-2\\.5 { margin-bottom:10px }\n.items-center { align-items:center }\n.text-\\[11px\\] { font-size:11px }\n.font-medium { font-weight:500 }\n.tracking-\\[0\\.02em\\] { letter-spacing:0.02em }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.uppercase { text-transform:uppercase }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.gap-2 { gap:8px }\n.mt-3 { margin-top:12px }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.pt-2\\.5 { padding-top:10px }"],
})
class ScrubFieldSubComponent {
  @Input() inputClass = '';
  @Input() spec: any = undefined;
  @Input() value: any = undefined;
  @Input() defaultValue: any = undefined;
  @Input() onChange: any = undefined;
  @Input() onElasticChange: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly originRef: { current: any } = { current: null };
  readonly scrubbing = signal(false);
  readonly setScrubbing = (__next: any) => { if (typeof __next === 'function') this.scrubbing.update(__next); else this.scrubbing.set(__next); };
  readonly overshootPx = signal(0);
  readonly setOvershootPx = (__next: any) => { if (typeof __next === 'function') this.overshootPx.update(__next); else this.overshootPx.set(__next); };
  readonly smoothPct = computed(() => (this.pct()));
  readonly smoothNudge = computed(() => (this.overshootPx()));
  readonly __der_25 = computed(() => (this.spec));
  readonly Icon = computed(() => (this.__der_25() as any).Icon);
  readonly clamp = (n: number) => Math.max(this.spec.min, Math.min(this.spec.max, Math.round(n)));
  readonly handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    this.originRef.current = { x: e.clientX, startVal: this.value };
    this.setScrubbing(true);
    this.setOvershootPx(0);
  };
  readonly handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.originRef.current) return;
    const dx = e.clientX - this.originRef.current.x;
    const precision = e.shiftKey ? 0.35 : 1;
    const raw = this.originRef.current.startVal + (dx / this.spec.pxPerUnit) * precision;
    const range = this.spec.max - this.spec.min;

    // Asymptotic iOS rubber-banding when scrubbing past min/max bounds
    const elastic = rubberBandClamp(raw, this.spec.min, this.spec.max, range * 0.36, 0.55);
    const overUnits = raw < this.spec.min ? raw - this.spec.min : raw > this.spec.max ? raw - this.spec.max : 0;
    const dampedNudge = rubberBandClamp(overUnits * this.spec.pxPerUnit, 0, 0, 10, 0.55);

    this.setOvershootPx(dampedNudge);
    this.onElasticChange(overUnits !== 0 ? elastic : null);
    this.onChange(this.clamp(raw));
  };
  readonly handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (this.originRef.current) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      this.originRef.current = null;
      this.setScrubbing(false);
      this.setOvershootPx(0);
      this.onElasticChange(null);
    }
  };
  readonly pct = computed(() => (((this.value - this.spec.min) / (this.spec.max - this.spec.min)) * 100));
  readonly isModified = computed(() => (this.value !== this.defaultValue));
  readonly atBoundaryTension = computed(() => (Math.abs(this.overshootPx()) > 0.25));
  constructor() {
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
        'relative flex items-center justify-between gap-2 overflow-hidden rounded-[5px] px-2.5 py-1.5 transition-[background-color,box-shadow] duration-150 select-none will-change-transform',
        this.scrubbing()
          ? this.atBoundaryTension()
            ? 'bg-sky-500/[0.09] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.48)]'
            : 'bg-sky-500/[0.06] shadow-[inset_0_0_0_1px_rgba(14,165,233,0.34)]'
          : 'bg-[var(--surface)] shadow-[var(--shadow-hairline)] hover:bg-[var(--surface-hover)]'
      )); }
  __ngst_1() { return __agStyle({
        transform:
          Math.abs(this.smoothNudge()) > 0.03
            ? `translate3d(${this.smoothNudge().toFixed(2)}px, 0, 0)`
            : undefined,
      }, null); }
  __ng_2() { return (cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left transition-colors duration-150',
          this.scrubbing() ? 'bg-sky-500/75' : 'bg-zinc-400/25 dark:bg-zinc-500/30'
        )); }
  __ngst_3() { return __agStyle({ width: `${this.smoothPct()}%` }, null); }
  __ng_4() { return (0); }
  __ng_5() { return (`Scrub ${this.spec.label}`); }
  __ng_6() { return (this.spec.min); }
  __ng_7() { return (this.spec.max); }
  __ng_8() { return (this.value); }
  __ngev_9($event: any) { return (this.handlePointerDown)($event); }
  __ngev_10($event: any) { return (this.handlePointerMove)($event); }
  __ngev_11($event: any) { return (this.handlePointerUp)($event); }
  __ngev_12($event: any) { return (this.handlePointerUp)($event); }
  __ngev_13($event: any) { return (() => this.onChange(this.defaultValue))($event); }
  __ngev_14($event: any) { return ((e) => {
          const step = e.shiftKey ? 5 : 1;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            this.onChange(this.clamp(this.value + step));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            this.onChange(this.clamp(this.value - step));
          }
        })($event); }
  __ng_15() { return (this.Icon()); }
  __ngdic_16() { return cn(
            'h-3 w-3 shrink-0 transition-colors duration-150',
            this.scrubbing() ? 'text-sky-500' : 'text-[var(--fg-subtle)]'
          ); }
  __ng_17() { return (cn(this.scrubbing() && 'text-[var(--fg)]')); }
  __ng_18() { return (this.spec.label); }
  __ng_19() { return (this.isModified()); }
  __ng_20() { return (this.spec.min); }
  __ng_21() { return (this.spec.max); }
  __ng_22() { return (this.value); }
  __ng_23() { return (`${this.spec.label} value`); }
  __ngev_24($event: any) { return ((e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) this.onChange(this.clamp(parsed));
          })($event); }
  __ng_25() { return (this.spec.unit); }
}

@Component({
  selector: 'ag-canvas-node-inspector',
  standalone: true,
  imports: [ScrubFieldSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-4 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"SlidersHorizontal\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Canvas Node Inspector\n          </span>@if (__ng_2()) { <span class=\"font-mono-num rounded-[5px] bg-sky-500/[0.09] px-1.5 py-0.5 text-[10.5px] font-medium text-sky-600 dark:bg-sky-400/12 dark:text-sky-400\">{{ __ng_3() }}edited\n            </span> }</div><div class=\"flex items-center gap-3\"><label class=\"flex cursor-pointer items-center gap-1.5 text-[11px] text-[var(--fg-subtle)] select-none\"><span>Guides</span><button type=\"button\" role=\"switch\" [attr.class]=\"__ngswCls(__ngsw_4())\" (click)=\"__ngswt_5()\"><span class=\"block h-4 w-4 rounded-full bg-white shadow\"></span></button></label><span><button type=\"button\" [attr.class]=\"__ngb_6()\" [disabled]=\"__ng_7()\" (click)=\"__ngev_8($event)\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_9())\" [innerHTML]=\"__lucideSvg(\"RotateCcw\")\"></span>Reset\n            </button></span></div></div><div class=\"grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr]\"><div class=\"relative flex min-h-[212px] items-center justify-center overflow-hidden rounded-[8px] bg-[var(--surface-subtle)] p-6 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_10()\"><div class=\"font-mono-code pointer-events-none absolute top-2.5 left-2.5 rounded-[5px] bg-[var(--surface-elevated)]/90 px-1.5 py-0.5 text-[10px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)] backdrop-blur-xs\">node · billing-agent\n          </div><div class=\"relative w-full max-w-[236px] bg-[var(--surface-elevated)] transition-[box-shadow] duration-150 will-change-transform\" [attr.style]=\"__ngst_11()\">@if (__ng_12()) { <span class=\"font-mono-num pointer-events-none absolute -top-5 left-0 rounded-[4px] bg-sky-500/12 px-1.5 py-[1px] text-[9.5px] font-medium text-sky-600 dark:bg-sky-400/16 dark:text-sky-300\">r {{ __ng_13() }}px · p {{ __ng_14() }}px\n                </span><span class=\"font-mono-num pointer-events-none absolute right-0 -bottom-5 rounded-[4px] bg-[var(--surface-elevated)] px-1.5 py-[1px] text-[9.5px] text-[var(--fg-subtle)] shadow-[var(--shadow-hairline)]\">{{ __ng_15() }}× · {{ __ng_16() }}%\n                </span> }<div class=\"flex items-center justify-between gap-2\"><div class=\"flex items-center gap-1.5\"><span class=\"inline-flex items-center gap-1\">@for (__t of __ngtb_17(); track $index) { <span class=\"rounded bg-[var(--surface-muted)] px-1 py-0.5 text-[10px]\">{{ __t }}</span> }</span><span class=\"text-[12px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Ledger Sync\n                </span></div><span [attr.class]=\"__ngsp_18()\">{{ __ngspl_18() }}</span></div><div class=\"mt-2.5 bg-[var(--surface-subtle)] px-2.5 py-2 shadow-[var(--shadow-hairline)]\" [attr.style]=\"__ngst_20()\"><div class=\"text-[11px] leading-[1.4] text-[var(--fg-muted)]\">Reconciling 142 Stripe invoices against Postgres ledger\n              </div><div class=\"font-mono-num mt-1.5 flex items-center justify-between text-[10.5px] text-[var(--fg-subtle)]\"><span>claude-sonnet-4</span><span>$0.14</span></div></div></div></div><div class=\"flex flex-col justify-between rounded-[8px] bg-[var(--surface-subtle)] p-3 shadow-[var(--shadow-hairline)]\"><div><div class=\"mb-2.5 flex items-center justify-between\"><span class=\"text-[11px] font-medium tracking-[0.02em] text-[var(--fg-subtle)] uppercase\">Geometry &amp;amp; Surface\n              </span><span class=\"text-[10.5px] text-[var(--fg-subtle)]\">Drag labels ↔</span></div><div class=\"flex flex-col gap-2\">@for (spec of (__ng_21() || []); track $index; let __i_21 = $index) { <ag-sub-scrub-field [spec]=\"__ng_22(spec, __i_21)\" [value]=\"__ng_23(spec, __i_21)\" [defaultValue]=\"__ng_24(spec, __i_21)\" [onChange]=\"__ng_25(spec, __i_21)\" [onElasticChange]=\"__ng_26(spec, __i_21)\"></ag-sub-scrub-field> }</div></div><div class=\"mt-3 flex items-center justify-between border-t border-[var(--hairline)] pt-2.5 text-[10.5px] text-[var(--fg-subtle)]\"><span>Hold Shift for fine scrub</span><span class=\"font-mono-num\">inner r={{ __ng_27() }}px</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n.flex { display:flex }\n.flex-col { flex-direction:column }\n.justify-between { justify-content:space-between }\n.rounded-\\[8px\\] { border-radius:8px }\n.bg-\\[var\\(--surface-subtle\\)\\] { background-color:var(--surface-subtle) }\n.p-3 { padding:12px }\n.shadow-\\[var\\(--shadow-hairline\\)\\] { box-shadow:var(--shadow-hairline) }\n.mb-2\\.5 { margin-bottom:10px }\n.items-center { align-items:center }\n.text-\\[11px\\] { font-size:11px }\n.font-medium { font-weight:500 }\n.tracking-\\[0\\.02em\\] { letter-spacing:0.02em }\n.text-\\[var\\(--fg-subtle\\)\\] { color:var(--fg-subtle) }\n.uppercase { text-transform:uppercase }\n.text-\\[10\\.5px\\] { font-size:10.5px }\n.gap-2 { gap:8px }\n.mt-3 { margin-top:12px }\n.border-t { border-top:1px solid var(--hairline) }\n.border-\\[var\\(--hairline\\)\\] { border-color:var(--hairline) }\n.pt-2\\.5 { padding-top:10px }"],
})
export class CanvasNodeInspectorComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly values = signal<InspectorState>(DEFAULTS);
  readonly setValues = (__next: any) => { if (typeof __next === 'function') this.values.update(__next); else this.values.set(__next); };
  readonly elasticPreview = signal<Partial<InspectorState>>({});
  readonly setElasticPreview = (__next: any) => { if (typeof __next === 'function') this.elasticPreview.update(__next); else this.elasticPreview.set(__next); };
  readonly showGuides = signal(true);
  readonly setShowGuides = (__next: any) => { if (typeof __next === 'function') this.showGuides.update(__next); else this.showGuides.set(__next); };
  readonly smoothRadius = computed(() => (this.targetRadius()));
  readonly smoothPadding = computed(() => (this.targetPadding()));
  readonly smoothOpacity = computed(() => (this.targetOpacity()));
  readonly smoothScale = computed(() => (this.targetScale()));
  readonly hasElastic = computed(() => (Object.keys(this.elasticPreview()).length > 0));
  readonly halfLife = computed(() => (this.hasElastic() ? 0.045 : 0.075));
  readonly targetRadius = computed(() => (Math.max(0, this.elasticPreview().radius ?? this.values().radius)));
  readonly targetPadding = computed(() => (Math.max(4, this.elasticPreview().padding ?? this.values().padding)));
  readonly targetOpacity = computed(() => (Math.max(12, Math.min(100, this.elasticPreview().opacity ?? this.values().opacity)) / 100));
  readonly targetScale = computed(() => ((this.elasticPreview().scale ?? this.values().scale) / 100));
  readonly modifiedCount = computed(() => ((Object.keys(DEFAULTS) as (keyof InspectorState)[]).filter(
    (k) => this.values()[k] !== DEFAULTS[k]
  ).length));
  readonly isDirty = computed(() => (this.modifiedCount() > 0));
  readonly innerRadius = computed(() => (Math.max(4, this.values().radius - this.values().padding)));
  readonly smoothInnerRadius = computed(() => (Math.max(4, this.smoothRadius() - this.smoothPadding())));
  readonly updateField = (key: keyof InspectorState, next: number) => {
    this.setValues((prev) => ({ ...prev, [key]: next }));
  };
  readonly updateElastic = (key: keyof InspectorState, elastic: number | null) => {
    this.setElasticPreview((prev) => {
      if (elastic === null) {
        if (!(key in prev)) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: elastic };
    });
  };
  constructor() {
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
  __ng_2() { return (this.isDirty()); }
  __ng_3() { return (this.modifiedCount()); }
  __ngsw_4() { return Boolean(this.showGuides()); }
  __ngswt_5() { (this.setShowGuides)(!(this.showGuides())); }
  __ngb_6() { return this.__btnCls(this.isDirty() ? 'secondary' : 'ghost', "xs", ""); }
  __ng_7() { return (!this.isDirty()); }
  __ngev_8($event: any) { return (() => {
                this.setValues(DEFAULTS);
                this.setElasticPreview({});
              })($event); }
  __ngic_9() { return "h-3 w-3"; }
  __ngst_10() { return __agStyle({
            backgroundImage:
              'radial-gradient(circle, var(--hairline-strong) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }, null); }
  __ngst_11() { return __agStyle({
              transform: `scale(${this.smoothScale().toFixed(4)})`,
              opacity: this.smoothOpacity(),
              borderRadius: `${this.smoothRadius().toFixed(2)}px`,
              padding: `${this.smoothPadding().toFixed(2)}px`,
              boxShadow: this.showGuides()
                ? '0 0 0 1px rgba(14,165,233,0.42), var(--shadow-floating)'
                : 'var(--shadow-floating)',
            }, null); }
  __ng_12() { return (this.showGuides()); }
  __ng_13() { return (this.values().radius); }
  __ng_14() { return (this.values().padding); }
  __ng_15() { return ((this.values().scale / 100).toFixed(2)); }
  __ng_16() { return (this.values().opacity); }
  __ngtb_17() { return (['database', 'stripe']) || []; }
  __ngsp_18() { return __statusPillMeta("running").cls; }
  __ngspl_18() { return __statusPillMeta("running").label; }
  __ngst_20() { return __agStyle({ borderRadius: `${this.smoothInnerRadius().toFixed(2)}px` }, null); }
  __ng_21() { return (CONTROLS); }
  __ng_22(spec: any, __i_21: any) { return (spec); }
  __ng_23(spec: any, __i_21: any) { return (this.values()[spec.key]); }
  __ng_24(spec: any, __i_21: any) { return (DEFAULTS[spec.key]); }
  __ng_25(spec: any, __i_21: any) { return ((next) => this.updateField(spec.key, next)); }
  __ng_26(spec: any, __i_21: any) { return ((elastic) => this.updateElastic(spec.key, elastic)); }
  __ng_27() { return (this.innerRadius()); }
}
