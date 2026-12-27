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
  "Gauge": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Pause": [["circle",{"cx":"12","cy":"12","r":"8"}]],
  "Play": [["circle",{"cx":"12","cy":"12","r":"8"}]]
};
const Gauge = "Gauge";
const Pause = "Pause";
const Play = "Play";
type ThroughputMode = 'steady' | 'burst';
type ZoneId = 'nominal' | 'headroom' | 'burst';
interface TelemetrySample {
  tokPerSec: number;
  streams: number;
  ttftMs: number;
  queueDepth: number;
}
interface GaugeZoneDef {
  id: ZoneId;
  label: string;
  rangeLabel: string;
  bandRangePct: string;
  start: number;
  end: number;
  capTokPerSec: number;
  color: string;
  peakColor?: string;
}
interface GaugeZoneArcProps {
  zone: GaugeZoneDef;
  smoothRatio: number;
  isActive: boolean;
  isDimmed: boolean;
  isPeakLoad: boolean;
  onHover: (id: ZoneId | null) => void;
}
const MAX_CAPACITY = 5000;
const THRESHOLD_RATIO = 0.8;
const GAUGE_ZONES: GaugeZoneDef[] = [
  {
    id: 'nominal',
    label: 'Nominal',
    rangeLabel: '0–3k',
    bandRangePct: '0–60% band',
    start: 0,
    end: 0.592,
    capTokPerSec: 3000,
    color: 'var(--chart-blue)',
  },
  {
    id: 'headroom',
    label: 'Headroom',
    rangeLabel: '3k–4k',
    bandRangePct: '60–80% band',
    start: 0.608,
    end: 0.792,
    capTokPerSec: 4000,
    color: 'var(--chart-violet)',
  },
  {
    id: 'burst',
    label: 'Burst',
    rangeLabel: '4k–5k',
    bandRangePct: '80–100% band',
    start: 0.808,
    end: 1,
    capTokPerSec: 5000,
    color: 'var(--chart-amber)',
    peakColor: 'var(--chart-magenta)',
  },
];
const MODE_SAMPLES: Record<ThroughputMode, TelemetrySample[]> = {
  steady: [
    { tokPerSec: 2480, streams: 18, ttftMs: 142, queueDepth: 2 },
    { tokPerSec: 2590, streams: 19, ttftMs: 138, queueDepth: 1 },
    { tokPerSec: 2360, streams: 17, ttftMs: 146, queueDepth: 2 },
    { tokPerSec: 2640, streams: 20, ttftMs: 144, queueDepth: 3 },
    { tokPerSec: 2420, streams: 18, ttftMs: 140, queueDepth: 1 },
  ],
  burst: [
    { tokPerSec: 4320, streams: 42, ttftMs: 214, queueDepth: 11 },
    { tokPerSec: 4580, streams: 46, ttftMs: 228, queueDepth: 14 },
    { tokPerSec: 4160, streams: 39, ttftMs: 198, queueDepth: 9 },
    { tokPerSec: 4490, streams: 44, ttftMs: 222, queueDepth: 13 },
    { tokPerSec: 4240, streams: 41, ttftMs: 206, queueDepth: 10 },
  ],
};
const CX = 130;
const CY = 126;
const R = 94;
const STROKE_BASE = 11.5;
const STROKE_ACTIVE = 14.5;
function polarOnArch(cx: number, cy: number, r: number, frac: number) {
  const angle = Math.PI * (1 - frac);
  return {
    x: cx + r * Math.cos(angle),
    y: cy - r * Math.sin(angle),
  };
}
function describeSemiArc(cx: number, cy: number, r: number, f0: number, f1: number) {
  const start = polarOnArch(cx, cy, r, f0);
  const end = polarOnArch(cx, cy, r, f1);
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 0 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

@Component({
  selector: 'ag-sub-gauge-zone-arc',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<g><path [attr.d]=\"__ng_0()\" fill=\"none\" stroke=\"var(--chart-grid)\" strokeLinecap=\"butt\" [attr.style]=\"__ngst_1()\" /><path [attr.d]=\"__ng_2()\" fill=\"none\" [attr.stroke]=\"__ng_3()\" strokeLinecap=\"butt\" [attr.strokeDasharray]=\"__ng_4()\" [attr.strokeDashoffset]=\"__ng_5()\" [attr.strokeOpacity]=\"__ng_6()\" [attr.style]=\"__ngst_7()\" /><path [attr.d]=\"__ng_8()\" fill=\"none\" stroke=\"transparent\" [attr.strokeWidth]=\"__ng_9()\" class=\"cursor-pointer\" (mouseenter)=\"__ngev_10($event)\" (mouseleave)=\"__ngev_11($event)\" /></g>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
class GaugeZoneArcSubComponent {
  @Input() inputClass = '';
  @Input() zone: any = undefined;
  @Input() smoothRatio: any = undefined;
  @Input() isActive: any = undefined;
  @Input() isDimmed: any = undefined;
  @Input() isPeakLoad: any = undefined;
  @Input() onHover: any = undefined;
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly arcPath = computed(() => ((describeSemiArc(CX, CY, R, this.zone.start, this.zone.end))));
  readonly zoneLen = computed(() => ((this.zone.end - this.zone.start) * Math.PI * R));
  readonly local = computed(() => (Math.max(0, Math.min(1, (this.smoothRatio - this.zone.start) / (this.zone.end - this.zone.start)))));
  readonly dashOffset = computed(() => (this.local() <= 0.0005 ? this.zoneLen() + 2 : this.zoneLen() * (1 - this.local())));
  readonly fillOpacity = computed(() => (this.smoothRatio > this.zone.start + 0.001 ? 1 : 0));
  readonly fillColor = computed(() => (this.isPeakLoad && this.zone.peakColor ? this.zone.peakColor : this.zone.color));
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
  __ng_0() { return (this.arcPath()); }
  __ngst_1() { return __agStyle(null, {
          strokeWidth: this.isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: this.isDimmed ? 0.35 : 1,
        }); }
  __ng_2() { return (this.arcPath()); }
  __ng_3() { return (this.fillColor()); }
  __ng_4() { return (`${this.zoneLen()} ${this.zoneLen() + 4}`); }
  __ng_5() { return (this.dashOffset()); }
  __ng_6() { return (this.fillOpacity()); }
  __ngst_7() { return __agStyle({
          transition: 'stroke 280ms cubic-bezier(0.22, 1, 0.36, 1)',
        }, {
          strokeWidth: this.isActive ? STROKE_ACTIVE : STROKE_BASE,
          opacity: this.isDimmed ? 0.35 : 1,
        }); }
  __ng_8() { return (this.arcPath()); }
  __ng_9() { return (24); }
  __ngev_10($event: any) { return (() => this.onHover(this.zone.id))($event); }
  __ngev_11($event: any) { return (() => this.onHover(null))($event); }
}

@Component({
  selector: 'ag-agent-throughput-gauge',
  standalone: true,
  imports: [GaugeZoneArcSubComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: "<div [attr.class]=\"__ng_0()\"><div class=\"mb-3 flex flex-wrap items-center justify-between gap-2\"><div class=\"flex items-center gap-2\"><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_1())\" [innerHTML]=\"__lucideSvg(\"Gauge\")\"></span><span class=\"text-[13px] font-medium tracking-[-0.01em] text-[var(--fg)]\">Throughput Gauge\n          </span><button type=\"button\" (click)=\"__ngev_2($event)\" [attr.aria-label]=\"__ng_3()\" class=\"inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]\">@if (__ng_4()) { <span class=\"inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500/15 text-[10px] text-sky-700\">✓</span><span>Live</span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_5())\" [innerHTML]=\"__lucideSvg(\"Pause\")\"></span> } @else { <span class=\"h-1.5 w-1.5 rounded-full bg-[var(--fg-subtle)]\"></span><span>Paused</span><span [attr.class]=\"cn('inline-flex items-center justify-center shrink-0', __ngic_6())\" [innerHTML]=\"__lucideSvg(\"Play\")\"></span> }</button></div><div class=\"inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--surface-subtle)] p-0.5\">@for (__r_8 of __nglist_7(); track $index; let __i_8 = $index) { <button type=\"button\" (click)=\"__ngev_8($event, __r_8, __i_8)\" [attr.class]=\"__ng_9(__r_8, __i_8)\">@if (__ng_10(__r_8, __i_8)) { <span class=\"absolute inset-0 rounded-[6px] bg-[var(--surface)] shadow-[var(--shadow-hairline)]\"></span> }<span class=\"relative z-10\">{{ __ng_11(__r_8, __i_8) }}</span></button> }</div></div><div class=\"relative flex flex-col items-center pt-1 pb-2\" (mouseleave)=\"__ngev_12($event)\"><div class=\"relative w-full max-w-[274px]\"><svg viewBox=\"0 0 260 146\" class=\"h-auto w-full overflow-visible\" role=\"img\" [attr.aria-label]=\"__ng_13()\"><g aria-hidden=\"true\" pointerEvents=\"none\">@for (t of (__ng_14() || []); track $index; let idx = $index) { <line [attr.x1]=\"__ng_15(t, idx)\" [attr.y1]=\"__ng_16(t, idx)\" [attr.x2]=\"__ng_17(t, idx)\" [attr.y2]=\"__ng_18(t, idx)\" [attr.stroke]=\"__ng_19(t, idx)\" [attr.strokeWidth]=\"__ng_20(t, idx)\" strokeLinecap=\"round\" /> }</g>@for (__r_22 of __nglist_21(); track $index; let __i_22 = $index) { <ag-sub-gauge-zone-arc [zone]=\"__ng_22(__r_22, __i_22)\" [smoothRatio]=\"__ng_23(__r_22, __i_22)\" [isActive]=\"__ng_24(__r_22, __i_22)\" [isDimmed]=\"__ng_25(__r_22, __i_22)\" [isPeakLoad]=\"__ng_26(__r_22, __i_22)\" [onHover]=\"__ng_27(__r_22, __i_22)\"></ag-sub-gauge-zone-arc> }<line [attr.x1]=\"__ng_28()\" [attr.y1]=\"__ng_29()\" [attr.x2]=\"__ng_30()\" [attr.y2]=\"__ng_31()\" stroke=\"var(--chart-amber)\" [attr.strokeOpacity]=\"__ng_32()\" [attr.strokeWidth]=\"__ng_33()\" strokeLinecap=\"round\" pointerEvents=\"none\" /><g pointerEvents=\"none\" [attr.style]=\"__ngst_34()\"><line [attr.x1]=\"__ng_35()\" [attr.y1]=\"__ng_36()\" [attr.x2]=\"__ng_37()\" [attr.y2]=\"__ng_38()\" [attr.stroke]=\"__ng_39()\" [attr.strokeWidth]=\"__ng_40()\" strokeLinecap=\"round\" [attr.strokeOpacity]=\"__ng_41()\" /><circle [attr.cx]=\"__ng_42()\" [attr.cy]=\"__ng_43()\" [attr.r]=\"__ng_44()\" fill=\"var(--surface)\" /><circle [attr.cx]=\"__ng_45()\" [attr.cy]=\"__ng_46()\" [attr.r]=\"__ng_47()\" [attr.fill]=\"__ng_48()\" [attr.style]=\"__ngst_49()\" /><circle [attr.cx]=\"__ng_50()\" [attr.cy]=\"__ng_51()\" [attr.r]=\"__ng_52()\" fill=\"var(--surface)\" /></g><text [attr.x]=\"__ng_53()\" [attr.y]=\"__ng_54()\" textAnchor=\"middle\" class=\"font-mono-num fill-[var(--fg-subtle)] text-[9.5px]\">0\n            </text><text [attr.x]=\"__ng_55()\" [attr.y]=\"__ng_56()\" textAnchor=\"middle\" class=\"font-mono-num fill-[var(--fg-subtle)] text-[9.5px]\">5k\n            </text></svg><div class=\"pointer-events-none absolute inset-x-0 bottom-[16px] flex flex-col items-center text-center\"><span class=\"font-mono-num\">{{ __ngnum_57() }}</span><span class=\"mt-1 text-[11px] font-medium text-[var(--fg-subtle)]\">{{ __ng_58() }}</span><span class=\"font-mono-num mt-1.5 inline-flex items-center gap-1.5 rounded-[5px] bg-[var(--surface-subtle)] px-2 py-[2px] text-[10px] font-medium text-[var(--fg-muted)]\"><span class=\"h-1.5 w-1.5 rounded-full transition-colors duration-200\" [attr.style]=\"__ngst_59()\"></span>{{ __ng_60() }}</span></div></div><div class=\"mt-1 flex flex-wrap items-center justify-center gap-1.5\">@for (__r_62 of __nglist_61(); track $index; let __i_62 = $index) { <button type=\"button\" (mouseenter)=\"__ngev_62($event, __r_62, __i_62)\" (focus)=\"__ngev_63($event, __r_62, __i_62)\" (blur)=\"__ngev_64($event, __r_62, __i_62)\" [attr.class]=\"__ng_65(__r_62, __i_62)\" [attr.style]=\"__ngst_66(__r_62, __i_62)\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_67(__r_62, __i_62)\"></span><span>{{ __ng_68(__r_62, __i_62) }}</span><span class=\"font-mono-num text-[9.5px] opacity-75\">{{ __ng_69(__r_62, __i_62) }}</span></button> }</div></div><div class=\"mt-2.5 grid grid-cols-3 divide-x divide-[var(--hairline)] border-t border-[var(--hairline)] pt-3\"><div class=\"pr-3\"><div class=\"flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_70()\"></span>Streams\n          </div><div class=\"font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_71() }}</span></div></div><div class=\"px-3\"><div class=\"flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_72()\"></span>Median TTFT\n          </div><div class=\"font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_73() }}</span></div></div><div class=\"pl-3\"><div class=\"flex items-center gap-1.5 text-[10.5px] text-[var(--fg-subtle)]\"><span class=\"h-1.5 w-1.5 rounded-full\" [attr.style]=\"__ngst_74()\"></span>Queue\n          </div><div class=\"font-mono-num mt-0.5 text-[13.5px] font-medium text-[var(--fg)]\"><span class=\"font-mono-num\">{{ __ngnum_75() }}</span></div></div></div></div>",
  styles: ["\n:host, .ag-root {\n  --canvas: #f8f9fb;\n  --stage: #f3f4f7;\n  --surface: #ffffff;\n  --surface-elevated: #ffffff;\n  --surface-subtle: rgba(15, 23, 42, 0.028);\n  --surface-muted: rgba(15, 23, 42, 0.052);\n  --surface-hover: rgba(15, 23, 42, 0.044);\n  --chart-tile: rgba(15, 23, 42, 0.04);\n  --fg: rgba(15, 23, 42, 0.89);\n  --fg-strong: #0c1220;\n  --fg-muted: rgba(15, 23, 42, 0.62);\n  --fg-subtle: rgba(15, 23, 42, 0.49);\n  --hairline: rgba(15, 23, 42, 0.076);\n  --hairline-strong: rgba(15, 23, 42, 0.14);\n  --accent-sky: #0190fe;\n  --accent-emerald: #1e9e68;\n  --accent-amber: #d97706;\n  --accent-rose: #e5484d;\n  --accent-violet: #6b5bc6;\n  --shadow-hairline: 0 0 0 0.5px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04);\n  --shadow-floating: 0 0 0 0.5px rgba(15, 23, 42, 0.09), 0 8px 24px -6px rgba(15, 23, 42, 0.12);\n  font-family: -apple-system, BlinkMacSystemFont, \"Inter\", \"Segoe UI\", Roboto, sans-serif;\n  color: var(--fg);\n  box-sizing: border-box;\n}\n*, *::before, *::after { box-sizing: border-box; }\nbutton, input, textarea, select { font: inherit; color: inherit; background: none; border: 0; margin: 0; padding: 0; }\n.surface-frame {\n  background: var(--surface);\n  border-radius: 14px;\n  box-shadow: 0 0 0 0.5px var(--hairline), 0 1px 3px rgba(15, 23, 42, 0.045), 0 6px 16px -8px rgba(15, 23, 42, 0.06);\n}\n.surface-inset {\n  background: var(--surface-subtle);\n  border-radius: 8px;\n  box-shadow: inset 0 0 0 0.5px var(--hairline);\n}\n.font-mono-num {\n  font-variant-numeric: tabular-nums lining-nums;\n  font-feature-settings: \"tnum\" 1;\n}\n.font-mono-code {\n  font-family: ui-monospace, \"JetBrains Mono\", \"SFMono-Regular\", Menlo, Consolas, monospace;\n  font-variant-numeric: tabular-nums;\n}\n.ag-fold-grid {\n  display: grid;\n  grid-template-rows: 0fr;\n  opacity: 0;\n  transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 190ms ease-out;\n}\n.ag-fold-grid[data-open=\"true\"] {\n  grid-template-rows: 1fr;\n  opacity: 1;\n}\n.ag-fold-inner { overflow: hidden; min-height: 0; }\n@keyframes ag-ray-pulse { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.96; } }\n.ui-ray-spinner line { stroke: currentColor; stroke-width: 1.5; stroke-linecap: round; animation: ag-ray-pulse 0.8s linear infinite; }\n\n"],
})
export class AgentThroughputGaugeComponent {
  @Input() className = '';
  private readonly __destroyRef = inject(DestroyRef);
  private readonly __sanitizer = inject(DomSanitizer);
  readonly cn = cn;
  readonly __copiedKey = signal<string | null>(null);
  readonly mode = signal<ThroughputMode>('steady');
  readonly setMode = (__next: any) => { if (typeof __next === 'function') this.mode.update(__next); else this.mode.set(__next); };
  readonly sampleIdx = signal<number>(0);
  readonly setSampleIdx = (__next: any) => { if (typeof __next === 'function') this.sampleIdx.update(__next); else this.sampleIdx.set(__next); };
  readonly live = signal<boolean>(true);
  readonly setLive = (__next: any) => { if (typeof __next === 'function') this.live.update(__next); else this.live.set(__next); };
  readonly hoveredZone = signal<ZoneId | null>(null);
  readonly setHoveredZone = (__next: any) => { if (typeof __next === 'function') this.hoveredZone.update(__next); else this.hoveredZone.set(__next); };
  readonly mounted = signal(false);
  readonly setMounted = (__next: any) => { if (typeof __next === 'function') this.mounted.update(__next); else this.mounted.set(__next); };
  readonly activeZoneDef = computed(() => (((this.hoveredZone() ? GAUGE_ZONES.find((z) => z.id === this.hoveredZone()) ?? null : null))));
  readonly ticks = computed(() => ((() => {
    const total = 20;
    return Array.from({ length: total + 1 }, (_, i) => {
      const frac = i / total;
      const angle = Math.PI * (1 - frac);
      const isMajor = i % 5 === 0;
      const innerR = R + (isMajor ? 10.5 : 11.5);
      const outerR = R + (isMajor ? 16 : 14);
      return {
        x1: CX + innerR * Math.cos(angle),
        y1: CY - innerR * Math.sin(angle),
        x2: CX + outerR * Math.cos(angle),
        y2: CY - outerR * Math.sin(angle),
        isMajor,
      };
    });
  })()));
  readonly ceilingNotch = computed(() => ((() => {
    const p1 = polarOnArch(CX, CY, R - 9.5, THRESHOLD_RATIO);
    const p2 = polarOnArch(CX, CY, R + 9.5, THRESHOLD_RATIO);
    return { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y };
  })()));
  readonly smoothRatio = computed(() => (this.mounted() ? this.ratio() : 0.02));
  readonly sample = computed(() => (MODE_SAMPLES[this.mode()][this.sampleIdx() % MODE_SAMPLES[this.mode()].length]));
  readonly ratio = computed(() => (Math.max(0.02, Math.min(1, this.sample().tokPerSec / MAX_CAPACITY))));
  readonly utilizationPct = computed(() => (Math.round(this.ratio() * 100)));
  readonly isHighLoad = computed(() => (this.smoothRatio() >= THRESHOLD_RATIO));
  readonly isPeakLoad = computed(() => (this.smoothRatio() >= 0.9));
  readonly liveZoneId = computed(() => (this.smoothRatio() >= 0.8 ? 'burst' : this.smoothRatio() >= 0.6 ? 'headroom' : 'nominal'));
  readonly tipPos = computed(() => (polarOnArch(CX, CY, R, this.smoothRatio())));
  readonly needleTail = computed(() => (polarOnArch(CX, CY, R - 18, this.smoothRatio())));
  readonly needleTip = computed(() => (polarOnArch(CX, CY, R - 8, this.smoothRatio())));
  readonly liveAccentColor = computed(() => (this.isPeakLoad()
    ? 'var(--chart-magenta)'
    : this.isHighLoad()
      ? 'var(--chart-amber)'
      : this.smoothRatio() >= 0.6
        ? 'var(--chart-violet)'
        : 'var(--chart-blue)'));
  readonly pillDotColor = computed(() => (this.activeZoneDef()
    ? this.activeZoneDef().id === 'burst' && this.isPeakLoad() && this.activeZoneDef().peakColor
      ? this.activeZoneDef().peakColor
      : this.activeZoneDef().color
    : this.liveAccentColor()));
  constructor() {
    effect((onCleanup) => {
      void ([]); const __cleanup = (() => {
    this.setMounted(true);
  })();
      if (typeof __cleanup === 'function') onCleanup(__cleanup);
    });
    effect((onCleanup) => {
      void ([this.live(), this.mode()]); const __cleanup = (() => {
    if (!this.live()) return;
    const timer = window.setInterval(() => {
      this.setSampleIdx((prev) => (prev + 1) % MODE_SAMPLES[this.mode()].length);
    }, 2200);
    return () => window.clearInterval(timer);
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
  __ngic_1() { return "h-3.5 w-3.5"; }
  __ngev_2($event: any) { return (() => this.setLive((v) => !v))($event); }
  __ng_3() { return (this.live() ? 'Pause live sampling' : 'Resume live sampling'); }
  __ng_4() { return (this.live()); }
  __ngic_5() { return "ml-0.5 h-2.5 w-2.5 opacity-60"; }
  __ngic_6() { return "ml-0.5 h-2.5 w-2.5 opacity-60"; }
  __nglist_7() {
    return ((
              [
                { id: 'steady', label: 'Steady' },
                { id: 'burst', label: 'Burst' },
              ] as const
            ) || []).map((opt: any, __idx: number) => {
              const active = this.mode() === opt.id;
              return { __br: 0, opt, active, __idx };
            });
  }
  __ngev_8($event: any, __r_8: any, __i_8: any) { return (() => {
                    this.setMode(__r_8.opt.id);
                    this.setSampleIdx(0);
                  })($event); }
  __ng_9(__r_8: any, __i_8: any) { return (cn(
                    'relative cursor-pointer rounded-[6px] px-2.5 py-0.5 text-[11px] font-medium transition-colors duration-150',
                    __r_8.active
                      ? 'text-[var(--fg)]'
                      : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                  )); }
  __ng_10(__r_8: any, __i_8: any) { return (__r_8.active); }
  __ng_11(__r_8: any, __i_8: any) { return (__r_8.opt.label); }
  __ngev_12($event: any) { return (() => this.setHoveredZone(null))($event); }
  __ng_13() { return (`Live throughput ${this.sample().tokPerSec} tokens per second at ${this.utilizationPct()}% capacity`); }
  __ng_14() { return (this.ticks()); }
  __ng_15(t: any, idx: any) { return (t.x1); }
  __ng_16(t: any, idx: any) { return (t.y1); }
  __ng_17(t: any, idx: any) { return (t.x2); }
  __ng_18(t: any, idx: any) { return (t.y2); }
  __ng_19(t: any, idx: any) { return (t.isMajor ? 'var(--chart-baseline)' : 'var(--chart-grid)'); }
  __ng_20(t: any, idx: any) { return (t.isMajor ? 1.2 : 0.9); }
  __nglist_21() {
    return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
              const isActive = this.hoveredZone() === zone.id;
              const isDimmed = this.hoveredZone() !== null && !isActive;

              return { __br: 0, zone, isActive, isDimmed, __idx };
            });
  }
  __ng_22(__r_22: any, __i_22: any) { return (__r_22.zone); }
  __ng_23(__r_22: any, __i_22: any) { return (this.smoothRatio()); }
  __ng_24(__r_22: any, __i_22: any) { return (__r_22.isActive); }
  __ng_25(__r_22: any, __i_22: any) { return (__r_22.isDimmed); }
  __ng_26(__r_22: any, __i_22: any) { return (this.isPeakLoad()); }
  __ng_27(__r_22: any, __i_22: any) { return (this.setHoveredZone); }
  __ng_28() { return (this.ceilingNotch().x1); }
  __ng_29() { return (this.ceilingNotch().y1); }
  __ng_30() { return (this.ceilingNotch().x2); }
  __ng_31() { return (this.ceilingNotch().y2); }
  __ng_32() { return (this.isHighLoad() ? 0.85 : 0.45); }
  __ng_33() { return (1.15); }
  __ngst_34() { return __agStyle({
                opacity: this.hoveredZone() !== null && this.hoveredZone() !== this.liveZoneId() ? 0.35 : 1,
                transition: 'opacity 180ms cubic-bezier(0.22, 1, 0.36, 1)',
              }, null); }
  __ng_35() { return (this.needleTail().x); }
  __ng_36() { return (this.needleTail().y); }
  __ng_37() { return (this.needleTip().x); }
  __ng_38() { return (this.needleTip().y); }
  __ng_39() { return (this.liveAccentColor()); }
  __ng_40() { return (1.6); }
  __ng_41() { return (0.75); }
  __ng_42() { return (this.tipPos().x); }
  __ng_43() { return (this.tipPos().y); }
  __ng_44() { return (8); }
  __ng_45() { return (this.tipPos().x); }
  __ng_46() { return (this.tipPos().y); }
  __ng_47() { return (4.5); }
  __ng_48() { return (this.liveAccentColor()); }
  __ngst_49() { return __agStyle({ transition: 'fill 280ms cubic-bezier(0.22, 1, 0.36, 1)' }, null); }
  __ng_50() { return (this.tipPos().x); }
  __ng_51() { return (this.tipPos().y); }
  __ng_52() { return (1.6); }
  __ng_53() { return (CX - R); }
  __ng_54() { return (CY + 16); }
  __ng_55() { return (CX + R); }
  __ng_56() { return (CY + 16); }
  __ngnum_57() { const v = this.activeZoneDef() ? this.activeZoneDef().capTokPerSec : this.sample().tokPerSec; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${""}`; }
  __ng_58() { return (this.activeZoneDef() ? `${this.activeZoneDef().label} ceiling` : 'tok / sec'); }
  __ngst_59() { return __agStyle({ backgroundColor: this.pillDotColor() }, null); }
  __ng_60() { return (this.activeZoneDef() ? this.activeZoneDef().bandRangePct : `${this.utilizationPct()}% capacity`); }
  __nglist_61() {
    return (GAUGE_ZONES || []).map((zone: any, __idx: number) => {
            const isActive = this.hoveredZone() === zone.id;
            const isDimmed = this.hoveredZone() !== null && !isActive;
            const swatch =
              zone.id === 'burst' && this.isPeakLoad() && zone.peakColor
                ? zone.peakColor
                : zone.color;

            return { __br: 0, zone, isActive, isDimmed, swatch, __idx };
          });
  }
  __ngev_62($event: any, __r_62: any, __i_62: any) { return (() => this.setHoveredZone(__r_62.zone.id))($event); }
  __ngev_63($event: any, __r_62: any, __i_62: any) { return (() => this.setHoveredZone(__r_62.zone.id))($event); }
  __ngev_64($event: any, __r_62: any, __i_62: any) { return (() => this.setHoveredZone(null))($event); }
  __ng_65(__r_62: any, __i_62: any) { return (cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] px-2 py-0.5 text-[10.5px] font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sky-500/35',
                  __r_62.isActive
                    ? 'bg-[var(--surface-hover)] text-[var(--fg)]'
                    : 'text-[var(--fg-subtle)] hover:text-[var(--fg-muted)]'
                )); }
  __ngst_66(__r_62: any, __i_62: any) { return __agStyle(null, { opacity: __r_62.isDimmed ? 0.35 : 1 }); }
  __ngst_67(__r_62: any, __i_62: any) { return __agStyle({ backgroundColor: __r_62.swatch }, null); }
  __ng_68(__r_62: any, __i_62: any) { return (__r_62.zone.label); }
  __ng_69(__r_62: any, __i_62: any) { return (__r_62.zone.rangeLabel); }
  __ngst_70() { return __agStyle({ backgroundColor: 'var(--chart-blue)' }, null); }
  __ngnum_71() { const v = this.sample().streams; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" active"}`; }
  __ngst_72() { return __agStyle({ backgroundColor: 'var(--chart-violet)' }, null); }
  __ngnum_73() { const v = this.sample().ttftMs; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" ms"}`; }
  __ngst_74() { return __agStyle({
                backgroundColor: this.isHighLoad() ? 'var(--chart-amber)' : 'var(--chart-green)',
              }, null); }
  __ngnum_75() { const v = this.sample().queueDepth; return `${""}${typeof v === 'number' ? (v.toLocaleString('en-US')) : v}${" req"}`; }
}
